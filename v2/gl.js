// The land in three dimensions: one WebGL2 canvas below, the names and signs on a second one above it.
'use strict';
const GLC=document.createElement('canvas');GLC.id='land';cv.before(GLC);
const gl=GLC.getContext('webgl2',{antialias:true,alpha:false,stencil:true,powerPreference:'high-performance'});
if(!gl)location.replace('../');
const TINT={125:[92,96,92],198:[92,96,92],155:[138,62,50],199:[138,62,50],151:[176,120,84],142:[88,110,128],169:[158,132,92],127:[84,104,142],172:[96,124,132],171:[150,78,62]};
const HEAD=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
`;
const NOISE=`uniform bool wrap;
float hs(ivec2 p){uvec2 q=uvec2(p+4096)*uvec2(1597334677U,3812015801U);uint n=(q.x^q.y)*1597334677U;n^=n>>15;n*=2246822519U;n^=n>>13;return float(n>>8)/16777216.;}
float vn(vec2 p,int per){vec2 f=fract(p);ivec2 i=ivec2(floor(p)),j=i+1;if(wrap){i.x=((i.x%per)+per)%per;j.x=((j.x%per)+per)%per;}f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(hs(i),hs(ivec2(j.x,i.y)),f.x),mix(hs(ivec2(i.x,j.y)),hs(j),f.x),f.y);}
`;
// tiles: r owner + 1, g kind of land, b size of the town
const TILE=`uniform sampler2D T;uniform ivec2 N;
ivec2 tid(ivec2 t){if(wrap)t.x=((t.x%N.x)+N.x)%N.x;else t.x=clamp(t.x,0,N.x-1);t.y=clamp(t.y,0,N.y-1);return t;}
vec4 tile(ivec2 t){return floor(texelFetch(T,tid(t),0)*255.+.5);}
void nearest(vec2 p,out ivec2 t,out vec2 rel){float b=1e9,c0=floor(p.x/66.+.5);for(int i=-1;i<=1;i++){float c=c0+float(i),o=mod(c,2.)>.5?38.:0.,r=floor((p.y-o)/76.+.5);vec2 v=p-vec2(c*66.,r*76.+o);float e=dot(v,v);if(e<b){b=e;rel=v;t=ivec2(int(c),int(r));}}}
`;
const VS_FULL=HEAD+`out vec2 uv;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
// pass one: height, slope, coast and the natural colour of the land for the part of the map in view
const FS_BAKE=HEAD+NOISE+TILE+`uniform vec2 O,E;uniform float tx;in vec2 uv;layout(location=0)out vec4 A;layout(location=1)out vec4 B;
const float AMP[12]=float[12](4.,0.,9.,17.,40.,66.,7.,9.,7.,4.,4.,4.);
struct F{float land,amp,wood,sand,rock,town,urb,d0;};
F field(vec2 p,vec2 q){F f=F(0.,0.,0.,0.,0.,0.,0.,0.);float s=0.,l=0.;ivec2 t;vec2 r;nearest(p,t,r);f.d0=dot(r,r);vec4 me=tile(t);f.town=me.b;
  float c0=floor(q.x/66.+.5);for(int i=-1;i<=1;i++){float c=c0+float(i),o=mod(c,2.)>.5?38.:0.,r0=floor((q.y-o)/76.+.5);for(int j=-1;j<=1;j++){float y=r0+float(j);vec2 v=q-vec2(c*66.,y*76.+o);float w=exp(-dot(v,v)/2048.);vec4 k=tile(ivec2(int(c),int(y)));int g=int(k.g);s+=w;if(g!=1){l+=w;f.amp+=w*AMP[g];if(g>=6&&g<=8)f.wood+=w;if(g==2)f.sand+=w;if(g==4||g==5)f.rock+=w;if(k.b>0.)f.urb+=w*k.b*.2;}}}
  f.land=l/s;l=max(l,1e-4);f.amp/=l;f.wood/=l;f.sand/=l;f.rock/=l;f.urb/=l;return f;}
float hill(vec2 p){float a=.5,s=0.,k=1.;int per=N.x/2;vec2 q=p/132.;for(int i=0;i<4;i++){float n=1.-abs(vn(q,per)*2.-1.);s+=a*n*n*k;k=clamp(n*1.5,0.,1.);q*=2.;per*=2;a*=.52;}return s;}
vec2 warp(vec2 p){return p+(vec2(vn(p/33.,N.x*2)+.5*vn(p/16.5+7.,N.x*4),vn(p/33.+31.,N.x*2)+.5*vn(p/16.5+57.,N.x*4))-.75)*30.;}
float height(vec2 p,out F f){f=field(p,warp(p));float s=smoothstep(.5,.6,f.land),h=3.+f.amp*(.12+1.15*hill(p)),c=exp(-f.d0/(f.town>0.?2200.:760.));return s*mix(h,3.+f.amp*.35,c*.94);}
uniform float south;uniform vec2 lat;
void main(){vec2 p=O+uv*E;F f,g;float h=height(p,f),e=max(tx*1.2,2.6),hx=height(p+vec2(e,0.),g),hy=height(p+vec2(0.,e),g);vec3 n=normalize(vec3(h-hx,h-hy,e));A=vec4(h/128.,n.xy*.5+.5,1.);
  int per=N.x/4;float a=vn(p/264.,per),b=vn(p/66.,N.x),c=vn(p/16.5,N.x*4),d=vn(p/8.25+9.,N.x*8),y=mix(lat.x,lat.y,p.y/(float(N.y)*76.));      // y: degrees north
  vec3 green=mix(vec3(.225,.262,.13),vec3(.315,.312,.17),a),dry=vec3(.43,.385,.24),lush=vec3(.16,.235,.1),cold=vec3(.33,.33,.27);
  float heat=1.-smoothstep(12.,27.,abs(y)),frost=smoothstep(57.,66.,abs(y)+b*4.),arid=smoothstep(22.,29.,abs(y))*(1.-smoothstep(34.,41.,abs(y)));vec3 col=mix(green,lush,heat*.75);col=mix(col,dry,arid*.55);col=mix(col,cold,frost);
  // fields: small strips in different tones where people farm
  vec2 q=mat2(.82,.57,-.57,.82)*(p+vec2(vn(p/50.,N.x*2)*20.));vec2 cell=floor(q/vec2(15.,8.5));float k=hs(ivec2(cell)+77),farm=(1.-f.wood)*(1.-f.sand)*(1.-smoothstep(9.,17.,f.amp))*(1.-frost)*smoothstep(.36,.56,vn(p/110.+5.,N.x*3/5));vec2 z=abs(fract(q/vec2(15.,8.5))-.5);float edge=smoothstep(.5,.42,max(z.x,z.y));if(tx<9.&&!(wrap&&N.x*3%5!=0&&p.x>1e9))col=mix(col,mix(mix(vec3(.42,.385,.2),vec3(.225,.27,.115),step(.45,k)),vec3(.33,.26,.165),step(.8,k))*(.72+.28*edge),farm*.62*(1.-smoothstep(4.,9.,tx)));
  vec3 sand=mix(vec3(.6,.5,.335),vec3(.68,.585,.41),smoothstep(.3,.7,vn(vec2(p.x/33.+a*3.,p.y/11.),N.x*2)));col=mix(col,sand*(.93+.12*d),smoothstep(.25,.62,f.sand+(b-.5)*.2));
  col=mix(col,mix(vec3(.105,.145,.07),vec3(.15,.185,.085),c)*(.8+.4*d),smoothstep(.3,.62,f.wood+(c-.5)*.25)*(.92-.3*frost));
  float steep=1.-n.z;vec3 rock=mix(vec3(.33,.295,.24),vec3(.44,.405,.345),c*.6+d*.4);col=mix(col,rock,clamp(smoothstep(.06,.3,steep)*.55+f.rock*smoothstep(12.,34.,h)*.8,0.,1.));
  float snow=smoothstep(39.,52.,h+(d-.5)*14.+frost*22.-heat*18.);snow=max(snow,smoothstep(67.,71.,abs(y)+a*4.)*.88);col=mix(col,vec3(.8,.83,.86),snow*(1.-.5*smoothstep(.25,.5,steep)));
  col=mix(col,vec3(.36,.335,.29)*(.85+.3*step(.5,hs(ivec2(floor(q/5.)))) ),f.town>0.?f.urb*smoothstep(1500.,300.,f.d0):0.);
  col=mix(vec3(.56,.5,.37),col,smoothstep(.535,.6,f.land));col*=.88+.24*d;B=vec4(col,f.land);}`;
