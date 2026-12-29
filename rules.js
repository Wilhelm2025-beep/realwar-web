// The rules: map, movement, combat, income, production, supply.  Same tables as the Android version.
'use strict';
let W=640,H=200,N=W*H,WRAP=true;
const DX=[[[0,-1],[1,-1],[1,0],[0,1],[-1,0],[-1,-1]],[[0,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]]];
const COST={0:3,1:3,2:7,3:6,4:9,5:99,7:8,10:3},KIND={0:0,1:1,2:2,3:3,4:4,5:5,6:3,7:4,8:5,9:3,10:4,11:5,12:3,13:4,14:5,15:2,16:7,18:7,20:7,21:7,22:7,26:10,30:10,31:10};
const PACE=[1.5,1.65,1.6,1.85,1.85,1.55,1.85,1.85,1.85,1.7,1.65,1.65,1.65,1.7,1.85,1.5,1.5,1.5,1.5,1.5];
const UNIT=['','歩兵','歩兵（強襲）','自動車化歩兵','騎兵','特殊部隊','装甲車','軽戦車','中戦車','重戦車','超重戦車','野砲','榴弾砲','ロケット砲','自走砲','潜水艦','駆逐艦','巡洋艦','航空母艦','戦艦'];UNIT[35]='トーチカ';UNIT[36]='要塞砲';UNIT[37]='沿岸砲';
const LAND=['平地','海','砂漠','丘陵','山地','高山','','森林','','','市街'];
// loss in attack by ground: infantry, armour, guns (per cent)
const PEN={2:[15,20,20],3:[0,20,10],4:[0,60,40],5:[35,65,55],7:[0,35,30]};
let G=null,terr,pic,near,world=null;
async function unpack(s){const b=Uint8Array.from(atob(s),c=>c.charCodeAt(0));const r=new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate')));return new Uint8Array(await r.arrayBuffer());}
function setMap(w,h,t,p,wrap){W=w;H=h;N=w*h;WRAP=wrap;terr=t;pic=p;near=new Int32Array(N*6);
  for(let i=0;i<N;i++){const x=i%W,y=i/W|0;for(let k=0;k<6;k++){const[a,b]=DX[x&1][k],v=y+b,u=x+a;near[i*6+k]=v<0||v>=H||!wrap&&(u<0||u>=W)?-1:v*W+(u+W)%W;}}}
async function loadBase(){world=[await unpack(RW.base.terrain),await unpack(RW.base.pic)];}
const isSea=i=>terr[i]===1,kind=i=>KIND[terr[i]]??0;
function spec(c,t){return(RW.base.own[c]&&RW.base.own[c][t])||RW.base.units[t]||RW.base.units[1];}   // [arm,min,max,range,hp,defence,move,money,steel,atomic]
function group(t){return t===5||t===9||t===10||t===14?5:t<=4?1:t<=8?2:t<=13?3:t<=19?4:0;}
async function loadScript(s){return new Promise((y,n)=>{const e=document.createElement('script');e.src=s;e.onload=y;e.onerror=n;document.head.append(e);});}
async function newGame(id,country){
  if(!RW.start[id])await loadScript(`data/s${id}.js?v=1229d`);
  const s=RW.start[id],pr=await unpack(s.prov),rb=s.rail?await unpack(s.rail):null;
  if(s.w)setMap(s.w,s.h,await unpack(s.terrain),await unpack(s.pic),false);else setMap(640,200,world[0],world[1],true);
  G={id,sc:s.sc||null,name:s.name,round:1,date:s.date.slice(),me:0,C:s.countries.map((c,i)=>({i,id:c[0],of:s.of[i],name:c[1],camp:c[2],col:[c[3]&255,c[3]>>8&255,c[3]>>16&255],money:c[4],steel:c[5],atomic:c[6],mod:c[7],rate:c[8]>0?Math.min(c[8],3):1,dead:false,loss:0})),
    prov:new Uint16Array(pr.buffer,pr.byteOffset,N),rail:new Uint8Array(N),towns:[],townAt:new Map(),U:new Map(),events:s.events,at:new Array(N).fill(null),log:[]};
  if(rb)for(let i=0;i<N;i++)G.rail[i]=rb[i>>3]>>(7-(i&7))&1;
  s.towns.forEach((t,n)=>{const o={n,p:t[0],k:t[1],name:t[2],c:t[3],fac:t[4],lab:t[5],depot:t[6],air:t[7],mis:t[8]||0,nuk:t[9]||0,aa:0};G.towns.push(o);G.townAt.set(o.p,o);});
  for(const a of s.army)if(a[3]>=0&&!G.at[a[0]])put(a[0],a[1],a[3],a[2]/100,a[4],a[5],a[6]);
  G.me=G.C.findIndex(c=>c.id===country);G.C.forEach(c=>c.start=0);G.towns.forEach(t=>{if(t.c>=0)G.C[t.c].start++;});
  G.C.forEach(c=>{if(!c.start&&!units(c.i).length)c.dead=true;});G.C.forEach((c,i)=>{c.cap=tally(i);c.forts=forts(i);});if(!G.sc)G.C.forEach((c,i)=>{const n=income(i);c.money+=n[0];c.steel+=n[1];c.atomic+=n[2];});events();return G;
}
function put(p,t,c,part=1,name='',gen='',sk=null){const s=spec(G.C[c].id,t),u={p,t,c,max:s[4]||1000,hp:Math.max(1,Math.round((s[4]||1000)*part)),name,gen,sk,mp:0,shot:false,dug:0,cut:0};u.mp=stride(u);G.at[p]=u;return u;}
function units(c){const o=[];for(let i=0;i<N;i++){const u=G.at[i];if(u&&u.c===c)o.push(u);}return o;}
const sp=u=>spec(G.C[u.c].id,u.t);
function stride(u){return u.t>=35?0:Math.round((sp(u)[6]||8)*(PACE[u.t]||1.5)*(G.sc?G.sc.pace/100*.62:1)*(u.sk?1+.02*u.sk[5]:1));}
const owner=i=>{const t=G.towns[G.prov[i]];return t?t.c:-1;};
function hostile(a,b){if(a<0||b<0||a===b)return false;const x=G.C[a],y=G.C[b];if(x.camp===y.camp||x.camp<1||y.camp<1||x.camp>3||y.camp>3)return false;if(G.sc)return true;if(x.sworn||y.sworn){const m=G.C[G.me]&&G.C[G.me].of;if(x.of===m||y.of===m)return true;}
  if(a!==G.me&&b!==G.me&&((x.of===151&&y.of===155)||(x.of===155&&y.of===151))&&(G.date[0]<1945||(G.date[0]===1945&&G.date[1]<8)))return false;
  if(a!==G.me&&b!==G.me&&G.date[0]*100+G.date[1]<194112&&G.id!==13&&(x.of===151)!==(y.of===151)&&!CHINA(x)&&!CHINA(y))return false;return true;}   // before Pearl Harbor Japan fights in China only
const CHINA=c=>c.of===171||c.of===172||c.of>=340&&c.of<350;
const friend=(a,b)=>a===b||(a>=0&&b>=0&&G.C[a].camp===G.C[b].camp&&G.C[a].camp>0);
function stepCost(u,a,b,navy){
  const sa=isSea(a),sb=isSea(b);
  if(navy){if(!sb&&!(G.townAt.has(b)&&G.townAt.get(b).k>30))return -1;return 1;}
  if(sa!==sb)return 12;if(sb)return 1;
  if(G.rail[a]&&G.rail[b]&&friend(u.c,owner(a))&&friend(u.c,owner(b)))return .5;
  const k=kind(b);if(k===5)return -1;return G.townAt.has(b)?3:COST[k]??3;
}
// every tile this unit can reach, with the points left; Map tile -> [left, from]
function reachOf(u,limit=u.mp){
  const navy=u.t>=15&&u.t<=19,R=new Map([[u.p,[limit,-1]]]);if(limit<=0)return R;
  const B=[];const push=(q,l)=>{const k=Math.ceil((limit-l)*2);(B[k]=B[k]||[]).push(q);};push(u.p,limit);
  for(let k=0;k<B.length;k++)for(const a of B[k]||[]){
    const l=R.get(a)[0];if(Math.ceil((limit-l)*2)!==k)continue;
    let zoc=false;if(a!==u.p)for(let j=0;j<6;j++){const n=near[a*6+j];if(n>=0&&G.at[n]&&G.at[n].t<35&&isSea(n)===isSea(a)&&hostile(u.c,G.at[n].c)){zoc=true;break;}}
    if(zoc)continue;                                                       // next to an enemy the march stops
    for(let j=0;j<6;j++){const b=near[a*6+j];if(b<0)continue;const o=G.at[b];if(o&&!friend(u.c,o.c))continue;
      const w=owner(b);if(!isSea(b)&&w>=0&&!friend(u.c,w)&&!hostile(u.c,w))continue;    // neutral ground is closed
      const c=stepCost(u,a,b,navy);if(c<0||l<c)continue;const r=R.get(b);if(r&&r[0]>=l-c)continue;R.set(b,[l-c,a]);push(b,l-c);}
  }
  for(const p of [...R.keys()])if(p!==u.p&&G.at[p])R.delete(p);
  return R;
}
function dist(a,b){const x1=a%W,y1=a/W|0,y2=b/W|0;let dx=Math.abs(b%W-x1);const s=WRAP&&dx>W/2;if(s)dx=W-dx;const q=(x,y)=>y-((x-(x&1))>>1),x2=s?(b%W>x1?b%W-W:b%W+W):b%W;const r1=q(x1,y1),r2=q(x2,y2),d=x2-x1,e=r2-r1;return Math.max(Math.abs(d),Math.abs(e),Math.abs(d+e));}
const rangeOf=u=>Math.max(1,Math.min(2,sp(u)[3]||1)),sail=u=>u.t<15&&isSea(u.p);
function targets(u,from=u.p){if(u.shot||u.t<15&&isSea(from))return[];const o=[],r=rangeOf(u);const s=new Set([from]);let f=[from];for(let k=0;k<r;k++){const n=[];for(const a of f)for(let j=0;j<6;j++){const b=near[a*6+j];if(b>=0&&!s.has(b)){s.add(b);n.push(b);const e=G.at[b];if(e&&hostile(u.c,e.c))o.push(e);}}f=n;}return o;}
function power(a,d,from=a.p){
  const s=sp(a),k=kind(d.p),arm=a.t<=5?0:a.t<=10?1:a.t<=14?2:3,pct=a.hp/a.max*100;let v=(s[1]+s[2])/2*1000/(1000+16*(sp(d)[5]||0))*(.55+.0045*pct);
  if(arm<3&&PEN[k]&&!(G.townAt.has(d.p)))v*=1-PEN[k][arm]/100;
  const t=G.townAt.get(d.p);if(t&&t.k>10&&t.k<20)v*=arm===1?.62:arm===0?.85:.95;                       // houses
  if(arm===1&&d.t<=5&&!t)v*=1.25;if(arm===2&&d.t>=35)v*=1.45;if(arm===1&&d.t>=35)v*=.55;if(arm===3&&d.t<15)v*=.8;if(a.t<15&&d.t>=15&&d.t<=19)v*=.6;
  if(d.dug)v*=.8;if(sail(d))v*=G.sc?.6:1.6;v*=tide(a,d);if(G.sc&&d.c===G.me)v*=.85;if(a.gen)v*=1+.03*Math.min(6,a.sk?a.sk[[0,2,1,3][arm]]:4);if(d.gen)v*=.92;
  let ring=0;for(let j=0;j<6;j++){const n=near[d.p*6+j],e=n>=0&&G.at[n];if(e&&e!==a&&friend(a.c,e.c)&&e.t<35)ring++;}v*=1+Math.min(.3,ring*.06);   // concentric attack
  return v;
}
function strike(a,d){                                                    // returns true when the defender is destroyed
  const hit=(x,y,f)=>{const v=Math.max(1,Math.round(power(x,y)*f*(.9+Math.random()*.2))),l=Math.min(y.hp,v);y.hp-=l;G.C[y.c].loss+=Math.round(l*(y.t<=5?9:3)/1.4);return y.hp<=0;};
  AI.hit=d.p;a.shot=true;a.dug=0;if(a.t>=6&&a.t<=10);else a.mp=0;
  if(hit(a,d,1)){G.at[d.p]=null;return true;}
  if(dist(a.p,d.p)<=rangeOf(d)&&!sail(d)&&!(a.t>=11&&a.t<=13&&dist(a.p,d.p)>1&&rangeOf(d)<2)&&hit(d,a,.55))G.at[a.p]=null;
  return false;
}
function capture(t,c){const o=t.c;if(o===c)return;t.c=c;if(o>=0&&!G.towns.some(x=>x.c===o)){G.C[o].dead=true;G.log.push(G.C[o].name+' 降伏');for(let i=0;i<N;i++)if(G.at[i]&&G.at[i].c===o)G.at[i]=null;}}
function move(u,p,R){const r=R.get(p);if(!r||G.at[p])return false;const path=[];for(let q=p;q>=0;q=R.get(q)?R.get(q)[1]:-1)path.unshift(q);G.at[u.p]=null;u.p=p;u.mp=r[0];u.dug=0;G.at[p]=u;
  for(const q of path){const t=G.townAt.get(q);if(t&&hostile(u.c,t.c)&&u.t<15)capture(t,u.c);}return path;}
// population, industry, ports: how many formations of each arm a country can keep
function means(c){const m={pop:0,ind:0,port:0,great:0};for(const t of G.towns)if(t.c===c){if(t.k>10&&t.k<=15){m.pop+=t.k-10;if(t.k>=14)m.great++;m.ind+=t.fac;}if(t.k>20&&t.k<25)m.ind+=t.k-20;if(t.k>30)m.port+=t.k-30;}return m;}
function limits(c){if(G.sc){const k=G.C[c].cap;return k.map((v,g)=>v?v+1:0);}const m=means(c);return[0,60+Math.floor(m.pop*.8),8+m.ind+(m.pop>>5),8+Math.floor(m.ind*.75)+(m.pop>>4),14+Math.floor(m.port*2.6),5+Math.floor(m.ind/6)+m.great];}
function tally(c){const n=[0,0,0,0,0,0];for(let i=0;i<N;i++){const u=G.at[i];if(u&&u.c===c)n[group(u.t)]++;}return n;}
function income(c){let m=0,g=0,a=0;const B=RW.base.build,by=id=>B.find(b=>b.Id===id)||{ProduceMoney:0,ProduceGear:0,ProduceAtomic:0};for(const t of G.towns)if(t.c===c){let b=null;if(t.k>10&&t.k<=15){b=by(20000+t.k-10);if(t.fac){const f=by(20100+Math.min(4,t.fac));g+=f.ProduceGear;}}else if(t.k>20&&t.k<25)b=by(20100+t.k-20);else if(t.k>30)b=by(20700+t.k-30);if(t.lab)a+=by(20200+t.lab).ProduceAtomic;if(b){m+=b.ProduceMoney;g+=b.ProduceGear;a+=b.ProduceAtomic;}}
  const r=c===G.me?1:Math.min(1.6,G.C[c].rate);return[Math.round(m*r),Math.round(g*r),Math.round(a*r)];}
function choices(t){const o=[];if(t.k>30&&t.k<40){if(t.k>=31)o.push(15,16);if(t.k>=32)o.push(17);if(t.k>=33)o.push(18);if(t.k>=34)o.push(19);return o;}
  if(t.k>20&&t.k<25){o.push(6,7,11);if(t.k>=22)o.push(8,12);if(t.k>=23)o.push(9,13);return o;}if(t.k<11||t.k>15)return o;o.push(1,2);if(t.k>=12)o.push(3);if(t.k>=13)o.push(4);if(t.k>=14)o.push(5);if(t.fac>=1)o.push(6,7,11);if(t.fac>=2)o.push(8,12);if(t.fac>=3)o.push(9,13);if(t.fac>=4)o.push(14);return o;}
function room(t){if(!G.at[t.p])return t.p;for(let j=0;j<6;j++){const n=near[t.p*6+j];if(n>=0&&!G.at[n]&&!G.townAt.has(n)&&isSea(n)===(t.k>30)&&kind(n)!==5&&(t.k>30||owner(n)===t.c))return n;}return -1;}
function canBuy(t,k,L,T){const c=G.C[t.c],s=spec(c.id,k);if(t.used===G.round)return'この都市は今月の生産を終えています';if(c.money<s[7]||c.steel<s[8]||c.atomic<s[9])return'資金か資材が足りません';if(T[group(k)]>=L[group(k)])return'この兵種は上限に達しています';if(room(t)<0)return'置く場所がありません';return'';}
function buy(t,k){const c=G.C[t.c],s=spec(c.id,k),p=room(t);c.money-=s[7];c.steel-=s[8];c.atomic-=s[9];t.used=G.round;const u=put(p,k,t.c,1);u.mp=0;u.shot=true;return u;}
// supply: a way over land of the own side to a town, at most 14 tiles
function supplied(u){if(isSea(u.p)||friend(u.c,owner(u.p)))return true;const s=new Set([u.p]);let f=[u.p];for(let k=0;k<14&&f.length;k++){const n=[];for(const a of f)for(let j=0;j<6;j++){const b=near[a*6+j];if(b<0||s.has(b))continue;s.add(b);const e=G.at[b];if(e&&hostile(u.c,e.c))continue;if(isSea(b)||friend(u.c,owner(b)))return true;n.push(b);}f=n;}return false;}
function endOfTurn(c){for(let i=0;i<N;i++){const u=G.at[i];if(!u||u.c!==c)continue;const rest=!u.shot&&u.mp===stride(u);
    if(supplied(u)){u.cut=0;const t=G.towns[G.prov[i]];if(rest&&t&&friend(c,t.c))u.hp=Math.min(u.max,u.hp+Math.round(u.max*(dist(i,t.p)<=1?.08+.03*t.depot:.05)));}else if(++u.cut>=2){u.hp-=Math.round(u.max*.14);if(u.hp<=0){G.at[i]=null;continue;}}
    if(rest&&u.t<15&&!isSea(i))u.dug=1;}}
function freshen(c){for(let i=0;i<N;i++){const u=G.at[i];if(u&&u.c===c){u.mp=u.cut?Math.ceil(stride(u)/2):stride(u);u.shot=false;}}const[m,g,a]=income(c);G.C[c].money+=m;G.C[c].steel+=g;G.C[c].atomic+=a;}
function events(){for(const[r,c,k]of G.events)if(r===G.round&&G.C[c]&&!G.C[c].sworn&&G.C[c].camp!==k){G.C[c].camp=k;if(!G.C[c].dead)G.log.push(G.C[c].name+(k>=1&&k<=3?' 参戦':' 戦線を離脱'));}}

function canRail(u){if(!u||isSea(u.p)||u.t>=15||u.shot||u.mp<=0)return'';const w=owner(u.p);if(G.rail[u.p])return w===u.c||hostile(u.c,w)?'tear':'';if(w!==u.c||kind(u.p)===5)return'';for(let j=0;j<6;j++){const n=near[u.p*6+j];if(n>=0&&G.rail[n]||n>=0&&G.townAt.has(n))return'lay';}return G.townAt.has(u.p)?'lay':'';}
const RAILCOST=30;
function doRail(u){const m=canRail(u),c=G.C[u.c];if(!m||m==='lay'&&c.steel<RAILCOST)return false;if(m==='lay')c.steel-=RAILCOST;G.rail[u.p]=m==='lay'?1:0;u.mp=m==='lay'?Math.max(0,u.mp-Math.ceil(stride(u)/2)):0;return m;}
function disband(u){const s=sp(u),c=G.C[u.c];c.money+=Math.round(s[7]*.3*u.hp/u.max);c.steel+=Math.round(s[8]*.3*u.hp/u.max);G.at[u.p]=null;}
// save and load: only what differs from the start file
function freeze(){return JSON.stringify({id:G.id,me:G.C[G.me].id,who:G.C[G.me].name,round:G.round,date:G.date,towns:G.towns.map(t=>[t.c,t.used||0,t.flew||0,t.fac,t.lab,t.depot,t.air,t.mis,t.nuk,t.aa,t.fort||0,t.built||0]),C:G.C.map(c=>[c.camp,c.money,c.steel,c.atomic,c.dead?1:0,c.loss,c.sworn?1:0]),U:G.at.filter(u=>u).map(u=>[u.p,u.t,u.c,u.hp,u.name,u.gen,u.mp,u.shot?1:0,u.dug,u.cut,u.sk||0]),rail:[...G.rail.keys()].filter(i=>G.rail[i])});}
async function thaw(s){const o=JSON.parse(s);await newGame(o.id,o.me);G.round=o.round;G.date=o.date;o.towns.forEach((t,i)=>{G.towns[i].c=t[0];G.towns[i].used=t[1];G.towns[i].flew=t[2]||0;if(t.length>3)['fac','lab','depot','air','mis','nuk','aa','fort','built'].forEach((k,j)=>G.towns[i][k]=t[3+j]);});o.C.forEach((c,i)=>{const d=G.C[i];[d.camp,d.money,d.steel,d.atomic]=c;d.dead=!!c[4];d.loss=c[5];d.sworn=!!c[6];});G.at.fill(null);
  for(const a of o.U){const u=put(a[0],a[1],a[2],1,a[4],a[5],a[10]||null);u.hp=a[3];u.mp=a[6];u.shot=!!a[7];u.dug=a[8];u.cut=a[9];}G.rail.fill(0);o.rail.forEach(i=>G.rail[i]=1);G.log=[];return G;}

// The tide of the war: supplies, surprise and experience the tables do not show.  Applies between computer players only, so that history runs
// its course when left alone; against or by the player it counts for a third.  [attacker, defender (0 = all enemies), from, to, factor]
const TIDE=[[125,146,193909,193910,2.8],[155,146,193909,193910,1.6],[125,127,194004,194008,5.5],[125,169,194004,194007,1.6],[125,0,194004,194007,3.2],[125,133,194104,194106,1.8],[125,163,194104,194106,1.9],
  [125,155,194106,194111,2.7],[155,125,194112,194204,1.6],[125,155,194112,194204,.85],[125,155,194205,194210,1.1],[155,0,194211,194305,2.2],[155,0,194306,194405,1.6],[155,0,194406,194509,2.2],[169,168,194212,194305,1.7],[169,125,194210,194305,1.5],[142,0,194211,194509,1.35],[169,0,194406,194509,1.4],[142,125,194406,194509,1.6],
  [151,169,194112,194206,2.4],[151,0,194112,194206,1.6],[142,151,194306,194509,1.7],[155,151,194508,194509,2.4],[151,0,193707,193812,3],[151,0,194404,194412,1.4],[151,0,193901,194111,.35],[151,345,193707,194509,.12],[151,172,194112,194403,.5],[151,0,194207,194403,.85],[125,0,194211,194304,.8],[125,0,194307,194509,.7],[151,0,194412,194509,.6],[168,0,194006,194509,.7]];
function tide(a,d){if(G.sc||G.id===6||G.id===13)return 1;const n=G.date[0]*100+G.date[1],x=G.C[a.c].of,y=G.C[d.c].of;let f=1,e=0;for(const[p,q,s,t,v]of TIDE)if(p===x&&(q===y||!q&&!e)&&n>=s&&n<=t){f=v;e=q;}
  return a.c===G.me||d.c===G.me?1+(f-1)/3:f;}

// scenarios: how many of the marked places the player's side holds, and the grade once it is over (3 decisive, 2 strategic, 1 tactical, 0 defeat)
const held=()=>G.sc.aims.filter(p=>friend(G.me,owner(p))).length;
function verdict(){const s=G.sc,n=held(),all=s.aims.length;let foes=0,mine=0;for(let i=0;i<N;i++){const u=G.at[i];if(u&&hostile(G.me,u.c))foes++;else if(u&&u.c===G.me)mine++;}
  if(!mine)return 0;if(!foes&&(s.kind===1||n===all))return 3;if(s.kind===0&&n===all)return G.round<=s.early?3:2;if(s.kind===1&&!n)return 0;if(G.round>s.rounds)return n===all?3:n>=s.strat?2:n>=s.tac?1:0;return -1;}

// aircraft and missiles start from towns with the right base, one sortie a town each month: [name, range, min, max, money, steel, special, base level, base, what the guns of the defence do against it]
const AIR={f:['戦闘爆撃機',10,322,394,0,120,10,1,'air',1],b:['爆撃機',18,542,614,0,180,16,2,'air',2],s:['戦略爆撃機',36,720,816,0,300,50,3,'air',4],p:['空挺降下',14,0,0,200,100,0,1,'air',3],
  m:['短距離ミサイル',11,600,696,0,130,50,1,'mis',5],i:['中距離ミサイル',44,600,768,0,175,75,1,'mis',5],l:['長距離ミサイル',110,720,912,0,200,100,2,'mis',5],n:['原子爆弾',58,1440,1680,0,600,400,1,'nuk',0],h:['水素爆弾',110,1440,1920,0,600,450,2,'nuk',0]};
const wings=t=>t.k>10&&t.k<20?Object.keys(AIR).filter(k=>AIR[k][7]<=t[AIR[k][8]]):[];
function canFly(t,k){const c=G.C[t.c],a=AIR[k];if(t.flew===G.round)return'この基地は今月の出撃を終えています';if(c.money<a[4]||c.steel<a[5]||c.atomic<a[6])return'資金か資材が足りません';if(k==='p'&&tally(t.c)[5]>=limits(t.c)[5])return'特殊部隊が上限です';return'';}
function airTargets(t,k){const r=AIR[k][1],o=[],x0=t.p%W,y0=t.p/W|0;for(let y=Math.max(0,y0-r);y<=Math.min(H-1,y0+r);y++)for(let d=-r;d<=r;d++){const x=x0+d;if(!WRAP&&(x<0||x>=W))continue;const i=y*W+(x+W)%W;if(dist(t.p,i)>r)continue;const u=G.at[i];
    if(k==='p'){if(!u&&!isSea(i)&&kind(i)<4&&!G.townAt.has(i)&&hostile(t.c,owner(i)))o.push(i);}else if(u&&hostile(t.c,u.c)&&u.t!==15)o.push(i);}return o;}
// guns against aircraft: the strongest town within two tiles of the target
function flak(c,i,j){let g=0;if(j)for(const q of G.towns)if(q.aa&&q.c>=0&&hostile(c,q.c)&&dist(q.p,i)<=2)g=Math.max(g,RW.base.aa[q.aa-1][j]);return g/100;}
function fly(t,k,i){const c=G.C[t.c],a=AIR[k];c.money-=a[4];c.steel-=a[5];c.atomic-=a[6];t.flew=G.round;const gun=flak(t.c,i,a[9]);if(k==='p'){const u=put(i,5,t.c,.7*(1-gun));u.mp=0;u.shot=true;return u;}
  const u=G.at[i],atom=k==='n'||k==='h',rocket=a[8]==='mis',guard=!atom&&!rocket&&G.towns.some(q=>q.air>=3&&hostile(t.c,q.c)&&dist(q.p,i)<=6);
  const hit=(u,f)=>{const i=u.p;let v=(a[2]+a[3])/2*1000/(1000+16*(sp(u)[5]||0))*(.9+Math.random()*.2)*(guard?.65:1)*(1-gun)*f;if(u.t>=35)v*=.55;if(!atom){if(G.townAt.has(i))v*=.75;if(kind(i)===7||kind(i)===4)v*=.75;if(u.dug)v*=.85;}v=Math.min(u.hp,Math.round(v));u.hp-=v;G.C[u.c].loss+=Math.round(v*(u.t<=5?9:3)/1.4);if(u.hp<=0)G.at[i]=null;return v;};
  const v=hit(u,1);if(atom){for(let j=0;j<6;j++){const n=near[i*6+j],w=n>=0&&G.at[n];if(w)hit(w,.85);}const q=G.townAt.get(i);if(q)for(const f of['fac','lab','depot','air','mis','nuk','aa'])q[f]=Math.max(0,q[f]-2);}return[v,u,guard||gun>0];}

// works in a town, one a month: [key, name, type in the table of buildings, highest level]
const WORKS=[['fac','工場',2,4],['lab','研究所',3,3],['depot','補給所',4,4],['air','飛行場',5,3],['mis','ミサイル基地',6,2],['nuk','核兵器工場',7,2],['aa','防空砲',0,4]];
const WHAT={fac:n=>`鉄 +${[0,10,20,25,30][n]}`,lab:n=>`特殊資源 +${[0,10,15,20][n]}`,depot:n=>`補充 ${8+3*n}%`,air:n=>['出撃できない','戦闘爆撃機と空挺部隊','爆撃機も','戦略爆撃機も','戦略爆撃機も'][n],mis:n=>['','中距離まで','長距離も'][n],nuk:n=>['','原子爆弾','水素爆弾も'][n],aa:n=>n?`爆撃の損害 -${RW.base.aa[n-1][2]}%`:'なし'};
function workLimit(t,k){const w=WORKS.find(w=>w[0]===k),y=G.date[0]*100+G.date[1],of=G.C[t.c].of;if(G.sc)return Math.max(t[k],k==='aa'||k==='depot'?2:0);let m=Math.min(w[3],t.k-9);
  if(k==='mis')m=y>=195000?m:y>=194406&&of===125?1:0;if(k==='nuk')m=y>=195000?m:y>=194507&&of===142&&t.k>=14?1:0;if(k==='fac'&&y<194301)m=Math.min(m,3);return Math.max(t[k],m);}
function workCost(k,n){if(k==='aa'){const a=RW.base.aa[n-1];return[a[6],a[7],a[8]];}const b=RW.base.build.find(b=>b.Id===20000+WORKS.find(w=>w[0]===k)[2]*100-100+n);return b?[b.CostMoney,b.CostGear,b.CostAtomic]:[9999,0,0];}
function canWork(t,k){const c=G.C[t.c],n=t[k]+1;if(n>workLimit(t,k))return'これ以上は増強できません';if(t.built===G.round)return'この都市は今月の工事を終えています';const q=workCost(k,n);return c.money<q[0]||c.steel<q[1]||c.atomic<q[2]?'資金か資材が足りません':'';}
function work(t,k){const c=G.C[t.c],q=workCost(k,t[k]+1);c.money-=q[0];c.steel-=q[1];c.atomic-=q[2];t[k]++;t.built=G.round;}

// Declaring war: only the person can do it.  A neutral joins the other side; between allies the weaker of the two leaves the alliance
// (among the Chinese it becomes a third side).  All commands and governments of a state go together.
const lands=k=>G.towns.filter(t=>t.c>=0&&G.C[t.c].of===k).length;
function outcome(i){const x=G.C[G.me],y=G.C[i],a=x.camp,b=y.camp,on=k=>k>=1&&k<=3;if(G.sc||i===G.me||y.dead||x.of===y.of||hostile(G.me,i)||!lands(y.of))return null;
  if(!on(a))return on(b)?{own:true,camp:b===1?2:1}:{own:false,camp:2,both:true};if(!on(b))return{own:false,camp:a===1?2:1};
  const own=lands(x.of)<lands(y.of);return{own,camp:CHINA(x)&&CHINA(y)?a===3?1:3:a===1?2:1,ally:true};}
function declare(i){const o=outcome(i);if(!o)return null;const k=G.C[o.own?G.me:i].of,was=G.C[i].camp;for(const c of G.C){if(c.of===k&&(o.own||c.camp===was)){c.camp=o.camp;c.sworn=true;}else if(o.both&&c.of===G.C[G.me].of){c.camp=1;c.sworn=true;}}return o;}

// forts on own ground, at most five tiles from an own town: one a town every three months
const forts=c=>{let n=0;for(let i=0;i<N;i++){const u=G.at[i];if(u&&u.c===c&&u.t>=35)n++;}return n;};
const fortLimit=c=>{const C=G.C[c];return Math.max(C.forts||0,G.sc?0:6+(means(c).ind>>1))+(G.sc?3:4);};
function fortTown(i,c){let b=null,m=6;for(const t of G.towns)if(t.c===c&&t.k<30){const d=dist(t.p,i);if(d<m&&!(t.fort&&G.round-t.fort<3)){m=d;b=t;}}return b;}
function fortKinds(i,c){if(isSea(i)||owner(i)!==c||G.at[i]||G.townAt.has(i)||kind(i)===5)return[];const o=[35,36];for(let j=0;j<6;j++){const n=near[i*6+j];if(n>=0&&isSea(n)){o.push(37);break;}}return o;}
function canFort(i,k,c){const C=G.C[c],s=spec(C.id,k);if(!fortKinds(i,c).includes(k))return'ここには築けません';if(forts(c)>=fortLimit(c))return'要塞の数が上限に達しています';if(!fortTown(i,c))return'近くの都市は工事を終えたばかりです';return C.money<s[7]||C.steel<s[8]||C.atomic<s[9]?'資金か資材が足りません':'';}
function fort(i,k,c){const C=G.C[c],s=spec(C.id,k);fortTown(i,c).fort=G.round;C.money-=s[7];C.steel-=s[8];C.atomic-=s[9];const u=put(i,k,c,.6);u.shot=true;return u;}
