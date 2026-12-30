"""R2 panel-label refinement; run only on candidate copy, compatible with separate mechanical geometry edits.
Usage: python qa/apply_typography.py [path/to/model.mjs]
The script deliberately leaves all print plane dimensions/transforms and geometry untouched,
and skips relayBody inner label changes (mechanical pass owns these).
"""
from pathlib import Path
import sys,re
p=Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parent.parent/'model.mjs'
s=p.read_text(encoding='utf-8')
assert 'R2_PIXEL_TYPE' not in s, 'R2 typography already applied'
start=s.index('  let grainCanvas;')
# End at the exact old print() closing brace, not at a later helper or section comment.
# Mechanical work may place geometry helpers between print and Lathed annulus.
marker='name,x,y,z);\n  }\n'
end=s.index(marker,s.index('  function print(',start))+len(marker)
old=s[start:end]
new='''  // R2_PIXEL_TYPE: paint in physical canvas pixels; no subpixel CSS font sizes.
  // Optical micrograin remains periodic, muted and compressible for GLB PNG export.
  let grainCanvas;
  function applyPanelGrain(c,w,h){
    if(!grainCanvas){
      grainCanvas=document.createElement('canvas');grainCanvas.width=128;grainCanvas.height=128;
      const gr=grainCanvas.getContext('2d');let r=58771;
      const rand=()=>{r=(1664525*r+1013904223)>>>0;return r/4294967296};
      for(let j=0;j<360;j++){
        gr.fillStyle=rand()<.50?'rgba(255,253,246,.075)':'rgba(71,74,69,.030)';
        const x=Math.floor(rand()*64)*2,y=Math.floor(rand()*64)*2;
        gr.fillRect(x,y,2,2);
      }
    }
    const pattern=c.createPattern(grainCanvas,'repeat');if(pattern){c.fillStyle=pattern;c.fillRect(0,0,w,h);}
  }
  function print(p,name,w,h,x,y,z,draw,bg=C.paper,density=255) {
    const cn=document.createElement('canvas'),isPanel=bg===C.ivory&&w>2;
    // Dense small labels; large panels cap long side + total raster budget.
    const d=Math.min(isPanel?Math.max(390,Math.min(density,428)):Math.max(density,690),2048/Math.max(w,h),Math.sqrt((isPanel?2.8e6:9e5)/(w*h)));
    cn.width=Math.max(2,Math.round(w*d));cn.height=Math.max(2,Math.round(h*d));
    const c=cn.getContext('2d',{alpha:false}),sx=cn.width/w,sy=cn.height/h;
    c.fillStyle=typeof bg==='string'?bg:'#'+bg.toString(16).padStart(6,'0');c.fillRect(0,0,cn.width,cn.height);
    if(isPanel)applyPanelGrain(c,cn.width,cn.height);
    c.translate(cn.width/2,cn.height/2);c.scale(sx,sy);
    const a={
      txt:(t,X,Y,size=.10,color='#263538',align='center',weight=550,maxWidth)=>{
        c.save();c.setTransform(1,0,0,1,0,0);c.fillStyle=color;
        c.font=weight+' '+Math.max(8,Math.round(size*sy))+'px "Noto Sans CJK SC","Microsoft YaHei","PingFang SC","Noto Sans SC","Source Han Sans SC",sans-serif';
        c.textAlign=align;c.textBaseline='middle';
        if(maxWidth!==undefined)c.fillText(t,cn.width/2+X*sx,cn.height/2-Y*sy,maxWidth*sx);
        else c.fillText(t,cn.width/2+X*sx,cn.height/2-Y*sy);
        c.restore();
      },
      line:(pts,color='#414743',th=.014,dash=[])=>{c.save();c.strokeStyle=color;c.lineWidth=th;c.setLineDash(dash);c.lineJoin='round';c.lineCap='round';c.beginPath();pts.forEach(([X,Y],i)=>i?c.lineTo(X,-Y):c.moveTo(X,-Y));c.stroke();c.restore()},
      rect:(X,Y,W,H,color)=>{c.fillStyle=color;c.fillRect(X,-Y,W,H)},
      triangle:(X,Y,r)=>{c.save();c.strokeStyle='#33372e';c.fillStyle='#e2bb3b';c.lineWidth=.009;c.lineJoin='round';c.beginPath();c.moveTo(X,-Y-r);c.lineTo(X-r*.97,-Y+r*.67);c.lineTo(X+r*.97,-Y+r*.67);c.closePath();c.fill();c.stroke();c.restore()},
      ctx:c,
    };draw(a);const texture=new T.CanvasTexture(cn);if(T.SRGBColorSpace)texture.colorSpace=T.SRGBColorSpace;else if(T.sRGBEncoding)texture.encoding=T.sRGBEncoding;
    texture.generateMipmaps=true;texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipmapLinearFilter;
    texture.anisotropy=8;
    const label=new T.MeshStandardMaterial({map:texture,color:0xffffff,roughness:isPanel?.66:.80,metalness:isPanel?.035:0});
    return mesh(p,new T.PlaneGeometry(w,h),label,name,x,y,z);
  }
'''
s=s.replace(old,new,1)
def swap(a,b):
 global s
 if s.count(a)!=1: raise ValueError(f'expected unique unchanged source snippet: {a[:110]!r}: {s.count(a)}')
 s=s.replace(a,b,1)
