#!/usr/bin/env python3
"""Author, inspect, and export a standalone speaker-controlled HTML deck."""
import argparse
import base64
import html
import json
import math
import runpy
import re
import sys
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
A = ROOT / "assets"
SCENES = A / "scenes"
MODELS = runpy.run_path(str(ROOT/"scripts/models.py"))
DESIGN = runpy.run_path(str(ROOT/'scripts/designs.py'))
FIELDS = ['bg', 'fg', 'accent', 'soft', 'metal']
LAYOUT = {'right', 'left', 'poster', 'center'}
SCHEMA = {'design','asset','id','title','body','metric','kicker','notes','source','seconds','timer','style','layout','values','labels','image','alt','link','choices','next','model','unit','palette','lang','variant','audio','captions','backdrop'}
GENERIC = set('the and with from into how why one what new for pitch deck animation animated slides presentation design html visual visuals slide about company brand data product project audience team business people make create interactive show professional style student students explain'.split())
SIGNALS = {
 'precision-launch':'watch watches showroom watchmaking wristwatch precision luxury timepiece craftsmanship',
 'exploded-lens':'exploded teardown optics lens camera components disassembly',
 'device-demo':'device devices software app saas interface browser laptop onboarding erp dashboard',
 'material-study':'texture materials finishes industrial furniture lighting chair lamp',
 'retail-counter':'retail checkout shop boutique storefront supermarket merchandising',
 'cloud-rack':'server servers hosting datacenter autoscaling infrastructure cloud kubernetes',
 'orbital-lab':'spacecraft telemetry satellite aerospace mission rocket astronomy',
 'field-kit':'toolkit tools fieldwork rugged expedition emergency preparedness',
 'data-columns':'compare comparison benchmark versus categories ranking distribution values breakdown',
 'trend-ribbon':'forecast growth timeline monthly quarterly annual trends trend trajectory',
 'network-atlas':'topology graph networks dependencies routing nodes connectivity api integrations',
 'logistics-port':'cargo shipping ports container supply logistics freight customs',
 'city-block':'urban planning district neighborhood transport city streets cities',
 'floor-cutaway':'architecture interior floorplan residential house apartment interiors design',
 'process-line':'factory manufacturing conveyor automation workflow assembly production pipeline',
 'energy-grid':'energy power electricity wind turbine renewables solar sustainability grid',
 'gallery-walk':'mentor mentors people speaker speakers portraits profiles gallery gallerywalk alumni',
 'crossroads':'choices alternatives branches branching scenario scenarios workshop simulation objection objections buyer negotiation dilemma',
 'stopwatch':'countdown challenge timed quiz timer pause exercise seconds',
 'paper-trail':'policy investigation research editorial archive document documents compliance evidence history',
 'theatre-seat':'training admissions event seats enrollment enrolment recruiting classroom course auditorium cohort',
 'midnight-orbit':'vision mission future ambition dream dreams abstract imagination strategy',
 'kinetic-type':'manifesto slogan quote type typography keynote announcement headlines',
 'origami-flight':'journey launch founder startup founders career transformation milestones',
}

def text(path):
    return path.read_text(encoding='utf8')

def need(cond, message):
    if not cond:
        raise ValueError(message)

def catalog():
    rows={}
    for src in sorted(SCENES.glob('*.json')):
        for record in json.loads(text(src)):
            name=record['id']
            need(name not in rows, 'Duplicate style '+name)
            record['module']=src.stem
            rows[name]=record
    need({k for k,r in rows.items() if r['module']!='studio'}==set(SIGNALS),'Catalog differs from the routing table')
    return rows

def tokens(s):
    return set(re.findall(r'[a-z0-9]+',str(s).casefold()))

