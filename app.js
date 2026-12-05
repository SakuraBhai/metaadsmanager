'use strict';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const IC={logo:'M6 18v-5M12 18V6M18 18v-8',bell:'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4',gauge:'M4 18a9 9 0 1 1 16 0M12 14l4-5',grid:'M3 5h18v14H3zM3 10h18M3 15h18M9 5v14',card:'M3 6h18v12H3zM3 10h18',report:'M5 3h11l3 3v15H5zM9 11h6M9 15h6',help:'M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2M12 18v.01',gear:'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3',chart:'M5 20V10M12 20V4M19 20v-7',pen:'M4 20l1-5L16 4l4 4L9 19z',clock:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2',plus:'M12 5v14M5 12h14',copy:'M8 8h12v12H8zM16 8V4H4v12h4',flask:'M9 3h6M10 3v6L4 20h16L14 9V3',spark:'M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z',cols:'M4 5h16v14H4zM10 5v14M15 5v14',down:'M12 4v11M7 11l5 5 5-5M4 20h16',cal:'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',refresh:'M20 11a8 8 0 1 0-2 6M20 5v6h-6',x:'M6 6l12 12M18 6L6 18',layers:'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',folder:'M3 6h6l2 3h10v10H3z',list:'M4 6h16M4 12h16M4 18h10',check:'M5 12l5 5 9-10'};
Object.assign(IC,{people:'M9 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6M18 14a5 5 0 0 1 3 4v2',mega:'M4 10v5h3l8 4V6l-8 4zM18 10a4 4 0 0 1 0 5M8 15l1 5h2',nodes:'M12 4a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM5 15a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM19 15a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM11 9l-4 6M13 9l4 6',find:'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5',bug:'M8 9h8v6a4 4 0 0 1-8 0zM9 9a3 3 0 0 1 6 0M3 13h5M16 13h5M4 7l4 3M20 7l-4 3M4 20l4-3M20 20l-4-3'});
Object.assign(IC,{acct:'M3 6h18v12H3zM7 10h5v4H7zM16 10h2M16 14h2',right:'M9 5l7 7-7 7'});
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]}"/></svg>`;
const fmt=n=>Math.round(n).toLocaleString('en-IN');
const acct=()=>S.accounts.find(a=>a.id==S.acc);
const money=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:acct().currency}).format(n);
const dm=d=>new Date(d+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
const LV={campaigns:'Campaign',adsets:'Ad set',ads:'Ad'},LVP={campaigns:'Campaigns',adsets:'Ad sets',ads:'Ads'};
const PRE={Today:[0,0],Yesterday:[-1,-1],'Today and yesterday':[-1,0],'Last 7 days':[-7,-1],'Last 14 days':[-14,-1],'Last 30 days':[-30,-1],Maximum:[-365,0]};
const U={page:'campaigns',tab:'campaigns',view:'All ads',q:'',sel:{campaigns:new Set,adsets:new Set,ads:new Set},sort:'created',dir:-1,preset:'Last 30 days',from:'',to:'',brk:'',grp:'',cols:null,w:{},metric:'spend'};
try{Object.assign(U,JSON.parse(localStorage.getItem(KEY+'.ui'))||{})}catch(e){}
if(U.cols&&U.cols.join()=='delivery,actions,attr,results,cpr,budget,spend,imp,reach,ends')U.cols=null;
const saveUI=()=>{try{localStorage.setItem(KEY+'.ui',JSON.stringify({preset:U.preset,from:U.from,to:U.to,brk:U.brk,grp:U.grp,cols:U.cols,w:U.w}))}catch(e){}};
const range=()=>{if(U.preset=='Custom')return{from:U.from,to:U.to};if(U.preset=='This month')return{from:today().slice(0,8)+'01',to:today()};const p=PRE[U.preset]||PRE['Last 30 days'];return{from:addDays(today(),p[0]),to:addDays(today(),p[1])}};
const rangeText=()=>{const r=range();return U.preset=='Maximum'?'Maximum':`${U.preset}: ${dm(r.from)}${r.from==r.to?'':' – '+dm(r.to)}`};
const inAcc=()=>S.campaigns.filter(c=>c.acc==S.acc);
const all=l=>{const c=inAcc();if(l=='campaigns')return c;const a=c.flatMap(x=>setsOf(x.id));return l=='adsets'?a:a.flatMap(x=>adsOf(x.id))};
const drafts=()=>['campaigns','adsets','ads'].flatMap(all).filter(o=>delivery(o)!='Deleted'&&(o.unpub||o.draft));
const div=(a,b)=>b?a/b:null, dash='—';
const resType=o=>OBJ[V(campOf(o)).objective][0];
function log(t){S.history.unshift({t:Date.now(),acc:S.acc,text:t});S.history.length=Math.min(S.history.length,300)}
function budgetOf(o){const l=levelOf(o),c=V(campOf(o));if(l=='ads')return[dash,''];const e=V(o);if(l=='campaigns')return c.mode=='campaign'?[money(c.budget),'Daily']:['Using ad set budget',''];return c.mode=='adset'?[money(e.budget),'Daily']:['Using campaign budget','']}
/* column: label, width, display(o,m) -> [main,sub], sort(o,m), numeric, metric-only */
const COL={
 delivery:['Delivery',170,o=>{const d=delivery(o);return[`<span class="dot ${d=='Active'?'Active':/Prep|review|Sched/.test(d)?'ring2':d=='In draft'?'draft':''}"></span>${d}`,'']},o=>delivery(o)],
 actions:['Actions',170,o=>{const n=o.deleted?0:errorsOf(o).length;return[(n?`<button class="err" data-a="errors" data-id="${o.id}">Ad errors</button> `:'')+(o.draft||o.unpub?'<span class="edt">Unpublished</span>':''),'']},o=>errorsOf(o).length],
 attr:['Attribution setting',150,o=>[esc(V(campOf(o)).attr),'All conversions'],o=>V(campOf(o)).attr],
 results:['Results',160,(o,m,t)=>[m.results?fmt(m.results):dash,t],(o,m)=>m.results,1,1],
 cpr:['Cost per result',160,(o,m,t)=>[m.results?money(m.spend/m.results):dash,'Per '+(t=='Website Subscribe'?t:t=='Website purchases'?'website subscription':t.toLowerCase())],(o,m)=>div(m.spend,m.results)??-1,1,1],
 budget:['Budget',180,o=>budgetOf(o).map(esc),o=>V(o).budget||0,1],
 spend:['Amount spent',130,(o,m)=>[money(m.spend),''],(o,m)=>m.spend,1,1],
 imp:['Impressions',120,(o,m)=>[m.imp?fmt(m.imp):dash,''],(o,m)=>m.imp,1,1],
 reach:['Reach',110,(o,m)=>[m.reach?fmt(m.reach):dash,''],(o,m)=>m.reach,1,1],
 clicks:['Link clicks',110,(o,m)=>[m.clicks?fmt(m.clicks):dash,''],(o,m)=>m.clicks,1,1],
 ctr:['CTR',90,(o,m)=>[m.imp?(m.clicks/m.imp*100).toFixed(2)+'%':dash,''],(o,m)=>div(m.clicks,m.imp)??-1,1,1],
 cpc:['CPC (cost per link click)',150,(o,m)=>[m.clicks?money(m.spend/m.clicks):dash,''],(o,m)=>div(m.spend,m.clicks)??-1,1,1],
 cpm:['CPM',110,(o,m)=>[m.imp?money(m.spend/m.imp*1000):dash,''],(o,m)=>div(m.spend,m.imp)??-1,1,1],
 ends:['Ends',120,o=>{const l=levelOf(o),e=l=='campaigns'?'':V(l=='ads'?parentOf(o):o).end;return[e?dm(e):'Ongoing','']},o=>V(o).end||'9']
};
const CP={Performance:['delivery','actions','attr','results','cpr','budget','spend','clicks','cpc','imp','reach','ends'],Delivery:['delivery','actions','reach','imp','cpm','spend','ends'],Engagement:['delivery','results','cpr','clicks','ctr','cpc','spend']};
const cols=()=>(U.cols||CP.Performance).filter(c=>COL[c]);
const colName=()=>Object.keys(CP).find(k=>CP[k].join()==cols().join())||'Custom';
const W=c=>U.w[c]||(c=='name'?330:COL[c][1]);

function rows(){
  let r=all(U.tab);const sc=U.sel.campaigns,sa=U.sel.adsets;
  if(U.tab!='campaigns'&&sc.size)r=r.filter(o=>sc.has(campOf(o).id));
  if(U.tab=='ads'&&sa.size)r=r.filter(o=>sa.has(o.pid));
  const rg=range();let x=r.map(o=>({o,m:metrics([o],rg),d:delivery(o)}));
  if(U.view=='Actions')x=x.filter(y=>!y.o.deleted&&errorsOf(y.o).length);
  if(U.view=='Had delivery')x=x.filter(y=>y.m.imp);
  if(U.view=='Active ads')x=x.filter(y=>y.d=='Active');
  if(U.view=='Drafts')x=x.filter(y=>y.o.draft||y.o.unpub);
  if(U.view=='Deleted')x=x.filter(y=>y.o.deleted);
  const q=U.q.toLowerCase().split(/\s+/).filter(Boolean);
  if(q.length)x=x.filter(y=>{const h=[V(y.o).name,y.o.id,y.d,V(campOf(y.o)).objective,resType(y.o)].join(' ').toLowerCase();return q.every(w=>h.includes(w))});
  const g=U.sort=='name'?y=>V(y.o).name.toLowerCase():U.sort=='on'?y=>y.o.on?1:0:COL[U.sort]?y=>COL[U.sort][3](y.o,y.m):y=>y.o.created;
  x.sort((a,b)=>{const p=g(a),q=g(b);return(typeof p=='string'?p.localeCompare(q,undefined,{numeric:true}):p-q)*U.dir});
  return x;
}
function breakRows(o,m){
  if(U.brk=='Day')return dailyOf([o],range()).filter(d=>d.imp).map(d=>[dm(d.d),d]).reverse();
  const p=BREAK[U.brk];if(!p||!m.imp)return[];const s=split(m,p);return p.map((x,i)=>[x[0],s[i]]);
}
const cells=(o,m,t)=>cols().map(c=>{const[a,b]=COL[c][2](o,m,t);return`<td class="${COL[c][4]?'num':''}">${a}${b?`<small title="${esc(b)}">${b}</small>`:''}</td>`}).join('');
function tableHTML(){
  const x=rows(),sel=U.sel[U.tab],cs=cols();
  const th=(k,l,c='')=>`<th class="${c} ${U.sort==k?'srt':''}" aria-sort="${U.sort==k?(U.dir>0?'ascending':'descending'):'none'}"><button class="s" data-a="sort" data-k="${k}">${l}<span class="ar">${U.sort==k?(U.dir>0?'↑':'↓'):'↕'}</span></button>${k!='on'?`<span class="rs" data-rs="${k}"></span>`:''}</th>`;
  const row=({o,m})=>{const v=V(o),t=resType(o),dis=o.deleted?'disabled':'';
    return`<tr class="${sel.has(o.id)?'sel':''}"><td class="st c0"><input type="checkbox" data-a="sel" data-id="${o.id}" aria-label="Select ${esc(v.name)}" ${sel.has(o.id)?'checked':''}></td><td class="st c1"><button class="sw" role="switch" aria-checked="${!!o.on&&!o.deleted}" aria-label="On or off: ${esc(v.name)}" data-a="toggle" data-id="${o.id}" ${dis}></button></td><td class="st c2"><button class="nm" title="${esc(v.name)}" data-a="open" data-id="${o.id}">${esc(v.name)}</button><div class="ra"><button data-a="charts" data-id="${o.id}">Charts</button><button data-a="edit" data-id="${o.id}" ${dis}>Edit</button><button data-a="dup" data-id="${o.id}">Duplicate</button></div></td>${cells(o,m,t)}</tr>`+
    (U.brk?breakRows(o,m).map(([n,bm])=>`<tr class="sub"><td class="st c0"></td><td class="st c1"></td><td class="st c2">${n}</td>${cs.map(c=>COL[c][5]?`<td class="num">${COL[c][2](o,bm,t)[0]}</td>`:'<td></td>').join('')}</tr>`).join(''):'')};
  let body='';
  if(U.grp){const g={};for(const y of x){const k=U.grp=='Delivery'?y.d:U.grp=='Objective'?V(campOf(y.o)).objective:resType(y.o);(g[k]=g[k]||[]).push(y)}
    for(const k in g)body+=`<tr class="grp"><td class="st c0"></td><td class="st c1"></td><td class="st c2">${k} (${g[k].length})</td><td colspan="${cs.length}"></td></tr>`+g[k].map(row).join('')}
  else body=x.map(row).join('');
  const tot=x.reduce((t,y)=>add(t,y.m),zero()),types=[...new Set(x.map(y=>resType(y.o)))];
  const foot=cs.map(c=>{if(!COL[c][5])return'<td></td>';if(/results|cpr/.test(c)&&types.length>1)return`<td class="num">${dash}<small>Multiple result types</small></td>`;return`<td class="num">${COL[c][2](null,tot,types[0]||'')[0]}<small>${c=='spend'?'Total spent':c=='reach'?'Sum of daily reach':''}</small></td>`}).join('');
  const w=[46,90,W('name'),...cs.map(W)];
  return`<table class="g" style="width:${w.reduce((a,b)=>a+b)}px"><colgroup>${w.map(n=>`<col style="width:${n}px">`).join('')}</colgroup><thead><tr><th class="st c0"><input type="checkbox" data-a="selall" aria-label="Select all" ${x.length&&x.every(y=>sel.has(y.o.id))?'checked':''}></th>${th('on','Off / On','st c1')}${th('name',LV[U.tab],'st c2')}${cs.map(c=>th(c,COL[c][0])).join('')}</tr></thead><tbody>${body}</tbody>${x.length?`<tfoot><tr><td class="st c0"></td><td class="st c1"></td><td class="st c2">Results from ${x.length} ${(x.length==1?LV:LVP)[U.tab].toLowerCase()}</td>${foot}</tr></tfoot>`:''}</table>${x.length?'':`<div class="empty">Nothing matches.${U.q||U.view!='All ads'?' <button class="btn" data-a="clear">Clear filters</button>':''}</div>`}`;
}
/* Score: share of live ads free of errors, less a deduction for open tips. */
function tips(){
  const t=[],rg={from:addDays(today(),-14),to:today()};
  for(const a of all('ads'))if(!a.deleted&&!parentOf(a).deleted&&!campOf(a).deleted&&campOf(a).on&&adErrors(a).length)t.push([a,'Fix the errors on this ad',adErrors(a).join(' ')]);
  for(const s of all('adsets'))if(delivery(s)=='Active'){if(adsOf(s.id).filter(a=>!a.deleted).length<2)t.push([s,'Add a second ad','One ad leaves nothing to compare against.']);if(V(s).max-V(s).min<10)t.push([s,'Widen the age range','A range under 10 years limits delivery.'])}
  for(const c of all('campaigns'))if(delivery(c)=='Active'){const m=metrics([c],rg);if(m.imp>2000&&m.clicks/m.imp<.01)t.push([c,'Refresh the creative',`CTR is ${(m.clicks/m.imp*100).toFixed(2)}% over 14 days.`])}
  return t;
}
const score=()=>Math.max(0,100-tips().length*7);
function renderTop(){
  const a=acct(),n=drafts().length,s=score();
  $('#top').innerHTML=`<h1>${U.page=='campaigns'?LVP[U.tab]:TITLES[U.page]}</h1><button class="btn acct car" data-a="accts">${avatar(pfOf(a.pf)||a)}<i class="bar1"></i>${ic('acct')}<b>${esc(a.name)} (${a.id})</b></button><button class="score" data-a="score"><span class="ring" style="--p:${s};display:grid"><i style="font-style:normal">${s}</i></span><span class="car">Opportunity score</span></button><div class="grow"></div><span id="upd" class="hide-s" role="status">${upText()}</span><button class="btn sq ${loadMode?'spin':''}" data-a="refresh" aria-label="Refresh" ${loadMode?'disabled':''}>${ic('refresh')}</button><button class="btn ${n?'primary':''}" data-a="review" ${n?'':'disabled'}>Review and publish${n?` (${n})`:''}</button>`;
  const errs=tips().filter(t=>/errors/.test(t[1])).length;
  $('#side').innerHTML=sideHTML(errs);
  $('#rail').innerHTML=[['railcharts','chart','Charts'],['railedit','pen','Edit'],['history','clock','History']].map(x=>`<button data-a="${x[0]}" title="${x[2]}" aria-label="${x[2]}">${ic(x[1])}</button>`).join('');
}
function renderTable(){const w=$('.wrap');if(!w)return;const l=w.scrollLeft,t=w.scrollTop;w.innerHTML=tableHTML();w.scrollLeft=l;w.scrollTop=t;sig=signature();renderTools()}
function renderTools(){const n=U.sel[U.tab].size,d=n?'':'disabled';const e=$('#tools');if(e)e.innerHTML=`<button class="btn create" data-a="create">${ic('plus')}Create</button><button class="btn" data-a="dupsel" ${d}>${ic('copy')}Duplicate</button><button class="btn" data-a="editsel" ${n==1?'':'disabled'}>${ic('pen')}Edit</button><button class="btn" data-a="analyse">${ic('spark')}Analyse</button><button class="btn" data-a="ab" title="Select two items to compare" ${n==2?'':'disabled'}>${ic('flask')}A/B compare</button><button class="btn car" data-a="more" ${d}>More</button><div class="grow"></div><button class="btn car" data-a="cols">${ic('cols')}Columns: ${colName()}</button><button class="btn car" data-a="brk">${ic('list')}${U.brk?'By '+U.brk.toLowerCase():'Breakdown'}</button><button class="btn car" data-a="grp">${ic('layers')}${U.grp||'Grouping'}</button><button class="btn sq" data-a="csv" title="Export CSV" aria-label="Export CSV">${ic('down')}</button>`}
function render(){
  renderTop();const p=$('#page'),ow=$('.wrap'),sc=ow?[ow.scrollLeft,ow.scrollTop]:0;p.className=loadMode?'busy '+loadMode:fresh?'fresh':'';
  if(U.page=='campaigns'){
    const tab=(k,i)=>`<button class="tab ${U.tab==k?'on':''}" data-a="tab" data-k="${k}">${ic(i)}${LVP[k]}${U.sel[k].size?`<span class="chip" data-a="unsel" data-k="${k}" title="Clear selection">${U.sel[k].size} selected ×</span>`:''}</button>`;
    p.innerHTML=`<div class="bar">${['All ads','Actions','Had delivery','Active ads','Drafts','Deleted'].map(v=>`<button class="btn ${U.view==v?'on':''}" data-a="view" data-k="${v}">${v=='All ads'?ic('folder'):''}${v}</button>`).join('')}</div><input class="search" id="q" aria-label="Search" placeholder="Search by name, ID, delivery or objective" value="${esc(U.q)}"><div class="tabs">${tab('campaigns','folder')}${tab('adsets','layers')}${tab('ads','report')}<div class="grow"></div><button class="btn car" data-a="dates">${ic('cal')}${rangeText()}</button></div><div class="card"><div class="bar" id="tools"></div><div class="wrap ${loadMode?'loading '+loadMode:fresh?'fresh':''}"></div></div>`;if(loadMode)$('.card').insertAdjacentHTML('afterbegin','<div class="prog"></div>');
    renderTable();if(sc){$('.wrap').scrollLeft=sc[0];$('.wrap').scrollTop=sc[1]}
  }else if(PAGES[U.page])p.innerHTML=PAGES[U.page]();
  else if(U.page=='overview'){
    const c=inAcc(),r=range(),m=metrics(c,r);
    p.innerHTML=`<div class="bar" style="margin-bottom:12px"><div class="grow"></div><button class="btn car" data-a="dates">${ic('cal')}${rangeText()}</button></div>`+tiles(m)+`<div class="sec">${chart(dailyOf(c,r),U.metric)}</div>`+spendTable(c,r,m);
  }else p.innerHTML=`<div class="sec" style="max-width:640px"><h3>Ad account</h3><label class="f"><span>Name</span><input id="an" maxlength="60" value="${esc(acct().name)}"></label><label class="f"><span>Currency</span><select id="ac">${['INR','USD','EUR','GBP'].map(c=>`<option ${c==acct().currency?'selected':''}>${c}</option>`).join('')}</select></label><button class="btn primary" data-a="saveacct">Save</button></div><div class="sec" style="max-width:640px"><h3>Data</h3><p>Everything is stored in this browser. Nothing is sent anywhere.</p><div class="bar"><button class="btn" data-a="newacct">Add ad account</button><button class="btn danger" data-a="reset">Reset to sample data</button></div></div>`;
}
const MN={spend:['Amount spent',money],imp:['Impressions',fmt],clicks:['Link clicks',fmt],reach:['Reach',fmt]};
const tiles=m=>`<div class="tiles">${Object.keys(MN).map(k=>`<button class="tile ${U.metric==k?'on':''}" data-a="metric" data-k="${k}"><span>${MN[k][0]}</span><b>${MN[k][1](m[k])}</b></button>`).join('')}</div>`;
function chart(d,k){
  if(!d.some(x=>x[k]))return`<div class="empty">No delivery in this date range.</div>`;
  const f=MN[k][1],W=820,H=230,L=76,B=26,mx=Math.max(...d.map(x=>x[k]))*1.1,X=i=>L+(d.length==1?(W-L)/2:i*(W-L-14)/(d.length-1)),Y=v=>8+(H-B-8)*(1-v/mx),st=Math.ceil(d.length/6);
  return`<h3>${MN[k][0]} by day</h3><svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${MN[k][0]} by day">${[0,.5,1].map(q=>`<path d="M${L} ${Y(mx*q)}H${W}" stroke="#e3e8ec"/><text x="${L-8}" y="${Y(mx*q)+4}" text-anchor="end">${f(mx*q)}</text>`).join('')}<path d="M${d.map((x,i)=>X(i)+' '+Y(x[k])).join('L')}" fill="none" stroke="#0a6ebd" stroke-width="2"/>${d.map((x,i)=>`<circle cx="${X(i)}" cy="${Y(x[k])}" r="${d.length>60?1.5:3.5}" fill="#0a6ebd"><title>${dm(x.d)}: ${f(x[k])}</title></circle>${i%st?'':`<text x="${X(i)}" y="${H-6}" text-anchor="middle">${dm(x.d).slice(0,-5)}</text>`}`).join('')}</svg>`;
}
/* Loading states: 'full' hides every cell, 'data' only the metrics. */
let loadMode='',loadT=0,lastUp=Date.now(),fresh=false;
const upText=()=>{if(loadMode)return'Updating…';const m=Math.floor((Date.now()-lastUp)/6e4);return m<1?'Updated just now':`Updated ${m} min ago`};
function load(mode,msg){clearTimeout(loadT);loadMode=mode;render();loadT=setTimeout(()=>{loadMode='';lastUp=Date.now();fresh=true;render();fresh=false;countUp();if(msg)toast(msg)},mode=='full'?750+Math.random()*350:550+Math.random()*350)}
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function countUp(){if(calm())return;document.querySelectorAll('#page [data-a=metric]').forEach(t=>{const b=t.querySelector('b'),k=t.dataset.k,end=b.textContent,v=metrics(inAcc(),range())[k],t0=performance.now();let over=false;/* timers still run when frames are paused */setTimeout(()=>{over=true;b.textContent=end},750);(function step(n){if(over||!b.isConnected)return;const q=Math.min(1,Math.max(0,(n-t0)/600));b.textContent=q==1?end:MN[k][1](v*(1-Math.pow(1-q,3)));if(q<1)requestAnimationFrame(step)})(t0)})}
setInterval(()=>{const u=$('#upd');if(u)u.textContent=upText()},15e3);
/* Overlays */
let lastFocus;
function panel(title,body,foot='',cls='sm',center){if(!$('#overlay').firstChild)lastFocus=document.activeElement;const first=!$('#overlay').firstChild;$('#overlay').innerHTML=`<div class="shade ${center?'c':''} ${first?'in':''}"><div class="panel ${cls}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><header><h2>${esc(title)}</h2><button class="btn sq" data-a="close" aria-label="Close">${ic('x')}</button></header><div class="body">${body}</div>${foot?`<footer>${foot}</footer>`:''}</div></div>`;const f=$('#overlay .body input,#overlay .body button')||$('#overlay [data-a=close]');f&&f.focus()}
function close(){const g=$('#overlay').firstChild;if(g&&!calm()){g.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));g.className=g.className.replace(' in','')+' out';g.inert=true;document.body.append(g);setTimeout(()=>g.remove(),200)}$('#overlay').innerHTML='';ED=null;if(lastFocus&&lastFocus.isConnected)lastFocus.focus()}
function menu(el,html){const r=el.getBoundingClientRect();$('#menu').innerHTML=`<div class="m">${html}</div>`;const m=$('#menu .m');m.style.left=Math.max(8,Math.min(r.left,innerWidth-m.offsetWidth-8))+'px';m.style.top=Math.max(8,Math.min(r.bottom+4,innerHeight-m.offsetHeight-8))+'px'}
const it=(a,k,l,on,dis)=>`<button class="it ${on?'on':''}" data-a="${a}" data-k="${esc(k)}" ${dis?'disabled':''}>${esc(l)}${on?ic('check'):''}</button>`;
function toast(t,undo){const e=document.createElement('div');e.className='toast';e.innerHTML=`<span>${esc(t)}</span>`;if(undo){const b=document.createElement('button');b.textContent='Undo';b.onclick=()=>{undo();e.remove()};e.append(b)}$('#toasts').append(e);setTimeout(()=>e.classList.add('bye'),5750);setTimeout(()=>e.remove(),6000)}
const done=t=>{save();render();if(t)toast(t)};
/* Actions on objects */
function duplicate(o,pid){
  const l=levelOf(o),n={...structuredClone(V(o)),id:uid(),created:Date.now(),unpub:true,on:true};delete n.draft;delete n.deleted;delete n.pub;delete n.stat;
  if(pid)n.pid=pid;else n.name=V(o).name.replace(/ – Copy( \d+)?$/,'')+' – Copy';
  if(!pid){const base=n.name,used=new Set(all(l).map(x=>V(x).name));let i=2;while(used.has(n.name))n.name=base+' '+i++}
  const ch=kids(o).filter(x=>!x.deleted);S[l].push(n);ch.forEach(x=>duplicate(x,n.id));return n;
}
function remove(ids){const os=ids.map(byId).filter(o=>!o.deleted);os.forEach(o=>o.deleted=true);ids.forEach(i=>U.sel[U.tab].delete(i));log(`Deleted ${os.map(o=>V(o).name).join(', ')}`);save();render();toast(`Deleted ${os.length} item${os.length>1?'s':''}`,()=>{os.forEach(o=>delete o.deleted);done()})}
function publish(list){list.forEach(o=>{if(o.draft){Object.assign(o,o.draft);delete o.draft}if(o.unpub){delete o.unpub;if(levelOf(o)=='ads')o.pub=Date.now()}});list.forEach(o=>{for(let p=parentOf(o);p;p=parentOf(p))if(p.unpub){if(p.draft){Object.assign(p,p.draft);delete p.draft}delete p.unpub}});log('Published '+list.map(o=>o.name).join(', '));close();done(`Published ${list.length} change${list.length==1?'':'s'}`)}
/* Editor */
let ED=null;
const F=(k,l,v,x='')=>`<label class="f"><span>${l}</span><input data-f="${k}" value="${esc(v)}" ${x}></label>`;
const Sel=(k,l,v,o)=>`<label class="f"><span>${l}</span><select data-f="${k}">${o.map(x=>{const[a,b]=Array.isArray(x)?x:[x,x];return`<option value="${esc(a)}" ${a==v?'selected':''}>${esc(b)}</option>`}).join('')}</select></label>`;
const CUR=()=>acct().currency;
function formC(v,p=''){return`<div class="sec"><h3>Campaign</h3>${F(p+'name','Name',v.name,'maxlength="120"')}<div class="two">${Sel(p+'objective','Objective',v.objective,Object.keys(OBJ))}${Sel(p+'attr','Attribution setting',v.attr,ATTR)}${Sel(p+'mode','Budget level',v.mode,[['adset','Ad set budget'],['campaign','Campaign budget']])}${F(p+'budget',`Daily campaign budget (${CUR()})`,v.budget,'type="number" min="1" step="any"')}</div></div>`}
function formS(v,p=''){const au=listOf('audiences');return`<div class="sec"><h3>Ad set</h3>${au.length?`<label class="f"><span>Apply a saved audience</span><select data-aud="${p}"><option value="">Choose…</option>${au.map(a=>`<option value="${a.id}">${esc(a.name)}</option>`).join('')}</select></label>`:''}${F(p+'name','Name',v.name,'maxlength="120"')}<div class="two">${F(p+'budget',`Daily ad set budget (${CUR()})`,v.budget,'type="number" min="1" step="any"')}${F(p+'loc','Location',v.loc)}${F(p+'min','Minimum age',v.min,'type="number" min="18" max="65"')}${F(p+'max','Maximum age',v.max,'type="number" min="18" max="65"')}${Sel(p+'gender','Gender',v.gender,['All','Women','Men'])}<span></span>${F(p+'start','Start date',v.start,'type="date"')}${F(p+'end','End date (optional)',v.end,'type="date"')}</div></div>`}
function formA(v,p=''){return`<div class="sec"><h3>Ad</h3>${F(p+'name','Name',v.name,'maxlength="120"')}<label class="f"><span>Primary text</span><textarea rows="3" data-f="${p}text">${esc(v.text)}</textarea></label>${F(p+'headline','Headline',v.headline)}${F(p+'url','Website URL',v.url,'type="url" placeholder="https://"')}${Sel(p+'cta','Button',v.cta,CTAS)}<label class="f"><span>Image</span><input type="file" accept="image/*" data-img="${p}"></label></div>`}
const preview=v=>`<div class="prev"><div class="p"><b>${esc(acct().name)}</b><br><small>Sponsored preview</small></div><div class="p">${esc(v.text)}</div><div class="img" ${v.img?`style="background-image:url(${v.img})"`:''}>${v.img?'':'No image'}</div><div class="ft"><div><small>${esc((()=>{try{return new URL(v.url).hostname}catch(e){return'Add a URL'}})())}</small><br><b>${esc(v.headline||'Headline')}</b></div><span class="btn">${esc(v.cta)}</span></div></div>`;
function edit(o){if(o.deleted)return;const l=levelOf(o),v={...V(o)};ED={o,v,l};
  panel(`Edit ${LV[l].toLowerCase()}`,`<div id="em"></div>`+(l=='ads'?`<div class="edit">${formA(v)}<div id="pv">${preview(v)}</div></div>`:l=='adsets'?formS(v):formC(v)),`${o.draft?'<button class="btn" data-a="discard">Discard draft</button>':''}<button class="btn" data-a="savedraft">Save draft</button><button class="btn primary" data-a="savepub">Publish</button>`,l=='ads'?'':'sm')}