const CAM=`uniform vec4 V;uniform vec4 Q;uniform vec2 at;uniform float period; // V: width, height, focal length, distance; Q: sin, cos, near, far
vec4 eye(vec2 p,float h){vec2 d=p-at;float z=V.w-h*Q.x-d.y*Q.y;return vec4(d.x*V.z*2./V.x,(h*Q.y-d.y*Q.x)*V.z*2./V.y,(z*(Q.w+Q.z)-2.*Q.w*Q.z)/(Q.w-Q.z),z);}
`;
const VS_LAND=HEAD+CAM+`in vec2 g;uniform vec2 O,E,from;uniform float step_,morph;uniform sampler2D A;out vec2 P;out float Z;
void main(){P=from+(g-mod(g,2.)*morph)*step_;float h=textureLod(A,(P-O)/E,0.).r*128.;gl_Position=eye(P,h);Z=1.-(P.y-at.y)*Q.y/V.w;}`;
const SUN=`const vec3 S=vec3(-.545,-.47,.694);
vec3 tone(vec3 c){c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./1.12));}
vec3 finish(vec3 c,float z,vec2 s){c=mix(c,vec3(.36,.42,.46),smoothstep(1.12,1.95,z)*.5);s=s*2.-1.;return tone(c)*(1.-.2*dot(s,s));}
`;
const FS_LAND=HEAD+TILE.replace('uniform sampler2D T;','uniform bool wrap;uniform sampler2D T;')+SUN+`uniform sampler2D A,B,D,C,R;uniform vec2 O,E,at;uniform vec4 V,Q;uniform float zoom,tint,busy;in vec2 P;in float Z;out vec4 o;
vec3 own(float w){return texelFetch(C,ivec2(int(w),0),0).rgb;}
int flag(ivec2 t){return int(texelFetch(R,tid(t),0).r*255.+.5);}
const vec2 NB[6]=vec2[6](vec2(0.,-1.),vec2(.8666,-.499),vec2(.8666,.499),vec2(0.,1.),vec2(-.8666,.499),vec2(-.8666,-.499));
ivec2 nb(ivec2 t,int k){int o=t.x&1;return t+(k==0?ivec2(0,-1):k==1?ivec2(1,o-1):k==2?ivec2(1,o):k==3?ivec2(0,1):k==4?ivec2(-1,o):ivec2(-1,o-1));}
void main(){vec2 q=(P-O)/E;vec4 a=texture(A,q,-.4),b_=texture(B,q,-.4);vec3 alb=b_.rgb;float L=b_.a,land=smoothstep(.496,.512,L);vec3 d1=texture(D,P/210.).rgb,d2=texture(D,P/37.).rgb;vec2 nn=a.gb*2.-1.;
  ivec2 t;vec2 rel;nearest(P,t,rel);vec4 me=tile(t);int f=flag(t);float w=me.r;bool sea=me.g==1.;float bd=99.,gd=99.,rd=99.,wd=99.,ln=99.;
  for(int k=0;k<6;k++){ivec2 u=nb(t,k);float d=38.05-dot(rel,NB[k]);gd=min(gd,d);vec4 n=tile(u);if(sea){if(n.g!=1.&&d<ln){ln=d;w=n.r;}}else if(n.g!=1.&&n.r!=me.r)bd=min(bd,d);int g=flag(u);if((g&1)!=(f&1))rd=min(rd,d);if((g&2)!=(f&2))wd=min(wd,d);}
  float px=1./zoom;vec3 c;vec3 view=normalize(vec3(0.,Q.y,Q.x));
  if(land>.001){vec3 n=normalize(vec3(nn+(d2.xy-.5)*.34*smoothstep(.2,.8,zoom)+(d1.xy-.5)*.22,sqrt(max(.05,1.-dot(nn,nn)))));alb*=.8+.4*d1.z;alb*=.86+.28*mix(.5,d2.z,smoothstep(.25,.9,zoom));
    if(w>0.){vec3 m=own(w);float l=dot(alb,vec3(.3,.59,.11));alb=mix(alb,m*(l*2.1+.16),tint);float glow=exp(-bd/(13.+5.*px));alb=mix(alb,m*(.5+l*1.1),glow*.62);}
    float sun=max(dot(n,S),0.),sky=.5+.5*n.z;c=alb*(vec3(2.5,2.28,1.92)*sun+vec3(.5,.6,.76)*sky*.8);
    c=mix(c,vec3(.035,.035,.03),(1.-smoothstep(1.1*px+.7,1.9*px+1.5,bd))*.86);}
  vec3 deep=vec3(.03,.082,.118),mid=vec3(.062,.165,.2),shoal=vec3(.17,.31,.31);float dp=smoothstep(.5,.02,L);vec3 wc=mix(mix(shoal,mid,smoothstep(0.,.42,dp)),deep,smoothstep(.35,1.,dp));vec2 wn=(d1.xy-.5)*.5+(d2.xy-.5)*.55*smoothstep(.15,.7,zoom);vec3 nw=normalize(vec3(wn*.42,1.)),hv=normalize(S+view);wc*=.86+.3*d1.z+.25*(nw.x+nw.y);wc+=vec3(.85,.86,.8)*pow(max(dot(nw,hv),0.),90.)*.22;
  float foam=smoothstep(.42+.04*(d2.x-.5),.497,L)*(1.-land);wc=mix(wc,vec3(.62,.72,.72),foam*foam*(.28+.35*d2.y));
  c=mix(wc*1.5,c,land);
  c*=1.-.16*(1.-smoothstep(.4*px,1.*px+.7,gd))*smoothstep(.34,.6,zoom)*(sea?.45:1.);
  float on=1.-smoothstep(1.5*px,2.4*px,rd);if((f&1)!=0){c=c*1.22+vec3(.045,.046,.034);c=mix(c,vec3(1.,.95,.74)*1.25,on*.9);c=mix(c,vec3(.9,.88,.7),(1.-smoothstep(.5*px,1.2*px,gd))*.24);}else if(busy>.5)c*=.8;
  if((f&2)!=0){c=mix(c,vec3(.85,.14,.07),.24);c=mix(c,vec3(1.5,.32,.18),1.-smoothstep(1.4*px,2.4*px,gd-1.));}
  if((f&4)!=0)c=mix(c,vec3(1.45,1.12,.42),1.-smoothstep(1.8*px,2.9*px,gd-.6));if((f&8)!=0)c=mix(c,vec3(.95,.93,.82),(1.-smoothstep(1.2*px,2.*px,gd-.6))*.9);
  if((f&16)!=0){float s=1.-smoothstep(2.*px,3.2*px,abs(gd-4.));c=mix(c,(f&32)!=0?vec3(.42,1.02,.55):vec3(1.3,1.,.32),s);}
  if(!wrap){vec2 m=vec2(float(N.x)*66.,float(N.y)*76.),v=max(-P-vec2(33.,38.),P-m+vec2(33.,0.));float e=max(v.x,v.y);c=mix(c,vec3(.02,.024,.026),smoothstep(0.,60.,e)*.94);}
  o=vec4(finish(c,Z,gl_FragCoord.xy/V.xy/DPR_),1.);}`;
