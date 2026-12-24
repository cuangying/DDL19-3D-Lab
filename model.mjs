// DDL-19 workshop — local, procedural Three.js model. No photo textures or external assets.
// +X right, +Y up, +Z towards student. Dimensions illustrative, not manufacturing data.
export function buildLab(T, scene) {
  const root=new T.Group(); root.name='THETDY-6C｜空间示意';scene.add(root);
  const boxes=new T.BoxGeometry(1,1,1), disk=new T.CylinderGeometry(1,1,1,24), ball=new T.SphereGeometry(1,12,8);
  const mats=new Map(), buckets=new Map(), terminals=new Map(), buttons=new Map(), coilIndicators=[], powerIndicators=[], contactSlides=[], allButtonCaps=[];
  const C={ivory:0xe8e5db,paper:0xece9df,frame:0x334347,metal:0xbac2bd,edge:0x728383,dark:0x263338,red:0xc93d43,yellow:0xecbd30,green:0x008750,blue:0x1689c1,black:0x242b30,brass:0xa58e58,orange:0xe58523};
  const proofTag='外观据照片；内部通断未经实测';
  const colorNames=new Map([[C.red,'红'],[C.yellow,'黄'],[C.green,'绿'],[C.blue,'蓝'],[C.black,'黑']]);
  function mat(c,mt=0,r=.65){let k=[c,mt,r].join(':');if(!mats.has(k))mats.set(k,new T.MeshStandardMaterial({color:c,roughness:r,metalness:mt}));return mats.get(k)}
  const g=(parent,name,x=0,y=0,z=0)=>{const a=new T.Group();a.name=name;a.position.set(x,y,z);parent.add(a);return a;};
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
    for(const [group,byMaterial] of buckets) for(const [m,pieces] of byMaterial){
      const pos=[],norm=[],indices=[];
      for(const [geo,mi] of pieces){
        const p=geo.attributes.position,no=geo.attributes.normal,base=pos.length/3;nn.getNormalMatrix(mi);
        for(let j=0;j<p.count;j++){a.fromBufferAttribute(p,j).applyMatrix4(mi);n.fromBufferAttribute(no,j).applyNormalMatrix(nn);pos.push(a.x,a.y,a.z);norm.push(n.x,n.y,n.z);}
        if(geo.index){for(let j=0;j<geo.index.count;j++)indices.push(base+geo.index.array[j]);}
        else{for(let j=0;j<p.count;j++)indices.push(base+j);}
      }
      const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.setAttribute('normal',new T.Float32BufferAttribute(norm,3));geom.setIndex(indices);geom.computeBoundingSphere();
      const obj=mesh(group,geom,m,'固定部件·'+m.color.getHexString(),0,0,0);obj.receiveShadow=true;
    }
    buckets.clear();
  }
  // Local canvas sign with coordinates in model units. Printing is planar; every jack, switch,
  // enclosure, gauge, relay, rotor and connector rim is true geometric mesh.
  function print(p,name,w,h,x,y,z,draw,bg=C.paper,density=255) {
    const cn=document.createElement('canvas');cn.width=Math.ceil(w*density);cn.height=Math.ceil(h*density);
    const c=cn.getContext('2d');c.fillStyle=typeof bg==='string'?bg:'#'+bg.toString(16).padStart(6,'0');c.fillRect(0,0,cn.width,cn.height);
    c.translate(cn.width/2,cn.height/2);c.scale(cn.width/w,cn.height/h);
    const a={
      txt:(t,X,Y,size=.10,color='#263538',align='center',weight=550)=>{c.save();c.fillStyle=color;c.font=weight+' '+size+'px "Noto Sans CJK SC","Microsoft YaHei","PingFang SC",sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillText(t,X,-Y);c.restore();},
      line:(pts,color='#46504e',th=.014,dash=[])=>{c.save();c.strokeStyle=color;c.lineWidth=th;c.setLineDash(dash);c.lineJoin='round';c.beginPath();pts.forEach(([X,Y],i)=>i?c.lineTo(X,-Y):c.moveTo(X,-Y));c.stroke();c.restore()},
      rect:(X,Y,W,H,color)=>{c.fillStyle=color;c.fillRect(X,-Y,W,H)},
      ctx:c,
    };draw(a);const texture=new T.CanvasTexture(cn);if(T.SRGBColorSpace)texture.colorSpace=T.SRGBColorSpace;else if(T.sRGBEncoding)texture.encoding=T.sRGBEncoding;
    texture.anisotropy=2;
    return mesh(p,new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:texture,color:0xffffff,roughness:.88,metalness:0}),name,x,y,z);
  }
  // Lathed annulus is hollow rather than a painted dot; cavity has a contact sleeve and dark bore.
  function annulus(profile,n=24){let a=new T.LatheGeometry(profile.map(([r,z])=>new T.Vector2(r,z)),n);a.rotateX(Math.PI/2);return a;}
  const jackRim=annulus([[.066,.002],[.109,.002],[.125,.016],[.127,.035],[.115,.060],[.074,.066],[.064,.056],[.062,.013],[.066,.002]]);
  const jackSleeve=annulus([[.056,.013],[.064,.014],[.063,.052],[.058,.055],[.055,.046],[.056,.013]]);
  const hitMat=new T.MeshBasicMaterial({visible:false});hitMat.name='仅用于触控拾取（不渲染）';
  const dataHints=[];
  function jack(p,id,label,color,x,y,z=0,scale=1,mod='',usable=true){
    part(p,jackRim,mat(color,.10,.42),x,y,z,scale,scale,scale);part(p,jackSleeve,mat(C.brass,.60,.37),x,y,z,scale,scale,scale);
    cylZ(p,x,y,z+.012*scale,.059*scale,.011*scale,0x192222);
    if(!id||!usable)return;
    const hit=mesh(p,ball,hitMat,'触控｜'+id,x,y,z+.058*scale);hit.scale.set(.157*scale,.157*scale,.066*scale);hit.userData.terminalId=id;hit.userData.virtualId=id;
    const entry={position:new T.Vector3(),mesh:hit,label,color,module:mod,physicalNote:proofTag};
    terminals.set(id,entry);dataHints.push([p,new T.Vector3(x,y,z+.077*scale),entry]);
  }
  function screw(p,x,y,z,s=.04){
    cylZ(p,x,y,z,s,.019,C.metal,.65);box(p,x,y,z+.011,s*1.45,.008,.002,0x6a7471);box(p,x,y,z+.012,.008,s*1.45,.002,0x6a7471);
  }
  function plate(p,w,h){box(p,0,0,-.122,w+.055,h+.055,.20,0x8e9692,.34);box(p,0,0,-.042,w,h,.080,C.ivory,.04);}
  function handle(p,x,y,z,w){
    box(p,x-w*.46,y,z+.069,.072,.088,.185,C.metal,.50);box(p,x+w*.46,y,z+.069,.072,.088,.185,C.metal,.50);box(p,x,y,z+.177,w,.089,.075,0xc4cac5,.53);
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
  box(bench,0,1.86,-.255,10.36,4.28,.15,0x87918d,.25);
  for(const s of [-1,1]){
    box(bench,s*5.31,1.76,-.38,.17,4.79,.66,0xaaafab,.58);
    box(bench,s*5.29,1.76,-.023,.105,4.82,.065,0xc5c9bf,.38);
    box(bench,s*5.06,-.58,.60,.16,.60,1.85,0x45565a,.38);
    box(bench,s*5.06,-.885,.60,.27,.04,2.05,0x2a3333,.06);
  }
  box(bench,0,4.10,-.26,10.77,.16,.71,0xb3b9b3,.42);
  box(bench,0,-.36,.83,10.78,.22,3.00,0x404f51,.26);
  box(bench,0,-.227,.83,10.78,.055,3.00,0x7b8b87,.18);
  box(bench,0,-.36,2.343,10.78,.145,.033,0x344649,.46);
  box(bench,0,-.326,2.369,10.25,.014,.008,0xc0b991,.14);
  print(bench,'框架标识',2.55,.22,-3.63,3.87,-.144,a=>{a.txt('THETDY-6C   /   实训台示意',0,0,.135,'#dde4de')},0x485557,330);
  // Main relay panel (photo 05). Its left / right jack columns and row ordering are retained.
  const ctl=g(root,'DDL-19｜继电接触控制实训（一）',.30,1.79,.004);
  const cw=4.47,ch=4.03, cy=[1.40,1.066,.733,.400,.066,-.267,-.600], mid=[-1.12,1.12], pair=.76;
  const rowCode=['C','M1','M2','M3','N1','N2','NC'],rowC=[C.red,C.yellow,C.green,C.red,C.blue,C.blue,C.black];
  const rowNames=['线圈','主触点一','主触点二','主触点三','辅助常开一','辅助常开二','辅助常闭'];
  const btnX=[-1.47,0,1.47], byNO=-.995,byNC=-1.272,byCap=-1.685;
  plate(ctl,cw,ch);
  print(ctl,'接触器和按钮板面印刷',cw-.026,ch-.026,0,0,.001,a=>{
    a.txt('DDL-19',-2.04,1.80,.15,'#3d4744','left');a.txt('接触器与按钮',1.97,1.8,.092,'#6b726c','right',450);
    a.line([[-2.08,1.62],[2.08,1.62]],'#74827b',.008);a.txt('仿真触点：斜开／平合',0,1.754,.077,'#476252');
    mid.forEach((x,k)=>{
      a.txt('KM'+(k+1),x,1.56,.123,'#903c3b');a.line([[x-pair/2,cy[0]],[x-.11,cy[0]]]);a.line([[x+.11,cy[0]],[x+pair/2,cy[0]]]);
      a.line([[x-.11,cy[0]-.084],[x-.11,cy[0]+.084],[x+.11,cy[0]+.084],[x+.11,cy[0]-.084],[x-.11,cy[0]-.084]]);
      a.txt('～220V',x,1.22,.092);for(let j=1;j<7;j++)contact(a,x,cy[j],j===6?'nc':'no',pair);
      a.line([[x,cy[1]+.045],[x,cy[6]-.045]],'#68716e',.006,[.055,.045]);
    });
    a.txt('接触器 KM1',0,1.47,.103,'#95423f');a.txt('接触器 KM2',0,.29,.103,'#95423f');
    a.line([[-2.04,-.817],[2.04,-.817]],'#84918b',.009);
    btnX.forEach((x,b)=>{contact(a,x,byNO,'no',.78);contact(a,x,byNC,'nc',.78);
      a.line([[x,byNO-.034],[x,byNC-.041]],'#78837d',.008,[.025,.028]);
      a.txt('SB'+(b+1),x+.28,byCap-.02,.132,'#944340','left');});
    a.txt('继 电 接 触 控 制 实 训 （一）',0,-1.906,.095,'#626b65');
  },C.ivory,305);
  handle(ctl,0,1.887,.007,1.32);
  for(const x of [-2.124,2.124])for(const y of [1.49,-1.46])screw(ctl,x,y,.025,.045);
  for(let k=0;k<2;k++){
    const x=mid[k];
    for(let i=0;i<7;i++)for(const [s,d,cn] of [['L',-1,'左'],['R',1,'右']]){
      jack(ctl,'K'+(k+1)+'.'+rowCode[i]+'.'+s,'KM'+(k+1)+' '+rowNames[i]+'·'+cn,rowC[i],x+d*pair/2,cy[i],.005,.90,'DDL-19');
    }
    indicator(ctl,x,cy[0],.020,.056,0x129858,coilIndicators);
    for(let j=1;j<7;j++)movingContact(ctl,x,cy[j],j===6,'KM',k);
  }
  function relayBody(parent,x,y,which){
    const p=g(parent,'KM'+which+' 接触器外形',x,y,0);
    box(p,0,0,.077,.46,.77,.14,0x263335,.18);box(p,0,.006,.16,.389,.698,.08,0x3d4a4c,.14);
    box(p,0,.014,.216,.337,.552,.035,0x414e4f,.16);for(const s of [-1,1])box(p,s*.216,0,.15,.021,.765,.107,0x56605b,.28);
    for(const X of [-.105,.105])for(const Y of [-.289,.289]){cylZ(p,X,Y,.223,.046,.031,0x87918c,.5);box(p,X,Y,.241,.060,.009,.006,0x293131);}
    print(p,'铭牌（示意）',.30,.115,0,.131,.241,a=>{a.txt('交流接触器',0,.022,.049,'#edf2e9');a.txt('KM'+which,0,-.029,.04,'#d7ddd7')},0x424f4f,550);
    box(p,-.115,-.026,.240,.074,.14,.02,0x242c2d);const slide=mesh(p,boxes,mat(0xeea732,.15,.48),'吸合指示滑块',-.115,-.004,.254);
    slide.scale.set(.048,.077,.025);contactSlides.push(slide);
  }
  relayBody(ctl,0,.976,1);relayBody(ctl,0,-.202,2);
  for(let i=0;i<3;i++){
    for(const [code,y,color] of [['NO',byNO,C.blue],['NC',byNC,C.black]])for(const [side,d,cn] of [['L',-1,'左'],['R',1,'右']]){
      jack(ctl,'B'+(i+1)+'.'+code+'.'+side,'SB'+(i+1)+' '+(code==='NO'?'常开':'常闭')+'·'+cn,color,btnX[i]+d*.39,y,.005,.84,'DDL-19');
    }
    movingContact(ctl,btnX[i],byNO,false,'SB',i);movingContact(ctl,btnX[i],byNC,true,'SB',i);
    const px=btnX[i],py=byCap; cylZ(ctl,px,py,.08,.241,.153,0xb7bcb4,.6);cylZ(ctl,px,py,.163,.210,.053,0x343c38,.36);
    const color=[C.orange,0x13af5a,C.red][i],o=mesh(ctl,disk,mat(color,.16,.35),'操作按钮 SB'+(i+1),px,py,.214);o.rotation.x=Math.PI/2;o.scale.set(.181,.071,.181);o.userData.buttonId='B'+(i+1);buttons.set('B'+(i+1),o);allButtonCaps.push(o);
  }
  // DDL-01: meter, source indication and single right-hand column. PE is NOT a working jack.
  const pw=3.27,ph=3.21,power=g(root,'DDL-01｜三相电源（局部参考）',-3.55,1.94,.002);plate(power,pw,ph);
  const pRows=[.644,.274,-.096,-.466],PC=[C.yellow,C.green,C.red,C.black],pids=['U','V','W','N'];
  print(power,'三相电源面板印刷',pw-.025,ph-.025,0,0,.001,a=>{
    a.txt('DDL-01',-1.49,1.425,.138,'#46504b','left');a.txt('三相交流电源',0,1.17,.145,'#873f3b');
    a.txt('三相电源电压指示',-.61,.86,.108,'#8c4840');a.txt('三相电压输出',.91,.88,.104,'#8c4840');
    pRows.forEach((y,i)=>{a.line([[.25,y],[1.23,y]],i<3?['#a18c38','#42744e','#994c48'][i]:'#48504c',.012);
      a.txt(pids[i]+'₁',.16,y,.103);a.txt(pids[i],1.435,y,.139);if(i<3)a.txt('8A',.485,y+.128,.071);});
    a.txt('电压指示切换',-.63,-.23,.099);a.txt('启动',-1.09,-.868,.096);a.txt('停止',-.51,-.868,.096);a.txt('复位',.20,-.868,.096);a.txt('告警',.68,-.868,.096);
    a.txt('PE',1.30,-1.194,.076);a.txt('仅虚拟仿真',0,-1.407,.091,'#8b5642');
  },C.ivory,285);
  for(const x of [-1.542,1.542])for(const y of [1.31,-1.25])screw(power,x,y,.021,.041);
  for(let i=0;i<4;i++){
    jack(power,'P.'+pids[i],'电源 '+pids[i],PC[i],1.21,pRows[i],.006,.92,'DDL-01');
    if(i<3){cylZ(power,.47,pRows[i],.055,.093,.07,0x272d2b);screw(power,.47,pRows[i],.102,.037);indicator(power,.84,pRows[i],.025,.045,PC[i],powerIndicators);}
  }
  box(power,-.64,.42,.05,1.28,.64,.102,0x292f32,.16);
  print(power,'指针电压表',1.14,.493,-.64,.425,.104,a=>{
    const cx=0,cy=-.21,rr=.37,pts=[];for(let i=0;i<=30;i++){let ang=(31+118*i/30)*Math.PI/180;pts.push([cx+rr*Math.cos(ang),cy+rr*Math.sin(ang)]);a.line([[cx+rr*Math.cos(ang),cy+rr*Math.sin(ang)],[cx+(rr-(i%5===0?.050:.023))*Math.cos(ang),cy+(rr-(i%5===0?.050:.023))*Math.sin(ang)]],'#46514f',.007);}
    a.line(pts,'#495551',.009);a.line([[0,-.21],[-.294,-.003]],'#8c3938',.011);a.txt('0        150       300      450',0,.163,.045);a.txt('V',.23,-.100,.107);
  },0xe5e7df,460);
  cylZ(power,-.65,-.53,.099,.146,.166,0x8d9893,.28);box(power,-.65,-.495,.194,.039,.116,.019,0xc5cbc3,.18);
  for(const [x,col] of [[-1.09,C.green],[-.51,C.red]]){cylZ(power,x,-1.084,.058,.144,.111,0xb8bdb6,.58);cylZ(power,x,-1.084,.135,.106,.052,col,.16);}
  cylZ(power,.20,-1.08,.057,.052,.086,0xc5c8b8,.38);indicator(power,.68,-1.08,.016,.044,0xb92630);
  // Seen PE connector is occupied/partly cropped; passive visual only.
  jack(power,null,'PE待核验',C.yellow,1.31,-1.18,.004,.75);cylZ(power,1.31,-1.18,.115,.049,.12,C.black);
  // Cropped extension contains a visibly partial jack column and timing element, never selectable.
  const ext=g(root,'DDL-19A｜裁切部分·待核验',3.85,1.79,-.008);plate(ext,2.47,ch);
  print(ext,'待核验铭牌',2.445,ch-.025,0,0,.001,a=>{
    a.txt('DDL-19A',-1.09,1.78,.15,'#424d47','left');
    a.line([[-1.13,1.60],[1.13,1.60]],'#849089',.01);
    a.rect(-.22,1.39,1.31,2.84,'#d9ddd3');for(let h=0;h<12;h++)a.line([[-.21,1.29-h*.20],[1.08,1.39-h*.20]],'#c8cec3',.008);
    a.txt('待 核 验',.445,.47,.173,'#626f65', 'center',650);a.txt('照片未覆盖',.445,.17,.104,'#67756b');
    a.txt('不开放接线',.445,-.08,.094,'#67756b');a.txt('时间继电器区域',-.45,-.90,.105,'#87534a');a.txt('外形示意',-.45,-1.78,.095,'#6e7870');
    for(let i=0;i<7;i++)a.line([[-1.01,cy[i]],[-.34,cy[i]]],'#61716a',.012);
  },0xe1e2d8,273);
  const ghost=[C.red,C.yellow,C.green,C.red,C.blue,C.blue,C.black];for(let i=0;i<7;i++)jack(ext,null,'照片裁切',ghost[i],-.94,cy[i],.002,.83);
  box(ext,-.45,-1.36,.058,.68,.52,.112,0xadaca0,.18);box(ext,-.45,-1.36,.124,.58,.43,.034,0xd7d3c8);cylZ(ext,-.45,-1.35,.165,.112,.078,0x727a71,.21);
  for(const X of [-1.14,1.14])for(const Y of [1.43,-1.48])screw(ext,X,Y,.023,.040);
  // Classroom motor: horizontal ribbed housing, separate rotatable shaft/fan and sloping terminal plate.
  const motor=g(root,'WDJ26｜三相鼠笼式异步电动机（比例示意）',2.93,-.104,1.55);
  motor.rotation.y=-.35;
  box(motor,0,-.036,0,2.03,.125,1.14,0x96a4a0,.55);
  for(const X of [-.72,.72])for(const Z of [-.39,.39]){box(motor,X,.087,Z,.27,.21,.25,0x8b9996,.42);part(motor,disk,mat(0xa5b2ab,.68),X,.041,Z,.062,.024,.062);}
  cylX(motor,0,.45,0,.431,1.66,0x98a6a4,.58);
  for(let i=0;i<18;i++){
    let th=i*2*Math.PI/18;part(motor,boxes,mat(0xb4bfba,.52,.61),0,.45+.415*Math.cos(th),.415*Math.sin(th),1.56,.085,.033,th);
  }
  for(const sign of [-1,1]){
    cylX(motor,sign*.827,.45,0,.434,.103,0xa0aeaa,.53);cylX(motor,sign*.912,.45,0,.366,.105,0xaeb8b5,.51);
    for(let j=0;j<6;j++){let q=j*Math.PI/3;part(motor,disk,mat(0x667671,.55),sign*.968,.45+.296*Math.cos(q),.296*Math.sin(q),.034,.022,.034,0,0,-Math.PI/2);}
  }
  cylX(motor,1.03,.45,0,.19,.19,0x778581,.6);
  const rotor=g(motor,'转轴·仿真旋转',1.16,.45,0);
  cylX(rotor,0,0,0,.107,.27,0xc5cfc8,.69);box(rotor,.13,.053,0,.06,.064,.054,0x3a6769,.16);
  // Small asymmetric paint mark shows actual shaft rotation, not changing panel orientation.
  part(rotor,boxes,mat(0xd98444,.12,.55),.143,.039,0,.009,.072,.029);
  box(motor,-.10,.785,0,1.52,.175,1.055,0x364346,.33);
  const mp=g(motor,'电机端子盒（依照片排列）',-.13,1.00,.18);
  mp.rotation.x=-.91;
  box(mp,0,0,-.03,1.66,.874,.084,0x252f2e,.24);
  print(mp,'电机接线盒字母',1.608,.838,0,0,.015,a=>{
    a.txt('三相异步电动机',0,.356,.068,'#273134');a.txt('A',-.74,.153,.093);a.txt('B',-.16,.153,.093);a.txt('C',.37,.153,.093);
    a.txt('Z',-.74,-.244,.093);a.txt('X',-.16,-.244,.093);a.txt('Y',.37,-.244,.093);
  },0xb4b9b3,395);
  const motorIds=['A','B','C','Z','X','Y'],motorColors=[C.yellow,C.green,C.red,C.red,C.yellow,C.green];
  for(let i=0;i<6;i++){const xx=[-.532,0,.535][i%3],yy=i<3?.168:-.220;jack(mp,'M.'+motorIds[i],'电机 '+motorIds[i],motorColors[i],xx,yy,.019,1.02,'电动机');}
  for(const X of [-.764,.76])for(const Y of [.353,-.345])screw(mp,X,Y,.029,.03);
  print(motor,'电机铭牌',1.45,.257,-.09,.744,.542,a=>{a.txt('三相鼠笼式异步电动机',0,.073,.065,'#e9ece4');a.txt('WDJ26   |   380 V   |   Δ   |   50 Hz',0,-.034,.052,'#d3dbd5');a.line([[-.68,.015],[.68,.015]],'#bccbc1',.003)},0x26312e,480);
  bake();root.updateMatrixWorld(true);
  for(const [parent,vec,out] of dataHints)out.position.copy(parent.localToWorld(vec));
  root.userData={description:'THETDY-6C / DDL-19；仅用于虚拟教学，未经老师核验不得作为实物高压接线依据。',unit:'示意比例，不提供实物尺寸',terminalCount:terminals.size};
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
  return {root,terminals,buttons,update,rotor,components:{bench,power,ddl19:ctl,ddl19a:ext,motor},
    focus:{all:[0,1.58,.64],power:[-3.55,1.94,.1],ddl19:[.30,1.79,.12],ddl19a:[3.85,1.8,.1],motor:[2.93,.69,1.73]}};
}
