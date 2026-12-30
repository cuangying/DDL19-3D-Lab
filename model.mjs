// DDL-19 workshop — local, procedural Three.js model. No photo textures or external assets.
// +X right, +Y up, +Z towards student. Dimensions illustrative, not manufacturing data.
// V2 geometry lock: component transforms, 50 sockets, pick-proxy transforms and 18 teaching contacts unchanged.
// R2: solid molded geometry, sunken metal fasteners, local appearance refinements; no new circuit IDs.
export function buildLab(T, scene) {
  const root=new T.Group(); root.name='THETDY-6C｜空间示意';scene.add(root);
  const boxes=new T.BoxGeometry(1,1,1), disk=new T.CylinderGeometry(1,1,1,24), ball=new T.SphereGeometry(1,12,8);
  const mats=new Map(), buckets=new Map(), terminals=new Map(), buttons=new Map(), coilIndicators=[], powerIndicators=[], contactSlides=[], allButtonCaps=[];
  const C={ivory:0xddd9cc,paper:0xece9df,frame:0x47504d,metal:0xc7cbc8,edge:0x83908d,dark:0x263338,red:0xc93d43,yellow:0xecbd30,green:0x008750,blue:0x1689c1,black:0x242b30,brass:0xa58e58,orange:0xe58523};
  const proofTag='外观据照片；内部通断未经实测';
  const colorNames=new Map([[C.red,'红'],[C.yellow,'黄'],[C.green,'绿'],[C.blue,'蓝'],[C.black,'黑']]);
  function mat(c,mt=0,r=.65){let k=[c,mt,r].join(':');if(!mats.has(k))mats.set(k,new T.MeshStandardMaterial({color:c,roughness:r,metalness:mt}));return mats.get(k)}
  const g=(parent,name,x=0,y=0,z=0)=>{const a=new T.Group();a.name=name;a.position.set(x,y,z);parent.add(a);return a;};
  const detailGroups=[],detailMap=new WeakMap(),socketAlternatives=new WeakMap(),lodSwaps=[];
  function decor(parent){
    if(!detailMap.has(parent)){
      const p=g(parent,'微小非交互细节（低画质可省略）');
      p.userData.detailLevel='decorative';detailGroups.push(p);detailMap.set(parent,p);
    }
    return detailMap.get(parent);
  }
  function part(parent,geo,m,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0){
    // Batch repeated fixed parts within each component, retaining editable parametric source.
    let mm=buckets.get(parent);if(!mm)buckets.set(parent,mm=new Map());let gg=mm.get(m);if(!gg)mm.set(m,gg=[]);
    const matrix=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz));gg.push([geo,matrix]);
  }
  const box=(p,x,y,z,w,h,d,c,mt=0,r=.65)=>part(p,boxes,mat(c,mt,r),x,y,z,w,h,d);
  const cylZ=(p,x,y,z,r,d,c,mt=0)=>part(p,disk,mat(c,mt),x,y,z,r,d,r,Math.PI/2);
  const cylX=(p,x,y,z,r,d,c,mt=0)=>part(p,disk,mat(c,mt),x,y,z,r,d,r,0,0,-Math.PI/2);
  function mesh(p,geo,m,name,x,y,z) {const o=new T.Mesh(geo,m);o.name=name;o.position.set(x,y,z);p.add(o);return o;}
  function bake(){
    const a=new T.Vector3(),n=new T.Vector3(),nn=new T.Matrix3();
    function combine(pieces,compact=false){
      const pos=[],norm=[],indices=[];
      for(const [shape,mi] of pieces){
        const geo=compact?(socketAlternatives.get(shape)||shape):shape;
        const p=geo.attributes.position,no=geo.attributes.normal,base=pos.length/3;nn.getNormalMatrix(mi);
        for(let j=0;j<p.count;j++){a.fromBufferAttribute(p,j).applyMatrix4(mi);n.fromBufferAttribute(no,j).applyNormalMatrix(nn);pos.push(a.x,a.y,a.z);norm.push(n.x,n.y,n.z);}
        if(geo.index){for(let j=0;j<geo.index.count;j++)indices.push(base+geo.index.array[j]);}
        else{for(let j=0;j<p.count;j++)indices.push(base+j);}
      }
      const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.setAttribute('normal',new T.Float32BufferAttribute(norm,3));geom.setIndex(indices);geom.computeBoundingSphere();
      return geom;
    }
    for(const [group,byMaterial] of buckets) for(const [m,pieces] of byMaterial){
      const geom=combine(pieces),obj=mesh(group,geom,m,'固定部件·'+m.color.getHexString(),0,0,0);obj.receiveShadow=true;
      // No duplicate scene nodes or selectable objects. Cache only compact socket-bearing batches.
      if(pieces.some(([shape])=>socketAlternatives.has(shape)))lodSwaps.push({obj,full:geom,compact:combine(pieces,true)});
    }
    buckets.clear();
  }
  // Small rounded solids, with modeled holes. Geometry has no image texture dependency.
  function roundedPath(path,w,h,r,x=0,y=0){
    const a=w/2,b=h/2; r=Math.min(r,a,b);
    path.moveTo(x-a+r,y-b);path.lineTo(x+a-r,y-b);
    path.quadraticCurveTo(x+a,y-b,x+a,y-b+r);path.lineTo(x+a,y+b-r);
    path.quadraticCurveTo(x+a,y+b,x+a-r,y+b);path.lineTo(x-a+r,y+b);
    path.quadraticCurveTo(x-a,y+b,x-a,y+b-r);path.lineTo(x-a,y-b+r);
    path.quadraticCurveTo(x-a,y-b,x-a+r,y-b);return path;
  }
  function circlePath(path,x,y,r,n=20){
    path.moveTo(x+r,y);for(let i=1;i<=n;i++){const q=2*Math.PI*i/n;path.lineTo(x+r*Math.cos(q),y+r*Math.sin(q));}return path;
  }
  function solidRect(w,h,d,r=.012,bev=.005,holes=[]){
    const sh=roundedPath(new T.Shape(),w-2*bev,h-2*bev,r);
    for(const hole of holes){const path=new T.Path();if(hole.radius)circlePath(path,hole.x,hole.y,hole.radius,20);
      else roundedPath(path,hole.w,hole.h,hole.r,hole.x,hole.y);
      sh.holes.push(path);}
    return new T.ExtrudeGeometry(sh,{depth:d-2*bev,steps:1,curveSegments:4,bevelEnabled:true,bevelSegments:2,bevelThickness:bev,bevelSize:bev});
  }
  // A pan head has a real, cross-shaped depressed cavity rather than two painted bars.
  const headOutline=circlePath(new T.Shape(),0,0,1,20),headCut=new T.Path();
  const cross=[[-.15,-.67],[.15,-.67],[.15,-.15],[.67,-.15],[.67,.15],[.15,.15],[.15,.67],[-.15,.67],[-.15,.15],[-.67,.15],[-.67,-.15],[-.15,-.15]];
  cross.forEach(([x,y],i)=>i?headCut.lineTo(x,y):headCut.moveTo(x,y));headCut.closePath();headOutline.holes.push(headCut);
  const screwHead=new T.ExtrudeGeometry(headOutline,{depth:.26,steps:1,curveSegments:1,bevelEnabled:true,bevelThickness:.03,bevelSize:.03,bevelSegments:1});
  // Local canvas sign with coordinates in model units. Printing is planar; every jack, switch,
  // enclosure, gauge, relay, rotor and connector rim is true geometric mesh.
  // R2_PIXEL_TYPE: paint in physical canvas pixels; no subpixel CSS font sizes.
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
  // Lathed annulus is hollow rather than a painted dot; cavity has a contact sleeve and dark bore.
  function annulus(profile,n=24){let a=new T.LatheGeometry(profile.map(([r,z])=>new T.Vector2(r,z)),n);a.rotateX(Math.PI/2);return a;}
  function socketProfile(full,low,n=24,nLow=16){
    const high=annulus(full,n);socketAlternatives.set(high,annulus(low,nLow));return high;
  }
  // The two levels have identical radial envelopes and physical mouth Z. Learned anchors do not move.
  const jackRim=socketProfile(
    [[.066,.002],[.110,.003],[.123,.013],[.127,.035],[.116,.059],[.099,.068],[.081,.069],[.068,.062],[.062,.013],[.066,.002]],
    [[.066,.002],[.116,.008],[.127,.035],[.115,.061],[.081,.069],[.066,.055],[.062,.013],[.066,.002]],24,16);
  const baseProfile=[[.075,.001],[.131,.001],[.130,.010],[.075,.010],[.075,.001]];
  const jackBase=socketProfile(baseProfile,baseProfile,18,16);
  // Wider, fluted motor posts use their original mouth height, even in the smooth variant.
  const motorRim=socketProfile(
    [[.066,.002],[.111,.002],[.126,.008],[.126,.050],[.117,.065],[.092,.071],[.073,.067],[.064,.056],[.062,.013],[.066,.002]],
    [[.066,.002],[.126,.008],[.126,.048],[.107,.067],[.092,.071],[.064,.056],[.062,.013],[.066,.002]],24,16);
  const smallMotorFlute=new T.BoxGeometry(.012,.029,.043);
  const jackSleeve=socketProfile(
    [[.046,.010],[.064,.014],[.064,.049],[.061,.054],[.055,.055],[.050,.052],[.048,.036],[.046,.010]],
    [[.046,.010],[.064,.014],[.064,.049],[.055,.055],[.050,.049],[.046,.010]],20,16);
  const hitMat=new T.MeshBasicMaterial({visible:false});hitMat.name='仅用于触控拾取（不渲染）';
  const dataHints=[];
  function jack(p,id,label,color,x,y,z=0,scale=1,mod='',usable=true){
    const isMotor=mod==='电动机';
    part(p,jackBase,mat(0x424746,.04,.52),x,y,z,scale,scale,scale);
    part(p,isMotor?motorRim:jackRim,mat(color,.05,.28),x,y,z,scale,scale,scale);
    part(p,jackSleeve,mat(C.brass,.56,.27),x,y,z,scale,scale,scale);
    if(isMotor)for(let j=0;j<20;j++){
      const q=j*Math.PI/10;part(decor(p),smallMotorFlute,mat(color,.05,.28),x+.122*scale*Math.cos(q),y+.122*scale*Math.sin(q),z+.032*scale,scale,scale,scale,0,0,q);
    }
    cylZ(p,x,y,z+.006*scale,.059*scale,.007*scale,0x192222);
    if(!id||!usable)return;
    const hit=mesh(p,ball,hitMat,'触控｜'+id,x,y,z+.058*scale);hit.scale.set(.157*scale,.157*scale,.066*scale);hit.userData.terminalId=id;hit.userData.virtualId=id;
    const entry={position:new T.Vector3(),mesh:hit,label,color,module:mod,physicalNote:proofTag};
    terminals.set(id,entry);dataHints.push([p,new T.Vector3(x,y,z+.077*scale),entry]);
  }
  function screw(p,x,y,z,s=.04,washer=true){
    if(washer)cylZ(p,x,y,z-.003,s*1.17,.012,0x777e79,.39);
    // The dark floor is beneath the open cross, not a surface mark. Head stays inside the old screw envelope.
    cylZ(p,x,y,z+.003,s*.93,.010,0x555f58,.32);
    part(p,screwHead,mat(0xc6cbc7,.57,.25),x,y,z+.006,s*.95,s*.95,s*.60);
  }
  // V1 front plates intersected by .020. Narrow the power enclosure/trim only, not a terminal or component transform.
  function plate(p,w,h){
    box(p,0,0,-.122,w+.018,h+.018,.20,0x969c98,.34);
    part(p,solidRect(w,h,.080,.014,.005),mat(C.ivory,.06,.51),0,0,-.077);
    box(p,0,h/2-.006,-.004,w-.036,.012,.01,0xece8db,.22);
    box(p,0,-h/2+.006,-.004,w-.036,.012,.01,0xa7aca6,.25);
  }
  function handle(p,x,y,z,w,h=.145){
    // Rounded solid U-shaped aluminium pull. Extruded in Y, open cavity in front of the case.
    const bevel=Math.min(.027,.012+h*.115),extra=bevel-.012;
    const a=w/2-extra,b=.085,d=.205-extra,curve=.105,shape=new T.Shape();
    shape.moveTo(-a,.010+extra);shape.lineTo(-a,d-curve);shape.quadraticCurveTo(-a,d,-a+curve,d);
    shape.lineTo(a-curve,d);shape.quadraticCurveTo(a,d,a,d-curve);shape.lineTo(a,.010+extra);
    shape.lineTo(a-b,.010+extra);shape.lineTo(a-b,d-curve);shape.quadraticCurveTo(a-b,d-b,a-curve,d-b);
    shape.lineTo(-a+curve,d-b);shape.quadraticCurveTo(-a+b,d-b,-a+b,d-curve);shape.lineTo(-a+b,.010+extra);shape.closePath();
    const depth=h-2*extra;
    const e=new T.ExtrudeGeometry(shape,{depth,steps:1,curveSegments:8,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:3});e.translate(0,0,-depth/2);
    part(p,e,mat(0xd4d8d4,.57,.31),x,y,z,1,1,1,Math.PI/2);
    for(const side of [-1,1])box(p,x+side*(a-b/2),y,z,.11,h+.018,.026,0xa7b0aa,.38);

  }
  function indicator(p,x,y,z,r,col,arr){
    cylZ(p,x,y,z,r*1.17,.035,0x424b46,.2);
    const m=new T.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.04,metalness:.12,roughness:.22});
    const o=mesh(p,ball,m,'状态指示灯',x,y,z+.025);o.scale.set(r,r,.041);if(arr)arr.push(m);return o;
  }
  // Contacts are graphically overlaid on the original printed symbols, not new physical fittings.
  const contactFlags=[],openInk=mat(0xb66c28,.06,.67),closedInk=mat(0x157362,.08,.55);
  function movingContact(p,x,y,nc,source,i){
    const pivot=g(p,'虚拟触点示教片｜'+source+(i+1)+(nc?' 常闭':' 常开'),x+.09,y,.026);
    const blade=mesh(pivot,boxes,nc?closedInk:openInk,'仿真分合指示',-.116,0,0);
    blade.scale.set(.232,.029,.016);pivot.rotation.z=nc?0:.415;
    cylZ(p,x+.09,y,.027,.023,.022,0x52584e,.07);
    cylZ(p,x-.135,y,.026,.023,.018,0x52584e,.07);
    contactFlags.push({pivot,blade,nc,source,i,last:nc});
  }
  function contact(a,x,y,kind,span=1.12){
    const l=x-span/2,r=x+span/2;
    a.line([[l,y],[x-.05,y]]);a.line([[x+.09,y],[r,y]]);
    if(kind==='nc'){a.line([[x-.13,y+.08],[x+.091,y]],'#39403f',.018);a.line([[x-.05,y],[x-.05,y+.047]]);}
    else a.line([[x-.13,y-.095],[x+.091,y]],'#39403f',.018);
  }
  const bench=g(root,'THETDY-6C｜实训台外框（示意）');
  // Rack and work surface; no fabricated sockets on unpictured modules.
  box(bench,0,1.83,-.46,10.55,4.55,.42,0x414f50,.32);
  box(bench,0,1.86,-.255,10.36,4.28,.15,0xa0aaa4,.24);
  box(bench,0,3.982,-.10,10.46,.062,.13,0xc2c7c4,.32);
  box(bench,0,-.12,-.17,10.45,.070,.12,0xb2bcb7,.32);
  for(const s of [-1,1]){
    box(bench,s*5.31,1.76,-.38,.17,4.79,.66,0xaaafab,.58);
    box(bench,s*5.29,1.76,-.023,.105,4.82,.065,0xc5c9bf,.38);
    box(bench,s*5.06,-.58,.60,.16,.60,1.85,0x45565a,.38);
    box(bench,s*5.06,-.885,.60,.27,.04,2.05,0x2a3333,.06);
  }
  box(bench,0,4.10,-.26,10.77,.16,.71,0xb3b9b3,.42);
  box(bench,0,-.36,.83,10.78,.22,3.00,0x68736e,.26);
  box(bench,0,-.227,.83,10.78,.055,3.00,0x92918a,.12,.76);
  box(bench,0,-.36,2.343,10.78,.145,.033,0x344649,.46);
  box(bench,0,-.326,2.369,10.25,.014,.008,0xc0b991,.14);
  print(bench,'框架标识',2.55,.22,-3.63,3.87,-.144,a=>{a.txt('THETDY-6C   /   实训台示意',0,0,.135,'#dde4de')},0x485557,330);
  print(bench,'实训装置横梁铭牌（参考）',6.4,.122,.15,4.104,.099,a=>{a.txt('电 子 技 术 实 训 装 置',0,0,.104,'#36413d')},0xbfc4bf,320);
  // Main relay panel (photo 05). Its left / right jack columns and row ordering are retained.
  const ctl=g(root,'DDL-19｜继电接触控制实训（一）',.30,1.79,.004);
  const cw=4.47,ch=4.03, cy=[1.40,1.066,.733,.400,.066,-.267,-.600], mid=[-1.12,1.12], pair=.76;
  const rowCode=['C','M1','M2','M3','N1','N2','NC'],rowC=[C.red,C.yellow,C.green,C.red,C.blue,C.blue,C.black];
  const rowNames=['线圈','主触点一','主触点二','主触点三','辅助常开一','辅助常开二','辅助常闭'];
  const btnX=[-1.47,0,1.47], byNO=-.995,byNC=-1.272,byCap=-1.685;
  plate(ctl,cw,ch);
  print(ctl,'接触器和按钮板面印刷',cw-.026,ch-.026,0,0,.001,a=>{
    a.txt('DDL-19',-2.04,1.80,.167,'#303632','left',640);a.txt('接触器与按钮',1.97,1.8,.105,'#404944','right',550);
    a.line([[-2.02,-.81],[-2.02,1.61],[2.02,1.61],[2.02,-.81]],'#535b55',.007);
    a.line([[-.74,-.86],[-.74,-1.79]],'#60645d',.007);a.line([[.74,-.86],[.74,-1.79]],'#60645d',.007);
    a.line([[-2.08,1.62],[2.08,1.62]],'#67706a',.009);a.txt('虚拟触点示教',0,1.706,.092,'#45574f', 'center',580);
    mid.forEach((x,k)=>{
      a.txt('KM'+(k+1),x,1.56,.135,'#8b3432','center',650);a.line([[x-pair/2,cy[0]],[x-.11,cy[0]]]);a.line([[x+.11,cy[0]],[x+pair/2,cy[0]]]);
      a.line([[x-.11,cy[0]-.084],[x-.11,cy[0]+.084],[x+.11,cy[0]+.084],[x+.11,cy[0]-.084],[x-.11,cy[0]-.084]]);
      a.txt('～220V',x,1.22,.100,'#323a35','center',550);for(let j=1;j<7;j++)contact(a,x,cy[j],j===6?'nc':'no',pair);
      // Gray marginal teaching row types (not manufacturer terminal IDs).
      const gx=k===0?-1.825:1.825;
      ['线圈','主触点','主触点','主触点','辅常开','辅常开','辅常闭'].forEach((n,i)=>a.txt(n,gx,cy[i],.083,'#414c45','center',580,.30));
      a.line([[x,cy[1]+.045],[x,cy[6]-.045]],'#68716e',.006,[.055,.045]);
    });
    a.txt('接触器 KM1',0,1.47,.115,'#8d3532','center',620);a.txt('接触器 KM2',0,.29,.115,'#8d3532','center',620);
    a.line([[-2.04,-.817],[2.04,-.817]],'#84918b',.009);
    btnX.forEach((x,b)=>{contact(a,x,byNO,'no',.78);contact(a,x,byNC,'nc',.78);
      a.line([[x,byNO-.034],[x,byNC-.041]],'#78837d',.008,[.025,.028]);
      a.txt('SB'+(b+1),x+.29,byCap-.02,.145,'#8d3734','left',640);});
    a.txt('继电接触控制实训（一）',0,-1.910,.104,'#424943','center',600);a.txt('灰字：教学行名',1.94,-1.902,.082,'#394c44','right',550);
  },C.ivory,510);
  handle(ctl,0,1.887,.007,1.98);
  handle(ctl,0,-1.945,.009,2.12,.060);
  for(const x of [-2.124,2.124])for(const y of [1.49,-1.46])screw(ctl,x,y,.025,.045);
  for(let k=0;k<2;k++){
    const x=mid[k];
    for(let i=0;i<7;i++)for(const [s,d,cn] of [['L',-1,'左'],['R',1,'右']]){
      jack(ctl,'K'+(k+1)+'.'+rowCode[i]+'.'+s,'KM'+(k+1)+' '+rowNames[i]+'·'+cn,rowC[i],x+d*pair/2,cy[i],.005,.90,'DDL-19');
    }
    indicator(ctl,x,cy[0],.020,.056,0x129858,coilIndicators);
    for(let j=1;j<7;j++)movingContact(ctl,x,cy[j],j===6,'KM',k);
  }
  function relayBody(parent,x,y,which,active=true,scale=1){
    const protectedGroup=g(parent,'KM'+which+' 接触器外形'+(active?'':'（仅外观·待核验）'),x,y,0);protectedGroup.scale.setScalar(scale);
    // DDL-19A was originally undersized. Keep its protected transform unchanged; refine visual geometry only.
    const p=active?protectedGroup:g(protectedGroup,'KM3 局部外壳与凹孔精修');
    if(!active)p.scale.setScalar(.88/scale);
    // Stepped molded shell and undercut shoulders. Four screw wells and the orange slide slot
    // pass through the front piece; the underlying casing forms their recessed bottom.
    const dark=mat(0x232a2b,.04,.53),middle=mat(0x30383a,.05,.49),cover=mat(0x414849,.04,.44);
    part(p,solidRect(.46,.77,.115,.013,.006),dark,0,0,.013);
    part(p,solidRect(.428,.752,.058,.013,.005),middle,0,0,.113);
    for(const side of [-1,1]){
      part(p,solidRect(.034,.728,.087,.006,.003),mat(0x465050,.08,.49),side*.207,0,.121);
      for(let i=0;i<5;i++){const yy=-.205+i*.104;
        box(decor(p),side*.217,yy,.19,.019,.025,.037,0x79847d,.12,.48);
      }
    }
    const screwCenters=[];for(const X of [-.105,.105])for(const Y of [-.289,.289])screwCenters.push({x:X,y:Y,radius:.060});
    const face=solidRect(.397,.740,.084,.018,.005,[...screwCenters,{x:-.115,y:-.026,w:.078,h:.151,r:.008}]);
    part(p,face,cover,0,0,.156);
    // Deep metallic captive screws down inside dark molded wells, below the front surface.
    const liner=annulus([[.057,.154],[.061,.154],[.061,.221],[.059,.231],[.056,.231],[.056,.158],[.057,.154]],20);
    for(const q of screwCenters){
      part(p,liner,mat(0x171d1e,.035,.50),q.x,q.y,0);
      screw(p,q.x,q.y,.169,.041,false);
    }
    // Capped-recess terminal bays at top and bottom; no new editable jacks/IDs.
    for(const side of [-1,1]){
      box(p,0,side*.359,.151,.376,.040,.046,0x151b1c,.04,.43);
      for(const xx of [-.176,-.088,0,.088,.176])box(p,xx,side*.359,.185,.022,.041,.061,0x293133,.05,.43);
      for(const xx of [-.132,-.044,.044,.132]){
        box(p,xx,side*.359,.183,.047,.028,.018,0x7d8882,.35,.41);
        box(decor(p),xx,side*.359,.193,.026,.016,.003,0xb5c0b8,.36,.33);
      }
    }
    print(p,'铭牌（示意）',.271,.100,.021,.135,.242,a=>{a.txt('交流接触器',0,.021,.048,'#eef1ea');a.txt('KM'+which,0,-.027,.044,'#dde3db')},0x414849,1050);
    print(p,'接触器局部标识',.251,.046,0,-.176,.242,a=>{a.txt('辅助触点示意',0,0,.033,'#e8ebe4')},0x414849,1000);
    // The pre-existing orange teaching slider retains its exact animated coordinates.
    box(p,-.115,-.026,.171,.073,.145,.006,0x141b1b,.03,.50);
    const slide=mesh(p,boxes,mat(0xeea732,.15,.48),'吸合指示滑块',-.115,-.004,.254);
    slide.scale.set(.048,.077,.025);if(active)contactSlides.push(slide);
  }
  relayBody(ctl,0,.976,1);relayBody(ctl,0,-.202,2);
  for(let i=0;i<3;i++){
    for(const [code,y,color] of [['NO',byNO,C.blue],['NC',byNC,C.black]])for(const [side,d,cn] of [['L',-1,'左'],['R',1,'右']]){
      jack(ctl,'B'+(i+1)+'.'+code+'.'+side,'SB'+(i+1)+' '+(code==='NO'?'常开':'常闭')+'·'+cn,color,btnX[i]+d*.39,y,.005,.84,'DDL-19');
    }
    movingContact(ctl,btnX[i],byNO,false,'SB',i);movingContact(ctl,btnX[i],byNC,true,'SB',i);
    const px=btnX[i],py=byCap;
    cylZ(ctl,px,py,.075,.241,.14,0xa9b2ad,.23);
    const bezel=annulus([[.188,.128],[.212,.128],[.241,.114],[.241,.138],[.225,.161],[.208,.177],[.188,.175],[.188,.128]]);
    part(ctl,bezel,mat(0xdde0db,.4,.29),px,py,0);
    cylZ(ctl,px,py,.163,.210,.053,0x343c38,.36);
    const color=[C.orange,0x13af5a,C.red][i],o=mesh(ctl,disk,mat(color,.16,.35),'操作按钮 SB'+(i+1),px,py,.214);o.rotation.x=Math.PI/2;o.scale.set(.181,.071,.181);o.userData.buttonId='B'+(i+1);buttons.set('B'+(i+1),o);allButtonCaps.push(o);
  }
  // DDL-01: meter, source indication and single right-hand column. PE is NOT a working jack.
  const pw=3.18,ph=3.21,power=g(root,'DDL-01｜三相电源（局部参考）',-3.55,1.94,.002);plate(power,pw,ph);
  const pRows=[.644,.274,-.096,-.466],PC=[C.yellow,C.green,C.red,C.black],pids=['U','V','W','N'];
  print(power,'三相电源面板印刷',pw-.025,ph-.025,0,0,.001,a=>{
    a.txt('DDL-01',-1.49,1.425,.148,'#303a34','left',630);a.txt('三相交流电源',0,1.17,.149,'#8b3431','center',630);
    a.txt('电源总开关',-1.225,.885,.087,'#923b34','center',610,.48);
    a.txt('AC 220V',-1.06,1.05,.073);a.txt('L',-1.25,1.185,.069);a.txt('N',-1.25,.945,.069);a.txt('PE',-1.27,-1.34,.069);
    a.txt('三相电源电压指示',-.43,.87,.092,'#8c3c36','center',610,.79);a.txt('三相电压输出',.91,.88,.111,'#8c3c36','center',625,.76);
    pRows.forEach((y,i)=>{a.line([[.25,y],[1.23,y]],i<3?['#a18c38','#42744e','#994c48'][i]:'#48504c',.012);
      a.txt(pids[i]+'₁',.16,y,.105,'#3f493f','center',560);a.txt(pids[i],1.435,y,.151,'#2c3731','center',670);if(i<3)a.txt('8A',.485,y+.128,.079,'#333b34','center',620);});
    a.txt('电压指示切换',-.44,-.24,.077);a.txt('U-V',-.68,-.34,.064);a.txt('V-W',-.44,-.37,.064);a.txt('W-U',-.20,-.34,.064);
    a.txt('急停',-1.42,-.80,.073,'#9e423d');a.txt('启动',-1.00,-.868,.096);a.txt('停止',-.53,-.868,.096);a.txt('复位',.20,-.868,.096);a.txt('告警',.68,-.868,.096);
    a.txt('1.5A',-.12,-.81,.08,'#343b36','center',580);
    // Photo1: caution icons below breaker, no fictitious certification marks.
    a.triangle(-1.32,-.115,.086);a.txt('ϟ',-1.32,-.118,.111,'#30372d','center',680);
    a.txt('有电危险',-1.32,-.252,.067,'#30372e','center',620);
    a.triangle(-.99,-.115,.086);a.txt('!',-.99,-.120,.097,'#30372d','center',700);
    a.txt('注意安全',-.99,-.252,.067,'#30372e','center',620);
    a.txt('PE',1.22,-.99,.084,'#354039','center',620);a.txt('按键仅示意 · 仪表非测量',0,-1.38,.093,'#8b4631','center',620);
  },C.ivory,520);
  for(const x of [-1.542,1.542])for(const y of [1.31,-1.25])screw(power,x,y,.021,.041);
  for(let i=0;i<4;i++){
    jack(power,'P.'+pids[i],'电源 '+pids[i],PC[i],1.21,pRows[i],.006,.92,'DDL-01');
    if(i<3){
      cylZ(power,.47,pRows[i],.048,.092,.085,0x303332,.09);
      cylZ(power,.47,pRows[i],.094,.071,.023,0x1b2421,.09);
      print(power,'保险帽字样',.115,.105,.47,pRows[i],.107,a=>{a.txt('FUSE',0,0,.037,'#f3f4ec','center',650,.105)},0x1b2421,340);
      indicator(power,.84,pRows[i],.025,.045,PC[i],powerIndicators);
    }
  }
  // Compact left breaker and meter bezels; devices are passive appearance only.
  box(power,-1.225,.50,.061,.60,.62,.13,0xb0b5ad,.08);
  box(power,-1.225,.52,.151,.53,.51,.06,0xe6e5da,.02);
  for(const x of [-1.405,-1.225,-1.045]){
    box(power,x,.42,.196,.147,.17,.056,0x363a39,.04);
    box(power,x,.42,.229,.115,.048,.015,0x767d77,.05);
  }
  box(power,-1.044,.67,.192,.076,.064,.022,0xe1b530,.04);
  print(power,'断路器示意标签',.47,.094,-1.225,.735,.184,a=>{a.txt('三相断路器',0,.013,.049,'#3b4240');a.txt('外观示意',0,-.026,.03,'#626761')},0xe6e5da,410);
  box(power,-.43,.42,.052,.83,.68,.105,0x2b302f,.13);
  print(power,'指针电压表（示意）',.738,.515,-.43,.425,.106,a=>{
    const cx=0,cy=-.205,rr=.291,pts=[];for(let i=0;i<=30;i++){let ang=(31+118*i/30)*Math.PI/180;pts.push([cx+rr*Math.cos(ang),cy+rr*Math.sin(ang)]);a.line([[cx+rr*Math.cos(ang),cy+rr*Math.sin(ang)],[cx+(rr-(i%5===0?.050:.023))*Math.cos(ang),cy+(rr-(i%5===0?.050:.023))*Math.sin(ang)]],'#46514f',.007);}
    a.line(pts,'#3c4943',.008);a.line([[0,-.205],[-.245,-.065]],'#a03b34',.010);
    ['0','150','300','450'].forEach((v,i)=>{const q=(149-118*i/3)*Math.PI/180;a.txt(v,.323*Math.cos(q),cy+.323*Math.sin(q),.038,'#343c35','center',580);});
    a.txt('V',.13,-.103,.106,'#28332d','center',650);
  },0xe5e7df,460);
  cylZ(power,-.44,-.53,.080,.129,.119,0x939e98,.16);
  box(power,-.44,-.49,.153,.039,.116,.019,0xc5cbc3,.18);
  cylZ(power,-1.42,-1.08,.064,.142,.12,0xaaa8a0,.20);cylZ(power,-1.42,-1.08,.14,.128,.10,C.red,.08);
  cylZ(power,-.12,-1.08,.055,.074,.092,0x242b29,.08);
  for(const [x,col] of [[-1.00,C.green],[-.53,C.red]]){cylZ(power,x,-1.084,.058,.144,.111,0xb8bdb6,.58);cylZ(power,x,-1.084,.135,.106,.052,col,.16);}
  cylZ(power,.20,-1.08,.057,.052,.086,0xc5c8b8,.38);indicator(power,.68,-1.08,.016,.044,0xb92630);
  // Seen PE connector is occupied/partly cropped; passive visual only.
  jack(power,null,'PE待核验',C.yellow,1.31,-1.18,.004,.75);cylZ(power,1.31,-1.18,.115,.049,.12,C.black);
  jack(power,null,'左侧可见PE·待核验',C.yellow,-1.42,-1.385,.002,.67);
  jack(power,null,'交流 L · 外观待核验',C.red,-1.41,1.185,.002,.67);
  jack(power,null,'交流 N · 外观待核验',C.black,-1.41,.945,.002,.67);
  handle(power,0,1.441,.007,1.36,.115);handle(power,0,-1.535,.007,1.36,.07);
  // DDL-19A visual reconstruction from the newly supplied reference.
  // KM3 / FR / KT are passive. No new terminal IDs and no invented internal circuit.
  const ext=g(root,'DDL-19A｜外观参考·功能待核验',3.85,1.79,-.008);plate(ext,2.47,ch);
  const exRows=[1.31,.84,.37,-.16],exColors=[C.yellow,C.green,C.red,C.black],ktRows=[-.99,-1.315,-1.64],ktColors=[C.red,C.blue,C.black];
  print(ext,'DDL-19A 设备与待核验说明',2.445,ch-.025,0,0,.001,a=>{
    a.txt('DDL-19A',-1.10,1.80,.151,'#303a34','left',630);a.txt('待核验',1.10,1.81,.104,'#934138','right',630);
    a.line([[-1.14,1.61],[1.14,1.61]],'#849089',.008);
    a.line([[-1.13,-.81],[1.13,-.81]],'#65716a',.008);
    a.line([[.19,1.61],[.19,-.81]],'#65716a',.006);
    a.txt('KM3',-.67,1.55,.11,'#934542');a.txt('FR',.72,1.45,.116,'#934542');
    a.txt('接触器',.015,1.28,.067,'#934542');a.txt('热继电器',-.005,.088,.077,'#934542'); 
    a.line([[-.94,cy[0]],[-.72,cy[0]]]);a.line([[-.61,cy[0]],[-.39,cy[0]]]);a.txt('～220V',-.67,1.22,.064);
    for(let i=1;i<7;i++)contact(a,-.665,cy[i],i===6?'nc':'no',.55);
    for(let i=0;i<3;i++){const y=exRows[i];a.line([[.39,y],[.58,y],[.58,y+.045],[.83,y+.045],[.83,y],[1.01,y]],'#45504a',.009);}
    contact(a,.70,exRows[3],'nc',.62);
    a.txt('保护指示',.72,-.58,.071,'#98534b');
    a.txt('KT',-.69,-.95,.11,'#924b43');a.txt('时间继电器',-.69,-1.065,.079,'#924b43');
    a.txt('KT端子',.66,-.853,.078,'#924b43');
    const y0=ktRows[0];a.line([[.38,y0],[.61,y0],[.61,y0+.067],[.78,y0+.067],[.78,y0],[1.01,y0]],'#45504a',.009);a.txt('KT',.70,y0+.020,.060);a.txt('～220V',.70,y0-.13,.061);
    contact(a,.70,ktRows[1],'no',.62);contact(a,.70,ktRows[2],'nc',.62);
    a.txt('仅观察 · 暂不开放接线',0,-1.845,.100,'#8e4037','center',620);
  },C.ivory,550);
  handle(ext,0,1.918,.007,1.28,.126);handle(ext,0,-1.945,.009,1.30,.060);
  for(let i=0;i<7;i++)for(const xx of [-.94,-.39])jack(ext,null,'KM3 外观孔·功能待核验',rowC[i],xx,cy[i],.002,.67);
  indicator(ext,-.665,cy[0],.016,.043,0x129858);
  relayBody(ext,-.004,.88,3,false,.49);
  for(let i=0;i<4;i++)for(const xx of [.39,1.01])jack(ext,null,'FR 外观孔·功能待核验',exColors[i],xx,exRows[i],.002,.67);
  indicator(ext,.72,-.426,.016,.046,0xb22d30);
  // Recognizable FR thermal-relay shell, reset/trip controls are visual only.
  const fr=g(ext,'FR｜热继电器外壳（功能待核验、不可接线）',0,-.367,.002);
  box(fr,0,0,.064,.42,.58,.12,0x262f30,.10);box(fr,0,-.015,.135,.383,.473,.036,0x4c5554,.15);
  for(const xx of [-.13,-.043,.043,.13])box(fr,xx,.235,.14,.042,.055,.036,0x1d2628,.10);
  print(fr,'FR 面板示意标签',.33,.151,0,.098,.156,a=>{a.txt('FR · 热继电器',0,.046,.036,'#ebeee5');a.txt('参数待核验',0,-.031,.033,'#dfdfd2')},0x455150,450);
  cylZ(fr,-.09,-.045,.172,.037,.034,0xacb7af,.20);cylZ(fr,.085,-.045,.174,.037,.043,C.red,.04);
  for(const xx of [-.11,0,.11])screw(fr,xx,-.189,.154,.025);
  box(ext,-.68,-1.437,.069,.68,.66,.135,0x939589,.14);
  box(ext,-.68,-1.437,.151,.61,.59,.052,0xded9c9,.02);
  cylZ(ext,-.68,-1.437,.188,.198,.038,0xa9aca1,.12);
  print(ext,'KT 指针面盘（示意，参数待核验）',.364,.364,-.68,-1.437,.208,a=>{
    for(let i=0;i<=10;i++){let t=(.21+i*.27)*Math.PI;let r=.141;a.line([[r*Math.cos(t),r*Math.sin(t)],[(r-.023)*Math.cos(t),(r-.023)*Math.sin(t)]],'#d4d9d0',.005);}
    a.txt('KT',0,.103,.048,'#e4e6da');a.txt('待核验',0,-.082,.046,'#d0d4c6');
  },0x313735,500);
  part(ext,boxes,new T.MeshStandardMaterial({color:0xe7ebe2,transparent:true,opacity:.105,roughness:.26,metalness:0,depthWrite:false}),-.68,-1.437,.217,.385,.385,.007);
  cylZ(ext,-.68,-1.437,.234,.073,.07,0x5b625d,.12);
  box(ext,-.68,-1.402,.276,.015,.063,.006,0xd6dbd0,.08);
  for(let i=0;i<3;i++)for(const xx of [.38,1.01])jack(ext,null,'KT 外观孔·功能待核验',ktColors[i],xx,ktRows[i],.002,.67);
  for(const X of [-1.14,1.14])for(const Y of [1.43,-1.48])screw(ext,X,Y,.023,.040);
  // Classroom motor: horizontal ribbed housing, separate rotatable shaft/fan and sloping terminal plate.
  const motor=g(root,'WDJ26｜三相鼠笼式异步电动机（比例示意）',2.93,-.104,1.55);
  motor.rotation.y=-.35;
  box(motor,0,-.036,0,2.03,.125,1.14,0x96a4a0,.55);
  for(const X of [-.72,.72])for(const Z of [-.39,.39]){
    box(motor,X,.087,Z,.27,.21,.25,0x9ca9a6,.29);
    part(motor,disk,mat(0x68736f,.40),X,.068,Z,.087,.025,.087);
    part(motor,new T.CylinderGeometry(.066,.066,.046,6),mat(0xc9d1cc,.34,.47),X,.103,Z);
  }
  cylX(motor,0,.45,0,.431,1.66,0xa7b2af,.39);
  for(let i=0;i<18;i++){
    let th=i*2*Math.PI/18;part(motor,boxes,mat(0xc6cfcb,.33,.44),0,.45+.415*Math.cos(th),.415*Math.sin(th),1.56,.085,.033,th);
  }
  for(const sign of [-1,1]){
    const end=annulus([[.090,.010],[.366,.01],[.421,.018],[.435,.031],[.435,.054],[.41,.091],[.356,.127],[.287,.151],[.103,.151],[.090,.010]],24);
    // Annular face with a shallow cast chamfer; extrusion along the same shaft axis.
    part(motor,end,mat(0xb6c0bc,.35,.46),sign*.794,.45,0,1,1,1,0,sign*Math.PI/2,0);
    cylX(motor,sign*.827,.45,0,.434,.040,0xa0aeaa,.31);cylX(motor,sign*.912,.45,0,.287,.068,0xaeb8b5,.29);
    for(let i=0;i<8;i++){let q=i*Math.PI/4;part(decor(motor),boxes,mat(0x919f9a,.21,.5),sign*.918,.45+.353*Math.cos(q),.353*Math.sin(q),.071,.060,.032,q);}
    for(let j=0;j<6;j++){let q=j*Math.PI/3;part(motor,disk,mat(0x667671,.55),sign*.968,.45+.296*Math.cos(q),.296*Math.sin(q),.034,.022,.034,0,0,-Math.PI/2);}
  }
  cylX(motor,1.03,.45,0,.19,.19,0x778581,.6);
  const rotor=g(motor,'转轴·仿真旋转',1.16,.45,0);
  cylX(rotor,0,0,0,.107,.27,0xc5cfc8,.69);box(rotor,.13,.053,0,.06,.064,.054,0x3a6769,.16);
  // Small asymmetric paint mark shows actual shaft rotation, not changing panel orientation.
  part(rotor,boxes,mat(0xd98444,.12,.55),.143,.039,0,.009,.072,.029);
  // Keep lower row of the original terminal plate exposed: old support top Y=.8725 buried X/Y.
  box(motor,-.10,.712,0,1.51,.106,.93,0x364346,.20);
  box(motor,-.10,.739,0,1.51,.043,.96,0x89938d,.20);
  const mp=g(motor,'电机端子盒（依照片排列）',-.13,1.00,.18);
  mp.rotation.x=-.91;
  box(mp,0,0,-.03,1.66,.874,.084,0x252f2e,.18);
  box(mp,0,0,-.090,1.54,.731,.085,0x343d3b,.13);
  // Face text lies in front of all opaque housing geometry. Jack mounts, proxies and anchors unchanged.
  print(mp,'电机接线盒字母',1.608,.838,0,0,.015,a=>{
    a.txt('三相异步电动机',0,.356,.079,'#222c2e','center',630);a.txt('A',-.728,.075,.137,'#22292a','center',650);a.txt('B',-.195,.075,.137,'#22292a','center',650);a.txt('C',.34,.075,.137,'#22292a','center',650);
    a.txt('Z',-.728,-.105,.137,'#22292a','center',650);a.txt('X',-.195,-.105,.137,'#22292a','center',650);a.txt('Y',.34,-.105,.137,'#22292a','center',650);
  },0xb4b9b3,600);
  const motorIds=['A','B','C','Z','X','Y'],motorColors=[C.yellow,C.green,C.red,C.red,C.yellow,C.green];
  for(let i=0;i<6;i++){const xx=[-.532,0,.535][i%3],yy=i<3?.168:-.220;jack(mp,'M.'+motorIds[i],'电机 '+motorIds[i],motorColors[i],xx,yy,.019,1.02,'电动机');}
  for(const X of [-.764,.76])for(const Y of [.353,-.345])screw(mp,X,Y,.029,.03);
  box(motor,-.09,.650,.500,1.44,.266,.100,0x303735,.12);
  print(motor,'电机铭牌（参考照片）',1.41,.232,-.09,.650,.551,a=>{
    a.txt('三相鼠笼式异步电动机',0,.081,.055,'#f4f5ef','center',650);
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
    a.txt('铭牌据照片',.46,-.087,.036,ink,'center',550,.425);
  },0x26312e,480);
  bake();root.updateMatrixWorld(true);
  for(const [parent,vec,out] of dataHints)out.position.copy(parent.localToWorld(vec));
  root.userData={description:'THETDY-6C / DDL-19；仅用于虚拟教学，未经老师核验不得作为实物高压接线依据。',unit:'示意比例，不提供实物尺寸',terminalCount:terminals.size};
  function setDetail(level='high'){
    // Omit only tiny nonessential shape details; no labels, pins, buttons or moving contacts.
    const show=!(level==='low'||level==='smooth'||level===0||level===false);detailGroups.forEach(d=>d.traverse(o=>{o.visible=show;}));
    lodSwaps.forEach(({obj,full,compact})=>{obj.geometry=show?full:compact;});
  }
  let t=0;function update(state={},dt=0){
    const power=!!state.power;powerIndicators.forEach(m=>m.emissiveIntensity=power ? .57 : .04);
    coilIndicators.forEach((m,i)=>{const on=!!state.coils?.[i];m.emissiveIntensity=on?1.18:.04;contactSlides[i].position.y=on?-.060:-.004;});
    allButtonCaps.forEach((o,i)=>o.position.z=state.pressed?.[i] ? .167 : .214);
    for(const f of contactFlags){const actuated=f.source==='KM'?!!state.coils?.[f.i]:!!state.pressed?.[f.i];
      const closed=f.nc?!actuated:actuated;if(closed!==f.last){
        f.pivot.rotation.z=closed?0:.415;f.blade.material=closed?closedInk:openInk;f.last=closed;
      }
    }
    if(state.motor){t=(t+Math.max(0,Math.min(Number(dt)||0,.1))*7.5*(state.direction===-1?-1:1))%(2*Math.PI);rotor.rotation.x=t;}
  }
  return {root,terminals,buttons,update,rotor,setDetail,components:{bench,power,ddl19:ctl,ddl19a:ext,motor},
    focus:{all:[0,1.58,.64],power:[-3.55,1.94,.1],ddl19:[.30,1.79,.12],ddl19a:[3.85,1.8,.1],motor:[2.93,.69,1.73]}};
}
