(()=>{
const nf=(v,d=2)=>(+v||0).toLocaleString('en-IN',{maximumFractionDigits:d}),rs=v=>'\u20B9'+nf(v,0);
const d2=d=>d?String(d).slice(0,10).split('-').reverse().join('-'):'';
const padn=(n,w)=>String(n).padStart(w,'0');
const g=id=>(document.getElementById(id)||{}).value||'';
const SLg=()=>(db.stockLog=db.stockLog||[]);
/* ================= A. slim icon sidebar ================= */
const I=p=>'<svg viewBox="0 0 24 24">'+p+'</svg>';
const IC={
'Dashboard':'<path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/>',
'Inward':'<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>',
'Outward':'<path d="M12 15V3M7 8l5-5 5 5M4 20h16"/>',
'WBF':'<path d="M12 3v17M6 20h12M4 7h16M4 7l-2 7a3 3 0 0 0 4 0zM20 7l-2 7a3 3 0 0 0 4 0z"/>',
'Weigh Bridge':'<path d="M12 3v17M6 20h12M4 7h16M4 7l-2 7a3 3 0 0 0 4 0zM20 7l-2 7a3 3 0 0 0 4 0z"/>',
'Production Entry':'<path d="M3 21V10l6 4v-4l6 4V6h3v15zM7 17h2M12 17h2"/>',
'Purchase':'<path d="M6 8h12l1 13H5zM9 8a3 3 0 0 1 6 0"/>',
'Sales':'<path d="M3 4h3l2 12h10l2-8H7"/><circle cx="9" cy="20" r="1.5"/><circle cx="17" cy="20" r="1.5"/>',
'Branches':'<path d="M5 21V4h9v17M14 9h5v12M8 8h3M8 12h3M8 16h3"/>',
'Items & Masters':'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
'Reports':'<path d="M5 20V10M12 20V4M19 20v-7"/>',
'Internal Audit':'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
'Stock':'<path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5"/>',
'Bill Settings':'<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>',
'Backup & Restore':'<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6"/>',
'Admin Panel':'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>'};
const LAB={'Items & Masters':'Masters','Backup & Restore':'Backup','Internal Audit':'Audit','Admin Panel':'Admin','Bill Settings':'Bill Setup','Production Entry':'Production','Weigh Bridge':'WBF'};
const nav=document.getElementById('nav');
const deco=()=>{obs.disconnect();nav.querySelectorAll('button').forEach(b=>{if(b.querySelector('svg'))return;
 const nm=b.dataset.nm||(b.dataset.nm=b.textContent.replace('\u25BE','').trim());
 if(b.dataset.dd===undefined)b.dataset.dd=/\u25BE/.test(b.textContent)?'1':'0';
 b.classList.toggle('dd',b.dataset.dd==='1');b.title=nm;
 b.innerHTML=I(IC[nm]||'<circle cx="12" cy="12" r="8"/>')+'<span>'+esc(LAB[nm]||nm)+'</span>'});
 obs.observe(nav,{childList:true,subtree:true})};
const obs=new MutationObserver(deco);obs.observe(nav,{childList:true,subtree:true});deco();
/* menu toggle button + auto full-screen for entry screens */
const hd=document.querySelector('header');
if(hd&&!document.getElementById('sbtog')){const b=document.createElement('button');b.id='sbtog';b.type='button';b.title='Show / hide menu';b.textContent='\u2630';b.onclick=()=>document.body.classList.toggle('sbhide');hd.insertBefore(b,hd.firstChild)}
const setH=()=>{if(hd)document.documentElement.style.setProperty('--hh',hd.offsetHeight+'px')};setH();addEventListener('resize',setH);addEventListener('load',setH);
const FULL=['Customer Order','Sales','Purchase','Gate Entry','Production Entry'];let lastSec=null;
const _R=window.render;window.render=function(){const r=_R.apply(this,arguments);try{if(section!==lastSec){lastSec=section;document.body.classList.toggle('sbhide',FULL.includes(section));setH()}}catch(e){}return r};
window.ddOpen=function(b,p){ddClose();const r=b.getBoundingClientRect(),m=document.createElement('div');m.id='ddm';
 m.style.cssText='position:fixed;top:'+r.top+'px;left:'+(r.right+6)+'px;background:#fff;border:1px solid var(--line);border-radius:8px;box-shadow:0 4px 14px #0003;min-width:170px;overflow:hidden';
 m.innerHTML=SUB[p].map(s=>'<div style="padding:11px 14px;cursor:pointer" onmouseover="this.style.background=\'#f4f2fa\'" onmouseout="this.style.background=\'\'" onclick="openPage(\''+s[1]+'\')">'+s[0]+'</div>').join('');
 document.body.appendChild(m);setTimeout(()=>addEventListener('click',ddClose,{once:true}),0)};
/* ================= B. dashboard round charts ================= */
const donut=(segs,center,sub,cc)=>{const tot=segs.reduce((n,s)=>n+s.v,0),R=40,C=2*Math.PI*R;let off=0;
 const rings=tot>0?segs.filter(s=>s.v>0).map(s=>{const len=s.v/tot*C,el='<circle cx="60" cy="60" r="'+R+'" fill="none" stroke="'+s.c+'" stroke-width="16" stroke-dasharray="'+len+' '+(C-len)+'" stroke-dashoffset="'+(-off)+'" transform="rotate(-90 60 60)"/>';off+=len;return el}).join(''):'';
 return '<svg viewBox="0 0 120 120" width="150" height="150"><circle cx="60" cy="60" r="'+R+'" fill="none" stroke="#e8e6f2" stroke-width="16"/>'+rings+'<text x="60" y="60" text-anchor="middle" font-size="13" font-weight="800" fill="'+(cc||'#251932')+'">'+center+'</text><text x="60" y="74" text-anchor="middle" font-size="8" fill="#746c80">'+sub+'</text></svg>'};
const legend=segs=>segs.map(s=>'<div class="dl"><i style="background:'+s.c+'"></i><span>'+s.l+'</span><b>'+s.t+'</b></div>').join('');
const monthKey=(off)=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()+off);return d.getFullYear()+'-'+padn(d.getMonth()+1,2)};
const donutsHtml=()=>{
 const billed=new Set();(db.sales||[]).forEach(s=>(s.lineKeys||[]).forEach(k=>billed.add(k)));
 const st={new:{n:0,t:0},pend:{n:0,t:0},conf:{n:0,t:0},bill:{n:0,t:0}};
 (db.orders||[]).forEach(o=>(o.lines||[]).forEach((l,i)=>{const t=(+l.tons)||((+l.bags||0)*(+l.bagKg||0)/1000);
  const s=billed.has(o.no+'|'+i)?'bill':l.tr?'conf':((l.st||(o.conf?'conf':'new'))==='pend'?'pend':(l.st||(o.conf?'conf':'new'))==='conf'?'conf':'new');st[s].n++;st[s].t+=t}));
 const ot=st.new.n+st.pend.n+st.conf.n+st.bill.n;
 const s1=[{l:'Billed (Sold)',v:st.bill.n,c:'#16a34a',t:st.bill.n+' \u00B7 '+nf(st.bill.t,2)+' MT'},{l:'Confirmed / In Transport',v:st.conf.n,c:'#2563eb',t:st.conf.n+' \u00B7 '+nf(st.conf.t,2)+' MT'},{l:'Pending Orders',v:st.pend.n,c:'#f59e0b',t:st.pend.n+' \u00B7 '+nf(st.pend.t,2)+' MT'},{l:'New (To Confirm)',v:st.new.n,c:'#7c3aed',t:st.new.n+' \u00B7 '+nf(st.new.t,2)+' MT'}];
 const mt=(k)=>{let a=0,t=0,n=0;(db.sales||[]).forEach(s=>{if(s.approval==='Rejected'||String(s.date||'').slice(0,7)!==k)return;a+=+s.amount||0;t+=(+s.totTons)||((+s.weight||0)/1000);n++});return{a,t,n}};
 const cm=mt(monthKey(0)),lm=mt(monthKey(-1)),pct=lm.a>0?(cm.a-lm.a)/lm.a*100:null;
 const ctr=pct==null?(cm.a>0?'New':'\u2014'):(pct>=0?'\u25B2 ':'\u25BC ')+Math.abs(pct).toFixed(1)+'%',cc=pct==null?'#251932':pct>=0?'#16a34a':'#b42318';
 const s2=[{l:'This Month ('+cm.n+' bills)',v:cm.a,c:'#16a34a',t:rs(cm.a)+' \u00B7 '+nf(cm.t,2)+' MT'},{l:'Last Month ('+lm.n+' bills)',v:lm.a,c:'#94a3b8',t:rs(lm.a)+' \u00B7 '+nf(lm.t,2)+' MT'}];
 const W=(db.transports||[]).filter(t=>t.weigh),pw=W.filter(t=>!t.prod).length,pd=W.length-pw;
 const s3=[{l:'Waiting for Production',v:pw,c:'#f59e0b',t:pw+' trips'},{l:'Production Done (to Sales)',v:pd,c:'#16a34a',t:pd+' trips'}];
 return '<div class="donuts"><div class="card"><h2>Order Status</h2><div class="dnc">'+donut(s1,ot,'Order Lines')+'<div style="flex:1;min-width:150px">'+legend(s1)+'</div></div><div class="dnote">Pending orders waiting: <b>'+st.pend.n+'</b> lines ('+nf(st.pend.t,2)+' MT)</div></div>'
 +'<div class="card"><h2>Sales \u2013 This Month vs Last Month</h2><div class="dnc">'+donut(s2,ctr,pct==null?'vs last month':'than last month',cc)+'<div style="flex:1;min-width:150px">'+legend(s2)+'</div></div><div class="dnote">'+(pct==null?'No sales last month to compare.':'Sales '+(pct>=0?'increased':'decreased')+' by <b>'+rs(Math.abs(cm.a-lm.a))+'</b> compared with last month.')+'</div></div>'
 +'<div class="card"><h2>Production Status</h2><div class="dnc">'+donut(s3,pw,'Waiting')+'<div style="flex:1;min-width:150px">'+legend(s3)+'</div></div><div class="dnote">Sales bills open only after the Production Entry is saved.</div></div></div>'};
const _D=V['Dashboard'];V['Dashboard']=()=>{let h=_D(),a='';try{a=donutsHtml()}catch(e){a='<div class="card muted">Charts unavailable: '+esc(e.message)+'</div>'}
 const k=h.indexOf('<h2 style="margin-top:25px">Quick Access');return k>0?h.slice(0,k)+a+h.slice(k):h+a};
/* ================= C. Production Entry (Weigh Bridge OK -> Production Entry -> Sales) ================= */
const trans=()=>(db.transports=db.transports||[]);
const PE={trip:'',from:'',to:''};
const fyOf=d=>{const [y,m]=String(d).split('-').map(Number);const a=m>=4?y:y-1;return String(a).slice(2)+'-'+String(a+1).slice(2)};
const nextNo=d=>{const pre='PRD/'+fyOf(d)+'/';let mx=0;trans().forEach(t=>{const n=t.prod&&t.prod.no;if(n&&String(n).startsWith(pre))mx=Math.max(mx,+String(n).slice(pre.length)||0)});return pre+padn(mx+1,4)};
const tripBy=n=>{n=String(n||'').trim().toUpperCase();return n?trans().find(t=>String(t.tripNo||'').toUpperCase()===n)||null:null};
const LNs=t=>t.lines||[];
const tBags=t=>LNs(t).reduce((n,l)=>n+(+l.bags||0),0),tTons=t=>LNs(t).reduce((n,l)=>n+(+l.tons||0),0),tCust=t=>[...new Set(LNs(t).map(l=>l.party))];
window.prOpenTrip=n=>{PE.trip=String(n||'').trim().toUpperCase()};
window.prOpen=v=>{PE.trip=String(v||'').trim().toUpperCase();render(true);scrollTo(0,0)};
window.prBack=()=>{PE.trip='';render(true)};
window.prAll=on=>document.querySelectorAll('.pe_ck').forEach(c=>c.checked=on);
window.prChk=()=>{const a=document.getElementById('pe_all'),c=[...document.querySelectorAll('.pe_ck')];if(a)a.checked=c.length>0&&c.every(x=>x.checked)};
window.prSave=id=>{const t=trans().find(x=>x.id===id);if(!t||!t.weigh||t.prod)return;
 const c=[...document.querySelectorAll('.pe_ck')];if(!c.length||!c.every(x=>x.checked)){alert('Tick every item to confirm that ALL items are loaded.');return}
 const d=g('pe_date');if(!d){alert('Select the Production Date.');return}
 if(!confirm('Confirm Production Entry for '+t.tripNo+' ('+t.vehicle+')?\n\nAll '+c.length+' item lines are loaded.\nIt will then go to the Sales screen.'))return;
 t.prod={no:nextNo(d),date:d,incharge:g('pe_inc').trim(),remarks:g('pe_rem').trim(),by:current.id,at:new Date().toLocaleString(),items:c.length};
 audit('Production entry',t.prod.no+' '+t.tripNo+' '+t.vehicle);save();
 alert('\u2714 Production Entry '+t.prod.no+' saved.\n'+t.tripNo+' moved to Sales.');PE.trip='';section='Sales';slOpen(t.tripNo)};
window.prUndo=id=>{if(!['Admin','Manager'].includes(current.role)){alert('Only Manager / Admin can cancel a production entry.');return}
 const t=trans().find(x=>x.id===id);if(!t||!t.prod)return;
 if((db.sales||[]).some(b=>b.tripId===t.id)){alert('Sales bills are already created for '+t.tripNo+'. Cannot cancel the Production Entry.');return}
 if(!confirm('Cancel production entry '+t.prod.no+'?\n'+t.tripNo+' will go back to the Production pending list.'))return;
 audit('Cancel production',t.prod.no+' '+t.tripNo);delete t.prod;save();render(true)};
window.prFilter=()=>{PE.from=g('pf_from');PE.to=g('pf_to');render(true)};
window.prClr=()=>{PE.from=PE.to='';render(true)};
const done=()=>trans().filter(t=>t.prod&&(!PE.from||t.prod.date>=PE.from)&&(!PE.to||t.prod.date<=PE.to)).sort((a,b)=>String(b.prod.no).localeCompare(String(a.prod.no)));
const HDR=['Production No.','Date','Trip Plan','Vehicle','Customers','Bags','Tons','Incharge','Entered By'];
const row=t=>[t.prod.no,d2(t.prod.date),t.tripNo,t.vehicle,tCust(t).join(', '),tBags(t),+tTons(t).toFixed(3),t.prod.incharge||'',t.prod.by||''];
window.prXls=()=>{const L=done();if(!L.length){alert('No production entries in this period.');return}saveXlsx('ERP_Production_'+new Date().toISOString().slice(0,10)+'.xlsx',[HDR,...L.map(row)])};
window.prPdf=()=>{const L=done();if(!L.length){alert('No production entries in this period.');return}
 printDoc('Production List','<h2>Estimate ERP \u2013 Production Entries</h2><p>'+(PE.from||PE.to?'Period: '+d2(PE.from)+' to '+d2(PE.to):'All dates')+'</p><table><tr>'+HDR.map(h=>'<th>'+h+'</th>').join('')+'</tr>'+L.map(t=>'<tr>'+row(t).map(c=>'<td>'+esc(typeof c==='number'?nf(c,3):c)+'</td>').join('')+'</tr>').join('')+'</table>',true)};
window.prPrint=id=>{const t=trans().find(x=>x.id===id);if(!t||!t.prod)return;const p=t.prod;
 const kv=[['Production No.',p.no],['Production Date',d2(p.date)],['Trip Plan No.',t.tripNo],['Vehicle',t.vehicle],['Weighment',(t.weigh&&t.weigh.wbf)||''],['Production Incharge',p.incharge||''],['Remarks',p.remarks||'']].map(a=>'<tr><td class="k">'+a[0]+'</td><td>'+esc(a[1])+'</td></tr>').join('');
 const rows=LNs(t).map((l,i)=>'<tr><td>'+(i+1)+'</td><td>'+esc(l.o||'')+'</td><td>'+esc(l.party||'')+'</td><td>'+esc(l.item||'')+'</td><td style="text-align:right">'+nf(l.bagKg,3)+'</td><td style="text-align:right">'+nf(l.bags,0)+'</td><td style="text-align:right">'+nf(l.tons,3)+'</td><td>\u2714 Loading completed</td></tr>').join('');
 printDoc('Production '+p.no,'<h2>Estimate ERP \u2013 Production Entry</h2><table>'+kv+'</table><h3>Items Loaded</h3><table><tr><th>#</th><th>Order No.</th><th>Party Name</th><th>Item</th><th>KG</th><th>Bags</th><th>Tons</th><th>Status</th></tr>'+rows+'<tr><th colspan="5">Total</th><th style="text-align:right">'+nf(tBags(t),0)+'</th><th style="text-align:right">'+nf(tTons(t),3)+'</th><th></th></tr></table><p>All items loaded and confirmed.</p><br><br><table style="border:0"><tr><td style="border:0;text-align:center">Production Incharge</td><td style="border:0;text-align:center">Checked By</td><td style="border:0;text-align:center">Approved By</td></tr></table>',false)};
