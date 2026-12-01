const KEY='tsr_erp_v1';
let db=load(),current=null,section='Dashboard',editingBill=null;
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{users:[],purchases:[],sales:[],parties:[],items:[],branches:[],vehicles:[],brokers:[],payments:[],slips:[],audit:[]}}catch(e){return {users:[],purchases:[],sales:[],parties:[],items:[],branches:[],vehicles:[],brokers:[],payments:[],slips:[],audit:[]}}}
function save(){localStorage.setItem(KEY,JSON.stringify(db))}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function money(n){return '₹'+Number(n||0).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2})}
function audit(action,detail){db.audit.unshift({date:new Date().toLocaleString(),user:current?.id||'System',action,detail});save()}
function init(){if(!db.users.length){document.getElementById('setup').classList.remove('hidden')}else{document.getElementById('signin').classList.remove('hidden')}}
function createAdmin(){let id=document.getElementById('newUser').value.trim(),pw=document.getElementById('newPass').value;if(!id||pw.length<6){msg('Enter a User ID and a password of at least 6 characters.');return}db.users.push({id,pw,role:'Admin',active:true});save();msg('Admin created. Please log in now.');document.getElementById('setup').classList.add('hidden');document.getElementById('signin').classList.remove('hidden')}
function msg(t){document.getElementById('loginMsg').textContent=t}
function login(){let id=document.getElementById('user').value.trim(),pw=document.getElementById('pass').value,u=db.users.find(x=>x.id===id&&x.pw===pw&&x.active!==false);if(!u){msg('Incorrect User ID or password.');return}current=u;document.getElementById('login').classList.add('hidden');document.getElementById('app').classList.remove('hidden');document.getElementById('who').textContent=u.id+' · '+u.role;audit('Login','Signed in');render()}
function logout(){audit('Logout','Signed out');current=null;location.reload()}
const pages=['Dashboard','Purchase','Sales','Payment Advice','Stock','Branches','Items & Masters','Reports','Internal Audit','Weigh Bridge','Admin Panel'];
function render(){document.getElementById('nav').innerHTML=pages.filter(p=>p!=='Admin Panel'||current.role==='Admin').map(p=>`<button class="${p===section?'active':''}" onclick="openPage('${p}')">${p}</button>`).join('');let v=document.getElementById('view');v.innerHTML=section==='Dashboard'?dashboard():section==='Purchase'?transactions('purchase'):section==='Sales'?transactions('sales'):section==='Payment Advice'?payments():section==='Stock'?stockPage():section==='Branches'?master('branches','Branch'):section==='Items & Masters'?masters():section==='Reports'?reports():section==='Internal Audit'?auditPage():section==='Weigh Bridge'?weighbridge():admin(); }
function openPage(p){if(p==='Purchase'||p==='Sales'){editingBill=null}section=p;render()}
function dashboard(){let p=sum(db.purchases),s=sum(db.sales),m=s-p;return `<div class="pagehead"><h1>Dashboard</h1><span class="pill">Live browser preview</span></div><div class="grid"><div class="card metric"><small>Purchase Total</small><strong>${money(p)}</strong><span>${db.purchases.length} bills</span></div><div class="card metric"><small>Sales Total</small><strong>${money(s)}</strong><span>${db.sales.length} bills</span></div><div class="card metric"><small>Gross Margin</small><strong>${money(m)}</strong><span>Sales − Purchase (basic)</span></div></div><h2 style="margin-top:25px">Quick Access</h2><div class="quick">${[['+ New Purchase Bill','Purchase'],['+ New Sales Bill','Sales'],['Payment Advice','Payment Advice'],['Stock Entry / View','Stock'],['Manage Branches','Branches'],['Items & Masters','Items & Masters'],['View Reports','Reports']].map(x=>`<button onclick="openPage('${x[1]}')">${x[0]}</button>`).join('')}</div><div class="card" style="margin-top:18px"><h2>Recent Transactions</h2>${recent()}</div>`}
function sum(a){return a.reduce((n,x)=>n+Number(x.amount||0),0)}
function transactions(type){let arr=type==='purchase'?db.purchases:db.sales,title=type==='purchase'?'Purchase':'Sales';return `<div class="pagehead"><h1>${title}</h1><button onclick="billForm('${type}')">+ New ${title} Bill</button></div><div class="card"><h2>New ${title} Bill</h2><div class="formgrid">
${field('Serial No.',`<input id="serial" class="readonly" readonly value="${title==='Purchase'?'PB':'SB'}-${String(arr.length+1).padStart(5,'0')}">`)}
${field('Bill Date *',`<input id="date" type="date" value="${new Date().toISOString().slice(0,10)}">`)}
${field('Bill Number *',`<input id="billno" placeholder="e.g. INV-001">`)}
${field('Gate Pass Number',`<input id="gate" placeholder="GP-XXXX">`)}
${field('Status',`<select id="status"><option>Draft</option><option>Posted</option><option>Cancelled</option></select>`)}
${field('Category *',`<select id="category"><option value="">— Select Category —</option><option>Paddy</option><option>Rice</option><option>By Product</option><option>Other</option></select>`)}
${field(type==='purchase'?'Supplier / Party *':'Customer / Party *',`<select id="party"><option value="">Select from master...</option>${db.parties.map(x=>`<option>${esc(x.name)}</option>`).join('')}</select>`)}
${field('Party City',`<input id="city" placeholder="City / Place">`)}
${field('Item *',`<select id="item"><option value="">Select from master...</option>${db.items.map(x=>`<option>${esc(x.name)}</option>`).join('')}</select>`)}
${field('Unloading / Delivery Location',`<input id="location" placeholder="Location">`)}
${field('Bill Weight (KG) *',`<input id="weight" type="number" step=".01" value="0" oninput="calcBill()">`)}
${field('Unit Price (₹/KG) *',`<input id="rate" type="number" step=".01" value="0" oninput="calcBill()">`)}
${field('Net Weight (KG)',`<input id="net" class="readonly" readonly value="0">`)}
${field('Weight Shortage (KG)',`<input id="shortage" type="number" value="0">`)}
${field('Tax %',`<input id="tax" type="number" value="0" oninput="calcBill()">`)}
${field('Tax Amount (₹)',`<input id="taxamt" class="readonly" readonly value="0">`)}
${field('Moisture (%)',`<input id="moisture" type="number" value="0">`)}
${field('Bill Amount (₹)',`<input id="amount" class="readonly" readonly value="0">`)}
${field('Lorry Freight (₹)',`<input id="freight" type="number" value="0" oninput="calcBill()">`)}
${field('Other Expenses (₹)',`<input id="expenses" type="number" value="0" oninput="calcBill()">`)}
${field('Round Off (₹)',`<input id="roundoff" type="number" value="0" oninput="calcBill()">`)}
${field('TDS Amount (₹)',`<input id="tds" type="number" value="0" oninput="calcBill()">`)}
${field('Broker',`<select id="broker"><option value="">Select broker</option>${db.brokers.map(x=>`<option>${esc(x.name)}</option>`).join('')}</select>`)}
${field('Broker Commission (₹)',`<input id="commission" type="number" value="0" oninput="calcBill()">`)}
${field('Vehicle Number',`<select id="vehicle"><option value="">Select vehicle</option>${db.vehicles.map(x=>`<option>${esc(x.name)}</option>`).join('')}</select>`)}
${field('Weigh Bridge Slip',`<select id="slip"><option value="">— Select Slip —</option>${db.slips.map(x=>`<option value="${x.id}">${esc(x.id)} · ${esc(x.vehicle)} · ${x.weight} KG</option>`).join('')}</select>`)}
</div><div class="field" style="margin-top:12px"><label>Notes</label><textarea id="notes" placeholder="Optional remarks"></textarea></div><div class="actions"><button onclick="saveBill('${type}')">Save ${title} Bill</button><button class="secondary" onclick="render()">Clear</button></div></div><div class="card" style="margin-top:16px"><h2>Recent ${title} Bills</h2>${tableBills(arr,type)}</div>`}
function field(label,control){return `<div class="field"><label>${label}</label>${control}</div>`}
function val(id){return document.getElementById(id)?.value||''}
function calcBill(){let w=+val('weight'),r=+val('rate'),tax=+val('tax'),base=w*r,ta=base*tax/100;let amount=base+ta+(+val('freight'))+(+val('expenses'))+(+val('roundoff'))-(+val('tds'))+(+val('commission'));document.getElementById('net').value=w-(+val('shortage')||0);document.getElementById('taxamt').value=ta.toFixed(2);document.getElementById('amount').value=amount.toFixed(2)}
function saveBill(type){
 let required=['date','billno','category','party','item'];
 if(required.some(x=>!val(x))||+val('weight')<=0){alert('Please fill all required fields and enter valid weight.');return}
 let arr=type==='purchase'?db.purchases:db.sales;
 let record={id:editingBill?.id||Date.now(),serial:val('serial'),date:val('date'),billno:val('billno'),gate:val('gate'),status:val('status'),category:val('category'),party:val('party'),city:val('city'),item:val('item'),location:val('location'),weight:+val('weight'),rate:+val('rate'),net:+val('net'),shortage:+val('shortage'),tax:+val('tax'),taxamt:+val('taxamt'),moisture:+val('moisture'),amount:+val('amount'),freight:+val('freight'),expenses:+val('expenses'),roundoff:+val('roundoff'),tds:+val('tds'),broker:val('broker'),commission:+val('commission'),vehicle:val('vehicle'),slip:val('slip'),notes:val('notes')};
 if(editingBill&&editingBill.type===type){let i=arr.findIndex(x=>x.id===editingBill.id);if(i>=0)arr[i]=record;audit('Edit '+type,record.billno);editingBill=null}
 else{arr.unshift(record);audit('Create '+type,record.billno)}
 save();alert('Bill saved in this browser.');render()
}
function tableBills(arr,type){if(!arr.length)return '<p class="muted">No records yet.</p>';return `<div class="tablewrap"><table><tr><th>Serial</th><th>Date</th><th>Bill No.</th><th>Party</th><th>Item</th><th>Weight KG</th><th>Amount</th><th>Status</th><th>Actions</th></tr>${arr.map(x=>`<tr><td>${esc(x.serial)}</td><td>${esc(x.date)}</td><td>${esc(x.billno)}</td><td>${esc(x.party)}</td><td>${esc(x.item)}</td><td>${x.weight.toLocaleString('en-IN')}</td><td>${money(x.amount)}</td><td><span class="pill">${esc(x.status)}</span></td><td><button class="secondary" onclick="editBill('${type}',${x.id})">Edit</button> <button class="danger" onclick="deleteBill('${type}',${x.id})">Delete</button></td></tr>`).join('')}</table></div>`}
function masters(){return `<div class="pagehead"><h1>Items & Masters</h1></div><div class="grid">${masterCard('parties','Party / Supplier / Customer')}${masterCard('items','Items')}${masterCard('vehicles','Vehicles')}${masterCard('brokers','Brokers')}</div>`}
function masterCard(key,title){return `<div class="card"><h2>${title}</h2><input id="m_${key}" placeholder="Enter ${title} name"><div class="actions"><button onclick="addMaster('${key}')">Add</button></div><ul>${db[key].map(x=>`<li>${esc(x.name)}</li>`).join('')}</ul></div>`}
function addMaster(k){let v=document.getElementById('m_'+k).value.trim();if(!v)return;db[k].push({name:v});save();audit('Add master',k+': '+v);render()}
function master(key,title){return `<div class="pagehead"><h1>${title}</h1></div><div class="card"><input id="branchName" placeholder="Branch name"><div class="actions"><button onclick="addBranch()">Add Branch</button></div><div class="tablewrap"><table><tr><th>Branch</th></tr>${db[key].map(x=>`<tr><td>${esc(x.name)}</td></tr>`).join('')}</table></div></div>`}
function addBranch(){let v=val('branchName').trim();if(v){db.branches.push({name:v});save();audit('Add branch',v);render()}}
function payments(){return `<div class="pagehead"><h1>Payment Advice</h1></div><div class="card"><div class="formgrid">${field('Date','<input id="paydate" type="date" value="'+new Date().toISOString().slice(0,10)+'">')}${field('Party','<select id="payparty"><option value="">Select party</option>'+db.parties.map(x=>`<option>${esc(x.name)}</option>`).join('')+'</select>')}${field('Type','<select id="paytype"><option>Receipt</option><option>Payment</option></select>')}${field('Amount (₹)','<input id="payamt" type="number" min="1">')}${field('Reference','<input id="payref" placeholder="UTR / Cheque / Ref">')}</div><div class="actions"><button onclick="savePayment()">Save Payment Advice</button></div></div><div class="card" style="margin-top:14px"><h2>Payment Records</h2><div class="tablewrap"><table><tr><th>Date</th><th>Party</th><th>Type</th><th>Amount</th><th>Reference</th></tr>${db.payments.map(x=>`<tr><td>${esc(x.date)}</td><td>${esc(x.party)}</td><td>${esc(x.type)}</td><td>${money(x.amount)}</td><td>${esc(x.ref)}</td></tr>`).join('')}</table></div></div>`}
function savePayment(){if(!val('payparty')||+val('payamt')<=0){alert('Select party and enter amount');return}db.payments.unshift({date:val('paydate'),party:val('payparty'),type:val('paytype'),amount:+val('payamt'),ref:val('payref')});save();audit('Payment advice',val('paytype')+' '+val('payamt'));render()}
function stockPage(){
 let names=[...new Set([...db.purchases.map(x=>x.item),...db.sales.map(x=>x.item)])].filter(Boolean);
 let rows=names.map(name=>{let bought=db.purchases.filter(x=>x.item===name).reduce((a,x)=>a+(+x.net||+x.weight||0),0);let sold=db.sales.filter(x=>x.item===name).reduce((a,x)=>a+(+x.net||+x.weight||0),0);return {name,bought,sold,balance:bought-sold}});
 return `<div class="pagehead"><h1>Stock</h1><span class="pill">Purchase − Sales</span></div><div class="card"><p class="muted">Stock is calculated from the KG weights entered in Purchase and Sales bills.</p><div class="tablewrap"><table><tr><th>Item</th><th>Purchased KG</th><th>Sold KG</th><th>Available KG</th></tr>${rows.map(x=>`<tr><td>${esc(x.name)}</td><td>${x.bought.toLocaleString('en-IN')}</td><td>${x.sold.toLocaleString('en-IN')}</td><td><b>${x.balance.toLocaleString('en-IN')}</b></td></tr>`).join('')}</table></div>${rows.length?'':'<p class="muted">Add Purchase and Sales entries to see stock.</p>'}</div>`
}
function reports(){return `<div class="pagehead"><h1>Reports</h1><button onclick="exportCSV()">Export CSV</button></div><div class="grid"><div class="card"><h2>Purchase Summary</h2><div class="total">${money(sum(db.purchases))}</div>${db.purchases.length} bills</div><div class="card"><h2>Sales Summary</h2><div class="total">${money(sum(db.sales))}</div>${db.sales.length} bills</div><div class="card"><h2>Payments</h2><div class="total">${money(sum(db.payments))}</div>${db.payments.length} entries</div></div><div class="card" style="margin-top:14px"><h2>Transaction Summary</h2>${recent()}</div>`}
function recent(){let a=[...db.purchases.map(x=>({...x,kind:'Purchase'})),...db.sales.map(x=>({...x,kind:'Sales'}))].slice(0,8);return a.length?`<div class="tablewrap"><table><tr><th>Type</th><th>Date</th><th>Bill No.</th><th>Party</th><th>Amount</th></tr>${a.map(x=>`<tr><td>${x.kind}</td><td>${esc(x.date)}</td><td>${esc(x.billno)}</td><td>${esc(x.party)}</td><td>${money(x.amount)}</td></tr>`).join('')}</table></div>`:'<p class="muted">No transactions entered.</p>'}
function exportCSV(){let rows=[['Type','Date','Serial','Bill No','Party','Item','Weight KG','Amount'],...['purchases','sales'].flatMap(k=>inDR(db[k]).map(x=>[k,x.date,x.serial,x.billno,x.party,x.item,x.weight,x.amount]))];let csv=rows.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(',')).join('\n'),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='ERP_Report.csv';a.click();URL.revokeObjectURL(a.href)}
function auditPage(){return `<div class="pagehead"><h1>Internal Audit</h1></div><div class="card"><div class="tablewrap"><table><tr><th>Date & Time</th><th>User</th><th>Action</th><th>Details</th></tr>${db.audit.map(x=>`<tr><td>${esc(x.date)}</td><td>${esc(x.user)}</td><td>${esc(x.action)}</td><td>${esc(x.detail)}</td></tr>`).join('')}</table></div></div>`}
function weighbridge(){return `<div class="pagehead"><h1>Weigh Bridge</h1></div><div class="card"><div class="formgrid">${field('Slip Number','<input id="slipno" placeholder="WB-0001">')}${field('Vehicle Number','<input id="slipveh" placeholder="TN 00 AB 0000">')}${field('Gross Weight (KG)','<input id="gross" type="number">')}${field('Tare Weight (KG)','<input id="tare" type="number">')}</div><div class="actions"><button onclick="saveSlip()">Save Weigh Bridge Slip</button></div></div><div class="card" style="margin-top:14px"><h2>Saved Slips</h2><div class="tablewrap"><table><tr><th>Slip</th><th>Vehicle</th><th>Gross</th><th>Tare</th><th>Net</th></tr>${db.slips.map(x=>`<tr><td>${esc(x.id)}</td><td>${esc(x.vehicle)}</td><td>${x.gross}</td><td>${x.tare}</td><td>${x.weight}</td></tr>`).join('')}</table></div></div>`}
function saveSlip(){let gross=+val('gross'),tare=+val('tare');if(!val('slipno')||!val('slipveh')||gross<=0||tare<0||gross<tare){alert('Enter valid slip details');return}db.slips.unshift({id:val('slipno'),vehicle:val('slipveh'),gross,tare,weight:gross-tare});save();audit('Weigh bridge slip',val('slipno'));render()}
function admin(){return `<div class="pagehead"><h1>Admin Panel</h1></div><div class="card"><h2>Create User</h2><div class="formgrid">${field('User ID','<input id="uid" placeholder="accounts01">')}${field('Temporary Password','<input id="upw" type="password">')}${field('Role','<select id="urole"><option>Accounts Staff</option><option>Manager</option><option>Admin</option></select>')}</div><div class="actions"><button onclick="addUser()">Create User</button></div></div><div class="card" style="margin-top:14px"><h2>User Accounts</h2><div class="tablewrap"><table><tr><th>User ID</th><th>Role</th><th>Status</th></tr>${db.users.map(x=>`<tr><td>${esc(x.id)}</td><td>${esc(x.role)}</td><td>${x.active===false?'Disabled':'Active'}</td></tr>`).join('')}</table></div><p class="muted">This preview has simple browser-side roles only; it is not server-enforced security.</p></div>`}
function addUser(){let id=val('uid').trim(),pw=val('upw');if(!id||pw.length<6||db.users.some(x=>x.id===id)){alert('Use a unique User ID and password of at least 6 characters.');return}db.users.push({id,pw,role:val('urole'),active:true});save();audit('Create user',id);render()}
init();
;
/* ===== SECURITY + BACKUP LAYER (V3) ===== */
const enc=new TextEncoder(),dec=new TextDecoder();
const toB64=u=>{u=new Uint8Array(u);let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)};
const fromB64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const today=()=>new Date().toISOString().slice(0,10),stamp=()=>new Date().toISOString().slice(0,16).replace('T','_').replace(':','');
const PMSG='Password: at least 4 characters (a 4-digit PIN is enough).';
const strong=p=>p.length>=4;
function fill(){['users','purchases','sales','parties','items','branches','vehicles','brokers','payments','slips','wbf','advices','audit'].forEach(k=>db[k]=db[k]||[]);db.settings=db.settings||{idle:10};db.lock=db.lock||{}}
fill();
function save(){try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){alert('⚠ Storage is full! Take a backup immediately.')}}
/* PBKDF2-SHA256 in plain JS - fallback when the browser blocks crypto.subtle (e.g. page opened over http://) */
const K256=new Int32Array([0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2]);
const H256=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
const W256=new Int32Array(64);
function sha256c(h,w){for(let i=0;i<16;i++)W256[i]=w[i];for(let i=16;i<64;i++){const a=W256[i-15],b=W256[i-2];W256[i]=(W256[i-16]+(((a>>>7)|(a<<25))^((a>>>18)|(a<<14))^(a>>>3))+W256[i-7]+(((b>>>17)|(b<<15))^((b>>>19)|(b<<13))^(b>>>10)))|0}
 let a=h[0],b=h[1],c=h[2],d=h[3],e=h[4],f=h[5],g=h[6],k=h[7];
 for(let i=0;i<64;i++){const t1=(k+(((e>>>6)|(e<<26))^((e>>>11)|(e<<21))^((e>>>25)|(e<<7)))+((e&f)^(~e&g))+K256[i]+W256[i])|0,t2=((((a>>>2)|(a<<30))^((a>>>13)|(a<<19))^((a>>>22)|(a<<10)))+((a&b)^(a&c)^(b&c)))|0;k=g;g=f;f=e;e=(d+t1)|0;d=c;c=b;b=a;a=(t1+t2)|0}
 return [(h[0]+a)|0,(h[1]+b)|0,(h[2]+c)|0,(h[3]+d)|0,(h[4]+e)|0,(h[5]+f)|0,(h[6]+g)|0,(h[7]+k)|0]}
function pbkdf2js(pw,salt,iters){
 let key=pw;if(key.length>64){/* long password: hash it first */const m=[...key,128];while(m.length%64!==56)m.push(0);const L=key.length*8;m.push(0,0,0,0,(L>>>24)&255,(L>>>16)&255,(L>>>8)&255,L&255);let h=H256.map(x=>x|0);for(let o=0;o<m.length;o+=64){const w=[];for(let i=0;i<16;i++)w.push((m[o+4*i]<<24)|(m[o+4*i+1]<<16)|(m[o+4*i+2]<<8)|m[o+4*i+3]);h=sha256c(h,w)}key=[];h.forEach(x=>key.push((x>>>24)&255,(x>>>16)&255,(x>>>8)&255,x&255))}
 const blk=x=>{const w=[];for(let i=0;i<16;i++){let v=0;for(let j=0;j<4;j++)v=(v<<8)|((4*i+j<key.length?key[4*i+j]:0)^x);w.push(v|0)}return w};
 const H0=H256.map(x=>x|0),is=sha256c(H0,blk(0x36)),os=sha256c(H0,blk(0x5c));
 const pad=[0,0,0,0,0,0,0];
 /* U1 = HMAC(pw, salt || 00000001) */
 const m=[...salt,0,0,0,1],tot=64+m.length;m.push(128);while((m.length+8)%64!==0)m.push(0);const L=tot*8;m.push(0,0,0,0,(L>>>24)&255,(L>>>16)&255,(L>>>8)&255,L&255);
 let h=is;for(let o=0;o<m.length;o+=64){const w=[];for(let i=0;i<16;i++)w.push((m[o+4*i]<<24)|(m[o+4*i+1]<<16)|(m[o+4*i+2]<<8)|m[o+4*i+3]);h=sha256c(h,w)}
 let u=sha256c(os,[...h,0x80000000,0,0,0,0,0,0,768]),t=u.slice();
 for(let n=1;n<iters;n++){const i1=sha256c(is,[...u,0x80000000,0,0,0,0,0,0,768]);u=sha256c(os,[...i1,0x80000000,0,0,0,0,0,0,768]);for(let j=0;j<8;j++)t[j]^=u[j]}
 const out=new Uint8Array(32);t.forEach((x,i)=>{out[4*i]=x>>>24;out[4*i+1]=x>>>16;out[4*i+2]=x>>>8;out[4*i+3]=x});return out}

async function sha256(s){return toB64(await crypto.subtle.digest('SHA-256',enc.encode(s)))}
async function hashPw(pw,saltB64){const salt=saltB64?fromB64(saltB64):crypto.getRandomValues(new Uint8Array(16));if(!window.crypto?.subtle)return {salt:toB64(salt),hash:toB64(pbkdf2js(enc.encode(pw),salt,150000))};const k=await crypto.subtle.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveBits']);return {salt:toB64(salt),hash:toB64(await crypto.subtle.deriveBits({name:'PBKDF2',salt,iterations:150000,hash:'SHA-256'},k,256))}}
async function verifyPw(u,pw){if(u.pw!==undefined)return u.pw===pw;return (await hashPw(pw,u.salt)).hash===u.hash}
async function setPw(u,pw){const h=await hashPw(pw);u.salt=h.salt;u.hash=h.hash;delete u.pw}
async function kdf(pw,salt,use){const k=await crypto.subtle.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:200000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,use)}
async function encryptJSON(o,p){const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),k=await kdf(p,salt,['encrypt']);return JSON.stringify({app:'ERP',enc:1,salt:toB64(salt),iv:toB64(iv),ct:toB64(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,enc.encode(JSON.stringify(o))))})}
async function decryptJSON(t,p){const o=JSON.parse(t),k=await kdf(p,fromB64(o.salt),['decrypt']);return JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:fromB64(o.iv)},k,fromB64(o.ct))))}
/* tamper-evident audit chain */
function h53(s){let a=0xdeadbeef,b=0x41c6ce57;for(let i=0,c;i<s.length;i++){c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);return(4294967296*(2097151&b)+(a>>>0)).toString(16)}
function audit(action,detail){const e={date:new Date().toLocaleString(),user:current?.id||'System',action,detail:String(detail??'').slice(0,1500)};e.h=h53((db.audit[0]?.h||'0')+e.date+e.user+e.action+e.detail);db.audit.unshift(e);save()}
function auditOK(){let p='0';for(const e of [...db.audit].reverse()){if(!e.h)continue;if(e.h!==h53(p+e.date+e.user+e.action+e.detail))return false;p=e.h}return true}
/* roles */
const ROLE_PAGES={Admin:[...pages.filter(p=>p!=='Admin Panel'),'Backup & Restore','Admin Panel'],Manager:pages.filter(p=>p!=='Admin Panel'),'Accounts Staff':['Dashboard','Purchase','Sales','Payment Advice','Stock','Items & Masters','Weigh Bridge']};
const V={'Dashboard':()=>dashboard(),'Purchase':()=>transactions('purchase'),'Sales':()=>transactions('sales'),'Payment Advice':()=>payments(),'Stock':()=>stockPage(),'Branches':()=>master('branches','Branch'),'Items & Masters':()=>masters(),'Reports':()=>reports(),'Internal Audit':()=>auditBanner()+auditPage(),'Weigh Bridge':()=>weighbridge(),'Admin Panel':()=>admin(),'Backup & Restore':()=>backupPage(),'Change Password':()=>pwPage()};
function auditBanner(){return `<div class="card" style="margin-bottom:12px">${auditOK()?'✅ Audit log verified - no tampering detected.':'<b class="error">⚠ Changes detected in the audit log!</b>'}</div>`}
function banner(){if(current.role!=='Admin'||db.settings.lastDl===today())return '';return `<div class="card" style="border-color:#f5c26b;background:#fff8e6;margin-bottom:14px">⚠ Today's backup has not been downloaded. <button onclick="openPage('Backup & Restore')">Take Backup</button></div>`}
function render(keep){if(!keep)editingBill=null;const mc=current.mustChange,allowed=mc?[]:(ROLE_PAGES[current.role]||['Dashboard']);if(mc)section='Change Password';else if(section!=='Change Password'&&!allowed.includes(section))section='Dashboard';
document.getElementById('nav').innerHTML=allowed.map(p=>`<button class="${p===section?'active':''}" onclick="openPage('${p}')">${p}</button>`).join('');
document.getElementById('view').innerHTML=(mc?'':banner())+V[section]()}
/* login / session */
async function login(){const id=val('user').trim(),pw=document.getElementById('pass').value;
const L=db.lock[id]||{n:0,until:0};if(L.until>Date.now()){msg('Account is locked. Try again in '+Math.ceil((L.until-Date.now())/60000)+' minute(s).');return}
const u=db.users.find(x=>x.id===id);if(!u||u.active===false||!(await verifyPw(u,pw))){L.n++;if(L.n>=5){L.until=Date.now()+15*60000;L.n=0;audit('Account Locked',id)}db.lock[id]=L;audit('Failed Login',id);msg('Incorrect User ID or password.');return}
delete db.lock[id];if(u.pw!==undefined)await setPw(u,pw);current=u;document.getElementById('login').classList.add('hidden');document.getElementById('app').classList.remove('hidden');document.getElementById('who').textContent=u.id+' · '+u.role;addPwBtn();audit('Login','Signed in');section='Dashboard';render();arm();autoSnap();navigator.storage?.persist?.()}
document.getElementById('pass').addEventListener('keydown',e=>{if(e.key==='Enter')login()});
async function createAdmin(){if(db.users.length)return;const id=val('newUser').trim(),pw=document.getElementById('newPass').value;if(!/^[A-Za-z0-9._-]{3,30}$/.test(id)){msg('User ID: 3-30 letters/numbers only.');return}if(!strong(pw)){msg(PMSG);return}const u={id,role:'Admin',active:true};await setPw(u,pw);db.users.push(u);audit('Admin Created',id);msg('Admin created. Please log in now.');document.getElementById('setup').classList.add('hidden');document.getElementById('signin').classList.remove('hidden')}
let idleT;function arm(){clearTimeout(idleT);if(!current)return;idleT=setTimeout(()=>{audit('Auto Logout','Idle timeout');current=null;location.reload()},(db.settings.idle||10)*60000)}
['click','keydown','mousemove','touchstart'].forEach(e=>addEventListener(e,arm,{passive:true}));
addEventListener('storage',e=>{if(e.key===KEY&&current){alert('Data changed in another tab. Reloading.');location.reload()}});
async function logout(){if(current.role==='Admin'&&db.settings.lastDl!==today()&&confirm('Download a backup before logging out?')){await backupEnc();await new Promise(r=>setTimeout(r,800))}audit('Logout','Signed out');current=null;location.reload()}
function addPwBtn(){const b=document.querySelector('.userbar');if(b.querySelector('#pwb'))return;const x=document.createElement('button');x.id='pwb';x.className='secondary';x.textContent='🔑 Password';x.onclick=()=>{section='Change Password';render()};b.insertBefore(x,b.lastElementChild)}
function pwPage(){return `<div class="pagehead"><h1>Change Password</h1></div><div class="card" style="max-width:480px">${current.mustChange?'<p class="error">Please set a new password.</p>':''}${field('Current Password','<input id="cp0" type="password" autocomplete="current-password">')}<br>${field('New Password','<input id="cp1" type="password" autocomplete="new-password">')}<br>${field('Confirm New Password','<input id="cp2" type="password" autocomplete="new-password">')}<div class="actions"><button onclick="changePw()">Update Password</button></div><p class="muted">${PMSG}</p></div>`}
async function changePw(){const a=val('cp0'),n=val('cp1'),c=val('cp2');if(!(await verifyPw(current,a))){alert('Current password is incorrect.');return}if(n!==c||n===a||!strong(n)){alert(n!==c?'Passwords do not match.':n===a?'New password must be different.':PMSG);return}await setPw(current,n);delete current.mustChange;audit('Password Changed',current.id);alert('Password changed.');section='Dashboard';render()}
function askPass(t){return new Promise(res=>{const o=document.createElement('div');o.style.cssText='position:fixed;inset:0;background:#0008;z-index:99;display:flex;align-items:center;justify-content:center';o.innerHTML=`<div class="card" style="width:min(380px,92vw)"><h2>${esc(t)}</h2><input type="password" id="apw" autocomplete="off"><div class="actions"><button id="aok">OK</button><button class="secondary" id="ano">Cancel</button></div></div>`;document.body.appendChild(o);const i=o.querySelector('#apw');i.focus();const d=v=>{o.remove();res(v)};o.querySelector('#aok').onclick=()=>d(i.value);o.querySelector('#ano').onclick=()=>d(null);i.onkeydown=e=>{if(e.key==='Enter')d(i.value)}})}
/* bills: edit / delete */
function editBill(type,id){const arr=type==='purchase'?db.purchases:db.sales,x=arr.find(b=>b.id===id);if(!x)return;if(current.role==='Accounts Staff'&&x.status!=='Draft'){alert('Only Draft bills can be edited. Contact a Manager/Admin.');return}editingBill={id,type};section=type==='purchase'?'Purchase':'Sales';render(true);Object.keys(x).forEach(k=>{const e=document.getElementById(k);if(e&&k!=='id')e.value=x[k]??''});calcBill();audit('Edit opened',type+' '+x.billno)}
async function deleteBill(type,id){if(current.role!=='Admin'){alert('Only Admin can delete.');return}const arr=type==='purchase'?db.purchases:db.sales,i=arr.findIndex(b=>b.id===id);if(i<0||!confirm('Permanently delete this bill?'))return;await snapPut('Before delete '+arr[i].billno).catch(()=>{});audit('Delete '+type,JSON.stringify(arr[i]));arr.splice(i,1);save();render()}
/* admin panel */
const admins=()=>db.users.filter(u=>u.role==='Admin'&&u.active!==false).length;
function admin(){return `<div class="pagehead"><h1>Admin Panel</h1></div><div class="card"><h2>Create User</h2><div class="formgrid">${field('User ID','<input id="uid" placeholder="accounts01">')}${field('Temporary Password','<input id="upw" type="password">')}${field('Role','<select id="urole"><option>Accounts Staff</option><option>Manager</option><option>Admin</option></select>')}</div><div class="actions"><button onclick="addUser()">Create User</button></div><p class="muted">New users must change the password at first login. ${PMSG}</p></div>
<div class="card" style="margin-top:14px"><h2>User Accounts</h2><div class="tablewrap"><table><tr><th>User ID</th><th>Role</th><th>Status</th><th>Actions</th></tr>${db.users.map((x,i)=>`<tr><td>${esc(x.id)}</td><td><select onchange="setRole(${i},this.value)">${['Admin','Manager','Accounts Staff'].map(r=>`<option${r===x.role?' selected':''}>${r}</option>`).join('')}</select></td><td>${x.active===false?'Disabled':'Active'}${x.mustChange?' · Password change pending':''}${(db.lock[x.id]?.until||0)>Date.now()?' · 🔒 Locked':''}</td><td><button class="secondary" onclick="toggleUser(${i})">${x.active===false?'Enable':'Disable'}</button> <button class="secondary" onclick="resetUser(${i})">Reset / Unlock</button> <button class="danger" onclick="delUser(${i})">Delete</button></td></tr>`).join('')}</table></div></div>
<div class="card" style="margin-top:14px"><h2>Security Settings</h2><div class="field" style="max-width:280px"><label>Auto Logout (minutes)</label><select onchange="db.settings.idle=+this.value;audit('Idle timeout',this.value);arm()">${[5,10,15,30].map(m=>`<option${m===(db.settings.idle||10)?' selected':''}>${m}</option>`).join('')}</select></div><p class="muted">5 wrong passwords lock the account for 15 minutes. Passwords are stored hashed.</p></div>`}
async function addUser(){const id=val('uid').trim(),pw=val('upw');if(!/^[A-Za-z0-9._-]{3,30}$/.test(id)||db.users.some(x=>x.id.toLowerCase()===id.toLowerCase())){alert('Enter a unique User ID (3-30 letters/numbers).');return}if(!strong(pw)){alert(PMSG);return}const u={id,role:val('urole'),active:true,mustChange:true};await setPw(u,pw);db.users.push(u);audit('Create user',id+' ('+u.role+')');render()}
function setRole(i,r){const u=db.users[i];if(u.role==='Admin'&&r!=='Admin'&&admins()<2){alert('The last Admin cannot be changed.');return render()}audit('Role change',u.id+' → '+r);u.role=r;save();render()}
function toggleUser(i){const u=db.users[i];if(u.id===current.id||(u.role==='Admin'&&u.active!==false&&admins()<2)){alert('This user cannot be disabled.');return}u.active=u.active===false;audit(u.active?'Enable user':'Disable user',u.id);save();render()}
async function resetUser(i){const u=db.users[i],p=await askPass('Temporary Password: '+u.id);if(!p)return;if(!strong(p)){alert(PMSG);return}await setPw(u,p);u.mustChange=true;delete db.lock[u.id];audit('Password reset',u.id);render()}
function delUser(i){const u=db.users[i];if(u.id===current.id||(u.role==='Admin'&&u.active!==false&&admins()<2)){alert('This user cannot be deleted.');return}if(!confirm(u.id+' Delete this user?'))return;db.users.splice(i,1);audit('Delete user',u.id);save();render()}
/* snapshots (IndexedDB) */
const idb=()=>new Promise((res,rej)=>{const r=indexedDB.open('tsr_erp_snap',1);r.onupgradeneeded=()=>r.result.createObjectStore('s',{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
async function snapList(){const d=await idb();return new Promise(res=>{const q=d.transaction('s').objectStore('s').getAll();q.onsuccess=()=>res(q.result.sort((a,b)=>b.id-a.id))})}
async function snapDel(id){const d=await idb();return new Promise(r=>{const t=d.transaction('s','readwrite');t.objectStore('s').delete(id);t.oncomplete=r})}
async function snapPut(label){const d=await idb();await new Promise((res,rej)=>{const t=d.transaction('s','readwrite');t.objectStore('s').put({id:Date.now(),label,created:new Date().toLocaleString(),json:JSON.stringify(db)});t.oncomplete=res;t.onerror=()=>rej(t.error)});for(const x of (await snapList()).slice(15))await snapDel(x.id)}
function autoSnap(){if(db.settings.lastSnap!==today())snapPut('Daily auto').then(()=>{db.settings.lastSnap=today();save()}).catch(()=>{})}
async function snapNow(){await snapPut('Manual');drawSnaps()}
async function snapRestore(id){const x=(await snapList()).find(s=>s.id===id);if(x)applyRestore(JSON.parse(x.json),'Snapshot '+x.created)}
async function snapDl(id){const x=(await snapList()).find(s=>s.id===id);if(x)dl('ERP_Snapshot_'+id+'.json',x.json,'application/json')}
async function snapRm(id){if(confirm('Delete this snapshot?')){await snapDel(id);drawSnaps()}}
async function drawSnaps(){const el=document.getElementById('snaps');if(!el)return;try{const a=await snapList();el.innerHTML=a.length?`<table><tr><th>Date</th><th>Reason</th><th>Size</th><th></th></tr>${a.map(x=>`<tr><td>${esc(x.created)}</td><td>${esc(x.label)}</td><td>${(x.json.length/1024).toFixed(0)} KB</td><td><button class="secondary" onclick="snapRestore(${x.id})">Restore</button> <button class="secondary" onclick="snapDl(${x.id})">Download</button> <button class="danger" onclick="snapRm(${x.id})">Delete</button></td></tr>`).join('')}</table>`:'<p class="muted">No snapshots.</p>'}catch(e){el.textContent='Snapshots are unavailable.'}}
/* backup / restore */
function dl(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:type||'application/octet-stream'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
async function pack(){return {app:'ERP',v:3,created:new Date().toISOString(),by:current.id,sum:await sha256(JSON.stringify(db)),data:db}}
function mark(t){db.settings.lastDl=today();audit('Backup Download',t);render()}
async function backupEnc(){if(current.role!=='Admin')return;const p=await askPass('Backup passphrase (min 8 characters) - if forgotten the backup cannot be opened!');if(!p)return;if(p.length<8){alert('Minimum 8 characters.');return}if(p!==await askPass('Re-enter passphrase')){alert('Passphrases do not match.');return}dl('ERP_Backup_'+stamp()+'.tsrbak',await encryptJSON(await pack(),p));mark('Encrypted')}
async function backupPlain(){if(current.role!=='Admin')return;if(!confirm('A plain backup is not encrypted. Will you store it safely?'))return;dl('ERP_Backup_'+stamp()+'.json',JSON.stringify(await pack(),null,1),'application/json');mark('Plain')}
async function restoreFile(inp){if(current.role!=='Admin')return;const f=inp.files[0];if(!f)return;const t=await f.text();inp.value='';let o;try{o=JSON.parse(t);if(o.enc){const p=await askPass('Backup Passphrase');if(!p)return;o=await decryptJSON(t,p)}}catch(e){alert('Could not open backup: wrong passphrase or damaged file.');return}
const d=o.data||o;if(o.sum&&o.sum!==await sha256(JSON.stringify(d))){alert('Checksum mismatch - the file is damaged.');return}applyRestore(d,f.name)}
async function applyRestore(d,src){if(!d||['users','purchases','sales','payments','parties','items'].some(k=>!Array.isArray(d[k]))||!d.users.some(u=>u.role==='Admin')){alert('This is not a valid ERP backup.');return}
if(!confirm(`Restore: ${src}\nPurchase ${d.purchases.length} · Sales ${d.sales.length} · Payments ${d.payments.length}\nCurrent data will be replaced. Continue?`))return;await snapPut('Before restore').catch(()=>{});audit('Restore',src);db=d;fill();audit('Restore done',src);alert('Restore complete. Please log in again.');location.reload()}
function exportTable(k){const r=inDR(db[k]||[]);if(!r.length){alert('No data.');return}const cols=[...new Set(r.flatMap(x=>Object.keys(x)))].filter(c=>c!=='h'),q=v=>{v=typeof v==='object'&&v?JSON.stringify(v):String(v??'');if(/^[=+@]|^-(?!\d)/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};dl('ERP_'+k+'_'+today()+'.csv','\ufeff'+[cols.map(q).join(','),...r.map(x=>cols.map(c=>q(x[c])).join(','))].join('\n'),'text/csv');audit('Export CSV',k)}
function backupPage(){setTimeout(drawSnaps,0);return `<div class="pagehead"><h1>Backup & Restore</h1><span class="pill">Last download: ${db.settings.lastDl||'Never'}</span></div><div class="grid"><div class="card"><h2>🔐 Encrypted Backup</h2><p class="muted">AES-256 + passphrase. Keep it on a pen drive / Google Drive. (Recommended)</p><div class="actions"><button onclick="backupEnc()">Download</button></div></div><div class="card"><h2>📄 Plain JSON Backup</h2><p class="muted">Not encrypted. Keep only in a safe place.</p><div class="actions"><button class="secondary" onclick="backupPlain()">Download</button></div></div><div class="card"><h2>♻ Restore</h2><p class="muted">Select a .tsrbak or .json file. A snapshot is taken automatically before restoring.</p><input type="file" accept=".tsrbak,.json" onchange="restoreFile(this)"></div></div>
<div class="card" style="margin-top:14px"><h2>Excel / CSV Export</h2><div class="actions">${['purchases','sales','payments','parties','items','vehicles','brokers','branches','slips','wbf','advices','audit'].map(k=>`<button class="secondary" onclick="exportTable('${k}')">${k}</button>`).join('')}</div></div>
<div class="card" style="margin-top:14px"><h2>Auto Snapshots (in this browser)</h2><div class="actions"><button onclick="snapNow()">Snapshot Now</button></div><div id="snaps" class="tablewrap"></div><p class="muted">Taken automatically every day (last 15 kept). If browser data is cleared these are lost too, so file backups are essential.</p></div>`}
;
/* ===== V4: screens modelled on the reference screenshots (English only) ===== */
const Q=id=>document.getElementById(id),pad=(n,w)=>String(n).padStart(w,'0');
const opts=(a,s,ph)=>(ph===false?'':`<option value="">${ph||'— Select —'}</option>`)+a.map(x=>`<option${x===s?' selected':''}>${esc(x)}</option>`).join('');
const sel=(id,a,v,ph,ex)=>`<select id="${id}" ${ex||''}>${opts(a,v,ph)}</select>`;
const ia=(id,ph,v,t,ex)=>`<input id="${id}" ${t?`type="${t}" `:''}placeholder="${esc(ph||'')}" value="${esc(v??'')}" ${ex||''}>`;
const nm=k=>db[k].map(x=>x.name),RO='class="readonly" readonly';
function fill(){['users','purchases','sales','parties','items','branches','vehicles','brokers','payments','slips','audit','wbf','advices'].forEach(k=>db[k]=db[k]||[]);db.settings=db.settings||{idle:10};db.lock=db.lock||{}}fill();
const tbl=(h,rows)=>`<div class="tablewrap"><table><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>${rows.length?'':'<p class="muted">No records yet.</p>'}`;
function consume(id,w){const x=db.wbf.find(b=>b.wbf===id);if(x){x.remaining=Math.max(0,x.remaining-w);save()}}
/* Branches */
let bEdit=null;
function master(){const b=bEdit!=null?db.branches[bEdit]:{};return `<div class="pagehead"><h1>Branches</h1></div><div class="card"><h2>${bEdit!=null?'Edit':'Add'} Branch</h2><div class="formgrid">${field('Branch Name *',ia('bn','e.g. Main Branch',b.name))}${field('Branch Code',ia('bc','e.g. MAIN',b.code))}${field('Location',ia('bl','e.g. HQ',b.location))}</div><div class="actions"><button onclick="addBranch()">${bEdit!=null?'Update':'Add'} Branch</button></div></div><div class="card" style="margin-top:14px"><h2>All Branches</h2>${tbl(['#','Branch Name','Code','Location','Created','Actions'],db.branches.map((x,i)=>[i+1,`<b>${esc(x.name)}</b>`,esc(x.code),esc(x.location),esc(x.created||''),`<button class="secondary" onclick="editBranch(${i})">Edit</button>`]))}</div>`}
function addBranch(){const n=val('bn').trim();if(!n){alert('Branch name is required.');return}const o={name:n,code:val('bc').trim().toUpperCase(),location:val('bl').trim()};if(bEdit!=null){Object.assign(db.branches[bEdit],o);audit('Edit branch',n)}else{o.created=new Date().toISOString().slice(0,19).replace('T',' ');db.branches.push(o);audit('Add branch',n)}bEdit=null;save();render()}
function editBranch(i){bEdit=i;render()}
/* Sales bill with line items */
let SL=[{}],SLT={};
const li=(i,k,n,l,w)=>`<input data-i="${i}" data-k="${k}" ${n?'type="number" step=".01" ':''}value="${esc(l[k]??'')}" oninput="slIn(this)" style="min-width:${w||70}px">`;
const slRows=()=>SL.map((l,i)=>`<tr><td>${i+1}</td><td><select data-i="${i}" data-k="item" onchange="slIn(this)" style="min-width:130px">${opts(nm('items'),l.item)}</select></td><td>${li(i,'batch',0,l)}</td><td>${li(i,'kgs',1,l)}</td><td>${li(i,'rate',1,l)}</td><td>${li(i,'qty',1,l)}</td><td>${li(i,'loc',0,l,110)}</td><td>${li(i,'tax',1,l,60)}</td><td id="ta${i}"></td><td id="lt${i}"></td><td><button class="danger" onclick="slDel(${i})">×</button></td></tr>`).join('');
function slIn(e){SL[+e.dataset.i][e.dataset.k]=e.value;slCalc()}
function slAdd(){SL.push({});Q('slines').innerHTML=slRows();slCalc()}
function slDel(i){if(SL.length>1)SL.splice(i,1);Q('slines').innerHTML=slRows();slCalc()}
function slCalc(){if(!Q('slines'))return;let sub=0,tax=0,kg=0;SL.forEach((l,i)=>{const b=(+l.qty||0)*(+l.rate||0),t=b*(+l.tax||0)/100;sub+=b;tax+=t;kg+=(+l.qty||0)*(+l.kgs||0);Q('ta'+i).textContent=t.toFixed(2);Q('lt'+i).textContent=(b+t).toFixed(2)});const grand=sub+tax-(+val('sfr'))-(+val('sdi'))+(+val('sro')),inv=grand-(+val('std'));SLT={sub,tax,kg,grand,inv};Q('swt').value=(kg/1000).toFixed(3);[['t1',sub],['t2',tax],['t3',+val('sfr')],['t4',+val('sdi')],['t5',+val('sro')],['t6',+val('std')],['t7',grand],['t8',inv]].forEach(([k,v])=>Q(k).textContent=money(v))}
function slLoad(){const s=[...db.slips].find(x=>x.vehicle===val('sveh'));if(s)Q('sslip').value=s.id;else alert('No weigh bridge slip found for this vehicle.')}
function salesPage(){const r=editingBill?.type==='sales'?db.sales.find(x=>x.id===editingBill.id)||{}:{},g=(k,d)=>r[k]??d;
return `<div class="pagehead"><h1>Sales Bills</h1></div><div class="card"><h2>${r.id?'Edit':'New'} Sales Bill</h2>
<div class="section">Branch</div><div class="formgrid">${field('Branch',sel('sbr',nm('branches'),g('branch',''),'— Select Branch —'))}${field('Sales Serial',ia('sser','',g('serial','SB-'+pad(db.sales.length+1,5)),'',RO))}</div>
<div class="section">Bill Information</div><div class="formgrid">${field('Bill Date *',ia('sdate','',g('date',today()),'date'))}${field('Sales Type *',sel('stype',['Local Sales','Inter-State Sales','Export Sales'],g('stype','')))}${field('Category',sel('scat',['Rice','Broken Rice','Paddy','By Product','Other'],g('category',''),'— None —'))}${field('Out Pass Number *',ia('sout','OP-XXXX',g('billno','')))}${field('PO Number',ia('spo','Customer PO reference',g('po','')))}${field('Status',sel('sstat',['Draft','Posted','Cancelled'],g('status','Draft'),false))}</div><div class="field" style="margin-top:12px"><label>Sales Order Numbers (comma separated)</label>${ia('sso','e.g. SO-001, SO-002',g('orders',''))}</div>
<div class="section">Customer</div><div class="formgrid">${field('Customer Name *',sel('scust',nm('parties'),g('party',''),'Select from master...'))}${field('Customer City',ia('scity','City',g('city','')))}${field('Vehicle Number',sel('sveh',nm('vehicles'),g('vehicle',''),'Select vehicle master'))}${field('Total Weight (MT) (auto)',ia('swt','','0.000','',RO))}${field('Payment Terms',ia('sterm','e.g. 30 days',g('terms','')))}</div>
<div class="section">Line Items</div><div class="tablewrap"><table><tr><th>#</th><th>Item *</th><th>Batch No.</th><th>Kgs/Unit</th><th>Rate (₹) *</th><th>Qty *</th><th>Loading Location</th><th>Tax %</th><th>Tax Amt</th><th>Line Total</th><th></th></tr><tbody id="slines">${slRows()}</tbody></table></div><div class="actions"><button class="secondary" onclick="slAdd()">+ Add Item</button></div>
<div class="section">Charges & Summary</div><div class="formgrid">${field('Less Lorry Freight (₹)',ia('sfr','',g('freight',0),'number','oninput="slCalc()"'))}${field('Less Discount (₹)',ia('sdi','',g('discount',0),'number','oninput="slCalc()"'))}${field('Round Off (₹)',ia('sro','',g('roundoff',0),'number','oninput="slCalc()"'))}${field('TDS (₹)',ia('std','',g('tds',0),'number','oninput="slCalc()"'))}${field('Books Bill Ref',ia('sbr2','Books Bill Ref',g('booksRef','')))}${field('Books Bill Total',ia('sbt','Books Bill Total',g('booksTotal','')))}</div>
<div class="card" style="background:var(--mint);margin-top:14px">${[['Item Subtotal','t1'],['Total Tax','t2'],['Less Lorry Freight','t3'],['Less Discount','t4'],['Round Off','t5'],['TDS','t6']].map(x=>`<div style="display:flex;justify-content:space-between;padding:4px 0"><span>${x[0]}</span><span id="${x[1]}"></span></div>`).join('')}<div class="total" style="display:flex;justify-content:space-between;border-top:2px solid var(--green2);padding-top:8px"><span>Grand Total</span><span id="t7"></span></div><div class="total" style="display:flex;justify-content:space-between"><span>Invoice Total</span><span id="t8"></span></div></div>
<div class="section">Weigh Bridge</div><div class="field"><label>Weigh Bridge Slip (required to post)</label><div class="actions" style="margin:0"><select id="sslip" style="flex:1">${'<option value="">— Select Slip —</option>'+db.slips.map(x=>`<option value="${esc(x.id)}"${x.id===r.slip?' selected':''}>${esc(x.id)} · ${esc(x.vehicle)} · ${x.weight} KG</option>`).join('')}</select><button class="secondary" onclick="slLoad()">Load for Vehicle</button></div></div>
<div class="field" style="margin-top:12px"><label>Notes</label><textarea id="snotes" placeholder="Optional remarks">${esc(g('notes',''))}</textarea></div><div class="actions"><button onclick="saveSales()">Save Sales Bill</button><button class="secondary" onclick="render()">Clear</button></div></div><div class="card" style="margin-top:16px"><h2>Recent Sales Bills</h2>${tableBills(db.sales,'sales')}</div>`}
function saveSales(){slCalc();if(!val('sdate')||!val('stype')||!val('sout')||!val('scust')||!SL.length||SL.some(l=>!l.item||!(+l.rate>0)||!(+l.qty>0))){alert('Fill Bill Date, Sales Type, Out Pass Number, Customer and valid line items (item, rate, qty).');return}if(val('sstat')==='Posted'&&!val('sslip')){alert('A weigh bridge slip is required to post a bill.');return}
const old=editingBill?.type==='sales'?db.sales.find(x=>x.id===editingBill.id):null,T=SLT,rec={id:old?.id||Date.now(),serial:val('sser'),branch:val('sbr'),date:val('sdate'),stype:val('stype'),category:val('scat'),billno:val('sout'),gate:val('sout'),po:val('spo'),status:val('sstat'),orders:val('sso'),party:val('scust'),city:val('scity'),vehicle:val('sveh'),terms:val('sterm'),lines:JSON.parse(JSON.stringify(SL)),item:SL[0].item+(SL.length>1?' (+'+(SL.length-1)+')':''),weight:T.kg,net:T.kg,freight:+val('sfr'),discount:+val('sdi'),roundoff:+val('sro'),tds:+val('std'),booksRef:val('sbr2'),booksTotal:val('sbt'),slip:val('sslip'),notes:val('snotes'),amount:+T.inv.toFixed(2)};
if(old){Object.assign(old,rec);audit('Edit sales',rec.billno)}else{db.sales.unshift(rec);audit('Create sales',rec.billno);if(rec.slip)consume(rec.slip,rec.weight)}editingBill=null;save();alert('Sales bill saved.');render()}
const _eb=window.editBill,_sb=window.saveBill;
window.editBill=function(t,id){if(t!=='sales')return _eb(t,id);const x=db.sales.find(b=>b.id===id);if(!x)return;if(current.role==='Accounts Staff'&&x.status!=='Draft'){alert('Only Draft bills can be edited. Contact a Manager/Admin.');return}SL=JSON.parse(JSON.stringify(x.lines||[{item:x.item,qty:1,kgs:x.weight,rate:x.amount}]));editingBill={id,type:'sales'};section='Sales';render(true)};
window.saveBill=function(t){const s=val('slip'),w=+val('weight'),n=db.purchases.length;_sb(t);if(t==='purchase'&&db.purchases.length>n&&s)consume(s,w)};
V['Sales']=()=>{if(!editingBill)SL=[{}];setTimeout(slCalc,0);return salesPage()};
/* Stock */
function stockPage(){const m={},add=(n,k,v)=>{if(n)(m[n]=m[n]||{b:0,s:0})[k]+=v};db.purchases.forEach(x=>add(x.item,'b',+x.net||+x.weight||0));db.sales.forEach(x=>x.lines?x.lines.forEach(l=>add(l.item,'s',(+l.qty||0)*(+l.kgs||0))):add(x.item,'s',+x.net||+x.weight||0));const f=n=>n.toLocaleString('en-IN');return `<div class="pagehead"><h1>Stock</h1><span class="pill">Purchase − Sales</span></div><div class="card">${tbl(['Item','Purchased KG','Sold KG','Available KG'],Object.entries(m).map(([n,v])=>[esc(n),f(v.b),f(v.s),`<b>${f(v.b-v.s)}</b>`]))}</div>`}
/* Weigh Bridge (WBF) */
let WF='all';
function weighbridge(){const f=(l,id,ph,t)=>field(l,ia(id,ph,'',t)),L=db.wbf.filter(x=>x.remaining>0),inw=L.filter(x=>x.type==='Inward').length,out=L.length-inw,rows=L.filter(x=>WF==='all'||(WF==='in'?x.type==='Inward':x.type==='Outward'));
return `<div class="pagehead"><h1>Weight Machine Entry (WBF – Weigh Bridge + Freight)</h1></div><div class="card"><h2>New Weight Machine Entry</h2>
<div class="section">Basic Information</div><div class="formgrid">${field('Common Serial No.',ia('wcsn','','Auto (from Sale Order)','',RO))}${field('Date *',ia('wdate','',today(),'date'))}${field('Entry Type *',sel('wtype',['Outward (Sales / Out Pass)','Inward (Purchase / Gate Pass)'],'Outward (Sales / Out Pass)','',false))}${field('Vehicle Number *',ia('wveh','MH-XX-XXXX'))}${f('Driver Name','wdrv','Driver name')}${f('Driver Contact','wdc','Phone number')}${f('Arrival Time','warr','','time')}${f('Owner Name','wown','Vehicle owner name')}${f('Owner Contact','woc','Phone number')}${f('Broker Name','wbro','Broker name')}</div>
<div class="section">Weight Machine Details</div><div class="formgrid">${f('Weight Machine Token No. *','wtok','Token number')}${field('Material Name *',sel('wmat',nm('items'),'','— Select Material —'))}${f('Loading Location *','wunl','Location')}</div>
<div class="section">Weigh Bridge Weights</div><div class="formgrid">${field('Gross Weight (KG) *',ia('wgr','0.00','','number','oninput="wNet()"'))}${field('Tare Weight (KG) *',ia('wta','0.00','','number','oninput="wNet()"'))}${field('Net Weight (KG)',ia('wnet','Auto','','',RO))}${f('Weight Shortage (KG)','wsh','Shortage if any','number')}</div>
<div class="section">Quality Inspection Report</div><div class="formgrid">${f('Moisture (%)','wmo','0.00','number')}${f('Quality Shortage','wqs','Shortage details')}${f('Quality Ratio','wqr','e.g. 65:35')}${f('Other','wot','Other observations')}</div>
<div class="section">Pass Numbers</div><div class="formgrid">${f('Out Pass Number','wout','OPN/6/XXX')}${f('Gate Pass / In Pass Number','wgate','GP-XXX')}</div>
<div class="section">Freight</div><div class="formgrid">${field('Freight Type *',sel('wft',['Lorry Freight','Own Vehicle','No Freight'],'Lorry Freight','',false))}${f('Freight Amount (₹) *','wfa','0.00','number')}${field('Payment Mode',sel('wpm',['Cash','Bank Transfer','Credit']))}${field('TDS Applicable',sel('wtds',['No','Yes'],'No','',false))}${f('Advance Amount (₹)','wadv','0.00','number')}${f('From Location','wfrom','Origin')}${f('To Location','wto','Destination')}</div>
<div class="field" style="margin-top:12px"><label>Notes</label><textarea id="wnotes" placeholder="Optional notes"></textarea></div><div class="actions"><button onclick="saveWbf()">Prepare</button><button class="secondary" onclick="render()">Clear</button></div></div>
<div class="card" style="margin-top:14px"><h2>Pending Allocation</h2><div class="actions" style="margin:0 0 8px"><button class="${WF==='in'?'':'secondary'}" onclick="WF='in';render()">↓ Pending → Purchase (${inw})</button><button class="${WF==='out'?'':'secondary'}" onclick="WF='out';render()">↑ Pending → Sales (${out})</button><button class="secondary" onclick="WF='all';render()">Refresh</button></div><p class="muted">Weighments with unallocated weight remaining. Rows older than 7 days are highlighted.</p>${tbl(['CSN#','WBF#','Date','Age','Vehicle','Material','Net (KG)','Remaining (KG)','Freight (₹)','Prep Status','Allocate'],rows.map(x=>{const d=Math.floor((Date.now()-new Date(x.date))/864e5),o=d>7;return [esc(x.csn),esc(x.wbf),esc(x.date),o?`<b style="color:#b45309">${d}d</b>`:d+'d',`<b>${esc(x.vehicle)}</b>`,esc(x.material),x.net.toLocaleString('en-IN'),`<b>${x.remaining.toLocaleString('en-IN')}</b>`,x.freight.toLocaleString('en-IN'),esc(x.status),`<button class="secondary" onclick="allocate('${esc(x.wbf)}')">→ ${x.type==='Inward'?'Purchase':'Sales'} Bill</button>`]}))}</div>`}
function wNet(){const g=+val('wgr'),t=+val('wta');Q('wnet').value=g>t?(g-t).toFixed(2):''}
function saveWbf(){const g=+val('wgr'),t=+val('wta'),sh=+val('wsh')||0;if(!val('wveh').trim()||!val('wtok').trim()||!val('wmat')||!val('wunl').trim()||!(g>0)||!(t>=0)||g<=t||val('wfa')===''&&val('wft')==='Lorry Freight'){alert('Fill Vehicle, Token No., Material, Unloading Location, valid Gross/Tare weights and Freight Amount.');return}
const veh=val('wveh').trim().toUpperCase(),net=g-t-sh,rec={id:Date.now(),csn:val('wcsn'),wbf:'WBF-'+pad(db.wbf.length+1,4),date:val('wdate'),type:val('wtype').startsWith('Out')?'Outward':'Inward',vehicle:veh,driver:val('wdrv'),driverContact:val('wdc'),arrival:val('warr'),owner:val('wown'),ownerContact:val('woc'),broker:val('wbro'),token:val('wtok'),material:val('wmat'),unloading:val('wunl'),gross:g,tare:t,shortage:sh,net,remaining:net,moisture:+val('wmo'),qualityShortage:val('wqs'),qualityRatio:val('wqr'),other:val('wot'),outPass:val('wout'),gatePass:val('wgate'),freightType:val('wft'),freight:+val('wfa')||0,payMode:val('wpm'),tds:val('wtds'),advance:+val('wadv')||0,from:val('wfrom'),to:val('wto'),notes:val('wnotes'),status:'prepared'};
db.wbf.unshift(rec);db.slips.unshift({id:rec.wbf,vehicle:veh,gross:g,tare:t,weight:net});if(!db.vehicles.some(x=>x.name===veh))db.vehicles.push({name:veh});audit('Weigh bridge entry',rec.csn+' '+veh);save();alert('Saved as '+rec.csn+' / '+rec.wbf);render()}
function allocate(id){const x=db.wbf.find(b=>b.wbf===id);if(!x)return;section=x.type==='Inward'?'Purchase':'Sales';editingBill=null;SL=[{item:x.material,qty:'',kgs:'',loc:x.unloading}];render(true);const s=(k,v)=>{const e=Q(k);if(e)e.value=v};if(section==='Purchase'){s('slip',id);s('vehicle',x.vehicle);s('weight',x.remaining);s('gate',x.gatePass);s('item',x.material);s('freight',x.freight);calcBill()}else{s('sslip',id);s('sveh',x.vehicle);s('sout',x.outPass)}}
V['Sales']=(f=>()=>{const h=f();return h})(V['Sales']);
/* Payment Advice */
let PV='';
function payments(){const used=new Set(db.advices.flatMap(a=>a.bills)),L=PV?db.purchases.filter(x=>x.party===PV&&!used.has(x.id)&&x.wb!=='Pending'):[];
return `<div class="pagehead"><h1>💳 Payment Advice</h1></div><div class="card"><h2>Generate Payment Advice — single or multiple bills of one vendor</h2><div class="formgrid">${field('Vendor *',sel('pv',nm('parties'),PV,'— Select vendor —','onchange="PV=this.value;render()"'))}${field('Advice Date',ia('pdate','',today(),'',RO))}${field('Other Deductions (₹)',ia('pded','','0','number','oninput="payCalc()"'))}${field('Draft Commission (₹)',ia('pcom','','0','number','oninput="payCalc()"'))}${field('Notes',ia('pnotes','Optional'))}</div>
${PV?tbl(['<input type="checkbox" onclick="document.querySelectorAll(\'.pb\').forEach(c=>c.checked=this.checked);payCalc()">','Serial','Bill Date','Bill No.','Gate Entry No.','Net Weight (KG)','Rate','Lorry Freight','Bill Amount','Status'],L.map(x=>[`<input type="checkbox" class="pb" value="${x.id}" onclick="payCalc()">`,esc(x.serial),esc(x.date),esc(x.billno),esc(x.gate),(x.net||x.weight).toLocaleString('en-IN'),x.rate,money(x.freight),money(x.amount),esc(x.status)])):'<p class="muted">Select a vendor to list bills without a payment advice.</p>'}
<p>Selected: <b id="pn">0</b> bill(s) &nbsp; Bills total: <b id="pt">₹0</b> &nbsp; Net payable after deductions: <b id="pnet">₹0</b></p><div class="actions"><button onclick="genAdvice()">🧾 Generate & Print Payment Advice</button></div></div>
<div class="card" style="margin-top:14px"><h2>Payment Advices</h2>${tbl(['Advice No.','Date','Vendor','Bills','Bills Total','Other Ded.','Draft Comm.','Net Payable','Actions'],db.advices.map(a=>[esc(a.id),esc(a.date),esc(a.vendor),a.bills.length,money(a.total),money(a.ded),money(a.comm),`<b>${money(a.net)}</b>`,`<button class="secondary" onclick="printAdvice('${a.id}')">🖨 Print</button>`]))}</div>`}
const picked=()=>[...document.querySelectorAll('.pb:checked')].map(c=>db.purchases.find(p=>p.id==c.value)).filter(Boolean);
function payCalc(){const b=picked(),t=b.reduce((n,x)=>n+x.amount,0);Q('pn').textContent=b.length;Q('pt').textContent=money(t);Q('pnet').textContent=money(t-(+val('pded'))-(+val('pcom')))}
function genAdvice(){const b=picked();if(!PV||!b.length){alert('Select a vendor and at least one bill.');return}const t=b.reduce((n,x)=>n+x.amount,0),ded=+val('pded')||0,com=+val('pcom')||0,a={id:'PA-'+pad(db.advices.length+1,5),date:today(),vendor:PV,bills:b.map(x=>x.id),total:t,ded,comm:com,net:t-ded-com,notes:val('pnotes')};db.advices.unshift(a);audit('Payment advice',a.id+' '+PV);save();render();printAdvice(a.id)}
function printAdvice(id){const a=db.advices.find(x=>x.id===id);if(!a)return;const b=a.bills.map(i=>db.purchases.find(p=>p.id===i)).filter(Boolean),w=open('','_blank');if(!w){alert('Please allow pop-ups to print.');return}w.document.write(`<title>${a.id}</title><body style="font:13px Arial;padding:24px"><h2>Payment Advice ${a.id}</h2><p>Date: ${a.date}<br>Vendor: <b>${esc(a.vendor)}</b></p><table border=1 cellspacing=0 cellpadding=6 width=100%><tr><th>Serial</th><th>Bill Date</th><th>Bill No.</th><th>GPN</th><th>Net Wt (KG)</th><th>Rate</th><th>Freight</th><th>Amount</th></tr>${b.map(x=>`<tr><td>${esc(x.serial)}</td><td>${esc(x.date)}</td><td>${esc(x.billno)}</td><td>${esc(x.gate)}</td><td>${x.net||x.weight}</td><td>${x.rate}</td><td>${x.freight}</td><td>${money(x.amount)}</td></tr>`).join('')}</table><p>Bills Total: ${money(a.total)}<br>Other Deductions: ${money(a.ded)}<br>Draft Commission: ${money(a.comm)}<br><b>Net Payable: ${money(a.net)}</b></p><p>${esc(a.notes)}</p></body>`);w.document.close();w.focus();w.print()}
/* Reports */
let RT='Purchase Bills';
function reports(){const tabs=['Purchase Bills','Sales Bills','Monthly Statement'];let body='';
if(RT==='Purchase Bills')body=tbl(['Serial','Date','Bill No.','Gate Pass','Category','Party','Item','Net Weight (KG)','Amount','Status'],db.purchases.map(x=>[esc(x.serial),esc(x.date),esc(x.billno),esc(x.gate),esc(x.category),esc(x.party),esc(x.item),(x.net||x.weight).toLocaleString('en-IN'),money(x.amount),esc(x.status)]));
else if(RT==='Sales Bills')body=tbl(['Serial','Date','Out Pass No.','Branch','Customer','Items','Weight (KG)','Amount','Status'],db.sales.map(x=>[esc(x.serial),esc(x.date),esc(x.billno),esc(x.branch),esc(x.party),esc(x.item),(x.weight||0).toLocaleString('en-IN'),money(x.amount),esc(x.status)]));
else{const m={};db.purchases.forEach(x=>{const k=(x.date||'').slice(0,7);(m[k]=m[k]||{p:0,s:0}).p+=x.amount});db.sales.forEach(x=>{const k=(x.date||'').slice(0,7);(m[k]=m[k]||{p:0,s:0}).s+=x.amount});body=tbl(['Month','Purchases','Sales','Margin'],Object.keys(m).sort().reverse().map(k=>[k,money(m[k].p),money(m[k].s),`<b>${money(m[k].s-m[k].p)}</b>`]))}
return `<div class="pagehead"><h1>Reports</h1></div><div class="actions" style="margin:0 0 12px">${tabs.map(t=>`<button class="${t===RT?'':'secondary'}" onclick="RT='${t}';render()">${t}</button>`).join('')}</div><div class="card"><div class="pagehead"><h2>${RT==='Monthly Statement'?'Monthly Statement':'All '+RT}</h2>${RT==='Monthly Statement'?'':`<button onclick="exportTable('${RT==='Sales Bills'?'sales':'purchases'}')">⬇ CSV</button>`}</div>${body}</div>`}
;
/* ===== V5: Purchase/Sales Summary, Internal Audit (rejected entries), menus, dashboard ===== */
(()=>{const st=document.createElement('style');st.textContent='.kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:14px 0}.kc{background:#fff;border:1px solid var(--line);border-radius:12px;padding:14px}.kc small{display:block;font-size:10px;font-weight:800;letter-spacing:.6px;text-transform:uppercase;color:var(--green)}.kc b{display:block;font-size:20px;margin-top:8px;color:var(--ink)}.kc.g{background:linear-gradient(135deg,#341857,#522295);color:#fff;border:0}.kc.g small,.kc.g b{color:#fff}.sub{color:var(--green2);margin:-8px 0 12px}@media(max-width:900px){.kpis{grid-template-columns:1fr 1fr}}';document.head.appendChild(st)})();
for(const r in ROLE_PAGES){if(ROLE_PAGES[r].includes('Purchase'))ROLE_PAGES[r].push('Purchase Summary','Sales Summary')}ROLE_PAGES['Accounts Staff'].push('Internal Audit');
const NAV=['Dashboard','Purchase','Payment Advice','Sales','Branches','Items & Masters','Reports','Internal Audit','Weigh Bridge','Stock','Backup & Restore','Admin Panel'],SUB={Purchase:[['Purchase Bills','Purchase'],['Purchase Summary','Purchase Summary']],Sales:[['Sales Bills','Sales'],['Sales Summary','Sales Summary']]};
function render(keep){if(!keep)editingBill=null;const mc=current.mustChange,allowed=mc?[]:ROLE_PAGES[current.role]||['Dashboard'];if(mc)section='Change Password';else if(section!=='Change Password'&&!allowed.includes(section))section='Dashboard';
Q('nav').innerHTML=NAV.filter(p=>allowed.includes(p)).map(p=>{const sb=SUB[p],act=sb?sb.some(s=>s[1]===section):p===section;return `<button class="${act?'active':''}" onclick="${sb?`ddOpen(this,'${p}')`:`openPage('${p}')`}">${p}${sb?' ▾':''}</button>`}).join('');Q('view').innerHTML=(mc?'':banner())+V[section]()}
function ddOpen(b,p){ddClose();const r=b.getBoundingClientRect(),m=document.createElement('div');m.id='ddm';m.style.cssText=`position:fixed;top:${r.bottom+4}px;left:${r.left}px;background:#fff;border:1px solid var(--line);border-radius:8px;box-shadow:0 4px 14px #0003;z-index:9;min-width:170px`;m.innerHTML=SUB[p].map(s=>`<div style="padding:11px 14px;cursor:pointer" onclick="openPage('${s[1]}')">${s[0]}</div>`).join('');document.body.appendChild(m);setTimeout(()=>addEventListener('click',ddClose,{once:true}),0)}
const ddClose=()=>Q('ddm')?.remove();
function dashboard(){const w=a=>(a.reduce((n,x)=>n+(+x.net||+x.weight||0),0)/1000).toLocaleString('en-IN',{maximumFractionDigits:2})+' MT weight',p=sum(db.purchases),s=sum(db.sales);return `<div class="pagehead"><h1>Dashboard</h1></div><div class="grid">${[['Purchase Total',p,w(db.purchases)],['Sales Total',s,w(db.sales)],['Gross Margin',s-p,'Sales − Purchase']].map(x=>`<div class="card metric"><small>${x[0]}</small><strong>${money(x[1])}</strong><span>${x[2]}</span></div>`).join('')}</div><h2 style="margin-top:25px">Quick Access</h2><div class="quick">${[['+ New Purchase Bill','Purchase'],['+ New Sales Bill','Sales'],['+ Lorry Freight Entry','Weigh Bridge'],['Manage Branches','Branches'],['Items & Masters','Items & Masters'],['View Reports','Reports']].map(x=>`<button onclick="openPage('${x[1]}')">${x[0]}</button>`).join('')}</div>`}
/* Summaries */
const fy=()=>{const d=new Date(),y=d.getMonth()>=3?d.getFullYear():d.getFullYear()-1;return y+'-04-01'},lc=v=>String(v||'').toLowerCase(),apOf=x=>x.approval||'Pending',fmt=n=>(+n||0).toLocaleString('en-IN',{maximumFractionDigits:3});
const S={p:{from:fy(),to:'',q:'',t:'',s:'',ap:'All'},s:{from:fy(),to:'',q:'',t:'',s:'',ap:'All'}};
const sFilt=k=>{const f=S[k],P=k==='p';return (P?db.purchases:db.sales).filter(x=>(!f.from||x.date>=f.from)&&(!f.to||x.date<=f.to)&&(!f.q||lc(x.party).includes(lc(f.q)))&&(!f.t||lc(P?x.item:x.billno).includes(lc(f.t)))&&(!f.s||(P?x.category:x.stype)===f.s)&&(f.ap==='All'||apOf(x)===f.ap))};
const kpi=(l,v,g)=>`<div class="kc${g?' g':''}"><small>${l}</small><b>${v}</b></div>`;
function sBar(k){const f=S[k],P=k==='p';return `<div class="card"><div class="pagehead" style="margin:0 0 12px"><h2 style="margin:0">Filters</h2><button class="secondary" onclick="sExport('${k}')">⬇ Export CSV</button></div><div class="formgrid">${field('From Date',ia('sf_from','',f.from,'date'))}${field('To Date',ia('sf_to','',f.to,'date'))}${field(P?'Party / Vendor':'Customer',ia('sf_q',P?'Search party…':'Search customer…',f.q))}${field(P?'Item':'Invoice No.',ia('sf_t',P?'Search item…':'Search invoice…',f.t))}${field(P?'Category':'Sales Type',sel('sf_s',P?['Paddy','Rice','By Product','Other']:['Local Sales','Inter-State Sales','Export Sales'],f.s,P?'All Categories':'All Types'))}${field('Approval',sel('sf_ap',['All','Pending','Approved','Rejected'],f.ap,false))}</div><div class="actions"><button onclick="sApply('${k}')">Apply</button><button class="secondary" onclick="sClear('${k}')">Clear</button></div></div>`}
function sApply(k){S[k]={from:val('sf_from'),to:val('sf_to'),q:val('sf_q'),t:val('sf_t'),s:val('sf_s'),ap:val('sf_ap')||'All'};render()}
function sClear(k){S[k]={from:fy(),to:'',q:'',t:'',s:'',ap:'All'};render()}
function sExport(k){if(!S[k].from||!S[k].to){alert('From Date and To Date are compulsory – select both, tap Apply, then export.');return}const r=sFilt(k),c=['serial','date','billno','party','item','weight','amount','status','approval'],q=v=>{v=String(v??'');if(/^[=+@]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};dl('ERP_'+(k==='p'?'purchase':'sales')+'_summary_'+today()+'.csv','\ufeff'+[c.join(','),...r.map(x=>c.map(y=>q(x[y])).join(','))].join('\n'),'text/csv');audit('Export summary',k)}
function grp(rows,key){const m={};rows.forEach(x=>{const g=m[x[key]||'-']=m[x[key]||'-']||{n:0,q:0,w:0,fr:0,td:0,d:0,a:0,c:''};g.n++;g.q+=+x.net||+x.weight||0;g.w+=+x.weight||0;g.fr+=+x.freight||0;g.td+=+x.tds||0;g.d+=+x.discount||0;g.a+=+x.amount||0;g.c=x.city||g.c});return Object.entries(m).sort((a,b)=>b[1].a-a[1].a)}
const inr=n=>'₹'+(+n||0).toLocaleString('en-IN',{maximumFractionDigits:2});
V['Purchase Summary']=()=>{const r=sFilt('p'),g=grp(r,'party'),q=r.reduce((n,x)=>n+(+x.net||+x.weight||0),0),w=r.reduce((n,x)=>n+(+x.weight||0),0);
return `<div class="pagehead" style="margin-bottom:4px"><h1>Purchase Summary</h1></div><p class="sub">Comprehensive overview of all purchase bills — filter, analyse, view, and export.</p><div class="kpis">${kpi('Total Bills',r.length,1)}${kpi('Total Amount',inr(sum(r)),1)}${kpi('Total Qty (KG)',fmt(q)+' kg')}${kpi('Total Weight (KG)',fmt(w)+' kg')}${kpi('Pending Approval',r.filter(x=>apOf(x)==='Pending').length)}${kpi('Unique Parties',g.length)}</div>${sBar('p')}<div class="card" style="margin-top:14px"><div class="pagehead" style="margin:0"><h2 style="margin:0">Party-wise Summary</h2><span class="muted">${g.length} parties</span></div>${tbl(['Party / Vendor','City','Bills','Total Qty (KG)','Bill Weight (KG)','Freight','TDS','Total Amount'],g.map(([n,v])=>[`<b>${esc(n)}</b>`,esc(v.c),v.n,fmt(v.q),fmt(v.w),inr(v.fr),inr(v.td),`<b>${inr(v.a)}</b>`]))}</div>`};
V['Sales Summary']=()=>{const r=sFilt('s'),g=grp(r,'party'),mt=r.reduce((n,x)=>n+(+x.weight||0),0)/1000;
return `<div class="pagehead" style="margin-bottom:4px"><h1>Sales Summary</h1></div><p class="sub">Comprehensive overview of all sales invoices — filter, analyse, view, and print.</p><div class="kpis">${kpi('Total Invoices',r.length,1)}${kpi('Total Sales',inr(sum(r)),1)}${kpi('Total Weight',fmt(mt)+' MT')}${kpi('Avg Per Invoice',inr(r.length?sum(r)/r.length:0))}${kpi('Pending Approval',r.filter(x=>apOf(x)==='Pending').length)}${kpi('Unique Customers',g.length)}</div>${sBar('s')}<div class="card" style="margin-top:14px"><div class="pagehead" style="margin:0"><h2 style="margin:0">Customer-wise Summary</h2><span class="muted">${g.length} customers</span></div>${tbl(['Customer','City','Invoices','Weight (MT)','Discount','Freight','Total Sales'],g.map(([n,v])=>[`<b>${esc(n)}</b>`,esc(v.c),v.n,fmt(v.w/1000)+' MT',inr(v.d),inr(v.fr),`<b>${inr(v.a)}</b>`]))}</div>`};
/* Internal Audit: review + rejected entries */
let IT='Rejected Purchase';
const rt=(l,fn)=>`<button style="background:${l===IT?'#b42318':'#fde8e7'};color:${l===IT?'#fff':'#b42318'}" onclick="${fn}">${l}</button>`;
function rejRows(k){return db[k].filter(x=>x.approval==='Rejected').map(x=>{const f=k==='wbf';return [esc(f?x.csn:x.serial),esc(x.date),`<a href="#" style="color:#1d4ed8" onclick="viewRej('${k}',${x.id});return false">${esc(f?x.wbf:x.billno)}</a>`,esc(f?x.vehicle:x.party),esc(f?x.material:x.item),money(f?x.freight:x.amount),esc(x.rejectedBy),esc(x.rejectedOn),`<b style="color:#b42318">${esc(x.rejectReason)}</b>`,`<button class="secondary" onclick="viewRej('${k}',${x.id})">View</button>`]})}
function review(k,id,act){const x=db[k].find(b=>b.id===id);if(!x)return;const no=x.serial||x.csn;if(act==='approve'){x.approval='Approved';delete x.rejectReason;audit('Approve',k+' '+no)}else{const r=(prompt('Rejection reason')||'').trim();if(!r)return;Object.assign(x,{approval:'Rejected',rejectReason:r,rejectedBy:current.id,rejectedOn:today()});if(k!=='wbf')x.status='Draft';audit('Reject',k+' '+no+': '+r)}save();render()}
function viewRej(k,id){if(k==='wbf'){section='Weigh Bridge';render();return}editBill(k==='purchases'?'purchase':'sales',id)}
V['Internal Audit']=()=>{const m=current.role!=='Accounts Staff',tabs=[...(m?['Pending Review']:[]),'Rejected Purchase','Rejected Sales','Rejected Freight',...(m?['Audit Log']:[])];if(!tabs.includes(IT))IT=tabs[0];const rej=IT.startsWith('Rejected'),bar=`<div class="actions" style="margin:0 0 14px">${tabs.map(t=>rt(t,`IT='${t}';render()`)).join('')}</div>`;
let body='';if(IT==='Audit Log')body=auditBanner()+auditPage();
else if(IT==='Pending Review'){const L=[...db.purchases.map(x=>['purchases',x,'Purchase']),...db.sales.map(x=>['sales',x,'Sales']),...db.wbf.map(x=>['wbf',x,'Freight'])].filter(a=>apOf(a[1])==='Pending').slice(0,100);body=`<div class="card"><h2>Pending Review</h2><p class="muted">Showing up to 100 entries awaiting approval.</p>${tbl(['Type','Serial','Date','Party','Item','Amount (₹)','Actions'],L.map(([k,x,t])=>[t,esc(x.serial||x.csn),esc(x.date),esc(x.party||x.vehicle),esc(x.item||x.material),money(k==='wbf'?x.freight:x.amount),`<button onclick="review('${k}',${x.id},'approve')">Approve</button> <button class="danger" onclick="review('${k}',${x.id},'reject')">Reject</button>`]))}</div>`}
else{const k=IT==='Rejected Purchase'?'purchases':IT==='Rejected Sales'?'sales':'wbf',rows=rejRows(k);body=`<div class="card" style="background:#fffafa;border-color:#f5d0cd"><div class="pagehead" style="margin:0"><h2 style="color:#b42318;margin:0">${IT} ${k==='wbf'?'Entries':'Bills'}</h2><button class="secondary" onclick="render()">↻ Refresh</button></div><p class="error" style="margin:8px 0">These entries were rejected. Review the comments below and edit your bill to resubmit.</p>${tbl(['Serial','Date','Bill No.','Party','Item','Amount (₹)','Rejected By','Rejected On','Rejection Reason','Actions'],rows)}</div>`}
return `<div class="pagehead" style="margin-bottom:4px"><h1>${rej?'My Rejected Entries':'Internal Audit'}</h1></div>${rej?'<p class="sub">Review comments on your rejected entries and correct them before resubmitting.</p>':''}${bar}${body}`};
const _ss=window.saveSales;window.saveSales=function(){const x=editingBill?.type==='sales'?db.sales.find(b=>b.id===editingBill.id):null;_ss();if(x&&!editingBill&&x.approval==='Rejected'){x.approval='Pending';delete x.rejectReason;save()}};
;
/* ===== V6: screens rebuilt to match the red-marked screenshots (Estimate ERP) ===== */
(()=>{
const st=document.createElement('style');st.textContent=`
header{padding:0 18px;min-height:56px;gap:6px}header .brand{font-size:19px;margin-right:14px}header nav{position:static!important;background:transparent;border:0;padding:0;flex:1;gap:2px}
header nav button{color:#fff;border-radius:6px;padding:9px 12px;font-weight:600}header nav button.active{background:var(--green2)}
.sec{border-bottom:1px solid var(--line);margin:22px 0 12px;padding-bottom:6px;color:var(--green);font-weight:800;font-size:12px;letter-spacing:.6px;text-transform:uppercase}.sec i{font-weight:400;text-transform:none;color:#896fbb;margin-left:8px;font-style:normal}
.inl{display:flex;gap:8px;align-items:stretch}.addb{background:var(--mint);color:var(--green);padding:4px 12px;font-size:12px;line-height:1.15;white-space:nowrap}
.fnd{display:block;margin-top:5px;font-size:12px;color:#522295}.fnd.no{color:var(--red)}
.hs{overflow-x:auto;scrollbar-color:#522295 #e4e3e8}.hs::-webkit-scrollbar{height:11px}.hs::-webkit-scrollbar-thumb{background:#522295;border-radius:6px}.hbar{display:flex;gap:6px;margin-top:10px}.hbar button{background:#fff;color:var(--green);border:1px solid var(--line);padding:2px 8px}
.pill2{padding:3px 11px;border-radius:7px;font-weight:700;font-size:12px;background:#ebe5f7;color:#341857}.apv{display:inline-block;background:#fdf1d4;color:#8a5a00;border-radius:8px;padding:3px 9px;font-size:12px}.apv.r{background:#fde8e7;color:#b42318}.apv.g{background:#ebe5f7;color:#341857}
.neg{color:#b42318;font-weight:700}.wstrip{display:flex;gap:34px;align-items:center;background:#f2f0fa;border-radius:10px;padding:14px 22px;margin-top:16px}.wstrip div{text-align:center}.wstrip b{display:block;font-size:24px;color:#341857}.wstrip small{color:#746c80}.wstrip .g b{color:#522295}
.mt{display:flex;gap:6px;background:#eeeaf8;border-radius:10px;padding:10px 14px;flex-wrap:wrap;margin:12px 0}.mt button{background:transparent;color:#504362}.mt button.on{background:var(--green2);color:#fff}
.rtab{display:flex;gap:6px;flex-wrap:wrap}.rtab button{background:transparent;color:#341857}.rtab button.on{background:#ebe5f7;border-bottom:3px solid #522295}
td.nw,th.nw{white-space:nowrap}
`;document.head.appendChild(st);
document.title='Estimate ERP';document.querySelectorAll('.brand').forEach(b=>{if(b.textContent.trim()==='ERP')b.textContent='Estimate ERP'});
const hd=document.querySelector('header'),nv=Q('nav');hd.insertBefore(nv,hd.querySelector('.userbar'));
const inr=n=>'₹'+(+n||0).toLocaleString('en-IN',{maximumFractionDigits:2}),n0=n=>(+n||0).toLocaleString('en-IN');
const K=k=>db[k]=db[k]||[];
const kindOk=(x,k)=>!x.kind||x.kind===k;
/* render wrapper: WBF label */
const _r=window.render;window.render=function(k){_r(k);document.querySelectorAll('#nav button').forEach(b=>{if(b.textContent.trim()==='Weigh Bridge')b.textContent='WBF'})};
/* ---------- Purchase bill ---------- */
let NE=false,AE=false;
const src=(key,kind)=>K(key).filter(x=>!kind||kindOk(x,kind));
const ib=(id,key,ph,btn,kind)=>`<div class="inl"><input id="${id}" list="dl_${id}" placeholder="${ph||''}" oninput="chks()" autocomplete="off"><button type="button" class="addb" onclick="addM('${key}','${id}')">${btn||'+<br>Add'}</button></div><small class="fnd" id="f_${id}"></small><datalist id="dl_${id}">${src(key,kind).map(x=>`<option value="${esc(x.name)}">`).join('')}</datalist>`;
const MAP=[['party','parties','purchase','master'],['item','items','purchase','master'],['location','locations','','master'],['broker','brokers','','master'],['vehicle','vehicles','','vehicle master']];
window.chks=function(){MAP.forEach(([id,key,kind,lbl])=>{const e=Q('f_'+id);if(!e)return;const v=val(id).trim(),r=v&&src(key,kind).find(x=>x.name===v);e.textContent=v?(r?'✓ Found in '+lbl:'✗ Not in '+lbl+' — click Add'):'';e.className='fnd'+(v&&!r?' no':'');if(id==='party'&&r&&Q('city'))Q('city').value=r.city||''})};
window.addM=function(key,id){const v=(val(id)||'').trim()||(prompt('Name:')||'').trim();if(!v)return;if(!K(key).some(x=>x.name===v)){const o={name:v};if(key==='parties'){o.city=(prompt('City / Place:')||'').trim().toUpperCase();o.kind='purchase'}if(key==='items'){o.unit='kg';o.kind='purchase'}K(key).push(o);save();audit('Add master',key+': '+v)}Q(id).value=v;const dl=Q('dl_'+id);if(dl)dl.innerHTML=src(key,key==='parties'||key==='items'?'purchase':'').map(x=>`<option value="${esc(x.name)}">`).join('');chks()};
window.calcBill=function(){pc('x')};
window.pc=function(s){if(!Q('weight'))return;const w=+val('weight')||0;if(s==='net')NE=true;if(s==='amount')AE=true;if(s==='weight'&&!NE)Q('net').value=w||'';const n=+val('net')||0;Q('shortage').value=(n-w).toFixed(2);const base=n*(+val('rate')||0),ta=base*(+val('tax')||0)/100;Q('taxamt').value=ta.toFixed(2);if(!AE&&s!=='init')Q('amount').value=(base+ta-(+val('freight')||0)-(+val('tds')||0)-(+val('commission')||0)+(+val('expenses')||0)+(+val('roundoff')||0)).toFixed(2)};
window.loadSlips=function(){const v=val('vehicle').trim().toUpperCase(),a=K('slips').filter(s=>(!v||String(s.vehicle).toUpperCase()===v)&&((db.wbf||[]).find(b=>b.wbf===s.id)?.remaining??1)>0);Q('slip').innerHTML='<option value="">— Select Slip —</option>'+(a.length?a.map(s=>`<option value="${esc(s.id)}">${esc(s.id)} · ${esc(s.vehicle)} · ${n0(s.weight)} KG</option>`).join(''):`<option disabled>No available slips for ${esc(v)}</option>`)};
const nextSer=()=>'PB-'+String(Math.max(0,...db.purchases.map(x=>+String(x.serial).replace(/\D/g,'')||0))+1).padStart(5,'0');
const ro=(l,c)=>field(l,c);
function pbPage(){const r='class="readonly" readonly',I=(id,v,t,ex)=>`<input id="${id}" ${t?'type="'+t+'" ':''}value="${v}" ${ex||''}>`,N=(id,ex)=>I(id,'0','number',`step=".01" oninput="pc('${id}')" ${ex||''}`);
return `<div class="pagehead"><h1><span style="border-left:4px solid #522295;padding-left:10px">Purchase Bills</span></h1></div><div class="card"><h2 style="text-align:center">New Purchase Bill</h2>
<div class="sec">Bill Details</div><div class="formgrid">${field('Purchase Serial No.',I('serial',nextSer(),'',r))}${field('Bill Date *',I('date',today(),'date'))}${field('Bill Number *',`<input id="billno">`)}${field('Gate Pass Number',`<input id="gate">`)}${field('Status',`<select id="status"><option>Posted</option><option>Draft</option><option>Cancelled</option></select>`)}${field('Category *',`<select id="category"><option>Paddy</option><option>Rice</option><option>By Product</option><option>Other</option></select>`)}</div>
<div class="sec">Party & Item <i>(must be from Master Data)</i></div><div class="formgrid">${field('Supplier / Party *',ib('party','parties','','+<br>Add','purchase'))}${field('Party City',`<input id="city" ${r}>`)}${field('Item *',ib('item','items','','+<br>Add','purchase'))}${field('Unloading Location',ib('location','locations'))}</div>
<div class="sec">Bill Weight, Price & Net Weight</div><div class="formgrid">${field('Bill Weight (KG) *',N('weight'))}${field('Unit Price (₹/KG) *',N('rate'))}${field('Net Weight (KG)',N('net'))}${field('Weight Shortage (KG)',`<input id="shortage" ${r} style="color:#b42318;font-weight:700" value="0">`)}${field('Tax %',N('tax'))}${field('Tax Amount (₹)',`<input id="taxamt" ${r} value="0">`)}${field('Moisture (%)',I('moisture','','number','step=".01" placeholder="0.00"'))}${field('Bill Amount (₹)',N('amount'))}</div>
<div class="sec">Charges, TDS & Broker</div><div class="formgrid">${field('Lorry Freight (₹)',N('freight'))}${field('Other Expenses (₹)',N('expenses'))}${field('Round Off (₹)',N('roundoff'))}${field('TDS Amount (₹)',N('tds'))}${field('Broker',ib('broker','brokers'))}${field('Broker Commission (₹)',N('commission'))}${field('Vehicle Number',ib('vehicle','vehicles','','+<br>Vehicle'))}</div>
<div class="sec">⚖ Weigh Bridge</div><div class="field"><label>Weigh Bridge Slip <b style="color:#b42318">(required to post)</b></label><div class="inl"><select id="slip" style="flex:1"><option value="">— Select Slip —</option>${K('slips').map(s=>`<option value="${esc(s.id)}">${esc(s.id)} · ${esc(s.vehicle)} · ${n0(s.weight)} KG</option>`).join('')}</select><button type="button" class="addb" onclick="loadSlips()">🔄 Load for Vehicle</button><button type="button" class="addb" onclick="section='Weigh Bridge';render()">⚖ <u>New Slip</u></button></div><small class="muted">Select a vehicle above, then click Load — or open Weigh Bridge to create a new slip.</small></div>
<div class="sec">Notes</div><div class="field"><label>Notes</label><textarea id="notes" placeholder="Optional remarks"></textarea></div><div class="actions"><button onclick="saveBill('purchase')">Save Purchase Bill</button><button class="secondary" onclick="render()">Clear</button></div></div>
<div class="card" style="margin-top:16px"><div class="pagehead" style="margin:0"><h2 style="margin:0">Recent Purchase Bills</h2><button class="secondary" onclick="render()">↻ Refresh</button></div><div class="hbar"><button onclick="Q('hs').scrollBy(-300,0)">◀</button><button onclick="Q('hs').scrollBy(300,0)">▶</button></div><div class="hs" id="hs">${pbTable(db.purchases.slice(0,50))}</div></div>`}
const apv=a=>a==='Rejected'?'<span class="apv r">✖ Rejected</span>':a==='Approved'?'<span class="apv g">✔ Approved</span>':a==='Pending'?'<span class="apv">⏳ Pending</span>':'<span class="apv">⏳ Not submitted</span>';
function pbTable(a){if(!a.length)return '<p class="muted">No records yet.</p>';return `<table><tr>${['Serial','Date','Bill No.','Gate Pass','Category','Party','Item','Bill Weight (KG)','Shortage','Moisture%','Rate','TDS (₹)','Freight','Amount','Status','Approval','Created By','Actions'].map(h=>`<th class="nw">${h}</th>`).join('')}</tr>${a.map(x=>`<tr><td class="nw"><b>${esc(x.serial)}</b></td><td class="nw">${esc(x.date)}</td><td><b>${esc(x.billno)}</b></td><td style="color:#522295;font-weight:700">${esc(x.gate)}</td><td><span class="pill2">${esc(x.category)}</span></td><td style="text-align:center">${esc(x.party)}<br><small style="color:#896fbb">${esc(x.city||'')}</small></td><td>${esc(x.item)}</td><td>${n0(x.weight)}</td><td class="neg">${x.shortage?n0(x.shortage):'—'}</td><td>${x.moisture||0}%</td><td>₹${x.rate}</td><td style="color:#9a5b1a">${x.tds?'₹'+n0(x.tds):'—'}</td><td>${inr(x.freight)}</td><td><b>${inr(x.amount)}</b></td><td><span class="pill2">${esc((x.status||'').toLowerCase())}</span></td><td>${apv(x.approval)}</td><td class="muted">${esc(x.by||'Office')}</td><td class="nw"><button class="secondary" onclick="section='Weigh Bridge';render()">W&F</button> <button class="secondary" onclick="editBill('purchase',${x.id})">✎</button> <button class="danger" onclick="deleteBill('purchase',${x.id})">🗑</button></td></tr>`).join('')}</table>`}
V['Purchase']=()=>{if(!editingBill)NE=AE=false;setTimeout(()=>{chks();pc('init')},0);return pbPage()};
const _e6=window.editBill;window.editBill=function(t,id){if(t==='purchase')NE=AE=true;_e6(t,id)};
const _s6=window.saveBill;window.saveBill=function(t){if(t==='purchase'){const ok=(id,key,kind)=>src(key,kind).some(x=>x.name===val(id).trim());if(!ok('party','parties','purchase')||!ok('item','items','purchase')){alert('Supplier / Party and Item must be selected from Master Data (use the Add button).');return}if(val('status')==='Posted'&&!val('slip')){alert('Weigh bridge slip is required to post. Select a slip or set Status to Draft.');return}const ser=val('serial'),old=editingBill?db.purchases.find(b=>b.id===editingBill.id):null;_s6(t);const r=db.purchases.find(b=>b.serial===ser);if(r){r.by=r.by||old?.by||current.id;save()}}else _s6(t)};
/* ---------- Weigh bridge net strip ---------- */
const _wn=window.wNet;window.wNet=function(){_wn();const g=+val('wgr'),t=+val('wta');let e=Q('wstrip');if(!e){const s=[...document.querySelectorAll('.section')].find(x=>/Quality Inspection/.test(x.textContent)),f=s&&s.nextElementSibling;if(!f)return;e=document.createElement('div');e.id='wstrip';e.className='wstrip';f.after(e)}const n=g-t;e.innerHTML=g>t?`<div><b>${n0(g)}</b><small>Gross (kg)</small></div><span>–</span><div><b>${n0(t)}</b><small>Tare (kg)</small></div><span>=</span><div class="g"><b>${n0(n)}</b><small>Net (kg)</small></div><div class="g"><b style="font-size:15px">${(n/1000).toFixed(3)} MT</b><small>Net (MT)</small></div>`:''};
/* ---------- Payment advice print ---------- */
window.printAdvice=function(id){const a=db.advices.find(x=>x.id===id);if(!a)return;const b=a.bills.map(i=>db.purchases.find(p=>p.id===i)).filter(Boolean),w=open('','_blank');if(!w){alert('Please allow pop-ups to print.');return}const S=k=>b.reduce((n,x)=>n+(+x[k]||0),0),wt=b.reduce((n,x)=>n+(+x.net||+x.weight||0),0),gt=b.reduce((n,x)=>n+(+x.net||+x.weight||0)*(+x.rate||0),0),cats=new Set(b.map(x=>x.category)),ref=[...new Set(b.map(x=>x.broker).filter(Boolean))].join(', '),city=(b[0]?.city)||'',rate=b[0]?.rate||'';
const row=x=>`<tr><td>${esc(x.date)}</td><td>${esc(x.gate)}</td><td>${esc(x.billno)} (${esc(x.serial)})</td><td class=r>${n0(x.net||x.weight)}</td><td class=r>₹${x.rate}</td><td class=r>${inr(x.freight)}</td></tr>`;
w.document.write(`<title>Payment Advice – ${a.id}</title><style>@page{size:A4 portrait;margin:12mm}body{font:12px Arial;color:#111}.r{text-align:right}table{border-collapse:collapse;width:100%;margin-top:12px}td,th{border:1px solid #746c80;padding:5px 7px}th{background:#eeeaf8}.h{display:flex;justify-content:space-between;border-bottom:2px solid #341857;padding-bottom:8px}.h b{font-size:24px;color:#341857;display:block}.h small{font-size:8px;font-weight:700}.pa{background:#341857;color:#fff;font-weight:800;font-size:15px;padding:9px 22px;height:fit-content}.sg{display:flex;gap:16px;margin-top:70px}.sg div{flex:1;border-top:1px solid #333;padding-top:6px;text-align:center;font-weight:700;font-size:11px}</style>
<div class=h><div><small>${esc(window.psv('lh1'))}</small><b>${esc(window.psv('lh2'))}</b><small>${esc(window.psv('lh3'))}</small></div><div class=pa>PAYMENT ADVICE</div></div>
<p style="display:flex;justify-content:space-between;margin:12px 0 4px"><span>Advice No.: <b style="color:#341857">${a.id}</b></span><span>Date: ${a.date}</span></p><p style="display:flex;justify-content:space-between;margin:4px 0"><span>Refer By: ${esc(ref)}</span><span>Variety: ${[...cats].filter(Boolean).map(v=>'<b>'+esc(v)+'</b>').join(', ')||'—'}</span></p>
<p style="margin:4px 0">Vendor: ${esc(a.vendor)}${city?', '+esc(city):''}</p><p style="margin:4px 0">Bill No.: ${b.map(x=>esc(x.billno)+' ('+esc(x.serial)+')').join(', ')}</p>
<table><tr><th>Date</th><th>GPN Details</th><th>Bill Number</th><th>Net Weight (kg)</th><th>Price (per Kg/Bag)</th><th>Lorry Freight</th></tr>${b.map(row).join('')}<tr><td colspan=6 style="height:60px;border-top:0"></td></tr><tr><th style="text-align:left">Total</th><td></td><td></td><th class=r>${n0(wt)}</th><td></td><th class=r>${inr(S('freight'))}</th></tr></table>
<table><tr><th>Total Weight / Bags</th><th>Rate</th><th>Total</th></tr><tr><td class=r>${n0(wt)} kg</td><td class=r>₹${rate}</td><td class=r>${inr(a.total)}</td></tr></table>
<table style="width:62%"><tr><th style="text-align:left">Grand Total (Bill Amount)</th><th class=r>${inr(a.total)}</th></tr><tr><td>Add Others (Other Expenses)</td><td class=r>${inr(a.oth||0)}</td></tr><tr><td>Less TDS Amount</td><td class=r>${inr(a.tds||0)}</td></tr><tr><td>Less Lorry Freight</td><td class=r>${inr(a.fr||0)}</td></tr><tr><td>Less Broker Commission</td><td class=r>${inr(a.bcomm||0)}</td></tr><tr><td>Add Round Off</td><td class=r>${inr(a.round||0)}</td></tr><tr><td>Less Other Deductions</td><td class=r>${inr(a.ded)}</td></tr><tr><td>Less Draft Commission</td><td class=r>${inr(a.comm)}</td></tr><tr><th style="text-align:left">Net Payable Amount</th><th class=r>${inr(a.net)}</th></tr></table>
<div class=sg><div>Prepared By Freight<br>(Weighment Incharge)</div><div>Prepared By Bill<br>(Purchase Department)</div><div>Payment Approved<br>(Managing Director - MD)</div><div>Payment<br>(Accounts Head)</div></div>`);w.document.close();w.focus();w.print()};
/* ---------- Items & Masters (tabs) ---------- */
let MK='items';
const MT=[['items','Purchase Items','Purchase Item','purchase',[['name','Item Name *','e.g. Paddy'],['unit','Unit','kg']]],['items','Sales Items','Sales Item','sales',[['name','Item Name *','e.g. Rice'],['unit','Unit','kg']]],['parties','Purchase Parties','Purchase Party','purchase',[['name','Party Name *',''],['city','City','']]],['parties','Sales Customers','Sales Customer','sales',[['name','Customer Name *',''],['city','City','']]],['brokers','Brokers','Broker','',[['name','Broker Name *','']]],['locations','Locations','Location','',[['name','Location Name *','']]],['vehicles','Vehicles','Vehicle','',[['name','Vehicle Number *','TN 00 AB 0000']]]];
let MI=0;
window.mTab=i=>{MI=i;render()};
window.mAdd=function(){const [k,,,kind,f]=MT[MI],o={};f.forEach(([id])=>o[id]=val('mf_'+id).trim());if(!o.name){alert('Name is required.');return}if(k==='vehicles')o.name=o.name.toUpperCase();if(kind)o.kind=kind;if(k==='parties')o.city=(o.city||'').toUpperCase();if(src(k,kind).some(x=>x.name.toLowerCase()===o.name.toLowerCase())){alert('Already exists.');return}K(k).push(o);save();audit('Add master',k+': '+o.name);render()};
window.mEdit=function(k,n){const x=K(k)[n];if(!x)return;MT[MI][4].forEach(([id,l])=>{const v=prompt(l.replace(' *',''),x[id]||'');if(v!==null)x[id]=v.trim()});save();audit('Edit master',k+': '+x.name);render()};
V['Items & Masters']=()=>{const [k,lab,one,kind,f]=MT[MI],rows=K(k).map((x,i)=>[x,i]).filter(([x])=>!kind||kindOk(x,kind));
return `<div class="pagehead" style="display:block"><h1><span style="border-left:4px solid #522295;padding-left:10px">Items & Master Data</span></h1><p class="muted" style="margin:6px 0 0">Manage all master records used across Purchase, Sales, and Lorry Freight modules.</p></div><div class="mt">${MT.map((t,i)=>`<button class="${i===MI?'on':''}" onclick="mTab(${i})">${t[1]}</button>`).join('')}</div>
<div class="card"><h2 style="text-align:center">Add ${one}</h2><div class="formgrid" style="grid-template-columns:2fr 1fr auto;align-items:end">${f.map(([id,l,ph])=>field(l,`<input id="mf_${id}" placeholder="${ph}" value="${id==='unit'?'kg':''}">`)).join('')}${f.length<3?'<div></div>':''}<div class="field"><button onclick="mAdd()">Add ${k==='items'?'Item':'Entry'}</button></div></div></div>
<div class="card" style="margin-top:14px"><div class="pagehead" style="margin:0"><h2 style="margin:0">${lab} List</h2><button onclick="render()">↻ Refresh</button></div>${tbl(['#',...f.map(x=>x[1].replace(' *','')),'Actions'],rows.map(([x,i],n)=>[n+1,...f.map(([id])=>'<b>'+esc(x[id]||'')+'</b>'),`<button class="secondary" onclick="mEdit('${k}',${i})">Edit</button>`]))}</div>`};
/* ---------- Reports (tabs + purchase columns) ---------- */
const RTS=['Purchase Bills','Sales Bills','Lorry Freight','Unused LF','LF Linkage','Sales Line Items','Purchase + LF','Sales + LF','Monthly Statement','Pass Number Audit','Weighment Linkage'];
const _rep=window.reports;
window.reports=function(){let body='';if(RT==='Purchase Bills')body=`<table><tr>${['Serial','Date','Bill No.','Gate Pass','Category','Party','City','Vehicle','Item','Qty (KG)','Shortage','Moisture%','Rate','Broker','Freight','Other Exp.','TDS (₹)','Location','Bill Wt.','Bill Amt.','Status'].map(h=>`<th class="nw">${h}</th>`).join('')}</tr>${db.purchases.map(x=>`<tr><td class="nw"><b>${esc(x.serial)}</b></td><td class="nw">${esc(x.date)}</td><td><b>${esc(x.billno)}</b></td><td style="color:#522295">${esc(x.gate)}</td><td>${esc(x.category)}</td><td>${esc(x.party)}</td><td>${esc(x.city||'')}</td><td>${esc(x.vehicle||'')}</td><td>${esc(x.item)}</td><td>${n0(x.weight)}</td><td class="neg">${x.shortage?n0(x.shortage):'—'}</td><td>${x.moisture||0}%</td><td>₹${x.rate}</td><td>${esc(x.broker||'DIRECT')}</td><td>${inr(x.freight)}</td><td>${inr(x.expenses)}</td><td style="color:#9a5b1a">${x.tds?inr(x.tds):'—'}</td><td>${esc(x.location||'')}</td><td>${n0(x.net||x.weight)}</td><td><b>${inr(x.amount)}</b></td><td><span class="pill2">${esc((x.status||'').toLowerCase())}</span></td></tr>`).join('')}</table>`;
else if(RT==='Sales Bills')body=`<table><tr>${['Serial','Date','Invoice / Out Pass','Branch','Customer','Weight (KG)','Amount','Status'].map(h=>`<th>${h}</th>`).join('')}</tr>${db.sales.map(x=>`<tr><td><b>${esc(x.serial)}</b></td><td>${esc(x.date)}</td><td>${esc(x.billno)}</td><td>${esc(x.branch||'')}</td><td>${esc(x.party)}</td><td>${n0(x.weight)}</td><td>${inr(x.amount)}</td><td><span class="pill2">${esc((x.status||'').toLowerCase())}</span></td></tr>`).join('')}</table>`;
else if(RT==='Monthly Statement'){const m={};db.purchases.forEach(x=>{const k=(x.date||'').slice(0,7);(m[k]=m[k]||{p:0,s:0}).p+=+x.amount||0});db.sales.forEach(x=>{const k=(x.date||'').slice(0,7);(m[k]=m[k]||{p:0,s:0}).s+=+x.amount||0});body=tbl(['Month','Purchase','Sales','Difference'],Object.keys(m).sort().map(k=>[k,inr(m[k].p),inr(m[k].s),inr(m[k].s-m[k].p)]))}
else body=window.repX?window.repX(RT):'<p class="muted">No data.</p>';
return `<div class="pagehead"><h1><span style="border-left:4px solid #522295;padding-left:10px">Reports</span></h1></div><div class="rtab">${RTS.map(t=>`<button class="${t===RT?'on':''}" onclick="RT='${t}';render()">${({'Purchase Bills':'📦','Sales Bills':'🧾','Lorry Freight':'🚚','Sales Line Items':'📋','Purchase + LF':'🔗','Sales + LF':'🔗','Monthly Statement':'📅','Pass Number Audit':'🔍','Weighment Linkage':'⚖'})[t]||''} ${t}</button>`).join('')}</div><div class="card" style="margin-top:14px"><div class="pagehead" style="margin:0"><h2 style="margin:0">All ${RT}</h2><div class="actions" style="margin:0"><button class="secondary" onclick="render()">↻ Refresh</button><button class="secondary" onclick="exportTable('${RT==='Sales Bills'?'sales':'purchases'}')">⬇ CSV</button></div></div><div class="hbar"><button onclick="Q('hs').scrollBy(-300,0)">◀</button><button onclick="Q('hs').scrollBy(300,0)">▶</button></div><div class="hs" id="hs">${body}</div></div>`};
V['Reports']=()=>window.reports();
})();
;
/* ===== V7: design polish + Sales, Branches, Payment Advice, Reports tabs to match screenshots ===== */
(()=>{
const st=document.createElement('style');st.textContent=`
body{background:#edebf2}
header{background:linear-gradient(90deg,#261042,#341857 60%,#3b1b62);box-shadow:0 2px 10px rgba(0,0,0,.18)}
.userbar .danger{background:#e5382d;color:#fff}.userbar button{padding:6px 12px}
.card{border-radius:18px;border:1px solid #ddd9e8;box-shadow:0 6px 22px rgba(52,24,87,.09)}
.pagehead h1{border-left:5px solid #522295;padding-left:12px;font-size:24px;color:#291247}.pagehead h1 span[style*="border-left"]{border:0!important;padding:0!important}
h2{color:#291247}
th{background:#ece7f7;color:#452e67;font-size:11px;letter-spacing:.6px;border-bottom:3px solid #c9bce9}
td{border-bottom:1px solid #e6e4ee}tr:nth-child(even) td{background:#f9f8fc}tr:hover td{background:#f2f0f9}
button{box-shadow:0 3px 8px rgba(82,34,149,.28);transition:.15s}button:hover{filter:brightness(1.07)}button.secondary,.addb,button.danger,.hbar button,.mt button,.rtab button{box-shadow:none}
input:focus,select:focus,textarea:focus{outline:none;border-color:#522295;box-shadow:0 0 0 3px rgba(82,34,149,.16)}
input,select,textarea{border-radius:10px;border-color:#d9d4e5}.field label{color:#61507b}
.sec,.section{font-size:12px;letter-spacing:.7px}
.topf{display:flex;gap:28px;align-items:center;background:#efeafa;border:2px solid #aa93d8;border-radius:12px;padding:14px 22px;flex-wrap:wrap}.topf small{display:block;color:#61507b;font-weight:800;font-size:11px;letter-spacing:.5px;margin-bottom:4px}.topf b{font-size:21px;color:#291247}.topf b.u{color:#5b2bd0}.topf select{min-width:190px}
.sum{background:#efeafa;border-radius:12px;padding:16px 22px;margin-top:14px}.sum div{display:flex;justify-content:space-between;padding:6px 0;color:#5a506a}.sum .gt{border-top:2px solid #9174cf;border-bottom:2px solid #9174cf;font-size:19px;font-weight:800;color:#291247;margin:6px 0;padding:10px 0}
.xb{background:#fde8e7!important;color:#b42318!important;padding:9px 12px}
.outl{background:#fff!important;color:#341857!important;border:1.5px solid #341857!important;box-shadow:none!important;padding:6px 14px}
.catb{color:#2b4bd6;font-weight:800}.cats{display:block;color:#7d8f84;font-size:11px}.cats.u{color:#6b3fd1}
.sb td{vertical-align:middle;text-align:center}.sb th{text-align:center}
`;document.head.appendChild(st);
const inr=n=>'₹'+(+n||0).toLocaleString('en-IN',{maximumFractionDigits:2}),n0=n=>(+n||0).toLocaleString('en-IN'),K=k=>db[k]=db[k]||[],kok=(x,k)=>!x.kind||x.kind===k;
const mt=n=>{const v=(+n||0)/1000;return (Math.round(v*100)/100)+' MT'};
const apv=a=>a==='Rejected'?'<span class="apv r">✖ Rejected</span>':a==='Approved'?'<span class="apv g">✔ Approved</span>':a==='Pending'?'<span class="apv">⏳ Pending</span>':'<span class="apv">⏳ Not submitted</span>';
const num=(a,k,re)=>Math.max(0,...a.map(x=>+String(x[k]||'').replace(re||/\D/g,'')||0));
/* ---------- SALES ---------- */
window.SO=[''];window.BK=[{ref:'',total:''}];
const lj=(i,k,t,l,w)=>`<input data-i="${i}" data-k="${k}" ${t?'type="number" step=".01" ':''}value="${esc(l[k]??'')}" oninput="slIn(this)" style="min-width:${w||70}px">`;
window.sRows=()=>SL.map((l,i)=>`<tr><td style="color:#896fbb">${i+1}</td><td><input data-i="${i}" data-k="item" list="dl_li" placeholder="Select from master…" value="${esc(l.item||'')}" oninput="slIn(this)" style="min-width:150px"><br><button type="button" class="addb" style="margin-top:4px;padding:2px 10px" onclick="lineAdd('items',${i},'item')">+ Item</button></td><td>${lj(i,'batch',0,l)}</td><td>${lj(i,'kgs',1,l)}</td><td>${lj(i,'rate',1,l)}</td><td>${lj(i,'qty',1,l)}</td><td><input data-i="${i}" data-k="loc" list="dl_ll" placeholder="From master…" value="${esc(l.loc||'')}" oninput="slIn(this)" style="min-width:130px"><br><button type="button" class="addb" style="margin-top:4px;padding:2px 10px" onclick="lineAdd('locations',${i},'loc')">+ Location</button></td><td>${lj(i,'tax',1,l,60)}</td><td id="ta${i}" style="color:#341857;font-weight:700"></td><td id="lt${i}" style="color:#341857;font-weight:700"></td><td><button class="xb" onclick="slDel(${i})">✕</button></td></tr>`).join('');
window.slAdd=()=>{SL.push({});Q('slines').innerHTML=sRows();slCalc()};
window.slDel=i=>{if(SL.length>1)SL.splice(i,1);Q('slines').innerHTML=sRows();slCalc()};
window.lineAdd=(key,i,f)=>{const v=((SL[i][f]||'').trim())||(prompt('Name:')||'').trim();if(!v)return;if(!K(key).some(x=>x.name===v))K(key).push(key==='items'?{name:v,unit:'kg',kind:'sales'}:{name:v});save();SL[i][f]=v;Q('slines').innerHTML=sRows();slCalc();Q('dl_li').innerHTML=dl('items','sales');Q('dl_ll').innerHTML=dl('locations')};
const dl=(k,kind)=>K(k).filter(x=>!kind||kok(x,kind)).map(x=>`<option value="${esc(x.name)}">`).join('');
window.soRender=()=>{Q('soBox').innerHTML=SO.map((v,i)=>`<div class="inl" style="margin-bottom:8px"><input value="${esc(v)}" placeholder="e.g. SO-001" oninput="SO[${i}]=this.value" style="max-width:520px"><button class="xb" onclick="SO.splice(${i},1);if(!SO.length)SO=[''];soRender()">✕</button></div>`).join('')};
window.bkRender=()=>{Q('bkBox').innerHTML=BK.map((b,i)=>`<div class="inl" style="margin-bottom:8px"><input style="flex:1" placeholder="Books Bill Ref" value="${esc(b.ref||'')}" oninput="BK[${i}].ref=this.value"><input style="width:300px" type="number" placeholder="Books Bill Total" value="${esc(b.total||'')}" oninput="BK[${i}].total=this.value"><button class="xb" onclick="BK.splice(${i},1);if(!BK.length)BK=[{ref:'',total:''}];bkRender()">✕</button></div>`).join('')};
window.cChk=()=>{const v=val('scust').trim(),r=K('parties').find(x=>x.name===v&&kok(x,'sales')),e=Q('f_scust');e.textContent=v?(r?'✓ Found in master':'✗ Not in master — click Add'):'';e.className='fnd'+(v&&!r?' no':'');Q('scity').value=r?(r.city||''):''};
window.cAdd=()=>{const v=(val('scust')||'').trim()||(prompt('Customer name:')||'').trim();if(!v)return;if(!K('parties').some(x=>x.name===v)){K('parties').push({name:v,city:(prompt('City / Place:')||'').trim().toUpperCase(),kind:'sales'});save();audit('Add master','customer: '+v)}Q('scust').value=v;Q('dl_scust').innerHTML=dl('parties','sales');cChk()};
window.sNums=()=>{const nm=val('sbr'),b=K('branches').find(x=>x.name===nm),code=b?.code||'';Q('sser').value='SB-'+String(num(db.sales,'serial')+1).padStart(5,'0');Q('sinv').value=(code?code+'-S-':'S-')+String(Math.max(db.sales.filter(x=>x.branch===nm).length,num(db.sales.filter(x=>x.branch===nm),'invoice'))+1).padStart(5,'0');Q('sunit').value='US-'+String(num(db.sales,'unitNo')+1).padStart(4,'0');['sser','sinv','sunit'].forEach(k=>Q(k+'T').textContent=Q(k).value)};
window.sLoad=()=>{const v=val('sveh').trim().toUpperCase(),a=K('slips').filter(s=>(!v||String(s.vehicle).toUpperCase()===v)&&((db.wbf||[]).find(b=>b.wbf===s.id)?.remaining??1)>0);Q('sslip').innerHTML='<option value="">— Select Slip —</option>'+(a.length?a.map(s=>`<option value="${esc(s.id)}">${esc(s.id)} · ${esc(s.vehicle)} · ${n0(s.weight)} KG</option>`).join(''):`<option disabled>No available slips for ${esc(v)}</option>`)};
window.slLoad=window.sLoad;
function salesPage2(){const r=editingBill?.type==='sales'?db.sales.find(x=>x.id===editingBill.id)||{}:{},g=(k,d)=>r[k]??d,I=(id,v,t,ex)=>`<input id="${id}" ${t?'type="'+t+'" ':''}value="${esc(v)}" ${ex||''}>`;
return `<div class="card"><h2 style="text-align:center">${r.id?'Edit':'New'} Sales Bill</h2>
<div class="topf"><div><small>BRANCH</small><select id="sbr" onchange="sNums()">${K('branches').map(b=>`<option value="${esc(b.name)}"${b.name===g('branch','')?' selected':''}>${esc(b.name)}${b.code?' ('+esc(b.code)+')':''}</option>`).join('')}</select></div><div><small>SALES SERIAL</small><b id="sserT">${esc(g('serial',''))}</b><input type="hidden" id="sser" value="${esc(g('serial',''))}"></div><div><small>NEXT INVOICE NO.</small><b id="sinvT">${esc(g('invoice',''))}</b><input type="hidden" id="sinv" value="${esc(g('invoice',''))}"></div><div><small>UNIT SERIAL</small><b class="u" id="sunitT">${esc(g('unitNo',''))}</b><input type="hidden" id="sunit" value="${esc(g('unitNo',''))}"></div><button onclick="sNums()">↻ Refresh</button></div>
<div class="sec">Bill Information</div><div class="formgrid">${field('Bill Date *',I('sdate',g('date',today()),'date'))}${field('Sales Type *',`<select id="stype"><option value="">— Select —</option>${['Books','Ledger','Books + Ledger'].map(x=>`<option${x===g('stype','')?' selected':''}>${x}</option>`).join('')}</select>`)}${field('Category',`<select id="scat"><option value="">— None —</option>${['Paddy','Rice','Broken Rice','By Product','Other'].map(x=>`<option${x===g('category','')?' selected':''}>${x}</option>`).join('')}</select>`)}${field('Out Pass Number ★',I('sout',g('billno',''),'','placeholder="OP-XXXX"'))}${field('PO Number',I('spo',g('po',''),'','placeholder="Customer PO reference"'))}${field('Status',`<select id="sstat">${['Draft','Confirmed','Cancelled'].map(x=>`<option${x===g('status','Draft')?' selected':''}>${x}</option>`).join('')}</select>`)}</div>
<div class="sec">Sales Order Numbers</div><div id="soBox"></div><button type="button" class="addb" onclick="SO.push('');soRender()">+ Add Sales Order No.</button><input type="hidden" id="sso">
<div class="sec">Customer <i>(must be from Master Data)</i></div><div class="formgrid">${field('Customer Name *',`<div class="inl"><input id="scust" list="dl_scust" placeholder="Select from master…" value="${esc(g('party',''))}" oninput="cChk()" autocomplete="off"><button type="button" class="addb" onclick="cAdd()">+<br>Add</button></div><small class="fnd" id="f_scust"></small><datalist id="dl_scust">${dl('parties','sales')}</datalist>`)}${field('Customer City',I('scity',g('city',''),'','class="readonly" readonly placeholder="Auto-filled"'))}${field('Vehicle Number',`<div class="inl"><input id="sveh" list="dl_sveh" placeholder="Select vehicle master" value="${esc(g('vehicle',''))}" autocomplete="off"><button type="button" class="addb" onclick="addM('vehicles','sveh')">+<br>Vehicle</button></div><datalist id="dl_sveh">${dl('vehicles')}</datalist>`)}${field('Total Weight (MT) (auto)',I('swt','0.000','','class="readonly" readonly')+'<small class="muted" style="color:#522295">Auto: Σ Kgs/Unit × Qty — enter Kgs/Unit on line items</small>')}</div><input type="hidden" id="sterm" value="${esc(g('terms',''))}">
<div class="sec">Line Items <i>(items must be from Master Data)</i></div><datalist id="dl_li">${dl('items','sales')}</datalist><datalist id="dl_ll">${dl('locations')}</datalist><div class="tablewrap"><table><tr><th>#</th><th>Item *</th><th>Batch No.</th><th>Kgs/Unit</th><th>Rate (₹) *</th><th>Qty *</th><th>Loading Location</th><th>Tax %</th><th>Tax Amt</th><th>Line Total</th><th></th></tr><tbody id="slines">${sRows()}</tbody></table></div><div class="actions"><button type="button" onclick="slAdd()">+ Add Item</button></div>
<div class="sec">Charges & Summary</div><div class="formgrid" style="grid-template-columns:1fr 1fr 2fr">${field('Less Lorry Freight (₹)',I('sfr',g('freight',0),'number','oninput="slCalc()"'))}${field('Less Discount (₹)',I('sdi',g('discount',0),'number','oninput="slCalc()"'))}<div></div></div>
<div class="field" style="margin-top:12px"><label>Books Bill References</label><div id="bkBox"></div><button type="button" class="addb" onclick="BK.push({ref:'',total:''});bkRender()">+ Add Books Bill</button><input type="hidden" id="sbr2"><input type="hidden" id="sbt"></div>
<div class="formgrid" style="grid-template-columns:1fr 1fr 2fr;margin-top:12px">${field('Round Off (₹)',I('sro',g('roundoff',0),'number','oninput="slCalc()"'))}<div class="field"><label><input type="checkbox" id="stdc" ${g('tds',0)>0?'checked':''} onchange="Q('std').disabled=!this.checked;if(!this.checked)Q('std').value=0;slCalc()" style="width:auto;margin-right:6px">TDS</label>${I('std',g('tds',0),'number',(g('tds',0)>0?'':'disabled ')+'oninput="slCalc()"')}</div><div></div></div>
<div class="sum">${[['Item Subtotal','t1'],['Total Tax','t2'],['Less Lorry Freight','t3'],['Less Discount','t4'],['Round Off','t5'],['TDS','t6']].map(x=>`<div><span>${x[0]}</span><span id="${x[1]}">₹0</span></div>`).join('')}<div class="gt"><span>Grand Total</span><span id="t7">₹0</span></div><div class="gt" style="border-top:0"><span>Invoice Total</span><span id="t8">₹0</span></div></div>
<div class="sec">⚖ Weigh Bridge</div><div class="field"><label>Weigh Bridge Slip <b style="color:#b42318">(required to confirm)</b></label><div class="inl"><select id="sslip" style="flex:1"><option value="">— Select Slip —</option>${K('slips').map(x=>`<option value="${esc(x.id)}"${x.id===r.slip?' selected':''}>${esc(x.id)} · ${esc(x.vehicle)} · ${n0(x.weight)} KG</option>`).join('')}</select><button type="button" class="addb" onclick="sLoad()">🔄 Load for Vehicle</button><button type="button" class="addb" onclick="section='Weigh Bridge';render()">⚖ <u>New Slip</u></button></div><small class="muted">Select vehicle above, then Load — or open Weigh Bridge to create a new slip.</small></div>
<div class="field" style="margin-top:12px"><label>Notes</label><textarea id="snotes" placeholder="Optional remarks">${esc(g('notes',''))}</textarea></div><div class="actions"><button onclick="saveSales()">Save Sales Bill</button><button class="secondary" onclick="render()">Clear</button></div></div>
<div class="card" style="margin-top:16px"><div class="pagehead" style="margin:0"><h2 style="margin:0">Recent Sales Bills</h2><button class="secondary" onclick="render()">↻ Refresh</button></div><div class="hbar"><button onclick="Q('hs').scrollBy(-300,0)">◀</button><button onclick="Q('hs').scrollBy(300,0)">▶</button></div><div class="hs" id="hs">${sbTable(db.sales.slice(0,50))}</div></div>`}
function sbTable(a){if(!a.length)return '<p class="muted">No records yet.</p>';return `<table class="sb"><tr>${['Serial','Date','Invoice No.','Branch','Out Pass','SO Numbers','Type','Category','Customer','Vehicle','Weight MT','Total','Status','Approval','Created By','Actions'].map(h=>`<th class="nw">${h}</th>`).join('')}</tr>${a.map(x=>`<tr><td class="nw"><b>${esc(x.serial)}</b></td><td class="nw">${esc(x.date)}</td><td class="nw"><b>${esc(x.invoice||'—')}</b></td><td>${esc(x.branch||'')}</td><td style="color:#522295;font-weight:700">${esc(x.billno||'')}</td><td>${esc(x.orders||'')}</td><td>${esc(x.stype||'')}</td><td><span class="catb">${esc(x.category||'')}</span><span class="cats">Cat#${esc(String(x.catNo||'').padStart(4,'0'))}</span><span class="cats u">Unit#${esc(String(x.unitNo||'').replace(/\D/g,'').padStart(4,'0'))}</span></td><td>${esc(x.party)}${x.city?' - '+esc(x.city):''}<br><small style="color:#896fbb">${esc(x.city||'')}</small></td><td>${esc(x.vehicle||'—')}</td><td>${mt(x.weight)}</td><td><b>${inr(x.amount)}</b></td><td><span class="pill2">${esc((x.status||'').toLowerCase())}</span></td><td>${apv(x.approval)}</td><td class="muted">${esc(x.by||'Sales')}</td><td class="nw"><button class="secondary" onclick="editBill('sales',${x.id})">✎</button> <button class="danger" onclick="deleteBill('sales',${x.id})">🗑</button></td></tr>`).join('')}</table>`}
V['Sales']=()=>{const r=editingBill?.type==='sales'?db.sales.find(x=>x.id===editingBill.id)||{}:null;if(!r){SL=[{}];SO=[''];BK=[{ref:'',total:''}]}else{SO=(r.orders||'').split(',').map(s=>s.trim()).filter(Boolean);if(!SO.length)SO=[''];BK=r.books&&r.books.length?JSON.parse(JSON.stringify(r.books)):[{ref:r.booksRef||'',total:r.booksTotal||''}]}setTimeout(()=>{soRender();bkRender();slCalc();cChk();if(!r)sNums()},0);return salesPage2()};
const _ss7=window.saveSales;window.saveSales=function(){Q('sso').value=SO.map(s=>s.trim()).filter(Boolean).join(', ');Q('sbr2').value=BK.map(b=>b.ref).filter(Boolean).join(', ');Q('sbt').value=BK.reduce((n,b)=>n+(+b.total||0),0)||'';
if(!K('parties').some(x=>x.name===val('scust').trim())||SL.some(l=>!K('items').some(x=>x.name===(l.item||'').trim()))){alert('Customer and Items must be selected from Master Data (use the Add buttons).');return}
if(val('sstat')==='Confirmed'&&!val('sslip')){alert('Weigh bridge slip is required to confirm. Select a slip or set Status to Draft.');return}
const ser=val('sser'),inv=val('sinv'),un=val('sunit'),bk=JSON.parse(JSON.stringify(BK)),old=editingBill?.type==='sales'?db.sales.find(x=>x.id===editingBill.id):null,n=db.sales.length;_ss7();
const r=old||(db.sales.length>n?db.sales[0]:null);if(r){r.invoice=r.invoice||inv;r.unitNo=r.unitNo||un;r.catNo=r.catNo||(num(db.sales,'catNo')+1);r.books=bk;r.by=r.by||old?.by||current.id;save()}};
/* ---------- BRANCHES ---------- */
const two=c=>{const m=String(c||'').match(/^(\d{4}-\d\d-\d\d)[ T]([\d:]+)/);return m?`${m[1]}<br><small class="muted">${m[2]}</small>`:esc(c||'')};
V['Branches']=()=>{const b=bEdit!=null?db.branches[bEdit]:{};return `<div class="pagehead"><h1>Branches</h1></div><div class="card"><h2 style="text-align:center">${bEdit!=null?'Edit':'Add'} Branch</h2><div class="formgrid" style="grid-template-columns:3fr 1.5fr 2fr auto;align-items:end">${field('Branch Name *',ia('bn','e.g. Main Branch',b.name))}${field('Branch Code',ia('bc','e.g. MAIN',b.code))}${field('Location',ia('bl','e.g. HQ',b.location))}<div class="field"><button onclick="addBranch()">${bEdit!=null?'Update':'Add'} Branch</button></div></div></div><div class="card" style="margin-top:16px"><div class="pagehead" style="margin:0"><h2 style="margin:0">All Branches</h2><button onclick="render()">↻ Refresh</button></div>${tbl(['#','Branch Name','Code','Location','Created','Actions'],db.branches.map((x,i)=>[`<span style="color:#896fbb">${i+1}</span>`,`<b>${esc(x.name)}</b>`,esc(x.code),esc(x.location),two(x.created),`<button class="secondary" onclick="editBranch(${i})">▬ Edit</button>`]))}</div>`};
/* ---------- PAYMENT ADVICE ---------- */
V['Payment Advice']=()=>{const used=new Set(db.advices.flatMap(a=>a.bills)),L=PV?db.purchases.filter(x=>x.party===PV&&!used.has(x.id)&&x.wb!=='Pending'):[];
return `<div class="pagehead"><h1>💳 Payment Advice</h1></div><div class="card"><h2 style="text-align:center;font-size:16px">Generate Payment Advice — single or multiple bills of one vendor</h2><div class="formgrid" style="grid-template-columns:1.2fr 1.2fr 1.5fr 1.5fr 1.5fr">${field('Vendor *',sel('pv',K('parties').filter(x=>kok(x,'purchase')).map(x=>x.name),PV,'— Select vendor —','onchange="PV=this.value;render()"'))}${field('Advice Date',ia('pdate','',today(),'',RO))}${field('Other Deductions (₹)',ia('pded','','0','number','oninput="payCalc()"'))}${field('Draft Commission (₹)',ia('pcom','','0','number','oninput="payCalc()"'))}${field('Notes',ia('pnotes','Optional'))}</div>
${PV?tbl(['<input type="checkbox" onclick="document.querySelectorAll(\'.pb\').forEach(c=>c.checked=this.checked);payCalc()">','Serial','Bill Date','Bill No.','Gate Entry No.','Net Weight (KG)','Rate','Lorry Freight','Bill Amount','Status'],L.map(x=>[`<input type="checkbox" class="pb" value="${x.id}" onclick="payCalc()">`,`<b>${esc(x.serial)}</b>`,esc(x.date),`<b>${esc(x.billno)}</b>`,esc(x.gate),n0(x.net||x.weight),'₹'+x.rate,inr(x.freight),`<b>${inr(x.amount)}</b>`,`<span class="pill2">${esc((x.status||'').toLowerCase())}</span>`])):'<p class="muted">Select a vendor to list bills without a payment advice.</p>'}
<p>Selected: <b id="pn">0</b> bill(s) &nbsp; Bills total: <b id="pt">₹0</b> &nbsp; Net payable after deductions: <b id="pnet">₹0</b></p><div class="actions"><button onclick="genAdvice()">🧾 Generate & Print Payment Advice</button></div></div>
<div class="card" style="margin-top:16px"><div class="pagehead" style="margin:0"><h2 style="margin:0">Payment Advices</h2><button class="outl" onclick="render()">↻ Refresh</button></div>${tbl(['Advice No.','Date','Vendor','Bills','Bills Total','Other Ded.','Draft Comm.','Net Payable','Prepared By','Actions'],db.advices.map(a=>{const f=db.purchases.find(p=>p.id===a.bills[0]);return [`<b>${esc(a.id)}</b>`,esc(a.date),esc(a.vendor),`${esc(f?.billno||'')} (${a.bills.length})`,inr(a.total),inr(a.ded),inr(a.comm),`<b style="color:#341857">${inr(a.net)}</b>`,`${esc(a.by||'Office')}<br><small class="muted">${esc(a.at||'')}</small>`,`<button class="outl" onclick="printAdvice('${a.id}')">🖨 Print</button>`]}))}</div>`};
const _ga=window.genAdvice;window.genAdvice=function(){const n=db.advices.length;_ga();const a=db.advices[0];if(db.advices.length>n&&a&&!a.by){a.by=current.id;a.at=new Date().toLocaleString('en-IN',{day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'});save();render()}};
/* ---------- REPORT TABS ---------- */
window.repX=t=>{const W=K('wbf'),P=db.purchases,S=db.sales,wb=id=>W.find(x=>x.wbf===id)||{};
if(t==='Lorry Freight')return tbl(['CSN','Date','WBF No.','Type','Vehicle','Material','Net (KG)','Freight','Pay Mode','Status'],W.map(x=>[esc(x.csn),esc(x.date),esc(x.wbf),esc(x.type),esc(x.vehicle),esc(x.material),n0(x.net),inr(x.freight),esc(x.payMode||''),esc(x.status||'')]));
if(t==='Unused LF')return tbl(['CSN','Date','WBF No.','Vehicle','Net (KG)','Remaining (KG)','Freight'],W.filter(x=>x.remaining>0).map(x=>[esc(x.csn),esc(x.date),esc(x.wbf),esc(x.vehicle),n0(x.net),n0(x.remaining),inr(x.freight)]));
if(t==='LF Linkage')return tbl(['Bill Type','Serial','Bill No.','Slip (WBF)','Vehicle','Bill Wt.','Bill Freight','WBF Freight'],[...P.filter(x=>x.slip).map(x=>['Purchase',x]),...S.filter(x=>x.slip).map(x=>['Sales',x])].map(([k,x])=>[k,esc(x.serial),esc(x.billno),esc(x.slip),esc(x.vehicle||wb(x.slip).vehicle||''),n0(x.net||x.weight),inr(x.freight),inr(wb(x.slip).freight)]));
if(t==='Sales Line Items')return tbl(['Serial','Date','Customer','Item','Batch','Kgs/Unit','Rate','Qty','Location','Tax %','Line Total'],S.flatMap(x=>(x.lines||[]).map(l=>[esc(x.serial),esc(x.date),esc(x.party),esc(l.item),esc(l.batch||''),l.kgs||'',l.rate||'',l.qty||'',esc(l.loc||''),l.tax||0,inr((+l.qty||0)*(+l.rate||0)*(1+(+l.tax||0)/100))])));
if(t==='Purchase + LF')return tbl(['Serial','Date','Party','Vehicle','Bill Amount','Bill Freight','WBF Freight','Difference'],P.map(x=>[esc(x.serial),esc(x.date),esc(x.party),esc(x.vehicle||''),inr(x.amount),inr(x.freight),x.slip?inr(wb(x.slip).freight):'—',x.slip?inr((+x.freight||0)-(+wb(x.slip).freight||0)):'—']));
if(t==='Sales + LF')return tbl(['Serial','Date','Customer','Vehicle','Invoice Total','Bill Freight','WBF Freight','Difference'],S.map(x=>[esc(x.serial),esc(x.date),esc(x.party),esc(x.vehicle||''),inr(x.amount),inr(x.freight),x.slip?inr(wb(x.slip).freight):'—',x.slip?inr((+x.freight||0)-(+wb(x.slip).freight||0)):'—']));
if(t==='Pass Number Audit'){const a=[...P.map(x=>['Purchase Gate Pass',x.gate,x.serial,x.date]),...S.map(x=>['Sales Out Pass',x.billno,x.serial,x.date]),...W.map(x=>['WBF Out Pass',x.outPass,x.csn,x.date]),...W.map(x=>['WBF Gate Pass',x.gatePass,x.csn,x.date])].filter(r=>r[1]),c={};a.forEach(r=>c[r[0]+'|'+r[1]]=(c[r[0]+'|'+r[1]]||0)+1);return tbl(['Source','Pass Number','Reference','Date','Check'],a.map(r=>[r[0],`<b>${esc(r[1])}</b>`,esc(r[2]),esc(r[3]),c[r[0]+'|'+r[1]]>1?'<span class="apv r">Duplicate</span>':'<span class="apv g">OK</span>']))}
if(t==='Weighment Linkage')return tbl(['WBF No.','Date','Vehicle','Net (KG)','Used (KG)','Remaining (KG)','Linked Bills'],W.map(x=>[esc(x.wbf),esc(x.date),esc(x.vehicle),n0(x.net),n0((x.net||0)-(x.remaining||0)),n0(x.remaining),esc([...P,...S].filter(b=>b.slip===x.wbf).map(b=>b.serial).join(', ')||'—')]));
return '<p class="muted">No data.</p>'};
})();
;
/* ===== V8/V9: Inter font, wine & gold style, scroll bars ===== */
(()=>{const st=document.createElement('style');st.textContent=`@font-face{font-family:'InterE';font-weight:400;font-style:normal;src:url(data:font/woff;base64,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) format('woff')}
@font-face{font-family:'InterE';font-weight:600;font-style:normal;src:url(data:font/woff;base64,d09GRk9UVE8AAE2EAAwAAAAAnwAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAABDRkYgAAAELAAAO0IAAG4ilAipnkdERUYAAD9wAAAAUwAAAGoH2ggdR1BPUwAAP8QAAArwAAAm3DmcGzdHU1VCAABKtAAAAKYAAAC6PrQ8zE9TLzIAAAF8AAAAVQAAAGBxexa0Y21hcAAAApQAAAGCAAACBPEEkP5oZWFkAAABHAAAADYAAAA2L1LKrWhoZWEAAAFUAAAAIAAAACQPVwa8aG10eAAAS1wAAAImAAADsE2CaJhtYXhwAAABdAAAAAYAAAAGAOxQAG5hbWUAAAHUAAAAvQAAAXQbBDTNcG9zdAAABBgAAAATAAAAIP64AK0AAQAAAAQAANXfVbRfDzz1AAMIAAAAAADhgFONAAAAAOckLBP/lP4gCAAH9QAAAAMAAgAAAAAAAHicY2BkYGA/8E+IgYFD8/+U/1M4GBiAIijgDQCF5QYlAABQAADsAAB4nGNgYbViimBgZWBgNWY5y8DAMAtCM51lWMs0H0gzsDMzgCiWBgYGECuJAQqCgn2DGQ4wKCgJsR/4J8TAwH6A8R1QmBEkxxLHeglIKTBwAACAHw2rAAAAeJyNjc0OwXAQxH/UR1w8gcP/BSq+KpGecHIgouLgJjRU6iPFgSf0VGK0PRCJyGays7Ozs0CRORaZXAkYCwnPUNGU8CxlwpRbjLilPPfmydPmnvKC9Ad9Dhy5EhGwZsMZQ4MadTkNUym++oC9Nr5cRlmRbraalrG7y0V9Iy3i9OH01HfK7WkXsmKieS13yEL7FlX9eZUrNdCVLd3R9zpNwaEjuLryGAruW7b9lT2L9ZOUg1zmz/QfiU/XgTPuAAAAeJxt0UdPlVEQh/EfiL0DKijge6+KXbEr9t57A3vvvS35DMSFGzca7AX7gmjU2DX2XrnXbuLGb3A9YatzcmaSMzNn8n8G6agVbnbwaTUxI+1PiAWahZcmehqkzCmpKDvKjfKjeFQYVcXKY3vjmalUqIsUKXZAZZQV5UR5/+QnqLFkRfJgOPuS+xNXE6WJkuqqMK0gJIrd8N7/7KdDrjhjp88qXHbMcS88cM0l150LfTfddd89R1SG3+proJHGMmUFFS201kae/DAl0lEnnXXRVTe99NZHX/2dcNFJzz3z1QDDjTTaGBNNMtkUM80y2xxzzbfEUssst9IqG2y0yWbbApXzTnvil8N22eOs3S4ENd+88sZtT7303WuPffTJF2u8c8sPH7x1R0K1pKMy1FYnsE5XVz0NA/OmgX1zreTI1dJvbbXXQaG4mIfa6a5H2EuRfrZbYbCBYUdDA8khhhllnPGB+ljTTDfDVDvMs9Aii5Uq8cgCa62z3mpbjbDlL1rubB4AAHicY2BmAIN/WxnWMmABADbBAmQAeJzVfQl8TdcW975udmxTSo5rvIgxYggRYgwJiXkmZomQhBgiMhrbtIaqTalqDTVWq2qmaqbRVouqqWKqqhpaJbRUrXPvutFv7XNv4gp91ff63vd9P5Iz7GGtvfbaa63/Hk5MzKMAM5lML3RISIlNqtsrdkx867GjY9Sr1noY08NNetuiTG9XQG9v1jt44PdFzRBa1KNi+1dmz5XSdSlaEJkjxSqYteDv3NbyhQ3WBJO3/WIJVo/qZoK9wEoxK6vCarEA1oS1ZG1ZVxbBBrM4lsAmshnsTbaCbWB72BF2ml1g19htdp/ZTdzkZSpn8jU1MDUzhZk6m3qbIk2xpgTTeNMk0/umr03fmq6Yfk5NiK9fv3UjujSo37rpxNiksf4pcWMTYul3Srq6TxmRFKue4samJqlLfJp6So4fr37HpsUm0DU2fviIFLomxBsFh40dMyaaromxSfFjY4wXo8cmGPnHxOfeJ0YnxSaMjo1Lyb1PclUyNCl6WKwrwbh3TxgVm+KWRE+5iSMmJI4weBkdm5xMl+FJsdHUIYq5canRoxWR0akqYUx8gvOaOjolPnH0BLqNiU+Lj4l1ZclNj04eFh+fEj/aSIhOprrik0epNiQSS3Q1BBda3yWt5NTEZCUv42pITN258kQnJY1NV2wbNwbHDf3rGwrjE9HBJzohxsf5EJ/sE+2TkhQdEzsmOmmUz9g4n6TkMcn+bcYmTjBK+TSoHxDk03tErCt/96SxI2OHpfiEpqaMGJuU7HyZq4LGk3qoO1QpJClSFcY2MraFsU2MrTexzYzNYqyqiW1lrLqJfczYtgLM18x2mdgOE6vtQQrF6jO2n7FPGJvD2AHG9ppYAGefM3awAGtsZocYa85Ya8YOczaPsTaMvctYGGPHGQs3sVMmdsLE2plZlol9Y2KdPNg5xrozdpGxS4x0ln3L2HkT62FmbzEWYWJXmOlVxn5g7LKJ9TWTGrOrjA1kbBljHzDGGYtmjNoxlJlmMlaikOk1H1aQsQKMDWHMh7FJjBUysRaMxgcbxFgkY5UZ82BsOGPFGQ0WtpKxYMa8GBvL2GuMpTAWymhwsRGMmRmLZyydsWKMBhubwFh5E0tibCRj4xmrwFglxioyVpSxNYytZTTc2FLGohhbyFgIY60YK8LY+4ytY2wVY5KxuYwlMxqfpnUF2DuMLWdsNWOejE1hbDJjUxnLYGy66hPTxgJsCWPZaqCbWSSZjcwCAQXeNdc0X/Ho7nGbD/Is7TnOc3vBYgXjCp4Rw8WqQr6FEgrNK8wKNy2cVDizSMkiMUVmF7UWfbFYu2J7vCa80Lu4Z/G5JcqU2OldxnuzVl77RLtfsmvJTEsDy55SsaU2l25UelHp78o0LjO7bGi5IuVulX9gPVDh+0rMx9Pn/cqNK6+u0qnKjarDq7WsdrZ6Qg1rjRd9Q33X+t6vOajm3Jqf+hX2S/Lb5XexVmqtq7V31/Gtc63uLv8h/tfqxdX7o/7CgFoBMxtUbHAssG7gkoaDG55vNLDR5aC0oM2NmzZe2Phhk5VNSzWNaPplswnN2zU/3iKsxcPgacEPW9Zq+U6rrq22hDQO+THUGvp763fblGjTs81nYalh58Ij23q1DW9Xqd3X7W61r9g+rf2O9o86hHfI6hjVcWXHKx1zOtXtNLjT652OdrrZ2b/zvM7XunTssq7Lxi5bus7seqmbb7dD3Yd0/6D7nR7+PRJ7mnrO7fVR7w4RloigiL4R0yPej/gs4kofU59WfQb3mdxnWZ9v+hboG9i3Z98ZfXP69eg3v19mf3P/tv3T+6/tf3FA6QFBA6YM+HFgs4HvDjw88PogbVD64NaR5SNfjqoVtTzq6pCz0QWjxwwtNfTosAkxa2LXxh6JvRUXHDc4blvcx3G7hhcbPnT49z94weSVaTqHUbauECPTvfdb+Vjt/H5pgV2Sg5fOuX6QbjQH57BbcsdaKz/N8SfJRzyqaDkKPbl2czuU3QXNMyFGfIpD92DTnVhBHMOePF/V0Bne99ZLwXoIgPXa5b9D4u6fkVhs/9RyTh49LM8Jebbz4VZSBMsuXWWIkK2OdL0ghaO9zJfeUnZ2ph/tel6K/Cz2gXpYDyROh9fQH/y99UCoAzr4aecz/5ZIMv+M4fb2YxbtTCaY5fmfXod6Av0kp8pndJ6QMFQK7VRmO9n5Nhal29OZWESG+7+KdQTUoUynMuccWPHRNkq5mfmFPFsLijzNfmP4wtmBl/4Ot9l/xizut2+0QE/JsRJ8wfEN+VSX/tMEP1MEe1DpSEVw3tME28Cef5Tgr/bdFqgKrThUQfr1kuTyTY7vwTaOcdTu1biNy6n5ucgCC7wEFm99DNSC6VBL+/45mIHQgxYIkOAJTEIlIaEi0i0GSIH1JXoik1hRSJI03UJ9ehvzqLeT+1/+lPtoe5alrey3X54Q8usDB05KcUoe6Cc7CNmub/+2pB+2QxJSickBxyBJ94NUbAktve3jYYH2QLG8h9gK0otw/UVqt6MIt0fQFVJ5jrrqAdxWUT0n8Rx11f24rZsz3Yr1SDjej/wsWjactb3Ev6P3OS9xr58kJOudIEIPgCRvortCXwwrMB5Waw+glrTod4jgzxKaQ2sJk0kGqdgQymCDN4VcwjUdqm+EgvckEP8wDgOhGZ6lIXycyqywYjGL1DtxIOFSXc3kb9UkliV5FW4ahP1JWrtsRS2KZfhAqpoayu8aSyxIGcr4NMXKaqjMTYep9i0w1XQfVppt76db4IGEDJi0HbYKfFfyeAzDajWQxIYzJLaBThJuESM/QmvoATOlgLYSqtXYgGECVkk+CC7ifOiJ3xKHZSXuxi3SkSakIwV24BbdahB0NKfe9v4xC17G0Wmr0qxcwFRvoq5L8NdO2HwdzS1QllrXRH5zQEIxIR+2P4glXxPaublZHM6thFGQtA1WG9xpP/0T/GknpKM/vI3rARPEOGzGr0t+XK6eKCOFHJw8oT3VXVwNunESJtkXwSST6kNbJ3jHbKtC3TdAwgrYKPU4IfVhuAI2OLpT9W9T51vt/tRLMMki7Ys4TKJGkeYFYiuJP1MfZGMghuAxEsoE6nO9ISljDUg1KjcrvbAPcde7htxWwaV36qrX4LYezvRHg4g59ypo6H7x71WjV4Kqhqlx2rZ5/1zFZVwVQ1Su0Xyi4nqw59+rGLKhnrutetFpq1YrWzWc2vGuy1Y9Qa0J+VxFDSvAOmgA67Sbf5es9hBWQRPLeXnE6UW7HG6pvGielyUvqpOX/VfpXhFkPW8SR73cOx1WKGI3uY25iKur3ovb2riId1WauJZGLdyHOD3DOXJtm2Gh2bYx3aJ7SFgKL0tdo0HQjjt+oVIYR1KSfAaOxKpoxRRS57kSQ6g34IYxVMKgO0ynodJBgpffXgwU8L7kg2E3vgFReIl0uZzEXfgRDWMayqNgPe7S66mhvGplmq0CidWR7hwRHdzbYKvAbR2UAazAjWfD4qsbh4PnqATdYTx75bRbSUbgtLMOs96I7i1GRufoccthxEqtYV1vWBGhOu0ZebUH+JvVM+0/65g8eo1z1f0ZlDDV6hntjAN8csfK8xWcbBR8YizkFWyTOw6eVXCt1XPMn+m6u18OS4dEKy+cbrpAriYElpn1z9OVJ4au0FTCPiHtGzkuo8KPtpB2BDRuhhbSidKy8SUJAUJedfZTEKXthW7YFPaqzu7o3kuPNbWXasU4rvfLqc/hBLn2i7YfuH7SVpbjFXoq7+jJ/dCzdd1wHzEXvqECXZ297kvKbPW451afPcA1/GqoNnvcc+azFSG6HufhdZwBMygSp+xL7LthubbU4GGJ0rRpXDsmgU+Hoa9CMEUDvb/EgZtqCVifM41DOsn5A5Vlw6ZfjkL0AeglZmL4dIyRaBZS5Vju0k6HL8lwQ85bPKHBYOw8An1FPPgNgk5jrgncbHuLO2qoobf/sRzesw2C1U5ZvKf4GM/l5Vcg4GXoLH7BPp9VvoAlhB6bk87hs9wBsFqNiHe5rP8G1n4Lq4mO4NcReJ8rwrHQdoTjp24Ungq7FcU1RuRdaw3FDldD/mHKtjegtYUibPCQ536aq8LwWjSgrlIYPjEhmiLsL0Lay07OMPyrECwswx6H4V+G5IbhV0O+kOdqQWGlMifdYgvbN7DKbFtLFqqchN2wWeqp5C7TcDdsIfMiHOUl7nkcLdCtXl6ScZpqwZkSQ6GrhJ/o8WegW8Otz5AQgl0kkrPHm+RGu5D7dyMJ1eB9RfZLMvAErD7/HxDHBCt/5y8Nz7/GXXns++fre2rKNSfo+gFWkZD/242BClb+vqEMT2Cyq3mY7IuQPEz2DykDvEx+CAtDafEb+HGsfIfXQSuvegxf2Ijln2wXZpzGHlAES4uqWJNDZT9+C6z8t05QPB4oK/6kt7H0vzKWeIcK7m39Tp5NPRItcOyjREsTGbqq83ahf2rbzPc1XoMekvDDs3XpBbLm/ysV9rfyGfnR5f8VRmoajDzhpR4zUp7c1P+KEaxm5fMtNKDzub08OJob4h2leGo2JOrbIMXwKnTzvpunms1hm4oXJXSBYRK2EeUt2BFi8TZxqtDpipz5BJa2cZhDD0PkdSwgKRainwYERCOVRlx4lg7fljeWXtogoAQGclhA/AyD5Zzol/pJkXn3rwXSWF9sgYG4hA9/OWb6MGrwXwun0wCs2DhQYAkI4l4XqN07YZw+49nt3slhHTVot4NuPiH2zunXOYSd+gn8JES6hBDhJoQ4EsIMpxCi5I26Thk0CGiIg0kEWSkw3n4UyP1Z4V39MLluW6MUCxB2i4F2EpZQfYtwDBTEcZkCK23mWOxDLLtfQglK4PcuQwtqSCMJLHQRagIWSj4N5uAIaIenqd3HJE7GMInvEME48EVvmNNJQHAUh0bRwAZIFJRQEl9oSJkEtiCoe+4lCljwHckX4h4Yi83hF+LxZxUx3KOgWv+I+LtM9xZdhfZWfMEVilJwoUflgvZIpdlzUmGq1cPmCmSDVLtmpFrgDwnTIVHCNxQzRTvDokedKC7qhqWxPJIdpB8sTTYHulGOTq4c0ZTjG5iKibpJaU1u3XlR4T9afz2rZ3q+MPS/TLGmQfFJy5BHMTeA/UcpYlWr59TniXwf89HZBfHSnQgvHVZo9/8pdrRs8vWes/8zkAGTJcRjbyPUc07eJeoXaMz+SGB5uRGx7aKGLchZwrUt0Vg2EhtH4DDRG6IHQrNoKCNwqW0Jx90qRP7GFZLutxY8ZNb7USVfUOeMsX3F14J5OYgV8IJYhSVXYuE1VQWMyfmKqwy6r0FlO1GJyNnIR2O5RKyThDVEItQYC3VGQjmBg22EFDZTjkjKEY/lE9E/EWuKJKg5DvxHQ3mBfVSOj5QKjHZxkWnl/cyZxMSXxMREuMqzHq479PEF8XHzdb1O+whIw6scjhM2eM+2kOtTbMOM4BM743u8FXoOD41qJKJ+GHEmBAoK7ADvcTxCvGbkjCYSUS4SerZCSNm5Fi6L69vt1TkepWoWO0bymLCRnUYGiZGXR3419IzA5fpITraF63seVX9ciTE2/oOK1tu35xsEF8ie2N9TYF7Yb5ihKEGaH5xGxjFFcl9J/2aIL7/54syBM0K32wUlteCPriiEnsr1GZJny2x5e57o1a53u4HtRA5/VIZ7NU0h4+yXZm8Cg7zPwTy9D9nXt+FtnANztO16nxSLtg1ay98v7bst3qLYK0miP9dSlPWWtpeIwgGcdZWGiCDYj53rdMD+AqYP4Guyzh+HUqTJu0CTJzpJNAk5g8uWTWdinzSBo1Mwjl7OE9p2iYnQCAtBvBTHIcJCPrHFfpkt5L1rO6DQO+L4Aqi+bNMHakaRmlG8mg82JN12YxpIGZ9ifI/B+G53xicYjE98bsb3/QXje/4dxuPs5/L1qXtLKsOe/29a0sx+7XlmxdybV4ssJjWvstNgYgO3Vu7KMJq5K8S9neNDjIaOz3julu5mf9HUXRn/Tlu1HQw22LP/pbl1/JU5/v9VZce4VPbxhK1bSw5DWZgJZVVj0sGPbv3auDVpn49qk3uLJvo4mxTy/G3K+ItG7fNxa5W2l4HF6pFpUbGnF1D1VSgurIxe4EnwUkFM9EJPiZWpjVXACznloypCujx68zlVYS87YvWYZmkvex9Uyz/HD356QooT8mBv2V7IdhER7fJ1dcN8OJskFeycYsFSbqLaWtzo/q3CXVrjhCGtccWfW1pbff5CWluL/zs6AAPtDy3ahyFPTtxsDcmduFldvL3C6sXo9r15T2L1d+flYvWtxb9U66cKq+ugJBQBQ+AQhMMyGIKD8rxPOqbDeH0lzNdSM/RoUp9wCcFZJ0CIS8R19dbQjfhZJCEMLHugt8BX1/LhtRv1x4JEIi0Dm0r0/G0aDBY25XC/I59rxQzCNWtIZrUlFo0Iqifa/IbFPsaq+aWojcnIFeRjKdZ22jMpcSYhlTcFcZUrwRTKd0p/wyKDuPYxvS1ewxCWU6K/CHn//lGoTYFaCwi3LAK/bBCgZFlX3vJ5AxsILwodR2Jomr0WjAR7ujdUhPk4H97EN2GRvorCyY9soykMXiahP8RJ3Uw4T2AUROHbRGOgbIpFY1qIDBVVHOS4iESdbEzkahNgvgoKwvlSevfRR82uooDeUoTDSIv2MbaUdaCGhAQaFgk3oQqEEEdhBEXrSIwR2keEi+qjP7aWTvZsI/J4e8xX9t/jS1oVMlY3+k/8bcmf5OjBX3CU7cZRxxQYbhsHw03XYZnZZibdmKumnK17IZn04ABPxGJBwViS2OggAyBQwjCqM/YGeZsOVKe3vBzyASE8oJwDIQG7QFmcQ3kvEh2cJPFXtWIGMTgZLipajiBjFfFamj3USREegb9Zn+kIcq4eNs1bPWx3ELXXxOvHOSQvgyAoswuG/kPsnIWOmAwfjxXJ2IBfU2uG702Ug4WMTMpbM8ynRNdhuf4u2ZU34U1tn74n3aLtgQj5A4jtl8Q7ygBLDOfaZHgzd9ZW9YvjIKf+GnaxKRSlDhTUkRiJUdIhyDRKhxn6EVheRsNrz2nqMeqJeuAvIY4aE3ODTBlBZWglf8YqEqkPMaE21sBgkuCglMfjm/haiAtJf1bCG9oDW1HqujkSWkORg9BB4NR9fEQdGsKeRLu5RP77NBgobMvzxu8rNH7fp7QzEociDTSyVngfhmIq3DCw0mZba8tC8LtNAyyQmKknr1ZZgg2f5MCIPlxc1HZGIHWJl5/ZczGj3cz4l/xQPe4sXc/4M56031ik/sd/Fkk80SwVSrgL99Y/K9yHf9YQBP1Wvrjg/w2+Hrn4ehxiP8GXirHd+bL/o3xhUysv/hxxsfYQCjoePlNpHUNXptlrEKepMMZEvxaabSPt9y1I8E1e5fLa1v13pNghN76yaprIhEgevzB0eT2i3FtiPTXHnCykD8doBfqGcFDXRzW4mgiTdrpSLV7vOrrCAFgM0bbOMHKK02Z8AG/hAlhg2I1sG3N0tcBBCUngI+EToV2S9t+5dgGV1cAunMCmlj3sYhCZiwFOczFEmQvyBA5GfqADvEUNipDf3fvokliligynn4aVW2Mjyt1Ytj0/4qjAxBb8M6wJjdEMq6hDb82x1VG2xR+skuynhKgfobZhW0LkTWVbRpCcR9bBkuQvhNerJKOqMM7lmhYQ64v0wbBYy9ar2KpaJAT98jNUorJW+V2AxFpC5gRyWKyCqIHkGldhXaiDE4nqAwykLg5tj77kxc5Rq3BB7nroIrVqGkd07qdDW9jqDYXgM9wEi7SbUJHgvLKb9vtOx/srlIIGlsvy5FfyopAX2x5tIkUT2a6zbCFkixOdLqsVX1dNataITE8/WNTP2BWQv6oHDaGJ5dzj0f/U1jq93V+tLbsoGTNzFWGROT+NrWqjxJOryn9VZN0Teyvcixizcc8q8uKf75pwn0/LiSM/G2/ltd2EvJk68iZUIKWXVozhsu6wATWkiFWKFM8ziYuZkmo2S5ghpNVjBckf/1L+9Qx2dWt6Pm71ovz2fQ53HMkcjknuiLK9wPVwPZ3jIXrydfTl45XWfGW0yWi1c21WVaJXMVbQF7lrjH7ZGL1JEwzFnI2zSTErw3zdh9p0PI+qLZS00O/nb4GMDBSQF0MpaCUdHcmN0M3Wk1JLnL9KIYJ4KH/oYuxQy4l0KTCF9VSvP5RT0+VI2u3TtBs2EgMhsM73WI10+iyWlejdpgcGEnCdCvFc24QzibUZzjEzRXH2B4MM9scfIoMZA2eRduxfDZxFjwdOHdfAOYNNJIrmHTBAaNtnQjLXNuAsZWvuO+WQR+zpReYniNegAMIGfr7Ewsl5f5OHU8XdmNha3OBiyzx3NnSTlRe1aIdXPgYuapHx5MrcRcZP57XLBS6fd38SuHza/fUDyz/6iFK2zPsiF7hkuEWg+hZY6oxCL1JYp2ZbyRXArxgLkyiI+5O4UsJwC4WDgRAkYQg9Db0GjYxwsCNFvI3IpVDmIQ0wCDu6UXPFLssCnWvNjWCpdvq/SVjLhgT7xX+5kvyXQUoe7/kBMLWjmxMA96B2XA35bzaEjMh1i3Y6I9+Gg4xnbDg4km+N+dCz1pj/uvv9h0Kp1ncEFIEKvMpPHDmW4o2OomkTavka5LcNS56uJbAQluW/1+NgghL8h45gjgOLs5Fhsuf7Q3YIPVAfy5f1XdBVdnRrGb4G/SyTDkw9JA+7yeCk/Cxlx1A34VMU9j9RVX/7oXxryv9zFmoqFp6I+/JYoJjvf8ICVrOfesY68lOTornIesozQP8XUFEhzGfA5Wcjbu10HuaeSGq7TUIXrq1B8iP60kf1LdrRv8DXa56B+Kc8iSPPWz1SiSdtl7R6Mq5tzw0DJ6k99M9CjW6YMQ98qt2qjp84OY5Fuv78INLRgxxJGZgyOf0DQ1jzcB65igWPPWkNrn0uocrDX6C6FLvlp9NWTRfaAgkUYx9Omjv09QTirKRE1noYWsRLxPFaCd249p4RxWDZFBhoex36mGjALiInvdysHyL92CQpQCaZUcwJATV+wRG7BPb8iKPne5Hb5TEhz31/kNy2gKLyqy7vBwuYvJtHQij6QkFSPIErJXZSTpjwPja5Xw2GDxbQayi/l7pvqBrErZr1MGYFNBmcOQbMAl8dzLdRf4ajp4qcvb6UkKiHwEi9BaSoJcbFhE3ODYFl2JwM5n1j3V1FAvbPyBtafv4BKqhAljzm9/UkFiGSvKWvYdLsTVQ/UVBRjEZFA3m3gcRSlFw8IAh9iLy/Sk3k0IVSlVAoC8yjBg/DEuCLfd4xNoc/gAofX4EiEhpQypuYBJXxAyr7scQ+WE/Nh3k51k+GEbZoGGKCdhQU2aoqsDJazUAtd84uIF0DXXBEXXNMdD8AimABGCnFp/LI/M+XiqEwmCdNHzwtWYoWctQWeYl0/DYHqsfr1SkwDruq8E0pgBHnU1g1W9ulL5ti0bargVnownEgbJ0yB1O4Nh6kKwxVUsqpyklxMci3LlYkxq2yyQ0JFFPYAp3c5VBMgaugLkUVExWwyCPmXOAlgljStWBhcRHezQzKuzLcSI/PMGhPYE8R382em7q2g6GHApD/0bqvJOOGMTDAXtsQ2EJ9CCzUdjnNioKB+jGS0efIfx1O5u2yBPbRQSgjtF3rkN/opiYss1XnxfJhkneQ41bLI8KIf1XRHLUcIzGkdjMsY2zorPGthFBK9zfS3aWnjqg80V37DKHtcZPZRENkk5+S2L7nFthiqwfmm4T4X7MwP5eFx37HjQV1bua/zkKclRd8HqzVy8BApm12m1kfSEZkJ/mIIEVyLWWKcjzgI2sm+ybXEEn3ku6OvCtwiP6A4zoFaqIlzMJUYwjutHpGaYl6MSr/DjW6tD6If/hgLZRdCyXEWizxAZZZV1lAaccgbqRfza2/gKMjRedjsEQ8VhmNzcVIaDEcqoyB4gIL6B05zqY8nPKMQu8RWGUkNhOjoOUIqJIAXq4ca4gTf2cT9tv3m9VBmo1EoSKk8J1ZG05vOCE2tdsUtjNUQEWSKGwh/FaQdB0e6ns4bqDqC2NPHhkyIjS+rRhxcsSZqHOCDG5PjmrT1q+O7dyrj6MlDLfyRkpGaAbNUdWyacqxF7PI0kdKKHj/BLQTeorV4y4nI0guXYmsdlKtJD+Reif19qjsxyLTmz16yCeF8UQs2XQUFlonRr/pVr0yLSaQziN5/zgd2wtW/sV/djzvMadqSuC/IQw4beVb8505qylhjC1EzXp52X3N4CUtdl9lisZwx9d0XcD1PbZB9NyePyqg/MkYrqvNx69wRxZBZ6/rK9PgOMTrw/5gZwlfmipkMALqVWGVvgzmm6GqAutOoK7mpOC4MRmmduv1oOgK3iD/Nhd7QARmzxY4Yzbl2Eo4sq9F6sOcOXvIGzUkliMPWjagDvYgMUUnQ4ytOYRRcDlP3wqvme09rfwly2iwkDmkwL/yWRSfo9giBmEtfmbk13GHhwocVpV/iBYOO6E6B68q17DoPiwoKJaKOOt3AWvScF8isYdamfqMSJ2EIZgIx0jo30iyMKkSHhGjp7A6LKCIoaPAYCvOt2An2YhQi9pQBD2vU8jQngr0kJcphMK2VEtELayEbdTuOplm5Xr6SvIMVngXhkJReIWCzn26jkMtFM5wFT7CmeXQBUIlSPfNdu2XkutoxKHUpO/DF6KHsbduOryEPSnw+XgZ5ezOKerg2iXinuOHKThQUZ/pvtPu2zSKAbuSsX6n6rkMqGjsq3sbP4S+2AS+mkDhFEwkcdflUC3m5/7G6hvyOs2x6gSBRW2hlirra3wigd7eOXcWSi0XXrknBq4bM7uFzfqnZBMKq0a05JD6xFpMctUObWpOIAs6nN+Z+FX46prGukskRGIQWDBJ8d+SLIRSq1YctydgB0yWeJ44yIIOFPZsV+HzaAtaN7aDapJUX0KHE6Rc1k3Cqyop3mEaKSWgsW1suknvRjADjhhzQ+uVhuWMNfRbYmMOWepagmOW+/NhDksV14eNbVMSGnM0riUeP0+hiu7axjoN2aqcgtxrnTpv1Aba6v0g1Rtehbl//FGK1J49zGB6d3hVy74rLbYNanzJX+9JiBAyk+OrVF0PLgdPGD+YzMACyc9vOnJ45u9iKkzgeiNFqy3FfI7mqmv78xlQN+seNCZdekFmha6i6BFe28pjYBp2htr4GqnqbomDse9i3C/eJEBA2kutoRqyob7q2UV8Hnr06I5cilkq2mYr0/Rz0JcAVG+oBCl//NFSMXwwg3kft8/RNthP2tGCFHZkfJX6efw+AeNm8Uzowx/1VhOjPZVRJ0sDleV3fTY2Eo5kyftgb65vlnx0jYBuxnouwZ452Ijr8x02DpnEzSLuGKIf4QvmcFi2HkpD6XXQW022c6+b6ZBiPwHJpvtkIX5TW22bpFvgEWES2CD18cau2hGwBR1UbY7EEbhZOtIJ2oyH4biB8pEGpFiwH0EL6OdEktmE4QdCXxJXH1JTHCDxjnEIz4T9sI/CMla1b/Q6vGKiPltmtkUbKrKPOvRbfJEEN5/cELzO3zJ2klqJYeKSMF+y/SAkmMAb3tRfhrfMUI7s4lzVVcnOg2Nvc1gIS5VB2XieEqEpsTIHI6ETfkKs75UYi50lbhLGmh/UvX2LEIQgKf7eUKIPMegdHIDVsaZwLHa8wb12kVj0ATCUAEiCt70wjf9x8IF201aJhHNawiTCvTCXKHTFglAeY9YKuVBNgDfaDEzBhBaUlIYRlLzfCRNSMHQGzhYEbPhcakOh8wTdBPjInxoTZaJe2qchquWLMkp1hnKgq3ZTnRzzIHxqVcYWPQOMZfXaEgtdmKbCAbLf83EuUNXwNcn1dxp/H0KiLRw+l+neD+F9vT1Zx7kwV7v4ED60aJds/VXlH3Ltoto+LeFDThafrokc1dWeahwlyin2aDK3Rc63OAgRqVbd0kNtTbmKaz9MhzH6WRgGWyDFZA9QMEfJ4zhVQRgG9lKjt+EgQk7vEp9FSSUG9eoopkq+Q/fhNosilcJzfpO8Zc4C8iUxfP+nP2/5kcTQWEJh9JLYktrZAj0pQlENLS+xwJWpqqELVUNnwUhsS8Ga8PpEsXEGouEgTPK+T12zCHbon1B0/8AWSOxkSRgFYyXsJnY242CIolhSoOrllmEEftWSPJwEgqIQQ7Qt8mqrD9BTqBNOo2AG9oN25KwF2iSmk+Y4yCE6dpD+h1EkJWbBGIuWrRZLClMPqTNcUA+8oAxhRrV8BQJLSGxEMJSMGhZFDem9V7BS9/uEYS/bZ+E6WKddIaxpUXvFtZM2L6tHNvEzkT9S87U0tm0pdH2Ze2Wmk/KNg0i9HcRRI9eQ+1usJ1D4PA7WavdtVamhZ5Uehhvz/6RoFaE+hn4oKD4gu1N74wO1gNSIUibQ8G1JwZ3A7eSDsKVEsv/Y6D5awT9eUNig3cfwMVhOnQPvSikzYDyGw3k1sIdalO8y/SzJSam1hkL3oJGzoYWrS6yqzotjAX9srqZKpa25BStJP4rQCV2D5dYPUMXQ8OxGkqROmNs3ACuo3ksjrj+DaP0bGlnUe3ombMeFRu/xNGOHexp8IvU3yfLswM3QGjfNEXhuLo5WnmgPVbQRBuMQ6i5jg3uli9+ApnYJSTyNhbCXsbG4tGx4YZza1kruZD3OhH7YnoyZ0PSFtnQL9QkKKOEUThA5W83ovYZKB8tKrEsU6uMLNN4CidnjudaRbNoS/VtYYrbVdprHXo/NY8Rj8xjx2Dz2IvP4h8s8Rsia1OcA9GS7C10hQqqprLvYVaKN6EFN7EJDkMhJSLAvV5bxCllGymaxxyl1TeB4WplDD50/21A+Ws4dlWiEHs+zk7Vy7WSD57KTUWQnD/yJnfQjbqv8iZ08/oSdLAALSU/XkJ0s7bSTEx/bSc8n7eTDx2ay9zPN5OtkJgv/g2YymczkcSXjJ8zk9y4zOQ/maRe//9tmcjCZyc65ZjLEZSaPP2EmA5WZrPyfmskbJIYmf89MHnc3k2A27OTHNNreppHW3GknRz62k4Pc7WQbGrEvO+1kQZedLCV/+DM7mfbYTm4mO7lVitf+wk4WcreTxVx28niunYR6eYbyrb82lMfdDSUUMCzlIn0sNTfRsJS1nrKUlchShuRaylr5LeXWf9NSUnb2dyxlzVxLefvPLOVxd0upOpCc3Ha1VVJtHfpTU3n2maaSzJvPxdNkKt9+bCqHGaay0YVEZSoJg6xzN5WLlKmkDiz4TFNZ6ElTqbovp59D038xZYFuznJoFhr4HFrrv3BcqVaM+02Eb/BAmlrZztKGwLqJlhvy1Cl5Q2gr5fXwUwFS1Jfh4bKB0IbIgFPhPxoVOsvY5sE3znKJ7uW25CuX6ConbfNy88gb4SedOdpK0sG8eh2alX9ootg762lWoYK+2vLj4/L1pQh4XP6Gil8jcb21YJgJVPQK/fTfLBL3X8cvIBg3C5hJ5rm57hFO5hPeIbHtv66boCYcU6fNONbCV5E5CD9/51bPT1TPPVxvUWWhOWz4keAOZFLZS8h0X6wFrxqFyUscu+4wETGS+9vtcT62dBR2VgOD9N9hhvduSH0JxtNg6Uq1SRjEsakcfEpCHXUWkAaPR+w9bLtTaFfkShpS0Hbn1l/pJSVOp8Q6u09C01n0EKnQFQa2kniBCPUhdak6sBNWnEblEpXyzOBr1IiEitP2dpRYjfL0prcXITBEaY6LHyvfBpHe8DWkvwSp2hWjeeslBNJIvEg0eiuCB7+CwNlCOylhGqf2aVcwYHafoxJqUwYiCxcw8BxBRyIQqfYZ7m4rkZKQmEWPrTUgfIgqm6rKhUfF0jCjliA1E+sMDqeGuziJsvJNEOUN0+B1fF2PJJsyjXjRTuqRyr5FqdIxxibATapNMbkvHeq0mnsF9/RIfB1edzbFVZx6z5VVYlRucau9p6tSr+P6WzDKBBdtDcz28bbRlpwGKucobmugEtfYHd7QFPZqmdBUn2yxpzmiifgCntMNDirEZusGmfTibf5IpTjz2x7AHi3T6jGDCpDVoSRdnZh6m9u6I2V+ked0RyqMCyg/kB+B6ZBkgvb2AWZoDxQIDHB6l0fGdbrrOcl4Jm4nQLxJJyUy67uvWSBVTZJX5no5lSeeO9SVPBSq9w4f5zPGG+lUdhyMN0GwfazZ6jHNFmF5NFaljuf2sSr1sn22CerbZ5nt0y5byJIEccyGO+qbItkcg6Apxzt4V72jX42xKSUgJWQjZWmMQc58Xse3wCkoSbGNPgtOGWS6u8gkGGQcU+Gu5dqsU6fldSGvhp+m+C1QhoXJhkI2+Cbs6mwhc9Zbrs4+fUql/xB2uqErnYxbg9Ph12aRwT1MHtMbRsCqdCWHNDM0tdW06CUVjZUc0pQgVnLjGUZwh3FdxVG9x1XO55xPqCOds3WP0gzBlIBxU9TniMpCnK0ExJERK6s3tADFda/BC5n7vpFin1ybeqwnWbR7gWeH3ZVq7ztUgJLTYZlQE9ezUfTvFSpFPznq/a6ZZOh8boVurEu2m8ZDOSw5H5cT58YE0B8FwjMYBJr1UzYfC7SRfDLs5aAmWK6BP8elUIaD+hUI9Tmq10soHSnfUqTrbGjMG2B9AtxYhqP6dR39OajXZDPV/7tpEI+t0qzcC+K9r8NbWAqmwDFI3kFDfId+jlxSaQm+2x9cF1rCLTQZk8+YAG/yb25/rqaLooWhPH4pgTGhAj+ALH77FIeiVy9AAecB8u5YDfxxCrUtQ23jq6+WZimu+9rnKjKh7cBm5Lc8aaR3oLeTyJN3pBhOkI7vtrTp1zihCZXzkXUuGadgL3/85e1T4r1lfA/stGibOl6K/lpmCfnjV0eypbglP+sug4Vs3r1n96FkKLInwgncQw27lu4NzeAi7vvDJDKYNoKcb4IFKOJYbp9tHNCj7qtitVew/CxPfi1/VF7oZttj1Bl1ZLuO0l95ofonOtxSxifbdgJOSGd9fzy6QB2zVOsO3R0mC1A941V9r1F9KykuClPVHZM3ib22Xzsr6yDrC+l/oqOqCqvnslcZRnrDHfgW1dnwYrBcG62X0QdagIJHuZyUrt6BTCh6RkC5b78Dk4TmJNKZ2BPqGZHaGxKHoc90XGuE9vPBevfr30h6XN4INb5VVbVteIPeAku2CKX4f4nQUqCY46W8hm7Pa2hbo6Epsv7JDk7uHFYYaZ9oNPYOrDhH7G2Cqdp2W7yttgUVa+NpfNTr1weLthZYrnkTJB9GrFG00QvrUXgn4A1J0bLPG7BWqEX1qWit2aEaccxlAAWpxNpvJ09d/1RAyYtZR9XZZ20XFtNfstSVbZWYtPPS/2THn1WvGkLUdikx1lF98IrLw3ZVU5FdnZ76GnnqlspTv0rK2Uz3CMvz1DfIU/sqT61SauOrPrmOOrea41TNeeXJKAO0gA038hy1D/np2spPqxRfPHYjz0+3Iz8dbPjpV9y8UT+Yi3P1KPJG/ZzuJOpfe6Mo5Y3cKzDluiMwPb8/ItyYGypAZXh5EkynWOFobqzQSg50jxVi7mFXI1ZYpWrqumObe6yw9yS0csUKOyUGu8cK/TthVRUrjHXGCh8YsULVafufiBWCQwyI4mLoIUzTH6hw4RJMmwSvED5UjYIdEoLd44XPvoJmFC/cVPHCq2q/KQbN7vVEvBB8Dne44oUQucctXjBvqw5dhqiyqapcl6gY93hhUDiGqM/VrXU0gkh4FdpSWB+h/0gIpx09k3C870MqTCZOp0J/Gk89YS2M0javtG93NLJAdwm99t7ZLdpDFx4yBusNwiApHJMkLqTIW0+g4DwO3oZ1+ggp9H7kbSm6cngK7dxKQtnDCPuUlSJcjtwnT1Ho2oBrO4dgTxJdbXUWgWjEHqtzEEvRYJgnMQyjJG4jrndDLRwGq4390r+e3nxL0KjRTqxcrr7qMQC86P1BeV1t3zhlfCrte72I4xjxdFfiT45C0nFKUMXScRPu4k2dbECETVMzPa3VNudQEmajGxTrU+ALQfJqqNMGD21R2dgb8+XKNN1CQjkBUbol3fS+1eOe2aams0jpvtItHGIl36jUghzXATjBYbjkG0iH1fNRSldfAejsoOvZfM8x6hN4UUb5vnjCyB+v+nG4M13Vr/KrlQLcDpGWT1Tl9NCPMhvf6WpnLwXhJmgIYbZsaG+2vUG4rwpBrH2/fS+gLJbjUA6sardvJX7s7jYSEpSlplaKBu829wTUglocjQy+6MdrnMcSu9BKUi8nsXiUb4jAGlCDY2k1H10Na/A21aJRc56fK7cNX/i6BuFwLM/ByFAGSvP7TcEykOSpvg6mjCBpzSAJc+hxHqlPf7LYAl6W0BP7q/NoEudgTxyELyujlYYpVk/dtNHWz2ybaPUsY8HxFNykWG2Cw3hlB1bQQ6H5JpgFM8z6ZGvBbc5d8daHCc6N7Q5wbs4dCi+ZCRvXs8icds6PS9racWn/yoLqPqeN8e4JevrbmGIBJzlPnSvCXnjIGcVWpijW9kn+KBZfNFKlfYHZvoASHy1wJtoXqAPz65yJVsHM9EPJVp050+lRlU6HNbaShKRsJc36IlhjnHKrClUlhJOkwpFuMZx6IZzsClaVSG9paNIt5SMgV83ZziYEOaGJvYgFCL9dUziuo4KcT6U+gUgd15whE7tInnmiGSarHGRm16gMbyneurlngNaUyVY8XyZHMccv+UoluqjaNjzNEyxW2Ve5MYmTcrOvMutXcplso5Ipm2OByv8k2/cMlE1Bg80MXrngNbcAJefi7GYGzr6o8PLpXJwdpvBygDvOVnjW1p3KmFQB+B7O0k+WuWSiW8kny7lKWXk5mQeznwDiLpidU1k+VUGYM/20E0b/fVad0N5Z542wkwFPQ/NLLmjfjRrxtHigImH7J+cGiClnBblM6TtdwjDDRX3nvya3HarZw0w37Tlm/RWoZuzDcFTUR3Nd/UL1VN0xmttuOEZbCBq7p21wpbmqOGd/ZNZXuqrQq1MOR3VXFXpFypZzWVXx7DQvKGogyWADSQY/B5J0FrDXhN0KSu7OhZKpfwolyRvkYclh9v5mCtYIS/Z3Ycn+LizZ34Ul+6uPVBR1gskzBKL0MwQm0/4ETKa5wGRZF5gs6yxsoMl+BppckR9NQlEDTnZWcHLlvw8noagLT9LPKZO+hjBlySuKXD5U+QqhyquzTjtRpYEaG8hwJ6o8HXbtOVAlFHWHlVkEr6G3gpUWF6xM/RNYmeqClZZnwEoSUS6ubJSHKxu5cOVMeOHgvtNS7JcfpH6tcOWvgeeG3XHiyorPxpVdnLiydX5cSXQyYaTJ9gdxTb/2umYFxvJHntLYVGmrrqzYfoyFWHICEWZ7hLQ8Ut/1xFjje75e+J7V4y70MJ2xXTKfsX1qgZE0DgfpvdVMOQx29OYQTx79kK0Ex4kqe12n1TWdV2viKzKYWY9RYDZM8kkKzM5+NphVr99RYDbMBWbls8Gseu31EO6CHzzIhqDbEAh+pl/oKYXweQgFxf3Az2xrSV2u5owXwWIJBBohC+lWfQ4YsyQuxsUSs4wtEXRLMQhl8DN8fB+14j1VBdBAt4aPn0qhKfahOJPyT8MI+jeNaomFVsbpWQkd+F3Jr2IHDjUkwbsYvn/tlk/kGarDM+DLBpR1BYmpLL6tzoPw25JvktvTZE8he8WMjVUnyO0pMJpY760PgF4U4Iw2ES4ZDT7Qy7YYRpvtLVIsegu1JJ8t9RYUC7agQZHtaEGxYAu1JJ8tHfTW0UINEMrn3NtxSJL0pIRD9HiIJEa/qSGH6EYd/6a3eAjplvIJR319L2GqidANu8Nk55aohlBtNfQUOEjyiY1DexAOwxKy2j3np6m87/8KJRRS+7770saCQiKeRDFQMMVUkZRvsvo6UDeJkwkZnLHtgC4ECLqayPp0pZvOZn2kbYdFbVKqT8Ep9FZRP9aHALVyhhESA9QpoD4KYtC7+mqNTUIXS33Z+owy4D+eySKvdENmhSpkHRDaOkDhj5229lAdy1DINgAEtIOa3lAP2mNjCKPOD9e26Wh7x6KlzUt6I2V+KmWQPPXIjC+NwwbHqfc6YeGbxieRe0ssUVPtioKwyVwe+2TTdSkuya2DZDMh+/GqFJ3vwRcJZTeRWJM4rPBTfbU+oG27K49v3b5LTINFJMbyfHh8p4Te6oRxMxm3QX4q5KHMT0AoRnfb2oGvngE1TUBhLvwG4WYoZV9rmYXRUB5rwjgS/hgKacHXODZ4npiLoXjWD8cSd6MkVsSaszFWUNxEmiS+uKlqhcLy8/qzsbCQLWm8FunZEOklFpHdr0kgwJqg1mP+UKc89MvQHlLMttsU56dI10c8p9CwPU/hGA6WuILatJritYFqNUR9aMc2ikN7Gs4heBCSrbyPMlQekEjBWwZGwUtwHV7WjtnH2tEyC5IxEBoScDb6vwkS5h4oZOXdTU+0F/JVrl0PTKrdZDoWEi9hD/Cpmz1AwAb04V+OuhQ5u6GYFdQ4rtEsdRCryMzgIxKYmjqi1kwlEFcb3qBGplM3QTEJqUL+Puz7lifEnDn829W/XHyb0OwyGIpNb7XcKgiGVuHasS4fNj6kdgOePvbJbSrqIT9tO7ueuOt4YJnRrHGfvh8QCoMSxFLwlt4H5p8U86+c3/3JOAEL0UKFv43d2+fVrhRD/GT1LABtTXAFRpr1HVbP7RacRMKKweLEGI300aBxFSbnkAUbqWzed3Zy3/prEGS6B1GwA+LMUNDubbENUhYimDvUdvH5/MFZDgug9vofpfpenS9W+AUTSWjRBEN8JQYJFYfKrz7f/IPazvxVjPoOe9+hwwM7CPwNFxGVI3YBrbAVzAVSHegMzbx1EyyaTHrSC8ZrKfpou7BoSZBMQ/gXCTWENl7ea/k11n1HEHEtBTwXXjyqnBxUxEr3cQiRHiCxge8s0mgYIvmcfcc2fK9IHxwhaRT27BKjvhMyvrbqjVLKdGnbfpXHYmQPMl6dYwldaimBsv2G1/YITFDblWpBqxqgPn2nr5DgT/64pj4TGnhf1C0KcdtKQgdsAUugBHTWbkM0aWIfSSjDOLxPd+hhtftb9G+VxPyd+8re4lmXOAyBQevOybPEdjn0vIcdiO4ddaDZy1/NDoD6QPLhHZuOSHFYZg6XnYjxUVHh4UK7jVtxE8+pbOXdLCRnrv2GTbEEtaUNJ/pdSV2MLqzL1XkfL727hHfVuS74ARL1Nx7zrSu415NMShtoo6Uz+xAQFr04Vfcxkyi4tj1DjRMtJYNGJb9DdzsyVAP8lJfdzwkQcjzn+JTnvInL8rU45w3pZGxXxmPOdmTkZ81ewlHZgn2dC/+d4aw6S+OlZ7uxi00hkIZgHNQkv9ET6r6S7g0H4OUR0BmbkaeuS46lBzWgNbTW4srYMbcBa4TRgDUeRgPiPHIb8H5J9wZkKCuR14C+eQ2gO+3tao8Sc85YoJuE8r+qv0qgrZkmH3Q/jsWXCOo9bU3YjSVfHJM/Ut+9UAUKqJ2bGESmLGCGMrTUc6/vPLyGvNAXctsI2VfIbgOGtJeqErWDj0zEDwaNa3J3pOxGStcvliy19rpHN9lr1fS1ymWo5DewLFRtCU1UwZL2e44yTwnL9lEiNMPCafq70PQBNNNLQ9NkEtEgkgsBeL0ayWw29NT2Zlo9CyYqNAgF1KGZ1kJeIGUM9aGhqjalDFZ/ZoGMG70P5urDkwXQF9Tpu0mZjxbZvvo3CqZn1sjZkl+oezMfWO27Lf5y1Dl5wajp3IaLP0lxW64Jli2NKoLHtPJ/TNdfjs7Luf6ZOb0cm60ed9Sh6GC9vBmC6SHfluW8DAG61QxoZHjiGNwMKy+gNnu/6zy6adYpzCvwn33DF3+wUuzXxgTh+gmzLcPKr1ocJ6QxDPQTiqezrk+X1Idkbz0Y6monIfbxV0tOP/6bB9prFCPPvcrlLo4mNV0Zj8l/8pmRnInqv62zvl1NiURa+XmzvfwACw2dmhSwQyoPPo/F79Y6I7Km3Jh8Rgp7M2WQRvFHdG0tA6aEThG3vwGv25e+FZAGaRz9qGBOj5wePK/SBUalmwdYbD1sPSiNfqGf+vpuGqbxS83Bq/btNiJ0ccDi1lKoao3ZFrpSlLMka7Go1RqL1wxuKTAVUwknbJQwSW8C3elnkonGuPpzCkvNtkjnn1NY+fjPKax0+3MKOZW4MQeJ3Q0Top6df11Bb8L1SqpF3Y3tRur5X/y1heTV9vur4dc1nhV955VeOrdooXeKFpZFi0BiYVhaxOpxy/J/AAwoOEAAAHicJcRBCkUAGEXh8xsrS3rZgexAepkqBmImdsAmvC3pZW4TTrmn+xFAyruEjODjcwotqbTmqw2tdvQ6WDAy6WzBwqobux789OSvlwW3xQNDCQ/4AHiczVp7cFRXGf/tI5sHkAQI5RUCSQjPAAmP9BGrRU1mqjzaWDvgI4Mo2EB5lLIjnZZ2O+NoxTgd/adbZRx1CyNMTWyaOk2W8DIS1AgkPAoFW6kzFkorFsUpM5rj73z37t17N3c3mwBOzze/8/zOd77z+s45dxceADmYivnwfrZ2yUPIffRrWzciF37mQynocs/6NVs2IkvHBH5kM+VlvVFMeZmXb4SBRxmekbprPbvtFKjX5Hk5UGuQd5an3XPUTNXbyfMO8Q/vLIsqvHXeVd4tpDDr/cL7S2+L9/VArf8jTd7D3m7vGe810gXxr/kQqPBBKNe3wtcaqPWt8z3n+7Gv1dfu97OFWn+Jf4W/PlARqNChf5vQDv9L/muU2BeoIlWQrypwH6k2sCRQz16tlR762LcMBJDJvg/DcPa/AGMwFuMwARNRiEkowmRMQTFKUMpRLcM0TMcMzEY55mAu5qEClRzrBViIRajCZ3A/luIB1OELeBgrsBKrsBpfxzewhi1+E4+gAeuwHhuwEZvwGILYhiewHU/jGTyLCHahCS1oRRvaEcU+dGA/DuAgDqETR9GNE+hBL07iFE5zXt7AWZzDRVxhX7pUN3tzUEVxSNWhh6EPnSrC/CBOqDD7+Br9ThXCcdWME33XcZLhGXL4ECG3UbOaK+Ue5t9L1JB/BbGSWEOsVfOwkVya+xWmdTudqp4t1LO9RurQw9wsqb+SciNMNZG3k+ku1UAtQuSol/a0JlHJ9ZtaNlKvdtE0mxLC1GArlqt95A2JXp3M66IG3eTWXF5TQkja/SvTy1DDka9heil9L8vqyBmUGHtMbi/amO4g9Hgd4cy3UVKHSDY4jHFzpg5Ryy5J1ev9wTIv4SP8RAYRIDKJLGICMZu9qaTUKsZbGbYx3UEcoP4HiUOEH0uopdZ5ual3JsuPsfwYy4+hV93gDN3AKXWds3SD/AfUQZZyLRA9HIUAtqv38SwRYaqZ8rtULXr6ojIiEepq6BHCfOqxkL1YRKxjT9YTGwg9m5uIVvK0sW6U8X1EB+OnVC/eYL2zum+UFKSkKKUEKSXIGlHW0JxRjGBpM0t3sp3vU36YssOUHabsMDl3knMP2mUM9mC/6NlNHfXMBriq9EoJUn8wv5qrIELtObbs3Qfs3Xt4SV3Fu+oMeWdzBipZtoA8Cyl7kchvxmjOSjdnhTuA8BMZRIDIJLIIo2YDNWxg7UbWrmXtWs5QCM8wr5VoY+sdhEfGTfthzlE2ZyaHbQwjhjM+gsgl8oh8YiQxihjN8gKGY4ixxDhiIlFITCKKiMnEFPIVEyVEKTGVKCOmEdNZPoPhTIZah3LG5xBziXlEhYxzPT7F8vuIzxNLaImWEcuJB4gH8Ttanxranxo8RHyReJioJ1YRq4l1lLGB2EhsIh5j3jaO6ROqFE8yfIptb2f4NBEiniWa2HYL+VrJ38Z4B9HLeTtJnBZLEsQ58nnEPnjF75GdFmEpVyTGc07bON7tsgdDXAlBWancT4VF+owp3Fy0hH27G3ZXZIYjkY57IUn+eNfcmv5Z1BqcRx17k1ilZlslR8xwB3FenaZ/Ub1o1QH3C1RInTe53k2QCXV5IOXVW8Rm9bl++eEk8R4iQtvXX1Kz+FcHatGQyNmGejUdXq5kU/YAMqNu+lipg6rJiv/cDFts5W8Tu5NLc8i6ntiCuiipItpQnTqrgupDtVStpi2IqivG+GmJaq1VI6i+JWED8S/aZvRd5yqHul9yQ5qfFFa7JL3JrDbJDP20wGa/eIvQrlxdJT9z1QWrjQ+Rr/5pqV0Wj6vf0pYkjtAHyXt8Ey7Z7kjbqbODrpFi7lz5GwfbQoJ7cMg1p6iTeueLPTbGf4qpT4Fjd0w2e8VSsUrlskIaeTcsTnN3HDAjAW1j9PrjaWDtVb3WDDlJZRWrX8m6LHIrdKsVH1XFO4lq4m6AqjGtRJB3XagT6nH61YkSdN8k/GGyueTuqY1xudkc2tBG7vilap5aJzsspH1p87uWbTQl05rtZf+1tHYZhVp7abxF7k+7HayP+8mcapBWnXkRWzyxjXDMsrjISmJXnTLUGj2iZty0bupn4veK3+HUQttEWgmnxPes2B/MsNuppRVrltGrTizh7FqaxWfJLLvZvZaOBMcZm6hBWm1cSVpyyTX7q4Nvw5L4Nyv2b1vu0X58b96yFs+75A3SZg6yxWbbeozadnsB9+j7zv1ocoXoNSGFc+zGd/qV9iZk5MRWjvrRYDS3SYzYW0zK9ScrmpVQ4r5yXO6Dt9ktHnpVfR81bk82625Y9BZ1ybznRNzrmty/Ef9UvLbD8l9zltrbtaUOxyxTfFQT5vsmR1X6aUrU1kx9Wk6q9Va5XsOP2PiNe59xkjFf1elTpM+y5nJaf8kYGfXltDTov9aGD74fA7Th3HHR+MxZ50MaN4uhtmflpnoFpLYAKW2WOm7wqFet95G+SY7AcHXC4jmLTFuVMqJHXiYh9bKLxJDrPceypvoVYK6X/1h5rjYjYeQbkp9qA/TxtBkpVv+18vaK35uGTS8eQotyW1BfIf6eUNKZsl5zbH8M1qkXOYdv69eSet6podqlPrKd7jlmrh7xuUZr7mc/5cWt1xkrdtqK7RB7tjY+K9Z+eD4mU1aCeRc2W2mSFqudUlO2uNOM6PdDucRsNgXtJgy3WLRpsuXIh3SrfjIXuye0p+CJ6ZPyNns7nNtaS3VfS322fDyc/SuCpKP6HZNm3RWqi/5i4zxhbIkZhmNfaPTZGD/9rFt2v3dGWq0NqdaAUvud3sny418cBrA5++WrE09UdU5O3lTfZmxlYnOCA+nrKiWk/qga+y5hNN+ReqePVhvMkh+42WrLTvCMVkYsYaWqalUH83ucnBAhrV/fW0PR7tY49WtDL1vOhWS8jnoLebNJvF0bJSG3uO19KCel3cokf+865C5ji643kXTeduqi8U1tMK7vcrLTysUC2b/zjuf56P7d1+nKBqvR7XVDef0N5V19067EoYGltfGqcDl3u2zx1O+SQX9lTCKn30iqw47UHuNLXLKVn3AzDN/+UbaNYlS+QtdaaXPP0RqaVtd+jzHL6txG1qoZNuuleDm7Wej4LyCM236bEFmhFJ3pL0m/5K7r7+ex30J0aPvyeS1F3U2uuT8ZoMWw9LoUab6izPFv1+eGeXv8i/jW2aC+l9DnGczr9wtM7M6QwuU443I+hpIx/3+d0eePjfPynejBZsa2YCvDbXgKj8v/JbZhN2/hT+IVtODbaMVr+A5exxE8h9/jOF5AL87hpziPP5PvMmkPrpD2UpqHYYaDMjESY0l+xmJUrr9S040z/SyMwURTK7+DSojRGEVNsyyailKeP8NJReyDnaaJBh7z3zcxmoxClmXzPMo26Q7pvSZPAhVyzeRS4wB8Nhom/1QZJlQgskdZD5NFxL2YjSpJVTO26JbN0ELcLf+BiUH+a4RPiJ+hf92C/rVsHuaggqTDmULTSXm4E3cJRz7jeeTLk5h2laR7KK0Ss0jazcUn9Y5zdXkyK25zmyH/cfInjKGRHm36UxwldjI48zmP2baZKZTZHsEVk5lAHvlnkZOKZQ5z2btcoTHCZcyak9MnGMbSgG0tZXG+J3I15QiNkxby5Z9a2pVyTO/kqpot8QW3cGbBca/kiM+0YMxtlayrO8x5KuBaL+G6LZOwSGgCKU/+JaXdSJnbAsKIQeZ+PqVN57qfrL8RcGXclUKPPCz8H21lmBh4nC3Ov0rCcQAE8I/i8MNBimhNhJ6gZ4hocPQF2svJoNUy/+S/8k9ZmVZTi2NzkYOjQw+Rb6FfJY7jjjs4TgxJ+w7ED4+yOanTk0JeSiLklkvrPlbIn5+J1m7DxL9G4o5lXLpScq2soqrmRt2tOz19HV33Gppa2h4MPHrybOjFyNirN+9hJ3KhGFY/TMKfz4AtX75t+zG1Y2Zu12/Anj8L6RX22ybXAAB4nHXST0gUURwH8O++PzPrxYsLSYVFhxWhTRAjj5FgJm5aGrRBRWu1B9m6JIQHDwslbGxRxBSsYq7b5nYrXKy8aGwYgUkFIV48xHro1CW72G7fN05Ff/bw4ft7vDfvvfnN6IO+Tv0eLdX4dzA74OgSYq5FOGrlP2a4psz5b3DEAaMySxtenVVTOKofcN11OPY5OFadJ4hYNbqJ883MNu7dirO6E336E+u/mXs28Z4vsV8XmEYbrqj76K7GDjPLSLryiLjKNPcvuRMB7WO9jqSox5CorzyiddYcV+7SR3XTnUvardyv5FnjM78d/2O8dXZEhpgXcFIH2acPCJgzXJ+9/OkpGq1Z7FUptKgCGn8ZxbBuxy01j4jpkfseCTToGgyoEbTrw4jJKM6oTYzobRjU/eTHDd2AmBpjP3exv6x1CHFaIIcGqJ9SdJnSdMnUIoguGvJ0yd0o0kXa5+UXkzrk6+D6h5SlGZqgPI15aeau0XfuA0OHERF3kDNUBL0UFZt4QWEqUlxOIUVx2/xrQWznP5eQfuwRa9gQo3hravkcKQXAT8rmc6eQdaWxpJqpFlklOU5hmHJ2jmcyRWZrrOtwmrp1lPeMYoWWaY6K9MzLeZqkVbkAyFUcUcdwW5/AebsX0/IxrspFpOUrJNQSv8kEe3cPg3KSPSogan1Fj5VDj30Iff4avBbLyNO4Kvlq5TieiGm8E3wJw87gjZ3xwZII/ADLoebuAAA=) format('woff')}
@font-face{font-family:'InterE';font-weight:700;font-style:normal;src:url(data:font/woff;base64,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) format('woff')}
@font-face{font-family:'InterE';font-weight:800;font-style:normal;src:url(data:font/woff;base64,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) format('woff')}
html{font-size:16px}body{font:15px/1.55 'InterE','Noto Sans Tamil','Nirmala UI','Latha','Segoe UI',system-ui,Arial,sans-serif;font-weight:400;-webkit-font-smoothing:antialiased;letter-spacing:.1px}
button,input,select,textarea{font-family:inherit;font-size:15px}button{font-weight:700;letter-spacing:.2px;border-radius:10px}
h1{font-size:27px;font-weight:800;letter-spacing:-.3px}h2{font-size:18px;font-weight:700}.brand{font-weight:800;letter-spacing:.3px}
td{font-size:14.5px;font-weight:500}th{font-size:11.5px;font-weight:800;letter-spacing:.7px}.field label{font-size:12px;font-weight:800}
header{background:linear-gradient(90deg,#12103a,#1e1b4b 60%,#2a2670)!important;border-bottom:3px solid #f59e0b}header .brand{color:#fff;text-shadow:0 1px 0 rgba(0,0,0,.25)}
header nav button.active{background:#f59e0b;color:#1e1b4b}header nav button:hover{background:rgba(255,255,255,.12)}header nav button.active:hover{background:#fbb034}
.pagehead h1{border-left:5px solid #f59e0b;color:#1e1b4b}
.card{border-top:3px solid #4f46e5}.card .card{border-top:1px solid var(--line)}body{background:linear-gradient(180deg,#e9ebfa,#f4f5fb) fixed}#login{border-top:5px solid #f59e0b;box-shadow:0 20px 50px rgba(30,27,75,.18)}
#serial,#city{background:#eef0ff;border:1px dashed #c7cbf5;color:#3730a3;font-weight:800;font-size:16px}
#shortage{background:#f3f4fb}
.hs{max-height:470px;overflow:auto}.hs th{position:sticky;top:0;z-index:1}
.hbar{display:flex;align-items:center;gap:8px;margin:10px 0;border:1px solid #dfe2f7;border-radius:10px;padding:4px 6px;background:#fff}
.hbar .ba{background:#fff;color:#3730a3;border:1px solid #dfe2f7;padding:2px 9px;box-shadow:none}
.trk{flex:1;height:14px;background:#e6e8fa;border-radius:8px;overflow:hidden;cursor:pointer}.thm{height:100%;background:linear-gradient(90deg,#4f46e5,#7c3aed);border-radius:8px}
`;document.head.appendChild(st);
function wire(){document.querySelectorAll('.hbar').forEach(b=>{const hs=b.nextElementSibling;if(!hs||b.dataset.w)return;b.dataset.w=1;b.innerHTML='<button class="ba">◀</button><div class="trk"><div class="thm"></div></div><button class="ba">▶</button>';const trk=b.children[1],th=trk.firstChild,upd=()=>{const w=hs.clientWidth,sw=hs.scrollWidth,tw=sw>w?trk.clientWidth*w/sw:trk.clientWidth;th.style.width=tw+'px';th.style.marginLeft=sw>w?(trk.clientWidth-tw)*hs.scrollLeft/(sw-w)+'px':'0'};hs.addEventListener('scroll',upd);b.children[0].onclick=()=>hs.scrollBy(-300,0);b.children[2].onclick=()=>hs.scrollBy(300,0);trk.onclick=e=>{const r=trk.getBoundingClientRect();hs.scrollLeft=(e.clientX-r.left)/r.width*(hs.scrollWidth-hs.clientWidth)};setTimeout(upd,30)})}
let hid=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)hid=Date.now();else if(hid&&typeof current!=='undefined'&&current&&Date.now()-hid>5*60000){audit('Auto Logout','Tab inactive 5+ min');current=null;location.reload()}});const _r8=window.render;window.render=function(k){_r8(k);setTimeout(wire,0)}})();
;
/* ===== V11: Purchase (vehicle, party address/GST, unloading date), Gate Entry, PDF/Excel, Weigh Bridge by Gate Entry, Edit everywhere ===== */
(()=>{
const K2=k=>db[k]=db[k]||[],n0=n=>(+n||0).toLocaleString('en-IN',{maximumFractionDigits:2}),inr=n=>'₹'+(+n||0).toLocaleString('en-IN',{maximumFractionDigits:2});
const pk=key=>K2(key).filter(x=>!x.kind||x.kind==='purchase');
const numOf=(v,re)=>{const m=re.exec(String(v||''));return m?+m[1]:0};
const nextGate=()=>'GE-'+pad(Math.max(0,...(db.trash||[]).filter(t=>t.bill).map(t=>numOf(t.bill.gate,/^G[PE]-(\d+)$/)),...K2('purchases').map(x=>numOf(x.gate,/^G[PE]-(\d+)$/)),...K2('wbf').map(x=>numOf(x.gatePass,/^G[PE]-(\d+)$/)))+1,5);
const nextSer=()=>'PB-'+pad(Math.max(0,...(db.trash||[]).filter(t=>t.bill).map(t=>numOf(t.bill.serial,/(\d+)/)),...K2('purchases').map(x=>numOf(x.serial,/(\d+)/)))+1,5);
const nextWbf=()=>'WBF-'+pad(Math.max(0,...(db.trash||[]).map(t=>numOf((t.wbf||{}).wbf,/(\d+)/)),...K2('wbf').map(x=>numOf(x.wbf,/(\d+)/)),...K2('slips').map(x=>numOf(x.id,/^WBF-(\d+)$/)))+1,4);
const nextCsn=()=>window.__csn?window.__csn():''+(Math.max(0,...(db.trash||[]).map(t=>numOf((t.wbf||{}).csn,/(\d+)/)),...K2('wbf').map(x=>numOf(x.csn,/(\d+)/)))+1);
const ib=(id,key)=>`<div class="inl"><input id="${id}" list="dl_${id}" oninput="chks()" autocomplete="off"><button type="button" class="addb" onclick="addM('${key}','${id}')">+<br>Add</button></div><small class="fnd" id="f_${id}"></small><datalist id="dl_${id}">${pk(key).map(x=>`<option value="${esc(x.name)}">`).join('')}</datalist>`;
let AE=false,WBT='in',WBG='',WE=null,WEO=null,LP='';

/* ---------- Excel (.xlsx) + PDF (print) helpers ---------- */
const crcT=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc=b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=crcT[(c^b[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0};
const u16=n=>[n&255,(n>>8)&255],u32=n=>[n&255,(n>>8)&255,(n>>16)&255,(n>>>24)&255];
function zip(files){const enc=new TextEncoder(),parts=[],cen=[];let off=0;
 for(const [name,txt] of files){const nb=enc.encode(name),d=enc.encode(txt),c=crc(d);
  const lh=new Uint8Array([0x50,0x4b,3,4,...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0x21),...u32(c),...u32(d.length),...u32(d.length),...u16(nb.length),...u16(0)]);
  parts.push(lh,nb,d);
  cen.push(new Uint8Array([0x50,0x4b,1,2,...u16(20),...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0x21),...u32(c),...u32(d.length),...u32(d.length),...u16(nb.length),...u16(0),...u16(0),...u16(0),...u16(0),...u32(0),...u32(off)]),nb);
  off+=lh.length+nb.length+d.length}
 const cs=cen.reduce((n,a)=>n+a.length,0),end=new Uint8Array([0x50,0x4b,5,6,...u16(0),...u16(0),...u16(files.length),...u16(files.length),...u32(cs),...u32(off),...u16(0)]);
 return new Blob([...parts,...cen,end],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})}
const colL=n=>{let s='';n++;while(n>0){const m=(n-1)%26;s=String.fromCharCode(65+m)+s;n=Math.floor((n-1)/26)}return s};
const xe=s=>String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function saveXlsx(name,rows){const nc=Math.max(1,...rows.map(r=>r.length)),H='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
 const sd=rows.map((r,i)=>`<row r="${i+1}">${r.map((c,j)=>{const ref=colL(j)+(i+1),st=i===0?' s="1"':'';if(typeof c==='number'&&isFinite(c))return `<c r="${ref}"${st}><v>${c}</v></c>`;if(c===''||c==null)return '';return `<c r="${ref}"${st} t="inlineStr"><is><t xml:space="preserve">${xe(c)}</t></is></c>`}).join('')}</row>`).join('');
 const files=[['[Content_Types].xml',H+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>'],
 ['_rels/.rels',H+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
 ['xl/workbook.xml',H+'<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets></workbook>'],
 ['xl/_rels/workbook.xml.rels',H+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
 ['xl/styles.xml',H+'<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs></styleSheet>'],
 ['xl/worksheets/sheet1.xml',H+'<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols><col min="1" max="'+nc+'" width="22" customWidth="1"/></cols><sheetData>'+sd+'</sheetData></worksheet>']];
 const a=document.createElement('a');a.href=URL.createObjectURL(zip(files));a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
function printDoc(title,html,land,css){const w=open('','_blank');if(!w){alert('Please allow pop-ups to print / save as PDF.');return}
 w.document.write(`<!doctype html><title>${esc(title)}</title><style>@page{size:A4 ${land?'landscape':'portrait'};margin:10mm}${css||'body{font:11px Arial,sans-serif;color:#111}h2{margin:0 0 2px}p{margin:2px 0 8px;color:#555}table{border-collapse:collapse;width:100%;margin-top:8px}th,td{border:1px solid #555;padding:4px 6px;text-align:left;vertical-align:top}th{background:#eee}td.k{width:35%;font-weight:700;background:#f7f7f7}'}</style>${html}`);
 w.document.close();w.focus();setTimeout(()=>w.print(),300)}
const listHtml=(title,H,R)=>`${window.coHeader?window.coHeader('left'):''}<h2>${esc(title)}</h2><p>Printed: ${new Date().toLocaleString('en-IN')} · Records: ${R.length}</p><table><tr>${H.map(h=>`<th>${esc(h)}</th>`).join('')}</tr>${R.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table>`;
const kvHtml=(title,kv)=>`${window.coHeader?window.coHeader('left'):''}<h2>${esc(title)}</h2><p>Printed: ${new Date().toLocaleString('en-IN')}</p><table>${kv.map(([k,v])=>`<tr><td class="k">${esc(k)}</td><td>${esc(v)}</td></tr>`).join('')}</table>`;

/* ---------- row builders ---------- */
const PH=['Serial','Unloading Date','Bill Date','Bill No.','Gate Entry No.','Vehicle No.','Party Name','Party Address','Party GST','Party Mobile','Item','Bags','Bill Weight (KG)','Rate (₹/KG)','Total Amount (₹)','Weighment','Net Weight (KG)','Shortage (KG)'];
const pRow=x=>[x.serial,x.unloadDate||'',x.date,x.billno,x.gate,x.vehicle||'',x.party,x.paddr||x.city||'',x.pgst||'',x.pmob||'',x.item,+x.bags||0,+x.weight||0,+x.rate||0,+x.amount||0,x.wb==='Pending'?'Awaiting weighment':'Weighed',x.wb==='Pending'?'':(+x.net||0),x.wb==='Done'?(+x.shortage||0):''];
const wOf=x=>K2('wbf').find(b=>b.wbf===x.slip);
const pKV=x=>{const w=wOf(x),kv=[['Purchase Serial',x.serial],['Unloading Date',x.unloadDate||''],['Bill Date',x.date],['Bill Number',x.billno],['Gate Entry No.',x.gate],['Vehicle Number',x.vehicle||''],['Party Name',x.party],['Party Address',x.paddr||x.city||''],['Party GST',x.pgst||''],['Party Mobile',x.pmob||''],['Category',x.category],['Item',x.item],['Bags',+x.bags||0],['Bill Weight (KG)',+x.weight||0],['Rate (₹/KG)',+x.rate||0],['Total Amount (₹)',+x.amount||0],['Notes',x.notes||'']];
 if(w)kv.push(['Weighment No.',w.wbf],['Weighment Date',w.date],['Gross Weight (KG)',+w.gross],['Tare Weight (KG)',+w.tare],['Net Weight (KG)',+w.netWeight||(w.gross-w.tare)],['Weight Difference (KG)',((d)=>d>0?'+'+d:String(d))(+((+w.net||0)-(+x.weight||0)).toFixed(2))],['Final Weight (KG)',+w.net]);else kv.push(['Weighment','Awaiting weighment']);return kv};
const WH=['WBF No.','Date','Gate Entry / Out Pass','Type','Vehicle','Party','Item','Gross (KG)','Tare (KG)','Net (KG)','Weight Difference (KG)','Final Weight (KG)','Bill Weight (KG)'];
const wRow=x=>[x.wbf,x.date,x.gatePass||x.outPass||'',x.type,x.vehicle,x.party||'',x.material,+x.gross||0,+x.tare||0,+x.netWeight||((+x.gross||0)-(+x.tare||0)),(x.type==='Inward'?((d)=>d>0?'+'+d:String(d))(+((+x.net||0)-(+x.billWeight||0)).toFixed(2)):(+x.shortage||0)),+x.net||0,x.billWeight||''];
const wKV=x=>{const p=x.purchaseId?K2('purchases').find(b=>b.id===x.purchaseId):null;return [['Weighment No.',x.wbf],['Serial',x.csn],['Date',x.date],['Type',x.type],['Gate Entry / Out Pass',x.gatePass||x.outPass||''],['Vehicle',x.vehicle],['Driver',x.driver||''],['Party',x.party||''],...(p?[['Party Address',p.paddr||p.city||''],['Party GST',p.pgst||''],['Party Mobile',p.pmob||''],['Bill No.',p.billno],['Bags',+p.bags||0]]:[]),['Item',x.material],['Gross Weight (KG)',+x.gross||0],['Tare Weight (KG)',+x.tare||0],['Net Weight (KG)',+x.netWeight||((+x.gross||0)-(+x.tare||0))],['Weight Difference (KG)',x.type==='Inward'?((d)=>d>0?'+'+d:String(d))(+((+x.net||0)-(+x.billWeight||0)).toFixed(2)):(+x.shortage||0)],['Final Weight (KG)',+x.net||0],['Bill Weight (KG)',x.billWeight||''],['Freight',x.freight||0],['Notes',x.notes||'']]};

/* ---------- Weight & Freight Report (print model) ---------- */
const LH=()=>({a:db.settings?.lh1??'',b:db.settings?.lh2??'',c:db.settings?.lh3??''});
window.editLH=()=>{const o=LH(),a=prompt('Print header – line 1 (small)',o.a);if(a===null)return;const b=prompt('Print header – line 2 (big, green)',o.b);if(b===null)return;const c=prompt('Print header – line 3 (small)',o.c);if(c===null)return;db.settings=db.settings||{};Object.assign(db.settings,{lh1:a.trim(),lh2:b.trim(),lh3:c.trim()});save();alert('Print header saved.')};
const fmtDT=ts=>{const d=new Date(ts);return d.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})+', '+d.toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit',hour12:true}).toLowerCase()};
const rep=p=>{const w=wOf(p)||{},done=p.wb!=='Pending'&&!!w.wbf,bw=+p.weight||0,wt=done?(+w.net||0):null,gt=+p.amount||0,oth=+(w.others??p.expenses)||0,tds=+(w.ptds??p.tds)||0,sub=gt+oth-tds,fr=+w.freight||0,adv=+w.advance||0,ft=+w.ftds||0,tf=fr-adv-ft,ad=db.advices.find(a=>(a.bills||[]).includes(p.id));
 return {no:p.serial,date:new Date().toLocaleDateString('en-GB'),gate:p.gate,item:p.item,party:p.party+(p.paddr?', '+p.paddr:(p.city?', '+p.city:'')),billno:p.billno,billdate:p.date,bw,wt,short:done?wt-bw:null,bags:p.bags,moist:+w.moisture||0,rate:p.rate,gt,oth,tds,sub,tf,pv:sub-tf,paydate:ad?ad.date:'',broker:w.broker||'',veh:p.vehicle||w.vehicle||'',owner:w.owner||'',pan:w.ownerPan||'',ownerC:w.ownerContact||'',driver:w.driver||'',driverC:w.driverContact||'',fr,adv,ft,pm:w.payMode||'',chq:w.chequeNo||'',chqAmt:+w.chequeAmt||0,enc:[!!w.encRC,!!w.encPAN,!!w.encTDS],remarks:[p.notes,w.notes].filter(Boolean).join(' | '),at:w.id?fmtDT(w.id):'',done}};
const dash=v=>(v===''||v==null)?'—':v;
const repRows=d=>({L:[['Bill No',`<b>${esc(d.billno)}</b> &nbsp; Bill Date: ${esc(d.billdate)}`],['Weight for Bill (kg)',n0(d.bw)],['Weight for Weighbridge (kg)',d.done?n0(d.wt):'—'],['Weight Shortage (kg)',d.done?((v)=>v>0?'+'+n0(v):v<0?'-'+n0(-v):'0')(d.short):'—'],['Variety',esc(d.item)],['Bags',d.bags?n0(d.bags):'—'],['Moisture (%)',d.moist],['Rate',inr(d.rate)],['Grand Total',inr(d.gt)],['Others',inr(d.oth)],['TDS',inr(d.tds)],['Sub Total',inr(d.sub)],['Lorry Freight',inr(d.tf)],['Payment Value',inr(d.pv)],['Payment Date',dash(d.paydate)]],
 R:[['Broker',dash(esc(d.broker))],['Vehicle No',dash(esc(d.veh))],["Owner's Name",dash(esc(d.owner))],['PAN No',dash(esc(d.pan))],["Owner's Contact",dash(esc(d.ownerC))],["Driver's Name",dash(esc(d.driver))],["Driver's Contact",dash(esc(d.driverC))],['Freight',inr(d.fr)],['Less Advance',inr(d.adv)],['Less TDS',inr(d.ft)],['Total Freight',`<b>${inr(d.tf)}</b>`],['Payment Mode',dash(esc(d.pm))],['Cheque No',dash(esc(d.chq))],['Cheque Amount',d.chqAmt?inr(d.chqAmt):'—']]});
const REPCSS="body{font:12px Arial,sans-serif;color:#111;margin:0}.hd{display:flex;justify-content:space-between;align-items:flex-start}.lg small{display:block;font-weight:700;font-size:10px}.lg b{display:block;font-size:27px;color:#1d5a3a;letter-spacing:1px;margin:2px 0}.rt{width:50%}.rt h4{text-align:center;color:#999;margin:8px 0 5px;font-size:12px;letter-spacing:.5px}table{border-collapse:collapse;width:100%}.kv td{border:1px solid #c9d6e2;padding:6px 9px}.kv td:first-child{width:38%}.line{border-top:2px solid #1d5a3a;margin:12px 0 9px}.cols{display:flex}.cols>div{flex:1}.cols>div:first-child{border-right:2px solid #c9d6e2;padding-right:14px;margin-right:14px}.cols h4{text-align:center;margin:8px 0 4px;border-bottom:1px solid #c9d6e2;padding-bottom:6px;font-size:12px}.cols td{padding:7px 8px;border-bottom:1px solid #c9d6e2}.cols td:first-child{color:#444;width:46%}.enc{border-top:1px solid #c9d6e2;border-bottom:1px solid #c9d6e2;padding:8px 0;margin-top:10px}.enc span{margin-right:18px}.rm{margin-top:10px;font-weight:700;min-height:50px}.sig{display:flex;gap:18px;margin-top:50px}.sig div{flex:1;border-top:1.5px solid #333;text-align:center;padding-top:8px;font-weight:700;font-size:11px}.sig small{display:block;font-weight:400;color:#444}";
const repHtml=d=>{const o=LH(),t=repRows(d),vr=`<b>${esc(d.item)}</b>`,row=a=>a.map(([k,v])=>`<tr><td>${k}</td><td>${v}</td></tr>`).join('');
 return `<div class="hd"><div class="lg"><small>${esc(o.a)}</small><b>${esc(o.b)}</b><small>${esc(o.c)}</small></div><div class="rt"><h4>WEIGHT &amp; FREIGHT REPORT</h4><table class="kv"><tr><td>Report No</td><td><b>${esc(d.no)}</b></td></tr><tr><td>Report Date</td><td>${esc(d.date)}</td></tr><tr><td>Gate Pass No</td><td>${esc(d.gate)}</td></tr><tr><td>Variety</td><td>${vr}</td></tr></table></div></div><div class="line"></div><div style="font-size:13px;margin-bottom:8px"><b>Party Name:</b> ${esc(d.party)}</div>
<div class="cols"><div><h4>BILL &amp; WEIGHMENT DETAILS</h4><table>${row(t.L)}</table></div><div><h4>LORRY FREIGHT DETAILS</h4><table>${row(t.R)}</table></div></div>
<div class="enc"><b>Encl.:</b> ${[['Vehicle RC Copy',0],['PAN Card Copy',1],['TDS Declaration',2]].map(([l,i])=>`<span>${d.enc[i]?'☑':'☐'} ${l}</span>`).join('')}</div><div class="rm">Remarks: <span style="font-weight:400">${esc(d.remarks)}</span></div>
<div class="sig"><div>Prepared By Freight (Weighment Incharge)<small>${d.done?'Inward':''}</small><small>${esc(d.at)}</small></div><div>Prepared By Bill (Purchase Department)</div><div>Payment Approved (Managing Director - MD)</div><div>Payment (Accounts Head)</div></div>`};
const strip=h=>String(h).replace(/<[^>]*>/g,'').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&');
const repKV=d=>{const t=repRows(d);return [['WEIGHT & FREIGHT REPORT',d.no],['Report Date',d.date],['Gate Pass No',d.gate],['Variety',d.item],['Party Name',d.party],['BILL & WEIGHMENT DETAILS',''],...t.L.map(([k,v])=>[k,strip(v)]),['LORRY FREIGHT DETAILS',''],...t.R.map(([k,v])=>[k,strip(v)]),['Encl. Vehicle RC Copy',d.enc[0]?'Yes':'No'],['Encl. PAN Card Copy',d.enc[1]?'Yes':'No'],['Encl. TDS Declaration',d.enc[2]?'Yes':'No'],['Remarks',d.remarks]]};
const pOfW=x=>x.purchaseId?K2('purchases').find(b=>b.id===x.purchaseId):null;
const prtRep=p=>printDoc('Weight & Freight Report – '+p.serial,repHtml(rep(p)),false,REPCSS);
const toXlsKV=(t,kv)=>[[t,''],...kv];
window.pbListPdf=()=>printDoc('Purchase Bills',listHtml('Purchase Bills',PH,inDR(db.purchases).map(pRow)),true);
window.pbListXls=()=>saveXlsx('ERP_Purchase_Bills_'+today()+'.xlsx',[PH,...inDR(db.purchases).map(pRow)]);
window.printDoc=printDoc;window.saveXlsx=saveXlsx;
window.pbPdf=id=>{const x=db.purchases.find(b=>b.id===id);if(x)prtRep(x)};
window.pbXls=id=>{const x=db.purchases.find(b=>b.id===id);if(x)saveXlsx('ERP_Report_'+x.serial+'.xlsx',repKV(rep(x)))};
const wList=t=>K2('wbf').filter(x=>t==='in'?x.type==='Inward':x.type==='Outward');
window.wbListPdf=t=>printDoc('Weighments',listHtml('Weigh Bridge – '+(t==='in'?'Inward':'Outward'),WH,inDR(wList(t)).map(wRow)),true);
window.wbListXls=t=>saveXlsx('ERP_WeighBridge_'+(t==='in'?'Inward':'Outward')+'_'+today()+'.xlsx',[WH,...inDR(wList(t)).map(wRow)]);
window.wbPdf=id=>{const x=db.wbf.find(b=>b.id===id);const p=x&&pOfW(x);if(p){prtRep(p);return}if(x)printDoc('Weighment '+x.wbf,kvHtml('Weigh Bridge Slip '+x.wbf,wKV(x)),false)};
window.wbXls=id=>{const x=db.wbf.find(b=>b.id===id);const p=x&&pOfW(x);if(p){saveXlsx('ERP_Report_'+p.serial+'.xlsx',repKV(rep(p)));return}if(x)saveXlsx('ERP_'+x.wbf+'.xlsx',toXlsKV('ERP – Weigh Bridge Slip '+x.wbf,wKV(x)))};
const actBtns=(pdf,xls,edit)=>`<button class="secondary" onclick="${pdf}">🖨 PDF</button> <button class="secondary" onclick="${xls}">📊 Excel</button> <button class="secondary" onclick="${edit}">✎ Edit</button>`;

/* ---------- Purchase page ---------- */
window.pc=function(s){if(!Q('weight')||!Q('amount'))return;if(s==='amount')AE=true;if((s==='weight'||s==='rate')&&!AE)Q('amount').value=((+val('weight')||0)*(+val('rate')||0)).toFixed(2)};
window.calcBill=function(){window.pc('x')};
const _chks=window.chks;
window.chks=function(){if(_chks)_chks();if(!Q('paddr'))return;const n=val('party').trim();if(n===LP)return;const r=pk('parties').find(x=>x.name===n);if(r){LP=n;Q('paddr').value=r.address||r.city||'';Q('pgst').value=r.gst||'';if(Q('pmob'))Q('pmob').value=r.mobile||''}};
const wbPill=x=>x.wb==='Pending'?'<span class="apv">⏳ Awaiting weighment</span>':x.wb==='Done'||x.slip?'<span class="apv g">✔ Weighed</span>':'<span class="muted">—</span>';
function pbTable(a){if(!a.length)return '<p class="muted">No records yet.</p>';
return `<table><tr>${['Serial','Unloading Date','Bill Date','Bill No.','Gate Entry','Vehicle','Party Name','Party Address','Party GST','Party Mobile','Item','Bags','Bill Weight (KG)','Rate','Total Amount','Weighment','Net Weight (KG)','Weight Diff. (KG)','Created By','Actions'].map(h=>`<th class="nw">${h}</th>`).join('')}</tr>${a.map(x=>`<tr><td class="nw"><b>${esc(x.serial)}</b></td><td class="nw">${esc(x.unloadDate||'—')}</td><td class="nw">${esc(x.date)}</td><td><b>${esc(x.billno)}</b></td><td style="color:#522295;font-weight:700">${esc(x.gate)}</td><td class="nw">${esc(x.vehicle||'—')}</td><td>${esc(x.party)}</td><td>${esc(x.paddr||x.city||'')}</td><td class="nw">${esc(x.pgst||'—')}</td><td class="nw">${esc(x.pmob||'—')}</td><td>${esc(x.item)}</td><td>${n0(x.bags)}</td><td>${n0(x.weight)}</td><td>₹${x.rate}</td><td><b>${inr(x.amount)}</b></td><td>${wbPill(x)}</td><td>${x.wb==='Pending'?'—':n0(x.net||x.weight)}</td><td class="neg">${x.wb==='Done'&&x.net?((v)=>v>0?'+'+n0(v):v<0?'-'+n0(-v):'0')(+((+x.net||0)-(+x.weight||0)).toFixed(2)):'—'}</td><td class="muted">${esc(x.by||'Office')}</td><td class="nw">${x.wb==='Pending'?`<button class="secondary" onclick="wbOpen('${esc(x.gate)}')">⚖ Weigh</button> `:''}${actBtns(`pbPdf(${x.id})`,`pbXls(${x.id})`,`editBill('purchase',${x.id})`)} <button class="danger" onclick="deleteBill('purchase',${x.id})">🗑</button></td></tr>`).join('')}</table>`}
function pbPage(){const r='class="readonly" readonly';
return `<div class="pagehead"><h1><span style="border-left:4px solid #522295;padding-left:10px">Purchase Bills</span></h1></div><div class="card"><h2 style="text-align:center">${editingBill?'Edit Purchase Bill':'New Purchase Bill'}</h2>
<div class="sec">Bill Details</div><div class="formgrid">${field('Purchase Serial No.',`<input id="serial" ${r} value="${nextSer()}">`)}${field('Unloading Date',`<input id="unloadDate" type="date">`)}${field('Bill Date *',`<input id="date" type="date" value="${today()}">`)}${field('Bill Number *','<input id="billno">')}${field('Gate Entry No. (Auto)',`<input id="gate" ${r} value="${nextGate()}">`)}${field('Vehicle Number',`<input id="vehicle" list="dl_vehicle" placeholder="TN 00 AB 0000" autocomplete="off"><datalist id="dl_vehicle">${K2('vehicles').map(x=>`<option value="${esc(x.name)}">`).join('')}</datalist>`)}${field('Category *',sel('category',['Paddy','Rice','By Product','Other'],'Paddy',false))}</div>
<div class="sec">Party <i>(Party Name must be from Master Data)</i></div><div class="formgrid" style="grid-template-columns:1.2fr 1.5fr 1fr 1fr">${field('Party Name *',ib('party','parties'))}${field('Party Address','<input id="paddr" placeholder="Address">')}${field('Party GST','<input id="pgst" maxlength="15" placeholder="15-character GSTIN" style="text-transform:uppercase">')}${field('Party Mobile No.','<input id="pmob" type="tel" inputmode="numeric" maxlength="15" placeholder="10-digit mobile">')}</div>
<div class="sec">Item, Weight, Bags, Rate & Amount</div><div class="formgrid">${field('Item *',ib('item','items'))}${field('Bill Weight (KG) *','<input id="weight" type="number" step=".01" value="0" oninput="pc(\'weight\')">')}${field('Bags *','<input id="bags" type="number" step="1" value="0">')}${field('Rate (₹/KG) *','<input id="rate" type="number" step=".01" value="0" oninput="pc(\'rate\')">')}${field('Total Amount (₹) *','<input id="amount" type="number" step=".01" value="0" oninput="pc(\'amount\')">')}</div>
<div class="sec">Notes</div><div class="field"><textarea id="notes" placeholder="Optional remarks"></textarea></div>
<div class="actions"><button onclick="saveBill('purchase')">${editingBill?'Update Purchase Bill':'Create Gate Entry'}</button><button class="secondary" onclick="render()">${editingBill?'Cancel Edit':'Clear'}</button></div></div>
<div class="card" style="margin-top:16px"><div class="pagehead" style="margin:0"><h2 style="margin:0">Purchase Bills</h2><div class="actions" style="margin:0"><button class="secondary" onclick="editLH()">✎ Print Header</button><button class="secondary" onclick="pbListPdf()">🖨 PDF (All)</button><button class="secondary" onclick="pbListXls()">📊 Excel (All)</button><button class="secondary" onclick="render()">↻ Refresh</button></div></div><div class="hbar"></div><div class="hs" id="hs">${pbTable(db.purchases.slice(0,50))}</div></div>`}
V['Purchase']=()=>{AE=false;const eb=editingBill?db.purchases.find(b=>b.id===editingBill.id):null;LP=eb?eb.party:'';setTimeout(()=>{if(window.chks)chks()},0);return pbPage()};
const _prevSave=window.saveBill;
window.saveBill=function(t){
 if(t!=='purchase')return _prevSave(t);
 const ok=(id,key)=>pk(key).some(x=>x.name===val(id).trim());
 if(!val('date')||!val('billno').trim()){alert('Bill Date and Bill Number are required.');return}
 if(!ok('party','parties')||!ok('item','items')){alert('Party Name and Item must be selected from Master Data (use the Add button).');return}
 const w=+val('weight'),rate=+val('rate'),bags=+val('bags'),amount=+val('amount'),gst=val('pgst').trim().toUpperCase(),mob=val('pmob').replace(/[\s-]/g,'');
 if(!(w>0)||!(bags>0)||!(rate>0)||!(amount>0)){alert('Enter valid Bill Weight, Bags, Rate and Total Amount.');return}
 if(gst&&!/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]$/.test(gst)){alert('Party GST must be a valid 15-character GSTIN (or leave it blank).');return}
 if(mob&&!/^\+?\d{10,13}$/.test(mob)){alert('Party Mobile Number must be 10 digits (or leave it blank).');return}
 const old=editingBill?db.purchases.find(b=>b.id===editingBill.id):null,bn=val('billno').trim(),party=val('party').trim(),pm=pk('parties').find(x=>x.name===party),veh=val('vehicle').trim().toUpperCase();
 if(db.purchases.some(b=>b!==old&&b.billno===bn&&b.party===party)){alert('This Bill Number already exists for this party.');return}
 if(pm){const ad=val('paddr').trim();if(ad)pm.address=ad;if(gst)pm.gst=gst;if(mob)pm.mobile=mob}
 if(veh&&!K2('vehicles').some(x=>x.name===veh))db.vehicles.push({name:veh});
 const base={date:val('date'),unloadDate:val('unloadDate'),billno:bn,category:val('category'),party,city:pm?.city||'',paddr:val('paddr').trim(),pgst:gst,pmob:mob,vehicle:veh,item:val('item').trim(),weight:w,bags,rate,amount,notes:val('notes')};
 if(old){Object.assign(old,base);if(old.wb==='Done'){old.shortage=+(old.weight-(+old.net||0)).toFixed(2);const wr=wOf(old);if(wr){wr.party=party;wr.billWeight=w;if(veh){wr.vehicle=veh;const sl=db.slips.find(s=>s.id===wr.wbf);if(sl)sl.vehicle=veh}}}audit('Edit purchase',bn);editingBill=null;save();alert('Purchase bill updated.');render();return}
 const rec={id:Date.now(),serial:nextSer(),gate:nextGate(),status:'Posted',...base,net:0,shortage:0,tax:0,taxamt:0,moisture:0,freight:0,expenses:0,roundoff:0,tds:0,broker:'',commission:0,slip:'',location:'',wb:'Pending',by:current.id};
 db.purchases.unshift(rec);audit('Create gate entry',bn+' · '+rec.gate);editingBill=null;save();
 alert('Gate Entry created.\n\nGATE ENTRY NUMBER: '+rec.gate+'\n\nSearch this number in Weigh Bridge (WBF).');render()};

/* ---------- Weigh Bridge: Inward by Gate Entry ---------- */
const pending=()=>K2('purchases').filter(x=>x.wb==='Pending');
const curE=()=>WE?K2('wbf').find(x=>x.id===WE):null;
const curP=()=>{const e=curE();return e?K2('purchases').find(x=>x.id===e.purchaseId):pending().find(x=>x.gate===WBG)};
const info=p=>`<div class="card" style="background:var(--mint);margin-top:12px"><b style="color:#522295">Gate Entry ${esc(p.gate)} – Purchase Bill Details</b><div class="formgrid" style="margin-top:10px">${[['Unloading Date',p.unloadDate||'—'],['Bill Date',p.date],['Bill No.',p.billno],['Vehicle No.',p.vehicle||'—'],['Party Name',p.party],['Party Address',p.paddr||p.city||'—'],['Party GST',p.pgst||'—'],['Party Mobile',p.pmob||'—'],['Item',p.item],['Bags',n0(p.bags)],['Bill Weight (KG)',n0(p.weight)],['Rate (₹/KG)',p.rate],['Total Amount',inr(p.amount)]].map(([l,v])=>`<div class="field"><label>${l}</label><b>${esc(v)}</b></div>`).join('')}</div></div>`;
window.wbOpen=g=>{WBT='in';WE=null;WBG=g;section='Weigh Bridge';render()};
window.wbTab=t=>{WBT=t;WE=null;WEO=null;WBG='';render()};
window.wbEdit=id=>{WBT='in';WE=id;section='Weigh Bridge';render()};
window.wbLoad=()=>{const g=val('wgate').trim().toUpperCase();if(!g||(g===WBG&&!WE))return;const p=K2('purchases').find(x=>x.gate===g);
 if(!p){alert('Gate Entry '+g+' not found. Check the number or create the Purchase bill first.');return}
 if(p.wb!=='Pending'){const w=wOf(p);if(w&&confirm('Gate Entry '+g+' is already weighed ('+p.slip+'). Edit that weighment?'))wbEdit(w.id);return}
 WE=null;WBG=g;render()};
window.wbCalc=()=>{if(Q('wtf'))Q('wtf').value=((+val('wfa')||0)-(+val('wadv')||0)-(+val('wftds')||0)).toFixed(2);const p=curP(),g=+val('wgr')||0,t=+val('wta')||0,d=+val('wsh')||0,n=g-t,f=n-d;if(!Q('wnet')||!Q('wfin')||!Q('wdif'))return;
 Q('wnet').value=g>t?n.toFixed(2):'';Q('wfin').value=g>t?f.toFixed(2):'';Q('wdif').value=(g>t&&p)?(f-p.weight).toFixed(2):''};
window.wbSave=()=>{const e=curE(),p=curP();
 if(!p){alert('Search a valid pending Gate Entry first.');return}
 const gr=+val('wgr'),ta=+val('wta'),d=+val('wsh')||0,veh=val('wveh').trim().toUpperCase();
 if(!veh){alert('Enter Vehicle Number.');return}
 if(!(gr>0)||!(ta>=0)||gr<=ta){alert('Enter valid Gross and Tare weights (Gross must be more than Tare).');return}
 const net=+(gr-ta).toFixed(2);if(d<0||d>=net){alert('Shortage / deduction must be between 0 and the net weight.');return}
 const pan=val('wpan').trim().toUpperCase();if(pan&&!/^[A-Z]{5}\d{4}[A-Z]$/.test(pan)){alert('PAN No must be 10 characters like ABCDE1234F (or leave blank).');return}
 const fin=+(net-d).toFixed(2),fr=+val('wfa')||0,adv=+val('wadv')||0,ftd=+val('wftds')||0;if(adv+ftd>fr){alert('Less Advance + Less TDS cannot be more than Freight.');return}
 const bro=val('wbro').trim();if(bro&&!K2('brokers').some(x=>x.name===bro))db.brokers.push({name:bro});
 const f={date:val('wdate'),vehicle:veh,driver:val('wdrv'),driverContact:val('wdc'),token:val('wtok'),gross:gr,tare:ta,netWeight:net,shortage:d,net:fin,freightType:val('wft'),freight:fr,advance:adv,ftds:ftd,broker:bro,owner:val('wown').trim(),ownerPan:pan,ownerContact:val('woc').trim(),payMode:val('wpm'),chequeNo:val('wchq').trim(),chequeAmt:+val('wchqa')||0,moisture:+val('wmo')||0,others:+val('woth')||0,ptds:+val('wptds')||0,encRC:Q('wencRC').checked,encPAN:Q('wencPAN').checked,encTDS:Q('wencTDS').checked,notes:val('wnotes'),party:p.party,billWeight:p.weight,material:p.item};
 if(!db.vehicles.some(x=>x.name===veh))db.vehicles.push({name:veh});
 if(e){Object.assign(e,f);const sl=db.slips.find(s=>s.id===e.wbf);if(sl)Object.assign(sl,{vehicle:veh,gross:gr,tare:ta,weight:fin});
  Object.assign(p,{vehicle:veh,net:fin,shortage:+(p.weight-fin).toFixed(2),freight:fr,moisture:f.moisture,tds:f.ptds,expenses:f.others,wbDate:f.date});audit('Edit weigh bridge',e.csn+' '+p.gate);WE=null;WBG='';save();alert('Weighment '+e.wbf+' updated.\nFinal Weight: '+n0(fin)+' KG');render();return}
 const wbf=nextWbf(),csn=nextCsn(),rec={id:Date.now(),csn,wbf,type:'Inward',arrival:'',owner:'',ownerContact:'',broker:'',unloading:'',remaining:0,moisture:0,qualityShortage:'',qualityRatio:'',other:'',outPass:'',gatePass:p.gate,payMode:'',tds:'No',advance:0,from:'',to:'',status:'linked',purchaseId:p.id,...f};
 db.wbf.unshift(rec);db.slips.unshift({id:wbf,vehicle:veh,gross:gr,tare:ta,weight:fin});
 Object.assign(p,{wb:'Done',slip:wbf,vehicle:veh,net:fin,shortage:+(p.weight-fin).toFixed(2),freight:fr,moisture:f.moisture,tds:f.ptds,expenses:f.others,wbDate:f.date});
 audit('Weigh bridge entry',csn+' '+p.gate+' '+veh);WBG='';save();
 alert('Saved '+wbf+' for '+p.gate+'\nGross '+n0(gr)+' − Tare '+n0(ta)+' = Net '+n0(net)+' KG\nFinal Weight: '+n0(fin)+' KG');render()};

/* ---------- Outward (old form) edit ---------- */
window.wbfEdit=id=>{const x=db.wbf.find(b=>b.id===id);if(!x)return;WBT='out';WE=null;WEO=id;section='Weigh Bridge';render();
 const m={wcsn:'csn',wdate:'date',wveh:'vehicle',wdrv:'driver',wdc:'driverContact',warr:'arrival',wown:'owner',woc:'ownerContact',wbro:'broker',wtok:'token',wmat:'material',wunl:'unloading',wgr:'gross',wta:'tare',wsh:'shortage',wmo:'moisture',wqs:'qualityShortage',wqr:'qualityRatio',wot:'other',wout:'outPass',wgate:'gatePass',wft:'freightType',wfa:'freight',wpm:'payMode',wtds:'tds',wadv:'advance',wfrom:'from',wto:'to',wnotes:'notes'};
 Object.entries(m).forEach(([i,k])=>{const e=Q(i);if(e&&x[k]!==undefined)e.value=x[k]});if(Q('wtype'))Q('wtype').value=x.type==='Outward'?'Outward (Sales / Out Pass)':'Inward (Purchase / Gate Pass)';if(window.wNet)wNet();scrollTo(0,0)};
const _sw=window.saveWbf;
window.saveWbf=function(){if(!WEO)return _sw();const x=db.wbf.find(b=>b.id===WEO);if(!x){WEO=null;return _sw()}
 const g=+val('wgr'),t=+val('wta'),sh=+val('wsh')||0;
 if(!val('wveh').trim()||!val('wtok').trim()||!val('wmat')||!val('wunl').trim()||!(g>0)||!(t>=0)||g<=t||(val('wfa')===''&&val('wft')==='Lorry Freight')){alert('Fill Vehicle, Token No., Material, Unloading Location, valid Gross/Tare weights and Freight Amount.');return}
 const net=g-t-sh,used=(+x.net||0)-(+x.remaining||0);
 Object.assign(x,{date:val('wdate'),type:val('wtype').startsWith('Out')?'Outward':'Inward',vehicle:val('wveh').trim().toUpperCase(),driver:val('wdrv'),driverContact:val('wdc'),arrival:val('warr'),owner:val('wown'),ownerContact:val('woc'),broker:val('wbro'),token:val('wtok'),material:val('wmat'),unloading:val('wunl'),gross:g,tare:t,shortage:sh,net,remaining:Math.max(0,net-used),moisture:+val('wmo'),qualityShortage:val('wqs'),qualityRatio:val('wqr'),other:val('wot'),outPass:val('wout'),gatePass:val('wgate'),freightType:val('wft'),freight:+val('wfa')||0,payMode:val('wpm'),tds:val('wtds'),advance:+val('wadv')||0,from:val('wfrom'),to:val('wto'),notes:val('wnotes')});
 const sl=db.slips.find(s=>s.id===x.wbf);if(sl)Object.assign(sl,{vehicle:x.vehicle,gross:g,tare:t,weight:net});
 audit('Edit weigh bridge',x.csn+' '+x.vehicle);WEO=null;save();alert('Updated '+x.csn+' / '+x.wbf);render()};

const oldWB=window.weighbridge;
window.weighbridge=function(){
 const tabs=`<div class="actions" style="margin:0 0 12px"><button class="${WBT==='in'?'':'secondary'}" onclick="wbTab('in')">⚖ Inward – Gate Entry Weighment</button><button class="${WBT==='out'?'':'secondary'}" onclick="wbTab('out')">Outward & Other</button><button class="secondary" onclick="editLH()">✎ Print Header</button></div>`;
 const listBar=t=>`<div class="actions" style="margin:0"><button class="secondary" onclick="wbListPdf('${t}')">🖨 PDF (All)</button><button class="secondary" onclick="wbListXls('${t}')">📊 Excel (All)</button></div>`;
 if(WBT==='out'){const O=wList('out').slice(0,100);
  return tabs+(WEO?`<div class="card" style="background:#fff7e0"><b>Editing weighment ${esc((db.wbf.find(b=>b.id===WEO)||{}).csn||'')}</b> – change the values below and click Update. <button class="secondary" onclick="WEO=null;render()">Cancel Edit</button></div>`:'')+oldWB().replace('>Prepare<','>'+(WEO?'Update':'Prepare')+'<')+`<div class="card" style="margin-top:14px"><div class="pagehead" style="margin:0"><h2 style="margin:0">All Outward Weighments</h2>${listBar('out')}</div>${tbl(['WBF No.','Date','Out Pass','Vehicle','Material','Gross','Tare','Net','Actions'],O.map(x=>[esc(x.wbf),esc(x.date),esc(x.outPass||''),esc(x.vehicle),esc(x.material),n0(x.gross),n0(x.tare),n0(x.net),actBtns(`wbPdf(${x.id})`,`wbXls(${x.id})`,`wbfEdit(${x.id})`)]))}</div>`}
 const e=curE(),P=pending(),p=curP(),fld=(l,id,t,ph,ex,v)=>field(l,`<input id="${id}" ${t?`type="${t}" `:''}placeholder="${ph||''}" value="${esc(v??'')}" ${ex||''}>`),r='class="readonly" readonly';
 const done=wList('in').filter(x=>x.gatePass).slice(0,50);
 setTimeout(()=>{if(Q('wgr'))wbCalc()},0);
 return `<div class="pagehead"><h1>Weigh Bridge – Inward (Gate Entry)</h1></div>${tabs}<div class="card"><h2>${e?'Edit Weighment '+esc(e.wbf):'New Weighment'}</h2>
<div class="sec">Gate Entry</div><div class="formgrid" style="grid-template-columns:1fr 1fr 2fr">${field('Weighment Serial',`<input ${r} value="${e?esc(e.csn):nextCsn()}">`)}${field('Date *',`<input id="wdate" type="date" value="${esc(e?.date||today())}">`)}${field('Gate Entry Number *',`<div class="inl"><input id="wgate" list="dl_wgate" value="${esc(e?e.gatePass:WBG)}" placeholder="GE-XXXXX" autocomplete="off" ${e?'readonly class="readonly"':'onchange="wbLoad()" onkeydown="if(event.key===\'Enter\'){event.preventDefault();wbLoad()}"'}>${e?'':'<button type="button" class="addb" onclick="wbLoad()">🔍 Search</button>'}</div><datalist id="dl_wgate">${P.map(x=>`<option value="${esc(x.gate)}">${esc(x.party)} · ${esc(x.billno)}</option>`).join('')}</datalist>`)}</div>
${p?info(p):'<p class="muted" style="margin-top:10px">Type / select the Gate Entry Number and click Search – all purchase bill details will come automatically.</p>'}
<div class="sec">Vehicle</div><div class="formgrid">${fld('Vehicle Number *','wveh','','TN-XX-XXXX','',e?e.vehicle:(p?.vehicle||''))}${fld('Driver Name','wdrv','','Driver name','',e?.driver)}${fld('Driver Contact','wdc','','Phone number','',e?.driverContact)}${fld('Weight Machine Token No.','wtok','','Token number','',e?.token)}</div>
<div class="sec">Weights</div><div class="formgrid">${fld('Gross Weight (KG) *','wgr','number','0.00','step=".01" oninput="wbCalc()"',e?.gross)}${fld('Tare Weight (KG) *','wta','number','0.00','step=".01" oninput="wbCalc()"',e?.tare)}${field('Net Weight (KG)',`<input id="wnet" ${r} placeholder="Auto">`)}${fld('Net Shortage / Deduction (KG)','wsh','number','0.00','step=".01" oninput="wbCalc()"',e?e.shortage:0)}${field('Final Weight (KG)',`<input id="wfin" ${r} placeholder="Auto" style="font-weight:800;color:#341857">`)}${field('Final − Bill Weight (KG)',`<input id="wdif" ${r} placeholder="Auto">`)}${fld('Moisture (%)','wmo','number','0.00','step=".01"',e?e.moisture:0)}</div>
<div class="sec">Lorry Freight Details</div><div class="formgrid">${field('Broker',`<input id="wbro" list="dl_wbro" value="${esc(e?.broker||'')}" autocomplete="off"><datalist id="dl_wbro">${K2('brokers').map(x=>`<option value="${esc(x.name)}">`).join('')}</datalist>`)}${fld("Owner's Name",'wown','','Vehicle owner','',e?.owner)}${fld('PAN No','wpan','','ABCDE1234F','maxlength="10" style="text-transform:uppercase"',e?.ownerPan)}${fld("Owner's Contact",'woc','tel','Phone number','',e?.ownerContact)}${field('Freight Type',sel('wft',['Lorry Freight','Own Vehicle','No Freight'],e?.freightType||'Lorry Freight',false))}${fld('Freight (₹)','wfa','number','0.00','step=".01" oninput="wbCalc()"',e?e.freight:0)}${fld('Less Advance (₹)','wadv','number','0.00','step=".01" oninput="wbCalc()"',e?e.advance:0)}${fld('Less TDS (₹)','wftds','number','0.00','step=".01" oninput="wbCalc()"',e?e.ftds:0)}${field('Total Freight (₹)',`<input id="wtf" ${r} placeholder="Auto" style="font-weight:800">`)}${field('Payment Mode',sel('wpm',['Cash','Bank Transfer','Cheque','Credit'],e?.payMode||'Cash',false))}${fld('Cheque No','wchq','','Cheque number','',e?.chequeNo)}${fld('Cheque Amount (₹)','wchqa','number','0.00','step=".01"',e?.chequeAmt||'')}</div>
<div class="sec">Bill Adjustments & Enclosures</div><div class="formgrid">${fld('Others (₹)','woth','number','0.00','step=".01"',e?e.others:0)}${fld('TDS on Bill (₹)','wptds','number','0.00','step=".01"',e?e.ptds:0)}${[['wencRC','Vehicle RC Copy',e?.encRC],['wencPAN','PAN Card Copy',e?.encPAN],['wencTDS','TDS Declaration',e?.encTDS]].map(([i,l,c])=>`<div class="field"><label>Encl.</label><label style="display:flex;gap:8px;align-items:center;text-transform:none;font-size:14px"><input type="checkbox" id="${i}" ${c?'checked':''} style="width:auto"> ${l}</label></div>`).join('')}</div>
<div class="field" style="margin-top:12px"><label>Notes</label><textarea id="wnotes" placeholder="Optional notes">${esc(e?.notes||'')}</textarea></div>
<div class="actions"><button onclick="wbSave()">${e?'Update Weighment':'Save Weighment'}</button><button class="secondary" onclick="WE=null;WBG='';render()">${e?'Cancel Edit':'Clear'}</button></div></div>
<div class="card" style="margin-top:14px"><h2>Pending Gate Entries (${P.length})</h2>${tbl(['Gate Entry','Bill Date','Bill No.','Vehicle','Party','Item','Bags','Bill Weight (KG)',''],P.map(x=>[`<b style="color:#522295">${esc(x.gate)}</b>`,esc(x.date),esc(x.billno),esc(x.vehicle||''),esc(x.party),esc(x.item),n0(x.bags),n0(x.weight),`<button class="secondary" onclick="wbOpen('${esc(x.gate)}')">Open</button>`]))}</div>
<div class="card" style="margin-top:14px"><div class="pagehead" style="margin:0"><h2 style="margin:0">Inward Weighments</h2>${listBar('in')}</div>${tbl(['WBF No.','Date','Gate Entry','Vehicle','Party','Item','Gross','Tare','Net','Shortage','Final Weight','Bill Weight','Actions'],done.map(x=>[esc(x.wbf),esc(x.date),`<b>${esc(x.gatePass)}</b>`,esc(x.vehicle),esc(x.party||''),esc(x.material),n0(x.gross),n0(x.tare),n0(x.netWeight),n0(x.shortage),`<b>${n0(x.net)}</b>`,n0(x.billWeight),actBtns(`wbPdf(${x.id})`,`wbXls(${x.id})`,`wbEdit(${x.id})`)]))}</div>`};

/* ---------- Mobile + computer friendly ---------- */
(()=>{const st=document.createElement('style');st.textContent='@media(max-width:900px){.formgrid{grid-template-columns:1fr 1fr!important}.kpis{grid-template-columns:1fr 1fr!important}main{padding:12px!important}.pagehead{flex-wrap:wrap}.wstrip{flex-wrap:wrap;gap:14px}}@media(max-width:560px){.formgrid{grid-template-columns:1fr!important}.kpis{grid-template-columns:1fr!important}h1{font-size:21px!important}header{padding:10px 12px!important;flex-wrap:wrap}.actions button{flex:1 1 auto}.card{padding:14px!important}}input,select,textarea{max-width:100%}.tablewrap,.hs{-webkit-overflow-scrolling:touch}';document.head.appendChild(st)})();
/* ---------- Payment Advice: Edit ---------- */
const _pa=V['Payment Advice'];
V['Payment Advice']=()=>_pa().replace(/<button class="outl" onclick="printAdvice\('([^']+)'\)">🖨 Print<\/button>/g,(m,id)=>m+` <button class="outl" onclick="editAdvice('${id}')">✎ Edit</button>`);
window.editAdvice=id=>{const a=db.advices.find(x=>x.id===id);if(!a)return;
 const d=prompt('Other Deductions (₹)',a.ded);if(d===null)return;const c=prompt('Draft Commission (₹)',a.comm);if(c===null)return;const n=prompt('Notes',a.notes||'');if(n===null)return;
 if(isNaN(+d)||isNaN(+c)){alert('Enter valid numbers.');return}
 a.ded=+d||0;a.comm=+c||0;a.notes=n;a.net=a.total+(a.oth||0)-(a.tds||0)-(a.fr||0)+(a.round||0)-(a.bcomm||0)-a.ded-a.comm;audit('Edit payment advice',a.id);save();render()};
})();
;
/* ===== V12: Inward menu → Gate Entry screen (moved out of Purchase); Gate Entry auto-appears in Weigh Bridge ===== */
(()=>{
/* 1. Menu: "Inward ▾" next to Purchase, with Gate Entry inside */
if(!NAV.includes('Inward'))NAV.splice(NAV.indexOf('Purchase'),0,'Inward');
SUB.Inward=[['Gate Entry','Gate Entry']];
for(const r in ROLE_PAGES){if(ROLE_PAGES[r].includes('Purchase')){['Inward','Gate Entry'].forEach(p=>{if(!ROLE_PAGES[r].includes(p))ROLE_PAGES[r].push(p)})}}

/* 2. Screens: the old Purchase entry form now lives in Gate Entry */
const _form=V['Purchase'];            /* original page: entry form + bills list */
const CUT='<div class="card" style="margin-top:16px">';
V['Gate Entry']=()=>{
 let h=_form();
 h=h.replace('>Purchase Bills</span></h1>','>Gate Entry</span></h1>')
    .replace('>New Purchase Bill<','>New Gate Entry<').replace('>Edit Purchase Bill<','>Edit Gate Entry<')
    .replace('Update Purchase Bill','Update Gate Entry')
    .replace('<h2 style="margin:0">Purchase Bills</h2>','<h2 style="margin:0">Gate Entries</h2>');
 const note='<div class="card" style="margin-bottom:14px;background:var(--mint)">✔ Once you save a Gate Entry, it automatically appears in <b>Weigh Bridge (WBF) → Pending Gate Entries</b> for weighment.</div>';
 const i=h.indexOf('</div><div class="card">');
 return i>0?h.slice(0,i+6)+note+h.slice(i+6):note+h;
};
V['Purchase']=()=>{               /* Purchase = bills list only; new entries are made in Inward → Gate Entry */
 const h=_form(),i=h.indexOf(CUT);
 const head='<div class="pagehead"><h1><span style="border-left:4px solid #522295;padding-left:10px">Purchase Bills</span></h1><button onclick="openPage(\'Gate Entry\')">+ New Gate Entry</button></div>';
 return head+(i>0?h.slice(i):h);
};

/* 3. Editing a purchase bill opens the Gate Entry form */
const _r=window.render;
window.render=function(k){
 if(section==='Purchase'&&editingBill&&editingBill.type==='purchase'&&window.EF!=='Purchase')section='Gate Entry';
 _r(k);
 try{const n=(db.purchases||[]).filter(x=>x.wb==='Pending').length;
  document.querySelectorAll('#nav button').forEach(b=>{if(b.textContent.trim().startsWith('WBF')&&n>0)b.textContent='WBF'})}catch(e){}
};

/* 4. After saving: tell the user the entry is waiting in Weigh Bridge */
const _sb=window.saveBill;
window.saveBill=function(t){
 if(t!=='purchase')return _sb(t);
 const oa=window.alert;
 window.alert=m=>oa(String(m).replace('Search this number in Weigh Bridge (WBF).','It is now waiting in Weigh Bridge (WBF) → Pending Gate Entries.'));
 try{_sb(t)}finally{window.alert=oa}
};

/* 5. Dashboard quick button */
const _d=V['Dashboard'];
V['Dashboard']=()=>_d().replace(/onclick="openPage\('Purchase'\)">\+ New Purchase Bill/,'onclick="openPage(\'Gate Entry\')">+ New Gate Entry');
})();
;
/* ===== V13: "Forgot password?" reset on the login screen (data is NOT deleted) ===== */
(()=>{
const s=document.getElementById('signin');
if(!s||document.getElementById('forgotLink'))return;
const _m=window.msg;window.msg=t=>{_m(t);document.getElementById('loginMsg').style.color=''};
const a=document.createElement('a');a.id='forgotLink';a.href='#';a.textContent='Forgot User ID / Password? Reset';
a.style.cssText='display:block;text-align:center;margin-top:14px;font-size:13px';
a.onclick=e=>{e.preventDefault();openRec()};s.appendChild(a);
const p=document.createElement('div');p.id='recov';p.className='hidden';
p.innerHTML='<h2>Reset Password</h2><p class="muted">Your data is not deleted. Choose the user and set a new password.</p>'+
'<div class="field"><label>User ID</label><select id="rcUser"></select></div><br>'+
'<div class="field"><label>New Password (min 4 characters)</label><input id="rcP1" type="password" autocomplete="new-password"></div><br>'+
'<div class="field"><label>Confirm New Password</label><input id="rcP2" type="password" autocomplete="new-password"></div><br>'+
'<div class="field"><label>Type RESET to confirm</label><input id="rcC" autocomplete="off"></div><br>'+
'<button style="width:100%" onclick="doRecover()">Set New Password</button>'+
'<button class="secondary" style="width:100%;margin-top:8px" onclick="closeRec()">Back to Login</button>';
s.parentNode.insertBefore(p,s.nextSibling);
window.openRec=()=>{
 if(!db.users.length){msg('No users found in this browser. If this is a new browser/computer, restore your backup first.');return}
 document.getElementById('rcUser').innerHTML=db.users.map(u=>'<option value="'+esc(u.id)+'">'+esc(u.id)+' · '+esc(u.role)+(u.active===false?' (disabled)':'')+'</option>').join('');
 ['rcP1','rcP2','rcC'].forEach(i=>document.getElementById(i).value='');
 msg('');s.classList.add('hidden');p.classList.remove('hidden')};
window.closeRec=()=>{msg('');p.classList.add('hidden');s.classList.remove('hidden')};
window.doRecover=async()=>{
 const id=document.getElementById('rcUser').value,p1=document.getElementById('rcP1').value,p2=document.getElementById('rcP2').value,c=document.getElementById('rcC').value.trim().toUpperCase();
 const u=db.users.find(x=>x.id===id);
 if(!u){msg('User not found.');return}
 if(u.active===false){msg('This account is disabled. Ask the Admin to enable it.');return}
 if(!strong(p1)){msg(PMSG);return}
 if(p1!==p2){msg('Passwords do not match.');return}
 if(c!=='RESET'){msg('Type RESET in the confirmation box.');return}
 await setPw(u,p1);delete u.mustChange;delete db.lock[u.id];
 audit('Password reset (login screen)',u.id);save();
 closeRec();document.getElementById('user').value=u.id;document.getElementById('pass').value='';
 msg('✔ New password set for '+u.id+'. Please log in now.');
 document.getElementById('loginMsg').style.color='#067647'};
})();
;
/* ===== V14: Purchase → Final Check ("Entry OK") linked with Payment Advice ===== */
(()=>{
const n0=n=>(+n||0).toLocaleString('en-IN',{maximumFractionDigits:2}),inr=n=>'₹'+(+n||0).toLocaleString('en-IN',{maximumFractionDigits:2});
const canCheck=()=>!!current&&(current.role==='Admin'||current.role==='Manager');
const advOf=p=>(db.advices||[]).filter(a=>(a.bills||[]).includes(p.id));
const wbOf=p=>(db.wbf||[]).find(w=>w.purchaseId===p.id);
const ready=p=>p.wb!=='Pending'&&(!wbOf(p)||wbOf(p).closed!==false);
const nowS=()=>new Date().toLocaleString('en-IN',{day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'});
const chkPill=p=>p.approval==='Rejected'?'<span class="apv" style="background:#fde8e8;color:#b42318">✖ Rejected</span>':p.wb==='Pending'?'<span class="muted">Weighment pending</span>':p.check==='ok'?'<span class="apv g">✔ Entry OK</span>':p.check==='correction'?'<span class="apv" style="background:#fde8e8;color:#b42318">✎ Correction needed</span>':'<span class="apv">⏳ Final check pending</span>';
const advCell=p=>{const a=advOf(p);return a.length?a.map(x=>'<b>'+esc(x.id)+'</b>').join(', ')+'<br><button class="secondary" onclick="fcGoAdv()">💳 Open</button>':(p.check==='ok'?'<button class="secondary" onclick="fcAdvice('+p.id+')">💳 Create Advice</button>':'<span class="muted">Not linked</span>')};

/* Purchase list: add Final Check + Payment Advice columns */
const _P=V['Purchase'];
V['Purchase']=()=>{
 let h=_P();
 h=h.replace(/<tr>(?:(?!<\/tr>)[\s\S])*?<\/tr>/g,row=>{
  const m=/editBill\('purchase',(\d+)\)/.exec(row);if(!m)return row;
  const p=db.purchases.find(x=>x.id==m[1]);if(!p)return row;
  row=row.replace('<td class="muted">','<td class="nw">'+chkPill(p)+(p.check==='correction'&&p.checkNote?'<br><small class="muted">'+esc(p.checkNote)+'</small>':'')+'</td><td>'+advCell(p)+'</td><td class="muted">');
  return row.replace(/<\/td><\/tr>$/,' <button class="secondary" onclick="fcOpen('+p.id+')">✔ Final Check</button></td></tr>');
 }).replace('<th class="nw">Created By</th>','<th class="nw">Final Check</th><th class="nw">Payment Advice</th><th class="nw">Created By</th>');
 const W=db.purchases.filter(x=>x.wb!=='Pending'),ok=W.filter(x=>x.check==='ok').length,cor=W.filter(x=>x.check==='correction').length,pen=W.length-ok-cor;
 const strip='<div class="card" style="margin:0 0 14px;background:var(--mint)"><b>Final Check:</b> &nbsp; ⏳ Pending <b>'+pen+'</b> &nbsp; ✎ Correction needed <b>'+cor+'</b> &nbsp; ✔ Entry OK <b>'+ok+'</b> &nbsp;·&nbsp; Only <b>Entry OK</b> bills can go into a Payment Advice.</div>';
 const i=h.indexOf('<div class="card"');
 return i>0?h.slice(0,i)+strip+h.slice(i):strip+h;
};

window.fcAdvice=id=>{const p=db.purchases.find(x=>x.id===id);if(!p)return;PV=p.party;editingBill=null;section='Payment Advice';render()};
window.fcClose=()=>document.getElementById('fcm')?.remove();
window.fcOpen=id=>{
 const p=db.purchases.find(x=>x.id===id);if(!p)return;fcClose();
 const w=wbOf(p),A=advOf(p),can=canCheck()&&ready(p);
 const r=(l,v)=>'<div class="field"><label>'+l+'</label><b>'+esc(v)+'</b></div>';
 const ln=(ok,t)=>'<div style="padding:4px 0">'+(ok?'<span style="color:#067647">✔</span> ':'<span style="color:#b42318">⚠</span> ')+t+'</div>';
 const calc=(+p.weight||0)*(+p.rate||0),fin=w?(+w.net||0):0,vehOK=!w||!p.vehicle||!w.vehicle||String(p.vehicle).toUpperCase()===String(w.vehicle).toUpperCase();
 const auto=[ln(p.wb!=='Pending'&&!!w,'Weighment done'+(w?' ('+esc(w.wbf)+')':' – not yet weighed')),
  ln(Math.abs(calc-(+p.amount||0))<=1,'Bill Weight × Rate = '+inr(calc)+' &nbsp;|&nbsp; Total Amount = '+inr(p.amount)),
  ln(vehOK,'Vehicle number matches'+(w?' ('+esc(p.vehicle||'—')+' / '+esc(w.vehicle||'—')+')':'')),
  w?ln(fin>0,'Final weight '+n0(fin)+' KG vs bill weight '+n0(p.weight)+' KG → difference '+((v)=>v>0?'+'+n0(v):v<0?'-'+n0(-v):'0')(+(fin-(+p.weight||0)).toFixed(2))+' KG'):''].join('');
 const o=document.createElement('div');o.id='fcm';
 o.style.cssText='position:fixed;inset:0;background:#0008;z-index:99;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:20px 10px';
 o.innerHTML='<div class="card" style="width:min(920px,100%)"><div class="pagehead" style="margin:0"><h2 style="margin:0">Final Check – '+esc(p.serial)+' · '+esc(p.gate)+'</h2>'+chkPill(p)+'</div>'+
 '<div class="sec">Bill & Gate Entry</div><div class="formgrid">'+r('Gate Entry',p.gate)+r('Bill No.',p.billno)+r('Bill Date',p.date)+r('Unloading Date',p.unloadDate||'—')+r('Vehicle',p.vehicle||'—')+r('Party',p.party)+r('Party Address',p.paddr||p.city||'—')+r('Party GST',p.pgst||'—')+r('Item',p.item)+r('Bags',n0(p.bags))+r('Bill Weight (KG)',n0(p.weight))+r('Rate (₹/KG)',p.rate)+r('Total Amount',inr(p.amount))+'</div>'+
 '<div class="sec">Weighment</div>'+(w?'<div class="formgrid">'+r('WBF No.',w.wbf)+r('Date',w.date)+r('Gross (KG)',n0(w.gross))+r('Tare (KG)',n0(w.tare))+r('Net (KG)',n0(w.netWeight))+r('Weight Difference (KG)',((v)=>v>0?'+'+n0(v):v<0?'-'+n0(-v):'0')(+((+w.net||0)-(+p.weight||0)).toFixed(2)))+r('Final Weight (KG)',n0(w.net))+r('Freight',inr(w.freight))+r('Round Off',inr(p.roundoff))+r('Broker Commission',inr(p.commission))+r('Payment Value',inr(window.payParts?payParts(p).pv:0))+r('Moisture %',n0(w.moisture))+((w.qualityShortage||w.qualityRatio||w.other)?r('Quality Shortage',w.qualityShortage||'—')+r('Quality Ratio',w.qualityRatio||'—')+r('Other',w.other||'—'):'')+'</div>':'<p class="muted">Not weighed yet – do the weighment in Weigh Bridge first.</p>')+
 '<div class="sec">Payment Advice</div>'+(A.length?A.map(a=>'<div>💳 <b>'+esc(a.id)+'</b> · '+esc(a.date)+' · Net payable <b>'+inr(a.net)+'</b></div>').join(''):'<p class="muted">No payment advice yet. After <b>Entry OK</b>, create it from the Purchase list or Payment Advice screen.</p>')+
 '<div class="sec">Automatic checks</div>'+auto+
 '<div class="sec">Final Check (Accounts Manager)</div>'+
 [['fc1','Bill details (party, bill no., date, item) are correct'],['fc2','Weighment, shortage and vehicle are correct'],['fc3','Rate, amount, freight and deductions are correct']].map(([i,t])=>'<label style="display:flex;gap:8px;align-items:center;padding:4px 0;text-transform:none;font-size:14px"><input type="checkbox" id="'+i+'" style="width:auto" '+(can?'':'disabled')+(p.check==='ok'?' checked':'')+'> '+t+'</label>').join('')+
 '<div class="field" style="margin-top:10px"><label>Remarks / correction needed</label><textarea id="fcn" '+(can?'':'readonly')+'>'+esc(p.checkNote||'')+'</textarea></div>'+
 (p.check==='ok'?'<p class="muted">Marked Entry OK by <b>'+esc(p.checkBy||'')+'</b> on '+esc(p.checkAt||'')+'</p>':'')+
 (can?'':'<p class="muted">'+(!ready(p)?'The weighment is not closed yet, so final check is not possible.':'Only the Accounts Manager (Manager / Admin login) can do the final check.')+'</p>')+
 '<div class="actions">'+(can&&p.check!=='ok'?'<button onclick="fcDone('+p.id+',\'ok\')">✔ Entry OK</button><button class="secondary" onclick="fcDone('+p.id+',\'correction\')">✎ Needs Correction</button>':'')+
 (current&&current.role==='Admin'&&p.check==='ok'&&!A.length?'<button class="secondary" onclick="fcDone('+p.id+',\'pending\')">🔓 Re-open (Admin)</button>':'')+
 (can&&p.check==='ok'&&A.length?'<span class="muted">Payment advice already made – cannot re-open.</span>':'')+
 (current&&current.role==='Admin'?'<button class="secondary" onclick="editBill(\'purchase\','+p.id+');fcClose()">✎ Edit Bill</button><button class="danger" onclick="fcDelete('+p.id+')">🗑 Delete</button>':'')+'<button class="secondary" onclick="pbPdf('+p.id+')">🖨 PDF</button><button class="secondary" onclick="fcClose()">Close</button></div></div>';
 document.body.appendChild(o);
};
window.fcDone=(id,st)=>{
 const p=db.purchases.find(x=>x.id===id);if(!p)return;
 if(!canCheck()){alert('Only the Accounts Manager (Manager / Admin login) can do the final check.');return}
 if(!ready(p)){alert('The weighment must be closed in Weigh Bridge first.');return}
 if(p.approval==='Rejected'){alert('This bill is Rejected. Edit it and click Resubmit first.');return}
 const note=(document.getElementById('fcn')?.value||'').trim();
 if(st==='ok'&&!['fc1','fc2','fc3'].every(i=>document.getElementById(i)?.checked)){alert('Tick all three checks before marking Entry OK.');return}
 if(st==='correction'&&!note){alert('Write what needs to be corrected in Remarks.');return}
 if(st==='pending'&&current.role!=='Admin'){alert('Only Admin can re-open a finalised bill.');return}
 if(st==='pending'&&advOf(p).length){alert('A payment advice already exists for this bill.');return}
 p.check=st==='pending'?'':st;p.checkBy=current.id;p.checkAt=nowS();p.checkNote=st==='ok'?note:(st==='correction'?note:'');
 audit(st==='ok'?'Final check OK':st==='correction'?'Final check - correction needed':'Final check re-opened',p.gate+' '+p.billno+(note?' · '+note:''));
 save();fcClose();render();
};

/* Payment Advice: only "Entry OK" bills are listed */
const _PA=V['Payment Advice'];
V['Payment Advice']=()=>{
 const all=db.purchases,used=new Set((db.advices||[]).flatMap(a=>a.bills));
 const wait=all.filter(x=>x.check!=='ok'&&!used.has(x.id)&&x.wb!=='Pending'&&(!PV||x.party===PV)).length;
 db.purchases=all.filter(x=>x.check==='ok'||used.has(x.id));
 let h;try{h=_PA()}finally{db.purchases=all}
 const note='<div class="card" style="margin-bottom:14px;background:var(--mint)">ℹ Only bills marked <b>✔ Entry OK</b> (Purchase → Final Check) are listed here.'+(wait?' <b>'+wait+'</b> weighed bill(s) are still waiting for final check. <button class="secondary" onclick="openPage(\'Purchase\')">Go to Purchase</button>':'')+'</div>';
 return h.replace('</h1></div>','</h1></div>'+note);
};

/* Editing a checked bill / its weighment sends it back for re-check */
const _sb=window.saveBill;
window.saveBill=function(t){
 if(t!=='purchase')return _sb(t);
 const p=editingBill&&editingBill.type==='purchase'?db.purchases.find(x=>x.id===editingBill.id):null,was=p&&p.check;
 _sb(t);
 if(p&&was&&!editingBill){p.check='';p.checkNote=was==='ok'?'Bill edited after check – please check again':'';audit('Final check reset (bill edited)',p.gate+' '+p.billno);save();render()}
};
const _ws=window.wbSave;
const sig=x=>[x.net,x.freight,x.vehicle,x.shortage,x.moisture,x.tds,x.expenses].join('|');
window.wbSave=function(){
 const sn=db.purchases.filter(x=>x.check).map(x=>[x,sig(x)]);
 _ws();
 let ch=false;sn.forEach(([x,k])=>{if(sig(x)!==k){x.check='';x.checkNote='Weighment changed – please check again';ch=true}});
 if(ch){save();render()}
};
})();
;
/* ===== V15: 3-stage flow  ① Inward → Gate Entry   ② Weigh Bridge (weigh + Close)   ③ Purchase (Accounts Manager final check) ===== */
(()=>{
const wOf=p=>(db.wbf||[]).find(w=>w.purchaseId===p.id);
const isClosed=w=>!!w&&w.closed!==false;                 /* old weighments (before this update) count as closed */
const ready=p=>p.wb!=='Pending'&&(!wOf(p)||isClosed(wOf(p)));
const advOf=p=>(db.advices||[]).filter(a=>(a.bills||[]).includes(p.id));
const canMgr=()=>!!current&&(current.role==='Admin'||current.role==='Manager');
const nowS=()=>new Date().toLocaleString('en-IN',{day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'});
const stage=p=>p.wb==='Pending'?'<span class="apv">🚪 Gate done · waiting for weighment</span>':!ready(p)?'<span class="apv">⚖ Weighed · close it in Weigh Bridge</span>':p.check==='ok'?'<span class="apv g">✔ Entry OK</span>':p.check==='correction'?'<span class="apv" style="background:#fde8e8;color:#b42318">✎ Correction needed</span>':'<span class="apv" style="background:#e8f0fe;color:#1d4ed8">🧾 In Purchase · final check pending</span>';
const flow=n=>{const s=[['Inward → Gate Entry','Enter gate entry & finish'],['Weigh Bridge','Weigh, finalise weights & Close'],['Purchase','Accounts Manager final check → Entry OK']];
 return '<div class="card" style="margin:0 0 14px;padding:10px 14px"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">'+s.map((x,i)=>'<div style="flex:1;min-width:190px;border-radius:10px;padding:8px 12px;'+(i+1===n?'background:#522295;color:#fff':'background:#f2f0fa;color:#444')+'"><b>'+(i+1)+'. '+x[0]+'</b><br><small>'+x[1]+'</small></div>').join('<span style="font-size:18px">➜</span>')+'</div></div>'};
const addAfterHead=(h,x)=>h.replace('</h1></div>','</h1></div>'+x);

/* ① Gate Entry: stage column */
const _G=V['Gate Entry'];
V['Gate Entry']=()=>{
 let h=_G();
 h=h.replace(/<tr>(?:(?!<\/tr>)[\s\S])*?<\/tr>/g,row=>{
  const m=/editBill\('purchase',(\d+)\)/.exec(row);if(!m)return row;
  const p=db.purchases.find(x=>x.id==m[1]);if(!p)return row;
  return row.replace('<td class="muted">','<td class="nw">'+stage(p)+'</td><td class="muted">');
 }).replace('<th class="nw">Created By</th>','<th class="nw">Stage</th><th class="nw">Created By</th>');
 return addAfterHead(h,flow(1));
};

/* ③ Purchase: only bills whose weighment is closed */
const _P=V['Purchase'];
V['Purchase']=()=>{
 const all=db.purchases;db.purchases=all.filter(ready);
 let h;try{h=_P()}finally{db.purchases=all}
 const wait=all.filter(x=>!ready(x)).length;
 const note='<div class="card" style="margin:0 0 14px;background:#fff8e6">Bills appear here after the <b>weighment is closed</b> in Weigh Bridge.'+(wait?' <b>'+wait+'</b> entr'+(wait>1?'ies are':'y is')+' still at Gate / Weigh Bridge.':'')+'</div>';
 const i=h.indexOf('<div class="card"');
 return i>0?h.slice(0,i)+flow(3)+note+h.slice(i):flow(3)+note+h;
};

/* ② Weigh Bridge: Close / Re-open weighment */
const _W=window.weighbridge;
window.weighbridge=function(){
 let h=_W();
 if(!h.includes('Weigh Bridge – Inward (Gate Entry)'))return h;
 h=addAfterHead(h,flow(2));
 h=h.replace(/<button onclick="wbSave\(\)">(Save|Update) Weighment<\/button>/,(m,a)=>'<button onclick="wbSaveClose()">🔒 '+a+' &amp; Close</button><button class="secondary" onclick="wbSave()">'+a+' Weighment (keep open)</button>');
 const k=h.indexOf('<h2 style="margin:0">Inward Weighments</h2>');
 if(k<0)return h;
 let head=h.slice(0,k),tail=h.slice(k);
 tail=tail.replace(/<tr>(?:(?!<\/tr>)[\s\S])*?<\/tr>/g,row=>{
  if(row.includes('<th>')) return row.replace('<th>Actions</th>','<th>Status</th><th>Actions</th>');
  const m=/wbEdit\((\d+)\)/.exec(row);if(!m)return row;
  const w=db.wbf.find(x=>x.id==m[1]);if(!w)return row;
  const cl=isClosed(w),p=w.purchaseId?db.purchases.find(x=>x.id===w.purchaseId):null;
  const st=cl?'<span class="apv g">🔒 Closed</span>':'<span class="apv">✏ Open</span>';
  const btn=cl?(canMgr()?' <button class="secondary" onclick="wbReopen('+w.id+')">↩ Re-open</button>':''):' <button onclick="wbClose('+w.id+')">🔒 Close</button>';
  const j=row.lastIndexOf('<td>');
  return row.slice(0,j)+'<td>'+st+'</td>'+row.slice(j).replace(/<\/td><\/tr>$/,btn+'</td></tr>');
 });
 return head+tail;
};
const closeW=w=>{w.closed=true;w.closedBy=current.id;w.closedAt=nowS();const p=w.purchaseId?db.purchases.find(x=>x.id===w.purchaseId):null;
 audit('Weighment closed',w.wbf+' '+(w.gatePass||''));save()};
window.wbClose=id=>{const w=db.wbf.find(x=>x.id===id);if(!w||isClosed(w))return;
 if(!confirm('Close weighment '+w.wbf+'?\n\nWeights become FINAL and the bill goes to the Purchase screen for final check.'))return;
 closeW(w);section='Purchase';editingBill=null;render()};
window.wbReopen=id=>{const w=db.wbf.find(x=>x.id===id);if(!w||!isClosed(w))return;
 if(!canMgr()){alert('Only Manager / Admin can re-open a closed weighment.');return}
 const p=w.purchaseId?db.purchases.find(x=>x.id===w.purchaseId):null;
 if(p&&(p.check==='ok'||advOf(p).length)){alert('This bill is already Entry OK / has a payment advice. Re-open the Final Check first (Purchase screen).');return}
 if(!confirm('Re-open weighment '+w.wbf+' for correction?'))return;
 w.closed=false;delete w.closedBy;delete w.closedAt;if(p){p.check='';p.checkNote=''}
 audit('Weighment re-opened',w.wbf);save();render()};

/* new weighments start OPEN; closed ones cannot be edited */
let SC=false;
const _ws=window.wbSave;
window.wbSave=function(){
 const n=db.wbf.length,oa=window.alert;
 window.alert=m=>oa((!SC&&/^Saved /.test(String(m)))?m+'\n\nNext: click 🔒 Close (or use Save & Close) to finalise the weights. Then the bill goes to Purchase.':m);
 try{_ws()}finally{window.alert=oa}
 if(db.wbf.length>n&&db.wbf[0]&&db.wbf[0].closed===undefined){db.wbf[0].closed=false;save()}
};
window.wbSaveClose=function(){
 let msg='';const oa=window.alert;SC=true;
 window.alert=m=>{if(/^Saved |updated\./.test(String(m)))msg=String(m);oa(m)};
 try{window.wbSave()}finally{SC=false;window.alert=oa}
 const mm=/(WBF-\d+)/.exec(msg);
 if(mm){const w=db.wbf.find(x=>x.wbf===mm[1]);if(w){closeW(w);section='Purchase';editingBill=null;render()}}
};
const _we=window.wbEdit;
window.wbEdit=id=>{const w=db.wbf.find(x=>x.id===id);if(w&&isClosed(w)&&!window.WBFORCE&&!(current&&current.role==='Admin')){alert('This weighment is CLOSED (final).\nManager / Admin can re-open it.');return}_we(id)};

/* Entry OK bills are locked for editing */
const _eb=window.editBill;
window.editBill=function(t,id){
 if(t==='purchase'){const p=db.purchases.find(x=>x.id===id);if(p&&p.check==='ok'&&current.role!=='Admin'){alert('This entry is marked Entry OK (final).\nThe Accounts Manager must re-open the Final Check before it can be edited.');return}}
 _eb(t,id)};

/* menu badge: bills waiting for the Accounts Manager */
const _r=window.render;
window.render=function(k){
 _r(k);
 try{const n=db.purchases.filter(x=>ready(x)&&x.check!=='ok').length;
  document.querySelectorAll('#nav button').forEach(b=>{const t=b.textContent.trim();if(n>0&&/^Purchase\s*▾?$/.test(t))b.textContent='Purchase ▾'})}catch(e){}
};
})();
;
/* ===== V16: menu order, auto-flow Gate Entry → Weigh Bridge → Purchase, Payment Advice inside Purchase, Admin edit/delete ===== */
(()=>{
/* menu: Inward, Weigh Bridge, Purchase ... ; no separate Payment Advice menu */
const mv=(n,after)=>{const i=NAV.indexOf(n);if(i>=0)NAV.splice(i,1);NAV.splice(NAV.indexOf(after)+1,0,n)};
mv('Weigh Bridge','Inward');
{const i=NAV.indexOf('Payment Advice');if(i>=0)NAV.splice(i,1)}
const advOf=p=>(db.advices||[]).filter(a=>(a.bills||[]).includes(p.id));
const wbOf=p=>(db.wbf||[]).find(w=>w.purchaseId===p.id);

/* Payment Advice section shown on the Purchase screen itself */
const _P=V['Purchase'];
V['Purchase']=()=>{
 const h=_P();
 let pa=V['Payment Advice']();
 pa=pa.replace(/^<div class="pagehead"><h1>[^<]*<\/h1><\/div>/,'').replace(/^<div class="card" style="margin-bottom:14px;background:var\(--mint\)">[\s\S]*?<\/div>/,'');
 return h+'<div class="sec" id="payadv" style="margin-top:22px">💳 Payment Advice (only Entry OK bills)</div>'+pa;
};
window.fcGoAdv=()=>setTimeout(()=>document.getElementById('payadv')?.scrollIntoView({behavior:'smooth'}),30);
window.fcAdvice=id=>{const p=db.purchases.find(x=>x.id===id);if(!p)return;PV=p.party;editingBill=null;section='Purchase';render();fcGoAdv()};

/* Gate Entry saved → open Weigh Bridge with that entry */
const _sb=window.saveBill;
window.saveBill=function(t){
 if(t!=='purchase')return _sb(t);
 const n=db.purchases.length,editing=!!editingBill;
 _sb(t);
 if(!editing&&db.purchases.length>n){const p=db.purchases[0];if(p&&p.wb==='Pending'&&window.wbOpen)wbOpen(p.gate)}
};

/* Admin only: delete from Final Check */
window.fcDelete=async id=>{
 if(!current||current.role!=='Admin'){alert('Only Admin can delete.');return}
 const p=db.purchases.find(x=>x.id===id);if(!p)return;
 if(advOf(p).length){alert('A payment advice already exists for this bill, so it cannot be deleted.');return}
 const w=wbOf(p);
 if(!confirm('DELETE '+p.serial+' · '+p.gate+' (Bill '+p.billno+')'+(w?'\nand its weighment '+w.wbf:'')+' ?\n\nA backup snapshot is taken first.'))return;
 try{await snapPut('Before delete '+p.billno)}catch(e){}
 audit('Delete purchase (final check)',p.serial+' '+p.gate+' '+p.billno);
 if(w)db.wbf.splice(db.wbf.indexOf(w),1);
 db.purchases.splice(db.purchases.indexOf(p),1);save();fcClose();render();
};
})();
;
/* ===== V17: Unloading Location · Charges/TDS/Broker in Weigh Bridge · Vehicle documents (RC, PAN, TDS, Bank Passbook, Other) ===== */
(()=>{
const vn=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const vMeta=v=>{const k=vn(v);return k?(db.vehicles||[]).find(x=>vn(x.name)===k):null};
const vMake=v=>{let m=vMeta(v);if(!m){m={name:String(v).trim().toUpperCase()};db.vehicles.push(m)}return m};
const hasDoc=(v,t)=>{const m=vMeta(v);return !!(m&&m.docs&&m.docs[t])};
const DT=[['rc','Vehicle RC',1],['pan','PAN Card',0],['tds','TDS Form',0],['bank','Bank Passbook',0],['other','Other Document',0]];
const canDel=()=>!!current&&(current.role==='Admin'||current.role==='Manager');
const fsz=n=>n>1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB';
const nowS=()=>new Date().toLocaleString('en-IN',{day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'});

/* ---- file storage: IndexedDB (files) + details in db.vehicles[].docs ---- */
const idb2=()=>new Promise((res,rej)=>{const r=indexedDB.open('tsr_erp_docs',1);r.onupgradeneeded=()=>r.result.createObjectStore('d',{keyPath:'k'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
const tx=async(mode,fn)=>{const d=await idb2();return new Promise((res,rej)=>{const t=d.transaction('d',mode);const q=fn(t.objectStore('d'));t.oncomplete=()=>res(q&&q.result);t.onerror=()=>rej(t.error)})};
const dPut=o=>tx('readwrite',s=>s.put(o)),dGet=k=>tx('readonly',s=>s.get(k)),dDel=k=>tx('readwrite',s=>s.delete(k));
const shrink=f=>new Promise(res=>{
 if(!/^image\//.test(f.type)||f.size<700*1024)return res(f);
 const img=new Image(),u=URL.createObjectURL(f);
 img.onload=()=>{const s=Math.min(1,1800/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);c.getContext('2d').drawImage(img,0,0,c.width,c.height);
  c.toBlob(b=>{URL.revokeObjectURL(u);res(b&&b.size<f.size?new File([b],f.name.replace(/\.\w+$/,'')+'.jpg',{type:'image/jpeg'}):f)},'image/jpeg',.82)};
 img.onerror=()=>{URL.revokeObjectURL(u);res(f)};img.src=u});
const putDoc=async(veh,type,file)=>{
 if(!/^(image\/|application\/pdf)/.test(file.type)&&!/\.(pdf|png|jpe?g)$/i.test(file.name)){alert('Only PNG, JPG, JPEG or PDF files are allowed.');return false}
 file=await shrink(file);
 if(file.size>10*1048576){alert('File is too large (max 10 MB).');return false}
 const m=vMake(veh);
 await dPut({k:vn(veh)+'|'+type,blob:file,name:file.name,mime:file.type||'application/octet-stream'});
 m.docs=m.docs||{};m.docs[type]={name:file.name,size:file.size,mime:file.type,at:nowS()};
 audit('Vehicle document uploaded',m.name+' · '+type);save();return true};

/* ---- viewer ---- */
let urls=[];
window.docClose=()=>{document.getElementById('docm')?.remove();urls.forEach(u=>URL.revokeObjectURL(u));urls=[]};
const docCard=async(veh,t,l)=>{const r=await dGet(vn(veh)+'|'+t);if(!r)return '<div class="card" style="margin-top:10px"><b>'+l+'</b><p class="muted">File not found on this device.</p></div>';
 const u=URL.createObjectURL(r.blob);urls.push(u);const img=/^image\//.test(r.mime);
 return '<div class="card" style="margin-top:10px"><b>'+l+'</b> <small class="muted">'+esc(r.name)+'</small><div style="margin-top:8px">'+(img?'<a href="'+u+'" target="_blank"><img src="'+u+'" style="max-width:100%;border-radius:8px;border:1px solid #ddd"></a>':'<div style="font-size:40px">📄</div>')+'</div><div class="actions"><a href="'+u+'" target="_blank" style="text-decoration:none"><button class="secondary" type="button">↗ Open</button></a><a href="'+u+'" download="'+esc(r.name)+'" style="text-decoration:none"><button class="secondary" type="button">⬇ Download</button></a></div></div>'};
const showModal=async(veh,types)=>{docClose();const m=vMeta(veh);
 const o=document.createElement('div');o.id='docm';o.style.cssText='position:fixed;inset:0;background:#0008;z-index:99;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:20px 10px';
 o.innerHTML='<div class="card" style="width:min(760px,100%)"><div class="pagehead" style="margin:0"><h2 style="margin:0">📂 Documents – '+esc(m?m.name:veh)+'</h2><button class="secondary" onclick="docClose()">Close</button></div><div id="docmb"><p class="muted">Loading…</p></div></div>';
 document.body.appendChild(o);
 const parts=[];for(const [k,l] of types)if(m&&m.docs&&m.docs[k])parts.push(await docCard(veh,k,l));
 document.getElementById('docmb').innerHTML=parts.length?parts.join(''):'<p class="muted">No documents uploaded for this vehicle yet.</p>'};
window.docView=(v,t)=>{v=decodeURIComponent(v);showModal(v,DT.filter(x=>x[0]===t).map(x=>[x[0],x[1]]))};
window.docViewAll=v=>{v=decodeURIComponent(v);showModal(v,DT.map(x=>[x[0],x[1]]))};
window.docRemove=async(v,t)=>{v=decodeURIComponent(v);if(!canDel()){alert('Only Manager / Admin can remove a document.');return}
 if(!confirm('Remove this document?'))return;const m=vMeta(v);if(!m)return;await dDel(vn(v)+'|'+t);if(m.docs)delete m.docs[t];audit('Vehicle document removed',m.name+' · '+t);save();
 if(document.getElementById('docbox'))dbxRefresh();else render()};

/* ---- Document Upload card (Weigh Bridge) ---- */
const docInner=veh=>{
 if(!String(veh||'').trim())return '<p class="muted">Enter a vehicle number to check document status.</p>';
 const m=vMeta(veh),ev=encodeURIComponent(veh),miss=!hasDoc(veh,'rc');
 return '<div style="margin-top:6px">'+DT.map(([k,l,rq])=>{const d=m&&m.docs&&m.docs[k];
  return '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:8px 0;border-bottom:1px solid #eee"><div style="flex:1 1 150px"><b>'+l+'</b> '+(rq?'<small style="color:#b42318">(required)</small>':'<small class="muted">(optional)</small>')+'</div><div style="flex:2 1 190px">'+(d?'<span style="color:#067647">✔ '+esc(d.name)+'</span> <small class="muted">'+fsz(d.size)+' · '+esc(d.at)+'</small>':'<span class="muted">— Not uploaded</span>')+'</div><div class="actions" style="margin:0"><input type="file" id="df_'+k+'" accept="image/*,application/pdf" style="display:none" onchange="docUp(\''+k+'\',this)"><button type="button" class="secondary" onclick="Q(\'df_'+k+'\').click()">⬆ '+(d?'Replace':'Upload')+'</button>'+(d?'<button type="button" class="secondary" onclick="docView(\''+ev+'\',\''+k+'\')">👁 View</button>':'')+(d&&canDel()?'<button type="button" class="danger" onclick="docRemove(\''+ev+'\',\''+k+'\')">🗑</button>':'')+'</div></div>'}).join('')+'</div>'+
  '<p style="margin:10px 0 0;font-weight:700;color:'+(miss?'#b42318':'#067647')+'">'+(miss?'⚠ Vehicle RC is not uploaded – weighment cannot be saved.':'✔ Required document (RC) uploaded.')+'</p>'+
  '<div class="actions"><button type="button" onclick="docViewAll(\''+ev+'\')">📂 View All Documents</button></div>'};
window.dbxRefresh=()=>{const b=document.getElementById('docbox'),d=document.getElementById('dvh');if(b&&d)b.innerHTML=docInner(d.value)};
window.docUp=async(t,inp)=>{const f=inp.files&&inp.files[0],v=(document.getElementById('dvh')||{}).value||'';inp.value='';if(!f)return;
 if(!v.trim()){alert('Enter the vehicle number first.');return}
 if(await putDoc(v,t,f))dbxRefresh()};
const docCardHtml=()=>'<div class="card" style="border-left:5px solid #f59e0b;margin-bottom:14px"><h2 style="margin:0 0 6px">① Document Upload <small style="color:#9a5b1a">(mandatory before weighment)</small></h2><p class="muted" style="margin:0 0 10px">Upload the vehicle documents here – RC, PAN Card, TDS Form, Bank Passbook. They are saved against the vehicle (also see Items & Masters → Vehicles). Weighment cannot be saved until the Vehicle RC is uploaded. Click <b>View All Documents</b> any time to see everything uploaded.</p><div class="field"><label>Vehicle Number</label><input id="dvh" list="dl_dvh" placeholder="TN-XX-XXXX" autocomplete="off" style="text-transform:uppercase"><datalist id="dl_dvh">'+(db.vehicles||[]).map(x=>'<option value="'+esc(x.name)+'">').join('')+'</datalist></div><div id="docbox"></div></div>';
const bindWB=()=>{const w=document.getElementById('wveh'),d=document.getElementById('dvh');if(!d)return;
 if(w&&!d.value)d.value=w.value;dbxRefresh();
 if(!d._b){d._b=1;d.addEventListener('input',()=>{if(w)w.value=d.value.toUpperCase();dbxRefresh()})}
 if(w&&!w._b){w._b=1;w.addEventListener('input',()=>{d.value=w.value;dbxRefresh()})}};

/* ---- Weigh Bridge screen ---- */
const _W=window.weighbridge;
window.weighbridge=function(){
 let h=_W();
 const ti=h.indexOf('✎ Print Header</button></div>');
 if(ti>0){const k=ti+'✎ Print Header</button></div>'.length;h=h.slice(0,k)+docCardHtml()+h.slice(k)}
 setTimeout(bindWB,0);
 if(!h.includes('Weigh Bridge – Inward (Gate Entry)'))return h;
 h=h.replace('<h2>New Weighment</h2>','<h2>② New Weighment</h2>');
 /* unloading location of the gate entry */
 const gm=/Gate Entry (GE-\d+) – Purchase Bill Details/.exec(h);
 if(gm){const p=db.purchases.find(x=>x.gate===gm[1]);
  if(p)h=h.replace(/(<label>Unloading Date<\/label><b>[^<]*<\/b><\/div>)/,'$1<div class="field"><label>Unloading Location</label><b>'+esc(p.location||'—')+'</b></div>')}
 /* Charges, TDS & Broker section (moved together with Lorry Freight) */
 const em=/Edit Weighment (WBF-\d+)/.exec(h),e=em?db.wbf.find(x=>x.wbf===em[1]):null;
 const grab=re=>{const m=re.exec(h);if(!m)return '';h=h.replace(m[0],'');return m[0]};
 let fr=grab(/<div class="field"><label>Freight \(₹\)<\/label><input id="wfa"[^>]*><\/div>/);
 let ot=grab(/<div class="field"><label>Others \(₹\)<\/label><input id="woth"[^>]*><\/div>/);
 let td=grab(/<div class="field"><label>TDS on Bill \(₹\)<\/label><input id="wptds"[^>]*><\/div>/);
 let br=grab(/<div class="field"><label>Broker<\/label><input id="wbro"[\s\S]*?<\/datalist><\/div>/);
 if(fr&&ot&&td&&br){
  fr=fr.replace('Freight (₹)','Lorry Freight (₹)');ot=ot.replace('Others (₹)','Other Expenses (₹)');td=td.replace('TDS on Bill (₹)','TDS Amount (₹)');
  br=br.replace(/(<input id="wbro"[^>]*>)/,'<div class="inl">$1<button type="button" class="addb" onclick="addM(\'brokers\',\'wbro\')">+<br>Add</button></div>');
  const nf=(l,id,v)=>'<div class="field"><label>'+l+'</label><input id="'+id+'" type="number" placeholder="0.00" value="'+(+v||0)+'" step=".01"></div>';
  const sec='<div class="sec">Charges, TDS & Broker</div><div class="formgrid">'+fr+ot+nf('Round Off (₹)','wro',e&&e.roundoff)+td+br+nf('Broker Commission (₹)','wbc',e&&e.commission)+'</div>\n';
  h=h.replace('<div class="sec">Lorry Freight Details</div>',sec+'<div class="sec">Lorry Freight Details</div>');
  h=h.replace('Bill Adjustments & Enclosures','Enclosures');
 }
 return h;
};

/* save round off + broker commission with the weighment; RC mandatory */
const _ws=window.wbSave;
window.wbSave=function(){
 const veh=(val('wveh')||'').trim();
 if(veh&&!hasDoc(veh,'rc')){alert('Vehicle RC of '+veh.toUpperCase()+' is not uploaded.\n\nUpload it in ① Document Upload (top of this screen) before saving the weighment.');return}
 const ro=+val('wro')||0,bc=+val('wbc')||0,oa=window.alert;let msg='';
 window.alert=m=>{if(/^Saved |updated\./.test(String(m)))msg=String(m);oa(m)};
 try{_ws()}finally{window.alert=oa}
 const mm=/(WBF-\d+)/.exec(msg);
 if(mm){const rec=db.wbf.find(x=>x.wbf===mm[1]);
  if(rec){rec.roundoff=ro;rec.commission=bc;const p=db.purchases.find(x=>x.id===rec.purchaseId);if(p){p.roundoff=ro;p.commission=bc;p.broker=rec.broker||p.broker||''}save()}}
};
const _sw=window.saveWbf;
window.saveWbf=function(){
 const veh=(val('wveh')||'').trim();
 if(veh&&!hasDoc(veh,'rc')&&!String(val('wtype')||'').startsWith('Out')){alert('Vehicle RC of '+veh.toUpperCase()+' is not uploaded.\n\nUpload it in ① Document Upload (top of this screen) before saving the weighment.');return}
 return _sw()};

/* ---- Gate Entry: Unloading Location next to Unloading Date ---- */
const _G=V['Gate Entry'];
V['Gate Entry']=()=>{
 let h=_G();
 const loc='<div class="field"><label>Unloading Location</label><div class="inl"><input id="uloc" list="dl_uloc" placeholder="Select / type location" autocomplete="off"><button type="button" class="addb" onclick="addM(\'locations\',\'uloc\')">+<br>Add</button></div><datalist id="dl_uloc">'+(db.locations||[]).map(x=>'<option value="'+esc(x.name)+'">').join('')+'</datalist></div>';
 return h.replace('<input id="unloadDate" type="date"></div>','<input id="unloadDate" type="date"></div>'+loc);
};
const _sb=window.saveBill;
window.saveBill=function(t){
 if(t!=='purchase')return _sb(t);
 const loc=(val('uloc')||'').trim(),n=db.purchases.length,eid=editingBill&&editingBill.type==='purchase'?editingBill.id:null;
 if(loc&&!(db.locations||[]).some(x=>x.name===loc)){db.locations=db.locations||[];db.locations.push({name:loc})}
 _sb(t);
 const p=eid?db.purchases.find(x=>x.id===eid):(db.purchases.length>n?db.purchases[0]:null);
 if(p&&p.location!==loc){p.location=loc;save()}
};
const _eb=window.editBill;
window.editBill=function(t,id){
 _eb(t,id);
 if(t==='purchase'&&editingBill&&editingBill.id===id){const p=db.purchases.find(x=>x.id===id),i=document.getElementById('uloc');if(p&&i)i.value=p.location||''}
};

/* ---- Items & Masters → Vehicles tab (with documents) ---- */
let VE=-1;
const _M=V['Items & Masters'];
V['Items & Masters']=()=>{
 const h=_M(),mk='<div class="card"><h2 style="text-align:center">Add Vehicle</h2>',i=h.indexOf(mk);
 if(i<0)return h;
 const e=VE>=0?db.vehicles[VE]:null,fv=(k)=>esc((e&&e[k])||'');
 const fl=(l,id,ph,v,ex)=>'<div class="field"><label>'+l+'</label><input id="'+id+'" placeholder="'+ph+'" value="'+v+'" '+(ex||'')+'></div>';
 const up=(l,k,rq)=>{const d=e&&e.docs&&e.docs[k];return '<div class="field"><label>'+l+(rq?' <b style="color:#b42318">(REQUIRED)</b>':' (OPTIONAL)')+'</label><input type="file" id="vf_'+k+'" accept="image/*,application/pdf">'+(d?'<small style="color:#067647">✔ '+esc(d.name)+'</small>':'')+'</div>'};
 const form=(e?'<div class="card" style="background:#fff7e0;margin-bottom:10px">Editing vehicle <b>'+esc(e.name)+'</b> – change the details / upload documents and click Update.</div>':'')+
 '<div class="card"><h2 style="text-align:center">'+(e?'Edit':'Add')+' Vehicle</h2><div class="formgrid" style="grid-template-columns:1fr 1fr 1fr">'+
 fl('Vehicle Number *','vm_no','TN-XX-XXXX',fv('name'),e?'readonly class="readonly"':'style="text-transform:uppercase"')+fl('Driver Name','vm_drv','Driver name',fv('driver'))+fl('Driver Contact','vm_con','+91 XXXXX XXXXX',fv('contact'))+
 fl('PAN Card Number','vm_pan','ABCDE1234F',fv('pan'),'maxlength="10" style="text-transform:uppercase"')+up('PAN Card Upload','pan',0)+up('RC Scan','rc',1)+up('TDS Form Scan','tds',0)+up('Bank Passbook','bank',0)+up('Other Document','other',0)+
 '</div><div class="field" style="margin-top:10px"><label>Notes</label><input id="vm_notes" placeholder="Remarks or additional information" value="'+fv('notes')+'"></div><small class="muted">RC scan is mandatory. Accepted document formats: PNG, JPG, JPEG and PDF.</small><div class="actions"><button onclick="vmSave()">'+(e?'Update Vehicle':'Save Vehicle')+'</button><button class="secondary" onclick="VEset(-1)">'+(e?'Cancel Edit':'Clear')+'</button></div></div>';
 const rows=db.vehicles.map((x,ix)=>[x,ix]);
 const badge=(x,k)=>x.docs&&x.docs[k]?'<span style="color:#067647">✔</span>':'<span class="muted">—</span>';
 const list='<div class="card" style="margin-top:14px"><div class="pagehead" style="margin:0"><h2 style="margin:0">Vehicles List</h2><button onclick="render()">↻ Refresh</button></div>'+
  tbl(['#','Vehicle','Driver','Contact','PAN','RC','PAN Card','TDS','Bank','Other','Actions'],rows.map(([x,ix],n)=>[n+1,'<b>'+esc(x.name)+'</b>',esc(x.driver||'—'),esc(x.contact||'—'),esc(x.pan||'—'),badge(x,'rc'),badge(x,'pan'),badge(x,'tds'),badge(x,'bank'),badge(x,'other'),'<button class="secondary" onclick="VEset('+ix+')">Edit</button> <button class="secondary" onclick="docViewAll(\''+encodeURIComponent(x.name)+'\')">📂 Docs</button>']))+'</div>';
 return h.slice(0,i)+form+list;
};
window.VEset=ix=>{VE=ix;render();scrollTo(0,0)};
window.vmSave=async()=>{
 const no=(val('vm_no')||'').trim().toUpperCase();if(!no){alert('Vehicle Number is required.');return}
 const pan=(val('vm_pan')||'').trim().toUpperCase();if(pan&&!/^[A-Z]{5}\d{4}[A-Z]$/.test(pan)){alert('PAN must be 10 characters like ABCDE1234F (or leave blank).');return}
 const ex=VE>=0?db.vehicles[VE]:vMeta(no);
 if(VE<0&&ex){alert('This vehicle already exists. Use Edit in the list to add documents.');return}
 const files={};DT.forEach(([k])=>{const f=document.getElementById('vf_'+k);if(f&&f.files&&f.files[0])files[k]=f.files[0]});
 if(!files.rc&&!(ex&&ex.docs&&ex.docs.rc)){alert('RC scan is required. Please choose the vehicle RC file.');return}
 const m=ex||vMake(no);m.name=no;m.driver=(val('vm_drv')||'').trim();m.contact=(val('vm_con')||'').trim();m.pan=pan;m.notes=(val('vm_notes')||'').trim();
 let ok=true;for(const k in files){if(!(await putDoc(no,k,files[k])))ok=false}
 audit(VE>=0?'Edit vehicle':'Add vehicle',no);save();VE=-1;render();
 if(!ok)alert('Vehicle saved, but some files were not uploaded. Open Edit and upload them again.')};
})();
;
/* ===== V18: Payment Advice = Bill Amount + Others − TDS − Lorry Freight − Broker Commission + Round Off − deductions (same basis as the Weight & Freight Report) ===== */
(()=>{
const inr=n=>'₹'+(+n||0).toLocaleString('en-IN',{maximumFractionDigits:2});
const wOf=p=>(db.wbf||[]).find(w=>w.wbf===p.slip)||(db.wbf||[]).find(w=>w.purchaseId===p.id)||{};
const parts=p=>{const w=wOf(p),amt=+p.amount||0,oth=+(w.others??p.expenses)||0,tds=+(w.ptds??p.tds)||0,fr=(+w.freight||0)-(+w.advance||0)-(+w.ftds||0),ro=+(p.roundoff??w.roundoff)||0,bcm=+(p.commission??w.commission)||0;
 return {amt,oth,tds,fr,ro,bcm,pv:amt+oth-tds-fr-bcm+ro}};
window.payParts=parts;
const S=(b,k)=>b.reduce((n,x)=>n+parts(x)[k],0);
const set=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=inr(v)};

window.payCalc=function(){
 const b=picked(),t=S(b,'amt'),o=S(b,'oth'),td=S(b,'tds'),f=S(b,'fr'),ro=S(b,'ro'),bc=S(b,'bcm');
 Q('pn').textContent=b.length;set('pt',t);set('poth',o);set('ptds',td);set('pfr',f);set('pro',ro);set('pbc',bc);
 set('pnet',t+o-td-f-bc+ro-(+val('pded')||0)-(+val('pcom')||0))};

window.genAdvice=function(){
 const b=picked();if(!PV||!b.length){alert('Select a vendor and at least one bill.');return}
 const t=S(b,'amt'),o=S(b,'oth'),td=S(b,'tds'),f=S(b,'fr'),ro=S(b,'ro'),bc=S(b,'bcm'),ded=+val('pded')||0,com=+val('pcom')||0;
 const a={id:'PA-'+pad(db.advices.length+1,5),date:today(),vendor:PV,bills:b.map(x=>x.id),total:t,oth:o,tds:td,fr:f,round:ro,bcomm:bc,ded,comm:com,net:t+o-td-f-bc+ro-ded-com,notes:val('pnotes'),
  by:current.id,at:new Date().toLocaleString('en-IN',{day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'})};
 db.advices.unshift(a);audit('Payment advice',a.id+' '+PV);save();render();printAdvice(a.id)};

const _PA=V['Payment Advice'];
V['Payment Advice']=()=>{
 let h=_PA();
 const row=(l,id,sg)=>'<div style="display:flex;justify-content:space-between;gap:20px;padding:3px 0"><span>'+l+'</span><b id="'+id+'">₹0</b></div>';
 h=h.replace('<p>Selected: <b id="pn">0</b> bill(s) &nbsp; Bills total: <b id="pt">₹0</b> &nbsp; Net payable after deductions: <b id="pnet">₹0</b></p>',
  '<div class="card" style="background:var(--mint);max-width:460px;margin:12px 0"><div>Selected: <b id="pn">0</b> bill(s)</div>'+
  row('Bills Total (Bill Amount)','pt')+row('Add: Others (Other Expenses)','poth')+row('Less: TDS Amount','ptds')+row('Less: Lorry Freight (after advance / TDS)','pfr')+row('Less: Broker Commission','pbc')+row('Add: Round Off','pro')+
  '<div style="display:flex;justify-content:space-between;gap:20px;padding:6px 0 0;margin-top:4px;border-top:2px solid #522295;font-size:16px"><span>Net Payable (after Other Deductions &amp; Draft Commission)</span><b id="pnet" style="color:#341857">₹0</b></div></div>');
 /* bills to pick: show net Lorry Freight and Payment Value */
 h=h.replace('<th>Bill Amount</th>','<th>Bill Amount</th><th>Payment Value</th>');
 h=h.replace(/<tr>(?:(?!<\/tr>)[\s\S])*?<\/tr>/g,r=>{
  const m=/class="pb" value="(\d+)"/.exec(r);
  if(m){const p=db.purchases.find(x=>x.id==m[1]);if(!p)return r;const q=parts(p),c=r.split('</td>');
   if(c.length>9){c[7]='<td>'+inr(q.fr);c[8]=c[8]+'</td><td><b>'+inr(q.pv)+'</b>'}return c.join('</td>')}
  const k=/printAdvice\('([^']+)'\)/.exec(r);
  if(k){const a=db.advices.find(x=>x.id===k[1]);if(!a)return r;const c=r.split('</td>'),o=[];
   c.forEach((x,i)=>{o.push(x);if(i===4)o.push('<td>'+inr(a.oth),'<td>'+inr(a.tds),'<td>'+inr(a.fr));if(i===6)o.push('<td>'+inr(a.round),'<td>'+inr(a.bcomm))});
   return o.join('</td>')}
  return r});
 h=h.replace('<th>Bills Total</th>','<th>Bills Total</th><th>Others (+)</th><th>TDS (−)</th><th>Lorry Freight (−)</th>').replace('<th>Draft Comm.</th>','<th>Draft Comm.</th><th>Round Off (+)</th><th>Broker Comm. (−)</th>');
 return h};
})();
;
/* ===== V19: Gate Entry – no Purchase Serial (Gate Entry Auto first) · Unloading Date auto, Bill Date empty · type-in calculator (no buttons) ===== */
(()=>{
const _G=V['Gate Entry'];
V['Gate Entry']=()=>{
 let h=_G();
 const sm=/<div class="field"><label>Purchase Serial No\.<\/label><input id="serial"[^>]*><\/div>/.exec(h);
 if(sm){const sv=/value="([^"]*)"/.exec(sm[0]);h=h.replace(sm[0],'<input id="serial" type="hidden" value="'+(sv?sv[1]:'')+'">')}
 const gm=/<div class="field"><label>Gate Entry No\. \(Auto\)<\/label><input id="gate"[^>]*><\/div>/.exec(h);
 if(gm){h=h.replace(gm[0],'');h=h.replace('<div class="sec">Bill Details</div><div class="formgrid">','<div class="sec">Bill Details</div><div class="formgrid">'+gm[0])}
 h=h.replace(/<input id="date" type="date" value="[^"]*">/,'<input id="date" type="date">');
 h=h.replace('<input id="unloadDate" type="date">','<input id="unloadDate" type="date" value="'+today()+'">');
 
 return h};

/* ---------- type-in calculator (amount fields) ---------- */
const DP={weight:2,rate:10,amount:2,bags:0,pded:2,pcom:2};
const isEx=v=>/[+*\/×÷x()%=−,]|into|by|plus|minus|times|divide|multipl|upon|.-/i.test(String(v||''));
const evalExpr=s=>{let i=0;const bad=()=>{throw 0};
 const number=()=>{const m=/^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));if(!m)bad();i+=m[1].length;return parseFloat(m[1])};
 const primary=()=>{let v;if(s[i]==='('){i++;v=expr();if(s[i]!==')')bad();i++}else v=number();while(s[i]==='%'){i++;v/=100}return v};
 const factor=()=>{if(s[i]==='-'){i++;return -factor()}if(s[i]==='+'){i++;return factor()}return primary()};
 const term=()=>{let v=factor();while(s[i]==='*'||s[i]==='/'){const o=s[i++],r=factor();v=o==='*'?v*r:v/r}return v};
 const expr=()=>{let v=term();while(s[i]==='+'||s[i]==='-'){const o=s[i++],r=term();v=o==='+'?v+r:v-r}return v};
 const v=expr();if(i!==s.length)bad();return v};
const calc=s=>{s=String(s).toLowerCase().replace(/divided\s*by|divide|upon|÷|by/g,'/').replace(/multiplied\s*by|multiply|times|into|[×x]/g,'*').replace(/plus/g,'+').replace(/minus|−/g,'-').replace(/[,=\s]/g,'');
 if(!s||!/^[0-9+\-*\/().%]+$/.test(s))return null;
 try{const v=evalExpr(s);return Number.isFinite(v)?v:null}catch(e){return null}};
const hasOp=v=>/[+*\/×÷x%(]|into|by|plus|minus|times|divide|multipl|upon|.-/i.test(String(v||''));
const fmt=(v,d)=>String(+v.toFixed(d));
const refreshAfter=el=>{if(el.id==='pded'||el.id==='pcom'){if(window.payCalc)payCalc()}else if(window.pc)pc(el.id)};
function commit(el){clearTimeout(el._t);if(!isEx(el.value))return;const v=calc(el.value);
 if(v===null)return;
 el.style.outline='';el.value=fmt(v,DP[el.id]??2);refreshAfter(el)}
const commitAll=()=>Object.keys(DP).forEach(i=>{const e=document.getElementById(i);if(e&&e._calc)commit(e)});
const attach=()=>{if(section!=='Gate Entry'&&section!=='Purchase')return;
 Object.keys(DP).forEach(id=>{const el=document.getElementById(id);if(!el||el._calc)return;el._calc=1;
  el.type='text';el.setAttribute('inputmode','text');el.removeAttribute('step');el.autocomplete='off';
  el.addEventListener('input',()=>{clearTimeout(el._t);
   if(/=\s*$/.test(el.value)){el.value=el.value.replace(/=+\s*$/,'');commit(el);return}
   if(hasOp(el.value)&&/[0-9)%]\s*$/.test(el.value)&&calc(el.value)!==null)el._t=setTimeout(()=>{if(document.getElementById(el.id)===el&&hasOp(el.value))commit(el)},1200)});
  el.addEventListener('change',()=>commit(el));
  el.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();commit(el)}})})};
const _pc=window.pc;
window.pc=function(s){if(['weight','rate','amount'].some(i=>{const e=document.getElementById(i);return e&&isEx(e.value)}))return;if(_pc)_pc(s)};
const _sb=window.saveBill;window.saveBill=function(t){commitAll();return _sb(t)};
const _ga=window.genAdvice;window.genAdvice=function(){commitAll();return _ga()};
const _r=window.render;
window.render=function(k){_r(k);setTimeout(attach,0)};
setTimeout(attach,0);
})();
;
/* ===== V20: Party "+ Add" opens "New Supplier / Party" form (same layout as the reference) ===== */
(()=>{
const _add=window.addM;
const pk=()=>(db.parties||[]).filter(x=>!x.kind||x.kind==='purchase');
const close=()=>document.getElementById('partym')?.remove();
window.partyModal=id=>{
 close();const cur=(val(id)||'').trim();
 const f=(l,i,ph,ex)=>'<div style="margin-bottom:12px"><div style="font-size:11px;font-weight:800;letter-spacing:.5px;color:#4a6a55;margin-bottom:5px;text-transform:uppercase">'+l+'</div><input id="'+i+'" placeholder="'+ph+'" autocomplete="off" style="width:100%;box-sizing:border-box;border:1px solid #d3e4d9;border-radius:10px;padding:11px 12px;font-size:15px" '+(ex||'')+'></div>';
 const o=document.createElement('div');o.id='partym';
 o.style.cssText='position:fixed;inset:0;background:#0007;z-index:99;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:40px 12px';
 o.innerHTML='<div style="width:min(520px,100%);background:#fff;border-radius:14px;overflow:hidden;box-shadow:0 12px 40px #0004"><div style="background:#17603a;color:#fff;padding:15px 20px;display:flex;justify-content:space-between;align-items:center"><b style="font-size:16px">+ New Supplier / Party</b><span style="cursor:pointer;font-size:24px;line-height:1" onclick="partyClose()">✕</span></div><div style="padding:20px">'+
 f('Party Name *','pm_name','e.g. KAVYA TRADERS','style="width:100%;box-sizing:border-box;border:2px solid #17a34a;border-radius:10px;padding:11px 12px;font-size:15px;text-transform:uppercase"')+f('City','pm_city','e.g. MADURAI','style="width:100%;box-sizing:border-box;border:1px solid #d3e4d9;border-radius:10px;padding:11px 12px;font-size:15px;text-transform:uppercase"')+f('Address','pm_addr','Optional')+
 f('Contact Number *','pm_mob','Required if no GST number','type="tel" inputmode="numeric" maxlength="15" style="width:100%;box-sizing:border-box;border:1px solid #d3e4d9;border-radius:10px;padding:11px 12px;font-size:15px"')+f('GST Number','pm_gst','Optional','maxlength="15" style="width:100%;box-sizing:border-box;border:1px solid #d3e4d9;border-radius:10px;padding:11px 12px;font-size:15px;text-transform:uppercase"')+
 '<div style="display:flex;justify-content:flex-end;gap:10px;margin-top:6px"><button type="button" style="background:#dff5e6;color:#17603a;border:0;border-radius:10px;padding:11px 20px;font-weight:700" onclick="partyClose()">Cancel</button><button type="button" style="background:#17a34a;color:#fff;border:0;border-radius:10px;padding:11px 20px;font-weight:700" onclick="partySave(\''+id+'\')">Save Party</button></div></div></div>';
 document.body.appendChild(o);document.getElementById('pm_name').value=cur;setTimeout(()=>document.getElementById('pm_name').focus(),50)};
window.partyClose=close;
window.partySave=id=>{
 const g=i=>(document.getElementById(i).value||'').trim();
 const name=g('pm_name').toUpperCase(),city=g('pm_city').toUpperCase(),addr=g('pm_addr'),gst=g('pm_gst').toUpperCase(),mob=g('pm_mob').replace(/[\s-]/g,'');
 if(!name){alert('Party Name is required.');return}
 if(!gst&&!mob){alert('Contact Number is required if there is no GST number.');return}
 if(mob&&!/^\+?\d{10,13}$/.test(mob)){alert('Contact Number must be 10 digits.');return}
 if(gst&&!/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]$/.test(gst)){alert('GST Number must be a valid 15-character GSTIN (or leave it blank).');return}
 let p=pk().find(x=>String(x.name).toUpperCase()===name);
 if(p){alert('This party already exists – it has been selected.')}
 else{p={name,city,address:addr,mobile:mob,gst,kind:'purchase'};db.parties.push(p);audit('Add master','parties: '+name);save()}
 close();
 const inp=document.getElementById(id);if(inp)inp.value=p.name;
 const dl=document.getElementById('dl_'+id);if(dl)dl.innerHTML=pk().map(x=>'<option value="'+esc(x.name)+'">').join('');
 if(window.chks)chks()};
window.addM=function(key,id){if(key==='parties')return partyModal(id);return _add(key,id)};
})();
;
/* ===== V21: Gate Entry form in 3 sections – ① Inward Details ② Party Details ③ Bill Details ===== */
(()=>{
const _G=V['Gate Entry'];
V['Gate Entry']=()=>{
 const h=_G(),t=document.createElement('template');t.innerHTML=h;
 const c=t.content,F=id=>{const e=c.querySelector('#'+id);return e?e.closest('.field'):null};
 const secs=[...c.querySelectorAll('.sec')];
 const s1=secs.find(x=>/^Bill Details/.test(x.textContent.trim())),s2=secs.find(x=>/^Party/.test(x.textContent.trim())),s3=secs.find(x=>/^Item, Weight/.test(x.textContent.trim()));
 if(!s1||!s2||!s3||!F('gate')||!F('billno')||!F('weight'))return h;
 const g1=s1.nextElementSibling,g2=s2.nextElementSibling,g3=s3.nextElementSibling;
 s1.textContent='Inward Details';
 s2.innerHTML='Party Details <i>(Party Name must be from Master Data)</i>';
 s3.textContent='Bill Details';
 /* ① Inward Details */
 ['gate','unloadDate','uloc'].forEach(i=>{const f=F(i);if(f)g1.appendChild(f)});
 const sr=c.querySelector('#serial');if(sr)g1.appendChild(sr);
 /* ② Party Details */
 ['party','paddr','pgst','pmob'].forEach(i=>{const f=F(i);if(f)g2.appendChild(f)});
 /* ③ Bill Details */
 ['billno','date','vehicle','category','item','weight','bags','rate','amount'].forEach(i=>{const f=F(i);if(f)g3.appendChild(f)});
 return t.innerHTML;
};
})();
;
/* ===== V22: Weigh Bridge – signed weight difference (no "Final – Bill Weight"); Purchase shows weighed bills waiting to be closed; accurate Rate / Amount ===== */
(()=>{
const n0=n=>(+n||0).toLocaleString('en-IN',{maximumFractionDigits:2});
const sg=v=>v>0?'+'+n0(v):v<0?'-'+n0(-v):'0';
const wOf=p=>(db.wbf||[]).find(w=>w.purchaseId===p.id);
const isClosed=w=>!!w&&w.closed!==false;
const ready=p=>p.wb!=='Pending'&&(!wOf(p)||isClosed(wOf(p)));

/* ---- Weigh Bridge (Inward): Net Shortage / Deduction = Weighbridge weight − Bill weight, with + / − ---- */
const _W=window.weighbridge;
window.weighbridge=function(){
 let h=_W();
 if(!h.includes('Weigh Bridge – Inward (Gate Entry)'))return h;
 const gm=/Gate Entry (GE-\d+) – Purchase Bill Details/.exec(h),p=gm?db.purchases.find(x=>x.gate===gm[1]):null;
 h=h.replace(/<div class="field"><label>Final [–−-] Bill Weight \(KG\)<\/label><input id="wdif"[^>]*><\/div>/,'');
 h=h.replace(/<input id="wsh"[^>]*>/,'<input id="wsh" class="readonly" readonly placeholder="Auto: weighbridge − bill" style="font-weight:700"><input type="hidden" id="wbill" value="'+(p?(+p.weight||0):0)+'">');
 h=h.replace('<label>Net Shortage / Deduction (KG)</label>','<label>Net Shortage / Deduction (KG) <small style="text-transform:none;font-weight:400">( + more than bill · − less than bill )</small></label>');
 setTimeout(()=>{if(window.wbCalc)wbCalc()},0);
 return h;
};
window.wbCalc=function(){
 const v=id=>document.getElementById(id);
 if(v('wtf'))v('wtf').value=((+val('wfa')||0)-(+val('wadv')||0)-(+val('wftds')||0)).toFixed(2);
 if(!v('wnet'))return;
 const g=+val('wgr')||0,t=+val('wta')||0,bw=+val('wbill')||0,ok=g>t,n=g-t;
 v('wnet').value=ok?n.toFixed(2):'';if(v('wfin'))v('wfin').value=ok?n.toFixed(2):'';
 if(v('wsh')){if(ok&&bw>0){const d=+(n-bw).toFixed(2);v('wsh').value=d>0?'+'+d:d<0?'-'+Math.abs(d):'0'}else v('wsh').value=''}
};
const _ws=window.wbSave;
window.wbSave=function(){
 const sh=document.getElementById('wsh');if(sh)sh.value='0';       /* the shown difference is informational: nothing is deducted */
 try{return _ws()}finally{if(document.getElementById('wsh')&&window.wbCalc)wbCalc()}
};

/* ---- Purchase: weighed bills that are still open are listed here with a Close button ---- */
const _P=V['Purchase'];
V['Purchase']=()=>{
 let h=_P();
 const W=db.purchases.filter(x=>x.wb!=='Pending'&&!ready(x));
 if(W.length){
  const rows=W.map(p=>{const w=wOf(p);return '<tr><td>'+esc(p.gate)+'</td><td>'+esc(p.party)+'</td><td>'+esc(p.vehicle||'—')+'</td><td>'+esc(w?w.wbf:'—')+'</td><td>'+(w?sg(+((+w.net||0)-(+p.weight||0)).toFixed(2)):'—')+'</td><td><button class="secondary" onclick="editBill(\'purchase\','+p.id+')">✎ Edit</button> '+(w?'<button onclick="wbClose('+w.id+')">🔒 Close &amp; send to Purchase</button>':'')+'</td></tr>'}).join('');
  const card='<div class="card" style="margin:0 0 14px;background:#fff8e6"><h2 style="margin:0 0 8px">⚖ Weighed – waiting to be closed ('+W.length+')</h2><p class="muted" style="margin:0 0 8px">Close the weighment to bring the bill into the Purchase list for the Accounts Manager final check.</p><div class="tablewrap"><table><tr><th>Gate Entry</th><th>Party</th><th>Vehicle</th><th>WBF No.</th><th>Weight Diff. (KG)</th><th>Action</th></tr>'+rows+'</table></div></div>';
  const k=h.indexOf('<div class="card" style="margin:0 0 14px;background:var(--mint)"><b>Final Check:</b>');
  h=k>0?h.slice(0,k)+card+h.slice(k):card+h;
 }
 return h;
};

/* ---- Gate Entry: rate is always derived accurately from amount ÷ weight ---- */
const _pc=window.pc;
window.pc=function(s){
 _pc(s);
 const g=id=>document.getElementById(id);
 if(!g('weight')||!g('amount')||!g('rate'))return;
 const isE=v=>/[+*\/×÷x()%=−,]|into|by|plus|minus|times|divide|multipl|upon|.-/i.test(String(v||''));
 if(['weight','rate','amount'].some(i=>isE(g(i).value)))return;
 const w=+g('weight').value||0,a=+g('amount').value||0,r=+g('rate').value||0;
 if(w>0&&a>0&&(s==='amount'||(s==='weight'&&!(r>0)))&&Math.abs(w*r-a)>0.005)g('rate').value=String(+(a/w).toFixed(10));
};
})();
;
/* ===== V23: Weigh Bridge – "Weigh Bridge Weights" + "Quality Inspection Report" sections ===== */
(()=>{
const _W=window.weighbridge;
window.weighbridge=function(){
 const h=_W();
 if(!h.includes('Weigh Bridge – Inward (Gate Entry)'))return h;
 const t=document.createElement('template');t.innerHTML=h;const c=t.content;
 const F=id=>{const e=c.querySelector('#'+id);return e?e.closest('.field'):null};
 const sec=[...c.querySelectorAll('.sec')].find(x=>x.textContent.trim()==='Weights');
 if(!sec||!F('wgr')||!F('wsh'))return h;
 const grid=sec.nextElementSibling,em=/Edit Weighment (WBF-\d+)/.exec(h),e=em?db.wbf.find(x=>x.wbf===em[1]):null;
 sec.textContent='Weigh Bridge Weights';
 const fin=F('wfin');if(fin)fin.remove();
 const sh=F('wsh').querySelector('label');if(sh)sh.textContent='Weight Shortage (KG)';
 ['wgr','wta','wnet','wsh'].forEach(i=>{const f=F(i);if(f)grid.appendChild(f)});
 const q=document.createElement('div');q.className='sec';q.textContent='Quality Inspection Report';
 const g=document.createElement('div');g.className='formgrid';
 const nf=(l,id,ph,v)=>{const d=document.createElement('div');d.className='field';d.innerHTML='<label>'+l+'</label><input id="'+id+'" placeholder="'+ph+'" autocomplete="off">';d.querySelector('input').setAttribute('value',v||'');return d};
 const mo=F('wmo');if(mo)g.appendChild(mo);
 g.appendChild(nf('Quality Shortage','wqs','Shortage details',e&&e.qualityShortage));
 g.appendChild(nf('Quality Ratio','wqr','e.g. 65:35',e&&e.qualityRatio));
 g.appendChild(nf('Other','wqo','Other observations',e&&e.other));
 grid.after(q);q.after(g);
 return t.innerHTML;
};
/* save the quality report fields with the weighment */
const _ws=window.wbSave;
window.wbSave=function(){
 const q=['wqs','wqr','wqo'].map(i=>(val(i)||'').trim());
 let msg='';const oa=window.alert;
 window.alert=m=>{if(/^Saved |updated\./.test(String(m)))msg=String(m);oa(m)};
 try{_ws()}finally{window.alert=oa}
 const mm=/(WBF-\d+)/.exec(msg);
 if(mm){const rec=db.wbf.find(x=>x.wbf===mm[1]);if(rec){rec.qualityShortage=q[0];rec.qualityRatio=q[1];rec.other=q[2];save()}}
};
})();
;
/* ===== V24: Edit from the Purchase screen opens the edit form inside Purchase (not Inward / Weigh Bridge) ===== */
(()=>{
const _eb=window.editBill;
window.editBill=function(t,id){
 window.EF=section;                      /* the screen the Edit button was clicked on */
 const r=_eb(t,id);
 if(t==='purchase'&&window.EF==='Purchase')setTimeout(()=>window.scrollTo(0,0),40);
 return r};
const _P=V['Purchase'];
V['Purchase']=()=>{
 let h=_P();
 if(editingBill&&editingBill.type==='purchase'){
  const g=V['Gate Entry'](),a=g.indexOf('<div class="card"><h2'),z0=g.indexOf('<!--GE-FORM-END-->'),z=z0>0?z0:g.indexOf('<div class="card" style="margin-top:16px">');
  if(a>=0){
   const f=g.slice(a,z>a?z:undefined).replace('Edit Gate Entry','Edit Purchase Bill').replace('Update Gate Entry','Update Purchase Bill');
   h=f+'<div style="height:14px"></div>'+h}
 }
 return h};
})();
;
/* ===== V25: recoverable Delete (Gate Entry / Weigh Bridge / Purchase) · Reject in Purchase · Weigh-Bridge pending in Inward · per-screen prints · Purchase Edit shows both screens · Charges merged into Lorry Freight Details ===== */
(()=>{
const n0=n=>(+n||0).toLocaleString('en-IN',{maximumFractionDigits:2});
const inr=n=>'₹'+n0(n);
const sg=v=>v>0?'+'+n0(v):v<0?'-'+n0(-v):'0';
const isAdmin=()=>!!current&&current.role==='Admin';
const canMgr=()=>!!current&&(current.role==='Admin'||current.role==='Manager');
const wOf=p=>(db.wbf||[]).find(w=>w.purchaseId===p.id);
const isClosed=w=>!!w&&w.closed!==false;
const advOf=p=>(db.advices||[]).filter(a=>(a.bills||[]).includes(p.id));
const nowS=()=>new Date().toLocaleString('en-IN',{day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'});
const trash=()=>(db.trash=db.trash||[]);
const cp=o=>JSON.parse(JSON.stringify(o));
const byId=a=>a.sort((x,y)=>y.id-x.id);
const rowsOf=(h,fn)=>h.replace(/<tr>(?:(?!<\/tr>)[\s\S])*?<\/tr>/g,fn);

/* ---------- recoverable delete ---------- */
window.trDel=async(id,screen)=>{
 if(!isAdmin()){alert('Only Admin can delete.');return}
 const p=db.purchases.find(x=>x.id===id);if(!p)return;
 if(advOf(p).length){alert('A payment advice already exists for this bill, so it cannot be deleted.');return}
 const w=wOf(p);
 if(!confirm('DELETE '+p.gate+' · Bill '+p.billno+(w?'\nand its weighment '+w.wbf:'')+' ?\n\nIt moves to the "Deleted" list on this screen. You can restore it and work on it again.'))return;
 try{await snapPut('Before delete '+p.billno)}catch(e){}
 trash().unshift({id:Date.now(),kind:'bill',screen:screen||section,at:nowS(),by:current.id,bill:cp(p),wbf:w?cp(w):null});
 if(w)db.wbf.splice(db.wbf.indexOf(w),1);
 db.purchases.splice(db.purchases.indexOf(p),1);
 audit('Delete (recoverable)',p.serial+' '+p.gate+' '+p.billno);save();render()};
window.trDelW=async wid=>{
 if(!isAdmin()){alert('Only Admin can delete.');return}
 const w=db.wbf.find(x=>x.id===wid);if(!w)return;
 const p=w.purchaseId?db.purchases.find(x=>x.id===w.purchaseId):null;
 if(p&&advOf(p).length){alert('A payment advice already exists for this bill, so its weighment cannot be deleted.');return}
 if(!confirm('DELETE weighment '+w.wbf+(p?' of '+p.gate:'')+' ?\n\nThe Gate Entry goes back to "Pending Gate Entries" so you can weigh it again. You can also restore this weighment from the Deleted list.'))return;
 try{await snapPut('Before delete '+w.wbf)}catch(e){}
 trash().unshift({id:Date.now(),kind:'weighment',screen:'Weigh Bridge',at:nowS(),by:current.id,wbf:cp(w),billId:p?p.id:null});
 db.wbf.splice(db.wbf.indexOf(w),1);
 if(p)Object.assign(p,{wb:'Pending',slip:'',net:0,shortage:0,freight:0,moisture:0,tds:0,expenses:0,wbDate:'',roundoff:0,commission:0,check:'',checkNote:''});
 audit('Delete weighment (recoverable)',w.wbf+' '+(w.gatePass||''));save();render()};
window.trRestore=tid=>{
 if(!canMgr()){alert('Only Manager / Admin can restore.');return}
 const t=trash().find(x=>x.id===tid);if(!t)return;
 if(t.kind==='bill'){
  const b=t.bill;if(db.purchases.some(x=>x.id===b.id||x.gate===b.gate)){alert('A bill with the same Gate Entry number already exists.');return}
  db.purchases.push(b);byId(db.purchases);if(t.wbf){db.wbf.push(t.wbf);byId(db.wbf)}
  audit('Restore bill',b.serial+' '+b.gate)}
 else{
  const p=db.purchases.find(x=>x.id===t.billId),w=t.wbf;
  if(!p||p.wb!=='Pending'){alert('The Gate Entry of this weighment is not waiting for weighment any more (it was deleted or weighed again).');return}
  db.wbf.push(w);byId(db.wbf);
  Object.assign(p,{wb:'Done',slip:w.wbf,vehicle:w.vehicle||p.vehicle,net:w.net,shortage:+((+p.weight||0)-(+w.net||0)).toFixed(2),freight:w.freight,moisture:w.moisture,tds:w.ptds,expenses:w.others,wbDate:w.date,roundoff:w.roundoff||0,commission:w.commission||0,broker:w.broker||''});
  audit('Restore weighment',w.wbf+' '+(w.gatePass||''))}
 db.trash=trash().filter(x=>x.id!==tid);save();render()};
window.trPurge=tid=>{if(!isAdmin()){alert('Only Admin can remove permanently.');return}
 if(!confirm('Remove this deleted entry PERMANENTLY? It cannot be restored after this.'))return;
 db.trash=trash().filter(x=>x.id!==tid);audit('Purge deleted entry',String(tid));save();render()};
const _dB=window.deleteBill;
window.deleteBill=function(type,id){return type==='purchase'?trDel(id,section):_dB(type,id)};
window.fcDelete=id=>{if(window.fcClose)fcClose();return trDel(id,'Purchase')};

const delCard=(screen,kind)=>{
 const L=trash().filter(t=>t.kind===kind&&t.screen===screen);if(!L.length)return '';
 const act=t=>'<button onclick="trRestore('+t.id+')">↩ Restore</button>'+(isAdmin()?' <button class="danger" onclick="trPurge('+t.id+')">🗑 Remove permanently</button>':'');
 const head=kind==='bill'?['Deleted On','Gate Entry','Bill No.','Party','Vehicle','Bill Weight (KG)','Amount','Deleted By','Actions']:['Deleted On','WBF No.','Gate Entry','Vehicle','Final Weight (KG)','Deleted By','Actions'];
 const rows=L.map(t=>{const b=t.bill||{},w=t.wbf||{};
  const c=kind==='bill'?[t.at,b.gate,b.billno,b.party,b.vehicle||'—',n0(b.weight),inr(b.amount),t.by]:[t.at,w.wbf,w.gatePass,w.vehicle||'—',n0(w.net),t.by];
  return '<tr>'+c.map(x=>'<td>'+esc(x)+'</td>').join('')+'<td>'+act(t)+'</td></tr>'}).join('');
 return '<div class="card" style="margin-top:16px;background:#fffafa;border-color:#f5d0cd"><h2 style="margin:0 0 6px;color:#b42318">🗑 Deleted '+(kind==='bill'?'Bills':'Weighments')+' ('+L.length+')</h2><p class="muted" style="margin:0 0 8px">Restore brings it back exactly as it was, so you can work on it again.</p><div class="tablewrap"><table><tr>'+head.map(x=>'<th>'+x+'</th>').join('')+'</tr>'+rows+'</table></div></div>'};

/* ---------- printing: header only if you set one; per-screen slips ---------- */
const hdr=()=>{const s=db.settings||{},a=window.psv('lh1'),b=window.psv('lh2'),c=window.psv('lh3');return (a||b||c)?'<div class="lg">'+(a?'<small>'+esc(a)+'</small>':'')+(b?'<b>'+esc(b)+'</b>':'')+(c?'<small>'+esc(c)+'</small>':'')+'</div>':''};
const SCSS='body{font:12px Arial,sans-serif;color:#111;margin:0}.lg small{display:block;font-weight:700;font-size:10px}.lg b{display:block;font-size:27px;color:#1d5a3a;letter-spacing:1px;margin:2px 0}h3{text-align:center;color:#555;letter-spacing:1px;margin:10px 0}table{border-collapse:collapse;width:100%}td{border:1px solid #c9d6e2;padding:6px 9px;vertical-align:top}td:nth-child(odd){background:#f6f8fb;color:#444;width:19%}.sec{font-weight:700;margin:14px 0 4px;border-bottom:2px solid #1d5a3a;padding-bottom:3px}.sig{display:flex;gap:18px;margin-top:50px}.sig div{flex:1;border-top:1.5px solid #333;text-align:center;padding-top:8px;font-weight:700;font-size:11px}.sig small{display:block;font-weight:400;color:#444}';
const grid=(pairs,cols)=>{cols=cols||2;let r='<table>';for(let i=0;i<pairs.length;i+=cols){r+='<tr>';for(let j=0;j<cols;j++){const p=pairs[i+j];r+=p?'<td>'+p[0]+'</td><td><b>'+p[1]+'</b></td>':'<td></td><td></td>'}r+='</tr>'}return r+'</table>'};
const d0=v=>esc(v==null||v===''?'—':v);
const gateKV=p=>[['GATE ENTRY',p.gate],['INWARD DETAILS',''],['Gate Entry No',p.gate],['Unloading Date',p.unloadDate||'—'],['Unloading Location',p.location||'—'],['PARTY DETAILS',''],['Party Name',p.party],['Party Address',p.paddr||p.city||'—'],['Party GST',p.pgst||'—'],['Party Mobile',p.pmob||'—'],['BILL DETAILS',''],['Bill Number',p.billno],['Bill Date',p.date],['Vehicle Number',p.vehicle||'—'],['Category',p.category||'—'],['Item',p.item],['Bags',p.bags],['Bill Weight (KG)',p.weight],['Rate (₹/KG)',p.rate],['Total Amount',p.amount],['Notes',p.notes||'']];
window.gePdf=id=>{const p=db.purchases.find(x=>x.id===id);if(!p)return;
 const html=hdr()+'<h3>GATE ENTRY</h3>'+
 '<div class="sec">INWARD DETAILS</div>'+grid([['Gate Entry No',d0(p.gate)],['Unloading Date',d0(p.unloadDate)],['Unloading Location',d0(p.location)]],2)+
 '<div class="sec">PARTY DETAILS</div>'+grid([['Party Name',d0(p.party)],['Party Address',d0(p.paddr||p.city)],['Party GST',d0(p.pgst)],['Party Mobile',d0(p.pmob)]],2)+
 '<div class="sec">BILL DETAILS</div>'+grid([['Bill Number',d0(p.billno)],['Bill Date',d0(p.date)],['Vehicle Number',d0(p.vehicle)],['Category',d0(p.category)],['Item',d0(p.item)],['Bags',d0(p.bags)],['Bill Weight (KG)',n0(p.weight)],['Rate (₹/KG)',d0(p.rate)],['Total Amount',inr(p.amount)]],2)+
 (p.notes?'<div class="sec">NOTES</div><p>'+esc(p.notes)+'</p>':'')+
 '<div class="sig"><div>Prepared By (Gate)<small>'+esc(p.by||'')+'</small></div><div>Checked By</div></div>';
 printDoc('Gate Entry – '+p.gate,html,false,SCSS)};
window.geXls=id=>{const p=db.purchases.find(x=>x.id===id);if(p&&typeof saveXlsx==='function')saveXlsx('ERP_GateEntry_'+p.gate+'.xlsx',gateKV(p))};
const wbParts=w=>{const p=w.purchaseId?db.purchases.find(x=>x.id===w.purchaseId):null,fr=+w.freight||0,adv=+w.advance||0,tf=fr-adv;return {p,fr,adv,tf,diff:p?sg(+((+w.net||0)-(+p.weight||0)).toFixed(2)):'—'}};
const wbKV=w=>{const {p,fr,adv,tf,diff}=wbParts(w);return [['WEIGH BRIDGE',w.wbf],['GATE ENTRY',''],['Weighment Serial',w.csn],['Date',w.date],['Gate Entry No',w.gatePass],...(p?[['Unloading Date',p.unloadDate||'—'],['Unloading Location',p.location||'—'],['Bill Date',p.date],['Bill No.',p.billno],['Party Name',p.party],['Party Address',p.paddr||p.city||'—'],['Party GST',p.pgst||'—'],['Party Mobile',p.pmob||'—'],['Item',p.item],['Bags',p.bags],['Bill Weight (KG)',p.weight],['Rate (₹/KG)',p.rate],['Total Amount',p.amount]]:[]),['VEHICLE',''],['Vehicle Number',w.vehicle||'—'],['Driver Name',w.driver||'—'],['Driver Contact',w.driverContact||'—'],['Weight Machine Token No.',w.token||'—'],['WEIGH BRIDGE WEIGHTS',''],['Gross Weight (KG)',w.gross],['Tare Weight (KG)',w.tare],['Net Weight (KG)',w.net],['Weight Shortage (KG)',diff],['QUALITY INSPECTION REPORT',''],['Moisture (%)',w.moisture||0],['Quality Shortage',w.qualityShortage||'—'],['Quality Ratio',w.qualityRatio||'—'],['Other',w.other||'—'],['LORRY FREIGHT DETAILS',''],["Owner's Name",w.owner||'—'],['PAN No',w.ownerPan||'—'],["Owner's Contact",w.ownerContact||'—'],['Freight Type',w.freightType||'—'],['Less Advance',adv],['Total Freight',tf],['Payment Mode',w.payMode||'—'],['Cheque No',w.chequeNo||'—'],['Cheque Amount',w.chequeAmt||0],['Lorry Freight',fr],['Other Expenses',w.others||0],['Round Off',w.roundoff||0],['TDS Amount',w.ptds||0],['Broker',w.broker||'—'],['Broker Commission',w.commission||0],['Encl. Vehicle RC Copy',w.encRC?'Yes':'No'],['Encl. PAN Card Copy',w.encPAN?'Yes':'No'],['Encl. TDS Declaration',w.encTDS?'Yes':'No'],['Notes',w.notes||'']]};
window.wbSlip=id=>{const w=db.wbf.find(x=>x.id===id);if(!w)return;const {p,fr,adv,tf,diff}=wbParts(w);
 const html=hdr()+'<h3>WEIGH BRIDGE</h3>'+
 '<div class="sec">GATE ENTRY</div>'+grid([['Weighment Serial',d0(w.csn)],['WBF No.',d0(w.wbf)],['Date',d0(w.date)],['Gate Entry No',d0(w.gatePass)]],2)+
 (p?grid([['Unloading Date',d0(p.unloadDate)],['Unloading Location',d0(p.location)],['Bill Date',d0(p.date)],['Bill No.',d0(p.billno)],['Party Name',d0(p.party)],['Party Address',d0(p.paddr||p.city)],['Party GST',d0(p.pgst)],['Party Mobile',d0(p.pmob)],['Item',d0(p.item)],['Bags',d0(p.bags)],['Bill Weight (KG)',n0(p.weight)],['Rate (₹/KG)',d0(p.rate)],['Total Amount',inr(p.amount)]],2):'')+
 '<div class="sec">VEHICLE</div>'+grid([['Vehicle Number',d0(w.vehicle)],['Driver Name',d0(w.driver)],['Driver Contact',d0(w.driverContact)],['Weight Machine Token No.',d0(w.token)]],2)+
 '<div class="sec">WEIGH BRIDGE WEIGHTS</div>'+grid([['Gross Weight (KG)',n0(w.gross)],['Tare Weight (KG)',n0(w.tare)],['Net Weight (KG)',n0(w.net)],['Weight Shortage (KG)',diff]],2)+
 '<div class="sec">QUALITY INSPECTION REPORT</div>'+grid([['Moisture (%)',d0(w.moisture||0)],['Quality Shortage',d0(w.qualityShortage)],['Quality Ratio',d0(w.qualityRatio)],['Other',d0(w.other)]],2)+
 '<div class="sec">LORRY FREIGHT DETAILS</div>'+grid([["Owner's Name",d0(w.owner)],['PAN No',d0(w.ownerPan)],["Owner's Contact",d0(w.ownerContact)],['Freight Type',d0(w.freightType)],['Less Advance',inr(adv)],['Total Freight',inr(tf)],['Payment Mode',d0(w.payMode)],['Cheque No',d0(w.chequeNo)],['Cheque Amount',w.chequeAmt?inr(w.chequeAmt):'—'],['Lorry Freight',inr(fr)],['Other Expenses',inr(w.others)],['Round Off',inr(w.roundoff)],['TDS Amount',inr(w.ptds)],['Broker',d0(w.broker)],['Broker Commission',inr(w.commission)]],2)+
 '<p style="margin-top:10px"><b>Encl.:</b> '+[['Vehicle RC Copy',w.encRC],['PAN Card Copy',w.encPAN],['TDS Declaration',w.encTDS]].map(([l,v])=>'<span style="margin-right:18px">'+(v?'☑':'☐')+' '+l+'</span>').join('')+'</p>'+
 (w.notes?'<div class="sec">NOTES</div><p>'+esc(w.notes)+'</p>':'')+
 '<div class="sig"><div>Prepared By (Weighment Incharge)<small>'+esc(w.id?new Date(w.id).toLocaleString('en-IN',{day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'}):'')+'</small></div><div>Checked By</div></div>';
 printDoc('Weigh Bridge – '+w.wbf,html,false,SCSS)};
window.wbSlipX=id=>{const w=db.wbf.find(x=>x.id===id);if(w&&typeof saveXlsx==='function')saveXlsx('ERP_WeighBridge_'+w.wbf+'.xlsx',wbKV(w))};

/* ---------- Inward (Gate Entry) screen ---------- */
const _G=V['Gate Entry'];
V['Gate Entry']=()=>{
 let h=_G();
 h=rowsOf(h,row=>{const m=/editBill\('purchase',(\d+)\)/.exec(row);if(!m)return row;
  row=row.replace('pbPdf('+m[1]+')','gePdf('+m[1]+')').replace('pbXls('+m[1]+')','geXls('+m[1]+')');
  return row});
 const P=db.purchases.filter(x=>x.wb==='Pending');
 const pend='<div class="card" style="margin-top:16px"><div class="pagehead" style="margin:0"><h2 style="margin:0">⚖ Weigh Bridge Pending ('+P.length+')</h2></div><p class="muted" style="margin:6px 0">Gate entries waiting for weighment. Edit a bill right here.</p>'+
  tbl(['Gate Entry','Unloading Date','Bill No.','Vehicle','Party','Item','Bags','Bill Weight (KG)','Actions'],P.map(p=>[esc(p.gate),esc(p.unloadDate||'—'),esc(p.billno),esc(p.vehicle||'—'),esc(p.party),esc(p.item),n0(p.bags),n0(p.weight),
   '<button class="secondary" onclick="editBill(\'purchase\','+p.id+')">✎ Edit</button> <button onclick="wbOpen(\''+esc(p.gate)+'\')">⚖ Weigh</button>'+(isAdmin()?' <button class="danger" onclick="trDel('+p.id+')">🗑</button>':'')]))+'</div>';
 const k=h.indexOf('<div class="card" style="margin-top:16px">');
 h=k>0?h.slice(0,k)+'<!--GE-FORM-END-->'+pend+h.slice(k):h+pend;
 return h+delCard('Gate Entry','bill')};

/* ---------- Weigh Bridge screen ---------- */
const _W=window.weighbridge;
window.weighbridge=function(){
 let h=_W();
 if(!h.includes('Weigh Bridge – Inward (Gate Entry)'))return h;
 /* Charges, TDS & Broker fields move into Lorry Freight Details; the duplicate "Less TDS" is removed */
 const t=document.createElement('template');t.innerHTML=h;const c=t.content;
 const F=id=>{const e=c.querySelector('#'+id);return e?e.closest('.field'):null};
 const secs=[...c.querySelectorAll('.sec')],sc=secs.find(x=>x.textContent.trim()==='Charges, TDS & Broker'),sl=secs.find(x=>x.textContent.trim()==='Lorry Freight Details');
 if(sc&&sl){const gc=sc.nextElementSibling,gl=sl.nextElementSibling,lt=F('wftds');if(lt)lt.remove();
  ['wfa','woth','wro','wptds','wbro','wbc'].forEach(i=>{const f=F(i);if(f)gl.appendChild(f)});
  gc.remove();sc.remove();h=t.innerHTML}
 /* inward weighment rows: own slip, delete */
 const k=h.indexOf('<h2 style="margin:0">Inward Weighments</h2>');
 if(k>0){let a=h.slice(0,k),b=h.slice(k);
  b=rowsOf(b,row=>{const m=/wbEdit\((\d+)\)/.exec(row);if(!m)return row;
   row=row.replace('wbPdf('+m[1]+')','wbSlip('+m[1]+')').replace('wbXls('+m[1]+')','wbSlipX('+m[1]+')');
   return isAdmin()?row.replace(/<\/td><\/tr>$/,' <button class="danger" onclick="trDelW('+m[1]+')">🗑</button></td></tr>'):row});
  h=a+b}
 return h+delCard('Weigh Bridge','weighment')};

/* ---------- Reject (Purchase) ---------- */
window.rejectBill=id=>{
 if(!canMgr()){alert('Only the Accounts Manager (Manager / Admin login) can reject.');return}
 const p=db.purchases.find(x=>x.id===id);if(!p)return;
 if(advOf(p).length){alert('A payment advice already exists for this bill.');return}
 const r=(prompt('Reason for rejection – what must be corrected?')||'').trim();if(!r)return;
 Object.assign(p,{approval:'Rejected',rejectReason:r,rejectedBy:current.id,rejectedOn:today(),status:'Draft',check:'',checkNote:''});
 audit('Reject purchase',p.serial+' '+p.gate+': '+r);save();render()};
window.resubmitBill=id=>{
 if(!canMgr()){alert('Only Manager / Admin can resubmit.');return}
 const p=db.purchases.find(x=>x.id===id);if(!p)return;
 p.approval='Pending';delete p.rejectReason;delete p.rejectedBy;delete p.rejectedOn;p.status='Posted';
 audit('Resubmit purchase',p.serial+' '+p.gate);save();render()};
window.rejSendBack=id=>{
 if(!canMgr()){alert('Only Manager / Admin can do this.');return}
 const p=db.purchases.find(x=>x.id===id),w=p&&wOf(p);if(!w){alert('This bill has no weighment.');return}
 if(isClosed(w)){w.closed=false;delete w.closedBy;delete w.closedAt}
 audit('Weighment re-opened (reject)',w.wbf);save();render();
 alert('Weighment '+w.wbf+' is re-opened. Correct it with ✎ Edit, then close it again.')};

/* ---------- Purchase screen ---------- */
const wcard=p=>{
 const w=wOf(p);if(!w)return '';
 if(isClosed(w)&&!canMgr())return '<div class="card" style="margin-bottom:14px;background:#fff8e6">The weighment '+esc(w.wbf)+' is closed. Only Manager / Admin can edit it.</div>';
 const sec0=section,r0=window.render,F0=window.WBFORCE;
 window.render=()=>{};window.WBFORCE=true;
 try{window.wbEdit(w.id)}finally{window.render=r0;window.WBFORCE=F0;section=sec0}
 const t=document.createElement('template');t.innerHTML=window.weighbridge();
 const h2=[...t.content.querySelectorAll('h2')].find(x=>/^Edit Weighment/.test(x.textContent.trim()));
 if(!h2)return '';
 let out='';const dv=t.content.querySelector('#dvh');if(dv){const dc=dv.closest('.card');if(dc)out+=dc.outerHTML}
 return out+h2.closest('.card').outerHTML+'<div style="height:14px"></div>'};
const _P=V['Purchase'];
V['Purchase']=()=>{
 let h=_P();
 const editing=editingBill&&editingBill.type==='purchase'?db.purchases.find(x=>x.id===editingBill.id):null;
 if(editing){const wc=wcard(editing);if(wc)h=h.replace('<div style="height:14px"></div>','<div style="height:14px"></div>'+wc)}
 h=rowsOf(h,row=>{const m=/fcOpen\((\d+)\)/.exec(row);if(!m)return row;const p=db.purchases.find(x=>x.id==m[1]);if(!p)return row;
  let add='';
  if(canMgr()&&p.approval!=='Rejected')add+=' <button class="danger" onclick="rejectBill('+p.id+')">✖ Reject</button>';
  return add?row.replace(/<\/td><\/tr>$/,add+'</td></tr>'):row});
 const R=db.purchases.filter(x=>x.approval==='Rejected');
 if(R.length){
  const rc='<div class="card" style="margin:0 0 14px;background:#fffafa;border-color:#f5d0cd"><h2 style="margin:0 0 6px;color:#b42318">✖ Rejected Bills ('+R.length+')</h2><p class="muted" style="margin:0 0 8px">Correct the bill, then Resubmit it for final check.</p>'+
   tbl(['Gate Entry','Bill No.','Party','Reason','Rejected By','Rejected On','Actions'],R.map(p=>[esc(p.gate),esc(p.billno),esc(p.party),'<b style="color:#b42318">'+esc(p.rejectReason||'')+'</b>',esc(p.rejectedBy||''),esc(p.rejectedOn||''),
    '<button class="secondary" onclick="editBill(\'purchase\','+p.id+')">✎ Edit</button> '+(wOf(p)&&isClosed(wOf(p))?'<button class="secondary" onclick="rejSendBack('+p.id+')">⚖ Send back to Weigh Bridge</button> ':'')+(canMgr()?'<button onclick="resubmitBill('+p.id+')">↩ Resubmit</button>':'')]))+'</div>';
  const k=h.indexOf('<div class="card" style="margin:0 0 14px;background:var(--mint)"><b>Final Check:</b>');
  h=k>0?h.slice(0,k)+rc+h.slice(k):rc+h}
 const dc=delCard('Purchase','bill');
 if(dc){const k=h.indexOf('<div class="sec" id="payadv"');h=k>0?h.slice(0,k)+dc+h.slice(k):h+dc}
 return h};
})();
;
/* ===== V26: Re-open (Inward / Weigh Bridge / Purchase) · single Delete · Lorry Freight Details in the requested order · no "Final − Bill Weight" ===== */
(()=>{
const isAdmin=()=>!!current&&current.role==='Admin';
const canMgr=()=>!!current&&(current.role==='Admin'||current.role==='Manager');
const wOf=p=>(db.wbf||[]).find(w=>w.purchaseId===p.id);
const isClosed=w=>!!w&&w.closed!==false;
const advOf=p=>(db.advices||[]).filter(a=>(a.bills||[]).includes(p.id));
const rowsOf=(h,fn)=>h.replace(/<tr>(?:(?!<\/tr>)[\s\S])*?<\/tr>/g,fn);
const DELB=/ ?<button class="danger" onclick="deleteBill\('purchase',\d+\)">🗑<\/button>/;

/* ---------- re-open ---------- */
window.gateReopen=id=>{
 if(!isAdmin()){alert('Only Admin can re-open.');return}
 const p=db.purchases.find(x=>x.id===id);if(!p)return;
 if(advOf(p).length){alert('A payment advice already exists for this bill, so it cannot be re-opened.');return}
 if(!confirm('Re-open '+p.gate+' for editing?\n\nEntry OK / Rejected status will be cleared.'))return;
 p.check='';p.checkNote='Re-opened by Admin';
 if(p.approval==='Rejected'){p.approval='Pending';delete p.rejectReason;delete p.rejectedBy;delete p.rejectedOn;p.status='Posted'}
 audit('Re-open gate entry',p.gate);save();editBill('purchase',id)};
window.purReopen=id=>{
 if(!isAdmin()){alert('Only Admin can re-open a finalised bill.');return}
 const p=db.purchases.find(x=>x.id===id);if(!p)return;
 if(advOf(p).length){alert('A payment advice already exists for this bill, so it cannot be re-opened.');return}
 if(!confirm('Re-open '+p.gate+' (Bill '+p.billno+')?\n\nThe Entry OK is cleared and the bill opens for editing.'))return;
 p.check='';p.checkNote='Re-opened by Admin';audit('Re-open purchase',p.serial+' '+p.gate);save();editBill('purchase',id)};
window.wbReopen=id=>{
 const w=db.wbf.find(x=>x.id===id);if(!w||!isClosed(w))return;
 const p=w.purchaseId?db.purchases.find(x=>x.id===w.purchaseId):null;
 if(!canMgr()){alert('Only Manager / Admin can re-open a closed weighment.');return}
 if(p&&advOf(p).length){alert('A payment advice already exists for this bill, so its weighment cannot be re-opened.');return}
 if(p&&p.check==='ok'&&!isAdmin()){alert('This bill is already Entry OK (final). Only Admin can re-open it.');return}
 if(!confirm('Re-open weighment '+w.wbf+' for correction?'+(p&&p.check==='ok'?'\n\nThe Entry OK of this bill will be cleared.':'')))return;
 w.closed=false;delete w.closedBy;delete w.closedAt;
 if(p){p.check='';p.checkNote='Weighment re-opened by '+current.id}
 audit('Weighment re-opened',w.wbf);save();wbEdit(w.id)};

/* ---------- Inward screen: Re-open button, one Delete ---------- */
const _G=V['Gate Entry'];
V['Gate Entry']=()=>{
 let h=_G();
 h=rowsOf(h,row=>{const m=/editBill\('purchase',(\d+)\)/.exec(row);if(!m||row.includes('<th>'))return row;
  const p=db.purchases.find(x=>x.id==m[1]);if(!p)return row;
  if(!isAdmin())row=row.replace(DELB,'');
  else if(p.wb!=='Pending'||p.check==='ok'||p.approval==='Rejected')row=row.replace(/<\/td><\/tr>$/,' <button class="secondary" onclick="gateReopen('+p.id+')">🔓 Re-open</button></td></tr>');
  return row});
 return h};

/* ---------- Purchase screen: Admin Re-open on finalised bills, one Delete ---------- */
const _P=V['Purchase'];
V['Purchase']=()=>{
 let h=_P();
 h=rowsOf(h,row=>{const m=/fcOpen\((\d+)\)/.exec(row);if(!m)return row;
  const p=db.purchases.find(x=>x.id==m[1]);if(!p)return row;
  if(!isAdmin())row=row.replace(DELB,'');
  else if(p.check==='ok')row=row.replace(/<\/td><\/tr>$/,' <button class="secondary" onclick="purReopen('+p.id+')">🔓 Re-open</button></td></tr>');
  return row});
 return h};

/* ---------- Weigh Bridge form ---------- */
const _W=window.weighbridge;
window.weighbridge=function(){
 let h=_W();
 if(!h.includes('Weigh Bridge – Inward (Gate Entry)'))return h;
 const t=document.createElement('template');t.innerHTML=h;const c=t.content;
 const F=id=>{const e=c.querySelector('#'+id);return e?e.closest('.field'):null};
 const wd=F('wdif');if(wd)wd.remove();                         /* Final − Bill Weight removed */
 const sl=[...c.querySelectorAll('.sec')].find(x=>x.textContent.trim()==='Lorry Freight Details');
 if(sl){const g=sl.nextElementSibling;
  const tf=F('wtf');if(tf)tf.remove();const ft=F('wftds');if(ft)ft.remove();
  const L={wown:'Owner Name',wpan:'PAN Card',woc:'Contact Number',wft:'Payment Type',wfa:'Lorry Freight (₹)',wadv:'Advance Amount (₹)',woth:'Other Expenses (₹)',wro:'Round Off (₹)',wptds:'TDS Amount (₹)',wpm:'Payment Mode',wchq:'Cheque No',wchqa:'Cheque Amount (₹)',wbro:'Broker',wbc:'Broker Commission (₹)'};
  ['wown','wpan','woc','wft','wfa','wadv','woth','wro','wptds','wpm','wchq','wchqa','wbro','wbc'].forEach(i=>{const f=F(i);if(f){const lb=f.querySelector('label');if(lb)lb.textContent=L[i];g.appendChild(f)}});
  h=t.innerHTML}
 else{h=t.innerHTML}
 return h};
})();
;
/* ===== V27: working Gate-Entry / Weigh-Bridge PDF + Excel (report style) · Admin edit after close · Total Freight · auto-ticked Enclosures · Payment Advice PDF/Excel · login survives reload / Desktop-site ===== */
(()=>{
const n0=n=>(+n||0).toLocaleString('en-IN',{maximumFractionDigits:2});
const inr=n=>'₹'+n0(n);
const sg=v=>v>0?'+'+n0(v):v<0?'-'+n0(-v):'0';
const dash=v=>(v===undefined||v===null||v==='')?'—':esc(v);
const atS=ts=>new Date(ts).toLocaleString('en-IN',{day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'});
const wOf=p=>(db.wbf||[]).find(w=>w.purchaseId===p.id);
const isAdmin=()=>!!current&&current.role==='Admin';

/* ---------- report style prints (same look as the Weight & Freight Report) ---------- */
const CSS="body{font:12px Arial,sans-serif;color:#111;margin:0}.hd{display:flex;justify-content:space-between;align-items:flex-start}.lg small{display:block;font-weight:700;font-size:10px}.lg b{display:block;font-size:27px;color:#1d5a3a;letter-spacing:1px;margin:2px 0}.rt{width:50%}.rt h4{text-align:center;color:#999;margin:8px 0 5px;font-size:12px;letter-spacing:.5px}table{border-collapse:collapse;width:100%}.kv td{border:1px solid #c9d6e2;padding:6px 9px}.kv td:first-child{width:38%}.line{border-top:2px solid #1d5a3a;margin:12px 0 9px}.cols{display:flex}.cols>div{flex:1}.cols>div:first-child{border-right:2px solid #c9d6e2;padding-right:14px;margin-right:14px}.cols h4{text-align:center;margin:8px 0 4px;border-bottom:1px solid #c9d6e2;padding-bottom:6px;font-size:12px}.cols td{padding:7px 8px;border-bottom:1px solid #c9d6e2}.cols td:first-child{color:#444;width:46%}.enc{border-top:1px solid #c9d6e2;border-bottom:1px solid #c9d6e2;padding:8px 0;margin-top:10px}.enc span{margin-right:18px}.rm{margin-top:10px;font-weight:700;min-height:50px}.sig{display:flex;gap:18px;margin-top:50px}.sig div{flex:1;border-top:1.5px solid #333;text-align:center;padding-top:8px;font-weight:700;font-size:11px}.sig small{display:block;font-weight:400;color:#444}";
const LG=()=>{const s=db.settings||{};return '<div class="lg"><small>'+esc(window.psv('lh1'))+'</small><b>'+esc(window.psv('lh2'))+'</b><small>'+esc(window.psv('lh3'))+'</small></div>'};
const rowsH=a=>a.map(([k,v])=>'<tr><td>'+k+'</td><td>'+v+'</td></tr>').join('');
const frame=(title,top,party,L,lt,R,rt,mid,remarks,sigs)=>
 '<div class="hd">'+LG()+'<div class="rt"><h4>'+title+'</h4><table class="kv">'+rowsH(top)+'</table></div></div><div class="line"></div><div style="font-size:13px;margin-bottom:8px"><b>Party Name:</b> '+party+'</div>'+
 '<div class="cols"><div><h4>'+lt+'</h4><table>'+rowsH(L)+'</table></div><div><h4>'+rt+'</h4><table>'+rowsH(R)+'</table></div></div>'+(mid||'')+
 '<div class="rm">Remarks: <span style="font-weight:400">'+esc(remarks||'')+'</span></div><div class="sig">'+sigs+'</div>';
const strip=h=>String(h).replace(/<[^>]*>/g,'').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&');

const geParts=p=>({
 top:[['Gate Entry No','<b>'+esc(p.gate)+'</b>'],['Unloading Date',dash(p.unloadDate)],['Unloading Location',dash(p.location)],['Variety','<b>'+esc(p.item)+'</b>']],
 L:[['Bill No','<b>'+esc(p.billno)+'</b> &nbsp; Bill Date: '+dash(p.date)],['Vehicle No',dash(p.vehicle)],['Category',dash(p.category)],['Item',dash(p.item)],['Bags',dash(p.bags)],['Bill Weight (kg)',n0(p.weight)],['Rate','₹'+(+p.rate||0)],['Total Amount','<b>'+inr(p.amount)+'</b>']],
 R:[['Party Name',dash(p.party)],['Party Address',dash(p.paddr||p.city)],['Party GST',dash(p.pgst)],['Party Mobile',dash(p.pmob)],['Unloading Date',dash(p.unloadDate)],['Unloading Location',dash(p.location)]]});
window.gePdf=id=>{const p=db.purchases.find(x=>x.id===id);if(!p)return;const g=geParts(p);
 const html=frame('GATE ENTRY REPORT',g.top,esc(p.party)+(p.city?', '+esc(p.city):''),g.L,'BILL DETAILS',g.R,'PARTY &amp; INWARD DETAILS','',p.notes,'<div>Prepared By Gate (Gate Incharge)<small>'+esc(p.by||'')+'</small><small>'+esc(p.id?atS(p.id):'')+'</small></div><div>Checked By</div>');
 printDoc('Gate Entry Report – '+p.gate,html,false,CSS)};
window.geXls=id=>{const p=db.purchases.find(x=>x.id===id);if(!p)return;const g=geParts(p);
 saveXlsx('ERP_GateEntry_'+p.gate+'.xlsx',[['GATE ENTRY REPORT',p.gate],...g.top.slice(1).map(([k,v])=>[k,strip(v)]),['Party Name',p.party],['BILL DETAILS',''],...g.L.map(([k,v])=>[k,strip(v)]),['PARTY & INWARD DETAILS',''],...g.R.map(([k,v])=>[k,strip(v)]),['Remarks',p.notes||'']])};

const wParts=w=>{const p=w.purchaseId?db.purchases.find(x=>x.id===w.purchaseId):null,fr=+w.freight||0,adv=+w.advance||0,tf=fr-adv,diff=p?sg(+((+w.net||0)-(+p.weight||0)).toFixed(2)):'—';
 return {p,tf,
 top:[['WBF No','<b>'+esc(w.wbf)+'</b>'],['Date',dash(w.date)],['Gate Pass No',dash(w.gatePass)],['Variety','<b>'+esc((p&&p.item)||w.material||'')+'</b>']],
 L:[['Bill No',p?'<b>'+esc(p.billno)+'</b> &nbsp; Bill Date: '+dash(p.date):'—'],['Weight for Bill (kg)',p?n0(p.weight):'—'],['Gross Weight (kg)',n0(w.gross)],['Tare Weight (kg)',n0(w.tare)],['Weight for Weighbridge (kg)',n0(w.net)],['Weight Shortage (kg)',diff],['Moisture (%)',dash(w.moisture||0)],['Quality Shortage',dash(w.qualityShortage)],['Quality Ratio',dash(w.qualityRatio)],['Other',dash(w.other)]],
 R:[['Vehicle No',dash(w.vehicle)],['Driver Name',dash(w.driver)],['Driver Contact',dash(w.driverContact)],['Owner Name',dash(w.owner)],['PAN Card',dash(w.ownerPan)],['Contact Number',dash(w.ownerContact)],['Payment Type',dash(w.freightType)],['Lorry Freight',inr(fr)],['Advance Amount',inr(adv)],['Other Expenses',inr(w.others)],['Round Off',inr(w.roundoff)],['TDS Amount',inr(w.ptds)],['Payment Mode',dash(w.payMode)],['Cheque No',dash(w.chequeNo)],['Cheque Amount',w.chequeAmt?inr(w.chequeAmt):'—'],['Total Freight','<b>'+inr(tf)+'</b>'],['Broker',dash(w.broker)],['Broker Commission',inr(w.commission)]],
 enc:[!!w.encRC,!!w.encPAN,!!w.encTDS]}};
window.wbSlip=id=>{const w=db.wbf.find(x=>x.id===id);if(!w)return;const q=wParts(w);
 const mid='<div class="enc"><b>Encl.:</b> '+[['Vehicle RC Copy',0],['PAN Card Copy',1],['TDS Declaration',2]].map(([l,i])=>'<span>'+(q.enc[i]?'☑':'☐')+' '+l+'</span>').join('')+'</div>';
 const html=frame('WEIGH BRIDGE REPORT',q.top,esc(w.party||(q.p&&q.p.party)||'')+(q.p&&q.p.city?', '+esc(q.p.city):''),q.L,'WEIGHMENT DETAILS',q.R,'LORRY FREIGHT DETAILS',mid,w.notes,'<div>Prepared By Freight (Weighment Incharge)<small>Inward</small><small>'+esc(w.id?atS(w.id):'')+'</small></div><div>Checked By</div>');
 printDoc('Weigh Bridge Report – '+w.wbf,html,false,CSS)};
window.wbSlipX=id=>{const w=db.wbf.find(x=>x.id===id);if(!w)return;const q=wParts(w);
 saveXlsx('ERP_WeighBridge_'+w.wbf+'.xlsx',[['WEIGH BRIDGE REPORT',w.wbf],...q.top.slice(1).map(([k,v])=>[k,strip(v)]),['Party Name',w.party||''],['WEIGHMENT DETAILS',''],...q.L.map(([k,v])=>[k,strip(v)]),['LORRY FREIGHT DETAILS',''],...q.R.map(([k,v])=>[k,strip(v)]),['Encl. Vehicle RC Copy',q.enc[0]?'Yes':'No'],['Encl. PAN Card Copy',q.enc[1]?'Yes':'No'],['Encl. TDS Declaration',q.enc[2]?'Yes':'No'],['Remarks',w.notes||'']])};

/* ---------- Payment Advice: PDF + Excel buttons ---------- */
window.adviceXls=id=>{const a=(db.advices||[]).find(x=>x.id===id);if(!a)return;
 const bs=(a.bills||[]).map(i=>db.purchases.find(x=>x.id===i)).filter(Boolean);
 saveXlsx('ERP_PaymentAdvice_'+a.id+'.xlsx',[['PAYMENT ADVICE',a.id],['Date',a.date],['Vendor',a.vendor],['Bills',bs.map(b=>b.billno).join(', ')],['Bills Total (Bill Amount)',a.total],['Add: Others',a.oth||0],['Less: TDS Amount',a.tds||0],['Less: Lorry Freight',a.fr||0],['Less: Broker Commission',a.bcomm||0],['Add: Round Off',a.round||0],['Less: Other Deductions',a.ded||0],['Less: Draft Commission',a.comm||0],['NET PAYABLE',a.net],['Notes',a.notes||''],['Prepared By',a.by||''],['BILLS',''],...bs.map(b=>[b.gate+' · Bill '+b.billno,b.amount])])};
const _PA=V['Payment Advice'];
V['Payment Advice']=()=>{
 let h=_PA();
 return h.replace(/<tr>(?:(?!<\/tr>)[\s\S])*?<\/tr>/g,row=>{const m=/printAdvice\('([^']+)'\)/.exec(row);if(!m)return row;
  return row.replace(/<\/td><\/tr>$/,' <button class="secondary" onclick="printAdvice(\''+m[1]+'\')">📄 PDF</button> <button class="secondary" onclick="adviceXls(\''+m[1]+'\')">📊 Excel</button></td></tr>')})};

/* ---------- Enclosures tick by themselves from the uploaded documents ---------- */
const vn=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const has=(veh,t)=>{const k=vn(veh),m=k&&(db.vehicles||[]).find(x=>vn(x.name)===k);return !!(m&&m.docs&&m.docs[t])};
const syncEnc=()=>{const d=document.getElementById('dvh'),w=document.getElementById('wveh'),veh=d?d.value:(w?w.value:'');
 [['wencRC','rc'],['wencPAN','pan'],['wencTDS','tds']].forEach(([id,t])=>{const e=document.getElementById(id);if(e){e.checked=has(veh,t);e.disabled=true;e.title='Ticks automatically when the document is uploaded above'}})};
const _dx=window.dbxRefresh;
window.dbxRefresh=function(){if(_dx)_dx();syncEnc()};
const _rr=window.render;
window.render=function(k){_rr(k);setTimeout(syncEnc,30)};

/* ---------- Weigh Bridge form: Total Freight after Cheque Amount ---------- */
const _W=window.weighbridge;
window.weighbridge=function(){
 let h=_W();
 if(!h.includes('Weigh Bridge – Inward (Gate Entry)')||h.includes('id="wtf"'))return h;
 const t=document.createElement('template');t.innerHTML=h;const c=t.content,ca=c.querySelector('#wchqa');
 if(ca){const f=ca.closest('.field'),d=document.createElement('div');d.className='field';
  d.innerHTML='<label>Total Freight (₹)</label><input id="wtf" class="readonly" readonly placeholder="Auto" style="font-weight:800">';f.after(d);h=t.innerHTML}
 return h};

/* ---------- Admin can edit after everything is closed; payment advices follow the edit ---------- */
const recalcAll=()=>{let ch=false;
 (db.advices||[]).forEach(a=>{if(a.fr===undefined||!window.payParts)return;
  const q=(a.bills||[]).map(i=>db.purchases.find(x=>x.id===i)).filter(Boolean).map(window.payParts),S=k=>q.reduce((n,x)=>n+x[k],0);
  const nv={total:S('amt'),oth:S('oth'),tds:S('tds'),fr:S('fr'),round:S('ro'),bcomm:S('bcm')};nv.net=nv.total+nv.oth-nv.tds-nv.fr-nv.bcomm+nv.round-(a.ded||0)-(a.comm||0);
  if(['total','oth','tds','fr','round','bcomm','net'].some(k=>Math.abs((a[k]||0)-nv[k])>0.004)){Object.assign(a,nv);audit('Payment advice recalculated',a.id+' (bill edited)');ch=true}});
 if(ch){save();render()}};
const _sb=window.saveBill;window.saveBill=function(t){const r=_sb(t);if(t==='purchase')recalcAll();return r};
const _ws=window.wbSave;window.wbSave=function(){const r=_ws();recalcAll();return r};

/* ---------- login survives a reload (e.g. Chrome "Desktop site") ---------- */
const SK='erp_sess',put=()=>{try{if(current)sessionStorage.setItem(SK,JSON.stringify({id:current.id,t:Date.now()}))}catch(e){}};
const _lg=window.login;window.login=async function(){await _lg();put()};
const _lo=window.logout;window.logout=async function(){try{sessionStorage.removeItem(SK)}catch(e){}return _lo()};
let lastPut=0;['click','keydown','touchstart'].forEach(e=>addEventListener(e,()=>{if(current&&Date.now()-lastPut>5000){lastPut=Date.now();put()}},{passive:true}));
try{const s=JSON.parse(sessionStorage.getItem(SK)||'null');
 if(s&&db.users.length&&!current){const u=db.users.find(x=>x.id===s.id&&x.active!==false);
  if(u&&Date.now()-s.t<(db.settings.idle||10)*60000){current=u;
   document.getElementById('login').classList.add('hidden');document.getElementById('app').classList.remove('hidden');
   document.getElementById('who').textContent=u.id+' · '+u.role;if(window.addPwBtn)addPwBtn();section='Dashboard';render();if(window.arm)arm();put()}
  else sessionStorage.removeItem(SK)}}catch(e){}
})();
;
/* ===== V28: Sales ▸ New Customer Order Entry (one order, many customers) ===== */
(()=>{
const SEC='Customer Order';
const n0=n=>(+n||0).toLocaleString('en-IN',{maximumFractionDigits:3});
const isAdmin=()=>!!current&&current.role==='Admin';
const canMgr=()=>!!current&&(current.role==='Admin'||current.role==='Manager');
const nowS=()=>new Date().toLocaleString('en-IN',{day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'});
const trash=()=>(db.trash=db.trash||[]);
const orders=()=>(db.orders=db.orders||[]);
const bagKgs=()=>(db.bagKgs=db.bagKgs||[]);
const custs=()=>(db.parties||[]).filter(x=>x.kind==='sales');
const sitems=()=>(db.items||[]).filter(x=>x.kind==='sales');
const r3=v=>+(+v||0).toFixed(3);
const tonsOf=l=>r3((+l.bags||0)*(+l.bagKg||0)/1000);

/* menu: Sales ▾ → New Customer Order Entry (above Sales Bills) */
if(!SUB.Sales.some(x=>x[1]===SEC))SUB.Sales.unshift(['New Customer Order Entry',SEC]);
for(const r in ROLE_PAGES){if(ROLE_PAGES[r].includes('Sales')&&!ROLE_PAGES[r].includes(SEC))ROLE_PAGES[r].push(SEC)}

/* ---------- draft ---------- */
const blank=()=>({editId:null,date:today(),remarks:'',lines:[{g:1,party:'',item:'',bagKg:'',bags:'',remarks:''}]});
let OR=blank();
const nextNo=()=>{const nums=[...orders().map(o=>o.no),...trash().filter(t=>t.kind==='order').map(t=>t.order.no)].map(x=>+String(x).replace(/\D/g,'')||0);return 'ORD-'+String(Math.max(0,...nums)+1).padStart(5,'0')};
const csnNums=x=>(String(x||'').match(/\d+/g)||[]).map(Number);
const maxCsn=()=>{const a=[];orders().forEach(o=>a.push(...csnNums(o.csn)));trash().forEach(t=>{if(t.order)a.push(...csnNums(t.order.csn));if(t.wbf)a.push(...csnNums(t.wbf.csn))});(db.wbf||[]).forEach(x=>a.push(...csnNums(x.csn)));return Math.max(0,...a)};
window.__csn=()=>String(maxCsn()+1);
window.csnEnsure=()=>{let ch=false;[...orders()].sort((a,b)=>(a.id||0)-(b.id||0)).forEach(o=>{if(!o.csn){o.csn=window.__csn();ch=true}});if(ch)save()};
const sums=()=>({tons:r3(OR.lines.reduce((n,l)=>n+tonsOf(l),0)),bags:OR.lines.reduce((n,l)=>n+(+l.bags||0),0)});

const gids=()=>[...new Set(OR.lines.map(l=>l.g))];
const nb=l=>l.item||l.bags||l.bagKg;
const gRows=g=>OR.lines.map((l,i)=>({l,i})).filter(x=>x.l.g===g);
const gTons=g=>r3(gRows(g).reduce((n,x)=>n+tonsOf(x.l),0));
const lineHtml=(g,gi)=>{
 const R=gRows(g),f=R[0],many=R.length>1;
 const rows=R.map((x,k)=>`<tr><td style="color:#896fbb">${k+1}</td>
<td><div class="inl"><input id="ori_${x.i}" list="dl_ori" value="${esc(x.l.item)}" placeholder="Select from master" autocomplete="off" oninput="orSet(${x.i},'item',this.value)" style="min-width:150px"><button type="button" class="addb" onclick="orAddItem(${x.i})">+<br>Add</button></div></td>
<td><div class="inl"><input id="orb_${x.i}" list="dl_orb" value="${esc(x.l.bagKg)}" inputmode="decimal" placeholder="e.g. 50" autocomplete="off" oninput="orSet(${x.i},'bagKg',this.value)" style="min-width:90px"><button type="button" class="addb" onclick="orAddBag(${x.i})">+<br>Add</button></div></td>
<td><input id="orn_${x.i}" type="number" min="0" step="1" value="${esc(x.l.bags)}" placeholder="0" oninput="orSet(${x.i},'bags',this.value)" style="min-width:90px"></td>
<td><input id="ort_${x.i}" class="readonly" readonly value="${n0(tonsOf(x.l))}" style="font-weight:700;min-width:80px"></td>
<td><input value="${esc(x.l.remarks)}" placeholder="Optional" oninput="orSet(${x.i},'remarks',this.value)" style="min-width:110px"></td>
<td>${many?`<button type="button" class="danger" onclick="orDelRow(${x.i})">✕</button>`:''}</td></tr>`).join('');
 const foot=`<tr style="background:#f2f0fa"><td></td><td><button type="button" class="addb" onclick="orAddRow(${g},'i')">+ Item</button></td><td><button type="button" class="addb" onclick="orAddRow(${g},'b')">+ Package</button></td><td><button type="button" class="addb" onclick="orAddRow(${g},'n')">+ No. of Bags</button></td><td><b id="orgt_${g}">${n0(gTons(g))}</b> <small>T</small></td><td colspan="2"></td></tr>`;
 return `<div class="card" style="margin:10px 0;background:#fafaff"><div class="pagehead" style="margin:0 0 6px"><b>Customer ${gi+1}</b>${gids().length>1?`<button type="button" class="danger" onclick="orDel(${g})">✕ Remove</button>`:''}</div>
<div class="formgrid"><div class="field"><label>Party Name *</label><div class="inl"><input list="dl_orp" value="${esc(f.l.party)}" placeholder="Select from master" autocomplete="off" oninput="orSet(${f.i},'party',this.value)"><button type="button" class="addb" onclick="orAddParty(${f.i})">+<br>Add</button></div></div></div>
<div class="tablewrap"><table><tr><th>#</th><th>Item Name *</th><th>Package – KG *</th><th>No. of Bags *</th><th>Tons (auto)</th><th>Remarks</th><th></th></tr>${rows}${foot}</table></div></div>`};
const dls=()=>'<datalist id="dl_orp">'+custs().map(x=>'<option value="'+esc(x.name)+'">').join('')+'</datalist><datalist id="dl_ori">'+sitems().map(x=>'<option value="'+esc(x.name)+'">').join('')+'</datalist><datalist id="dl_orb">'+bagKgs().map(x=>'<option value="'+esc(x)+'">').join('')+'</datalist>';
const linesHtml=()=>gids().map((g,gi)=>lineHtml(g,gi)).join('');
const totHtml=()=>{const s=sums();return 'Total Customers: <b>'+new Set(OR.lines.filter(l=>l.party).map(l=>l.party)).size+'</b> &nbsp;·&nbsp; Total Bags: <b>'+n0(s.bags)+'</b> &nbsp;·&nbsp; <span>Total Tons: <b style="color:#341857">'+n0(s.tons)+'</b></span>'};
window.orSet=(i,k,v)=>{const l=OR.lines[i];l[k]=v;const T=()=>{const b=document.getElementById('orTot');if(b)b.innerHTML=totHtml()};
 if(k==='party'){OR.lines.forEach(x=>{if(x.g===l.g)x.party=v});T()}
 else if(k==='bags'||k==='bagKg'){const t=document.getElementById('ort_'+i);if(t)t.value=n0(tonsOf(l));const gt=document.getElementById('orgt_'+l.g);if(gt)gt.textContent=n0(gTons(l.g));T()}};
window.orHead=(k,v)=>{OR[k]=v};
window.orRender=()=>{const b=document.getElementById('orLines');if(b)b.innerHTML=linesHtml();const t=document.getElementById('orTot');if(t)t.innerHTML=totHtml();const d=document.getElementById('orDls');if(d)d.innerHTML=dls()};
window.orAdd=()=>{const g=Math.max(0,...OR.lines.map(l=>l.g||0))+1;OR.lines.push({g,party:'',item:'',bagKg:OR.lines.length?OR.lines[OR.lines.length-1].bagKg:'',bags:'',remarks:''});orRender()};
window.orAddRow=(g,f)=>{const k=OR.lines.map(l=>l.g).lastIndexOf(g),last=OR.lines[k];
 const n={g,party:last.party,item:f==='i'?'':last.item,bagKg:f==='i'?'':last.bagKg,bags:'',remarks:''};
 OR.lines.splice(k+1,0,n);orRender();
 setTimeout(()=>{const e=document.getElementById((f==='i'?'ori_':f==='b'?'orb_':'orn_')+(k+1));if(e){e.focus();e.scrollIntoView({block:'center'})}},40)};
window.orDelRow=i=>{const g=OR.lines[i].g;if(OR.lines.filter(l=>l.g===g).length>1){OR.lines.splice(i,1);orRender()}};
window.orDel=g=>{if(gids().length>1){OR.lines=OR.lines.filter(l=>l.g!==g);orRender()}};
window.orClear=()=>{OR=blank();render()};

/* ---------- masters: + Add ---------- */
const close=()=>document.getElementById('orm')?.remove();
window.orAddParty=i=>{
 close();const cur=(OR.lines[i].party||'').trim();
 const f=(l,id,ph,ex)=>'<div style="margin-bottom:12px"><div style="font-size:11px;font-weight:800;letter-spacing:.5px;color:#4a6a55;margin-bottom:5px;text-transform:uppercase">'+l+'</div><input id="'+id+'" placeholder="'+ph+'" autocomplete="off" style="width:100%;box-sizing:border-box;border:1px solid #d3e4d9;border-radius:10px;padding:11px 12px;font-size:15px" '+(ex||'')+'></div>';
 const o=document.createElement('div');o.id='orm';o.style.cssText='position:fixed;inset:0;background:#0007;z-index:99;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:40px 12px';
 o.innerHTML='<div style="width:min(520px,100%);background:#fff;border-radius:14px;overflow:hidden;box-shadow:0 12px 40px #0004"><div style="background:#17603a;color:#fff;padding:15px 20px;display:flex;justify-content:space-between;align-items:center"><b style="font-size:16px">+ New Customer</b><span style="cursor:pointer;font-size:24px;line-height:1" onclick="orClose()">✕</span></div><div style="padding:20px">'+
 f('Customer Name *','oc_name','e.g. KAVYA TRADERS','style="width:100%;box-sizing:border-box;border:2px solid #17a34a;border-radius:10px;padding:11px 12px;font-size:15px;text-transform:uppercase"')+f('City','oc_city','e.g. MADURAI','style="width:100%;box-sizing:border-box;border:1px solid #d3e4d9;border-radius:10px;padding:11px 12px;font-size:15px;text-transform:uppercase"')+f('Address','oc_addr','Optional')+f('Contact Number','oc_mob','10-digit mobile (optional)','type="tel" inputmode="numeric" maxlength="15" style="width:100%;box-sizing:border-box;border:1px solid #d3e4d9;border-radius:10px;padding:11px 12px;font-size:15px"')+f('GST Number','oc_gst','Optional','maxlength="15" style="width:100%;box-sizing:border-box;border:1px solid #d3e4d9;border-radius:10px;padding:11px 12px;font-size:15px;text-transform:uppercase"')+
 '<div style="display:flex;justify-content:flex-end;gap:10px;margin-top:6px"><button type="button" style="background:#dff5e6;color:#17603a;border:0;border-radius:10px;padding:11px 20px;font-weight:700" onclick="orClose()">Cancel</button><button type="button" style="background:#17a34a;color:#fff;border:0;border-radius:10px;padding:11px 20px;font-weight:700" onclick="orSaveParty('+i+')">Save Customer</button></div></div></div>';
 document.body.appendChild(o);document.getElementById('oc_name').value=cur;setTimeout(()=>document.getElementById('oc_name').focus(),50)};
window.orClose=close;
window.orSaveParty=i=>{
 const g=id=>(document.getElementById(id).value||'').trim();
 const name=g('oc_name').toUpperCase(),city=g('oc_city').toUpperCase(),addr=g('oc_addr'),gst=g('oc_gst').toUpperCase(),mob=g('oc_mob').replace(/[\s-]/g,'');
 if(!name){alert('Customer Name is required.');return}
 if(mob&&!/^\+?\d{10,13}$/.test(mob)){alert('Contact Number must be 10 digits.');return}
 if(gst&&!/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]$/.test(gst)){alert('GST Number must be a valid 15-character GSTIN (or leave it blank).');return}
 let p=custs().find(x=>String(x.name).toUpperCase()===name);
 if(p)alert('This customer already exists – it has been selected.');
 else{p={name,city,address:addr,mobile:mob,gst,kind:'sales'};db.parties.push(p);audit('Add master','customer: '+name);save()}
 orSet(i,'party',p.name);close();orRender()};
window.orAddItem=i=>{const v=((OR.lines[i].item||'').trim())||(prompt('Item name:')||'').trim().toUpperCase();if(!v)return;
 if(!sitems().some(x=>String(x.name).toUpperCase()===v.toUpperCase())){db.items.push({name:v,unit:'kg',kind:'sales'});audit('Add master','sales item: '+v);save()}
 OR.lines[i].item=(sitems().find(x=>String(x.name).toUpperCase()===v.toUpperCase())||{name:v}).name;orRender()};
window.orAddBag=i=>{const raw=((OR.lines[i].bagKg||'')+'').trim()||(prompt('Size in KG (e.g. 50):')||'').trim();const v=+raw;
 if(!(v>0)){if(raw)alert('Enter a valid bag size in KG.');return}
 if(!bagKgs().includes(v)){bagKgs().push(v);bagKgs().sort((a,b)=>a-b);audit('Add master','bag size: '+v+' KG');save()}
 OR.lines[i].bagKg=String(v);orRender()};

/* ---------- save / edit / delete ---------- */
window.orSave=()=>{
 if(!OR.date){alert('Order Date is required.');return}
 const L=OR.lines.filter(l=>nb(l)||(l.party&&OR.lines.find(z=>z.g===l.g)===l&&!OR.lines.some(z=>z.g===l.g&&nb(z))));
 if(!L.length){alert('Add at least one customer.');return}
 for(const [k,l] of L.entries()){
  const n='Customer '+(gids().indexOf(l.g)+1)+' · Item '+(OR.lines.filter(z=>z.g===l.g).indexOf(l)+1);
  if(!l.party){alert(n+': Party Name is required.');return}
  if(!custs().some(x=>x.name===l.party)){alert(n+': Party Name must be from the Customer Master – use "+ Add".');return}
  if(!l.item){alert(n+': Item Name is required.');return}
  if(!sitems().some(x=>x.name===l.item)){alert(n+': Item Name must be from the Sales Items Master – use "+ Add".');return}
  if(!(+l.bagKg>0)){alert(n+': KG is required.');return}
  if(!(+l.bags>0)){alert(n+': No. of Bags is required.');return}}
 const lines=L.map(l=>({party:l.party,item:l.item,bagKg:+l.bagKg,bags:+l.bags,tons:tonsOf(l),remarks:(l.remarks||'').trim()}));
 const totalTons=r3(lines.reduce((n,l)=>n+l.tons,0)),totalBags=lines.reduce((n,l)=>n+l.bags,0);
 if(OR.editId){const o=orders().find(x=>x.id===OR.editId);if(!o){alert('Order not found.');return}
  Object.assign(o,{date:OR.date,lines,totalTons,totalBags,remarks:(OR.remarks||'').trim(),editedBy:current.id,editedAt:nowS()});audit('Edit customer order',o.no);alert('Order '+o.no+' updated.')}
 else{const o={id:Date.now(),no:nextNo(),csn:window.__csn(),date:OR.date,lines,totalTons,totalBags,remarks:(OR.remarks||'').trim(),by:current.id,at:nowS()};orders().unshift(o);audit('Add customer order',o.no+' · '+lines.length+' customer(s)');alert('Customer Order '+o.no+' saved.\n\nCustomers: '+new Set(lines.map(x=>x.party)).size+' · Items: '+lines.length+'  ·  Total Tons: '+n0(totalTons))}
 save();OR=blank();render()};
window.orEdit=id=>{const o=orders().find(x=>x.id===id);if(!o)return;
 OR={editId:o.id,date:o.date,remarks:o.remarks||'',lines:(()=>{const gm={};let gn=0;return o.lines.map(l=>{if(!(l.party in gm))gm[l.party]=++gn;return{g:gm[l.party],party:l.party,item:l.item,bagKg:String(l.bagKg),bags:String(l.bags),remarks:l.remarks||''}}).sort((a,b)=>a.g-b.g)})()};
 section=SEC;render();window.scrollTo(0,0)};
window.orDelete=async id=>{
 if(!isAdmin()){alert('Only Admin can delete.');return}
 const o=orders().find(x=>x.id===id);if(!o)return;
 if(!confirm('DELETE order '+o.no+' ('+o.lines.length+' customer(s), '+n0(o.totalTons)+' T)?\n\nIt moves to "Deleted Orders" below – you can restore it.'))return;
 try{await snapPut('Before delete '+o.no)}catch(e){}
 trash().unshift({id:Date.now(),kind:'order',screen:SEC,at:nowS(),by:current.id,order:JSON.parse(JSON.stringify(o))});
 db.orders=orders().filter(x=>x.id!==id);audit('Delete customer order (recoverable)',o.no);save();render()};
const _tr=window.trRestore;
window.trRestore=function(tid){const t=trash().find(x=>x.id===tid);
 if(!t||t.kind!=='order')return _tr(tid);
 if(!canMgr()){alert('Only Manager / Admin can restore.');return}
 if(orders().some(x=>x.no===t.order.no)){alert('An order with the same number already exists.');return}
 orders().push(t.order);orders().sort((a,b)=>b.id-a.id);db.trash=trash().filter(x=>x.id!==tid);audit('Restore customer order',t.order.no);save();render()};

/* ---------- print / Excel ---------- */
const CSS="body{font:12px Arial,sans-serif;color:#111;margin:0}.hd{display:flex;justify-content:space-between;align-items:flex-start}.lg small{display:block;font-weight:700;font-size:10px}.lg b{display:block;font-size:27px;color:#1d5a3a;letter-spacing:1px;margin:2px 0}.rt{width:50%}.rt h4{text-align:center;color:#999;margin:8px 0 5px;font-size:12px;letter-spacing:.5px}table{border-collapse:collapse;width:100%}.kv td{border:1px solid #c9d6e2;padding:6px 9px}.kv td:first-child{width:38%}.line{border-top:2px solid #1d5a3a;margin:12px 0 9px}.ot{table-layout:fixed}.ot th,.ot td{word-wrap:break-word;overflow-wrap:anywhere;border:1px solid #c9d6e2;padding:7px 8px;text-align:left}.ot th{background:#f1f5f9}.ot td.r,.ot th.r{text-align:right}.rm{margin-top:12px;font-weight:700;min-height:40px}.sig{display:flex;gap:18px;margin-top:50px}.sig div{flex:1;border-top:1.5px solid #333;text-align:center;padding-top:8px;font-weight:700;font-size:11px}.sig small{display:block;font-weight:400;color:#444}";
window.orPdf=id=>{const o=orders().find(x=>x.id===id);if(!o)return;const s=db.settings||{};
 const html='<div class="hd"><div class="lg"><small>'+esc(window.psv('lh1'))+'</small><b>'+esc(window.psv('lh2'))+'</b><small>'+esc(window.psv('lh3'))+'</small></div><div class="rt"><h4>CUSTOMER ORDER ENTRY</h4><table class="kv"><tr><td>Order No</td><td><b>'+esc(o.no)+'</b></td></tr><tr><td>Serial No</td><td><b>'+esc(o.csn||'')+'</b></td></tr><tr><td>Order Date</td><td>'+esc(o.date)+'</td></tr><tr><td>Total Customers</td><td>'+new Set(o.lines.map(l=>l.party)).size+'</td></tr><tr><td>Total Tons</td><td><b>'+n0(o.totalTons)+'</b></td></tr></table></div></div><div class="line"></div>'+
 '<table class="ot"><tr><th>#</th><th>Party Name</th><th>Item Name</th><th class="r">KG</th><th class="r">No. of Bags</th><th class="r">Tons</th><th>Remarks</th></tr>'+o.lines.map((l,i)=>'<tr><td>'+(i+1)+'</td><td>'+esc(l.party)+'</td><td>'+esc(l.item)+'</td><td class="r">'+n0(l.bagKg)+'</td><td class="r">'+n0(l.bags)+'</td><td class="r">'+n0(l.tons)+'</td><td>'+esc(l.remarks||'')+'</td></tr>').join('')+
 '<tr><th colspan="4" class="r">TOTAL</th><th class="r">'+n0(o.totalBags)+'</th><th class="r">'+n0(o.totalTons)+'</th><th></th></tr></table>'+
 '<div class="rm">Remarks: <span style="font-weight:400">'+esc(o.remarks||'')+'</span></div><div class="sig"><div>Prepared By<small>'+esc(o.by||'')+'</small><small>'+esc(o.at||'')+'</small></div><div>Checked By</div><div>Approved By</div></div>';
 printDoc('Customer Order – '+o.no,html,false,CSS)};
window.orXls=id=>{const o=orders().find(x=>x.id===id);if(!o)return;
 saveXlsx('ERP_CustomerOrder_'+o.no+'.xlsx',[['CUSTOMER ORDER ENTRY',o.no],['Order Date',o.date],['Total Customers',new Set(o.lines.map(l=>l.party)).size],['Total Tons',o.totalTons],['Remarks',o.remarks||''],['#','Party Name','Item Name','KG','No. of Bags','Tons','Remarks'],...o.lines.map((l,i)=>[i+1,l.party,l.item,l.bagKg,l.bags,l.tons,l.remarks||'']),['TOTAL','','','',o.totalBags,o.totalTons,'']])};
window.orListPdf=()=>{const R=inDR(orders());printDoc('Customer Orders',(window.coHeader?window.coHeader('left'):'')+'<h2>Customer Orders</h2><p>Printed: '+new Date().toLocaleString('en-IN')+' · Orders: '+R.length+'</p><table><tr><th>Order No</th><th>Date</th><th>Customers</th><th>Items</th><th>Bags</th><th>Total Tons</th><th>Remarks</th></tr>'+R.map(o=>'<tr><td>'+esc(o.no)+'</td><td>'+esc(o.date)+'</td><td>'+esc(o.lines.map(l=>l.party).join(', '))+'</td><td>'+esc([...new Set(o.lines.map(l=>l.item))].join(', '))+'</td><td>'+n0(o.totalBags)+'</td><td>'+n0(o.totalTons)+'</td><td>'+esc(o.remarks||'')+'</td></tr>').join('')+'</table>',true)};
window.orListXls=()=>saveXlsx('ERP_CustomerOrders_'+today()+'.xlsx',[['Order No','Date','Customers','Items','Bags','Total Tons','Remarks'],...inDR(orders()).map(o=>[o.no,o.date,o.lines.map(l=>l.party).join(', '),[...new Set(o.lines.map(l=>l.item))].join(', '),o.totalBags,o.totalTons,o.remarks||''])]);

/* ---------- page ---------- */
V[SEC]=()=>{
 window.csnEnsure();
 const edit=!!OR.editId,eo=edit?orders().find(x=>x.id===OR.editId):null;
 const rows=orders().map(o=>[esc(o.no),'<b>'+esc(o.csn||'')+'</b>',esc(o.date),o.lines.map(l=>esc(l.party)+' <small class="muted">('+esc(l.item)+' · '+n0(l.bags)+' bags × '+n0(l.bagKg)+' kg = '+n0(l.tons)+' T)</small>').join('<br>'),n0(o.totalBags),'<b>'+n0(o.totalTons)+'</b>',esc(o.remarks||'—'),esc(o.by||''),
  '<button class="secondary" onclick="orEdit('+o.id+')">✎ Edit</button> <button class="secondary" onclick="orPdf('+o.id+')">🖨 PDF</button> <button class="secondary" onclick="orXls('+o.id+')">📊 Excel</button>'+(isAdmin()?' <button class="danger" onclick="orDelete('+o.id+')">🗑</button>':'')]);
 const D=trash().filter(t=>t.kind==='order');
 const del=D.length?'<div class="card" style="margin-top:16px;background:#fffafa;border-color:#f5d0cd"><h2 style="margin:0 0 6px;color:#b42318">🗑 Deleted Orders ('+D.length+')</h2><div class="tablewrap"><table><tr><th>Deleted On</th><th>Order No</th><th>Customers</th><th>Total Tons</th><th>Deleted By</th><th>Actions</th></tr>'+D.map(t=>'<tr><td>'+esc(t.at)+'</td><td>'+esc(t.order.no)+'</td><td>'+t.order.lines.length+'</td><td>'+n0(t.order.totalTons)+'</td><td>'+esc(t.by)+'</td><td><button onclick="trRestore('+t.id+')">↩ Restore</button>'+(isAdmin()?' <button class="danger" onclick="trPurge('+t.id+')">🗑 Remove permanently</button>':'')+'</td></tr>').join('')+'</table></div></div>':'';
 return '<div class="pagehead"><h1><span style="border-left:4px solid #522295;padding-left:10px">New Customer Order Entry</span></h1></div>'+
 '<div class="card"><h2 style="text-align:center">'+(edit?'Edit Customer Order '+esc(eo?eo.no:''):'New Customer Order')+'</h2>'+
 '<div class="sec">Order</div><div class="formgrid"><div class="field"><label>Order No. (Auto)</label><input class="readonly" readonly value="'+esc(edit&&eo?eo.no:nextNo())+'"></div><div class="field"><label>Common Serial No. (Auto)</label><input class="readonly" readonly value="'+esc(edit&&eo?(eo.csn||''):window.__csn())+'" style="font-weight:700"></div><div class="field"><label>Order Date *</label><input type="date" value="'+esc(OR.date)+'" oninput="orHead(\'date\',this.value)"></div></div>'+
 '<div class="sec">Customers in this order <span class="muted" style="text-transform:none;font-weight:400">(one customer can have many items – use + Item / + Package / + No. of Bags)</span></div><div id="orLines">'+linesHtml()+'</div><div id="orDls">'+dls()+'</div>'+
 '<div class="actions"><button type="button" class="secondary" onclick="orAdd()">+ Add Customer</button></div>'+
 '<div class="card" style="background:var(--mint);margin:12px 0" id="orTot">'+totHtml()+'</div>'+
 '<div class="field"><label>Remarks</label><textarea placeholder="Optional remarks for the whole order" oninput="orHead(\'remarks\',this.value)">'+esc(OR.remarks)+'</textarea></div>'+
 '<div class="actions"><button type="button" onclick="orSave()">'+(edit?'Update Order':'Save Order')+'</button><button type="button" class="secondary" onclick="orClear()">'+(edit?'Cancel Edit':'Clear')+'</button></div></div>'+
 '<div class="card" style="margin-top:16px"><div class="pagehead" style="margin:0"><h2 style="margin:0">Recent Customer Orders</h2><div class="actions" style="margin:0"><button class="secondary" onclick="orListPdf()">🖨 PDF (All)</button><button class="secondary" onclick="orListXls()">📊 Excel (All)</button></div></div>'+
 tbl(['Order No','Serial No','Order Date','Customers','Bags','Total Tons','Remarks','By','Actions'],rows)+'</div>'+del};
})();
;
/* ===== V29: Sales Bill ▸ "Sales Order Numbers" can pick Customer Order numbers; Customer Order list shows linked Sales Bills ===== */
(()=>{
const n0=n=>(+n||0).toLocaleString('en-IN',{maximumFractionDigits:3});
window.soRender=()=>{
 const ords=db.orders||[];
 Q('soBox').innerHTML='<datalist id="dl_so">'+ords.map(o=>'<option value="'+esc(o.no)+'">'+esc(o.date+' · '+o.lines.length+' customer(s) · '+n0(o.totalTons)+' T')+'</option>').join('')+'</datalist>'+
  SO.map((v,i)=>'<div style="margin-bottom:8px"><div class="inl"><input list="dl_so" value="'+esc(v)+'" placeholder="Select Customer Order no. (e.g. ORD-00001) or type" oninput="SO['+i+']=this.value;soInfo('+i+')" style="max-width:520px" autocomplete="off"><button class="xb" onclick="SO.splice('+i+',1);if(!SO.length)SO=[\'\'];soRender()">✕</button></div><small id="soi'+i+'" class="fnd"></small></div>').join('');
 SO.forEach((_,i)=>soInfo(i))};
window.soInfo=i=>{
 const e=Q('soi'+i);if(!e)return;const v=(SO[i]||'').trim(),o=(db.orders||[]).find(x=>String(x.no).toUpperCase()===v.toUpperCase());
 e.className='fnd';
 if(!v){e.textContent='';return}
 if(!o){e.textContent='Not a Customer Order number – kept as typed.';return}
 const c=((Q('scust')||{}).value||'').trim(),l=o.lines.filter(x=>x.party===c);
 e.textContent='✓ '+o.no+' · '+o.date+' · '+o.lines.length+' customer(s) · '+n0(o.totalTons)+' T'+(c?(l.length?' · '+c+': '+l.map(x=>x.item+' '+n0(x.bags)+' bags × '+n0(x.bagKg)+' kg = '+n0(x.tons)+' T').join(', '):' · ⚠ '+c+' is not in this order'):'')};
const _cc=window.cChk;
window.cChk=function(){_cc();if(Q('soBox'))SO.forEach((_,i)=>soInfo(i))};

/* Customer Order list: which Sales Bills used this order */
const _V=V['Customer Order'];
V['Customer Order']=()=>{
 let h=_V();
 h=h.replace('<th>Total Tons</th>','<th>Total Tons</th><th>Sales Bills</th>');
 return h.replace(/<tr>(?:(?!<\/tr>)[\s\S])*?<\/tr>/g,row=>{
  const m=/orEdit\((\d+)\)/.exec(row);if(!m)return row;
  const o=(db.orders||[]).find(x=>x.id==m[1]);if(!o)return row;
  const L=(db.sales||[]).filter(s=>String(s.orders||'').split(',').map(x=>x.trim().toUpperCase()).includes(String(o.no).toUpperCase()));
  const c=row.split('</td>');
  if(c.length>6)c.splice(5,0,'<td>'+(L.length?L.map(s=>'<b>'+esc(s.serial)+'</b>').join('<br>'):'<span class="muted">—</span>'));
  return c.join('</td>')})};
})();
/* ===== V30: Sales Bill ▸ fill Line Items (Item, Kgs/Unit, Qty) from the selected Customer Order ===== */
(()=>{
const n0=n=>(+n||0).toLocaleString('en-IN',{maximumFractionDigits:3});
const ordOf=v=>(db.orders||[]).find(x=>String(x.no).toUpperCase()===String(v||'').trim().toUpperCase());
const blankLn=l=>!l.item&&!(+l.qty)&&!(+l.rate)&&!l.batch&&!l.loc;
const msg=(i,t,bad)=>{const e=Q('soi'+i);if(e){e.textContent=t;e.className='fnd'+(bad?' no':'')}};
/* re-draw the order rows with a "Fill Items" button */
window.soRender=()=>{
 const ords=db.orders||[];
 Q('soBox').innerHTML='<datalist id="dl_so">'+ords.map(o=>'<option value="'+esc(o.no)+'">'+esc(o.date+' · '+o.lines.length+' customer(s) · '+n0(o.totalTons)+' T')+'</option>').join('')+'</datalist>'+
  SO.map((v,i)=>'<div style="margin-bottom:8px"><div class="inl"><input list="dl_so" value="'+esc(v)+'" placeholder="Select Customer Order no. (e.g. ORD-00001) or type" oninput="SO['+i+']=this.value;soInfo('+i+')" onchange="SO['+i+']=this.value;soFill('+i+',true)" style="max-width:520px" autocomplete="off"><button type="button" class="addb" onclick="soFill('+i+')">⬇ Fill Items</button><button class="xb" onclick="SO.splice('+i+',1);if(!SO.length)SO=[\'\'];soRender()">✕</button></div><small id="soi'+i+'" class="fnd"></small></div>').join('');
 SO.forEach((_,i)=>soInfo(i))};
/* auto=true → silent when nothing to do (used on selection) */
window.soFill=(i,auto)=>{
 const o=ordOf(SO[i]);
 if(!o){if(!auto)msg(i,'Select a valid Customer Order number first.',1);return}
 const c=((Q('scust')||{}).value||'').trim();
 if(!c){msg(i,'⚠ Select the Customer Name first, then tap "⬇ Fill Items".',1);return}
 const L=o.lines.map((x,k)=>({x,k})).filter(z=>z.x.party===c);
 if(!L.length){soInfo(i);return}
 let added=0,updated=0;
 L.forEach(({x,k})=>{
  const f={item:x.item,kgs:String(x.bagKg),qty:String(x.bags),ord:o.no,oi:k};
  const ex=SL.find(l=>l.ord===o.no&&l.oi===k);          /* already filled from this order → refresh, keep rate etc. */
  if(ex){Object.assign(ex,f);updated++;return}
  const bl=SL.find(blankLn);                           /* reuse an empty row first */
  if(bl){Object.assign(bl,f);added++;return}
  SL.push(f);added++});
 Q('slines').innerHTML=sRows();slCalc();
 msg(i,'✓ '+o.no+' → '+(added?added+' line(s) added':'')+(added&&updated?', ':'')+(updated?updated+' line(s) refreshed':'')+' · '+c+'. Now enter Rate (₹), Batch, Location.')};
})();
/* ===== V31: Sales ▸ Transport (order flow: New Sale Order → Confirm / Pending (per customer line) → Transport (select lines + vehicle) → Weigh Bridge Outward → Sales; Transport has 4 screens: ① Customer Orders → Vehicle entry, ② Vehicle Documents (upload + typed details), ③ Distance, ④ Weigh Bridge Outward) ===== */
(()=>{
const SEC='Transport';
const n0=n=>(+n||0).toLocaleString('en-IN',{maximumFractionDigits:3});
const inr2=n=>'₹'+(+n||0).toLocaleString('en-IN',{maximumFractionDigits:2});
const canMgr=()=>!!current&&(current.role==='Admin'||current.role==='Manager');
const nowS=()=>new Date().toLocaleString('en-IN',{day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'});
const orders=()=>(db.orders=db.orders||[]);
const trans=()=>(db.transports=db.transports||[]);
const vehs=()=>(db.vehicles=db.vehicles||[]);
const vn=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const vMeta=v=>{const k=vn(v);return k?vehs().find(x=>vn(x.name)===k):null};
const vMake=v=>{let m=vMeta(v);if(!m){m={name:String(v).trim().toUpperCase()};vehs().push(m)}return m};
const ordOf=no=>orders().find(o=>String(o.no).toUpperCase()===String(no||'').trim().toUpperCase());
const hasDoc=(v,t)=>{const m=vMeta(v);return !!(m&&m.docs&&m.docs[t])};
const PANRE=/^[A-Z]{5}\d{4}[A-Z]$/,IFSCRE=/^[A-Z]{4}0[A-Z0-9]{6}$/,PHRE=/^\+?\d{10,13}$/;

/* menu: top-level "Outward ▾" next to Inward → New Sale Order · Confirm Sale Order · Pending Orders · Transport; Sales keeps Sales Bills + Sales Summary */
if(!NAV.includes('Outward'))NAV.splice(NAV.indexOf('Inward')>=0?NAV.indexOf('Inward')+1:NAV.indexOf('Purchase'),0,'Outward');
SUB.Sales=SUB.Sales.filter(x=>x[1]!=='Customer Order'&&x[1]!==SEC);
SUB.Outward=[['New Sale Order','Customer Order'],['Confirm Sale Order','Confirm Order'],['Pending Orders','Pending Order'],['Transport',SEC]];
for(const r in ROLE_PAGES){if(ROLE_PAGES[r].includes('Sales')){['Outward','Customer Order','Confirm Order','Pending Order',SEC].forEach(p=>{if(!ROLE_PAGES[r].includes(p))ROLE_PAGES[r].push(p)})}}

let TT='order',TE=null,DV='';
const blank=()=>({orderNo:'',date:today(),vehicle:'',driver:'',driverContact:'',owner:'',ownerContact:'',rcNo:'',pan:'',bankHolder:'',bankName:'',bankAcc:'',bankIfsc:'',from:'',to:'',km:'',freight:'',notes:''});
let TD=blank();
/* every entry gets a Transport No. (TR-00001 …) */
const numbered=()=>{const T=trans();let mx=Math.max(0,...T.map(t=>+String(t.no||'').replace(/\D/g,'')||0));[...T].sort((a,b)=>a.id-b.id).forEach(t=>{if(!t.no)t.no='TR-'+String(++mx).padStart(5,'0')});return mx};
const nextNo=()=>'TR-'+String(numbered()+1).padStart(5,'0');
const fromVeh=v=>{const m=vMeta(v);if(!m)return;
 [['driver','driver'],['driverContact','contact'],['rcNo','rcNo'],['pan','pan'],['bankHolder','bankHolder'],['bankName','bankName'],['bankAcc','bankAcc'],['bankIfsc','bankIfsc']].forEach(([a,b])=>{if(!TD[a]&&m[b])TD[a]=m[b]});
 if(!TD.owner&&m.owner)TD.owner=m.owner;if(!TD.ownerContact&&m.ownerContact)TD.ownerContact=m.ownerContact};

const locs=()=>(db.locations=db.locations||[]);
const dists=()=>(db.distances=db.distances||[]);
const distOf=(a,b)=>{a=String(a||'').trim().toUpperCase();b=String(b||'').trim().toUpperCase();if(!a||!b)return null;const d=dists().find(x=>(x.from===a&&x.to===b)||(x.from===b&&x.to===a));return d?d.km:null};
/* ORDER LINES: each customer line of an order has its own state:  new → (Confirm) conf | (not confirmed) pend ;  conf → Transport (l.tr = entry id) */
let PRE=null;const LS={cfm:new Set(),pend:new Set(),tr:new Set()};
const lst=(o,l)=>l.st||(o.conf?'conf':'new');
const lkey=(o,i)=>o.no+'|'+i;
const lget=k=>{const j=k.lastIndexOf('|'),o=ordOf(k.slice(0,j)),i=+k.slice(j+1);return o&&o.lines[i]?{o,l:o.lines[i],i,k}:null};
const allLines=()=>orders().flatMap(o=>o.lines.map((l,i)=>({o,l,i,k:lkey(o,i)})));
const linesBy=st=>allLines().filter(x=>lst(x.o,x.l)===st&&!x.l.tr);
const tLines=t=>t.lines||[];
const tOrders=t=>[...new Set(tLines(t).map(l=>l.o))];
const tParties=t=>[...new Set(tLines(t).map(l=>l.party))];
const tTons=t=>tLines(t).reduce((a,l)=>a+(+l.tons||0),0);
const tCsn=t=>[...new Set(tLines(t).map(l=>{const o=ordOf(l.o);return o&&o.csn}).filter(Boolean))].join(', ');
const selCsn=()=>[...new Set([...LS.tr].map(lget).filter(Boolean).map(x=>x.o.csn).filter(Boolean))].join(', ')||'—';
const migrate=()=>{window.csnEnsure&&window.csnEnsure();trans().forEach(t=>{if(t.lines)return;const o=ordOf(t.orderNo);if(!o){t.lines=[];return}t.lines=o.lines.map((l,i)=>({o:o.no,i,party:l.party,item:l.item,bagKg:l.bagKg,bags:l.bags,tons:l.tons,remarks:l.remarks||''}));o.lines.forEach(l=>{if(!l.tr)l.tr=t.id})})};
const billed=(t,c)=>(db.sales||[]).some(b=>b.party===c&&String(b.orders||'').split(',').map(x=>x.trim()).some(n=>tOrders(t).includes(n))&&vn(b.vehicle)===vn(t.vehicle));
const pendingRows=()=>{const R=[];trans().filter(t=>t.weigh).forEach(t=>{tParties(t).forEach(c=>{if(!billed(t,c))R.push({t,c})})});return R};
const tStatus=t=>{const ps=tParties(t);if(t.weigh)return ps.length&&ps.every(c=>billed(t,c))?'<span class="apv g">🧾 Billed</span>':'<span class="apv g">⚖ Weighed → Production → Sales</span>';return t.status==='OK'?'<span class="apv g">✔ OK → Weigh Bridge</span>':'<span class="apv">Draft</span>'};
const lnInfoText=set=>{const ks=[...LS[set]].map(lget).filter(Boolean);return ks.length+' selected · '+n0(ks.reduce((a,x)=>a+(+x.l.bags||0),0))+' bags · '+n0(ks.reduce((a,x)=>a+(+x.l.tons||0),0))+' T'};
window.lnUpd=set=>{const e=document.getElementById('lnInfo_'+set);if(e)e.textContent=lnInfoText(set);const vis=[...document.querySelectorAll('.ln_'+set)].filter(r=>r.style.display!=='none').map(r=>r.querySelector('input[type=checkbox]'));const all=vis.length>0&&vis.every(c=>c&&c.checked);document.querySelectorAll('.lnAll_'+set).forEach(c=>c.checked=all)};
window.lnTog=(set,k,on)=>{on?LS[set].add(k):LS[set].delete(k);lnUpd(set)};
window.lnAll=(set,on)=>{document.querySelectorAll('.ln_'+set).forEach(r=>{if(r.style.display==='none')return;const c=r.querySelector('input[type=checkbox]');if(!c)return;c.checked=on;on?LS[set].add(c.dataset.k):LS[set].delete(c.dataset.k)});lnUpd(set)};
window.lnFilter=(set,q)=>{q=q.trim().toLowerCase();document.querySelectorAll('.ln_'+set).forEach(r=>{r.style.display=!q||r.dataset.s.includes(q)?'':'none'});lnUpd(set)};
const lineTable=(set,X)=>{LS[set]=new Set([...LS[set]].filter(k=>X.some(x=>x.k===k)));
 return '<div class="actions" style="margin:0 0 10px;align-items:center"><label style="display:flex;gap:6px;align-items:center;font-weight:700;text-transform:none;font-size:14px;margin:0"><input type="checkbox" class="lnAll_'+set+'" style="width:auto" onclick="lnAll(\''+set+'\',this.checked)"> Select All</label><input placeholder="🔍 Search customer / item / order" oninput="lnFilter(\''+set+'\',this.value)" style="max-width:290px"><b id="lnInfo_'+set+'" style="color:#522295">'+lnInfoText(set)+'</b></div>'+
 '<div class="tablewrap"><table><tr><th>Serial No.</th><th>Order No.</th><th>Order Date</th><th>Customer</th><th>Item</th><th style="text-align:right">KG</th><th style="text-align:right">No. of Bags</th><th style="text-align:right">Tons</th><th>Remarks</th><th style="width:60px;text-align:center">Select <input type="checkbox" class="lnAll_'+set+'" style="width:auto" onclick="lnAll(\''+set+'\',this.checked)" title="Select all"></th>'+(set!=='tr'?'<th>Actions</th>':'')+'</tr>'+
 X.map(x=>'<tr class="ln_'+set+'" data-s="'+esc((x.o.no+' '+(x.o.csn||'')+' '+x.l.party+' '+x.l.item).toLowerCase())+'"><td><b style="color:#522295">'+esc(x.o.csn||'')+'</b></td><td><b>'+esc(x.o.no)+'</b></td><td>'+esc(x.o.date)+'</td><td>'+esc(x.l.party)+'</td><td>'+esc(x.l.item)+'</td><td style="text-align:right">'+n0(x.l.bagKg)+'</td><td style="text-align:right">'+n0(x.l.bags)+'</td><td style="text-align:right">'+n0(x.l.tons)+'</td><td>'+esc(x.l.remarks||'')+'</td><td style="text-align:center"><input type="checkbox" style="width:auto" data-k="'+esc(x.k)+'" '+(LS[set].has(x.k)?'checked ':'')+'onclick="lnTog(\''+set+'\',this.dataset.k,this.checked)"></td>'+(set!=='tr'?'<td><button type="button" class="secondary" onclick="pnEdit('+x.o.id+')">✎ Edit</button></td>':'')+'</tr>').join('')+'</table></div>'+(X.length?'':'<p class="muted">No lines here.</p>')};
const addLoc=n=>{n=String(n||'').trim().toUpperCase();if(n&&!locs().some(x=>String(x.name).toUpperCase()===n))locs().push({name:n})};
window.trTab=t=>{TT=t;TE=null;if(t==='out')window.wbTab('out');else{window.wbTab('in')}};
window.trSet=(k,v)=>{TD[k]=v};
window.trLoc=(k,v)=>{TD[k]=v.trim().toUpperCase();const km=distOf(TD.from,TD.to);if(km!=null)TD.km=km;render(true)};
window.trVeh=v=>{TD.vehicle=v.trim().toUpperCase();fromVeh(TD.vehicle);render(true)};
window.trAdd=()=>{TD=blank();TE=null;TT='order';section=SEC;render(true);scrollTo(0,0)};
window.trEdit=id=>{const t=trans().find(x=>x.id===id);if(!t)return;TD=Object.assign(blank(),t);TE=id;TT='order';section=SEC;render(true);scrollTo(0,0)};
window.trCancel=()=>{TD=blank();TE=null;render(true)};
window.trDocs=v=>{DV=String(v||'').trim().toUpperCase();TT='docs';TE=null;section=SEC;render(true);scrollTo(0,0)};
window.trDel=id=>{
 if(!canMgr()){alert('Only Manager / Admin can delete.');return}
 const t=trans().find(x=>x.id===id);if(!t)return;
 if(t.weigh){alert('Weigh OK is already given for this entry – use ↩ Undo Weigh OK first.');return}
 if(!confirm('DELETE transport entry '+(t.no||'')+' ('+t.orderNo+' · '+t.vehicle+') ?\n\nIts customer lines go back to the Transport list.'))return;
 allLines().forEach(x=>{if(x.l.tr===id)delete x.l.tr});
 db.transports=trans().filter(x=>x.id!==id);audit('Delete transport',(t.no||'')+' '+t.orderNo+' '+t.vehicle);save();if(TE===id){TE=null;TD=blank()}render(true)};
const cleanTyped=d=>{
 const pan=(d.pan||'').trim().toUpperCase(),ifsc=(d.bankIfsc||'').trim().toUpperCase(),acc=(d.bankAcc||'').replace(/\s/g,'');
 if(pan&&!PANRE.test(pan)){alert('PAN must be 10 characters like ABCDE1234F (or leave blank).');return null}
 if(ifsc&&!IFSCRE.test(ifsc)){alert('IFSC must be 11 characters like SBIN0001234 (or leave blank).');return null}
 if(acc&&!/^\d{6,20}$/.test(acc)){alert('Bank Account Number must be digits only (or leave blank).');return null}
 return {rcNo:(d.rcNo||'').trim().toUpperCase(),pan,bankHolder:(d.bankHolder||'').trim(),bankName:(d.bankName||'').trim(),bankAcc:acc,bankIfsc:ifsc}};
const toMeta=(veh,t,extra)=>{const m=vMake(veh);Object.assign(m,{rcNo:t.rcNo,pan:t.pan,bankHolder:t.bankHolder,bankName:t.bankName,bankAcc:t.bankAcc,bankIfsc:t.bankIfsc},extra||{})};
window.trSave=ok=>{
 let lines;
 if(TE){const t0=trans().find(x=>x.id===TE);lines=t0?tLines(t0):[]}
 else{
  const ks=[...LS.tr].map(lget).filter(x=>x&&lst(x.o,x.l)==='conf'&&!x.l.tr);
  if(!ks.length){alert('Tick the customer lines for this vehicle in the list above first (or use Select All).');return}
  lines=ks.map(x=>({o:x.o.no,i:x.i,party:x.l.party,item:x.l.item,bagKg:x.l.bagKg,bags:x.l.bags,tons:x.l.tons,remarks:x.l.remarks||''}))}
 const veh=(TD.vehicle||'').trim().toUpperCase();
 if(!veh){alert('Vehicle Number is required.');return}
 const dc=(TD.driverContact||'').replace(/[\s-]/g,''),oc=(TD.ownerContact||'').replace(/[\s-]/g,'');
 if((dc&&!PHRE.test(dc))||(oc&&!PHRE.test(oc))){alert('Contact numbers must be 10 digits (or leave blank).');return}
 if(TD.freight!==''&&!(+TD.freight>=0)){alert('Enter a valid Freight amount.');return}
 if(TD.km!==''&&!(+TD.km>=0)){alert('Enter a valid Distance (KM).');return}
 const ty=cleanTyped(TD);if(!ty)return;
 addLoc(TD.from);addLoc(TD.to);
 toMeta(veh,ty,{driver:(TD.driver||'').trim()||undefined,contact:dc||undefined,owner:(TD.owner||'').trim()||undefined,ownerContact:oc||undefined});
 const f=Object.assign({date:TD.date||today(),vehicle:veh,driver:(TD.driver||'').trim(),driverContact:dc,owner:(TD.owner||'').trim(),ownerContact:oc,from:(TD.from||'').trim().toUpperCase(),to:(TD.to||'').trim().toUpperCase(),km:TD.km===''?'':+TD.km,freight:TD.freight===''?'':+TD.freight,notes:(TD.notes||'').trim()},ty);
 let eid;
 if(TE){eid=TE;const t=trans().find(x=>x.id===TE);if(t){Object.assign(t,f,{editedBy:current.id,editedAt:nowS()});audit('Edit transport',(t.no||'')+' '+t.orderNo+' '+veh)}if(ok!==true)alert('Transport entry updated.')}
 else{const no=nextNo();eid=Date.now();const t=Object.assign({id:eid,no,by:current.id,at:nowS(),lines,orderNo:[...new Set(lines.map(l=>l.o))].join(', ')},f);trans().unshift(t);
  lines.forEach(l=>{const o=ordOf(l.o);if(o&&o.lines[l.i])o.lines[l.i].tr=eid});LS.tr.clear();audit('Add transport',no+' '+t.orderNo+' '+veh+' · '+lines.length+' lines');
  if(ok!==true)alert('Transport entry '+no+' saved (Draft) with '+lines.length+' customer line(s).\n\nWhen all details are filled, press ✔ OK to send it to the Weigh Bridge.')}
 TE=null;TD=blank();save();render(true);
 if(ok===true)trOk(eid)};
/* ✔ OK : every detail must be filled → goes to Weigh Bridge ▸ Outward (then Weigh OK → Sales) */
const need=t=>{const m=[];if(!tLines(t).length)m.push('Customer lines');if(!t.vehicle)m.push('Vehicle Number');if(!t.driver)m.push('Driver Name');if(!t.driverContact)m.push('Driver Phone Number');if(!t.from)m.push('From Location');if(!t.to)m.push('To Location');if(t.km===''||t.km==null||!(+t.km>0))m.push('Distance (KM)');return m};
window.trOk=id=>{
 const t=trans().find(x=>x.id===id);if(!t)return;
 const miss=need(t);if(miss.length){alert('Fill these before OK:\n\n• '+miss.join('\n• '));trEdit(id);return}
 t.status='OK';t.okBy=current.id;t.okAt=nowS();audit('Transport OK',(t.no||'')+' '+t.orderNo+' '+t.vehicle);save();
 alert('✔ '+t.no+' OK – moved to Weigh Bridge → Outward for weighment.');
 section='Weigh Bridge';editingBill=null;window.wbTab('out');scrollTo(0,0)};
window.trUndo=id=>{
 if(!canMgr()){alert('Only Manager / Admin can undo.');return}
 const t=trans().find(x=>x.id===id);if(!t)return;
 if(tParties(t).some(c=>billed(t,c))){alert('A Sales Bill is already made for this entry – cannot undo.');return}
 const w=!!t.weigh;if(!confirm((w?'Undo Weigh OK of ':'Take back OK of ')+t.no+' ?'))return;
 if(w)delete t.weigh;else{delete t.status;delete t.okBy;delete t.okAt}
 audit(w?'Undo weigh OK':'Undo transport OK',t.no);save();render(true)};
/* Weigh Bridge ▸ Outward : start weighment (prefill) / Weigh OK → Sales */
const wbfList=()=>(db.wbf||[]).filter(x=>x.type==='Outward');
const wbfFor=t=>{const u=new Set(trans().filter(x=>x.weigh).map(x=>x.weigh.wbfId));return wbfList().find(x=>vn(x.vehicle)===vn(t.vehicle)&&!u.has(x.id))||null};
window.trWeigh=id=>{
 const t=trans().find(x=>x.id===id);if(!t)return;
 section='Weigh Bridge';window.wbTab('out');
 setTimeout(()=>{const set=(i,v)=>{const e=document.getElementById(i);if(e&&v)e.value=v};
  set('wveh',t.vehicle);set('wdrv',t.driver);set('wdc',t.driverContact);set('wown',t.owner);set('woc',t.ownerContact);set('wpan',t.pan);set('wunl',t.to);
  const it=[...new Set(tLines(t).map(l=>l.item))];if(it.length===1)set('wmat',it[0]);
  const e=document.getElementById('wveh');if(e)e.scrollIntoView({block:'center'})},60)};
window.wkOk=id=>{
 const t=trans().find(x=>x.id===id);if(!t||t.weigh)return;
 const x=wbfFor(t);if(!x){alert('No outward weighment found for vehicle '+t.vehicle+'.\n\nSave the weighment first (⚖ Start Weighment → Prepare), then press Weigh OK.');return}
 t.weigh={wbf:x.wbf,wbfId:x.id,net:x.net,by:current.id,at:nowS()};audit('Weigh OK',(t.no||'')+' '+t.vehicle+' '+x.wbf);save();
 alert('✔ Weigh OK – '+t.no+' moved to Sales.\n\nWeighment '+x.wbf+' · Net '+n0(x.net)+' KG');
 section='Sales';editingBill=null;render(true);scrollTo(0,0)};
const weighCard=()=>{
 const R=trans().filter(t=>t.status==='OK'&&!t.weigh);
 if(!R.length)return '<div class="card" style="margin-bottom:14px;background:var(--mint)">ℹ Transport entries marked <b>✔ OK</b> arrive here for weighment. After the weighment is saved, press <b>✔ Weigh OK → Sales</b>.</div>';
 return '<div class="card" style="margin-bottom:14px;border-left:5px solid #f59e0b"><h2 style="margin:0 0 6px">🚚 Transport OK – waiting for weighment ('+R.length+')</h2>'+
  tbl(['Transport No.','Vehicle','Driver','Customers · Items · Bags','Route','Weighment','Actions'],R.map(t=>{const x=wbfFor(t);return[
   '<b>'+esc(t.no)+'</b>','<b>'+esc(t.vehicle)+'</b>',esc(t.driver||'')+'<br><small class="muted">'+esc(t.driverContact||'')+'</small>',
   tLines(t).map(l=>esc(l.party)+' – '+esc(l.item)+' '+n0(l.bags)+' bags').join('<br>'),esc((t.from||'')+' → '+(t.to||'')+(t.km?' · '+n0(t.km)+' KM':'')),
   x?'<span class="apv g">✔ '+esc(x.wbf)+'</span><br><small>Net '+n0(x.net)+' KG</small>':'<span class="apv">⏳ Not weighed</span>',
   '<button class="secondary" onclick="trWeigh('+t.id+')">⚖ Start Weighment</button> <button onclick="wkOk('+t.id+')">✔ Weigh OK → Sales</button> '+(canMgr()?'<button class="secondary" onclick="trUndo('+t.id+')">↩ Back to Transport</button>':'')]}))+'</div>'};
const _wbW=window.weighbridge;
window.weighbridge=function(){const h=_wbW.apply(this,arguments);if(h.indexOf('Weigh Bridge – Inward')>=0)return h;return h.replace(/^(<div class="actions" style="margin:0 0 12px">[\s\S]*?<\/div>)/,m=>m+weighCard())};
/* Sales: rate / GST / amount grid per customer */
const lastRate=(c,item)=>{const S=(db.sales||[]).filter(b=>b.party===c).sort((a,b)=>(b.id||0)-(a.id||0));for(const b of S){const l=(b.lines||[]).find(x=>x.item===item&&+x.rate>0);if(l)return{r:l.rate,g:l.tax}}return null};
const rtGet=(t,k,c,l)=>{t.rt=t.rt||{};if(!t.rt[k]){const d=lastRate(c,l.item);t.rt[k]={r:d?d.r:'',g:d?d.g:''}}return t.rt[k]};
const rcalc=(l,r)=>{const am=(+l.bags||0)*(+r.r||0),gs=am*(+r.g||0)/100,tot=am+gs,ro=+(Math.round(tot)-tot).toFixed(2);return{am,gs,tot,ro}};
const roTxt=v=>(v<0?'−':'+')+inr2(Math.abs(v));
window.rtSave=()=>save();
window.rtSet=(tid,k,f,v)=>{const t=trans().find(x=>x.id===tid);if(!t)return;t.rt=t.rt||{};(t.rt[k]=t.rt[k]||{r:'',g:''})[f]=v;rtUpd(tid,k)};
window.rtUpd=(tid,k)=>{const t=trans().find(x=>x.id===tid);if(!t)return;const L=tLines(t),c=L[k].party,r=t.rt[k],m=rcalc(L[k],r),$=i=>document.getElementById(i);
 if($('to_'+tid+'_'+k))$('to_'+tid+'_'+k).textContent=inr2(m.tot);if($('ro_'+tid+'_'+k))$('ro_'+tid+'_'+k).textContent=roTxt(m.ro);
 const ci=tParties(t).indexOf(c);let A=0,G=0,T=0,R=0;L.forEach((l,j)=>{if(l.party!==c)return;const x=rcalc(l,(t.rt&&t.rt[j])||{});A+=x.am;G+=x.gs;T+=x.tot;R+=x.ro});
 [['gA_',inr2(A)],['gG_',inr2(G)],['gT_',inr2(T)],['gR_',roTxt(R)],['gN_',inr2(T+R)]].forEach(([p,v])=>{const e=$(p+tid+'_'+ci);if(e)e.textContent=v})};
/* Sales: the Sale Order lines arrive exactly as in the Sale Order / Transport screen + new columns Rate · GST · Total Amount · Round Off */
const salesCard=R=>{
 const byT=[...new Set(R.map(r=>r.t.id))];
 return '<div class="card" style="margin-bottom:14px;border-left:5px solid #067647"><h2 style="margin:0 0 4px">🚚 Weigh OK – ready for Sales Bill ('+R.length+')</h2><p class="muted" style="margin:0 0 10px">The Sale Order lines are shown as they were ordered. Enter the <b>Rate (₹ per bag)</b> and <b>GST %</b> against each line – <b>Total Amount</b> and <b>Round Off</b> come automatically. Then press <b>🧾 Create Sales Bill</b>.</p>'+
 byT.map(id=>{const t=trans().find(x=>x.id===id),Cs=R.filter(r=>r.t.id===id).map(r=>r.c);
  return '<div style="border:1px solid var(--line);border-radius:10px;padding:10px;margin-bottom:12px"><b style="color:#522295">'+esc(t.no)+'</b> · Serial <b>'+esc(tCsn(t))+'</b> · Vehicle <b>'+esc(t.vehicle)+'</b> · Orders '+esc(t.orderNo)+' · '+esc((t.from||'')+' → '+(t.to||''))+(t.weigh?' · Weighed net <b>'+n0(t.weigh.net)+' KG</b> ('+esc(t.weigh.wbf)+')':'')+
  tParties(t).filter(c=>Cs.includes(c)).map(c=>{const ci=tParties(t).indexOf(c),L=tLines(t).map((l,k)=>({l,k})).filter(x=>x.l.party===c);let A=0,G=0,T=0,RO=0;
   const rows=L.map(({l,k})=>{const r=rtGet(t,k,c,l),m=rcalc(l,r),o=ordOf(l.o)||{};A+=m.am;G+=m.gs;T+=m.tot;RO+=m.ro;
    return['<b style="color:#522295">'+esc(o.csn||'')+'</b>','<b>'+esc(l.o)+'</b>',esc(o.date||''),esc(l.party),esc(l.item),n0(l.bagKg),n0(l.bags),n0(l.tons),esc(l.remarks||''),
     '<input type="number" step=".01" value="'+esc(r.r)+'" oninput="rtSet('+t.id+','+k+',\'r\',this.value)" onchange="rtSave()" style="width:96px" placeholder="0.00">',
     '<input type="number" step=".01" value="'+esc(r.g)+'" oninput="rtSet('+t.id+','+k+',\'g\',this.value)" onchange="rtSave()" style="width:72px" placeholder="%">',
     '<b id="to_'+t.id+'_'+k+'" style="color:#341857">'+inr2(m.tot)+'</b>','<b id="ro_'+t.id+'_'+k+'">'+roTxt(m.ro)+'</b>']});
   return '<div style="margin-top:10px"><b>Customer: '+esc(c)+'</b>'+tbl(['Serial No.','Order No.','Order Date','Customer','Item','KG','No. of Bags','Tons','Remarks','Rate (₹/bag)','GST %','Total Amount','Round Off'],rows)+
    '<div class="actions" style="margin:6px 0 0;align-items:center"><span>Amount <b id="gA_'+t.id+'_'+ci+'">'+inr2(A)+'</b> · GST <b id="gG_'+t.id+'_'+ci+'">'+inr2(G)+'</b> · Total <b id="gT_'+t.id+'_'+ci+'">'+inr2(T)+'</b> · Round Off <b id="gR_'+t.id+'_'+ci+'">'+roTxt(RO)+'</b> · <span style="color:#341857">Net Payable <b id="gN_'+t.id+'_'+ci+'">'+inr2(T+RO)+'</b></span></span><button onclick="trToSales('+t.id+',\''+encodeURIComponent(c)+'\')">🧾 Create Sales Bill</button></div></div>'}).join('')+'</div>'}).join('')+'</div>'};
window.trToSales=(id,c)=>{const t=trans().find(x=>x.id===id);if(!t)return;c=decodeURIComponent(c);
 const lines=tLines(t).map((l,k)=>({l,k})).filter(x=>x.l.party===c).map(({l,k})=>{const r=rtGet(t,k,c,l);return{item:l.item,kgs:String(l.bagKg),qty:String(l.bags),rate:r.r===''?'':String(r.r),tax:r.g===''?'':String(r.g)}});
 PRE={customer:c,vehicle:t.vehicle,orders:tOrders(t),lines};section='Sales';editingBill=null;render(true);scrollTo(0,0)};

/* ---------- Print / PDF / Excel : same layout as the Customer Order print + Vehicle · Driver · Phone · From · To · Distance on the left ---------- */
const CSS="body{font:12px Arial,sans-serif;color:#111;margin:0}.hd{display:flex;justify-content:space-between;align-items:flex-start}.lg small{display:block;font-weight:700;font-size:10px}.lg b{display:block;font-size:27px;color:#1d5a3a;letter-spacing:1px;margin:2px 0}.dv{margin-top:14px;font-size:13px}.dv div{margin:3px 0}.dv span{display:inline-block;min-width:150px;font-weight:700}.rt{width:50%}.rt h4{text-align:center;color:#999;margin:8px 0 5px;font-size:12px;letter-spacing:.5px}table{border-collapse:collapse;width:100%}.kv td{border:1px solid #c9d6e2;padding:6px 9px}.kv td:first-child{width:38%}.line{border-top:2px solid #1d5a3a;margin:12px 0 9px}.ot{table-layout:fixed}.ot th,.ot td{word-wrap:break-word;overflow-wrap:anywhere;border:1px solid #c9d6e2;padding:7px 8px;text-align:left}.ot th{background:#f1f5f9}.ot td.r,.ot th.r{text-align:right}.rm{margin-top:12px;font-weight:700;min-height:40px}.sig{display:flex;gap:18px;margin-top:50px}.sig div{flex:1;border-top:1.5px solid #333;text-align:center;padding-top:8px;font-weight:700;font-size:11px}.sig small{display:block;font-weight:400;color:#444}";
const tNo=t=>{numbered();return t.no||''};
const oOf=t=>{const L=tLines(t),os=tOrders(t).map(ordOf).filter(Boolean);return{lines:L,totalBags:L.reduce((a,l)=>a+(+l.bags||0),0),totalTons:L.reduce((a,l)=>a+(+l.tons||0),0),date:[...new Set(os.map(o=>o.date))].join(', ')}};
const kmTxt=t=>t.km===''||t.km==null?'':n0(t.km)+' KM';
const trBoxes=o=>{const P=[...new Set(o.lines.map(l=>l.party))];
 const box=p=>{const R=o.lines.filter(l=>l.party===p),b=R.reduce((a,l)=>a+(+l.bags||0),0),t=R.reduce((a,l)=>a+(+l.tons||0),0);
  return '<div style="margin:0 0 16px;page-break-inside:avoid"><div style="font-size:14px;font-weight:700;margin:0 0 5px">Party Name : '+esc(p)+'</div><table class="ot"><colgroup><col style="width:6%"><col style="width:36%"><col style="width:10%"><col style="width:16%"><col style="width:12%"><col style="width:20%"></colgroup><tr><th>#</th><th>Item Name</th><th class="r">KG</th><th class="r">No. of Bags</th><th class="r">Tons</th><th>Remarks</th></tr>'+R.map((l,i)=>'<tr><td>'+(i+1)+'</td><td>'+esc(l.item)+'</td><td class="r">'+n0(l.bagKg)+'</td><td class="r">'+n0(l.bags)+'</td><td class="r">'+n0(l.tons)+'</td><td>'+esc(l.remarks||'')+'</td></tr>').join('')+'<tr><th colspan="3" class="r">TOTAL</th><th class="r">'+n0(b)+'</th><th class="r">'+n0(t)+'</th><th></th></tr></table></div>'};
 return P.map(box).join('')+(P.length>1?'<table class="ot"><tr><th>GRAND TOTAL – '+P.length+' customers</th><th class="r" style="width:120px">'+n0(o.totalBags)+' bags</th><th class="r" style="width:100px">'+n0(o.totalTons)+' T</th></tr></table>':'')};
const trHtml=t=>{const o=oOf(t),s=db.settings||{};
 return '<div class="hd"><div class="lg"><small>'+esc(window.psv('lh1'))+'</small><b>'+esc(window.psv('lh2'))+'</b><small>'+esc(window.psv('lh3'))+'</small>'+
  '<div class="dv"><div><span>Trip Plan No.</span>: <b style="display:inline;font-size:13px;color:#341857;letter-spacing:0">'+esc(t.tripNo||'—')+'</b></div><div><span>Vehicle Number</span>: <b style="display:inline;font-size:13px;color:#111;letter-spacing:0">'+esc(t.vehicle)+'</b></div><div><span>Driver Name</span>: '+esc(t.driver||'')+'</div><div><span>Driver Phone Number</span>: '+esc(t.driverContact||'')+'</div>'+
  '<div><span>From Location</span>: '+esc(t.from||'')+'</div><div><span>To Location</span>: '+esc(t.to||'')+'</div><div><span>Distance</span>: '+esc(kmTxt(t))+'</div></div></div>'+
  '<div class="rt"><h4>TRANSPORT ENTRY</h4><table class="kv"><tr><td>Transport No</td><td><b>'+esc(tNo(t))+'</b></td></tr><tr><td>Serial No</td><td><b>'+esc(tCsn(t))+'</b></td></tr><tr><td>Order No</td><td><b>'+esc(t.orderNo)+'</b></td></tr><tr><td>Order Date</td><td>'+esc(o.date)+'</td></tr><tr><td>Total Customers</td><td>'+new Set(o.lines.map(l=>l.party)).size+'</td></tr><tr><td>Total Tons</td><td><b>'+n0(o.totalTons)+'</b></td></tr></table></div></div><div class="line"></div>'+
  trBoxes(o)+
  '<div class="rm">Remarks: <span style="font-weight:400">'+esc(t.notes||'')+'</span></div><div class="sig"><div>Prepared By<small>'+esc(t.by||'')+'</small><small>'+esc(t.at||'')+'</small></div><div>Checked By</div><div>Approved By</div></div>'};
/* real PDF file (no print dialog): page is drawn to an image and written into a PDF */
const makePdf=async(name,html,css,land)=>{
 const W=land?1123:794,HP=land?794:1123,PW=land?841.89:595.28,PH=land?595.28:841.89;
 const out=document.createElement('div');out.style.cssText='position:fixed;left:-99999px;top:0';
 const wrap=document.createElement('div');wrap.setAttribute('style','width:'+W+'px;padding:38px;box-sizing:border-box;background:#fff;font-family:Arial,sans-serif');
 wrap.innerHTML='<style>'+css+'</style>'+html;out.appendChild(wrap);document.body.appendChild(out);
 const xhtml=new XMLSerializer().serializeToString(wrap);out.remove();
 const fr=document.createElement('iframe');fr.style.cssText='position:fixed;left:-99999px;top:0;width:'+W+'px;height:10px;border:0';document.body.appendChild(fr);
 const fd=fr.contentDocument;fd.open();fd.write('<!doctype html><body style="margin:0"><div id="w" style="width:'+W+'px;padding:38px;box-sizing:border-box;background:#fff;font-family:Arial,sans-serif"><style>'+css+'</style>'+html+'</div></body>');fd.close();
 const H=Math.max(HP,fd.getElementById('w').offsetHeight);fr.remove();
 const n=Math.ceil(H/HP),jpgs=[],SC=2;
 for(let i=0;i<n;i++){const img=new Image();
  await new Promise((res,rej)=>{img.onload=res;img.onerror=()=>rej(new Error('render'));img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+HP+'"><foreignObject x="0" y="0" width="'+W+'" height="'+HP+'"><div xmlns="http://www.w3.org/1999/xhtml" style="width:'+W+'px;height:'+HP+'px;overflow:hidden;position:relative"><div style="position:absolute;left:0;top:-'+(i*HP)+'px;width:'+W+'px">'+xhtml+'</div></div></foreignObject></svg>')});
  const c=document.createElement('canvas');c.width=W*SC;c.height=HP*SC;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.scale(SC,SC);x.drawImage(img,0,0);
  const bl=await new Promise(r=>c.toBlob(r,'image/jpeg',.92));if(!bl)throw new Error('canvas');jpgs.push(new Uint8Array(await bl.arrayBuffer()))}
 const enc=new TextEncoder(),parts=[],offs=[];let len=0;
 const put=d=>{const u=typeof d==='string'?enc.encode(d):d;parts.push(u);len+=u.length};
 const obj=(id,body)=>{offs[id]=len;put(id+' 0 obj\n');put(body);put('\nendobj\n')};
 put('%PDF-1.4\n');
 const kids=jpgs.map((_,i)=>(3+i*3)+' 0 R').join(' ');
 obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,'<< /Type /Pages /Kids ['+kids+'] /Count '+n+' >>');
 jpgs.forEach((j,i)=>{const p=3+i*3,ct=p+1,im=p+2,cs='q '+PW.toFixed(2)+' 0 0 '+PH.toFixed(2)+' 0 0 cm /Im0 Do Q';
  obj(p,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+PW.toFixed(2)+' '+PH.toFixed(2)+'] /Resources << /XObject << /Im0 '+im+' 0 R >> >> /Contents '+ct+' 0 R >>');
  obj(ct,'<< /Length '+cs.length+' >>\nstream\n'+cs+'\nendstream');
  offs[im]=len;put(im+' 0 obj\n<< /Type /XObject /Subtype /Image /Width '+(W*SC)+' /Height '+(HP*SC)+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+j.length+' >>\nstream\n');put(j);put('\nendstream\nendobj\n')});
 const total=3+n*3,xr=len;put('xref\n0 '+total+'\n0000000000 65535 f \n');
 for(let i=1;i<total;i++)put(String(offs[i]).padStart(10,'0')+' 00000 n \n');
 put('trailer\n<< /Size '+total+' /Root 1 0 R >>\nstartxref\n'+xr+'\n%%EOF');
 const blob=new Blob(parts,{type:'application/pdf'}),u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)};
const pdfOr=async(name,title,html,css,land)=>{html=window.coInject?window.coInject(html):html;if(window.__asPrint){window.__asPrint=false;printDoc(title,html,land,css);return}try{await makePdf(name,html,css,land)}catch(e){alert('Could not create the PDF file on this device. The print view will open – choose "Save as PDF" there.');printDoc(title,html,land,css)}};window.pdfOr=pdfOr;
window.trPrint=id=>{const t=trans().find(x=>x.id===id);if(t)printDoc('Transport – '+tNo(t),trHtml(t),false,CSS)};
window.trPdf=id=>{const t=trans().find(x=>x.id===id);if(t)pdfOr('ERP_Transport_'+tNo(t)+'.pdf','Transport – '+tNo(t),trHtml(t),CSS,false)};
window.trXls=id=>{const t=trans().find(x=>x.id===id);if(!t)return;const o=oOf(t);
 saveXlsx('ERP_Transport_'+tNo(t)+'.xlsx',[['TRANSPORT ENTRY',tNo(t)],['Trip Plan No.',t.tripNo||''],['Vehicle Number',t.vehicle],['Driver Name',t.driver||''],['Driver Phone Number',t.driverContact||''],['From Location',t.from||''],['To Location',t.to||''],['Distance (KM)',t.km===''||t.km==null?'':t.km],['Order No',t.orderNo],['Order Date',o.date],['Total Customers',new Set(o.lines.map(l=>l.party)).size],['Total Tons',o.totalTons],['Remarks',t.notes||''],
  ['#','Party Name','Item Name','KG','No. of Bags','Tons','Remarks'],...o.lines.map((l,i)=>[i+1,l.party,l.item,l.bagKg,l.bags,l.tons,l.remarks||'']),['TOTAL','','','',o.totalBags,o.totalTons,'']])};
const LH=['Transport No','Date','Order No','Customers','Total Tons','Vehicle No','Driver','Driver Phone','From','To','Distance (KM)','Freight','Notes'];
const LR=t=>[tNo(t),t.date,t.orderNo,tParties(t).join(', '),tTons(t),t.vehicle,t.driver||'',t.driverContact||'',t.from||'',t.to||'',t.km===''||t.km==null?'':t.km,t.freight===''||t.freight==null?'':t.freight,t.notes||''];
const LCSS='body{font:11px Arial,sans-serif;color:#111}h2{margin:0 0 2px}p{margin:2px 0 8px;color:#555}table{border-collapse:collapse;width:100%;margin-top:8px}th,td{border:1px solid #555;padding:4px 6px;text-align:left;vertical-align:top}th{background:#eee}';
const listHtmlT=()=>{const R=inDR(trans());return (window.coHeader?window.coHeader('left'):'')+'<h2>Transport Entries</h2><p>Printed: '+new Date().toLocaleString('en-IN')+' · Entries: '+R.length+'</p><table><tr>'+LH.map(h=>'<th>'+h+'</th>').join('')+'</tr>'+R.map(t=>'<tr>'+LR(t).map(c=>'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</table>'};
window.trListPrint=()=>printDoc('Transport Entries',listHtmlT(),true);
window.trListPdf=()=>pdfOr('ERP_Transport_'+today()+'.pdf','Transport Entries',listHtmlT(),LCSS,true);
window.trListXls=()=>saveXlsx('ERP_Transport_'+today()+'.xlsx',[LH,...inDR(trans()).map(LR)]);

/* ---------- screen ① : Customer Orders (auto) → Vehicle ---------- */
const chip=(v,k,l)=>'<span style="margin-right:10px;color:'+(hasDoc(v,k)?'#067647':'#9a9a9a')+'">'+(hasDoc(v,k)?'✔':'✖')+' '+l+'</span>';
const orderScreen=()=>{
 migrate();numbered();const T=trans(),A=linesBy('conf'),waitN=linesBy('new').length,pendN=linesBy('pend').length;
 const te=TE?T.find(x=>x.id===TE):null;
 const I=(k,ph,t,ex,up)=>'<input '+(t?'type="'+t+'" ':'')+'value="'+esc(TD[k]??'')+'" placeholder="'+(ph||'')+'" oninput="trSet(\''+k+'\',this.value)" '+(up?'style="text-transform:uppercase" ':'')+(ex||'')+'>';
 const wn=(waitN||pendN)?'<div class="card" style="margin-bottom:14px;background:#fff8e6">'+(waitN?'<b>'+waitN+'</b> order line(s) are waiting in <b>Confirm Sale Order</b>. <button class="secondary" onclick="openPage(\'Confirm Order\')">Open</button> ':'')+(pendN?'<b>'+pendN+'</b> line(s) are in <b>Pending Orders</b>. <button class="secondary" onclick="openPage(\'Pending Order\')">Open</button>':'')+'</div>':'';
 const pick=te?'<div class="card" style="background:#fff7e0;margin-bottom:14px"><b>Editing '+esc(te.no)+'</b> – '+tLines(te).length+' customer line(s), '+n0(tTons(te))+' T'+tbl(['Order','Customer','Item','Bags','KG','Tons'],tLines(te).map(l=>[esc(l.o),esc(l.party),esc(l.item),n0(l.bags),n0(l.bagKg),n0(l.tons)]))+'</div>':
  '<div class="card" style="margin-bottom:14px"><h2 style="margin:0 0 4px">① Select customers for this vehicle <small class="muted">('+A.length+' confirmed line(s) waiting)</small></h2><p class="muted" style="margin:0 0 10px">Tick the customer lines that go in one vehicle (or <b>Select All</b>), then fill the vehicle details below.</p>'+lineTable('tr',A)+(A.length?'<div class="actions" style="margin:10px 0 0"><button class="secondary" onclick="trToPend()">⏸ Send Selected back to Pending</button></div>':'')+'</div>';
 const dv=(TD.vehicle||'').trim();
 const form='<div class="card"><h2 style="text-align:center">'+(TE?'Edit Transport Entry '+esc(te?te.no:''):'② Vehicle &amp; Transport Details')+'</h2>'+
  '<div class="formgrid" style="grid-template-columns:1fr 1fr 2fr">'+field('Transport Date',I('date','','date'))+field('Serial No.',(TE?'<input class="readonly" readonly value="'+esc(tCsn(te||{}))+'" style="font-weight:700">':'<div style="padding:11px 0;font-weight:800;color:#522295" id="trSerShow">—</div>'))+field('Selected',(TE?'<input class="readonly" readonly value="'+tLines(te||{}).length+' line(s) · '+n0(tTons(te||{}))+' T">':'<div style="padding:11px 0;font-weight:800;color:#522295" id="trSelShow">—</div>'))+'</div>'+
  '<div class="sec">Vehicle</div><div class="formgrid">'+
  field('Vehicle Number *','<input list="dl_trveh" value="'+esc(TD.vehicle)+'" placeholder="TN 00 AB 0000" autocomplete="off" style="text-transform:uppercase" oninput="trSet(\'vehicle\',this.value)" onchange="trVeh(this.value)"><datalist id="dl_trveh">'+vehs().map(x=>'<option value="'+esc(x.name)+'">').join('')+'</datalist>')+
  field('Vehicle RC Number',I('rcNo','e.g. TN43AS7878','','',1))+
  field('Driver Name *',I('driver','Driver name'))+field('Driver Phone Number *',I('driverContact','Phone number','tel'))+
  field("Owner's Name",I('owner','Vehicle owner'))+field("Owner's Contact",I('ownerContact','Phone number','tel'))+
  field('From Location *',"<input list=\"dl_trloc\" value=\""+esc(TD.from)+"\" placeholder=\"Loading place\" autocomplete=\"off\" style=\"text-transform:uppercase\" onchange=\"trLoc('from',this.value)\">")+
  field('To Location *',"<input list=\"dl_trloc\" value=\""+esc(TD.to)+"\" placeholder=\"Destination\" autocomplete=\"off\" style=\"text-transform:uppercase\" onchange=\"trLoc('to',this.value)\"><datalist id=\"dl_trloc\">"+locs().map(x=>'<option value=\"'+esc(x.name)+'\">').join('')+'</datalist>')+
  field('Distance (KM) *',I('km','Auto from Distance screen','number','step=".1"'))+
  field('Freight (₹)',I('freight','0.00','number','step=".01"'))+'</div>'+
  '<div class="sec">PAN Card &amp; Bank Passbook details</div><div class="formgrid">'+
  field('PAN Card Number',I('pan','ABCDE1234F','','maxlength="10"',1))+field('Account Holder Name',I('bankHolder','As in passbook'))+field('Bank Name',I('bankName','Bank & branch'))+
  field('Bank Account Number',I('bankAcc','Account number','tel'))+field('IFSC Code',I('bankIfsc','SBIN0001234','','maxlength="11"',1))+'</div>'+
  (dv?'<div style="margin-top:10px">'+chip(dv,'rc','Vehicle RC')+chip(dv,'pan','PAN Card')+chip(dv,'bank','Bank Passbook')+'<button type="button" class="secondary" onclick="trDocs(\''+esc(dv)+'\')">📄 Upload / View Documents</button></div>':'<small class="muted">Enter the Vehicle Number – saved RC / PAN / bank details come automatically. Upload scans in the <b>Vehicle Documents</b> tab.</small>')+
  '<div class="field" style="margin-top:12px"><label>Notes</label><textarea placeholder="Optional notes" oninput="trSet(\'notes\',this.value)">'+esc(TD.notes||'')+'</textarea></div>'+
  '<div class="actions"><button class="secondary" onclick="trSave()">'+(TE?'Update (Draft)':'Save (Draft)')+'</button><button onclick="trSave(true)">✔ Save &amp; OK → Weigh Bridge</button><button class="secondary" onclick="trCancel()">'+(TE?'Cancel Edit':'Clear')+'</button></div></div>';
 const hist='<div class="card" style="margin-top:14px"><div class="pagehead" style="margin:0"><h2 style="margin:0">Transport Entries</h2><div class="actions" style="margin:0"><button class="secondary" onclick="trListPrint()">🖨 Print (All)</button><button class="secondary" onclick="trListPdf()">📄 PDF (All)</button><button class="secondary" onclick="trListXls()">📊 Excel (All)</button></div></div>'+
  tbl(['Transport No.','Trip Plan No.','Serial No.','Date','Orders','Customers','Tons','Vehicle','Driver','Driver Phone','From','To','KM','Status','Actions'],T.slice(0,100).map(t=>[
   '<b>'+esc(tNo(t))+'</b>','<b style="color:#522295">'+esc(t.tripNo||'—')+'</b>','<b style="color:#522295">'+esc(tCsn(t))+'</b>',esc(t.date),esc(t.orderNo||''),tParties(t).length,n0(tTons(t)),'<b>'+esc(t.vehicle)+'</b>',esc(t.driver||'—'),esc(t.driverContact||'—'),esc(t.from||'—'),esc(t.to||'—'),t.km===''||t.km==null?'—':n0(t.km),tStatus(t),
   (t.weigh?'<button class="secondary" onclick="trUndo('+t.id+')">↩ Undo Weigh OK</button> ':t.status==='OK'?'<button class="secondary" onclick="trUndo('+t.id+')">↩ Undo OK</button> ':'<button onclick="trOk('+t.id+')">✔ OK</button> ')+'<button class="secondary" onclick="trPrint('+t.id+')">🖨 Print</button> <button class="secondary" onclick="trPdf('+t.id+')">📄 PDF</button> <button class="secondary" onclick="trXls('+t.id+')">📊 Excel</button> <button class="secondary" onclick="trEdit('+t.id+')">✎ Edit</button> <button class="danger" onclick="trDel('+t.id+')">🗑</button>']))+'</div>';
 setTimeout(()=>{const e=document.getElementById('trSelShow');if(e)e.textContent=lnInfoText('tr');const e2=document.getElementById('trSerShow');if(e2)e2.textContent=selCsn()},0);
 return wn+pick+form+hist};
window.trToPend=()=>{
 const ks=[...LS.tr].map(lget).filter(x=>x&&lst(x.o,x.l)==='conf'&&!x.l.tr);if(!ks.length){alert('Tick the lines first.');return}
 if(!confirm('Send '+ks.length+' line(s) back to Pending Orders?'))return;ks.forEach(x=>{x.l.st='pend'});LS.tr.clear();audit('Lines back to pending',ks.length+' line(s)');save();render(true)};
/* keep the "Selected" summary in the form in step with the ticks */
const _lu=window.lnUpd;window.lnUpd=set=>{_lu(set);if(set==='tr'){const e=document.getElementById('trSelShow');if(e)e.textContent=lnInfoText('tr');const e2=document.getElementById('trSerShow');if(e2)e2.textContent=selCsn()}};

/* ---------- screen ② : Vehicle Documents = Upload screen + Typed details screen ---------- */
window.trDocSet=v=>{DV=String(v||'').trim().toUpperCase();trDocLoad()};
const typedIds=[['rcNo','tv_rc'],['pan','tv_pan'],['bankHolder','tv_bh'],['bankName','tv_bn'],['bankAcc','tv_ba'],['bankIfsc','tv_bi'],['driver','tv_dr'],['contact','tv_dc']];
window.trDocLoad=()=>{const m=vMeta(DV)||{};typedIds.forEach(([k,id])=>{const e=document.getElementById(id);if(e)e.value=m[k]||''});
 const d=document.getElementById('dvh');if(d&&d.value!==DV)d.value=DV;if(window.dbxRefresh)window.dbxRefresh()};
window.trVehSave=()=>{
 const v=((document.getElementById('dvh')||{}).value||'').trim().toUpperCase();
 if(!v){alert('Enter the Vehicle Number first.');return}
 const g=id=>(document.getElementById(id)||{}).value||'';
 const ty=cleanTyped({rcNo:g('tv_rc'),pan:g('tv_pan'),bankHolder:g('tv_bh'),bankName:g('tv_bn'),bankAcc:g('tv_ba'),bankIfsc:g('tv_bi')});if(!ty)return;
 const dc=g('tv_dc').replace(/[\s-]/g,'');if(dc&&!PHRE.test(dc)){alert('Driver Contact must be 10 digits (or leave blank).');return}
 toMeta(v,ty,{driver:g('tv_dr').trim(),contact:dc});DV=v;audit('Vehicle details (Transport)',v);save();alert('Details saved for vehicle '+v+'.');render(true)};
const docsScreen=()=>{
 const f=(l,id,ph,ex)=>'<div class="field"><label>'+l+'</label><input id="'+id+'" placeholder="'+ph+'" '+(ex||'')+'></div>';
 const up='<div class="card" style="border-left:5px solid #f59e0b;margin-bottom:14px"><h2 style="margin:0 0 6px">① Document Upload <small style="color:#9a5b1a">(upload screen)</small></h2><p class="muted" style="margin:0 0 10px">Upload the vehicle documents here – RC, PAN Card, TDS Form, Bank Passbook. They are saved against the vehicle (also see Items &amp; Masters → Vehicles). Click <b>View All Documents</b> any time to see everything uploaded.</p><div class="field"><label>Vehicle Number</label><input id="dvh" list="dl_dvh" placeholder="TN-XX-XXXX" autocomplete="off" style="text-transform:uppercase" oninput="trDocSet(this.value)"><datalist id="dl_dvh">'+vehs().map(x=>'<option value="'+esc(x.name)+'">').join('')+'</datalist></div><div id="docbox"></div></div>';
 const ty='<div class="card" style="border-left:5px solid #522295;margin-bottom:14px"><h2 style="margin:0 0 6px">② Type Vehicle Details <small style="color:#522295">(typing screen)</small></h2><p class="muted" style="margin:0 0 10px">Type the numbers for the vehicle selected above – they come automatically in the Transport entry.</p><div class="formgrid">'+
  f('Vehicle RC Number','tv_rc','e.g. TN43AS7878','style="text-transform:uppercase"')+f('PAN Card Number','tv_pan','ABCDE1234F','maxlength="10" style="text-transform:uppercase"')+f('Driver Name','tv_dr','Driver name')+f('Driver Contact','tv_dc','Phone number','type="tel"')+
  f('Account Holder Name','tv_bh','As in passbook')+f('Bank Name','tv_bn','Bank & branch')+f('Bank Account Number','tv_ba','Account number','type="tel"')+f('IFSC Code','tv_bi','SBIN0001234','maxlength="11" style="text-transform:uppercase"')+
  '</div><div class="actions"><button onclick="trVehSave()">💾 Save Vehicle Details</button></div></div>';
 const ok=(x,k)=>x.docs&&x.docs[k]?'<span style="color:#067647">✔</span>':'<span class="muted">—</span>';
 const list='<div class="card"><h2>Vehicles – documents &amp; details</h2>'+tbl(['Vehicle','RC No.','PAN','Bank A/c','IFSC','RC','PAN Card','TDS','Bank','Other',''],vehs().map(x=>['<b>'+esc(x.name)+'</b>',esc(x.rcNo||'—'),esc(x.pan||'—'),esc(x.bankAcc||'—'),esc(x.bankIfsc||'—'),ok(x,'rc'),ok(x,'pan'),ok(x,'tds'),ok(x,'bank'),ok(x,'other'),
  '<button class="secondary" onclick="trDocs(\''+esc(x.name)+'\')">Open</button> <button class="secondary" onclick="docViewAll(\''+encodeURIComponent(x.name)+'\')">📂 Docs</button>']))+'</div>';
 setTimeout(trDocLoad,0);
 return up+ty+list};

/* ---------- screen ③ : Distance (From → To, KM) ---------- */
let DS=null,DD={from:'',to:'',km:'',notes:''};
window.disSet=(k,v)=>{DD[k]=v};
window.disCancel=()=>{DS=null;DD={from:'',to:'',km:'',notes:''};render(true)};
window.disEdit=id=>{const d=dists().find(x=>x.id===id);if(!d)return;DD={from:d.from,to:d.to,km:d.km,notes:d.notes||''};DS=id;TT='dist';render(true);scrollTo(0,0)};
window.disDel=id=>{if(!canMgr()){alert('Only Manager / Admin can delete.');return}const d=dists().find(x=>x.id===id);if(!d||!confirm('Delete distance '+d.from+' → '+d.to+' ?'))return;db.distances=dists().filter(x=>x.id!==id);audit('Delete distance',d.from+' → '+d.to);save();if(DS===id)DS=null;render(true)};
window.disSave=()=>{
 const f=(DD.from||'').trim().toUpperCase(),t=(DD.to||'').trim().toUpperCase();
 if(!f||!t){alert('From Location and To Location are required.');return}
 if(f===t){alert('From and To locations cannot be the same.');return}
 if(!(+DD.km>0)){alert('Enter a valid Distance in KM.');return}
 const dup=dists().find(x=>x.id!==DS&&((x.from===f&&x.to===t)||(x.from===t&&x.to===f)));
 if(dup){alert('This route already exists ('+dup.from+' → '+dup.to+', '+n0(dup.km)+' KM). Use Edit in the list.');return}
 addLoc(f);addLoc(t);
 if(DS){const d=dists().find(x=>x.id===DS);if(d)Object.assign(d,{from:f,to:t,km:+DD.km,notes:(DD.notes||'').trim()});audit('Edit distance',f+' → '+t+' '+DD.km)}
 else{dists().unshift({id:Date.now(),from:f,to:t,km:+DD.km,notes:(DD.notes||'').trim(),by:current.id});audit('Add distance',f+' → '+t+' '+DD.km)}
 DS=null;DD={from:'',to:'',km:'',notes:''};save();render(true)};
const distScreen=()=>{
 const I=(k,ph,t,ex,up)=>'<input '+(t?'type="'+t+'" ':'')+'value="'+esc(DD[k]??'')+'" placeholder="'+ph+'" oninput="disSet(\''+k+'\',this.value)" '+(up?'style="text-transform:uppercase" ':'')+(ex||'')+'>';
 const form='<div class="card"><h2 style="text-align:center">'+(DS?'Edit Distance':'New Distance')+'</h2><div class="formgrid">'+
  field('From Location *',I('from','e.g. TIRUPPUR','','list="dl_trloc2" autocomplete="off"',1))+field('To Location *',I('to','e.g. CHENNAI','','list="dl_trloc2" autocomplete="off"',1))+field('Distance (KM) *',I('km','0','number','step=".1"'))+field('Notes',I('notes','Optional'))+
  '<datalist id="dl_trloc2">'+locs().map(x=>'<option value="'+esc(x.name)+'">').join('')+'</datalist></div><small class="muted">A route works both ways (A → B is the same as B → A). In the Transport entry, choosing From and To fills the Distance automatically.</small><div class="actions"><button onclick="disSave()">'+(DS?'Update Distance':'Save Distance')+'</button><button class="secondary" onclick="disCancel()">'+(DS?'Cancel Edit':'Clear')+'</button></div></div>';
 const list='<div class="card" style="margin-top:14px"><h2>Distance List</h2>'+tbl(['#','From','To','Distance (KM)','Notes','Actions'],dists().map((d,i)=>[i+1,'<b>'+esc(d.from)+'</b>','<b>'+esc(d.to)+'</b>',n0(d.km),esc(d.notes||'—'),'<button class="secondary" onclick="disEdit('+d.id+')">✎ Edit</button> <button class="danger" onclick="disDel('+d.id+')">🗑</button>']))+'</div>';
 return form+list};

/* ---------- Confirm Sale Order / Pending Orders (per customer line) ---------- */
window.cfmGo=()=>{section='Confirm Order';render(true);scrollTo(0,0)};
const flowChips=()=>{const A=allLines(),n=st=>A.filter(x=>lst(x.o,x.l)===st&&!x.l.tr).length,tr=A.filter(x=>x.l.tr).length;
 const c=(l,v,col)=>'<span style="display:inline-block;margin:0 8px 6px 0;padding:6px 12px;border-radius:20px;background:#fff;border:1px solid var(--line)">'+l+' <b style="color:'+col+'">'+v+'</b></span>';
 return '<div style="margin:0 0 10px">'+c('New (to confirm)',n('new'),'#522295')+c('Pending',n('pend'),'#b45309')+c('Confirmed → Transport',n('conf'),'#067647')+c('Already in Transport',tr,'#555')+'</div>'};
const head=t=>'<div class="pagehead"><h1><span style="border-left:4px solid #522295;padding-left:10px">'+t+'</span></h1></div>';
window.lnConfirm=set=>{
 if(!canMgr()){alert('Only Manager / Admin can confirm.');return}
 const from=set==='cfm'?'new':'pend';
 const ks=[...LS[set]].map(lget).filter(x=>x&&!x.l.tr&&lst(x.o,x.l)===from);
 if(!ks.length){alert('Tick the lines to confirm (or press Select All).');return}
 const rest=set==='cfm'?linesBy('new').filter(x=>!ks.some(y=>y.k===x.k)):[];
 if(!confirm('CONFIRM '+ks.length+' customer line(s) → they go to the Transport screen.'+(rest.length?'\n\nThe other '+rest.length+' line(s) that are not confirmed will move to Pending Orders.':'')))return;
 ks.forEach(x=>{x.l.st='conf';x.l.confBy=current.id;x.l.confAt=nowS()});rest.forEach(x=>{x.l.st='pend'});
 LS[set].clear();audit('Confirm order lines',ks.length+' confirmed'+(rest.length?', '+rest.length+' to pending':''));save();
 TT='order';TE=null;section=SEC;render(true);scrollTo(0,0)};
window.lnHold=()=>{
 const ks=[...LS.cfm].map(lget).filter(x=>x&&!x.l.tr&&lst(x.o,x.l)==='new');if(!ks.length){alert('Tick the lines first.');return}
 ks.forEach(x=>{x.l.st='pend'});LS.cfm.clear();audit('Lines to pending',ks.length+' line(s)');save();render(true)};
V['Confirm Order']=()=>{
 migrate();const X=linesBy('new');
 return head('Confirm Sale Order')+'<p class="muted" style="margin:0 0 10px">Tick the customer lines (or <b>Select All</b>) and press <b>✔ Confirm Selected</b> – they go to <b>Transport</b>. Lines you do not confirm move to <b>Pending Orders</b>.</p>'+flowChips()+
  '<div class="card">'+(X.length?'<div class="actions" style="margin:0 0 10px"><button onclick="lnConfirm(\'cfm\')">✔ Confirm Selected → Transport</button><button class="secondary" onclick="lnHold()">⏸ Move Selected to Pending</button></div>':'')+lineTable('cfm',X)+'</div>'};
V['Pending Order']=()=>{
 migrate();const X=linesBy('pend');
 return head('Pending Orders')+'<p class="muted" style="margin:0 0 10px">Order lines that were not confirmed wait here. Tick them (or <b>Select All</b>) and confirm when ready – they then go to <b>Transport</b>.</p>'+flowChips()+
  '<div class="card">'+(X.length?'<div class="actions" style="margin:0 0 10px"><button onclick="lnConfirm(\'pend\')">✔ Confirm Selected → Transport</button></div>':'')+lineTable('pend',X)+'</div>'};

/* ---------- Sales: "Weigh OK" items arrive here with Rate · GST · Amount · Total Amount ---------- */
const _VS=V['Sales'];
V['Sales']=()=>{
 migrate();const pre=PRE;PRE=null;const h=_VS();
 if(editingBill)return h;
 if(pre)setTimeout(()=>{try{SO=pre.orders.slice();window.soRender();Q('sveh').value=pre.vehicle;Q('scust').value=pre.customer;if(window.cChk)cChk();SL=pre.lines.map(x=>Object.assign({},x));Q('slines').innerHTML=sRows();slCalc()}catch(e){}},40);
 const R=pendingRows();if(!R.length)return h;
 return salesCard(R)+h};

/* ---------- screen ④ : Outward = the Weigh Bridge Outward screen, as is ---------- */
const outScreen=()=>{
 const h=window.weighbridge();
 if(h.indexOf('Weigh Bridge – Inward')>=0){setTimeout(()=>window.wbTab('out'),0);return ''}
 return h.replace(/^<div class="actions" style="margin:0 0 12px">[\s\S]*?<\/div>/,'')};
/* edit button inside this screen must stay in Transport (original jumps to Weigh Bridge) */
const _we=window.wbfEdit;
window.wbfEdit=id=>{
 if(section!==SEC)return _we(id);
 const r=window.render;window.render=k=>{section=SEC;return r(k)};
 try{_we(id)}finally{window.render=r}};

/* Customer Order saved → goes to Confirm Customer Sale Order */
const _os=window.orSave;
window.orSave=function(){
 const n=orders().length,top=(orders()[0]||{}).id,oa=window.alert;
 window.alert=m=>oa(String(m).replace(/(Customer Order \S+ saved\.[\s\S]*)$/,'$1\n\n✔ Its customer lines are now in Confirm Sale Order – tick and confirm them.'));
 try{_os()}finally{window.alert=oa}
 const o=orders()[0];
 if(orders().length>n&&o&&o.id!==top)cfmGo()};

V[SEC]=()=>{
 const b=(k,l)=>'<button class="'+(TT===k?'':'secondary')+'" onclick="trTab(\''+k+'\')">'+l+'</button>';
 const tabs='<div class="actions" style="margin:0 0 12px">'+b('order','🚚 Transport')+'<button class="'+(TT==='docs'?'':'secondary')+'" onclick="DVgo()">📄 Vehicle Documents</button><button class="'+(TT==='dist'?'':'secondary')+'" onclick="trDist()">📏 Distance</button>'+b('out','⚖ Weigh Bridge Outward')+'<button class="secondary" onclick="editLH()">✎ Print Header</button></div>';
 const head='<div class="pagehead"><h1><span style="border-left:4px solid #522295;padding-left:10px">Transport</span></h1></div>';
 return head+tabs+(TT==='out'?outScreen():TT==='docs'?docsScreen():TT==='dist'?distScreen():orderScreen())};
window.trDist=()=>{TT='dist';TE=null;render(true)};
window.DVgo=()=>{TT='docs';TE=null;render(true)};
/* names: "New Customer Order" → "New Sale Order" */
const _VC=V['Customer Order'];
V['Customer Order']=()=>_VC().replace('New Customer Order Entry','New Sale Order').replace('>New Customer Order<','>New Sale Order<').replace('Edit Customer Order ','Edit Sale Order ');
})();


/* ===== V32: Payment Advice ▸ Edit · Reject (with reason, frees the bills) · Reopen · Delete ===== */
(()=>{
const canMgr=()=>!!current&&(current.role==='Admin'||current.role==='Manager');
const nowS=()=>new Date().toLocaleString('en-IN',{day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'});
const adv=id=>(db.advices||[]).find(x=>x.id===id);
window.advReject=id=>{
 if(!canMgr()){alert('Only Manager / Admin can reject a Payment Advice.');return}
 const a=adv(id);if(!a||a.status==='Rejected')return;
 const r=prompt('Reason for rejecting Payment Advice '+a.id+' (required):');if(r===null)return;
 if(!r.trim()){alert('A reason is required to reject.');return}
 a.rejBills=a.bills||[];a.bills=[];a.status='Rejected';a.rejReason=r.trim();a.rejBy=current.id;a.rejAt=nowS();
 audit('Reject payment advice',a.id+' · '+a.vendor+' · '+r.trim());save();alert(a.id+' rejected. Its bills are free again – you can generate a new Payment Advice for them.');render()};
window.advReopen=id=>{
 if(!canMgr()){alert('Only Manager / Admin can reopen.');return}
 const a=adv(id);if(!a||a.status!=='Rejected')return;
 const used=new Set(db.advices.filter(x=>x!==a).flatMap(x=>x.bills||[])),bl=(a.rejBills||[]);
 if(bl.some(b=>used.has(b))){alert('Some bills of this advice are already in another Payment Advice, so it cannot be reopened.');return}
 if(!confirm('Reopen '+a.id+'?'))return;
 a.bills=bl;delete a.rejBills;delete a.status;delete a.rejReason;delete a.rejBy;delete a.rejAt;
 audit('Reopen payment advice',a.id);save();render()};
window.advDelete=id=>{
 if(!canMgr()){alert('Only Manager / Admin can delete a Payment Advice.');return}
 const a=adv(id);if(!a)return;
 if(!confirm('DELETE Payment Advice '+a.id+' ('+a.vendor+')?\n\nIts bills become free to use in a new advice.'))return;
 (db.advTrash=db.advTrash||[]).unshift({at:nowS(),by:current.id,advice:JSON.parse(JSON.stringify(a))});
 db.advices=db.advices.filter(x=>x!==a);audit('Delete payment advice',a.id+' · '+a.vendor);save();render()};

const _P=V['Payment Advice'];
V['Payment Advice']=()=>{
 const h=_P();
 return h.replace(/<tr>(?:(?!<\/tr>)[\s\S])*?<\/tr>/g,row=>{
  const m=/printAdvice\('([^']+)'\)/.exec(row);if(!m)return row;
  const a=adv(m[1]);if(!a)return row;
  const c=row.split('</td>'),li=c.length-2;if(li<1)return row;
  const bt=(f,l,cl)=>' <button class="'+(cl||'secondary')+'" onclick="'+f+'(\''+a.id+'\')">'+l+'</button>';
  if(a.status==='Rejected'){
   c[0]+='<br><span class="apv r">✖ Rejected</span>';
   c[li]='<td><small style="color:#b42318">Reason: '+esc(a.rejReason||'')+'</small><br><small class="muted">'+esc(a.rejBy||'')+' · '+esc(a.rejAt||'')+'</small><br>'+bt('advReopen','↩ Reopen')+bt('advDelete','🗑 Delete','danger');
  }else{
   if(!/editAdvice\(/.test(c[li]))c[li]+=bt('editAdvice','✎ Edit');
   c[li]+=bt('advReject','✖ Reject')+bt('advDelete','🗑 Delete','danger');
  }
  return c.join('</td>')})};

/* numbering must never repeat after a delete: PA-<highest>+1 */
const _G=window.genAdvice;
window.genAdvice=function(){
 const all=[...(db.advices||[]),...(db.advTrash||[]).map(t=>t.advice)],mx=Math.max(0,...all.map(a=>+String(a.id).replace(/\D/g,'')||0)),len=db.advices.length;
 if(mx<=len)return _G.apply(this,arguments);
 const ph=[];for(let i=0;i<mx-len;i++)ph.push({id:'PA-'+i+'x',bills:[],total:0,net:0,ded:0,comm:0,vendor:'',__ph:1});
 db.advices.push(...ph);
 try{return _G.apply(this,arguments)}
 finally{db.advices=db.advices.filter(a=>!a.__ph);save()}};
})();
;
/* ===== V33: Vehicle details + documents INSIDE the Transport entry (no separate screen) · View / Replace / Download / Print / PDF for every document ·
   Weigh Bridge Outward = only the requested fields, vehicle number comes automatically from Transport OK · documents visible in Weigh Bridge · final check + Approve ===== */
(()=>{
const vn=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const vehs=()=>(db.vehicles=db.vehicles||[]);
const vMeta=v=>{const k=vn(v);return k?vehs().find(x=>vn(x.name)===k):null};
const vMake=v=>{let m=vMeta(v);if(!m){m={name:String(v).trim().toUpperCase()};vehs().push(m)}return m};
const hasDoc=(v,t)=>{const m=vMeta(v);return !!(m&&m.docs&&m.docs[t])};
const canDel=()=>!!current&&(current.role==='Admin'||current.role==='Manager');
const nowS=()=>new Date().toLocaleString('en-IN',{day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'});
const fsz=n=>n>1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB';
const n0=n=>(+n||0).toLocaleString('en-IN',{maximumFractionDigits:3});
const PANRE=/^[A-Z]{5}\d{4}[A-Z]$/,IFSCRE=/^[A-Z]{4}0[A-Z0-9]{6}$/,PHRE=/^\+?\d{10,13}$/;
const DT=[['rc','Vehicle RC',1],['pan','PAN Card',0],['bank','Bank Passbook',0],['tds','TDS Form',0],['other','Other Document',0]];
const DL={rc:'Vehicle RC',pan:'PAN Card',bank:'Bank Passbook',tds:'TDS Form',other:'Other Document'};
const trans=()=>db.transports||[];
const tLines=t=>t.lines||[];
const tParties=t=>[...new Set(tLines(t).map(l=>l.party))];
const tTons=t=>+tLines(t).reduce((a,l)=>a+(+l.tons||0),0).toFixed(3);
const reqKg=t=>+(tTons(t)*1000).toFixed(2);
const csnOf=t=>[...new Set(tLines(t).map(l=>{const o=(db.orders||[]).find(x=>x.no===l.o);return o&&o.csn}).filter(Boolean))].join(', ');
const TOLKG=100;
const sameKg=(a,b)=>Math.abs(a-b)<=TOLKG+1e-6;
const dTxt=(net,req)=>{const d=+(net-req).toFixed(2);return d===0?'Exact':(d>0?'Excess +':'Short −')+n0(Math.abs(d))+' KG'};
const dTag=(t,x)=>{const rq=reqKg(t);if(!(rq>0))return '';const nt=(+x.gross||0)-(+x.tare||0);return '<br><small style="color:'+(sameKg(nt,rq)?'#067647':'#b42318')+'">'+dTxt(nt,rq)+' vs Transport</small>'};

/* ---------- document files: same IndexedDB store as before (key = vehicle|type) ---------- */
const idb2=()=>new Promise((res,rej)=>{const r=indexedDB.open('tsr_erp_docs',1);r.onupgradeneeded=()=>r.result.createObjectStore('d',{keyPath:'k'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
const tx=async(mode,fn)=>{const d=await idb2();return new Promise((res,rej)=>{const t=d.transaction('d',mode);const q=fn(t.objectStore('d'));t.oncomplete=()=>res(q&&q.result);t.onerror=()=>rej(t.error)})};
const dPut=o=>tx('readwrite',s=>s.put(o)),dGet=k=>tx('readonly',s=>s.get(k));
const shrink=f=>new Promise(res=>{
 if(!/^image\//.test(f.type)||f.size<700*1024)return res(f);
 const img=new Image(),u=URL.createObjectURL(f);
 img.onload=()=>{const s=Math.min(1,1800/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);c.getContext('2d').drawImage(img,0,0,c.width,c.height);
  c.toBlob(b=>{URL.revokeObjectURL(u);res(b&&b.size<f.size?new File([b],f.name.replace(/\.\w+$/,'')+'.jpg',{type:'image/jpeg'}):f)},'image/jpeg',.82)};
 img.onerror=()=>{URL.revokeObjectURL(u);res(f)};img.src=u});
const putDoc=async(veh,type,file)=>{
 if(!/^(image\/|application\/pdf)/.test(file.type)&&!/\.(pdf|png|jpe?g)$/i.test(file.name)){alert('Only PNG, JPG, JPEG or PDF files are allowed.');return false}
 file=await shrink(file);
 if(file.size>10*1048576){alert('File is too large (max 10 MB).');return false}
 const m=vMake(veh);
 await dPut({k:vn(veh)+'|'+type,blob:file,name:file.name,mime:file.type||'application/octet-stream'});
 m.docs=m.docs||{};m.docs[type]={name:file.name,size:file.size,mime:file.type,at:nowS()};
 audit('Vehicle document uploaded',m.name+' · '+type);save();return true};

/* ---------- download / print / PDF helpers ---------- */
const dlBlob=(blob,name)=>{const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)};
const dataUrl=blob=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(r.error);r.readAsDataURL(blob)});
const toJpeg=blob=>new Promise((res,rej)=>{const u=URL.createObjectURL(blob),im=new Image();
 im.onload=()=>{const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0);URL.revokeObjectURL(u);
  c.toBlob(async b=>{if(!b)return rej(new Error('jpeg'));res({bytes:new Uint8Array(await b.arrayBuffer()),w:c.width,h:c.height})},'image/jpeg',.92)};
 im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('img'))};im.src=u});
const imgPdf=async blob=>{
 const j=await toJpeg(blob),land=j.w>j.h,PW=land?841.89:595.28,PH=land?595.28:841.89,M=28,s=Math.min((PW-2*M)/j.w,(PH-2*M)/j.h),dw=j.w*s,dh=j.h*s,x=(PW-dw)/2,y=(PH-dh)/2;
 const enc=new TextEncoder(),parts=[],offs=[];let len=0;
 const put=d=>{const u=typeof d==='string'?enc.encode(d):d;parts.push(u);len+=u.length};
 const obj=(id,body)=>{offs[id]=len;put(id+' 0 obj\n'+body+'\nendobj\n')};
 put('%PDF-1.4\n');
 obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,'<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
 obj(3,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+PW.toFixed(2)+' '+PH.toFixed(2)+'] /Resources << /XObject << /Im0 5 0 R >> >> /Contents 4 0 R >>');
 const cs='q '+dw.toFixed(2)+' 0 0 '+dh.toFixed(2)+' '+x.toFixed(2)+' '+y.toFixed(2)+' cm /Im0 Do Q';
 obj(4,'<< /Length '+cs.length+' >>\nstream\n'+cs+'\nendstream');
 offs[5]=len;put('5 0 obj\n<< /Type /XObject /Subtype /Image /Width '+j.w+' /Height '+j.h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+j.bytes.length+' >>\nstream\n');put(j.bytes);put('\nendstream\nendobj\n');
 const xr=len;put('xref\n0 6\n0000000000 65535 f \n');for(let i=1;i<6;i++)put(String(offs[i]).padStart(10,'0')+' 00000 n \n');
 put('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+xr+'\n%%EOF');
 return new Blob(parts,{type:'application/pdf'})};
const safe=s=>String(s||'').replace(/[^A-Za-z0-9._-]+/g,'_');

/* ---------- the document panel (used in Transport entry and in Weigh Bridge) ---------- */
const BOX={
 tdocbox:()=>{const e=document.querySelector('input[list="dl_trveh"]');return e?e.value:''},
 wdocbox:()=>{const e=document.getElementById('wveh');return e?e.value:''}};
const panelHtml=(box,v)=>{
 if(!v)return '<p class="muted" style="margin:0">Enter the Vehicle Number first – the saved details and documents of that vehicle come automatically.</p>';
 const m=vMeta(v),rows=DT.map(([k,l,rq])=>{const d=m&&m.docs&&m.docs[k];
  const b=(a,t,cl)=>'<button type="button" class="'+(cl||'secondary')+'" onclick="pdAct(\''+a+'\',\''+box+'\',\''+k+'\')">'+t+'</button>';
  return '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:8px 0;border-bottom:1px solid #eee"><div style="flex:1 1 140px"><b>'+l+'</b> '+(rq?'<small style="color:#b42318">(required)</small>':'<small class="muted">(optional)</small>')+'</div>'+
   '<div style="flex:2 1 170px">'+(d?'<span style="color:#067647">✔ '+esc(d.name)+'</span> <small class="muted">'+fsz(d.size)+' · '+esc(d.at)+'</small>':'<span class="muted">— Not uploaded</span>')+'</div>'+
   '<div class="actions" style="margin:0"><input type="file" id="pdf_'+box+'_'+k+'" accept="image/*,application/pdf" style="display:none" onchange="pdUp(\''+box+'\',\''+k+'\',this)">'+
   b('up','⬆ '+(d?'Replace / Edit':'Upload'))+(d?b('view','👁 View')+b('dl','⬇ Download')+b('print','🖨 Print')+b('pdf','📄 PDF')+(canDel()?b('rm','🗑','danger'):''):'')+'</div></div>'}).join('');
 const miss=!hasDoc(v,'rc');
 return '<p style="margin:0 0 4px"><b>'+esc(String(v).trim().toUpperCase())+'</b></p>'+rows+'<p style="margin:10px 0 0;font-weight:700;color:'+(miss?'#b42318':'#067647')+'">'+(miss?'⚠ Vehicle RC is not uploaded yet – it is required before the weighment can be saved.':'✔ Required document (RC) uploaded.')+'</p>'};
window.pdRefresh=box=>{const el=document.getElementById(box);if(!el)return;el.innerHTML=panelHtml(box,(BOX[box]()||'').trim())};
window.pdUp=async(box,k,inp)=>{const f=inp.files&&inp.files[0];inp.value='';if(!f)return;
 const v=(BOX[box]()||'').trim();if(!v){alert('Enter the Vehicle Number first.');return}
 if(await putDoc(v,k,f))pdRefresh(box)};
window.pdAct=async(a,box,k)=>{
 const v=(BOX[box]()||'').trim();if(!v)return;
 if(a==='up'){const e=document.getElementById('pdf_'+box+'_'+k);if(e)e.click();return}
 if(a==='view'){window.docView(encodeURIComponent(v),k);return}
 if(a==='rm'){window.docRemove(encodeURIComponent(v),k);return}
 let r;try{r=await dGet(vn(v)+'|'+k)}catch(e){r=null}
 if(!r){alert('The file of this document is not on this device. Please upload it again.');return}
 const isImg=/^image\//.test(r.mime),base=safe(vn(v)+'_'+DL[k]);
 try{
  if(a==='dl'){dlBlob(r.blob,base+'_'+safe(r.name));return}
  if(a==='pdf'){if(isImg)dlBlob(await imgPdf(r.blob),base+'.pdf');else dlBlob(r.blob,base+'.pdf');return}
  if(a==='print'){
   if(isImg){const u=await dataUrl(r.blob);printDoc(DL[k]+' – '+v.toUpperCase(),'<h3 style="margin:0 0 8px">'+esc(DL[k])+' – '+esc(v.toUpperCase())+'</h3><img src="'+u+'" style="max-width:100%;max-height:250mm">',false,'body{font:13px Arial,sans-serif;color:#111;margin:0;text-align:center}');}
   else{const u=URL.createObjectURL(r.blob);const w=window.open(u,'_blank');if(!w)alert('Please allow pop-ups, then press Print again.');else setTimeout(()=>URL.revokeObjectURL(u),60000)}
  }
 }catch(e){alert('Could not prepare this document. Try Download instead.')}};

/* ---------- Transport entry: vehicle docs inside the form, no separate Vehicle Documents screen ---------- */
const formVals=()=>{const o={};document.querySelectorAll('[oninput^="trSet("]').forEach(e=>{const m=/^trSet\('(\w+)'/.exec(e.getAttribute('oninput'));if(m)o[m[1]]=e.value});return o};
window.pdSaveVeh=()=>{
 const f=formVals(),v=(f.vehicle||'').trim().toUpperCase();
 if(!v){alert('Enter the Vehicle Number first.');return}
 const pan=(f.pan||'').trim().toUpperCase(),ifsc=(f.bankIfsc||'').trim().toUpperCase(),acc=(f.bankAcc||'').replace(/\s/g,''),dc=(f.driverContact||'').replace(/[\s-]/g,''),oc=(f.ownerContact||'').replace(/[\s-]/g,'');
 if(pan&&!PANRE.test(pan)){alert('PAN must be 10 characters like ABCDE1234F (or leave blank).');return}
 if(ifsc&&!IFSCRE.test(ifsc)){alert('IFSC must be 11 characters like SBIN0001234 (or leave blank).');return}
 if(acc&&!/^\d{6,20}$/.test(acc)){alert('Bank Account Number must be digits only (or leave blank).');return}
 if((dc&&!PHRE.test(dc))||(oc&&!PHRE.test(oc))){alert('Contact numbers must be 10 digits (or leave blank).');return}
 const m=vMake(v);
 Object.assign(m,{rcNo:(f.rcNo||'').trim().toUpperCase(),pan,bankHolder:(f.bankHolder||'').trim(),bankName:(f.bankName||'').trim(),bankAcc:acc,bankIfsc:ifsc,driver:(f.driver||'').trim(),contact:dc,owner:(f.owner||'').trim(),ownerContact:oc});
 audit('Vehicle details (Transport)',v);save();
 alert('Details saved for vehicle '+v+'.\n\nNext time just type this Vehicle Number – owner, PAN, account details and documents come automatically.');
 pdRefresh('tdocbox')};
const panelSection=()=>'<div class="sec">📎 Vehicle Documents – RC · PAN Card · Bank Passbook</div><p class="muted" style="margin:0 0 6px">Save once per vehicle. Next time you type the same Vehicle Number, the owner name, PAN, account details and all these documents come automatically. <b>Replace / Edit</b> changes a document; every document can be viewed, downloaded, printed or saved as PDF.</p><div id="tdocbox"></div><div class="actions"><button type="button" class="secondary" onclick="pdSaveVeh()">💾 Save Vehicle Details (name · PAN · account no.)</button></div>';
const _VT=V['Transport'];
V['Transport']=()=>{
 let h=_VT();
 h=h.replace(/<button class="[^"]*" onclick="DVgo\(\)">📄 Vehicle Documents<\/button>/,'');
 h=h.replace(/<div style="margin-top:10px"><span style="margin-right:10px;[\s\S]*?Upload \/ View Documents<\/button><\/div>/,'');
 h=h.replace(/<small class="muted">Enter the Vehicle Number – saved RC[\s\S]*?<\/small>/,'');
 const mk='<div class="field" style="margin-top:12px"><label>Notes</label><textarea placeholder="Optional notes" oninput="trSet(';
 if(h.includes(mk))h=h.replace(mk,()=>panelSection()+mk);
 setTimeout(()=>pdRefresh('tdocbox'),0);
 return h};
/* "Vehicle Documents" shortcuts now open the Transport entry with that vehicle */
window.trDocs=v=>{window.trAdd();if(v){window.trSet('vehicle',String(v).trim().toUpperCase());window.trVeh(v)}};
window.DVgo=()=>window.trDocs('');
/* typing / choosing a vehicle number brings ALL saved details (owner, PAN, bank, RC no., driver) – and replaces the previous vehicle's values */
const MAP=[['driver','driver'],['driverContact','contact'],['owner','owner'],['ownerContact','ownerContact'],['rcNo','rcNo'],['pan','pan'],['bankHolder','bankHolder'],['bankName','bankName'],['bankAcc','bankAcc'],['bankIfsc','bankIfsc']];
const _trVeh=window.trVeh;let lastV='';
window.trVeh=v=>{
 const nv=String(v||'').trim().toUpperCase(),prev=lastV;lastV=nv;
 const m=vMeta(nv),pm=prev&&vn(prev)!==vn(nv)?vMeta(prev):null;
 MAP.forEach(([f,mk])=>{if(m&&m[mk])window.trSet(f,m[mk]);else if(pm&&pm[mk])window.trSet(f,'')});
 _trVeh(v)};

/* ---------- Weigh Bridge ▸ Outward ---------- */
const wbfList=()=>(db.wbf||[]).filter(x=>x.type==='Outward');
const wbfFor=t=>{const u=new Set(trans().filter(x=>x.weigh).map(x=>x.weigh.wbfId));return wbfList().find(x=>vn(x.vehicle)===vn(t.vehicle)&&!u.has(x.id))||null};
const waiting=()=>trans().filter(t=>t.status==='OK'&&!t.weigh);
window.wTot=()=>{const e=document.getElementById('wtot');if(!e)return;const fa=+val('wfa')||0,ad=+val('wadv')||0;e.value=(fa||ad)?(fa-ad).toFixed(2):''};
const prefill=(t,onlyEmpty)=>{
 const set=(i,v)=>{const e=document.getElementById(i);if(!e||v===undefined||v===null||v==='')return;if(onlyEmpty&&e.value&&!/^Auto/.test(e.value))return;e.value=v};
 set('wveh',t.vehicle);set('wcsn',csnOf(t));set('wunl',t.from);
 const it=[...new Set(tLines(t).map(l=>l.item))];if(it.length===1)set('wmat',it[0]);
 set('wfa',t.freight);
 wTot();pdRefresh('wdocbox');wtRefresh();wtChk();
 const e=document.getElementById('wveh');if(e&&!onlyEmpty)e.scrollIntoView({block:'center'})};
window.wbVehChg=v=>{const t=waiting().find(x=>vn(x.vehicle)===vn(v));if(t)prefill(t,true);else{pdRefresh('wdocbox');wtRefresh();wtChk()}};
window.trWeigh=id=>{const t=trans().find(x=>x.id===id);if(!t)return;section='Weigh Bridge';window.wbTab('out');setTimeout(()=>prefill(t),60)};
/* Transport ✔ OK → Weigh Bridge opens with the vehicle number already filled */
const _trOk=window.trOk;
window.trOk=id=>{_trOk(id);const t=trans().find(x=>x.id===id);if(t&&t.status==='OK'&&!t.weigh)setTimeout(()=>prefill(t),120)};

const outForm=upd=>{
 const f=(l,id,ph,t)=>field(l,ia(id,ph,'',t));
 const wv=[...new Set([...waiting().map(t=>t.vehicle),...vehs().map(x=>x.name)])];
 return '<div class="card"><h2>New Weight Machine Entry</h2>'+
 '<div class="section">Basic Information</div><div class="formgrid">'+
 field('Common Serial No.',ia('wcsn','','Auto (from Sale Order)','',RO))+field('Date *',ia('wdate','',today(),'date'))+
 field('Entry Type *',sel('wtype',['Outward (Sales / Out Pass)','Inward (Purchase / Gate Pass)'],'Outward (Sales / Out Pass)','',false))+
 field('Vehicle Number *',ia('wveh','TN-XX-XXXX','','','list="dl_wveh" autocomplete="off" style="text-transform:uppercase" onchange="wbVehChg(this.value)"')+'<datalist id="dl_wveh">'+wv.map(x=>'<option value="'+esc(x)+'">').join('')+'</datalist>')+
 f('Arrival Time','warr','','time')+'</div>'+
 '<div class="section">Weight Machine Details</div><div class="formgrid">'+f('Weight Machine Token No. *','wtok','Token number')+field('Material Name *',sel('wmat',nm('items'),'','— Select Material —'))+f('Loading Location *','wunl','Location')+'</div>'+
 '<div class="section">Weigh Bridge Weights</div><div class="formgrid">'+field('Tare Weight (KG) *',ia('wta','0.00','','number','oninput="wNet()"'))+field('Gross Weight (KG) *',ia('wgr','0.00','','number','oninput="wNet()"'))+field('Net Weight (KG)',ia('wnet','Auto','','',RO))+f('Weight Shortage (KG)','wsh','Shortage if any','number')+field('Excess / Short vs Transport (KG)',ia('wdiff','Auto','','',RO))+'</div>'+
 '<div class="section">Freight</div><div class="formgrid">'+field('Freight Type *',sel('wft',['Lorry Freight','Own Vehicle','No Freight'],'Lorry Freight','',false))+field('Freight Amount (₹) *',ia('wfa','0.00','','number','oninput="wTot()"'))+field('Payment Mode',sel('wpm',['Cash','Bank Transfer','Credit']))+field('TDS Applicable',sel('wtds',['No','Yes'],'No','',false))+field('Advance Amount (₹)',ia('wadv','0.00','','number','oninput="wTot()"'))+field('Total Amount (₹)',ia('wtot','Freight − Advance','','',RO))+'</div>'+
 '<div class="actions"><button onclick="saveWbf()">'+(upd?'Update':'Prepare')+'</button><button class="secondary" onclick="render()">Clear</button></div></div>'};
const wtFind=()=>{const v=((document.getElementById('wveh')||{}).value||'').trim();return v?waiting().find(x=>vn(x.vehicle)===vn(v))||null:null};
const trCard=t=>{
 const L=tLines(t),req=reqKg(t),kv=(a,b)=>'<div class="field"><label>'+a+'</label><input class="readonly" readonly value="'+esc(b==null?'':b)+'"></div>';
 const bags=L.reduce((a,l)=>a+(+l.bags||0),0),od=o=>{const r=(db.orders||[]).find(x=>x.no===o);return r?r.date:''};
 return '<div class="card" style="border-left:5px solid #522295;margin-bottom:14px"><h2 style="margin:0 0 8px">🚚 Transport Entry '+esc(t.no)+(t.tripNo?' · Trip Plan <b>'+esc(t.tripNo)+'</b>':'')+' <small class="muted">(comes from the Transport screen)</small></h2>'+
 '<div class="formgrid">'+kv('Trip Plan No.',t.tripNo)+kv('Serial No.',csnOf(t))+kv('Transport No.',t.no)+kv('Order No.',t.orderNo)+kv('Transport Date',t.date)+kv('Vehicle Number',t.vehicle)+kv('Driver Name',t.driver)+kv('Driver Phone Number',t.driverContact)+kv("Owner's Name",t.owner)+kv('From Location',t.from)+kv('To Location',t.to)+kv('Distance (KM)',t.km)+kv('Freight (₹)',t.freight)+'</div>'+
 tbl(['Serial No.','Order No.','Order Date','Customer','Item','KG','No. of Bags','Tons','Remarks'],L.map(l=>{const o=(db.orders||[]).find(x=>x.no===l.o)||{};return['<b style="color:#522295">'+esc(o.csn||'')+'</b>','<b>'+esc(l.o)+'</b>',esc(od(l.o)),esc(l.party),esc(l.item),n0(l.bagKg),n0(l.bags),n0(l.tons),esc(l.remarks||'')]}).concat([['','','','','<b>TOTAL</b>','','<b>'+n0(bags)+'</b>','<b>'+n0(tTons(t))+'</b>','']]))+
 '<p style="margin:10px 0 0;font-weight:700;color:#341857">Required Net Weight = '+n0(req)+' KG ('+n0(tTons(t))+' T) – the weighment can be closed only when Gross − Tare is within ±100 KG of this weight (excess / short is shown). <span id="wtrchk"></span></p></div>'};
window.wtRefresh=()=>{const el=document.getElementById('wtrbox');if(!el)return;const v=((document.getElementById('wveh')||{}).value||'').trim(),t=wtFind();
 el.innerHTML=t?trMini(t):(v?'<div class="card" style="margin-bottom:14px;background:#fff8e6">ℹ No Transport entry is waiting for vehicle <b>'+esc(v.toUpperCase())+'</b>, so the Transport weight check is not applied.</div>':'')};
window.wtChk=()=>{const e=document.getElementById('wtrchk');if(!e)return;const t=wtFind();if(!t){e.innerHTML='';return}
 const g=+val('wgr')||0,ta=+val('wta')||0,req=reqKg(t);if(!g&&!ta){e.innerHTML='';return}
 const net=g-ta;const df=+(net-req).toFixed(2);e.innerHTML=sameKg(net,req)?'<span style="color:#067647">✔ Net '+n0(net)+' KG'+(df===0?' matches.':' – '+dTxt(net,req)+' (within ±100 KG – allowed).')+'</span>':'<span style="color:#b42318">✖ Net '+n0(net)+' KG – '+dTxt(net,req)+'. More than ±100 KG – cannot close.</span>';const dd=document.getElementById('wdiff');if(dd)dd.value=dTxt(net,req)};
const _wn=window.wNet;window.wNet=function(){const r=_wn.apply(this,arguments);wtChk();return r};
const docCardW='<div id="wtrbox"></div>';
const chips=v=>[['rc','RC'],['pan','PAN'],['bank','Bank']].map(([k,l])=>'<span style="margin-right:8px;color:'+(hasDoc(v,k)?'#067647':'#b42318')+'">'+(hasDoc(v,k)?'✔':'✖')+' '+l+'</span>').join('');
const waitCard=()=>{
 const R=waiting();
 return '<div class="card" style="margin-bottom:14px;border-left:5px solid #f59e0b"><h2 style="margin:0 0 4px">🚚 Transport OK – waiting for weighment ('+R.length+')</h2><p class="muted" style="margin:0 0 8px">⚖ Start Weighment fills the vehicle number. After the weighment is saved, check everything once and press <b>✔ Approve → Sales</b>.</p>'+
 tbl(['Transport No.','Trip Plan No.','Serial No.','Vehicle','Driver','Customers · Items · Bags','Route','Weighment','Actions'],R.map(t=>{const x=wbfFor(t);return[
  '<b>'+esc(t.no)+'</b>','<b style="color:#522295">'+esc(t.tripNo||'')+'</b>','<b style="color:#522295">'+esc(csnOf(t))+'</b>','<b>'+esc(t.vehicle)+'</b>',esc(t.driver||'')+'<br><small class="muted">'+esc(t.driverContact||'')+'</small>',
  tLines(t).map(l=>esc(l.party)+' – '+esc(l.item)+' '+n0(l.bags)+' bags · '+n0(l.tons)+' T').join('<br>')+'<br><b>Total '+n0(tTons(t))+' T</b>',esc((t.from||'')+' → '+(t.to||'')+(t.km?' · '+n0(t.km)+' KM':'')),
  x?'<span class="apv g">✔ '+esc(x.wbf)+'</span><br><small>Gross '+n0(x.gross)+' · Tare '+n0(x.tare)+' · Net '+n0(x.net)+' KG</small>'+dTag(t,x):'<span class="apv">⏳ Not weighed</span>',
  '<button class="secondary" onclick="trWeigh('+t.id+')">⚖ '+(x?'Open Form':'Start Weighment')+'</button> '+(x?'<button class="secondary" onclick="wbfEdit('+x.id+')">✎ Correct Weighment</button> ':'')+'<button onclick="wkOk('+t.id+')">✔ Approve → Sales</button> '+(canDel()?'<button class="secondary" onclick="trUndo('+t.id+')">↩ Back to Transport</button>':'')]}))+'</div>'};
window.wkOk=id=>{
 const t=trans().find(x=>x.id===id);if(!t||t.weigh)return;
 const x=wbfFor(t);
 if(!x){alert('No outward weighment found for vehicle '+t.vehicle+'.\n\nSave the weighment first (⚖ Start Weighment → Prepare), then press Approve.');return}
 const rq=reqKg(t),nt=(+x.gross||0)-(+x.tare||0);
 if(rq>0&&!sameKg(nt,rq)){alert('Cannot approve.\n\nTransport '+t.no+' is '+n0(tTons(t))+' T ('+n0(rq)+' KG) but the weighment net (Gross − Tare) is '+n0(nt)+' KG.\n\nCorrect the weighment (✎ Correct Weighment) so the net weight is within ±100 KG of '+n0(rq)+' KG ('+dTxt(nt,rq)+' now).');return}
 const L=tLines(t),d=k=>hasDoc(t.vehicle,k)?'✔':'✖';
 if(!confirm('FINAL CHECK – '+t.no+'\n\nVehicle: '+t.vehicle+'\nDriver: '+(t.driver||'—')+'\nCustomers: '+tParties(t).length+' · Bags: '+n0(L.reduce((a,l)=>a+(+l.bags||0),0))+'\nWeighment: '+x.wbf+'\nGross '+n0(x.gross)+' · Tare '+n0(x.tare)+' · Net '+n0(x.net)+' KG'+(rq>0?'\nTransport '+n0(rq)+' KG → '+dTxt(nt,rq):'')+'\n\nIs everything correct? Press OK to approve and send to Production.'))return;
 t.weigh={wbf:x.wbf,wbfId:x.id,net:x.net,by:current.id,at:nowS()};audit('Weigh OK',(t.no||'')+' '+t.vehicle+' '+x.wbf);save();
 alert('✔ Approved – '+t.no+' moved to Production Entry.\n\nWeighment '+x.wbf+' · Net '+n0(x.net)+' KG');
 section='Production Entry';editingBill=null;render(true);scrollTo(0,0)};
const trMini=t=>{const L=tLines(t),bags=L.reduce((a,l)=>a+(+l.bags||0),0),req=reqKg(t);
 return '<div class="card" style="margin-bottom:14px;border-left:5px solid #522295;padding:10px 14px"><b>🚚 '+esc(t.no)+(t.tripNo?' · Trip Plan '+esc(t.tripNo):'')+'</b> · Vehicle <b>'+esc(t.vehicle)+'</b> · '+tParties(t).length+' customer(s) · '+n0(bags)+' bags · '+n0(tTons(t))+' T'+
 '<p style="margin:8px 0 0;font-weight:700;color:#341857">Required Net Weight = '+n0(req)+' KG ('+n0(tTons(t))+' T) – the weighment can be closed only when Gross − Tare is within ±100 KG of this weight. <span id="wtrchk"></span></p></div>'};
window.__waitCard=waitCard;window.__trCard=trCard;window.__waiting=waiting;
const RE_DOC=/<div class="card" style="border-left:5px solid #f59e0b;margin-bottom:14px"><h2 style="margin:0 0 6px">① Document Upload[\s\S]*?<div id="docbox"><\/div><\/div>/;
const RE_FORM=/<div class="card"><h2>New Weight Machine Entry<\/h2>[\s\S]*?onclick="render\(\)">Clear<\/button><\/div><\/div>/;
const RE_WAIT=/<div class="card" style="margin-bottom:14px;border-left:5px solid #f59e0b"><h2 style="margin:0 0 6px">🚚 Transport OK – waiting for weighment[\s\S]*?<\/table><\/div><\/div>/;
const _wbr=window.weighbridge;
window.weighbridge=function(){
 WF='out';
 let h=_wbr.apply(this,arguments);
 if(h.indexOf('Weigh Bridge – Inward')>=0)return h;
 h=h.replace(/<button class="[^"]*" onclick="WF='in';render\(\)">↓ Pending → Purchase \(\d+\)<\/button>/,'').replace("onclick=\"WF='all';render()\"","onclick=\"WF='out';render()\"").replace('<h2>Pending Allocation</h2>','<h2>Pending Sales</h2>');
 h=h.replace(RE_DOC,()=>docCardW);
 h=h.replace(RE_FORM,m=>outForm(/>Update<\/button>/.test(m)));
 h=h.replace(RE_WAIT,()=>'<div class="card" style="margin-bottom:14px;border-left:5px solid #f59e0b">🚚 <b>'+waiting().length+' vehicle(s)</b> waiting for weighment. After the weighment is saved it goes <b>automatically to Production</b>, then to Sales.</div>');
 const editing=h.indexOf('Editing weighment')>=0;
 setTimeout(()=>{
  pdRefresh('wdocbox');wTot();wtRefresh();wtChk();
  const W=waiting();const e=document.getElementById('wveh');
  if(!editing&&e&&!e.value&&W.length===1&&!wbfFor(W[0]))prefill(W[0],true)},0);
 return h};
/* edit of a saved weighment: refresh Total + documents; new weighment also stores Total Amount */
const _we2=window.wbfEdit;
window.wbfEdit=function(){const r=_we2.apply(this,arguments);setTimeout(()=>{wTot();pdRefresh('wdocbox')},0);return r};
const _sw2=window.saveWbf;
window.saveWbf=function(){
 const isOut=(val('wtype')||'').startsWith('Out');
 if(isOut){const t=wtFind();if(t){const rq=reqKg(t),nt=(+val('wgr')||0)-(+val('wta')||0);
  if(rq>0&&!sameKg(nt,rq)){alert('Cannot close the weighment.\n\nTransport '+t.no+' is '+n0(tTons(t))+' T ('+n0(rq)+' KG).\nNet weight (Gross − Tare) now is '+n0(nt)+' KG ('+(nt>rq?'excess ':'short ')+n0(Math.abs(nt-rq))+' KG).\n\nThe net weight must be within ±100 KG of '+n0(rq)+' KG (up to 100 KG excess or short is allowed).');return}}}
 const ce=document.getElementById('wcsn');if(isOut&&ce&&(!ce.value||/^Auto/.test(ce.value))&&window.__csn)ce.value=window.__csn();
 const oa=window.alert;if(isOut)window.alert=m=>oa(String(m).replace('Unloading Location','Loading Location'));
 try{return saveWbf2.apply(this,arguments)}finally{window.alert=oa}};
const saveWbf2=function(){const n=(db.wbf||[]).length,e=document.getElementById('wtot'),tot=e?e.value:'';const r=_sw2.apply(this,arguments);if((db.wbf||[]).length>n&&db.wbf[0]){const w0=db.wbf[0],t0=waiting().find(x=>vn(x.vehicle)===vn(w0.vehicle)),m0=vMeta(w0.vehicle)||{};w0.totalAmount=+tot||0;if(t0&&reqKg(t0)>0){w0.reqKg=reqKg(t0);w0.diffKg=+(((+w0.gross||0)-(+w0.tare||0))-reqKg(t0)).toFixed(2)}w0.driver=w0.driver||(t0&&t0.driver)||m0.driver||'';w0.driverContact=w0.driverContact||(t0&&t0.driverContact)||m0.contact||'';w0.owner=w0.owner||(t0&&t0.owner)||m0.owner||'';w0.ownerContact=w0.ownerContact||(t0&&t0.ownerContact)||m0.ownerContact||'';save()}return r};
/* the panel follows the vehicle number while typing */
if(!window.__v33){window.__v33=1;document.addEventListener('input',e=>{const t=e.target;if(!t)return;if(t.matches&&t.matches('input[list="dl_trveh"]'))pdRefresh('tdocbox');else if(t.id==='wveh'){pdRefresh('wdocbox');wtRefresh();wtChk()}})}
})();
;
/* ===== V34: every list / report in ONE line per row (start on the left, scroll to the right) · Actions in one row · Pending Orders ▸ Edit · Serial No. 1, 2, 3 … ===== */
(()=>{
/* ---------- compact one-line tables ---------- */
const st=document.createElement('style');
st.textContent='.tablewrap{overflow-x:auto;-webkit-overflow-scrolling:touch}'+
'table{min-width:0}th,td{white-space:nowrap;padding:8px 10px;vertical-align:middle}'+
'td .actions,th .actions{flex-wrap:nowrap;margin:0;gap:6px;align-items:center}'+
'td button{padding:6px 10px;font-size:12px;margin:0 4px 0 0;white-space:nowrap}'+
'td .apv,td small{white-space:nowrap}td input[type=number]{padding:7px 8px}'+
'td .sep{color:#9986b5;margin:0 4px}';
document.head.appendChild(st);
/* a line break inside a table cell becomes " | " so every row stays one line high */
const fixBr=()=>{document.querySelectorAll('#view td br').forEach(b=>{const s=document.createElement('span');s.className='sep';s.textContent='|';b.replaceWith(s)})};
let raf=0;
const v=document.getElementById('view');
if(v)new MutationObserver(()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;fixBr()})}).observe(v,{childList:true,subtree:true});

/* ---------- Serial No.: 1, 2, 3 … (old CSN-00001 values are converted once) ---------- */
const csnFix=()=>{
 const f=c=>{const m=/^CSN-0*(\d+)$/.exec(String(c||''));return m?m[1]:c};let ch=false;
 const set=(o)=>{if(o&&o.csn!==undefined){const n=f(o.csn);if(n!==o.csn){o.csn=n;ch=true}}};
 (db.orders||[]).forEach(set);(db.wbf||[]).forEach(set);
 (db.trash||[]).forEach(t=>{set(t.order);set(t.wbf)});
 if(ch)save()};
csnFix();
const _ce=window.csnEnsure;
window.csnEnsure=function(){csnFix();const r=_ce?_ce.apply(this,arguments):undefined;csnFix();return r};

/* ---------- Pending Orders / Confirm Sale Order ▸ ✎ Edit (opens the order; after saving it comes back here, the line status is kept) ---------- */
const _oe=window.orEdit;
window.orEdit=function(id){window.__pnEdit=null;return _oe.apply(this,arguments)};
window.pnEdit=id=>{const back=section;_oe(id);window.__pnEdit={id,back}};
const _os=window.orSave;
window.orSave=function(){
 const pe=window.__pnEdit;
 if(!pe)return _os.apply(this,arguments);
 const o0=(db.orders||[]).find(x=>x.id===pe.id),old=o0?o0.lines:null,oc=old?old.map(l=>Object.assign({},l)):[];
 const r=_os.apply(this,arguments);
 const o2=(db.orders||[]).find(x=>x.id===pe.id);
 if(o2&&old&&o2.lines!==old){
  const used=new Set();
  o2.lines.forEach((nl,j)=>{
   let k=oc.findIndex((ol,i)=>!used.has(i)&&ol.party===nl.party&&ol.item===nl.item&&+ol.bagKg===+nl.bagKg);
   if(k<0&&oc[j]&&!used.has(j))k=j;
   if(k>=0){used.add(k);const ol=oc[k];['st','confBy','confAt','tr'].forEach(f=>{if(ol[f]!==undefined)nl[f]=ol[f]})}else nl.st='pend'});
  window.__pnEdit=null;save();section=pe.back||'Pending Order';render(true);scrollTo(0,0)}
 return r};
})();
;
/* ===== V35: Trip Plan No. (made automatically when Transport is ✔ OK) → searched in Weigh Bridge → Sales opens ONLY with a Trip Plan No. (rate · GST · round off · total amount · totals · Print / PDF / Excel) ===== */
(()=>{
const n0=n=>(+n||0).toLocaleString('en-IN',{maximumFractionDigits:3});
const inr2=n=>'₹'+(+n||0).toLocaleString('en-IN',{maximumFractionDigits:2});
const roTxt=v=>(v<0?'−':'+')+inr2(Math.abs(v));
const trans=()=>(db.transports=db.transports||[]);
const vn=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const ordOf=no=>(db.orders||[]).find(o=>String(o.no).toUpperCase()===String(no||'').trim().toUpperCase())||{};
const LN=t=>t.lines||[];
const tripOf=v=>{v=String(v||'').trim().toUpperCase();return v?trans().find(t=>String(t.tripNo||'').toUpperCase()===v)||null:null};
const tripEnsure=()=>{const T=trans();let mx=Math.max(0,...T.map(t=>+String(t.tripNo||'').replace(/\D/g,'')||0)),ch=false;
 [...T].filter(t=>(t.status==='OK'||t.weigh)&&!t.tripNo).sort((a,b)=>a.id-b.id).forEach(t=>{t.tripNo='TP-'+String(++mx).padStart(5,'0');ch=true});if(ch)save();return ch};
window.tripEnsure=tripEnsure;
const setTripField=v=>{const e=document.getElementById('wtrip');if(e)e.value=v||''};

/* ---------- Transport ✔ OK → Trip Plan No. is created ---------- */
const _tok=window.trOk;
window.trOk=function(id){
 const had=(trans().find(x=>x.id===id)||{}).tripNo;
 const r=_tok.apply(this,arguments);
 const t=trans().find(x=>x.id===id);
 if(t&&t.status==='OK'){tripEnsure();  setTimeout(()=>setTripField(t.tripNo),250)}
 return r};

/* ---------- Weigh Bridge ▸ search by Trip Plan No. ---------- */
const _wb35=window.weighbridge;
window.weighbridge=function(){
 tripEnsure();
 const h=_wb35.apply(this,arguments);
 const key='<div class="card"><h2>New Weight Machine Entry</h2>';
 if(h.indexOf(key)<0)return h;
 const W=trans().filter(t=>t.status==='OK'&&!t.weigh&&t.tripNo);
 const card='<div class="card" style="border-left:5px solid #522295;margin-bottom:14px"><h2 style="margin:0 0 8px">🔎 Trip Plan No.</h2><div class="actions" style="margin:0;align-items:center"><input id="wtrip" list="dl_wtrip" autocomplete="off" placeholder="TP-00001" style="max-width:240px;text-transform:uppercase" onchange="tpLoad(this.value)"><datalist id="dl_wtrip">'+W.map(t=>'<option value="'+esc(t.tripNo)+'" label="'+esc(t.vehicle)+'"></option>').join('')+'</datalist><button onclick="tpLoad(document.getElementById(\'wtrip\').value)">🔎 Search</button></div><small class="muted">Type or pick the Trip Plan No. – all Transport details come into this screen.</small></div>';
 setTimeout(()=>{const v=document.getElementById('wveh'),e=document.getElementById('wtrip');
  if(e&&v&&v.value&&!e.value){const t=trans().find(x=>x.status==='OK'&&!x.weigh&&vn(x.vehicle)===vn(v.value));if(t)e.value=t.tripNo||''}},80);
 return h.replace(key,card+key)};
window.tpLoad=v=>{
 v=String(v||'').trim();if(!v)return;tripEnsure();
 const t=tripOf(v);
 if(!t){alert('Trip Plan No. '+v.toUpperCase()+' not found.\n\nIt is created when the Transport entry is marked ✔ OK.');return}
 if(t.weigh){alert('Trip Plan '+t.tripNo+' is already approved and sent to Sales.');return}
 if(t.status!=='OK'){alert('Trip Plan '+t.tripNo+' is not OK in Transport yet.');return}
 window.trWeigh(t.id);setTimeout(()=>setTripField(t.tripNo),250)};

/* ---------- Sales : one block per customer · each customer gets its OWN bill(s) and invoice no. · bag ≤ 25 KG = Tax Invoice (GST) · bag above 25 KG = Bill of Supply (no GST) ---------- */
const ST={trip:'',sel:null};
const lastRate=(c,item)=>{const S=(db.sales||[]).filter(b=>b.party===c).sort((a,b)=>(b.id||0)-(a.id||0));for(const b of S){const l=(b.lines||[]).find(x=>x.item===item&&+x.rate>0);if(l)return{r:l.rate,g:l.tax}}return null};
const rt=(t,k,c,l)=>{t.rt=t.rt||{};if(!t.rt[k]){const d=lastRate(c,l.item);t.rt[k]={r:d?d.r:'',g:d&&+d.g>0?d.g:''}}const x=t.rt[k];if(!x.gSet&&(x.g===''||x.g===undefined))x.g=String(bsV('T','gst_def')||5);return x};
const isTax=l=>(+l.bagKg||0)<=25;
const calc=(l,r)=>{const am=(+l.bags||0)*(+r.r||0),gs=isTax(l)?am*(+r.g||0)/100:0,tot=am+gs,fin=Math.round(tot);return{am,gs,tot,fin,ro:+(fin-tot).toFixed(2)}};
const billOfLine=(t,k)=>(db.sales||[]).find(b=>b.tripId===t.id&&(b.lineKeys?b.lineKeys.includes(k):b.party===(LN(t)[k]||{}).party))||null;
const rowsOf=t=>LN(t).map((l,k)=>({l,k,c:l.party,o:ordOf(l.o),b:billOfLine(t,k)}));
const custs=t=>[...new Set(LN(t).map(l=>l.party))];
const cur=()=>tripOf(ST.trip);
const used=x=>x.b||(ST.sel&&ST.sel.has(x.k));
const totals=(t,c)=>{let b=0,tn=0,am=0,ro=0;rowsOf(t).forEach(x=>{if((c!==undefined&&x.c!==c)||!used(x))return;const m=calc(x.l,rt(t,x.k,x.c,x.l));b+=+x.l.bags||0;tn+=+x.l.tons||0;am+=m.fin;ro+=m.ro});return{b,tn,am,ro}};
const tripBills=t=>(db.sales||[]).filter(b=>b.tripId===t.id&&b.pl).slice().reverse();
const typeName=ty=>ty==='T'?'Tax Invoice':'Bill of Supply';
const fy=d=>{const y=+d.slice(0,4),m=+d.slice(5,7),a=m<4?y-1:y;return String(a).slice(2)+'-'+String(a+1).slice(2)};
const invNo=ty=>{const p=bsV(ty,'prefix')+'/'+fy(today())+'/';let mx=0;(db.sales||[]).forEach(b=>{if(String(b.invoiceNo||'').startsWith(p))mx=Math.max(mx,+String(b.invoiceNo).slice(p.length)||0)});return p+String(mx+1).padStart(4,'0')};
const setTxt=(i,v)=>{const e=document.getElementById(i);if(e)e.textContent=v};
window.slOpen=v=>{ST.trip=String(v||'').trim().toUpperCase();ST.sel=null;render(true);scrollTo(0,0)};
window.slSave=()=>save();
window.slSet=(k,f,v)=>{const t=cur();if(!t)return;const l=LN(t)[k],r=rt(t,k,l.party,l);r[f]=v;if(f==='g')r.gSet=true;const m=calc(l,r);setTxt('slro_'+k,roTxt(m.ro));setTxt('slto_'+k,inr2(m.fin));slTot()};
window.slTot=()=>{const t=cur();if(!t)return;
 custs(t).forEach((c,ci)=>{const s=totals(t,c);setTxt('slTB'+ci,n0(s.b));setTxt('slTT'+ci,n0(s.tn));setTxt('slTR'+ci,roTxt(s.ro));setTxt('slTA'+ci,inr2(s.am));
  const rs=rowsOf(t).filter(x=>x.c===c&&!x.b),a=document.getElementById('slAll'+ci);if(a)a.checked=rs.length>0&&rs.every(x=>ST.sel.has(x.k))});
 const g=totals(t);setTxt('slGB',n0(g.b));setTxt('slGT',n0(g.tn));setTxt('slGA',inr2(g.am))};
window.slTog=(k,on)=>{on?ST.sel.add(k):ST.sel.delete(k);slTot()};
window.slAllC=(ci,on)=>{const t=cur();if(!t)return;const c=custs(t)[ci];rowsOf(t).filter(x=>x.c===c&&!x.b).forEach(x=>{on?ST.sel.add(x.k):ST.sel.delete(x.k);const e=document.getElementById('slck'+x.k);if(e)e.checked=on});slTot()};

const salesView=()=>{
 tripEnsure();
 const P=trans().filter(t=>t.weigh&&t.prod&&rowsOf(t).some(x=>!x.b));
 const head='<div class="pagehead"><h1><span style="border-left:4px solid #522295;padding-left:10px">Sales</span></h1></div>';
 const box='<div class="card" style="margin-bottom:14px"><div class="actions" style="margin:0;align-items:center"><b>Trip Plan No. *</b><input id="sltrip" list="dl_sltrip" value="'+esc(ST.trip)+'" placeholder="TP-00001" autocomplete="off" style="max-width:240px;text-transform:uppercase" onchange="slOpen(this.value)"><datalist id="dl_sltrip">'+P.map(t=>'<option value="'+esc(t.tripNo)+'" label="'+esc(t.vehicle)+'"></option>').join('')+'</datalist><button onclick="slOpen(document.getElementById(\'sltrip\').value)">Open</button></div></div>';
 if(!ST.trip)return head+box+'<p class="muted">Enter the Trip Plan No. to open the Sales screen.</p>';
 const t=cur();
 if(!t)return head+box+'<div class="card" style="border-left:5px solid #b42318">Trip Plan No. <b>'+esc(ST.trip)+'</b> not found.</div>';
 if(!t.weigh)return head+box+'<div class="card" style="border-left:5px solid #f59e0b">Trip Plan <b>'+esc(t.tripNo)+'</b> is not approved in Weigh Bridge yet – it opens here after <b>✔ Approve → Sales</b>.</div>';
  if(!t.prod)return head+box+'<div class="card" style="border-left:5px solid #f59e0b">Trip Plan <b>'+esc(t.tripNo)+'</b> is waiting for <b>Production Entry</b> \u2013 Sales bills can be made only after the Production Entry is saved.<br><br><button onclick="prOpenTrip(\''+esc(t.tripNo)+'\');section=\'Production Entry\';render(true)">Go to Production Entry \u2192</button></div>';
 const R=rowsOf(t);
 if(!ST.sel)ST.sel=new Set(R.filter(x=>!x.b).map(x=>x.k));
 const rh=h=>'<th style="text-align:right">'+h+'</th>';
 const lb=a=>'<span style="display:block;font-size:11px;color:#746c80;font-weight:600">'+a+'</span>';
 const bills=tripBills(t);
 const info='<p class="muted" style="margin:0 0 10px">Trip Plan <b>'+esc(t.tripNo)+'</b> · Vehicle <b>'+esc(t.vehicle)+'</b>'+(t.weigh.wbf?' · Weighment <b>'+esc(t.weigh.wbf)+'</b> · Net <b>'+n0(t.weigh.net)+' KG</b>':'')+' · Customers <b>'+custs(t).length+'</b></p>';
 const left=R.some(x=>!x.b);
 const top='<div class="actions" style="margin:0 0 12px">'+(left?'<button onclick="slBillAll()">🧾 Create All Bills (separate for each customer)</button>':'')+(bills.length?'<button class="secondary" onclick="slPrintAll()">🖨 Print All</button><button class="secondary" onclick="slPdfAll()">📄 PDF All</button><button class="secondary" onclick="slXlsAll()">📊 Excel All</button>':'')+'</div>';
 const blocks=custs(t).map((c,ci)=>{
  const X=R.filter(x=>x.c===c),rs=X.filter(x=>!x.b),allOn=rs.length>0&&rs.every(x=>ST.sel.has(x.k)),s=totals(t,c);
  const rows=X.map(x=>{const r=rt(t,x.k,x.c,x.l),m=calc(x.l,r),d=x.b?' disabled':'',tx=isTax(x.l);
   return '<tr><td><b style="color:#522295">'+esc(x.o.csn||'')+'</b></td><td><b>'+esc(x.l.o)+'</b></td><td>'+esc(x.o.date||'')+'</td><td>'+esc(x.c)+'</td><td>'+esc(x.l.item)+'</td><td style="text-align:right">'+n0(x.l.bagKg)+'</td><td style="text-align:right">'+n0(x.l.bags)+'</td><td style="text-align:right">'+n0(x.l.tons)+'</td><td>'+esc(x.l.remarks||'')+'</td>'+
    '<td><input type="number" step=".01" value="'+esc(r.r)+'"'+d+' oninput="slSet('+x.k+',\'r\',this.value)" onchange="slSave()" style="width:96px" placeholder="0.00"></td>'+
    '<td>'+(tx?'<input type="number" step=".01" value="'+esc(r.g)+'"'+d+' oninput="slSet('+x.k+',\'g\',this.value)" onchange="slSave()" style="width:72px" placeholder="%">':'<span class="muted">Nil</span>')+'</td>'+
    '<td style="text-align:right"><b id="slro_'+x.k+'">'+roTxt(m.ro)+'</b></td><td style="text-align:right"><b id="slto_'+x.k+'" style="color:#341857">'+inr2(m.fin)+'</b></td>'+
    '<td style="text-align:center">'+(x.b?'<span class="apv g">✔ '+esc(x.b.invoiceNo||x.b.serial)+'</span>':'<input type="checkbox" id="slck'+x.k+'" style="width:auto" '+(ST.sel.has(x.k)?'checked ':'')+'onclick="slTog('+x.k+',this.checked)">')+'</td></tr>'}).join('');
  const foot='<tr style="background:#f2f0fa"><th colspan="5" style="text-align:right">TOTAL</th><th></th><th style="text-align:right">'+lb('Total Bags')+'<b id="slTB'+ci+'">'+n0(s.b)+'</b></th><th style="text-align:right">'+lb('Total Tonnage')+'<b id="slTT'+ci+'">'+n0(s.tn)+'</b></th><th></th><th></th><th></th><th style="text-align:right">'+lb('Round Off')+'<b id="slTR'+ci+'">'+roTxt(s.ro)+'</b></th><th style="text-align:right">'+lb('Total Amount')+'<b id="slTA'+ci+'">'+inr2(s.am)+'</b></th><th></th></tr>';
  const types=[...new Set(rs.map(x=>isTax(x.l)?'T':'S'))].map(typeName).join(' + ');
  const mine=bills.filter(b=>b.party===c);
  const acts='<div class="actions" style="margin:10px 0 0;align-items:center">'+(rs.length?'<button onclick="slBill('+ci+')">🧾 Create Bill – '+esc(c)+'</button><small class="muted">'+esc(types)+'</small>':'')+
   mine.map(b=>'<span class="apv g">✔ '+esc(b.invoiceNo)+' · '+esc(b.billType)+'</span><button class="secondary" onclick="slPrint('+b.id+')">🖨 Print</button><button class="secondary" onclick="slPdf('+b.id+')">📄 PDF</button><button class="secondary" onclick="slXls('+b.id+')">📊 Excel</button>').join('')+'</div>';
  return '<div class="card" style="margin-bottom:14px"><h2 style="margin:0 0 8px">Customer: '+esc(c)+'</h2><div class="tablewrap"><table><tr><th>Serial No.</th><th>Order No.</th><th>Order Date</th><th>Customer</th><th>Item</th>'+rh('KG')+rh('No. of Bags')+rh('Tons')+'<th>Remarks</th><th>Rate (₹/bag)</th><th>GST %</th>'+rh('Round Off')+rh('Total Amount')+'<th style="text-align:center">Select '+(rs.length?'<input type="checkbox" id="slAll'+ci+'" style="width:auto" '+(allOn?'checked ':'')+'onclick="slAllC('+ci+',this.checked)">':'')+'</th></tr>'+rows+foot+'</table></div>'+acts+'</div>'}).join('');
 const g=totals(t);
 const grand='<div class="card" style="margin-bottom:14px"><div class="wstrip" style="margin:0"><div><small>Total Bags</small><b id="slGB">'+n0(g.b)+'</b></div><div><small>Total Tonnage</small><b id="slGT">'+n0(g.tn)+'</b></div><div class="g"><small>Total Amount</small><b id="slGA">'+inr2(g.am)+'</b></div></div></div>';
 return head+box+'<div class="card" style="margin-bottom:14px">'+info+top+'</div>'+blocks+grand};
V['Sales']=()=>{editingBill=null;return salesView()};

/* ---------- Create Bill: every customer separately, every bill its own Invoice No. (Tax Invoice and Bill of Supply are separate bills) ---------- */
const make=(t,cs)=>{
 const R=rowsOf(t).filter(x=>cs.includes(x.c)&&!x.b&&ST.sel&&ST.sel.has(x.k));
 if(!R.length){alert('Tick at least one line.');return}
 const bad=R.filter(x=>!(+rt(t,x.k,x.c,x.l).r>0));
 if(bad.length){alert('Enter the Rate for every ticked line ('+bad.length+' line(s) have no rate).');return}
 const G=[];cs.forEach(c=>['T','S'].forEach(ty=>{const X=R.filter(x=>x.c===c&&(isTax(x.l)?'T':'S')===ty);if(X.length)G.push({c,ty,X})}));
 if(!confirm('Create '+G.length+' separate bill(s) for Trip Plan '+t.tripNo+' ?\n\n'+G.map(g=>'• '+g.c+' – '+typeName(g.ty)+' ('+g.X.length+' line'+(g.X.length>1?'s':'')+')').join('\n')))return;
 db.sales=db.sales||[];
 let mx=Math.max(0,...db.sales.map(b=>+String(b.serial||'').replace(/\D/g,'')||0));const made=[];
 G.forEach((g,i)=>{let kg=0,sub=0,gst=0,amt=0,ro=0,bags=0,tons=0;
  const pl=g.X.map(x=>{const r=rt(t,x.k,x.c,x.l),m=calc(x.l,r);kg+=(+x.l.bagKg||0)*(+x.l.bags||0);sub+=m.am;gst+=m.gs;amt+=m.fin;ro+=m.ro;bags+=+x.l.bags||0;tons+=+x.l.tons||0;
   return{csn:x.o.csn||'',o:x.l.o,date:x.o.date||'',item:x.l.item,bagKg:x.l.bagKg,bags:x.l.bags,tons:x.l.tons,remarks:x.l.remarks||'',rate:r.r,gst:isTax(x.l)?(r.g===''?0:r.g):'',ro:m.ro,fin:m.fin}});
  const lines=g.X.map(x=>{const r=rt(t,x.k,x.c,x.l);return{item:x.l.item,kgs:String(x.l.bagKg),qty:String(x.l.bags),rate:String(r.r),tax:String(isTax(x.l)?(r.g===''?0:r.g):0)}});
  const serial='SB-'+String(++mx).padStart(5,'0'),inv=invNo(g.ty);
  db.sales.unshift({id:Date.now()+i,serial,invoiceNo:inv,billType:typeName(g.ty),date:today(),status:'Posted',stype:'',category:'',billno:inv,gate:inv,tripNo:t.tripNo,tripId:t.id,lineKeys:g.X.map(x=>x.k),pl,orders:[...new Set(g.X.map(x=>x.l.o))].join(', '),party:g.c,city:'',vehicle:t.vehicle,lines,item:lines[0].item+(lines.length>1?' (+'+(lines.length-1)+')':''),weight:kg,net:kg,freight:0,discount:0,roundoff:+ro.toFixed(2),tds:0,slip:(t.weigh&&t.weigh.wbf)||'',notes:'',subTotal:+sub.toFixed(2),gstTotal:+gst.toFixed(2),totBags:bags,totTons:+tons.toFixed(3),amount:+amt.toFixed(2)});
  audit('Create sales',serial+' '+inv+' '+t.tripNo+' '+g.c);made.push(inv)});
 save();alert('✔ '+made.length+' bill(s) created:\n\n'+made.join('\n'));
 R.forEach(x=>ST.sel.delete(x.k));render(true)};
window.slBill=ci=>{const t=cur();if(!t||!t.weigh)return;make(t,[custs(t)[ci]])};
window.slBillAll=()=>{const t=cur();if(!t||!t.weigh)return;make(t,custs(t))};

/* ---------- Bill Settings (Admin only): Bill of Supply and Tax Bill each have their OWN screen ---------- */
const LOGO='data:image/png;base64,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';
const COM={logo:LOGO,co_name:'P Duraisamy Maharajha Rice Mills Private Limited',co_addr:'SF No 710/2, 7112B, 8, Veerasolapuram Road, Pappini, Kangayam,\nTiruppur Tamil Nadu 638701 India',co_gstin:'33AAFCP9510J1ZD',co_fssai:'12421999000205',co_phone:'+91 95665 31888',co_email:'sales@maharajha.in',terms:'Due on Receipt',due_days:'0',pos:'Tamil Nadu (33)',def_hsn:'',bk_acct:'43037158024',bk_ifsc:'SBIN0002221',bk_bank:'STATE BANK OF INDIA',bk_branch:'',tnc_pay:'Payment Terms: Payment is due within 30 days from the date of invoice. If payment is not received by the due date, interest will be charged at the rate of 18% per annum, calculated from the due date until the date of payment.',tnc_jur:'Jurisdiction: Disputes, if any, subject to Kangayam jurisdiction only. Errors and Omissions accepted.',for_txt:'For P Duraisamy Maharajha Rice Mills Pvt Ltd'};
const BSD={S:Object.assign({},COM,{prefix:'PR'}),T:Object.assign({},COM,{prefix:'PRE',gst_def:'5'})};
const bsStore=ty=>{db.billset=db.billset||{};const B=db.billset;
 if(!B.S&&!B.T){const o={v:B.v||{},show:B.show||{},hsn:B.hsn||{}};B.S=JSON.parse(JSON.stringify(o));B.T=JSON.parse(JSON.stringify(o));if(o.v.pre_sup)B.S.v.prefix=o.v.pre_sup;if(o.v.pre_tax)B.T.v.prefix=o.v.pre_tax}
 const s=B[ty]=B[ty]||{v:{},show:{},hsn:{}};s.v=s.v||{};s.show=s.show||{};s.hsn=s.hsn||{};return s};
const bsV=(ty,k)=>{const v=bsStore(ty).v;return v[k]!==undefined?v[k]:(BSD[ty][k]!==undefined?BSD[ty][k]:'')};
const bsS=(ty,k)=>bsStore(ty).show[k]!==false;
window.bsVal=(ty,k,v)=>{bsStore(ty).v[k]=v;save()};
window.bsShow=(ty,k,on)=>{bsStore(ty).show[k]=!!on;save()};
window.bsHsn=(ty,n,v)=>{bsStore(ty).hsn[n]=String(v).trim();save()};
window.bsOk=ty=>{save();alert('✔ '+(ty==='T'?'Tax Bill':'Bill of Supply')+' settings saved.')};
window.bsLogo=(ty,inp)=>{const f=inp.files&&inp.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const sc=Math.min(1,360/im.width),c=document.createElement('canvas');c.width=Math.round(im.width*sc);c.height=Math.round(im.height*sc);c.getContext('2d').drawImage(im,0,0,c.width,c.height);bsStore(ty).v.logo=c.toDataURL('image/png');save();render(true)};im.src=r.result};r.readAsDataURL(f)};
const BSF=[['Company on the bill'],['logo','Logo','img','logo'],['co_name','Company Name','t','co_name'],['co_addr','Address','a','co_addr'],['co_gstin','GSTIN','t','co_gstin'],['co_fssai','FSSAI Lic No','t','co_fssai'],['co_phone','Phone','t','co_phone'],['co_email','Email','t','co_email'],
 ['Invoice number'],['prefix','Invoice prefix  (e.g. PR/26-27/0001)','t',''],
 ['Bill details'],['terms','Terms','t','terms'],['due_days','Due Date = Invoice Date + days','n','due'],['pos','Place Of Supply','t','pos'],['','Total Weight (auto)','auto','totwt'],['','Vehicle Number (auto)','auto','veh'],['','Customer GSTIN inside Bill To (auto)','auto','cust_gstin'],['','Ship To block (same as Bill To)','auto','shipto'],
 ['Item table'],['','Column – Total Weight','auto','col_wt'],['','Column – HSN/SAC','auto','col_hsn'],['','Add "BAG OF __ KG" after the item name','auto','item_bag'],['def_hsn','Default HSN/SAC (for items with no HSN below)','t',''],['gst_def','Default GST %  (comes automatically on the Sales screen)','n',''],
 ['Bank details'],['bk_acct','Account Number','t','bk_acct'],['bk_ifsc','IFSC Code','t','bk_ifsc'],['bk_bank','Bank','t','bk_bank'],['bk_branch','Branch','t','bk_branch'],
 ['Totals'],['','Sub Total','auto','sub'],['','Total','auto','total'],['','Balance Due','auto','bal'],
 ['Terms & Conditions and signatures'],['tnc_pay','Payment Terms','a','tnc_pay'],['tnc_jur','Jurisdiction','a','tnc_jur'],['for_txt','"For ..." line','t','for_txt'],['','Receiver Signature','auto','rsign'],['','Authorized Signature','auto','asign']];
const salesItemNames=()=>[...new Set([...(db.items||[]).filter(x=>x.kind==='sales').map(x=>x.name),...(db.sales||[]).flatMap(b=>(b.lines||[]).map(l=>l.item)),...trans().flatMap(t=>LN(t).map(l=>l.item))].filter(Boolean))];
const settingsView=ty=>{
 if(!current||current.role!=='Admin')return '<div class="card">Only Admin can open Bill Settings.</div>';
 const T=ty==='T',nm=T?'Tax Bill (GST)':'Bill of Supply (no GST)';
 const rows=BSF.filter(r=>r[0]!=='gst_def'||T).map(r=>{
  if(r.length===1)return `<tr><th colspan="3" style="background:#f2f0fa;text-align:left">${r[0]}</th></tr>`;
  const [k,l,tp,sk]=r;let inp='';
  if(tp==='t'||tp==='n')inp=`<input ${tp==='n'?'type="number" ':''}value="${esc(bsV(ty,k))}" onchange="bsVal('${ty}','${k}',this.value)" style="width:100%">`;
  else if(tp==='a')inp=`<textarea rows="3" onchange="bsVal('${ty}','${k}',this.value)" style="width:100%">${esc(bsV(ty,k))}</textarea>`;
  else if(tp==='img')inp=(bsV(ty,'logo')?`<img src="${bsV(ty,'logo')}" style="max-height:60px;max-width:180px;display:block;margin-bottom:6px">`:'')+`<input type="file" accept="image/*" onchange="bsLogo('${ty}',this)">`;
  else inp='<span class="muted">automatic</span>';
  return `<tr><td><b>${esc(l)}</b></td><td style="min-width:240px">${inp}</td><td style="text-align:center">${sk?`<input type="checkbox" style="width:auto" ${bsS(ty,sk)?'checked ':''}onchange="bsShow('${ty}','${sk}',this.checked)">`:''}</td></tr>`}).join('');
 const hs=salesItemNames().map(n=>`<tr><td><b>${esc(n)}</b></td><td><input value="${esc(bsStore(ty).hsn[n]||'')}" placeholder="HSN/SAC" data-n="${esc(n)}" onchange="bsHsn('${ty}',this.dataset.n,this.value)" style="width:100%"></td></tr>`).join('');
 const btns=`<div class="actions" style="margin:0 0 12px"><button onclick="bsOk('${ty}')">✔ Save</button><button class="secondary" onclick="bsPreview('${ty}')">👁 Preview</button></div>`;
 return `<div class="pagehead"><h1>${nm} – Settings</h1><span class="pill">Admin only</span></div><div class="card"><p class="muted" style="margin:0 0 10px">These settings are only for the <b>${nm}</b>. Tick <b>Show on bill</b> only for what you want printed. Changes are saved as you type – tap <b>✔ Save</b> when finished.</p>${btns}<div class="tablewrap"><table><tr><th>Field</th><th>Value</th><th style="text-align:center">Show on bill</th></tr>${rows}</table></div><div class="actions" style="margin-top:14px"><button onclick="bsOk('${ty}')">✔ Save</button><button class="secondary" onclick="bsPreview('${ty}')">👁 Preview</button></div></div>`+
  `<div class="card" style="margin-top:14px"><h2 style="margin:0 0 8px">Item HSN/SAC</h2>${hs?`<div class="tablewrap"><table><tr><th>Item</th><th>HSN/SAC</th></tr>${hs}</table></div><div class="actions" style="margin-top:12px"><button onclick="bsOk('${ty}')">✔ Save</button></div>`:'<p class="muted">Sales items appear here after they are used in a Sale Order.</p>'}</div>`};
V['Bill of Supply Settings']=()=>settingsView('S');
V['Tax Bill Settings']=()=>settingsView('T');
V['Bill Settings']=V['Bill of Supply Settings'];
if(!NAV.includes('Bill Settings'))NAV.splice(Math.max(0,NAV.indexOf('Backup & Restore')),0,'Bill Settings');
SUB['Bill Settings']=[['Bill of Supply','Bill of Supply Settings'],['Tax Bill','Tax Bill Settings']];
['Bill Settings','Bill of Supply Settings','Tax Bill Settings'].forEach(p=>{if(ROLE_PAGES.Admin&&!ROLE_PAGES.Admin.includes(p))ROLE_PAGES.Admin.push(p)});

/* ---------- Bill format = the Maharajha "Bill Of Supply" PDF · ONE bill = ONE printout ---------- */
const CSS35="body{margin:0;font:11px/1.4 Arial,sans-serif;color:#222}.bill{border:1px solid #777;display:flex;flex-direction:column;min-height:1000px}.bill table{border-collapse:collapse;width:100%}.hd td{padding:10px 12px;vertical-align:top}.hd .lg{width:125px}.hd .lg img{max-width:115px;max-height:75px}.hd .co b{font-size:14px;display:block;margin-bottom:2px}.hd .tt{text-align:right;width:200px}.hd .tt .t{font-size:22px;color:#111}.hd .tt .inv{font-size:11px;margin-top:6px}.mt{border-top:1px solid #777}.mt td{width:50%;padding:6px 12px;vertical-align:top}.mt td+td{border-left:1px solid #777}.mt .r{display:flex}.mt .r span{width:115px}.mt .r b{flex:1}.bt th{text-align:left;padding:5px 12px;background:#f3f3f3;border-top:1px solid #777;border-bottom:1px solid #777}.bt td{padding:6px 12px;vertical-align:top}.bt th+th,.bt td+td{border-left:1px solid #777}.itw{flex:1;border-bottom:1px solid #777}.it th{padding:5px 7px;text-align:left;border-bottom:1px solid #777;border-left:1px solid #bbb}.it td{padding:5px 7px;border-bottom:1px solid #ccc;border-left:1px solid #bbb;vertical-align:top}.it th:first-child,.it td:first-child{border-left:0}.it .r{text-align:right}.ft td{vertical-align:top;padding:10px 12px;width:50%}.ft td+td{border-left:1px solid #777}.tot div{display:flex;padding:2px 0}.tot div span:first-child{flex:1;text-align:right;padding-right:30px}.tot div span:last-child{width:110px;text-align:right}.tc{padding:8px 12px;border-top:1px solid #777;font-size:10px}.sg{border-top:1px solid #777;padding:10px 12px;min-height:120px;display:flex;flex-direction:column;justify-content:space-between}.sg .fo{text-align:right;font-weight:700}.sg .sl{display:flex;justify-content:space-between;margin-top:60px}.pb{page-break-after:always}";
const dmy=d=>{const m=String(d||'').match(/^(\d{4})-(\d{2})-(\d{2})/);return m?m[3]+'-'+m[2]+'-'+m[1]:(d||'')};
const addDays=(d,n)=>{const x=new Date(d+'T00:00:00');x.setDate(x.getDate()+(+n||0));return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
const m2=n=>(+n||0).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});
const partyOf=nm=>(db.parties||[]).find(p=>p.name===nm&&p.kind==='sales')||(db.parties||[]).find(p=>p.name===nm)||{};
const hsnOf=(item,ty)=>bsStore(ty).hsn[item]||bsV(ty,'def_hsn')||'';
const descOf=(p,ty)=>String(p.item)+((bsS(ty,'item_bag')&&!/\bbag\b/i.test(p.item)&&p.bagKg)?' BAG OF '+n0(p.bagKg)+' KG':'');
const lcalc=p=>{const kg=(+p.bagKg||0)*(+p.bags||0),am=(+p.bags||0)*(+p.rate||0);return{kg,am}};
const billTotals=b=>{let kg=0,sub=0;const gs={};b.pl.forEach(p=>{const c=lcalc(p);kg+=c.kg;sub+=c.am;const g=+p.gst||0;if(g>0)gs[g]=(gs[g]||0)+c.am*g/100});return{kg,sub,gs}};
const billHtml=b=>{
 const tx=b.billType==='Tax Invoice',ty=tx?'T':'S',P=partyOf(b.party),T=billTotals(b),S=k=>bsS(ty,k),V=k=>bsV(ty,k),L=a=>String(a||'').split('\n').map(esc).join('<br>');
 const cc=String(V('co_gstin')).slice(0,2),pc=String(P.gst||'').slice(0,2),intra=!pc||pc===cc;
 const co=(S('co_name')?'<b>'+esc(V('co_name'))+'</b>':'')+(S('co_addr')?L(V('co_addr'))+'<br>':'')+(S('co_gstin')?'GSTIN '+esc(V('co_gstin'))+'<br>':'')+(S('co_fssai')?'FSSAI Lic No '+esc(V('co_fssai'))+'<br>':'')+((S('co_phone')||S('co_email'))?[S('co_phone')?'Phone: '+esc(V('co_phone')):'',S('co_email')?'Email: '+esc(V('co_email')):''].filter(Boolean).join(', '):'');
 const to='<b style="font-size:12px">'+esc(b.party)+'</b><br>'+[P.address,P.city].filter(Boolean).map(L).join(',<br>')+(S('cust_gstin')&&P.gst?'<br>GSTIN '+esc(P.gst):'');
 const row=(l,v)=>'<div class="r"><span>'+l+'</span><b>: '+v+'</b></div>';
 const left=row('Invoice Date',esc(dmy(b.date)))+(S('terms')?row('Terms',esc(V('terms'))):'')+(S('due')?row('Due Date',esc(dmy(addDays(b.date,V('due_days'))))):'');
 const right=(S('pos')?row('Place Of Supply',esc(V('pos'))):'')+(S('totwt')?row('Total Weight',m2(T.kg)):'')+(S('veh')?row('Vehicle Number',esc(b.vehicle)):'');
 const cw=S('col_wt'),ch=S('col_hsn');
 const ths='<th style="width:24px">#</th><th>Item &amp; Description</th>'+(cw?'<th>Total Weight</th>':'')+(ch?'<th>HSN/SAC</th>':'')+'<th class="r">Qty</th><th class="r">Rate</th>'+(tx?'<th class="r">GST %</th>':'')+'<th class="r">Amount</th>';
 const trs=b.pl.map((p,i)=>{const c=lcalc(p);return '<tr><td>'+(i+1)+'</td><td>'+esc(descOf(p,ty))+'</td>'+(cw?'<td>'+m2(c.kg)+'</td>':'')+(ch?'<td>'+esc(hsnOf(p.item,ty))+'</td>':'')+'<td class="r">'+n0(p.bags)+' pcs</td><td class="r">'+m2(p.rate)+'</td>'+(tx?'<td class="r">'+esc(p.gst===''?0:p.gst)+'</td>':'')+'<td class="r">'+m2(c.am)+'</td></tr>'}).join('');
 const tl=(l,v)=>'<div><span>'+l+'</span><span>'+v+'</span></div>';
 let tots=(S('sub')?tl('Sub Total',m2(T.sub)):'');
 if(tx)Object.keys(T.gs).sort((a,b)=>a-b).forEach(g=>{const a=T.gs[g];tots+=intra?tl('CGST '+(g/2)+'%',m2(a/2))+tl('SGST '+(g/2)+'%',m2(a/2)):tl('IGST '+g+'%',m2(a))});
 if(Math.abs(+b.roundoff||0)>=0.005)tots+=tl('Round Off',(b.roundoff<0?'-':'')+m2(Math.abs(b.roundoff)));
 tots+=(S('total')?tl('<b>Total</b>','<b>'+m2(b.amount)+'</b>'):'')+(S('bal')?tl('<b>Balance Due</b>','<b>'+m2(b.amount)+'</b>'):'');
 const bk=[S('bk_acct')&&V('bk_acct')?'<b>Account Number:</b> '+esc(V('bk_acct')):'',S('bk_ifsc')&&V('bk_ifsc')?'<b>IFSC Code:</b> '+esc(V('bk_ifsc')):'',S('bk_bank')&&V('bk_bank')?'<b>Bank:</b> '+esc(V('bk_bank')):'',S('bk_branch')&&V('bk_branch')?'<b>Branch:</b> '+esc(V('bk_branch')):''].filter(Boolean);
 const tc=[S('tnc_pay')?L(V('tnc_pay')):'',S('tnc_jur')?L(V('tnc_jur')):''].filter(Boolean);
 return '<div class="bill"><table class="hd"><tr>'+(S('logo')&&V('logo')?'<td class="lg"><img src="'+V('logo')+'"></td>':'')+'<td class="co">'+co+'</td><td class="tt"><div class="t">'+(tx?'Tax Invoice':'Bill Of Supply')+'</div><div class="inv">Invoice# <b>'+esc(b.invoiceNo)+'</b></div></td></tr></table>'+
  '<table class="mt"><tr><td>'+left+'</td><td>'+right+'</td></tr></table>'+
  '<table class="bt"><tr><th>Bill To</th>'+(S('shipto')?'<th>Ship To</th>':'')+'</tr><tr><td>'+to+'</td>'+(S('shipto')?'<td>'+to+'</td>':'')+'</tr></table>'+
  '<div class="itw"><table class="it"><tr>'+ths+'</tr>'+trs+'</table></div>'+
  '<table class="ft"><tr><td>'+(bk.length?'<b>Bank Details:</b><br>'+bk.join('<br>'):'')+'</td><td class="tot">'+tots+'</td></tr></table>'+
  (tc.length?'<div class="tc"><div style="font-size:11px;margin-bottom:3px">Terms &amp; Conditions</div>'+tc.join('<br>')+'</div>':'')+
  '<div class="sg"><div class="fo">'+(S('for_txt')?esc(V('for_txt')):'&nbsp;')+'</div><div class="sl"><span>'+(S('rsign')?'Receiver Signature':'')+'</span><span>'+(S('asign')?'Authorized Signature':'')+'</span></div></div></div>'};
const billRows=b=>{const tx=b.billType==='Tax Invoice',ty=tx?'T':'S',T=billTotals(b),h=['#','Item & Description',...(bsS(ty,'col_wt')?['Total Weight']:[]),...(bsS(ty,'col_hsn')?['HSN/SAC']:[]),'Qty (pcs)','Rate',...(tx?['GST %']:[]),'Amount'];
 return [[b.billType.toUpperCase(),b.invoiceNo],['Invoice Date',dmy(b.date)],['Customer',b.party],['Vehicle Number',b.vehicle],['Trip Plan No.',b.tripNo],h,...b.pl.map((p,i)=>{const c=lcalc(p);return[i+1,descOf(p,ty),...(bsS(ty,'col_wt')?[c.kg]:[]),...(bsS(ty,'col_hsn')?[hsnOf(p.item,ty)]:[]),+p.bags||0,+p.rate||0,...(tx?[+p.gst||0]:[]),c.am]}),['Sub Total',T.sub],...(tx?Object.keys(T.gs).map(g=>['GST '+g+'%',+T.gs[g].toFixed(2)]):[]),['Round Off',b.roundoff],['Total',b.amount]]};
const sampleBill=ty=>{const tx=ty==='T',pl=[{item:'SAMPLE ITEM',bagKg:50,bags:100,rate:5050,gst:tx?5:''},{item:'SAMPLE ITEM',bagKg:50,bags:420,rate:5300,gst:tx?5:''}];let amt=0;pl.forEach(p=>{const a=p.bags*p.rate;amt+=Math.round(a+(tx?a*5/100:0))});
 return{invoiceNo:bsV(tx?'T':'S','prefix')+'/'+fy(today())+'/0001',billType:tx?'Tax Invoice':'Bill of Supply',date:today(),party:'SAMPLE CUSTOMER',vehicle:'TN00AB0000',tripNo:'TP-00000',pl,roundoff:0,amount:amt}};
window.bsPreview=ty=>window.printDoc('Bill preview',billHtml(sampleBill(ty)),false,CSS35);
const billOf=id=>(db.sales||[]).find(b=>b.id===id);
const fn=(b,e)=>'ERP_'+String(b.invoiceNo).replace(/[\/\\]/g,'-')+'.'+e;
const okBill=id=>{const b=billOf(id);if(!b||!b.pl){alert('Print is available for bills created from this Sales screen.');return null}return b};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
window.slPrint=id=>{const b=okBill(id);if(b)window.printDoc(b.billType+' – '+b.invoiceNo,billHtml(b),false,CSS35)};
window.slPdf=id=>{const b=okBill(id);if(b)window.pdfOr(fn(b,'pdf'),b.billType+' – '+b.invoiceNo,billHtml(b),CSS35,false)};
window.slXls=id=>{const b=okBill(id);if(b)window.saveXlsx(fn(b,'xlsx'),billRows(b))};
const allBills=()=>{const t=cur();const B=t?tripBills(t):[];if(!B.length)alert('Create the bills first.');return B};
window.slPrintAll=()=>{const B=allBills();if(!B.length)return;window.printDoc('Bills – '+ST.trip,B.map((b,i)=>'<div'+(i<B.length-1?' class="pb"':'')+'>'+billHtml(b)+'</div>').join(''),false,CSS35)};
window.slPdfAll=async()=>{const B=allBills();for(const b of B){await window.pdfOr(fn(b,'pdf'),b.billType+' – '+b.invoiceNo,billHtml(b),CSS35,false);await wait(500)}};
window.slXlsAll=async()=>{const B=allBills();for(const b of B){window.saveXlsx(fn(b,'xlsx'),billRows(b));await wait(500)}};

/* ---------- Stock : ① Raw Material (from Purchase)  ② Sales Stock (from Sales) ---------- */
const STK={tab:'raw'};
const SL=()=>(db.stockLog=db.stockLog||[]);
const STY={raw:[['Opening Stock',1],['Other In (+)',1],['Issued to Production',-1],['Other Out (−)',-1]],sales:[['Opening Stock',1],['Production In (+)',1],['Other Out (−)',-1]]};
const stkNames=tab=>{const s=new Set();
 if(tab==='raw'){(db.items||[]).filter(x=>x.kind!=='sales').forEach(x=>s.add(x.name));(db.purchases||[]).forEach(x=>{if(x.item)s.add(x.item)})}
 else{(db.items||[]).filter(x=>x.kind==='sales').forEach(x=>s.add(x.name));(db.sales||[]).forEach(x=>{(x.lines||[]).forEach(l=>l.item&&s.add(l.item));if(!x.lines&&x.item)s.add(x.item)})}
 SL().filter(e=>e.tab===tab).forEach(e=>s.add(e.item));return [...s].filter(Boolean).sort()};
const stkCalc=tab=>{const M={};const g=n=>M[n]=M[n]||{op:0,pur:0,inn:0,sold:0,out:0};
 stkNames(tab).forEach(g);
 if(tab==='raw')(db.purchases||[]).forEach(x=>{const n=+x.net||0;if(x.item&&n>0)g(x.item).pur+=n});
 else(db.sales||[]).forEach(x=>{if(x.approval==='Rejected')return;if(x.lines)x.lines.forEach(l=>{if(l.item)g(l.item).sold+=(+l.qty||0)*(+l.kgs||0)});else if(x.item)g(x.item).sold+=+x.net||+x.weight||0});
 SL().filter(e=>e.tab===tab).forEach(e=>{const m=g(e.item);if(e.type==='Opening Stock')m.op+=e.kg;else if(e.sign>0)m.inn+=e.kg;else m.out+=e.kg});
 return M};
const kgf=n=>(+n||0).toLocaleString('en-IN',{maximumFractionDigits:2});
window.stkTab=t=>{STK.tab=t;render(true)};
window.stkAdd=()=>{const tab=STK.tab,$=i=>(document.getElementById(i)||{}).value||'',item=$('stki').trim(),ty=$('stkt'),d=$('stkd'),note=$('stkn').trim();
 let kg=0,bags=0,bk=0;if(tab==='raw')kg=+$('stkq');else{bags=+$('stkb');bk=+$('stkk');kg=bags*bk}
 if(!item||!d||!(kg>0)){alert(tab==='raw'?'Enter Material, Date and Quantity (KG).':'Enter Item, Date, No. of Bags and KG.');return}
 const sign=(STY[tab].find(x=>x[0]===ty)||[0,1])[1];
 SL().unshift({id:Date.now(),tab,date:d,item,type:ty,sign,kg:+kg.toFixed(2),bags,bagKg:bk,note,by:current.id});audit('Stock entry',tab+' '+item+' '+ty+' '+kg);save();render(true)};
window.stkDel=id=>{if(!['Admin','Manager'].includes(current.role)){alert('Only Manager / Admin can delete a stock entry.');return}if(!confirm('Delete this stock entry?'))return;db.stockLog=SL().filter(e=>e.id!==id);audit('Delete stock entry',String(id));save();render(true)};
V['Stock']=()=>{
 const tab=STK.tab,M=stkCalc(tab),raw=tab==='raw',N=stkNames(tab);
 const tabs='<div class="actions" style="margin:0 0 12px"><button class="'+(raw?'':'secondary')+'" onclick="stkTab(\'raw\')">🌾 Raw Material Stock (Purchase)</button><button class="'+(raw?'secondary':'')+'" onclick="stkTab(\'sales\')">📦 Sales Stock (Sales)</button></div>';
 const rows=N.map(n=>{const m=M[n],bal=m.op+m.pur+m.inn-m.sold-m.out;return '<tr><td><b>'+esc(n)+'</b></td><td style="text-align:right">'+kgf(m.op)+'</td><td style="text-align:right">'+kgf(raw?m.pur:m.inn)+'</td>'+(raw?'<td style="text-align:right">'+kgf(m.inn)+'</td>':'<td style="text-align:right">'+kgf(m.sold)+'</td>')+'<td style="text-align:right">'+kgf(m.out)+'</td><td style="text-align:right;color:'+(bal<0?'#b42318':'#341857')+'"><b>'+kgf(bal)+'</b></td><td style="text-align:right"><b>'+kgf(bal/1000)+'</b></td></tr>'}).join('');
 const hd=raw?['Material','Opening KG','Purchased KG','Other In KG','Issued / Out KG','Balance KG','Balance Tons']:['Item','Opening KG','Production In KG','Sold KG','Other Out KG','Balance KG','Balance Tons'];
 const sum='<div class="card" style="margin-bottom:14px"><h2 style="margin:0 0 8px">'+(raw?'Raw Material Stock':'Sales Stock')+'</h2><p class="muted" style="margin:0 0 8px">'+(raw?'Purchased = net weight of weighed Purchase bills. Issued / Out = material used in production or taken out.':'Sold = quantity in the Sales bills you create. Production In = finished goods packed into stock.')+'</p>'+(rows?'<div class="tablewrap"><table><tr>'+hd.map((h,i)=>'<th'+(i?' style="text-align:right"':'')+'>'+h+'</th>').join('')+'</tr>'+rows+'</table></div>':'<p class="muted">No items yet.</p>')+'</div>';
 const dl='<datalist id="dl_stki">'+N.map(n=>'<option value="'+esc(n)+'"></option>').join('')+'</datalist>';
 const qty=raw?field('Quantity (KG) *','<input id="stkq" type="number" step="any">'):field('No. of Bags *','<input id="stkb" type="number" step="any">')+field('KG *','<input id="stkk" type="number" step="any">');
 const form='<div class="card" style="margin-bottom:14px"><h2 style="margin:0 0 8px">➕ Stock Entry</h2><div class="formgrid">'+field('Date *','<input id="stkd" type="date" value="'+today()+'">')+field(raw?'Material *':'Item *','<input id="stki" list="dl_stki" autocomplete="off">'+dl)+field('Type *','<select id="stkt">'+STY[tab].map(x=>'<option>'+x[0]+'</option>').join('')+'</select>')+qty+field('Remarks','<input id="stkn">')+'</div><div class="actions"><button onclick="stkAdd()">Save Stock Entry</button></div></div>';
 const L=SL().filter(e=>e.tab===tab).slice(0,100);
 const log='<div class="card"><h2 style="margin:0 0 8px">Stock Entries</h2>'+(L.length?'<div class="tablewrap"><table><tr><th>Date</th><th>'+(raw?'Material':'Item')+'</th><th>Type</th><th style="text-align:right">KG</th><th>Remarks</th><th></th></tr>'+L.map(e=>'<tr><td>'+esc(dmy(e.date))+'</td><td>'+esc(e.item)+'</td><td>'+esc(e.type)+'</td><td style="text-align:right">'+(e.sign>0?'+':'−')+kgf(e.kg)+(e.bags?' <small class="muted">('+n0(e.bags)+' × '+n0(e.bagKg)+')</small>':'')+'</td><td>'+esc(e.note||'')+'</td><td><button class="secondary" onclick="stkDel('+e.id+')">🗑</button></td></tr>').join('')+'</table></div>':'<p class="muted">No entries yet.</p>')+'</div>';
 return '<div class="pagehead"><h1>Stock</h1></div>'+tabs+sum+form+log};

/* ---------- Print / export of LISTS : From Date and To Date are compulsory ---------- */
window.inDR=(a,k)=>{const d=window.__DR;if(!d)return a;k=k||'date';return a.filter(x=>{const v=String(x[k]||'').slice(0,10);return v>=d.from&&v<=d.to})};
const DRL={from:'',to:''};
window.drAsk=(title,run)=>{
 const old=document.getElementById('drm');if(old)old.remove();
 const o=document.createElement('div');o.id='drm';o.style.cssText='position:fixed;inset:0;background:#0007;z-index:99;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:60px 12px';
 const lab='font-size:11px;font-weight:800;letter-spacing:.5px;margin-bottom:4px;color:#341857';
 o.innerHTML=`<div style="width:min(420px,100%);background:#fff;border-radius:14px;overflow:hidden;box-shadow:0 12px 40px #0004"><div style="background:#341857;color:#fff;padding:14px 18px;font-weight:700">${esc(title)} – select period</div><div style="padding:18px"><div style="${lab}">FROM DATE *</div><input id="dr_from" type="date" value="${esc(DRL.from)}" style="width:100%;box-sizing:border-box;margin-bottom:12px"><div style="${lab}">TO DATE *</div><input id="dr_to" type="date" value="${esc(DRL.to)}" style="width:100%;box-sizing:border-box"><div style="display:flex;justify-content:flex-end;gap:10px;margin-top:16px"><button type="button" class="secondary" id="dr_cx">Cancel</button><button type="button" id="dr_ok">OK</button></div></div></div>`;
 document.body.appendChild(o);
 document.getElementById('dr_cx').onclick=()=>o.remove();
 document.getElementById('dr_ok').onclick=()=>{const f=document.getElementById('dr_from').value,t=document.getElementById('dr_to').value;
  if(!f||!t){alert('From Date and To Date are compulsory.');return}
  if(f>t){alert('From Date cannot be after To Date.');return}
  DRL.from=f;DRL.to=t;o.remove();window.__DR={from:f,to:t};try{run()}finally{window.__DR=null}}};
const DRN={pbListPdf:'Purchase Bills',pbListXls:'Purchase Bills',wbListPdf:'Weigh Bridge',wbListXls:'Weigh Bridge',orListPdf:'Sale Orders',orListXls:'Sale Orders',trListPrint:'Transport Entries',trListPdf:'Transport Entries',trListXls:'Transport Entries',exportCSV:'Reports',exportTable:'Reports'};
Object.keys(DRN).forEach(n=>{const f=window[n];if(typeof f!=='function')return;
 window[n]=function(){const a=arguments;
  if(n==='exportTable'&&!['purchases','sales'].includes(a[0]))return f.apply(this,a);
  drAsk(DRN[n],()=>f.apply(this,a))}});

/* ---------- top menu: no "(1)" counts beside WBF / Purchase ---------- */
const _r36=window.render;
window.render=function(){const r=_r36.apply(this,arguments);document.querySelectorAll('#nav button').forEach(b=>{const t=b.textContent;if(/\(\d+\)/.test(t))b.textContent=t.replace(/\s*\(\d+\)/,'')});return r};

/* ---------- Weigh Bridge ✔ Approve → Sales opens this screen with the Trip Plan No. already filled ---------- */
const _wk=window.wkOk;
window.wkOk=function(id){
 const r=_wk.apply(this,arguments);
 const t=trans().find(x=>x.id===id);
 if(t&&t.weigh){tripEnsure();ST.trip='';ST.sel=null;if(window.prOpenTrip)window.prOpenTrip(t.tripNo);section='Production Entry';render(true);scrollTo(0,0)}
 return r};
})();
