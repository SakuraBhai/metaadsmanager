'use strict';
/* Left-menu pages. Loaded before app.js; functions run after app.js has set up its helpers. */
const NAV=[['overview','gauge','Account overview','Spend and performance at a glance'],['campaigns','grid','Campaigns','Create and manage campaigns, ad sets and ads'],['reporting','report','Ads reporting','Build tables and charts from your metrics'],['audiences','people','Audiences','Save targeting to reuse in ad sets'],['adsettings','mega','Advertising settings','Defaults for new campaigns'],['billing','card','Billing and payments','Spend, limit and monthly totals'],['events','nodes','Events manager','Event sources and test events'],['tools','list','All tools','Everything in one place']];
const TITLES={...Object.fromEntries(NAV.map(n=>[n[0],n[2]])),settings:'Settings'};
const listOf=k=>(S[k]=S[k]||[]).filter(x=>x.acc==S.acc);
const defs=()=>({budget:500,loc:'India',cta:CTAS[0],attr:ATTR[0],min:18,max:65,...(acct().defaults||{})});
const when=t=>new Date(t).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const RP={level:'Campaign',brk:'None',metric:'spend'};
const opt=(o,v)=>o.map(x=>`<option ${x==v?'selected':''}>${esc(x)}</option>`).join('');
function reportRows(){
  const r=range(),lv={Campaign:'campaigns','Ad set':'adsets',Ad:'ads'}[RP.level];
  return all(lv).flatMap(o=>{const n=V(o).name,m=metrics([o],r);if(!m.imp)return[];
    if(RP.brk=='None')return[[n,'',m,resType(o)]];
    if(RP.brk=='Day')return dailyOf([o],r).filter(d=>d.imp).map(d=>[n,dm(d.d),d,resType(o)]);
    const p=BREAK[RP.brk],s=split(m,p);return p.map((x,i)=>[n,x[0],s[i],resType(o)])});
}
const PAGES={
 reporting(){
  const x=reportRows(),lim=300,shown=x.slice(0,lim);
  return`<div class="bar" style="margin-bottom:12px"><label>Level <select class="in sl" data-rp="level">${opt(['Campaign','Ad set','Ad'],RP.level)}</select></label><label>Breakdown <select class="in sl" data-rp="brk">${opt(['None','Day',...Object.keys(BREAK)],RP.brk)}</select></label><div class="grow"></div><button class="btn car" data-a="dates">${ic('cal')}${rangeText()}</button><button class="btn" data-a="repcsv">${ic('down')}Export</button></div><div class="sec">${chart(dailyOf(inAcc(),range()),'spend')}</div><div class="sec ox"><table class="p"><thead><tr><th>${RP.level}</th>${RP.brk=='None'?'':`<th>${RP.brk}</th>`}<th>Result type</th><th class="num">Results</th><th class="num">Cost per result</th><th class="num">Amount spent</th><th class="num">Impressions</th><th class="num">Link clicks</th><th class="num">CTR</th></tr></thead><tbody>${shown.map(([n,b,m,t])=>`<tr><td>${esc(n)}</td>${RP.brk=='None'?'':`<td>${esc(b)}</td>`}<td>${t}</td><td class="num">${fmt(m.results)}</td><td class="num">${m.results?money(m.spend/m.results):dash}</td><td class="num">${money(m.spend)}</td><td class="num">${fmt(m.imp)}</td><td class="num">${fmt(m.clicks)}</td><td class="num">${m.imp?(m.clicks/m.imp*100).toFixed(2)+'%':dash}</td></tr>`).join('')||'<tr><td colspan="9">No delivery in this date range.</td></tr>'}</tbody></table>${x.length>lim?`<p>Showing ${lim} of ${fmt(x.length)} rows. Export includes all of them.</p>`:''}</div>`},
 audiences(){
  const l=listOf('audiences');
  return`<div class="bar" style="margin-bottom:12px"><button class="btn create" data-a="audnew">${ic('plus')}Create audience</button></div><div class="sec ox"><table class="p"><thead><tr><th>Name</th><th>Location</th><th>Age</th><th>Gender</th><th>Created</th><th></th></tr></thead><tbody>${l.map(a=>`<tr><td><b>${esc(a.name)}</b></td><td>${esc(a.loc)}</td><td>${a.min}–${a.max}</td><td>${a.gender}</td><td>${when(a.created)}</td><td class="num"><button class="btn" data-a="audedit" data-id="${a.id}">Edit</button> <button class="btn danger" data-a="auddel" data-id="${a.id}">Delete</button></td></tr>`).join('')||'<tr><td colspan="6">No saved audiences yet. Create one, then apply it when you edit an ad set.</td></tr>'}</tbody></table></div>`},
 adsettings(){
  const d=defs();
  return`<div class="sec nar"><h3>Defaults for new campaigns</h3><div class="two"><label class="f"><span>Daily budget (${CUR()})</span><input id="dbudget" type="number" min="1" value="${esc(d.budget)}"></label><label class="f"><span>Location</span><input id="dloc" value="${esc(d.loc)}"></label><label class="f"><span>Minimum age</span><input id="dmin" type="number" min="18" max="65" value="${d.min}"></label><label class="f"><span>Maximum age</span><input id="dmax" type="number" min="18" max="65" value="${d.max}"></label><label class="f"><span>Button</span><select id="dcta">${opt(CTAS,d.cta)}</select></label><label class="f"><span>Attribution setting</span><select id="dattr">${opt(ATTR,d.attr)}</select></label></div><button class="btn primary" data-a="savedefs">Save defaults</button></div>`},
 billing(){
  const c=inAcc(),r=range(),m=metrics(c,r),a=acct(),mo=[];
  let y=+today().slice(0,4),q=+today().slice(5,7);
  for(let i=0;i<4;i++){const k=y+'-'+String(q).padStart(2,'0'),last=iso(new Date(y,q,0,12));mo.push([new Date(y,q-1,1).toLocaleDateString('en-GB',{month:'long',year:'numeric'}),metrics(c,{from:k+'-01',to:last>today()?today():last}).spend,i==0]);if(!--q){q=12;y--}}
  const p=a.limit?Math.min(100,mo[0][1]/a.limit*100):0;
  return`<div class="two"><div class="sec"><h3>This month</h3><b class="big">${money(mo[0][1])}</b>${a.limit?`<div class="meter"><i style="width:${p}%;${p>=90?'background:var(--red)':''}"></i></div><p>${p.toFixed(0)}% of your ${money(a.limit)} limit</p>`:'<p>No monthly limit set.</p>'}</div><div class="sec"><h3>Monthly spending limit</h3><label class="f"><span>Amount (${CUR()}), or leave empty for none</span><input id="lim" type="number" min="1" value="${a.limit||''}"></label><button class="btn primary" data-a="savelim">Save limit</button><p>This only warns you here. It takes no payments.</p></div></div><div class="sec"><h3>Monthly totals</h3><table class="p"><tbody>${mo.map(x=>`<tr><td>${x[0]}</td><td>${x[2]?'In progress':'Closed'}</td><td class="num">${money(x[1])}</td></tr>`).join('')}</tbody></table></div><div class="bar" style="margin-bottom:12px"><div class="grow"></div><button class="btn car" data-a="dates">${ic('cal')}${rangeText()}</button></div>${spendTable(c,r,m)}`},
 events(){
  const l=listOf('sources');
  return`<div class="bar" style="margin-bottom:12px"><button class="btn create" data-a="srcnew">${ic('plus')}Add event source</button></div>${l.map(s=>`<div class="sec ox"><div class="bar"><h3 style="margin:0">${esc(s.name)}</h3><small>ID ${s.id}</small><div class="grow"></div><select class="in sl" id="ev${s.id}" aria-label="Event">${opt(['PageView','ViewContent','AddToCart','Lead','Subscribe','Purchase'],'PageView')}</select><button class="btn" data-a="evtest" data-id="${s.id}">Record test event</button><button class="btn danger" data-a="srcdel" data-id="${s.id}">Delete</button></div><table class="p"><thead><tr><th>Event</th><th class="num">Total</th><th>Last recorded</th></tr></thead><tbody>${Object.entries(s.ev).map(([k,e])=>`<tr><td>${k}</td><td class="num">${e.n}</td><td>${when(e.t)}</td></tr>`).join('')||'<tr><td colspan="3">No events recorded yet.</td></tr>'}</tbody></table></div>`).join('')||'<div class="sec empty">No event sources yet.</div>'}<p>Test events are recorded in this browser only.</p>`},
 tools(){return`<div class="tiles wide">${NAV.filter(n=>n[0]!='tools').concat([['settings','gear','Settings','Account name, currency and data']]).map(n=>`<button class="tile tool" data-a="page" data-k="${n[0]}">${ic(n[1])}<span><strong>${n[2]}</strong><small>${n[3]}</small></span></button>`).join('')}</div>`}
};
const spendTable=(c,r,m)=>`<div class="sec ox"><h3>Spend by campaign</h3><table class="p"><thead><tr><th>Campaign</th><th>Delivery</th><th class="num">Amount spent</th><th class="num">Share</th></tr></thead><tbody>${c.map(o=>({o,s:metrics([o],r).spend})).sort((a,b)=>b.s-a.s).map(x=>`<tr><td><button class="nm" data-a="open" data-id="${x.o.id}">${esc(V(x.o).name)}</button></td><td>${delivery(x.o)}</td><td class="num">${money(x.s)}</td><td class="num">${m.spend?(x.s/m.spend*100).toFixed(1):'0.0'}%</td></tr>`).join('')||'<tr><td colspan="4">No campaigns yet.</td></tr>'}</tbody></table></div>`;
function sideHTML(errs){
  const b=(a,k,i,l,x='',on)=>`<button data-a="${a}" data-k="${k}" class="${on?'on':''}" ${on?'aria-current="page"':''} title="${l}" aria-label="${l}">${ic(i)}<span class="lb">${l}</span>${x}</button>`;
  return`<div class="navin"><div class="brand"><img class="mlogo" src="logo.svg" alt=""><span class="lb"><b>Ads Manager</b></span></div>${b('notif','','bell','Notifications',errs?`<span class="badge">${errs}</span>`:'')}<hr>${NAV.map(n=>b('page',n[0],n[1],n[2],'',U.page==n[0])).join('')}<div class="sp"></div><hr><div class="nf">${b('help','','help','Help')}${b('page','settings','gear','Settings','',U.page=='settings')}${b('find','','find','Search')}${b('bug','','bug','Report a problem')}</div></div>`;
}
function findHTML(q){
  const w=q.toLowerCase().split(/\s+/).filter(Boolean),hit=s=>w.every(x=>s.toLowerCase().includes(x));
  const pg=NAV.concat([['settings','gear','Settings']]).filter(n=>hit(n[2])).map(n=>`<button class="it" data-a="page" data-k="${n[0]}">${ic(n[1])}${n[2]}</button>`);
  const it=w.length?['campaigns','adsets','ads'].flatMap(l=>all(l).filter(o=>!o.deleted&&hit(V(o).name+' '+o.id)).slice(0,8).map(o=>`<button class="it" data-a="findopen" data-id="${o.id}">${ic(l=='ads'?'report':l=='adsets'?'layers':'folder')}<span>${esc(V(o).name)} <small style="color:var(--mute)">${LV[l]}</small></span></button>`)):[];
  return`<div class="m" style="position:static;box-shadow:none;border:0;max-width:none;max-height:none">${it.concat(pg).join('')||'<div class="empty">Nothing found.</div>'}</div>`;
}
function audForm(a){ED={aud:a||null,v:{name:'',loc:defs().loc,min:18,max:65,gender:'All',...(a||{})}};const v=ED.v;
  panel(a?'Edit audience':'Create audience',`<div id="em"></div><div class="sec">${F('name','Name',v.name,'maxlength="80"')}<div class="two">${F('loc','Location',v.loc)}${Sel('gender','Gender',v.gender,['All','Women','Men'])}${F('min','Minimum age',v.min,'type="number" min="18" max="65"')}${F('max','Maximum age',v.max,'type="number" min="18" max="65"')}</div></div>`,'<button class="btn primary" data-a="audsave">Save audience</button>')}