V['Production Entry']=()=>{if(window.tripEnsure)tripEnsure();
 const pend=trans().filter(t=>t.weigh&&!t.prod),can=['Admin','Manager'].includes(current.role);
 const head='<div class="pagehead"><h1>Production Entry</h1></div><div class="card" style="margin-bottom:14px;border-color:#aa93d8;background:#efeafa">Sale Order \u2192 Transport \u2192 Weigh Bridge \u2192 <b>Production Entry</b> \u2192 Sales. A Sales bill can be made only after the Production Entry is saved.</div>';
 const box='<div class="card" style="margin-bottom:14px"><div class="actions" style="margin:0;align-items:center"><b>Trip Plan No. *</b><input id="petrip" list="dl_petrip" value="'+esc(PE.trip)+'" placeholder="TP-00001" autocomplete="off" style="max-width:240px;text-transform:uppercase" onchange="prOpen(this.value)"><datalist id="dl_petrip">'+pend.map(t=>'<option value="'+esc(t.tripNo)+'" label="'+esc(t.vehicle)+'"></option>').join('')+'</datalist><button type="button" onclick="prOpen(document.getElementById(\'petrip\').value)">Open</button>'+(PE.trip?'<button type="button" class="secondary" onclick="prBack()">\u2190 Pending List</button>':'')+'</div></div>';
 const pendCard='<div class="card" style="margin-bottom:14px"><h2 style="margin:0 0 8px">Waiting for Production ('+pend.length+')</h2>'+tbl(['Trip Plan','Vehicle','Customers','Bags','Tons','Weighment','Action'],pend.map(t=>['<b>'+esc(t.tripNo)+'</b>',esc(t.vehicle),esc(tCust(t).join(', ')),nf(tBags(t),0),nf(tTons(t),3),esc((t.weigh&&t.weigh.wbf)||''),'<button type="button" onclick="prOpen(\''+esc(t.tripNo)+'\')">Open</button>']))+'</div>';
 const L=done(),list='<div class="card"><div class="pagehead" style="margin:0 0 10px;flex-wrap:wrap;gap:10px"><h2 style="margin:0">Production Entries Done</h2><div class="actions" style="margin:0"><input id="pf_from" type="date" value="'+esc(PE.from)+'" style="width:auto"><input id="pf_to" type="date" value="'+esc(PE.to)+'" style="width:auto"><button type="button" class="secondary" onclick="prFilter()">Filter</button><button type="button" class="secondary" onclick="prClr()">All</button><button type="button" class="secondary" onclick="prPdf()">\uD83D\uDDA8 PDF / Print</button><button type="button" class="secondary" onclick="prXls()">\uD83D\uDCCA Excel</button></div></div>'
  +tbl(['Production No.','Date','Trip Plan','Vehicle','Customers','Bags','Tons','Actions'],L.slice(0,200).map(t=>['<b>'+esc(t.prod.no)+'</b>',esc(d2(t.prod.date)),esc(t.tripNo),esc(t.vehicle),esc(tCust(t).join(', ')),nf(tBags(t),0),nf(tTons(t),3),'<button type="button" class="secondary" onclick="prPrint('+t.id+')">Print</button> <button type="button" class="secondary" onclick="section=\'Sales\';slOpen(\''+esc(t.tripNo)+'\')">Sales \u2192</button>'+(can?' <button type="button" class="danger" onclick="prUndo('+t.id+')">Cancel</button>':'')]))+'</div>';
 if(!PE.trip)return head+box+pendCard+list;
 const t=tripBy(PE.trip);
 if(!t)return head+box+'<div class="card" style="border-left:5px solid #b42318">Trip Plan No. <b>'+esc(PE.trip)+'</b> not found.</div>'+pendCard+list;
 if(!t.weigh)return head+box+'<div class="card" style="border-left:5px solid #f59e0b">Trip Plan <b>'+esc(t.tripNo)+'</b> is not approved in Weigh Bridge yet \u2013 it comes here after Weigh Bridge approval.</div>'+pendCard+list;
 if(t.prod)return head+box+'<div class="card" style="border-left:5px solid #16a34a">Production Entry <b>'+esc(t.prod.no)+'</b> is already saved for <b>'+esc(t.tripNo)+'</b> ('+esc(d2(t.prod.date))+'). <button type="button" onclick="section=\'Sales\';slOpen(\''+esc(t.tripNo)+'\')">Open in Sales \u2192</button></div>'+list;
 const rows=LNs(t).map((l,i)=>'<tr><td>'+(i+1)+'</td><td><b>'+esc(l.o||'')+'</b></td><td>'+esc(l.party||'')+'</td><td>'+esc(l.item||'')+'</td><td style="text-align:right">'+nf(l.bagKg,3)+'</td><td style="text-align:right">'+nf(l.bags,0)+'</td><td style="text-align:right">'+nf(l.tons,3)+'</td><td>'+esc(l.remarks||'')+'</td><td style="text-align:center"><input type="checkbox" class="pe_ck" style="width:auto" onclick="prChk()"></td></tr>').join('');
 const form='<div class="card"><h2 style="text-align:center">Production Entry \u2013 '+esc(t.tripNo)+'</h2><p class="muted" style="margin:0 0 10px">Vehicle <b>'+esc(t.vehicle)+'</b>'+(t.weigh.wbf?' \u00B7 Weighment <b>'+esc(t.weigh.wbf)+'</b>':'')+' \u00B7 Customers <b>'+tCust(t).length+'</b> \u00B7 Bags <b>'+nf(tBags(t),0)+'</b> \u00B7 Tons <b>'+nf(tTons(t),3)+'</b></p>'
  +'<div class="formgrid" style="grid-template-columns:repeat(3,minmax(0,1fr))">'+field('Production Entry No. (Auto)',ia('pe_no','',nextNo(today()),'','readonly class="readonly"'))+field('Production Date *','<input id="pe_date" type="date" value="'+today()+'">')+field('Production Incharge',ia('pe_inc','Name',''))+'</div>'
  +'<div class="section">Items Loaded in the Vehicle</div><div class="tablewrap"><table><tr><th>#</th><th>Order No.</th><th>Customer</th><th>Item</th><th style="text-align:right">KG</th><th style="text-align:right">Bags</th><th style="text-align:right">Tons</th><th>Remarks</th><th style="text-align:center">Loaded<br><input type="checkbox" id="pe_all" style="width:auto" onclick="prAll(this.checked)"></th></tr>'+rows+'</table></div>'
  +'<div class="formgrid" style="grid-template-columns:1fr;margin-top:12px">'+field('Remarks','<textarea id="pe_rem" style="min-height:60px"></textarea>')+'</div>'
  +'<div class="actions"><button type="button" onclick="prSave('+t.id+')">\u2714 All Items Loaded \u2013 Save Production Entry \u2192 Sales</button><button type="button" class="secondary" onclick="prBack()">Cancel</button></div></div>';
 return head+box+form};
/* menu + roles */
if(!NAV.includes('Production Entry'))NAV.splice(Math.max(0,NAV.indexOf('Purchase')),0,'Production Entry');
for(const r in ROLE_PAGES){if(!ROLE_PAGES[r].includes('Production Entry'))ROLE_PAGES[r].push('Production Entry')}
})();
;
(function(){
'use strict';
/* ===== 1. Pending Sales fix: an approved / billed weighment must leave "Pending Sales" ===== */
const fixPending=()=>{let ch=false;const T=db.transports||[];
 (db.wbf||[]).forEach(x=>{if(x.type!=='Outward'||!(+x.remaining>0))return;
  const t=T.find(y=>y.weigh&&(y.weigh.wbfId===x.id||y.weigh.wbf===x.wbf));
  const billed=(db.sales||[]).some(b=>b.slip===x.wbf);
  if(t||billed){x.remaining=0;x.status=billed?'billed':'approved';ch=true}});
 if(ch)try{save()}catch(e){}};
const _R0=window.render;window.render=function(){try{fixPending()}catch(e){}return _R0.apply(this,arguments)};

/* ===== 2. Reports Center (Zoho-style) ===== */
const nz=n=>+n||0,pad=n=>String(n).padStart(2,'0'),iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const fN=n=>nz(n).toLocaleString('en-IN',{maximumFractionDigits:2}),fM=n=>'₹ '+nz(n).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});
const dmy=s=>{const m=String(s||'').match(/^(\d{4})-(\d{2})-(\d{2})/);return m?m[3]+'-'+m[2]+'-'+m[1]:(s||'')};
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const PER={Daily:s=>s.slice(0,10),Weekly:s=>{const d=new Date(s.slice(0,10)+'T00:00:00'),w=(d.getDay()+6)%7;d.setDate(d.getDate()-w);return iso(d)},Monthly:s=>s.slice(0,7),Yearly:s=>{const y=+s.slice(0,4),m=+s.slice(5,7),a=m>=4?y:y-1;return a+'-'+String(a+1).slice(2)}};
const PLB=(p,k)=>p==='Daily'?dmy(k):p==='Weekly'?'Week of '+dmy(k):p==='Monthly'?MON[+k.slice(5,7)-1]+' '+k.slice(0,4):'FY '+k;
const PRESETS=['Today','This Week','This Month','This Quarter','This Year','Yesterday','Previous Week','Previous Month','Previous Quarter','Previous Year','Custom'];
const presetRange=p=>{const n=new Date(),Y=n.getFullYear(),M=n.getMonth(),d=(y,m,dd)=>new Date(y,m,dd),fy=M>=3?Y:Y-1;
 const wk=o=>{const a=d(Y,M,n.getDate()-((n.getDay()+6)%7)+o*7);return[a,d(a.getFullYear(),a.getMonth(),a.getDate()+6)]};
 const q=o=>{const k=Math.floor(((M+9)%12)/3)+o,s=d(fy,3+k*3,1);return[s,d(s.getFullYear(),s.getMonth()+3,0)]};
 let r;switch(p){case'Today':r=[n,n];break;case'Yesterday':r=[d(Y,M,n.getDate()-1),d(Y,M,n.getDate()-1)];break;case'This Week':r=wk(0);break;case'Previous Week':r=wk(-1);break;
  case'This Month':r=[d(Y,M,1),d(Y,M+1,0)];break;case'Previous Month':r=[d(Y,M-1,1),d(Y,M,0)];break;case'This Quarter':r=q(0);break;case'Previous Quarter':r=q(-1);break;
  case'This Year':r=[d(fy,3,1),d(fy+1,2,31)];break;case'Previous Year':r=[d(fy-1,3,1),d(fy,2,31)];break;default:return null}
 return[iso(r[0]),iso(r[1])]};
const RC={cat:'Home',rep:'',per:'Monthly',preset:'This Month',from:presetRange('This Month')[0],to:presetRange('This Month')[1],party:'',brk:false,q:'',flt:'All',loc:''};
/* statement / location settings (Admin) */
const SS=()=>{const s=db.stmtSet=db.stmtSet||{};s.locs=s.locs||[];s.pmap=s.pmap||{};s.defLoc=s.defLoc||'';s.show=s.show||{coAddr:1,coGstin:1,pAddr:1,pGstin:1,summary:1,details:1,location:1,title:1};return s};
const locOf=(party,own)=>{const s=SS();return(own&&s.locs.includes(own)?own:'')||s.pmap[party]||s.defLoc||''};
const locOk=x=>!RC.loc||x.loc===RC.loc;
const D10=s=>String(s||'').slice(0,10),inR=d=>{d=D10(d);return d>=RC.from&&d<=RC.to};
const SALES=()=>(db.sales||[]).filter(b=>b.approval!=='Rejected'),PURCH=()=>(db.purchases||[]).filter(b=>b.approval!=='Rejected');
const lamt=l=>{const a=nz(l.qty)*nz(l.rate);return a+a*nz(l.tax)/100};
const sDoc=b=>b.invoiceNo||b.billno||b.serial||'';
const sLines=()=>{const o=[];SALES().forEach(b=>{const base={id:b.id,loc:locOf(b.party,b.location||b.branch),date:D10(b.date),doc:sDoc(b),party:b.party||'',vehicle:b.vehicle||'',trip:b.tripNo||''};
 if(b.lines&&b.lines.length)b.lines.forEach(l=>o.push({...base,item:l.item||'',bags:nz(l.qty),kg:nz(l.qty)*nz(l.kgs),amt:lamt(l)}));
 else o.push({...base,item:b.item||'',bags:nz(b.totBags),kg:nz(b.net)||nz(b.weight),amt:nz(b.amount)})});return o.filter(locOk)};
const pLines=()=>PURCH().map(b=>({id:b.id,loc:locOf(b.party,b.location),date:D10(b.date),doc:b.billno||b.serial||'',party:b.party||'',vehicle:b.vehicle||'',trip:b.gate||'',item:b.item||'',bags:0,kg:nz(b.net)||nz(b.weight),amt:nz(b.amount)})).filter(locOk);
const rdet=p=>[p.mode,p.ref].filter(Boolean).join(' ')+(p.inv?' for payment of '+p.inv:'')+(p.notes?' · '+p.notes:'');
const PAY=type=>[...(db.payments||[]).filter(p=>p.type===type&&p.kind!=='Debit Note').map(p=>({id:p.id,kind:p.kind||'Payment',inv:p.inv||'',loc:locOf(p.party,p.location),date:D10(p.date),party:p.party||'',amt:nz(p.amount),ref:type==='Receipt'?rdet(p):(p.ref||'')})),
 ...(type==='Payment'?(db.advices||[]).map(a=>({kind:'Payment',loc:locOf(a.vendor,a.location),date:D10(a.date),party:a.vendor||'',amt:nz(a.total),ref:a.id||''})):[])].filter(locOk);
const trips=()=>(db.transports||[]).filter(t=>t.prod);
const tl=t=>t.lines||[];
const pf=L=>L.filter(x=>inR(x.date)&&(!RC.party||x.party===RC.party));
const uniq=a=>[...new Set(a)].filter(Boolean).sort();
const key=(x,name)=>(RC.brk?PLB(RC.per,PER[RC.per](x.date))+'|':'')+name;
const C=(h,t)=>({h,t:t||''});
/* ---- generic grouping by party / item ---- */
const byName=(L,fld,lab,withBags)=>{const M={};L.forEach(x=>{const k=key(x,x[fld]),m=M[k]=M[k]||{p:RC.brk?PLB(RC.per,PER[RC.per](x.date)):'',n:x[fld],d:new Set(),b:0,k:0,a:0};m.d.add(x.doc);m.b+=x.bags;m.k+=x.kg;m.a+=x.amt});
 const R=Object.values(M).sort((a,b)=>(a.p+a.n).localeCompare(b.p+b.n));
 const cols=[...(RC.brk?[C('Period')]:[]),C(lab),C('Bills','n'),...(withBags?[C('Bags','n')]:[]),C('KG','n'),C('Tons','n'),C('Amount','m')];
 const rows=R.map(m=>[...(RC.brk?[m.p]:[]),m.n,m.d.size,...(withBags?[m.b]:[]),m.k,+(m.k/1000).toFixed(3),m.a]);
 return{cols,rows,total:true}};
const billDetails=(L,sales)=>{const OUT=RC.flt==='Outstanding',DU={};if(OUT)withDue(sales).forEach(b=>{DU[b.doc+'|'+b.party]=b.due});const M={};L.forEach(x=>{const k=x.doc+'|'+x.party+'|'+x.date,m=M[k]=M[k]||{...x,items:new Set(),bags:0,kg:0,amt:0};m.items.add(x.item);m.bags+=x.bags;m.kg+=x.kg;m.amt+=x.amt});
 const R=Object.values(M).sort((a,b)=>a.date.localeCompare(b.date)||String(a.doc).localeCompare(String(b.doc)));
 const R2=OUT?R.filter(m=>DU[m.doc+'|'+m.party]>0.004):R;
 return{cols:[C('Date'),C(sales?'Invoice No.':'Bill No.'),C(sales?'Customer':'Vendor'),C('Location'),C('Vehicle'),C(sales?'Trip Plan':'Gate Pass'),C('Items'),...(sales?[C('Bags','n')]:[]),C('KG','n'),C('Tons','n'),C('Amount','m'),...(OUT?[C('Balance Due','m')]:[]),...(sales?[C('Change Location','h')]:[])],
  rows:R2.map(m=>[dmy(m.date),m.doc,m.party,m.loc||'',m.vehicle,m.trip,[...m.items].join(', '),...(sales?[m.bags]:[]),m.kg,+(m.kg/1000).toFixed(3),m.amt,...(OUT?[DU[m.doc+'|'+m.party]]:[]),...(sales?['<select style="width:auto" onchange="rcBillLoc('+m.id+',this.value)"><option value="">Auto</option>'+SS().locs.map(l=>'<option'+((((db.sales||[]).find(b=>b.id===m.id)||{}).location)===l?' selected':'')+'>'+E(l)+'</option>').join('')+'</select>']:[])]),total:true}};
/* ---- balances / statement ---- */
const bal=(bills,pays,party)=>{const op=bills.filter(x=>x.party===party&&D10(x.date)<RC.from).reduce((n,x)=>n+x.amt,0)-pays.filter(x=>x.party===party&&x.date<RC.from).reduce((n,x)=>n+x.amt,0);
 const inv=bills.filter(x=>x.party===party&&inR(x.date)).reduce((n,x)=>n+x.amt,0),pd=pays.filter(x=>x.party===party&&inR(x.date)).reduce((n,x)=>n+x.amt,0);return{op,inv,pd,due:op+inv-pd}};
const billsOf=sales=>{const M={};(sales?SALES():PURCH()).forEach(b=>{M[b.id||sDoc(b)]={loc:locOf(b.party,b.location||b.branch),date:D10(b.date),party:b.party||'',amt:nz(b.amount),doc:sales?sDoc(b):(b.billno||b.serial)}});if(sales)(db.payments||[]).filter(p=>p.type==='Receipt'&&p.kind==='Debit Note').forEach(p=>{M['DN'+p.id]={id:p.id,kind:'Debit Note',loc:locOf(p.party,p.location),date:D10(p.date),party:p.party||'',amt:nz(p.amount),doc:(p.id||'DN')+(p.ref?' '+p.ref:'')}});return Object.values(M).filter(locOk)};
const withDue=sales=>{const B=billsOf(sales).filter(x=>x.date<=RC.to),P=PAY(sales?'Receipt':'Payment').filter(x=>x.date<=RC.to),out=[];
 uniq(B.map(x=>x.party)).forEach(p=>{const bp=B.filter(x=>x.party===p).sort((a,b)=>a.date.localeCompare(b.date)),due={},K=b=>(b.id||'')+'|'+b.doc;bp.forEach(b=>due[K(b)]=b.amt);let pool=0;
  P.filter(x=>x.party===p).forEach(x=>{let a=x.amt;const t=x.inv&&bp.find(b=>String(b.doc)===String(x.inv));if(t){const u=Math.min(a,due[K(t)]);due[K(t)]-=u;a-=u}pool+=a});
  bp.forEach(b=>{const u=Math.min(pool,due[K(b)]);pool-=u;out.push({...b,due:+(due[K(b)]-u).toFixed(2)})})});return out};
