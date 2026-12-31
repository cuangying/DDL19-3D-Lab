// Local-only viewport diagnosis for testing browser compatibility. No data collection or network requests.
export function viewportDiagnostic(extra={}){
  const d=document.documentElement,v=window.visualViewport,s=window.screen||{};
  const mq=q=>{try{return matchMedia(q).matches}catch{return null}};
  const rect=sel=>{let n=document.querySelector(sel);if(!n)return null;let r=n.getBoundingClientRect(),c=getComputedStyle(n);return {left:Math.round(r.left*100)/100,top:Math.round(r.top*100)/100,width:Math.round(r.width*100)/100,height:Math.round(r.height*100)/100,clientWidth:n.clientWidth,clientHeight:n.clientHeight,scrollWidth:n.scrollWidth,display:c.display,gridTemplateColumns:c.gridTemplateColumns}};
  return {build:'DDL-19 V2.0.1 正式版',timestamp:new Date().toISOString(),userAgent:navigator.userAgent,
    viewportMeta:document.querySelector('meta[name="viewport"]')?.content||null,
    innerWidth:window.innerWidth,innerHeight:window.innerHeight,outerWidth:window.outerWidth,outerHeight:window.outerHeight,
    documentClientWidth:d.clientWidth,documentClientHeight:d.clientHeight,documentScrollWidth:d.scrollWidth,documentScrollHeight:d.scrollHeight,bodyScrollWidth:document.body?.scrollWidth??null,
    visualViewport:v?{width:v.width,height:v.height,scale:v.scale,offsetLeft:v.offsetLeft,offsetTop:v.offsetTop}:null,
    screen:{width:s.width,height:s.height,availWidth:s.availWidth,availHeight:s.availHeight,orientation:s.orientation?.type??null,angle:s.orientation?.angle??null},legacyOrientation:window.orientation??null,
    devicePixelRatio:window.devicePixelRatio,maxTouchPoints:navigator.maxTouchPoints??0,media:{portrait:mq('(orientation:portrait)'),coarse:mq('(pointer:coarse)'),anyCoarse:mq('(any-pointer:coarse)'),hover:mq('(hover:hover)'),narrow700:mq('(max-width:700px)')},
    layout:{rootClass:d.className,bodyClass:document.body?.className,workspace:rect('.workspace'),stage:rect('.stage'),worksheet:rect('.worksheet'),viewport:rect('#viewport'),canvas:rect('#viewport canvas'),operation:rect('.operation'),tools:rect('.tools')},
    support:{resizeObserver:typeof ResizeObserver==='function',visualViewport:!!v,dynamicViewport:typeof CSS!=='undefined'&&CSS.supports('height:100dvh'),dialog:typeof HTMLDialogElement!=='undefined',cssZoom:typeof CSS!=='undefined'&&CSS.supports('zoom:1')},...extra};
}
export function mountViewportDiagnostic(host,readExtra=()=>({})){
  const header=document.createElement('b');header.textContent='浏览器兼容诊断（本机数据，不会上传）';
  const copy=document.createElement('button');copy.type='button';copy.className='choice';copy.textContent='复制诊断数据';
  const refresh=document.createElement('button');refresh.type='button';refresh.className='choice';refresh.textContent='刷新数据';
  const info=document.createElement('p');info.textContent='请在同一部手机的默认浏览器与 Chrome 分别刷新并截图或复制。缩放网页、旋转后再刷新即可反映当时数据。';
  const area=document.createElement('textarea');area.readOnly=true;area.setAttribute('aria-label','浏览器诊断JSON');area.rows=12;area.style.cssText='width:100%;max-width:100%;font:12px/1.45 monospace;resize:vertical;white-space:pre;overflow:auto;box-sizing:border-box;border:1px solid #cbd8cc;padding:8px;border-radius:6px;background:#f6f8f4;';
  const state=document.createElement('p');state.setAttribute('role','status');state.textContent='';
  const update=()=>{try{area.value=JSON.stringify(viewportDiagnostic(readExtra()),null,2)}catch(e){area.value=String(e)}};
  refresh.onclick=()=>{update();state.textContent='已刷新本机数据。'};
  copy.onclick=async()=>{update();try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(area.value);state.textContent='已复制。';return}}catch{}area.focus();area.select();try{if(document.execCommand('copy')){state.textContent='已复制。';return}}catch{}state.textContent='请长按已选文本并选择复制。'};
  host.append(header,info,refresh,copy,area,state);update();
}