# Real panel photo 4490: red KM/SB, neutral trace and title. Small independent gray teaching
# row names are explicitly marked; these are NOT factory pin numbers.
swap("a.txt('DDL-19',-2.04,1.80,.15,'#323a38','left');a.txt('接触器与按钮',1.97,1.8,.092,'#626965','right',450);",
     "a.txt('DDL-19',-2.04,1.80,.167,'#303632','left',640);a.txt('接触器与按钮',1.97,1.8,.105,'#404944','right',550);")
swap("a.line([[-2.08,1.62],[2.08,1.62]],'#74827b',.008);a.txt('仿真触点：斜开／平合',0,1.754,.077,'#476252');",
     "a.line([[-2.08,1.62],[2.08,1.62]],'#67706a',.009);a.txt('虚拟触点示教',0,1.706,.092,'#45574f', 'center',580);")
swap("a.txt('KM'+(k+1),x,1.56,.123,'#903c3b');",
     "a.txt('KM'+(k+1),x,1.56,.135,'#8b3432','center',650);")
swap("a.txt('～220V',x,1.22,.092);for(let j=1;j<7;j++)contact(a,x,cy[j],j===6?'nc':'no',pair);",
     """a.txt('～220V',x,1.22,.100,'#323a35','center',550);for(let j=1;j<7;j++)contact(a,x,cy[j],j===6?'nc':'no',pair);
      // Gray marginal teaching row types (not manufacturer terminal IDs).
      const gx=k===0?-1.825:1.825;
      ['线圈','主触点','主触点','主触点','辅常开','辅常开','辅常闭'].forEach((n,i)=>a.txt(n,gx,cy[i],.083,'#414c45','center',580,.30));""")
swap("a.txt('接触器 KM1',0,1.47,.103,'#95423f');a.txt('接触器 KM2',0,.29,.103,'#95423f');",
     "a.txt('接触器 KM1',0,1.47,.115,'#8d3532','center',620);a.txt('接触器 KM2',0,.29,.115,'#8d3532','center',620);")
swap("a.txt('SB'+(b+1),x+.28,byCap-.02,.132,'#944340','left');",
     "a.txt('SB'+(b+1),x+.29,byCap-.02,.145,'#8d3734','left',640);")
swap("a.txt('继 电 接 触 控 制 实 训 （一）',0,-1.906,.095,'#626b65');",
     "a.txt('继电接触控制实训（一）',0,-1.910,.104,'#424943','center',600);a.txt('灰字：教学行名',1.94,-1.902,.082,'#394c44','right',550);")
# Source labels from physical photo1 4495 and user's original close shot.
swap("a.txt('DDL-01',-1.49,1.425,.138,'#46504b','left');a.txt('三相交流电源',0,1.17,.145,'#873f3b');",
     "a.txt('DDL-01',-1.49,1.425,.148,'#303a34','left',630);a.txt('三相交流电源',0,1.17,.149,'#8b3431','center',630);")
swap("a.txt('总开关',-.96,.895,.084,'#8c4840');",
     "a.txt('电源总开关',-1.225,.885,.087,'#923b34','center',610,.48);")
swap("a.txt('电压指示',-.43,.87,.108,'#8c4840');a.txt('三相电压输出',.91,.88,.104,'#8c4840');",
     "a.txt('三相电源电压指示',-.43,.87,.092,'#8c3c36','center',610,.79);a.txt('三相电压输出',.91,.88,.111,'#8c3c36','center',625,.76);")
swap("a.txt(pids[i]+'₁',.16,y,.103);a.txt(pids[i],1.435,y,.139);if(i<3)a.txt('8A',.485,y+.128,.071);",
     "a.txt(pids[i]+'₁',.16,y,.105,'#3f493f','center',560);a.txt(pids[i],1.435,y,.151,'#2c3731','center',670);if(i<3)a.txt('8A',.485,y+.128,.079,'#333b34','center',620);")
swap("a.txt('1.5A',-.12,-.81,.07);a.txt('注意安全',-1.18,-.19,.08);",
     """a.txt('1.5A',-.12,-.81,.08,'#343b36','center',580);
    // Photo1: caution icons below breaker, no fictitious certification marks.
    a.triangle(-1.32,-.115,.086);a.txt('ϟ',-1.32,-.118,.111,'#30372d','center',680);
    a.txt('有电危险',-1.32,-.252,.067,'#30372e','center',620);
    a.triangle(-.99,-.115,.086);a.txt('!',-.99,-.120,.097,'#30372d','center',700);
    a.txt('注意安全',-.99,-.252,.067,'#30372e','center',620);""")