window.rcCustBal=p=>{const l=RC.loc;RC.loc='';try{const B=billsOf(true).filter(x=>x.party===p).reduce((n,x)=>n+x.amt,0),P=PAY('Receipt').filter(x=>x.party===p).reduce((n,x)=>n+x.amt,0);return B-P}finally{RC.loc=l}};
window.rcCustInv=p=>{const l=RC.loc,t=RC.to;RC.loc='';RC.to='9999-12-31';try{return withDue(true).filter(x=>x.party===p&&x.due>0.004).map(x=>[x.doc,x.due])}finally{RC.loc=l;RC.to=t}};
const balSummary=sales=>{const B=billsOf(sales),P=PAY(sales?'Receipt':'Payment'),ps=uniq([...B.map(x=>x.party),...P.map(x=>x.party)]).filter(p=>!RC.party||p===RC.party);
 const rows=ps.map(p=>{const b=bal(B,P,p);return[p,b.op,b.inv,b.pd,b.due]}).filter(r=>RC.flt==='Outstanding'?r[4]>0.004:r.slice(1).some(v=>Math.abs(v)>0.004));
 return{cols:[C(sales?'Customer':'Vendor'),C('Opening Balance','m'),C(sales?'Invoiced Amount':'Billed Amount','m'),C(sales?'Amount Received':'Amount Paid','m'),C('Balance Due','m')],rows,total:true}};
const statement=sales=>{const p=RC.party,H=[C('Date'),C('Transactions'),C('Details'),C('Amount','m'),C('Payments','m'),C('Balance','m')],sh=SS().show;
 if(!p)return{cols:H,rows:[],msg:'Select a '+(sales?'customer':'vendor')+' above to see the statement.'};
 const dt=(x,loc)=>(sh.details?x:'')+(sh.location&&loc?((sh.details&&x?' · ':'')+'Location: '+loc):'');
 if(RC.flt==='Outstanding'){const L=withDue(sales).filter(x=>x.party===p&&x.due>0.004).sort((a,b)=>a.date.localeCompare(b.date)),sa=L.reduce((n,x)=>n+x.amt,0),sd=L.reduce((n,x)=>n+x.due,0);
  return{cols:H,rows:L.map(x=>[dmy(x.date),x.kind||(sales?'Invoice':'Bill'),dt(x.doc,x.loc),x.amt,x.amt-x.due||'',x.due]),stmt:{p,s:{op:0,inv:sa,pd:sa-sd,due:sd},sales},foot:['','','Balance Due','','',sd],msg:'No outstanding bills for this party.'}}
 const B=billsOf(sales),P=PAY(sales?'Receipt':'Payment'),s=bal(B,P,p);let run=s.op;
 const ev=[...B.filter(x=>x.party===p&&inR(x.date)).map(x=>({d:x.date,t:x.kind||(sales?'Invoice':'Bill'),x:dt(x.doc,x.loc),a:x.amt,p:0})),...P.filter(x=>x.party===p&&inR(x.date)).map(x=>({d:x.date,t:(x.kind&&x.kind!=='Payment')?x.kind:'Payment '+(sales?'Received':'Made'),x:dt(x.ref,x.loc),a:0,p:x.amt}))].sort((a,b)=>a.d.localeCompare(b.d));
 const rows=[[dmy(RC.from),'***Opening Balance***','',s.op,'',s.op],...ev.map(e=>{run+=e.a-e.p;return[dmy(e.d),e.t,e.x,e.a||'',e.p||'',run]})];
 return{cols:H,rows,stmt:{p,s,sales},foot:['','','Balance Due','','',s.due]}};
/* ---- production ---- */
const prodList=()=>trips().filter(t=>inR(t.prod.date)&&(!RC.party||tl(t).some(l=>l.party===RC.party)));
const prodReport=()=>{const L=prodList().sort((a,b)=>String(a.prod.no).localeCompare(String(b.prod.no)));
 return{cols:[C('Production No.'),C('Date'),C('Trip Plan'),C('Vehicle'),C('Weighment'),C('Parties'),C('Bags','n'),C('Tons','n'),C('Incharge'),C('Print','h')],
  rows:L.map(t=>[t.prod.no,dmy(t.prod.date),t.tripNo||'',t.vehicle||'',(t.weigh&&t.weigh.wbf)||'',uniq(tl(t).map(l=>l.party)).join(', '),tl(t).reduce((n,l)=>n+nz(l.bags),0),+tl(t).reduce((n,l)=>n+nz(l.tons),0).toFixed(3),t.prod.incharge||'','<button class="secondary" onclick="prPrint('+t.id+')">🖨 Print</button>']),total:true,skipTotal:[9]}};
const prodItem=()=>{const M={};prodList().forEach(t=>tl(t).forEach(l=>{if(RC.party&&l.party!==RC.party)return;const d=t.prod.date,k=key({date:d},l.item),m=M[k]=M[k]||{p:RC.brk?PLB(RC.per,PER[RC.per](d)):'',n:l.item,b:0,k:0};m.b+=nz(l.bags);m.k+=nz(l.bags)*nz(l.bagKg)}));
 const R=Object.values(M).sort((a,b)=>(a.p+a.n).localeCompare(b.p+b.n));
 return{cols:[...(RC.brk?[C('Period')]:[]),C('Item'),C('Bags','n'),C('KG','n'),C('Tons','n')],rows:R.map(m=>[...(RC.brk?[m.p]:[]),m.n,m.b,m.k,+(m.k/1000).toFixed(3)]),total:true}};
/* ---- stock ---- */
const stock=tab=>{const ev=[];
 if(tab==='raw')PURCH().forEach(b=>{const k=nz(b.net)||nz(b.weight);if(b.item&&k>0)ev.push({d:D10(b.date),i:b.item,k})});
 else SALES().forEach(b=>{if(b.lines&&b.lines.length)b.lines.forEach(l=>l.item&&ev.push({d:D10(b.date),i:l.item,k:-nz(l.qty)*nz(l.kgs)}));else if(b.item)ev.push({d:D10(b.date),i:b.item,k:-(nz(b.net)||nz(b.weight))})});
 (db.stockLog||[]).filter(e=>e.tab===tab).forEach(e=>ev.push({d:D10(e.date),i:e.item,k:nz(e.kg)*(e.sign>0?1:-1)}));
 const M={};(db.items||[]).filter(x=>(x.kind==='sales')===(tab!=='raw')).forEach(x=>{M[x.name]={o:0,i:0,u:0}});
 ev.forEach(e=>{const m=M[e.i]=M[e.i]||{o:0,i:0,u:0};if(e.d<RC.from)m.o+=e.k;else if(e.d<=RC.to){if(e.k>=0)m.i+=e.k;else m.u-=e.k}});
 const rows=Object.keys(M).sort().map(n=>{const m=M[n];return[n,m.o,m.i,m.u,m.o+m.i-m.u,+((m.o+m.i-m.u)/1000).toFixed(3)]}).filter(r=>r.slice(1,5).some(v=>Math.abs(v)>0.004));
 return{cols:[C('Item'),C('Opening (KG)','n'),C(tab==='raw'?'Purchased / In (KG)':'Production / In (KG)','n'),C(tab==='raw'?'Used / Out (KG)':'Sold / Out (KG)','n'),C('Closing (KG)','n'),C('Closing (Tons)','n')],rows,total:true}};
/* ---- party-wise + periodic ---- */
const partyWise=()=>{const S=sLines(),P=pLines(),R=PAY('Receipt'),Y=PAY('Payment'),M={};
 const g=(p,x)=>{if(!p)return null;const k=key(x,p);return M[k]=M[k]||{p:RC.brk?PLB(RC.per,PER[RC.per](x.date)):'',n:p,s:0,b:0,r:0,y:0}};
 S.forEach(x=>{if(inR(x.date)){const m=g(x.party,x);if(m)m.s+=x.amt}});P.forEach(x=>{if(inR(x.date)){const m=g(x.party,x);if(m)m.b+=x.amt}});
 R.forEach(x=>{if(inR(x.date)){const m=g(x.party,x);if(m)m.r+=x.amt}});billsOf(true).filter(b=>b.kind==='Debit Note'&&inR(b.date)).forEach(b=>{const m=g(b.party,b);if(m)m.s+=b.amt});Y.forEach(x=>{if(inR(x.date)){const m=g(x.party,x);if(m)m.y+=x.amt}});
 const L=Object.values(M).filter(m=>!RC.party||m.n===RC.party).sort((a,b)=>(a.p+a.n).localeCompare(b.p+b.n));
 return{cols:[...(RC.brk?[C('Period')]:[]),C('Party'),C('Sales Billed','m'),C('Received','m'),C('Purchase Billed','m'),C('Paid','m'),C('Net Position','m')],rows:L.map(m=>[...(RC.brk?[m.p]:[]),m.n,m.s,m.r,m.b,m.y,(m.s-m.r)-(m.b-m.y)]),total:true}};
const periodic=()=>{const f=PER[RC.per],M={},g=d=>M[f(d)]=M[f(d)]||{sb:new Set(),sk:0,sa:0,pb:new Set(),pk:0,pa:0,pt:0,pn:0,pk2:0,r:0,y:0};
 sLines().forEach(x=>{if(inR(x.date)){const m=g(x.date);m.sb.add(x.doc);m.sk+=x.kg;m.sa+=x.amt}});pLines().forEach(x=>{if(inR(x.date)){const m=g(x.date);m.pb.add(x.doc);m.pk+=x.kg;m.pa+=x.amt}});
 trips().forEach(t=>{if(inR(t.prod.date)){const m=g(t.prod.date);m.pt++;m.pn+=tl(t).reduce((n,l)=>n+nz(l.tons),0)}});
 PAY('Receipt').forEach(x=>{if(inR(x.date))g(x.date).r+=x.amt});PAY('Payment').forEach(x=>{if(inR(x.date))g(x.date).y+=x.amt});
 return{cols:[C(RC.per==='Yearly'?'Financial Year':RC.per==='Daily'?'Date':RC.per==='Weekly'?'Week':'Month'),C('Sales Bills','n'),C('Sales KG','n'),C('Sales Amount','m'),C('Purchase Bills','n'),C('Purchase KG','n'),C('Purchase Amount','m'),C('Production Trips','n'),C('Production Tons','n'),C('Received','m'),C('Paid','m')],
  rows:Object.keys(M).sort().map(k=>{const m=M[k];return[PLB(RC.per,k),m.sb.size,m.sk,m.sa,m.pb.size,m.pk,m.pa,m.pt,+m.pn.toFixed(3),m.r,m.y]}),total:true}};
/* ---- report catalogue ---- */
const REPS=[
 {id:'s_cust',n:'Sales by Customer',c:'Sales',f:()=>byName(pf(sLines()),'party','Customer',true),fav:1},
 {id:'s_item',n:'Sales by Item',c:'Sales',f:()=>byName(pf(sLines()),'item','Item',true),fav:1},
 {id:'s_inv',n:'Invoice Details',c:'Sales',f:()=>billDetails(pf(sLines()),true),fav:1},
 {id:'s_bal',n:'Customer Balance Summary',c:'Sales',f:()=>balSummary(true),fav:1},
 {id:'s_stm',n:'Customer Statement',c:'Sales',f:()=>statement(true),party:'s'},
 {id:'p_vend',n:'Purchase by Vendor',c:'Purchase',f:()=>byName(pf(pLines()),'party','Vendor',false),fav:1},
 {id:'p_item',n:'Purchase by Item',c:'Purchase',f:()=>byName(pf(pLines()),'item','Item',false),fav:1},
 {id:'p_bill',n:'Bill Details',c:'Purchase',f:()=>billDetails(pf(pLines()),false),fav:1},
 {id:'p_bal',n:'Vendor Balance Summary',c:'Purchase',f:()=>balSummary(false),fav:1},
 {id:'p_stm',n:'Vendor Statement',c:'Purchase',f:()=>statement(false),party:'p'},
 {id:'pr_list',n:'Production Report',c:'Production',f:prodReport,fav:1,noLoc:1},
 {id:'pr_item',n:'Production by Item',c:'Production',f:prodItem,noLoc:1},
 {id:'st_raw',n:'Item-wise Stock – Raw Material',c:'Stock',f:()=>stock('raw'),fav:1,noParty:1,noLoc:1},
 {id:'st_fin',n:'Item-wise Stock – Sales (Finished)',c:'Stock',f:()=>stock('sales'),fav:1,noParty:1,noLoc:1},
 {id:'pw',n:'Party-wise Report',c:'Party-wise',f:partyWise,fav:1},
 {id:'per',n:'Daily / Weekly / Monthly / Yearly Report',c:'Periodic',f:periodic,fav:1,noParty:1,noBrk:1}];
const CATS=['Sales','Purchase','Production','Stock','Party-wise','Periodic'];
const favs=()=>db.repFav||(db.repFav=REPS.filter(r=>r.fav).map(r=>r.id));
const partyOpts=t=>{if(t==='s')return uniq([...(db.parties||[]).filter(x=>x.kind==='sales').map(x=>x.name),...SALES().map(b=>b.party)]);
 if(t==='p')return uniq([...(db.parties||[]).filter(x=>!x.kind||x.kind==='purchase').map(x=>x.name),...PURCH().map(b=>b.party)]);
 return uniq([...(db.parties||[]).map(x=>x.name),...SALES().map(b=>b.party),...PURCH().map(b=>b.party)])};
const E=s=>esc(s);
const cell=(v,c)=>c.t==='h'?v:c.t==='m'?(v===''?'':fM(v)):c.t==='n'?(v===''?'':fN(v)):E(v);
const strip=v=>String(v).replace(/<[^>]*>/g,'');
const build=r=>{const o=r.f();o.title=r.n;if(o.total&&o.rows.length){o.foot=o.cols.map((c,i)=>i===0?'TOTAL':(c.t==='m'||c.t==='n')?+o.rows.reduce((n,x)=>n+nz(x[i]),0).toFixed(3):'')}return o};
const subtitle=()=>'From '+dmy(RC.from)+' To '+dmy(RC.to)+(RC.party?' · '+RC.party:'')+(RC.loc?' · Location: '+RC.loc:'')+(RC.flt==='Outstanding'?' · Outstanding only':'');
const tableHtml=o=>'<div class="tablewrap"><table><tr>'+o.cols.map(c=>'<th'+((c.t==='m'||c.t==='n')?' style="text-align:right"':'')+'>'+E(c.h)+'</th>').join('')+'</tr>'+
 o.rows.map(r=>'<tr>'+r.map((v,i)=>'<td'+((o.cols[i].t==='m'||o.cols[i].t==='n')?' style="text-align:right"':'')+'>'+cell(v,o.cols[i])+'</td>').join('')+'</tr>').join('')+
 (o.foot&&o.rows.length?'<tr>'+o.foot.map((v,i)=>'<th'+((o.cols[i].t==='m'||o.cols[i].t==='n')?' style="text-align:right"':'')+'>'+(v===''?'':typeof v==='number'?cell(v,o.cols[i]):E(v))+'</th>').join('')+'</tr>':'')+'</table></div>'+(o.rows.length?'':'<p class="muted">'+E(o.msg||'No data for this period.')+'</p>');
const CO=()=>{const sh=SS().show;return '<div style="text-align:right"><b style="font-size:16px">P Duraisamy Maharajha Rice Mills Private Limited</b>'+(sh.coAddr?'<br>SF No 710/2, 7112B, 8, Veerasolapuram Road, Pappini, Kangayam,<br>Tiruppur Tamil Nadu 638701 India':'')+(sh.coGstin?'<br>GSTIN 33AAFCP9510J1ZD':'')+'</div>'};
const stmtHead=o=>{if(!o.stmt)return'';const sh=SS().show,p=(db.parties||[]).find(x=>x.name===o.stmt.p)||{},s=o.stmt.s,S=o.stmt.sales;
 return '<div style="display:flex;justify-content:space-between;gap:20px;flex-wrap:wrap;margin:10px 0"><div><b>To</b><br><b style="color:#2563eb">'+E(o.stmt.p)+'</b>'+(sh.pAddr?'<br>'+E(p.address||p.city||''):'')+(sh.pGstin&&(p.gstin||p.gst)?'<br>GSTIN '+E(p.gstin||p.gst):'')+'</div>'+
 '<div style="min-width:280px"><div style="font-size:18px;font-weight:700;border-bottom:1px solid #999;text-align:right">Statement of Accounts</div><div style="text-align:right">'+dmy(RC.from)+' To '+dmy(RC.to)+'</div>'+
 (sh.summary?'<table style="margin-top:8px"><tr><th colspan="2">Account Summary</th></tr>'+(RC.flt==='Outstanding'?'':'<tr><td>Opening Balance</td><td style="text-align:right">'+fM(s.op)+'</td></tr>')+'<tr><td>'+(S?'Invoiced':'Billed')+' Amount</td><td style="text-align:right">'+fM(s.inv)+'</td></tr><tr><td>Amount '+(S?'Received':'Paid')+'</td><td style="text-align:right">'+fM(s.pd)+'</td></tr><tr><th>Balance Due</th><th style="text-align:right">'+fM(s.due)+'</th></tr></table>':'')+'</div></div>'};
let CUR=null;
const left=()=>{const it=(k,l)=>'<div onclick="rcGo(\''+k+'\')" style="padding:10px 14px;cursor:pointer;border-radius:8px;'+(RC.cat===k&&!RC.rep?'background:#ece8f7;font-weight:700;color:#522295':'')+'">'+l+'</div>';
 return '<div class="card" style="flex:0 0 220px;min-width:200px;align-self:flex-start">'+it('Home','🏠 Home')+it('Favorites','⭐ Favorites')+'<div class="muted" style="margin:14px 8px 4px;font-size:12px;letter-spacing:.5px">REPORT CATEGORY</div>'+CATS.map(c=>it(c,'📁 '+c)).join('')+'</div>'};
const listHtml=()=>{const F=favs(),V=db.repVisit||{};let L=REPS.filter(r=>RC.cat==='Home'||(RC.cat==='Favorites'?F.includes(r.id):r.c===RC.cat));
 if(RC.q)L=L.filter(r=>(r.n+r.c).toLowerCase().includes(RC.q.toLowerCase()));
 return '<div class="card" style="flex:1;min-width:300px"><h2 style="margin:0 0 10px">'+(RC.cat==='Home'?'All Reports':RC.cat)+'</h2><div class="tablewrap"><table><tr><th>REPORT NAME</th><th>REPORT CATEGORY</th><th>CREATED BY</th><th>LAST VISITED</th></tr>'+
 L.map(r=>'<tr><td><span style="cursor:pointer;color:'+(F.includes(r.id)?'#f59e0b':'#bbb')+'" onclick="rcFav(\''+r.id+'\')">★</span> <a href="#" style="color:#2563eb;text-decoration:none" onclick="rcOpen(\''+r.id+'\');return false">'+E(r.n)+'</a></td><td>'+r.c+'</td><td>System Generated</td><td>'+(V[r.id]?E(V[r.id]):'—')+'</td></tr>').join('')+'</table></div>'+(L.length?'':'<p class="muted">No reports here.</p>')+'</div>'};
