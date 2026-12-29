// The computer players.  Works in short slices so the page never freezes; a whole turn has a hard time budget.
'use strict';
const AI={budget:12000,hit:-1,watch:null};
// distance to the nearest enemy town or enemy unit for one camp: a flood over the map, shared by all countries of the camp
function front(camp,me){
  const D=new Int16Array(N).fill(32000),q=new Int32Array(N);let h=0,e=0;
  const add=p=>{if(D[p]>0){D[p]=0;q[e++]=p;}};
  for(const t of G.towns)if(t.c>=0&&hostile(me,t.c))add(t.p);
  if(G.sc)for(const p of G.sc.aims)if(hostile(me,owner(p)))add(p);
  for(let i=0;i<N;i++){const u=G.at[i];if(u&&hostile(me,u.c)&&!isSea(i)&&(!G.sc||!G.sc.aims.some(p=>hostile(me,owner(p)))||dist(i,G.sc.aims[0])<99))add(i);}
  while(h<e){const a=q[h++],d=D[a]+1;for(let j=0;j<6;j++){const b=near[a*6+j];if(b<0||D[b]<=d)continue;if(!G.sc&&isSea(b)!==isSea(a)&&!(G.townAt.has(a)||G.townAt.has(b)))continue;if(!isSea(b)&&kind(b)===5)continue;const w=owner(b);if(!isSea(b)&&w>=0&&!friend(me,w)&&!hostile(me,w))continue;D[b]=d;q[e++]=b;}}
  return D;
}
const war=c=>AI.D&&G.towns.some(t=>t.c===c&&AI.D[t.p]<12);
function build(c){
  const C=G.C[c],T=tally(c),L=limits(c),ts=G.towns.filter(t=>t.c===c&&t.k>10).map(t=>{const d=AI.D?AI.D[t.p]:0;return[t,d-(!G.at[t.p]&&d<14&&t.k>=13?20:0)];}).sort((a,b)=>a[1]-b[1]);let n=0;
  for(const[t]of ts){if(n>=(war(c)?4:2)||C.money<100)break;const o=choices(t);if(!o.length)continue;let best=0,bs=-1;
    for(const k of o){const s=spec(C.id,k);if(canBuy(t,k,L,T))continue;const g=group(k),fill=T[g]/Math.max(1,L[g]);if(g===4&&fill>.5||fill>.8)continue;const v=(1-fill)*(g===2?1.35:g===3?1.1:g===5?.8:1)+(s[1]+s[2])/3000+Math.random()*.15;if(v>bs){bs=v;best=k;}}
    if(best){buy(t,best);T[group(best)]++;n++;}}
  if(!G.sc&&C.money>700&&C.steel>260){const t=ts.filter(q=>q[0].k<20&&(!AI.D||AI.D[q[0].p]>6)&&q[0].built!==G.round).sort((a,b)=>b[0].k-a[0].k||a[0].fac-b[0].fac)[G.round%3];if(t)for(const k of['fac','air','lab','aa'])if(!canWork(t[0],k)){work(t[0],k);break;}}
}
// value of an attack: damage done, a kill, freeing a town; minus what comes back
function worth(u,d,from){
  const v=power(u,d,from),kill=v*.9>=d.hp;let s=Math.min(v,d.hp)/d.max*100+(kill?55:0)+(d.gen?8:0);
  if(!kill&&dist(from,d.p)<=rangeOf(d)&&!sail(d))s-=Math.min(u.hp,power(d,{...u,p:from})*.55)/u.max*70;
  if(G.townAt.has(d.p))s+=14;if(d.t>=35&&!(u.t>=11&&u.t<=14))s-=45;                       // forts are for the guns
  let out=0;for(let j=0;j<6;j++){const n=near[d.p*6+j];if(n>=0&&!G.at[n]&&!isSea(n)&&kind(n)!==5)out++;}if(out<=1)s+=10;      // nearly surrounded
  return s;
}
function bestShot(u,from){let b=null,s=u.hp<u.max*.3?25:6;for(const d of targets(u,from)){const v=worth(u,d,from);if(v>s){s=v;b=d;}}return b&&[b,s];}
function act(u,D){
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
function raids(c){const C=G.C[c];let n=0;for(const t of G.towns){if(t.c!==c||!t.air||n>=2||C.steel<360)continue;if(AI.D[t.p]>24)continue;const k=t.mis&&C.steel>700&&C.atomic>150?'m':C.steel>900&&t.air>=3?'s':t.air>=2?'b':'f';if(canFly(t,k))continue;
    let b=-1,s=0;for(const i of airTargets(t,k)){const u=G.at[i],near_=AI.D[i]===0?1:0,v=(u.t>=6&&u.t<=14?1.4:1)*(u.t>=35?.4:1)*Math.min(u.hp,500)/500+(u.hp<450?.8:0)+(G.townAt.has(i)?.3:0)+near_*.1-dist(t.p,i)*.02;if(v>s){s=v;b=i;}}
    if(b>=0){fly(t,k,b);n++;}}}
const rank=u=>u.t>=35?0:u.t>=11&&u.t<=14?1:u.t>=15?2:u.t>=6&&u.t<=10?3:4;                             // guns first, then armour, then infantry
async function aiTurn(show){
  const t0=performance.now();let last=t0;G.C.forEach(c=>c.loss0=c.loss);const F=new Map(),list=[];for(let i=0;i<N;i++){const u=G.at[i];if(u&&u.c!==G.me)(list[u.c]=list[u.c]||[]).push(u);}
  let skipped=0;
  for(let c=0;c<G.C.length;c++){if(c===G.me||G.C[c].dead||G.C[c].camp>3)continue;
    freshen(c);const key=G.C[c].camp+'/'+(G.C[c].of===151||G.C[c].of===155?G.C[c].of:0);if(!F.has(key))F.set(key,front(G.C[c].camp,c));const D=AI.D=F.get(key);
    const war=G.C.some((x,i)=>!x.dead&&hostile(c,i));if(war&&!(G.sc&&G.round%2)){raids(c);build(c);}
    if(war)for(const u of (list[c]||[]).sort((a,b)=>rank(a)-rank(b)||D[a.p]-D[b.p])){if(G.at[u.p]!==u)continue;if(performance.now()-t0>AI.budget){skipped++;continue;}const p0=u.p;AI.hit=-1;act(u,D);if(AI.watch&&(u.p!==p0||AI.hit>=0))await AI.watch(u,p0,AI.hit,performance.now()-t0);
      if(performance.now()-last>40){show&&show(c,performance.now()-t0);await new Promise(r=>setTimeout(r));last=performance.now();}}
    endOfTurn(c);}
  AI.D=null;AI.ms=performance.now()-t0;AI.skipped=skipped;return AI.ms;
}
async function nextTurn(show){
  endOfTurn(G.me);await aiTurn(show);G.round++;G.date[1]++;if(G.date[1]>12){G.date[1]=1;G.date[0]++;}events();freshen(G.me);
}
