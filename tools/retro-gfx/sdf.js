/* Mini-Renderer für vorgerenderte Figuren: Modelle als Abstandsfunktionen (GLSL), beleuchtet wie im 3D-Studio, danach auf Spielgröße verkleinert. */
const LIB = `#version 300 es
precision highp float; precision highp int; out vec4 O; uniform vec2 R; uniform vec4 V; uniform float U[40]; uniform float Yaw, Pit;
struct M { float d; vec3 c; float g; float f; };   // Abstand, Farbe, Glanz (>1 = leuchtet), Fell
float h1(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return ns(p)*.5+ns(p*2.1)*.3+ns(p*4.3)*.2;}
mat2 rt(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float el(vec3 p,vec3 c,vec3 r){p-=c;float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/max(b,1e-4);}
float elr(vec3 p,vec3 c,vec3 r,float a){p-=c;p.xy=rt(-a)*p.xy;return el(p,vec3(0),r);}
float cp(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 ba=b-a,pa=p-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(r1,r2,h);}
float tor(vec3 p,vec3 c,float R1,float r){p-=c;return length(vec2(length(p.xz)-R1,p.y))-r;}
float box(vec3 p,vec3 c,vec3 b,float r){vec3 q=abs(p-c)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cone(vec3 p,vec3 a,vec3 b,float r){return cp(p,a,b,r,.15);}
M U_(M a,M b,float k){float h=clamp(.5+.5*(a.d-b.d)/k,0.,1.);M r;r.d=mix(a.d,b.d,h)-k*h*(1.-h);float q=smoothstep(.35,.65,h);r.c=mix(a.c,b.c,q);r.g=mix(a.g,b.g,q);r.f=mix(a.f,b.f,q);return r;}
M u_(M a,M b){if(b.d<a.d)return b;return a;}
float cut(float a,float b,float k){float h=clamp(.5-.5*(a+b)/k,0.,1.);return mix(a,-b,h)+k*h*(1.-h);}
M eye(M m,vec3 p,vec3 c,float r,vec3 look,float lid,vec3 iris,vec3 skin){float d=length(p-c)-r;vec3 n=normalize(p-c),l=normalize(look);float q=dot(n,l);vec3 col=q>.93?vec3(.02,.01,.03):q>.80?iris:vec3(.97,.96,.93);m=u_(m,M(d,col,.95,0.));if(lid>0.){float dl=length(p-c)-r*1.13;dl=max(dl,-(n.y-(1.-2.*lid))*r);m=u_(m,M(dl,skin,.2,.3));}return m;}
`;
const MAIN = `
vec3 nor(vec3 p){vec2 e=vec2(.06,-.06);return normalize(e.xyy*map(p+e.xyy).d+e.yyx*map(p+e.yyx).d+e.yxy*map(p+e.yxy).d+e.xxx*map(p+e.xxx).d);}
void main(){vec2 q=(gl_FragCoord.xy/R)*V.zw+V.xy;vec3 ro=vec3(q,140.),rd=vec3(0,0,-1);
 mat2 A=rt(Pit),B=rt(Yaw);ro.yz=A*ro.yz;rd.yz=A*rd.yz;ro.xz=B*ro.xz;rd.xz=B*rd.xz;
 float t=40.;M m;bool hit=false;for(int i=0;i<150;i++){m=map(ro+rd*t);if(m.d<.03){hit=true;break;}t+=m.d*.8;if(t>260.)break;}if(!hit){O=vec4(0);return;}
 vec3 p=ro+rd*t,n=nor(p);
 if(m.f>0.){vec3 s=vec3(1.1,.28,1.1);float a=ns(p*s*1.7),b=ns((p+vec3(.35,0,0))*s*1.7),c=ns((p+vec3(0,0,.35))*s*1.7);n=normalize(n+m.f*vec3(a-b,.0,a-c)*1.5);m.c*=mix(1.,.72+.56*ns(p*vec3(1.3,.35,1.3)),m.f);}
 vec3 L=normalize(vec3(-.5,.8,.62)),F=normalize(vec3(.8,.15,.5)),v=-rd;L.xz=B*L.xz;F.xz=B*F.xz;
 float sh=1.,tt=.8;for(int i=0;i<22;i++){float h=map(p+n*.2+L*tt).d;sh=min(sh,7.*h/tt);tt+=clamp(h,.4,3.);if(h<.02||tt>34.)break;}sh=clamp(sh,0.,1.);
 float ao=0.,sc=1.;for(int i=1;i<6;i++){float h=float(i)*.75;ao+=(h-map(p+n*h).d)*sc;sc*=.62;}ao=clamp(1.-ao*.34,0.,1.);
 float df=max(dot(n,L),0.),wr=max(dot(n,L)*.6+.4,0.),fl=max(dot(n,F),0.),sk=.5+.5*n.y,fr=pow(1.-max(dot(n,v),0.),3.);
 vec3 H=normalize(L+v);float g=min(m.g,1.),sp=pow(max(dot(n,H),0.),mix(8.,90.,g))*mix(.06,1.1,g);
 vec3 c=m.c*(vec3(1.32,1.2,1.0)*(df*.82+wr*.2)*mix(.25,1.,sh)+vec3(.22,.3,.52)*fl*.75*ao+mix(vec3(.2,.13,.24),vec3(.34,.42,.6),sk)*ao*.78)+sp*sh*vec3(1.,.95,.85);
 c+=fr*sk*ao*vec3(.5,.62,.85)*(.45+g*.4);if(m.g>1.)c=mix(c,m.c*1.35,clamp(m.g-1.,0.,1.));
 c=c/(1.+max(c-.8,0.)*.6);c=pow(max(c,0.),vec3(.86));c=mix(c,c*c*(3.-2.*c),.45);O=vec4(clamp(c,0.,1.),1);}`;
module.exports = { LIB, MAIN };
