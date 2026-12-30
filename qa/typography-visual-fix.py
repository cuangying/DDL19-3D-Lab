"""One-shot print-only correction from live R1+typography review.
Run after initial typography on merged R2. No geometry or logic changes.
"""
from pathlib import Path
import sys
p=Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parent.parent/'model.mjs'
s=p.read_text(encoding='utf-8')
pairs=[
("a.txt('电源总开关',-1.02,.885,.087,'#923b34','center',610,.57)", "a.txt('电源总开关',-1.225,.885,.087,'#923b34','center',610,.48)"),
("a.txt('Z',-.728,-.323,.137", "a.txt('Z',-.728,-.105,.137"),
("a.txt('X',-.195,-.323,.137", "a.txt('X',-.195,-.105,.137"),
("a.txt('Y',.34,-.323,.137", "a.txt('Y',.34,-.105,.137")]
for a,b in pairs:
 if s.count(a)==1 and s.count(b)==0:s=s.replace(a,b,1)
 elif s.count(a)==0 and s.count(b)==1:continue
 else:raise SystemExit(f'Conflict: {a}')
p.write_text(s,encoding='utf-8')
print('Four visual label-position fixes completed:',p)
