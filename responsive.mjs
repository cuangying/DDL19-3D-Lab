// V2.0.1: screen/viewport mismatch on small touch screens. No UA sniffing, forced
// meta-viewport rewrite, or maximum-scale. This does NOT resize the training model.
const KEY='ddl19.layoutPreference.v201', root=document.documentElement;
let pref='auto', snapshot={}, calibration=null, raf=0,lastOutput='';
try { if(localStorage.getItem(KEY)==='phone') pref='phone'; } catch {}
let query=null;
try { query=new URL(location.href).searchParams.get('layout'); } catch {}
if(query==='phone'||query==='auto'){pref=query;try{if(pref==='auto')localStorage.removeItem(KEY);else localStorage.setItem(KEY,pref)}catch{}}
const round=x=>Math.round(x*1000)/1000;
const mq=q=>typeof matchMedia==='function' && matchMedia(q).matches;
function measure(){
 const vv=window.visualViewport,d=document.documentElement,sw=+screen.width||0,sh=+screen.height||0;
 const w=d.clientWidth||innerWidth,h=d.clientHeight||innerHeight;
 const scale=vv&&vv.scale>0?vv.scale:1, vw=vv&&vv.width>0?vv.width:w,vh=vv&&vv.height>0?vv.height:h;
 // vv.width * vv.scale is stable when the user pinches; vv.width alone is not.
 const available=round(vw*scale), high=round(vh*scale);
 const touch=navigator.maxTouchPoints>0 || mq('(any-pointer: coarse)') || mq('(pointer: coarse)');
 const measuredW=Math.max(1,Math.round(Math.min(w,sw||Infinity,available||Infinity)));
 const measuredH=Math.max(1,Math.round(Math.min(sh||Infinity,high||h)));
 // Screen orientation, not CSS viewport orientation: a short/obscured browser
 // window (e.g. IME or toolbar) need not be a horizontally held phone.
 const swReliable=sw>0&&sh>0, portrait=swReliable&&sw<=850 ? sh>=sw : measuredH>=measuredW;
 const phonePortrait=touch&&portrait && measuredW<=850;
 const wide=(touch||pref==='phone') && measuredW<=850 && w-measuredW>=100 && w/measuredW>1.30;
 const shortSide=Math.min(sw||Infinity,sh||Infinity);
 const wideLandscape=(touch||pref==='phone')&&!portrait && shortSide<=600 && w-measuredW>=24 && w/measuredW>1.035;
 const compact=pref==='phone'||phonePortrait;
 const constrain=compact&&wide||wideLandscape;
 // Do not key by floating visualViewport values: their rounded product can
 // wobble by a pixel while pinching, even though display and orientation did not change.
 const sig=[w,sw,sh,pref,constrain].join(':');
 const zoomSupported=typeof CSS!=='undefined'&&CSS.supports('zoom','2');
 let density=1;
 if(constrain){
  if(!calibration||calibration.sig!==sig){
   // Capture ONLY the initial desktop-fit scale. Never cancel subsequent
   // user pinch/zoom. A 980-wide page initially visible in 393px has scale
   // .401; a 980 page visibly cropped to 393px at scale 1 needs no zoom.
   const fit=Math.max(1,Math.min(w/measuredW,1/Math.min(1,scale)));
   calibration={sig,zoom:fit};
  }
  density=calibration.zoom;
 } else calibration=null;
 // Engines without interoperable CSS zoom must still fill the available visual
 // viewport. They get the single-column layout, but automatic font-density
 // restoration on an already zoomed-out desktop page is not promised.
 const fitFallback=constrain&&!zoomSupported&&density>1.01;
 const logicalW=constrain&&!fitFallback ? Math.floor(Math.min(measuredW,w/density)+.0001) : w;
 const logicalH=constrain&&!fitFallback?measuredH:h;
 if(fitFallback)density=1;
 const variant=compact?'phone':(wideLandscape?'landscape':'standard');
 const out=[variant,constrain,density,logicalW,logicalH].join(':');
 snapshot={preference:pref,mode:variant,reason:pref==='phone'?'manual phone layout':constrain?'touch screen / desktop layout width mismatch':phonePortrait?'portrait touch display':'standard CSS breakpoints',
  layoutWidth:w,layoutHeight:h,screenWidth:sw,screenHeight:sh,availableWidth:available,availableHeight:high,visualWidth:round(vw),visualHeight:round(vh),visualScale:round(scale),dpr:devicePixelRatio,
  touch,portrait,constrained:constrain,contentWidth:logicalW,contentHeight:logicalH,bodyZoom:round(density),zoomSupported,densityFallback:fitFallback};
 if(out!==lastOutput){
  lastOutput=out;root.dataset.ddlLayout=variant;
  if(constrain)root.setAttribute('data-ddl-wide','');else root.removeAttribute('data-ddl-wide');
  if(compact&&logicalW<=360)root.setAttribute('data-ddl-tight','');else root.removeAttribute('data-ddl-tight');
  for(const [name,val] of Object.entries({'content-width':logicalW+'px','content-height':logicalH+'px','scene-height':round(logicalH*.38)+'px','layout-zoom':String(density)}))root.style.setProperty('--ddl-'+name,val);
  window.dispatchEvent(new Event('ddl-layout-change'));
 }
}
function schedule(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;measure()})}
export function getLayoutDiagnostics(){return {...snapshot}}
export function setLayoutPreference(value){
 if(value!=='phone'&&value!=='auto')return;pref=value;calibration=null;
 try{if(value==='auto')localStorage.removeItem(KEY);else localStorage.setItem(KEY,value)}catch{}
 measure();return getLayoutDiagnostics();
}
measure();
for(const e of ['resize','orientationchange','pageshow','load'])window.addEventListener(e,schedule,{passive:true});
document.addEventListener('fullscreenchange',schedule);
if(window.visualViewport)window.visualViewport.addEventListener('resize',schedule,{passive:true});
if(screen.orientation?.addEventListener)screen.orientation.addEventListener('change',schedule);
