/* Sample data, storage, and metric calculations. No network calls anywhere. */
const KEY='adboard.v2', DAY=864e5;
const uid=()=>String(Date.now()).slice(-9)+String(Math.floor(Math.random()*1e6)).padStart(6,'0');
const iso=d=>{d=new Date(d);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const addDays=(s,n)=>{const d=new Date(s+'T12:00');d.setDate(d.getDate()+n);return iso(d)};
const today=()=>iso(Date.now());
const OBJ={Awareness:['Reach','Show ads to people most likely to remember them'],Traffic:['Website Subscribe','Send people to a website or app'],Engagement:['Messaging conversations','Get more messages and interactions'],Leads:['Website leads','Collect leads for your business'],'App promotion':['App installs','Get people to install your app'],Sales:['Website Subscribe','Find people likely to buy']};
const CTAS=['Learn more','Shop now','Sign up','Subscribe','Contact us','Download'];
const ATTR=['7-day click, 1-day view','7-day click','1-day click'];
function hash(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function rnd(s){let t=hash(s)+0x6D2B79F5|0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}
function seed(){
  const s={accounts:[{id:'100200300400501',name:'SakuraBhai',currency:'INR'},{id:'100200300400502',name:'SakuraBhai1',currency:'INR'},{id:'100200300400503',name:'SakuraBhai2',currency:'INR'},{id:'100200300400504',name:'SakuraBhai3',currency:'INR'}],acc:'100200300400501',campaigns:[],adsets:[],ads:[],history:[]};
  const names=[['Suraj Bhai TG – Sana Number Sureshot','Sales',1,600,1],['Rahul Number Sureshot','Sales',1,450,1],['Team Rahul Agent','Leads',1,300,1],['Nifty 50 Sureshot Calls','Sales',1,800,2],['BankNifty VIP Trading','Awareness',0,500,1],['Suraj Bhai TG – Jackpot Trade','Engagement',0,208,1],['Rahul Option Trading','Engagement',0,258,1],['Sana Sureshot – Intraday','Traffic',1,170,2],['Team Rahul – VIP Channel','App promotion',0,900,1],['Broken link test','Sales',1,200,1]];
  s.accounts.forEach((acc,ai)=>names.slice(0,ai?4:10).forEach(([n,o,on,b,k],i)=>{
    const c={id:uid(),acc:acc.id,name:ai?acc.name+' – '+n:n,on:!!on,objective:o,mode:i%3==2?'campaign':'adset',budget:b,attr:ATTR[i%2],created:Date.now()-(i+3)*DAY};s.campaigns.push(c);
    for(let j=0;j<k;j++){const a={id:uid(),pid:c.id,name:j?'Lookalike 2%':'Broad audience',on:true,budget:b,loc:'India',min:18,max:j?45:65,gender:'All',start:addDays(today(),-(40-i*3)),end:'',created:c.created};s.adsets.push(a);
      for(let q=0;q<2;q++)s.ads.push({id:uid(),pid:a.id,name:q?'Carousel – benefits':'Video – offer',on:true,text:'See what is new this week.',headline:n,url:n=='Broken link test'?'':'https://example.com/offer',cta:CTAS[i%6],img:'',pub:c.created,created:c.created,stat:n=='Broken link test'?null:{from:addDays(today(),-(40-i*3)),to:on?today():addDays(today(),-4-i),daily:b/2/k}})}
  }));
  return s;
}
let S;try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!S||!S.accounts)S=seed();
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){window.toast&&toast('Browser storage is full. Remove an image to keep saving.')}}

