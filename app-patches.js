/* V13: keep the side-menu popup in the right place when the screen is scaled down */
(function(){const _d=window.ddOpen;if(!_d)return;window.ddOpen=function(){const r=_d.apply(this,arguments),m=document.getElementById('ddm'),z=parseFloat(getComputedStyle(document.documentElement).zoom)||1;
 if(m&&z!==1)['top','left','right','bottom'].forEach(k=>{const v=m.style[k];if(v&&v!=='auto')m.style[k]=parseFloat(v)/z+'px'});return r}})();
;
/* Print Settings screen (logo, company details, Show-on-print ticks) + Sale Order Print / PDF / Excel + small-case Sales totals */
(function(){
 const E=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
 const F=function(v){return Number(v||0).toLocaleString('en-IN',{maximumFractionDigits:3})};
 const ST=function(){return db.settings=db.settings||{}};
 const ords=function(){return db.orders||[]};
 const PAGE='Print Settings';
 /* menu: Bill Setup > Print Settings (Admin only) */
 try{if(!SUB['Bill Settings'].some(function(x){return x[1]===PAGE}))SUB['Bill Settings'].push([PAGE,PAGE])}catch(e){}
 if(ROLE_PAGES.Admin&&!ROLE_PAGES.Admin.includes(PAGE))ROLE_PAGES.Admin.push(PAGE);
 /* fields: key, label, setting key, kind */
 const FL=[['logo','Logo','pcLogo','file'],['lh1','Line above the name','lh1','text'],['lh2','Company Name','lh2','text'],['addr','Address','lh3','area'],['phone','Phone','pcPhone','text'],['email','Email','pcEmail','text'],['gst','GSTIN','pcGst','text'],['fssai','FSSAI Lic No','pcFssai','text']];
 const showOf=function(s,k){return !s.psShow||s.psShow[k]!==false};
 let tmr;
 window.psIn=function(k,v){const s=ST();s[k]=v;clearTimeout(tmr);tmr=setTimeout(function(){save()},800)};
 window.psShow=function(k,on){const s=ST();s.psShow=s.psShow||{};s.psShow[k]=!!on;save()};
 window.psLogo=function(inp){const f=inp.files&&inp.files[0];if(!f)return;
  const r=new FileReader();r.onload=function(){const im=new Image();im.onload=function(){
   const w=Math.min(400,im.width),h=Math.round(im.height*w/im.width),c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(im,0,0,w,h);
   ST().pcLogo=c.toDataURL('image/png');save();render(true)};im.src=r.result};r.readAsDataURL(f)};
 window.psLogoDel=function(){ST().pcLogo='';save();render(true)};
 V[PAGE]=function(){
  const s=ST(),btn='<div class="actions"><button onclick="psSave()">✔ Save</button><button class="secondary" onclick="psPreview()">👁 Preview</button></div>';
  const rows=FL.map(function(f){const k=f[0],sk=f[2];let inp;
   if(f[3]==='file')inp='<input type="file" accept="image/*" onchange="psLogo(this)">'+(s.pcLogo?'<div style="margin-top:6px"><img src="'+s.pcLogo+'" style="max-height:60px;max-width:160px"> <button class="secondary" onclick="psLogoDel()">✕ Remove</button></div>':'');
   else if(f[3]==='area')inp='<textarea id="ps_'+k+'" rows="3" oninput="psIn(\''+sk+'\',this.value)">'+E(s[sk]||'')+'</textarea>';
   else inp='<input id="ps_'+k+'" value="'+E(s[sk]||'')+'" oninput="psIn(\''+sk+'\',this.value)">';
   return '<tr><td><b>'+f[1]+'</b></td><td>'+inp+'</td><td style="text-align:center"><input type="checkbox" style="width:auto" '+(showOf(s,k)?'checked ':'')+'onclick="psShow(\''+k+'\',this.checked)"></td></tr>'}).join('');
  return '<div class="pagehead"><h1>Print Settings</h1><span class="muted" style="font-size:12px;font-weight:700">Admin only</span></div><div class="card"><p class="muted" style="margin-top:0">Type your company details once. They appear at the top of <b>Reports, Sale Order, Production, Transport, Weigh Bridge and Gate Entry</b> Print / PDF (bills use Bill Setup). Tick <b>Show on print</b> only for what you want printed. Changes are saved as you type - tap ✔ <b>Save</b> when finished.</p>'+btn+'<div class="tablewrap" style="overflow-x:visible"><table style="table-layout:fixed;width:100%"><colgroup><col style="width:33%"><col style="width:45%"><col style="width:22%"></colgroup><tr><th>FIELD</th><th>VALUE</th><th style="text-align:center">SHOW ON PRINT</th></tr>'+rows+'</table></div><style>#view td,#view th{white-space:normal;overflow-wrap:anywhere}#view td input:not([type=checkbox]),#view td textarea{width:100%;min-width:0}</style>'+btn+'</div>'};
 window.psSave=function(){clearTimeout(tmr);try{audit('Print Settings updated','')}catch(e){}save();alert('Saved.')};
 window.psPreview=function(){const o=ords()[0]||{no:'ORD-00001',csn:1,date:new Date().toISOString().slice(0,10),lines:[{party:'SAMPLE PARTY',item:'Sample Item 26 Kg',bagKg:26,bags:500,tons:13,remarks:''}],totalBags:500,totalTons:13,remarks:'',by:'Admin',at:''};window.orPrint(o.id,o)};
 /* print layout: party-wise blocks */
 const CSS="body{font:12px Arial,sans-serif;color:#111;margin:0}.hd{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}.lgo{display:flex;gap:12px;align-items:flex-start}.lgo img{max-height:70px;max-width:130px}.lg small{display:block;font-size:10px;color:#444}.lg b{display:block;font-size:24px;color:#1d5a3a;margin:2px 0}.rt{width:44%}table{border-collapse:collapse;width:100%}.kv td{border:1px solid #c9d6e2;padding:5px 8px}.kv td:first-child{width:40%}.line{border-top:2px solid #1d5a3a;margin:10px 0 8px}.pn{font-size:14px;font-weight:700;margin:16px 0 5px}.ot{table-layout:fixed}.ot th,.ot td{border:1px solid #c9d6e2;padding:7px 8px;text-align:left;overflow-wrap:anywhere}.ot th{background:#f1f5f9}.r{text-align:right!important}.rm{margin-top:14px;font-weight:700;min-height:36px}.sig{display:flex;gap:18px;margin-top:46px}.sig div{flex:1;border-top:1.5px solid #333;text-align:center;padding-top:7px;font-weight:700;font-size:11px}.sig small{display:block;font-weight:400;color:#444}";
 const co=function(s){const g=function(k,sk){return showOf(s,k)?(s[sk]||''):''};
  return{logo:g('logo','pcLogo'),l1:g('lh1','lh1'),name:g('lh2','lh2'),addr:g('addr','lh3'),phone:g('phone','pcPhone'),email:g('email','pcEmail'),gst:g('gst','pcGst'),fssai:g('fssai','pcFssai')}};
 const parties=function(o){const m=[],ix={};(o.lines||[]).forEach(function(l){if(!(l.party in ix)){ix[l.party]=m.length;m.push({p:l.party,L:[]})}m[ix[l.party]].L.push(l)});return m};
 const html=function(o){
  const s=ST(),c=co(s),np=new Set((o.lines||[]).map(function(l){return l.party})).size;
  const contact=[c.phone?'Phone: '+c.phone:'',c.email?'Email: '+c.email:'',c.gst?'GSTIN: '+c.gst:'',c.fssai?'FSSAI Lic No: '+c.fssai:''].filter(Boolean).map(E).join(' · ');
  const head='<div class="hd"><div class="lgo">'+(c.logo?'<img src="'+c.logo+'">':'')+'<div class="lg"><small>'+E(c.l1)+'</small><b>'+E(c.name)+'</b><small>'+E(c.addr).replace(/\n/g,'<br>')+'</small><small>'+contact+'</small></div></div><div class="rt"><table class="kv"><tr><td>Order No</td><td><b>'+E(o.no)+'</b></td></tr><tr><td>Serial No</td><td><b>'+E(o.csn||'')+'</b></td></tr><tr><td>Order Date</td><td>'+E(o.date)+'</td></tr><tr><td>Total Customers</td><td>'+np+'</td></tr><tr><td>Total Tons</td><td><b>'+F(o.totalTons)+'</b></td></tr></table></div></div><div class="line"></div>';
  const blocks=parties(o).map(function(g){let b=0,t=0;
   const rows=g.L.map(function(l,i){b+=+l.bags||0;t+=+l.tons||0;return '<tr><td>'+(i+1)+'</td><td>'+E(l.item)+'</td><td class="r">'+F(l.bagKg)+'</td><td class="r">'+F(l.bags)+'</td><td class="r">'+F(l.tons)+'</td><td>'+E(l.remarks||'')+'</td></tr>'}).join('');
   return '<div class="pn">Party Name : '+E(g.p)+'</div><table class="ot"><colgroup><col style="width:5%"><col style="width:35%"><col style="width:12%"><col style="width:15%"><col style="width:12%"><col></colgroup><tr><th>#</th><th>Item Name</th><th class="r">KG</th><th class="r">No. of Bags</th><th class="r">Tons</th><th>Remarks</th></tr>'+rows+'<tr><th colspan="3" class="r">TOTAL</th><th class="r">'+F(b)+'</th><th class="r">'+F(t)+'</th><th></th></tr></table>'}).join('');
  const grand=np>1?'<div class="pn" style="text-align:right">Grand Total : '+F(o.totalBags)+' bags · '+F(o.totalTons)+' tons</div>':'';
  return head+blocks+grand+'<div class="rm">Remarks: <span style="font-weight:400">'+E(o.remarks||'')+'</span></div><div class="sig"><div>Prepared By<small>'+E(o.by||'')+'</small><small>'+E(o.at||'')+'</small></div><div>Checked By</div><div>Approved By</div></div>'};
 window.orPrint=function(id,o){o=o||ords().find(function(x){return x.id===id});if(!o)return;printDoc('Sale Order – '+o.no,html(o),false,CSS)};
 window.orPdf=function(id){window.orPrint(id)};
 window.orXls=function(id){const o=ords().find(function(x){return x.id===id});if(!o)return;const c=co(ST());
  const rows=[[c.name],[c.l1,c.addr],[c.phone,c.email,c.gst?'GSTIN: '+c.gst:'',c.fssai?'FSSAI: '+c.fssai:''],[],['Order No',o.no],['Serial No',o.csn||''],['Order Date',o.date],['Total Customers',new Set(o.lines.map(function(l){return l.party})).size],['Total Tons',o.totalTons],[]];
  parties(o).forEach(function(g){let b=0,t=0;rows.push(['Party Name : '+g.p]);rows.push(['#','Item Name','KG','No. of Bags','Tons','Remarks']);
   g.L.forEach(function(l,i){b+=+l.bags||0;t+=+l.tons||0;rows.push([i+1,l.item,l.bagKg,l.bags,l.tons,l.remarks||''])});rows.push(['TOTAL','','',b,t,'']);rows.push([])});
  rows.push(['Remarks',o.remarks||'']);rows.push(['Prepared By',o.by||'','Checked By','','Approved By']);
  saveXlsx('Sale_Order_'+o.no+'.xlsx',rows)};
 /* Sale Order screen: Print · PDF · Excel + Print Settings shortcut (Admin) */
 const _CO=V['Customer Order'];
 V['Customer Order']=function(){let h=_CO().replace(/<button class="secondary" onclick="orPdf\((\d+)\)">[^<]*<\/button>/g,'<button class="secondary" onclick="orPrint($1)">🖨 Print</button> <button class="secondary" onclick="orPdf($1)">📄 PDF</button>');
  if(current&&current.role==='Admin')h=h.replace('</h1></div>','</h1><button class="secondary" onclick="openPage(\''+PAGE+'\')">⚙ Print Settings</button></div>');return h};
 /* Sales screen: totals in normal (small) letters */
 const _SA=V['Sales'];
 V['Sales']=function(){return '<style>#view .psum small,#view .kc small,#view .metric small,#view .wstrip small{text-transform:none!important;letter-spacing:0!important}</style>'+_SA.apply(this,arguments).replace(/Total Tonnage/g,'Total tonnage')};
})();
;
/* Weigh Bridge: Encl. (RC / PAN / TDS) ticks come automatically from the uploaded vehicle documents; Print button for Inward + Outward */
(function(){
 const vn=function(s){return String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'')};
 const live=function(id){const w=(db.wbf||[]).find(function(x){return x.id===id});if(!w)return;
  const k=vn(w.vehicle),m=k&&(db.vehicles||[]).find(function(x){return vn(x.name)===k}),d=(m&&m.docs)||{};
  w.encRC=!!d.rc;w.encPAN=!!d.pan;w.encTDS=!!d.tds};
 ['wbPdf','wbSlip','wbXls','wbSlipX'].forEach(function(n){const f=window[n];if(typeof f!=='function')return;
  window[n]=function(id){live(id);return f.apply(this,arguments)}});
 window.wbPrint=function(id){return window.wbSlip(id)};
 const _W=V['Weigh Bridge'];
 V['Weigh Bridge']=function(){return _W.apply(this,arguments).replace(/<button class="secondary" onclick="(wbPdf|wbSlip)\((\d+)\)">[^<]*<\/button>/g,'<button class="secondary" onclick="wbPrint($2)">🖨 Print</button> <button class="secondary" onclick="wbPdfFile($2)">📄 PDF</button>')};
})();

