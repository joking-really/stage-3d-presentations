"""Offline catalog, explicit verified downloads and self-contained model packing."""
import argparse
import base64
import hashlib
import json
import re
import struct
import sys
import zlib
from functools import lru_cache
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.parse import quote

A = Path(__file__).resolve().parents[1]/'assets'
REVISION = '3694c6879e487c108f55677be7dd2ca75b07cc3b'
RAW = 'https://raw.githubusercontent.com/shorepine/kenney/'+REVISION+'/3d/'

import lzma
MESH=A/'mesh'
OBJS='https://huggingface.co/datasets/codepawl/objaverse-clean-glb/resolve/d0c085665b6b3357389953a15ae05236f9ccfe87/engine/'
PARTS='https://library.ldraw.org/library/official/'

@lru_cache(None)
def idx(group):
    return json.loads((MESH/(group+'-index.json')).read_text())

@lru_cache(6)
def chunk(group,n):
    return lzma.decompress((MESH/f'{group}-{n:02}.xz').read_bytes())

def unpack(group,name):
    n,start,size=idx(group)[name]
    return chunk(group,n)[start:start+size]

@lru_cache(None)
def parts():
    return {key:(name,int(count)) for key,name,count in
            (r.split('\t') for r in (MESH/'parts.tsv').read_text().splitlines())}

@lru_cache(None)
def objects():
    return json.loads((MESH/'objaverse.json').read_text(encoding='utf8'))

@lru_cache(20000)
def primitive(path):
    return json.loads(unpack('parts',path))

def part(key):
    if key not in parts():raise ValueError('Unknown LDraw part '+key)
    path='parts/'+key+'.dat'
    tree={}
    credits=['LDraw.org parts converted into monochrome triangle meshes. Original source, author, license and change history follow.',
             'https://creativecommons.org/licenses/by/4.0/  https://creativecommons.org/licenses/by/2.0/']
    def add(name):
        if name in tree:return
        meta,src=primitive(name)
        tree[name]=src
        credits.append(PARTS+name+'\n'+'\n'.join(meta))
        for line in src.splitlines():
            if line.startswith('1 '):add(line.rsplit(' ',1)[1])
    add(path)
    return dict(tree=tree,root=path,credit='\n'.join(credits))

def optional_model(key,cache,fetch):
    if key not in objects():raise ValueError('Unknown Objaverse ID')
    title,author,license_id,uid,size,kind=objects()[key]
    path=(cache/'objaverse'/(key+'.glb')).resolve()
    if cache.resolve() not in path.parents:raise ValueError('Keep models in cache')
    fresh=not path.exists()
    if fresh:
        if not fetch:raise ValueError('Run models.py fetch objaverse/'+key+' beside the brief first')
        with urlopen(Request(OBJS+key+'/'+key+'.glb',headers={'User-Agent':'Stage3D/3'}),timeout=60) as f:
            raw=f.read(size+1)
    else:
        if path.stat().st_size!=size:raise ValueError('Wrong cached GLB size')
        raw=path.read_bytes()
    if len(raw)!=size or raw[:4]!=b'glTF' or int.from_bytes(raw[8:12],'little')!=size:raise ValueError('Invalid glTF file')
    doc=json.loads(raw[20:20+int.from_bytes(raw[12:16],'little')])
    if not doc.get('meshes') or any('uri' in e for e in doc.get('buffers',[])+doc.get('images',[])):
        raise ValueError('Expected a self-contained mesh')
    if fresh:
        path.parent.mkdir(parents=True,exist_ok=True)
        with path.open('xb') as f:f.write(raw)
    license_url='https://creativecommons.org/'+('by/4.0/' if license_id=='CC-BY-4.0' else 'publicdomain/zero/1.0/')
    credit=f'{title} by {author}, https://sketchfab.com/3d-models/{uid} · {license_id} {license_url} · converted, scaled and staged. Objaverse 1.0, Allen Institute for AI, Deitke et al. (2022), ODC-By 1.0. https://huggingface.co/datasets/codepawl/objaverse-clean-glb'
    return dict(glb=base64.b64encode(raw).decode(),maps={},credit=credit)