/* Effective values: published fields overlaid with unpublished edits. */
const V=o=>o&&o.draft?{...o,...o.draft}:o;
const campOf=o=>S.campaigns.find(c=>c.id==(o.pid&&S.adsets.find(a=>a.id==o.pid)?S.adsets.find(a=>a.id==o.pid).pid:o.pid||o.id));
const setsOf=id=>S.adsets.filter(a=>a.pid==id), adsOf=id=>S.ads.filter(a=>a.pid==id);
const levelOf=o=>S.campaigns.includes(o)?'campaigns':S.adsets.includes(o)?'adsets':'ads';
const kids=o=>{const l=levelOf(o);return l=='campaigns'?setsOf(o.id):l=='adsets'?adsOf(o.id):[]};
const leafAds=o=>{const l=levelOf(o);return l=='ads'?[o]:l=='adsets'?adsOf(o.id):setsOf(o.id).flatMap(a=>adsOf(a.id))};
const descend=o=>[o,...kids(o).flatMap(descend)];
const parentOf=o=>o.pid?S.adsets.find(x=>x.id==o.pid)||S.campaigns.find(x=>x.id==o.pid):null;
const byId=id=>S.campaigns.find(x=>x.id==id)||S.adsets.find(x=>x.id==id)||S.ads.find(x=>x.id==id);
const validUrl=u=>{try{return /^https?:$/.test(new URL(u).protocol)}catch(e){return false}};
function adErrors(a){a=V(a);const e=[];if(!validUrl(a.url))e.push('Add a valid website URL.');if(!a.headline)e.push('Add a headline.');return e}
const errorsOf=o=>leafAds(o).filter(a=>!a.deleted).flatMap(a=>adErrors(a).map(e=>V(a).name+': '+e));
function delivery(o){
  if(o.deleted)return'Deleted';if(o.unpub)return'In draft';if(!o.on)return'Off';
  const l=levelOf(o),p=parentOf(o);
  if(p){if(p.deleted)return'Deleted';const g=parentOf(p);if(g&&!g.on)return'Campaign off';if(!p.on)return l=='ads'?'Ad set off':'Campaign off'}
  const st=l=='ads'?p:l=='adsets'?o:null;
  if(st&&st.end&&st.end<today())return'Completed';
  if(st&&st.start>today())return'Scheduled';
  if(l=='ads'){if(!validUrl(o.url)||!o.headline)return'Not delivering';const t=Date.now()-(o.pub||0);return t<15e3?'Preparing':t<45e3?'In review':'Active'}
  const k=kids(o).map(delivery);
  for(const x of['Active','In review','Preparing','Not delivering','Scheduled','Completed','In draft'])if(k.includes(x))return x;
  return k.length?(l=='campaigns'?'Ad sets off':'Ads off'):'No ads';
}
/* Deterministic demo metrics for seeded ads. Ads created here start at zero. */
const memo={};
function dayStat(a,d){
  if(!a.stat||d<a.stat.from||d>a.stat.to||d>today())return null;
  const now=new Date(),part=d==today()?(now.getHours()*60+now.getMinutes()+1)/1440:1;/* today fills up as the day passes */
  const k=a.id+d+(part<1?part:'');if(memo[k])return memo[k];
  if(a.stat.cpc){ /* target-based sample: about stat.buys purchases a day per campaign, CPC near stat.cpc */
    const q=x=>rnd(a.id+d+x),T=a.stat.buys||350,day=T*(1.01+.06*rnd(a.stat.camp+d)),buys=part<1?T*1.005+(day-T*1.005)*part:day;
    const results=Math.round(buys/a.stat.n),spend=Math.round(results*(a.stat.cpr||25)*(.98+.04*q('v'))*100)/100,clicks=a.stat.click?results:Math.round(spend/(a.stat.cpc+q('p')-.5)),imp=Math.round(clicks/(.014+.01*q('c')));
    return memo[k]={spend,imp,reach:Math.round(imp*(.7+.2*q('r'))),clicks,results};
  }
  const r=x=>rnd(a.id+d+x),spend=Math.round(part*a.stat.daily*(.7+.5*r('s'))*100)/100,imp=Math.round(spend/(60+60*r('m'))*1000),clicks=Math.round(imp*(.008+.02*r('c'))),obj=campOf(a).objective;
  const reach=Math.round(imp*(.7+.25*r('r')));
  const results=obj=='Awareness'?reach:obj=='Traffic'?clicks:Math.round(clicks*(.05+.12*r('v')));
  return memo[k]={spend,imp,reach,clicks,results};
}
const zero=()=>({spend:0,imp:0,reach:0,clicks:0,results:0});
const add=(t,x)=>{if(x)for(const k in t)t[k]+=x[k];return t};
function days(r){const o=[];for(let d=r.from;d<=r.to&&o.length<800;d=addDays(d,1))o.push(d);return o}
function metrics(objs,r){const t=zero(),ds=days(r);for(const o of objs)for(const a of leafAds(o))if(a.stat)for(const d of ds)add(t,dayStat(a,d));return t}
const dailyOf=(objs,r)=>{const ads=objs.flatMap(leafAds).filter(a=>a.stat);return days(r).map(d=>({d,...ads.reduce((t,a)=>add(t,dayStat(a,d)),zero())}))};
const BREAK={Age:[['18–24',.31],['25–34',.36],['35–44',.2],['45+',.13]],Gender:[['Women',.47],['Men',.51],['Unknown',.02]],Placement:[['Feed',.48],['Stories',.27],['Reels',.19],['Search',.06]]};
function split(m,parts){const out=parts.map(()=>zero());for(const k in m){let left=m[k];parts.forEach(([,w],i)=>{let v=i==parts.length-1?left:k=='spend'?Math.round(m[k]*w*100)/100:Math.round(m[k]*w);v=Math.max(0,Math.min(v,left));out[i][k]=v;left-=v})}return out}