;
/* Print / PDF fixes: Print uses a hidden frame (works inside the installed app); PDF buttons make a real PDF file */
(function(){
 const DEF='body{font:11px Arial,sans-serif;color:#111}h2{margin:0 0 2px}p{margin:2px 0 8px;color:#555}table{border-collapse:collapse;width:100%;margin-top:8px}th,td{border:1px solid #555;padding:4px 6px;text-align:left;vertical-align:top}th{background:#eee}td.k{width:35%;font-weight:700;background:#f7f7f7}';
 const X=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
 window.printDoc=function(title,html,land,css){
  if(window.__pdfName){const n=window.__pdfName;window.__pdfName=null;return window.pdfOr(n,title,html,css||DEF,land)}
  const f=document.createElement('iframe');f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0';f.setAttribute('aria-hidden','true');document.body.appendChild(f);
  const d=f.contentWindow.document;d.open();
  d.write('<!doctype html><title>'+X(title)+'</title><style>@page{size:A4 '+(land?'landscape':'portrait')+';margin:10mm}'+(css||DEF)+'</style>'+html);d.close();
  setTimeout(function(){try{f.contentWindow.focus();f.contentWindow.print()}catch(e){alert('Could not open print. Please use the PDF button instead.')}setTimeout(function(){f.remove()},120000)},500)};
 const pdfName=function(t){return 'ERP_'+String(t||'Report').replace(/[^A-Za-z0-9]+/g,'_')+'_'+new Date().toISOString().slice(0,10)+'.pdf'};
 window.rcPdf=function(){window.__pdfName=pdfName(document.querySelector('#view [style*="font-size:19px"]')&&document.querySelector('#view [style*="font-size:19px"]').textContent);window.rcPrint()};
 const _R=V['Reports'];
 V['Reports']=function(){return _R.apply(this,arguments).replace(/onclick="rcPrint\(\)">📄 PDF/g,'onclick="rcPdf()">📄 PDF')};
 const _op=window.orPrint;
 window.orPdf=function(id){const o=(db.orders||[]).find(function(x){return x.id===id});window.__pdfName='Sale_Order_'+(o?o.no:id)+'.pdf';_op(id)};
 window.wbPrint=function(id){window.__asPrint=true;try{window.wbSlip(id)}finally{window.__asPrint=false}};
})();
;
window.wbPdfFile=function(id){const w=(db.wbf||[]).find(function(x){return x.id===id});
 window.__pdfName='WeighBridge_'+String((w&&w.wbf)||id).replace(/[^A-Za-z0-9]+/g,'_')+'.pdf';
 try{window.wbSlip(id)}finally{window.__pdfName=null}};
