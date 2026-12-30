"""Select a five-option presentation surface and validate the resulting action."""
import json, re, uuid
from pathlib import Path

A=Path(__file__).resolve().parents[1]/'assets'
ROWS={row['id']:row for row in json.loads((A/'designs.json').read_text(encoding='utf8'))}
CATALOG='https://a2ui.org/specification/v0_9/catalogs/basic/catalog.json'
VERSION='v0.9.1'
def words(text):
    tags=set(re.findall(r'[a-z0-9]+',text.lower()))
    aliases={'walkthrough':'walking','walk':'walking','pov':'walking','zoomy':'zoom',
             'zooming':'zoom','flat':'2d','scrolling':'scroll','scrollytelling':'scroll',
             'clean':'minimal','restrained':'minimal','motion':'animated','arty':'art',
             'immersive':'immersive','cinema':'cinematic','graphic':'2d','youthful':'playful'}
    return (tags|{aliases[t] for t in tags if t in aliases})-set('a an and the with for from or to in of on user users at design style presentation slides deck like want about show me my can use make create'.split())

def rank(brief,taste='',avoid=''):
    q=words(brief);like=words(taste);block=words(avoid)
    for match in re.finditer(r'\b(?:no|avoid|without|exclude)\s+([A-Za-z0-9-]+)',brief+' '+taste,re.I):
        block|=words(match[1])
    q-=block;like-=block
    media=like&{'2d','3d'} or q&{'2d','3d'}
    # A 3D brief may also request a named illustration technique. Include those
    # options with their actual medium visible unless the brief excludes 2D.
    extra=set()
    if media=={'3d'} and not re.search(r'\b(?:only 3d|3d only|strictly 3d|exclusively 3d)\b',brief+' '+taste,re.I):
        if 'zoom' in (q|like):extra.add(11)
        if 'scroll' in (q|like):extra.update((2,8))
    spans=sum(bool(g & like) for g in ({'2d','editorial'},{'3d','product'},{'walking'},{'scroll'},{'zoom'},{'art','generative'}))
    diversity=60 if spans>=3 else 12 if spans>=2 else 6
    rows=[]
    for d in ROWS.values():
        fam=d['number']//10
        specific=words(d['name']+' '+d['subject'])
        shared=words(d['keywords'])
        if '2d' in shared and '3d' in shared:shared.remove('2d')
        if block & (specific|shared):continue
        if media=={'2d'} and fam in (4,5):continue
        if media=={'3d'} and fam not in (4,5) and fam not in extra:continue
        bg=d['palette'][0]
        tones={'light','bright','paper'} if int(bg[1:3],16)>155 else {'dark','noir','night'}
        if block & tones:continue
        matches=(q|like)&(specific|shared|tones)
        score=(13*len(like&specific)+10*len(like&shared)+7*len(q&specific)+3*len(q&shared)
               +8*len(tones&like)+3*len(q&tones)+(.8 if d['number']%10==0 else 0))
        if fam==10 and {'business','pitch','investor','finance','corporate'} & (q|like):score+=13
        if fam==5 and {'walking','walkthrough'}&like:score+=14
        if fam==11 and 'zoom' in like:score+=12
        if fam==2 and {'scroll','world'}<=like:score+=15
        if fam==4 and '3d' in like:score+=8
        if fam==1 and 'minimal' in like:score+=9
        if d['id'] in (brief+' '+taste).lower() or d['name'].lower() in (brief+' '+taste).lower():score+=50
        if fam in [1,2,4,5,11]:score+=.4
        hits=sorted(matches-{'scrolling','walk','walkthrough','zooming','zoomy','scrollytelling'},key=lambda t:(t not in like,t not in specific,t))[:3]
        matches=[v.upper() if v in ('2d','3d','pov','ui','webgl') else v for v in hits]
        reason=d['motion']+(' Fits '+', '.join(matches)+'.' if matches else '')
        if fam in extra:reason='2D illustration. '+reason
        rows.append((score,{**d,'reason':reason}))
    out=[]
    while rows and len(out)<5:
        score,winner=max(rows,key=lambda pair:pair[0]-diversity*sum(v['family']==pair[1]['family'] for v in out)
                         -2*sum(v['palette']==pair[1]['palette'] for v in out))
        rows.remove((score,winner));out.append(winner)
    if len(out)!=5:raise ValueError('Fewer than five matches. Clarify the conflicting preferences with the user.')
    return out

def length_label(n):
    if type(n) is not int or not 1 <= n <= 150:
        raise ValueError('Choose a length from 1 to 150 slides.')
    return f"{n} slide" if n == 1 else f"{n} slides"