swap("a.txt('PE',1.22,-.99,.076);a.txt('物理按键仅示意 · 仪表非测量',0,-1.38,.082,'#8b5642');",
     "a.txt('PE',1.22,-.99,.084,'#354039','center',620);a.txt('按键仅示意 · 仪表非测量',0,-1.38,.093,'#8b4631','center',620);")
swap("a.txt('FUSE',0,0,.032,'#e5e8df')","a.txt('FUSE',0,0,.037,'#f3f4ec','center',650,.105)")
swap("a.line(pts,'#495551',.009);a.line([[0,-.205],[-.245,-.065]],'#8c3938',.011);a.txt('0    150    300    450',0,.11,.038);a.txt('V',.14,-.102,.10);",
     """a.line(pts,'#3c4943',.008);a.line([[0,-.205],[-.245,-.065]],'#a03b34',.010);
    ['0','150','300','450'].forEach((v,i)=>{const q=(149-118*i/3)*Math.PI/180;a.txt(v,.323*Math.cos(q),cy+.323*Math.sin(q),.038,'#343c35','center',580);});
    a.txt('V',.13,-.103,.106,'#28332d','center',650);""")
# DDL19A marking order and term labels remain passive. Do not add terminal connections.
swap("a.txt('DDL-19A',-1.10,1.80,.133,'#424d47','left');a.txt('待核验',1.10,1.81,.090,'#99504a','right');",
     "a.txt('DDL-19A',-1.10,1.80,.151,'#303a34','left',630);a.txt('待核验',1.10,1.81,.104,'#934138','right',630);")
swap("a.txt('仅观察 · 暂不开放接线',0,-1.845,.090,'#96544a');",
     "a.txt('仅观察 · 暂不开放接线',0,-1.845,.100,'#8e4037','center',620);")
swap("a.txt('三相异步电动机',0,.356,.068,'#273134');a.txt('A',-.735,.153,.10);a.txt('B',-.196,.153,.10);a.txt('C',.34,.153,.10);",
     "a.txt('三相异步电动机',0,.356,.079,'#222c2e','center',630);a.txt('A',-.728,.075,.137,'#22292a','center',650);a.txt('B',-.195,.075,.137,'#22292a','center',650);a.txt('C',.34,.075,.137,'#22292a','center',650);")
swap("a.txt('Z',-.735,-.244,.10);a.txt('X',-.196,-.244,.10);a.txt('Y',.34,-.244,.10);",
     "a.txt('Z',-.728,-.105,.137,'#22292a','center',650);a.txt('X',-.195,-.105,.137,'#22292a','center',650);a.txt('Y',.34,-.105,.137,'#22292a','center',650);")
# Original user motor nameplate showed WDJ26, 380V/Delta, 40W, .3A, 50Hz,
# 1430r/min, insulation E. These are reproduced label fields, not operating instructions.
swap("""a.txt('三相鼠笼式异步电动机',0,.072,.058,'#eff2eb');
    a.line([[-.68,.027],[.68,.027]],'#bec5be',.004);
    a.txt('WDJ26     380 V     Δ     50 Hz',0,-.001,.045,'#e7ebe3');
    a.line([[-.68,-.028],[.68,-.028]],'#bec5be',.003);
    a.txt('40 W     0.3 A      1430 r/min',0,-.063,.044,'#e7ebe3');""",
     """a.txt('三相鼠笼式异步电动机',0,.081,.055,'#f4f5ef','center',650);
    const ink='#f0f1e9',grid='#bcc5bd';
    a.line([[-.69,.112],[.69,.112],[.69,-.112],[-.69,-.112],[-.69,.112]],grid,.004);
    for(const Y of [.049,-.006,-.060])a.line([[-.685,Y],[.685,Y]],grid,.003);
    for(const X of [-.24,.23])a.line([[X,.049],[X,-.112]],grid,.003);
    a.txt('型号 WDJ26',-.46,.022,.041,ink,'center',600,.425);
    a.txt('电压 380 V',0,.022,.041,ink,'center',600,.425);
    a.txt('接法 Δ',.46,.022,.041,ink,'center',600,.425);
    a.txt('功率 40 W',-.46,-.033,.040,ink,'center',600,.425);
    a.txt('电流 0.3 A',0,-.033,.040,ink,'center',600,.425);
    a.txt('频率 50 Hz',.46,-.033,.040,ink,'center',600,.425);
    a.txt('1430 r/min',-.46,-.087,.038,ink,'center',590,.425);
    a.txt('绝缘等级 E',0,-.087,.038,ink,'center',590,.425);
    a.txt('铭牌据照片',.46,-.087,.036,ink,'center',550,.425);""")
p.write_text(s,encoding='utf-8')
print('R2 typography applied:',p)