const ageBad=(a,b)=>!(a>=18&&b<=65&&a<=b);
const PA={
 audnew(){audForm()},audedit(e){audForm(listOf('audiences').find(a=>a.id==e.dataset.id))},
 audsave(){const v=ED.v,n=v.name.trim(),err=!n?'Enter a name.':ageBad(+v.min,+v.max)?'Ages must run from 18 to 65, lowest first.':'';if(err){$('#em').innerHTML=`<div class="msg" role="alert">${err}</div>`;return}
  const d={name:n,loc:v.loc,min:+v.min,max:+v.max,gender:v.gender};listOf('audiences');if(ED.aud)Object.assign(ED.aud,d);else S.audiences.push({...d,id:uid(),acc:S.acc,created:Date.now()});log('Saved audience '+n);close();done('Audience saved')},
 auddel(e){const l=S.audiences,i=l.findIndex(a=>a.id==e.dataset.id),a=l.splice(i,1)[0];save();render();toast('Audience deleted',()=>{S.audiences.push(a);done()})},
 savedefs(){const d={budget:+$('#dbudget').value,loc:$('#dloc').value.trim(),min:+$('#dmin').value,max:+$('#dmax').value,cta:$('#dcta').value,attr:$('#dattr').value};if(!(d.budget>0))return toast('The budget must be above 0');if(ageBad(d.min,d.max))return toast('Ages must run from 18 to 65, lowest first');acct().defaults=d;log('Changed advertising defaults');done('Defaults saved')},
 savelim(){const s=$('#lim').value,n=+s;if(s&&!(n>0))return toast('The limit must be above 0');if(s)acct().limit=n;else delete acct().limit;log(s?'Set the monthly limit to '+money(n):'Removed the monthly limit');done(s?'Limit saved':'Limit removed')},
 srcnew(){const n=prompt('Event source name');if(!n||!n.trim())return;listOf('sources');S.sources.push({id:uid(),acc:S.acc,name:n.trim().slice(0,60),ev:{}});done('Event source added')},
 evtest(e){const s=S.sources.find(x=>x.id==e.dataset.id),k=$('#ev'+s.id).value,v=s.ev[k]=s.ev[k]||{n:0};v.n++;v.t=Date.now();save();render();$('#ev'+s.id).value=k;toast(k+' recorded')},
 srcdel(e){const i=S.sources.findIndex(x=>x.id==e.dataset.id),s=S.sources.splice(i,1)[0];save();render();toast('Event source deleted',()=>{S.sources.push(s);done()})},
 repcsv(){const L=[['Data source',RP.level,RP.brk,'Result type','Results','Amount spent','Impressions','Link clicks'],...reportRows().map(([n,b,m,t])=>['Demo data',n,b,t,m.results,m.spend.toFixed(2),m.imp,m.clicks])];downloadCSV(L,`demo-report-${range().from}-${range().to}.csv`)},
 find(){panel('Search','<input class="in" id="fq" aria-label="Search everything" placeholder="Search pages, campaigns, ad sets and ads"><div id="fr" style="margin-top:10px">'+findHTML('')+'</div>','','sm',1)},
 findopen(e){close();const o=byId(e.dataset.id);A.open(e);if(levelOf(o)=='ads')return},
 bug(){const l=listOf('notes');panel('Report a problem',`<label class="f"><span>What went wrong?</span><textarea id="bt" rows="4" maxlength="1000"></textarea></label><button class="btn primary" data-a="bugsave">Save note</button><p>Notes stay in this browser. They are not sent to anyone.</p>${l.map(n=>`<div class="tip">${esc(n.text)}<small>${when(n.t)}</small></div>`).join('')}`)},
 bugsave(){const t=$('#bt').value.trim();if(!t)return toast('Describe the problem first');listOf('notes');S.notes.unshift({acc:S.acc,text:t,t:Date.now()});save();PA.bug();toast('Note saved')}
};
document.addEventListener('change',e=>{const t=e.target;
  if(t.dataset.rp){RP[t.dataset.rp]=t.value;load('data')}
  if(t.dataset.aud!==undefined&&t.value&&ED){const a=listOf('audiences').find(x=>x.id==t.value),p=t.dataset.aud;for(const k of['loc','min','max','gender']){ED.v[p+k]=a[k];const f=document.querySelector(`#overlay [data-f="${p+k}"]`);if(f)f.value=a[k]}}});
