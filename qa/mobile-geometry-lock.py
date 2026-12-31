#!/usr/bin/env python3
"""V2.0.1 strict R2 Geometry Lock. Usage: python qa/mobile-geometry-lock.py R2 V2.0.1 OUT
Only evidence at OUT is written. Execute the frozen real Three.js suites; no edits to either model.
Requires modern Node (node --test). No packages/network/GPU required.
"""
from pathlib import Path
import sys,hashlib,subprocess,tempfile,json,datetime
if len(sys.argv)!=4:raise SystemExit(__doc__)
base,hot,out=map(lambda p:Path(p).resolve(),sys.argv[1:]);out.mkdir(exist_ok=True,parents=True)
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def save(name,obj): (out/name).write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
pins=json.loads((Path(__file__).parent/'mobile-geometry-lock-pins.json').read_text(encoding='utf8'))
if base==hot:raise SystemExit('Distinct copies required')
pin_results={k:(base/k).is_file() and digest(base/k)==v for k,v in pins.items()}
if not all(pin_results.values()):raise SystemExit('R2 anchor mismatch '+str([p for p,v in pin_results.items() if not v]))
src=(base/'qa/geometry-lock-R2.mjs').read_text(encoding='utf8')
def change(a,b):
 global src
 if src.count(a)!=1:raise RuntimeError('R2 source guard failed: '+a)
 src=src.replace(a,b)
# The old harness assumes R1 wire-builder on the left. Run both *R2* builders on real
# curves with three quality settings on each side, then also verify exact results/source.
change('wireFixture(b,baseline,bt,{isR2:false,allQualities:false})','wireFixture(b,baseline,bt,{isR2:true,allQualities:true})')
change("wb.routeFingerprints[row.exercise+':high']","wb.routeFingerprints[row.exercise+':'+row.quality]")
change("wb.cases.length===7&&wc.cases.length===21", "wb.cases.length===21&&wc.cases.length===21&&equal(wb.cases,wc.cases)&&wb.sourceSHA256===wc.sourceSHA256")
src=src.replace('R1→R2 production wire centerline and caps / cache / clear fixtures','R2→hotfix exact wire geometry source, centerline, caps, cache, clear and quality metrics')
change("Object.values(structuralComparison).every(x=>x.baseline.triangles>0&&x.candidate.triangles>0)","Object.values(structuralComparison).every(x=>x.baseline.triangles>0&&x.identical)")
src=src.replace('R1→R2 actual triangle fingerprints measured (authorized local geometry changes)','R2→hotfix strict equality of all five world triangle multisets')
src=src.replace('Positive evidence of measured changes, NOT a claim that full visible geometry stayed identical. Protected object transforms are gated separately; local bevel, handle, jack, contactor and passive internal shapes are authorized.','Exact world position/triangle counts and hashes required for all five objects; model and GLB byte hashes also checked.')
src=src.replace('R1 operation handlers preserved (source exact)','R2 operation handlers preserved (source exact)')
# Leave all other tests and thresholds intact, including real Node 46 suite (tests are themselves hash-protected).
with tempfile.TemporaryDirectory(prefix='ddl19-lock-harness-') as t:
 harness=Path(t)/'r2-hotfix.mjs';harness.write_text(src,encoding='utf8')
 run=subprocess.run(['node',str(harness),str(base),str(hot)],capture_output=True,encoding='utf8')
 parsed=json.loads(run.stdout)
 if run.stderr:(out/'node-stderr.txt').write_text(run.stderr,encoding='utf8')
node=parsed['checks']
unit=next(a['detail'] for a in node if a['id']=='existing 46 tests')
(out/'original-46.log').write_text(unit['raw'],encoding='utf8')
lock_names=['DDL19-Lab.glb','model.mjs','circuit.mjs','extensions.mjs','circuit.test.mjs','extension.test.mjs','qa/geometry-lock-R2.mjs','export_model.py','EXPORT_MODEL.html']+[str(p.relative_to(base)) for p in sorted((base/'vendor').glob('*')) if p.is_file()]
bytes_checked={r:{'shaR2':digest(base/r),'shaHotfix':digest(hot/r),'bytes':(hot/r).stat().st_size} for r in lock_names}
extra=[{'id':'R2 historical hash anchors match','pass':all(pin_results.values()),'detail':pins}, {'id':'protected model / logic / exporters / dependencies exact bytes', 'pass':all(v['shaR2']==v['shaHotfix'] for v in bytes_checked.values()),'detail':bytes_checked}]
# Verify quality budgets and immutable startup lighting separately (bounds/framing may adapt).
texts=[(d/'app.mjs').read_text(encoding='utf8') for d in (base,hot)]
for marker in ['const QUALITY=','scene.background=new THREE.Color(','const light=new THREE.HemisphereLight(','const sun=new THREE.DirectionalLight(','const fill=new THREE.DirectionalLight(']:
 lines=[next((line for line in s.splitlines() if line.startswith(marker)),None) for s in texts]
 extra.append({'id':'locked startup parameters: '+marker,'pass':lines[0] is not None and lines[0]==lines[1],'detail':lines})
# Compare entire source regions, not just one-line function declarations: selection and scoring
# reject any unexpected drift, while leaving camera/resize, diagnostics and layout out of the lock.
for start,stop in [('const drawables=[]','function updatePins()'),('function pin(which,id,txt)',"$('help').onclick")]:
 parts=[t[t.index(start):t.index(stop,t.index(start))] for t in texts]
 checksums=[hashlib.sha256(x.encode()).hexdigest() for x in parts]
 extra.append({'id':'locked 3D hit & electrical UI code: '+start,'pass':parts[0]==parts[1],
 'detail':{'start':start,'stopExclusive':stop,'R2':checksums[0],'candidate':checksums[1],'bytes':len(parts[1].encode())}})
parsed['checks'].extend(extra);parsed['failures'] += [e for e in extra if not e['pass']]
parsed['totalChecks']=len(parsed['checks']);parsed['failed']=len(parsed['failures']);parsed['passed']=parsed['totalChecks']-parsed['failed'];parsed['pass']=parsed['failed']==0 and run.returncode==0
parsed['target']='DDL-19 V2.0.1 Mobile Compatibility Hotfix';parsed['utc']=datetime.datetime.now(datetime.timezone.utc).isoformat()
# Do not store host-specific source paths or temporary paths on a successful run.
parsed['baseline']='V2.0 R2 (pinned)';parsed['candidate']='V2.0.1'
save('geometry-lock.json',parsed)
print(f"Geometry Lock: {parsed['passed']}/{parsed['totalChecks']}; original tests: {unit['exitCode']}; failures: {[f['id'] for f in parsed['failures']]}")
sys.exit(0 if parsed['pass'] else 1)
