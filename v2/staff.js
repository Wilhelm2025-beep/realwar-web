'use strict';
(()=>{
// The staff of the computer players: first a plan for the whole army of a country (which places to hold, where to strike, who goes where, how many
// men are wanted at all), then the single formations act within it.  Replaces build() and act() of ai.js.
const P0={hold:.55,foe:.7,near:6,kd:5,strike:1.15,thin:.75,own:.6,far:.55,keep:4,aim:9,aimD:16,main:2.1,side:1.6,first:.6,drv:.45,part:5,weak:.35,shotq:8,go:5,goA:3.4,goD:2.2,stay:6,stray:5,town:60,lev:12,aims:70,cut:16,hill:5,wood:8,intown:8,ringA:9,ringI:5,shut:16,shutn:1.3,mate:2,crowd:9,gunf:14,heap:3,dug:6,risk:0,riskA:0,shotk:1,kdrv:1.1,rest:.65,army:1.4,fleet:.3,make:14,mob:1.5,per:9,garr:.6,joint:1,jmin:25,jcost:26,jdef:.5,jq:14,jmax:4,jrisk:0,jweak:.3};
// numbers found by letting the computer play the 36 battles many thousand times against the former AI
const PB={keep:2.4,ringA:10.8,intown:17.6,wood:12.8,near:9.72,town:14.256,side:3.564,thin:1.402,dug:2.4,jcost:31.59,hold:0.054,gunf:5.6,cut:7.2,jmin:55.0,own:0.24,main:3.36,first:0.36,riskA:1.32,shutn:1.053,aimD:21.76,foe:0.595,shotq:12.8,stray:6.75,weak:0.262,part:5.737,strike:1.552,go:11.0,goD:2.97,jq:8.4,aims:112.0,goA:5.44},PW=PB;
let P=Object.assign({},P0,PB);const tune=()=>{if(STAFF.game!==G.towns){STAFF.game=G.towns;STAFF.plan.clear();STAFF.sea.clear();STAFF.way.clear();}P_=P=G.sc?Object.assign({},P0,PB):Object.assign({},P0,PW);};
let P_=P;const k_=p=>{const k=kind(p);return k===4?.25:k===3||k===7?.15:0;};
const STAFF={cell:null,camp:null,plan:new Map(),sea:new Map(),way:new Map()};
const CW=()=>Math.ceil(W/4),cellOf=i=>((i/W|0)>>2)*CW()+((i%W)>>2),weight=u=>{const s=sp(u);return u.hp/u.max*Math.sqrt((s[1]+s[2])/2/160)*(u.t>=35?.8:1);};
// strength of friends and foes in squares of four by four tiles
function gather(c){const w=CW(),h=Math.ceil(H/4),F=new Float32Array(w*h),O=new Float32Array(w*h);for(let i=0;i<N;i++){const u=G.at[i];if(!u||u.t>=15&&u.t<35)continue;if(friend(c,u.c)){if(u.t<35)O[cellOf(i)]+=weight(u);}else if(hostile(c,u.c))F[cellOf(i)]+=weight(u);}return{F,O};}
function around(A,i,r=1){const w=CW(),h=Math.ceil(H/4),x=(i%W)>>2,y=(i/W|0)>>2;let s=0;for(let b=y-r;b<=y+r;b++)if(b>=0&&b<h)for(let a=x-r;a<=x+r;a++)if(WRAP||a>=0&&a<w)s+=A[b*w+(a+w)%w];return s;}
const worthOf=t=>t.k>10&&t.k<=15?[0,2,3,5,9,13][t.k-10]:t.k>20&&t.k<25?3:t.k>30?2:1;
// land that hangs together, so nobody is sent to a place across the water
function continents(){if(STAFF.terr===terr)return STAFF.land;const L=new Int32Array(N),q=new Int32Array(N);let n=0;for(let i=0;i<N;i++){if(L[i]||isSea(i))continue;n++;let h=0,e=0;q[e++]=i;L[i]=n;while(h<e){const a=q[h++];for(let j=0;j<6;j++){const b=near[a*6+j];if(b>=0&&!L[b]&&!isSea(b)&&kind(b)!==5){L[b]=n;q[e++]=b;}}}}STAFF.terr=terr;return STAFF.land=L;}
// wars the calendar will bring within half a year: the side that strikes gets ready, the side that is struck does not know
function omens(){if(G.sc)return null;const key=G.id+'/'+G.round;if(STAFF.omen===key)return STAFF.soon;STAFF.omen=key;const n=G.C.length,now=[],camp=G.C.map(x=>x.camp),date=G.date;for(let a=0;a<n;a++)for(let b=0;b<n;b++)now.push(hostile(a,b));
  const turned=new Set();for(const[r,c,k]of G.events)if(r>G.round&&r<=G.round+6&&G.C[c]&&!G.C[c].sworn&&G.C[c].camp!==k){G.C[c].camp=k;turned.add(c);}
  const m=date[1]-1+6;G.date=[date[0]+(m/12|0),m%12+1];const soon=new Map();for(let a=0;a<n;a++){if(turned.has(a)||a===G.me||G.C[a].dead)continue;for(let b=0;b<n;b++)if(!now[a*n+b]&&!G.C[b].dead&&hostile(a,b)){if(!soon.has(a))soon.set(a,new Set());soon.get(a).add(b);}}
  // before Pearl Harbor it is Japan that prepares, not the others
  if(date[0]*100+date[1]<194112)for(const[a,B]of[...soon])if(G.C[a].of!==151)for(const b of[...B])if(G.C[b].of===151)B.delete(b);
  G.date=date;G.C.forEach((x,i)=>x.camp=camp[i]);return STAFF.soon=soon;}
// Japan never marched on the inner provinces of China: the staff of that time gave the plan up, and so does this one
const INNER=['重慶','成都','昆明','西安','貴陽','蘭州'];
const spared=(c,t)=>{if(G.sc||G.C[c].camp!==1||!CHINA(G.C[t.c]))return false;if(!STAFF.inner||STAFF.innerOf!==G.towns){STAFF.innerOf=G.towns;STAFF.inner=G.towns.filter(q=>INNER.some(n=>q.name.startsWith(n))).map(q=>q.p);}return STAFF.inner.some(p=>dist(p,t.p)<=4);};
const railAt=p=>{if(G.rail[p])return true;for(let j=0;j<6;j++){const n=near[p*6+j];if(n>=0&&G.rail[n])return true;}return false;};
// home soil is not invaded from the sea before its hour came in history; the lesser allies do not cross oceans
// the mother country itself, not its colonies: so many tiles round the capital
const HEART={125:['ベルリン',14],151:['東京',15],168:['ローマ',13],169:['ロンドン',12],142:['ワシントン',112],155:['モスクワ',60],127:['パリ',14]};
const isHome=t=>{const h=HEART[G.C[t.c].of],b=h&&G.towns.find(q=>q.name.startsWith(h[0]));return !!b&&dist(b.p,t.p)<=h[1];};
const HOME={125:194406,151:194510,168:194307,169:209901,142:209901,155:209901,127:194406},FLEET=new Set([125,151,142,169,168]);
const barred=(c,x)=>{const n=G.date[0]*100+G.date[1],o=G.C[c].of,h=x.home;if(!FLEET.has(o))return true;if(o===142&&n<(h===151||x.p%W<0?194208:194211))return true;if(o===169&&n<194306&&h!==168&&h!==127)return true;return h!==undefined&&HOME[h]&&n<HOME[h];};
// the way over the sea to a landing place, for a whole expedition
function seaway(p){const E=new Int16Array(N).fill(32000),q=new Int32Array(N*2);let h=0,e=0;E[p]=0;q[e++]=p;while(h<e){const a=q[h++],d=E[a]+1;if(d>150)break;for(let j=0;j<6;j++){const b=near[a*6+j];if(b<0||E[b]<=d||!isSea(b)&&kind(b)===5||e>=q.length)continue;E[b]=d;q[e++]=b;}}return E;}
const shore=t=>{for(let j=0;j<6;j++){const n=near[t.p*6+j];if(n>=0){if(isSea(n))return true;for(let i=0;i<6;i++){const m=near[n*6+i];if(m>=0&&isSea(m))return true;}}}return false;};
// what the enemy can bring to bear on each tile next turn
function dangers(c){const R=new Float32Array(N),q=new Int32Array(400),seen=dangers.seen&&dangers.seen.length===N?dangers.seen:dangers.seen=new Int32Array(N);let st=dangers.st||0;for(let i=0;i<N;i++){const u=G.at[i];if(!u||!hostile(c,u.c)||u.t>=15&&u.t<35)continue;const s=sp(u),v=(s[1]+s[2])/2*(.4+.6*u.hp/u.max)/20,r=u.t>=35?rangeOf(u):(u.t>=6&&u.t<=10?4:3)+rangeOf(u)-1;st++;let h=0,e=1;q[0]=i;seen[i]=st;for(let d=0;d<=r&&h<e;d++){const m=e;for(;h<m;h++){const a=q[h];if(d)R[a]+=v*(d<=2?1:.6);for(let j=0;j<6;j++){const b=near[a*6+j];if(b>=0&&seen[b]!==st&&e<400&&!(u.t<35&&isSea(b))){seen[b]=st;q[e++]=b;}}}}}dangers.st=st;return R;}
function planFor(c,U,D){if(G.round===1||G.towns[0].home===undefined)for(const t of G.towns)if(t.home===undefined)t.home=t.c>=0&&HOME[G.C[t.c].of]&&isHome(t)?G.C[t.c].of:0;

  const A=gather(c),land=continents(),P=[],mine=G.towns.filter(t=>t.c===c),E=STAFF.plan.get(c)||new Set();
  let foeAll=0,ownAll=0;const field=U.filter(u=>u.t<15&&!isSea(u.p));
  for(const u of field)if(D[u.p]<=12)ownAll+=weight(u);
  for(const t of mine){const d=D[t.p];if(d>9||isSea(t.p))continue;const f=around(A.F,t.p),v=worthOf(t);
    P.push({p:t.p,t,kind:0,want:Math.min(9,Math.max(v>=9?2:d<=4?1:.5,f*P_.hold)),foe:f,pri:v+(d<=3?P_.near:d<=6?3:0)+Math.min(6,f*P_.foe),got:0,n:0});foeAll=Math.max(foeAll,f);}
  const soon=omens()&&STAFF.soon.get(c);if(soon&&soon.size){const T=G.towns.filter(t=>t.c>=0&&soon.has(t.c)),Q=new Float32Array(A.F.length);for(let i=0;i<N;i++){const u=G.at[i];if(u&&u.t<15&&soon.has(u.c))Q[cellOf(i)]+=weight(u);}
    for(const t of mine){let m=99;for(const x of T){m=Math.min(m,dist(x.p,t.p));if(m<4)break;}if(m>8)continue;const f=around(Q,t.p),old=P.find(q=>q.t===t);if(old)continue;P.push({p:t.p,t,kind:0,ahead:1,want:Math.min(9,1.5+f*.9),foe:f,pri:8+Math.min(6,f),got:0,n:0});}}
  const ratio=ownAll/Math.max(1,P.length?P.reduce((s,p)=>s+Math.min(p.foe,9),0)/2.4:1);
  // where to strike: a place worth having, thinly held, close to our own ground; what was begun is carried on
  // in a battle the side that has to take the objectives goes for them whatever the odds
  const drive=G.sc&&G.sc.aims.filter(p=>hostile(c,owner(p))).length>=(G.sc.kind===(friend(c,G.sc.lead)?0:1)?1:99);
  if(drive)for(const p of P)p.want*=P_.drv;
  const K=drive?Math.max(1,Math.ceil(field.length/P_.part)):field.length<3?0:ratio<P_.rest?0:ratio<P_.kdrv?1:Math.min(6,1+Math.floor(field.length/11));
  if(K){const C=[];for(const t of G.towns){if(t.c<0||!hostile(c,t.c)||isSea(t.p)&&t.k<30||spared(c,t))continue;let m=99,b=null;for(const o of mine){const x=dist(o.p,t.p);if(x<m){m=x;b=o;}}if(m>13||!b)continue;let same=land[t.p]===land[b.p];if(!same)continue;const f=around(A.F,t.p),o=around(A.O,t.p);C.push([worthOf(t)*P_.strike+3-f*P_.thin+Math.min(5,o*P_.own)-m*P_.far-(G.sc||railAt(t.p)?0:5)+(E.has(t.p)?P_.keep:0)+(G.sc&&G.sc.aims.includes(t.p)?drive?P_.aimD:P_.aim:0),t,f]);}
    C.sort((a,b)=>b[0]-a[0]);const S=[];for(const[s,t,f]of C){if(S.length>=K)break;if(S.some(q=>dist(q.p,t.p)<4))continue;const main=!S.length;S.push({p:t.p,t,kind:1,main,want:Math.max(3,Math.min(main?16:10,f*(main?P_.main:P_.side))),foe:f,pri:main?15:9-S.length,got:0,n:0});}
    P.push(...S);STAFF.plan.set(c,new Set(S.map(q=>q.p)));}
  // who goes where: the nearest first; the places in danger get their share before the rest is dealt out
  const free=new Set(field.filter(u=>u.hp>=u.max*.35)),post=new Map();P.sort((a,b)=>b.pri-a.pri);
  // an expedition over the sea, when troops stand idle at home
  let sea=null;const old=STAFF.sea.get(c);
  if(!G.sc&&U.some(u=>u.t>=15)||old){const quiet=[...free].filter(u=>u.t<15&&D[u.p]>5),idle=quiet.slice(0,Math.max(0,Math.floor(field.length*P_.fleet))),afloat=U.filter(u=>u.t<15&&isSea(u.p));let t=old&&old.t;if(t&&(!hostile(c,t.c)&&!friend(c,t.c)||G.round-old.r>14||friend(c,t.c)&&!afloat.length))t=null;
    if(!t&&idle.length>=4){const ports=mine.filter(q=>q.k>30);let bs=-3;if(ports.length)for(const x of G.towns){if(x.c<0||!hostile(c,x.c)||x.k>30||x.k<11||!shore(x)||barred(c,x))continue;let m=999;for(const q of ports)m=Math.min(m,dist(q.p,x.p));if(m>120)continue;const v=worthOf(x)*1.1-around(A.F,x.p)*1.1-m*.09+(G.C[x.c].camp===2?0:0);if(v>bs){bs=v;t=x;}}if(t)STAFF.sea.set(c,{t,r:G.round});}
    if(t){const E=STAFF.way.get(t.p)||seaway(t.p);STAFF.way.set(t.p,E);const o=STAFF.sea.get(c),home=around(A.F,t.p),L=quiet.map(u=>[E[u.p],u]).filter(q=>q[0]<150).sort((a,b)=>a[0]-b[0]).slice(0,Math.min(12,Math.max(4,Math.ceil(home*1.8)+2)));if(L.length+afloat.length>=3){sea={t,E,go:(G.round+c)%3===0,set:new Set(afloat)};for(const[,u]of L){sea.set.add(u);free.delete(u);}}else if(!afloat.length)STAFF.sea.delete(c);else sea={t,E,go:true,set:new Set(afloat)};}else STAFF.sea.delete(c);}
  const deal=(q,lim)=>{const L=[...free].filter(u=>land[u.p]===land[q.p]).map(u=>[dist(u.p,q.p)+(q.kind&&u.t>=6&&u.t<=10?-4:0)+(!q.kind&&u.t>=6&&u.t<=10?5:0),u]).sort((a,b)=>a[0]-b[0]);let guns=0;for(const[d,u]of L){if(q.got>=lim||d>45)break;const g=u.t>=11&&u.t<=14;if(g&&guns>q.n*.4+1)continue;guns+=g;q.got+=weight(u);q.n++;post.set(u,q);free.delete(u);}};
  for(const q of P)if(!q.kind)deal(q,Math.min(q.want*P_.first,q.foe>11&&q.t.k<14?2:9));for(const q of P)if(q.kind)deal(q,q.want);for(const q of P)if(!q.kind)deal(q,q.want);
  // what is left strengthens the thinnest places, up to a point; the rest stays as a reserve
  for(const u of [...free]){let b=null,m=1e9;for(const q of P){if(land[q.p]!==land[u.p]||q.got>q.want*1.5+1)continue;const v=dist(u.p,q.p)*.12+q.got/q.want*3-(q.kind?.8:0);if(v<m){m=v;b=q;}}if(b){b.got+=weight(u);b.n++;post.set(u,b);free.delete(u);}}
  let foeNear=0;{const w=CW(),h=Math.ceil(H/4),Q=new Set();for(const q of P){const x=(q.p%W)>>2,y=(q.p/W|0)>>2;for(let b=y-2;b<=y+2;b++)if(b>=0&&b<h)for(let a=x-2;a<=x+2;a++)if(WRAP||a>=0&&a<w)Q.add(b*w+(a+w)%w);}let mine_=0,all_=0;for(const u of field)if(Q.has(cellOf(u.p)))mine_+=weight(u);for(const k of Q){foeNear+=A.F[k];all_+=A.O[k];}foeNear*=Math.max(.2,Math.min(1,mine_/Math.max(1,all_)));}
  const lack=P.filter(q=>q.got<q.want).sort((a,b)=>(b.want-b.got)-(a.want-a.got)),want=P.reduce((s,q)=>s+q.want,0);
  return{R:P_.risk||P_.riskA?dangers(c):null,P,post,sea,lack,want,have:field.reduce((s,u)=>s+weight(u),0),A,ratio,foeNear,n:field.length};
}
function build(c){
  const C=G.C[c],T=tally(c),L=limits(c),S=AI.S,ts=G.towns.filter(t=>t.c===c&&t.k>10);if(!S)return;
  // the army wanted: what the places ask for and a fifth over, a small guard at home, never more
  const guard=G.sc?0:2+ts.filter(t=>t.k<20).length*.22,most=G.sc?1e9:S.foeNear*P.army+S.P.length*P.garr+guard+3,want=!G.sc&&S.ratio<P.mob?most:Math.min(S.want*1.2+guard,most),short=want-S.have,max=G.sc?1:Math.max(1,Math.min(P.make,Math.ceil(ts.length/P.per)));let n=0;
  if(short>0){const goal=S.lack.slice(0,4);const sorted=ts.map(t=>{let m=AI.D[t.p]<900?AI.D[t.p]:60;for(const q of goal)m=Math.min(m,dist(t.p,q.p)+(q===goal[0]?-4:0));return[t,m];}).sort((a,b)=>a[1]-b[1]);
    for(const[t,m]of sorted){if(n>=max||n>=short||C.money<100)break;const o=choices(t);if(!o.length||AI.D[t.p]<=1&&!G.at[t.p]&&0)continue;let best=0,bs=-1;const F=Math.max(4,T[1]+T[2]+T[3]+T[5]);
      for(const k of o){const s=spec(C.id,k),g=group(k);if(g===4||canBuy(t,k,L,T))continue;const share=T[g]/F,aim=[0,.56,.2,.17,0,.07][g],v=(aim-share)*4+(s[1]+s[2])/1600-(s[7]+s[8]*2)/1500+(m<4&&g===1?.4:0)+Math.random()*.12;if(v>bs){bs=v;best=k;}}
      if(best){buy(t,best);T[group(best)]++;n++;}}}
  // ships only while the enemy has more of them near our ports
  if(!G.sc&&T[4]<L[4]*.45&&C.money>900&&G.round%3===c%3){const t=ts.find(t=>t.k>=32&&t.used!==G.round);if(t){const o=choices(t).filter(k=>!canBuy(t,k,L,T));if(o.length)buy(t,o[o.length-1-(G.round%2&&o.length>1?1:0)]);}}
  // what the army does not need goes into industry and defences
  if(!G.sc&&C.money>(short>0?900:320)&&C.steel>(short>0?380:140)){const w=ts.filter(t=>t.k<20&&t.built!==G.round&&AI.D[t.p]>5).sort((a,b)=>b.k-a.k||a.fac-b.fac);let k=0;for(const t of w){if(k>=2)break;for(const q of['fac','air','lab','depot','aa'])if(!canWork(t,q)){work(t,q);k++;break;}}}
}
const nearSea=p=>{for(let j=0;j<6;j++){const n=near[p*6+j];if(n>=0&&isSea(n))return true;}return false;};
function act(u,D){
  if(u.t>=35||u.t>=15){return sailOrFort(u,D);}
  const S=AI.S,q=S&&S.post.get(u),weak=u.hp<u.max*P.weak,t=G.townAt.get(u.p),here=bestShot(u,u.p),d0=D[u.p],sea=isSea(u.p);
  const X=S&&S.sea&&S.sea.set.has(u)?S.sea:null;
  if(X){const R=reachOf(u),e0=X.E[u.p];let best=u.p,bs=0,b=here&&here[0];if(here&&!sea&&d0<=2){strike(u,here[0]);return;}
    for(const p of R.keys()){if(p===u.p||!sea&&isSea(p)&&!X.go)continue;const w=G.townAt.get(p);let s=(e0-X.E[p])+(w&&hostile(u.c,w.c)?40:0)+(sea&&!isSea(p)&&X.E[p]<9?25:0),h=null;if(!isSea(p)&&D[p]<=2){h=bestShot(u,p);if(h)s+=h[1]*.4;}if(!sea&&!isSea(p)&&!X.go&&!nearSea(p))s-=4;if(s>bs){bs=s;best=p;b=h&&h[0];}}
    if(best!==u.p)move(u,best,R);if(b&&G.at[b.p]===b&&hostile(u.c,b.c)&&!isSea(u.p))strike(u,b);return;}
  if(!q&&!here&&!weak&&!sea){if(d0>6)return;}                                                // reserve: stays where it is
  const g0=q?dist(u.p,q.p):d0;
  if(t&&t.c===u.c&&q&&q.p===u.p&&!q.kind&&d0<=6){if(here)strike(u,here[0]);return;}              // the garrison stays in its town
  const R=reachOf(u,g0>14?Math.min(u.mp,16):u.mp),A=S&&S.A,gun=u.t>=11&&u.t<=14,arm=u.t>=6&&u.t<=10;
  const val=p=>{const dd=D[p],w=G.townAt.get(p);let s=isSea(p)?(G.sc?-3:sea?0:-40):0,b=null;
    if(weak){s=(dd-d0)*4;if(w&&w.c===u.c)s+=20;return[s,null];}
    if(dd<=rangeOf(u)+1){b=bestShot(u,p);if(b)s+=b[1]*P.shotk+(q&&dist(b[0].p,q.p)<=3?P.shotq:0);}
    if(q){const g=dist(p,q.p);s+=(g0>6?P.go:q.kind?P.goA:P.goD)*(g0-g);if(!q.kind){if(g<=2)s+=P.stay;if(g>4&&dd<=2)s-=(g-4)*P.stray;}}else s+=(d0-dd)*1.2;
    if(sea)s+=(d0-dd)*2;
    {const z=!G.sc&&G.towns[G.prov[p]];if(z&&z.c>=0&&p!==u.p&&hostile(u.c,z.c)&&spared(u.c,z))s-=90;}if(w&&hostile(u.c,w.c))s+=P.town+(w.k>10&&w.k<20?(w.k-10)*P.lev:0);if(G.sc&&G.sc.aims.includes(p)&&hostile(u.c,owner(p)))s+=P.aims;
    if(P.risk&&dd<=5&&S&&S.R){const x=S.R[p]*(1-(w?.3:0)-(k_(p)))*(arm?P.riskA:gun?P.risk*2:P.risk)*(1.5-u.hp/u.max);s-=x;}
    if(u.cut&&friend(u.c,owner(p)))s+=P.cut;                                                      // out of the pocket
    if(dd<=2){const k=kind(p);s+=(k===3||k===7?P.hill:k===4?P.wood:0)*(arm?.4:1);if(w)s+=P.intown;let mates=0,foes=0;for(let j=0;j<6;j++){const n=near[p*6+j],e=n>=0&&G.at[n];if(!e||e===u)continue;if(friend(u.c,e.c)){mates++;continue;}if(!hostile(u.c,e.c))continue;foes++;
          let shut=0;for(let i=0;i<6;i++){const m=near[n*6+i];if(m<0||m===p||isSea(m)||kind(m)===5||G.at[m]&&G.at[m]!==u&&friend(u.c,G.at[m].c)){shut++;if(i===j&&m>=0&&G.at[m]&&friend(u.c,G.at[m].c))s+=arm?P.ringA:P.ringI;}}s+=shut>=5?P.shut:shut*P.shutn;}      // close the ring from the far side
      s+=Math.min(3,mates)*P.mate-(foes>2?(foes-2)*P.crowd:0);if(gun&&foes)s-=P.gunf;}
    else{let mates=0;for(let j=0;j<6;j++){const n=near[p*6+j],e=n>=0&&G.at[n];if(e&&e!==u&&friend(u.c,e.c))mates++;}if(mates>2)s-=(mates-2)*P.heap;}      // no heaps behind the front
    return[s,b&&b[0]];};
  let v0=val(u.p),best=u.p,bs=v0[0]+(u.dug?P.dug:0),shot=v0[1];
  for(const p of R.keys()){if(p===u.p||!G.sc&&isSea(p)&&!sea)continue;const[s,b]=val(p);if(s>bs){bs=s;best=p;shot=b;}}
  if(best!==u.p)move(u,best,R);
  if(shot&&G.at[shot.p]===shot&&hostile(u.c,shot.c)){const k=strike(u,shot);if(k&&arm&&u.mp>0&&G.at[u.p]===u&&!isSea(shot.p)){const R2=reachOf(u);let x=-1,v=q?dist(u.p,q.p):D[u.p];for(const p of R2.keys())if(p!==u.p&&!isSea(p)){const w=G.townAt.get(p),y=(q&&q.kind?dist(p,q.p):D[p])-(w&&hostile(u.c,w.c)?20:0);if(y<v){v=y;x=p;}}if(x>=0)move(u,x,R2);}}
}
function sailOrFort(u,D){
  if(u.t>=35){const b=bestShot(u,u.p);if(b)strike(u,b[0]);return;}
  const weak=u.hp<u.max*.35,t=G.townAt.get(u.p);
  const here=bestShot(u,u.p),d0=D[u.p];
  if(d0>60&&!here&&!u.far&&u.t<15){u.far=(G.round*7+u.p)%3;return;}u.far=0;                          // the deep rear moves in turns
  if(t&&!G.sc&&t.k>=13&&d0<=8&&u.t<15||t&&t.k>=13&&d0<=2){if(here)strike(u,here[0]);return;}                                          // garrison of a town at the front stays
  const lim=d0>12?Math.min(u.mp,14):u.mp,R=reachOf(u,lim);
  let best=u.p,bs=(here?here[1]:0)+(u.dug?6:0),shot=here&&here[0];
  for(const[p,r]of R){if(p===u.p||!G.sc&&isSea(p)&&u.t<15&&!isSea(u.p)&&d0<900)continue;let s=isSea(p)&&u.t<15?(G.sc?-3:-9):0,b=null;const dd=D[p];
    if(weak){s=(dd-d0)*4;const w=G.townAt.get(p);if(w&&w.c===u.c)s+=20;}
    else{
      if(dd<=rangeOf(u)+1){b=bestShot(u,p);if(b)s+=b[1];}
      s+=(d0-dd)*(G.sc?(d0>3?6:3):d0>6?5:2.4);
      const w=G.townAt.get(p);if(G.sc&&G.sc.aims.includes(p)&&hostile(u.c,owner(p)))s+=70;if(w&&hostile(u.c,w.c))s+=60+(w.k>10&&w.k<20?(w.k-10)*12:0);
      if(dd<=2&&u.t<15){const k=kind(p);s+=k===3||k===7?5:k===4?8:0;if(w)s+=8;let mates=0,foes=0;for(let j=0;j<6;j++){const n=near[p*6+j],e=n>=0&&G.at[n];if(e)friend(u.c,e.c)?mates++:foes++;}s+=Math.min(3,mates)*2-(foes>2?(foes-2)*9:0);if(u.t>=11&&u.t<=14&&foes)s-=14;}
    }
    if(s>bs){bs=s;best=p;shot=b&&b[0];}}
  if(best!==u.p)move(u,best,R);
  if(shot&&G.at[shot.p]===shot&&hostile(u.c,shot.c)){const k=strike(u,shot);if(k&&u.t>=6&&u.t<=10&&u.mp>0&&!isSea(shot.p)){const R2=reachOf(u);let q=-1,v=D[u.p];for(const p of R2.keys())if(p!==u.p&&!isSea(p)){const w=G.townAt.get(p),x=D[p]-(w&&hostile(u.c,w.c)?20:0);if(x<v){v=x;q=p;}}if(q>=0)move(u,q,R2);}}   // armour goes through the gap
}
// blows struck together: which enemies can be destroyed this turn, with the fewest formations; the guns open, the armour goes in last and through
async function assault(c,list,D,S){
  const can=new Map(),reach=new Map(),near2=(p,r)=>{const o=[];for(let j=0;j<6;j++){const n=near[p*6+j];if(n<0)continue;o.push([n,1]);if(r>1)for(let i=0;i<6;i++){const m=near[n*6+i];if(m>=0&&m!==p&&dist(m,p)===2)o.push([m,2]);}}return o;};
  const town=p=>G.townAt.get(p),aim=p=>G.sc&&G.sc.aims.includes(p);
  for(const u of list){if(G.at[u.p]!==u||u.shot||u.t>=15&&u.t<35||isSea(u.p)||D[u.p]>u.mp+2||u.hp<u.max*P.jweak)continue;
    const q=S&&S.post.get(u),t=town(u.p),fixed=u.t>=35||t&&t.c===c&&q&&q.p===u.p&&!q.kind,R=fixed?new Map([[u.p,[0,-1]]]):reachOf(u);reach.set(u,R);const r=rangeOf(u),gun=u.t>=11&&u.t<=14;
    for(const p of R.keys()){if(D[p]>r+1||isSea(p))continue;if(q&&!q.kind&&dist(p,q.p)>3&&dist(p,q.p)>=dist(u.p,q.p)&&p!==u.p)continue;for(const[m,d]of near2(p,r)){const e=G.at[m];if(!e||!hostile(c,e.c)||spared(c,e)||e.t>=15&&e.t<35&&u.t<11)continue;if(gun&&d===1&&r>1&&p!==u.p)continue;
        let L=can.get(e);if(!L)can.set(e,L=new Map());const k=kind(p),v=(town(p)?6:k===3||k===7?3:k===4?4:0)+(p===u.p?2:0)-(S&&S.R&&P.jrisk?S.R[p]*P.jrisk:0);const b=L.get(u)||[];b.push([p,v,d]);L.set(u,b);}}}
  const used=new Set();
  const planOn=(e,L)=>{const C=[];for(const[u,b]of L){if(used.has(u)||G.at[u.p]!==u||u.shot)continue;const w=power(u,e,b[0][0]);C.push([u,w,b]);}
    if(!C.length)return null;const gun=u=>u.t>=11&&u.t<=14||u.t>=35,far=u=>rangeOf(u)>1;C.sort((a,b)=>(far(b[0])-far(a[0]))||(gun(b[0])-gun(a[0]))||b[1]-a[1]);
    // the smallest set that does it: guns first, then the strongest
    let hp=e.hp,cost=0;const T=new Set(),A=[];for(const[u,w,b]of C){if(A.length>=P.jmax)break;b.sort((x,y)=>y[1]-x[1]);const z=b.find(x=>!T.has(x[0])&&(x[0]===u.p||!G.at[x[0]]));if(!z)continue;const v=w*.96*(1+Math.min(.3,A.length*.06));A.push([u,z[0],v]);T.add(z[0]);hp-=v;
      if(hp>0&&!(far(u)&&rangeOf(e)<2)){cost+=Math.min(u.hp,power(e,{...u,p:z[0]})*.55*Math.max(.3,hp/e.max))/u.max*70*P.jdef;}if(hp<=0)break;}
    if(hp>0)return null;const last=A[A.length-1];if(A.length>1){let x=0;for(const a of A)x+=a[2];for(let i=0;i<A.length-1;i++)if(x-A[i][2]>=e.hp){x-=A[i][2];A.splice(i--,1);}}
    const t=town(e.p),q=S&&S.P.some(q=>dist(q.p,e.p)<=3&&(q.kind||q.p!==e.p));
    const s=e.hp/e.max*100+55+(e.gen?8:0)+(t?14+(t.k>10&&t.k<20?(t.k-10)*5:0):0)+(aim(e.p)?40:0)+(q?P.jq:0)+(gun(e)?12:0)-cost;return{e,A,s:s-P.jcost*A.length,v:s/A.length};};
  for(let turn=0;turn<60;turn++){let best=null;for(const[e,L]of can){if(G.at[e.p]!==e){can.delete(e);continue;}const x=planOn(e,L);if(x&&x.s>P.jmin&&(!best||x.v>best.v))best=x;}
    if(!best)break;let done=false;for(const[u,p]of best.A){used.add(u);if(G.at[best.e.p]!==best.e){used.delete(u);continue;}const p0=u.p;AI.hit=-1;if(p!==u.p){const R=reachOf(u);if(!R.has(p)||G.at[p])continue;move(u,p,R);}if(G.at[u.p]!==u)continue;const ep=best.e.p;if(strike(u,best.e)){done=true;after(u,D,S,ep);}if(AI.watch)await AI.watch(u,p0,AI.hit,0);}
    if(!done&&G.at[best.e.p]===best.e&&0)can.delete(best.e);}
  return used;
}
// armour that has broken in goes on: into the town, to its goal, or at least past the front
function after(u,D,S,ep){if(!(u.t>=6&&u.t<=10)||u.mp<=0||G.at[u.p]!==u||isSea(ep))return;const q=S&&S.post.get(u),R=reachOf(u);let x=-1,v=q?dist(u.p,q.p):D[u.p];for(const p of R.keys())if(p!==u.p&&!isSea(p)){const w=G.townAt.get(p),y=(q&&q.kind?dist(p,q.p):D[p])-(w&&hostile(u.c,w.c)?20:0);if(y<v){v=y;x=p;}}if(x>=0)move(u,x,R);}
async function aiTurn(show){
  tune();const t0=performance.now();let last=t0;G.C.forEach(c=>c.loss0=c.loss);const F=new Map(),list=[];for(let i=0;i<N;i++){const u=G.at[i];if(u&&u.c!==G.me)(list[u.c]=list[u.c]||[]).push(u);}
  let skipped=0;
  for(let c=0;c<G.C.length;c++){if(c===G.me||G.C[c].dead||G.C[c].camp>3)continue;
    if(AI.pick)P_=P=AI.pick(c);
    freshen(c);const key=G.C[c].camp+'/'+(G.C[c].of===151||G.C[c].of===155?G.C[c].of:0);if(!F.has(key))F.set(key,front(G.C[c].camp,c));const D=AI.D=F.get(key);
    const war=G.C.some((x,i)=>!x.dead&&hostile(c,i));if(war&&!(G.sc&&G.round%2)){AI.S=planFor(c,list[c]||[],D);raids(c);build(c);}else AI.S=war?planFor(c,list[c]||[],D):null;
    const U0=war&&P.joint&&AI.joint!==0&&(!AI.sides||AI.sides(c))?await assault(c,(list[c]||[]).filter(u=>G.at[u.p]===u),D,AI.S):null;
    if(war)for(const u of (list[c]||[]).sort((a,b)=>rank(a)-rank(b)||D[a.p]-D[b.p])){if(G.at[u.p]!==u||U0&&U0.has(u)&&u.shot)continue;if(performance.now()-t0>AI.budget){skipped++;continue;}const p0=u.p;AI.hit=-1;act(u,D);if(AI.watch&&(u.p!==p0||AI.hit>=0))await AI.watch(u,p0,AI.hit,performance.now()-t0);
      if(performance.now()-last>40){show&&show(c,performance.now()-t0);await new Promise(r=>setTimeout(r));last=performance.now();}}
    endOfTurn(c);}
  AI.D=null;AI.S=null;AI.ms=performance.now()-t0;AI.skipped=skipped;return AI.ms;
}

// with an army that is led the same numbers are not needed as before
{const T=[[125,155,194106,194111,3.8],[155,125,194112,194204,1.6],[125,155,194205,194210,2],[155,0,194211,194305,1.8],[155,0,194306,194405,1.3],[155,0,194406,194509,1.7],[151,0,193901,194111,.27],[151,169,194112,194206,3],[151,142,194112,194206,3],[151,0,194112,194206,2.2],[168,169,194006,194212,.6],[125,169,194101,194212,.8]];
for(const y of[172,171,340,341,342,343,344,345,346,347,348,349])T.push([151,y,193707,193810,.4],[151,y,193811,194111,.14],[151,y,194112,194403,.16],[151,y,194404,194412,.6],[151,y,194501,194509,.2]);
for(const t of T){const i=TIDE.findIndex(q=>q[0]===t[0]&&q[1]===t[1]&&q[2]===t[2]);if(i>=0)TIDE[i]=t;else TIDE.push(t);}}
// the dates of history lean on the computer's own wars; where the person fights they weigh little, for either side
{const t0=tide,SOFT={10104:.72,10105:.72,10305:.72,10402:.72,10314:.72,10109:.78,10301:.78,10303:.78,10304:.78,10313:.78,10404:.78};tide=(a,d)=>{const f=t0(a,d);if(G.sc)return d.c===G.me?f*(SOFT[G.id]||.86):f;return a.c===G.me||d.c===G.me?Math.max(.85,Math.min(1.2,f)):f;};}

window.build=build;window.act=act;window.aiTurn=aiTurn;
})();
