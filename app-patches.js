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
  return '<div class="pagehead"><h1>Print Settings</h1><span class="muted" style="font-size:12px;font-weight:700">Admin only</span></div><div class="card"><p class="muted" style="margin-top:0">Type your company details once. They appear at the top of the <b>Sale Order Print, PDF and Excel</b>. Tick <b>Show on print</b> only for what you want printed. Changes are saved as you type - tap ✔ <b>Save</b> when finished.</p>'+btn+'<div class="tablewrap" style="overflow-x:visible"><table style="table-layout:fixed;width:100%"><colgroup><col style="width:33%"><col style="width:45%"><col style="width:22%"></colgroup><tr><th>FIELD</th><th>VALUE</th><th style="text-align:center">SHOW ON PRINT</th></tr>'+rows+'</table></div><style>#view td,#view th{white-space:normal;overflow-wrap:anywhere}#view td input:not([type=checkbox]),#view td textarea{width:100%;min-width:0}</style>'+btn+'</div>'};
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
 V['Weigh Bridge']=function(){return _W.apply(this,arguments).replace(/<button class="secondary" onclick="(wbPdf|wbSlip)\((\d+)\)">[^<]*<\/button>/g,'<button class="secondary" onclick="wbPrint($2)">🖨 Print</button> <button class="secondary" onclick="$1($2)">📄 PDF</button>')};
})();