def ranking(brief, rows, slides=()):
    """Transparent heuristic. Evidence outranks ornamental subject matches."""
    raw=brief.casefold()
    words=tokens(raw)
    content=tokens(' '.join(s.get('title','')+' '+s.get('body','') for s in slides))
    temporal=bool(words & set('monthly week weekly trends trend growth series quarters quarterly annual timeline history dates'.split())
        or any(re.match(r'^(?:19|20)\d\d|^Q[1-4]|^(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)',str(l),re.I) for s in slides for l in s.get('labels',[])))
    attrs={'gallery-walk':'image','crossroads':'choices','stopwatch':'timer','kinetic-type':'metric'}
    choices=[]
    for key,row in rows.items():
        specific=tokens(SIGNALS.get(key,''))
        if row['module']=='studio':
            specific=tokens(row['tags'][0])-GENERIC
        tags=tokens(' '.join(row['tags'])+' '+row['name'])-GENERIC-specific
        hits=words & specific
        extra=(words & tags)
        other=(content-words) & ((specific|tags)-GENERIC)
        pts=6*len(hits)+2*min(len(extra),4)+2*min(len(other),4)
        if row['module']=='studio':
            # Avoid displacing a purpose-built data scene on a weak tag match.
            pts-=2
            if row['name'].casefold() in raw: pts+=14
        why=sorted(hits)+sorted(extra)+sorted(other)
        if key in attrs and any(s.get(attrs[key]) for s in slides):
            weight=sum(bool(s.get(attrs[key])) for s in slides)/len(slides)
            pts+=round(4+7*weight) if key!='kinetic-type' else 3
            why.insert(0,'includes '+attrs[key])
        if key in ('trend-ribbon','data-columns'):
            series=[s for s in slides if s.get('values')]
            if series:
                pts+=round(3+27*len(series)/len(slides)) if (key=='trend-ribbon')==temporal else 2
                why.insert(0,'ordered numeric series' if temporal else 'numeric comparisons')
            elif not (hits or extra):
                pts-=6
        if key=='device-demo' and words & {'device','devices','laptop','erp','app'} and words & {'launch','demo','demoing','showroom','walkthrough'}:
            pts+=10;why.insert(0,'device demonstration')
        if key=='cloud-rack' and 'data center' in raw:
            pts+=16; why.insert(0,'data center')
        if key=='stopwatch' and 'seconds' in hits and not (words & {'timed','clock','quiz','countdown','timer','challenge'}):
            pts-=6
        if key=='network-atlas' and 'architecture' in words and words & {'software','system','systems','cloud','distributed'}:
            pts+=10;why.insert(0,'technical architecture')
        if key=='kinetic-type' and pts==0:
            pts=1;why.append('text-first default')
        choices.append(dict(id=key,score=pts,evidence=why[:6],fit=row['fit'],avoid=row['avoid']))
    return sorted(choices,key=lambda r:(-r['score'],r['id']))

def finite(n):
    return type(n) in (int,float) and math.isfinite(n) and abs(n)<=1e15

def colour(v):
    return isinstance(v,str) and re.fullmatch(r'#[0-9a-fA-F]{6}',v)

def check_palette(p):
    need(isinstance(p,list) and len(p)==5 and all(colour(c) for c in p),'Palette needs five #RRGGBB colours')
    def lum(s):
        ch=[int(s[i:i+2],16)/255 for i in (1,3,5)]
        return .05+sum(w*(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4) for w,v in zip([.2126,.7152,.0722],ch))
    for f in (1,2,3):
        v,w=lum(p[0]),lum(p[f])
        need(max(v,w)/min(v,w)>=(3 if f==2 else 4.5),'Insufficient text contrast in '+str(p))

def picture(name,base):
    path=(base/name).resolve()
    need(base in path.parents,'Keep images inside the brief directory')
    data=path.read_bytes()
    need(len(data)<12_000_000,'Please compress images below 12 MB')
    mime='png' if data.startswith(b'\x89PNG\r\n\x1a\n') else 'jpeg' if data.startswith(b'\xff\xd8\xff') else 'webp' if data[:4]==b'RIFF' and data[8:12]==b'WEBP' else ''
    need(mime,'Use PNG, JPEG or WebP images')
    return 'data:image/'+mime+';base64,'+base64.b64encode(data).decode()