const selH=(cb,opts,v)=>'<select onchange="'+cb+'" style="width:auto">'+opts.map(o=>'<option value="'+E(o[0])+'"'+(o[0]===v?' selected':'')+'>'+E(o[1])+'</option>').join('')+'</select>';
const viewHtml=r=>{CUR=build(r);const o=CUR,fltOn=['s_stm','p_stm','s_bal','p_bal','s_inv','p_bill'].includes(r.id),locOn=!r.noLoc;
 const bar='<div class="actions" style="margin:0 0 12px;align-items:center;flex-wrap:wrap">'+
  selH("rcPreset(this.value)",PRESETS.map(p=>[p,p]),RC.preset)+
  (RC.preset==='Custom'?'<input type="date" value="'+RC.from+'" onchange="rcSet(\'from\',this.value)" style="width:auto"> to <input type="date" value="'+RC.to+'" onchange="rcSet(\'to\',this.value)" style="width:auto">':'')+
  (fltOn?selH("rcSet('flt',this.value)",[['All','Filter By: All'],['Outstanding','Filter By: Outstanding']],RC.flt):'')+
  (locOn?selH("rcSet('loc',this.value)",[['','Location: All Locations'],...SS().locs.map(l=>[l,'Location: '+l])],RC.loc):'')+
  (r.noParty?'':selH("rcSet('party',this.value)",[['',r.party?'— Select '+(r.party==='s'?'customer':'vendor')+' —':'All parties'],...partyOpts(r.party).map(x=>[x,x])],RC.party))+
  (r.noBrk||r.party||['p_bill','s_inv','pr_list'].includes(r.id)||r.id.endsWith('_bal')?'':'<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" style="width:auto" '+(RC.brk?'checked ':'')+'onchange="rcSet(\'brk\',this.checked)"> Break up by</label>')+
  ((RC.brk&&!r.noBrk)||r.id==='per'?selH("rcSet('per',this.value)",['Daily','Weekly','Monthly','Yearly'].map(x=>[x,x]),RC.per):'')+'</div>';
 return '<div class="card" style="flex:1;min-width:300px"><div class="actions" style="margin:0 0 10px"><button class="secondary" onclick="rcBack()">‹ Back</button><button class="secondary" onclick="rcPrint()">🖨 Print</button><button class="secondary" onclick="rcPrint()">📄 PDF</button><button class="secondary" onclick="rcXls()">📊 Excel</button></div>'+bar+
  '<div style="text-align:center;margin:6px 0 12px"><div style="font-size:19px;font-weight:700">'+(o.stmt&&SS().show.title?(o.stmt.sales?'Customer':'Vendor')+' Statement for '+E(o.stmt.p):E(r.n))+'</div><div class="muted">'+subtitle()+'</div></div>'+(o.stmt?'<div style="display:flex;justify-content:space-between;margin-bottom:4px"><div></div>'+CO()+'</div>'+stmtHead(o):'')+tableHtml(o)+'</div>'};
const setHtml=()=>{const s=SS(),L=s.locs,sh=s.show,cb=(k,l)=>'<label style="display:flex;gap:8px;align-items:center;margin:6px 0"><input type="checkbox" style="width:auto" '+(sh[k]?'checked ':'')+'onchange="rcShow(\''+k+'\',this.checked)"> '+l+'</label>';
 const lopt=(v)=>'<option value="">— None —</option>'+L.map(l=>'<option'+(l===v?' selected':'')+'>'+E(l)+'</option>').join('');
 return '<div class="card" style="flex:1;min-width:300px"><div class="actions" style="margin:0 0 10px"><button class="secondary" onclick="rcBack()">‹ Back</button></div><h2 style="margin:0 0 6px">⚙ Statement Settings (Admin)</h2><p class="muted">Applies to every Customer / Vendor statement and report: screen, Print, PDF.</p>'+
  '<div class="section">Locations</div><div class="actions" style="margin:0 0 8px"><input id="rc_newloc" placeholder="New location, e.g. Pappini New Rice" style="max-width:280px"><button onclick="rcLocAdd()">+ Add Location</button></div>'+
  (L.length?'<div class="tablewrap"><table><tr><th>Location</th><th></th></tr>'+L.map((l,i)=>'<tr><td>'+E(l)+'</td><td><button class="danger" onclick="rcLocDel('+i+')">🗑</button></td></tr>').join('')+'</table></div>':'<p class="muted">No locations yet.</p>')+
  '<div class="formgrid" style="margin-top:10px"><div class="field"><label>Default location (for bills with no location)</label><select onchange="rcDefLoc(this.value)">'+lopt(s.defLoc)+'</select></div></div>'+
  '<div class="section">Location by Party</div><div class="actions" style="margin:0 0 8px"><select id="rc_mp" style="width:auto"><option value="">— Select party —</option>'+partyOpts('').map(x=>'<option>'+E(x)+'</option>').join('')+'</select><select id="rc_ml" style="width:auto">'+lopt('')+'</select><button onclick="rcMap()">Set</button></div>'+
  (Object.keys(s.pmap).length?'<div class="tablewrap"><table><tr><th>Party</th><th>Location</th><th></th></tr>'+Object.keys(s.pmap).sort().map(p=>'<tr><td>'+E(p)+'</td><td>'+E(s.pmap[p])+'</td><td><button class="danger" onclick="rcMapDel(decodeURIComponent(\''+encodeURIComponent(p)+'\'))">🗑</button></td></tr>').join('')+'</table></div>':'')+
  '<div class="section">Show on the statement</div>'+cb('title','Title line (Customer Statement for …)')+cb('coAddr','Company address')+cb('coGstin','Company GSTIN')+cb('pAddr','Party address')+cb('pGstin','Party GSTIN')+cb('summary','Account Summary box')+cb('details','Details (invoice / payment reference)')+cb('location','Location in details')+'</div>'};
window.rcGo=c=>{RC.cat=c;RC.rep='';render(true)};
window.rcOpen=id=>{RC.rep=id;RC.party='';RC.brk=false;RC.flt='All';(db.repVisit=db.repVisit||{})[id]=new Date().toLocaleString('en-GB');try{save()}catch(e){}render(true)};
window.rcBack=()=>{RC.rep='';render(true)};
window.rcFav=id=>{const F=favs(),i=F.indexOf(id);i>=0?F.splice(i,1):F.push(id);try{save()}catch(e){}render(true)};
window.rcPreset=p=>{RC.preset=p;const r=presetRange(p);if(r){RC.from=r[0];RC.to=r[1]}render(true)};
window.rcSet=(k,v)=>{RC[k]=v;if(k==='from'||k==='to')RC.preset='Custom';render(true)};
const sv=()=>{try{save()}catch(e){}};
window.rcSetOpen=()=>{if(!current||current.role!=='Admin'){alert('Only Admin can change Statement Settings.');return}RC.rep='__set';render(true)};
window.rcLocAdd=()=>{const e=document.getElementById('rc_newloc'),v=(e&&e.value||'').trim();if(!v)return;const s=SS();if(!s.locs.includes(v)){s.locs.push(v);s.locs.sort();sv()}render(true)};
window.rcLocDel=i=>{const s=SS(),l=s.locs[i];if(!confirm('Remove location '+l+' ?'))return;s.locs.splice(i,1);if(s.defLoc===l)s.defLoc='';Object.keys(s.pmap).forEach(p=>{if(s.pmap[p]===l)delete s.pmap[p]});if(RC.loc===l)RC.loc='';sv();render(true)};
window.rcDefLoc=v=>{SS().defLoc=v;sv();render(true)};
window.rcMap=()=>{const p=document.getElementById('rc_mp').value,l=document.getElementById('rc_ml').value;if(!p){alert('Select a party.');return}const s=SS();if(l)s.pmap[p]=l;else delete s.pmap[p];sv();render(true)};
window.rcMapDel=p=>{delete SS().pmap[p];sv();render(true)};
window.rcBillLoc=(id,v)=>{const b=(db.sales||[]).find(x=>x.id===id);if(!b)return;b.location=v;sv();render(true)};
window.rcShow=(k,v)=>{SS().show[k]=v?1:0;sv();render(true)};
const exRows=o=>[[o.title.toUpperCase()],[subtitle()],[],o.cols.map(c=>c.h),...o.rows.map(r=>r.map((v,i)=>o.cols[i].t==='h'?'':v)),...(o.foot&&o.rows.length?[o.foot]:[])];
window.rcXls=()=>{if(!CUR)return;saveXlsx('ERP_'+CUR.title.replace(/[^A-Za-z0-9]+/g,'_')+'_'+RC.from+'_to_'+RC.to+'.xlsx',exRows(CUR))};
window.rcPrint=()=>{if(!CUR)return;const o=CUR,pc={...o,cols:o.cols.filter(c=>c.t!=='h')},hi=o.cols.map((c,i)=>c.t==='h'?i:-1).filter(i=>i>=0);
 pc.rows=o.rows.map(r=>r.filter((v,i)=>!hi.includes(i)));pc.foot=o.foot?o.foot.filter((v,i)=>!hi.includes(i)):null;
 printDoc(o.title,'<table style="border:0;width:100%"><tr><td style="border:0"><h2 style="margin:0">'+E(o.stmt&&SS().show.title?(o.stmt.sales?'Customer':'Vendor')+' Statement for '+o.stmt.p:o.title)+'</h2><div>'+subtitle()+'</div></td><td style="border:0">'+CO()+'</td></tr></table>'+stmtHead(o)+tableHtml(pc).replace('<div class="tablewrap">','<div>'),o.cols.length>6)};
V['Reports']=()=>{const r=REPS.find(x=>x.id===RC.rep);const head='<div class="pagehead"><h1>Reports Center</h1>'+(current&&current.role==='Admin'?'<button class="secondary" onclick="rcSetOpen()">⚙ Statement Settings</button>':'')+'<input placeholder="Search reports" value="'+E(RC.q)+'" oninput="RC_q(this.value)" style="max-width:280px"></div>';
 return head+'<div style="display:flex;gap:14px;flex-wrap:wrap;align-items:flex-start">'+left()+(RC.rep==='__set'?setHtml():r?viewHtml(r):listHtml())+'</div>'};