// solids, many copies in one call: place, turn, size and three colours for each
const VS_SOLID=HEAD+CAM+`layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in float part;layout(location=3)in vec4 i0;layout(location=4)in vec4 i1;layout(location=5)in vec3 a;layout(location=6)in vec3 b;layout(location=7)in vec3 c;
uniform sampler2D A;uniform vec2 O,E;uniform float flat_,shadow;uniform vec3 PT[16];out vec3 K;out vec3 M;out float Z;
void main(){float k=floor(part),sh=fract(part)*2.;float cs=cos(i0.w),sn=sin(i0.w);vec3 q=p*i1.xyz;vec2 r=vec2(q.x*cs-q.y*sn,q.x*sn+q.y*cs);vec3 m=n/i1.xyz;M=normalize(vec3(m.x*cs-m.y*sn,m.x*sn+m.y*cs,m.z));vec2 g=i0.xy;float h=flat_>.5?0.:textureLod(A,(g-O)/E,0.).r*128.;
  if(shadow>.5){vec2 s=g+r+vec2(.785,.677)*(q.z+i0.z);float hs=flat_>.5?0.:textureLod(A,(s-O)/E,0.).r*128.;gl_Position=eye(s,max(hs,h-4.)+.7);}else gl_Position=eye(g+r,h+i0.z+q.z);
  K=(k<.5?a:k<1.5?b:k<2.5?c:PT[int(k)])*sh*i1.w;Z=gl_Position.w/V.w;}`;