def prepare(data,base,styles,override=None):
    need(isinstance(data,dict),'Provide a JSON object')
    need(set(data)<={'design','title','brief','audience','goal','style','slides','lang','palette','brand','cinema'},'Unknown deck fields. Check references/format.md')
    for k in ('title','audience','goal','brief','brand','lang','style'):
        need(isinstance(data.get(k,''),str),'Expected text for '+k)
    need(data.get('title','').strip(),'A deck title is required')
    slides=data.get('slides')
    need(isinstance(slides,list) and 1<=len(slides)<=150,'Use 1 to 150 cues')
    need(type(data.get('cinema',False)) is bool,'cinema must be true or false')
    clips={}
    ids={}
    warnings=[]
    for i,s in enumerate(slides):
        where='Cue '+str(i+1)+' — '
        need(isinstance(s,dict),where+'expected an object')
        need(not set(s)-SCHEMA,where+'unknown fields '+str(set(s)-SCHEMA))
        for k in SCHEMA-{'seconds','timer','values','labels','choices','model','palette','link','audio','captions'}:
            need(isinstance(s.get(k,''),str),where+k+' should be text')
        ident=s.setdefault('id','cue-'+str(i+1))
        need(re.fullmatch('[A-Za-z0-9][A-Za-z0-9_-]{0,60}',ident) and ident not in ids,where+'missing, unsafe or duplicate ID')
        ids[ident]=i
        need(s.get('title','').strip(),where+'missing title')
        if len(s['title'])>62 or len(s.get('body',''))>174: warnings.append(where+'split long copy or move detail to notes')
        if len(s['title'])>135 or len(s.get('body',''))>450: raise ValueError(where+'split the text over multiple cues')
        s.setdefault('seconds',12)
        need(finite(s['seconds']) and 1<=s['seconds']<=3600,where+'seconds must be 1–3600')
        if 'timer' in s: need(finite(s['timer']) and 0<s['timer']<=s['seconds'],where+'timer must fit inside cue')
        if 'audio' in s:
            a=s['audio']
            need(isinstance(a,dict) and set(a)<={'music','voice','effects','live','loop'}
                 and any(k in a for k in ('music','voice','effects')),where+'check audio fields')
            for k,source in [('live','voice'),('loop','music')]:
                if k in a: need(source in a and type(a[k]) is bool,where+k+' requires '+source+' and true or false')
            for k in ('music','voice','effects'):
                if k in a:
                    need(isinstance(a[k],str) and a[k].strip(),where+'expected a local audio path')
                    file=(base/a[k]).resolve()
                    need(base in file.parents and file.is_file(),where+'keep audio files inside the brief directory')
                    if file not in clips:
                        need(0<file.stat().st_size<=24_000_000,where+'compress each audio file to 24 MB or less')
                        need(sum(q.stat().st_size for q in clips)+file.stat().st_size<=96_000_000,where+'compress total audio to 96 MB or less')
                        buf=file.read_bytes()
                        wave=buf[:4]==b'RIFF' and buf[8:12]==b'WAVE'
                        mp3=buf[:3]==b'ID3' or (len(buf)>3 and buf[0]==255 and buf[1]&224==224)
                        need(wave or mp3,where+'use MP3 or WAV audio')
                        clips[file]=str(len(clips))
                        data.setdefault('clips',{})[clips[file]]=base64.b64encode(buf).decode('ascii')
                    a[k]=clips[file]
            if 'voice' in a and 'captions' not in s: warnings.append(where+'add timed captions for this voice')
        if 'captions' in s:
            lines=s['captions']
            need(isinstance(lines,list) and 0<len(lines)<=500,where+'provide a list of timed captions')
            end=0
            for line in lines:
                need(isinstance(line,list) and len(line)==3 and all(finite(x) for x in line[:2])
                     and end<=line[0]<line[1]<=s['seconds'] and isinstance(line[2],str)
                     and line[2].strip() and len(line[2])<=120,where+'captions must fit the cue without overlap')
                end=line[1]
        if 'backdrop' in s:
            need(s.get('alt','').strip() and not any(k in s for k in ['image','values','timer']),where+'a backdrop needs alt text and a separate cue from image, chart or timer')
            s['backdrop']=picture(s['backdrop'],base)
        if 'model' in s:
            m=s['model']
            need(isinstance(m,dict) and set(m)=={'input','output','min','max','start','step','base','rate'},where+'check model parameters')
            need(all(finite(m[k]) for k in ['min','max','start','step','base','rate']) and m['min']<=m['start']<=m['max'] and m['step']>0,where+'invalid model range')
            need(all(isinstance(m[k],str) and 0<len(m[k])<=35 for k in ['input','output']),where+'model labels must be short')
        if 'image' in s:
            need(s.get('alt','').strip(),where+'include alt text')
            s['image']=picture(s['image'],base)
        if 'link' in s:
            ob=s['link']
            need(isinstance(ob,dict) and set(ob)=={'label','url'} and all(isinstance(v,str) and v for v in ob.values()),where+'link needs label and url')
            url=urlsplit(ob['url'])
            need(url.scheme=='https' and url.hostname and not url.username and not url.password,where+'use a public HTTPS link')
        if 'values' in s or 'labels' in s:
            v=s.get('values',[]);l=s.get('labels',[])
            need(isinstance(v,list) and 1<=len(v)<=8 and all(finite(x) for x in v) and isinstance(l,list) and len(l)==len(v) and all(isinstance(q,str) and len(q)<=24 and q.strip() for q in l),where+'provide 1–8 finite values and matching short labels')
        if sum(bool(s.get(f)) for f in ['values','choices','model','timer','link'])>1:
            raise ValueError(where+'use one chart, interaction or link per cue')
        if 'choices' in s:
            need(isinstance(s['choices'],list) and 2<=len(s['choices'])<=4,where+'use 2–4 choices')
            for o in s['choices']:
                need(isinstance(o,dict) and set(o)=={'label','to'} and isinstance(o['to'],str) and isinstance(o['label'],str) and 0<len(o['label'])<=42,where+'invalid choice')
    for s in slides:
        for t in [o['to'] for o in s.get('choices',[])]+([s['next']] if 'next' in s else []):
            need(t in ids,'Unknown destination '+t)
    brief=' '.join(data.get(k,'') for k in ['title','brief','audience','goal'])
    ranked=ranking(brief,styles,slides)
    main=override or data.get('style','auto')
    if main=='auto': main=ranked[0]['id']
    need(main in styles,'Unknown style '+str(main))
    if 'design' in data:need(isinstance(data['design'],str) and data['design'] in DESIGN['ROWS'],'Unknown deck design')
    for s in slides:
        design=s.get('design',data.get('design'))
        name=s.get('style',main)
        if design is not None:
            need(design in DESIGN['ROWS'],'Unknown design '+str(design))
            direction=DESIGN['ROWS'][design]
            s['direction']=direction
            s.setdefault('layout',direction['layout'])
            if 'palette' not in data:s.setdefault('palette',direction['palette'])
            if 'style' not in s and not override:
                name=direction['scene'] or 'kinetic-type'
            if not direction['scene'] and not any(k in s for k in ('image','values','asset','backdrop','style')):
                s['illustrated']=True
            if 'asset' in s and 'style' not in s:name='contour-chair'
        if name=='auto' or ('style' not in s and any(k in s for k in ('values','choices','timer','image'))):
            if 'timer' in s: name='stopwatch'
            elif 'choices' in s: name='crossroads'
            elif 'values' in s: name=next(c['id'] for c in ranking(s['title'],styles,[s]) if c['id'] in ('data-columns','trend-ribbon'))
            elif 'image' in s: name='gallery-walk'
            else: name=ranking(s['title']+' '+s.get('body',''),styles,[s])[0]['id']
        need(name in styles,'Unknown style '+name)
        if 'variant' in s:
            need((name,s['variant']) in [('floor-cutaway','lab'),('network-atlas','payment')],'Use lab with floor-cutaway or payment with network-atlas')
        s['style']=name
        if 'asset' in s:
            need(styles[name]['module']=='studio' and s['asset'] and s.get('alt','').strip(),
                 'Choose a studio style and supply alt text for an asset override')
        if styles[name]['module']=='studio':
            need('backdrop' not in s,'Use a separate cue for a photographic backdrop')
            key=s.setdefault('asset',styles[name]['asset'])
            s.setdefault('alt',key.split('/')[-1].replace('-',' ').replace('_',' '))
            models=data.setdefault('objects',{})
            if key not in models:
                models[key]=MODELS['pack'](key,base/'models')
        if 'image' in s: need(name=='gallery-walk','Use gallery-walk for image cues')
        if 'values' in s: need(name in ('trend-ribbon','data-columns'),'Use data-columns or trend-ribbon for values')
        need(s.get('layout','right') in LAYOUT,'Unknown layout')
        if 'palette' in s:check_palette(s['palette'])
        if any(k in s for k in ('timer','choices','values','model','link')) and s.get('layout',styles[name]['layout'])=='center':s['layout']='right'
    if 'palette' in data:check_palette(data['palette'])
    if clips or any('backdrop' in s or 'captions' in s for s in slides): data['cinema']=True
    data['style']=main
    # Follow the default route once. Alternative branches can share a close.
    visited=set();i=0;total=0
    while i<len(slides):
        need(i not in visited,'Autoplay cycle through '+slides[i]['id'])
        visited.add(i);s=slides[i];total+=s['seconds']
        dest=s.get('next') or (s['choices'][0]['to'] if s.get('choices') else None)
        i=ids[dest] if dest else i+1
    data['duration']=total
    for start in range(len(slides)):
        i=start
        seen=set()
        while i<len(slides):
            need(i not in seen, 'Automatic cycle through '+slides[i]['id'])
            seen.add(i);s=slides[i]
            dest=s.get('next') or (s['choices'][0]['to'] if s.get('choices') else None)
            i=ids[dest] if dest else i+1
    return ranked,warnings

