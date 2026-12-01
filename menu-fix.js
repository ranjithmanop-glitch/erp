/* Fix: side-menu popup (Inward / Outward / Purchase / Sales ...) sometimes needed two taps */
(function(){
 const prev=window.ddOpen;if(!prev)return;
 const closeM=function(){const m=document.getElementById('ddm');if(m)m.remove()};
 window.ddOpen=function(b,p){
  const cur=document.getElementById('ddm'),same=cur&&cur.dataset.p===p;
  closeM();if(same)return;
  const r=prev.apply(this,arguments),m=document.getElementById('ddm');
  if(m){m.dataset.p=p;m.addEventListener('click',function(){setTimeout(closeM,0)});
   /* keep the whole popup on screen (long menus such as Bill Setup used to run below the screen) */
   m.style.maxHeight=(innerHeight-16)+'px';m.style.overflowY='auto';
   const bx=m.getBoundingClientRect(),over=bx.bottom-(innerHeight-8);
   if(over>0){const t=parseFloat(m.style.top);if(!isNaN(t))m.style.top=Math.max(8,t-over)+'px'}}
  try{setTimeout(function(){removeEventListener('click',ddClose)},30)}catch(e){}
  return r};
 document.addEventListener('click',function(e){
  const m=document.getElementById('ddm');
  if(m&&!m.contains(e.target)&&!(e.target.closest&&e.target.closest('#nav button.dd')))m.remove()},true);
})();
;
if("serviceWorker" in navigator){navigator.serviceWorker.register("sw.js").catch(function(){})}