const FS_SOLID=HEAD+SUN+`uniform vec4 V,Q;uniform float shadow,flat_;in vec3 K;in vec3 M;in float Z;out vec4 o;void main(){if(shadow>.5){o=vec4(.012,.016,.02,.46);return;}vec3 n=normalize(M),v=normalize(vec3(0.,Q.y,Q.x));if(dot(n,v)<-.12)n=-n;float s=max(dot(n,S),0.),k=.5+.5*n.z;vec3 h=normalize(S+v);vec3 c=K*(vec3(2.55,2.3,1.95)*s+vec3(.55,.64,.8)*(.35+.75*k))+vec3(.9,.86,.75)*pow(max(dot(n,h),0.),26.)*.07;o=vec4(flat_>.5?tone(c*1.1):finish(c,Z,gl_FragCoord.xy/V.xy/DPR_),1.);}`;
const VS_RAIL=HEAD+CAM+`in vec4 v;uniform vec2 O,E;uniform sampler2D A;out vec2 U;out float Z;void main(){U=v.zw;float h=textureLod(A,(v.xy-O)/E,0.).r*128.;gl_Position=eye(v.xy,h+.9);gl_Position.z-=.0006*gl_Position.w;Z=gl_Position.w/V.w;}`;
const FS_RAIL=HEAD+SUN+`uniform vec4 V;uniform float zoom;in vec2 U;in float Z;out vec4 o;void main(){float u=abs(U.x),near=smoothstep(.34,.6,zoom);vec3 c=vec3(.33,.3,.255);float a=smoothstep(1.,.72,u)*.86;float s=step(.42,fract(U.y/4.6))*step(u,.62);c=mix(c,vec3(.13,.095,.065),s*near);float r=smoothstep(.09,.05,abs(u-.36));c=mix(c,vec3(.5,.49,.47),r*near);c=mix(vec3(.07,.062,.05),c,near);a=mix(smoothstep(.62,.4,u)*.85,a,near);o=vec4(finish(c*1.35,Z,gl_FragCoord.xy/V.xy/DPR_),a);}`;
let GP={};
function prog(v,f,fix){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s.replaceAll('DPR_','dpr_').replace('precision highp sampler2D;','precision highp sampler2D;uniform float dpr_;'));gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost())console.error(gl.getShaderInfoLog(h));gl.attachShader(p,h);}
  (fix||[]).forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())console.error(gl.getProgramInfoLog(p));const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i),k=a.name.replace(/\[0\]$/,'');u[k]=[gl.getUniformLocation(p,a.name),a.type,a.size];}return{p,u};}
function use(q,o){gl.useProgram(q.p);for(const k in o){const u=q.u[k];if(!u)continue;const v=o[k],[l,t,n]=u;if(t===gl.FLOAT)gl.uniform1f(l,v);else if(t===gl.FLOAT_VEC2)gl.uniform2f(l,v[0],v[1]);else if(t===gl.FLOAT_VEC4)gl.uniform4f(l,...v);else if(t===gl.FLOAT_VEC3)gl.uniform3fv(l,v);else if(t===gl.INT_VEC2)gl.uniform2i(l,v[0],v[1]);else gl.uniform1i(l,v);}}
const tex=(w,h,fi,f,ty,d,lin,rep)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,fi,w,h,0,f,ty,d);const m=lin===2?gl.LINEAR_MIPMAP_LINEAR:lin?gl.LINEAR:gl.NEAREST;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,m);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,lin?gl.LINEAR:gl.NEAREST);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,rep?gl.REPEAT:gl.CLAMP_TO_EDGE);if(lin===2){gl.generateMipmap(gl.TEXTURE_2D);const a=gl.getExtension('EXT_texture_filter_anisotropic');if(a)gl.texParameterf(gl.TEXTURE_2D,a.TEXTURE_MAX_ANISOTROPY_EXT,4);}return t;};
const bind=(k,t)=>{gl.activeTexture(gl.TEXTURE0+k);gl.bindTexture(gl.TEXTURE_2D,t);};
const UNITS={A:0,B:1,D:2,C:3,R:4,T:5};
const NX=340,NY=260;const KEEP={};
function setupGL(){for(const k in KEEP)delete KEEP[k];BK=null;tileOf=null;MESH.clear();
  GP={bake:prog(VS_FULL,FS_BAKE),land:prog(VS_LAND,FS_LAND,['g']),solid:prog(VS_SOLID,FS_SOLID),rail:prog(VS_RAIL,FS_RAIL,['v'])};
  // grain: a slope in two directions and a tone, repeating without a seam
  const n=256,H_=new Float32Array(n*n),r=rnd(77);for(let o=0,s=8;o<5;o++,s*=2){const g=Float32Array.from({length:s*s},()=>r()),w=.5**o*1.2;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n*s,v=y/n*s,i=u|0,j=v|0,a=u-i,b=v-j,e=a*a*(3-2*a),f=b*b*(3-2*b),q=(k,l)=>g[(l%s)*s+k%s];H_[y*n+x]+=w*((q(i,j)*(1-e)+q(i+1,j)*e)*(1-f)+(q(i,j+1)*(1-e)+q(i+1,j+1)*e)*f);}}
  let lo=9,hi=-9;for(const v of H_){lo=Math.min(lo,v);hi=Math.max(hi,v);}const d=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const h=(a,b)=>H_[((b+n)%n)*n+(a+n)%n],k=(y*n+x)*4;d[k]=128+(h(x-1,y)-h(x+1,y))*620;d[k+1]=128+(h(x,y-1)-h(x,y+1))*620;d[k+2]=(H_[y*n+x]-lo)/(hi-lo)*255;d[k+3]=255;}
  KEEP.D=tex(n,n,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,d,2,true);
  const G_=new Float32Array((NX+1)*(NY+1)*2),I=new Uint32Array(NX*NY*6);let k=0;for(let y=0;y<=NY;y++)for(let x=0;x<=NX;x++){G_[k++]=x;G_[k++]=y;}k=0;for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){const a=y*(NX+1)+x;I.set([a,a+NX+1,a+1,a+1,a+NX+1,a+NX+2],k);k+=6;}
  KEEP.vao=gl.createVertexArray();gl.bindVertexArray(KEEP.vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,G_,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW);
  KEEP.rail=gl.createVertexArray();KEEP.railB=gl.createBuffer();gl.bindVertexArray(KEEP.rail);gl.bindBuffer(gl.ARRAY_BUFFER,KEEP.railB);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);KEEP.none=gl.createVertexArray();gl.bindVertexArray(null);}