function create(obj){
  if(!obj){panel('Choose a campaign objective',`<div class="obj">${Object.entries(OBJ).map(([k,v])=>`<button data-a="obj" data-k="${k}"><b>${k}</b><small>${v[1]}</small></button>`).join('')}</div>`,'','sm',1);return}
  const D=defs();ED={isNew:true,v:{c_name:`New ${obj.toLowerCase()} campaign`,c_objective:obj,c_attr:D.attr,c_mode:'adset',c_budget:D.budget,s_name:'New ad set',s_budget:D.budget,s_loc:D.loc,s_min:D.min,s_max:D.max,s_gender:'All',s_start:today(),s_end:'',a_name:'New ad',a_text:'',a_headline:'',a_url:'',a_cta:D.cta,a_img:''}};
  const pick=p=>Object.fromEntries(Object.entries(ED.v).filter(([k])=>k.startsWith(p)).map(([k,v])=>[k.slice(2),v]));
  panel('New campaign',`<div id="em"></div><div class="edit"><div>${formC(pick('c_'),'c_')}${formS(pick('s_'),'s_')}${formA(pick('a_'),'a_')}</div><div id="pv">${preview(pick('a_'))}</div></div>`,`<button class="btn" data-a="savedraft">Save draft</button><button class="btn primary" data-a="savepub">Publish</button>`,'');
}
function validate(v,l,p=''){const e=[],g=k=>v[p+k];if(!String(g('name')||'').trim())e.push(`${LV[l]}: enter a name.`);const mode=l=='campaigns'?g('mode'):ED.isNew?v.c_mode:l=='adsets'?V(campOf(ED.o)).mode:'';if((l=='campaigns'&&mode=='campaign'||l=='adsets'&&mode=='adset')&&!(+g('budget')>0))e.push(`${LV[l]}: the budget must be above 0.`);
  if(l=='adsets'){if(!(+g('min')>=18&&+g('max')<=65&&+g('min')<=+g('max')))e.push('Ad set: ages must run from 18 to 65, lowest first.');if(!g('start'))e.push('Ad set: choose a start date.');if(g('end')&&g('end')<g('start'))e.push('Ad set: the end date is before the start date.')}return e}