document.addEventListener('input',e=>{if(e.target.id=='fq')$('#fr').innerHTML=findHTML(e.target.value)});
const sideEl=document.getElementById('side');
sideEl.addEventListener('pointerenter',e=>{if(e.pointerType!='touch')sideEl.classList.add('open')});
sideEl.addEventListener('pointerleave',()=>sideEl.classList.remove('open'));
/* Business portfolios and the account switcher. Accounts without a portfolio sit under "Other assets". */
const SETUP=[['Sample portfolio','SakuraBhai','100200300400501',/^sample p/i],['Rahul portfolio','SakuraBhai1','100200300400502',/^(demo|rahul) p/i],['Karan portfolio','SakuraBhai2','100200300400503',/^karan p/i]];
/* Copy one sample account and its campaigns into saved data. */
function bringIn(id){const f=seed(),a=f.accounts.find(x=>x.id==id),c=f.campaigns.filter(x=>x.acc==id),cs=new Set(c.map(x=>x.id)),st=f.adsets.filter(x=>cs.has(x.pid)),ss=new Set(st.map(x=>x.id));S.accounts.push(a);S.campaigns.push(...c);S.adsets.push(...st);S.ads.push(...f.ads.filter(x=>ss.has(x.pid)));return a}
/* First five campaigns of the main account become high-volume website purchase samples. */
function boost(){
  S.campaigns.filter(c=>c.acc==SETUP[0][2]&&!c.deleted&&!c.unpub).slice(0,5).forEach((c,i)=>{
    const cpc=[8,9.3,10.6,11.9,13][i],st=setsOf(c.id).filter(x=>!x.deleted&&!x.unpub),ads=st.flatMap(x=>adsOf(x.id)).filter(x=>!x.deleted&&!x.unpub);if(!ads.length)return;
    const need=390/.095*(cpc+.5),per=Math.ceil(need/st.length/500)*500;
    delete c.draft;c.objective='Sales';c.on=true;c.budget=Math.ceil(need/500)*500;
    st.forEach(x=>{delete x.draft;x.on=true;x.budget=per;x.end=''});
    ads.forEach(x=>{x.on=true;x.stat={from:addDays(today(),-60),to:'9999-12-31',cpc,camp:c.id,n:ads.length}});
  });
}
/* A different purchase level for each boosted campaign, with budgets to match. */
function volumes(){
  const ids=[...new Set(S.ads.filter(a=>a.stat&&a.stat.cpc).map(a=>a.stat.camp))].filter(i=>S.campaigns.some(c=>c.id==i&&!c.deleted));
  S.campaigns.filter(c=>ids.includes(c.id)).forEach((c,i)=>{
    const buys=[300,400,900,500,650][i%5],st=setsOf(c.id).filter(x=>!x.deleted&&!x.unpub),ads=st.flatMap(x=>adsOf(x.id)).filter(x=>x.stat&&x.stat.cpc);if(!ads.length)return;
    const need=buys*1.08/.095*(ads[0].stat.cpc+.5);
    c.budget=Math.ceil(need/500)*500;st.forEach(x=>x.budget=Math.ceil(need/st.length/500)*500);
    ads.forEach(x=>{x.stat.buys=buys;x.stat.n=ads.length});
  });
}
/* Cost per purchase for each boosted campaign. CPC stays as it was. */
function costs(){
  const on=c=>setsOf(c.id).filter(x=>!x.deleted&&!x.unpub).flatMap(x=>adsOf(x.id)).filter(x=>x.stat&&x.stat.cpc);
  S.campaigns.filter(c=>!c.deleted&&on(c).length).forEach((c,i)=>{
    const ads=on(c),cpr=[22,28,17,35,25][i%5],need=(ads[0].stat.buys||350)*1.08*cpr*1.03,st=setsOf(c.id).filter(x=>!x.deleted&&!x.unpub);
    c.budget=Math.ceil(need/500)*500;st.forEach(x=>x.budget=Math.ceil(need/st.length/500)*500);ads.forEach(x=>x.stat.cpr=cpr);
  });
}
/* Three messaging campaigns, each with 100+ conversations a day. Missing ones are created. */
function chats(){
  const acc=SETUP[0][2],live=c=>setsOf(c.id).some(x=>!x.deleted&&!x.unpub&&adsOf(x.id).some(a=>!a.deleted&&!a.unpub));
  const l=S.campaigns.filter(c=>c.acc==acc&&c.objective=='Engagement'&&!c.deleted&&!c.unpub&&live(c)).slice(0,3);
  for(let i=l.length;i<3;i++){const t=Date.now()-12*DAY,c={id:uid(),acc,name:'Suraj Bhai TG – Live '+[1,2,3][i],on:true,objective:'Engagement',mode:'campaign',budget:500,attr:ATTR[0],created:t},s={id:uid(),pid:c.id,name:'Broad audience',on:true,budget:500,loc:'India',min:18,max:65,gender:'All',start:addDays(today(),-60),end:'',created:t};
    S.campaigns.push(c);S.adsets.push(s);S.ads.push({id:uid(),pid:s.id,name:'Chat with us',on:true,text:'Message us to know more.',headline:'Chat with us',url:'https://example.com/chat',cta:'Contact us',img:'',pub:t,created:t});l.push(c)}
  l.forEach((c,i)=>{
    const buys=[120,180,150][i],cpr=[7,4,5.5][i],st=setsOf(c.id).filter(x=>!x.deleted&&!x.unpub),ads=st.flatMap(x=>adsOf(x.id)).filter(x=>!x.deleted&&!x.unpub),need=buys*1.1*cpr*1.03;
    c.on=true;c.budget=Math.ceil(need/50)*50;st.forEach(x=>{x.on=true;x.end='';if(x.start>today())x.start=today();x.budget=Math.ceil(need/st.length/50)*50});
    ads.forEach(x=>{x.on=true;if(!validUrl(x.url))x.url='https://example.com/chat';x.stat={from:addDays(today(),-60),to:'9999-12-31',cpc:cpr*.6,cpr,buys,camp:c.id,n:ads.length}});
  });
}
/* Four website click campaigns. The result is the click, so cost per result equals CPC. */
function traffic(){
  const acc=SETUP[0][2],names=['Website clicks 1','Website clicks 2','Website clicks 3','Website clicks 4'];
  const live=c=>setsOf(c.id).some(x=>!x.deleted&&!x.unpub&&adsOf(x.id).some(a=>!a.deleted&&!a.unpub));
  const l=S.campaigns.filter(c=>c.acc==acc&&c.objective=='Traffic'&&!c.deleted&&!c.unpub&&live(c)).slice(0,4);
  for(let i=l.length;i<4;i++){const t=Date.now()-(13+i)*DAY,c={id:uid(),acc,name:names[i],on:true,objective:'Traffic',mode:'adset',budget:500,attr:ATTR[0],created:t},s={id:uid(),pid:c.id,name:'Broad audience',on:true,budget:500,loc:'India',min:18,max:65,gender:'All',start:addDays(today(),-60),end:'',created:t};
    S.campaigns.push(c);S.adsets.push(s);S.ads.push({id:uid(),pid:s.id,name:'Visit website',on:true,text:'See the full range on our website.',headline:'Visit our website',url:'https://example.com',cta:'Learn more',img:'',pub:t,created:t});l.push(c)}
  l.forEach((c,i)=>{
    const buys=[600,350,450,250][i],cpr=[3,11,7,18][i],st=setsOf(c.id).filter(x=>!x.deleted&&!x.unpub),ads=st.flatMap(x=>adsOf(x.id)).filter(x=>!x.deleted&&!x.unpub),need=buys*1.1*cpr*1.03;
    c.on=true;c.budget=Math.ceil(need/50)*50;st.forEach(x=>{x.on=true;x.end='';if(x.start>today())x.start=today();x.budget=Math.ceil(need/st.length/50)*50});
    ads.forEach(x=>{x.on=true;if(!validUrl(x.url))x.url='https://example.com';x.stat={from:addDays(today(),-60),to:'9999-12-31',cpc:cpr,cpr,buys,click:true,camp:c.id,n:ads.length}});
  });
}
/* Website Subscribe campaigns: 700-800 a day each, same cost, budgets to match. */
function subs(){
  const on=c=>setsOf(c.id).filter(x=>!x.deleted&&!x.unpub).flatMap(x=>adsOf(x.id)).filter(x=>x.stat&&x.stat.click);
  S.campaigns.filter(c=>!c.deleted&&on(c).length).forEach((c,i)=>{
    const ads=on(c),buys=[700,745,715,730][i%4],need=buys*1.1*ads[0].stat.cpr*1.03,st=setsOf(c.id).filter(x=>!x.deleted&&!x.unpub);
    c.budget=Math.ceil(need/50)*50;st.forEach(x=>x.budget=Math.ceil(need/st.length/50)*50);ads.forEach(x=>{x.stat.buys=buys;x.stat.n=ads.length});
  });
}
/* Person-name campaigns: the four most recent active campaigns in the main account. */
function names(){
  const l=S.campaigns.filter(c=>c.acc==SETUP[0][2]&&delivery(c)=='Active').sort((a,b)=>b.created-a.created).slice(0,4);
  ['Suraj bhai','Bittu bhai','Raju bhai','Golu bhai'].forEach((n,i)=>{if(l[i]){l[i].name=n;if(l[i].draft)delete l[i].draft.name}});
}
function migrate(){
  S.portfolios=S.portfolios||[];if(S.setup>=10)return;
  if(!(S.setup>=2))SETUP.forEach(([pn,an,id,old],i)=>{
    let a=S.accounts.find(x=>x.id==id);
    let p=S.portfolios.find(x=>a&&x.id==a.pf&&old.test(x.name))||S.portfolios.find(x=>old.test(x.name));
    if(!p){p={id:'pf'+uid()+i,name:pn};S.portfolios.push(p)}p.name=pn;
    if(!a)a=bringIn(id);
    a.name=an;a.pf=p.id});
  if(!S.accounts.some(x=>x.id=='100200300400504'))bringIn('100200300400504');
  if(!(S.setup>=4))boost();if(!(S.setup>=5))volumes();if(!(S.setup>=6))costs();if(!(S.setup>=7))chats();if(!(S.setup>=8))traffic();if(!(S.setup>=9))subs();names();S.setup=10;save();
}
migrate();
const pfOf=id=>S.portfolios.find(p=>p.id==id);
const AVC=[['#f9d77e','#7a5600'],['#d3a0dc','#5e2a68'],['#a9d6b4','#1f5a31'],['#a8c9ee','#17477d'],['#f2b3a0','#7d2f17']];
const avatar=x=>{const c=AVC[hash(x.id)%AVC.length];return`<span class="av" style="background:${c[0]};color:${c[1]}">${esc((x.name||'?')[0].toUpperCase())}</span>`};
const acctsIn=id=>S.accounts.filter(a=>id?a.pf==id:!pfOf(a.pf));
const scoreOf=id=>{const k=S.acc;S.acc=id;const v=score();S.acc=k;return v};
const plural=n=>`${n} ad account${n==1?'':'s'}`;
const PK={pf:'',q:'',add:false,gear:false};
function acctRow(a){const on=a.id==S.acc,v=scoreOf(a.id);return`<button class="ar1 ${on?'on':''}" data-a="acctp" data-k="${a.id}" role="radio" aria-checked="${on}"><i class="rad"></i><span class="aic">${ic('acct')}</span><span class="g1"><b>${esc(a.name)}</b><small>Ad account ID: ${esc(a.id)}</small></span><span class="ring" style="--p:${v}" title="Opportunity score ${v}"><i style="font-style:normal">${v}</i></span></button>`}
function pickBody(){
  const q=PK.q.trim().toLowerCase();
  if(q){const l=S.accounts.filter(a=>(a.name+' '+a.id+' '+(pfOf(a.pf)?.name||'')).toLowerCase().includes(q));return`<div class="pkr full"><b>${plural(l.length)} found</b>${l.map(acctRow).join('')}</div>`}
  const p=pfOf(PK.pf),l=acctsIn(p&&p.id),oth=acctsIn('').length;
  const left=S.portfolios.map(x=>{const n=acctsIn(x.id),s=n.some(a=>a.id==S.acc);return`<button class="pf ${p==x?'on':''}" data-a="pkpf" data-k="${x.id}">${avatar(x)}<span class="g1"><b>${esc(x.name)}</b><small>${plural(n.length)}${s?' · 1 selected':''}</small></span>${p==x?ic('right'):''}</button>`}).join('');
  const others=S.accounts.filter(a=>!p||a.pf!=p.id);
  return`<div class="pkl"><div class="pks"><h3>Business portfolios</h3>${left||'<p>None yet.</p>'}<h3>Other assets</h3><button class="pf ${p?'':'on'}" data-a="pkpf" data-k=""><span class="aic">${ic('acct')}</span><b class="g1">${plural(oth)}</b></button></div><div class="pkf"><button class="btn" data-a="pfnew">Create a business portfolio</button></div></div>
  <div class="pkr"><div class="bar"><div class="g1"><b style="font-size:16px">${p?esc(p.name):'Other assets'}</b><small>${p?'Business portfolio':'Accounts outside a portfolio'}</small></div>${p?`<button class="btn sq" data-a="pkgear" aria-label="Portfolio settings" aria-expanded="${PK.gear}">${ic('gear')}</button>`:''}</div>${PK.gear&&p?`<div class="bar sub1"><button class="btn" data-a="pfren">Rename portfolio</button><button class="btn danger" data-a="pfdel" ${l.length?'disabled title="Move its ad accounts out first"':''}>Delete portfolio</button></div>`:''}
  <div class="bar"><b class="g1">${plural(l.length)}</b><button class="btn car" data-a="pkadd" aria-expanded="${PK.add}">${ic('plus')}Add</button></div>${PK.add?`<div class="sub1 col"><button class="it" data-a="pkacct">Create a new ad account</button>${others.map(a=>`<button class="it" data-a="pkmove" data-id="${a.id}">Move “${esc(a.name)}” here</button>`).join('')}</div>`:''}<div role="radiogroup" aria-label="Ad accounts">${l.map(acctRow).join('')||'<p>No ad accounts here yet. Use Add to create or move one.</p>'}</div></div>`;
}
const pickDraw=()=>{const b=$('#pkb');if(b)b.innerHTML=pickBody();return'keep'};
function addAccount(pf){const n=prompt('Ad account name');if(!n||!n.trim())return false;const a={id:uid(),name:n.trim().slice(0,60),currency:acct().currency};if(pf)a.pf=pf;S.accounts.push(a);S.acc=a.id;resetSel();U.page='campaigns';log('Created the ad account '+a.name);save();load('full');toast('Ad account added');return true}
const PFA={
 accts(e){Object.assign(PK,{pf:acct().pf||'',q:'',add:false,gear:false});menu(e,`<div class="pkq">${ic('find')}<input id="pkq" aria-label="Search for an ad account" placeholder="Search for an ad account"></div><div id="pkb">${pickBody()}</div>`);$('#menu .m').classList.add('pick');const r=e.getBoundingClientRect(),m=$('#menu .m');m.style.left=Math.max(8,Math.min(r.left,innerWidth-m.offsetWidth-8))+'px';m.style.top=r.bottom+4+'px';$('#pkq').focus()},
 pkpf(e){Object.assign(PK,{pf:e.dataset.k,add:false,gear:false});return pickDraw()},
 pkadd(){PK.add=!PK.add;return pickDraw()},pkgear(){PK.gear=!PK.gear;return pickDraw()},
 pkacct(){if(!addAccount(PK.pf))return'keep'},
 pkmove(e){const a=S.accounts.find(x=>x.id==e.dataset.id);if(PK.pf)a.pf=PK.pf;else delete a.pf;PK.add=false;save();renderTop();return pickDraw()},
 pfnew(){const n=prompt('Business portfolio name');if(!n||!n.trim())return'keep';const p={id:'pf'+uid(),name:n.trim().slice(0,60)};S.portfolios.push(p);PK.pf=p.id;PK.add=PK.gear=false;save();return pickDraw()},
 pfren(){const p=pfOf(PK.pf),n=prompt('New portfolio name',p.name);if(!n||!n.trim())return'keep';p.name=n.trim().slice(0,60);PK.gear=false;save();renderTop();return pickDraw()},
 pfdel(){const p=pfOf(PK.pf);if(acctsIn(p.id).length||!confirm(`Delete the portfolio “${p.name}”?`))return'keep';S.portfolios=S.portfolios.filter(x=>x!=p);PK.pf='';PK.gear=false;save();return pickDraw()}
};
document.addEventListener('input',e=>{if(e.target.id=='pkq'){PK.q=e.target.value;pickDraw()}});