// --- models ---------------------------------------------------------------------------------------------------------------------------------------
const MESH=new Map();
function mesh(k,f){let m=MESH.get(k);if(m)return m;const M=new Mesh();f(M);const vao=gl.createVertexArray(),inst=gl.createBuffer(),b=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(M.v),gl.STATIC_DRAW);for(const[i,n,o]of[[0,3,0],[1,3,12],[2,1,24]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,28,o);}
  m={vao,inst,n:M.v.length/7,L:[],still:null};aim(m,inst);gl.bindVertexArray(null);MESH.set(k,m);return m;}
function aim(m,b){gl.bindBuffer(gl.ARRAY_BUFFER,b);for(const[i,n,o]of[[3,4,0],[4,4,16],[5,3,32],[6,3,44],[7,3,56]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,68,o);gl.vertexAttribDivisor(i,1);}}
const lin=c=>c.map(v=>Math.pow(v/255,2)*.92);
const PAINT={d:[[104,106,96],[84,92,82],[62,68,62]],u:[[78,90,58],[132,120,84],[86,94,62]],a:[[92,98,62],[116,112,78],[82,88,58]],b:[[120,112,78],[138,122,86],[104,100,72]],j:[[122,112,72],[146,126,82],[108,98,66]],c:[[98,104,84],[104,112,122],[84,94,106]],f:[[94,104,84],[112,116,122],[88,96,108]],i:[[134,124,92],[118,120,98],[90,96,78]],x:[[108,106,84],[118,112,90],[88,90,74]]};
const paints={};const paintOf=k=>paints[k]||(paints[k]=PAINT[k].map((c,i)=>lin(c).map(v=>v*[1.25,1.75,1.5][i])).flat());
const model=(t,k)=>{const s=(t>=7&&t<=10||t===6||t===13||t===12)?k:(t<=5?'x':'x');return mesh(`${t}_${s}`,M=>BUILD[t](M,s));};
// --- the part of the map that is worked out: a little more than the view ---------------------------------------------------------------------------
let BK=null,tileOf=null,seen=null,tilesOld=true,colOld=true,flagKey='',PV=null,slow=0,quality=1;
const pitch=z=>{const t=Math.max(0,Math.min(1,(Math.log(z)-Math.log(.11))/(Math.log(.95)-Math.log(.11))));return 1.38-t*t*(3-2*t)*.5;};
function view(){const w=innerWidth,h=innerHeight,f=h/2/Math.tan(.27),D=f/cam.z,a=pitch(cam.z);return{w,h,f,D,s:Math.sin(a),c:Math.cos(a)};}
const wrapX=d=>WRAP?mod(d+W*TX/2,W*TX)-W*TX/2:d;
function project(x,y,h=0){const v=PV||view(),dx=wrapX(x-cam.x),dy=y-cam.y,z=v.D-h*v.s-dy*v.c;return[v.w/2+dx*v.f/z,v.h/2-(h*v.c-dy*v.s)*v.f/z,v.D/z];}
function ground_(X,Y,v=view()){const sx=(X-v.w/2)/v.f,sy=(v.h/2-Y)/v.f,dy=sy*v.D/(sy*v.c-v.s);return[cam.x+sx*(v.D-dy*v.c),cam.y+dy];}
const AMP_=[4,0,9,17,40,66,7,9,7,4,4,4],CODE=i=>{const t=terr[i];if(t===1)return 1;const w=WOOD[t],k=KIND[t]??0;return w==='leaf'?6:w==='fir'?7:w==='palm'?(WRAP&&i/W<78?6:8):k===10?0:k===7?6:k;};
function tileH(i){if(tileOf.c[i]===1)return 0;let s=1,a=AMP_[tileOf.c[i]];for(let k=0;k<6;k++){const n=near[i*6+k];if(n>=0&&tileOf.c[n]!==1){s+=.0596;a+=.0596*AMP_[tileOf.c[n]];}}return 3+a/s*.35;}
function tiles(){if(seen!==G){seen=G;tilesOld=colOld=stillsOld=true;}if(!tileOf||tileOf.terr!==terr){const c=new Uint8Array(N);for(let i=0;i<N;i++)c[i]=CODE(i);tileOf={terr,c,h:new Map()};for(const k of['T','R']){if(KEEP[k])gl.deleteTexture(KEEP[k]);}KEEP.T=KEEP.R=null;BK=null;tilesOld=colOld=true;flagKey='';}
  if(tilesOld){tilesOld=false;const d=new Uint8Array(N*4);for(let i=0;i<N;i++){d[i*4]=tileOf.c[i]===1?0:owner(i)+1;d[i*4+1]=tileOf.c[i];}for(const t of G.towns)if(tileOf.c[t.p]!==1)d[t.p*4+2]=t.k>10&&t.k<=15?t.k-10:t.k>20&&t.k<25?2:1;if(!KEEP.T)KEEP.T=tex(W,H,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,d);else{bind(5,KEEP.T);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,d);}colOld=true;}
  if(colOld){colOld=false;const d=new Uint8Array(1024);G.C.forEach((c,i)=>{if(i>254)return;const q=mix(c.col,[118,112,98],.3);d.set(q.map(v=>v*v/255),i*4+4);d[i*4+7]=255;});if(KEEP.C)gl.deleteTexture(KEEP.C);KEEP.C=tex(256,1,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,d);}
  const key=[sel?sel.p:-1,R?R.size:-1,spot,air?air.T.size:-1,hover,G.round,mode,G.id,G.sc?held():0,shots.length].join();if(key!==flagKey||!KEEP.R){flagKey=key;const d=new Uint8Array(N);if(R&&sel)for(const i of R.keys())if(i!==sel.p)d[i]|=1;if(air)for(const i of air.T)d[i]|=2;for(const q of shots)d[q.p]|=2;if(sel)d[sel.p]|=4;if(spot>=0&&!sel)d[spot]|=4;if(hover>=0&&mode==='battle')d[hover]|=8;if(G.sc&&mode==='battle')for(const i of G.sc.aims)d[i]|=16|(friend(G.me,owner(i))?32:0);if(!KEEP.R)KEEP.R=tex(W,H,gl.R8,gl.RED,gl.UNSIGNED_BYTE,d);else{bind(4,KEEP.R);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,W,H,gl.RED,gl.UNSIGNED_BYTE,d);}}}