;
/* Company header for every print / PDF, taken from Print Settings */
(function(){
 const X=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
 const S=function(){return db.settings||{}};
 const on=function(k){const h=S().psShow;return !h||h[k]!==false};
 const contacts=function(){const s=S();return [on('phone')&&s.pcPhone?'Phone: '+s.pcPhone:'',on('email')&&s.pcEmail?'Email: '+s.pcEmail:'',on('gst')&&s.pcGst?'GSTIN: '+s.pcGst:'',on('fssai')&&s.pcFssai?'FSSAI Lic No: '+s.pcFssai:''].filter(Boolean)};
 const logoUrl=function(){const s=S();return on('logo')&&s.pcLogo?s.pcLogo:''};
 /* value for the old letterhead lines: line 1, company name, address (+ contact line) */
 window.psv=function(k){const s=S();
  if(k==='lh1')return on('lh1')?(s.lh1||''):'';
  if(k==='lh2')return on('lh2')?(s.lh2||''):'';
  const a=on('addr')?String(s.lh3||'').replace(/\s*\n\s*/g,', '):'';
  return [a,contacts().join(' · ')].filter(Boolean).join(' | ')};
 window.coHeader=function(mode){const s=S(),lg=logoUrl(),l1=on('lh1')?(s.lh1||''):'',nm=on('lh2')?(s.lh2||''):'',ad=on('addr')?(s.lh3||''):'',ct=contacts();
  if(!lg&&!l1&&!nm&&!ad&&!ct.length)return '';
  const R=mode==='right',img=lg?'<img data-cologo src="'+lg+'" style="max-height:'+(R?48:60)+'px;max-width:150px">':'';
  const body=(l1?'<div style="font-size:10px;color:#444">'+X(l1)+'</div>':'')+(nm?'<div style="font-size:'+(R?16:22)+'px;font-weight:700;color:#1d5a3a;margin:2px 0">'+X(nm)+'</div>':'')+(ad?'<div style="font-size:10.5px">'+X(ad).replace(/\n/g,'<br>')+'</div>':'')+(ct.length?'<div style="font-size:10.5px">'+ct.map(X).join(' · ')+'</div>':'');
  return R?'<div data-co style="text-align:right">'+(img?'<div>'+img+'</div>':'')+body+'</div>':'<div data-co style="display:flex;gap:12px;align-items:flex-start;margin:0 0 10px">'+img+'<div>'+body+'</div></div>'};
 /* put the logo into the old-style letterheads (Weigh Bridge, Gate Entry, Transport, Production, Order ...) */
 window.coInject=function(html){const lg=logoUrl();html=String(html==null?'':html);
  if(!lg||html.indexOf('data-cologo')>-1||html.indexOf('data-co')>-1||html.indexOf('class="lgo"')>-1)return html;
  const img='<img data-cologo src="'+lg+'" style="max-height:60px;max-width:150px;display:block;margin-bottom:4px">';
  if(/<div class="?lg"?>/.test(html))return html.replace(/<div class="?lg"?>/,function(m){return m+img});
  if(/<div class=h><div>/.test(html))return html.replace('<div class=h><div>','<div class=h><div>'+img);
  return html};
 window.coXlsRows=function(){const s=S(),r=[];if(on('lh2')&&s.lh2)r.push([s.lh2]);if(on('addr')&&s.lh3)r.push([String(s.lh3).replace(/\s*\n\s*/g,', ')]);const c=contacts();if(c.length)r.push([c.join(' · ')]);if(r.length)r.push([]);return r};
 const _pd=window.printDoc;
 window.printDoc=function(title,html,land,css){return _pd.call(this,title,window.coInject(html),land,css)};
})();