def gallery(styles):
    slides=[]
    for key,r in styles.items():
        s={'title':r['example'],'style':key,'kicker':r['name'],'body':r['fit'],'notes':r['story']+' '+r['camera']+' '+r['avoid'],'seconds':9,'id':key}
        if key in ('data-columns','trend-ribbon'):
            s.update(values=[18,27,21,42],labels=['Q1','Q2','Q3','Q4'],unit='units',body='Illustrative quarterly totals.')
        if r['typography']=='editorial':
            a,sep,b=s['title'].rpartition(' ')
            if sep:s['title']=a+' *'+b+'*'
        if key=='stopwatch':s.update(timer=9)
        if key=='kinetic-type':s.update(metric='GO')
        slides.append(s)
    return dict(title='Stage 3D · The collection',brand='Stage 3D',style='precision-launch',slides=slides)

def embed(data):
    return json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c').replace('>','\\u003e').replace('&','\\u0026')

def compile_deck(data,styles):
    used={s['style']:styles[s['style']] for s in data['slides']}
    code='\n'.join(text(SCENES/(m+'.js')) for m in sorted(set(c['module'] for c in used.values())))
    js='\n'.join([text(A/'three.js'),text(A/'objects.js'),text(A/'journey.js'),'const SCENES=Object.create(null);',code,text(A/'mix.js'),text(A/'player.js')])
    payload={'deck':data,'styles':used}
    pieces={'TITLE':html.escape(data['title']),'STYLE':text(A/'fonts.css')+text(A/'theme.css'),'DATA':embed(payload),'CODE':re.sub('</script',r'<\\/script',js,flags=re.I),'NOTICE':text(A/'NOTICE.txt').replace('--','- -')}
    return re.sub(r'@@([A-Z]+)@@',lambda m:pieces[m[1]],text(A/'page.html'))