let hover=-1;
// the land in view, with room below for mountains that stand up into it
function span(v){const t=-v.h*.04,b=v.h*1.02+80*v.c*cam.z,P_=[[0,t],[v.w,t],[0,b],[v.w,b]].map(q=>ground_(...q,v)),X=P_.map(q=>q[0]),Y=P_.map(q=>q[1]);return[Math.min(...X),Math.max(...X),Math.min(...Y),Math.max(...Y)];}
// steps are powers of two counted from the corner of the map; between two sizes every other point slides into its neighbour
function net(v){const[x0,x1,y0,y1]=span(v),c=Math.max((x1-x0)/(NX-6),(y1-y0)/(NY-6),3/cam.z),s=2**Math.ceil(Math.log2(c)),t=Math.max(0,Math.min(1,(c/s-.7)/.3)),q=s*2,from=[Math.floor(x0/q)*q,Math.floor(y0/q)*q];return{from,step:s,morph:t*t*(3-2*t),rows:Math.min(NY,Math.ceil((y1-from[1])/q)*2+2)};}
function bake(v){const[x0,x1,y0,y1]=span(v);
  if(BK){let o=BK.O[0];const m=o+BK.E[0]/2,k=WRAP?Math.round((cam.x-m)/(W*TX))*W*TX:0;if(k){BK.O=[o+k,BK.O[1]];stills();}o=BK.O[0];if(x0>=o&&x1<=o+BK.E[0]&&y0>=BK.O[1]&&y1<=BK.O[1]+BK.E[1]&&cam.z<BK.z*1.45&&cam.z>BK.z*.62&&!BK.old)return;}
  const px=x1-x0,py=y1-y0,mx=px*.2,my=py*.2,E=[px+2*mx,py+2*my],O=[x0-mx,y0-my],cap=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),innerWidth>1000?2560:2048),k=DPR*quality,w=Math.min(cap,Math.ceil(E[0]*cam.z*k*.92/64)*64),h=Math.min(cap,Math.ceil(E[1]*cam.z*k*.92/64)*64);
  if(!KEEP.fb||KEEP.fb.w<w||KEEP.fb.h<h||KEEP.fb.w>w*1.8){if(KEEP.fb){gl.deleteTexture(KEEP.A);gl.deleteTexture(KEEP.B);gl.deleteFramebuffer(KEEP.fb.f);}KEEP.A=tex(w,h,gl.RGB10_A2,gl.RGBA,gl.UNSIGNED_INT_2_10_10_10_REV,null,2);KEEP.B=tex(w,h,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,null,2);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,KEEP.A,0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT1,gl.TEXTURE_2D,KEEP.B,0);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);KEEP.fb={f,w,h};}
  [KEEP.fb.w,KEEP.fb.h].forEach((n,k)=>{const t=E[k]/n;O[k]=Math.round(O[k]/t)*t;});
  gl.bindFramebuffer(gl.FRAMEBUFFER,KEEP.fb.f);gl.viewport(0,0,KEEP.fb.w,KEEP.fb.h);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.STENCIL_TEST);bind(0,null);bind(1,null);bind(5,KEEP.T);
  use(GP.bake,{T:5,N:[W,H],wrap:WRAP,O,E,tx:E[0]/KEEP.fb.w,lat:latitudes()});gl.bindVertexArray(KEEP.none);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindFramebuffer(gl.FRAMEBUFFER,null);for(const t of[KEEP.A,KEEP.B]){bind(0,t);gl.generateMipmap(gl.TEXTURE_2D);}BK={O,E,z:cam.z};stills();}