def surface(brief,options,slides=8):
    length=length_label(slides)
    sid='stage-'+uuid.uuid4().hex
    cards=['card-'+str(i) for i in range(1,6)]
    components=[dict(id='root',component='Column',children=['prompt']+cards),
                dict(id='prompt',component='Text',text=f'Which design should I use for “{brief[:150]}” ({length})?' ,variant='h2')]
    posters=json.loads((A/'cards.json').read_text(encoding='utf8'))
    for i,d in enumerate(options,1):
        k=str(i)
        components.extend([
          dict(id='card-'+k,component='Card',child='stack-'+k),
          dict(id='stack-'+k,component='Column',children=[s+'-'+k for s in ('preview','family','title','why','choose')]),
          dict(id='preview-'+k,component='Image',url=posters[d['id']],description=d['name']+' preview',variant='largeFeature',fit='contain'),
          dict(id='family-'+k,component='Text',variant='caption',text='0'+k+' / '+d['family']),
          dict(id='title-'+k,component='Text',variant='h3',text=d['name']),
          dict(id='why-'+k,component='Text',variant='body',text=d['reason']),
          dict(id='label-'+k,component='Text',text='Choose '+d['name']+' · '+length),
          dict(id='choose-'+k,component='Button',child='label-'+k,variant='primary' if i==1 else 'default',
               action={'event':{'name':'chooseDesign','context':{'design':d['id'],'rank':i,'slides':slides}}})])
    return [dict(version=VERSION,createSurface=dict(surfaceId=sid,catalogId=CATALOG)),
            dict(version=VERSION,updateComponents=dict(surfaceId=sid,components=components))]

def offered(stream):
    messages=[json.loads(line) for line in stream.read_text(encoding='utf8').splitlines() if line.strip()]
    invalid='Use the original five choices from this request. Run choose again if they are missing or outdated.'
    if len(messages)!=2 or any(not isinstance(m,dict) or m.get('version')!=VERSION for m in messages):
        raise ValueError(invalid)
    opening=messages[0]['createSurface']
    update=messages[1]['updateComponents']
    sid=opening['surfaceId']
    if not sid or opening['catalogId']!=CATALOG or update['surfaceId']!=sid:
        raise ValueError(invalid)
    buttons=[c for c in update['components'] if c['component']=='Button']
    if len(buttons)!=5:
        raise ValueError(invalid)
    options=[]
    for rank,button in enumerate(buttons,1):
        event=button['action']['event']
        ctx=event['context']
        if (button['id']!=f'choose-{rank}' or event['name']!='chooseDesign'
                or type(ctx.get('rank')) is not int or ctx['rank']!=rank
                or ctx.get('design') not in ROWS or 'slides' not in ctx):
            raise ValueError(invalid)
        length_label(ctx['slides'])
        options.append(ctx)
    if len({c['design'] for c in options})!=5 or len({c['slides'] for c in options})!=1:
        raise ValueError(invalid)
    return sid,options

def decision(action,stream):
    sid,options=offered(stream)
    event=json.loads(action.read_text(encoding='utf8'))
    a=event['action']
    if event.get('version')!=VERSION or a.get('name')!='chooseDesign' or a.get('surfaceId')!=sid:
        raise ValueError('Choice belongs to another design surface')
    ctx=a['context']
    if type(ctx.get('rank')) is int and type(ctx.get('slides')) is int:
        for option in options:
            if a['sourceComponentId']==f"choose-{option['rank']}" and option==ctx:
                return option
    raise ValueError('Choice or length is outside the five offered designs')

def select(action,stream):
    return decision(action,stream)['design']

def reply(answer,stream):
    """Resolve a user's chat answer against this shortlist, never the full catalog."""
    _,options=offered(stream)
    match=re.fullmatch(r'([^,]+?)(?:\s*,\s*([0-9]{1,3})\s+slides?)?',answer.strip(),re.I)
    if match:
        key=match[1].strip().casefold()
        for option in options:
            design=ROWS[option['design']]
            if key in (str(option['rank']),design['id'],design['name'].casefold()):
                n=int(match[2]) if match[2] else option['slides']
                length_label(n)
                return dict(option,slides=n)
    raise ValueError('Ask for one of the five displayed names or numbers. For a changed length use “2, 6 slides”.')

def write(brief,taste,avoid,output,force=False,slides=8):
    if output.suffix!='.html':raise ValueError('Choose an .html surface filename')
    stream=output.with_suffix('.jsonl')
    if not force and (output.exists() or stream.exists()):raise ValueError('Choose a fresh name or use --force')
    options=rank(brief,taste,avoid)
    msgs=surface(brief,options,slides)
    thumbnails=json.loads((A/'previews.json').read_text())
    for row in options:
        if row['scene']:row['thumbnail']=thumbnails[row['scene']]
    payload=json.dumps(dict(messages=msgs,options=options),ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
    template=(A/'chooser.html').read_text(encoding='utf8')
    page=template.replace('@@FONTS@@',(A/'fonts.css').read_text()).replace('@@DRAW@@',(A/'journey.js').read_text()).replace('@@PAYLOAD@@',payload)
    page+='\n<!-- '+(A/'NOTICE.txt').read_text().replace('--','- -')+' -->'
    output.parent.mkdir(exist_ok=True,parents=True)
    output.write_text(page,encoding='utf8')
    stream.write_text(''.join(json.dumps(m,ensure_ascii=False)+'\n' for m in msgs),encoding='utf8')
    for i,d in enumerate(options,1):print(i,d['id'],d['name'],'·',d['reason'])
    print('Surface:',stream,'Preview:',output)
    print('WAIT FOR USER ·',length_label(slides),'proposed. Show the five options and ask for a choice and any length change. No deck has been created.')