window.RC_q=v=>{RC.q=v;RC.rep='';render(true);const e=document.querySelector('.pagehead input');if(e){e.focus();e.setSelectionRange(v.length,v.length)}};
window.reports=()=>V['Reports']();
})();
;
(function(){
const nz=n=>+n||0,N=n=>nz(n).toLocaleString('en-IN',{maximumFractionDigits:3}),INR=n=>'₹'+nz(n).toLocaleString('en-IN',{maximumFractionDigits:2});
const E=s=>esc(s),dash=v=>(v===undefined||v===null||v==='')?'—':E(v);
const at=ts=>{const d=new Date(ts);return isNaN(d)?String(ts||''):d.toLocaleString('en-IN',{day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'})};
const dmy=s=>{const m=String(s||'').match(/^(\d{4})-(\d{2})-(\d{2})/);return m?m[3]+'-'+m[2]+'-'+m[1]:(s||'')};
const uq=a=>[...new Set(a)].filter(Boolean);
const LG=()=>{const s=db.settings||{};return '<div class="lg"><small>'+E(s.lh1||'')+'</small><b>'+E(s.lh2||'')+'</b><small>'+E(s.lh3||'')+'</small>'};
const CSS1="body{font:12px Arial,sans-serif;color:#111;margin:0}.hd{display:flex;justify-content:space-between;align-items:flex-start}.lg small{display:block;font-weight:700;font-size:10px}.lg b{display:block;font-size:27px;color:#1d5a3a;letter-spacing:1px;margin:2px 0}.dv{margin-top:14px;font-size:13px}.dv div{margin:3px 0}.dv span{display:inline-block;min-width:150px;font-weight:700}.rt{width:50%}.rt h4{text-align:center;color:#999;margin:8px 0 5px;font-size:12px;letter-spacing:.5px}table{border-collapse:collapse;width:100%}.kv td{border:1px solid #c9d6e2;padding:6px 9px}.kv td:first-child{width:38%}.line{border-top:2px solid #1d5a3a;margin:12px 0 9px}.ot{table-layout:fixed}.ot th,.ot td{word-wrap:break-word;overflow-wrap:anywhere;border:1px solid #c9d6e2;padding:7px 8px;text-align:left}.ot th{background:#f1f5f9}.ot td.r,.ot th.r{text-align:right}.rm{margin-top:12px;font-weight:700;min-height:40px}.sig{display:flex;gap:18px;margin-top:50px}.sig div{flex:1;border-top:1.5px solid #333;text-align:center;padding-top:8px;font-weight:700;font-size:11px}.sig small{display:block;font-weight:400;color:#444}";
/* ---- Production Entry print = same layout as the Transport Entry print ---- */
window.prPrint=id=>{const t=(db.transports||[]).find(x=>x.id===id);if(!t||!t.prod)return;const p=t.prod,L=t.lines||[];
 const os=uq(L.map(l=>l.o)),OR=os.map(n=>(db.orders||[]).find(o=>o.no===n)).filter(Boolean);
 const tb=L.reduce((a,l)=>a+nz(l.bags),0),tt=L.reduce((a,l)=>a+nz(l.tons),0),P=uq(L.map(l=>l.party));
 const box=c=>{const R=L.filter(l=>l.party===c),b=R.reduce((a,l)=>a+nz(l.bags),0),k=R.reduce((a,l)=>a+nz(l.tons),0);
  return '<div style="margin:0 0 16px;page-break-inside:avoid"><div style="font-size:14px;font-weight:700;margin:0 0 5px">Party Name : '+E(c)+'</div><table class="ot"><colgroup><col style="width:5%"><col style="width:29%"><col style="width:9%"><col style="width:14%"><col style="width:10%"><col style="width:19%"><col style="width:14%"></colgroup><tr><th>#</th><th>Item Name</th><th class="r">KG</th><th class="r">No. of Bags</th><th class="r">Tons</th><th>Status</th><th>Remarks</th></tr>'+
  R.map((l,i)=>'<tr><td>'+(i+1)+'</td><td>'+E(l.item)+'</td><td class="r">'+N(l.bagKg)+'</td><td class="r">'+N(l.bags)+'</td><td class="r">'+N(l.tons)+'</td><td>✔ Loading completed</td><td>'+E(l.remarks||'')+'</td></tr>').join('')+
  '<tr><th colspan="3" class="r">TOTAL</th><th class="r">'+N(b)+'</th><th class="r">'+N(k)+'</th><th></th><th></th></tr></table></div>'};
 const km=t.km===''||t.km==null?'':N(t.km)+' KM';
 const html='<div class="hd">'+LG()+'<div class="dv"><div><span>Trip Plan No.</span>: <b style="display:inline;font-size:13px;color:#341857;letter-spacing:0">'+E(t.tripNo||'—')+'</b></div><div><span>Vehicle Number</span>: <b style="display:inline;font-size:13px;color:#111;letter-spacing:0">'+E(t.vehicle)+'</b></div><div><span>Driver Name</span>: '+E(t.driver||'')+'</div><div><span>Driver Phone Number</span>: '+E(t.driverContact||'')+'</div><div><span>From Location</span>: '+E(t.from||'')+'</div><div><span>To Location</span>: '+E(t.to||'')+'</div><div><span>Distance</span>: '+E(km)+'</div><div><span>Weighment</span>: '+E((t.weigh&&t.weigh.wbf)||'')+'</div></div></div>'+
  '<div class="rt"><h4>PRODUCTION ENTRY</h4><table class="kv"><tr><td>Production No</td><td><b>'+E(p.no)+'</b></td></tr><tr><td>Production Date</td><td>'+E(dmy(p.date))+'</td></tr><tr><td>Serial No</td><td><b>'+E(uq(OR.map(o=>o.csn)).join(', '))+'</b></td></tr><tr><td>Transport No</td><td><b>'+E(t.no||'')+'</b></td></tr><tr><td>Order No</td><td><b>'+E(os.join(', '))+'</b></td></tr><tr><td>Order Date</td><td>'+E(uq(OR.map(o=>o.date)).join(', '))+'</td></tr><tr><td>Total Customers</td><td>'+P.length+'</td></tr><tr><td>Total Tons</td><td><b>'+N(tt)+'</b></td></tr></table></div></div><div class="line"></div>'+
  P.map(box).join('')+(P.length>1?'<table class="ot"><tr><th>GRAND TOTAL – '+P.length+' customers</th><th class="r" style="width:120px">'+N(tb)+' bags</th><th class="r" style="width:100px">'+N(tt)+' T</th></tr></table>':'')+
  '<div style="margin-top:6px;color:#166534;font-weight:700">All items loaded and confirmed.</div><div class="rm">Remarks: <span style="font-weight:400">'+E(p.remarks||'')+'</span></div><div class="sig"><div>Prepared By (Production Incharge)<small>'+E(p.incharge||p.by||'')+'</small><small>'+E(p.at||'')+'</small></div><div>Checked By</div><div>Approved By</div></div>';
 printDoc('Production – '+p.no,html,false,CSS1)};
/* ---- Weigh Bridge OUTWARD print = same layout as the Inward Weigh Bridge print ---- */
const CSS2="body{font:12px Arial,sans-serif;color:#111;margin:0}.hd{display:flex;justify-content:space-between;align-items:flex-start}.lg small{display:block;font-weight:700;font-size:10px}.lg b{display:block;font-size:27px;color:#1d5a3a;letter-spacing:1px;margin:2px 0}.rt{width:50%}.rt h4{text-align:center;color:#999;margin:8px 0 5px;font-size:12px;letter-spacing:.5px}table{border-collapse:collapse;width:100%}.kv td{border:1px solid #c9d6e2;padding:6px 9px}.kv td:first-child{width:38%}.line{border-top:2px solid #1d5a3a;margin:12px 0 9px}.cols{display:flex}.cols>div{flex:1}.cols>div:first-child{border-right:2px solid #c9d6e2;padding-right:14px;margin-right:14px}.cols h4{text-align:center;margin:8px 0 4px;border-bottom:1px solid #c9d6e2;padding-bottom:6px;font-size:12px}.cols td{padding:7px 8px;border-bottom:1px solid #c9d6e2}.cols td:first-child{color:#444;width:46%}.enc{border-top:1px solid #c9d6e2;border-bottom:1px solid #c9d6e2;padding:8px 0;margin-top:10px}.enc span{margin-right:18px}.rm{margin-top:10px;font-weight:700;min-height:50px}.sig{display:flex;gap:18px;margin-top:50px}.sig div{flex:1;border-top:1.5px solid #333;text-align:center;padding-top:8px;font-weight:700;font-size:11px}.sig small{display:block;font-weight:400;color:#444}";
const rowsH=a=>a.map(([k,v])=>'<tr><td>'+k+'</td><td>'+v+'</td></tr>').join('');
const strip=h=>String(h).replace(/<[^>]*>/g,'').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&');
const oParts=w=>{const t=(db.transports||[]).find(y=>y.weigh&&(y.weigh.wbfId===w.id||y.weigh.wbf===w.wbf)),fr=nz(w.freight),adv=nz(w.advance),tf=nz(w.totalAmount)||(fr-adv);
 const req=nz(w.reqKg),net=nz(w.net)||(nz(w.gross)-nz(w.tare));
 return{t,party:t?uq((t.lines||[]).map(l=>l.party)).join(', '):(w.party||''),
 top:[['WBF No','<b>'+E(w.wbf)+'</b>'],['Date',dash(dmy(w.date))],['Trip Plan No',dash(t&&t.tripNo)],['Material','<b>'+E(w.material||'')+'</b>']],
 L:[['Common Serial No','<b>'+E(w.csn||'')+'</b>'],['Token No',dash(w.token)],['Vehicle No',dash(w.vehicle)],['Arrival Time',dash(w.arrival)],['Out Pass No',dash(w.outPass)],['Gross Weight (kg)',N(w.gross)],['Tare Weight (kg)',N(w.tare)],['Net Weight (kg)','<b>'+N(net)+'</b>'],['Weight Shortage (kg)',dash(w.shortage||0)],['Trip Weight (kg)',req?N(req):'—'],['Difference (kg)',req?N(net-req):'—'],['Loading Location',dash(w.unloading)]],
 R:[['Driver Name',dash(w.driver)],['Driver Contact',dash(w.driverContact)],['Owner Name',dash(w.owner)],['PAN Card',dash(w.ownerPan)],['Contact Number',dash(w.ownerContact)],['Payment Type',dash(w.freightType)],['Lorry Freight',INR(fr)],['Advance Amount',INR(adv)],['Other Expenses',INR(w.others)],['Round Off',INR(w.roundoff)],['TDS Amount',INR(w.ptds)],['Payment Mode',dash(w.payMode)],['Cheque No',dash(w.chequeNo)],['Cheque Amount',w.chequeAmt?INR(w.chequeAmt):'—'],['Total Freight','<b>'+INR(tf)+'</b>'],['Broker',dash(w.broker)],['Broker Commission',INR(w.commission)]],
 enc:[!!w.encRC,!!w.encPAN,!!w.encTDS]}};
const oPdf=id=>{const w=db.wbf.find(x=>x.id===id);if(!w)return;const q=oParts(w);
 const mid='<div class="enc"><b>Encl.:</b> '+[['Vehicle RC Copy',0],['PAN Card Copy',1],['TDS Declaration',2]].map(([l,i])=>'<span>'+(q.enc[i]?'☑':'☐')+' '+l+'</span>').join('')+'</div>';
 const html='<div class="hd">'+LG()+'</div><div class="rt"><h4>WEIGH BRIDGE REPORT – OUTWARD</h4><table class="kv">'+rowsH(q.top)+'</table></div></div><div class="line"></div><div style="font-size:13px;margin-bottom:8px"><b>Party Name:</b> '+E(q.party)+'</div>'+
  '<div class="cols"><div><h4>WEIGHMENT DETAILS</h4><table>'+rowsH(q.L)+'</table></div><div><h4>LORRY FREIGHT DETAILS</h4><table>'+rowsH(q.R)+'</table></div></div>'+mid+
  '<div class="rm">Remarks: <span style="font-weight:400">'+E(w.notes||'')+'</span></div><div class="sig"><div>Prepared By Freight (Weighment Incharge)<small>Outward</small><small>'+E(w.id?at(w.id):'')+'</small></div><div>Checked By</div></div>';
 printDoc('Weigh Bridge Report – '+w.wbf,html,false,CSS2)};
const oXls=id=>{const w=db.wbf.find(x=>x.id===id);if(!w)return;const q=oParts(w);
 saveXlsx('ERP_WeighBridge_'+w.wbf+'.xlsx',[['WEIGH BRIDGE REPORT – OUTWARD',w.wbf],...q.top.slice(1).map(([k,v])=>[k,strip(v)]),['Party Name',q.party],['WEIGHMENT DETAILS',''],...q.L.map(([k,v])=>[k,strip(v)]),['LORRY FREIGHT DETAILS',''],...q.R.map(([k,v])=>[k,strip(v)]),['Remarks',w.notes||'']])};
const _p=window.wbPdf,_x=window.wbXls,_s=window.wbSlip,_sx=window.wbSlipX;
const isOut=id=>{const w=(db.wbf||[]).find(x=>x.id===id);return !!w&&w.type==='Outward'};
window.wbPdf=function(id){return isOut(id)?oPdf(id):(_p||_s).apply(this,arguments)};
window.wbXls=function(id){return isOut(id)?oXls(id):(_x||_sx).apply(this,arguments)};
window.wbSlip=function(id){return isOut(id)?oPdf(id):_s.apply(this,arguments)};
window.wbSlipX=function(id){return isOut(id)?oXls(id):_sx.apply(this,arguments)};

/* ---- Weigh Bridge screen: no "RC Number" box (removed every time it is drawn) ---- */
(function(){const RX=/\bRC\s*(Number|No\.?)\b/i;
 const clean=()=>{try{if(typeof section==='undefined'||!/Weigh|Outward|Inward|Gate/i.test(section))return;
  const v=document.getElementById('view');if(!v)return;
  v.querySelectorAll('.field').forEach(f=>{const l=f.querySelector('label');if(l&&RX.test(l.textContent))f.remove()});
  v.querySelectorAll('table').forEach(t=>{const hs=[...t.querySelectorAll('tr:first-child th')],i=hs.findIndex(x=>RX.test(x.textContent));
   if(i>=0)t.querySelectorAll('tr').forEach(r=>{const c=r.children[i];if(c)c.remove()})})}catch(e){}};
 let tm=0;const go=()=>{clearTimeout(tm);tm=setTimeout(clean,30)};
 const v=document.getElementById('view');if(v)new MutationObserver(go).observe(v,{childList:true,subtree:true});
 const _r=window.render;window.render=function(){const r=_r.apply(this,arguments);go();return r};
})();
})();
;
(function(){
const E=s=>esc(s),locs=()=>((db.stmtSet||{}).locs)||[];
const opts=(v,ph)=>'<option value="">'+ph+'</option>'+locs().map(l=>'<option'+(l===v?' selected':'')+'>'+E(l)+'</option>').join('');
const sv=()=>{try{save()}catch(e){}};
window.__sloc=window.__sloc||'';
/* Sales bills: stamp the chosen location on every bill created */
['slBillAll','slBill'].forEach(n=>{const f=window[n];if(typeof f!=='function')return;window[n]=function(){const c=db.sales.length,r=f.apply(this,arguments),k=db.sales.length-c;
 if(k>0){for(let i=0;i<k;i++)if(window.__sloc)db.sales[i].location=window.__sloc;sv()}return r}});
/* Vendor payment advice: stamp location */
const _g=window.genAdvice;if(typeof _g==='function')window.genAdvice=function(){const c=db.advices.length,el=document.getElementById('pa_loc'),v=el?el.value:'',r=_g.apply(this,arguments);
 if(db.advices.length>c&&v){db.advices[0].location=v;sv()}return r};
/* ===== Customer Receipts screen: payment / discount / credit note / debit note ===== */
const dmy=s=>{const m=String(s||'').match(/^(\d{4})-(\d{2})-(\d{2})/);return m?m[3]+'-'+m[2]+'-'+m[1]:s};
const custs=()=>[...new Set([...(db.parties||[]).filter(x=>x.kind==='sales').map(x=>x.name),...(db.sales||[]).map(b=>b.party)])].filter(Boolean).sort();
const KINDS=[['Payment','Payment Received'],['Discount','Discount'],['Credit Note','Credit Note'],['Debit Note','Debit Note']];
const MODES=['Cash','Bank Transfer','UPI','Cheque','RTGS','NEFT'];
const fM=n=>(+n||0).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});
const CR={edit:null,party:'',kind:'',draftKind:'Payment'};
const recs=()=>(db.payments=db.payments||[]).filter(x=>x.type==='Receipt');
const nextId=()=>'RC-'+String(1+Math.max(0,...recs().map(x=>+String(x.id||'').replace(/\D/g,'')||0))).padStart(5,'0');
const gv=i=>(document.getElementById(i)||{}).value||'';
window.rcptKind=v=>{CR.draftKind=v;const m=document.getElementById('cr_modewrap');if(m)m.style.display=v==='Payment'?'':'none'};
window.rcptSel=()=>{const p=gv('cr_party'),el=document.getElementById('cr_bal'),dl=document.getElementById('cr_invs');
 if(el)el.innerHTML=p&&window.rcCustBal?'Balance due: <b>₹ '+fM(rcCustBal(p))+'</b>':'';
 if(dl)dl.innerHTML=p&&window.rcCustInv?rcCustInv(p).map(x=>'<option value="'+E(x[0])+'">due ₹ '+fM(x[1])+'</option>').join(''):''};
window.rcptSave=()=>{const p=gv('cr_party'),a=+gv('cr_amt'),k=gv('cr_kind')||'Payment';if(!gv('cr_date')||!p||!(a>0)){alert('Enter date, customer and amount.');return}
 const o={date:gv('cr_date'),party:p,type:'Receipt',kind:k,amount:a,mode:k==='Payment'?gv('cr_mode'):'',ref:gv('cr_ref'),inv:gv('cr_inv'),location:gv('cr_loc'),notes:gv('cr_notes')};
 if(CR.edit){const r=recs().find(x=>x.id===CR.edit);if(r)Object.assign(r,o)}else{o.id=nextId();o.by=(current&&current.id)||'';db.payments.unshift(o)}
 try{audit('Customer receipt',(CR.edit||o.id)+' '+k+' '+p+' '+a)}catch(e){}CR.edit=null;sv();render(true)};
window.rcptEdit=id=>{CR.edit=id;const r=recs().find(x=>x.id===id);if(r)CR.draftKind=r.kind||'Payment';render(true);window.scrollTo(0,0)};
window.rcptCancel=()=>{CR.edit=null;render(true)};
window.rcptDel=id=>{const r=recs().find(x=>x.id===id);if(!r||!confirm('Delete '+id+' ('+r.party+' ₹'+fM(r.amount)+') ?'))return;db.payments.splice(db.payments.indexOf(r),1);try{audit('Delete customer receipt',id)}catch(e){}sv();render(true)};
window.rcptFilter=(k,v)=>{CR[k]=v;render(true)};
const label=k=>(KINDS.find(x=>x[0]===(k||'Payment'))||[0,k])[1];
const view=()=>{const s=db.stmtSet||{},ed=CR.edit?recs().find(x=>x.id===CR.edit):null,d=ed||{date:new Date().toISOString().slice(0,10),kind:CR.draftKind,mode:'Bank Transfer'},k=ed?ed.kind||'Payment':CR.draftKind;
 const L=recs().filter(x=>(!CR.party||x.party===CR.party)&&(!CR.kind||(x.kind||'Payment')===CR.kind));
 const sum=kk=>L.filter(x=>(x.kind||'Payment')===kk).reduce((n,x)=>n+(+x.amount||0),0);
 const sel=(id,arr,v,ph,cb)=>'<select id="'+id+'"'+(cb?' onchange="'+cb+'"':'')+'>'+(ph?'<option value="">'+ph+'</option>':'')+arr.map(x=>{const a=Array.isArray(x)?x:[x,x];return'<option value="'+E(a[0])+'"'+(a[0]===v?' selected':'')+'>'+E(a[1])+'</option>'}).join('')+'</select>';
 return '<div class="pagehead"><h1>Customer Receipts</h1></div><div class="card"><h2 style="margin:0 0 8px">'+(ed?'Edit '+E(ed.id):'New Entry')+'</h2><div class="formgrid">'+
  '<div class="field"><label>Date *</label><input id="cr_date" type="date" value="'+E(d.date)+'"></div>'+
  '<div class="field"><label>Customer *</label>'+sel('cr_party',custs(),d.party||'','— Select customer —','rcptSel()')+'<div id="cr_bal" class="muted" style="margin-top:4px"></div></div>'+
  '<div class="field"><label>Type *</label>'+sel('cr_kind',KINDS,k,'','rcptKind(this.value)')+'</div>'+
  '<div class="field"><label>Amount (₹) *</label><input id="cr_amt" type="number" step="0.01" value="'+E(d.amount||'')+'"></div>'+
  '<div class="field" id="cr_modewrap" style="'+(k==='Payment'?'':'display:none')+'"><label>Payment Mode</label>'+sel('cr_mode',MODES,d.mode||'Bank Transfer')+'</div>'+
  '<div class="field"><label>Reference No. (UTR / Cheque / Note No.)</label><input id="cr_ref" value="'+E(d.ref||'')+'"></div>'+
  '<div class="field"><label>Against Invoice No.</label><input id="cr_inv" list="cr_invs" value="'+E(d.inv||'')+'" placeholder="optional – clears this invoice first"><datalist id="cr_invs"></datalist></div>'+
  '<div class="field"><label>Location</label>'+sel('cr_loc',(s.locs||[]),d.location||'','— Auto (party / default) —')+'</div>'+
  '<div class="field" style="grid-column:1/-1"><label>Notes</label><input id="cr_notes" value="'+E(d.notes||'')+'"></div></div>'+
  '<p class="muted" style="margin:6px 0">Payment Received, Discount and Credit Note reduce the customer’s balance. Debit Note increases it. All flow into the Customer Statement automatically.</p>'+
  '<div class="actions"><button onclick="rcptSave()">'+(ed?'Update':'Save')+'</button>'+(ed?'<button class="secondary" onclick="rcptCancel()">Cancel</button>':'')+'</div></div>'+
  '<div class="card"><div class="actions" style="margin:0 0 10px;align-items:center;flex-wrap:wrap"><h2 style="margin:0 12px 0 0">Entries</h2>'+
  '<select onchange="rcptFilter(\'party\',this.value)" style="width:auto"><option value="">All customers</option>'+custs().map(x=>'<option'+(x===CR.party?' selected':'')+'>'+E(x)+'</option>').join('')+'</select>'+
  '<select onchange="rcptFilter(\'kind\',this.value)" style="width:auto"><option value="">All types</option>'+KINDS.map(x=>'<option value="'+x[0]+'"'+(x[0]===CR.kind?' selected':'')+'>'+x[1]+'</option>').join('')+'</select><button class="secondary" onclick="rcptXls()">📊 Excel</button></div>'+
  '<p class="muted">Payments ₹ '+fM(sum('Payment'))+' · Discounts ₹ '+fM(sum('Discount'))+' · Credit Notes ₹ '+fM(sum('Credit Note'))+' · Debit Notes ₹ '+fM(sum('Debit Note'))+'</p>'+
  (L.length?'<div class="tablewrap"><table><tr><th>No.</th><th>Date</th><th>Customer</th><th>Type</th><th style="text-align:right">Amount</th><th>Mode / Ref</th><th>Against Invoice</th><th>Location</th><th>Notes</th><th></th></tr>'+
  L.map(x=>'<tr><td>'+E(x.id||'—')+'</td><td>'+dmy(x.date)+'</td><td>'+E(x.party)+'</td><td>'+label(x.kind)+'</td><td style="text-align:right">'+fM(x.amount)+'</td><td>'+E([x.mode,x.ref].filter(Boolean).join(' '))+'</td><td>'+E(x.inv||'')+'</td><td>'+E(x.location||'')+'</td><td>'+E(x.notes||'')+'</td><td style="white-space:nowrap">'+(x.id?'<button class="secondary" onclick="rcptPrint(\''+x.id+'\')">🖨</button> <button class="secondary" onclick="rcptEdit(\''+x.id+'\')">✎</button> <button class="danger" onclick="rcptDel(\''+x.id+'\')">🗑</button>':'')+'</td></tr>').join('')+'</table></div>':'<p class="muted">No entries yet.</p>')+'</div>'};
window.rcptXls=()=>{const L=recs().filter(x=>(!CR.party||x.party===CR.party)&&(!CR.kind||(x.kind||'Payment')===CR.kind));saveXlsx('ERP_Customer_Receipts.xlsx',[['CUSTOMER RECEIPTS'],[],['No.','Date','Customer','Type','Amount','Mode','Reference','Against Invoice','Location','Notes'],...L.map(x=>[x.id||'',dmy(x.date),x.party,label(x.kind),+x.amount||0,x.mode||'',x.ref||'',x.inv||'',x.location||'',x.notes||''])])};
window.rcptPrint=id=>{const x=recs().find(r=>r.id===id);if(!x)return;const st=db.settings||{},t=label(x.kind)==='Payment Received'?'Payment Receipt':label(x.kind)+' Voucher',bal=window.rcCustBal?rcCustBal(x.party):0;
 const row=(a,b)=>'<tr><td style="border:1px solid #c9d6e2;padding:8px;width:35%;background:#f8fafc">'+a+'</td><td style="border:1px solid #c9d6e2;padding:8px"><b>'+b+'</b></td></tr>';
 printDoc(t+' – '+x.id,'<div style="font:13px Arial"><div style="text-align:right"><b style="font-size:16px">P Duraisamy Maharajha Rice Mills Private Limited</b><br>Pappini, Kangayam, Tiruppur – 638701<br>GSTIN 33AAFCP9510J1ZD</div><h2 style="text-align:center;margin:18px 0">'+t.toUpperCase()+'</h2><table style="border-collapse:collapse;width:100%">'+row('Voucher No',E(x.id))+row('Date',dmy(x.date))+row('Customer',E(x.party))+row('Type',label(x.kind))+row('Amount','₹ '+fM(x.amount))+(x.mode?row('Payment Mode',E(x.mode)):'')+(x.ref?row('Reference No.',E(x.ref)):'')+(x.inv?row('Against Invoice',E(x.inv)):'')+(x.location?row('Location',E(x.location)):'')+(x.notes?row('Notes',E(x.notes)):'')+row('Customer balance due (after all entries)','₹ '+fM(bal))+'</table><div style="display:flex;gap:18px;margin-top:70px"><div style="flex:1;border-top:1.5px solid #333;text-align:center;padding-top:8px;font-weight:700">Prepared By</div><div style="flex:1;border-top:1.5px solid #333;text-align:center;padding-top:8px;font-weight:700">Authorised Signatory</div></div></div>',false)};
V['Customer Receipts']=view;
if(!NAV.includes('Customer Receipts'))NAV.splice(Math.max(0,NAV.indexOf('Sales'))+1,0,'Customer Receipts');
for(const r in ROLE_PAGES){if(ROLE_PAGES[r].includes('Sales')&&!ROLE_PAGES[r].includes('Customer Receipts'))ROLE_PAGES[r].push('Customer Receipts')}
/* ===== Transport screen = exactly 2 screens (① Transport Details · ② Vehicle Details); "Transport OK – waiting" list is LAST ===== */
const TW={sel:null,tab:1};
window.twSel=id=>{TW.sel=id;render(true)};
window.twTab=n=>{const e=document.getElementById('tw_s'+n);if(e)e.scrollIntoView({block:'start',behavior:'smooth'})};
const twBuild=h=>{
 const box=document.createElement('div');box.innerHTML=h;const K=[...box.children],tx=e=>(e.textContent||'').trim();
 const form=K.find(e=>e.classList.contains('card')&&/Vehicle & Transport Details|Edit Transport Entry/.test(tx(e.querySelector('h2')||{})));
 const pick=K.find(e=>e!==form&&e.classList.contains('card')&&/^(①\s*Select customers for this vehicle|Editing )/.test(tx(e)));
 const hist=K.find(e=>e.classList.contains('card')&&/^Transport Entries/.test(tx(e)));
 if(!form||!pick)return h;
 const fld=l=>[...form.querySelectorAll('.field')].find(f=>{const x=f.querySelector('label');return x&&x.textContent.trim().toLowerCase().startsWith(l.toLowerCase())});
 const mk=s=>{const d=document.createElement('div');d.innerHTML=s;return d.firstElementChild};
 const grid=a=>{const g=mk('<div class="formgrid"></div>');a.filter(Boolean).forEach(f=>g.appendChild(f));return g};
 const head=form.querySelector('h2'),editing=/Edit Transport Entry/.test(tx(head));
 const top=form.querySelector('.formgrid'),notes=fld('Notes'),act=[...form.querySelectorAll('.actions')].find(a=>a.querySelector('[onclick^="trSave"]'));
 /* vehicle-document block (upload panel) = from its heading down to the Notes field */
 const ds=[...form.querySelectorAll('.sec')].find(e=>/Vehicle Documents/.test(tx(e))),docs=[];
 if(ds){let n=ds;while(n&&n!==notes&&n!==act){const nx=n.nextElementSibling;docs.push(n);n=nx}}
 /* ---- screen ① ---- */
 const s1=mk('<div class="card" id="tw_s1" style="margin-bottom:14px;border-left:5px solid #522295"><h2 style="margin:0 0 8px">① Transport Details'+(editing?' <small class="muted">'+E(tx(head))+'</small>':'')+'</h2></div>');
 if(top){const mm=tx(head).match(/TR-\d+/),te=mm?(db.transports||[]).find(x=>x.no===mm[0]):null;
   const mxT=Math.max(0,...(db.transports||[]).map(x=>+String(x.tripNo||'').replace(/\D/g,'')||0)),tp=(te&&te.tripNo)||('TP-'+String(mxT+1).padStart(5,'0'));
   top.style.gridTemplateColumns='repeat(4,minmax(0,1fr))';
   const f=mk('<div class="field"><label>Trip Plan No. (Auto)</label><div style="padding:11px 0;font-weight:800;color:#522295">'+E(tp)+'</div></div>');
   const ser=[...top.children][1];ser?ser.after(f):top.appendChild(f);s1.appendChild(top)}
 const nW=(tx(pick).match(/\((\d+) confirmed/)||[])[1];
 s1.appendChild(mk('<div class="sec">Customer orders for this vehicle'+(nW!==undefined?' ('+nW+' waiting)':'')+'</div>'));
 if(editing||nW===undefined){const ins=[...pick.childNodes];ins.forEach(n=>s1.appendChild(n))}
 else if(nW==='0')s1.appendChild(mk('<div style="background:#fff8e6;border-radius:10px;padding:12px;margin:6px 0">No confirmed customer orders are waiting. Confirm the orders first in <b>Outward → Confirm Sale Order</b> – they will appear here, and you tick the ones that go in this vehicle.</div>'));
 else{[...pick.childNodes].forEach(n=>{if(n.nodeType===1&&(n.tagName==='H2'||n.classList.contains('muted')&&n.tagName==='P'))return;s1.appendChild(n)});
  s1.insertBefore(mk('<p class="muted" style="margin:0 0 8px">Confirmed customer orders are listed below. <b>Tick the lines that go in this vehicle</b> (or Select All).</p>'),s1.children[2]||null)}
 s1.appendChild(mk('<div class="sec">Route &amp; Freight</div>'));
 s1.appendChild(grid([fld('From Location'),fld('To Location'),fld('Distance'),fld('Freight')]));
 if(notes)s1.appendChild(notes);
 /* ---- screen ② ---- */
 const s2=mk('<div class="card" id="tw_s2" style="margin-bottom:14px;border-left:5px solid #522295"><h2 style="margin:0 0 8px">② Vehicle Details</h2></div>');
 s2.appendChild(mk('<div class="sec">Vehicle &amp; Driver</div>'));
 s2.appendChild(grid([fld('Vehicle Number'),fld('Vehicle RC Number'),fld('Driver Name'),fld('Driver Phone'),fld("Owner's Name"),fld("Owner's Contact")]));
 s2.appendChild(mk('<div class="sec">PAN Card &amp; Bank Passbook details</div>'));
 s2.appendChild(grid([fld('PAN Card Number'),fld('Account Holder Name'),fld('Bank Name'),fld('Bank Account Number'),fld('IFSC Code')]));
 docs.forEach(n=>s2.appendChild(n));
 /* ---- assemble ---- */
 const bar=mk('<div class="actions" style="margin:0 0 12px"><button id="tw_t1" class="'+(TW.tab===1?'':'secondary')+'" onclick="twTab(1)">① Transport Details</button><button id="tw_t2" class="'+(TW.tab===2?'':'secondary')+'" onclick="twTab(2)">② Vehicle Details</button></div>');
 const actCard=mk('<div class="card" style="margin-bottom:14px"><p class="muted" style="margin:0 0 8px">Fill the details, then save. <b>✔ Save &amp; OK</b> sends the vehicle to the Weigh Bridge automatically (Weigh Bridge → Production → Sales).</p></div>');if(act)actCard.appendChild(act);
 const out=document.createElement('div');
 K.forEach(e=>{if(e===form||e===pick||e===hist)return;if(e.classList.contains('card')&&/^⚠|waiting in|Today's backup/.test(tx(e))||!e.classList.contains('card'))out.appendChild(e)});
 [s1,s2,actCard].forEach(e=>out.appendChild(e));if(hist)out.appendChild(hist);
 return out.innerHTML};
const _VT2=V['Transport'];
V['Transport']=function(){let h=_VT2.apply(this,arguments);if(h.indexOf('trSet(')<0)return h;try{return twBuild(h)}catch(e){console.warn('twBuild',e);return h}};
/* a missing field on the other screen: jump to that screen */
const _ts=window.trSave;if(typeof _ts==='function')window.trSave=function(){const oa=window.alert;window.alert=m=>{oa(m);if(/vehicle|driver|phone|owner|pan\b|bank|ifsc|rc\b/i.test(String(m)))twTab(2);else if(/from|to location|distance|tick|customer|line/i.test(String(m)))twTab(1)};try{return _ts.apply(this,arguments)}finally{window.alert=oa}};
const inject=()=>{
 const b=document.querySelector('button[onclick="slBillAll()"]');
 if(b&&!document.getElementById('sloc_sel')){b.parentElement.insertAdjacentHTML('beforebegin','<div class="actions" id="sloc_sel" style="margin:0 0 8px;align-items:center"><b>Location for these bills:</b><select style="width:auto" onchange="window.__sloc=this.value">'+opts(window.__sloc,'— Auto (party / default) —')+'</select></div>')}
 const g=document.querySelector('button[onclick^="genAdvice("]');
 if(g&&!document.getElementById('pa_loc'))g.insertAdjacentHTML('beforebegin','<select id="pa_loc" style="width:auto;margin-right:8px">'+opts('','Location: Auto')+'</select>');
 if(document.getElementById('cr_party'))rcptSel()};
const _R=window.render;window.render=function(){const r=_R.apply(this,arguments);try{inject()}catch(e){console.warn(e)}return r};
})();
;
(function(){
const vn=v=>String(v||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const T=()=>(db.transports=db.transports||[]);
const stampN=()=>new Date().toISOString().slice(0,16).replace('T','_').replace(':','');
/* ---- Trip Plan No. is given when the Transport entry is first saved ---- */
const tripAll=()=>{let mx=Math.max(0,...T().map(t=>+String(t.tripNo||'').replace(/\D/g,'')||0)),ch=false;[...T()].filter(t=>!t.tripNo).sort((a,b)=>a.id-b.id).forEach(t=>{t.tripNo='TP-'+String(++mx).padStart(5,'0');ch=true});if(ch)save()};
const _ts=window.trSave;
if(typeof _ts==='function')window.trSave=function(){tripAll();const r=_ts.apply(this,arguments);try{tripAll()}catch(e){}return r};
/* ---- Weighment saved (Outward) -> automatically Production -> Sales ---- */
const _sw=window.saveWbf;
window.saveWbf=function(){
 const out=(val('wtype')||'').startsWith('Out'),veh=(val('wveh')||'').trim(),n=(db.wbf||[]).length;
 const r=_sw.apply(this,arguments);
 try{
  if(!out||!veh)return r;
  const t=T().find(x=>x.status==='OK'&&!x.weigh&&vn(x.vehicle)===vn(veh));if(!t)return r;
  const used=new Set(T().filter(x=>x.weigh).map(x=>x.weigh.wbfId));
  const x=(db.wbf||[]).find(b=>b.type==='Outward'&&vn(b.vehicle)===vn(veh)&&!used.has(b.id));if(!x)return r;
  const rq=(t.lines||[]).reduce((a,l)=>a+(+l.tons||0),0)*1000,nt=(+x.gross||0)-(+x.tare||0);
  if(rq>0&&Math.abs(nt-rq)>100.000001)return r;
  tripAll();
  t.weigh={wbf:x.wbf,wbfId:x.id,net:x.net,by:current.id,at:new Date().toLocaleString('en-IN')};
  audit('Weigh OK (auto)',(t.no||'')+' '+t.vehicle+' '+x.wbf);save();
  if(window.prOpenTrip)window.prOpenTrip(t.tripNo);
  alert('✔ Weighment saved – '+t.tripNo+' moved to Production Entry.');
  section='Production Entry';editingBill=null;render(true);scrollTo(0,0);
 }catch(e){console.warn('auto weigh ok',e)}
 return r};
/* ---- FULL BACKUP : data + vehicle documents in ONE file ---- */
const idbD=()=>new Promise((res,rej)=>{const r=indexedDB.open('tsr_erp_docs',1);r.onupgradeneeded=()=>r.result.createObjectStore('d',{keyPath:'k'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
const b64=blob=>new Promise((res,rej)=>{const f=new FileReader();f.onload=()=>res(String(f.result).split(',')[1]||'');f.onerror=()=>rej(f.error);f.readAsDataURL(blob)});
const unb64=(s,m)=>{const a=atob(s),u=new Uint8Array(a.length);for(let i=0;i<a.length;i++)u[i]=a.charCodeAt(i);return new Blob([u],{type:m||'application/octet-stream'})};
async function docsOut(){try{const d=await idbD();const all=await new Promise(r=>{const q=d.transaction('d').objectStore('d').getAll();q.onsuccess=()=>r(q.result||[]);q.onerror=()=>r([])});const o=[];for(const x of all){if(x&&x.blob)o.push({k:x.k,name:x.name,mime:x.mime,b64:await b64(x.blob)})}return o}catch(e){return[]}}
async function docsIn(list){if(!Array.isArray(list)||!list.length)return;const d=await idbD();await new Promise((res,rej)=>{const t=d.transaction('d','readwrite'),s=t.objectStore('d');list.forEach(x=>{try{s.put({k:x.k,name:x.name,mime:x.mime,blob:unb64(x.b64,x.mime)})}catch(e){}});t.oncomplete=res;t.onerror=()=>rej(t.error)})}
const save2=(name,text)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));a.download=name;a.style.display='none';document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(a.href)},4000)};
window.pack=async function(){return{app:'ERP',v:4,created:new Date().toISOString(),by:(current&&current.id)||'',sum:await sha256(JSON.stringify(db)).catch(()=>''),data:db,docs:await docsOut()}};
window.fullBackup=async function(){
 if(!current||current.role!=='Admin'){alert('Only Admin can take a backup.');return}
 try{const o=await window.pack(),name='ERP_Backup_'+stampN()+'.json';
  save2(name,JSON.stringify(o));
  db.settings.lastDl=today();audit('Backup Download','Full file · '+o.docs.length+' document(s)');
  alert('✔ Backup file saved: '+name+'\n\nIt contains ALL data and '+o.docs.length+' vehicle document(s). Keep it safe (Google Drive / WhatsApp to yourself).');render(true)
 }catch(e){alert('Backup failed: '+(e&&e.message||e))}};
window.backupPlain=window.fullBackup;
/* ---- RESTORE (also from the login screen on a new computer) ---- */
window.applyRestore=async function(d,src,docs){
 if(!d||['users','purchases','sales','payments','parties','items'].some(k=>!Array.isArray(d[k]))||!d.users.some(u=>u.role==='Admin')){alert('This is not a valid ERP backup.');return}
 if(!confirm('Restore: '+src+'\nPurchase '+d.purchases.length+' · Sales '+d.sales.length+' · Payments '+d.payments.length+(docs?' · Documents '+docs.length:'')+'\n\nCurrent data on THIS device will be replaced. Continue?'))return;
 try{if(current&&window.snapPut)await snapPut('Before restore').catch(()=>{})}catch(e){}
 await docsIn(docs);db=d;fill();try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){alert('Storage is full – restore failed.');return}
 alert('Restore complete. Please log in with the User ID and password of the backup.');location.reload()};
window.restoreFile=async function(inp){
 const f=inp.files[0];if(!f)return;
 if(current&&current.role!=='Admin'){alert('Only Admin can restore.');inp.value='';return}
 if(!current&&db.users.length){alert('This device already has users. Log in as Admin, then use Backup → Restore.');inp.value='';return}
 const t=await f.text();inp.value='';let o;
 try{o=JSON.parse(t);if(o.enc){const p=await askPass('Backup Passphrase');if(!p)return;o=await decryptJSON(t,p)}}catch(e){alert('Could not open backup: wrong passphrase or damaged file.');return}
 const d=o.data||o;
 await window.applyRestore(d,f.name,o.docs)};
/* login screen: restore link (works when this browser has no users yet) */
(function(){const box=document.getElementById('login');if(!box||document.getElementById('lgRestore'))return;
 const w=document.createElement('div');w.id='lgRestore';w.style.cssText='margin-top:16px;text-align:center';
 w.innerHTML='<input id="lgFile" type="file" style="display:none" onchange="restoreFile(this)"><button class="secondary" style="width:100%" onclick="document.getElementById(\'lgFile\').click()">📂 Restore from backup file (new computer / new browser)</button><small class="muted" style="display:block;margin-top:6px">Phone and computer keep their own data. Take a backup on the phone, then restore it here.</small>';
 box.appendChild(w)})();
/* Backup page: big one-tap button first */
const _bp=V['Backup & Restore'];
V['Backup & Restore']=()=>'<div class="card" style="border-left:5px solid #522295;margin-bottom:14px"><h2 style="margin:0 0 6px">💾 Full Backup – one file</h2><p class="muted" style="margin:0 0 10px">Saves ALL data and vehicle documents in a single .json file on this device. Use the same file on a computer: open the app → <b>Restore from backup file</b>.</p><div class="actions" style="margin:0"><button onclick="fullBackup()">💾 Download Backup File</button></div></div>'+_bp();
/* header button */
const _r=window.render;
window.render=function(){const r=_r.apply(this,arguments);try{const ub=document.querySelector('.userbar');if(ub&&current&&current.role==='Admin'&&!ub.querySelector('#bkb')){const b=document.createElement('button');b.id='bkb';b.className='secondary';b.textContent='💾 Backup';b.onclick=()=>window.fullBackup();ub.insertBefore(b,ub.firstChild)}}catch(e){}return r};
})();
;
/* ===== FIREBASE LAYER: cloud login + Firestore sync (project erp-estimate) ===== */
(function(){
const CFG={apiKey:"AIzaSyAB9J64If5YusxlhrmnibfQRy922D5Z5NU",authDomain:"erp-estimate.firebaseapp.com",projectId:"erp-estimate",storageBucket:"erp-estimate.firebasestorage.app",messagingSenderId:"123327206885",appId:"1:123327206885:web:daef0458b0880d0f934b0c"};
const LS=localStorage,SS=sessionStorage,B='https://www.gstatic.com/firebasejs/10.14.1/',CH=300000;
let AU,F,auth,fs,started=false,readyRes;const ready=new Promise(r=>readyRes=r);
const $=id=>document.getElementById(id);
const css=document.createElement('style');
css.textContent='#fbGate{position:fixed;inset:0;z-index:99999;background:linear-gradient(180deg,#341857,#522295);display:flex;align-items:center;justify-content:center;padding:16px;font-family:system-ui,sans-serif}#fbGate .bx{background:#fff;border-radius:14px;padding:24px;width:100%;max-width:380px;box-shadow:0 10px 40px #0005}#fbGate h2{margin:0 0 6px;color:#341857}#fbGate p{margin:0 0 14px;color:#746c80;font-size:13px}#fbGate input{width:100%;padding:11px;margin:5px 0 10px;border:1px solid #dfdde7;border-radius:8px;font-size:15px;box-sizing:border-box}#fbGate button{width:100%;padding:12px;border:0;border-radius:8px;background:#522295;color:#fff;font-size:15px;font-weight:600}#fbGate .er{color:#b42318;font-size:13px;min-height:18px;margin-top:8px}#fbst{position:fixed;right:8px;bottom:8px;z-index:9999;background:#fff;border:1px solid #dfdde7;border-radius:999px;padding:4px 10px;font:12px system-ui,sans-serif;color:#746c80;box-shadow:0 1px 4px #0002}@media print{#fbGate,#fbst{display:none!important}}';
document.head.appendChild(css);
const gate=document.createElement('div');gate.id='fbGate';
gate.innerHTML='<div class="bx"><h2>🌿 Estimate ERP</h2><p style="margin:0 0 4px">Agricultural Trading Management</p><p id="fbTxt">Connecting...</p><div id="fbForm" style="display:none"><input id="fbE" type="email" placeholder="Cloud email" autocomplete="username"><input id="fbP" type="password" placeholder="Password" autocomplete="current-password"><button id="fbGo">Login</button></div><div class="er" id="fbEr"></div></div>';
document.body.appendChild(gate);
const st=document.createElement('div');st.id='fbst';st.textContent='\u2601 ...';document.body.appendChild(st);
const gtxt=t=>{$('fbTxt').textContent=t},er=t=>{$('fbEr').textContent=t||''};
function stat(t,bad){st.textContent=t;st.style.color=bad?'#b42318':'#746c80';st.dataset.bad=bad?'1':''}
function errTxt(e){const c=(e&&e.code)||'';
 if(/invalid-credential|wrong-password|user-not-found|invalid-email/.test(c))return 'Wrong email or password.';
 if(c==='auth/too-many-requests')return 'Too many attempts. Try again later.';
 if(c==='auth/network-request-failed')return 'No internet connection.';
 if(/api-key/.test(c))return 'Firebase API key in this file is wrong.';
 return c||(e&&e.message)||'Login failed';}
const D=id=>F.doc(fs,'erp',id);
const chunk=s=>{const a=[];for(let i=0;i<s.length;i+=CH)a.push(s.slice(i,i+CH));return a.length?a:['']};
const hash=s=>{let h=5381,g=52711;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);h=((h*33)^c)>>>0;g=((g*31)+c)>>>0}return h.toString(36)+g.toString(36)};
const hasLocal=()=>typeof db!=='undefined'&&db.users&&db.users.length>0;
const idbKeys=async()=>{try{const d=await idbD();return await new Promise(r=>{const q=d.transaction('d').objectStore('d').getAllKeys();q.onsuccess=()=>r(q.result||[]);q.onerror=()=>r([])})}catch(e){return[]}};
const idbGet=async k=>{const d=await idbD();return await new Promise(r=>{const q=d.transaction('d').objectStore('d').get(k);q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)})};
const CONFLICT='The cloud has newer data from another device, or this device has changes not yet saved.\n\nOK = use the CLOUD data (changes on this device that are not saved are lost)\nCancel = keep THIS device\'s data and overwrite the cloud';

/* ---- push (device -> cloud) ---- */
let pushing=false,again=false,dirtyN=0,timer=null;const last={};
function markDirty(){LS.setItem('fb_dirty','1');dirtyN++;stat('\u2601 Saving...');clearTimeout(timer);timer=setTimeout(()=>push(),1200)}
async function push(force,boot){
 if(pushing){again=true;return}
 if(!boot)await ready;pushing=true;const n0=dirtyN;
 try{
  stat('\u2601 Saving...');
  const ms=await F.getDoc(D('meta'));const m=ms.exists()?ms.data():{ts:0};m.keys=m.keys||{};m.files=m.files||{};
  if(!force&&ms.exists()&&m.ts!==(+LS.fb_ts||0)){
   if(confirm(CONFLICT)){await pull(m);SS.setItem('fb_ready','1');location.reload();return}
  }
  for(const k of Object.keys(db)){
   const s=JSON.stringify(db[k]);if(last[k]===s&&m.keys[k])continue;
   const cs=chunk(s),b=F.writeBatch(fs);cs.forEach((c,i)=>b.set(D('d_'+k+'_'+i),{s:c}));await b.commit();
   last[k]=s;m.keys[k]={n:cs.length}}
  const sd=new Set(JSON.parse(LS.fb_docs||'[]'));
  for(const k of await idbKeys()){
   if(sd.has(k))continue;const id='f_'+hash(String(k));
   if(m.files[id]){sd.add(k);continue}
   const rec=await idbGet(k);if(!rec||!rec.blob)continue;
   const cs=chunk(JSON.stringify({k:rec.k,name:rec.name,mime:rec.mime,b64:await b64(rec.blob)})),b=F.writeBatch(fs);
   cs.forEach((c,i)=>b.set(D(id+'_'+i),{s:c}));await b.commit();m.files[id]={k,n:cs.length};sd.add(k)}
  LS.setItem('fb_docs',JSON.stringify([...sd]));
  m.ts=Date.now();await F.setDoc(D('meta'),m);
  LS.setItem('fb_ts',String(m.ts));if(dirtyN===n0)LS.setItem('fb_dirty','0');
  stat('\u2601 Synced');
 }catch(e){console.warn('push',e);stat('\u26A0 Not saved - tap to retry',1)}
 finally{pushing=false;if(again){again=false;setTimeout(()=>push(),300)}}
}

/* ---- pull (cloud -> device) ---- */
async function pull(m){
 gtxt('Loading your data...');stat('\u2601 Loading...');
 const nd={};
 await Promise.all(Object.keys(m.keys||{}).map(async k=>{
  const r=await Promise.all(Array.from({length:m.keys[k].n},(_,i)=>F.getDoc(D('d_'+k+'_'+i))));
  nd[k]=JSON.parse(r.map(x=>x.data().s).join(''))}));
 const have=new Set(await idbKeys()),sd=new Set(JSON.parse(LS.fb_docs||'[]'));
 for(const id of Object.keys(m.files||{})){
  const f=m.files[id];sd.add(f.k);if(have.has(f.k))continue;
  const r=await Promise.all(Array.from({length:f.n},(_,i)=>F.getDoc(D(id+'_'+i))));
  await docsIn([JSON.parse(r.map(x=>x.data().s).join(''))])}
 LS.setItem(KEY,JSON.stringify(nd));LS.setItem('fb_ts',String(m.ts));LS.setItem('fb_dirty','0');LS.setItem('fb_docs',JSON.stringify([...sd]));
}

/* ---- first load of a browser session ---- */
async function startupSync(){
 const ms=await F.getDoc(D('meta')),dirty=LS.fb_dirty==='1',synced=+LS.fb_ts||0;
 if(!ms.exists()){if(hasLocal())await push(true,true);return}
 const m=ms.data();
 if(m.ts===synced){if(dirty)await push(false,true);return}
 if((dirty||synced===0)&&hasLocal()){if(!confirm(CONFLICT)){await push(true,true);return}}
 await pull(m);SS.setItem('fb_ready','1');location.reload();await new Promise(()=>{});
}

async function proceed(){
 if(started)return;started=true;
 try{
  gtxt('Syncing...');
  if(!SS.getItem('fb_ready'))await startupSync();
  SS.setItem('fb_ready','1');
  gate.style.display='none';readyRes();stat('\u2601 Synced');
  if(LS.fb_dirty==='1')push();
 }catch(e){console.warn(e);started=false;gtxt('Could not sync with the cloud.');er((e&&e.code)||(e&&e.message)||'');
  $('fbForm').style.display='none';$('fbEr').insertAdjacentHTML('afterend','<button id="fbRt" style="margin-top:10px">Retry</button>');$('fbRt').onclick=()=>location.reload()}
}

/* ---- hooks into the existing app ---- */
const _sv=window.save;window.save=function(){const r=_sv.apply(this,arguments);markDirty();return r};
const _ar=window.applyRestore;if(_ar)window.applyRestore=function(){LS.setItem('fb_dirty','1');return _ar.apply(this,arguments)};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&LS.fb_dirty==='1'&&started)push()});
window.fbFlush=function(){return push()};
st.onclick=()=>{
 if(st.dataset.bad){push();return}
 if(confirm('Sign out of the cloud on this device? You will need the cloud email and password again.')){AU.signOut(auth).then(()=>{SS.clear();location.reload()})}};