// degrees north at the upper and lower edge
const latitudes=()=>WRAP?[74,-46]:(G.sc&&G.sc.lat?G.sc.lat:[49,47]);
const inBake=f=>{const x0=Math.floor(BK.O[0]/TX),x1=Math.ceil((BK.O[0]+BK.E[0])/TX),y0=Math.max(0,Math.floor(BK.O[1]/TY)-1),y1=Math.min(H-1,Math.ceil((BK.O[1]+BK.E[1])/TY));for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(!WRAP&&(x<0||x>=W))continue;f(y*W+mod(x,W),x*TX,y*TY+(x&1?TY/2:0));}};
const TREE={fir:[[.052,.085,.045],[.07,.105,.052]],leaf:[[.088,.125,.048],[.125,.15,.058]],palm:[[.1,.16,.05],[.13,.18,.06]]};
const WALL=[[.58,.52,.43],[.5,.45,.37],[.62,.58,.5],[.46,.42,.37]],ROOF=[[.34,.17,.12],[.27,.145,.11],[.2,.2,.21],[.31,.21,.15]];
// trees, houses and lines stand still: they are listed once for each part worked out
function stills(){const S=new Map(),z=cam.z,put=(k,x,y,r,s,sh,a,b=a,c=a)=>{let l=S.get(k);if(!l)S.set(k,l=[]);l.push(x,y,0,r,s[0],s[1],s[2],sh,...a,...b,...c);};
  const rl=[];if(z>.17)inBake((i,x,y)=>{if(!G.rail[i])return;for(const p of rails(railNo(i))[2]){let d=0;for(let k=0;k<p.length-1;k++){const a=p[k],b=p[k+1],n=q=>{const u=p[Math.max(0,q-1)],w=p[Math.min(p.length-1,q+1)],l=Math.hypot(w[0]-u[0],w[1]-u[1])||1;return[-(w[1]-u[1])/l,(w[0]-u[0])/l];},g=Math.hypot(b[0]-a[0],b[1]-a[1]),r=z>.45?5.2:Math.min(9,3.4/z*.8),m=n(k),o=n(k+1),V=(q,e,s,t)=>[x+q[0]+e[0]*r*s,y+q[1]+e[1]*r*s,s,t],A=V(a,m,-1,d),B=V(a,m,1,d),C=V(b,o,-1,d+g),D=V(b,o,1,d+g);rl.push(...A,...B,...C,...C,...B,...D);d+=g;}}});
  gl.bindBuffer(gl.ARRAY_BUFFER,KEEP.railB);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(rl),gl.DYNAMIC_DRAW);KEEP.railN=rl.length/4;
  if(z>.3)inBake((i,x,y)=>{const c=tileOf.c[i],t=G.townAt.get(i);if(t){town(t,x,y,put);return;}if(c<6||c>8)return;const r=rnd(i*7+3),k=c===6?'leaf':c===7?'fir':'palm',n=(z>.55?15:8)*(c===8?.8:1);for(let j=0;j<n;j++){const a=j*2.4+r()*.9,d=Math.sqrt((j+.6)/n)*35,q=TREE[k],h=(c===7?14:c===8?15:12)*(.75+r()*.5)*(z>.55?1:1.3);if(G.rail[i]&&d<13)continue;put(k,x+Math.cos(a)*d,y+Math.sin(a)*d*1.04,r()*6,[h*1.05,h*1.05,h],1,mix(q[0],q[1],r()));}});
  for(const m of MESH.values())m.still=null;for(const[k,l]of S){const m=mesh(k,LANDM[k]);if(!m.buf)m.buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,m.buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(l),gl.DYNAMIC_DRAW);m.still=l.length/17;}}
function town(t,x,y,put){const r=rnd(t.p*3+11),k=t.k,near_=cam.z>.55;const home=(n,R,big)=>{for(let j=0;j<n;j++){const a=j*2.4+r(),d=Math.sqrt((j+.7)/n)*R,e=1-d/R,tall=big&&r()<e*.75,s=near_?1:1.35,w=(tall?5.6:4.6)*(.8+r()*.6)*s,l=(tall?6.5:6.4)*(.8+r()*.7)*s,h=(tall?6+r()*7*e:3.4+r()*1.8)*s,q=WALL[r()*4|0].map(v=>v*.62),f=ROOF[r()*4|0];put(tall?'block':'house',x+Math.cos(a)*d*1.12,y+Math.sin(a)*d,(r()*4|0)*1.5708+r()*.3+.3,[l,w,h],1,q);}};
  if(k>10&&k<=15){const n=k-10;home([0,7,12,19,28,38][n]*(near_?1:.55)|0,[0,13,17,22,27,31][n],n>2);if(n>1)put('spire',x+3,y-6,.4,[4+n*.6,4+n*.6,4+n*.7],1,[1,1,1]);}
  else if(k>20&&k<25){put('works',x,y-2,.25,[8+k-20,8+k-20,7+k-20],1,[1,1,1]);home(5,24);}else if(k>30)put('dock',x,y,.2,[10,10,10],1,[1,1,1]);else home(4,13);}
// --- drawing --------------------------------------------------------------------------------------------------------------------------------------
const FIX=PART.flat();
function solids(v,sh,L,flat=0){use(GP.solid,{...v,PT:FIX,shadow:sh,flat_:flat,A:0,dpr_:DPR*quality});gl.uniform3fv(GP.solid.u.PT[0],FIX);for(const[m,b,n]of L){gl.bindVertexArray(m.vao);aim(m,b);gl.drawArraysInstanced(gl.TRIANGLES,0,m.n,n);}}
const HEADING=new WeakMap();
function scenePaint(now){const v=PV=view();tiles();bake(v);const w=GLC.width,h=GLC.height,U={V:[v.w,v.h,v.f,v.D],Q:[v.s,v.c,v.D*.22,v.D*3.4],at:[cam.x,cam.y],O:BK.O,E:BK.E,zoom:cam.z,A:0,B:1,D:2,C:3,R:4,T:5,N:[W,H],wrap:WRAP,dpr_:DPR*quality};
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.clearColor(.05,.09,.12,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);for(const k in UNITS)bind(UNITS[k],KEEP[k]);
  const t=Math.max(0,Math.min(1,(.62-cam.z)/.4));const M_=net(v);use(GP.land,{...U,from:M_.from,step_:M_.step,morph:M_.morph,tint:mode==='battle'?.2+.34*t:.36+.2*t,busy:R&&sel?1:0});gl.bindVertexArray(KEEP.vao);gl.drawElements(gl.TRIANGLES,NX*M_.rows*6,gl.UNSIGNED_INT,0);
  if(KEEP.railN){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);use(GP.rail,U);gl.bindVertexArray(KEEP.rail);gl.drawArrays(gl.TRIANGLES,0,KEEP.railN);gl.depthMask(true);gl.disable(gl.BLEND);}
  const L=[];for(const m of MESH.values())if(m.still)L.push([m,m.buf,m.still]);
  if(cam.z>=NEAR&&G){const D=new Map(),add=(m,q)=>{let l=D.get(m);if(!l)D.set(m,l=[]);l.push(...q);},k=Math.max(1.18,Math.min(1.62,.98/cam.z));
    inView((i,x,y)=>{const u=G.at[i];if(!u)return;const o=place(u,x,y,now),boat=tileOf.c[i]===1&&u.t<15||walk&&walk.u===u&&u.t<15&&tileOf.c[o[2]]===1,s=nation(G.C[u.c].of),m=model(boat?20:BUILD[u.t]?u.t:1,s),done=u.c===G.me&&!busy&&u.mp<=0&&u.shot,right=friend(u.c,G.me),r=o[3]??HEADING.get(u)??(right?.42:2.72),c=paintOf(s),z=u.t>=15&&u.t<35||boat?k*.92:u.t>=35?k:k*(u.t<=5?1.26:1.06);add(m,[o[0],o[1],boat||u.t>=15&&u.t<35?.3:0,r,z,z,z,done?.58:1,...c]);if(u.dug)add(mesh('dig',LANDM.dig),[o[0],o[1],0,right?0:3.14,1.05,1.05,1.05,1,1,1,1,1,1,1,1,1,1]);});
    for(const[m,l]of D){gl.bindBuffer(gl.ARRAY_BUFFER,m.inst);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(l),gl.DYNAMIC_DRAW);L.push([m,m.inst,l.length/17]);}}
  if(L.length){solids(U,0,L);gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.EQUAL,0,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-1,-2);solids(U,1,L);gl.disable(gl.POLYGON_OFFSET_FILL);gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.STENCIL_TEST);}gl.bindVertexArray(null);}
