"""Run with python3 tests/smoke.py from any working directory."""
import json
import re
import runpy
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
NAME = 'stage-3d-presentations'
S = ROOT / 'skills' / NAME
CLI = S / 'scripts' / 'stage.py'
stage = runpy.run_path(str(CLI))
styles = stage['catalog']()

def prepare(*slides, **deck):
    data = dict(title='Experiment', slides=list(slides), **deck)
    stage['prepare'](data, ROOT, styles)
    return data

def run(*args, code=0):
    proc = subprocess.run([sys.executable, *args], capture_output=True, text=True)
    if proc.returncode != code:
        raise AssertionError(proc.stdout + proc.stderr)
    return proc.stderr if code else proc.stdout

class Stage(unittest.TestCase):
    def test_models(self):
        self.assertEqual(len(styles),124)
        presets=[r for r in styles.values() if r['module']=='studio']
        self.assertEqual(len({r['asset'] for r in presets}),100)
        self.assertEqual(len({(r['rig'],r['finish']) for r in presets}),100)
        for r in presets:
            stage['check_palette'](r['palette'])
            self.assertIn(r['asset']+'.glb',stage['MODELS']['stock']())
        js = '\n'.join(f.read_text(encoding='utf-8') for f in (S/'assets'/'scenes').glob('*.js'))
        self.assertCountEqual(re.findall(r"SCENES\['([a-z-]+)'\]", js), [k for k,v in styles.items() if v['module']!='studio'])
        for row in styles.values():
            self.assertTrue(row['camera'] and row['fit'] and row['avoid'])

    def test_stock(self):
        catalog=list(stage['MODELS']['entries']())
        self.assertEqual(len(catalog),19097)
        self.assertEqual(sum(1 for r in catalog if r[2]=='Kenney'),4812)
        self.assertEqual(sum(1 for r in catalog if r[2]=="LDraw"),5781)
        self.assertEqual(sum(1 for r in catalog if r[2]=="Objaverse"),6015)
        for row in styles.values():
            if row['module']=='studio':
                key=row['asset']
                packed=stage['MODELS']['pack'](key,ROOT)
                self.assertTrue(packed['glb'].startswith('Z2xURg'))
        for key in ['../private','missing/item','https://invalid']:
            with self.assertRaises(ValueError):
                prepare(dict(title='Example',style='first-pour',asset=key,alt='Sample'))
        d=prepare(dict(title='Food',style='first-pour'),dict(title='Again',style='first-pour'))
        self.assertEqual(len(d['objects']),1)

    def test_journeys(self):
        selector=stage['DESIGN']
        rows=selector['ROWS']
        self.assertEqual(len(rows),120)
        self.assertEqual(len({x['family'] for x in rows.values()}),12)
        self.assertEqual(set(json.loads((S/'assets/cards.json').read_text())),set(rows))
        for d in rows.values():
            cue=prepare(dict(title='Demo'),design=d['id'])['slides'][0]
            self.assertEqual(cue['direction']['id'],d['id'])
            if d['scene']:self.assertEqual(cue['style'],d['scene'])
            else:self.assertTrue(cue['illustrated'])
        opts=selector['rank']('City','2d 3d scroll world city walking zoom art cinematic')
        self.assertEqual(len({d['family'] for d in opts}),5)
        self.assertTrue(all('3d' not in d['keywords'] for d in selector['rank']('Pitch','minimal 2d')))
        with tempfile.TemporaryDirectory() as td:
            file=Path(td)/'choose.html'
            run(CLI,'choose','A city','--taste','walking','-o',file)
            stream=file.with_suffix('.jsonl')
            first,second=map(json.loads,stream.read_text().splitlines())
            buttons=[x for x in second['updateComponents']['components'] if x['component']=='Button']
            self.assertEqual(len(buttons),5)
            event=Path(td)/'response.json'
            for i,btn in enumerate(buttons,1):
                action=dict(surfaceId=first['createSurface']['surfaceId'],sourceComponentId=btn['id'],**btn['action']['event'])
                self.assertEqual(action['context']['rank'],i)
                event.write_text(json.dumps(dict(version=first['version'],action=action)))
                self.assertEqual(selector['select'](event,stream),action['context']['design'])
            action['surfaceId']='unrelated'
            event.write_text(json.dumps(dict(version=first['version'],action=action)))
            with self.assertRaises(ValueError):selector['select'](event,stream)

    def test_routing(self):
        for brief, target in [('Device launch showroom','device-demo'),('cloud hosting servers','cloud-rack'),
                              ('quarterly trends','trend-ribbon'),('timepiece craftsmanship','precision-launch'),
                              ('monthly forecast growth','trend-ribbon'),('urban planning district','city-block'),
                              ('distribution by categories','data-columns'),('mentor portraits','gallery-walk')]:
            self.assertEqual(stage['ranking'](brief,styles)[0]['id'], target)
        d = prepare(dict(title='Survey',values=[0,-1],labels=['A','B']),
                    dict(title='Movement',values=[2,3],labels=['Q1','Q2']),
                    dict(title='Vote',timer=6))
        self.assertEqual([s['style'] for s in d['slides']], ['data-columns','trend-ribbon','stopwatch'])

    def test_routes(self):
        source = json.loads((S/'assets'/'examples'/'pitch.json').read_text(encoding='utf-8'))
        for dest in ['loan','shift','remote']:
            d = json.loads(json.dumps(source))
            d['slides'][4]['next'] = dest
            stage['prepare'](d,ROOT,styles)
            self.assertEqual(d['duration'],180)

    def test_validation(self):
        for cue in [dict(timer=30),dict(values=[4],labels=[]),dict(next='bad'),dict(next='cue-1'),
                    dict(image='../private.jpg',alt='x'),dict(image='a.jpg'),
                    dict(link=dict(label='click',url='javascript:alert(1)')),
                    dict(palette=['#ffffff']*5),dict(style='invented'),dict(values=[float('nan')],labels=['a'])]:
            with self.assertRaises(ValueError):
                prepare(dict(title='Test',**cue))
        with self.assertRaises(ValueError):
            prepare(dict(id='same',title='A'),dict(id='same',title='B'))

    def test_discovery_route(self):
        path = S/'assets/examples/human-advantage.json'
        d = json.loads(path.read_text(encoding='utf-8'))
        stage['prepare'](d,path.parent,styles)
        self.assertEqual((len(d['slides']),d['duration']),(13,180))
        self.assertEqual(sum(c['seconds'] for c in d['slides'][:4]),60)
        exercise = d['slides'][4]
        self.assertEqual(exercise['timer'],20)
        self.assertNotIn('captions',exercise)
        self.assertEqual(d['slides'][6]['variant'],'payment')
        self.assertTrue(d['cinema'])

    def test_narrated_demo(self):
        path = ROOT/'examples/twenty-seconds/talk.json'
        d = json.loads(path.read_text(encoding='utf-8'))
        d['slides'][-1]['audio']['music'] = d['slides'][0]['audio']['music']
        stage['prepare'](d,path.parent,styles)
        self.assertEqual(d['duration'],60)
        self.assertEqual(len(d['clips']),8)
        self.assertEqual(d['slides'][0]['audio']['music'],d['slides'][-1]['audio']['music'])
        self.assertTrue(d['slides'][0]['backdrop'].startswith('data:image/webp'))
        html = stage['compile_deck'](d,styles)
        self.assertNotIn('media/ask.mp3',html)
        self.assertIn('createStageMix',html)

    def test_invalid_media(self):
        for cue in [dict(audio={'voice':'../voice.mp3'}),dict(audio={'music':'LICENSE'}),
                    dict(audio={'loop':True}),dict(audio={'music':'https://example.org/track.mp3'}),
                    dict(audio={'voice':'fake','external':True}),dict(backdrop='file.png'),
                    dict(captions=[[0,2,'a'],[1,3,'overlap']]),dict(captions=[[0,15,'late']]),
                    dict(captions=[[3,3,'empty']]),dict(captions=[[-1,3,'early']]),
                    dict(style='device-demo',variant='payment')]:
            with self.assertRaises(ValueError):
                prepare(dict(title='Media',**cue))

    def test_escaping(self):
        d = prepare(dict(title='</script><script>BAD()</script>'))
        doc = stage['compile_deck'](d,styles)
        self.assertNotIn('<script>BAD()',doc)
        self.assertNotIn('@@DATA@@',doc)
        self.assertIn("connect-src 'none'",doc)

    def test_cli(self):
        with tempfile.TemporaryDirectory() as td:
            file = Path(td) / 'a talk.html'
            for name in ['pitch','report','human-advantage']:
                brief = S/'assets'/'examples'/(name+'.json')
                count=len(json.loads(brief.read_text())['slides'])
                menu=Path(td)/'menu.html'
                run(CLI,'choose',name,'--slides',str(count),'-o',menu,'--force')
                answer=['--reply','2',menu.with_suffix('.jsonl')]
                run(CLI,'check',brief,*answer)
                run(CLI,'build',brief,*answer,'-o',file,'--force')
                run(CLI,'build',brief,*answer,'-o',file,code=1)
            run(CLI,'gallery','--reference-only','-o',file,'--force')
            doc = file.read_text(encoding='utf-8')
            raw = re.search('<script id="content" type="application/json">(.*?)</script>',doc)[1]
            self.assertEqual(len(json.loads(raw)['deck']['slides']),len(styles))

    def test_wait_for_choice(self):
        with tempfile.TemporaryDirectory() as td:
            base=Path(td)
            out=base/'talk.html'
            brief=base/'brief.json'
            first=base/'first.html'
            second=base/'second.html'
            stream=first.with_suffix('.jsonl')
            def deck(n,**fields):
                brief.write_text(json.dumps(dict(title='Town',slides=[dict(title=str(i)) for i in range(n)],**fields)))
            deck(100)
            self.assertIn('No design choice',run(CLI,'build',brief,'-o',out,code=1))
            run(CLI,'gallery','--collection','studio','-o',out,code=1)
            run(CLI,'gallery','--collection','journeys','-o',out,code=1)
            run(CLI,'choose','Town','-o',first)
            self.assertFalse(out.exists())
            sid,opts=stage['DESIGN']['offered'](stream)
            self.assertEqual(len(opts),5)
            self.assertEqual({o['slides'] for o in opts},{8})
            def reject(*args):
                run(CLI,'build',brief,*args,'-o',out,'--force',code=1)
                self.assertFalse(out.exists())
            reject('--reply','1',stream)
            deck(8,design=opts[0]['design'])
            reject()
            reject('--reply','2',stream)
            deck(8)
            for value in ('', '0', '6','auto','sure','2, 0 slides','2, 151 slides'):
                reject('--reply',value,stream)
            a=base/'answer.json'
            event=dict(surfaceId=sid,sourceComponentId='choose-1',name='chooseDesign',context=opts[0])
            def save():
                a.write_text(json.dumps(dict(version=stage['DESIGN']['VERSION'],action=event)))
            save()
            run(CLI,'choose','Town','-o',second)
            reject('--selection',a,second.with_suffix('.jsonl'))
            event['context']=dict(opts[0],slides=100)
            save()
            deck(100)
            reject('--selection',a,stream)
            deck(6)
            run(CLI,'build',brief,'--reply','2, 6 slides',stream,'-o',out)
            raw=re.search('<script id="content" type="application/json">(.*?)</script>',out.read_text(encoding='utf8'))[1]
            doc=json.loads(raw)['deck']
            self.assertEqual(len(doc['slides']),6)
            self.assertEqual(doc['design'],opts[1]['design'])
            self.assertTrue(all(c['direction']['id']==doc['design'] for c in doc['slides']))

    def test_selection_by_name_and_explicit_count(self):
        sel=stage['DESIGN']
        with tempfile.TemporaryDirectory() as td:
            file=Path(td)/'list.html'
            run(CLI,'choose','The future city','--taste','3d zoomy art','--slides','12','-o',file)
            stream=file.with_suffix('.jsonl')
            sid,options=sel['offered'](stream)
            self.assertTrue(any(sel['ROWS'][o['design']]['family']=='Zoom art' for o in options))
            for option in options:
                self.assertEqual(option['slides'],12)
                self.assertEqual(sel['reply'](sel['ROWS'][option['design']]['name'],stream),option)
                self.assertEqual(sel['reply'](option['design'],stream),option)
            self.assertTrue(all('3d' in d['keywords'] for d in sel['rank']('City','3d only zoomy art')))
            self.assertEqual(sel['reply']('1, 100 slides',stream)['slides'],100)

    def test_install(self):
        for agent, parent in [('shared','.agents/skills'),('codex','.agents/skills'),('gemini','.agents/skills'),
                              ('antigravity','.agents/skills'),('opencode','.opencode/skills'),
                              ('claude','.claude/skills'),('hermes','.hermes/skills'),('openclaw','skills')]:
            with tempfile.TemporaryDirectory() as td:
                args = [ROOT/'install.py','--for',agent,'--project',td]
                dest = Path(td) / parent / NAME
                run(*args,'--dry-run')
                self.assertFalse(dest.exists())
                run(*args)
                self.assertTrue((dest/'SKILL.md').is_file())
                self.assertIn('precision-launch',run(dest/'scripts'/'stage.py','catalog'))
                run(*args,code=2)

if __name__ == '__main__':
    unittest.main(verbosity=2)
