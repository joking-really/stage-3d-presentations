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
    return proc.stdout

class Stage(unittest.TestCase):
    def test_models(self):
        self.assertEqual(len(styles), 24)
        js = '\n'.join(f.read_text(encoding='utf-8') for f in (S/'assets'/'scenes').glob('*.js'))
        self.assertCountEqual(re.findall(r"SCENES\['([a-z-]+)'\]", js), list(styles))
        for row in styles.values():
            self.assertTrue(row['camera'] and row['fit'] and row['avoid'])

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
                run(CLI,'check',brief)
                run(CLI,'build',brief,'-o',file,'--force')
                run(CLI,'build',brief,'-o',file,code=1)
            run(CLI,'gallery','-o',file,'--force')
            doc = file.read_text(encoding='utf-8')
            raw = re.search('<script id="content" type="application/json">(.*?)</script>',doc)[1]
            self.assertEqual(len(json.loads(raw)['deck']['slides']),len(styles))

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