@lru_cache(None)
def files():
    return dict(line.split('\t') for line in (A/'kenney.tsv').read_text().splitlines())

@lru_cache(None)
def stock():
    return json.loads((A/'stock.json').read_text())

def verify(name, buf):
    if hashlib.sha256(buf).hexdigest()!=files()[name]:
        raise ValueError('Unexpected file contents for '+name)
    return buf

def read(name, folder, fetch=False):
    if name not in files():
        raise ValueError('Unknown model or texture '+name)
    if name in stock():
        return verify(name,zlib.decompress(base64.b64decode(stock()[name])))
    if name in idx('kit'):
        return verify(name,unpack('kit',name))
    path=(folder/name).resolve()
    if folder.resolve() not in path.parents:
        raise ValueError('Keep models inside the selected cache')
    if path.exists():
        return verify(name,path.read_bytes())
    if not fetch:
        raise ValueError('Missing '+name+'. Run models.py fetch KIT/NAME --cache models beside the brief.')
    req=Request(RAW+quote(name),headers={'User-Agent':'Stage-3D/2'})
    with urlopen(req,timeout=45) as response:
        buf=verify(name,response.read(12_000_000))
    path.parent.mkdir(parents=True,exist_ok=True)
    with path.open('xb') as f:
        f.write(buf)
    return buf

def pack(key, cache, fetch=False):
    """Inline texture dependencies. Only accept exact catalog files."""
    if key.startswith('ldraw/'):return part(key[6:])
    if key.startswith('objaverse/'):return optional_model(key[10:],cache,fetch)
    raw=read(key+'.glb',cache,fetch)
    n=struct.unpack_from('<I',raw,12)[0]
    doc=json.loads(raw[20:20+n])
    maps={}
    for image in doc.get('images',[]):
        if 'uri' in image:
            uri=image['uri']
            png=read(key.split('/')[0]+'/'+uri,cache,fetch)
            maps[uri]='data:image/png;base64,'+base64.b64encode(png).decode()
    return {'glb':base64.b64encode(raw).decode(),'maps':maps}

def entries():
    for path in files():
        if path.endswith('.glb'):
            yield ('model',path[:-4],'Kenney','bundled',RAW+quote(path))
    for key,(title,count) in parts().items():
        yield ('model','ldraw/'+key,'LDraw','bundled · '+title,PARTS+'parts/'+key+'.dat')
    for key,(title,author,lic,uid,size,kind) in objects().items():
        yield ('model','objaverse/'+key,'Objaverse','fetch · '+title+' · '+(kind or 'object')+' · '+author+' · '+lic,'https://sketchfab.com/3d-models/'+uid)
    for line in (A/'polyhaven.tsv').read_text().splitlines():
        kind,key,tags=line.split('\t')
        yield (kind,key,'Poly Haven',tags,'https://polyhaven.com/a/'+key)

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    actions=parser.add_subparsers(dest='command',required=True)
    search=actions.add_parser('search')
    search.add_argument('query',nargs='*')
    search.add_argument('--kind',choices=['model','material','hdri'])
    search.add_argument('--source',choices=['Kenney','LDraw','Objaverse','Poly Haven'])
    search.add_argument('--limit',type=int,default=15)
    get=actions.add_parser('fetch')
    get.add_argument('key')
    get.add_argument('--cache',type=Path,default=Path('models'))
    args=parser.parse_args()
    if args.command=='fetch':
        pack(args.key,args.cache,True)
        print('Ready for offline builds:',args.key)
        return
    terms=' '.join(args.query).lower().split()
    hits=0
    for row in entries():
        if args.source and row[2]!=args.source:continue
        if args.kind and row[0]!=args.kind:continue
        label=re.sub(r'([a-z])([A-Z])',r'\1 \2',' '.join(row[:-1])).lower()
        if all(t in label or t in row[1].lower() for t in terms):
            hits+=1
            if hits<=args.limit:print('\t'.join(row))
    print(hits,'matches. Kenney and LDraw are bundled. Objaverse supports fetch. Poly Haven entries link to source pages.')
if __name__=='__main__':
    try:main()
    except (OSError,ValueError) as exc:sys.exit(str(exc))