def apply_choice(args,data):
    if args.selection:
        choice=DESIGN['decision'](*args.selection)
    elif args.reply:
        answer,stream=args.reply
        choice=DESIGN['reply'](answer,Path(stream))
    else:
        raise ValueError('No design choice. Run choose, show five options and wait for the user. Supply --selection or --reply with that menu.')
    need(isinstance(data,dict) and isinstance(data.get('slides'),list),'Provide a brief with a slides array.')
    slides=data['slides']
    selected=choice['design']
    need(len(slides)==choice['slides'],
         f"The user chose {choice['slides']} slides. The brief contains {len(slides)}. Correct the brief before export.")
    need(data.get('design',selected)==selected,'The brief conflicts with the selected design.')
    need(all(isinstance(s,dict) and s.get('design',selected)==selected for s in slides),
         'Use the chosen design throughout the talk. Use a cue style for a specific illustration.')
    data['design']=selected

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    sub=parser.add_subparsers(dest='action',required=True)
    sub.add_parser('catalog')
    for name in ('recommend','choose'):
        c=sub.add_parser(name)
        c.add_argument('brief')
        c.add_argument('--taste',default='')
        c.add_argument('--avoid',default='')
        if name=='choose':
            c.add_argument('-o','--out',required=True,type=Path)
            c.add_argument('--slides',type=int,default=8,help='Proposed total, including title and closing slides (default 8)')
            c.add_argument('--force',action='store_true')
    sub.add_parser('designs')
    for cmd in ('build','check','gallery'):
        c=sub.add_parser(cmd)
        if cmd=='gallery':
            c.add_argument('--reference-only',action='store_true',help='Explicitly export a preset catalog for browsing, never a finished talk')
            c.add_argument('--collection',choices=('all','classic','studio','journeys'),default='all')
        if cmd!='gallery':
            c.add_argument('brief',type=Path)
            c.add_argument('--style')
            selector=c.add_mutually_exclusive_group()
            selector.add_argument('--reply',nargs=2,metavar=('USER_REPLY','SURFACE_JSONL'),help='Actual chat choice and its original chooser file')
            selector.add_argument('--selection',type=Path,nargs=2,metavar=('CHOICE_JSON','SURFACE_JSONL'))
        if cmd!='check':
            c.add_argument('-o','--out',required=True,type=Path)
            c.add_argument('--force',action='store_true')
            c.add_argument('--posters',type=Path,help='Directory of fallback canvas stills, 01.webp to NN.webp')
    args=parser.parse_args()
    styles=catalog()
    if args.action=='catalog':
        for k,v in styles.items(): print(k.ljust(22),v.get('asset','').ljust(32),v.get('finish','').ljust(10),v['fit'])
        return
    if args.action=='designs':
        for key,d in DESIGN['ROWS'].items():print(key.ljust(26),d['family'].ljust(21),d['subject'])
        return
    if args.action=='choose':
        DESIGN['write'](args.brief,args.taste,args.avoid,args.out,args.force,args.slides)
        return
    if args.action=='recommend':
        print(json.dumps([{k:v[k] for k in ('id','name','family','reason','subject')} for v in DESIGN['rank'](args.brief,args.taste,args.avoid)],indent=2,ensure_ascii=False))
        return
    if args.action=='gallery':
        need(args.reference_only,'Gallery exports the entire reference collection. For a talk run choose and wait for the user. Only explicit catalog requests use --reference-only.')
    if args.action=='gallery' and args.collection=='journeys':
        base=ROOT
        data=dict(title='Stage · 120 directions',brand='Stage / Field guide',slides=[
            dict(id=d['id'],design=d['id'],title=d['name'],kicker=d['family'],
                 body=d['motion'],notes=d['focus']+'. '+d['subject'],seconds=8)
            for d in DESIGN['ROWS'].values()])
    elif args.action=='gallery':
        selection={k:v for k,v in styles.items() if args.collection=='all' or
                   (v['module']=='studio')==(args.collection=='studio')}
        data=gallery(selection);base=ROOT
    else: data=json.loads(args.brief.read_text(encoding='utf-8-sig'));base=args.brief.resolve().parent
    if args.action=='gallery':
        data['brand']='Reference gallery'
        data['title']='Design reference gallery'
    else:
        apply_choice(args,data)
    rank,warnings=prepare(data,base,styles,getattr(args,'style',None))
    print('Direction',data.get('design',data['style']),'|',len(data['slides']),'cues |',data['duration'],'seconds on the default route')
    if 'design' not in data:print('Scene candidates',', '.join(c['id']+' ('+str(c['score'])+')' for c in rank[:3]))
    for w in warnings:print('Review',w,file=sys.stderr)
    if args.action!='check':
        need(args.out.suffix.lower()=='.html','Output must end in .html')
        need(not args.out.exists() or args.force,'Output exists. Use --force to replace it.')
        if any(c.get('direction',{}).get('scene') for c in data['slides']):
            previews=json.loads((ROOT/'assets/previews.json').read_text())
            for cue in data['slides']:
                scene=cue.get('direction',{}).get('scene')
                if scene and scene==cue['style'] and not any(k in cue for k in ('values','variant','backdrop','image')):
                    cue['poster']=previews[scene]
        if args.posters:
            for i,s in enumerate(data['slides'],1):
                s['poster']=picture(f'{i:02}.webp',args.posters.resolve())
        content=compile_deck(data,styles)
        args.out.parent.mkdir(parents=True,exist_ok=True)
        args.out.write_text(content,encoding='utf8')
        print('Wrote',args.out)
if __name__=='__main__':
    try:main()
    except (KeyError,ValueError,TypeError,OSError,OverflowError,AttributeError) as error:sys.exit('Stage 3D — '+str(error))