const NEAR=.45;
function inView(f){const v=PV||view(),a=ground_(0,-30,v),b=ground_(v.w,-30,v),c=ground_(0,v.h+50,v),x0=Math.floor(Math.min(a[0],c[0])/TX)-1,x1=Math.ceil(b[0]/TX)+1,y0=Math.max(0,Math.floor(a[1]/TY)-1),y1=Math.min(H-1,Math.ceil(c[1]/TY)+1);for(let y=y0;y<=y1;y++)for(const odd of[0,1])for(let x=x0;x<=x1;x++)if((x&1)===odd&&(WRAP||x>=0&&x<W))f(y*W+mod(x,W),x*TX,y*TY+(odd?TY/2:0));}
// where a formation stands now: on its tile, or on its way there
function place(u,x,y,now){if(!walk||walk.u!==u)return[x,y,u.p];const t=now-walk.t0,n=walk.path;let k=0,s=0;while(k<n.length-1&&s+walk.d[k]<=t)s+=walk.d[k++];if(k>=n.length-1){const a=n[n.length-2],b=n[n.length-1];if(a!==undefined){const A=px(a%W,a/W|0),B=px(b%W,b/W|0);HEADING.set(u,Math.atan2(B[1]-A[1],wrapX(B[0]-A[0])));}walk=null;dirty=true;return[x,y,u.p];}
  const f=(t-s)/walk.d[k],a=n[k],b=n[k+1],A=px(a%W,a/W|0),B=px(b%W,b/W|0),q=wrapX(B[0]-A[0]),X=A[0]+q*f;return[x+wrapX(X-x),A[1]+(B[1]-A[1])*f,f<.5?a:b,Math.atan2(B[1]-A[1],q)];}
// a single model as a picture for the panels
const PHOTO=new Map();
function photo(key,build,k,z=3.1,rot=.55,tilt=.52,lift=0){let c=PHOTO.get(key);if(c)return c;const w=184,h=144,s=3;c=document.createElement('canvas');c.width=w*2;c.height=h*2;c.w=92;c.h=72;PHOTO.set(key,c);const m=mesh(key,build),rb=[gl.createRenderbuffer(),gl.createRenderbuffer()],f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.bindRenderbuffer(gl.RENDERBUFFER,rb[0]);gl.renderbufferStorage(gl.RENDERBUFFER,gl.RGBA8,w*s,h*s);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,rb[0]);gl.bindRenderbuffer(gl.RENDERBUFFER,rb[1]);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH24_STENCIL8,w*s,h*s);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_STENCIL_ATTACHMENT,gl.RENDERBUFFER,rb[1]);
  gl.viewport(0,0,w*s,h*s);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);const fo=h/2/Math.tan(.2),D=fo/z,U={V:[w,h,fo,D],Q:[Math.sin(tilt),Math.cos(tilt),D*.3,D*3],at:[0,-4],O:[0,0],E:[1,1]};bind(0,KEEP.D);gl.bindBuffer(gl.ARRAY_BUFFER,m.inst);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,lift,rot,1,1,1,1,...paintOf(k)]),gl.DYNAMIC_DRAW);
  gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.EQUAL,0,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);gl.depthMask(false);if(!lift)solids(U,1,[[m,m.inst,1]],1);gl.depthMask(true);gl.disable(gl.STENCIL_TEST);solids(U,0,[[m,m.inst,1]],1);const d=new Uint8Array(w*s*h*s*4);gl.readPixels(0,0,w*s,h*s,gl.RGBA,gl.UNSIGNED_BYTE,d);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(f);rb.forEach(q=>gl.deleteRenderbuffer(q));gl.bindVertexArray(null);
  const q=document.createElement('canvas');q.width=w*s;q.height=h*s;const g=q.getContext('2d'),I=g.createImageData(w*s,h*s),l=w*s*4;for(let y=0;y<h*s;y++)I.data.set(d.subarray((h*s-1-y)*l,(h*s-y)*l),y*l);g.putImageData(I,0,0);const e=c.getContext('2d');e.imageSmoothingQuality='high';e.drawImage(q,0,0,w*2,h*2);return c;}
function unitArt(t,of){const k=nation(of),b=BUILD[t]?t:1,s=t>=7&&t<=10||t===6||t===13||t===12?k:'x';return photo(`${b}_${s}`+(s===k?'':'|'+k),M=>BUILD[b](M,s),k,t>=15&&t<=19?1.95:t>=35?2.9:t<=5?3.9:3.05,t>=15&&t<=19?.42:.6,t<=5?.42:.5);}
function airArt(k){return photo('air'+k,M=>AIRM[k](M),'a','ml i'.includes(k)&&k!==' '?2.5:2.15,'mil'.includes(k)?.3:-.7,'mil'.includes(k)?.3:.8,4);}