function commit(pub){
  const v=ED.v,num=o=>{for(const k of['budget','min','max'])if(k in o)o[k]=+o[k];if('name'in o)o.name=String(o.name).trim();return o};
  let e=ED.isNew?[...validate(v,'campaigns','c_'),...validate(v,'adsets','s_'),...validate(v,'ads','a_')]:validate(v,ED.l);
  if(pub)e=e.concat((ED.isNew?adErrors({name:'',url:v.a_url,headline:v.a_headline}):ED.l=='ads'?adErrors(v):[]).map(x=>'Ad: '+x));
  if(e.length){$('#em').innerHTML=`<div class="msg" role="alert">${e.map(esc).join('<br>')}</div>`;$('#overlay .body').scrollTop=0;return}
  if(ED.isNew){const pick=p=>num(Object.fromEntries(Object.entries(v).filter(([k])=>k.startsWith(p)).map(([k,x])=>[k.slice(2),x]))),t=Date.now(),b={on:true,unpub:true,created:t};
    const c={...pick('c_'),...b,id:uid(),acc:S.acc},s={...pick('s_'),...b,id:uid(),pid:c.id},a={...pick('a_'),...b,id:uid(),pid:s.id};S.campaigns.push(c);S.adsets.push(s);S.ads.push(a);U.page='campaigns';U.tab='campaigns';U.view='All ads';U.q='';U.sort='created';U.dir=-1;
    if(pub)return publish([c,s,a]);log('Created draft '+c.name);close();return done('Draft saved')}
  const o=ED.o,d={...(o.draft||{})};for(const k in v)if(!['id','pid','draft','on','stat','created','pub','unpub','deleted','acc'].includes(k)){if(v[k]!=o[k])d[k]=v[k];else delete d[k]}num(d);
  if(Object.keys(d).length)o.draft=d;else delete o.draft;
  if(o.unpub&&o.draft){Object.assign(o,o.draft);delete o.draft}
  if(pub)return publish([o]);log('Edited '+V(o).name);close();done('Draft saved');
}
function chartsFor(os,title){const r=range(),m=metrics(os,r);panel(title,tiles(m)+`<div class="sec">${chart(dailyOf(os,r),U.metric)}</div><p>${rangeText()}</p>`,'','');ED={charts:os,title}}
function compare(){const os=[...U.sel[U.tab]].map(byId),r=range(),m=os.map(o=>metrics([o],r));const R=[['Results',(o,x)=>x.results?fmt(x.results):dash],['Cost per result',(o,x)=>x.results?money(x.spend/x.results):dash],['Amount spent',(o,x)=>money(x.spend)],['Impressions',(o,x)=>fmt(x.imp)],['CTR',(o,x)=>x.imp?(x.clicks/x.imp*100).toFixed(2)+'%':dash]];
  let win='';const same=resType(os[0])==resType(os[1]),c=m.map(x=>div(x.spend,x.results));if(!same)win='These use different result types, so cost per result is not comparable.';else if(c[0]==null||c[1]==null)win='At least one has no results in this range yet.';else win=`${V(os[c[0]<=c[1]?0:1]).name} has the lower cost per result, by ${money(Math.abs(c[0]-c[1]))}. This is a direct comparison, not a significance test.`;
  panel('A/B compare',`<div class="tip">${esc(win)}</div><div class="sec"><table class="p"><thead><tr><th></th>${os.map(o=>`<th class="num">${esc(V(o).name)}</th>`).join('')}</tr></thead><tbody>${R.map(x=>`<tr><th>${x[0]}</th>${os.map((o,i)=>`<td class="num">${x[1](o,m[i])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`)}
function analyse(){const r=range(),os=U.sel[U.tab].size?[...U.sel[U.tab]].map(byId):rows().map(x=>x.o),x=os.map(o=>({o,m:metrics([o],r)})).filter(y=>y.m.spend),t=x.reduce((a,y)=>add(a,y.m),zero()),out=[];
  if(x.length){const a=[...x].sort((p,q)=>q.m.spend-p.m.spend)[0];out.push([`${V(a.o).name} takes ${(a.m.spend/t.spend*100).toFixed(0)}% of spend`,money(a.m.spend)+' of '+money(t.spend)]);const b=[...x].sort((p,q)=>q.m.clicks/q.m.imp-p.m.clicks/p.m.imp)[0];out.push([`${V(b.o).name} has the best CTR`,`${(b.m.clicks/b.m.imp*100).toFixed(2)}%, against ${(t.clicks/t.imp*100).toFixed(2)}% overall`]);const n=x.filter(y=>!y.m.results);if(n.length)out.push([`${n.length} with spend and no results`,n.map(y=>V(y.o).name).join(', ')])}
  panel('Analyse',`<p>${rangeText()}, ${os.length} ${(os.length==1?LV:LVP)[U.tab].toLowerCase()}</p>`+(out.map(y=>`<div class="tip"><b>${esc(y[0])}</b><small>${esc(y[1])}</small></div>`).join('')||'<div class="empty">No delivery to analyse in this date range.</div>'))}
const tipList=t=>t.map(x=>`<div class="tip"><b>${esc(x[1])}</b><small>${LV[levelOf(x[0])]}: ${esc(V(x[0]).name)}. ${esc(x[2])}</small><button class="btn" style="margin-top:8px" data-a="edit" data-id="${x[0].id}">Open</button></div>`).join('')||'<div class="empty">Nothing needs attention.</div>';
const csvCell=s=>{s=String(s).replace(/<[^>]+>/g,'').trim();if(/^[=+@\t]|^-\D/.test(s))s="'"+s;return'"'+s.replace(/"/g,'""')+'"'};
function csv(){const cs=cols(),raw={spend:m=>m.spend.toFixed(2),results:m=>m.results,imp:m=>m.imp,reach:m=>m.reach,clicks:m=>m.clicks,cpr:m=>m.results?(m.spend/m.results).toFixed(2):'',cpc:m=>m.clicks?(m.spend/m.clicks).toFixed(2):'',cpm:m=>m.imp?(m.spend/m.imp*1000).toFixed(2):'',ctr:m=>m.imp?(m.clicks/m.imp*100).toFixed(2):''};
  const L=[['Data source','ID',LV[U.tab],'On',...cs.map(c=>COL[c][0])],...rows().map(({o,m})=>['Demo data',o.id+'​',V(o).name,o.on?'Yes':'No',...cs.map(c=>raw[c]?raw[c](m):c=='actions'?errorsOf(o).length+' errors':COL[c][2](o,m,resType(o))[0])])];
  downloadCSV(L,`demo-${U.tab}-${range().from}-${range().to}.csv`)}
function downloadCSV(L,name){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+L.map(r=>r.map(csvCell).join(',')).join('\r\n')],{type:'text/csv'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1e3);toast('CSV exported')}
const selObjs=()=>[...U.sel[U.tab]].map(byId);
const resetSel=()=>{for(const k in U.sel)U.sel[k].clear()};
const A={...PA,
 page(e){close();U.page=e.dataset.k;load('full')},
 tab(e){U.tab=e.dataset.k;load('full')},unsel(e){U.sel[e.dataset.k].clear();render()},
 view(e){U.view=e.dataset.k;load('data')},clear(){U.view='All ads';U.q='';render()},
 sort(e){const k=e.dataset.k;if(U.sort==k)U.dir*=-1;else{U.sort=k;U.dir=k=='name'?1:-1}renderTable()},
 sel(e){const s=U.sel[U.tab],i=e.dataset.id;s.has(i)?s.delete(i):s.add(i);render()},
 selall(){const s=U.sel[U.tab],x=rows();const f=x.every(y=>s.has(y.o.id));x.forEach(y=>f?s.delete(y.o.id):s.add(y.o.id));render()},
 toggle(e){const o=byId(e.dataset.id);o.on=!o.on;log(`Turned ${o.on?'on':'off'} ${V(o).name}`);save();e.setAttribute('aria-checked',o.on);setTimeout(()=>{if(!loadMode){render();const b=$(`.sw[data-id="${o.id}"]`);b&&b.focus({preventScroll:true})}},220)},
 open(e){const o=byId(e.dataset.id),l=levelOf(o);U.page='campaigns';if(l=='ads')return edit(o);U.sel[l].clear();U.sel[l].add(o.id);U.tab=l=='campaigns'?'adsets':'ads';if(l=='campaigns')U.sel.adsets.clear();U.q='';U.view='All ads';load('full')},
 edit(e){close();edit(byId(e.dataset.id))},editsel(){edit(selObjs()[0])},railedit(){const s=selObjs();U.page=='campaigns'&&s.length==1?edit(s[0]):toast('Select one item to edit')},
 dup(e){const n=duplicate(byId(e.dataset.id));log('Duplicated '+n.name);done('Duplicated as a draft')},
 dupsel(){const n=selObjs().map(o=>duplicate(o));U.sel[U.tab].clear();log('Duplicated '+n.map(x=>x.name).join(', '));done(`Duplicated ${n.length} as drafts`)},
 charts(e){const o=byId(e.dataset.id);chartsFor([o],V(o).name)},
 railcharts(){const s=U.page=='campaigns'?selObjs():[];s.length?chartsFor(s,s.length==1?V(s[0]).name:s.length+' selected'):chartsFor(inAcc(),acct().name)},
 metric(e){U.metric=e.dataset.k;ED&&ED.charts?chartsFor(ED.charts,ED.title):render()},
 errors(e){const o=byId(e.dataset.id);panel('Ad errors',tipList(leafAds(o).filter(a=>!a.deleted&&adErrors(a).length).map(a=>[a,'Fix the errors on this ad',adErrors(a).join(' ')])))},
 create(){create()},obj(e){create(e.dataset.k)},close,savedraft(){commit(false)},savepub(){commit(true)},
 discard(){delete ED.o.draft;close();done('Draft discarded')},
 review(){const d=drafts();panel('Review and publish',`<div class="sec"><table class="p"><tbody>${d.map(o=>{const er=levelOf(o)=='ads'?adErrors(o):[];return`<tr><td><label><input type="checkbox" data-pub="${o.id}" checked> ${esc(V(o).name)}</label>${er.length?`<br><small style="color:var(--red)">${esc(er.join(' '))}</small>`:''}</td><td>${LV[levelOf(o)]}</td><td>${o.unpub?'New':'Edited: '+Object.keys(o.draft).join(', ')}</td></tr>`}).join('')}</tbody></table></div>`,'<button class="btn danger" data-a="discardall">Discard all</button><button class="btn primary" data-a="pubsel">Publish selected</button>')},
 pubsel(){const l=[...document.querySelectorAll('[data-pub]:checked')].map(x=>byId(x.dataset.pub));l.length?publish(l):toast('Select at least one change')},
 discardall(){if(!confirm('Discard every unpublished change in this account? This cannot be undone.'))return;const d=drafts(),kill=new Set(d.filter(o=>o.unpub).flatMap(descend).map(o=>o.id));d.forEach(o=>delete o.draft);for(const k of['campaigns','adsets','ads'])S[k]=S[k].filter(o=>!kill.has(o.id));resetSel();close();done('Drafts discarded')},
 analyse,ab:compare,csv,
 more(e){menu(e,it('mact','on','Turn on')+it('mact','off','Turn off')+it('mact','rename','Rename',0,U.sel[U.tab].size!=1)+'<hr>'+it('mact','del','Delete'))},
 mact(e){const k=e.dataset.k,s=selObjs().filter(o=>!o.deleted);if(!s.length)return toast('The selection is already deleted');if(k=='del')return remove(s.map(o=>o.id));if(k=='rename'){const n=prompt('New name',V(s[0]).name);if(n&&n.trim()){if(s[0].draft)delete s[0].draft.name;s[0].name=n.trim().slice(0,120);log('Renamed to '+s[0].name);done('Renamed')}return}s.forEach(o=>o.on=k=='on');log(`Turned ${k} ${s.map(o=>V(o).name).join(', ')}`);done(`Turned ${k} ${s.length}`)},
 cols(e){menu(e,'<div class="hd">Presets</div>'+Object.keys(CP).map(k=>it('colp',k,k,colName()==k)).join('')+'<hr><div class="hd">Custom</div>'+Object.keys(COL).map(k=>it('colt',k,COL[k][0],cols().includes(k))).join(''))},
 colp(e){U.cols=CP[e.dataset.k];saveUI();renderTable()},
 colt(e){const k=e.dataset.k,c=cols();U.cols=c.includes(k)?c.filter(x=>x!=k):[...c,k];if(!U.cols.length)U.cols=['delivery'];saveUI();renderTable();return'keep'},
 brk(e){menu(e,['','Day','Age','Gender','Placement'].map(k=>it('brkp',k,k||'None',U.brk==k)).join(''))},brkp(e){U.brk=e.dataset.k;saveUI();renderTable()},
 grp(e){menu(e,['','Delivery','Objective','Result type'].map(k=>it('grpp',k,k||'None',U.grp==k)).join(''))},grpp(e){U.grp=e.dataset.k;saveUI();renderTable()},
 dates(e){const r=range();menu(e,[...Object.keys(PRE),'This month'].map(k=>it('datep',k,k,U.preset==k)).join('')+`<hr><div class="hd">Custom</div><div style="padding:6px 10px;display:grid;gap:6px"><input class="in" type="date" id="df" aria-label="From" value="${r.from}"><input class="in" type="date" id="dt" aria-label="To" value="${r.to}"><button class="btn primary" data-a="datec">Apply</button></div>`)},
 datep(e){U.preset=e.dataset.k;saveUI();load('data')},datec(){const f=$('#df').value,t=$('#dt').value;if(!f||!t||f>t){toast('Choose a start date on or before the end date');return'keep'}U.preset='Custom';U.from=f;U.to=t;saveUI();load('data')},
 ...PFA,
 acctp(e){S.acc=e.dataset.k;resetSel();U.q='';U.view='All ads';save();load('full')},
 newacct(){addAccount(acct().pf)},
 saveacct(){const n=$('#an').value.trim();if(!n)return toast('Enter an account name');acct().name=n;acct().currency=$('#ac').value;done('Saved')},
 reset(){if(!confirm('Replace everything with the sample data? This cannot be undone.'))return;S=seed();migrate();resetSel();for(const k in memo)delete memo[k];done('Sample data restored')},
 refresh(){load('data')},
 score(){panel('Opportunity score',`<div class="sec"><b style="font-size:28px">${score()}</b><br>Each open suggestion takes off 7 points.</div>`+tipList(tips()))},
 notif(){panel('Notifications',tipList(tips().filter(t=>/errors/.test(t[1]))))},
 history(){const h=S.history.filter(x=>x.acc==S.acc);panel('Activity history',h.map(x=>`<div class="tip">${esc(x.text)}<small>${new Date(x.t).toLocaleString()}</small></div>`).join('')||'<div class="empty">Changes you make will appear here.</div>')},
 help(){panel('Help',`<div class="sec"><h3>How it works</h3><p>Click a campaign name to see its ad sets, then an ad set name to see its ads. Drag a column edge to resize it.</p><p>New items and edits are saved as drafts until you publish. A published ad moves from Preparing to In review to Active in about 45 seconds. That delivery is simulated.</p><p>Metrics come from sample data. Ads you create start at zero and do not collect results.</p></div><div class="sec"><h3>Shortcuts</h3><p><b>N</b> new campaign<br><b>/</b> search the table<br><b>K</b> search everything<br><b>Esc</b> close</p></div>`)}
};
document.addEventListener('click',e=>{
  const t=e.target.closest('[data-a]'),inMenu=e.target.closest('#menu');
  if(!inMenu)$('#menu').innerHTML='';
  if(!t){if(e.target.classList.contains('shade')&&!(ED&&ED.v))close();return}
  if(t.disabled)return;
  const r=A[t.dataset.a](t);
  if(inMenu&&r!='keep')$('#menu').innerHTML='';
  if(r=='keep'&&t.dataset.a=='colt'){const st=$('#menu .m').scrollTop,b=$('[data-a=cols]');A.cols(b);$('#menu .m').scrollTop=st}
});
function pv(){const p=ED.isNew?'a_':'',v=ED.v,b=$('#pv');if(b)b.innerHTML=preview({text:v[p+'text'],headline:v[p+'headline'],url:v[p+'url'],cta:v[p+'cta'],img:v[p+'img']})}
document.addEventListener('input',e=>{const t=e.target;if(t.id=='q'){U.q=t.value;renderTable()}else if(t.dataset.f&&ED){ED.v[t.dataset.f]=t.value;pv()}});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.img===undefined||!ED||!t.files[0])return;const ed=ED,url=URL.createObjectURL(t.files[0]),im=new Image;im.onload=()=>{const k=Math.min(1,480/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);ed.v[t.dataset.img+'img']=c.toDataURL('image/jpeg',.8);URL.revokeObjectURL(url);if(ED==ed)pv()};im.onerror=()=>toast('That image could not be read');im.src=url});
document.addEventListener('keydown',e=>{if(e.key=='Escape'){if($('#menu').firstChild)$('#menu').innerHTML='';else if($('#overlay').firstChild)close();return}
  if(e.key=='Tab'&&$('#overlay').firstChild){const f=[...document.querySelectorAll('#overlay button:not(:disabled),#overlay input,#overlay select,#overlay textarea')];if(e.shiftKey&&document.activeElement==f[0]){e.preventDefault();f.at(-1).focus()}else if(!e.shiftKey&&document.activeElement==f.at(-1)){e.preventDefault();f[0].focus()}}
  if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.metaKey||e.ctrlKey||e.altKey||$('#overlay').firstChild)return;
  if(e.key=='/'&&$('#q')){e.preventDefault();$('#q').focus()}if(e.key=='k'){e.preventDefault();A.find()}if(e.key=='n'){e.preventDefault();create()}});
document.addEventListener('pointerdown',e=>{const k=e.target.dataset.rs;if(!k)return;e.preventDefault();const x=e.clientX,w=W(k),mv=v=>{U.w[k]=Math.max(80,w+v.clientX-x);renderTable()},up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);saveUI()};addEventListener('pointermove',mv);addEventListener('pointerup',up)});
/* Re-render only when a simulated delivery status has moved on. */
let sig='';const signature=()=>U.page=='campaigns'?all(U.tab).map(delivery).join():'';
setInterval(()=>{if(!loadMode&&U.page=='campaigns'&&signature()!=sig&&!$('#menu').firstChild)renderTable()},3000);
save();load('full');