/* ---- boot ---- */
(async function(){
 try{
  const [A,a,f]=await Promise.all([import(B+'firebase-app.js'),import(B+'firebase-auth.js'),import(B+'firebase-firestore.js')]);
  AU=a;F=f;const app=A.initializeApp(CFG);
  auth=AU.initializeAuth(app,{persistence:[AU.indexedDBLocalPersistence,AU.browserLocalPersistence]});
  fs=F.initializeFirestore(app,{experimentalAutoDetectLongPolling:true});
 }catch(e){console.warn(e);gtxt('Cannot connect to Firebase. Check the internet and try again.');
  $('fbEr').insertAdjacentHTML('afterend','<button id="fbRt" style="margin-top:10px">Retry</button>');$('fbRt').onclick=()=>location.reload();return}
 $('fbGo').onclick=async()=>{const e=$('fbE').value.trim(),p=$('fbP').value;if(!e||!p){er('Enter email and password.');return}
  er('');$('fbGo').disabled=true;try{await AU.signInWithEmailAndPassword(auth,e,p)}catch(x){er(errTxt(x))}$('fbGo').disabled=false};
 $('fbP').addEventListener('keydown',e=>{if(e.key==='Enter')$('fbGo').click()});
 AU.onAuthStateChanged(auth,u=>{if(u){$('fbForm').style.display='none';proceed()}else{started=false;gate.style.display='flex';gtxt('Login with your cloud email and password.');$('fbForm').style.display='block'}});
})();
})();
;
/* ===== V9: logout without backup popup · Forgot/Restore links only for the Admin ID ===== */
(function(){
 /* 1. Logout: no backup / passphrase popup. Data is already saved on this device and in the cloud. */
 window.logout=async function(){
  try{audit('Logout','Signed out')}catch(e){}
  current=null;
  try{if(window.fbFlush)await Promise.race([window.fbFlush(),new Promise(r=>setTimeout(r,2500))])}catch(e){}
  location.reload()};
 /* 2. "Forgot / Reset" and "Restore" links: shown only when the typed User ID is an Admin
       (Restore is also shown on a brand-new browser that has no users yet). */
 const f=document.getElementById('forgotLink'),r=document.getElementById('lgRestore'),inp=document.getElementById('user');
 function upd(){
  const v=(inp&&inp.value||'').trim(),adm=db.users.some(u=>u.role==='Admin'&&u.id===v),none=!db.users.length;
  if(f)f.style.display=adm?'block':'none';
  if(r)r.style.display=(adm||none)?'block':'none'}
 if(inp){['input','change','keyup','blur'].forEach(e=>inp.addEventListener(e,upd));setInterval(upd,400)}
 upd();
 /* password reset on the login screen works for Admin IDs only */
 const _o=window.openRec;
 if(_o)window.openRec=function(){
  _o.apply(this,arguments);
  const sel=document.getElementById('rcUser'),typed=(inp.value||'').trim();
  if(sel)sel.innerHTML=db.users.filter(u=>u.role==='Admin').map(u=>'<option value="'+esc(u.id)+'"'+(u.id===typed?' selected':'')+'>'+esc(u.id)+' · Admin'+(u.active===false?' (disabled)':'')+'</option>').join('')};
 const _d=window.doRecover;
 if(_d)window.doRecover=function(){
  const u=db.users.find(x=>x.id===document.getElementById('rcUser').value);
  if(!u||u.role!=='Admin'){msg('Only the Admin password can be reset here. Other users: ask the Admin to reset it in the Admin Panel.');return}
  return _d.apply(this,arguments)};
})();
;
/* ===== V10: user names + access · Activity Log · Import from Excel · Delete/Undo · Auto Recovery · backup extras · logout fix ===== */
(function(){
const Qs=id=>document.getElementById(id),role=()=>current&&current.role,rr=()=>render(true);
const sid=()=>new Date().toISOString().slice(0,16).replace(/[-:T]/g,'');
window.rr=rr;
/* --- logout fix: the saved session is cleared on every logout / auto-logout --- */
const _au=window.audit;window.audit=function(a){if(/logout/i.test(String(a))){try{sessionStorage.removeItem('erp_sess')}catch(e){}}return _au.apply(this,arguments)};
const _lo=window.logout;window.logout=async function(){try{sessionStorage.removeItem('erp_sess')}catch(e){}return _lo.apply(this,arguments)};
/* --- menu + roles --- */
['Activity Log','Import & Delete'].forEach(p=>{if(!NAV.includes(p))NAV.splice(Math.max(0,NAV.indexOf('Backup & Restore')),0,p);['Admin','Manager'].forEach(r=>{if(ROLE_PAGES[r]&&!ROLE_PAGES[r].includes(p))ROLE_PAGES[r].push(p)})});
const T=()=>db.trash=db.trash||[],tput=(type,rec,why)=>T().unshift({id:Date.now()+Math.random(),type,rec:JSON.parse(JSON.stringify(rec)),at:new Date().toLocaleString(),by:current.id,why});
/* --- Users (ledger style) + per-ID Access --- */
const GR=[['Dashboard',[['Dashboard','Dashboard']]],['Inward',[['Gate Entry','Gate Entry']]],['Outward',[['New Sale Order','Customer Order'],['Confirm Sale Order','Confirm Order'],['Pending Orders','Pending Order'],['Transport','Transport']]],['Weigh Bridge',[['Weigh Bridge','Weigh Bridge']]],['Production Entry',[['Production Entry','Production Entry']]],['Purchase',[['Purchase Bills','Purchase'],['Purchase Summary','Purchase Summary'],['Payment Advice','Payment Advice']]],['Sales',[['Sales Bills','Sales'],['Sales Summary','Sales Summary']]],['Customer Receipts',[['Customer Receipts','Customer Receipts']]],['Stock',[['Stock','Stock']]],['Items & Masters',[['Items & Masters','Items & Masters']]],['Branches',[['Branches','Branches']]],['Reports',[['Reports','Reports']]],['Internal Audit',[['Internal Audit','Internal Audit']]],['Bill Settings',[['Bill of Supply','Bill of Supply Settings'],['Tax Bill','Tax Bill Settings']]],['Activity Log',[['Activity Log','Activity Log']]],['Import & Delete',[['Import & Delete','Import & Delete']]],['Backup & Restore',[['Backup & Restore','Backup & Restore']]]];
const eff=u=>u.access?[...new Set(['Dashboard','Change Password',...u.access])]:null;
const _r=window.render;
window.render=function(){const u=current,a=u&&u.role!=='Admin'&&eff(u);if(a){const o=ROLE_PAGES[u.role];ROLE_PAGES[u.role]=a;try{return _r.apply(this,arguments)}finally{ROLE_PAGES[u.role]=o}}return _r.apply(this,arguments)};
const _dd=window.ddOpen;
if(_dd)window.ddOpen=function(){const u=current,a=u&&u.role!=='Admin'&&eff(u);if(a){const o={};for(const k in SUB){o[k]=SUB[k];SUB[k]=SUB[k].filter(s=>a.includes(s[1]))}try{return _dd.apply(this,arguments)}finally{for(const k in o)SUB[k]=o[k]}}return _dd.apply(this,arguments)};
let UE=null;
const roleOpts=r=>['Accounts Staff','Manager','Admin'].map(x=>`<option${x===r?' selected':''}>${x}</option>`).join('');
const usersCard=()=>`<div class="card"><h2>Users</h2><p class="muted">Create a login ID for each person (Weigh Bridge, Inward / Outward, Production, Manager ...). Use the Access button to choose exactly which menus that ID can open. <b>Admin</b>: everything, including users. Every other ID: only what you tick in Access.</p>
<div class="formgrid"><input id="nuId" placeholder="User ID (e.g. weighbridge1)"><input id="nuName" placeholder="Name"><select id="nuRole">${roleOpts('Accounts Staff')}</select><input id="nuPin" type="password" inputmode="numeric" placeholder="PIN (6-12 digits)"><input id="nuPin2" type="password" inputmode="numeric" placeholder="Confirm PIN"><button onclick="uCreate()">Create User</button></div>
<div class="tablewrap"><table><tr><th>User ID</th><th>Name</th><th>Role</th><th></th></tr>${db.users.map((x,i)=>`<tr><td>${esc(x.id)}${x.id===current.id?' (you)':''}</td><td>${esc(x.name||x.id)}</td><td>${esc(x.role)}</td><td style="white-space:nowrap"><button class="secondary" onclick="uEdit(${i})">✎ Edit</button> ${x.role==='Admin'?'':`<button class="secondary" onclick="uAcc(${i})">🔐 Access${x.access?' ✔':''}</button> `}<button class="secondary" onclick="uPin(${i})">Reset PIN</button>${x.id===current.id?'':` <button class="secondary" style="color:#b42318" onclick="delUser(${i})">✕</button>`}</td></tr>${UE===i?`<tr><td colspan="4"><div class="formgrid"><input id="ueName" value="${esc(x.name||'')}" placeholder="Name"><select id="ueRole">${roleOpts(x.role)}</select></div><div class="actions"><button onclick="uEditSave(${i})">Save</button><button class="secondary" onclick="uEdit(${i})">Cancel</button></div></td></tr>`:''}`).join('')}</table></div></div>`;
window.uEdit=i=>{UE=UE===i?null:i;rr()};
window.uEditSave=i=>{const u=db.users[i],r=Qs('ueRole').value;if(u.role==='Admin'&&r!=='Admin'&&admins()<2){alert('The last Admin cannot be changed.');return}u.name=Qs('ueName').value.trim();u.role=r;audit('Edit user',u.id+' ('+r+')');save();UE=null;rr()};
window.uClose=()=>{const m=Qs('accModal');if(m)m.remove()};
window.uAcc=i=>{const x=db.users[i];if(!x||x.role==='Admin')return;uClose();const cur=new Set(x.access||ROLE_PAGES[x.role]||[]),
 cb=(l,k,ind)=>`<label style="display:flex;gap:10px;align-items:center;padding:6px 0 6px ${ind?22:0}px;font-weight:400;font-size:15px"><input type="checkbox" class="acck" value="${esc(k)}" style="width:20px;height:20px;flex:none"${cur.has(k)||k==='Dashboard'?' checked':''}${k==='Dashboard'?' disabled':''}>${esc(l)}</label>`;
 const d=document.createElement('div');d.id='accModal';d.style.cssText='position:fixed;inset:0;background:#000a;z-index:9000;display:flex;align-items:center;justify-content:center;padding:14px';
 d.innerHTML=`<div style="background:#fff;border-radius:14px;padding:18px;width:100%;max-width:380px;max-height:88vh;overflow:auto"><h2 style="margin:0 0 4px;color:var(--green)">Access: ${esc(x.id)} (${esc(x.role)})</h2><p class="muted" style="margin:0 0 8px">Tick the screens this ID can open. Only the ticked screens will be available to this person.</p><div style="display:flex;gap:8px;margin-bottom:6px"><button type="button" class="secondary" onclick="uAccAll(true)">Select all</button><button type="button" class="secondary" onclick="uAccAll(false)">Clear</button></div>${GR.map(([g,ch])=>ch.length===1&&ch[0][0]===g?cb(g,ch[0][1],0):`<div style="font-weight:700;padding-top:8px">${esc(g)}</div>${ch.map(c=>cb(c[0],c[1],1)).join('')}`).join('')}<div style="display:grid;gap:8px;margin-top:14px"><button type="button" class="secondary" onclick="uClose()">Cancel</button><button type="button" onclick="uAccSave(${i})">Save</button></div></div>`;
 document.body.appendChild(d)};
window.uAccAll=on=>document.querySelectorAll('#accModal .acck:not(:disabled)').forEach(c=>c.checked=on);
window.uAccSave=i=>{const a=new Set(['Dashboard']);document.querySelectorAll('#accModal .acck:checked').forEach(c=>a.add(c.value));GR.forEach(([g,ch])=>{if(ch.some(c=>a.has(c[1])))a.add(g)});db.users[i].access=[...a];audit('Access changed',db.users[i].id);save();uClose();rr()};
window.uCreate=async()=>{const id=Qs('nuId').value.trim(),nm=Qs('nuName').value.trim(),pin=Qs('nuPin').value,p2=Qs('nuPin2').value;
 if(!/^[A-Za-z0-9._-]{3,30}$/.test(id)||db.users.some(x=>x.id.toLowerCase()===id.toLowerCase())){alert('Enter a unique User ID (3-30 letters / numbers).');return}
 if(!/^\d{6,12}$/.test(pin)){alert('PIN must be 6 to 12 digits.');return}if(pin!==p2){alert('The two PINs do not match.');return}
 const u={id,name:nm,role:Qs('nuRole').value,active:true,mustChange:false};if(u.role!=='Admin')u.access=['Dashboard'];await setPw(u,pin);db.users.push(u);audit('Create user',id+' ('+u.role+')');save();UE=null;rr();if(u.role!=='Admin')uAcc(db.users.length-1)};
window.uPin=async i=>{const u=db.users[i],p=await askPass('New PIN for '+u.id+' (6-12 digits)');if(!p)return;if(!/^\d{6,12}$/.test(p)){alert('PIN must be 6 to 12 digits.');return}await setPw(u,p);u.mustChange=false;delete db.lock[u.id];audit('PIN reset',u.id);save();rr()};
const _a=window.admin;window.admin=()=>{const h=_a(),k=h.indexOf('<div class="card" style="margin-top:14px"><h2>Security Settings');return'<div class="pagehead"><h1>Admin Panel</h1></div>'+usersCard()+(k>=0?h.slice(k):'')};
/* --- Activity Log --- */
const AL={u:'',q:''};
window.alSet=(k,v)=>{AL[k]=v;rr()};
const alRows=()=>{const rl={};db.users.forEach(x=>rl[x.id]=x.role);const q=AL.q.toLowerCase();return db.audit.filter(a=>(!AL.u||a.user===AL.u)&&(!q||JSON.stringify([a.user,a.action,a.detail]).toLowerCase().includes(q))).map(a=>[a.date,a.user,rl[a.user]||'',a.action,a.detail||''])};
V['Activity Log']=()=>{const r=alRows();return`<div class="pagehead"><h1>Activity Log</h1></div><div class="card"><div class="formgrid"><select onchange="alSet('u',this.value)"><option value="">All users</option>${db.users.map(x=>`<option${x.id===AL.u?' selected':''}>${esc(x.id)}</option>`).join('')}</select><input placeholder="Search" value="${esc(AL.q)}" onchange="alSet('q',this.value)"><button class="secondary" onclick="alXls()">Download Excel</button></div><p class="muted">Latest ${Math.min(r.length,300)} of ${r.length} actions</p><div class="tablewrap"><table><tr><th>Date &amp; time</th><th>User</th><th>Role</th><th>Action</th><th>Details</th></tr>${r.slice(0,300).map(x=>`<tr>${x.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></div></div>`};
window.alXls=()=>saveXlsx('ERP_Activity_Log_'+sid()+'.xlsx',[['Date & time','User','Role','Action','Details'],...alRows()]);
/* --- Excel / CSV reader (no internet needed) --- */
const csv=t=>{const R=[];let r=[],c='',q=false;for(let i=0;i<t.length;i++){const h=t[i];if(q){if(h==='"'&&t[i+1]==='"'){c+='"';i++}else if(h==='"')q=false;else c+=h}else if(h==='"')q=true;else if(h===','){r.push(c);c=''}else if(h==='\n'||h==='\r'){if(h==='\r'&&t[i+1]==='\n')i++;r.push(c);R.push(r);r=[];c=''}else c+=h}if(c||r.length){r.push(c);R.push(r)}return R};
const xlsx=async buf=>{const u=new Uint8Array(buf),dv=new DataView(buf),td=new TextDecoder();let e=u.length-22;while(e>=0&&dv.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw new Error('Not a valid .xlsx file');
 const n=dv.getUint16(e+10,true);let p=dv.getUint32(e+16,true);const F={};
 for(let i=0;i<n;i++){const nl=dv.getUint16(p+28,true);F[td.decode(u.subarray(p+46,p+46+nl))]={m:dv.getUint16(p+10,true),cs:dv.getUint32(p+20,true),off:dv.getUint32(p+42,true)};p+=46+nl+dv.getUint16(p+30,true)+dv.getUint16(p+32,true)}
 const get=async k=>{const f=F[k];if(!f)return null;const o=f.off,s=o+30+dv.getUint16(o+26,true)+dv.getUint16(o+28,true),d=u.subarray(s,s+f.cs);return f.m===0?td.decode(d):await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()};
 const P=s=>new DOMParser().parseFromString(s,'text/xml'),ss=await get('xl/sharedStrings.xml'),S=ss?[...P(ss).getElementsByTagName('si')].map(x=>[...x.getElementsByTagName('t')].map(t=>t.textContent).join('')):[];
 const sk=Object.keys(F).filter(k=>/^xl\/worksheets\/sheet\d+\.xml$/.test(k)).sort()[0];if(!sk)throw new Error('No sheet found in the file');
 const R=[];[...P(await get(sk)).getElementsByTagName('row')].forEach(rw=>{const r=[];[...rw.getElementsByTagName('c')].forEach((c,j)=>{const L=(c.getAttribute('r')||'').replace(/\d/g,''),ci=L?[...L].reduce((a,ch)=>a*26+ch.charCodeAt(0)-64,0)-1:j,t=c.getAttribute('t'),v=c.getElementsByTagName('v')[0],is=c.getElementsByTagName('t')[0];r[ci]=t==='s'&&v?S[+v.textContent]:t==='inlineStr'&&is?is.textContent:v?v.textContent:''});R.push(r)});return R};
const Hx=(h,...k)=>h.findIndex(x=>k.some(y=>String(x||'').toLowerCase().includes(y)));
window.impGo=async inp=>{const f=inp.files[0];if(!f)return;
 try{const nm=f.name.toLowerCase();if(!/\.(xlsx|csv)$/.test(nm))throw new Error('Please choose an .xlsx or .csv file (save an old .xls file as .xlsx first).');
  const R=(nm.endsWith('.csv')?csv(await f.text()):await xlsx(await f.arrayBuffer())).filter(r=>r.some(c=>String(c||'').trim()));
  if(R.length<2)throw new Error('The file has no data rows.');
  const h=R[0].map(x=>String(x||'')),sel=Qs('impKind'),[type,kind]=sel.value.split(':'),ni=Hx(h,'name','party','customer','item');
  if(ni<0)throw new Error('No "Name" column found. The first row must have headings like Name, City, Mobile.');
  const ci=Hx(h,'city','place'),mi=Hx(h,'mobile','phone','contact'),gi=Hx(h,'gst'),ai=Hx(h,'address'),ui=Hx(h,'unit'),g=(r,i,d)=>i>=0?String(r[i]||d||'').trim():(d||'');
  const ex=new Set(db[type].filter(x=>x.kind===kind).map(x=>String(x.name).trim().toUpperCase())),add=[];
  R.slice(1).forEach(r=>{const name=g(r,ni),K=name.toUpperCase();if(!name||ex.has(K))return;ex.add(K);add.push(type==='items'?{name,unit:g(r,ui,'kg'),kind}:{name,city:g(r,ci),address:g(r,ai),mobile:g(r,mi),gst:g(r,gi),kind})});
  if(!add.length){alert('Nothing new to import. All names already exist.');return}
  if(!confirm('Import '+add.length+' new record(s) into: '+sel.selectedOptions[0].text+' ?'))return;
  const id='imp'+Date.now();add.forEach(o=>{o.imp=id;db[type].push(o)});(db.imports=db.imports||[]).push({id,type,n:add.length,at:new Date().toLocaleString(),label:sel.selectedOptions[0].text});
  audit('Import from Excel',add.length+' → '+sel.selectedOptions[0].text);save();alert('✔ Imported '+add.length+' record(s). Use "Undo last import" if this was a mistake.');rr()
 }catch(e){alert('Import failed: '+(e&&e.message||e))}finally{inp.value=''}};
window.impUndo=()=>{const im=(db.imports||[]).slice(-1)[0];if(!im){alert('There is no import to undo.');return}if(!confirm('Undo the last import ('+im.n+' records · '+im.label+' · '+im.at+')?'))return;
 const a=db[im.type];let n=0;for(let i=a.length-1;i>=0;i--)if(a[i].imp===im.id){tput(im.type,a[i],'undo import');a.splice(i,1);n++}db.imports.pop();audit('Undo import',n+' removed');save();rr()};
/* --- Delete / Undo entries (everything deleted goes to Auto Recovery) --- */
const DT={type:'sales',party:'',q:'',sel:new Set()};window.DT=DT;
const nmOf=x=>x.party||x.customer||'',noOf=x=>x.serial||x.billno||x.invoice||x.no||x.gate||'',amOf=x=>x.total||x.amount||x.net||'';
const dRows=()=>(db[DT.type]||[]).filter(x=>(!DT.party||nmOf(x)===DT.party)&&(!DT.q||JSON.stringify(x).toLowerCase().includes(DT.q.toLowerCase())));
const delIds=ids=>{const a=db[DT.type];let n=0;ids.forEach(id=>{const i=a.findIndex(x=>x.id===id);if(i>=0){tput(DT.type,a[i],'deleted');a.splice(i,1);n++}});audit('Delete entries',DT.type+' × '+n);save();DT.sel.clear();rr()};
window.dtSet=(k,v)=>{DT[k]=v;if(k==='type'){DT.party='';DT.sel.clear()}rr()};
window.dtTick=(id,on)=>{on?DT.sel.add(id):DT.sel.delete(id);rr()};
window.dtAll=()=>{dRows().slice(0,300).forEach(x=>DT.sel.add(x.id));rr()};window.dtNone=()=>{DT.sel.clear();rr()};
window.dtDel=id=>{if(confirm('Delete this entry? It is kept in Auto Recovery.'))delIds([id])};
window.dtDelSel=()=>{if(DT.sel.size&&confirm('Delete '+DT.sel.size+' selected entries? They are kept in Auto Recovery.'))delIds([...DT.sel])};
window.dtDelAll=()=>{if(role()!=='Admin'){alert('Only Admin can delete all entries.');return}if(prompt('Type DELETE to remove ALL '+DT.type+' entries.\nThey are kept in Auto Recovery.')==='DELETE')delIds((db[DT.type]||[]).map(x=>x.id))};
V['Import & Delete']=()=>{const r=dRows(),pt=[...new Set((db[DT.type]||[]).map(nmOf).filter(Boolean))].sort();return`<div class="pagehead"><h1>Import &amp; Delete</h1></div>
<div class="card"><h2>Import from Excel</h2><p class="muted">Choose an Excel (.xlsx) or .csv file. The first row must have headings such as Name, City, Mobile, GST, Address (Unit for items). Names that already exist are skipped.</p><div class="formgrid"><select id="impKind"><option value="parties:sales">Sales Customers</option><option value="parties:purchase">Purchase Parties</option><option value="items:sales">Sales Items</option><option value="items:purchase">Purchase Items</option></select><input id="impFile" type="file" accept=".xlsx,.csv" onchange="impGo(this)"></div></div>
<div class="card" style="margin-top:14px"><h2>Delete / Undo Entries</h2><p class="muted">Added or imported something by mistake? Undo the last import, tick entries and delete them together, or delete one by one. Deleted entries are kept in Auto Recovery (Backup page). Download a backup first.</p><div class="actions"><button class="secondary" onclick="impUndo()">↩ Undo last import</button></div>
<div class="formgrid"><select onchange="dtSet('type',this.value)"><option value="sales"${DT.type==='sales'?' selected':''}>Sales bills</option><option value="purchases"${DT.type==='purchases'?' selected':''}>Purchase bills</option></select><select onchange="dtSet('party',this.value)"><option value="">All parties</option>${pt.map(p=>`<option${p===DT.party?' selected':''}>${esc(p)}</option>`).join('')}</select><input placeholder="Search" value="${esc(DT.q)}" onchange="dtSet('q',this.value)"></div>
<div class="actions"><button class="secondary" onclick="dtAll()">Select all shown</button><button class="secondary" onclick="dtNone()">Clear selection</button><button class="danger" onclick="dtDelSel()">Delete selected (${DT.sel.size})</button></div><p class="muted">${r.length} entries${r.length>300?' (first 300 shown)':''}</p>
<div class="tablewrap"><table><tr><th></th><th>Date</th><th>No.</th><th>Party</th><th>Amount</th><th></th></tr>${r.slice(0,300).map(x=>`<tr><td><input type="checkbox" style="width:auto"${DT.sel.has(x.id)?' checked':''} onchange="dtTick('${esc(x.id)}',this.checked)"></td><td>${esc(x.date||'')}</td><td>${esc(noOf(x))}</td><td>${esc(nmOf(x))}</td><td>${esc(amOf(x))}</td><td><button class="danger" onclick="dtDel('${esc(x.id)}')">✕</button></td></tr>`).join('')}</table></div>
${role()==='Admin'?'<div class="actions"><button class="danger" onclick="dtDelAll()">Delete ALL entries (this type)</button></div>':''}</div>`};
/* --- Backup page extras: Auto Recovery, WhatsApp, software code, Excel --- */
window.arRestore=()=>{const s=Qs('arSel');if(!s||!s.value){alert('Nothing selected.');return}const i=T().findIndex(x=>String(x.id)===s.value);if(i<0)return;const x=T()[i];(db[x.type]=db[x.type]||[]).push(x.rec);T().splice(i,1);audit('Auto Recovery restore',x.type);save();alert('✔ Restored.');rr()};
window.dlCode=async quiet=>{try{const r=await fetch(location.href.split('#')[0],{cache:'no-store'});if(!r.ok)throw 0;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([await r.text()],{type:'text/html'}));a.download='ERP_Software_'+sid()+'.html';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}catch(e){if(!quiet)alert('The software code file can be downloaded only when the app is opened from the website.')}};
window.bkWA=async()=>{try{const o=await window.pack(),f=new File([JSON.stringify(o)],'ERP_Backup_'+sid()+'.json',{type:'application/json'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'ERP Backup'});db.settings.lastDl=today();save();rr()}else{alert('Sharing is not supported on this device. The backup file will be downloaded - send it from WhatsApp.');await window.fullBackup()}}catch(e){if(e&&e.name!=='AbortError')alert('Could not share: '+(e.message||e))}};
window.bkXls=()=>{const rows=[['ERP BACKUP',new Date().toLocaleString()]];['parties','items','purchases','sales','payments','advices'].forEach(k=>{const a=db[k]||[];if(!a.length)return;const ks=[...new Set(a.flatMap(x=>Object.keys(x).filter(f=>typeof x[f]!=='object')))];rows.push([],[k.toUpperCase()+' ('+a.length+')'],ks,...a.map(x=>ks.map(f=>x[f]??'')))});saveXlsx('ERP_Backup_'+sid()+'.xlsx',rows)};
const _fb=window.fullBackup;window.fullBackup=async function(){await _fb.apply(this,arguments);if(localStorage.getItem('erp_code')!=='0')await window.dlCode(true)};
const _bk=V['Backup & Restore'];
V['Backup & Restore']=()=>_bk()+`<div class="card" style="margin-top:14px"><h2>More backup options</h2><p class="muted">Last backup: <b>${esc(db.settings.lastDl||'Never')}</b></p><div class="actions"><button onclick="fullBackup()">⬇ Download Full Backup</button><button class="secondary" onclick="bkWA()">Send backup to WhatsApp</button><button class="secondary" onclick="bkXls()">Download Backup (Excel)</button><button class="secondary" onclick="dlCode()">Download Software Code (HTML)</button></div><label style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" style="width:auto"${localStorage.getItem('erp_code')!=='0'?' checked':''} onchange="localStorage.setItem('erp_code',this.checked?'1':'0')"> Also save the software code file with every full backup</label></div>
<div class="card" style="margin-top:14px"><h2>Auto Recovery</h2><p class="muted">Anything deleted from Import &amp; Delete is kept here first. If something was deleted by mistake, choose it and tap Restore.</p><div class="formgrid"><select id="arSel">${T().length?T().slice(0,300).map(x=>`<option value="${x.id}">${esc(x.at)} · ${esc(x.type)} · ${esc(nmOf(x.rec)||x.rec.name||'')} ${esc(noOf(x.rec))}</option>`).join(''):'<option value="">No deleted records</option>'}</select><button class="secondary" onclick="arRestore()">Restore selected</button></div></div>`;
})();