;
/* Email alert: when a Purchase Payment Advice is created, send the details to your Gmail through a Google Apps Script web app */
(function(){
 const PAGE='Email Alerts',QK='erp_mail_queue';
 const X=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
 const M=function(){const s=(db.settings=db.settings||{});return s.mail=s.mail||{on:false,url:'',secret:''}};
 const queue=function(){try{return JSON.parse(localStorage.getItem(QK)||'[]')}catch(e){return[]}};
 const setQ=function(q){try{localStorage.setItem(QK,JSON.stringify(q.slice(-50)))}catch(e){}};
 const post=function(p){const m=M();return fetch(m.url,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(Object.assign({secret:m.secret},p))})};
 const flush=function(){const m=M();if(!m.on||!m.url||!navigator.onLine)return;const q=queue();if(!q.length)return;setQ([]);
  q.forEach(function(p){post(p).catch(function(){setQ(queue().concat([p]))})})};
 window.mailSend=function(p){const m=M();if(!m.on||!m.url)return;try{post(p).catch(function(){setQ(queue().concat([p]))})}catch(e){setQ(queue().concat([p]))}};
 addEventListener('online',flush);setInterval(flush,60000);setTimeout(flush,6000);
 window.mailPurchasePayment=function(a){if(!a)return;
  const bills=(a.bills||[]).map(function(id){return (db.purchases||[]).find(function(p){return p.id===id})}).filter(Boolean).map(function(b){return{serial:b.serial,billno:b.billno,date:b.date,amount:b.amount}});
  window.mailSend({kind:'purchase_payment',id:a.id,date:a.date,vendor:a.vendor,location:a.location||'',total:a.total,ded:a.ded,comm:a.comm,net:a.net,notes:a.notes||'',bills:bills,by:(typeof current!=='undefined'&&current&&current.id)||'',company:(db.settings&&db.settings.lh2)||'ERP',at:new Date().toISOString()})};
 /* hook: Payment Advice created */
 const _ga=window.genAdvice;
 if(typeof _ga==='function')window.genAdvice=function(){const n=(db.advices||[]).length,r=_ga.apply(this,arguments);
  if((db.advices||[]).length>n){try{window.mailPurchasePayment(db.advices[0])}catch(e){}}return r};
 /* menu */
 try{if(!SUB['Bill Settings'].some(function(x){return x[1]===PAGE}))SUB['Bill Settings'].push([PAGE,PAGE])}catch(e){}
 if(ROLE_PAGES.Admin&&!ROLE_PAGES.Admin.includes(PAGE))ROLE_PAGES.Admin.push(PAGE);
 const SCRIPT=[
 "const SECRET = 'CHANGE-THIS-SECRET';   // must be the same as in ERP > Email Alerts",
 "const TO = '';   // empty = your own Gmail. Or: 'a@gmail.com,b@gmail.com'",
 "function doPost(e) {",
 "  try {",
 "    var d = JSON.parse(e.postData.contents);",
 "    if (d.secret !== SECRET) return ContentService.createTextOutput('denied');",
 "    var to = TO || Session.getEffectiveUser().getEmail();",
 "    var inr = function (n) { return 'Rs. ' + Number(n || 0).toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2}); };",
 "    var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>\"]/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;'}[c]; }); };",
 "    var subject, html;",
 "    if (d.kind === 'test') {",
 "      subject = 'ERP test email';",
 "      html = '<p>Email alerts are working.</p>';",
 "    } else if (d.kind === 'purchase_payment') {",
 "      subject = 'Purchase Payment ' + d.id + ' - ' + d.vendor + ' - ' + inr(d.net);",
 "      var rows = (d.bills || []).map(function (b) { return '<tr><td>' + esc(b.serial) + '</td><td>' + esc(b.billno) + '</td><td>' + esc(b.date) + '</td><td align=\"right\">' + inr(b.amount) + '</td></tr>'; }).join('');",
 "      html = '<h3>' + esc(d.company) + ' - Purchase Payment</h3>' +",
 "        '<p>Advice No: <b>' + esc(d.id) + '</b><br>Date: ' + esc(d.date) + '<br>Vendor: <b>' + esc(d.vendor) + '</b>' + (d.location ? '<br>Location: ' + esc(d.location) : '') + '</p>' +",
 "        '<table border=\"1\" cellpadding=\"6\" cellspacing=\"0\" style=\"border-collapse:collapse\"><tr><th>Serial</th><th>Bill No.</th><th>Bill Date</th><th>Amount</th></tr>' + rows + '</table>' +",
 "        '<p>Bills total: ' + inr(d.total) + '<br>Other deductions: ' + inr(d.ded) + '<br>Draft commission: ' + inr(d.comm) + '<br><b>Net payable: ' + inr(d.net) + '</b></p>' +",
 "        (d.notes ? '<p>Notes: ' + esc(d.notes) + '</p>' : '') + '<p style=\"color:#666\">Entered by: ' + esc(d.by) + '<br>Time: ' + esc(d.at) + '</p>';",
 "    } else {",
 "      return ContentService.createTextOutput('ignored');",
 "    }",
 "    MailApp.sendEmail({to: to, subject: subject, htmlBody: html});",
 "    return ContentService.createTextOutput('ok');",
 "  } catch (err) {",
 "    return ContentService.createTextOutput('error: ' + err);",
 "  }",
 "}",
 "function doGet() { return ContentService.createTextOutput('ERP mail service is running'); }"].join('\n');
 V[PAGE]=function(){const m=M();
  return '<div class="pagehead"><h1>Email Alerts</h1><span class="muted" style="font-size:12px;font-weight:700">Admin only</span></div>'+
  '<div class="card"><p class="muted" style="margin-top:0">When a <b>Purchase Payment Advice</b> is created, an email with the details is sent to your Gmail.</p>'+
  '<div class="field"><label><input type="checkbox" id="ml_on" style="width:auto" '+(m.on?'checked':'')+'> Send email when a Purchase Payment is made</label></div>'+
  '<div class="field"><label>Apps Script Web App URL</label><input id="ml_url" value="'+X(m.url)+'" placeholder="https://script.google.com/macros/s/.../exec"></div>'+
  '<div class="field"><label>Secret code (same as in the script)</label><input id="ml_sec" value="'+X(m.secret)+'" placeholder="e.g. PMR-2026-xyz"></div>'+
  '<div class="actions"><button onclick="mailSave()">✔ Save</button><button class="secondary" onclick="mailTest()">✉ Send test mail</button></div>'+
  '<p class="muted">Emails go out only while the phone is online. If it is offline, the email is sent when the internet returns.</p></div>'+
  '<div class="card"><h2 style="margin-top:0">Setup (one time)</h2><ol class="muted" style="line-height:1.7"><li>Open <b>script.google.com</b> in Chrome and sign in with the Gmail that should send the mails. Tap <b>New project</b>.</li><li>Delete the sample code. Tap <b>Copy script code</b> below, then paste it in the editor.</li><li>In the first line, change <b>CHANGE-THIS-SECRET</b> to your own secret code (same as above). Tap Save.</li><li>Tap <b>Deploy → New deployment → ⚙ Web app</b>. Execute as: <b>Me</b>. Who has access: <b>Anyone</b>. Tap Deploy and allow the permission.</li><li>Copy the <b>Web app URL</b> and paste it above. Tick the box, tap Save, then <b>Send test mail</b>.</li></ol>'+
  '<div class="actions"><button class="secondary" onclick="mailCopy()">📋 Copy script code</button></div><textarea id="ml_code" readonly rows="8" style="font:11px monospace;margin-top:10px">'+X(SCRIPT)+'</textarea></div>'};
 window.mailSave=function(){const m=M(),g=function(i){return (document.getElementById(i)||{}).value||''};
  m.on=!!(document.getElementById('ml_on')||{}).checked;m.url=g('ml_url').trim();m.secret=g('ml_sec').trim();
  if(m.on&&(!/^https:\/\/script\.google\.com\//.test(m.url)||!m.secret)){m.on=false;alert('Enter the Web app URL (starts with https://script.google.com/) and a secret code, then tick the box.');save();render(true);return}
  try{audit('Email alerts settings','')}catch(e){}save();alert('Saved.');render(true)};
 window.mailTest=function(){const m=M(),g=function(i){return (document.getElementById(i)||{}).value||''};
  m.url=g('ml_url').trim();m.secret=g('ml_sec').trim();
  if(!/^https:\/\/script\.google\.com\//.test(m.url)||!m.secret){alert('Enter the Web app URL and the secret code first.');return}
  post({kind:'test'}).then(function(){alert('Test sent. Check your Gmail inbox (and Spam) in about a minute.')}).catch(function(){alert('Could not reach Google. Check the internet and the URL.')})};
 window.mailCopy=function(){const t=document.getElementById('ml_code');if(!t)return;t.focus();t.select();
  try{navigator.clipboard.writeText(t.value).then(function(){alert('Script code copied.')},function(){document.execCommand('copy');alert('Script code copied.')})}catch(e){try{document.execCommand('copy');alert('Script code copied.')}catch(e2){alert('Please select the text and copy it.')}}};
})();
;
/* Payment Advice print: use the hidden-frame print (the old pop-up window shows blank inside the installed app) */
(function(){
 const _pa=window.printAdvice;if(typeof _pa!=='function')return;
 window.printAdvice=function(id){let buf='';
  const fake={document:{write:function(h){buf+=h},close:function(){}},focus:function(){},print:function(){}},o=window.open;
  window.open=function(){return fake};
  try{_pa.apply(this,arguments)}finally{window.open=o}
  if(buf)window.printDoc('Payment Advice '+id,buf,false,'')};
})();
