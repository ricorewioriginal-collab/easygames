/*! FUNKELFALL – Quellen: funkelfall-src/ · enthaelt three.js (MIT) */
(()=>{var vd=0,vh=1,_d=2;var wa=1,hl=2,Ar=3,bn=0,ei=1,Ye=2,Ns=0,Rr=1,Gn=2,_h=3,bh=4,ul=5;var ks=100,bd=101,Md=102,Sd=103,wd=104,Td=200,dl=201,Ed=202,Ad=203,Mh=204,Ta=205,Rd=206,Cd=207,Id=208,Pd=209,Ld=210,Dd=211,Nd=212,kd=213,Fd=214,Lo=0,Do=1,No=2,mr=3,ko=4,Fo=5,zo=6,Uo=7,fl=0,zd=1,Ud=2,Hi=0,Sh=1,wh=2,Th=3,Eh=4,Ah=5,Rh=6,Ch=7,uh="attached",Od="detached",Ih=300,Vn=301,hs=302,Ea=303,Aa=304,gr=1e3,gn=1001,Oo=1002,Le=1003,pl=1004;var Ph=1005;var ti=1006,Bd=1007;var Wn=1008;var Mi=1009,Lh=1010,Dh=1011,Cr=1012,ml=1013,rn=1014,Si=1015,di=1016,gl=1017,xl=1018,Fs=1020,Nh=35902,kh=35899,Fh=1021,zh=1022,Gi=1023,yn=1026,Mn=1027,yl=1028,vl=1029,us=1030,_l=1031;var bl=1033,Ra=33776,Ca=33777,Ia=33778,Pa=33779,Ml=35840,Sl=35841,wl=35842,Tl=35843,El=36196,Al=37492,Rl=37496,Cl=37488,Il=37489,La=37490,Pl=37491,Ll=37808,Dl=37809,Nl=37810,kl=37811,Fl=37812,zl=37813,Ul=37814,Ol=37815,Bl=37816,Hl=37817,Gl=37818,Vl=37819,Wl=37820,ql=37821,Xl=36492,$l=36494,Yl=36495,Zl=36283,Jl=36284,Da=36285,Kl=36286;var ea=2300,Bo=2301,Io=2302,dh=2303,fh=2400,ph=2401,mh=2402;var Hd=3200;var jl=0,Gd=1,qn="",He="srgb",ia="srgb-linear",na="linear",me="srgb";var Po=7680;var Vd=519,Wd=512,qd=513,Xd=514,Uh=515,$d=516,Yd=517,Oh=518,Bh=519,Hh=35044,Na=35048;var Gh="300 es",Oi=2e3,xr=2001;function Op(n){for(let t=n.length-1;t>=0;--t)if(n[t]>=65535)return!0;return!1}var Bp={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(Bp.Float16Array=Float16Array);function Hp(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}function sa(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function Zd(){let n=sa("canvas");return n.style.display="block",n}var zu={},yr=null;function ra(...n){let t="THREE."+n.shift();yr?yr("log",t,...n):console.log(t,...n)}function Jd(n){let t=n[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=n[1];e&&e.isStackTrace?n[0]+=" "+e.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function kt(...n){n=Jd(n);let t="THREE."+n.shift();if(yr)yr("warn",t,...n);else{let e=n[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...n)}}function Ft(...n){n=Jd(n);let t="THREE."+n.shift();if(yr)yr("error",t,...n);else{let e=n[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...n)}}function xn(...n){let t=n.join(" ");t in zu||(zu[t]=!0,kt(...n))}function Kd(n,t,e){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(t,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:i()}}setTimeout(r,e)})}var jd={[Lo]:Lo,[No]:zo,[ko]:ko,[mr]:Fo,[Do]:Do,[zo]:No,[Uo]:Uo,[Fo]:mr},vn=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){let i=this._listeners;return i===void 0?!1:i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){let i=this._listeners;if(i===void 0)return;let s=i[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let i=e[t.type];if(i!==void 0){t.target=this;let s=i.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}},ci=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Uc=Math.PI/180,Ho=180/Math.PI;function ds(){let n=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(ci[n&255]+ci[n>>8&255]+ci[n>>16&255]+ci[n>>24&255]+"-"+ci[t&255]+ci[t>>8&255]+"-"+ci[t>>16&15|64]+ci[t>>24&255]+"-"+ci[e&63|128]+ci[e>>8&255]+"-"+ci[e>>16&255]+ci[e>>24&255]+ci[i&255]+ci[i>>8&255]+ci[i>>16&255]+ci[i>>24&255]).toLowerCase()}function ae(n,t,e){return Math.max(t,Math.min(e,n))}function Gp(n,t){return(n%t+t)%t}function Oc(n,t,e){return(1-e)*n+e*t}function Ql(n){return Math.pow(2,Math.floor(Math.log2(n)))}function tc(n){switch(n.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Qd(n,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return n;let e=tc(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(n/e,-1)}function tf(n,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return n;let e=tc(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(n*e)}var $h=class $h{constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,i=this.y,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6],this.y=s[1]*e+s[4]*i+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=ae(this.x,t.x,e.x),this.y=ae(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=ae(this.x,t,e),this.y=ae(this.y,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ae(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(ae(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let i=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*i-a*s+t.x,this.y=r*s+a*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};$h.prototype.isVector2=!0;var Lt=$h,Bi=class{constructor(t=0,e=0,i=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=s}static slerpFlat(t,e,i,s,r,a,o){let c=i[s+0],h=i[s+1],m=i[s+2],x=i[s+3],l=r[a+0],d=r[a+1],u=r[a+2],p=r[a+3];if(x!==p||c!==l||h!==d||m!==u){let g=c*l+h*d+m*u+x*p;g<0&&(l=-l,d=-d,u=-u,p=-p,g=-g);let f=1-o;if(g<.9995){let v=Math.acos(g),_=Math.sin(v);f=Math.sin(f*v)/_,o=Math.sin(o*v)/_,c=c*f+l*o,h=h*f+d*o,m=m*f+u*o,x=x*f+p*o}else{c=c*f+l*o,h=h*f+d*o,m=m*f+u*o,x=x*f+p*o;let v=1/Math.sqrt(c*c+h*h+m*m+x*x);c*=v,h*=v,m*=v,x*=v}}t[e]=c,t[e+1]=h,t[e+2]=m,t[e+3]=x}static multiplyQuaternionsFlat(t,e,i,s,r,a){let o=i[s],c=i[s+1],h=i[s+2],m=i[s+3],x=r[a],l=r[a+1],d=r[a+2],u=r[a+3];return t[e]=o*u+m*x+c*d-h*l,t[e+1]=c*u+m*l+h*x-o*d,t[e+2]=h*u+m*d+o*l-c*x,t[e+3]=m*u-o*x-c*l-h*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,s){return this._x=t,this._y=e,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let i=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,c=Math.sin,h=o(i/2),m=o(s/2),x=o(r/2),l=c(i/2),d=c(s/2),u=c(r/2);switch(a){case"XYZ":this._x=l*m*x+h*d*u,this._y=h*d*x-l*m*u,this._z=h*m*u+l*d*x,this._w=h*m*x-l*d*u;break;case"YXZ":this._x=l*m*x+h*d*u,this._y=h*d*x-l*m*u,this._z=h*m*u-l*d*x,this._w=h*m*x+l*d*u;break;case"ZXY":this._x=l*m*x-h*d*u,this._y=h*d*x+l*m*u,this._z=h*m*u+l*d*x,this._w=h*m*x-l*d*u;break;case"ZYX":this._x=l*m*x-h*d*u,this._y=h*d*x+l*m*u,this._z=h*m*u-l*d*x,this._w=h*m*x+l*d*u;break;case"YZX":this._x=l*m*x+h*d*u,this._y=h*d*x+l*m*u,this._z=h*m*u-l*d*x,this._w=h*m*x-l*d*u;break;case"XZY":this._x=l*m*x-h*d*u,this._y=h*d*x-l*m*u,this._z=h*m*u+l*d*x,this._w=h*m*x+l*d*u;break;default:kt("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let i=e/2,s=Math.sin(i);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,i=e[0],s=e[4],r=e[8],a=e[1],o=e[5],c=e[9],h=e[2],m=e[6],x=e[10],l=i+o+x;if(l>0){let d=.5/Math.sqrt(l+1);this._w=.25/d,this._x=(m-c)*d,this._y=(r-h)*d,this._z=(a-s)*d}else if(i>o&&i>x){let d=2*Math.sqrt(1+i-o-x);this._w=(m-c)/d,this._x=.25*d,this._y=(s+a)/d,this._z=(r+h)/d}else if(o>x){let d=2*Math.sqrt(1+o-i-x);this._w=(r-h)/d,this._x=(s+a)/d,this._y=.25*d,this._z=(c+m)/d}else{let d=2*Math.sqrt(1+x-i-o);this._w=(a-s)/d,this._x=(r+h)/d,this._y=(c+m)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<1e-8?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(ae(this.dot(t),-1,1)))}rotateTowards(t,e){let i=this.angleTo(t);if(i===0)return this;let s=Math.min(1,e/i);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let i=t._x,s=t._y,r=t._z,a=t._w,o=e._x,c=e._y,h=e._z,m=e._w;return this._x=i*m+a*o+s*h-r*c,this._y=s*m+a*c+r*o-i*h,this._z=r*m+a*h+i*c-s*o,this._w=a*m-i*o-s*c-r*h,this._onChangeCallback(),this}slerp(t,e){let i=t._x,s=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(i=-i,s=-s,r=-r,a=-a,o=-o);let c=1-e;if(o<.9995){let h=Math.acos(o),m=Math.sin(h);c=Math.sin(c*h)/m,e=Math.sin(e*h)/m,this._x=this._x*c+i*e,this._y=this._y*c+s*e,this._z=this._z*c+r*e,this._w=this._w*c+a*e,this._onChangeCallback()}else this._x=this._x*c+i*e,this._y=this._y*c+s*e,this._z=this._z*c+r*e,this._w=this._w*c+a*e,this.normalize();return this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},Yh=class Yh{constructor(t=0,e=0,i=0){this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Uu.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Uu.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*s,this.y=r[1]*e+r[4]*i+r[7]*s,this.z=r[2]*e+r[5]*i+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,i=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*i+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*i+r[10]*s+r[14])*a,this}applyQuaternion(t){let e=this.x,i=this.y,s=this.z,r=t.x,a=t.y,o=t.z,c=t.w,h=2*(a*s-o*i),m=2*(o*e-r*s),x=2*(r*i-a*e);return this.x=e+c*h+a*x-o*m,this.y=i+c*m+o*h-r*x,this.z=s+c*x+r*m-a*h,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*s,this.y=r[1]*e+r[5]*i+r[9]*s,this.z=r[2]*e+r[6]*i+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=ae(this.x,t.x,e.x),this.y=ae(this.y,t.y,e.y),this.z=ae(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=ae(this.x,t,e),this.y=ae(this.y,t,e),this.z=ae(this.z,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ae(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let i=t.x,s=t.y,r=t.z,a=e.x,o=e.y,c=e.z;return this.x=s*c-r*o,this.y=r*a-i*c,this.z=i*o-s*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return Bc.copy(this).projectOnVector(t),this.sub(Bc)}reflect(t){return this.sub(Bc.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(ae(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y,s=this.z-t.z;return e*e+i*i+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){let s=Math.sin(e)*t;return this.x=s*Math.sin(i),this.y=Math.cos(e)*t,this.z=s*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Yh.prototype.isVector3=!0;var B=Yh,Bc=new B,Uu=new Bi,Zh=class Zh{constructor(t,e,i,s,r,a,o,c,h){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,a,o,c,h)}set(t,e,i,s,r,a,o,c,h){let m=this.elements;return m[0]=t,m[1]=s,m[2]=o,m[3]=e,m[4]=r,m[5]=c,m[6]=i,m[7]=a,m[8]=h,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,s=e.elements,r=this.elements,a=i[0],o=i[3],c=i[6],h=i[1],m=i[4],x=i[7],l=i[2],d=i[5],u=i[8],p=s[0],g=s[3],f=s[6],v=s[1],_=s[4],b=s[7],M=s[2],S=s[5],y=s[8];return r[0]=a*p+o*v+c*M,r[3]=a*g+o*_+c*S,r[6]=a*f+o*b+c*y,r[1]=h*p+m*v+x*M,r[4]=h*g+m*_+x*S,r[7]=h*f+m*b+x*y,r[2]=l*p+d*v+u*M,r[5]=l*g+d*_+u*S,r[8]=l*f+d*b+u*y,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],a=t[4],o=t[5],c=t[6],h=t[7],m=t[8];return e*a*m-e*o*h-i*r*m+i*o*c+s*r*h-s*a*c}invert(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],a=t[4],o=t[5],c=t[6],h=t[7],m=t[8],x=m*a-o*h,l=o*c-m*r,d=h*r-a*c,u=e*x+i*l+s*d;if(u===0)return this.set(0,0,0,0,0,0,0,0,0);let p=1/u;return t[0]=x*p,t[1]=(s*h-m*i)*p,t[2]=(o*i-s*a)*p,t[3]=l*p,t[4]=(m*e-s*c)*p,t[5]=(s*r-o*e)*p,t[6]=d*p,t[7]=(i*c-h*e)*p,t[8]=(a*e-i*r)*p,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,s,r,a,o){let c=Math.cos(r),h=Math.sin(r);return this.set(i*c,i*h,-i*(c*a+h*o)+a+t,-s*h,s*c,-s*(-h*a+c*o)+o+e,0,0,1),this}scale(t,e){return xn("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Hc.makeScale(t,e)),this}rotate(t){return xn("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Hc.makeRotation(-t)),this}translate(t,e){return xn("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Hc.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,i=t.elements;for(let s=0;s<9;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}};Zh.prototype.isMatrix3=!0;var Gt=Zh,Hc=new Gt,Ou=new Gt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Bu=new Gt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Vp(){let n={enabled:!0,workingColorSpace:ia,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===me&&(s.r=kn(s.r),s.g=kn(s.g),s.b=kn(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===me&&(s.r=pr(s.r),s.g=pr(s.g),s.b=pr(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===qn?na:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[ia]:{primaries:t,whitePoint:i,transfer:na,toXYZ:Ou,fromXYZ:Bu,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:He},outputColorSpaceConfig:{drawingBufferColorSpace:He}},[He]:{primaries:t,whitePoint:i,transfer:me,toXYZ:Ou,fromXYZ:Bu,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:He}}}),n}var re=Vp();function kn(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function pr(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var Js,Go=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{Js===void 0&&(Js=sa("canvas")),Js.width=t.width,Js.height=t.height;let s=Js.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),i=Js}return i.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=sa("canvas");e.width=t.width,e.height=t.height;let i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);let s=i.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=kn(r[a]/255)*255;return i.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(kn(e[i]/255)*255):e[i]=kn(e[i]);return{data:e,width:t.width,height:t.height}}else return kt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Wp=0,vr=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Wp++}),this.uuid=ds(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Gc(s[a].image)):r.push(Gc(s[a]))}else r=Gc(s);i.url=r}return e||(t.images[this.uuid]=i),i}};function Gc(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?Go.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(kt("Texture: Unable to serialize Texture."),{})}var qp=0,Vc=new B,vi=class n extends vn{constructor(t=n.DEFAULT_IMAGE,e=n.DEFAULT_MAPPING,i=gn,s=gn,r=ti,a=Wn,o=Gi,c=Mi,h=n.DEFAULT_ANISOTROPY,m=qn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:qp++}),this.uuid=ds(),this.name="",this.source=new vr(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=h,this.format=o,this.internalFormat=null,this.type=c,this.offset=new Lt(0,0),this.repeat=new Lt(1,1),this.center=new Lt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Gt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=m,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Vc).x}get height(){return this.source.getSize(Vc).y}get depth(){return this.source.getSize(Vc).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let i=t[e];if(i===void 0){kt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){kt(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Ih)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case gr:t.x=t.x-Math.floor(t.x);break;case gn:t.x=t.x<0?0:1;break;case Oo:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case gr:t.y=t.y-Math.floor(t.y);break;case gn:t.y=t.y<0?0:1;break;case Oo:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};vi.DEFAULT_IMAGE=null;vi.DEFAULT_MAPPING=Ih;vi.DEFAULT_ANISOTROPY=1;var Jh=class Jh{constructor(t=0,e=0,i=0,s=1){this.x=t,this.y=e,this.z=i,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,s){return this.x=t,this.y=e,this.z=i,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,i=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*i+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*i+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*i+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*i+a[11]*s+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){let e=ae(t.w,-1,1);this.w=2*Math.acos(e);let i=Math.sqrt(1-e*e);return i<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/i,this.y=t.y/i,this.z=t.z/i),this}setAxisAngleFromRotationMatrix(t){let e,i,s,r,c=t.elements,h=c[0],m=c[4],x=c[8],l=c[1],d=c[5],u=c[9],p=c[2],g=c[6],f=c[10];if(Math.abs(m-l)<.01&&Math.abs(x-p)<.01&&Math.abs(u-g)<.01){if(Math.abs(m+l)<.1&&Math.abs(x+p)<.1&&Math.abs(u+g)<.1&&Math.abs(h+d+f-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let _=(h+1)/2,b=(d+1)/2,M=(f+1)/2,S=(m+l)/4,y=(x+p)/4,w=(u+g)/4;return _>b&&_>M?_<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(_),s=S/i,r=y/i):b>M?b<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(b),i=S/s,r=w/s):M<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(M),i=y/r,s=w/r),this.set(i,s,r,e),this}let v=Math.sqrt((g-u)*(g-u)+(x-p)*(x-p)+(l-m)*(l-m));return Math.abs(v)<.001&&(v=1),this.x=(g-u)/v,this.y=(x-p)/v,this.z=(l-m)/v,this.w=Math.acos((h+d+f-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=ae(this.x,t.x,e.x),this.y=ae(this.y,t.y,e.y),this.z=ae(this.z,t.z,e.z),this.w=ae(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=ae(this.x,t,e),this.y=ae(this.y,t,e),this.z=ae(this.z,t,e),this.w=ae(this.w,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ae(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Jh.prototype.isVector4=!0;var ne=Jh,Vo=class extends vn{constructor(t=1,e=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:ti,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=i.depth,this.scissor=new ne(0,0,t,e),this.scissorTest=!1,this.viewport=new ne(0,0,t,e),this.textures=[];let s=i.count;for(let r=0;r<s;r++)this.textures[r]=new vi({width:t,height:e,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:ti,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let r=0,a=this.textures.length;r<a;r++){let o=this.textures[r],c=o.images?o.images[0]:o.image;c.width=t,c.height=e,c.depth=i,o.isData3DTexture!==!0&&(o.isArrayTexture=c.depth>1)}let s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=t,s.image.height=e,s.image.depth=i),this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,i=t.textures.length;e<i;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new vr(s)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},ui=class extends Vo{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}},aa=class extends vi{constructor(t=null,e=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=Le,this.minFilter=Le,this.wrapR=gn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var Wo=class extends vi{constructor(t=null,e=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=Le,this.minFilter=Le,this.wrapR=gn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var cl=class cl{constructor(t,e,i,s,r,a,o,c,h,m,x,l,d,u,p,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,a,o,c,h,m,x,l,d,u,p,g)}set(t,e,i,s,r,a,o,c,h,m,x,l,d,u,p,g){let f=this.elements;return f[0]=t,f[4]=e,f[8]=i,f[12]=s,f[1]=r,f[5]=a,f[9]=o,f[13]=c,f[2]=h,f[6]=m,f[10]=x,f[14]=l,f[3]=d,f[7]=u,f[11]=p,f[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new cl().fromArray(this.elements)}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){let e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),i.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,i=t.elements,s=1/Ks.setFromMatrixColumn(t,0).length(),r=1/Ks.setFromMatrixColumn(t,1).length(),a=1/Ks.setFromMatrixColumn(t,2).length();return e[0]=i[0]*s,e[1]=i[1]*s,e[2]=i[2]*s,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*a,e[9]=i[9]*a,e[10]=i[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,i=t.x,s=t.y,r=t.z,a=Math.cos(i),o=Math.sin(i),c=Math.cos(s),h=Math.sin(s),m=Math.cos(r),x=Math.sin(r);if(t.order==="XYZ"){let l=a*m,d=a*x,u=o*m,p=o*x;e[0]=c*m,e[4]=-c*x,e[8]=h,e[1]=d+u*h,e[5]=l-p*h,e[9]=-o*c,e[2]=p-l*h,e[6]=u+d*h,e[10]=a*c}else if(t.order==="YXZ"){let l=c*m,d=c*x,u=h*m,p=h*x;e[0]=l+p*o,e[4]=u*o-d,e[8]=a*h,e[1]=a*x,e[5]=a*m,e[9]=-o,e[2]=d*o-u,e[6]=p+l*o,e[10]=a*c}else if(t.order==="ZXY"){let l=c*m,d=c*x,u=h*m,p=h*x;e[0]=l-p*o,e[4]=-a*x,e[8]=u+d*o,e[1]=d+u*o,e[5]=a*m,e[9]=p-l*o,e[2]=-a*h,e[6]=o,e[10]=a*c}else if(t.order==="ZYX"){let l=a*m,d=a*x,u=o*m,p=o*x;e[0]=c*m,e[4]=u*h-d,e[8]=l*h+p,e[1]=c*x,e[5]=p*h+l,e[9]=d*h-u,e[2]=-h,e[6]=o*c,e[10]=a*c}else if(t.order==="YZX"){let l=a*c,d=a*h,u=o*c,p=o*h;e[0]=c*m,e[4]=p-l*x,e[8]=u*x+d,e[1]=x,e[5]=a*m,e[9]=-o*m,e[2]=-h*m,e[6]=d*x+u,e[10]=l-p*x}else if(t.order==="XZY"){let l=a*c,d=a*h,u=o*c,p=o*h;e[0]=c*m,e[4]=-x,e[8]=h*m,e[1]=l*x+p,e[5]=a*m,e[9]=d*x-u,e[2]=u*x-d,e[6]=o*m,e[10]=p*x+l}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Xp,t,$p)}lookAt(t,e,i){let s=this.elements;return Ai.subVectors(t,e),Ai.lengthSq()===0&&(Ai.z=1),Ai.normalize(),jn.crossVectors(i,Ai),jn.lengthSq()===0&&(Math.abs(i.z)===1?Ai.x+=1e-4:Ai.z+=1e-4,Ai.normalize(),jn.crossVectors(i,Ai)),jn.normalize(),Qa.crossVectors(Ai,jn),s[0]=jn.x,s[4]=Qa.x,s[8]=Ai.x,s[1]=jn.y,s[5]=Qa.y,s[9]=Ai.y,s[2]=jn.z,s[6]=Qa.z,s[10]=Ai.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,s=e.elements,r=this.elements,a=i[0],o=i[4],c=i[8],h=i[12],m=i[1],x=i[5],l=i[9],d=i[13],u=i[2],p=i[6],g=i[10],f=i[14],v=i[3],_=i[7],b=i[11],M=i[15],S=s[0],y=s[4],w=s[8],C=s[12],A=s[1],P=s[5],L=s[9],I=s[13],k=s[2],z=s[6],V=s[10],O=s[14],J=s[3],X=s[7],j=s[11],ot=s[15];return r[0]=a*S+o*A+c*k+h*J,r[4]=a*y+o*P+c*z+h*X,r[8]=a*w+o*L+c*V+h*j,r[12]=a*C+o*I+c*O+h*ot,r[1]=m*S+x*A+l*k+d*J,r[5]=m*y+x*P+l*z+d*X,r[9]=m*w+x*L+l*V+d*j,r[13]=m*C+x*I+l*O+d*ot,r[2]=u*S+p*A+g*k+f*J,r[6]=u*y+p*P+g*z+f*X,r[10]=u*w+p*L+g*V+f*j,r[14]=u*C+p*I+g*O+f*ot,r[3]=v*S+_*A+b*k+M*J,r[7]=v*y+_*P+b*z+M*X,r[11]=v*w+_*L+b*V+M*j,r[15]=v*C+_*I+b*O+M*ot,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[4],s=t[8],r=t[12],a=t[1],o=t[5],c=t[9],h=t[13],m=t[2],x=t[6],l=t[10],d=t[14],u=t[3],p=t[7],g=t[11],f=t[15],v=c*d-h*l,_=o*d-h*x,b=o*l-c*x,M=a*d-h*m,S=a*l-c*m,y=a*x-o*m;return e*(p*v-g*_+f*b)-i*(u*v-g*M+f*S)+s*(u*_-p*M+f*y)-r*(u*b-p*S+g*y)}determinantAffine(){let t=this.elements,e=t[0],i=t[4],s=t[8],r=t[1],a=t[5],o=t[9],c=t[2],h=t[6],m=t[10];return e*(a*m-o*h)-i*(r*m-o*c)+s*(r*h-a*c)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=i),this}invert(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],a=t[4],o=t[5],c=t[6],h=t[7],m=t[8],x=t[9],l=t[10],d=t[11],u=t[12],p=t[13],g=t[14],f=t[15],v=e*o-i*a,_=e*c-s*a,b=e*h-r*a,M=i*c-s*o,S=i*h-r*o,y=s*h-r*c,w=m*p-x*u,C=m*g-l*u,A=m*f-d*u,P=x*g-l*p,L=x*f-d*p,I=l*f-d*g,k=v*I-_*L+b*P+M*A-S*C+y*w;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let z=1/k;return t[0]=(o*I-c*L+h*P)*z,t[1]=(s*L-i*I-r*P)*z,t[2]=(p*y-g*S+f*M)*z,t[3]=(l*S-x*y-d*M)*z,t[4]=(c*A-a*I-h*C)*z,t[5]=(e*I-s*A+r*C)*z,t[6]=(g*b-u*y-f*_)*z,t[7]=(m*y-l*b+d*_)*z,t[8]=(a*L-o*A+h*w)*z,t[9]=(i*A-e*L-r*w)*z,t[10]=(u*S-p*b+f*v)*z,t[11]=(x*b-m*S-d*v)*z,t[12]=(o*C-a*P-c*w)*z,t[13]=(e*P-i*C+s*w)*z,t[14]=(p*_-u*M-g*v)*z,t[15]=(m*M-x*_+l*v)*z,this}scale(t){let e=this.elements,i=t.x,s=t.y,r=t.z;return e[0]*=i,e[4]*=s,e[8]*=r,e[1]*=i,e[5]*=s,e[9]*=r,e[2]*=i,e[6]*=s,e[10]*=r,e[3]*=i,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,s))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let i=Math.cos(e),s=Math.sin(e),r=1-i,a=t.x,o=t.y,c=t.z,h=r*a,m=r*o;return this.set(h*a+i,h*o-s*c,h*c+s*o,0,h*o+s*c,m*o+i,m*c-s*a,0,h*c-s*o,m*c+s*a,r*c*c+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,s,r,a){return this.set(1,i,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,i){let s=this.elements,r=e._x,a=e._y,o=e._z,c=e._w,h=r+r,m=a+a,x=o+o,l=r*h,d=r*m,u=r*x,p=a*m,g=a*x,f=o*x,v=c*h,_=c*m,b=c*x,M=i.x,S=i.y,y=i.z;return s[0]=(1-(p+f))*M,s[1]=(d+b)*M,s[2]=(u-_)*M,s[3]=0,s[4]=(d-b)*S,s[5]=(1-(l+f))*S,s[6]=(g+v)*S,s[7]=0,s[8]=(u+_)*y,s[9]=(g-v)*y,s[10]=(1-(l+p))*y,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,i){let s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];let r=this.determinantAffine();if(r===0)return i.set(1,1,1),e.identity(),this;let a=Ks.set(s[0],s[1],s[2]).length(),o=Ks.set(s[4],s[5],s[6]).length(),c=Ks.set(s[8],s[9],s[10]).length();r<0&&(a=-a),ji.copy(this);let h=1/a,m=1/o,x=1/c;return ji.elements[0]*=h,ji.elements[1]*=h,ji.elements[2]*=h,ji.elements[4]*=m,ji.elements[5]*=m,ji.elements[6]*=m,ji.elements[8]*=x,ji.elements[9]*=x,ji.elements[10]*=x,e.setFromRotationMatrix(ji),i.x=a,i.y=o,i.z=c,this}makePerspective(t,e,i,s,r,a,o=Oi,c=!1){let h=this.elements,m=2*r/(e-t),x=2*r/(i-s),l=(e+t)/(e-t),d=(i+s)/(i-s),u,p;if(c)u=r/(a-r),p=a*r/(a-r);else if(o===Oi)u=-(a+r)/(a-r),p=-2*a*r/(a-r);else if(o===xr)u=-a/(a-r),p=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return h[0]=m,h[4]=0,h[8]=l,h[12]=0,h[1]=0,h[5]=x,h[9]=d,h[13]=0,h[2]=0,h[6]=0,h[10]=u,h[14]=p,h[3]=0,h[7]=0,h[11]=-1,h[15]=0,this}makeOrthographic(t,e,i,s,r,a,o=Oi,c=!1){let h=this.elements,m=2/(e-t),x=2/(i-s),l=-(e+t)/(e-t),d=-(i+s)/(i-s),u,p;if(c)u=1/(a-r),p=a/(a-r);else if(o===Oi)u=-2/(a-r),p=-(a+r)/(a-r);else if(o===xr)u=-1/(a-r),p=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return h[0]=m,h[4]=0,h[8]=0,h[12]=l,h[1]=0,h[5]=x,h[9]=0,h[13]=d,h[2]=0,h[6]=0,h[10]=u,h[14]=p,h[3]=0,h[7]=0,h[11]=0,h[15]=1,this}equals(t){let e=this.elements,i=t.elements;for(let s=0;s<16;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}};cl.prototype.isMatrix4=!0;var te=cl,Ks=new B,ji=new te,Xp=new B(0,0,0),$p=new B(1,1,1),jn=new B,Qa=new B,Ai=new B,Hu=new te,Gu=new Bi,Fn=class n{constructor(t=0,e=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,s=this._order){return this._x=t,this._y=e,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){let s=t.elements,r=s[0],a=s[4],o=s[8],c=s[1],h=s[5],m=s[9],x=s[2],l=s[6],d=s[10];switch(e){case"XYZ":this._y=Math.asin(ae(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-m,d),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(l,h),this._z=0);break;case"YXZ":this._x=Math.asin(-ae(m,-1,1)),Math.abs(m)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(c,h)):(this._y=Math.atan2(-x,r),this._z=0);break;case"ZXY":this._x=Math.asin(ae(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(-x,d),this._z=Math.atan2(-a,h)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-ae(x,-1,1)),Math.abs(x)<.9999999?(this._x=Math.atan2(l,d),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-a,h));break;case"YZX":this._z=Math.asin(ae(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-m,h),this._y=Math.atan2(-x,r)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-ae(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(l,h),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-m,d),this._y=0);break;default:kt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return Hu.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Hu,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Gu.setFromEuler(this),this.setFromQuaternion(Gu,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Fn.DEFAULT_ORDER="XYZ";var oa=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Yp=0,Vu=new B,js=new Bi,In=new te,to=new B,Wr=new B,Zp=new B,Jp=new Bi,Wu=new B(1,0,0),qu=new B(0,1,0),Xu=new B(0,0,1),$u={type:"added"},Kp={type:"removed"},Qs={type:"childadded",child:null},Wc={type:"childremoved",child:null},qc=!0,Xc=!0,_i=class n extends vn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Yp++}),this.uuid=ds(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let t=new B,e=new Fn,i=new Bi,s=new B(1,1,1);function r(){i.setFromEuler(e,!1)}function a(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new te},normalMatrix:{value:new Gt}}),this.matrix=new te,this.matrixWorld=new te,this.matrixAutoUpdate=qc,this.matrixWorldAutoUpdate=Xc,this.matrixWorldNeedsUpdate=!1,this.layers=new oa,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return js.setFromAxisAngle(t,e),this.quaternion.multiply(js),this}rotateOnWorldAxis(t,e){return js.setFromAxisAngle(t,e),this.quaternion.premultiply(js),this}rotateX(t){return this.rotateOnAxis(Wu,t)}rotateY(t){return this.rotateOnAxis(qu,t)}rotateZ(t){return this.rotateOnAxis(Xu,t)}translateOnAxis(t,e){return Vu.copy(t).applyQuaternion(this.quaternion),this.position.add(Vu.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Wu,t)}translateY(t){return this.translateOnAxis(qu,t)}translateZ(t){return this.translateOnAxis(Xu,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(In.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?to.copy(t):to.set(t,e,i);let s=this.parent;this.updateWorldMatrix(!0,!1),Wr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?In.lookAt(Wr,to,this.up):In.lookAt(to,Wr,this.up),this.quaternion.setFromRotationMatrix(In),s&&(In.extractRotation(s.matrixWorld),js.setFromRotationMatrix(In),this.quaternion.premultiply(js.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Ft("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent($u),Qs.child=t,this.dispatchEvent(Qs),Qs.child=null):Ft("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Kp),Wc.child=t,this.dispatchEvent(Wc),Wc.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),In.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),In.multiply(t.parent.matrixWorld)),t.applyMatrix4(In),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent($u),Qs.child=t,this.dispatchEvent(Qs),Qs.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,s=this.children.length;i<s;i++){let a=this.children[i].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Wr,t,Zp),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Wr,Jp,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,i=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*i-r[8]*s,r[13]+=i-r[1]*e-r[5]*i-r[9]*s,r[14]+=s-r[2]*e-r[6]*i-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e,i=!1){let s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(i=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),e===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,i)}return i}toJSON(t){let e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(t))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let c=o.shapes;if(Array.isArray(c))for(let h=0,m=c.length;h<m;h++){let x=c[h];r(t.shapes,x)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let c=0,h=this.material.length;c<h;c++)o.push(r(t.materials,this.material[c]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let c=this.animations[o];s.animations.push(r(t.animations,c))}}if(e){let o=a(t.geometries),c=a(t.materials),h=a(t.textures),m=a(t.images),x=a(t.shapes),l=a(t.skeletons),d=a(t.animations),u=a(t.nodes);o.length>0&&(i.geometries=o),c.length>0&&(i.materials=c),h.length>0&&(i.textures=h),m.length>0&&(i.images=m),x.length>0&&(i.shapes=x),l.length>0&&(i.skeletons=l),d.length>0&&(i.animations=d),u.length>0&&(i.nodes=u)}return i.object=s,i;function a(o){let c=[];for(let h in o){let m=o[h];delete m.metadata,c.push(m)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){let s=t.children[i];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return xn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),qc}static set DEFAULT_MATRIX_AUTO_UPDATE(t){xn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),qc=t}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return xn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Xc}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(t){xn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Xc=t}};_i.DEFAULT_UP=new B(0,1,0);var Ue=class extends _i{constructor(){super(),this.isGroup=!0,this.type="Group"}},jp={type:"move"},_r=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ue,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ue,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new B,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new B),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ue,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new B,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new B,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let s=null,r=null,a=null,o=this._targetRay,c=this._grip,h=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(h&&t.hand){a=!0;for(let p of t.hand.values()){let g=e.getJointPose(p,i),f=this._getHandJoint(h,p);g!==null&&(f.matrix.fromArray(g.transform.matrix),f.matrix.decompose(f.position,f.quaternion,f.scale),f.matrixWorldNeedsUpdate=!0,f.jointRadius=g.radius),f.visible=g!==null}let m=h.joints["index-finger-tip"],x=h.joints["thumb-tip"],l=m.position.distanceTo(x.position),d=.02,u=.005;h.inputState.pinching&&l>d+u?(h.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!h.inputState.pinching&&l<=d-u&&(h.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,i),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.quaternion,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(s=e.getPose(t.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(jp)))}return o!==null&&(o.visible=s!==null),c!==null&&(c.visible=r!==null),h!==null&&(h.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let i=new Ue;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}},ef={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Qi={h:0,s:0,l:0},ws={h:0,s:0,l:0};function $c(n,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?n+(t-n)*6*e:e<1/2?t:e<2/3?n+(t-n)*6*(2/3-e):n}var Mt=class{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=He){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,re.colorSpaceToWorking(this,e),this}setRGB(t,e,i,s=re.workingColorSpace){return this.r=t,this.g=e,this.b=i,re.colorSpaceToWorking(this,s),this}setHSL(t,e,i,s=re.workingColorSpace){if(t=Gp(t,1),e=ae(e,0,1),i=ae(i,0,1),e===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+e):i+e-i*e,a=2*i-r;this.r=$c(a,r,t+1/3),this.g=$c(a,r,t),this.b=$c(a,r,t-1/3)}return re.colorSpaceToWorking(this,s),this}setStyle(t,e=He){function i(r){r!==void 0&&parseFloat(r)<1&&kt("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:kt("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);kt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=He){let i=ef[t.toLowerCase()];return i!==void 0?this.setHex(i,e):kt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=kn(t.r),this.g=kn(t.g),this.b=kn(t.b),this}copyLinearToSRGB(t){return this.r=pr(t.r),this.g=pr(t.g),this.b=pr(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=He){return re.workingToColorSpace(hi.copy(this),t),Math.round(ae(hi.r*255,0,255))*65536+Math.round(ae(hi.g*255,0,255))*256+Math.round(ae(hi.b*255,0,255))}getHexString(t=He){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=re.workingColorSpace){re.workingToColorSpace(hi.copy(this),e);let i=hi.r,s=hi.g,r=hi.b,a=Math.max(i,s,r),o=Math.min(i,s,r),c,h,m=(o+a)/2;if(o===a)c=0,h=0;else{let x=a-o;switch(h=m<=.5?x/(a+o):x/(2-a-o),a){case i:c=(s-r)/x+(s<r?6:0);break;case s:c=(r-i)/x+2;break;case r:c=(i-s)/x+4;break}c/=6}return t.h=c,t.s=h,t.l=m,t}getRGB(t,e=re.workingColorSpace){return re.workingToColorSpace(hi.copy(this),e),t.r=hi.r,t.g=hi.g,t.b=hi.b,t}getStyle(t=He){re.workingToColorSpace(hi.copy(this),t);let e=hi.r,i=hi.g,s=hi.b;return t!==He?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(t,e,i){return this.getHSL(Qi),this.setHSL(Qi.h+t,Qi.s+e,Qi.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(Qi),t.getHSL(ws),Qi.s===0&&(Qi.h=ws.h),ws.s===0&&(ws.h=Qi.h);let i=Oc(Qi.h,ws.h,e),s=Oc(Qi.s,ws.s,e),r=Oc(Qi.l,ws.l,e);return this.setHSL(i,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,i=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*i+r[6]*s,this.g=r[1]*e+r[4]*i+r[7]*s,this.b=r[2]*e+r[5]*i+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},hi=new Mt;Mt.NAMES=ef;var zn=class extends _i{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Fn,this.environmentIntensity=1,this.environmentRotation=new Fn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},tn=new B,Pn=new B,Yc=new B,Ln=new B,tr=new B,er=new B,Yu=new B,Zc=new B,Jc=new B,Kc=new B,jc=new ne,Qc=new ne,th=new ne,br=class n{constructor(t=new B,e=new B,i=new B){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,s){s.subVectors(i,e),tn.subVectors(t,e),s.cross(tn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,i,s,r){tn.subVectors(s,e),Pn.subVectors(i,e),Yc.subVectors(t,e);let a=tn.dot(tn),o=tn.dot(Pn),c=tn.dot(Yc),h=Pn.dot(Pn),m=Pn.dot(Yc),x=a*h-o*o;if(x===0)return r.set(0,0,0),null;let l=1/x,d=(h*c-o*m)*l,u=(a*m-o*c)*l;return r.set(1-d-u,u,d)}static containsPoint(t,e,i,s){return this.getBarycoord(t,e,i,s,Ln)===null?!1:Ln.x>=0&&Ln.y>=0&&Ln.x+Ln.y<=1}static getInterpolation(t,e,i,s,r,a,o,c){return this.getBarycoord(t,e,i,s,Ln)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Ln.x),c.addScaledVector(a,Ln.y),c.addScaledVector(o,Ln.z),c)}static getInterpolatedAttribute(t,e,i,s,r,a){return jc.setScalar(0),Qc.setScalar(0),th.setScalar(0),jc.fromBufferAttribute(t,e),Qc.fromBufferAttribute(t,i),th.fromBufferAttribute(t,s),a.setScalar(0),a.addScaledVector(jc,r.x),a.addScaledVector(Qc,r.y),a.addScaledVector(th,r.z),a}static isFrontFacing(t,e,i,s){return tn.subVectors(i,e),Pn.subVectors(t,e),tn.cross(Pn).dot(s)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,s){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,i,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return tn.subVectors(this.c,this.b),Pn.subVectors(this.a,this.b),tn.cross(Pn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return n.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return n.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,s,r){return n.getInterpolation(t,this.a,this.b,this.c,e,i,s,r)}containsPoint(t){return n.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return n.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let i=this.a,s=this.b,r=this.c,a,o;tr.subVectors(s,i),er.subVectors(r,i),Zc.subVectors(t,i);let c=tr.dot(Zc),h=er.dot(Zc);if(c<=0&&h<=0)return e.copy(i);Jc.subVectors(t,s);let m=tr.dot(Jc),x=er.dot(Jc);if(m>=0&&x<=m)return e.copy(s);let l=c*x-m*h;if(l<=0&&c>=0&&m<=0&&c-m>0)return a=c/(c-m),e.copy(i).addScaledVector(tr,a);Kc.subVectors(t,r);let d=tr.dot(Kc),u=er.dot(Kc);if(u>=0&&d<=u)return e.copy(r);let p=d*h-c*u;if(p<=0&&h>=0&&u<=0)return o=h/(h-u),e.copy(i).addScaledVector(er,o);let g=m*u-d*x;if(g<=0&&x-m>=0&&d-u>=0)return Yu.subVectors(r,s),o=(x-m)/(x-m+(d-u)),e.copy(s).addScaledVector(Yu,o);let f=1/(g+p+l);return a=p*f,o=l*f,e.copy(i).addScaledVector(tr,a).addScaledVector(er,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},sn=class{constructor(t=new B(1/0,1/0,1/0),e=new B(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(en.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(en.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let i=en.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let i=t.geometry;if(i!==void 0){let r=i.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,en):en.fromBufferAttribute(r,a),en.applyMatrix4(t.matrixWorld),this.expandByPoint(en);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),eo.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),eo.copy(i.boundingBox)),eo.applyMatrix4(t.matrixWorld),this.union(eo)}let s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return t.isEmpty()?!1:(this.clampPoint(t.center,en),en.distanceToSquared(t.center)<=t.radius*t.radius)}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty()||(this.getCenter(qr),io.subVectors(this.max,qr),ir.subVectors(t.a,qr),nr.subVectors(t.b,qr),sr.subVectors(t.c,qr),!eh(Qp,ir,nr,sr,io)))return!1;Qn.subVectors(nr,ir),ts.subVectors(sr,nr),Ts.subVectors(ir,sr);let e=[0,-Qn.z,Qn.y,0,-ts.z,ts.y,0,-Ts.z,Ts.y,Qn.z,0,-Qn.x,ts.z,0,-ts.x,Ts.z,0,-Ts.x,-Qn.y,Qn.x,0,-ts.y,ts.x,0,-Ts.y,Ts.x,0];return eh(e,ir,nr,sr,io)?(no.crossVectors(Qn,ts),e=[no.x,no.y,no.z],eh(e,ir,nr,sr,io)):!1}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,en).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(en).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Dn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Dn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Dn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Dn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Dn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Dn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Dn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Dn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Dn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},Dn=[new B,new B,new B,new B,new B,new B,new B,new B],en=new B,eo=new sn,ir=new B,nr=new B,sr=new B,Qn=new B,ts=new B,Ts=new B,qr=new B,io=new B,no=new B,Es=new B,Qp=[1,0,0,0,1,0,0,0,1];function eh(n,t,e,i,s){for(let r=0,a=n.length-3;r<=a;r+=3){Es.fromArray(n,r);let o=s.x*Math.abs(Es.x)+s.y*Math.abs(Es.y)+s.z*Math.abs(Es.z),c=t.dot(Es),h=e.dot(Es),m=i.dot(Es);if(Math.max(-Math.max(c,h,m),Math.min(c,h,m))>o)return!1}return!0}var ze=new B,so=new Lt,tm=0,xe=class extends vn{constructor(t,e,i=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:tm++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=Hh,this.updateRanges=[],this.gpuType=Si,this.version=0,this._normalizationScale=t!==void 0?tc(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[i+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)so.fromBufferAttribute(this,e),so.applyMatrix3(t),this.setXY(e,so.x,so.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)ze.fromBufferAttribute(this,e),ze.applyMatrix3(t),this.setXYZ(e,ze.x,ze.y,ze.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)ze.fromBufferAttribute(this,e),ze.applyMatrix4(t),this.setXYZ(e,ze.x,ze.y,ze.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)ze.fromBufferAttribute(this,e),ze.applyNormalMatrix(t),this.setXYZ(e,ze.x,ze.y,ze.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)ze.fromBufferAttribute(this,e),ze.transformDirection(t),this.setXYZ(e,ze.x,ze.y,ze.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=this._denormalize(i)),i}setComponent(t,e,i){return this.normalized&&(i=this._normalize(i)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this}setXYZW(t,e,i,s,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Qd(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):tf(t,this.array)}};var la=class extends xe{constructor(t,e,i){super(new Uint16Array(t),e,i)}};var ca=class extends xe{constructor(t,e,i){super(new Uint32Array(t),e,i)}};var Jt=class extends xe{constructor(t,e,i){super(new Float32Array(t),e,i)}},em=new sn,Xr=new B,ih=new B,_n=class{constructor(t=new B,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let i=this.center;e!==void 0?i.copy(e):em.setFromPoints(t).getCenter(i);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return this.radius>=0&&t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){if(this.isEmpty()||t.isEmpty())return!1;let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Xr.subVectors(t,this.center);let e=Xr.lengthSq();if(e>this.radius*this.radius){let i=Math.sqrt(e),s=(i-this.radius)*.5;this.center.addScaledVector(Xr,s/i),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(ih.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Xr.copy(t.center).add(ih)),this.expandByPoint(Xr.copy(t.center).sub(ih))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},im=0,Ui=new te,nh=new _i,rr=new B,Ri=new sn,$r=new sn,pn=new B,ro=new B,ao=new B,Ie=class n extends vn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:im++}),this.uuid=ds(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Op(t)?ca:la)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new Gt().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return Ui.makeRotationFromQuaternion(t),this.applyMatrix4(Ui),this}rotateX(t){return Ui.makeRotationX(t),this.applyMatrix4(Ui),this}rotateY(t){return Ui.makeRotationY(t),this.applyMatrix4(Ui),this}rotateZ(t){return Ui.makeRotationZ(t),this.applyMatrix4(Ui),this}translate(t,e,i){return Ui.makeTranslation(t,e,i),this.applyMatrix4(Ui),this}scale(t,e,i){return Ui.makeScale(t,e,i),this.applyMatrix4(Ui),this}lookAt(t){return nh.lookAt(t),nh.updateMatrix(),this.applyMatrix4(nh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(rr).negate(),this.translate(rr.x,rr.y,rr.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let i=[];for(let s=0,r=t.length;s<r;s++){let a=t[s];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Jt(i,3))}else{let i=Math.min(t.length,e.count);for(let s=0;s<i;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&kt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new sn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Ft("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new B(-1/0,-1/0,-1/0),new B(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,s=e.length;i<s;i++){let r=e[i];Ri.setFromBufferAttribute(r),this.morphTargetsRelative?(ro.addVectors(this.boundingBox.min,Ri.min),ao.addVectors(this.boundingBox.max,Ri.max),this.boundingBox.expandByPoint(ro),this.boundingBox.expandByPoint(ao)):(this.boundingBox.expandByPoint(Ri.min),this.boundingBox.expandByPoint(Ri.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Ft('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new _n);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Ft("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new B,1/0);return}if(t){let i=this.boundingSphere.center;if(Ri.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];$r.setFromBufferAttribute(o),this.morphTargetsRelative?(ro.addVectors(Ri.min,$r.min),ao.addVectors(Ri.max,$r.max),Ri.expandByPoint(ro),Ri.expandByPoint(ao)):(Ri.expandByPoint($r.min),Ri.expandByPoint($r.max))}Ri.getCenter(i);let s=0;for(let r=0,a=t.count;r<a;r++)pn.fromBufferAttribute(t,r),s=Math.max(s,i.distanceToSquared(pn));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],c=this.morphTargetsRelative;for(let h=0,m=o.count;h<m;h++)pn.fromBufferAttribute(o,h),c&&(rr.fromBufferAttribute(t,h),pn.add(rr)),s=Math.max(s,i.distanceToSquared(pn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Ft('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Ft("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=e.position,s=e.normal,r=e.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==i.count)&&(a=new xe(new Float32Array(4*i.count),4),this.setAttribute("tangent",a));let o=[],c=[],h=new Uint8Array(i.count);for(let C=0;C<i.count;C++)o[C]=new B,c[C]=new B;let m=new B,x=new B,l=new B,d=new Lt,u=new Lt,p=new Lt,g=new B,f=new B;function v(C,A,P){h[C]=h[A]=h[P]=1,m.fromBufferAttribute(i,C),x.fromBufferAttribute(i,A),l.fromBufferAttribute(i,P),d.fromBufferAttribute(r,C),u.fromBufferAttribute(r,A),p.fromBufferAttribute(r,P),x.sub(m),l.sub(m),u.sub(d),p.sub(d);let L=1/(u.x*p.y-p.x*u.y);isFinite(L)&&(g.copy(x).multiplyScalar(p.y).addScaledVector(l,-u.y).multiplyScalar(L),f.copy(l).multiplyScalar(u.x).addScaledVector(x,-p.x).multiplyScalar(L),o[C].add(g),o[A].add(g),o[P].add(g),c[C].add(f),c[A].add(f),c[P].add(f))}let _=this.groups;_.length===0&&(_=[{start:0,count:t.count}]);for(let C=0,A=_.length;C<A;++C){let P=_[C],L=P.start,I=P.count;for(let k=L,z=Math.min(t.count,L+I);k<z;k+=3)v(t.getX(k+0),t.getX(k+1),t.getX(k+2))}let b=new B,M=new B,S=new B,y=new B;function w(C){S.fromBufferAttribute(s,C),y.copy(S);let A=o[C];b.copy(A),b.sub(S.multiplyScalar(S.dot(A))).normalize(),b.lengthSq()===0&&(Math.abs(y.x)<.9?b.set(1,0,0):b.set(0,1,0),b.crossVectors(y,b).normalize()),M.crossVectors(y,A);let L=M.dot(c[C])<0?-1:1;a.setXYZW(C,b.x,b.y,b.z,L)}for(let C=0,A=i.count;C<A;++C)h[C]&&w(C);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==e.count)i=new xe(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let l=0,d=i.count;l<d;l++)i.setXYZ(l,0,0,0);let s=new B,r=new B,a=new B,o=new B,c=new B,h=new B,m=new B,x=new B;if(t)for(let l=0,d=t.count;l<d;l+=3){let u=t.getX(l+0),p=t.getX(l+1),g=t.getX(l+2);s.fromBufferAttribute(e,u),r.fromBufferAttribute(e,p),a.fromBufferAttribute(e,g),m.subVectors(a,r),x.subVectors(s,r),m.cross(x),o.fromBufferAttribute(i,u),c.fromBufferAttribute(i,p),h.fromBufferAttribute(i,g),o.add(m),c.add(m),h.add(m),i.setXYZ(u,o.x,o.y,o.z),i.setXYZ(p,c.x,c.y,c.z),i.setXYZ(g,h.x,h.y,h.z)}else for(let l=0,d=e.count;l<d;l+=3)s.fromBufferAttribute(e,l+0),r.fromBufferAttribute(e,l+1),a.fromBufferAttribute(e,l+2),m.subVectors(a,r),x.subVectors(s,r),m.cross(x),i.setXYZ(l+0,m.x,m.y,m.z),i.setXYZ(l+1,m.x,m.y,m.z),i.setXYZ(l+2,m.x,m.y,m.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)pn.fromBufferAttribute(t,e),pn.normalize(),t.setXYZ(e,pn.x,pn.y,pn.z)}toNonIndexed(){function t(o,c){let h=o.array,m=o.itemSize,x=o.normalized,l=new h.constructor(c.length*m),d=0,u=0;for(let p=0,g=c.length;p<g;p++){o.isInterleavedBufferAttribute?d=c[p]*o.data.stride+o.offset:d=c[p]*m;for(let f=0;f<m;f++)l[u++]=h[d++]}return new xe(l,m,x)}if(this.index===null)return kt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new n,i=this.index.array,s=this.attributes;for(let o in s){let c=s[o],h=t(c,i);e.setAttribute(o,h)}let r=this.morphAttributes;for(let o in r){let c=[],h=r[o];for(let m=0,x=h.length;m<x;m++){let l=h[m],d=t(l,i);c.push(d)}e.morphAttributes[o]=c}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,c=a.length;o<c;o++){let h=a[o];e.addGroup(h.start,h.count,h.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let c=this.parameters;for(let h in c)c[h]!==void 0&&(t[h]=c[h]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let i=this.attributes;for(let c in i){let h=i[c];t.data.attributes[c]=h.toJSON(t.data)}let s={},r=!1;for(let c in this.morphAttributes){let h=this.morphAttributes[c],m=[];for(let x=0,l=h.length;x<l;x++){let d=h[x];m.push(d.toJSON(t.data))}m.length>0&&(s[c]=m,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let i=t.index;i!==null&&this.setIndex(i.clone());let s=t.attributes;for(let h in s){let m=s[h];this.setAttribute(h,m.clone(e))}let r=t.morphAttributes;for(let h in r){let m=[],x=r[h];for(let l=0,d=x.length;l<d;l++)m.push(x[l].clone(e));this.morphAttributes[h]=m}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let h=0,m=a.length;h<m;h++){let x=a[h];this.addGroup(x.start,x.count,x.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},Mr=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=Hh,this.updateRanges=[],this.version=0,this.uuid=ds()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,i){t*=this.stride,i*=e.stride;for(let s=0,r=this.stride;s<r;s++)this.array[t+s]=e.array[i+s];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});let e=Zu(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=this.array.slice(0).buffer);let i=new this.array.constructor(t.arrayBuffers[e]),s=new this.constructor(i,this.stride);return s.setUsage(this.usage),s}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});let e=Zu(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let i={uuid:this.uuid,buffer:e,type:this.array.constructor.name,stride:this.stride};return i.usage=this.usage,i}};function Zu(n){return n.buffer._uuid===void 0&&(n.buffer._uuid=ds()),n.byteOffset===0&&n.byteLength===n.buffer.byteLength?n.buffer._uuid:n.buffer._uuid+":"+n.byteOffset+":"+n.byteLength}var xi=new B,is=class n{constructor(t,e,i,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=i,this.normalized=s,this._normalizationScale=t!==void 0?tc(t.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,i=this.data.count;e<i;e++)xi.fromBufferAttribute(this,e),xi.applyMatrix4(t),this.setXYZ(e,xi.x,xi.y,xi.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)xi.fromBufferAttribute(this,e),xi.applyNormalMatrix(t),this.setXYZ(e,xi.x,xi.y,xi.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)xi.fromBufferAttribute(this,e),xi.transformDirection(t),this.setXYZ(e,xi.x,xi.y,xi.z);return this}getComponent(t,e){let i=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(i=this._denormalize(i)),i}setComponent(t,e,i){return this.normalized&&(i=this._normalize(i)),this.data.array[t*this.data.stride+this.offset+e]=i,this}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=this._denormalize(e)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=this._denormalize(e)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=this._denormalize(e)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=this._denormalize(e)),e}setXY(t,e,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),i=this._normalize(i)),this.data.array[t+0]=e,this.data.array[t+1]=i,this}setXYZ(t,e,i,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),i=this._normalize(i),s=this._normalize(s)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=s,this}setXYZW(t,e,i,s,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=s,this.data.array[t+3]=r,this}clone(t){if(t===void 0){ra("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return new xe(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new n(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){ra("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Qd(t,this.data.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):tf(t,this.data.array)}},sh=new B,nm=new B,sm=new Gt,nn=class{constructor(t=new B(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,s){return this.normal.set(t,e,i),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){let s=sh.subVectors(i,e).cross(nm.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,i=!0){let s=t.delta(sh),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let a=-(t.start.dot(this.normal)+this.constant)/r;return i===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(s,a)}intersectsLine(t){let e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let i=e||sm.getNormalMatrix(t),s=this.coplanarPoint(sh).applyMatrix4(t),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},rm=0,Un=class extends vn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:rm++}),this.uuid=ds(),this.name="",this.type="Material",this.blending=Rr,this.side=bn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Mh,this.blendDst=Ta,this.blendEquation=ks,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Mt(0,0,0),this.blendAlpha=0,this.depthFunc=mr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Vd,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Po,this.stencilZFail=Po,this.stencilZPass=Po,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let i=t[e];if(i===void 0){kt(`Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){kt(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector2&&i&&i.isVector2||s&&s.isEuler&&i&&i.isEuler||s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let a=[];for(let o in r){let c=r[o];delete c.metadata,a.push(c)}return a}if(e){let r=s(t.textures),a=s(t.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new Mt().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance===null?1/0:t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(i=>new nn().fromJSON(i))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let i=t.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new Lt().fromArray(i)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Lt().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,i=null;if(e!==null){let s=e.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=e[r].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},ns=class extends Un{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Mt(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},ar,Yr=new B,or=new B,lr=new B,cr=new Lt,Zr=new Lt,nf=new te,oo=new B,Jr=new B,lo=new B,Ju=new Lt,rh=new Lt,Ku=new Lt,Cs=class extends _i{constructor(t=new ns){if(super(),this.isSprite=!0,this.type="Sprite",ar===void 0){ar=new Ie;let e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),i=new Mr(e,5);ar.setIndex([0,1,2,0,2,3]),ar.setAttribute("position",new is(i,3,0,!1)),ar.setAttribute("uv",new is(i,2,3,!1))}this.geometry=ar,this.material=t,this.center=new Lt(.5,.5),this.count=1}intersectsFrustum(t){return t.intersectsSprite(this)}raycast(t,e){t.camera===null&&Ft('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),or.setFromMatrixScale(this.matrixWorld),nf.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),lr.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&or.multiplyScalar(-lr.z);let i=this.material.rotation,s,r;i!==0&&(r=Math.cos(i),s=Math.sin(i));let a=this.center;co(oo.set(-.5,-.5,0),lr,a,or,s,r),co(Jr.set(.5,-.5,0),lr,a,or,s,r),co(lo.set(.5,.5,0),lr,a,or,s,r),Ju.set(0,0),rh.set(1,0),Ku.set(1,1);let o=t.ray.intersectTriangle(oo,Jr,lo,!1,Yr);if(o===null&&(co(Jr.set(-.5,.5,0),lr,a,or,s,r),rh.set(0,1),o=t.ray.intersectTriangle(oo,lo,Jr,!1,Yr),o===null))return;let c=t.ray.origin.distanceTo(Yr);c<t.near||c>t.far||e.push({distance:c,point:Yr.clone(),uv:br.getInterpolation(Yr,oo,Jr,lo,Ju,rh,Ku,new Lt),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this.count=t.count,this}toJSON(t){let e=super.toJSON(t);return e.object.center=this.center.toArray(),e.object.count=this.count,e}};function co(n,t,e,i,s,r){cr.subVectors(n,e).addScalar(.5).multiply(i),s!==void 0?(Zr.x=r*cr.x-s*cr.y,Zr.y=s*cr.x+r*cr.y):Zr.copy(cr),n.copy(t),n.x+=Zr.x,n.y+=Zr.y,n.applyMatrix4(nf)}var Nn=new B,ah=new B,ho=new B,uo=new B,ha=class{constructor(t=new B,e=new B(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Nn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Nn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Nn.copy(this.origin).addScaledVector(this.direction,e),Nn.distanceToSquared(t))}distanceSqToSegment(t,e,i,s){ah.copy(t).add(e).multiplyScalar(.5),ho.copy(e).sub(t).normalize(),uo.copy(this.origin).sub(ah);let r=t.distanceTo(e)*.5,a=-this.direction.dot(ho),o=uo.dot(this.direction),c=-uo.dot(ho),h=uo.lengthSq(),m=Math.abs(1-a*a),x,l,d,u;if(m>0)if(x=a*c-o,l=a*o-c,u=r*m,x>=0)if(l>=-u)if(l<=u){let p=1/m;x*=p,l*=p,d=x*(x+a*l+2*o)+l*(a*x+l+2*c)+h}else l=r,x=Math.max(0,-(a*l+o)),d=-x*x+l*(l+2*c)+h;else l=-r,x=Math.max(0,-(a*l+o)),d=-x*x+l*(l+2*c)+h;else l<=-u?(x=Math.max(0,-(-a*r+o)),l=x>0?-r:Math.min(Math.max(-r,-c),r),d=-x*x+l*(l+2*c)+h):l<=u?(x=0,l=Math.min(Math.max(-r,-c),r),d=l*(l+2*c)+h):(x=Math.max(0,-(a*r+o)),l=x>0?r:Math.min(Math.max(-r,-c),r),d=-x*x+l*(l+2*c)+h);else l=a>0?-r:r,x=Math.max(0,-(a*l+o)),d=-x*x+l*(l+2*c)+h;return i&&i.copy(this.origin).addScaledVector(this.direction,x),s&&s.copy(ah).addScaledVector(ho,l),d}intersectSphere(t,e){if(t.radius<0)return null;Nn.subVectors(t.center,this.origin);let i=Nn.dot(this.direction),s=Nn.dot(Nn)-i*i,r=t.radius*t.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=i-a,c=i+a;return c<0?null:o<0?this.at(c,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){let i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,s,r,a,o,c,h=1/this.direction.x,m=1/this.direction.y,x=1/this.direction.z,l=this.origin;return h>=0?(i=(t.min.x-l.x)*h,s=(t.max.x-l.x)*h):(i=(t.max.x-l.x)*h,s=(t.min.x-l.x)*h),m>=0?(r=(t.min.y-l.y)*m,a=(t.max.y-l.y)*m):(r=(t.max.y-l.y)*m,a=(t.min.y-l.y)*m),i>a||r>s||((r>i||isNaN(i))&&(i=r),(a<s||isNaN(s))&&(s=a),x>=0?(o=(t.min.z-l.z)*x,c=(t.max.z-l.z)*x):(o=(t.max.z-l.z)*x,c=(t.min.z-l.z)*x),i>c||o>s)||((o>i||i!==i)&&(i=o),(c<s||s!==s)&&(s=c),s<0)?null:this.at(i>=0?i:s,e)}intersectsBox(t){return this.intersectBox(t,Nn)!==null}intersectTriangle(t,e,i,s,r){let a=this.origin,o=this.direction,c=o.x,h=o.y,m=o.z,x=t.x-a.x,l=t.y-a.y,d=t.z-a.z,u=e.x-a.x,p=e.y-a.y,g=e.z-a.z,f=i.x-a.x,v=i.y-a.y,_=i.z-a.z,b=Math.abs(c),M=Math.abs(h),S=Math.abs(m),y,w,C,A,P,L,I,k,z,V,O,J;if(b>=M&&b>=S?(C=c,L=x,z=u,J=f,c>=0?(y=h,w=m,A=l,P=d,I=p,k=g,V=v,O=_):(y=m,w=h,A=d,P=l,I=g,k=p,V=_,O=v)):M>=S?(C=h,L=l,z=p,J=v,h>=0?(y=m,w=c,A=d,P=x,I=g,k=u,V=_,O=f):(y=c,w=m,A=x,P=d,I=u,k=g,V=f,O=_)):(C=m,L=d,z=g,J=_,m>=0?(y=c,w=h,A=x,P=l,I=u,k=p,V=f,O=v):(y=h,w=c,A=l,P=x,I=p,k=u,V=v,O=f)),C===0)return null;let X=y/C,j=w/C,ot=1/C,gt=A-X*L,Dt=P-j*L,$=I-X*z,at=k-j*z,_t=V-X*J,Et=O-j*J,ht=_t*at-Et*$,It=gt*Et-Dt*_t,ve=$*Dt-at*gt;if(s){if(ht<0||It<0||ve<0)return null}else if((ht<0||It<0||ve<0)&&(ht>0||It>0||ve>0))return null;let Nt=ht+It+ve;if(Nt===0)return null;let ue=ot*(ht*L+It*z+ve*J);return(Nt>0?ue<0:ue>0)?null:this.at(ue/Nt,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Is=class extends Un{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Mt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Fn,this.combine=fl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},ju=new te,As=new ha,fo=new _n,Qu=new B,po=new B,mo=new B,go=new B,td=new B,ed=new B,id=new B,xo=new Lt,yo=new Lt,vo=new Lt,oh=new ne,_o=new ne,nd=new B,bo=new B,Bt=class extends _i{constructor(t=new Ie,e=new Is){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this.count=t.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){return this.getVertexAttribute("position",t,e)}getVertexAttribute(t,e,i){let s=this.geometry,r=s.attributes[t],a=s.morphAttributes[t],o=s.morphTargetsRelative;i.fromBufferAttribute(r,e);let c=this.morphTargetInfluences;if(a&&c){_o.setScalar(0);for(let h=0,m=a.length;h<m;h++){let x=c[h];x!==0&&(oh.fromBufferAttribute(a[h],e),o?_o.addScaledVector(oh,x):_o.addScaledVector(oh.sub(i),x))}i.add(_o)}return i}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),fo.copy(i.boundingSphere),fo.applyMatrix4(r),As.copy(t.ray).recast(t.near),!(fo.containsPoint(As.origin)===!1&&(As.intersectSphere(fo,Qu)===null||As.origin.distanceToSquared(Qu)>(t.far-t.near)**2))&&(ju.copy(r).invert(),As.copy(t.ray).applyMatrix4(ju),!(i.boundingBox!==null&&As.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,As)))}_computeIntersections(t,e,i){let s,r=this.geometry,a=this.material,o=r.index,c=r.attributes.position,h=r.attributes.uv,m=r.attributes.uv1,x=r.attributes.normal,l=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(a))for(let u=0,p=l.length;u<p;u++){let g=l[u],f=a[g.materialIndex],v=Math.max(g.start,d.start),_=Math.min(o.count,Math.min(g.start+g.count,d.start+d.count));for(let b=v,M=_;b<M;b+=3){let S=o.getX(b),y=o.getX(b+1),w=o.getX(b+2);s=Mo(this,f,t,i,h,m,x,S,y,w),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{let u=Math.max(0,d.start),p=Math.min(o.count,d.start+d.count);for(let g=u,f=p;g<f;g+=3){let v=o.getX(g),_=o.getX(g+1),b=o.getX(g+2);s=Mo(this,a,t,i,h,m,x,v,_,b),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}else if(c!==void 0)if(Array.isArray(a))for(let u=0,p=l.length;u<p;u++){let g=l[u],f=a[g.materialIndex],v=Math.max(g.start,d.start),_=Math.min(c.count,Math.min(g.start+g.count,d.start+d.count));for(let b=v,M=_;b<M;b+=3){let S=b,y=b+1,w=b+2;s=Mo(this,f,t,i,h,m,x,S,y,w),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{let u=Math.max(0,d.start),p=Math.min(c.count,d.start+d.count);for(let g=u,f=p;g<f;g+=3){let v=g,_=g+1,b=g+2;s=Mo(this,a,t,i,h,m,x,v,_,b),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}}};function am(n,t,e,i,s,r,a,o){let c;if(t.side===ei?c=i.intersectTriangle(a,r,s,!0,o):c=i.intersectTriangle(s,r,a,t.side===bn,o),c===null)return null;bo.copy(o),bo.applyMatrix4(n.matrixWorld);let h=e.ray.origin.distanceTo(bo);return h<e.near||h>e.far?null:{distance:h,point:bo.clone(),object:n}}function Mo(n,t,e,i,s,r,a,o,c,h){n.getVertexAttribute("position",o,po),n.getVertexAttribute("position",c,mo),n.getVertexAttribute("position",h,go);let m=am(n,t,e,i,po,mo,go,nd);if(m){let x=new B;br.getBarycoord(nd,po,mo,go,x),s&&(n.getVertexAttribute("uv",o,xo),n.getVertexAttribute("uv",c,yo),n.getVertexAttribute("uv",h,vo),m.uv=new Lt().addScaledVector(xo,x.x).addScaledVector(yo,x.y).addScaledVector(vo,x.z)),r&&(n.getVertexAttribute("uv1",o,xo),n.getVertexAttribute("uv1",c,yo),n.getVertexAttribute("uv1",h,vo),m.uv1=new Lt().addScaledVector(xo,x.x).addScaledVector(yo,x.y).addScaledVector(vo,x.z)),a&&(n.getVertexAttribute("normal",o,td),n.getVertexAttribute("normal",c,ed),n.getVertexAttribute("normal",h,id),m.normal=new B().addScaledVector(td,x.x).addScaledVector(ed,x.y).addScaledVector(id,x.z),m.normal.dot(i.direction)>0&&m.normal.multiplyScalar(-1));let l={a:o,b:c,c:h,normal:new B,materialIndex:0};br.getNormal(po,mo,go,l.normal),m.face=l,m.barycoord=x}return m}var Kr=new ne,sd=new ne,rd=new ne,ad=new ne,jr=new ne,So=new B,lh=new _n,od=new te,ch=new ha,ua=class extends Bt{constructor(t,e){super(t,e),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=uh,this.bindMatrix=new te,this.bindMatrixInverse=new te,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let t=this.geometry;this.boundingBox===null&&(this.boundingBox=new sn),this.boundingBox.makeEmpty();let e=t.getAttribute("position");for(let i=0;i<e.count;i++)this.getVertexPosition(i,So),this.boundingBox.expandByPoint(So)}computeBoundingSphere(){let t=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new _n),this.boundingSphere.makeEmpty();let e=t.getAttribute("position");for(let i=0;i<e.count;i++)this.getVertexPosition(i,So),this.boundingSphere.expandByPoint(So)}copy(t,e){return super.copy(t,e),this.bindMode=t.bindMode,this.bindMatrix.copy(t.bindMatrix),this.bindMatrixInverse.copy(t.bindMatrixInverse),this.skeleton=t.skeleton,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}raycast(t,e){let i=this.material,s=this.matrixWorld;i!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),lh.copy(this.boundingSphere),lh.applyMatrix4(s),t.ray.intersectsSphere(lh)!==!1&&(od.copy(s).invert(),ch.copy(t.ray).applyMatrix4(od),!(this.boundingBox!==null&&ch.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(t,e,ch)))}getVertexAttribute(t,e,i){return super.getVertexAttribute(t,e,i),t==="position"?this.applyBoneTransform(e,i):(t==="normal"||t==="tangent")&&(jr.set(i.x,i.y,i.z,0),this.applyBoneTransform(e,jr),i.x=jr.x,i.y=jr.y,i.z=jr.z),i}bind(t,e){this.skeleton=t,e===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),e=this.matrixWorld),this.bindMatrix.copy(e),this.bindMatrixInverse.copy(e).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let t=new ne,e=this.geometry.attributes.skinWeight;for(let i=0,s=e.count;i<s;i++){t.fromBufferAttribute(e,i);let r=1/t.manhattanLength();r!==1/0?t.multiplyScalar(r):t.set(1,0,0,0),e.setXYZW(i,t.x,t.y,t.z,t.w)}}updateMatrixWorld(t){super.updateMatrixWorld(t),this.bindMode===uh?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===Od?this.bindMatrixInverse.copy(this.bindMatrix).invert():kt("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(t,e){let i=this.skeleton,s=this.geometry;sd.fromBufferAttribute(s.attributes.skinIndex,t),rd.fromBufferAttribute(s.attributes.skinWeight,t),e.isVector4?(Kr.copy(e),e.set(0,0,0,0)):(Kr.set(e.x,e.y,e.z,1),e.set(0,0,0)),Kr.applyMatrix4(this.bindMatrix);for(let r=0;r<4;r++){let a=rd.getComponent(r);if(a!==0){let o=sd.getComponent(r);ad.copy(Kr).applyMatrix4(i.boneInverses[o]).applyMatrix4(i.bones[o].matrixWorld),e.addScaledVector(ad,a)}}return e.isVector4&&(e.w=Kr.w),e.applyMatrix4(this.bindMatrixInverse)}},Sr=class extends _i{constructor(){super(),this.isBone=!0,this.type="Bone"}},ss=class extends vi{constructor(t=null,e=1,i=1,s,r,a,o,c,h=Le,m=Le,x,l){super(null,a,o,c,h,m,s,r,x,l),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},ld=new te,om=new te,da=class n{constructor(t=[],e=[]){this.uuid=ds(),this.bones=t.slice(0),this.boneInverses=e,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let t=this.bones,e=this.boneInverses;if(this.boneMatrices=new Float32Array(t.length*16),e.length===0)this.calculateInverses();else if(t.length!==e.length){kt("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let i=0,s=this.bones.length;i<s;i++)this.boneInverses.push(new te)}}calculateInverses(){this.boneInverses.length=0;for(let t=0,e=this.bones.length;t<e;t++){let i=new te;this.bones[t]&&i.copy(this.bones[t].matrixWorld).invert(),this.boneInverses.push(i)}}pose(){for(let t=0,e=this.bones.length;t<e;t++){let i=this.bones[t];i&&i.matrixWorld.copy(this.boneInverses[t]).invert()}for(let t=0,e=this.bones.length;t<e;t++){let i=this.bones[t];i&&(i.parent&&i.parent.isBone?(i.matrix.copy(i.parent.matrixWorld).invert(),i.matrix.multiply(i.matrixWorld)):i.matrix.copy(i.matrixWorld),i.matrix.decompose(i.position,i.quaternion,i.scale))}}update(){let t=this.bones,e=this.boneInverses,i=this.boneMatrices,s=this.boneTexture;for(let r=0,a=t.length;r<a;r++){let o=t[r]?t[r].matrixWorld:om;ld.multiplyMatrices(o,e[r]),ld.toArray(i,r*16)}s!==null&&(s.needsUpdate=!0)}clone(){return new n(this.bones,this.boneInverses)}computeBoneTexture(){let t=Math.sqrt(this.bones.length*4);t=Math.ceil(t/4)*4,t=Math.max(t,4);let e=new Float32Array(t*t*4);e.set(this.boneMatrices);let i=new ss(e,t,t,Gi,Si);return i.needsUpdate=!0,this.boneMatrices=e,this.boneTexture=i,this}getBoneByName(t){for(let e=0,i=this.bones.length;e<i;e++){let s=this.bones[e];if(s.name===t)return s}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(t,e){this.uuid=t.uuid;for(let i=0,s=t.bones.length;i<s;i++){let r=t.bones[i],a=e[r];a===void 0&&(kt("Skeleton: No bone found with UUID:",r),a=new Sr),this.bones.push(a),this.boneInverses.push(new te().fromArray(t.boneInverses[i]))}return this.init(),this}toJSON(){let t={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};t.uuid=this.uuid;let e=this.bones,i=this.boneInverses;for(let s=0,r=e.length;s<r;s++){let a=e[s];t.bones.push(a.uuid);let o=i[s];t.boneInverses.push(o.toArray())}return t}},On=class extends xe{constructor(t,e,i,s=1){super(t,e,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},hr=new te,cd=new te,wo=[],hd=new sn,lm=new te,Qr=new Bt,ta=new _n,wr=class extends Bt{constructor(t,e,i){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new On(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,lm)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new sn),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,hr),hd.copy(t.boundingBox).applyMatrix4(hr),this.boundingBox.union(hd)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new _n),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,hr),ta.copy(t.boundingSphere).applyMatrix4(hr),this.boundingSphere.union(ta)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let i=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,a=t*r+1;for(let o=0;o<i.length;o++)i[o]=s[a+o]}raycast(t,e){let i=this.matrixWorld,s=this.count;if(Qr.geometry=this.geometry,Qr.material=this.material,Qr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ta.copy(this.boundingSphere),ta.applyMatrix4(i),t.ray.intersectsSphere(ta)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,hr),cd.multiplyMatrices(i,hr),Qr.matrixWorld=cd,Qr.raycast(t,wo);for(let a=0,o=wo.length;a<o;a++){let c=wo[a];c.instanceId=r,c.object=this,e.push(c)}wo.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new On(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let i=e.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new ss(new Float32Array(s*this.count),s,this.count,yl,Si));let r=this.morphTexture.source.data.data,a=0;for(let h=0;h<i.length;h++)a+=i[h];let o=this.geometry.morphTargetsRelative?1:1-a,c=s*t;return r[c]=o,r.set(i,c+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},Rs=new _n,cm=new Lt(.5,.5),To=new B,rs=class{constructor(t=new nn,e=new nn,i=new nn,s=new nn,r=new nn,a=new nn){this.planes=[t,e,i,s,r,a]}set(t,e,i,s,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(i),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=Oi,i=!1){let s=this.planes,r=t.elements,a=r[0],o=r[1],c=r[2],h=r[3],m=r[4],x=r[5],l=r[6],d=r[7],u=r[8],p=r[9],g=r[10],f=r[11],v=r[12],_=r[13],b=r[14],M=r[15];if(s[0].setComponents(h-a,d-m,f-u,M-v).normalize(),s[1].setComponents(h+a,d+m,f+u,M+v).normalize(),s[2].setComponents(h+o,d+x,f+p,M+_).normalize(),s[3].setComponents(h-o,d-x,f-p,M-_).normalize(),i)s[4].setComponents(c,l,g,b).normalize(),s[5].setComponents(h-c,d-l,f-g,M-b).normalize();else if(s[4].setComponents(h-c,d-l,f-g,M-b).normalize(),e===Oi)s[5].setComponents(h+c,d+l,f+g,M+b).normalize();else if(e===xr)s[5].setComponents(c,l,g,b).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Rs.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Rs.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Rs)}intersectsSprite(t){Rs.center.set(0,0,0);let e=cm.distanceTo(t.center);return Rs.radius=.7071067811865476+e,Rs.applyMatrix4(t.matrixWorld),this.intersectsSphere(Rs)}intersectsSphere(t){let e=this.planes,i=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let i=0;i<6;i++){let s=e[i];if(To.x=s.normal.x>0?t.max.x:t.min.x,To.y=s.normal.y>0?t.max.y:t.min.y,To.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(To)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},ud=new te,qo=class n{constructor(){this.coordinateSystem=Oi,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,i=this._frustums;for(let s=0;s<e.length;s++){let r=e[s];ud.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[s]===void 0&&(i[s]=new rs),i[s].setFromProjectionMatrix(ud,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,i=t._frustums;for(let s=0;s<t._count;s++)e[s]===void 0&&(e[s]=new rs),e[s].copy(i[s]);return this._count=t._count,this}clone(){return new n().copy(this)}};var fa=class extends vi{constructor(t=[],e=Vn,i,s,r,a,o,c,h,m){super(t,e,i,s,r,a,o,c,h,m),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Ps=class extends vi{constructor(t,e,i,s,r,a,o,c,h){super(t,e,i,s,r,a,o,c,h),this.isCanvasTexture=!0,this.needsUpdate=!0}};var Bn=class extends vi{constructor(t,e,i=rn,s,r,a,o=Le,c=Le,h,m=yn,x=1){if(m!==yn&&m!==Mn)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let l={width:t,height:e,depth:x};super(l,s,r,a,o,c,m,i,h),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new vr(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},pa=class extends Bn{constructor(t,e=rn,i=Vn,s,r,a=Le,o=Le,c,h=yn){let m={width:t,height:t,depth:1},x=[m,m,m,m,m,m];super(t,t,e,i,s,r,a,o,c,h),this.image=x,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},ma=class extends vi{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},Tr=class n extends Ie{constructor(t=1,e=1,i=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let c=[],h=[],m=[],x=[],l=0,d=0;u("z","y","x",-1,-1,i,e,t,a,r,0),u("z","y","x",1,-1,i,e,-t,a,r,1),u("x","z","y",1,1,t,i,e,s,a,2),u("x","z","y",1,-1,t,i,-e,s,a,3),u("x","y","z",1,-1,t,e,i,s,r,4),u("x","y","z",-1,-1,t,e,-i,s,r,5),this.setIndex(c),this.setAttribute("position",new Jt(h,3)),this.setAttribute("normal",new Jt(m,3)),this.setAttribute("uv",new Jt(x,2));function u(p,g,f,v,_,b,M,S,y,w,C){let A=b/y,P=M/w,L=b/2,I=M/2,k=S/2,z=y+1,V=w+1,O=0,J=0,X=new B;for(let j=0;j<V;j++){let ot=j*P-I;for(let gt=0;gt<z;gt++){let Dt=gt*A-L;X[p]=Dt*v,X[g]=ot*_,X[f]=k,h.push(X.x,X.y,X.z),X[p]=0,X[g]=0,X[f]=S>0?1:-1,m.push(X.x,X.y,X.z),x.push(gt/y),x.push(1-j/w),O+=1}}for(let j=0;j<w;j++)for(let ot=0;ot<y;ot++){let gt=l+ot+z*j,Dt=l+ot+z*(j+1),$=l+(ot+1)+z*(j+1),at=l+(ot+1)+z*j;c.push(gt,Dt,at),c.push(Dt,$,at),J+=6}o.addGroup(d,J,C),d+=J,l+=O}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},Er=class n extends Ie{constructor(t=1,e=1,i=4,s=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:t,height:e,capSegments:i,radialSegments:s,heightSegments:r},e=Math.max(0,e),i=Math.max(1,Math.floor(i)),s=Math.max(3,Math.floor(s)),r=Math.max(1,Math.floor(r));let a=[],o=[],c=[],h=[],m=e/2,x=Math.PI/2*t,l=e,d=2*x+l,u=i*2+r,p=s+1,g=new B,f=new B;for(let v=0;v<=u;v++){let _=0,b=0,M=0,S=0;if(v<=i){let C=v/i,A=C*Math.PI/2;b=-m-t*Math.cos(A),M=t*Math.sin(A),S=-t*Math.cos(A),_=C*x}else if(v<=i+r){let C=(v-i)/r;b=-m+C*e,M=t,S=0,_=x+C*l}else{let C=(v-i-r)/i,A=C*Math.PI/2;b=m+t*Math.sin(A),M=t*Math.cos(A),S=t*Math.sin(A),_=x+l+C*x}let y=Math.max(0,Math.min(1,_/d)),w=0;v===0?w=-.5/s:v===u&&(w=.5/s);for(let C=0;C<=s;C++){let A=C/s,P=A*Math.PI*2,L=Math.sin(P),I=Math.cos(P);f.x=-M*I,f.y=b,f.z=M*L,o.push(f.x,f.y,f.z),g.set(-M*I,S,M*L),g.normalize(),c.push(g.x,g.y,g.z),h.push(A+w,y)}if(v>0){let C=(v-1)*p;for(let A=0;A<s;A++){let P=C+A,L=C+A+1,I=v*p+A,k=v*p+A+1;a.push(P,L,I),a.push(L,k,I)}}}this.setIndex(a),this.setAttribute("position",new Jt(o,3)),this.setAttribute("normal",new Jt(c,3)),this.setAttribute("uv",new Jt(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.radius,t.height,t.capSegments,t.radialSegments,t.heightSegments)}},Ls=class n extends Ie{constructor(t=1,e=32,i=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:i,thetaLength:s},e=Math.max(3,e);let r=[],a=[],o=[],c=[],h=new B,m=new Lt;a.push(0,0,0),o.push(0,0,1),c.push(.5,.5);for(let x=0,l=3;x<=e;x++,l+=3){let d=i+x/e*s;h.x=t*Math.cos(d),h.y=t*Math.sin(d),a.push(h.x,h.y,h.z),o.push(0,0,1),m.x=(a[l]/t+1)/2,m.y=(a[l+1]/t+1)/2,c.push(m.x,m.y)}for(let x=1;x<=e;x++)r.push(x,x+1,0);this.setIndex(r),this.setAttribute("position",new Jt(a,3)),this.setAttribute("normal",new Jt(o,3)),this.setAttribute("uv",new Jt(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.radius,t.segments,t.thetaStart,t.thetaLength)}},Ci=class n extends Ie{constructor(t=1,e=1,i=1,s=32,r=1,a=!1,o=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:c};let h=this;s=Math.floor(s),r=Math.floor(r);let m=[],x=[],l=[],d=[],u=0,p=[],g=i/2,f=0;v(),a===!1&&(t>0&&_(!0),e>0&&_(!1)),this.setIndex(m),this.setAttribute("position",new Jt(x,3)),this.setAttribute("normal",new Jt(l,3)),this.setAttribute("uv",new Jt(d,2));function v(){let b=new B,M=new B,S=0,y=(e-t)/i;for(let w=0;w<=r;w++){let C=[],A=w/r,P=A*(e-t)+t;for(let L=0;L<=s;L++){let I=L/s,k=I*c+o,z=Math.sin(k),V=Math.cos(k);M.x=P*z,M.y=-A*i+g,M.z=P*V,x.push(M.x,M.y,M.z),b.set(z,y,V).normalize(),l.push(b.x,b.y,b.z),d.push(I,1-A),C.push(u++)}p.push(C)}for(let w=0;w<s;w++)for(let C=0;C<r;C++){let A=p[C][w],P=p[C+1][w],L=p[C+1][w+1],I=p[C][w+1];(t>0||C!==0)&&(m.push(A,P,I),S+=3),(e>0||C!==r-1)&&(m.push(P,L,I),S+=3)}h.addGroup(f,S,0),f+=S}function _(b){let M=u,S=new Lt,y=new B,w=0,C=b===!0?t:e,A=b===!0?1:-1;for(let L=1;L<=s;L++)x.push(0,g*A,0),l.push(0,A,0),d.push(.5,.5),u++;let P=u;for(let L=0;L<=s;L++){let k=L/s*c+o,z=Math.cos(k),V=Math.sin(k);y.x=C*V,y.y=g*A,y.z=C*z,x.push(y.x,y.y,y.z),l.push(0,A,0),S.x=z*.5+.5,S.y=V*.5*A+.5,d.push(S.x,S.y),u++}for(let L=0;L<s;L++){let I=M+L,k=P+L;b===!0?m.push(k,k+1,I):m.push(k+1,k,I),w+=3}h.addGroup(f,w,b===!0?1:2),f+=w}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},ga=class n extends Ci{constructor(t=1,e=1,i=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,t,e,i,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:i,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(t){return new n(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Xo=class n extends Ie{constructor(t=[],e=[],i=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:i,detail:s};let r=[],a=[];o(s),h(i),m(),this.setAttribute("position",new Jt(r,3)),this.setAttribute("normal",new Jt(r.slice(),3)),this.setAttribute("uv",new Jt(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(v){let _=new B,b=new B,M=new B;for(let S=0;S<e.length;S+=3)d(e[S+0],_),d(e[S+1],b),d(e[S+2],M),c(_,b,M,v)}function c(v,_,b,M){let S=M+1,y=[];for(let w=0;w<=S;w++){y[w]=[];let C=v.clone().lerp(b,w/S),A=_.clone().lerp(b,w/S),P=S-w;for(let L=0;L<=P;L++)L===0&&w===S?y[w][L]=C:y[w][L]=C.clone().lerp(A,L/P)}for(let w=0;w<S;w++)for(let C=0;C<2*(S-w)-1;C++){let A=Math.floor(C/2);C%2===0?(l(y[w][A+1]),l(y[w+1][A]),l(y[w][A])):(l(y[w][A+1]),l(y[w+1][A+1]),l(y[w+1][A]))}}function h(v){let _=new B;for(let b=0;b<r.length;b+=3)_.x=r[b+0],_.y=r[b+1],_.z=r[b+2],_.normalize().multiplyScalar(v),r[b+0]=_.x,r[b+1]=_.y,r[b+2]=_.z}function m(){let v=new B;for(let _=0;_<r.length;_+=3){v.x=r[_+0],v.y=r[_+1],v.z=r[_+2];let b=g(v)/2/Math.PI+.5,M=f(v)/Math.PI+.5;a.push(b,1-M)}u(),x()}function x(){for(let v=0;v<a.length;v+=6){let _=a[v+0],b=a[v+2],M=a[v+4],S=Math.max(_,b,M),y=Math.min(_,b,M);S>.9&&y<.1&&(_<.2&&(a[v+0]+=1),b<.2&&(a[v+2]+=1),M<.2&&(a[v+4]+=1))}}function l(v){r.push(v.x,v.y,v.z)}function d(v,_){let b=v*3;_.x=t[b+0],_.y=t[b+1],_.z=t[b+2]}function u(){let v=new B,_=new B,b=new B,M=new B,S=new Lt,y=new Lt,w=new Lt;for(let C=0,A=0;C<r.length;C+=9,A+=6){v.set(r[C+0],r[C+1],r[C+2]),_.set(r[C+3],r[C+4],r[C+5]),b.set(r[C+6],r[C+7],r[C+8]),S.set(a[A+0],a[A+1]),y.set(a[A+2],a[A+3]),w.set(a[A+4],a[A+5]),M.copy(v).add(_).add(b).divideScalar(3);let P=g(M);p(S,A+0,v,P),p(y,A+2,_,P),p(w,A+4,b,P)}}function p(v,_,b,M){M<0&&v.x===1&&(a[_]=v.x-1),b.x===0&&b.z===0&&(a[_]=M/2/Math.PI+.5)}function g(v){return Math.atan2(v.z,-v.x)}function f(v){return Math.atan2(-v.y,Math.sqrt(v.x*v.x+v.z*v.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.vertices,t.indices,t.radius,t.detail)}};var xa=class n extends Xo{constructor(t=1,e=0){let i=(1+Math.sqrt(5))/2,s=[-1,i,0,1,i,0,-1,-i,0,1,-i,0,0,-1,i,0,1,i,0,-1,-i,0,1,-i,i,0,-1,i,0,1,-i,0,-1,-i,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new n(t.radius,t.detail)}};var Ii=class n extends Ie{constructor(t=1,e=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:s};let r=t/2,a=e/2,o=Math.floor(i),c=Math.floor(s),h=o+1,m=c+1,x=t/o,l=e/c,d=[],u=[],p=[],g=[];for(let f=0;f<m;f++){let v=f*l-a;for(let _=0;_<h;_++){let b=_*x-r;u.push(b,-v,0),p.push(0,0,1),g.push(_/o),g.push(1-f/c)}}for(let f=0;f<c;f++)for(let v=0;v<o;v++){let _=v+h*f,b=v+h*(f+1),M=v+1+h*(f+1),S=v+1+h*f;d.push(_,b,S),d.push(b,M,S)}this.setIndex(d),this.setAttribute("position",new Jt(u,3)),this.setAttribute("normal",new Jt(p,3)),this.setAttribute("uv",new Jt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.width,t.height,t.widthSegments,t.heightSegments)}};var Hn=class n extends Ie{constructor(t=1,e=32,i=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));let c=Math.min(a+o,Math.PI),h=0,m=[],x=new B,l=new B,d=[],u=[],p=[],g=[];for(let f=0;f<=i;f++){let v=[],_=f/i,b=a+_*o,M=t*Math.cos(b),S=Math.sqrt(t*t-M*M),y=0;f===0&&a===0?y=.5/e:f===i&&c===Math.PI&&(y=-.5/e);for(let w=0;w<=e;w++){let C=w/e,A=s+C*r;x.x=-S*Math.cos(A),x.y=M,x.z=S*Math.sin(A),u.push(x.x,x.y,x.z),l.copy(x).normalize(),p.push(l.x,l.y,l.z),g.push(C+y,1-_),v.push(h++)}m.push(v)}for(let f=0;f<i;f++)for(let v=0;v<e;v++){let _=m[f][v+1],b=m[f][v],M=m[f+1][v],S=m[f+1][v+1];(f!==0||a>0)&&d.push(_,b,S),(f!==i-1||c<Math.PI)&&d.push(b,M,S)}this.setIndex(d),this.setAttribute("position",new Jt(u,3)),this.setAttribute("normal",new Jt(p,3)),this.setAttribute("uv",new Jt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var ya=class n extends Ie{constructor(t=1,e=.4,i=12,s=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:i,tubularSegments:s,arc:r,thetaStart:a,thetaLength:o},i=Math.floor(i),s=Math.floor(s);let c=[],h=[],m=[],x=[],l=new B,d=new B,u=new B;for(let p=0;p<=i;p++){let g=a+p/i*o;for(let f=0;f<=s;f++){let v=f/s*r;d.x=(t+e*Math.cos(g))*Math.cos(v),d.y=(t+e*Math.cos(g))*Math.sin(v),d.z=e*Math.sin(g),h.push(d.x,d.y,d.z),l.x=t*Math.cos(v),l.y=t*Math.sin(v),u.subVectors(d,l).normalize(),m.push(u.x,u.y,u.z),x.push(f/s),x.push(p/i)}}for(let p=1;p<=i;p++)for(let g=1;g<=s;g++){let f=(s+1)*p+g-1,v=(s+1)*(p-1)+g-1,_=(s+1)*(p-1)+g,b=(s+1)*p+g;c.push(f,v,b),c.push(v,_,b)}this.setIndex(c),this.setAttribute("position",new Jt(h,3)),this.setAttribute("normal",new Jt(m,3)),this.setAttribute("uv",new Jt(x,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};function zs(n){let t={};for(let e in n){t[e]={};for(let i in n[e]){let s=n[e][i];if(dd(s))s.isRenderTargetTexture?(kt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=s.clone();else if(Array.isArray(s))if(dd(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();t[e][i]=r}else t[e][i]=s.slice();else t[e][i]=s}}return t}function fi(n){let t={};for(let e=0;e<n.length;e++){let i=zs(n[e]);for(let s in i)t[s]=i[s]}return t}function dd(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function hm(n){let t=[];for(let e=0;e<n.length;e++)t.push(n[e].clone());return t}function Vh(n){let t=n.getRenderTarget();return t===null?n.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:re.workingColorSpace}var sf={clone:zs,merge:fi},um=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,dm=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Ee=class extends Un{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=um,this.fragmentShader=dm,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=zs(t.uniforms),this.uniformsGroups=hm(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.linewidth=t.linewidth,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let i in t.uniforms){let s=t.uniforms[i];switch(this.uniforms[i]={},s.type){case"t":this.uniforms[i].value=e[s.value]||null;break;case"c":this.uniforms[i].value=new Mt().setHex(s.value);break;case"v2":this.uniforms[i].value=new Lt().fromArray(s.value);break;case"v3":this.uniforms[i].value=new B().fromArray(s.value);break;case"v4":this.uniforms[i].value=new ne().fromArray(s.value);break;case"m3":this.uniforms[i].value=new Gt().fromArray(s.value);break;case"m4":this.uniforms[i].value=new te().fromArray(s.value);break;default:this.uniforms[i].value=s.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let i in t.extensions)this.extensions[i]=t.extensions[i];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},$o=class extends Ee{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var va=class extends Un{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Mt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Mt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=jl,this.normalScale=new Lt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Fn,this.combine=fl,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.envMapIntensity=t.envMapIntensity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},Yo=class extends Un{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Hd,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},Zo=class extends Un{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function ur(n,t){return!n||n.constructor===t?n:typeof t.BYTES_PER_ELEMENT=="number"?new t(n):Array.prototype.slice.call(n)}function Eo(n){return n!==void 0&&n.inTangents!==void 0&&n.outTangents!==void 0}var as=class{constructor(t,e,i,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(i),this.sampleValues=e,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,i=this._cachedIndex,s=e[i],r=e[i-1];i:{t:{let a;e:{n:if(!(t<s)){for(let o=i+2;;){if(s===void 0){if(t<r)break n;return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(r=s,s=e[++i],t<s)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(i=2,r=o);for(let c=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===c)break;if(s=r,r=e[--i-1],t>=r)break t}a=i,i=0;break e}break i}for(;i<a;){let o=i+a>>>1;t<e[o]?a=o:i=o+1}if(s=e[i],r=e[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=t*s;for(let a=0;a!==s;++a)e[a]=i[r+a];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Jo=class extends as{constructor(t,e,i,s){super(t,e,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:fh,endingEnd:fh}}intervalChanged_(t,e,i){let s=this.parameterPositions,r=t-2,a=t+1,o=s[r],c=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case ph:r=t,o=2*e-i;break;case mh:r=s.length-2,o=e+s[r]-s[r+1];break;default:r=t,o=i}if(c===void 0)switch(this.getSettings_().endingEnd){case ph:a=t,c=2*i-e;break;case mh:a=1,c=i+s[1]-s[0];break;default:a=t-1,c=e}let h=(i-e)*.5,m=this.valueSize;this._weightPrev=h/(e-o),this._weightNext=h/(c-i),this._offsetPrev=r*m,this._offsetNext=a*m}interpolate_(t,e,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=t*o,h=c-o,m=this._offsetPrev,x=this._offsetNext,l=this._weightPrev,d=this._weightNext,u=(i-e)/(s-e),p=u*u,g=p*u,f=-l*g+2*l*p-l*u,v=(1+l)*g+(-1.5-2*l)*p+(-.5+l)*u+1,_=(-1-d)*g+(1.5+d)*p+.5*u,b=d*g-d*p;for(let M=0;M!==o;++M)r[M]=f*a[m+M]+v*a[h+M]+_*a[c+M]+b*a[x+M];return r}},Ko=class extends as{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t,e,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=t*o,h=c-o,m=(i-e)/(s-e),x=1-m;for(let l=0;l!==o;++l)r[l]=a[h+l]*x+a[c+l]*m;return r}},jo=class extends as{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t){return this.copySampleValue_(t-1)}},Qo=class extends as{interpolate_(t,e,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=t*o,h=c-o,m=this.inTangents,x=this.outTangents;if(!m||!x){let u=(i-e)/(s-e),p=1-u;for(let g=0;g!==o;++g)r[g]=a[h+g]*p+a[c+g]*u;return r}let l=o*2,d=t-1;for(let u=0;u!==o;++u){let p=a[h+u],g=a[c+u],f=d*l+u*2,v=x[f],_=x[f+1],b=t*l+u*2,M=m[b],S=m[b+1],y=pm(i,e,v,M,s);r[u]=rf(y,p,_,S,g)}return r}};function rf(n,t,e,i,s){let r=1-n;return r*r*r*t+3*r*r*n*e+3*r*n*n*i+n*n*n*s}function fm(n,t,e,i,s){let r=1-n;return 3*r*r*(e-t)+6*r*n*(i-e)+3*n*n*(s-i)}function pm(n,t,e,i,s){let r=(n-t)/(s-t);for(let a=0;a<8;a++){let o=rf(r,t,e,i,s)-n;if(Math.abs(o)<1e-10)break;let c=fm(r,t,e,i,s);if(Math.abs(c)<1e-10)break;r=Math.max(0,Math.min(1,r-o/c))}return r}var Pi=class{constructor(t,e,i,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=ur(e,this.TimeBufferType),this.values=ur(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,i;if(e.toJSON!==this.toJSON)i=e.toJSON(t);else{i={name:t.name,times:ur(t.times,Array),values:ur(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(i.interpolation=s),Eo(t.settings)&&(i.settings={inTangents:ur(t.settings.inTangents,Array),outTangents:ur(t.settings.outTangents,Array)})}return i.type=t.ValueTypeName,i}InterpolantFactoryMethodDiscrete(t){return new jo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Ko(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Jo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new Qo(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case ea:e=this.InterpolantFactoryMethodDiscrete;break;case Bo:e=this.InterpolantFactoryMethodLinear;break;case Io:e=this.InterpolantFactoryMethodSmooth;break;case dh:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return kt("KeyframeTrack:",i),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return ea;case this.InterpolantFactoryMethodLinear:return Bo;case this.InterpolantFactoryMethodSmooth:return Io;case this.InterpolantFactoryMethodBezier:return dh}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let i=0,s=e.length;i!==s;++i)e[i]+=t;Eo(this.settings)&&(fd(this.settings.inTangents,t),fd(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let i=0,s=e.length;i!==s;++i)e[i]*=t;Eo(this.settings)&&(pd(this.settings.inTangents,t),pd(this.settings.outTangents,t))}return this}trim(t,e){let i=this.times,s=i.length,r=0,a=s-1;for(;r!==s&&i[r]<t;)++r;for(;a!==-1&&i[a]>e;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=i.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(Ft("KeyframeTrack: Invalid value size in track.",this),t=!1);let i=this.times,s=this.values,r=i.length;r===0&&(Ft("KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let c=i[o];if(typeof c=="number"&&isNaN(c)){Ft("KeyframeTrack: Time is not a valid number.",this,o,c),t=!1;break}if(a!==null&&a>c){Ft("KeyframeTrack: Out of order keys.",this,o,c,a),t=!1;break}a=c}if(s!==void 0&&Hp(s))for(let o=0,c=s.length;o!==c;++o){let h=s[o];if(isNaN(h)){Ft("KeyframeTrack: Value is not a valid number.",this,o,h),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===Io,r=t.length-1,a=1;for(let o=1;o<r;++o){let c=!1,h=t[o],m=t[o+1];if(h!==m&&(o!==1||h!==t[0]))if(s)c=!0;else{let x=o*i,l=x-i,d=x+i;for(let u=0;u!==i;++u){let p=e[x+u];if(p!==e[l+u]||p!==e[d+u]){c=!0;break}}}if(c){if(o!==a){t[a]=t[o];let x=o*i,l=a*i;for(let d=0;d!==i;++d)e[l+d]=e[x+d]}++a}}if(r>0){t[a]=t[r];for(let o=r*i,c=a*i,h=0;h!==i;++h)e[c+h]=e[o+h];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*i)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),i=this.constructor,s=new i(this.name,t,e);return s.createInterpolant=this.createInterpolant,Eo(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function fd(n,t){for(let e=0,i=n.length;e!==i;e+=2)n[e]+=t}function pd(n,t){for(let e=0,i=n.length;e!==i;e+=2)n[e]*=t}Pi.prototype.ValueTypeName="";Pi.prototype.TimeBufferType=Float32Array;Pi.prototype.ValueBufferType=Float32Array;Pi.prototype.DefaultInterpolation=Bo;var os=class extends Pi{constructor(t,e,i){super(t,e,i)}};os.prototype.ValueTypeName="bool";os.prototype.ValueBufferType=Array;os.prototype.DefaultInterpolation=ea;os.prototype.InterpolantFactoryMethodLinear=void 0;os.prototype.InterpolantFactoryMethodSmooth=void 0;var tl=class extends Pi{constructor(t,e,i,s){super(t,e,i,s)}};tl.prototype.ValueTypeName="color";var el=class extends Pi{constructor(t,e,i,s){super(t,e,i,s)}};el.prototype.ValueTypeName="number";var il=class extends as{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t,e,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=(i-e)/(s-e),h=t*o;for(let m=h+o;h!==m;h+=4)Bi.slerpFlat(r,0,a,h-o,a,h,c);return r}},_a=class extends Pi{constructor(t,e,i,s){super(t,e,i,s)}InterpolantFactoryMethodLinear(t){return new il(this.times,this.values,this.getValueSize(),t)}};_a.prototype.ValueTypeName="quaternion";_a.prototype.InterpolantFactoryMethodSmooth=void 0;var ls=class extends Pi{constructor(t,e,i){super(t,e,i)}};ls.prototype.ValueTypeName="string";ls.prototype.ValueBufferType=Array;ls.prototype.DefaultInterpolation=ea;ls.prototype.InterpolantFactoryMethodLinear=void 0;ls.prototype.InterpolantFactoryMethodSmooth=void 0;var nl=class extends Pi{constructor(t,e,i,s){super(t,e,i,s)}};nl.prototype.ValueTypeName="vector";var sl=class{constructor(t,e,i){let s=this,r=!1,a=0,o=0,c,h=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=i,this._abortController=null,this.itemStart=function(m){o++,r===!1&&s.onStart!==void 0&&s.onStart(m,a,o),r=!0},this.itemEnd=function(m){a++,s.onProgress!==void 0&&s.onProgress(m,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(m){s.onError!==void 0&&s.onError(m)},this.resolveURL=function(m){return m=m.normalize("NFC"),c?c(m):m},this.setURLModifier=function(m){return c=m,this},this.addHandler=function(m,x){return h.push(m,x),this},this.removeHandler=function(m){let x=h.indexOf(m);return x!==-1&&h.splice(x,2),this},this.getHandler=function(m){for(let x=0,l=h.length;x<l;x+=2){let d=h[x],u=h[x+1];if(d.global&&(d.lastIndex=0),d.test(m))return u}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},af=new sl,rl=class{constructor(t){this.manager=t!==void 0?t:af,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let i=this;return new Promise(function(s,r){i.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};rl.DEFAULT_MATERIAL_NAME="__DEFAULT";var al=class extends _i{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Mt(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}};var hh=new te,md=new B,gd=new B,ol=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Lt(512,512),this.mapType=Mi,this.map=null,this.mapPass=null,this.matrix=new te,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new rs,this._frameExtents=new Lt(1,1),this._viewportCount=1,this._viewports=[new ne(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;md.setFromMatrixPosition(t.matrixWorld),e.position.copy(md),gd.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(gd),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,i,s){hh.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),i.setFromProjectionMatrix(hh,t.coordinateSystem,t.reversedDepth);let r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,c=s?s.x/r.x:0,h=s?s.y/r.y:0;t.coordinateSystem===xr||t.reversedDepth?e.set(.5*a,0,0,.5*a+c,0,.5*o,0,.5*o+h,0,0,1,0,0,0,0,1):e.set(.5*a,0,0,.5*a+c,0,.5*o,0,.5*o+h,0,0,.5,.5,0,0,0,1),e.multiply(hh)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this.filterNode=t.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.autoUpdate=this.autoUpdate,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},Ao=new B,Ro=new Bi,mn=new B,Ds=class extends _i{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new te,this.projectionMatrix=new te,this.projectionMatrixInverse=new te,this.coordinateSystem=Oi,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(Ao,Ro,mn),mn.x===1&&mn.y===1&&mn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ao,Ro,mn.set(1,1,1)).invert()}updateWorldMatrix(t,e,i=!1){let s=super.updateWorldMatrix(t,e,i);return this.matrixWorld.decompose(Ao,Ro,mn),mn.x===1&&mn.y===1&&mn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ao,Ro,mn.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}},es=new B,xd=new Lt,yd=new Lt,yi=class extends Ds{constructor(t=50,e=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Ho*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Uc*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Ho*2*Math.atan(Math.tan(Uc*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){es.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(es.x,es.y).multiplyScalar(-t/es.z),es.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(es.x,es.y).multiplyScalar(-t/es.z)}getViewSize(t,e){return this.getViewBounds(t,xd,yd),e.subVectors(yd,xd)}setViewOffset(t,e,i,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Uc*.5*this.fov)/this.zoom,i=2*e,s=this.aspect*i,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let c=a.fullWidth,h=a.fullHeight;r+=a.offsetX*s/c,e-=a.offsetY*i/h,s*=a.width/c,i*=a.height/h}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-i,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var ba=class extends Ds{constructor(t=-1,e=1,i=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-t,a=i+t,o=s+e,c=s-e;if(this.view!==null&&this.view.enabled){let h=(this.right-this.left)/this.view.fullWidth/this.zoom,m=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=h*this.view.offsetX,a=r+h*this.view.width,o-=m*this.view.offsetY,c=o-m*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},gh=class extends ol{constructor(){super(new ba(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Ma=class extends al{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(_i.DEFAULT_UP),this.updateMatrix(),this.target=new _i,this.shadow=new gh}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}};var Sa=class extends Ie{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){let t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}};var dr=-90,fr=1,cs=class extends _i{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new yi(dr,fr,t,e);s.layers=this.layers,this.add(s);let r=new yi(dr,fr,t,e);r.layers=this.layers,this.add(r);let a=new yi(dr,fr,t,e);a.layers=this.layers,this.add(a);let o=new yi(dr,fr,t,e);o.layers=this.layers,this.add(o);let c=new yi(dr,fr,t,e);c.layers=this.layers,this.add(c);let h=new yi(dr,fr,t,e);h.layers=this.layers,this.add(h)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[i,s,r,a,o,c]=e;for(let h of e)this.remove(h);if(t===Oi)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===xr)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let h of e)this.add(h),h.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,c,h,m]=this.children,x=t.getRenderTarget(),l=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),u=t.xr.enabled;t.xr.enabled=!1;let p=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let g=!1;t.isWebGLRenderer===!0?g=t.state.buffers.depth.getReversed():g=t.reversedDepthBuffer,t.setRenderTarget(i,0,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(i,1,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(i,2,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(i,3,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),t.setRenderTarget(i,4,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),i.texture.mipmapsAutoUpdate=p,t.setRenderTarget(i,5,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,m),t.setRenderTarget(x,l,d),t.xr.enabled=u,i.texture.needsPMREMUpdate=!0}},ll=class extends yi{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}};var Wh="\\[\\]\\.:\\/",mm=new RegExp("["+Wh+"]","g"),qh="[^"+Wh+"]",gm="[^"+Wh.replace("\\.","")+"]",xm=/((?:WC+[\/:])*)/.source.replace("WC",qh),ym=/(WCOD+)?/.source.replace("WCOD",gm),vm=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",qh),_m=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",qh),bm=new RegExp("^"+xm+ym+vm+_m+"$"),Mm=["material","materials","bones","map"],Co=["__proto__","constructor","prototype"],xh=class{constructor(t,e,i){let s=i||Te.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(t,e)}setValue(t,e){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].unbind()}},Te=class n{constructor(t,e,i){this.path=e,this.parsedPath=i||n.parseTrackName(e),this.node=n.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,i){return t&&t.isAnimationObjectGroup?new n.Composite(t,e,i):new n(t,e,i)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(mm,"")}static parseTrackName(t){let e=bm.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let i={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);Mm.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return i}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let i=t.skeleton.getBoneByName(e);if(i!==void 0)return i}if(t.children){let i=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let c=i(o.children);if(c)return c}return null},s=i(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)t[e++]=i[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,i=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=n.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){kt("PropertyBinding: No target node found for track: "+this.path+".");return}if(Co.includes(i)||Co.includes(e.objectIndex)||Co.includes(s)||Co.includes(r)){Ft("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(i){let h=e.objectIndex;switch(i){case"materials":if(!t.material){Ft("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){Ft("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){Ft("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let m=0;m<t.length;m++)if(t[m].name===h){h=m;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){Ft("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){Ft("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[i]===void 0){Ft("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[i]}if(h!==void 0){if(t[h]===void 0){Ft("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[h]}}let a=t[s];if(a===void 0){let h=e.nodeName;Ft("PropertyBinding: Trying to update property for track: "+h+"."+s+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){Ft("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){Ft("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}if(a[r]===void 0){Ft("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",t);return}c=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(c=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Te.Composite=xh;Te.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Te.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Te.prototype.GetterByBindingType=[Te.prototype._getValue_direct,Te.prototype._getValue_array,Te.prototype._getValue_arrayElement,Te.prototype._getValue_toArray];Te.prototype.SetterByBindingTypeAndVersioning=[[Te.prototype._setValue_direct,Te.prototype._setValue_direct_setNeedsUpdate,Te.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Te.prototype._setValue_array,Te.prototype._setValue_array_setNeedsUpdate,Te.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Te.prototype._setValue_arrayElement,Te.prototype._setValue_arrayElement_setNeedsUpdate,Te.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Te.prototype._setValue_fromArray,Te.prototype._setValue_fromArray_setNeedsUpdate,Te.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var x_=new Float32Array(1);var Kh=class Kh{constructor(t,e,i,s){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,i,s)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let i=0;i<4;i++)this.elements[i]=t[i+e];return this}set(t,e,i,s){let r=this.elements;return r[0]=t,r[2]=e,r[1]=i,r[3]=s,this}};Kh.prototype.isMatrix2=!0;var yh=Kh;function Xh(n,t,e,i){let s=Sm(i);switch(e){case Fh:return n*t;case yl:return n*t/s.components*s.byteLength;case vl:return n*t/s.components*s.byteLength;case us:return n*t*2/s.components*s.byteLength;case _l:return n*t*2/s.components*s.byteLength;case zh:return n*t*3/s.components*s.byteLength;case Gi:return n*t*4/s.components*s.byteLength;case bl:return n*t*4/s.components*s.byteLength;case Ra:case Ca:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case Ia:case Pa:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Sl:case Tl:return Math.max(n,16)*Math.max(t,8)/4;case Ml:case wl:return Math.max(n,8)*Math.max(t,8)/2;case El:case Al:case Cl:case Il:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case Rl:case La:case Pl:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Ll:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Dl:return Math.floor((n+4)/5)*Math.floor((t+3)/4)*16;case Nl:return Math.floor((n+4)/5)*Math.floor((t+4)/5)*16;case kl:return Math.floor((n+5)/6)*Math.floor((t+4)/5)*16;case Fl:return Math.floor((n+5)/6)*Math.floor((t+5)/6)*16;case zl:return Math.floor((n+7)/8)*Math.floor((t+4)/5)*16;case Ul:return Math.floor((n+7)/8)*Math.floor((t+5)/6)*16;case Ol:return Math.floor((n+7)/8)*Math.floor((t+7)/8)*16;case Bl:return Math.floor((n+9)/10)*Math.floor((t+4)/5)*16;case Hl:return Math.floor((n+9)/10)*Math.floor((t+5)/6)*16;case Gl:return Math.floor((n+9)/10)*Math.floor((t+7)/8)*16;case Vl:return Math.floor((n+9)/10)*Math.floor((t+9)/10)*16;case Wl:return Math.floor((n+11)/12)*Math.floor((t+9)/10)*16;case ql:return Math.floor((n+11)/12)*Math.floor((t+11)/12)*16;case Xl:case $l:case Yl:return Math.ceil(n/4)*Math.ceil(t/4)*16;case Zl:case Jl:return Math.ceil(n/4)*Math.ceil(t/4)*8;case Da:case Kl:return Math.ceil(n/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Sm(n){switch(n){case Mi:case Lh:return{byteLength:1,components:1};case Cr:case Dh:case di:return{byteLength:2,components:1};case gl:case xl:return{byteLength:2,components:4};case rn:case ml:case Si:return{byteLength:4,components:1};case Nh:case kh:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?kt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function Rf(){let n=null,t=!1,e=null,i=null;function s(r,a){i=n.requestAnimationFrame(s),e(r,a)}return{start:function(){t!==!0&&e!==null&&n!==null&&(i=n.requestAnimationFrame(s),t=!0)},stop:function(){n!==null&&n.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){n=r}}}function Tm(n){let t=new WeakMap;function e(c,h){let m=c.array,x=c.usage,l=m.byteLength,d=n.createBuffer();n.bindBuffer(h,d),n.bufferData(h,m,x),c.onUploadCallback();let u;if(m instanceof Float32Array)u=n.FLOAT;else if(typeof Float16Array<"u"&&m instanceof Float16Array)u=n.HALF_FLOAT;else if(m instanceof Uint16Array)u=n.UNSIGNED_SHORT;else if(m instanceof Int16Array)u=n.SHORT;else if(m instanceof Uint32Array)u=n.UNSIGNED_INT;else if(m instanceof Int32Array)u=n.INT;else if(m instanceof Int8Array)u=n.BYTE;else if(m instanceof Uint8Array)u=n.UNSIGNED_BYTE;else if(m instanceof Uint8ClampedArray)u=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+m);return{buffer:d,type:u,bytesPerElement:m.BYTES_PER_ELEMENT,version:c.version,size:l}}function i(c,h,m){let x=h.array,l=h.updateRanges;if(n.bindBuffer(m,c),l.length===0)n.bufferSubData(m,0,x);else{l.sort(s);let d=0;for(let u=1;u<l.length;u++){let p=l[d],g=l[u];g.start<=p.start+p.count+1?p.count=Math.max(p.count,g.start+g.count-p.start):(++d,l[d]=g)}l.length=d+1;for(let u=0,p=l.length;u<p;u++){let g=l[u];n.bufferSubData(m,g.start*x.BYTES_PER_ELEMENT,x,g.start,g.count)}h.clearUpdateRanges()}h.onUploadCallback()}function s(c,h){return c.start-h.start}function r(c){return c.isInterleavedBufferAttribute&&(c=c.data),t.get(c)}function a(c){c.isInterleavedBufferAttribute&&(c=c.data);let h=t.get(c);h&&(n.deleteBuffer(h.buffer),t.delete(c))}function o(c,h){if(c.isInterleavedBufferAttribute&&(c=c.data),c.isGLBufferAttribute){let x=t.get(c);(!x||x.version<c.version)&&t.set(c,{buffer:c.buffer,type:c.type,bytesPerElement:c.elementSize,version:c.version});return}let m=t.get(c);if(m===void 0)t.set(c,e(c,h));else if(m.version<c.version){if(m.size!==c.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(m.buffer,c,h),m.version=c.version}}return{get:r,remove:a,update:o}}var Em=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Am=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Rm=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Cm=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Im=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Pm=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Lm=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,Dm=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Nm=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,km=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Fm=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,zm=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Um=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Om=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Bm=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Hm=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Gm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Vm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Wm=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,qm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Xm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,$m=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Ym=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,Zm=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Jm=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,Km=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,jm=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Qm=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,tg=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,eg="gl_FragColor = linearToOutputTexel( gl_FragColor );",ig=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,ng=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,sg=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,rg=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,ag=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,og=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,lg=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,cg=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,hg=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,ug=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,dg=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,fg=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,pg=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,mg=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,gg=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,xg=`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,yg=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,vg=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,_g=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,bg=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Mg=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Sg=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,wg=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Tg=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Eg=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Ag=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,Rg=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Cg=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ig=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Pg=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Lg=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Dg=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Ng=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,kg=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Fg=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,zg=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Ug=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Og=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Bg=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Hg=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Gg=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Vg=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Wg=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,qg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Xg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,$g=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Yg=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Zg=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Jg=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Kg=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,jg=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Qg=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,t0=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,e0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,i0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,n0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,s0=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,r0=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,a0=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,o0=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,l0=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,c0=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,h0=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,u0=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,d0=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,f0=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,p0=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,m0=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,g0=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,x0=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,y0=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,v0=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,_0=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,b0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,M0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,S0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,w0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,T0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,E0=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,A0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,R0=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,C0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,I0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,P0=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,L0=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,D0=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,N0=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,k0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,F0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,z0=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,U0=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,O0=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,B0=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,H0=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,G0=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,V0=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,W0=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,q0=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,X0=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,$0=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Y0=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Z0=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,J0=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,K0=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,j0=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Q0=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,tx=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,ex=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,ix=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,nx=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sx=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Qt={alphahash_fragment:Em,alphahash_pars_fragment:Am,alphamap_fragment:Rm,alphamap_pars_fragment:Cm,alphatest_fragment:Im,alphatest_pars_fragment:Pm,aomap_fragment:Lm,aomap_pars_fragment:Dm,batching_pars_vertex:Nm,batching_vertex:km,begin_vertex:Fm,beginnormal_vertex:zm,bsdfs:Um,iridescence_fragment:Om,bumpmap_pars_fragment:Bm,clipping_planes_fragment:Hm,clipping_planes_pars_fragment:Gm,clipping_planes_pars_vertex:Vm,clipping_planes_vertex:Wm,color_fragment:qm,color_pars_fragment:Xm,color_pars_vertex:$m,color_vertex:Ym,common:Zm,defaultnormal_vertex:Jm,displacementmap_pars_vertex:Km,displacementmap_vertex:jm,emissivemap_fragment:Qm,emissivemap_pars_fragment:tg,colorspace_fragment:eg,colorspace_pars_fragment:ig,envmap_fragment:ng,envmap_common_pars_fragment:sg,envmap_pars_fragment:rg,envmap_pars_vertex:ag,envmap_physical_pars_fragment:xg,envmap_vertex:og,fog_vertex:lg,fog_pars_vertex:cg,fog_fragment:hg,fog_pars_fragment:ug,gradientmap_pars_fragment:dg,lightmap_pars_fragment:fg,lights_lambert_fragment:pg,lights_lambert_pars_fragment:mg,lights_pars_begin:gg,lights_toon_fragment:yg,lights_toon_pars_fragment:vg,lights_phong_fragment:_g,lights_phong_pars_fragment:bg,lights_physical_fragment:Mg,lights_physical_pars_fragment:Sg,lights_fragment_begin:wg,lights_fragment_maps:Tg,lights_fragment_end:Eg,lightprobes_pars_fragment:Ag,logdepthbuf_fragment:Rg,logdepthbuf_pars_fragment:Cg,logdepthbuf_pars_vertex:Ig,logdepthbuf_vertex:Pg,map_fragment:Lg,map_pars_fragment:Dg,map_particle_fragment:Ng,map_particle_pars_fragment:kg,metalnessmap_fragment:Fg,metalnessmap_pars_fragment:zg,morphinstance_vertex:Ug,morphcolor_vertex:Og,morphnormal_vertex:Bg,morphtarget_pars_vertex:Hg,morphtarget_vertex:Gg,normal_fragment_begin:Vg,normal_fragment_maps:Wg,normal_pars_fragment:qg,normal_pars_vertex:Xg,normal_vertex:$g,normalmap_pars_fragment:Yg,clearcoat_normal_fragment_begin:Zg,clearcoat_normal_fragment_maps:Jg,clearcoat_pars_fragment:Kg,iridescence_pars_fragment:jg,opaque_fragment:Qg,packing:t0,premultiplied_alpha_fragment:e0,project_vertex:i0,dithering_fragment:n0,dithering_pars_fragment:s0,roughnessmap_fragment:r0,roughnessmap_pars_fragment:a0,shadowmap_pars_fragment:o0,shadowmap_pars_vertex:l0,shadowmap_vertex:c0,shadowmask_pars_fragment:h0,skinbase_vertex:u0,skinning_pars_vertex:d0,skinning_vertex:f0,skinnormal_vertex:p0,specularmap_fragment:m0,specularmap_pars_fragment:g0,tonemapping_fragment:x0,tonemapping_pars_fragment:y0,transmission_fragment:v0,transmission_pars_fragment:_0,uv_pars_fragment:b0,uv_pars_vertex:M0,uv_vertex:S0,worldpos_vertex:w0,background_vert:T0,background_frag:E0,backgroundCube_vert:A0,backgroundCube_frag:R0,cube_vert:C0,cube_frag:I0,depth_vert:P0,depth_frag:L0,distance_vert:D0,distance_frag:N0,equirect_vert:k0,equirect_frag:F0,linedashed_vert:z0,linedashed_frag:U0,meshbasic_vert:O0,meshbasic_frag:B0,meshlambert_vert:H0,meshlambert_frag:G0,meshmatcap_vert:V0,meshmatcap_frag:W0,meshnormal_vert:q0,meshnormal_frag:X0,meshphong_vert:$0,meshphong_frag:Y0,meshphysical_vert:Z0,meshphysical_frag:J0,meshtoon_vert:K0,meshtoon_frag:j0,points_vert:Q0,points_frag:tx,shadow_vert:ex,shadow_frag:ix,sprite_vert:nx,sprite_frag:sx},Us=class extends ui{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let i={width:t,height:t,depth:1},s=[i,i,i,i,i,i];this.texture=new fa(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Tr(5,5,5),r=new Ee({name:"CubemapFromEquirect",uniforms:zs(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:ei,blending:Ns});r.uniforms.tEquirect.value=e;let a=new Bt(s,r),o=e.minFilter;return e.minFilter===Wn&&(e.minFilter=ti),new cs(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,i=!0,s=!0){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,i,s);t.setRenderTarget(r)}},nc=class{constructor(t,e){this._renderer=t,this._name=e,this._cubeCamera=new cs(1,10,null),this._boxMesh=new Bt(new Tr(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(t,e){let i;return t.mapping===Vn||t.mapping===hs?(this._cubemapMaterial===null&&(this._cubemapMaterial=lf(this._name)),i=this._cubemapMaterial,i.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=of(this._name)),i=this._equirectMaterial),i.uniforms.envMap.value=t,this.render(e,0,i),e}render(t,e,i){let s=this._boxMesh,r=this._cubeCamera;s.material=i,r.renderTarget=t,r.activeMipmapLevel=e;let a=t.width>>e;t.viewport.set(0,0,a,a),r.update(this._renderer,s),t.viewport.set(0,0,t.width,t.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=lf(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=of(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function sc(n,t,e){return new Us(n,{minFilter:Wn,generateMipmaps:t,type:di,colorSpace:ia,depthBuffer:e})}function Pr(n,t,e){return new Ee({name:n,uniforms:t,vertexShader:Qt.cube_vert,fragmentShader:e,side:ei,blending:Ns,depthTest:!1,depthWrite:!1})}function of(n){return Pr(n+"EquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function lf(n){return Pr(n+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var rx=256,cf=256,ax=512,tu=class{constructor(t){this._cubeMapGenerator=new nc(t,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(t,e,i=null){let s=e*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,a=Math.min(Math.max(Ql(6/r),16),rx),o=Math.min(2*a,cf),c=2/o,h=2/a,m=Math.max(Math.sqrt(Math.max(r*r-h*h/3-c*c/6,0)),.25*h);i!==null&&i.width!==a&&(i.dispose(),i=null),i===null&&(i=sc(a,!1,!1),i.texture.minFilter=ti);let x=this._getSourceTarget(t);this._blurMaterial===null&&(this._blurMaterial=ox());let l=this._blurMaterial.uniforms;return l.envMap.value=x.texture,l.falloff.value=-.5/(m*m),l.level.value=Math.log2(x.width/o),l.sourceSize.value=o,l.radius.value=a>16?Math.ceil(4*m/c):0,this._cubeMapGenerator.render(i,0,this._blurMaterial),i}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(t){let e=t.image,s=t.mapping===Vn||t.mapping===hs?e[0].width||e[0].image.width:e.width/8,r=Math.min(Math.max(Ql(s),cf),ax);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=sc(r,!0,!1)),this._cubeMapGenerator.fromTexture(t,this._sourceTarget),this._sourceTarget}};function ox(){return Pr("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}var vt={common:{diffuse:{value:new Mt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Gt},alphaMap:{value:null},alphaMapTransform:{value:new Gt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Gt}},envmap:{envMap:{value:null},envMapRotation:{value:new Gt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Gt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Gt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Gt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Gt},normalScale:{value:new Lt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Gt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Gt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Gt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Gt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Mt(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Mt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Gt},alphaTest:{value:0},uvTransform:{value:new Gt}},sprite:{diffuse:{value:new Mt(16777215)},opacity:{value:1},center:{value:new Lt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Gt},alphaMap:{value:null},alphaMapTransform:{value:new Gt},alphaTest:{value:0}}},wn={basic:{uniforms:fi([vt.common,vt.specularmap,vt.envmap,vt.aomap,vt.lightmap,vt.fog]),vertexShader:Qt.meshbasic_vert,fragmentShader:Qt.meshbasic_frag},lambert:{uniforms:fi([vt.common,vt.specularmap,vt.envmap,vt.aomap,vt.lightmap,vt.emissivemap,vt.bumpmap,vt.normalmap,vt.displacementmap,vt.fog,vt.lights,{emissive:{value:new Mt(0)},envMapIntensity:{value:1}}]),vertexShader:Qt.meshlambert_vert,fragmentShader:Qt.meshlambert_frag},phong:{uniforms:fi([vt.common,vt.specularmap,vt.envmap,vt.aomap,vt.lightmap,vt.emissivemap,vt.bumpmap,vt.normalmap,vt.displacementmap,vt.fog,vt.lights,{emissive:{value:new Mt(0)},specular:{value:new Mt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Qt.meshphong_vert,fragmentShader:Qt.meshphong_frag},standard:{uniforms:fi([vt.common,vt.envmap,vt.aomap,vt.lightmap,vt.emissivemap,vt.bumpmap,vt.normalmap,vt.displacementmap,vt.roughnessmap,vt.metalnessmap,vt.fog,vt.lights,{emissive:{value:new Mt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Qt.meshphysical_vert,fragmentShader:Qt.meshphysical_frag},toon:{uniforms:fi([vt.common,vt.aomap,vt.lightmap,vt.emissivemap,vt.bumpmap,vt.normalmap,vt.displacementmap,vt.gradientmap,vt.fog,vt.lights,{emissive:{value:new Mt(0)}}]),vertexShader:Qt.meshtoon_vert,fragmentShader:Qt.meshtoon_frag},matcap:{uniforms:fi([vt.common,vt.bumpmap,vt.normalmap,vt.displacementmap,vt.fog,{matcap:{value:null}}]),vertexShader:Qt.meshmatcap_vert,fragmentShader:Qt.meshmatcap_frag},points:{uniforms:fi([vt.points,vt.fog]),vertexShader:Qt.points_vert,fragmentShader:Qt.points_frag},dashed:{uniforms:fi([vt.common,vt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Qt.linedashed_vert,fragmentShader:Qt.linedashed_frag},depth:{uniforms:fi([vt.common,vt.displacementmap]),vertexShader:Qt.depth_vert,fragmentShader:Qt.depth_frag},normal:{uniforms:fi([vt.common,vt.bumpmap,vt.normalmap,vt.displacementmap,{opacity:{value:1}}]),vertexShader:Qt.meshnormal_vert,fragmentShader:Qt.meshnormal_frag},sprite:{uniforms:fi([vt.sprite,vt.fog]),vertexShader:Qt.sprite_vert,fragmentShader:Qt.sprite_frag},background:{uniforms:{uvTransform:{value:new Gt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Qt.background_vert,fragmentShader:Qt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Gt}},vertexShader:Qt.backgroundCube_vert,fragmentShader:Qt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Qt.cube_vert,fragmentShader:Qt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Qt.equirect_vert,fragmentShader:Qt.equirect_frag},distance:{uniforms:fi([vt.common,vt.displacementmap,{referencePosition:{value:new B},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Qt.distance_vert,fragmentShader:Qt.distance_frag},shadow:{uniforms:fi([vt.lights,vt.fog,{color:{value:new Mt(0)},opacity:{value:1}}]),vertexShader:Qt.shadow_vert,fragmentShader:Qt.shadow_frag}};wn.physical={uniforms:fi([wn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Gt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Gt},clearcoatNormalScale:{value:new Lt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Gt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Gt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Gt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Gt},sheen:{value:0},sheenColor:{value:new Mt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Gt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Gt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Gt},transmissionSamplerSize:{value:new Lt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Gt},attenuationDistance:{value:0},attenuationColor:{value:new Mt(0)},specularColor:{value:new Mt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Gt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Gt},anisotropyVector:{value:new Lt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Gt}}]),vertexShader:Qt.meshphysical_vert,fragmentShader:Qt.meshphysical_frag};var ec={r:0,b:0,g:0},lx=new te,Cf=new Gt;Cf.set(-1,0,0,0,1,0,0,0,1);function cx(n,t,e,i,s,r){let a=new Mt(0),o=s===!0?0:1,c,h,m=null,x=0,l=null,d=new WeakMap,u=null;function p(M){let S=M.isScene===!0?M.background:null;if(S&&S.isTexture){let y=S.mapping;(y===Vn||y===hs||y===Ea||y===Aa)&&M.backgroundBlurriness>0&&S.isPMREMTexture===!1?S=g(M):S=t.get(S)}return S}function g(M){let S=M.background,y=d.get(M);y===void 0&&(y={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){y.texture.removeEventListener("dispose",y.onTextureDispose),y.texture=null,y.renderTarget.dispose(),y.renderTarget=null}},d.set(M,y));let w=M.backgroundBlurriness;if(y.texture!==S||y.version!==S.pmremVersion||y.blurriness!==w){let C=S.image;if(!(C&&(S.isCubeTexture===!0?C.length===6&&C.includes(void 0)===!1:C.height>0)))return null;u===null&&(u=new tu(n)),y.renderTarget=u.fromTexture(S,w,y.renderTarget),y.texture!==S&&(y.texture!==null&&y.texture.removeEventListener("dispose",y.onTextureDispose),S.addEventListener("dispose",y.onTextureDispose),y.texture=S),y.version=S.pmremVersion,y.blurriness=w}return y.renderTarget.texture}function f(M){let S=!1,y=p(M);y===null?_(a,o):y&&y.isColor&&(_(y,1),S=!0);let w=n.xr.getEnvironmentBlendMode();w==="additive"?e.buffers.color.setClear(0,0,0,1,r):w==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(n.autoClear||S)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function v(M,S){let y=p(S);y&&y.isCubeTexture?(h===void 0&&(h=new Bt(new Tr(1,1,1),new Ee({name:"BackgroundCubeMaterial",uniforms:zs(wn.backgroundCube.uniforms),vertexShader:wn.backgroundCube.vertexShader,fragmentShader:wn.backgroundCube.fragmentShader,side:ei,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(w,C,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(h)),h.material.uniforms.envMap.value=y,h.material.uniforms.backgroundBlurriness.value=S.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(lx.makeRotationFromEuler(S.backgroundRotation)).transpose(),y.isRenderTargetTexture===!1&&h.material.uniforms.backgroundRotation.value.premultiply(Cf),h.material.toneMapped=re.getTransfer(y.colorSpace)!==me,(m!==y||x!==y.version||l!==n.toneMapping)&&(h.material.needsUpdate=!0,m=y,x=y.version,l=n.toneMapping),h.layers.enableAll(),M.unshift(h,h.geometry,h.material,0,0,null)):y&&y.isTexture&&(c===void 0&&(c=new Bt(new Ii(2,2),new Ee({name:"BackgroundMaterial",uniforms:zs(wn.background.uniforms),vertexShader:wn.background.vertexShader,fragmentShader:wn.background.fragmentShader,side:bn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(c)),c.material.uniforms.t2D.value=y,c.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,c.material.toneMapped=re.getTransfer(y.colorSpace)!==me,y.matrixAutoUpdate===!0&&y.updateMatrix(),c.material.uniforms.uvTransform.value.copy(y.matrix),(m!==y||x!==y.version||l!==n.toneMapping)&&(c.material.needsUpdate=!0,m=y,x=y.version,l=n.toneMapping),c.layers.enableAll(),M.unshift(c,c.geometry,c.material,0,0,null))}function _(M,S){M.getRGB(ec,Vh(n)),e.buffers.color.setClear(ec.r,ec.g,ec.b,S,r)}function b(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),d=new WeakMap,u!==null&&(u.dispose(),u=null)}return{getClearColor:function(){return a},setClearColor:function(M,S=1){a.set(M),o=S,_(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(M){o=M,_(a,o)},render:f,addToRenderList:v,dispose:b}}function hx(n,t){let e=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=l(null),r=s,a=!1;function o(P,L,I,k,z){let V=!1,O=x(P,k,I,L);r!==O&&(r=O,h(r.object)),V=d(P,k,I,z),V&&u(P,k,I,z),z!==null&&t.update(z,n.ELEMENT_ARRAY_BUFFER),(V||a)&&(a=!1,b(P,L,I,k),z!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,t.get(z).buffer))}function c(){return n.createVertexArray()}function h(P){return n.bindVertexArray(P)}function m(P){return n.deleteVertexArray(P)}function x(P,L,I,k){let z=k.wireframe===!0,V=i[L.id];V===void 0&&(V={},i[L.id]=V);let O=P.isInstancedMesh===!0?P.id:0,J=V[O];J===void 0&&(J={},V[O]=J);let X=J[I.id];X===void 0&&(X={},J[I.id]=X);let j=X[z];return j===void 0&&(j=l(c()),X[z]=j),j}function l(P){let L=[],I=[],k=[];for(let z=0;z<e;z++)L[z]=0,I[z]=0,k[z]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:L,enabledAttributes:I,attributeDivisors:k,object:P,attributes:{},index:null}}function d(P,L,I,k){let z=r.attributes,V=L.attributes,O=0,J=I.getAttributes();for(let X in J)if(J[X].location>=0){let ot=z[X],gt=V[X];if(gt===void 0&&(X==="instanceMatrix"&&P.instanceMatrix&&(gt=P.instanceMatrix),X==="instanceColor"&&P.instanceColor&&(gt=P.instanceColor)),ot===void 0||ot.attribute!==gt||gt&&ot.data!==gt.data)return!0;O++}return r.attributesNum!==O||r.index!==k}function u(P,L,I,k){let z={},V=L.attributes,O=0,J=I.getAttributes();for(let X in J)if(J[X].location>=0){let ot=V[X];ot===void 0&&(X==="instanceMatrix"&&P.instanceMatrix&&(ot=P.instanceMatrix),X==="instanceColor"&&P.instanceColor&&(ot=P.instanceColor));let gt={};gt.attribute=ot,ot&&ot.data&&(gt.data=ot.data),z[X]=gt,O++}r.attributes=z,r.attributesNum=O,r.index=k}function p(){let P=r.newAttributes;for(let L=0,I=P.length;L<I;L++)P[L]=0}function g(P){f(P,0)}function f(P,L){let I=r.newAttributes,k=r.enabledAttributes,z=r.attributeDivisors;I[P]=1,k[P]===0&&(n.enableVertexAttribArray(P),k[P]=1),z[P]!==L&&(n.vertexAttribDivisor(P,L),z[P]=L)}function v(){let P=r.newAttributes,L=r.enabledAttributes;for(let I=0,k=L.length;I<k;I++)L[I]!==P[I]&&(n.disableVertexAttribArray(I),L[I]=0)}function _(P,L,I,k,z,V,O){O===!0?n.vertexAttribIPointer(P,L,I,z,V):n.vertexAttribPointer(P,L,I,k,z,V)}function b(P,L,I,k){p();let z=k.attributes,V=I.getAttributes(),O=L.defaultAttributeValues;for(let J in V){let X=V[J];if(X.location>=0){let j=z[J];if(j===void 0&&(J==="instanceMatrix"&&P.instanceMatrix&&(j=P.instanceMatrix),J==="instanceColor"&&P.instanceColor&&(j=P.instanceColor)),j!==void 0){let ot=j.normalized,gt=j.itemSize,Dt=t.get(j);if(Dt===void 0)continue;let $=Dt.buffer,at=Dt.type,_t=Dt.bytesPerElement,Et=at===n.INT||at===n.UNSIGNED_INT||j.gpuType===ml;if(j.isInterleavedBufferAttribute){let ht=j.data,It=ht.isInterleavedBuffer===!0?ht.stride:ht.itemSize,ve=j.offset;if(ht.isInstancedInterleavedBuffer||ht.isInstancedBufferAttribute){for(let Nt=0;Nt<X.locationSize;Nt++)f(X.location+Nt,ht.meshPerAttribute);P.isInstancedMesh!==!0&&k._maxInstanceCount===void 0&&(k._maxInstanceCount=ht.meshPerAttribute*ht.count)}else for(let Nt=0;Nt<X.locationSize;Nt++)g(X.location+Nt);n.bindBuffer(n.ARRAY_BUFFER,$);for(let Nt=0;Nt<X.locationSize;Nt++)_(X.location+Nt,gt/X.locationSize,at,ot,It*_t,(ve+gt/X.locationSize*Nt)*_t,Et)}else{if(j.isInstancedBufferAttribute){for(let ht=0;ht<X.locationSize;ht++)f(X.location+ht,j.meshPerAttribute);P.isInstancedMesh!==!0&&k._maxInstanceCount===void 0&&(k._maxInstanceCount=j.meshPerAttribute*j.count)}else for(let ht=0;ht<X.locationSize;ht++)g(X.location+ht);n.bindBuffer(n.ARRAY_BUFFER,$);for(let ht=0;ht<X.locationSize;ht++)_(X.location+ht,gt/X.locationSize,at,ot,gt*_t,gt/X.locationSize*ht*_t,Et)}}else if(O!==void 0){let ot=O[J];if(ot!==void 0)switch(ot.length){case 2:n.vertexAttrib2fv(X.location,ot);break;case 3:n.vertexAttrib3fv(X.location,ot);break;case 4:n.vertexAttrib4fv(X.location,ot);break;default:n.vertexAttrib1fv(X.location,ot)}}}}v()}function M(){C();for(let P in i){let L=i[P];for(let I in L){let k=L[I];for(let z in k){let V=k[z];for(let O in V)m(V[O].object),delete V[O];delete k[z]}}delete i[P]}}function S(P){if(i[P.id]===void 0)return;let L=i[P.id];for(let I in L){let k=L[I];for(let z in k){let V=k[z];for(let O in V)m(V[O].object),delete V[O];delete k[z]}}delete i[P.id]}function y(P){for(let L in i){let I=i[L];for(let k in I){let z=I[k];if(z[P.id]===void 0)continue;let V=z[P.id];for(let O in V)m(V[O].object),delete V[O];delete z[P.id]}}}function w(P){for(let L in i){let I=i[L],k=P.isInstancedMesh===!0?P.id:0,z=I[k];if(z!==void 0){for(let V in z){let O=z[V];for(let J in O)m(O[J].object),delete O[J];delete z[V]}delete I[k],Object.keys(I).length===0&&delete i[L]}}}function C(){A(),a=!0,r!==s&&(r=s,h(r.object))}function A(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:C,resetDefaultState:A,dispose:M,releaseStatesOfGeometry:S,releaseStatesOfObject:w,releaseStatesOfProgram:y,initAttributes:p,enableAttribute:g,disableUnusedAttributes:v}}function ux(n,t,e){let i;function s(c){i=c}function r(c,h){n.drawArrays(i,c,h),e.update(h,i,1)}function a(c,h,m){m!==0&&(n.drawArraysInstanced(i,c,h,m),e.update(h,i,m))}function o(c,h,m){if(m===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,h,0,m);let l=0;for(let d=0;d<m;d++)l+=h[d];e.update(l,i,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function dx(n,t,e,i){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let y=t.get("EXT_texture_filter_anisotropic");s=n.getParameter(y.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(y){return!(y!==Gi&&i.convert(y)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(y){let w=y===di&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(y!==Mi&&y!==Si&&!w&&i.convert(y)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE))}function c(y){if(y==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";y="mediump"}return y==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let h=e.precision!==void 0?e.precision:"highp",m=c(h);m!==h&&(kt("WebGLRenderer:",h,"not supported, using",m,"instead."),h=m);let x=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),l=e.logarithmicDepthBuffer===!0&&x===!1;e.reversedDepthBuffer===!0&&x===!1&&kt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&x===!0&&kt("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let d=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),u=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),p=n.getParameter(n.MAX_TEXTURE_SIZE),g=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),f=n.getParameter(n.MAX_VERTEX_ATTRIBS),v=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),_=n.getParameter(n.MAX_VARYING_VECTORS),b=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),M=n.getParameter(n.MAX_SAMPLES),S=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:h,logarithmicDepthBuffer:l,reversedDepthBuffer:x,maxTextures:d,maxVertexTextures:u,maxTextureSize:p,maxCubemapSize:g,maxAttributes:f,maxVertexUniforms:v,maxVaryings:_,maxFragmentUniforms:b,maxSamples:M,samples:S}}function fx(n){let t=this,e=null,i=0,s=!1,r=!1,a=new nn,o=new Gt,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(x,l){let d=x.length!==0||l||i!==0||s;return s=l,i=x.length,d},this.beginShadows=function(){r=!0,m(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(x,l){e=m(x,l,0)},this.setState=function(x,l,d){let u=x.clippingPlanes,p=x.clipIntersection,g=x.clipShadows,f=n.get(x);if(!s||u===null||u.length===0||r&&!g)r?m(null):h();else{let v=r?0:i,_=v*4,b=f.clippingState||null;c.value=b,b=m(u,l,_,d);for(let M=0;M!==_;++M)b[M]=e[M];f.clippingState=b,this.numIntersection=p?this.numPlanes:0,this.numPlanes+=v}};function h(){c.value!==e&&(c.value=e,c.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function m(x,l,d,u){let p=x!==null?x.length:0,g=null;if(p!==0){if(g=c.value,u!==!0||g===null){let f=d+p*4,v=l.matrixWorldInverse;o.getNormalMatrix(v),(g===null||g.length<f)&&(g=new Float32Array(f));for(let _=0,b=d;_!==p;++_,b+=4)a.copy(x[_]).applyMatrix4(v,o),a.normal.toArray(g,b),g[b+3]=a.constant}c.value=g,c.needsUpdate=!0}return t.numPlanes=p,t.numIntersection=0,g}}var hf=256,px=3,mx=20,If=256,Pf=16,gx=3,xx=new B,yx=new Mt,rc=class n{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new nc(t,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,i=.1,s=100,r={}){let{size:a=256,position:o=xx}=r,c=this._renderer;this._setSize(a);let h=this._allocateTarget(),m=this._getSourceTarget(!0);e>0&&(m.texture.mipmapsAutoUpdate=!1);let x=c.autoClear,l=c.autoClearColor,d=c.autoClearDepth,u=c.autoClearStencil,p=t.background;c.autoClear=!0,c.autoClearColor=!0,c.autoClearDepth=!0,c.autoClearStencil=!0,p===null&&(t.background=c.getClearColor(yx));let g=new cs(i,s,m);return g.position.copy(o),g.update(c,t),c.autoClear=x,c.autoClearColor=l,c.autoClearDepth=d,c.autoClearStencil=u,t.background=p,e>0&&(m.texture.mipmapsAutoUpdate=!0,this._blur(h,e)),this._applyPMREM(h),h}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(hf,Ql(t))}_fromTexture(t,e){t.mapping===Vn||t.mapping===hs?this._setSize(t.image.length===0?hf:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let i=e||this._allocateTarget();return this._cubeMapGenerator.fromTexture(t,this._getSourceTarget()),this._applyPMREM(i),i}_allocateTarget(){let t=this._cubeSize,e=sc(t,!1,!1),i=Math.log2(t)-px;for(let s=0;s<=i;s++)e.texture.mipmaps.push({width:t>>s,height:t>>s});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==e||t&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=sc(e,!0,t)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=vx(),this._integrationMaterial=_x());let e=this._cubeSize,i=t.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/Pf);for(let a=0;a<=i;a++){let o=n.lodToRoughness(a,i);if(a>i-gx)r.roughness.value=o,this._cubeMapGenerator.render(t,a,this._integrationMaterial);else{let c=o>0?Math.log2(e)+.5*Math.log2(6/(If*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=c,this._cubeMapGenerator.render(t,a,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=bx());let i=this._blurMaterial,s=i.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(t,0,i),s.envMap.value=t.texture,this._cubeMapGenerator.render(r,0,i)}};function vx(){return Pr("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${If}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function _x(){return Pr("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Pf}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function bx(){return Pr("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${mx}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function Mx(n){let t=new WeakMap,e=new WeakMap,i=null;function s(l,d=!1){return l==null?null:d?a(l):r(l)}function r(l){if(l&&l.isTexture){let d=l.mapping;if(d===Ea||d===Aa)if(t.has(l)){let u=t.get(l).texture;return o(u,l.mapping)}else{let u=l.image;if(u&&u.height>0){let p=new Us(u.height);return p.fromEquirectangularTexture(n,l),t.set(l,p),l.addEventListener("dispose",h),o(p.texture,l.mapping)}else return null}}return l}function a(l){if(l&&l.isTexture&&l.isPMREMTexture!==!0){let d=l.mapping,u=d===Ea||d===Aa,p=d===Vn||d===hs;if(u||p){let g=e.get(l),f=g!==void 0?g.texture.pmremVersion:0;if(l.isRenderTargetTexture&&l.pmremVersion!==f)return i===null&&(i=new rc(n)),g=u?i.fromEquirectangular(l,g):i.fromCubemap(l,g),g.texture.pmremVersion=l.pmremVersion,e.set(l,g),g.texture;if(g!==void 0)return g.texture;{let v=l.image;return u&&v&&v.height>0||p&&v&&c(v)?(i===null&&(i=new rc(n)),g=u?i.fromEquirectangular(l):i.fromCubemap(l),g.texture.pmremVersion=l.pmremVersion,e.set(l,g),l.addEventListener("dispose",m),g.texture):null}}}return l}function o(l,d){return d===Ea?l.mapping=Vn:d===Aa&&(l.mapping=hs),l}function c(l){let d=0,u=6;for(let p=0;p<u;p++)l[p]!==void 0&&d++;return d===u}function h(l){let d=l.target;d.removeEventListener("dispose",h);let u=t.get(d);u!==void 0&&(t.delete(d),u.dispose())}function m(l){let d=l.target;d.removeEventListener("dispose",m);let u=e.get(d);u!==void 0&&(e.delete(d),u.dispose())}function x(){t=new WeakMap,e=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:s,dispose:x}}function Sx(n){let t={};function e(i){if(t[i]!==void 0)return t[i];let s=n.getExtension(i);return t[i]=s,s}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){let s=e(i);return s===null&&xn("WebGLRenderer: "+i+" extension not supported."),s}}}function wx(n,t,e,i){let s={},r=new WeakMap,a=new FinalizationRegistry(u=>delete s[u]);function o(u){c(u.target)}function c(u){u.index!==null&&t.remove(u.index);for(let g in u.attributes)t.remove(u.attributes[g]);u.removeEventListener("dispose",o),delete s[u.id],a.unregister(u);let p=r.get(u);p&&(t.remove(p),r.delete(u)),i.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,e.memory.geometries--}function h(u,p){return s[p.id]!==void 0||(p.addEventListener("dispose",o),s[p.id]=new WeakRef(p),a.register(p,p.id,p),e.memory.geometries++),p}function m(u){let p=u.attributes;for(let g in p)t.update(p[g],n.ARRAY_BUFFER)}function x(u){let p=u.index,g=u.attributes.position,f=0;if(g===void 0)return;let v=p!==null?p.count:g.count-1,_=g.count>=65535?ca:la,b=new _(Math.ceil(v/3)*6,1),M=b.array;if(p!==null){let y=p.array;f=p.version;for(let w=0,C=0;w<v;w+=3){let A=y[w+0],P=y[w+1],L=y[w+2];M[C++]=A,M[C++]=P,M[C++]=P,M[C++]=L,M[C++]=L,M[C++]=A}}else{f=g.version;for(let y=0,w=0;y<v;y+=3){let C=y+0,A=y+1,P=y+2;M[w++]=C,M[w++]=A,M[w++]=A,M[w++]=P,M[w++]=P,M[w++]=C}}b.version=f;let S=r.get(u);S&&t.remove(S),r.set(u,b)}function l(u){let p=r.get(u);if(p){let g=u.index;g!==null&&p.version<g.version&&x(u)}else x(u);return r.get(u)}function d(){for(let u in s){let p=s[u].deref();p!==void 0&&c(p)}}return{get:h,update:m,getWireframeAttribute:l,dispose:d}}function Tx(n,t,e){let i;function s(x){i=x}let r,a;function o(x){r=x.type,a=x.bytesPerElement}function c(x,l){n.drawElements(i,l,r,x*a),e.update(l,i,1)}function h(x,l,d){d!==0&&(n.drawElementsInstanced(i,l,r,x*a,d),e.update(l,i,d))}function m(x,l,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,l,0,r,x,0,d);let p=0;for(let g=0;g<d;g++)p+=l[g];e.update(p,i,1)}this.setMode=s,this.setIndex=o,this.render=c,this.renderInstances=h,this.renderMultiDraw=m}function Ex(n){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(e.calls++,a){case n.TRIANGLES:e.triangles+=o*(r/3);break;case n.LINES:e.lines+=o*(r/2);break;case n.LINE_STRIP:e.lines+=o*(r-1);break;case n.LINE_LOOP:e.lines+=o*r;break;case n.POINTS:e.points+=o*r;break;default:Ft("WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:i}}function Ax(n,t,e){let i=new WeakMap,s=new ne;function r(a,o,c){let h=a.morphTargetInfluences,m=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,x=m!==void 0?m.length:0,l=i.get(o);if(l===void 0||l.count!==x){let C=function(){y.dispose(),i.delete(o),o.removeEventListener("dispose",C)};l!==void 0&&l.texture.dispose();let d=o.morphAttributes.position!==void 0,u=o.morphAttributes.normal!==void 0,p=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],f=o.morphAttributes.normal||[],v=o.morphAttributes.color||[],_=0;d===!0&&(_=1),u===!0&&(_=2),p===!0&&(_=3);let b=o.attributes.position.count*_,M=1;b>t.maxTextureSize&&(M=Math.ceil(b/t.maxTextureSize),b=t.maxTextureSize);let S=new Float32Array(b*M*4*x),y=new aa(S,b,M,x);y.type=Si,y.needsUpdate=!0;let w=_*4;for(let A=0;A<x;A++){let P=g[A],L=f[A],I=v[A],k=b*M*4*A;for(let z=0;z<P.count;z++){let V=z*w;d===!0&&(s.fromBufferAttribute(P,z),S[k+V+0]=s.x,S[k+V+1]=s.y,S[k+V+2]=s.z,S[k+V+3]=0),u===!0&&(s.fromBufferAttribute(L,z),S[k+V+4]=s.x,S[k+V+5]=s.y,S[k+V+6]=s.z,S[k+V+7]=0),p===!0&&(s.fromBufferAttribute(I,z),S[k+V+8]=s.x,S[k+V+9]=s.y,S[k+V+10]=s.z,S[k+V+11]=I.itemSize===4?s.w:1)}}l={count:x,texture:y,size:new Lt(b,M)},i.set(o,l),o.addEventListener("dispose",C)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(n,"morphTexture",a.morphTexture,e);else{let d=0;for(let p=0;p<h.length;p++)d+=h[p];let u=o.morphTargetsRelative?1:1-d;c.getUniforms().setValue(n,"morphTargetBaseInfluence",u),c.getUniforms().setValue(n,"morphTargetInfluences",h)}c.getUniforms().setValue(n,"morphTargetsTexture",l.texture,e),c.getUniforms().setValue(n,"morphTargetsTextureSize",l.size)}return{update:r}}function Rx(n,t,e,i,s){let r=new WeakMap;function a(h){let m=s.render.frame,x=h.geometry,l=t.get(h,x);if(r.get(l)!==m&&(t.update(l),r.set(l,m)),h.isInstancedMesh&&(h.hasEventListener("dispose",c)===!1&&h.addEventListener("dispose",c),r.get(h)!==m&&(e.update(h.instanceMatrix,n.ARRAY_BUFFER),h.instanceColor!==null&&e.update(h.instanceColor,n.ARRAY_BUFFER),r.set(h,m))),h.isSkinnedMesh){let d=h.skeleton;r.get(d)!==m&&(d.update(),r.set(d,m))}return l}function o(){r=new WeakMap}function c(h){let m=h.target;m.removeEventListener("dispose",c),i.releaseStatesOfObject(m),e.remove(m.instanceMatrix),m.instanceColor!==null&&e.remove(m.instanceColor)}return{update:a,dispose:o}}var Cx={[Sh]:"LINEAR_TONE_MAPPING",[wh]:"REINHARD_TONE_MAPPING",[Th]:"CINEON_TONE_MAPPING",[Eh]:"ACES_FILMIC_TONE_MAPPING",[Rh]:"AGX_TONE_MAPPING",[Ch]:"NEUTRAL_TONE_MAPPING",[Ah]:"CUSTOM_TONE_MAPPING"};function Ix(n,t,e,i,s,r){let a=new ui(t,e,{type:n,depthBuffer:s,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,c=null,h=null,m=new Ie;m.setAttribute("position",new Jt([-1,3,0,-1,-1,0,3,-1,0],3)),m.setAttribute("uv",new Jt([0,2,0,0,2,0],2));let x=new $o({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),l=new Bt(m,x),d=new ba(-1,1,1,-1,0,1),u=null,p=null,g=!1,f,v=null,_=[],b=!1,M=performance.now();this.setSize=function(S,y){a.setSize(S,y),o!==null&&o.setSize(S,y),c!==null&&c.setSize(S,y);for(let w=0;w<_.length;w++){let C=_[w];C.setSize&&C.setSize(S,y)}},this.setEffects=function(S){_=S,b=_.length>0&&_[0].isRenderPass===!0;let y=a.width,w=a.height;_.length>0&&o===null&&(o=new ui(y,w,{type:di,depthBuffer:!1,stencilBuffer:!1}),c=new ui(y,w,{type:di,depthBuffer:!1,stencilBuffer:!1}));let C=s===!0&&_.some(A=>A.needsDepthTexture===!0);C!==(a.depthTexture!==null)&&(C===!0&&h===null&&(h=new Bn(y,w),r===!0&&(h.format=Mn,h.type=Fs)),a.dispose(),a.depthTexture=C?h:null,a.resolveDepthBuffer=C,a.storeMultisampledDepthBuffer=C);for(let A=0;A<_.length;A++){let P=_[A];P.setSize&&P.setSize(y,w),C&&P.needsDepthTexture===!0&&P.setDepthTexture&&P.setDepthTexture(h)}},this.begin=function(S,y){if(g||S.toneMapping===Hi&&_.length===0)return!1;if(v=y,y!==null){let w=y.width,C=y.height;(a.width!==w||a.height!==C)&&this.setSize(w,C)}return b===!1&&S.setRenderTarget(a),f=S.toneMapping,S.toneMapping=Hi,!0},this.hasRenderPass=function(){return b},this.end=function(S){S.toneMapping=f,g=!0;let y=performance.now(),w=(y-M)/1e3;M=y;let C=a,A=o;for(let P=0;P<_.length;P++){let L=_[P];L.enabled!==!1&&(L.render(S,A,C,w),L.needsSwap!==!1&&(C=A,A=A===o?c:o))}if(u!==S.outputColorSpace||p!==S.toneMapping){u=S.outputColorSpace,p=S.toneMapping,x.defines={},re.getTransfer(u)===me&&(x.defines.SRGB_TRANSFER="");let P=Cx[p];P&&(x.defines[P]=""),x.needsUpdate=!0}x.uniforms.tDiffuse.value=C.texture,S.setRenderTarget(v),S.render(l,d),v=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),c!==null&&c.dispose(),h!==null&&h.dispose(),m.dispose(),x.dispose()}}var Lf=new vi,Df=new Bn(1,1),Nf=new pa(1),kf=new aa,Ff=new Wo,zf=new fa,uf=[],df=[],ff=new Float32Array(16),pf=new Float32Array(9),mf=new Float32Array(4);function Lr(n,t,e){let i=n[0];if(i<=0||i>0)return n;let s=t*e,r=uf[s];if(r===void 0&&(r=new Float32Array(s),uf[s]=r),t!==0){i.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,n[a].toArray(r,o)}return r}function Ge(n,t){if(n.length!==t.length)return!1;for(let e=0,i=n.length;e<i;e++)if(n[e]!==t[e])return!1;return!0}function Ve(n,t){for(let e=0,i=t.length;e<i;e++)n[e]=t[e]}function oc(n,t){let e=df[t];e===void 0&&(e=new Int32Array(t),df[t]=e);for(let i=0;i!==t;++i)e[i]=n.allocateTextureUnit();return e}function Px(n,t){let e=this.cache;e[0]!==t&&(n.uniform1f(this.addr,t),e[0]=t)}function Lx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ge(e,t))return;n.uniform2fv(this.addr,t),Ve(e,t)}}function Dx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(n.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ge(e,t))return;n.uniform3fv(this.addr,t),Ve(e,t)}}function Nx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ge(e,t))return;n.uniform4fv(this.addr,t),Ve(e,t)}}function kx(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(Ge(e,t))return;n.uniformMatrix2fv(this.addr,!1,t),Ve(e,t)}else{if(Ge(e,i))return;mf.set(i),n.uniformMatrix2fv(this.addr,!1,mf),Ve(e,i)}}function Fx(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(Ge(e,t))return;n.uniformMatrix3fv(this.addr,!1,t),Ve(e,t)}else{if(Ge(e,i))return;pf.set(i),n.uniformMatrix3fv(this.addr,!1,pf),Ve(e,i)}}function zx(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(Ge(e,t))return;n.uniformMatrix4fv(this.addr,!1,t),Ve(e,t)}else{if(Ge(e,i))return;ff.set(i),n.uniformMatrix4fv(this.addr,!1,ff),Ve(e,i)}}function Ux(n,t){let e=this.cache;t=Number(t),e[0]!==t&&(n.uniform1i(this.addr,t),e[0]=t)}function Ox(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ge(e,t))return;n.uniform2iv(this.addr,t),Ve(e,t)}}function Bx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ge(e,t))return;n.uniform3iv(this.addr,t),Ve(e,t)}}function Hx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ge(e,t))return;n.uniform4iv(this.addr,t),Ve(e,t)}}function Gx(n,t){let e=this.cache;e[0]!==t&&(n.uniform1ui(this.addr,t),e[0]=t)}function Vx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ge(e,t))return;n.uniform2uiv(this.addr,t),Ve(e,t)}}function Wx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ge(e,t))return;n.uniform3uiv(this.addr,t),Ve(e,t)}}function qx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ge(e,t))return;n.uniform4uiv(this.addr,t),Ve(e,t)}}function lc(n){return n.version===0&&(n.compareFunction=Bh,n.needsUpdate=!0),n}function Xx(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?r=lc(Df):r=Lf,e.setTexture2D(t||r,s)}function $x(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture3D(t||Ff,s)}function Yx(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_CUBE_SHADOW?r=lc(Nf):r=zf,e.setTextureCube(t||r,s)}function Zx(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture2DArray(t||kf,s)}function Jx(n){switch(n){case 5126:return Px;case 35664:return Lx;case 35665:return Dx;case 35666:return Nx;case 35674:return kx;case 35675:return Fx;case 35676:return zx;case 5124:case 35670:return Ux;case 35667:case 35671:return Ox;case 35668:case 35672:return Bx;case 35669:case 35673:return Hx;case 5125:return Gx;case 36294:return Vx;case 36295:return Wx;case 36296:return qx;case 35678:case 36198:case 36298:case 36306:case 35682:return Xx;case 35679:case 36299:case 36307:return $x;case 35680:case 36300:case 36308:case 36293:return Yx;case 36289:case 36303:case 36311:case 36292:return Zx}}function Kx(n,t){n.uniform1fv(this.addr,t)}function jx(n,t){let e=Lr(t,this.size,2);n.uniform2fv(this.addr,e)}function Qx(n,t){let e=Lr(t,this.size,3);n.uniform3fv(this.addr,e)}function ty(n,t){let e=Lr(t,this.size,4);n.uniform4fv(this.addr,e)}function ey(n,t){let e=Lr(t,this.size,4);n.uniformMatrix2fv(this.addr,!1,e)}function iy(n,t){let e=Lr(t,this.size,9);n.uniformMatrix3fv(this.addr,!1,e)}function ny(n,t){let e=Lr(t,this.size,16);n.uniformMatrix4fv(this.addr,!1,e)}function sy(n,t){n.uniform1iv(this.addr,t)}function ry(n,t){n.uniform2iv(this.addr,t)}function ay(n,t){n.uniform3iv(this.addr,t)}function oy(n,t){n.uniform4iv(this.addr,t)}function ly(n,t){n.uniform1uiv(this.addr,t)}function cy(n,t){n.uniform2uiv(this.addr,t)}function hy(n,t){n.uniform3uiv(this.addr,t)}function uy(n,t){n.uniform4uiv(this.addr,t)}function dy(n,t,e){let i=this.cache,s=t.length,r=oc(e,s);Ge(i,r)||(n.uniform1iv(this.addr,r),Ve(i,r));let a;this.type===n.SAMPLER_2D_SHADOW?a=lc(Df):a=Lf;for(let o=0;o!==s;++o)e.setTexture2D(t[o]||a,r[o])}function fy(n,t,e){let i=this.cache,s=t.length,r=oc(e,s);Ge(i,r)||(n.uniform1iv(this.addr,r),Ve(i,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||Ff,r[a])}function py(n,t,e){let i=this.cache,s=t.length,r=oc(e,s);Ge(i,r)||(n.uniform1iv(this.addr,r),Ve(i,r));let a;this.type===n.SAMPLER_CUBE_SHADOW?a=lc(Nf):a=zf;for(let o=0;o!==s;++o)e.setTextureCube(t[o]||a,r[o])}function my(n,t,e){let i=this.cache,s=t.length,r=oc(e,s);Ge(i,r)||(n.uniform1iv(this.addr,r),Ve(i,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||kf,r[a])}function gy(n){switch(n){case 5126:return Kx;case 35664:return jx;case 35665:return Qx;case 35666:return ty;case 35674:return ey;case 35675:return iy;case 35676:return ny;case 5124:case 35670:return sy;case 35667:case 35671:return ry;case 35668:case 35672:return ay;case 35669:case 35673:return oy;case 5125:return ly;case 36294:return cy;case 36295:return hy;case 36296:return uy;case 35678:case 36198:case 36298:case 36306:case 35682:return dy;case 35679:case 36299:case 36307:return fy;case 35680:case 36300:case 36308:case 36293:return py;case 36289:case 36303:case 36311:case 36292:return my}}var eu=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=Jx(e.type)}},iu=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=gy(e.type)}},nu=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(t,e[o.id],i)}}},jh=/(\w+)(\])?(\[|\.)?/g;function gf(n,t){n.seq.push(t),n.map[t.id]=t}function xy(n,t,e){let i=n.name,s=i.length;for(jh.lastIndex=0;;){let r=jh.exec(i),a=jh.lastIndex,o=r[1],c=r[2]==="]",h=r[3];if(c&&(o=o|0),h===void 0||h==="["&&a+2===s){gf(e,h===void 0?new eu(o,n,t):new iu(o,n,t));break}else{let x=e.map[o];x===void 0&&(x=new nu(o),gf(e,x)),e=x}}}var Ir=class{constructor(t,e){this.seq=[],this.map={};let i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){let o=t.getActiveUniform(e,a),c=t.getUniformLocation(e,o.name);xy(o,c,this)}let s=[],r=[];for(let a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,i,s){let r=this.map[e];r!==void 0&&r.setValue(t,i,s)}setOptional(t,e,i){let s=e[i];s!==void 0&&this.setValue(t,i,s)}static upload(t,e,i,s){for(let r=0,a=e.length;r!==a;++r){let o=e[r],c=i[o.id];c.needsUpdate!==!1&&o.setValue(t,c.value,s)}}static seqWithValue(t,e){let i=[];for(let s=0,r=t.length;s!==r;++s){let a=t[s];a.id in e&&i.push(a)}return i}};function xf(n,t,e){let i=n.createShader(t);return n.shaderSource(i,e),n.compileShader(i),i}var yy=37297,vy=0;function _y(n,t){let e=n.split(`
`),i=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){let o=a+1;i.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return i.join(`
`)}var yf=new Gt;function by(n){re._getMatrix(yf,re.workingColorSpace,n);let t=`mat3( ${yf.elements.map(e=>e.toFixed(4))} )`;switch(re.getTransfer(n)){case na:return[t,"LinearTransferOETF"];case me:return[t,"sRGBTransferOETF"];default:return kt("WebGLProgram: Unsupported color space: ",n),[t,"LinearTransferOETF"]}}function vf(n,t,e){let i=n.getShaderParameter(t,n.COMPILE_STATUS),r=(n.getShaderInfoLog(t)||"").trim();if(i&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+_y(n.getShaderSource(t),o)}else return r}function My(n,t){let e=by(t);return[`vec4 ${n}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var Sy={[Sh]:"Linear",[wh]:"Reinhard",[Th]:"Cineon",[Eh]:"ACESFilmic",[Rh]:"AgX",[Ch]:"Neutral",[Ah]:"Custom"};function wy(n,t){let e=Sy[t];return e===void 0?(kt("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var ic=new B;function Ty(){re.getLuminanceCoefficients(ic);let n=ic.x.toFixed(4),t=ic.y.toFixed(4),e=ic.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Ey(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Fa).join(`
`)}function Ay(n){let t=[];for(let e in n){let i=n[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function Ry(n,t){let e={},i=n.getProgramParameter(t,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(t,s),a=r.name,o=1;r.type===n.FLOAT_MAT2&&(o=2),r.type===n.FLOAT_MAT3&&(o=3),r.type===n.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:n.getAttribLocation(t,a),locationSize:o}}return e}function Fa(n){return n!==""}function _f(n,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return n.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function bf(n,t){return n.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Cy=/^[ \t]*#include +<([\w\d./]+)>/gm;function su(n){return n.replace(Cy,Iy)}function Iy(n,t){let e=Qt[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return su(e)}var Py=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Mf(n){return n.replace(Py,Ly)}function Ly(n,t,e,i){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Sf(n){let t=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?t+=`
#define HIGH_PRECISION`:n.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var Dy={[wa]:"SHADOWMAP_TYPE_PCF",[Ar]:"SHADOWMAP_TYPE_VSM"};function Ny(n){return Dy[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var ky={[hs]:"ENVMAP_MODE_REFRACTION"};function Fy(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":ky[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}var zy={[fl]:"ENVMAP_BLENDING_MULTIPLY",[zd]:"ENVMAP_BLENDING_MIX",[Ud]:"ENVMAP_BLENDING_ADD"};function Uy(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":zy[n.combine]||"ENVMAP_BLENDING_NONE"}function Oy(n,t,e,i){let s=n.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,c=Ny(e),h=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",m=Fy(e),x=Uy(e),l=Ey(e),d=Ay(r),u=s.createProgram(),p,g,f=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(Fa).join(`
`),p.length>0&&(p+=`
`),g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(Fa).join(`
`),g.length>0&&(g+=`
`)):(p=[Sf(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+m:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Fa).join(`
`),g=[Sf(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.envMap?"#define "+m:"",e.envMap?"#define "+x:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Hi?"#define TONE_MAPPING":"",e.toneMapping!==Hi?Qt.tonemapping_pars_fragment:"",e.toneMapping!==Hi?wy("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Qt.colorspace_pars_fragment,My("linearToOutputTexel",e.outputColorSpace),Ty(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Fa).join(`
`)),a=su(a),a=_f(a,e),a=bf(a,e),o=su(o),o=_f(o,e),o=bf(o,e),a=Mf(a),o=Mf(o),e.isRawShaderMaterial!==!0&&(f=`#version 300 es
`,p=[l,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+p,g=["#define varying in",e.glslVersion===Gh?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Gh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);let v=f+p+a,_=f+g+o,b=xf(s,s.VERTEX_SHADER,v),M=xf(s,s.FRAGMENT_SHADER,_);s.attachShader(u,b),s.attachShader(u,M),e.index0AttributeName!==void 0?s.bindAttribLocation(u,0,e.index0AttributeName):e.hasPositionAttribute===!0&&s.bindAttribLocation(u,0,"position"),s.linkProgram(u);function S(A){if(n.debug.checkShaderErrors){let P=s.getProgramInfoLog(u)||"",L=s.getShaderInfoLog(b)||"",I=s.getShaderInfoLog(M)||"",k=P.trim(),z=L.trim(),V=I.trim(),O=!0,J=!0;if(s.getProgramParameter(u,s.LINK_STATUS)===!1)if(O=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,u,b,M);else{let X=vf(s,b,"vertex"),j=vf(s,M,"fragment");Ft("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(u,s.VALIDATE_STATUS)+`

Material Name: `+A.name+`
Material Type: `+A.type+`

Program Info Log: `+k+`
`+X+`
`+j)}else k!==""?kt("WebGLProgram: Program Info Log:",k):(z===""||V==="")&&(J=!1);J&&(A.diagnostics={runnable:O,programLog:k,vertexShader:{log:z,prefix:p},fragmentShader:{log:V,prefix:g}})}s.deleteShader(b),s.deleteShader(M),y=new Ir(s,u),w=Ry(s,u)}let y;this.getUniforms=function(){return y===void 0&&S(this),y};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let C=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return C===!1&&(C=s.getProgramParameter(u,yy)),C},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(u),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=vy++,this.cacheKey=t,this.usedTimes=1,this.program=u,this.vertexShader=b,this.fragmentShader=M,this}var By=0,ru=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,i){let s=this._getShaderCacheForMaterial(t);return s.has(e)===!1&&(s.add(e),e.usedTimes++),s.has(i)===!1&&(s.add(i),i.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){let e=this.shaderCache,i=e.get(t);return i===void 0&&(i=new au(t),e.set(t,i)),i}},au=class{constructor(t){this.id=By++,this.code=t,this.usedTimes=0}};function Hy(n){return n===us||n===La||n===Da}function Gy(n,t,e,i,s,r){let a=new oa,o=new ru,c=new Set,h=[],m=new Map,x=i.logarithmicDepthBuffer,l={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(y){return c.add(y),y===0?"uv":`uv${y}`}function u(y,w,C,A,P,L){let I=A.fog,k=P.geometry,z=y.isMeshStandardMaterial||y.isMeshLambertMaterial||y.isMeshPhongMaterial?A.environment:null,V=y.isMeshStandardMaterial||y.isMeshLambertMaterial&&!y.envMap||y.isMeshPhongMaterial&&!y.envMap,O=t.get(y.envMap||z,V),J=l[y.type],X=i.precision;y.precision!==null&&(X=i.getMaxPrecision(y.precision),X!==y.precision&&kt("WebGLProgram.getParameters:",y.precision,"not supported, using",X,"instead."));let j=k.morphAttributes.position||k.morphAttributes.normal||k.morphAttributes.color,ot=j!==void 0?j.length:0,gt=0;k.morphAttributes.position!==void 0&&(gt=1),k.morphAttributes.normal!==void 0&&(gt=2),k.morphAttributes.color!==void 0&&(gt=3);let Dt,$,at,_t;if(J){let yt=wn[J];Dt=yt.vertexShader,$=yt.fragmentShader}else{Dt=y.vertexShader,$=y.fragmentShader;let yt=o.getVertexShaderStage(y),jt=o.getFragmentShaderStage(y);o.update(y,yt,jt),at=yt.id,_t=jt.id}let Et=n.getRenderTarget(),ht=n.state.buffers.depth.getReversed(),It=P.isInstancedMesh===!0,ve=P.isBatchedMesh===!0,Nt=!!y.map,ue=!!y.matcap,_e=!!O,Kt=_e&&O.isPMREMTexture===!0,je=!!y.aoMap,De=!!y.lightMap,Ni=!!y.bumpMap&&y.wireframe===!1,Ae=!!y.normalMap,Zi=!!y.displacementMap,Qe=!!y.emissiveMap,Ei=!!y.metalnessMap,ki=!!y.roughnessMap,Fi=y.anisotropy>0,U=y.clearcoat>0,zi=y.diffuseRoughness>0,Re=y.dispersion>0,Ce=y.retroreflectivity>0,ut=y.iridescence>0,Oe=y.sheen>0,zt=y.transmission>0,qt=Fi&&!!y.anisotropyMap,R=U&&!!y.clearcoatMap,T=U&&!!y.clearcoatNormalMap,H=U&&!!y.clearcoatRoughnessMap,et=zi&&!!y.diffuseRoughnessMap,Q=ut&&!!y.iridescenceMap,lt=ut&&!!y.iridescenceThicknessMap,dt=Oe&&!!y.sheenColorMap,Z=Oe&&!!y.sheenRoughnessMap,K=!!y.specularMap,ct=!!y.specularColorMap,St=!!y.specularIntensityMap,D=zt&&!!y.transmissionMap,Y=zt&&!!y.thicknessMap,it=!!y.gradientMap,rt=!!y.alphaMap,mt=y.alphaTest>0,xt=!!y.alphaHash,Ut=!!y.extensions,nt=Hi;y.toneMapped&&(Et===null||Et.isXRRenderTarget===!0)&&(nt=n.toneMapping);let Zt=Kt?O.isCompressedCubeTexture?O.image[0].mipmaps:O.mipmaps:null,Ct={shaderID:J,shaderType:y.type,shaderName:y.name,vertexShader:Dt,fragmentShader:$,defines:y.defines,customVertexShaderID:at,customFragmentShaderID:_t,isRawShaderMaterial:y.isRawShaderMaterial===!0,glslVersion:y.glslVersion,precision:X,batching:ve,batchingColor:ve&&P._colorsTexture!==null,instancing:It,instancingColor:It&&P.instanceColor!==null,instancingMorph:It&&P.morphTexture!==null,outputColorSpace:Et===null?n.outputColorSpace:Et.isXRRenderTarget===!0?Et.texture.colorSpace:re.workingColorSpace,alphaToCoverage:!!y.alphaToCoverage,map:Nt,matcap:ue,envMap:_e,envMapMode:_e&&O.mapping,envMapPMREM:Kt,envMapMaxLod:Kt?Zt.length-1:null,envMapSize:Kt?Zt[0].width:null,aoMap:je,lightMap:De,bumpMap:Ni,normalMap:Ae,displacementMap:Zi,emissiveMap:Qe,normalMapObjectSpace:Ae&&y.normalMapType===Gd,normalMapTangentSpace:Ae&&y.normalMapType===jl,packedNormalMap:Ae&&y.normalMapType===jl&&Hy(y.normalMap.format),metalnessMap:Ei,roughnessMap:ki,anisotropy:Fi,anisotropyMap:qt,clearcoat:U,clearcoatMap:R,clearcoatNormalMap:T,clearcoatRoughnessMap:H,diffuseRoughness:zi,diffuseRoughnessMap:et,dispersion:Re,retroreflection:Ce,iridescence:ut,iridescenceMap:Q,iridescenceThicknessMap:lt,sheen:Oe,sheenColorMap:dt,sheenRoughnessMap:Z,specularMap:K,specularColorMap:ct,specularIntensityMap:St,transmission:zt,transmissionMap:D,thicknessMap:Y,gradientMap:it,opaque:y.transparent===!1&&y.blending===Rr&&y.alphaToCoverage===!1,alphaMap:rt,alphaTest:mt,alphaHash:xt,combine:y.combine,mapUv:Nt&&d(y.map.channel),aoMapUv:je&&d(y.aoMap.channel),lightMapUv:De&&d(y.lightMap.channel),bumpMapUv:Ni&&d(y.bumpMap.channel),normalMapUv:Ae&&d(y.normalMap.channel),displacementMapUv:Zi&&d(y.displacementMap.channel),emissiveMapUv:Qe&&d(y.emissiveMap.channel),metalnessMapUv:Ei&&d(y.metalnessMap.channel),roughnessMapUv:ki&&d(y.roughnessMap.channel),anisotropyMapUv:qt&&d(y.anisotropyMap.channel),clearcoatMapUv:R&&d(y.clearcoatMap.channel),clearcoatNormalMapUv:T&&d(y.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:H&&d(y.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:et&&d(y.diffuseRoughnessMap.channel),iridescenceMapUv:Q&&d(y.iridescenceMap.channel),iridescenceThicknessMapUv:lt&&d(y.iridescenceThicknessMap.channel),sheenColorMapUv:dt&&d(y.sheenColorMap.channel),sheenRoughnessMapUv:Z&&d(y.sheenRoughnessMap.channel),specularMapUv:K&&d(y.specularMap.channel),specularColorMapUv:ct&&d(y.specularColorMap.channel),specularIntensityMapUv:St&&d(y.specularIntensityMap.channel),transmissionMapUv:D&&d(y.transmissionMap.channel),thicknessMapUv:Y&&d(y.thicknessMap.channel),alphaMapUv:rt&&d(y.alphaMap.channel),vertexTangents:!!k.attributes.tangent&&(Ae||Fi),vertexNormals:!!k.attributes.normal,vertexColors:y.vertexColors,vertexAlphas:y.vertexColors===!0&&!!k.attributes.color&&k.attributes.color.itemSize===4,pointsUvs:P.isPoints===!0&&!!k.attributes.uv&&(Nt||rt),fog:!!I,useFog:y.fog===!0,fogExp2:!!I&&I.isFogExp2,flatShading:y.wireframe===!1&&(y.flatShading===!0||k.attributes.normal===void 0&&Ae===!1&&(y.isMeshLambertMaterial||y.isMeshPhongMaterial||y.isMeshStandardMaterial||y.isMeshPhysicalMaterial)),sizeAttenuation:y.sizeAttenuation===!0,logarithmicDepthBuffer:x,reversedDepthBuffer:ht,skinning:P.isSkinnedMesh===!0,hasPositionAttribute:k.attributes.position!==void 0,morphTargets:k.morphAttributes.position!==void 0,morphNormals:k.morphAttributes.normal!==void 0,morphColors:k.morphAttributes.color!==void 0,morphTargetsCount:ot,morphTextureStride:gt,numSunLights:w.sun.length,numDirLights:w.directional.length,numPointLights:w.point.length,numSpotLights:w.spot.length,numSpotLightMaps:w.spotLightMap.length,numRectAreaLights:w.rectArea.length,numHemiLights:w.hemi.length,numSunLightShadows:w.sunShadowMap.length,numDirLightShadows:w.directionalShadowMap.length,numPointLightShadows:w.pointShadowMap.length,numSpotLightShadows:w.spotShadowMap.length,numSpotLightShadowsWithMaps:w.numSpotLightShadowsWithMaps,numLightProbeGrids:L.filter(yt=>yt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:y.dithering,shadowMapEnabled:n.shadowMap.enabled&&C.length>0,shadowMapType:n.shadowMap.type,toneMapping:nt,decodeVideoTexture:Nt&&y.map.isVideoTexture===!0&&re.getTransfer(y.map.colorSpace)===me,decodeVideoTextureEmissive:Qe&&y.emissiveMap.isVideoTexture===!0&&re.getTransfer(y.emissiveMap.colorSpace)===me,premultipliedAlpha:y.premultipliedAlpha,doubleSided:y.side===Ye,flipSided:y.side===ei,useDepthPacking:y.depthPacking>=0,depthPacking:y.depthPacking||0,index0AttributeName:y.index0AttributeName,extensionClipCullDistance:Ut&&y.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ut&&y.extensions.multiDraw===!0||ve)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:y.customProgramCacheKey()};return Ct.vertexUv1s=c.has(1),Ct.vertexUv2s=c.has(2),Ct.vertexUv3s=c.has(3),c.clear(),Ct}function p(y){let w=[];if(y.shaderID?w.push(y.shaderID):(w.push(y.customVertexShaderID),w.push(y.customFragmentShaderID)),y.defines!==void 0)for(let C in y.defines)w.push(C),w.push(y.defines[C]);return y.isRawShaderMaterial===!1&&(g(w,y),f(w,y)),w.push(y.customProgramCacheKey),w.join()}function g(y,w){y.push(w.precision),y.push(w.outputColorSpace),y.push(w.envMapMode),y.push(w.envMapPMREM),y.push(w.envMapMaxLod),y.push(w.envMapSize),y.push(w.mapUv),y.push(w.alphaMapUv),y.push(w.lightMapUv),y.push(w.aoMapUv),y.push(w.bumpMapUv),y.push(w.normalMapUv),y.push(w.displacementMapUv),y.push(w.emissiveMapUv),y.push(w.metalnessMapUv),y.push(w.roughnessMapUv),y.push(w.anisotropyMapUv),y.push(w.clearcoatMapUv),y.push(w.clearcoatNormalMapUv),y.push(w.clearcoatRoughnessMapUv),y.push(w.diffuseRoughnessMapUv),y.push(w.iridescenceMapUv),y.push(w.iridescenceThicknessMapUv),y.push(w.sheenColorMapUv),y.push(w.sheenRoughnessMapUv),y.push(w.specularMapUv),y.push(w.specularColorMapUv),y.push(w.specularIntensityMapUv),y.push(w.transmissionMapUv),y.push(w.thicknessMapUv),y.push(w.combine),y.push(w.fogExp2),y.push(w.sizeAttenuation),y.push(w.morphTargetsCount),y.push(w.numSunLights),y.push(w.numDirLights),y.push(w.numPointLights),y.push(w.numSpotLights),y.push(w.numSpotLightMaps),y.push(w.numHemiLights),y.push(w.numRectAreaLights),y.push(w.numSunLightShadows),y.push(w.numDirLightShadows),y.push(w.numPointLightShadows),y.push(w.numSpotLightShadows),y.push(w.numSpotLightShadowsWithMaps),y.push(w.numLightProbeGrids),y.push(w.shadowMapType),y.push(w.toneMapping),y.push(w.numClippingPlanes),y.push(w.numClipIntersection),y.push(w.depthPacking)}function f(y,w){a.disableAll(),w.instancing&&a.enable(0),w.instancingColor&&a.enable(1),w.instancingMorph&&a.enable(2),w.matcap&&a.enable(3),w.envMap&&a.enable(4),w.normalMapObjectSpace&&a.enable(5),w.normalMapTangentSpace&&a.enable(6),w.clearcoat&&a.enable(7),w.iridescence&&a.enable(8),w.alphaTest&&a.enable(9),w.vertexColors&&a.enable(10),w.vertexAlphas&&a.enable(11),w.vertexUv1s&&a.enable(12),w.vertexUv2s&&a.enable(13),w.vertexUv3s&&a.enable(14),w.vertexTangents&&a.enable(15),w.anisotropy&&a.enable(16),w.alphaHash&&a.enable(17),w.batching&&a.enable(18),w.dispersion&&a.enable(19),w.retroreflection&&a.enable(24),w.diffuseRoughness&&a.enable(25),w.batchingColor&&a.enable(20),w.gradientMap&&a.enable(21),w.packedNormalMap&&a.enable(22),w.vertexNormals&&a.enable(23),y.push(a.mask),a.disableAll(),w.fog&&a.enable(0),w.useFog&&a.enable(1),w.flatShading&&a.enable(2),w.logarithmicDepthBuffer&&a.enable(3),w.reversedDepthBuffer&&a.enable(4),w.skinning&&a.enable(5),w.morphTargets&&a.enable(6),w.morphNormals&&a.enable(7),w.morphColors&&a.enable(8),w.premultipliedAlpha&&a.enable(9),w.shadowMapEnabled&&a.enable(10),w.doubleSided&&a.enable(11),w.flipSided&&a.enable(12),w.useDepthPacking&&a.enable(13),w.dithering&&a.enable(14),w.transmission&&a.enable(15),w.sheen&&a.enable(16),w.opaque&&a.enable(17),w.pointsUvs&&a.enable(18),w.decodeVideoTexture&&a.enable(19),w.decodeVideoTextureEmissive&&a.enable(20),w.alphaToCoverage&&a.enable(21),w.numLightProbeGrids>0&&a.enable(22),w.hasPositionAttribute&&a.enable(23),y.push(a.mask)}function v(y){let w=l[y.type],C;if(w){let A=wn[w];C=sf.clone(A.uniforms)}else C=y.uniforms;return C}function _(y,w){let C=m.get(w);return C!==void 0?++C.usedTimes:(C=new Oy(n,w,y,s),h.push(C),m.set(w,C)),C}function b(y){if(--y.usedTimes===0){let w=h.indexOf(y);h[w]=h[h.length-1],h.pop(),m.delete(y.cacheKey),y.destroy()}}function M(y){o.remove(y)}function S(){o.dispose()}return{getParameters:u,getProgramCacheKey:p,getUniforms:v,acquireProgram:_,releaseProgram:b,releaseShaderCache:M,programs:h,dispose:S}}function Vy(){let n=new WeakMap;function t(a){return n.has(a)}function e(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function s(a,o,c){n.get(a)[o]=c}function r(){n=new WeakMap}return{has:t,get:e,remove:i,update:s,dispose:r}}function Wy(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.material.id!==t.material.id?n.material.id-t.material.id:n.materialVariant!==t.materialVariant?n.materialVariant-t.materialVariant:n.z!==t.z?n.z-t.z:n.id-t.id}function wf(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.z!==t.z?t.z-n.z:n.id-t.id}function Tf(){let n=[],t=0,e=[],i=[],s=[];function r(){t=0,e.length=0,i.length=0,s.length=0}function a(l){let d=0;return l.isInstancedMesh&&(d+=2),l.isSkinnedMesh&&(d+=1),d}function o(l,d,u,p,g,f){let v=n[t];return v===void 0?(v={id:l.id,object:l,geometry:d,material:u,materialVariant:a(l),groupOrder:p,renderOrder:l.renderOrder,z:g,group:f},n[t]=v):(v.id=l.id,v.object=l,v.geometry=d,v.material=u,v.materialVariant=a(l),v.groupOrder=p,v.renderOrder=l.renderOrder,v.z=g,v.group=f),t++,v}function c(l,d,u,p,g,f,v){v.reversedDepth===!0&&(g=-g);let _=o(l,d,u,p,g,f);u.transmission>0?i.push(_):u.transparent===!0?s.push(_):e.push(_)}function h(l,d,u,p,g,f){let v=o(l,d,u,p,g,f);u.transmission>0?i.unshift(v):u.transparent===!0?s.unshift(v):e.unshift(v)}function m(l,d){e.length>1&&e.sort(l||Wy),i.length>1&&i.sort(d||wf),s.length>1&&s.sort(d||wf)}function x(){for(let l=t,d=n.length;l<d;l++){let u=n[l];if(u.id===null)break;u.id=null,u.object=null,u.geometry=null,u.material=null,u.group=null}}return{opaque:e,transmissive:i,transparent:s,init:r,push:c,unshift:h,finish:x,sort:m}}function qy(){let n=new WeakMap;function t(i,s){let r=n.get(i),a;return r===void 0?(a=new Tf,n.set(i,[a])):s>=r.length?(a=new Tf,r.push(a)):a=r[s],a}function e(){n=new WeakMap}return{get:t,dispose:e}}function Xy(){let n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new B,color:new Mt};break;case"SpotLight":e={position:new B,direction:new B,color:new Mt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new B,color:new Mt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new B,skyColor:new Mt,groundColor:new Mt};break;case"RectAreaLight":e={color:new Mt,position:new B,halfWidth:new B,halfHeight:new B};break}return n[t.id]=e,e}}}function $y(){let n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Lt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Lt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Lt,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[t.id]=e,e}}}var Yy=0;function Zy(n,t){return(t.castShadow?2:0)-(n.castShadow?2:0)+(t.map?1:0)-(n.map?1:0)}function Jy(n){let t=new Xy,e=$y(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new B,r=new te,a=new te;function o(h){let m=0,x=0,l=0,d=0,u=0,p=0,g=0,f=0,v=0,_=0,b=0,M=0,S=0,y=0,w=0,C=0;h.sort(Zy);for(let P=0,L=h.length;P<L;P++){let I=h[P],k=I.color,z=I.intensity,V=I.distance,O=null;if(I.shadow&&I.shadow.map&&(I.shadow.map.texture.format===us?O=I.shadow.map.texture:O=I.shadow.map.depthTexture||I.shadow.map.texture),I.isAmbientLight)m+=k.r*z,x+=k.g*z,l+=k.b*z;else if(I.isSunLight){let J=t.get(I);if(J.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let X=I.shadow,j=e.get(I);j.shadowIntensity=X.intensity,j.shadowBias=X.bias,j.shadowNormalBias=X.normalBias,j.shadowRadius=X.radius,j.shadowMapSize.copy(X.mapSize).multiply(X.getFrameExtents()),i.sunShadow[u]=j,i.sunShadowMap[u]=O;let ot=X.getViewportCount();for(let gt=0;gt<ot;gt++)i.sunShadowMatrix[p+gt]=X.getMatrix(gt),i.sunShadowCascade[p+gt]=X._cascadeData[gt];p+=ot,u++}i.sun[d]=J,d++}else if(I.isDirectionalLight){let J=t.get(I);if(J.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let X=I.shadow,j=e.get(I);j.shadowIntensity=X.intensity,j.shadowBias=X.bias,j.shadowNormalBias=X.normalBias,j.shadowRadius=X.radius,j.shadowMapSize=X.mapSize,i.directionalShadow[g]=j,i.directionalShadowMap[g]=O,i.directionalShadowMatrix[g]=I.shadow.matrix,M++}i.directional[g]=J,g++}else if(I.isSpotLight){let J=t.get(I);J.position.setFromMatrixPosition(I.matrixWorld),J.color.copy(k).multiplyScalar(z),J.distance=V,J.coneCos=Math.cos(I.angle),J.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),J.decay=I.decay,i.spot[v]=J;let X=I.shadow;if(I.map&&(i.spotLightMap[w]=I.map,w++,X.updateMatrices(I),I.castShadow&&C++),i.spotLightMatrix[v]=X.matrix,I.castShadow){let j=e.get(I);j.shadowIntensity=X.intensity,j.shadowBias=X.bias,j.shadowNormalBias=X.normalBias,j.shadowRadius=X.radius,j.shadowMapSize=X.mapSize,i.spotShadow[v]=j,i.spotShadowMap[v]=O,y++}v++}else if(I.isRectAreaLight){let J=t.get(I);J.color.copy(k).multiplyScalar(z),J.halfWidth.set(I.width*.5,0,0),J.halfHeight.set(0,I.height*.5,0),i.rectArea[_]=J,_++}else if(I.isPointLight){let J=t.get(I);if(J.color.copy(I.color).multiplyScalar(I.intensity),J.distance=I.distance,J.decay=I.decay,I.castShadow){let X=I.shadow,j=e.get(I);j.shadowIntensity=X.intensity,j.shadowBias=X.bias,j.shadowNormalBias=X.normalBias,j.shadowRadius=X.radius,j.shadowMapSize=X.mapSize,j.shadowCameraNear=X.camera.near,j.shadowCameraFar=X.camera.far,i.pointShadow[f]=j,i.pointShadowMap[f]=O,i.pointShadowMatrix[f]=I.shadow.matrix,S++}i.point[f]=J,f++}else if(I.isHemisphereLight){let J=t.get(I);J.skyColor.copy(I.color).multiplyScalar(z),J.groundColor.copy(I.groundColor).multiplyScalar(z),i.hemi[b]=J,b++}}_>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=vt.LTC_FLOAT_1,i.rectAreaLTC2=vt.LTC_FLOAT_2):(i.rectAreaLTC1=vt.LTC_HALF_1,i.rectAreaLTC2=vt.LTC_HALF_2)),i.ambient[0]=m,i.ambient[1]=x,i.ambient[2]=l;let A=i.hash;(A.sunLength!==d||A.directionalLength!==g||A.pointLength!==f||A.spotLength!==v||A.rectAreaLength!==_||A.hemiLength!==b||A.numSunShadows!==u||A.numDirectionalShadows!==M||A.numPointShadows!==S||A.numSpotShadows!==y||A.numSpotMaps!==w)&&(i.sun.length=d,i.directional.length=g,i.spot.length=v,i.rectArea.length=_,i.point.length=f,i.hemi.length=b,i.sunShadow.length=u,i.sunShadowMap.length=u,i.sunShadowMatrix.length=p,i.sunShadowCascade.length=p,i.directionalShadow.length=M,i.directionalShadowMap.length=M,i.directionalShadowMatrix.length=M,i.pointShadow.length=S,i.pointShadowMap.length=S,i.pointShadowMatrix.length=S,i.spotShadow.length=y,i.spotShadowMap.length=y,i.spotLightMatrix.length=y+w-C,i.spotLightMap.length=w,i.numSpotLightShadowsWithMaps=C,A.sunLength=d,A.directionalLength=g,A.pointLength=f,A.spotLength=v,A.rectAreaLength=_,A.hemiLength=b,A.numSunShadows=u,A.numDirectionalShadows=M,A.numPointShadows=S,A.numSpotShadows=y,A.numSpotMaps=w,i.version=Yy++)}function c(h,m){let x=0,l=0,d=0,u=0,p=0,g=0,f=m.matrixWorldInverse;for(let v=0,_=h.length;v<_;v++){let b=h[v];if(b.isSunLight){let M=i.sun[x];M.direction.setFromMatrixPosition(b.matrixWorld),M.direction.transformDirection(f),x++}else if(b.isDirectionalLight){let M=i.directional[l];M.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),M.direction.sub(s),M.direction.transformDirection(f),l++}else if(b.isSpotLight){let M=i.spot[u];M.position.setFromMatrixPosition(b.matrixWorld),M.position.applyMatrix4(f),M.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),M.direction.sub(s),M.direction.transformDirection(f),u++}else if(b.isRectAreaLight){let M=i.rectArea[p];M.position.setFromMatrixPosition(b.matrixWorld),M.position.applyMatrix4(f),a.identity(),r.copy(b.matrixWorld),r.premultiply(f),a.extractRotation(r),M.halfWidth.set(b.width*.5,0,0),M.halfHeight.set(0,b.height*.5,0),M.halfWidth.applyMatrix4(a),M.halfHeight.applyMatrix4(a),p++}else if(b.isPointLight){let M=i.point[d];M.position.setFromMatrixPosition(b.matrixWorld),M.position.applyMatrix4(f),d++}else if(b.isHemisphereLight){let M=i.hemi[g];M.direction.setFromMatrixPosition(b.matrixWorld),M.direction.transformDirection(f),g++}}}return{setup:o,setupView:c,state:i}}function Ef(n){let t=new Jy(n),e=[],i=[],s=[];function r(x){m.camera=x,e.length=0,i.length=0,s.length=0}function a(x){x.isLightProbeGrid?s.push(x):e.push(x)}function o(x){i.push(x)}function c(){t.setup(e),s.sort((x,l)=>x.priority-l.priority||x.id-l.id)}function h(x){t.setupView(e,x)}let m={lightsArray:e,shadowsArray:i,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:m,setupLights:c,setupLightsView:h,pushLight:a,pushShadow:o}}function Ky(n){let t=new WeakMap;function e(s,r=0){let a=t.get(s),o;return a===void 0?(o=new Ef(n),t.set(s,[o])):r>=a.length?(o=new Ef(n),a.push(o)):o=a[r],o}function i(){t=new WeakMap}return{get:e,dispose:i}}var jy=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Qy=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,tv=[new B(1,0,0),new B(-1,0,0),new B(0,1,0),new B(0,-1,0),new B(0,0,1),new B(0,0,-1)],ev=[new B(0,-1,0),new B(0,-1,0),new B(0,0,1),new B(0,0,-1),new B(0,-1,0),new B(0,-1,0)],Af=new te,ka=new B,Qh=new B;function iv(n,t,e){let i=new rs,s=new Lt,r=new Lt,a=new ne,o=new Yo,c=new Zo,h={},m=e.maxTextureSize,x={[bn]:ei,[ei]:bn,[Ye]:Ye},l=new Ee({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Lt},radius:{value:4}},vertexShader:jy,fragmentShader:Qy}),d=l.clone();d.defines.HORIZONTAL_PASS=1;let u=new Ie;u.setAttribute("position",new xe(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let p=new Bt(u,l),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=wa;let f=this.type;this.render=function(S,y,w){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||S.length===0)return;this.type===hl&&(kt("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=wa);let C=n.getRenderTarget(),A=n.getActiveCubeFace(),P=n.getActiveMipmapLevel(),L=n.state;L.setBlending(Ns),L.buffers.depth.getReversed()===!0?L.buffers.color.setClear(0,0,0,0):L.buffers.color.setClear(1,1,1,1),L.buffers.depth.setTest(!0),L.setScissorTest(!1);let I=f!==this.type;I&&y.traverse(function(k){k.material&&(Array.isArray(k.material)?k.material.forEach(z=>z.needsUpdate=!0):k.material.needsUpdate=!0)});for(let k=0,z=S.length;k<z;k++){let V=S[k],O=V.shadow;if(O===void 0){kt("WebGLShadowMap:",V,"has no shadow.");continue}if(O.autoUpdate===!1&&O.needsUpdate===!1)continue;s.copy(O.mapSize);let J=O.getFrameExtents();s.multiply(J),r.copy(O.mapSize),(s.x>m||s.y>m)&&(s.x>m&&(r.x=Math.floor(m/J.x),s.x=r.x*J.x,O.mapSize.x=r.x),s.y>m&&(r.y=Math.floor(m/J.y),s.y=r.y*J.y,O.mapSize.y=r.y));let X=n.state.buffers.depth.getReversed();if(O.camera._reversedDepth=X,O.map===null||I===!0){if(O.map!==null&&(O.map.depthTexture!==null&&(O.map.depthTexture.dispose(),O.map.depthTexture=null),O.map.dispose()),this.type===Ar){if(V.isPointLight){kt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}O.map=new ui(s.x,s.y,{format:us,type:di,minFilter:ti,magFilter:ti,generateMipmaps:!1}),O.map.texture.name=V.name+".shadowMap",O.map.depthTexture=new Bn(s.x,s.y,Si),O.map.depthTexture.name=V.name+".shadowMapDepth",O.map.depthTexture.format=yn,O.map.depthTexture.compareFunction=null,O.map.depthTexture.minFilter=Le,O.map.depthTexture.magFilter=Le}else V.isPointLight?(O.map=new Us(s.x),O.map.depthTexture=new pa(s.x,rn)):(O.map=new ui(s.x,s.y),O.map.depthTexture=new Bn(s.x,s.y,rn)),O.map.depthTexture.name=V.name+".shadowMap",O.map.depthTexture.format=yn,this.type===wa?(O.map.depthTexture.compareFunction=X?Oh:Uh,O.map.depthTexture.minFilter=ti,O.map.depthTexture.magFilter=ti):(O.map.depthTexture.compareFunction=null,O.map.depthTexture.minFilter=Le,O.map.depthTexture.magFilter=Le);O.camera.updateProjectionMatrix()}O.map.isWebGLCubeRenderTarget!==!0&&(O.map.width!==s.x||O.map.height!==s.y)&&O.map.setSize(s.x,s.y);let j=O.map.isWebGLCubeRenderTarget?6:O.getViewportCount();V.isPointLight!==!0&&O.updateMatrices(V,w);let ot=(O.camera.layers.mask&4294967294)!==0?O.camera.layers:w.layers;for(let gt=0;gt<j;gt++){let Dt=O.getCamera(gt);if(V.isPointLight){let $=O.camera,at=O.matrix,_t=V.distance||$.far;_t!==$.far&&($.far=_t,$.updateProjectionMatrix()),ka.setFromMatrixPosition(V.matrixWorld),$.position.copy(ka),Qh.copy($.position),Qh.add(tv[gt]),$.up.copy(ev[gt]),$.lookAt(Qh),$.updateMatrixWorld(),at.makeTranslation(-ka.x,-ka.y,-ka.z),Af.multiplyMatrices($.projectionMatrix,$.matrixWorldInverse),O._frustum.setFromProjectionMatrix(Af,$.coordinateSystem,$.reversedDepth)}if(O.map.isWebGLCubeRenderTarget)n.setRenderTarget(O.map,gt),n.clear();else{gt===0&&(n.setRenderTarget(O.map),n.clear());let $=O.getViewport(gt);a.set(r.x*$.x,r.y*$.y,r.x*$.z,r.y*$.w),L.viewport(a)}i=O.getFrustum(gt),b(y,w,Dt,V,ot,this.type)}O.isPointLightShadow!==!0&&this.type===Ar&&v(O,w),O.needsUpdate=!1}f=this.type,g.needsUpdate=!1,n.setRenderTarget(C,A,P)};function v(S,y){let w=t.update(p);l.defines.VSM_SAMPLES!==S.blurSamples&&(l.defines.VSM_SAMPLES=S.blurSamples,d.defines.VSM_SAMPLES=S.blurSamples,l.needsUpdate=!0,d.needsUpdate=!0),S.mapPass===null?S.mapPass=new ui(s.x,s.y,{format:us,type:di}):(S.mapPass.width!==S.map.width||S.mapPass.height!==S.map.height)&&S.mapPass.setSize(S.map.width,S.map.height),l.uniforms.shadow_pass.value=S.map.depthTexture,l.uniforms.resolution.value.set(S.map.width,S.map.height),l.uniforms.radius.value=S.radius,n.setRenderTarget(S.mapPass),n.clear(),n.renderBufferDirect(y,null,w,l,p,null),d.uniforms.shadow_pass.value=S.mapPass.texture,d.uniforms.resolution.value.set(S.map.width,S.map.height),d.uniforms.radius.value=S.radius,n.setRenderTarget(S.map),n.clear(),n.renderBufferDirect(y,null,w,d,p,null)}function _(S,y,w,C){let A=null,P=w.isPointLight===!0?S.customDistanceMaterial:S.customDepthMaterial;if(P!==void 0)A=P;else if(A=w.isPointLight===!0?c:o,n.localClippingEnabled&&y.clipShadows===!0&&Array.isArray(y.clippingPlanes)&&y.clippingPlanes.length!==0||y.displacementMap&&y.displacementScale!==0||y.alphaMap&&y.alphaTest>0||y.map&&y.alphaTest>0||y.alphaToCoverage===!0){let L=A.uuid,I=y.uuid,k=h[L];k===void 0&&(k={},h[L]=k);let z=k[I];z===void 0&&(z=A.clone(),k[I]=z,y.addEventListener("dispose",M)),A=z}if(A.visible=y.visible,A.wireframe=y.wireframe,C===Ar?A.side=y.shadowSide!==null?y.shadowSide:y.side:A.side=y.shadowSide!==null?y.shadowSide:x[y.side],A.alphaMap=y.alphaMap,A.alphaTest=y.alphaToCoverage===!0?.5:y.alphaTest,A.map=y.map,A.clipShadows=y.clipShadows,A.clippingPlanes=y.clippingPlanes,A.clipIntersection=y.clipIntersection,A.displacementMap=y.displacementMap,A.displacementScale=y.displacementScale,A.displacementBias=y.displacementBias,A.wireframeLinewidth=y.wireframeLinewidth,A.linewidth=y.linewidth,w.isPointLight===!0&&A.isMeshDistanceMaterial===!0){let L=n.properties.get(A);L.light=w}return A}function b(S,y,w,C,A,P){if(S.visible===!1)return;if(S.layers.test(A)&&(S.isMesh||S.isLine||S.isPoints)&&(S.castShadow||S.receiveShadow&&P===Ar)&&(!S.frustumCulled||S.intersectsFrustum(i))){S.modelViewMatrix.multiplyMatrices(w.matrixWorldInverse,S.matrixWorld);let k=t.update(S),z=S.material;if(Array.isArray(z)){let V=k.groups;for(let O=0,J=V.length;O<J;O++){let X=V[O],j=z[X.materialIndex];if(j&&j.visible){let ot=_(S,j,C,P);S.onBeforeShadow(n,S,y,w,k,ot,X),n.renderBufferDirect(w,null,k,ot,S,X),S.onAfterShadow(n,S,y,w,k,ot,X)}}}else if(z.visible){let V=_(S,z,C,P);S.onBeforeShadow(n,S,y,w,k,V,null),n.renderBufferDirect(w,null,k,V,S,null),S.onAfterShadow(n,S,y,w,k,V,null)}}let I=S.children;for(let k=0,z=I.length;k<z;k++)b(I[k],y,w,C,A,P)}function M(S){S.target.removeEventListener("dispose",M);for(let w in h){let C=h[w],A=S.target.uuid;A in C&&(C[A].dispose(),delete C[A])}}}function nv(n,t){function e(){let D=!1,Y=new ne,it=null,rt=new ne(0,0,0,0);return{setMask:function(mt){it!==mt&&!D&&(n.colorMask(mt,mt,mt,mt),it=mt)},setLocked:function(mt){D=mt},setClear:function(mt,xt,Ut,nt,Zt){Zt===!0&&(mt*=nt,xt*=nt,Ut*=nt),Y.set(mt,xt,Ut,nt),rt.equals(Y)===!1&&(n.clearColor(mt,xt,Ut,nt),rt.copy(Y))},reset:function(){D=!1,it=null,rt.set(-1,0,0,0)}}}function i(){let D=!1,Y=!1,it=null,rt=null,mt=null;return{setReversed:function(xt){if(Y!==xt){let Ut=t.get("EXT_clip_control");xt?Ut.clipControlEXT(Ut.LOWER_LEFT_EXT,Ut.ZERO_TO_ONE_EXT):Ut.clipControlEXT(Ut.LOWER_LEFT_EXT,Ut.NEGATIVE_ONE_TO_ONE_EXT),Y=xt;let nt=mt;mt=null,this.setClear(nt)}},getReversed:function(){return Y},setTest:function(xt){xt?ht(n.DEPTH_TEST):It(n.DEPTH_TEST)},setMask:function(xt){it!==xt&&!D&&(n.depthMask(xt),it=xt)},setFunc:function(xt){if(Y&&(xt=jd[xt]),rt!==xt){switch(xt){case Lo:n.depthFunc(n.NEVER);break;case Do:n.depthFunc(n.ALWAYS);break;case No:n.depthFunc(n.LESS);break;case mr:n.depthFunc(n.LEQUAL);break;case ko:n.depthFunc(n.EQUAL);break;case Fo:n.depthFunc(n.GEQUAL);break;case zo:n.depthFunc(n.GREATER);break;case Uo:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}rt=xt}},setLocked:function(xt){D=xt},setClear:function(xt){mt!==xt&&(mt=xt,Y&&(xt=1-xt),n.clearDepth(xt))},reset:function(){D=!1,it=null,rt=null,mt=null,Y=!1}}}function s(){let D=!1,Y=null,it=null,rt=null,mt=null,xt=null,Ut=null,nt=null,Zt=null;return{setTest:function(Ct){D||(Ct?ht(n.STENCIL_TEST):It(n.STENCIL_TEST))},setMask:function(Ct){Y!==Ct&&!D&&(n.stencilMask(Ct),Y=Ct)},setFunc:function(Ct,yt,jt){(it!==Ct||rt!==yt||mt!==jt)&&(n.stencilFunc(Ct,yt,jt),it=Ct,rt=yt,mt=jt)},setOp:function(Ct,yt,jt){(xt!==Ct||Ut!==yt||nt!==jt)&&(n.stencilOp(Ct,yt,jt),xt=Ct,Ut=yt,nt=jt)},setLocked:function(Ct){D=Ct},setClear:function(Ct){Zt!==Ct&&(n.clearStencil(Ct),Zt=Ct)},reset:function(){D=!1,Y=null,it=null,rt=null,mt=null,xt=null,Ut=null,nt=null,Zt=null}}}let r=new e,a=new i,o=new s,c={},h=new WeakMap,m={},x={},l={},d=new WeakMap,u=[],p=null,g=!1,f=null,v=null,_=null,b=null,M=null,S=null,y=null,w=new Mt(0,0,0),C=0,A=!1,P=null,L=null,I=null,k=null,z=null,V=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),O=!1,J=0,X=n.getParameter(n.VERSION);X.indexOf("WebGL")!==-1?(J=parseFloat(/^WebGL (\d)/.exec(X)[1]),O=J>=1):X.indexOf("OpenGL ES")!==-1&&(J=parseFloat(/^OpenGL ES (\d)/.exec(X)[1]),O=J>=2);let j=null,ot={},gt=n.getParameter(n.SCISSOR_BOX),Dt=n.getParameter(n.VIEWPORT),$=new ne().fromArray(gt),at=new ne().fromArray(Dt);function _t(D,Y,it,rt){let mt=new Uint8Array(4),xt=n.createTexture();n.bindTexture(D,xt),n.texParameteri(D,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(D,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Ut=0;Ut<it;Ut++)D===n.TEXTURE_3D||D===n.TEXTURE_2D_ARRAY?n.texImage3D(Y,0,n.RGBA,1,1,rt,0,n.RGBA,n.UNSIGNED_BYTE,mt):n.texImage2D(Y+Ut,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,mt);return xt}let Et={};Et[n.TEXTURE_2D]=_t(n.TEXTURE_2D,n.TEXTURE_2D,1),Et[n.TEXTURE_CUBE_MAP]=_t(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),Et[n.TEXTURE_2D_ARRAY]=_t(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),Et[n.TEXTURE_3D]=_t(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),ht(n.DEPTH_TEST),a.setFunc(mr),Ae(!1),Zi(vh),ht(n.CULL_FACE),De(Ns);function ht(D){m[D]!==!0&&(n.enable(D),m[D]=!0)}function It(D){m[D]!==!1&&(n.disable(D),m[D]=!1)}function ve(D,Y){return D===n.FRAMEBUFFER?l[n.DRAW_FRAMEBUFFER]===Y&&l[n.READ_FRAMEBUFFER]===Y?!1:(n.bindFramebuffer(n.FRAMEBUFFER,Y),l[n.DRAW_FRAMEBUFFER]=Y,l[n.READ_FRAMEBUFFER]=Y,!0):l[D]===Y?!1:(n.bindFramebuffer(D,Y),l[D]=Y,!0)}function Nt(D){return D===n.FRAMEBUFFER&&(D=n.DRAW_FRAMEBUFFER),l[D]||null}function ue(D,Y){let it=u,rt=!1;if(D){it=d.get(Y),it===void 0&&(it=[],d.set(Y,it));let mt=D.textures;if(it.length!==mt.length||it[0]!==n.COLOR_ATTACHMENT0){for(let xt=0,Ut=mt.length;xt<Ut;xt++)it[xt]=n.COLOR_ATTACHMENT0+xt;it.length=mt.length,rt=!0}}else it[0]!==n.BACK&&(it[0]=n.BACK,rt=!0);rt&&n.drawBuffers(it)}function _e(D){return p!==D?(n.useProgram(D),p=D,!0):!1}let Kt={[ks]:n.FUNC_ADD,[bd]:n.FUNC_SUBTRACT,[Md]:n.FUNC_REVERSE_SUBTRACT};Kt[Sd]=n.MIN,Kt[wd]=n.MAX;let je={[Td]:n.ZERO,[dl]:n.ONE,[Ed]:n.SRC_COLOR,[Mh]:n.SRC_ALPHA,[Ld]:n.SRC_ALPHA_SATURATE,[Id]:n.DST_COLOR,[Rd]:n.DST_ALPHA,[Ad]:n.ONE_MINUS_SRC_COLOR,[Ta]:n.ONE_MINUS_SRC_ALPHA,[Pd]:n.ONE_MINUS_DST_COLOR,[Cd]:n.ONE_MINUS_DST_ALPHA,[Dd]:n.CONSTANT_COLOR,[Nd]:n.ONE_MINUS_CONSTANT_COLOR,[kd]:n.CONSTANT_ALPHA,[Fd]:n.ONE_MINUS_CONSTANT_ALPHA};function De(D,Y,it,rt,mt,xt,Ut,nt,Zt,Ct){if(D===Ns){g===!0&&(It(n.BLEND),g=!1);return}if(g===!1&&(ht(n.BLEND),g=!0),D!==ul){if(D!==f||Ct!==A){if((v!==ks||M!==ks)&&(n.blendEquation(n.FUNC_ADD),v=ks,M=ks),Ct)switch(D){case Rr:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Gn:n.blendFunc(n.ONE,n.ONE);break;case _h:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case bh:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:Ft("WebGLState: Invalid blending: ",D);break}else switch(D){case Rr:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Gn:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case _h:Ft("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case bh:Ft("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Ft("WebGLState: Invalid blending: ",D);break}_=null,b=null,S=null,y=null,w.set(0,0,0),C=0,f=D,A=Ct}return}mt=mt||Y,xt=xt||it,Ut=Ut||rt,(Y!==v||mt!==M)&&(n.blendEquationSeparate(Kt[Y],Kt[mt]),v=Y,M=mt),(it!==_||rt!==b||xt!==S||Ut!==y)&&(n.blendFuncSeparate(je[it],je[rt],je[xt],je[Ut]),_=it,b=rt,S=xt,y=Ut),(nt.equals(w)===!1||Zt!==C)&&(n.blendColor(nt.r,nt.g,nt.b,Zt),w.copy(nt),C=Zt),f=D,A=!1}function Ni(D,Y){D.side===Ye?It(n.CULL_FACE):ht(n.CULL_FACE);let it=D.side===ei;Y&&(it=!it),Ae(it),D.blending===Rr&&D.transparent===!1?De(Ns):De(D.blending,D.blendEquation,D.blendSrc,D.blendDst,D.blendEquationAlpha,D.blendSrcAlpha,D.blendDstAlpha,D.blendColor,D.blendAlpha,D.premultipliedAlpha),a.setFunc(D.depthFunc),a.setTest(D.depthTest),a.setMask(D.depthWrite),r.setMask(D.colorWrite);let rt=D.stencilWrite;o.setTest(rt),rt&&(o.setMask(D.stencilWriteMask),o.setFunc(D.stencilFunc,D.stencilRef,D.stencilFuncMask),o.setOp(D.stencilFail,D.stencilZFail,D.stencilZPass)),Ei(D.polygonOffset,D.polygonOffsetFactor,D.polygonOffsetUnits),D.alphaToCoverage===!0?ht(n.SAMPLE_ALPHA_TO_COVERAGE):It(n.SAMPLE_ALPHA_TO_COVERAGE)}function Ae(D){P!==D&&(D?n.frontFace(n.CW):n.frontFace(n.CCW),P=D)}function Zi(D){D!==vd?(ht(n.CULL_FACE),D!==L&&(D===vh?n.cullFace(n.BACK):D===_d?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):It(n.CULL_FACE),L=D}function Qe(D){D!==I&&(O&&n.lineWidth(D),I=D)}function Ei(D,Y,it){D?(ht(n.POLYGON_OFFSET_FILL),(k!==Y||z!==it)&&(k=Y,z=it,a.getReversed()&&(Y=-Y,it=-it),n.polygonOffset(Y,it))):It(n.POLYGON_OFFSET_FILL)}function ki(D){D?ht(n.SCISSOR_TEST):It(n.SCISSOR_TEST)}function Fi(D){D===void 0&&(D=n.TEXTURE0+V-1),j!==D&&(n.activeTexture(D),j=D)}function U(D,Y,it){it===void 0&&(j===null?it=n.TEXTURE0+V-1:it=j);let rt=ot[it];rt===void 0&&(rt={type:void 0,texture:void 0},ot[it]=rt),(rt.type!==D||rt.texture!==Y)&&(j!==it&&(n.activeTexture(it),j=it),n.bindTexture(D,Y||Et[D]),rt.type=D,rt.texture=Y)}function zi(){let D=ot[j];D!==void 0&&D.type!==void 0&&(n.bindTexture(D.type,null),D.type=void 0,D.texture=void 0)}function Re(){try{n.compressedTexImage2D(...arguments)}catch(D){Ft("WebGLState:",D)}}function Ce(){try{n.compressedTexImage3D(...arguments)}catch(D){Ft("WebGLState:",D)}}function ut(){try{n.texSubImage2D(...arguments)}catch(D){Ft("WebGLState:",D)}}function Oe(){try{n.texSubImage3D(...arguments)}catch(D){Ft("WebGLState:",D)}}function zt(){try{n.compressedTexSubImage2D(...arguments)}catch(D){Ft("WebGLState:",D)}}function qt(){try{n.compressedTexSubImage3D(...arguments)}catch(D){Ft("WebGLState:",D)}}function R(){try{n.texStorage2D(...arguments)}catch(D){Ft("WebGLState:",D)}}function T(){try{n.texStorage3D(...arguments)}catch(D){Ft("WebGLState:",D)}}function H(){try{n.texImage2D(...arguments)}catch(D){Ft("WebGLState:",D)}}function et(){try{n.texImage3D(...arguments)}catch(D){Ft("WebGLState:",D)}}function Q(D){return x[D]!==void 0?x[D]:n.getParameter(D)}function lt(D,Y){x[D]!==Y&&(n.pixelStorei(D,Y),x[D]=Y)}function dt(D){$.equals(D)===!1&&(n.scissor(D.x,D.y,D.z,D.w),$.copy(D))}function Z(D){at.equals(D)===!1&&(n.viewport(D.x,D.y,D.z,D.w),at.copy(D))}function K(D,Y){let it=h.get(Y);it===void 0&&(it=new WeakMap,h.set(Y,it));let rt=it.get(D);rt===void 0&&(rt=n.getUniformBlockIndex(Y,D.name),n.uniformBlockBinding(Y,rt,rt),it.set(D,rt))}function ct(D,Y,it){let mt=h.get(Y).get(D);c[mt]!==it&&(n.bindBufferBase(n.UNIFORM_BUFFER,mt,it),c[mt]=it)}function St(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),n.pixelStorei(n.PACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.pixelStorei(n.PACK_ROW_LENGTH,0),n.pixelStorei(n.PACK_SKIP_PIXELS,0),n.pixelStorei(n.PACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_ROW_LENGTH,0),n.pixelStorei(n.UNPACK_IMAGE_HEIGHT,0),n.pixelStorei(n.UNPACK_SKIP_PIXELS,0),n.pixelStorei(n.UNPACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_SKIP_IMAGES,0),m={},x={},j=null,ot={},l={},c={},d=new WeakMap,u=[],p=null,g=!1,f=null,v=null,_=null,b=null,M=null,S=null,y=null,w=new Mt(0,0,0),C=0,A=!1,P=null,L=null,I=null,k=null,z=null,$.set(0,0,n.canvas.width,n.canvas.height),at.set(0,0,n.canvas.width,n.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:ht,disable:It,bindFramebuffer:ve,getBoundFramebuffer:Nt,drawBuffers:ue,useProgram:_e,setBlending:De,setMaterial:Ni,setFlipSided:Ae,setCullFace:Zi,setLineWidth:Qe,setPolygonOffset:Ei,setScissorTest:ki,activeTexture:Fi,bindTexture:U,unbindTexture:zi,compressedTexImage2D:Re,compressedTexImage3D:Ce,texImage2D:H,texImage3D:et,pixelStorei:lt,getParameter:Q,updateUBOMapping:K,uniformBlockBinding:ct,texStorage2D:R,texStorage3D:T,texSubImage2D:ut,texSubImage3D:Oe,compressedTexSubImage2D:zt,compressedTexSubImage3D:qt,scissor:dt,viewport:Z,reset:St}}function sv(n,t,e,i,s,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),h=new Lt,m=new WeakMap,x=new Set,l,d=new WeakMap,u=new Set,p=new FinalizationRegistry(R=>u.delete(R)),g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function f(R,T){return g?new OffscreenCanvas(R,T):sa("canvas")}function v(R,T,H){let et=1,Q=qt(R);if((Q.width>H||Q.height>H)&&(et=H/Math.max(Q.width,Q.height)),et<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){let lt=Math.floor(et*Q.width),dt=Math.floor(et*Q.height);l===void 0&&(l=f(lt,dt));let Z=T?f(lt,dt):l;return Z.width=lt,Z.height=dt,Z.getContext("2d").drawImage(R,0,0,lt,dt),kt("WebGLRenderer: Texture has been resized from ("+Q.width+"x"+Q.height+") to ("+lt+"x"+dt+")."),Z}else return"data"in R&&kt("WebGLRenderer: Image in DataTexture is too big ("+Q.width+"x"+Q.height+")."),R;return R}function _(R){return R.type===Si&&(t.has("OES_texture_float_linear")===!1||t.has("EXT_color_buffer_float")===!1)?!1:R.generateMipmaps}function b(R){n.generateMipmap(R)}function M(R){return R.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?n.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function S(R,T,H,et,Q,lt=!1){if(R!==null){if(n[R]!==void 0)return n[R];kt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let dt;et&&(dt=t.get("EXT_texture_norm16"),dt||kt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let Z=T;if(T===n.RED&&(H===n.FLOAT&&(Z=n.R32F),H===n.HALF_FLOAT&&(Z=n.R16F),H===n.UNSIGNED_BYTE&&(Z=n.R8),H===n.UNSIGNED_SHORT&&dt&&(Z=dt.R16_EXT),H===n.SHORT&&dt&&(Z=dt.R16_SNORM_EXT)),T===n.RED_INTEGER&&(H===n.UNSIGNED_BYTE&&(Z=n.R8UI),H===n.UNSIGNED_SHORT&&(Z=n.R16UI),H===n.UNSIGNED_INT&&(Z=n.R32UI),H===n.BYTE&&(Z=n.R8I),H===n.SHORT&&(Z=n.R16I),H===n.INT&&(Z=n.R32I)),T===n.RG&&(H===n.FLOAT&&(Z=n.RG32F),H===n.HALF_FLOAT&&(Z=n.RG16F),H===n.UNSIGNED_BYTE&&(Z=n.RG8),H===n.UNSIGNED_SHORT&&dt&&(Z=dt.RG16_EXT),H===n.SHORT&&dt&&(Z=dt.RG16_SNORM_EXT)),T===n.RG_INTEGER&&(H===n.UNSIGNED_BYTE&&(Z=n.RG8UI),H===n.UNSIGNED_SHORT&&(Z=n.RG16UI),H===n.UNSIGNED_INT&&(Z=n.RG32UI),H===n.BYTE&&(Z=n.RG8I),H===n.SHORT&&(Z=n.RG16I),H===n.INT&&(Z=n.RG32I)),T===n.RGB_INTEGER&&(H===n.UNSIGNED_BYTE&&(Z=n.RGB8UI),H===n.UNSIGNED_SHORT&&(Z=n.RGB16UI),H===n.UNSIGNED_INT&&(Z=n.RGB32UI),H===n.BYTE&&(Z=n.RGB8I),H===n.SHORT&&(Z=n.RGB16I),H===n.INT&&(Z=n.RGB32I)),T===n.RGBA_INTEGER&&(H===n.UNSIGNED_BYTE&&(Z=n.RGBA8UI),H===n.UNSIGNED_SHORT&&(Z=n.RGBA16UI),H===n.UNSIGNED_INT&&(Z=n.RGBA32UI),H===n.BYTE&&(Z=n.RGBA8I),H===n.SHORT&&(Z=n.RGBA16I),H===n.INT&&(Z=n.RGBA32I)),T===n.RGB&&(H===n.UNSIGNED_SHORT&&dt&&(Z=dt.RGB16_EXT),H===n.SHORT&&dt&&(Z=dt.RGB16_SNORM_EXT),H===n.UNSIGNED_INT_5_9_9_9_REV&&(Z=n.RGB9_E5),H===n.UNSIGNED_INT_10F_11F_11F_REV&&(Z=n.R11F_G11F_B10F)),T===n.RGBA){let K=lt?na:re.getTransfer(Q);H===n.FLOAT&&(Z=n.RGBA32F),H===n.HALF_FLOAT&&(Z=n.RGBA16F),H===n.UNSIGNED_BYTE&&(Z=K===me?n.SRGB8_ALPHA8:n.RGBA8),H===n.UNSIGNED_SHORT&&dt&&(Z=dt.RGBA16_EXT),H===n.SHORT&&dt&&(Z=dt.RGBA16_SNORM_EXT),H===n.UNSIGNED_SHORT_4_4_4_4&&(Z=n.RGBA4),H===n.UNSIGNED_SHORT_5_5_5_1&&(Z=n.RGB5_A1)}return(Z===n.R16F||Z===n.R32F||Z===n.RG16F||Z===n.RG32F||Z===n.RGBA16F||Z===n.RGBA32F)&&t.get("EXT_color_buffer_float"),Z}function y(R,T){let H;return R?T===null||T===rn||T===Fs?H=n.DEPTH24_STENCIL8:T===Si?H=n.DEPTH32F_STENCIL8:T===Cr&&(H=n.DEPTH24_STENCIL8,kt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):T===null||T===rn||T===Fs?H=n.DEPTH_COMPONENT24:T===Si?H=n.DEPTH_COMPONENT32F:T===Cr&&(H=n.DEPTH_COMPONENT16),H}function w(R,T){return _(R)===!0||R.isFramebufferTexture&&R.minFilter!==Le&&R.minFilter!==ti?Math.log2(Math.max(T.width,T.height))+1:R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?T.mipmaps.length:1}function C(R){let T=new WeakRef(R);i.get(R).__ref=T,u.add(T),p.register(R,T,T)}function A(R){let T=i.get(R).__ref;T!==void 0&&(u.delete(T),p.unregister(T))}function P(R){I(R.target)}function L(R){k(R.target)}function I(R){R.removeEventListener("dispose",P),A(R),V(R),R.isVideoTexture&&m.delete(R),R.isHTMLTexture&&x.delete(R)}function k(R){R.removeEventListener("dispose",L),A(R),J(R)}function z(){for(let R of u){let T=R.deref();T!==void 0&&(T.isRenderTarget===!0?k(T):I(T))}u.clear(),x.clear()}function V(R){let T=i.get(R);if(T.__webglInit===void 0)return;let H=R.source,et=d.get(H);if(et){let Q=et[T.__cacheKey];Q.usedTimes--,Q.usedTimes===0&&O(R),Object.keys(et).length===0&&d.delete(H)}i.remove(R)}function O(R){let T=i.get(R);n.deleteTexture(T.__webglTexture);let H=R.source,et=d.get(H);delete et[T.__cacheKey],a.memory.textures--}function J(R){let T=i.get(R);T.__depthDisposeCallback&&T.__depthDisposeCallback();let H=R.depthTexture;if(H&&H.renderTarget===R&&I(H),R.isWebGLCubeRenderTarget)for(let Q=0;Q<6;Q++){if(Array.isArray(T.__webglFramebuffer[Q]))for(let lt=0;lt<T.__webglFramebuffer[Q].length;lt++)n.deleteFramebuffer(T.__webglFramebuffer[Q][lt]);else n.deleteFramebuffer(T.__webglFramebuffer[Q]);T.__webglDepthbuffer&&n.deleteRenderbuffer(T.__webglDepthbuffer[Q])}else{if(Array.isArray(T.__webglFramebuffer))for(let Q=0;Q<T.__webglFramebuffer.length;Q++)n.deleteFramebuffer(T.__webglFramebuffer[Q]);else n.deleteFramebuffer(T.__webglFramebuffer);if(T.__webglDepthbuffer&&n.deleteRenderbuffer(T.__webglDepthbuffer),T.__webglMultisampledFramebuffer&&n.deleteFramebuffer(T.__webglMultisampledFramebuffer),T.__webglColorRenderbuffer)for(let Q=0;Q<T.__webglColorRenderbuffer.length;Q++)T.__webglColorRenderbuffer[Q]&&n.deleteRenderbuffer(T.__webglColorRenderbuffer[Q]);T.__webglDepthRenderbuffer&&n.deleteRenderbuffer(T.__webglDepthRenderbuffer)}let et=R.textures;for(let Q=0,lt=et.length;Q<lt;Q++){let dt=i.get(et[Q]);dt.__webglTexture&&(n.deleteTexture(dt.__webglTexture),a.memory.textures--),i.remove(et[Q])}i.remove(R)}let X=0;function j(){X=0}function ot(){return X}function gt(R){X=R}function Dt(){let R=X;return R>=s.maxTextures&&kt("WebGLTextures: Trying to use "+(R+1)+" texture units while this GPU supports only "+s.maxTextures),X+=1,R}function $(R){let T=[];return T.push(R.wrapS),T.push(R.wrapT),T.push(R.wrapR||0),T.push(R.magFilter),T.push(R.minFilter),T.push(R.anisotropy),T.push(R.internalFormat),T.push(R.format),T.push(R.type),T.push(R.generateMipmaps),T.push(R.mipmapsAutoUpdate),T.push(R.premultiplyAlpha),T.push(R.flipY),T.push(R.unpackAlignment),T.push(R.colorSpace),T.join()}function at(R,T){let H=i.get(R);if(R.isVideoTexture&&Oe(R),R.isRenderTargetTexture===!1&&R.isExternalTexture!==!0&&R.version>0&&H.__version!==R.version){let et=R.image;if(et===null)kt("WebGLRenderer: Texture marked for update but no image data found.");else if(et.complete===!1)kt("WebGLRenderer: Texture marked for update but image is incomplete");else{De(H,R,T);return}}else R.isExternalTexture&&(H.__webglTexture=R.sourceTexture?R.sourceTexture:null);e.bindTexture(n.TEXTURE_2D,H.__webglTexture,n.TEXTURE0+T)}function _t(R,T){let H=i.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&H.__version!==R.version){De(H,R,T);return}else R.isExternalTexture&&(H.__webglTexture=R.sourceTexture?R.sourceTexture:null);e.bindTexture(n.TEXTURE_2D_ARRAY,H.__webglTexture,n.TEXTURE0+T)}function Et(R,T){let H=i.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&H.__version!==R.version){De(H,R,T);return}e.bindTexture(n.TEXTURE_3D,H.__webglTexture,n.TEXTURE0+T)}function ht(R,T){let H=i.get(R);if(R.version>0&&H.__version!==R.version){Ni(H,R,T);return}e.bindTexture(n.TEXTURE_CUBE_MAP,H.__webglTexture,n.TEXTURE0+T)}let It={[gr]:n.REPEAT,[gn]:n.CLAMP_TO_EDGE,[Oo]:n.MIRRORED_REPEAT},ve={[Le]:n.NEAREST,[pl]:n.NEAREST_MIPMAP_NEAREST,[Ph]:n.NEAREST_MIPMAP_LINEAR,[ti]:n.LINEAR,[Bd]:n.LINEAR_MIPMAP_NEAREST,[Wn]:n.LINEAR_MIPMAP_LINEAR},Nt={[Wd]:n.NEVER,[Bh]:n.ALWAYS,[qd]:n.LESS,[Uh]:n.LEQUAL,[Xd]:n.EQUAL,[Oh]:n.GEQUAL,[$d]:n.GREATER,[Yd]:n.NOTEQUAL};function ue(R,T){let H=T.magFilter,et=T.minFilter;if(T.type===Si&&T.format!==yn&&T.format!==Mn&&t.has("OES_texture_float_linear")===!1&&((H!==Le||et!==Le&&et!==pl)&&xn("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),H=Le,et=et!==Le&&et!==ti&&T.mipmaps.length>0?pl:Le),n.texParameteri(R,n.TEXTURE_WRAP_S,It[T.wrapS]),n.texParameteri(R,n.TEXTURE_WRAP_T,It[T.wrapT]),(R===n.TEXTURE_3D||R===n.TEXTURE_2D_ARRAY)&&n.texParameteri(R,n.TEXTURE_WRAP_R,It[T.wrapR]),n.texParameteri(R,n.TEXTURE_MAG_FILTER,ve[H]),n.texParameteri(R,n.TEXTURE_MIN_FILTER,ve[et]),T.compareFunction&&(n.texParameteri(R,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(R,n.TEXTURE_COMPARE_FUNC,Nt[T.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(T.magFilter===Le||T.minFilter!==Ph&&T.minFilter!==Wn||T.type===Si&&t.has("OES_texture_float_linear")===!1)return;if(T.anisotropy>1||i.get(T).__currentAnisotropy){let Q=t.get("EXT_texture_filter_anisotropic");n.texParameterf(R,Q.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(T.anisotropy,s.getMaxAnisotropy())),i.get(T).__currentAnisotropy=T.anisotropy}}}function _e(R,T){let H=!1;R.__webglInit===void 0&&(R.__webglInit=!0,T.addEventListener("dispose",P),C(T));let et=T.source,Q=d.get(et);Q===void 0&&(Q={},d.set(et,Q));let lt=$(T);if(lt!==R.__cacheKey){Q[lt]===void 0&&(Q[lt]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,H=!0),Q[lt].usedTimes++;let dt=Q[R.__cacheKey];dt!==void 0&&(Q[R.__cacheKey].usedTimes--,dt.usedTimes===0&&O(T)),R.__cacheKey=lt,R.__webglTexture=Q[lt].texture}return H}function Kt(R,T,H){return Math.floor(Math.floor(R/H)/T)}function je(R,T,H,et){let lt=R.updateRanges;if(lt.length===0)e.texSubImage2D(n.TEXTURE_2D,0,0,0,T.width,T.height,H,et,T.data);else{lt.sort((St,D)=>St.start-D.start);let dt=0;for(let St=1;St<lt.length;St++){let D=lt[dt],Y=lt[St],it=D.start+D.count,rt=Kt(Y.start,T.width,4),mt=Kt(D.start,T.width,4);Y.start<=it+1&&rt===mt&&Kt(Y.start+Y.count-1,T.width,4)===rt?D.count=Math.max(D.count,Y.start+Y.count-D.start):(++dt,lt[dt]=Y)}lt.length=dt+1;let Z=e.getParameter(n.UNPACK_ROW_LENGTH),K=e.getParameter(n.UNPACK_SKIP_PIXELS),ct=e.getParameter(n.UNPACK_SKIP_ROWS);e.pixelStorei(n.UNPACK_ROW_LENGTH,T.width);for(let St=0,D=lt.length;St<D;St++){let Y=lt[St],it=Math.floor(Y.start/4),rt=Math.ceil(Y.count/4),mt=it%T.width,xt=Math.floor(it/T.width),Ut=rt,nt=1;e.pixelStorei(n.UNPACK_SKIP_PIXELS,mt),e.pixelStorei(n.UNPACK_SKIP_ROWS,xt),e.texSubImage2D(n.TEXTURE_2D,0,mt,xt,Ut,nt,H,et,T.data)}R.clearUpdateRanges(),e.pixelStorei(n.UNPACK_ROW_LENGTH,Z),e.pixelStorei(n.UNPACK_SKIP_PIXELS,K),e.pixelStorei(n.UNPACK_SKIP_ROWS,ct)}}function De(R,T,H){let et=n.TEXTURE_2D;(T.isDataArrayTexture||T.isCompressedArrayTexture)&&(et=n.TEXTURE_2D_ARRAY),T.isData3DTexture&&(et=n.TEXTURE_3D);let Q=_e(R,T),lt=T.source;e.bindTexture(et,R.__webglTexture,n.TEXTURE0+H);let dt=i.get(lt);if(lt.version!==dt.__version||Q===!0){if(e.activeTexture(n.TEXTURE0+H),(typeof ImageBitmap<"u"&&T.image instanceof ImageBitmap)===!1){let nt=re.getPrimaries(re.workingColorSpace),Zt=T.colorSpace===qn?null:re.getPrimaries(T.colorSpace),Ct=T.colorSpace===qn||nt===Zt?n.NONE:n.BROWSER_DEFAULT_WEBGL;e.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,T.flipY),e.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),e.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ct)}e.pixelStorei(n.UNPACK_ALIGNMENT,T.unpackAlignment);let K=v(T.image,!1,s.maxTextureSize);K=zt(T,K);let ct=r.convert(T.format,T.colorSpace),St=r.convert(T.type),D=S(T.internalFormat,ct,St,T.normalized,T.colorSpace,T.isVideoTexture);ue(et,T);let Y,it=T.mipmaps,rt=T.isVideoTexture!==!0,mt=dt.__version===void 0||Q===!0,xt=lt.dataReady,Ut=w(T,K);if(T.isDepthTexture)D=y(T.format===Mn,T.type),mt&&(rt?e.texStorage2D(n.TEXTURE_2D,1,D,K.width,K.height):e.texImage2D(n.TEXTURE_2D,0,D,K.width,K.height,0,ct,St,null));else if(T.isDataTexture)if(it.length>0){rt&&mt&&e.texStorage2D(n.TEXTURE_2D,Ut,D,it[0].width,it[0].height);for(let nt=0,Zt=it.length;nt<Zt;nt++)Y=it[nt],rt?xt&&e.texSubImage2D(n.TEXTURE_2D,nt,0,0,Y.width,Y.height,ct,St,Y.data):e.texImage2D(n.TEXTURE_2D,nt,D,Y.width,Y.height,0,ct,St,Y.data);T.generateMipmaps=!1}else rt?(mt&&e.texStorage2D(n.TEXTURE_2D,Ut,D,K.width,K.height),xt&&je(T,K,ct,St)):e.texImage2D(n.TEXTURE_2D,0,D,K.width,K.height,0,ct,St,K.data);else if(T.isCompressedTexture)if(T.isCompressedArrayTexture){rt&&mt&&e.texStorage3D(n.TEXTURE_2D_ARRAY,Ut,D,it[0].width,it[0].height,K.depth);for(let nt=0,Zt=it.length;nt<Zt;nt++)if(Y=it[nt],T.format!==Gi)if(ct!==null)if(rt){if(xt)if(T.layerUpdates.size>0){let Ct=Xh(Y.width,Y.height,T.format,T.type);for(let yt of T.layerUpdates){let jt=Y.data.subarray(yt*Ct/Y.data.BYTES_PER_ELEMENT,(yt+1)*Ct/Y.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,nt,0,0,yt,Y.width,Y.height,1,ct,jt)}}else e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,nt,0,0,0,Y.width,Y.height,K.depth,ct,Y.data)}else e.compressedTexImage3D(n.TEXTURE_2D_ARRAY,nt,D,Y.width,Y.height,K.depth,0,Y.data,0,0);else kt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else rt?xt&&e.texSubImage3D(n.TEXTURE_2D_ARRAY,nt,0,0,0,Y.width,Y.height,K.depth,ct,St,Y.data):e.texImage3D(n.TEXTURE_2D_ARRAY,nt,D,Y.width,Y.height,K.depth,0,ct,St,Y.data);T.layerUpdates.size>0&&T.clearLayerUpdates()}else{rt&&mt&&e.texStorage2D(n.TEXTURE_2D,Ut,D,it[0].width,it[0].height);for(let nt=0,Zt=it.length;nt<Zt;nt++)Y=it[nt],T.format!==Gi?ct!==null?rt?xt&&e.compressedTexSubImage2D(n.TEXTURE_2D,nt,0,0,Y.width,Y.height,ct,Y.data):e.compressedTexImage2D(n.TEXTURE_2D,nt,D,Y.width,Y.height,0,Y.data):kt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):rt?xt&&e.texSubImage2D(n.TEXTURE_2D,nt,0,0,Y.width,Y.height,ct,St,Y.data):e.texImage2D(n.TEXTURE_2D,nt,D,Y.width,Y.height,0,ct,St,Y.data)}else if(T.isDataArrayTexture)if(rt){if(mt&&e.texStorage3D(n.TEXTURE_2D_ARRAY,Ut,D,K.width,K.height,K.depth),xt)if(T.layerUpdates.size>0){let nt=Xh(K.width,K.height,T.format,T.type);for(let Zt of T.layerUpdates){let Ct=K.data.subarray(Zt*nt/K.data.BYTES_PER_ELEMENT,(Zt+1)*nt/K.data.BYTES_PER_ELEMENT);e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,Zt,K.width,K.height,1,ct,St,Ct)}T.clearLayerUpdates()}else e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,K.width,K.height,K.depth,ct,St,K.data)}else e.texImage3D(n.TEXTURE_2D_ARRAY,0,D,K.width,K.height,K.depth,0,ct,St,K.data);else if(T.isData3DTexture)rt?(mt&&e.texStorage3D(n.TEXTURE_3D,Ut,D,K.width,K.height,K.depth),xt&&e.texSubImage3D(n.TEXTURE_3D,0,0,0,0,K.width,K.height,K.depth,ct,St,K.data)):e.texImage3D(n.TEXTURE_3D,0,D,K.width,K.height,K.depth,0,ct,St,K.data);else if(T.isFramebufferTexture){if(mt)if(rt)e.texStorage2D(n.TEXTURE_2D,Ut,D,K.width,K.height);else{let nt=K.width,Zt=K.height;for(let Ct=0;Ct<Ut;Ct++)e.texImage2D(n.TEXTURE_2D,Ct,D,nt,Zt,0,ct,St,null),nt>>=1,Zt>>=1}}else if(T.isHTMLTexture){if(typeof n.texElementSubImage2D=="function"){let nt=n.canvas;if(nt.getAttribute("content")!=="drawable"&&nt.setAttribute("content","drawable"),K.hasAttribute("drawable")||K.setAttribute("drawable",""),K.parentNode!==nt){nt.appendChild(K),x.add(T),nt.onpaint=jt=>{let Fe=jt.changedElements;for(let Ji of x)Fe.includes(Ji.image)&&(Ji.needsUpdate=!0)},nt.requestPaint();return}let Zt;try{Zt=nt.getElementImageDefaultSize(K)}catch(jt){if(jt.name!=="InvalidStateError")throw jt;nt.requestPaint();return}let Ct=Math.ceil(Zt.width),yt=Math.ceil(Zt.height);if(Ct===0||yt===0)return;(mt||R.__width!==Ct||R.__height!==yt)&&(e.texImage2D(n.TEXTURE_2D,0,n.RGBA8,Ct,yt,0,n.RGBA,n.UNSIGNED_BYTE,null),R.__width=Ct,R.__height=yt),n.texElementSubImage2D(n.TEXTURE_2D,0,0,0,K,{width:Ct,height:yt}),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE)}}else if(it.length>0){if(rt&&mt){let nt=qt(it[0]);e.texStorage2D(n.TEXTURE_2D,Ut,D,nt.width,nt.height)}for(let nt=0,Zt=it.length;nt<Zt;nt++)Y=it[nt],rt?xt&&e.texSubImage2D(n.TEXTURE_2D,nt,0,0,ct,St,Y):e.texImage2D(n.TEXTURE_2D,nt,D,ct,St,Y);T.generateMipmaps=!1}else if(rt){if(mt){let nt=qt(K);e.texStorage2D(n.TEXTURE_2D,Ut,D,nt.width,nt.height)}xt&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,ct,St,K)}else e.texImage2D(n.TEXTURE_2D,0,D,ct,St,K);_(T)&&T.mipmapsAutoUpdate===!0&&b(et),dt.__version=lt.version,T.onUpdate&&T.onUpdate(T)}R.__version=T.version}function Ni(R,T,H){if(T.image.length!==6)return;let et=_e(R,T),Q=T.source;e.bindTexture(n.TEXTURE_CUBE_MAP,R.__webglTexture,n.TEXTURE0+H);let lt=i.get(Q);if(Q.version!==lt.__version||et===!0){e.activeTexture(n.TEXTURE0+H);let dt=re.getPrimaries(re.workingColorSpace),Z=T.colorSpace===qn?null:re.getPrimaries(T.colorSpace),K=T.colorSpace===qn||dt===Z?n.NONE:n.BROWSER_DEFAULT_WEBGL;e.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,T.flipY),e.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),e.pixelStorei(n.UNPACK_ALIGNMENT,T.unpackAlignment),e.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,K);let ct=T.isCompressedTexture||T.image[0].isCompressedTexture,St=T.image[0]&&T.image[0].isDataTexture,D=[];for(let yt=0;yt<6;yt++)!ct&&!St?D[yt]=v(T.image[yt],!0,s.maxCubemapSize):D[yt]=St?T.image[yt].image:T.image[yt],D[yt]=zt(T,D[yt]);let Y=D[0],it=r.convert(T.format,T.colorSpace),rt=r.convert(T.type),mt=S(T.internalFormat,it,rt,T.normalized,T.colorSpace),xt=T.isVideoTexture!==!0,Ut=lt.__version===void 0||et===!0,nt=Q.dataReady,Zt=w(T,Y);ue(n.TEXTURE_CUBE_MAP,T);let Ct;if(T.isDepthTexture){if(mt=y(T.format===Mn,T.type),Ut)if(xt)e.texStorage2D(n.TEXTURE_CUBE_MAP,1,mt,Y.width,Y.height);else for(let yt=0;yt<6;yt++)e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0,mt,Y.width,Y.height,0,it,rt,null)}else if(ct){xt&&Ut&&e.texStorage2D(n.TEXTURE_CUBE_MAP,Zt,mt,Y.width,Y.height);for(let yt=0;yt<6;yt++){Ct=D[yt].mipmaps;for(let jt=0;jt<Ct.length;jt++){let Fe=Ct[jt];T.format!==Gi?it!==null?xt?nt&&e.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+yt,jt,0,0,Fe.width,Fe.height,it,Fe.data):e.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+yt,jt,mt,Fe.width,Fe.height,0,Fe.data):kt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):xt?nt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+yt,jt,0,0,Fe.width,Fe.height,it,rt,Fe.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+yt,jt,mt,Fe.width,Fe.height,0,it,rt,Fe.data)}}}else{if(Ct=T.mipmaps,xt&&Ut){Ct.length>0&&Zt++;let yt=qt(D[0]);e.texStorage2D(n.TEXTURE_CUBE_MAP,Zt,mt,yt.width,yt.height)}for(let yt=0;yt<6;yt++)if(St){xt?nt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0,0,0,D[yt].width,D[yt].height,it,rt,D[yt].data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0,mt,D[yt].width,D[yt].height,0,it,rt,D[yt].data);for(let jt=0;jt<Ct.length;jt++){let Ji=Ct[jt].image[yt].image;xt?nt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+yt,jt+1,0,0,Ji.width,Ji.height,it,rt,Ji.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+yt,jt+1,mt,Ji.width,Ji.height,0,it,rt,Ji.data)}}else{xt?nt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0,0,0,it,rt,D[yt]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0,mt,it,rt,D[yt]);for(let jt=0;jt<Ct.length;jt++){let Fe=Ct[jt];xt?nt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+yt,jt+1,0,0,it,rt,Fe.image[yt]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+yt,jt+1,mt,it,rt,Fe.image[yt])}}}_(T)&&T.mipmapsAutoUpdate===!0&&b(n.TEXTURE_CUBE_MAP),lt.__version=Q.version,T.onUpdate&&T.onUpdate(T)}R.__version=T.version}function Ae(R,T,H,et,Q,lt){let dt=r.convert(H.format,H.colorSpace),Z=r.convert(H.type),K=S(H.internalFormat,dt,Z,H.normalized,H.colorSpace),ct=i.get(T),St=i.get(H);if(St.__renderTarget=T,!ct.__hasExternalTextures){let D=Math.max(1,T.width>>lt),Y=Math.max(1,T.height>>lt);Q===n.TEXTURE_3D||Q===n.TEXTURE_2D_ARRAY?e.texImage3D(Q,lt,K,D,Y,T.depth,0,dt,Z,null):e.texImage2D(Q,lt,K,D,Y,0,dt,Z,null)}e.bindFramebuffer(n.FRAMEBUFFER,R),ut(T)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,et,Q,St.__webglTexture,0,Ce(T)):(Q===n.TEXTURE_2D||Q>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&Q<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,et,Q,St.__webglTexture,lt),e.bindFramebuffer(n.FRAMEBUFFER,null)}function Zi(R,T,H){if(n.bindRenderbuffer(n.RENDERBUFFER,R),T.depthBuffer){let et=T.depthTexture,Q=et&&et.isDepthTexture?et.type:null,lt=y(T.stencilBuffer,Q),dt=T.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;ut(T)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Ce(T),lt,T.width,T.height):H?n.renderbufferStorageMultisample(n.RENDERBUFFER,Ce(T),lt,T.width,T.height):n.renderbufferStorage(n.RENDERBUFFER,lt,T.width,T.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,dt,n.RENDERBUFFER,R)}else{let et=T.textures;for(let Q=0;Q<et.length;Q++){let lt=et[Q],dt=r.convert(lt.format,lt.colorSpace),Z=r.convert(lt.type),K=S(lt.internalFormat,dt,Z,lt.normalized,lt.colorSpace);ut(T)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Ce(T),K,T.width,T.height):H?n.renderbufferStorageMultisample(n.RENDERBUFFER,Ce(T),K,T.width,T.height):n.renderbufferStorage(n.RENDERBUFFER,K,T.width,T.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Qe(R,T,H){let et=T.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(n.FRAMEBUFFER,R),!(T.depthTexture&&T.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let Q=i.get(T.depthTexture);Q.__renderTarget=T;let lt=et?T.depthTexture.image[0]:T.depthTexture.image;(!Q.__webglTexture||lt.width!==T.width||lt.height!==T.height)&&(lt.width=T.width,lt.height=T.height,T.depthTexture.needsUpdate=!0),et?ht(T.depthTexture,0):at(T.depthTexture,0);let dt=Q.__webglTexture,Z=Ce(T),K=et?n.TEXTURE_CUBE_MAP_POSITIVE_X+H:n.TEXTURE_2D,ct=T.depthTexture.format===Mn?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(T.depthTexture.format===yn)ut(T)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ct,K,dt,0,Z):n.framebufferTexture2D(n.FRAMEBUFFER,ct,K,dt,0);else if(T.depthTexture.format===Mn)ut(T)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ct,K,dt,0,Z):n.framebufferTexture2D(n.FRAMEBUFFER,ct,K,dt,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Ei(R){let T=i.get(R),H=R.isWebGLCubeRenderTarget===!0;if(T.__boundDepthTexture!==R.depthTexture){let et=R.depthTexture;if(T.__depthDisposeCallback&&T.__depthDisposeCallback(),et){let Q=()=>{delete T.__boundDepthTexture,delete T.__depthDisposeCallback,et.removeEventListener("dispose",Q)};et.addEventListener("dispose",Q),T.__depthDisposeCallback=Q}T.__boundDepthTexture=et}if(R.depthTexture&&!T.__autoAllocateDepthBuffer)if(H)for(let et=0;et<6;et++)Qe(T.__webglFramebuffer[et],R,et);else R.texture.mipmaps.length>0?Qe(T.__webglFramebuffer[0],R,0):Qe(T.__webglFramebuffer,R,0);else if(H){T.__webglDepthbuffer=[];for(let et=0;et<6;et++)if(e.bindFramebuffer(n.FRAMEBUFFER,T.__webglFramebuffer[et]),T.__webglDepthbuffer[et]===void 0)T.__webglDepthbuffer[et]=n.createRenderbuffer(),Zi(T.__webglDepthbuffer[et],R,!1);else{let Q=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,lt=T.__webglDepthbuffer[et];n.bindRenderbuffer(n.RENDERBUFFER,lt),n.framebufferRenderbuffer(n.FRAMEBUFFER,Q,n.RENDERBUFFER,lt)}}else if(R.texture.mipmaps.length>0?e.bindFramebuffer(n.FRAMEBUFFER,T.__webglFramebuffer[0]):e.bindFramebuffer(n.FRAMEBUFFER,T.__webglFramebuffer),T.__webglDepthbuffer===void 0)T.__webglDepthbuffer=n.createRenderbuffer(),Zi(T.__webglDepthbuffer,R,!1);else{let Q=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,lt=T.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,lt),n.framebufferRenderbuffer(n.FRAMEBUFFER,Q,n.RENDERBUFFER,lt)}e.bindFramebuffer(n.FRAMEBUFFER,null)}function ki(R,T,H){let et=i.get(R);T!==void 0&&Ae(et.__webglFramebuffer,R,R.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),H!==void 0&&Ei(R)}function Fi(R){let T=R.texture,H=i.get(R),et=i.get(T);R.addEventListener("dispose",L),C(R);let Q=R.textures,lt=R.isWebGLCubeRenderTarget===!0,dt=Q.length>1;if(dt||(et.__webglTexture===void 0&&(et.__webglTexture=n.createTexture()),et.__version=T.version,a.memory.textures++),lt){H.__webglFramebuffer=[];for(let Z=0;Z<6;Z++)if(T.mipmaps.length>0){H.__webglFramebuffer[Z]=[];for(let K=0;K<T.mipmaps.length;K++)H.__webglFramebuffer[Z][K]=n.createFramebuffer()}else H.__webglFramebuffer[Z]=n.createFramebuffer()}else{if(T.mipmaps.length>0){H.__webglFramebuffer=[];for(let Z=0;Z<T.mipmaps.length;Z++)H.__webglFramebuffer[Z]=n.createFramebuffer()}else H.__webglFramebuffer=n.createFramebuffer();if(dt)for(let Z=0,K=Q.length;Z<K;Z++){let ct=i.get(Q[Z]);ct.__webglTexture===void 0&&(ct.__webglTexture=n.createTexture(),a.memory.textures++)}if(R.samples>0&&ut(R)===!1){H.__webglMultisampledFramebuffer=n.createFramebuffer(),H.__webglColorRenderbuffer=[],e.bindFramebuffer(n.FRAMEBUFFER,H.__webglMultisampledFramebuffer);for(let Z=0;Z<Q.length;Z++){let K=Q[Z];H.__webglColorRenderbuffer[Z]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,H.__webglColorRenderbuffer[Z]);let ct=r.convert(K.format,K.colorSpace),St=r.convert(K.type),D=S(K.internalFormat,ct,St,K.normalized,K.colorSpace,R.isXRRenderTarget===!0),Y=Ce(R);n.renderbufferStorageMultisample(n.RENDERBUFFER,Y,D,R.width,R.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Z,n.RENDERBUFFER,H.__webglColorRenderbuffer[Z])}n.bindRenderbuffer(n.RENDERBUFFER,null),R.depthBuffer&&(H.__webglDepthRenderbuffer=n.createRenderbuffer(),Zi(H.__webglDepthRenderbuffer,R,!0)),e.bindFramebuffer(n.FRAMEBUFFER,null)}}if(lt){e.bindTexture(n.TEXTURE_CUBE_MAP,et.__webglTexture),ue(n.TEXTURE_CUBE_MAP,T);for(let Z=0;Z<6;Z++)if(T.mipmaps.length>0)for(let K=0;K<T.mipmaps.length;K++)Ae(H.__webglFramebuffer[Z][K],R,T,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,K);else Ae(H.__webglFramebuffer[Z],R,T,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0);_(T)?b(n.TEXTURE_CUBE_MAP):T.mipmaps.length>0&&n.texParameteri(n.TEXTURE_CUBE_MAP,n.TEXTURE_MAX_LEVEL,T.mipmaps.length-1),e.unbindTexture()}else if(dt){for(let Z=0,K=Q.length;Z<K;Z++){let ct=Q[Z],St=i.get(ct),D=n.TEXTURE_2D;(R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(D=R.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(D,St.__webglTexture),ue(D,ct),Ae(H.__webglFramebuffer,R,ct,n.COLOR_ATTACHMENT0+Z,D,0),_(ct)&&b(D)}e.unbindTexture()}else{let Z=n.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(Z=R.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(Z,et.__webglTexture),ue(Z,T),T.mipmaps.length>0)for(let K=0;K<T.mipmaps.length;K++)Ae(H.__webglFramebuffer[K],R,T,n.COLOR_ATTACHMENT0,Z,K);else Ae(H.__webglFramebuffer,R,T,n.COLOR_ATTACHMENT0,Z,0);_(T)?b(Z):T.mipmaps.length>0&&n.texParameteri(Z,n.TEXTURE_MAX_LEVEL,T.mipmaps.length-1),e.unbindTexture()}R.depthBuffer&&Ei(R)}function U(R){let T=R.textures;for(let H=0,et=T.length;H<et;H++){let Q=T[H];if(_(Q)&&Q.mipmapsAutoUpdate===!0){let lt=M(R),dt=i.get(Q).__webglTexture;e.bindTexture(lt,dt),b(lt),e.unbindTexture()}}}let zi=[];function Re(R){if(R.samples>0){if(ut(R)===!1){let T=R.textures,H=R.width,et=R.height,Q=n.COLOR_BUFFER_BIT,lt=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,dt=i.get(R),Z=T.length>1;if(Z)for(let ct=0;ct<T.length;ct++)e.bindFramebuffer(n.FRAMEBUFFER,dt.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ct,n.RENDERBUFFER,null),e.bindFramebuffer(n.FRAMEBUFFER,dt.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+ct,n.TEXTURE_2D,null,0);e.bindFramebuffer(n.READ_FRAMEBUFFER,dt.__webglMultisampledFramebuffer),R.texture.mipmaps.length>0?e.bindFramebuffer(n.DRAW_FRAMEBUFFER,dt.__webglFramebuffer[0]):e.bindFramebuffer(n.DRAW_FRAMEBUFFER,dt.__webglFramebuffer);for(let ct=0;ct<T.length;ct++){if(R.resolveDepthBuffer&&(R.depthBuffer&&(Q|=n.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&(Q|=n.STENCIL_BUFFER_BIT)),Z){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,dt.__webglColorRenderbuffer[ct]);let St=i.get(T[ct]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,St,0)}n.blitFramebuffer(0,0,H,et,0,0,H,et,Q,n.NEAREST),c===!0&&(zi.length=0,zi.push(n.COLOR_ATTACHMENT0+ct),R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&zi.push(lt),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,zi))}if(e.bindFramebuffer(n.READ_FRAMEBUFFER,null),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),Z)for(let ct=0;ct<T.length;ct++){e.bindFramebuffer(n.FRAMEBUFFER,dt.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ct,n.RENDERBUFFER,dt.__webglColorRenderbuffer[ct]);let St=i.get(T[ct]).__webglTexture;e.bindFramebuffer(n.FRAMEBUFFER,dt.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+ct,n.TEXTURE_2D,St,0)}e.bindFramebuffer(n.DRAW_FRAMEBUFFER,dt.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&c){let T=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[T])}}}function Ce(R){return Math.min(s.maxSamples,R.samples)}function ut(R){let T=i.get(R);return R.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&T.__useRenderToTexture!==!1}function Oe(R){let T=a.render.frame;m.get(R)!==T&&(m.set(R,T),R.update())}function zt(R,T){let H=R.colorSpace,et=R.format,Q=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||H!==ia&&H!==qn&&(re.getTransfer(H)===me?(et!==Gi||Q!==Mi)&&kt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Ft("WebGLTextures: Unsupported texture color space:",H)),T}function qt(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(h.width=R.naturalWidth||R.width,h.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(h.width=R.displayWidth,h.height=R.displayHeight):(h.width=R.width,h.height=R.height),h}this.allocateTextureUnit=Dt,this.resetTextureUnits=j,this.getTextureUnits=ot,this.setTextureUnits=gt,this.setTexture2D=at,this.setTexture2DArray=_t,this.setTexture3D=Et,this.setTextureCube=ht,this.rebindTextures=ki,this.setupRenderTarget=Fi,this.updateRenderTargetMipmap=U,this.updateMultisampleRenderTarget=Re,this.setupDepthRenderbuffer=Ei,this.setupFrameBufferTexture=Ae,this.useMultisampledRTT=ut,this.dispose=z}function rv(n,t){function e(i,s=qn){let r,a=re.getTransfer(s);if(i===Mi)return n.UNSIGNED_BYTE;if(i===gl)return n.UNSIGNED_SHORT_4_4_4_4;if(i===xl)return n.UNSIGNED_SHORT_5_5_5_1;if(i===Nh)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===kh)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===Lh)return n.BYTE;if(i===Dh)return n.SHORT;if(i===Cr)return n.UNSIGNED_SHORT;if(i===ml)return n.INT;if(i===rn)return n.UNSIGNED_INT;if(i===Si)return n.FLOAT;if(i===di)return n.HALF_FLOAT;if(i===Fh)return n.ALPHA;if(i===zh)return n.RGB;if(i===Gi)return n.RGBA;if(i===yn)return n.DEPTH_COMPONENT;if(i===Mn)return n.DEPTH_STENCIL;if(i===yl)return n.RED;if(i===vl)return n.RED_INTEGER;if(i===us)return n.RG;if(i===_l)return n.RG_INTEGER;if(i===bl)return n.RGBA_INTEGER;if(i===Ra||i===Ca||i===Ia||i===Pa)if(a===me)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===Ra)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===Ca)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Ia)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Pa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===Ra)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===Ca)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Ia)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Pa)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Ml||i===Sl||i===wl||i===Tl)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Ml)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Sl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===wl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Tl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===El||i===Al||i===Rl||i===Cl||i===Il||i===La||i===Pl)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(i===El||i===Al)return a===me?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===Rl)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===Cl)return r.COMPRESSED_R11_EAC;if(i===Il)return r.COMPRESSED_SIGNED_R11_EAC;if(i===La)return r.COMPRESSED_RG11_EAC;if(i===Pl)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===Ll||i===Dl||i===Nl||i===kl||i===Fl||i===zl||i===Ul||i===Ol||i===Bl||i===Hl||i===Gl||i===Vl||i===Wl||i===ql)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Ll)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Dl)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Nl)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===kl)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Fl)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===zl)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Ul)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Ol)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Bl)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Hl)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Gl)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Vl)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Wl)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===ql)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Xl||i===$l||i===Yl)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(i===Xl)return a===me?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===$l)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Yl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Zl||i===Jl||i===Da||i===Kl)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(i===Zl)return r.COMPRESSED_RED_RGTC1_EXT;if(i===Jl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Da)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Kl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Fs?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:e}}var av=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,ov=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,ou=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let i=new ma(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,i=new Ee({vertexShader:av,fragmentShader:ov,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Bt(new Ii(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},lu=class extends vn{constructor(t,e){super();let i=this,s=null,r=1,a=null,o="local-floor",c=1,h=null,m=null,x=null,l=null,d=null,u=null,p=typeof XRWebGLBinding<"u",g=new ou,f={},v=e.getContextAttributes(),_=null,b=null,M=[],S=[],y=new Lt,w=null,C=null,A=new yi;A.viewport=new ne;let P=new yi;P.viewport=new ne;let L=[A,P],I=new ll,k=null,z=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function($){let at=M[$];return at===void 0&&(at=new _r,M[$]=at),at.getTargetRaySpace()},this.getControllerGrip=function($){let at=M[$];return at===void 0&&(at=new _r,M[$]=at),at.getGripSpace()},this.getHand=function($){let at=M[$];return at===void 0&&(at=new _r,M[$]=at),at.getHandSpace()};function V($){let at=S.indexOf($.inputSource);if(at===-1)return;let _t=M[at];_t!==void 0&&(_t.update($.inputSource,$.frame,h||a),_t.dispatchEvent({type:$.type,data:$.inputSource}))}function O(){s.removeEventListener("select",V),s.removeEventListener("selectstart",V),s.removeEventListener("selectend",V),s.removeEventListener("squeeze",V),s.removeEventListener("squeezestart",V),s.removeEventListener("squeezeend",V),s.removeEventListener("end",O),s.removeEventListener("inputsourceschange",J);for(let $=0;$<M.length;$++){let at=S[$];at!==null&&(S[$]=null,M[$].disconnect(at))}k=null,z=null,g.reset();for(let $ in f)delete f[$];if(t.setRenderTarget(_),d=null,l=null,x=null,s=null,b=null,Dt.stop(),i.isPresenting=!1,t.setPixelRatio(w),t.setSize(y.width,y.height,!1),C!==null){let $=C.camera;$.fov=C.fov,$.zoom=C.zoom,$.updateProjectionMatrix(),C=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function($){r=$,i.isPresenting===!0&&kt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function($){o=$,i.isPresenting===!0&&kt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return h||a},this.setReferenceSpace=function($){h=$},this.getBaseLayer=function(){return l!==null?l:d},this.getBinding=function(){return x===null&&p&&(x=new XRWebGLBinding(s,e)),x},this.getFrame=function(){return u},this.getSession=function(){return s},this.setSession=async function($){if(s=$,s!==null){if(_=t.getRenderTarget(),s.addEventListener("select",V),s.addEventListener("selectstart",V),s.addEventListener("selectend",V),s.addEventListener("squeeze",V),s.addEventListener("squeezestart",V),s.addEventListener("squeezeend",V),s.addEventListener("end",O),s.addEventListener("inputsourceschange",J),v.xrCompatible!==!0&&await e.makeXRCompatible(),w=t.getPixelRatio(),t.getSize(y),p&&"createProjectionLayer"in XRWebGLBinding.prototype){let _t=null,Et=null,ht=null;v.depth&&(ht=v.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,_t=v.stencil?Mn:yn,Et=v.stencil?Fs:rn);let It={colorFormat:e.RGBA8,depthFormat:ht,scaleFactor:r};x=this.getBinding(),l=x.createProjectionLayer(It),s.updateRenderState({layers:[l]}),t.setPixelRatio(1),t.setSize(l.textureWidth,l.textureHeight,!1),b=new ui(l.textureWidth,l.textureHeight,{format:Gi,type:Mi,depthTexture:new Bn(l.textureWidth,l.textureHeight,Et,void 0,void 0,void 0,void 0,void 0,void 0,_t),stencilBuffer:v.stencil,colorSpace:t.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:l.ignoreDepthValues===!1,resolveStencilBuffer:l.ignoreDepthValues===!1,storeMultisampledDepthBuffer:l.ignoreDepthValues===!1,storeMultisampledStencilBuffer:l.ignoreDepthValues===!1})}else{let _t={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,e,_t),s.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),b=new ui(d.framebufferWidth,d.framebufferHeight,{format:Gi,type:Mi,colorSpace:t.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(c),h=null,a=await s.requestReferenceSpace(o),Dt.setContext(s),Dt.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function J($){for(let at=0;at<$.removed.length;at++){let _t=$.removed[at],Et=S.indexOf(_t);Et>=0&&(S[Et]=null,M[Et].disconnect(_t))}for(let at=0;at<$.added.length;at++){let _t=$.added[at],Et=S.indexOf(_t);if(Et===-1){for(let It=0;It<M.length;It++)if(It>=S.length){S.push(_t),Et=It;break}else if(S[It]===null){S[It]=_t,Et=It;break}if(Et===-1)break}let ht=M[Et];ht&&ht.connect(_t)}}function X($,at){at===null?$.matrixWorld.copy($.matrix):$.matrixWorld.multiplyMatrices(at.matrixWorld,$.matrix),$.matrixWorldInverse.copy($.matrixWorld).invert()}this.updateCamera=function($){if(s===null)return;let at=$.near,_t=$.far;g.texture!==null&&(g.depthNear>0&&(at=g.depthNear),g.depthFar>0&&(_t=g.depthFar)),I.near=P.near=A.near=at,I.far=P.far=A.far=_t,(k!==I.near||z!==I.far)&&(s.updateRenderState({depthNear:I.near,depthFar:I.far}),k=I.near,z=I.far),I.layers.mask=$.layers.mask|6,A.layers.mask=I.layers.mask&-5,P.layers.mask=I.layers.mask&-3;let Et=$.parent,ht=I.cameras;X(I,Et);for(let It=0;It<ht.length;It++)X(ht[It],Et);I.projectionMatrix.copy(A.projectionMatrix),I.projectionMatrixInverse.copy(A.projectionMatrixInverse),C===null&&$.isPerspectiveCamera&&(C={camera:$,fov:$.fov,zoom:$.zoom}),j($,I,Et)};function j($,at,_t){_t===null?$.matrix.copy(at.matrixWorld):($.matrix.copy(_t.matrixWorld),$.matrix.invert(),$.matrix.multiply(at.matrixWorld)),$.matrix.decompose($.position,$.quaternion,$.scale),$.updateMatrixWorld(!0),$.projectionMatrix.copy(at.projectionMatrix),$.projectionMatrixInverse.copy(at.projectionMatrixInverse),$.isPerspectiveCamera&&($.fov=Ho*2*Math.atan(1/$.projectionMatrix.elements[5]),$.zoom=1)}this.getCamera=function(){return I},this.getFoveation=function(){if(!(l===null&&d===null))return c},this.setFoveation=function($){c=$,l!==null&&(l.fixedFoveation=$),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=$)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(I)},this.getCameraTexture=function($){return f[$]};let ot=null;function gt($,at){if(m=at.getViewerPose(h||a),u=at,m!==null){let _t=m.views;d!==null&&(t.setRenderTargetFramebuffer(b,d.framebuffer),t.setRenderTarget(b));let Et=!1;_t.length!==I.cameras.length&&(I.cameras.length=0,Et=!0);for(let Nt=0;Nt<_t.length;Nt++){let ue=_t[Nt],_e=null;if(d!==null)_e=d.getViewport(ue);else{let je=x.getViewSubImage(l,ue);_e=je.viewport,Nt===0&&(t.setRenderTargetTextures(b,je.colorTexture,je.depthStencilTexture),t.setRenderTarget(b))}let Kt=L[Nt];Kt===void 0&&(Kt=new yi,Kt.layers.enable(Nt),Kt.viewport=new ne,L[Nt]=Kt),Kt.matrix.fromArray(ue.transform.matrix),Kt.matrix.decompose(Kt.position,Kt.quaternion,Kt.scale),Kt.projectionMatrix.fromArray(ue.projectionMatrix),Kt.projectionMatrixInverse.copy(Kt.projectionMatrix).invert(),Kt.viewport.set(_e.x,_e.y,_e.width,_e.height),Nt===0&&(I.matrix.copy(Kt.matrix),I.matrix.decompose(I.position,I.quaternion,I.scale)),Et===!0&&I.cameras.push(Kt)}let ht=s.enabledFeatures;if(ht&&ht.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&p){x=i.getBinding();let Nt=x.getDepthInformation(_t[0]);Nt&&Nt.isValid&&Nt.texture&&g.init(Nt,s.renderState)}if(ht&&ht.includes("camera-access")&&p){t.state.unbindTexture(),x=i.getBinding();for(let Nt=0;Nt<_t.length;Nt++){let ue=_t[Nt].camera;if(ue){let _e=f[ue];_e||(_e=new ma,f[ue]=_e);let Kt=x.getCameraImage(ue);_e.sourceTexture=Kt}}}}for(let _t=0;_t<M.length;_t++){let Et=S[_t],ht=M[_t];Et!==null&&ht!==void 0&&ht.update(Et,at,h||a)}ot&&ot($,at),at.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:at}),u=null}let Dt=new Rf;Dt.setAnimationLoop(gt),this.setAnimationLoop=function($){ot=$},this.dispose=function(){}}},lv=new te,Uf=new Gt;Uf.set(-1,0,0,0,1,0,0,0,1);function cv(n,t){function e(g,f){g.matrixAutoUpdate===!0&&g.updateMatrix(),f.value.copy(g.matrix)}function i(g,f){f.color.getRGB(g.fogColor.value,Vh(n)),f.isFog?(g.fogNear.value=f.near,g.fogFar.value=f.far):f.isFogExp2&&(g.fogDensity.value=f.density)}function s(g,f,v,_,b){f.isNodeMaterial?f.uniformsNeedUpdate=!1:f.isMeshBasicMaterial?r(g,f):f.isMeshLambertMaterial?(r(g,f),f.envMap&&(g.envMapIntensity.value=f.envMapIntensity)):f.isMeshToonMaterial?(r(g,f),x(g,f)):f.isMeshPhongMaterial?(r(g,f),m(g,f),f.envMap&&(g.envMapIntensity.value=f.envMapIntensity)):f.isMeshStandardMaterial?(r(g,f),l(g,f),f.isMeshPhysicalMaterial&&d(g,f,b)):f.isMeshMatcapMaterial?(r(g,f),u(g,f)):f.isMeshDepthMaterial?r(g,f):f.isMeshDistanceMaterial?(r(g,f),p(g,f)):f.isMeshNormalMaterial?r(g,f):f.isLineBasicMaterial?(a(g,f),f.isLineDashedMaterial&&o(g,f)):f.isPointsMaterial?c(g,f,v,_):f.isSpriteMaterial?h(g,f):f.isShadowMaterial?(g.color.value.copy(f.color),g.opacity.value=f.opacity):f.isShaderMaterial&&(f.uniformsNeedUpdate=!1)}function r(g,f){g.opacity.value=f.opacity,f.color&&g.diffuse.value.copy(f.color),f.emissive&&g.emissive.value.copy(f.emissive).multiplyScalar(f.emissiveIntensity),f.map&&(g.map.value=f.map,e(f.map,g.mapTransform)),f.alphaMap&&(g.alphaMap.value=f.alphaMap,e(f.alphaMap,g.alphaMapTransform)),f.bumpMap&&(g.bumpMap.value=f.bumpMap,e(f.bumpMap,g.bumpMapTransform),g.bumpScale.value=f.bumpScale,f.side===ei&&(g.bumpScale.value*=-1)),f.normalMap&&(g.normalMap.value=f.normalMap,e(f.normalMap,g.normalMapTransform),g.normalScale.value.copy(f.normalScale),f.side===ei&&g.normalScale.value.negate()),f.displacementMap&&(g.displacementMap.value=f.displacementMap,e(f.displacementMap,g.displacementMapTransform),g.displacementScale.value=f.displacementScale,g.displacementBias.value=f.displacementBias),f.emissiveMap&&(g.emissiveMap.value=f.emissiveMap,e(f.emissiveMap,g.emissiveMapTransform)),f.specularMap&&(g.specularMap.value=f.specularMap,e(f.specularMap,g.specularMapTransform)),f.alphaTest>0&&(g.alphaTest.value=f.alphaTest);let v=t.get(f),_=v.envMap,b=v.envMapRotation;_&&(g.envMap.value=_,g.envMapRotation.value.setFromMatrix4(lv.makeRotationFromEuler(b)).transpose(),_.isCubeTexture&&_.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(Uf),g.reflectivity.value=f.reflectivity,g.ior.value=f.ior,g.refractionRatio.value=f.refractionRatio),f.lightMap&&(g.lightMap.value=f.lightMap,g.lightMapIntensity.value=f.lightMapIntensity,e(f.lightMap,g.lightMapTransform)),f.aoMap&&(g.aoMap.value=f.aoMap,g.aoMapIntensity.value=f.aoMapIntensity,e(f.aoMap,g.aoMapTransform))}function a(g,f){g.diffuse.value.copy(f.color),g.opacity.value=f.opacity,f.map&&(g.map.value=f.map,e(f.map,g.mapTransform))}function o(g,f){g.dashSize.value=f.dashSize,g.totalSize.value=f.dashSize+f.gapSize,g.scale.value=f.scale}function c(g,f,v,_){g.diffuse.value.copy(f.color),g.opacity.value=f.opacity,g.size.value=f.size*v,g.scale.value=_*.5,f.map&&(g.map.value=f.map,e(f.map,g.uvTransform)),f.alphaMap&&(g.alphaMap.value=f.alphaMap,e(f.alphaMap,g.alphaMapTransform)),f.alphaTest>0&&(g.alphaTest.value=f.alphaTest)}function h(g,f){g.diffuse.value.copy(f.color),g.opacity.value=f.opacity,g.rotation.value=f.rotation,f.map&&(g.map.value=f.map,e(f.map,g.mapTransform)),f.alphaMap&&(g.alphaMap.value=f.alphaMap,e(f.alphaMap,g.alphaMapTransform)),f.alphaTest>0&&(g.alphaTest.value=f.alphaTest)}function m(g,f){g.specular.value.copy(f.specular),g.shininess.value=Math.max(f.shininess,1e-4)}function x(g,f){f.gradientMap&&(g.gradientMap.value=f.gradientMap)}function l(g,f){g.metalness.value=f.metalness,f.metalnessMap&&(g.metalnessMap.value=f.metalnessMap,e(f.metalnessMap,g.metalnessMapTransform)),g.roughness.value=f.roughness,f.roughnessMap&&(g.roughnessMap.value=f.roughnessMap,e(f.roughnessMap,g.roughnessMapTransform)),f.envMap&&(g.envMapIntensity.value=f.envMapIntensity)}function d(g,f,v){g.ior.value=f.ior,f.diffuseRoughness>0&&(g.diffuseRoughness.value=f.diffuseRoughness,f.diffuseRoughnessMap&&(g.diffuseRoughnessMap.value=f.diffuseRoughnessMap,e(f.diffuseRoughnessMap,g.diffuseRoughnessMapTransform))),f.sheen>0&&(g.sheenColor.value.copy(f.sheenColor).multiplyScalar(f.sheen),g.sheenRoughness.value=f.sheenRoughness,f.sheenColorMap&&(g.sheenColorMap.value=f.sheenColorMap,e(f.sheenColorMap,g.sheenColorMapTransform)),f.sheenRoughnessMap&&(g.sheenRoughnessMap.value=f.sheenRoughnessMap,e(f.sheenRoughnessMap,g.sheenRoughnessMapTransform))),f.clearcoat>0&&(g.clearcoat.value=f.clearcoat,g.clearcoatRoughness.value=f.clearcoatRoughness,f.clearcoatMap&&(g.clearcoatMap.value=f.clearcoatMap,e(f.clearcoatMap,g.clearcoatMapTransform)),f.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=f.clearcoatRoughnessMap,e(f.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),f.clearcoatNormalMap&&(g.clearcoatNormalMap.value=f.clearcoatNormalMap,e(f.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(f.clearcoatNormalScale),f.side===ei&&g.clearcoatNormalScale.value.negate())),f.dispersion>0&&(g.dispersion.value=f.dispersion),f.retroreflectivity>0&&(g.retroreflectivity.value=f.retroreflectivity),f.iridescence>0&&(g.iridescence.value=f.iridescence,g.iridescenceIOR.value=f.iridescenceIOR,g.iridescenceThicknessMinimum.value=f.iridescenceThicknessMinimum,g.iridescenceThicknessMaximum.value=f.iridescenceThicknessMaximum,f.iridescenceMap&&(g.iridescenceMap.value=f.iridescenceMap,e(f.iridescenceMap,g.iridescenceMapTransform)),f.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=f.iridescenceThicknessMap,e(f.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),f.transmission>0&&(g.transmission.value=f.transmission,g.transmissionSamplerMap.value=v.texture,g.transmissionSamplerSize.value.set(v.width,v.height),f.transmissionMap&&(g.transmissionMap.value=f.transmissionMap,e(f.transmissionMap,g.transmissionMapTransform)),g.thickness.value=f.thickness,f.thicknessMap&&(g.thicknessMap.value=f.thicknessMap,e(f.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=f.attenuationDistance,g.attenuationColor.value.copy(f.attenuationColor)),f.anisotropy>0&&(g.anisotropyVector.value.set(f.anisotropy*Math.cos(f.anisotropyRotation),f.anisotropy*Math.sin(f.anisotropyRotation)),f.anisotropyMap&&(g.anisotropyMap.value=f.anisotropyMap,e(f.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=f.specularIntensity,g.specularColor.value.copy(f.specularColor),f.specularColorMap&&(g.specularColorMap.value=f.specularColorMap,e(f.specularColorMap,g.specularColorMapTransform)),f.specularIntensityMap&&(g.specularIntensityMap.value=f.specularIntensityMap,e(f.specularIntensityMap,g.specularIntensityMapTransform))}function u(g,f){f.matcap&&(g.matcap.value=f.matcap)}function p(g,f){let v=t.get(f).light;g.referencePosition.value.setFromMatrixPosition(v.matrixWorld),g.nearDistance.value=v.shadow.camera.near,g.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function hv(n,t,e,i){let s={},r={};function a(v,_){let b=_.program;i.uniformBlockBinding(v,b,s[v.id])}function o(v,_){let b=s[v.id];b===void 0&&(u(v),b=c(v),s[v.id]=b,v.addEventListener("dispose",g));let M=_.program;i.updateUBOMapping(v,M);let S=t.render.frame;r[v.id]!==S&&(h(v),r[v.id]=S)}function c(v){let _=n.createBuffer(),b=v.__size,M=v.usage;return n.bindBuffer(n.UNIFORM_BUFFER,_),n.bufferData(n.UNIFORM_BUFFER,b,M),n.bindBuffer(n.UNIFORM_BUFFER,null),_}function h(v){let _=s[v.id],b=v.uniforms,M=v.__cache;n.bindBuffer(n.UNIFORM_BUFFER,_);for(let S=0,y=b.length;S<y;S++){let w=b[S];if(Array.isArray(w))for(let C=0,A=w.length;C<A;C++)m(w[C],S,C,M);else m(w,S,0,M)}n.bindBuffer(n.UNIFORM_BUFFER,null)}function m(v,_,b,M){if(l(v,_,b,M)===!0){let S=v.__offset,y=v.value;if(Array.isArray(y)){let w=0;for(let C=0;C<y.length;C++){let A=y[C],P=p(A,!0);x(A,v.__data,w),w+=P.storage/Float32Array.BYTES_PER_ELEMENT}}else x(y,v.__data,0);n.bufferSubData(n.UNIFORM_BUFFER,S,v.__data)}}function x(v,_,b){typeof v=="number"||typeof v=="boolean"?_[b]=v:v.isMatrix3?(_[b]=v.elements[0],_[b+1]=v.elements[1],_[b+2]=v.elements[2],_[b+3]=0,_[b+4]=v.elements[3],_[b+5]=v.elements[4],_[b+6]=v.elements[5],_[b+7]=0,_[b+8]=v.elements[6],_[b+9]=v.elements[7],_[b+10]=v.elements[8],_[b+11]=0):ArrayBuffer.isView(v)?_.set(v.subarray(0,_.length-b),b):v.toArray(_,b)}function l(v,_,b,M){let S=v.value,y=_+"_"+b;if(Array.isArray(S)){M[y]===void 0&&(M[y]=[]);let w=M[y],C=!1;for(let A=0;A<S.length;A++)d(S[A],w,A)===!0&&(C=!0);return C}return d(S,M,y)}function d(v,_,b){if(_[b]===void 0)return typeof v=="number"||typeof v=="boolean"?_[b]=v:ArrayBuffer.isView(v)?_[b]=v.slice():_[b]=v.clone(),!0;{let M=_[b];if(typeof v=="number"||typeof v=="boolean"){if(M!==v)return _[b]=v,!0}else{if(ArrayBuffer.isView(v))return!0;if(M.equals(v)===!1)return M.copy(v),!0}}return!1}function u(v){let _=v.uniforms,b=0,M=16;for(let y=0,w=_.length;y<w;y++){let C=Array.isArray(_[y])?_[y]:[_[y]];for(let A=0,P=C.length;A<P;A++){let L=C[A],I=Array.isArray(L.value)?L.value:[L.value],k=Array.isArray(_[y])||Array.isArray(L.value),z=b;for(let O=0,J=I.length;O<J;O++){let X=I[O],j=p(X,k),ot=b%M,gt=ot%j.boundary,Dt=ot+gt;b+=gt,Dt!==0&&M-Dt<j.storage&&(b+=M-Dt),O===0&&(z=b),b+=j.storage}let V=L.type==="int"?Int32Array:L.type==="uint"?Uint32Array:Float32Array;L.__data=new V((b-z)/Float32Array.BYTES_PER_ELEMENT),L.__offset=z}}let S=b%M;return S>0&&(b+=M-S),v.__size=b,v.__cache={},this}function p(v,_){let b={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(b.boundary=4,b.storage=4):v.isVector2?(b.boundary=8,b.storage=8):v.isVector3||v.isColor?(b.boundary=16,b.storage=12):v.isVector4?(b.boundary=16,b.storage=16):v.isMatrix3?(b.boundary=16,b.storage=48):v.isMatrix4?(b.boundary=16,b.storage=64):v.isTexture?kt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(v)?(b.boundary=16,b.storage=v.byteLength):kt("WebGLRenderer: Unsupported uniform value type.",v),_===!0&&(b.boundary=16,b.storage=Math.ceil(b.storage/16)*16),b}function g(v){let _=v.target;_.removeEventListener("dispose",g),n.deleteBuffer(s[_.id]),delete s[_.id],delete r[_.id]}function f(){for(let v in s)n.deleteBuffer(s[v]);s={},r={}}return{bind:a,update:o,dispose:f}}var uv=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Sn=null;function dv(){return Sn===null&&(Sn=new ss(uv,16,16,us,di),Sn.name="DFG_LUT",Sn.minFilter=ti,Sn.magFilter=ti,Sn.wrapS=gn,Sn.wrapT=gn,Sn.generateMipmaps=!1,Sn.needsUpdate=!0),Sn}var ac=class{constructor(t={}){let{canvas:e=Zd(),context:i=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:h=!1,powerPreference:m="default",failIfMajorPerformanceCaveat:x=!1,reversedDepthBuffer:l=!1,outputBufferType:d=Mi}=t;this.isWebGLRenderer=!0;let u;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");u=i.getContextAttributes().alpha}else u=a;let p=d,g=new Set([bl,_l,vl]),f=new Set([Mi,rn,Cr,Fs,gl,xl]),v=new Uint32Array(4),_=new Int32Array(4),b={textures:[],min:[],max:[],resolution:[],intensity:[]},M=null,S=null,y=[],w=[],C=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Hi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let A=this,P=!1,L=null,I=null,k=null,z=null;this._outputColorSpace=He;let V=0,O=0,J=null,X=-1,j=null,ot=new ne,gt=new ne,Dt=null,$=new Mt(0),at=0,_t=e.width,Et=e.height,ht=1,It=null,ve=null,Nt=new ne(0,0,_t,Et),ue=new ne(0,0,_t,Et),_e=!1,Kt=new rs,je=new qo,De=!1,Ni=!1,Ae=new te,Zi=new B,Qe=new ne,Ei={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ki=!1;function Fi(){return J===null?ht:1}let U=i;function zi(E,F){return e.getContext(E,F)}let Re,Ce,ut,Oe,zt,qt,R,T,H,et,Q,lt,dt,Z,K,ct,St,D,Y,it,rt,mt,xt;try{let E={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:h,powerPreference:m,failIfMajorPerformanceCaveat:x};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"188"}`),e.addEventListener("webglcontextlost",Zt,!1),e.addEventListener("webglcontextrestored",Ct,!1),e.addEventListener("webglcontextcreationerror",yt,!1),U===null){let F="webgl2";if(U=zi(F,E),U===null)throw zi(F)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Ut()}catch(E){throw e.removeEventListener("webglcontextlost",Zt,!1),e.removeEventListener("webglcontextrestored",Ct,!1),e.removeEventListener("webglcontextcreationerror",yt,!1),Ft("WebGLRenderer: "+E.message),E}function Ut(){Re=new Sx(U),Re.init(),rt=new rv(U,Re),Ce=new dx(U,Re,t,rt),ut=new nv(U,Re),Ce.reversedDepthBuffer&&l&&ut.buffers.depth.setReversed(!0),I=U.createFramebuffer(),k=U.createFramebuffer(),z=U.createFramebuffer(),Oe=new Ex(U),zt=new Vy,qt=new sv(U,Re,ut,zt,Ce,rt,Oe),R=new Mx(A),T=new Tm(U),mt=new hx(U,T),H=new wx(U,T,Oe,mt),et=new Rx(U,H,T,mt,Oe),D=new Ax(U,Ce,qt),K=new fx(zt),Q=new Gy(A,R,Re,Ce,mt,K),lt=new cv(A,zt),dt=new qy,Z=new Ky(Re),St=new cx(A,R,ut,et,u,c),ct=new iv(A,et,Ce),xt=new hv(U,Oe,Ce,ut),Y=new ux(U,Re,Oe),it=new Tx(U,Re,Oe),Oe.programs=Q.programs,A.capabilities=Ce,A.extensions=Re,A.properties=zt,A.renderLists=dt,A.shadowMap=ct,A.state=ut,A.info=Oe}p!==Mi&&(C=new Ix(p,e.width,e.height,o,s,r));let nt=new lu(A,U);this.xr=nt,this.getContext=function(){return U},this.getContextAttributes=function(){return U.getContextAttributes()},this.forceContextLoss=function(){let E=Re.get("WEBGL_lose_context");E&&E.loseContext()},this.forceContextRestore=function(){let E=Re.get("WEBGL_lose_context");E&&E.restoreContext()},this.getPixelRatio=function(){return ht},this.setPixelRatio=function(E){E===void 0||E===ht||(ht=E,this.setSize(_t,Et,!1))},this.getSize=function(E){return E.set(_t,Et)},this.setSize=function(E,F,q=!0){if(nt.isPresenting){kt("WebGLRenderer: Can't change size while VR device is presenting.");return}_t=E,Et=F,e.width=Math.floor(E*ht),e.height=Math.floor(F*ht),q===!0&&(e.style.width=E+"px",e.style.height=F+"px"),C!==null&&C.setSize(e.width,e.height),this.setViewport(0,0,E,F)},this.getDrawingBufferSize=function(E){return E.set(_t*ht,Et*ht).floor()},this.setDrawingBufferSize=function(E,F,q){_t=E,Et=F,ht=q,e.width=Math.floor(E*q),e.height=Math.floor(F*q),C!==null&&C.setSize(e.width,e.height),this.setViewport(0,0,E,F)},this.setEffects=function(E){if(p===Mi){Ft("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(E){for(let F=0;F<E.length;F++)if(E[F].isOutputPass===!0){kt("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}C.setEffects(E||[])},this.getCurrentViewport=function(E){return E.copy(ot)},this.getViewport=function(E){return E.copy(Nt)},this.setViewport=function(E,F,q,G){E.isVector4?Nt.set(E.x,E.y,E.z,E.w):Nt.set(E,F,q,G),ut.viewport(ot.copy(Nt).multiplyScalar(Fi()).round())},this.getScissor=function(E){return E.copy(ue)},this.setScissor=function(E,F,q,G){E.isVector4?ue.set(E.x,E.y,E.z,E.w):ue.set(E,F,q,G),ut.scissor(gt.copy(ue).multiplyScalar(Fi()).round())},this.getScissorTest=function(){return _e},this.setScissorTest=function(E){ut.setScissorTest(_e=E)},this.setOpaqueSort=function(E){It=E},this.setTransparentSort=function(E){ve=E},this.getClearColor=function(E){return E.copy(St.getClearColor())},this.setClearColor=function(){St.setClearColor(...arguments)},this.getClearAlpha=function(){return St.getClearAlpha()},this.setClearAlpha=function(){St.setClearAlpha(...arguments)},this.clear=function(E=!0,F=!0,q=!0){let G=0;if(E){let W=!1;if(J!==null){let ft=J.texture.format;W=g.has(ft)}if(W){let ft=J.texture.type,wt=f.has(ft),pt=St.getClearColor(),bt=St.getClearAlpha(),Pt=pt.r,Ot=pt.g,se=pt.b;wt?(v[0]=Pt,v[1]=Ot,v[2]=se,v[3]=bt,U.clearBufferuiv(U.COLOR,0,v)):(_[0]=Pt,_[1]=Ot,_[2]=se,_[3]=bt,U.clearBufferiv(U.COLOR,0,_))}else G|=U.COLOR_BUFFER_BIT}F&&(G|=U.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),q&&(G|=U.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),G!==0&&U.clear(G)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(E){E.setRenderer(this),L=E},this.dispose=function(){e.removeEventListener("webglcontextlost",Zt,!1),e.removeEventListener("webglcontextrestored",Ct,!1),e.removeEventListener("webglcontextcreationerror",yt,!1),C!==null&&C.dispose(),St.dispose(),dt.dispose(),Z.dispose(),qt.dispose(),zt.dispose(),R.dispose(),et.dispose(),H.dispose(),mt.dispose(),xt.dispose(),Q.dispose(),nt.dispose(),nt.removeEventListener("sessionstart",Au),nt.removeEventListener("sessionend",Ru),bs.stop()};function Zt(E){E.preventDefault(),ra("WebGLRenderer: Context Lost."),P=!0}function Ct(){ra("WebGLRenderer: Context Restored."),P=!1;let E=Oe.autoReset,F=ct.enabled,q=ct.autoUpdate,G=ct.needsUpdate,W=ct.type;Ut(),Oe.autoReset=E,ct.enabled=F,ct.autoUpdate=q,ct.needsUpdate=G,ct.type=W}function yt(E){Ft("WebGLRenderer: A WebGL context could not be created. Reason: ",E.statusMessage)}function jt(E){let F=E.target;F.removeEventListener("dispose",jt),Fe(F)}function Fe(E){Ji(E),zt.remove(E)}function Ji(E){let F=zt.get(E).programs;F!==void 0&&(F.forEach(function(q){Q.releaseProgram(q)}),(E.isShaderMaterial||E.isNodeMaterial)&&Q.releaseShaderCache(E))}this.renderBufferDirect=function(E,F,q,G,W,ft){F===null&&(F=Ei);let wt=W.isMesh&&W.matrixWorld.determinantAffine()<0,pt=Fp(E,F,q,G,W);ut.setMaterial(G,wt);let bt=q.index,Pt=1;if(G.wireframe===!0){if(bt=H.getWireframeAttribute(q),bt===void 0)return;Pt=2}let Ot=q.drawRange,se=q.attributes.position,At=Ot.start*Pt,ie=(Ot.start+Ot.count)*Pt;ft!==null&&(At=Math.max(At,ft.start*Pt),ie=Math.min(ie,(ft.start+ft.count)*Pt)),bt!==null?(At=Math.max(At,0),ie=Math.min(ie,bt.count)):se!=null&&(At=Math.max(At,0),ie=Math.min(ie,se.count));let Ne=ie-At;if(Ne<0||Ne===1/0)return;mt.setup(W,G,pt,q,bt);let Se,be=Y;if(bt!==null&&(Se=T.get(bt),be=it,be.setIndex(Se)),W.isMesh)G.wireframe===!0?(ut.setLineWidth(G.wireframeLinewidth*Fi()),be.setMode(U.LINES)):be.setMode(U.TRIANGLES);else if(W.isLine){let oi=G.linewidth;oi===void 0&&(oi=1),ut.setLineWidth(oi*Fi()),W.isLineSegments?be.setMode(U.LINES):W.isLineLoop?be.setMode(U.LINE_LOOP):be.setMode(U.LINE_STRIP)}else W.isPoints?be.setMode(U.POINTS):W.isSprite&&be.setMode(U.TRIANGLES);if(W.isBatchedMesh)if(Re.get("WEBGL_multi_draw"))be.renderMultiDraw(W._multiDrawStarts,W._multiDrawCounts,W._multiDrawCount);else{let oi=W._multiDrawStarts,Tt=W._multiDrawCounts,gi=W._multiDrawCount,fe=bt?T.get(bt).bytesPerElement:1,Ms=zt.get(G).currentProgram.getUniforms();for(let li=0;li<gi;li++)Ms.setValue(U,"_gl_DrawID",li),be.render(oi[li]/fe,Tt[li])}else if(W.isInstancedMesh)be.renderInstances(At,Ne,W.count);else if(q.isInstancedBufferGeometry){let oi=q._maxInstanceCount!==void 0?q._maxInstanceCount:1/0,Tt=Math.min(q.instanceCount,oi);be.renderInstances(At,Ne,Tt)}else be.render(At,Ne)};function Eu(E,F,q,G){L!==null&&E.isNodeMaterial&&L.setObject(G,E),De===!0&&K.setState(E,q,!1),E.transparent===!0&&E.side===Ye&&E.forceSinglePass===!1?(E.side=ei,E.needsUpdate=!0,Vr(E,F,G),E.side=bn,E.needsUpdate=!0,Vr(E,F,G),E.side=Ye):Vr(E,F,G)}this.compile=function(E,F,q=null){q===null&&(q=E),L!==null&&L.renderStart(E,F,q),S=Z.get(q),S.init(F),w.push(S),q.traverseVisible(function(W){W.isLight&&W.layers.test(F.layers)&&(S.pushLight(W),W.castShadow&&S.pushShadow(W))}),E!==q&&E.traverseVisible(function(W){W.isLight&&W.layers.test(F.layers)&&(S.pushLight(W),W.castShadow&&S.pushShadow(W))}),S.setupLights(),L!==null&&L.updateLights(S.state.lightsArray),Ni=this.localClippingEnabled,De=K.init(this.clippingPlanes,Ni),De===!0&&K.setGlobalState(this.clippingPlanes,F),L!==null&&ct.render(S.state.shadowsArray,q,F);let G=new Set;return E.traverse(function(W){if(!(W.isMesh||W.isPoints||W.isLine||W.isSprite))return;let ft=W.material;if(ft)if(Array.isArray(ft))for(let wt=0;wt<ft.length;wt++){let pt=ft[wt];Eu(pt,q,F,W),G.add(pt)}else Eu(ft,q,F,W),G.add(ft)}),S=w.pop(),L!==null&&L.renderEnd(),G},this.compileAsync=function(E,F,q=null){let G=this.compile(E,F,q);return new Promise(W=>{function ft(){if(G.forEach(function(wt){let bt=zt.get(wt).currentProgram;(bt===void 0||bt.isReady())&&G.delete(wt)}),G.size===0){W(E);return}setTimeout(ft,10)}Re.get("KHR_parallel_shader_compile")!==null?ft():setTimeout(ft,10)})};let Fc=null;function Np(E){Fc&&Fc(E)}function Au(){bs.stop()}function Ru(){bs.start()}let bs=new Rf;bs.setAnimationLoop(Np),typeof self<"u"&&bs.setContext(self),this.setAnimationLoop=function(E){Fc=E,nt.setAnimationLoop(E),E===null?bs.stop():bs.start()},nt.addEventListener("sessionstart",Au),nt.addEventListener("sessionend",Ru),this.render=function(E,F){if(F!==void 0&&F.isCamera!==!0){Ft("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(P===!0)return;L!==null&&L.renderStart(E,F);let q=nt.enabled===!0&&nt.isPresenting===!0,G=C!==null&&(J===null||q)&&C.begin(A,J);if(E.matrixWorldAutoUpdate===!0&&E.updateMatrixWorld(),F.parent===null&&F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),nt.enabled===!0&&nt.isPresenting===!0&&(C===null||C.isCompositing()===!1)&&(nt.cameraAutoUpdate===!0&&nt.updateCamera(F),F=nt.getCamera()),E.isScene===!0&&E.onBeforeRender(A,E,F,J),S=Z.get(E,w.length),S.init(F),S.state.textureUnits=qt.getTextureUnits(),w.push(S),Ae.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),F.isArrayCamera?je.setFromArrayCamera(F):Kt.setFromProjectionMatrix(Ae,Oi,F.reversedDepth),Ni=this.localClippingEnabled,De=K.init(this.clippingPlanes,Ni),M=dt.get(E,y.length),M.init(),y.push(M),this.info.render.frame++,nt.enabled===!0&&nt.isPresenting===!0){let wt=A.xr.getDepthSensingMesh();wt!==null&&zc(wt,F,-1/0,A.sortObjects)}zc(E,F,0,A.sortObjects),M.finish(),L!==null&&L.updateLights(S.state.lightsArray),A.sortObjects===!0&&M.sort(It,ve),ki=nt.enabled===!1||nt.isPresenting===!1||nt.hasDepthSensing()===!1,ki&&St.addToRenderList(M,E),this.info.autoReset===!0&&this.info.reset(),De===!0&&K.beginShadows();let W=S.state.shadowsArray;if(ct.render(W,E,F),De===!0&&K.endShadows(),(G&&C.hasRenderPass())===!1){let wt=M.opaque,pt=M.transmissive;if(S.setupLights(),F.isArrayCamera){let bt=F.cameras;if(pt.length>0)for(let Pt=0,Ot=bt.length;Pt<Ot;Pt++){let se=bt[Pt];Iu(wt,pt,E,se)}ki&&St.render(E);for(let Pt=0,Ot=bt.length;Pt<Ot;Pt++){let se=bt[Pt];Cu(M,E,se,se.viewport)}}else pt.length>0&&Iu(wt,pt,E,F),ki&&St.render(E),Cu(M,E,F)}J!==null&&O===0&&(qt.updateMultisampleRenderTarget(J),qt.updateRenderTargetMipmap(J)),G&&C.end(A),E.isScene===!0&&E.onAfterRender(A,E,F),mt.resetDefaultState(),X=-1,j=null,w.pop(),w.length>0?(S=w[w.length-1],qt.setTextureUnits(S.state.textureUnits),De===!0&&K.setGlobalState(A.clippingPlanes,S.state.camera)):S=null,y.pop(),y.length>0?M=y[y.length-1]:M=null,L!==null&&L.renderEnd()};function zc(E,F,q,G){if(E.visible===!1)return;if(E.layers.test(F.layers)){if(E.isGroup)q=E.renderOrder;else if(E.isLOD)E.autoUpdate===!0&&E.update(F);else if(E.isLight)S.pushLight(E),E.castShadow&&S.pushShadow(E);else if(E.isSprite){let wt=F.isArrayCamera?je:Kt;if(!E.frustumCulled||E.intersectsFrustum(wt)){G&&Qe.setFromMatrixPosition(E.matrixWorld).applyMatrix4(Ae);let pt=et.update(E),bt=E.material;bt.visible&&M.push(E,pt,bt,q,Qe.z,null,F)}}else if(E.isMesh||E.isLine||E.isPoints){let wt=F.isArrayCamera?je:Kt;if(!E.frustumCulled||E.intersectsFrustum(wt)){let pt=et.update(E),bt=E.material;if(G&&(E.boundingSphere!==void 0?(E.boundingSphere===null&&E.computeBoundingSphere(),Qe.copy(E.boundingSphere.center)):(pt.boundingSphere===null&&pt.computeBoundingSphere(),Qe.copy(pt.boundingSphere.center)),Qe.applyMatrix4(E.matrixWorld).applyMatrix4(Ae)),Array.isArray(bt)){let Pt=pt.groups;for(let Ot=0,se=Pt.length;Ot<se;Ot++){let At=Pt[Ot],ie=bt[At.materialIndex];ie&&ie.visible&&M.push(E,pt,ie,q,Qe.z,At,F)}}else bt.visible&&M.push(E,pt,bt,q,Qe.z,null,F)}}}let ft=E.children;for(let wt=0,pt=ft.length;wt<pt;wt++)zc(ft[wt],F,q,G)}function Cu(E,F,q,G){let{opaque:W,transmissive:ft,transparent:wt}=E;S.setupLightsView(q),De===!0&&K.setGlobalState(A.clippingPlanes,q),G&&ut.viewport(ot.copy(G)),W.length>0&&Ka(W,F,q),ft.length>0&&Ka(ft,F,q),wt.length>0&&Ka(wt,F,q),ut.buffers.depth.setTest(!0),ut.buffers.depth.setMask(!0),ut.buffers.color.setMask(!0),ut.setPolygonOffset(!1)}function Iu(E,F,q,G){if((q.isScene===!0?q.overrideMaterial:null)!==null)return;if(S.state.transmissionRenderTarget[G.id]===void 0){let At=Re.has("EXT_color_buffer_half_float")||Re.has("EXT_color_buffer_float");S.state.transmissionRenderTarget[G.id]=new ui(1,1,{generateMipmaps:!0,type:At?di:Mi,minFilter:Wn,samples:Math.max(4,Ce.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:re.workingColorSpace})}let ft=S.state.transmissionRenderTarget[G.id],wt=G.viewport||ot;ft.setSize(wt.z*A.transmissionResolutionScale,wt.w*A.transmissionResolutionScale);let pt=A.getRenderTarget(),bt=A.getActiveCubeFace(),Pt=A.getActiveMipmapLevel();A.setRenderTarget(ft),A.getClearColor($),at=A.getClearAlpha(),at<1&&A.setClearColor(16777215,.5),A.clear(),ki&&St.render(q);let Ot=A.toneMapping;A.toneMapping=Hi;let se=G.viewport;if(G.viewport!==void 0&&(G.viewport=void 0),S.setupLightsView(G),De===!0&&K.setGlobalState(A.clippingPlanes,G),Ka(E,q,G),qt.updateMultisampleRenderTarget(ft),qt.updateRenderTargetMipmap(ft),Re.has("WEBGL_multisampled_render_to_texture")===!1){let At=!1;for(let ie=0,Ne=F.length;ie<Ne;ie++){let Se=F[ie],{object:be,geometry:oi,material:Tt,group:gi}=Se;if(Tt.side===Ye&&be.layers.test(G.layers)){let fe=Tt.side;Tt.side=ei,Tt.needsUpdate=!0,Pu(be,q,G,oi,Tt,gi),Tt.side=fe,Tt.needsUpdate=!0,At=!0}}At===!0&&(qt.updateMultisampleRenderTarget(ft),qt.updateRenderTargetMipmap(ft))}A.setRenderTarget(pt,bt,Pt),A.setClearColor($,at),se!==void 0&&(G.viewport=se),A.toneMapping=Ot}function Ka(E,F,q){let G=F.isScene===!0?F.overrideMaterial:null;for(let W=0,ft=E.length;W<ft;W++){let wt=E[W],{object:pt,geometry:bt,group:Pt}=wt,Ot=wt.material;Ot.allowOverride===!0&&G!==null&&(Ot=G),pt.layers.test(q.layers)&&Pu(pt,F,q,bt,Ot,Pt)}}function Pu(E,F,q,G,W,ft){L!==null&&W.isNodeMaterial&&L.setObject(E,W),E.onBeforeRender(A,F,q,G,W,ft),E.modelViewMatrix.multiplyMatrices(q.matrixWorldInverse,E.matrixWorld),E.normalMatrix.getNormalMatrix(E.modelViewMatrix),W.onBeforeRender(A,F,q,G,E,ft),W.transparent===!0&&W.side===Ye&&W.forceSinglePass===!1?(W.side=ei,W.needsUpdate=!0,A.renderBufferDirect(q,F,G,W,E,ft),W.side=bn,W.needsUpdate=!0,A.renderBufferDirect(q,F,G,W,E,ft),W.side=Ye):A.renderBufferDirect(q,F,G,W,E,ft),E.onAfterRender(A,F,q,G,W,ft)}function Lu(E){let F=0;for(let q of E)q.texture!==null&&F++;return F}function Vr(E,F,q){F.isScene!==!0&&(F=Ei);let G=zt.get(E),W=S.state.lights,ft=S.state.shadowsArray,wt=W.state.version,pt=Q.getParameters(E,W.state,ft,F,q,S.state.lightProbeGridArray),bt=Q.getProgramCacheKey(pt),Pt=G.programs;G.environment=E.isMeshStandardMaterial||E.isMeshLambertMaterial||E.isMeshPhongMaterial?F.environment:null,G.fog=F.fog;let Ot=E.isMeshStandardMaterial||E.isMeshLambertMaterial&&!E.envMap||E.isMeshPhongMaterial&&!E.envMap;G.envMap=R.get(E.envMap||G.environment,Ot),G.envMapRotation=G.environment!==null&&E.envMap===null?F.environmentRotation:E.envMapRotation,Pt===void 0&&(E.addEventListener("dispose",jt),Pt=new Map,G.programs=Pt,G.programVariants=new Map);let se=Pt.get(bt);if(se!==void 0){if(G.currentProgram===se&&G.lightsStateVersion===wt)return Nu(E,pt),se}else pt.uniforms=Q.getUniforms(E),L!==null&&E.isNodeMaterial&&L.build(E,q,pt),E.onBeforeCompile(pt,A),se=Q.acquireProgram(pt,bt),Pt.set(bt,se),G.uniforms=pt.uniforms;let At=G.uniforms;return(!E.isShaderMaterial&&!E.isRawShaderMaterial||E.clipping===!0)&&(At.clippingPlanes=K.uniform),Nu(E,pt),G.needsLights=Up(E),G.lightsStateVersion=wt,G.needsLights&&(At.ambientLightColor.value=W.state.ambient,At.sunLights.value=W.state.sun,At.sunLightShadows.value=W.state.sunShadow,At.directionalLights.value=W.state.directional,At.directionalLightShadows.value=W.state.directionalShadow,At.spotLights.value=W.state.spot,At.spotLightShadows.value=W.state.spotShadow,At.rectAreaLights.value=W.state.rectArea,At.ltc_1.value=W.state.rectAreaLTC1,At.ltc_2.value=W.state.rectAreaLTC2,At.pointLights.value=W.state.point,At.pointLightShadows.value=W.state.pointShadow,At.hemisphereLights.value=W.state.hemi,At.sunShadowMatrix.value=W.state.sunShadowMatrix,At.sunShadowCascade.value=W.state.sunShadowCascade,At.directionalShadowMatrix.value=W.state.directionalShadowMatrix,At.spotLightMatrix.value=W.state.spotLightMatrix,At.spotLightMap.value=W.state.spotLightMap,At.pointShadowMatrix.value=W.state.pointShadowMatrix),G.numLightProbeGrids=Lu(S.state.lightProbeGridArray),G.currentProgram=se,G.uniformsList=null,se}function kp(E,F,q,G,W){let ft=zt.get(E),wt=ft.currentProgram.id+","+G+","+W,pt=ft.programVariants.get(wt);return pt===void 0?(pt=Vr(E,F,q),ft.programVariants.set(wt,pt)):(ft.currentProgram=pt,ft.uniformsList=null,ft.outputColorSpace=G,ft.toneMapping=W),pt}function Du(E){if(E.uniformsList===null){let F=E.currentProgram.getUniforms();E.uniformsList=Ir.seqWithValue(F.seq,E.uniforms)}return E.uniformsList}function Nu(E,F){let q=zt.get(E);q.outputColorSpace=F.outputColorSpace,q.batching=F.batching,q.batchingColor=F.batchingColor,q.instancing=F.instancing,q.instancingColor=F.instancingColor,q.instancingMorph=F.instancingMorph,q.skinning=F.skinning,q.morphTargets=F.morphTargets,q.morphNormals=F.morphNormals,q.morphColors=F.morphColors,q.morphTargetsCount=F.morphTargetsCount,q.numClippingPlanes=F.numClippingPlanes,q.numIntersection=F.numClipIntersection,q.vertexAlphas=F.vertexAlphas,q.vertexTangents=F.vertexTangents,q.toneMapping=F.toneMapping}function Fp(E,F,q,G,W){F.isScene!==!0&&(F=Ei),qt.resetTextureUnits();let ft=F.fog,wt=G.isMeshStandardMaterial||G.isMeshLambertMaterial||G.isMeshPhongMaterial?F.environment:null,pt=J===null?A.outputColorSpace:J.isXRRenderTarget===!0?J.texture.colorSpace:re.workingColorSpace,bt=G.isMeshStandardMaterial||G.isMeshLambertMaterial&&!G.envMap||G.isMeshPhongMaterial&&!G.envMap,Pt=R.get(G.envMap||wt,bt),Ot=G.vertexColors===!0&&!!q.attributes.color&&q.attributes.color.itemSize===4,se=!!q.attributes.tangent&&(!!G.normalMap||G.anisotropy>0),At=!!q.morphAttributes.position,ie=!!q.morphAttributes.normal,Ne=!!q.morphAttributes.color,Se=Hi;G.toneMapped&&(J===null||J.isXRRenderTarget===!0)&&(Se=A.toneMapping);let be=q.morphAttributes.position||q.morphAttributes.normal||q.morphAttributes.color,oi=be!==void 0?be.length:0,Tt=zt.get(G),gi=S.state.lights;if(De===!0&&(Ni===!0||E!==j)){let we=E===j&&G.id===X;K.setState(G,E,we)}let fe=!1,Ms=!1;G.version===Tt.__version?Tt.needsLights&&Tt.lightsStateVersion!==gi.state.version||W.isBatchedMesh&&Tt.batching===!1||!W.isBatchedMesh&&Tt.batching===!0||W.isBatchedMesh&&Tt.batchingColor===!0&&W._colorsTexture===null||W.isBatchedMesh&&Tt.batchingColor===!1&&W._colorsTexture!==null||W.isInstancedMesh&&Tt.instancing===!1||!W.isInstancedMesh&&Tt.instancing===!0||W.isSkinnedMesh&&Tt.skinning===!1||!W.isSkinnedMesh&&Tt.skinning===!0||W.isInstancedMesh&&Tt.instancingColor===!0&&W.instanceColor===null||W.isInstancedMesh&&Tt.instancingColor===!1&&W.instanceColor!==null||W.isInstancedMesh&&Tt.instancingMorph===!0&&W.morphTexture===null||W.isInstancedMesh&&Tt.instancingMorph===!1&&W.morphTexture!==null||Tt.envMap!==Pt||G.fog===!0&&Tt.fog!==ft||Tt.numClippingPlanes!==void 0&&(Tt.numClippingPlanes!==K.numPlanes||Tt.numIntersection!==K.numIntersection)||Tt.vertexAlphas!==Ot||Tt.vertexTangents!==se||Tt.morphTargets!==At||Tt.morphNormals!==ie||Tt.morphColors!==Ne||Tt.morphTargetsCount!==oi||Tt.numLightProbeGrids!==Lu(S.state.lightProbeGridArray)?fe=!0:(Tt.outputColorSpace!==pt||Tt.toneMapping!==Se)&&(Ms=!0):(fe=!0,Tt.__version=G.version);let li=Tt.currentProgram;(fe===!0||Ms===!0)&&(li=Ms===!0?kp(G,F,W,pt,Se):Vr(G,F,W),L&&G.isNodeMaterial&&L.onUpdateProgram(G,li,Tt));let ja=!1,Kn=!1,Ss=!1,he=li.getUniforms(),$e=Tt.uniforms;if(ut.useProgram(li.program)&&(ja=!0,Kn=!0,Ss=!0),G.id!==X&&(X=G.id,Kn=!0),ja||j!==E){ut.buffers.depth.getReversed()&&E.reversedDepth!==!0&&(E._reversedDepth=!0,E.updateProjectionMatrix()),he.setValue(U,"projectionMatrix",E.projectionMatrix),he.setValue(U,"viewMatrix",E.matrixWorldInverse);let Be=he.map.cameraPosition;Be!==void 0&&Be.setValue(U,Zi.setFromMatrixPosition(E.matrixWorld)),Ce.logarithmicDepthBuffer&&he.setValue(U,"logDepthBufFC",2/(Math.log(E.far+1)/Math.LN2)),(G.isMeshPhongMaterial||G.isMeshToonMaterial||G.isMeshLambertMaterial||G.isMeshBasicMaterial||G.isMeshStandardMaterial||G.isShaderMaterial)&&he.setValue(U,"isOrthographic",E.isOrthographicCamera===!0),j!==E&&(j=E,Kn=!0,Ss=!0)}if(Tt.needsLights&&(gi.state.sunShadowMap.length>0&&he.setValue(U,"sunShadowMap",gi.state.sunShadowMap,qt),gi.state.directionalShadowMap.length>0&&he.setValue(U,"directionalShadowMap",gi.state.directionalShadowMap,qt),gi.state.spotShadowMap.length>0&&he.setValue(U,"spotShadowMap",gi.state.spotShadowMap,qt),gi.state.pointShadowMap.length>0&&he.setValue(U,"pointShadowMap",gi.state.pointShadowMap,qt)),W.isSkinnedMesh){he.setOptional(U,W,"bindMatrix"),he.setOptional(U,W,"bindMatrixInverse");let we=W.skeleton;we&&(we.boneTexture===null&&we.computeBoneTexture(),he.setValue(U,"boneTexture",we.boneTexture,qt))}W.isBatchedMesh&&(he.setOptional(U,W,"batchingTexture"),he.setValue(U,"batchingTexture",W._matricesTexture,qt),he.setOptional(U,W,"batchingIdTexture"),he.setValue(U,"batchingIdTexture",W._indirectTexture,qt),he.setOptional(U,W,"batchingColorTexture"),W._colorsTexture!==null&&he.setValue(U,"batchingColorTexture",W._colorsTexture,qt));let Ki=q.morphAttributes;if((Ki.position!==void 0||Ki.normal!==void 0||Ki.color!==void 0)&&D.update(W,q,li),(Kn||Tt.receiveShadow!==W.receiveShadow)&&(Tt.receiveShadow=W.receiveShadow,he.setValue(U,"receiveShadow",W.receiveShadow)),(G.isMeshStandardMaterial||G.isMeshLambertMaterial||G.isMeshPhongMaterial)&&G.envMap===null&&F.environment!==null&&($e.envMapIntensity.value=F.environmentIntensity),$e.dfgLUT!==void 0&&($e.dfgLUT.value=dv()),Kn){if(he.setValue(U,"toneMappingExposure",A.toneMappingExposure),Tt.needsLights&&zp($e,Ss),ft&&G.fog===!0&&lt.refreshFogUniforms($e,ft),lt.refreshMaterialUniforms($e,G,ht,Et,S.state.transmissionRenderTarget[E.id]),Tt.needsLights&&Tt.numLightProbeGrids>0){let we=b,Be=0;for(let fn of S.state.lightProbeGridArray)fn.texture!==null&&(we.textures[Be]=fn.texture,we.min[Be]=fn.boundingBox.min,we.max[Be]=fn.boundingBox.max,we.resolution[Be]=fn.resolution,we.intensity[Be]=fn.intensity,Be++);for(let fn in we)we[fn].length=Be;$e.probesSH.value=we.textures,$e.probesMin.value=we.min,$e.probesMax.value=we.max,$e.probesResolution.value=we.resolution,$e.probesIntensity.value=we.intensity}Ir.upload(U,Du(Tt),$e,qt)}if(G.isShaderMaterial&&G.uniformsNeedUpdate===!0&&(Ir.upload(U,Du(Tt),$e,qt),G.uniformsNeedUpdate=!1),G.isSpriteMaterial&&he.setValue(U,"center",W.center),he.setValue(U,"modelViewMatrix",W.modelViewMatrix),he.setValue(U,"normalMatrix",W.normalMatrix),he.setValue(U,"modelMatrix",W.matrixWorld),G.uniformsGroups!==void 0){let we=G.uniformsGroups;for(let Be=0,fn=we.length;Be<fn;Be++){let Fu=we[Be];xt.update(Fu,li),xt.bind(Fu,li)}}return li}function zp(E,F){E.ambientLightColor.needsUpdate=F,E.sunLights.needsUpdate=F,E.sunLightShadows.needsUpdate=F,E.directionalLights.needsUpdate=F,E.directionalLightShadows.needsUpdate=F,E.pointLights.needsUpdate=F,E.pointLightShadows.needsUpdate=F,E.spotLights.needsUpdate=F,E.spotLightShadows.needsUpdate=F,E.rectAreaLights.needsUpdate=F,E.hemisphereLights.needsUpdate=F}function Up(E){return E.isMeshLambertMaterial||E.isMeshToonMaterial||E.isMeshPhongMaterial||E.isMeshStandardMaterial||E.isShadowMaterial||E.isShaderMaterial&&E.lights===!0}this.getActiveCubeFace=function(){return V},this.getActiveMipmapLevel=function(){return O},this.getRenderTarget=function(){return J},this.setRenderTargetTextures=function(E,F,q){let G=zt.get(E);G.__autoAllocateDepthBuffer=E.resolveDepthBuffer===!1,G.__autoAllocateDepthBuffer===!1&&(G.__useRenderToTexture=!1),zt.get(E.texture).__webglTexture=F,zt.get(E.depthTexture).__webglTexture=G.__autoAllocateDepthBuffer?void 0:q,G.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(E,F){let q=zt.get(E);q.__webglFramebuffer=F,q.__useDefaultFramebuffer=F===void 0},this.setRenderTarget=function(E,F=0,q=0){J=E,V=F,O=q;let G=null,W=!1,ft=!1;if(E){let pt=zt.get(E);if(pt.__useDefaultFramebuffer!==void 0){ut.bindFramebuffer(U.FRAMEBUFFER,pt.__webglFramebuffer),ot.copy(E.viewport),gt.copy(E.scissor),Dt=E.scissorTest,ut.viewport(ot),ut.scissor(gt),ut.setScissorTest(Dt),X=-1;return}else if(pt.__webglFramebuffer===void 0)qt.setupRenderTarget(E);else if(pt.__hasExternalTextures)qt.rebindTextures(E,zt.get(E.texture).__webglTexture,zt.get(E.depthTexture).__webglTexture);else if(E.depthBuffer){let Ot=E.depthTexture;if(pt.__boundDepthTexture!==Ot){if(Ot!==null&&zt.has(Ot)&&(E.width!==Ot.image.width||E.height!==Ot.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");qt.setupDepthRenderbuffer(E)}}let bt=E.texture;(bt.isData3DTexture||bt.isDataArrayTexture||bt.isCompressedArrayTexture)&&(ft=!0);let Pt=zt.get(E).__webglFramebuffer;E.isWebGLCubeRenderTarget?(Array.isArray(Pt[F])?G=Pt[F][q]:G=Pt[F],W=!0):E.samples>0&&qt.useMultisampledRTT(E)===!1?G=zt.get(E).__webglMultisampledFramebuffer:Array.isArray(Pt)?G=Pt[q]:G=Pt,ot.copy(E.viewport),gt.copy(E.scissor),Dt=E.scissorTest}else ot.copy(Nt).multiplyScalar(ht).round(),gt.copy(ue).multiplyScalar(ht).round(),Dt=_e;if(q!==0&&(G=I),ut.bindFramebuffer(U.FRAMEBUFFER,G)&&ut.drawBuffers(E,G),ut.viewport(ot),ut.scissor(gt),ut.setScissorTest(Dt),W){let pt=zt.get(E.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_CUBE_MAP_POSITIVE_X+F,pt.__webglTexture,q)}else if(ft){let pt=F;for(let bt=0;bt<E.textures.length;bt++){let Pt=zt.get(E.textures[bt]);U.framebufferTextureLayer(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0+bt,Pt.__webglTexture,q,pt)}}else if(E!==null&&q!==0){let pt=zt.get(E.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,pt.__webglTexture,q)}X=-1};function ku(E){let F=zt.get(E);return(F.__readFormat!==E.format||F.__readType!==E.type)&&(F.__readFormat=E.format,F.__readType=E.type,F.__formatReadable=Ce.textureFormatReadable(E.format),F.__typeReadable=Ce.textureTypeReadable(E.type)),F}this.readRenderTargetPixels=function(E,F,q,G,W,ft,wt,pt=0){if(!(E&&E.isWebGLRenderTarget)){Ft("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let bt=zt.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&wt!==void 0&&(bt=bt[wt]),Array.isArray(bt)&&(bt=bt[0]),bt){let Pt=ut.getBoundFramebuffer(U.READ_FRAMEBUFFER);ut.bindFramebuffer(U.READ_FRAMEBUFFER,bt);try{let Ot=E.textures[pt],se=Ot.format,At=Ot.type;E.textures.length>1&&U.readBuffer(U.COLOR_ATTACHMENT0+pt);let ie=ku(Ot);if(ie.__formatReadable===!1){Ft("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(ie.__typeReadable===!1){Ft("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}F>=0&&F<=E.width-G&&q>=0&&q<=E.height-W&&U.readPixels(F,q,G,W,rt.convert(se),rt.convert(At),ft)}finally{ut.bindFramebuffer(U.READ_FRAMEBUFFER,Pt)}}},this.readRenderTargetPixelsAsync=async function(E,F,q,G,W,ft,wt,pt=0){if(!(E&&E.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let bt=zt.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&wt!==void 0&&(bt=bt[wt]),Array.isArray(bt)&&(bt=bt[0]),bt)if(F>=0&&F<=E.width-G&&q>=0&&q<=E.height-W){let Pt=ut.getBoundFramebuffer(U.READ_FRAMEBUFFER);ut.bindFramebuffer(U.READ_FRAMEBUFFER,bt);let Ot=E.textures[pt],se=Ot.format,At=Ot.type;E.textures.length>1&&U.readBuffer(U.COLOR_ATTACHMENT0+pt);let ie=ku(Ot);if(ie.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(ie.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Ne=U.createBuffer();U.bindBuffer(U.PIXEL_PACK_BUFFER,Ne),U.bufferData(U.PIXEL_PACK_BUFFER,ft.byteLength,U.STREAM_READ),U.readPixels(F,q,G,W,rt.convert(se),rt.convert(At),0),U.bindBuffer(U.PIXEL_PACK_BUFFER,null),ut.bindFramebuffer(U.READ_FRAMEBUFFER,Pt);let Se=U.fenceSync(U.SYNC_GPU_COMMANDS_COMPLETE,0);return U.flush(),await Kd(U,Se,4),U.bindBuffer(U.PIXEL_PACK_BUFFER,Ne),U.getBufferSubData(U.PIXEL_PACK_BUFFER,0,ft),U.bindBuffer(U.PIXEL_PACK_BUFFER,null),U.deleteBuffer(Ne),U.deleteSync(Se),ft}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(E,F=null,q=0){let G=Math.pow(2,-q),W=Math.floor(E.image.width*G),ft=Math.floor(E.image.height*G),wt=F!==null?F.x:0,pt=F!==null?F.y:0;qt.setTexture2D(E,0),ut.activeTexture(U.TEXTURE0),U.copyTexSubImage2D(U.TEXTURE_2D,q,0,0,wt,pt,W,ft),ut.unbindTexture()},this.copyTextureToTexture=function(E,F,q=null,G=null,W=0,ft=0){let wt,pt,bt,Pt,Ot,se,At,ie,Ne,Se=E.isCompressedTexture?E.mipmaps[ft]:E.image;if(q!==null)wt=q.max.x-q.min.x,pt=q.max.y-q.min.y,bt=q.isBox3?q.max.z-q.min.z:1,Pt=q.min.x,Ot=q.min.y,se=q.isBox3?q.min.z:0;else{let he=Math.pow(2,-W);wt=Math.floor(E.width*he),pt=Math.floor(E.height*he),E.isDataArrayTexture?bt=Se.depth:E.isData3DTexture?bt=Math.floor(Se.depth*he):bt=1,Pt=0,Ot=0,se=0}G!==null?(At=G.x,ie=G.y,Ne=G.z):(At=0,ie=0,Ne=0);let be=rt.convert(F.format),oi=rt.convert(F.type),Tt;F.isData3DTexture?(qt.setTexture3D(F,0),Tt=U.TEXTURE_3D):F.isDataArrayTexture||F.isCompressedArrayTexture?(qt.setTexture2DArray(F,0),Tt=U.TEXTURE_2D_ARRAY):(qt.setTexture2D(F,0),Tt=U.TEXTURE_2D),ut.activeTexture(U.TEXTURE0),ut.pixelStorei(U.UNPACK_FLIP_Y_WEBGL,F.flipY),ut.pixelStorei(U.UNPACK_PREMULTIPLY_ALPHA_WEBGL,F.premultiplyAlpha),ut.pixelStorei(U.UNPACK_ALIGNMENT,F.unpackAlignment);let gi=ut.getParameter(U.UNPACK_ROW_LENGTH),fe=ut.getParameter(U.UNPACK_IMAGE_HEIGHT),Ms=ut.getParameter(U.UNPACK_SKIP_PIXELS),li=ut.getParameter(U.UNPACK_SKIP_ROWS),ja=ut.getParameter(U.UNPACK_SKIP_IMAGES);ut.pixelStorei(U.UNPACK_ROW_LENGTH,Se.width),ut.pixelStorei(U.UNPACK_IMAGE_HEIGHT,Se.height),ut.pixelStorei(U.UNPACK_SKIP_PIXELS,Pt),ut.pixelStorei(U.UNPACK_SKIP_ROWS,Ot),ut.pixelStorei(U.UNPACK_SKIP_IMAGES,se);let Kn=E.isDataArrayTexture||E.isData3DTexture,Ss=F.isDataArrayTexture||F.isData3DTexture;if(E.isDepthTexture){let he=zt.get(E),$e=zt.get(F),Ki=zt.get(he.__renderTarget),we=zt.get($e.__renderTarget);ut.bindFramebuffer(U.READ_FRAMEBUFFER,Ki.__webglFramebuffer),ut.bindFramebuffer(U.DRAW_FRAMEBUFFER,we.__webglFramebuffer);for(let Be=0;Be<bt;Be++)Kn&&(U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,zt.get(E).__webglTexture,W,se+Be),U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,zt.get(F).__webglTexture,ft,Ne+Be)),U.blitFramebuffer(Pt,Ot,Pt+wt,Ot+pt,At,ie,At+wt,ie+pt,U.DEPTH_BUFFER_BIT,U.NEAREST);ut.bindFramebuffer(U.READ_FRAMEBUFFER,null),ut.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else if(W!==0||E.isRenderTargetTexture||zt.has(E)){let he=zt.get(E),$e=zt.get(F);ut.bindFramebuffer(U.READ_FRAMEBUFFER,k),ut.bindFramebuffer(U.DRAW_FRAMEBUFFER,z);for(let Ki=0;Ki<bt;Ki++)Kn?U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,he.__webglTexture,W,se+Ki):U.framebufferTexture2D(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,he.__webglTexture,W),Ss?U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,$e.__webglTexture,ft,Ne+Ki):U.framebufferTexture2D(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,$e.__webglTexture,ft),W!==0?U.blitFramebuffer(Pt,Ot,Pt+wt,Ot+pt,At,ie,At+wt,ie+pt,U.COLOR_BUFFER_BIT,U.NEAREST):Ss?U.copyTexSubImage3D(Tt,ft,At,ie,Ne+Ki,Pt,Ot,wt,pt):U.copyTexSubImage2D(Tt,ft,At,ie,Pt,Ot,wt,pt);ut.bindFramebuffer(U.READ_FRAMEBUFFER,null),ut.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else Ss?E.isDataTexture||E.isData3DTexture?U.texSubImage3D(Tt,ft,At,ie,Ne,wt,pt,bt,be,oi,Se.data):F.isCompressedArrayTexture?U.compressedTexSubImage3D(Tt,ft,At,ie,Ne,Se.width,Se.height,bt,be,Se.data):U.texSubImage3D(Tt,ft,At,ie,Ne,wt,pt,bt,be,oi,Se):E.isDataTexture?U.texSubImage2D(U.TEXTURE_2D,ft,At,ie,wt,pt,be,oi,Se.data):E.isCompressedTexture?U.compressedTexSubImage2D(U.TEXTURE_2D,ft,At,ie,Se.width,Se.height,be,Se.data):U.texSubImage2D(U.TEXTURE_2D,ft,At,ie,wt,pt,be,oi,Se);ut.pixelStorei(U.UNPACK_ROW_LENGTH,gi),ut.pixelStorei(U.UNPACK_IMAGE_HEIGHT,fe),ut.pixelStorei(U.UNPACK_SKIP_PIXELS,Ms),ut.pixelStorei(U.UNPACK_SKIP_ROWS,li),ut.pixelStorei(U.UNPACK_SKIP_IMAGES,ja),ft===0&&F.generateMipmaps===!0&&F.mipmapsAutoUpdate===!0&&U.generateMipmap(Tt),ut.unbindTexture()},this.initRenderTarget=function(E){zt.get(E).__webglFramebuffer===void 0&&qt.setupRenderTarget(E)},this.initTexture=function(E){E.isCubeTexture?qt.setTextureCube(E,0):E.isData3DTexture?qt.setTexture3D(E,0):E.isDataArrayTexture||E.isCompressedArrayTexture?qt.setTexture2DArray(E,0):qt.setTexture2D(E,0),ut.unbindTexture()},this.resetState=function(){V=0,O=0,J=null,ut.reset(),mt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Oi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=re._getDrawingBufferColorSpace(t),e.unpackColorSpace=re._getUnpackColorSpace()}};var Vt={uTime:{value:0},uSun:{value:new B(-.45,.8,-.4).normalize()},uSunCol:{value:new Mt(1,.95,.85)},uSky:{value:new Mt(.5,.7,1)},uGnd:{value:new Mt(.4,.5,.4)},uShade:{value:new Mt(.45,.5,.85)},uRim:{value:new Mt(1,1,1)},uFog:{value:new Mt(.7,.85,1)},uFogLow:{value:new Mt(.8,.9,1)},uFogR:{value:new ne(30,130,-14,-2)},uHero:{value:new B(0,-99,0)},uWind:{value:1},uGlow:{value:1},uLamp:{value:new ne(1,.85,.6,0)},uCut:{value:0},uExp:{value:1}},fv=`
attribute vec4 aCol; attribute float aAo; varying vec4 vCol; varying float vAo; varying vec3 vWP; varying vec3 vWN; varying vec3 vOP;
#ifdef FF_TINT
attribute vec4 aTint; varying vec4 vTint;
#endif
uniform float uTime; uniform vec3 uHero; uniform float uWind;
`,pv=`
varying vec4 vCol; varying float vAo; varying vec3 vWP; varying vec3 vWN; varying vec3 vOP;
#ifdef FF_TINT
varying vec4 vTint;
#endif
uniform float uTime, uGlow; uniform vec3 uSun, uSunCol, uSky, uGnd, uShade, uRim, uFog, uFogLow; uniform vec4 uFogR; uniform vec4 uFlash; uniform vec3 uEmi, uHero; uniform vec4 uLamp; uniform float uCut, uExp;
vec3 lin(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 toonLight(vec3 base,vec3 N,vec3 V,float ao,float mt,float sh){
 float nl=dot(N,uSun);float w=smoothstep(-.18,.62,nl)*sh;
 vec3 amb=mix(uGnd,uSky,N.y*.5+.5);
 vec3 aoc=mix(uShade*.55,vec3(1.),smoothstep(0.,1.,ao));
 vec3 c=base*uExp*(amb*aoc*.74+uSunCol*w*.80*mix(.75,1.,ao));
 c+=base*uShade*(1.-w)*.10;
 float fr=pow(1.-max(dot(N,V),0.),3.);
 c+=uRim*fr*(.10+.24*max(N.y*.5+.5,0.))*ao*mix(.6,1.,sh);
 float gl=clamp(mt*2.,0.,1.)*step(mt,.505);
 vec3 H=normalize(uSun+V);float sp=pow(max(dot(N,H),0.),mix(18.,90.,gl));
 c+=uSunCol*sp*gl*(.25+.55*sh)+uSky*gl*fr*.35;
 float em=clamp((mt-.505)*2.02,0.,1.);
 return c*(1.-.45*em)+base*em*(.35+.75*uGlow);
}
vec3 fogIt(vec3 c,vec3 wp){
 float d=distance(cameraPosition.xz,wp.xz);float f=smoothstep(uFogR.x,uFogR.y,d)*.92;
 float l=1.-smoothstep(uFogR.z,uFogR.w,wp.y);
 return mix(mix(c,uFogLow,l*.85),uFog,f);
}
`;function on(n={}){let t=new va({color:16777215,transparent:!!n.transparent,side:n.side??bn,depthWrite:n.depthWrite??!0});t.defines={},n.tint&&(t.defines.FF_TINT=1),n.sway&&(t.defines.FF_SWAY=1),n.cut&&(t.defines.FF_CUT=1),t.flash={value:new ne(1,1,1,0)},t.emi={value:new Mt(0,0,0)};let e=n.extra||{};return t.onBeforeCompile=i=>{Object.assign(i.uniforms,Vt,{uFlash:t.flash,uEmi:t.emi},e.uniforms||{}),i.vertexShader=i.vertexShader.replace("#include <common>",`#include <common>
`+fv+(e.vpars||"")).replace("#include <begin_vertex>",`#include <begin_vertex>
 vCol=aCol;vAo=aAo;vOP=position;
#ifdef FF_TINT
 vTint=aTint;
#endif
 ${n.sway?`{vec3 ip=vec3(0.);
 #ifdef USE_INSTANCING
 ip=instanceMatrix[3].xyz;
 #endif
 float k=${n.sway.toFixed(3)}*transformed.y*transformed.y;transformed.x+=sin(uTime*1.7+ip.x*.6+ip.z*.4)*k*uWind;transformed.z+=cos(uTime*1.3+ip.x*.5)*k*.6*uWind;
 ${n.push?"vec3 dd=ip-uHero;float dl=length(dd.xz);if(dl<1.1&&abs(dd.y)<1.2){vec2 q=dd.xz/max(dl,.05)*(1.1-dl)*transformed.y*.9;transformed.xz+=q;}":""}}`:""}
 ${e.vert||""}`).replace("#include <worldpos_vertex>",`vec4 worldPosition=vec4(transformed,1.);
#ifdef USE_INSTANCING
 worldPosition=instanceMatrix*worldPosition;
#endif
 worldPosition=modelMatrix*worldPosition;vWP=worldPosition.xyz;
 vWN=normalize((vec4(transformedNormal,0.)*viewMatrix).xyz);`),i.fragmentShader=i.fragmentShader.replace("#include <common>",`#include <common>
`+pv+(e.pars||"")).replace("#include <shadowmap_pars_fragment>",`#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>`).replace("#include <lights_lambert_fragment>","").replace("#include <lights_fragment_begin>","").replace("#include <lights_fragment_maps>","").replace("#include <lights_fragment_end>","").replace(/vec3 outgoingLight = [^;]+;/,`vec3 N=normalize(vWN);
#ifndef FF_SWAY
if(!gl_FrontFacing)N=-N;
#endif
vec3 V=normalize(cameraPosition-vWP);vec3 base=lin(vCol.rgb);float mt=vCol.a,ao=vAo;float alpha=opacity;
#ifdef FF_CUT
 if(uCut>0.){vec3 A=uHero+vec3(0.,.8,0.)-cameraPosition;float L=length(A);A/=L;vec3 B=vWP-cameraPosition;float t=dot(B,A);float r=length(B-A*t);float nd=length(B);if(nd<2.6){float k2=1.-smoothstep(1.2,2.6,nd);if(k2>fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584)))))discard;}if(t<L-1.2&&vWP.y>uHero.y+.4){float k=(1.-smoothstep(.7,1.9,r))*uCut;float d4=fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))));if(k>d4)discard;}}
#endif
#ifdef FF_TINT
 base*=lin(vTint.rgb);
#endif
 ${e.frag||""}
 vec3 outgoingLight=toonLight(base,N,V,ao,mt,getShadowMask());float ld=distance(vWP,uHero+vec3(0.,1.,0.));outgoingLight+=base*uLamp.rgb*(uLamp.w*(1.-smoothstep(1.,9.5,ld))*(.55+.45*max(0.,dot(N,normalize(uHero+vec3(0.,1.4,0.)-vWP)))));outgoingLight+=uEmi*(.4+.6*pow(1.-max(dot(N,V),0.),2.));outgoingLight=mix(outgoingLight,uFlash.rgb,uFlash.a);
 ${e.post||""}
 outgoingLight=fogIt(outgoingLight,vWP);diffuseColor.a=alpha;`)},t.customProgramCacheKey=()=>"ff"+JSON.stringify([n.tint,n.cut,n.sway,n.push,e.key]),t}var cc=null,fs=null,cu={};async function Bf(n,t){let[e,i]=await Promise.all([fetch(n+"modelle.json").then(s=>{if(!s.ok)throw Error("modelle.json "+s.status);return s.json()}),fetch(n+"modelle.bin").then(async s=>{if(!s.ok)throw Error("modelle.bin "+s.status);return s.arrayBuffer()})]);cc=e,fs=i,t?.(1)}var Os=n=>!!cc?.[n];function za(n){if(cu[n])return cu[n];let t=cc[n];if(!t)throw Error("Modell fehlt: "+n);let e=new Ie,i=new Uint16Array(fs,t.p,t.v*4),s=new Float32Array(t.v*3),r=t.s/65535;for(let o=0;o<t.v;o++)for(let c=0;c<3;c++)s[o*3+c]=i[o*4+c]*r+t.o[c];let a=new Mr(new Int8Array(fs,t.n,t.v*4),4);return e.setAttribute("position",new xe(s,3)),e.setAttribute("normal",new is(a,3,0,!0)),e.setAttribute("aAo",new is(a,1,3,!0)),e.setAttribute("aCol",new xe(new Uint8Array(fs,t.c,t.v*4),4,!0)),t.b&&(e.setAttribute("skinIndex",new xe(new Uint8Array(fs,t.j,t.v*4),4)),e.setAttribute("skinWeight",new xe(new Uint8Array(fs,t.w,t.v*4),4,!0))),e.setIndex(new xe(t.v<65536?new Uint16Array(fs,t.i,t.t*3):new Uint32Array(fs,t.i,t.t*3),1)),e.computeBoundingSphere(),e.computeBoundingBox(),cu[n]=e}var Of={},Vi=(n,t)=>Of[n]||(Of[n]=on(t));function Ua(n,t=!1){let e=new Bt(za(n),t?on():Vi("std"));return e.castShadow=e.receiveShadow=!0,e}function hc(n,t){let e=cc[n],i=[],s={};for(let[a,o,c]of e.b){let h=new Sr;h.name=a;let m=o<0?[0,0,0]:e.b[o][2];h.position.set(c[0]-m[0],c[1]-m[1],c[2]-m[2]),h.userData.rest=h.position.clone(),o>=0&&i[o].add(h),i.push(h),s[a]=h}let r=new ua(za(n),on(t));return r.add(i[0]),r.bind(new da(i)),r.castShadow=!0,r.receiveShadow=!0,r.frustumCulled=!1,r.bones=s,r}var mv="varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}",uc=class{constructor(t){this.R=t,this.q=new Bt(new Ii(2,2)),this.q.frustumCulled=!1,this.s=new zn,this.s.add(this.q),this.c=new Ds;let e=(i,s)=>new Ee({vertexShader:mv,fragmentShader:"varying vec2 u;"+i,uniforms:s,depthTest:!1,depthWrite:!1,toneMapped:!1});this.down=e("uniform sampler2D t;uniform vec2 p;uniform float k;void main(){vec3 c=(texture2D(t,u+p*vec2(-1,-1)).rgb+texture2D(t,u+p*vec2(1,-1)).rgb+texture2D(t,u+p*vec2(-1,1)).rgb+texture2D(t,u+p*vec2(1,1)).rgb)*.25;if(k>0.){c=min(c,vec3(8.));float l=max(c.r,max(c.g,c.b));c*=smoothstep(k,k+.55,l);}gl_FragColor=vec4(c,1.);}",{t:{value:null},p:{value:new Lt},k:{value:0}}),this.up=e("uniform sampler2D t;uniform vec2 p;void main(){vec3 c=texture2D(t,u).rgb*4.;c+=(texture2D(t,u+p*vec2(-1,0)).rgb+texture2D(t,u+p*vec2(1,0)).rgb+texture2D(t,u+p*vec2(0,1)).rgb+texture2D(t,u+p*vec2(0,-1)).rgb)*2.;c+=texture2D(t,u+p).rgb+texture2D(t,u-p).rgb+texture2D(t,u+p*vec2(1,-1)).rgb+texture2D(t,u+p*vec2(-1,1)).rgb;gl_FragColor=vec4(c/16.,1.);}",{t:{value:null},p:{value:new Lt}}),this.up.blending=Gn,this.up.transparent=!0,this.fin=e(`uniform sampler2D t,b;uniform float k,sat,vg,fl;uniform vec3 fc;void main(){vec3 c=texture2D(t,u).rgb+texture2D(b,u).rgb*k;vec3 x=max(c-.8,0.);c=min(c,.8)+.2*(1.-exp(-x/.5));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,sat);vec2 q=u-.5;c*=1.-vg*dot(q,q)*1.1;c=mix(c,fc,fl);gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`,{t:{value:null},b:{value:null},k:{value:.4},sat:{value:1.06},vg:{value:.3},fl:{value:0},fc:{value:new Mt(1,1,1)}}),this.w=0}size(t,e,i){if(this.w===t&&this.h===e&&this.ms===i)return;this.dispose(),this.w=t,this.h=e,this.ms=i;let s={type:di,depthBuffer:!1};this.rt=new ui(t,e,{type:di,samples:i}),this.l=[];for(let r=0;r<5;r++)t=Math.max(2,t>>1),e=Math.max(2,e>>1),this.l.push(new ui(t,e,s))}dispose(){this.rt?.dispose(),this.l?.forEach(t=>t.dispose()),this.w=0}pass(t,e){this.q.material=t,this.R.setRenderTarget(e),this.R.render(this.s,this.c)}render(t,e){let i=this.R;i.setRenderTarget(this.rt),i.render(t,e);let s=i.autoClear,r=i.shadowMap.autoUpdate;i.shadowMap.autoUpdate=!1;let a=this.rt;this.l.forEach((o,c)=>{this.down.uniforms.t.value=a.texture,this.down.uniforms.p.value.set(.5/o.width,.5/o.height),this.down.uniforms.k.value=c?0:1,this.pass(this.down,o),a=o}),i.autoClear=!1;for(let o=this.l.length-1;o>0;o--){let c=this.l[o],h=this.l[o-1];this.up.uniforms.t.value=c.texture,this.up.uniforms.p.value.set(1/c.width,1/c.height),this.pass(this.up,h)}this.fin.uniforms.t.value=this.rt.texture,this.fin.uniforms.b.value=this.l[0].texture,this.pass(this.fin,null),i.autoClear=s,i.shadowMap.autoUpdate=r}};var dc=class{constructor(t){this.R=new ac({canvas:t,antialias:!0,powerPreference:"high-performance",stencil:!1,preserveDrawingBuffer:!1});let e=this.R;e.shadowMap.enabled=!0,e.shadowMap.type=hl,e.toneMapping=Hi,e.info.autoReset=!1,this.post=new uc(e),this.q=2,this.scale=1,this.acc=0,this.n=0,this.slow=0,this.good=0,this.flash=0}set(t){this.q=t,t<2&&this.post.dispose(),this.resize(!0)}resize(t){let e=Math.max(2,innerWidth),i=Math.max(2,innerHeight),s=Math.min(devicePixelRatio||1,[1.1,1.4,1.75][this.q])*this.scale;return!t&&e===this.w&&i===this.h&&s===this.dpr?!1:(this.w=e,this.h=i,this.dpr=s,this.R.setPixelRatio(s),this.R.setSize(e,i,!1),!0)}render(t,e,i){let s=this.R;if(s.info.reset(),this.q>1){let r=Math.floor(this.w*this.dpr),a=Math.floor(this.h*this.dpr);this.post.size(r,a,4);let o=this.post.fin.uniforms;o.k.value=i.bloom,o.sat.value=i.sat,Vt.uGlow.value=1,this.post.render(t,e)}else Vt.uGlow.value=.72,s.setRenderTarget(null),s.render(t,e)}tune(t){if(this.acc+=t,this.n++,this.acc<1.5)return 0;let e=this.n/this.acc;if(this.acc=this.n=0,this.fps=e,e<44){if(this.good=0,this.scale>.72)this.scale=Math.max(.7,this.scale-.12),this.resize(!0);else if(++this.slow>1)return this.slow=0,-1}else this.slow=0,e>57&&this.scale<1&&++this.good>5&&(this.good=0,this.scale=Math.min(1,this.scale+.1),this.resize(!0));return 0}};var Dr=n=>({fog:[34,150,-16,-3],cover:"tuft",seaDy:-11,pillar:0,clouds:.5,stars:0,aurora:0,sunS:1,bloom:.32,sat:1.06,...n}),Hf=[Dr({id:"wiese",top:["#7fd34a","#68c23f"],lip:"#4fae36",side:["#d9a066","#b87a4c","#8d5a45"],plat:["#f3dfb0","#e0bf84"],trim:"#fff3cf",wood:["#c98a4b","#a86a36"],sky:["#2f8df0","#6cc0ff","#c9ecff"],sun:[-.45,.78,-.42],sunCol:[1.06,.93,.7],amb:[.5,.62,.86],gnd:[.4,.44,.36],shade:[.36,.44,.86],rim:[1,.96,.8],fogC:"#a9dcff",fogLow:"#e2f4ff",sea:"cloud",seaC:["#ffffff","#b9ddfb"],tuft:["#a5e85c","#57b63a"],deco:{big:["baum1","baum2","baum1"],mid:["busch","fels","zaun"],small:["blume1","blume2","blume3","blume1"]},mote:"petal"}),Dr({id:"wald",top:["#3fae7c","#2f9a72"],lip:"#237f66",side:["#8a6fb0","#6a5196","#453a78"],plat:["#c9b8ee","#a68fd8"],trim:"#efe4ff",wood:["#a9785f","#80543f"],sky:["#241a5e","#6b4bb8","#f0a7c8"],sun:[.5,.7,-.45],sunCol:[.92,.74,.82],amb:[.42,.46,.84],gnd:[.34,.3,.52],shade:[.36,.26,.8],rim:[.75,.9,1],fogC:"#a184dc",fogLow:"#c9a6ea",sea:"cloud",seaC:["#d9b9f2","#7d62c4"],tuft:["#6fe0a0","#2a8f70"],clouds:.4,stars:.55,bloom:.55,deco:{big:["waldbaum","pilz1","pilz2"],mid:["farn","pilz2","laterne"],small:["pilz3","pilz3","blume3"]},mote:"firefly"}),Dr({id:"bucht",top:["#f6d08a","#efc478"],lip:"#e3ae5c",side:["#ff9d86","#e47780","#a85a86"],plat:["#f7e6c8","#f3c39c"],trim:"#ffffff",wood:["#d99a5c","#b87542"],sky:["#0f86e8","#55c8f7","#dffaff"],sun:[.42,.8,-.4],sunCol:[1.08,.95,.74],amb:[.5,.68,.86],gnd:[.38,.52,.56],shade:[.3,.5,.9],rim:[1,1,.9],fogC:"#93e0f7",fogLow:"#7fe3ec",fog:[40,170,-14,-7],sea:"water",seaC:["#0fb6d4","#0a6fc2"],seaDy:-6.5,pillar:1,cover:"sand",tuft:["#8fe07a","#3fae72"],deco:{big:["palme","palme","koralle1"],mid:["koralle1","koralle2","fels"],small:["muschel","seestern","koralle2"]},mote:"bubble"}),Dr({id:"frost",ex:.8,top:["#dfe9f7","#d2e0f4"],lip:"#b9d4f2",side:["#8fc6ee","#5f9fdc","#4a6fbe"],plat:["#c4e2f7","#8fc2ec"],trim:"#eaf6ff",wood:["#a87b62","#7f5a4b"],sky:["#16357f","#5a93e0","#ffdcec"],sun:[-.5,.62,-.5],sunCol:[.98,.82,.76],amb:[.52,.64,.96],gnd:[.44,.54,.76],shade:[.34,.48,1],rim:[.9,1,1],fogC:"#a9cdf6",fogLow:"#dcebff",sea:"cloud",seaC:["#f3f8ff","#92b8ec"],cover:"snow",tuft:["#ffffff","#b9dcfa"],clouds:.3,stars:.4,aurora:1,bloom:.4,deco:{big:["tanne","tanne","eis1"],mid:["schneemann","eis1","fels"],small:["eis1","fels"]},mote:"snow"}),Dr({id:"glut",top:["#8a5a62","#7c4e5a"],lip:"#5f3b4c",side:["#5b3a4b","#43293e","#2c1c32"],plat:["#e9b58a","#c98660"],trim:"#ffdca6",wood:["#7d5a58","#5b4048"],sky:["#3a1440","#c2453f","#ffb45c"],sun:[.45,.66,-.55],sunCol:[1.12,.74,.5],amb:[.56,.4,.52],gnd:[.72,.34,.22],shade:[.62,.22,.42],rim:[1,.7,.45],fogC:"#e0714c",fogLow:"#ff8a3c",fog:[36,160,-12,-6],sea:"lava",seaC:["#ff9a2a","#c4260f"],seaDy:-7,pillar:1,cover:"ash",tuft:["#ffb35a","#b5483a"],clouds:.7,bloom:.6,deco:{big:["aschebaum","glutfels","glutkristall"],mid:["glutfels","glutkristall","fackel"],small:["glutkristall","fels"]},mote:"ember"}),Dr({id:"sterne",ex:.86,top:["#7467e0","#6458cf"],lip:"#ffd873",side:["#5a4bc0","#43349c","#2a2070"],plat:["#f7dc9a","#e9b657"],trim:"#fff3d2",wood:["#d8b06a","#a87c48"],sky:["#0b0a35","#2c1f7c","#b04fb4"],sun:[-.4,.75,-.5],sunCol:[.96,.84,.96],amb:[.5,.48,.98],gnd:[.44,.3,.72],shade:[.34,.24,.86],rim:[1,.8,1],fogC:"#4a35a4",fogLow:"#8a4fc0",sea:"cloud",seaC:["#a064d8","#38247f"],cover:"star",tuft:["#ffe58a","#9f7cf0"],clouds:.25,stars:1,bloom:.6,deco:{big:["saeule","planet","nebelkristall"],mid:["nebelkristall","sternbusch","saeule"],small:["sternbusch","nebelkristall"]},mote:"spark"})];var gv={none:0,grass:1,rock:2,tile:3,wood:4,belt:5,ice:6,rain:7,cap:8,lava:9,sand:10,snow:11,star:12,disk:13,crack:14,glass:15,path:16},Gf={},Tn=n=>Gf[n]||(Gf[n]=[1,3,5].map(t=>parseInt(n.slice(t,t+2),16)/255)),ln=(n,t,e)=>n.map((i,s)=>i+(t[s]-i)*e),xv=n=>{let t=Math.sin(n*127.1+311.7)*43758.5453;return t-Math.floor(t)};function yv(n,t,e,i,s,r){let a=[],o=n/2-e,c=t/2-e,h=[[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]];return h.forEach(([m,x,l],d)=>{for(let f=0;f<=i;f++){let v=(l+f/i)*Math.PI/2,_=Math.cos(v),b=Math.sin(v);a.push([m*o,x*c,_,b,e])}let u=d%2?r:s,p=h[(d+1)%4],g=(l+1)*Math.PI/2;for(let f=1;f<u;f++){let v=f/u;a.push([m*o+(p[0]-m)*o*v,x*c+(p[1]-x)*c*v,Math.round(Math.cos(g)),Math.round(Math.sin(g)),e])}}),a}var fc=class{constructor(){this.p=[],this.c=[],this.a=[],this.t=[],this.i=[],this.n=0}v(t,e,i,s,r,a,o,c,h){return this.p.push(t,e,i),this.c.push(s[0],s[1],s[2],r),this.a.push(a),this.t.push(o,c,h),this.n++}geo(){let t=new Ie;return t.setAttribute("position",new Jt(this.p,3)),t.setAttribute("aCol",new Jt(this.c,4)),t.setAttribute("aAo",new Jt(this.a,1)),t.setAttribute("aPat",new Jt(this.t,3)),t.setIndex(this.i),t.computeVertexNormals(),t}};function vv(n,t,e,i,s,r,a){let o=e.length,c=null,h=[],m=(l,d)=>{let[u,p,g,f,v]=e[d],_=l.i;if(l.nz){let y=Math.atan2(p+f*v,u+g*v);_+=l.nz*(Math.sin(y*3+a)*.5+Math.sin(y*5+a*2.3+l.y*.9)*.35+Math.sin(y*9+a*4.1+l.y*1.7)*.3)}let b,M,S=v-_;if(S>=0)b=u+g*S,M=p+f*S;else{let y=Math.abs(u)||1e-6,w=Math.abs(p)||1e-6,C=Math.max(.02,1+S/y),A=Math.max(.02,1+S/w);b=u*(y<.001?0:C),M=p*(w<.001?0:A)}return[b,l.y+(l.sc?l.sc*Math.abs(Math.sin(d/o*Math.PI*Math.round(o/5))):0),M]},x=(l,d)=>t.rise?t.rise*(Math.min(1,Math.max(0,d/(t.d-.6)+.5))-1):0;for(let l of i){let d=[];for(let u=0;u<o;u++){let[p,g,f]=m(l,u);d.push(n.v(...r(p,s+g+x(p,f),f),l.col,l.m||0,l.ao??1,l.pat||0,l.pu?u/o*l.pu:p,l.pu?g:f))}if(c&&!l.cut)for(let u=0;u<o;u++){let p=c[u],g=c[(u+1)%o],f=d[u],v=d[(u+1)%o];n.i.push(p,g,f,g,v,f)}if(c=d,h.push(d),l.fan){let u=m(l,0),p=n.v(...r(0,s+(l.fy??u[1])+x(0,0),0),l.col,l.m||0,l.ao??1,l.pat||0,0,l.pu?u[1]:0);for(let g=0;g<o;g++){let f=d[g],v=d[(g+1)%o];l.fan>0?n.i.push(f,p,v):n.i.push(f,v,p)}}}}var _v={wiese:"grass",wald:"grass",bucht:"sand",frost:"snow",glut:"lava",sterne:"star"};function Vf(n,t,e,i,s=1,r=-99){let a=t.k==="isl"||t.k==="cyl"||t.k==="belt",o=Math.max(.08,Math.min(t.c??1.1,t.w/2,t.d/2)),c=t.i*1.37+1,h=Math.min(t.w,t.d)/2,m=o>h*.98?Math.max(6,Math.round((t.w>8?14:9)*s)):Math.max(2,Math.round((a?7:4)*s*Math.min(1.6,.6+o*.4))),x=Math.max(1,Math.round((t.w-2*o)*(a?1.1:.5)*s)),l=Math.max(1,Math.round((t.d-2*o)*(a?1.1:.5)*s)),d=yv(t.w,t.d,o,m,x,l),u=[],p=Math.min(t.w,t.d)/2,g=e.top.map(Tn),f=Tn(e.lip),v=e.side.map(Tn),_=e.plat.map(Tn),b=Tn(e.trim),M=gv,S=t.ice?M.ice:M[_v[e.id]],y=[.56,.8,.95];if(a||t.k==="ramp"){let w=t.k==="belt"?[.36,.36,.46]:t.ice?y:g[0],C=t.k==="belt"?M.belt:S,A=t.ice?[.5,.8,.98]:f,P=t.ice?.42:e.id==="sterne"?.3:.06;u.push({i:Math.min(1.2,p*.6),y:0,col:w,pat:C,m:P,fan:1},{i:.34,y:0,col:w,pat:C,m:P},{i:.1,y:-.02,col:ln(w,A,.35),pat:C,m:P},{i:-.02,y:-.1,col:ln(w,A,.7),m:P},{i:-.07,y:-.24,col:A,m:P,ao:.95},{i:-.05,y:-.52,sc:.24,col:A,m:P,ao:.72},{i:.16,y:-.4,col:ln(A,[0,0,0],.5),ao:.2});let L=t.k==="ramp"?1:e.pillar?Math.max(2.4,(t.by??t.y)-r+1.5):1.7+p*.75+xv(c)*1.2,I=t.k==="ramp"?3:7;u.push({i:.12,y:-.36,col:v[0],pat:M.rock,ao:.35,cut:1});for(let k=1;k<=I;k++){let z=k/I,V=z<.5?ln(v[0],v[1],z*2):ln(v[1],v[2],z*2-1),O=t.k==="ramp"?z*.8:e.pillar?.1+p*.32*Math.sin(Math.min(1,z*1.25)*Math.PI)-z*.5:p*(.12*z+.82*Math.pow(z,2.1));u.push({i:.1+O,y:-.36-z*L,col:V,pat:M.rock,ao:.55+.45*Math.min(1,z*3),nz:(.16+z*.5)*Math.min(1,p/3),fan:k===I?-1:0,fy:-.36-L-(e.pillar?0:.8)})}}else{let w=_[0],C=_[1],A=M.tile,P=t.h||.45,L=.22,I=b,k=0;if(t.k==="bridge")w=Tn(e.wood[0]),C=Tn(e.wood[1]),A=M.wood,I=w,L=.1,t.ice&&(w=y,A=M.ice,L=.45,I=[1,1,1]);else if(t.k==="boat"||t.sink)w=Tn(e.wood[0]),C=Tn(e.wood[1]),A=M.wood,I=[1,.97,.9];else if(t.k==="rain")w=[1,.8,.9],C=[1,1,1],A=M.rain,I=[1,1,1],L=.7;else if(t.k==="cap"){let O=[["#ff6f8f","#ffc7d2"],["#6f8bff","#cdd6ff"],["#ffb14a","#ffe7bf"],["#b06cf5","#e6ccff"]][t.i%4].map(Tn);w=O[0],I=w,C=O[1],A=M.cap,L=.35,k=.16}else if(t.k==="vent")w=[.55,.92,1],C=[.35,.62,.85],A=M.disk,I=[1,1,1],L=.4;else if(t.k==="gear")w=[.86,.62,.36],C=[.55,.36,.26],I=[1,.82,.45],A=M.disk,L=.45;else if(t.k==="disk")A=M.disk;else{if(t.k==="crate")return;t.k==="wall"?(w=_[0],A=M.tile):t.crumble?(w=ln(_[0],[.75,.55,.42],.55),C=ln(_[1],[.45,.3,.28],.6),I=w,A=M.crack,L=.05):t.timed&&(w=[.62,.95,1],C=[.35,.7,1],I=[1,1,1],A=M.glass,L=.62)}t.ice&&t.k==="plat"&&!t.crumble&&!t.timed&&(w=y,C=[.42,.72,.96],A=M.ice,I=[1,1,1],L=.45),t.mv&&t.k!=="boat"&&t.k!=="cap"&&!t.ice&&(w=[.42,.74,1],C=[.2,.42,.86],I=[1,.86,.38],L=.4);let z=t.k==="gear",V=Math.min(.12,P*.3);if(u.push({i:Math.min(.7,p*.5),y:0,fy:0,col:w,m:L,pat:A,fan:1},{i:.24,y:0,col:w,m:L,pat:A},{i:.24,y:0,col:I,m:L,cut:1},{i:V*.7,y:-.01-k*.3,col:I,m:L},{i:0,y:-V-k*.4,col:I,m:L},{i:z?.02:0,y:-V-.1-k,col:t.k==="cap"?I:ln(I,C,.5),m:L,ao:.9},{i:t.k==="cap"?.1:.03,y:-P*.8-k,col:C,m:L*.5,ao:.75},{i:t.k==="cap"?.5:.14,y:-P-(t.k==="cap"?.02:0),col:C,ao:.5}),t.k==="cap"){let O=[.98,.93,.84];u.push({i:t.w/2-.42,y:-P-.02,col:ln(C,[.6,.5,.6],.3),ao:.35},{i:t.w/2-.34,y:-P-.1,col:O,ao:.4},{i:t.w/2-.26,y:-P-1.2,col:O,ao:.9},{i:t.w/2-.4,y:-P-2.6,col:ln(O,v[1],.5),fan:-1,fy:-P-3.1})}else t.k==="boat"?u.push({i:.5,y:-P-.5,col:C,ao:.7,fan:-1}):u.push({i:Math.min(.6,p*.45),y:-P-.16,col:ln(C,v[1],.4),ao:.6,fan:-1,fy:-P-.3});if(z||t.k==="disk"){let O=Math.round(t.w*2.1);for(let J=0;J<O;J++){let X=J/O*Math.PI*2,j=t.w/2-.06,ot=t.w/2+(z?.34:.14),gt=.2*3.1/(t.w/2)*.8,Dt=[];for(let[ue,_e,Kt]of[[j,-gt,-.06],[ot,-gt*.6,-.1],[ot,gt*.6,-.1],[j,gt,-.06],[j,-gt,-P],[ot,-gt*.6,-P+.05],[ot,gt*.6,-P+.05],[j,gt,-P]])Dt.push(n.v(...i(Math.sin(X+_e)*ue,Kt,Math.cos(X+_e)*ue),Kt>-.2?I:C,L,Kt>-.2?1:.6,0,0,0));let[$,at,_t,Et,ht,It,ve,Nt]=Dt;n.i.push($,at,_t,$,_t,Et,It,ve,_t,It,_t,at,at,$,ht,at,ht,It,Et,_t,ve,Et,ve,Nt)}}}vv(n,t,d,u,0,i,c)}var hu={};function Wf(n){if(!n&&hu.std)return hu.std;let t=on({transparent:!!n,cut:1,extra:{key:"terrain",vpars:"attribute vec3 aPat;varying vec3 vPat;",vert:"vPat=aPat;",pars:`varying vec3 vPat;uniform float uFlow;
float ln(float v,float w){float f=fwidth(v)+1e-4;return 1.-smoothstep(w,w+f*1.5,abs(v));}
float vor(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec2 o=vec2(h13(vec3(i+g,1.3)),h13(vec3(i+g,7.7)));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}`,frag:`int pt=int(vPat.x+.5);vec2 q=vPat.yz;vec3 wq=vWP;
if(pt==2){float n=vn(wq*vec3(.9,1.6,.9));float st=sin(wq.y*3.1+n*4.+sin(wq.x*.7)*.8);base*=.86+.2*n+.10*smoothstep(-.3,.6,st);base=mix(base,base*1.22,smoothstep(.62,.7,vn(wq*vec3(1.5,3.2,1.5)+7.)));}
else if(pt==1){float ck=mod(floor(q.x/1.5+100.)+floor(q.y/1.5+100.),2.);float e=vn(vec3(q*1.1,3.));base*=mix(.93,1.07,ck);base*=.94+.12*e;base=mix(base,base*vec3(1.18,1.12,.8),smoothstep(.6,.85,vn(vec3(wq.xz*.35,9.)))*.5);}
else if(pt==3){vec2 g=abs(fract(q/1.0+.5)-.5);float l=smoothstep(.0,.05,min(g.x,g.y));base*=mix(.82,1.03,l);float h=h13(vec3(floor(q+.5),2.));base*=.95+.09*h;}
else if(pt==4){float w=fract(q.y/.42);float l=smoothstep(.0,.09,min(w,1.-w));base*=mix(.55,1.,l)*(.88+.2*h13(vec3(floor(q.y/.42),1.,4.)));base*=.94+.08*sin(q.x*9.+h13(vec3(floor(q.y/.42),3.,4.))*20.);}
else if(pt==5){float v=q.y*1.1+abs(q.x)*.7+uTime*uFlow;float w=smoothstep(.42,.5,fract(v))-smoothstep(.92,1.,fract(v));base=mix(base,vec3(1.,.62,.12),w*.85);mt=mix(mt,.62,w);}
else if(pt==6){float v=vor(q*.55);base=mix(vec3(.93,1.,1.),base,smoothstep(.0,.09,v)*.75+.25);base*=.95+.1*vn(vec3(q*2.,1.));float gl2=pow(max(0.,sin(q.x*1.4+q.y*2.1+dot(V,vec3(6.,0.,6.)))),12.);base+=.10*gl2;}
else if(pt==7){float t=fract(q.y*.16-uTime*.22);vec3 r=.55+.45*cos(6.2832*(t+vec3(0.,.67,.33)));base=mix(r*r,vec3(1.),.12+.35*ln(abs(q.x)-1.,.05));mt=.78;}
else if(pt==8){vec2 g=q*.95;vec2 c=floor(g)+.5+.22*(vec2(h13(vec3(floor(g),1.)),h13(vec3(floor(g),5.)))-.5);float r=.2+.14*h13(vec3(floor(g),9.));base=mix(base,vec3(1.,.95,.88),1.-smoothstep(r,r+.05,length(g-c)));}
else if(pt==9){float n=vn(vec3(q*.9,2.));float v=vor(q*.42+n*.35);float g=1.-smoothstep(.015,.07+.03*sin(uTime*1.5+n*8.),v);float hot=smoothstep(.45,.75,vn(vec3(wq.xz*.22,uTime*.05)));base*=.85+.35*n;base=mix(base,vec3(1.,.36,.06),g*hot);mt=mix(mt,.8,g*hot);}
else if(pt==10){float w=sin(q.x*2.3+q.y*5.+3.*vn(vec3(q*.7,1.)));base*=.965+.05*w;base*=.94+.1*vn(vec3(q*6.,3.));}
else if(pt==11){float s=h13(floor(wq*22.));base*=.97+.05*vn(vec3(q*1.3,1.));base+=step(.992,s)*.5*pow(max(0.,sin(uTime*1.5+s*900.+dot(V,vec3(30.)))),4.);}
else if(pt==12){vec2 g=q/2.;vec2 c=fract(g)-.5;float ck=mod(floor(g.x+100.)+floor(g.y+100.),2.);base*=mix(.92,1.1,ck);float a=atan(c.x,c.y);float r=length(c);float st=.2+.085*cos(a*5.);float s=1.-smoothstep(st-.012,st+.012,r);base=mix(base,vec3(1.,.86,.48),s*ck*.7);float l=smoothstep(.0,.025,.5-max(abs(c.x),abs(c.y)));base=mix(base*1.5,base,l);}
else if(pt==13){float a=atan(q.x,q.y);float r=length(q);float s=step(.5,fract(a/1.0472));base*=mix(.82,1.08,s);base=mix(base,base*.65,ln(r-.7,.05)+ln(r-1.9,.04));base=mix(base,vec3(1.,.93,.7),1.-smoothstep(.32,.36,r));}
else if(pt==14){float v=vor(q*1.15+4.);base=mix(base*.45,base,smoothstep(.02,.085,v));base*=.9+.2*vn(vec3(q*3.,1.));}
else if(pt==15){float r=max(abs(q.x),abs(q.y));base=mix(base,vec3(1.),.5*ln(fract(r*1.6-uTime*.4)-.5,.05));}
`,uniforms:{uFlow:{value:.9}}}});return n||(hu.std=t),t}function uu(n,t,e,i){let s=new fc;for(let a of n){let o=Math.cos(a.yaw),c=Math.sin(a.yaw);Vf(s,a,t,(h,m,x)=>[a.x+h*o+x*c,a.y+m,a.z-h*c+x*o],e,i)}let r=new Bt(s.geo(),Wf());return r.castShadow=r.receiveShadow=!0,r.frustumCulled=!0,r}function qf(n,t,e,i){let s=new fc;Vf(s,n,t,(o,c,h)=>[o,c,h],e,i);let r=s.geo(),a=new Bt(r,Wf(n.timed||n.need||n.crumble));return a.castShadow=a.receiveShadow=!0,a}var Xf=n=>new B(...n),Nr=n=>new Mt(n),bv=`float h1(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.03+3.1;a*=.5;}return s;}`;function $f(n,t,e=512,i=0){let s=new Ee({side:ei,depthWrite:!1,depthTest:!1,toneMapped:!1,uniforms:{a:{value:Nr(t.sky[0])},b:{value:Nr(t.sky[1])},c:{value:Nr(t.sky[2])},sun:{value:Xf(t.sun).normalize()},sc:{value:Xf(t.sunCol)},cl:{value:t.clouds},st:{value:t.stars},au:{value:t.aurora},dk:{value:1-i*.8}},vertexShader:"varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`varying vec3 d;uniform vec3 a,b,c,sun,sc;uniform float cl,st,au,dk;${bv}
void main(){vec3 v=normalize(d);float y=v.y;vec3 col=mix(c,b,smoothstep(-.05,.28,y));col=mix(col,a,smoothstep(.2,.95,y));col=mix(col,mix(b,a,.35),smoothstep(-.04,-.5,y));
float sd=max(dot(v,sun),0.);col+=sc*(pow(sd,900.)*2.5+pow(sd,60.)*.28+pow(sd,7.)*.16);
if(st>0.){for(int k=0;k<2;k++){vec3 p=v*(k==0?70.:130.);vec3 i=floor(p);float h=h1(i+float(k)*17.);if(h>.965){vec3 o=vec3(h1(i+1.),h1(i+2.),h1(i+3.))*.5+.25;float r=length(p-i-o);col+=st*smoothstep(-.1,.25,y)*mix(vec3(1.,.85,.75),vec3(.75,.88,1.),h1(i+5.))*smoothstep(.16,0.,r)*(h-.96)*32.;}}
 float mw=exp(-pow(dot(v,normalize(vec3(.6,.5,-.62))),2.)*14.);col+=st*st*mw*fbm(v*5.)*vec3(.55,.35,.85)*smoothstep(0.,.3,y)*.8;}
if(au>0.){vec2 q=v.xz/max(y+.12,.05);for(int k=0;k<2;k++){float f=float(k);float w=abs(q.y*.55+sin(q.x*.9+f*2.)*.6+n3(vec3(q*.7,f))*1.2-.4-f*1.1);float s=exp(-w*3.2)*(.6+.4*n3(vec3(q.x*7.,f,1.)));col+=au*s*mix(vec3(.15,1.,.65),vec3(.55,.35,1.),smoothstep(.2,.8,y+f*.25))*smoothstep(.02,.35,y)*.6;}}
vec2 q=v.xz/(y+.18);if(y>-.02){float n=fbm(vec3(q*1.05,2.))+.22*fbm(vec3(q*4.,7.));float e=smoothstep(.62-cl*.12,.78-cl*.04,n);float l=smoothstep(.5,.95,fbm(vec3((q+sun.xz*.22)*1.05,2.))+.2);col=mix(col,mix(mix(vec3(1.),c,.25)*1.04+sc*.05,mix(b,c,.55),l),e*smoothstep(.0,.2,y)*.88);}
gl_FragColor=vec4(col*dk,1.);}`}),r=new Us(e,{type:di,generateMipmaps:!1}),a=new cs(.1,10,r),o=new zn,c=new Bt(new Hn(5,48,32),s);return o.add(c),a.update(n,o),s.dispose(),c.geometry.dispose(),r}var En=null;function Mv(){if(En)return En;let n=256,t=new Uint8Array(n*n*4),e=(()=>{let h=7;return()=>(h=h*16807%2147483647)/2147483647})(),i=h=>{let m=Float32Array.from({length:h*h},e);return(x,l)=>{let d=x*h,u=l*h,p=Math.floor(d),g=Math.floor(u),f=d-p,v=u-g;f=f*f*(3-2*f),v=v*v*(3-2*v);let _=m[g%h*h+p%h],b=m[g%h*h+(p+1)%h],M=m[(g+1)%h*h+p%h],S=m[(g+1)%h*h+(p+1)%h];return _+(b-_)*f+(M-_)*v+(_-b-M+S)*f*v}},s=h=>{let m=[h,h*2,h*4,h*8].map(i);return(x,l)=>m[0](x,l)*.5+m[1](x,l)*.27+m[2](x,l)*.15+m[3](x,l)*.08},r=s(8),a=s(6),o=s(4),c=Array.from({length:40},()=>[e(),e()]);for(let h=0;h<n;h++)for(let m=0;m<n;m++){let x=m/n,l=h/n,d=(h*n+m)*4,u=9,p=9;for(let g of c){let f=Math.abs(g[0]-x),v=Math.abs(g[1]-l);f=Math.min(f,1-f),v=Math.min(v,1-v);let _=Math.hypot(f,v);_<u?(p=u,u=_):_<p&&(p=_)}t[d]=r(x,l)*255,t[d+1]=a(x,l)*255,t[d+2]=o(x,l)*255,t[d+3]=Math.min(255,(p-u)*1500)}return En=new ss(t,n,n),En.wrapS=En.wrapT=gr,En.magFilter=ti,En.minFilter=Wn,En.generateMipmaps=!0,En.needsUpdate=!0,En}function Yf(n,t){let e={cloud:0,water:1,lava:2}[n.sea],i=new Ee({transparent:!0,depthWrite:e>0,uniforms:{tx:{value:Mv()},uTime:Vt.uTime,sun:Vt.uSun,sc:Vt.uSunCol,a:{value:Nr(n.seaC[0])},b:{value:Nr(n.seaC[1])},fog:Vt.uFog,fr:Vt.uFogR,hz:{value:Nr(n.sky[2])}},vertexShader:"varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}",fragmentShader:`varying vec3 w;uniform sampler2D tx;uniform float uTime;uniform vec3 sun,sc,a,b,fog,hz;uniform vec4 fr;
void main(){vec3 V=normalize(cameraPosition-w);float d=distance(cameraPosition.xz,w.xz);vec2 p=w.xz;vec3 c;float al=1.;
${e===0?"vec4 n=texture2D(tx,p*.0085+vec2(uTime*.0016,0.));vec4 m=texture2D(tx,p*.026-vec2(uTime*.0022,uTime*.001));float h=n.b*.7+m.b*.38;vec4 s=texture2D(tx,(p+sun.xz*9.)*.0085+vec2(uTime*.0016,0.));float l=clamp((h-s.b*.7-m.b*.3)*2.2+.45,0.,1.);c=mix(b,a,l)+sc*l*.05;al=smoothstep(.42,.66,h)*.95;":""}
${e===1?"vec4 n=texture2D(tx,p*.021+vec2(uTime*.009,uTime*.004));vec4 m=texture2D(tx,p*.05-vec2(uTime*.008,-uTime*.006));vec3 N=normalize(vec3((n.r-.5)*.5+(m.g-.5)*.5,1.,(n.g-.5)*.5+(m.r-.5)*.5));float fe=pow(1.-max(dot(N,V),0.),3.);float dp=texture2D(tx,p*.006).b;c=mix(b,a,smoothstep(.3,.65,dp+.12*(n.b-.5)));c=mix(c,hz,fe*.55);vec3 H=normalize(sun+V);c+=sc*pow(max(dot(N,H),0.),180.)*1.6;float ce=texture2D(tx,p*.045+N.xz*.12+vec2(uTime*.004)).a;c+=(1.-smoothstep(.02,.16,ce))*.20*(1.-smoothstep(30.,90.,d));":""}
${e===2?"vec2 o=vec2(texture2D(tx,p*.012+uTime*.002).b)*.25;float ce=texture2D(tx,p*.017+o+vec2(uTime*.0035,0.)).a;float ce2=texture2D(tx,p*.041-o*.7-vec2(uTime*.004)).a;float n=texture2D(tx,p*.02-vec2(uTime*.003)).b;float hot=1.-smoothstep(.05,.5,ce);hot=max(hot,(1.-smoothstep(.03,.3,ce2))*.55);c=mix(b*.38,a*1.05,hot*hot*hot*.95+.06*n);c+=vec3(.16,.03,.0)*(.5+.5*sin(uTime*.7+n*9.));":""}
float f=smoothstep(fr.x*1.2,fr.y*1.15,d);c=mix(c,fog,f*.9);${e?"al=1.-smoothstep(fr.y*1.5,fr.y*2.3,d);":"al=mix(al,1.,f*.6)*(1.-smoothstep(fr.y*1.4,fr.y*2.2,d));"}
gl_FragColor=vec4(c,al);
#include <colorspace_fragment>
}`}),s=new Bt(new Ls(360,40).rotateX(-Math.PI/2),i);return s.position.y=t,s.frustumCulled=!1,s.renderOrder=e?-1:5,s}function Zf(n,t){let e=t?.22:1;Vt.uExp.value=n.ex||1,Vt.uSun.value.set(...n.sun).normalize(),Vt.uSunCol.value.set(...n.sunCol).multiplyScalar(t?.12:1),Vt.uSky.value.set(...n.amb).multiplyScalar(e),Vt.uGnd.value.set(...n.gnd).multiplyScalar(e),Vt.uShade.value.set(...n.shade).multiplyScalar(t?.5:1),Vt.uRim.value.set(...n.rim).multiplyScalar(t?.35:1),Vt.uFog.value.set(n.fogC).multiplyScalar(t?.1:1),Vt.uFogLow.value.set(n.fogLow).multiplyScalar(t?.12:1)}var Me=Math.PI*2,oe=(n,t,e)=>n<t?t:n>e?e:n;var pi=(n,t)=>Math.atan2(Math.sin(n-t),Math.cos(n-t)),Jf=n=>n*n*(3-2*n);function Kf(n){return n.bx=n.x,n.by=n.y,n.bz=n.z,n.yaw||=0,n.byaw=n.yaw,n.h??=1.2,n.c=Math.min(n.c??(n.k==="isl"?2:1.1),n.w/2,n.d/2),n.active=!0,n.dx=n.dy=n.dz=n.dyaw=0,n.brk=-1,n.back=-1,n.warn=0,n.cs=Math.cos(n.yaw),n.sn=Math.sin(n.yaw),n}function jf(n,t,e){let i=n.x,s=n.y,r=n.z,a=n.yaw,o=n.mv;if(o){let h,m=(t/o.per+(o.ph||0))%1;if(o.t==="stop"){let x=(m+1)%1;h=x<.38?Jf(x/.38):x<.5?1:x<.88?1-Jf((x-.5)/.38):0,h=h*2-1}else if(o.t==="circ"){let x=m*Me;n.x=n.bx+Math.cos(x)*o.r,n.z=n.bz+Math.sin(x)*o.r,n.y=n.by+(o.y||0)*Math.sin(x*(o.f||1)),h=null}else h=Math.sin(m*Me);h!==null&&(n.x=n.bx+(o.x||0)*h,n.y=n.by+(o.y||0)*h,n.z=n.bz+(o.z||0)*h)}n.spin&&(n.yaw=n.byaw+n.spin*t,n.cs=Math.cos(n.yaw),n.sn=Math.sin(n.yaw)),n.sink&&(n.sk=n.sk||0,n.y=n.by-n.sk);let c=!0;if(n.warn=0,n.timed){let h=((t+(n.timed.ph||0))%n.timed.per+n.timed.per)%n.timed.per;c=h<n.timed.on,c&&h>n.timed.on-1.2&&(n.warn=1),!c&&h>n.timed.per-.5&&(n.warn=2)}n.crumble&&(n.brk>=0&&(n.warn=1,t>=n.brk&&(n.brk=-1,n.back=t+3)),n.back>=0&&(c=!1,t>=n.back&&(n.back=-1,c=!0))),n.need==="on"?c=e:n.need==="off"&&(c=!e),n.active=c,n.dx=n.x-i,n.dy=n.y-s,n.dz=n.z-r,n.dyaw=n.spin?n.yaw-a:0}var du={x:0,z:0},kr={d:0,nx:0,nz:0};function Qf(n,t,e){let i=t-n.x,s=e-n.z;return du.x=i*n.cs-s*n.sn,du.z=i*n.sn+s*n.cs,du}function Li(n,t,e){let i=Qf(n,t,e),s=n.w/2-n.c,r=n.d/2-n.c,a=Math.abs(i.x)-s,o=Math.abs(i.z)-r,c=i.x<0?-1:1,h=i.z<0?-1:1,m,x;if(a>0&&o>0){let l=Math.hypot(a,o)||1e-6;kr.d=l-n.c,m=c*a/l,x=h*o/l}else a>o?(kr.d=a-n.c,m=c,x=0):(kr.d=o-n.c,m=0,x=h);return kr.nx=m*n.cs+x*n.sn,kr.nz=-m*n.sn+x*n.cs,kr}function bi(n,t,e){if(!n.rise)return n.y;let i=Qf(n,t,e);return n.y+n.rise*(oe(i.z/(n.d-.6)+.5,0,1)-1)}function ii(n,t,e){return[n.x+t*n.cs+e*n.sn,n.z-t*n.sn+e*n.cs]}function Oa(n,t,e,i,s=.1){let r=null,a=-1e9;for(let o of n)if(!(!o.active||o.wall)&&Li(o,t,i).d<s){let c=bi(o,t,i);c<=e+.3&&c>a&&(a=c,r=o)}return r?{s:r,y:a}:null}var{sin:Rt,cos:Bs,abs:Hs,max:Xn,min:wi,PI:ps,exp:pc}=Math,Sv="vec3 hs(vec3 c,float h,float s,float v){const vec3 k=vec3(.57735);float a=cos(h*6.2832),b=sin(h*6.2832);c=c*a+cross(k,c)*b+k*dot(k,c)*(1.-a);float l=dot(c,vec3(.3,.59,.11));return max(mix(vec3(l),c,s)*v,0.);}";function wv(n,t,e){let i={uSkin:{value:new ne(t?.h||0,t?.s??1,t?.v??1,t?.gold||0)}},s=hc(e&&Os(n+"~")?n+"~":n,{extra:{key:"hero",uniforms:i,pars:"uniform vec4 uSkin;"+Sv,frag:"{float mx=max(base.r,max(base.g,base.b)),mn=min(base.r,min(base.g,base.b));float st=(mx-mn)/(mx+.001);float w=smoothstep(.35,.6,st)*step(mt,.505);vec3 cc=hs(base,uSkin.x,uSkin.y,uSkin.z);if(uSkin.w>.5){float l=dot(base,vec3(.35,.55,.1));cc=vec3(1.,.66,.16)*(.35+1.1*l);mt=mix(mt,.42,w);}base=mix(base,cc,w);}"}});return s.uSkin=i.uSkin,s}var mc=(n,t,e,i,s=180,r=14)=>{let a=n[t+"V"]||0,o=(e-n[t])*s-a*r;n[t+"V"]=a+o*i,n[t]+=n[t+"V"]*i},Fr=class{constructor(t,e,i){this.id=t,this.m=wv(t,e,i),this.g=new Ue,this.g.add(this.m),this.t=0,this.run=0,this.sq=1,this.lean=0,this.roll=0,this.blink=2,this.f=0,this.win=0,this.look=0,this.spin=0,this.arm=0,this.ear=0}update(t,e,i){e=wi(e,.05);let s=this.m.bones,r=this.m.bones,a=L=>r[L].userData.rest;this.t+=e;let o=this.t,c=this.g;c.position.set(t.x,t.y,t.z);let h=pi(t.face,this.f);this.f+=h*(1-pc(-e*18));let m=!!t.on,x=t.speed||0,l=wi(1.3,x/6.6);this.run+=e*(6+x*1.75)*(x>.3?1:0);let d=this.run,u=Rt(d),p=Bs(d),g=m?1:oe(1+t.vy*.018,.86,1.2);t.pound&&(g=t.poundT>0?.85:1.22),m&&this.was===!1&&(this.sqV=-wi(5.5,1.5+Hs(this.vy||0)*.22)),!m&&this.was&&(this.sqV=3),this.was=m,this.vy=t.vy,mc(this,"sq",g,e);let f=oe(this.sq,.55,1.45),v=1/Math.sqrt(f);this.m.scale.set(v,f,v),mc(this,"roll",oe(-h*3*l,-.4,.4),e,120,14),this.lean+=((m?l*.2:t.dash>0?.75:t.glide?.5:oe(-t.vy*.012,-.12,.2))-this.lean)*wi(1,e*12),this.spin=t.pound?this.spin+e*(t.poundT>0?34:0):0;let _=!m&&t.airJ<1&&t.vy>0&&!t.pound&&this.id!=="mira"?oe(1-t.vy/9.4,0,1)*ps*2:0;c.rotation.set(0,this.f,0),this.m.rotation.set(t.pound&&t.poundT>0?this.spin*.6:this.lean+_,0,this.roll),this.m.position.y=_||t.pound&&t.poundT>0?.5-Bs(this.m.rotation.x)*.5:0,this.m.position.z=_?-Rt(_)*.5:0;let b=m&&x<.3,M=Rt(o*2.2),S=this.win?wi(1,this.win*3):0;this.win&&(this.win+=e),s.body.position.y=a("body").y+(b?M*.008:m?Hs(p)*.07*l:0)+S*Hs(Rt(o*7))*.16,s.body.rotation.y=m?u*.16*l:0,s.body.rotation.z=b?Rt(o*1.1)*.02:0,s.head.rotation.x=-this.lean*.55+(b?M*.025:p*.03*l)+(m?0:oe(t.vy*.02,-.25,.25)),s.head.rotation.y=-s.body.rotation.y*.7+(b?Rt(o*.55)*.3*Xn(0,Rt(o*.23)):0),s.head.rotation.z=b?Rt(o*.9)*.035:0;let y=(L,I)=>{let k=r[L],z=a(L);if(m&&!b)k.position.set(z.x,z.y+Xn(0,Bs(I))*.15*l,z.z+Rt(I)*.24*l),k.rotation.x=-Rt(I)*.5*l+Xn(0,Bs(I))*.5*l;else if(m)k.position.lerp(z,.4),k.rotation.x*=.7;else{let V=oe(t.vy*.03,-.2,.25);k.position.set(z.x*1.1,z.y+(L==="footL"?.1:.02)+Xn(0,V)*.2,z.z+(L==="footL"?.1:-.12)),k.rotation.x=L==="footL"?-.3:.7}};y("footL",d),y("footR",d+ps);let w=(L,I,k)=>{let z=r[L],V=0,O=0;S?O=I*(2.2+Rt(o*9+I)*.25):t.glide?(O=I*1.45,V=Rt(o*9)*.1):t.pound?O=I*(t.poundT>0?.4:2.3):t.dash>0?(V=1.1,O=I*.5):m?b?O=I*(.12+M*.04):(V=-Rt(k)*1*l,O=I*.3):O=I*(t.vy>0?1.9:1.25+Rt(o*16)*.2),this.arm>0&&(V=-1.9*Rt(wi(1,this.arm*3)*ps*.5),O=I*.2),z.rotation.x+=(V-z.rotation.x)*wi(1,e*18),z.rotation.z+=(O-z.rotation.z)*wi(1,e*18)};this.arm=Xn(0,this.arm-e),w("armL",1,d),w("armR",-1,d+ps),mc(this,"ear",oe(-t.vy*.05-(m?l*.22:0),-.7,.8)*(this.id==="mira"?1.2:1),e,90,8);let C=this.ear;t.glide?(s.exL.rotation.z=-.9+Rt(o*20)*.3,s.exR.rotation.z=.9-Rt(o*20)*.3):(s.exL.rotation.z=-C*.5+Rt(o*1.7)*.03,s.exR.rotation.z=C*.5-Rt(o*1.7)*.03),s.exL.rotation.x=s.exR.rotation.x=-Hs(C)*.3-l*.12,s.tail.rotation.y=Rt(m&&!b?d:o*2)*(b?.22:.35),s.tail.rotation.x=-C*.5,this.blink-=e,this.blink<-.12&&(this.blink=1.6+(Rt(o*13)+1)*1.8);let A=t.inv>1.2&&i,P=S||A?.25:this.blink<0?.1:1;s.eyes.scale.y+=(P-s.eyes.scale.y)*wi(1,e*40),s.mouth.scale.setScalar(S?1.45:!m&&t.vy>2?1.25:A?.7:1),this.m.visible=!(t.inv>0&&t.inv<1.75&&Rt(t.inv*34)>.45)&&!t.out,t.fly&&(this.m.rotation.x=o*9,this.m.position.y=.4)}},gc=class{constructor(t,e){this.f=t,this.m=hc(e&&Os(t.type+"~")?t.type+"~":t.type),this.g=new Ue,this.g.add(this.m),this.t=t.ph||0,this.sq=1,t.mini&&this.g.scale.setScalar(.9)}update(t,e,i){let s=this.f,r=this.m.bones,a=this.g;this.t+=t;let o=this.t;if(a.visible=!s.hidden&&!(s.dead>.5)&&i,!a.visible)return;a.position.set(s.x,s.y,s.z),a.rotation.y=s.a;let c=this.m,h=s.stun>0,m=1,x=1;if(c.position.set(0,0,0),c.rotation.set(0,0,0),s.dead){let u=wi(1,s.dead/.4);c.scale.set(1+u*.6,Xn(.08,1-u*1.1),1+u*.6),c.material.flash.value.set(1,1,1,u*.8),u>=1&&(a.visible=!1);return}let l=u=>r[u]?.rotation,d=h?Rt(o*26)*.1:0;switch(s.type){case"hopsa":m=s.jy>0?1+oe(s.vy*.035,-.12,.22):1-.22*Xn(0,Rt(oe(1-s.tm/.85,0,1)*ps)),x=1/Math.sqrt(m),r.ex&&(l("ex").z=Rt(o*5)*.15);break;case"flatter":{let u=Rt(o*(h?4:17))*.75;l("L").z=u,l("R").z=-u,c.position.y=Rt(o*3)*.05;break}case"dornling":l("L").x=Rt(o*9)*.6,l("R").x=-Rt(o*9)*.6,c.rotation.z=Rt(o*9)*.05;break;case"rollo":s.st==="run"?r.body.rotation.x=(r.body.rotation.x+t*15)%(ps*2):(r.body.rotation.x=0,s.st==="ready"&&(c.position.x=Rt(o*60)*.04,m=.9),s.st==="dizzy"&&(c.rotation.z=Rt(o*7)*.18));break;case"spucker":{let u=s.spit>0?Rt(s.spit/.3*ps):0,p=s.tm<.5&&s.tm>0?1-s.tm/.5:0;m=1-p*.18+u*.3,x=1+p*.14-u*.1,r.body.rotation.x=-p*.25+u*.3,r.body.rotation.z=Rt(o*1.8)*.06;break}case"zwick":l("L").x=Rt(o*8)*.35,l("R").x=-Rt(o*8)*.35,c.position.y=Hs(Rt(o*12))*.04,c.rotation.z=Rt(o*12)*.05;break;case"glutling":m=1+oe(Bs(o*6)*.1,-.1,.1),a.visible=s.jy>-.8;break;case"frosti":c.rotation.z=Rt(o*4)*.1,c.rotation.x=wi(.3,Math.hypot(s.vx,s.vz)*.06);break}c.scale.set(x,m,x),c.rotation.z+=d,c.material.flash.value.set(.55,.85,1,h?.35+.15*Rt(o*20):0),r.eyes&&(r.eyes.scale.y=h?.25:Rt(o*.9+s.ph)>.985?.1:1)}},xc=class{constructor(t,e){this.B=t,this.m=hc(e&&Os(t.id+"~")?t.id+"~":t.id),this.g=new Ue,this.g.add(this.m),this.t=0,this.sq=1,this.nod=0,this.a=t.a,this.L=0,this.R=0}update(t,e){let i=this.B,s=this.m.bones,r=this.m;this.t+=t;let a=this.t,o=i.tm,c=i.mode;this.g.position.set(i.x,i.y,i.z),this.a+=pi(i.a,this.a)*wi(1,t*14),this.g.rotation.y=this.a;let h=1+Rt(a*2.4)*.02,m=Rt(a*2)*.08,x=-m,l=0,d=0,u=0,p=0,g=1,f=M=>oe(o/M,0,1);switch((i.id==="nox"||i.id==="spora")&&(u=.18+Rt(a*1.8)*.16),c){case"sleep":h=.94+Rt(a*1.4)*.03,l=.18;break;case"roar":l=-.3*Rt(wi(1,o/.4)*ps/2),m=-1.2,x=1.2,p=.04,g=1.5;break;case"leap":{let M=i.act[1];o<M?(h=1-.25*f(M),m=.5,x=-.5):o<M+.8?(h=1.18,m=-1.5,x=1.5):h=1-.3*pc(-(o-M-.8)*5);break}case"ringx":{let M=(o-.95)/1.15,S=M<0?f(.95):M%1;m=-1.7*S,x=-m,M>=0&&S<.2&&(m=.4,x=-.4,h=.8),u+=M<0||S>.2?S*.6:0;break}case"beam":d=o>1?Rt(a*3)*.1:0,m=-1,x=1,p=o<1?.03:0;break;case"spores":case"bombs":case"shards":m=-1.1-Rt(a*12)*.4,x=1.1+Rt(a*12)*.4,l=-.15,g=1.4;break;case"bubbles":case"snow":l=o<.5?-.25*f(.5):.2*pc(-(o-.5)*3),m=-.6,x=.6,g=1.6;break;case"charge":o<1?(p=.06,l=-.2,m=-.8,x=.8,h=.92):(l=.35,m=Rt(a*26)*.5,x=Rt(a*26)*.5,u=Hs(Rt(a*22))*.1);break;case"bite":l=o<i.act[1]?-.5*f(i.act[1]):.9,g=1.8;break;case"minis":m=x=0,h=1+.12*Rt(o*10);break;case"weak":l=.22+Rt(a*5)*.06,d=Rt(a*3.4)*.25,m=.35,x=-.35,h=.92,u*=.2;break;case"ouch":h=1-.45*pc(-o*4)*Bs(o*18),p=.05,m=-1.5,x=1.5;break}if(i.dead){let M=oe(i.tm/2.2,0,1);p=.08*(1-M),this.g.scale.setScalar(Xn(.01,1-M*M)),d=i.tm*i.tm*6,u=M*1.2,r.material.flash.value.set(1,1,1,M),M>=1&&(this.g.visible=!1)}else{let M=i.hitT>0?.8*Hs(Rt(i.hitT*25)):0;r.material.flash.value.set(M?1:.35,M?1:.7,1,M||(i.weak?.22+.12*Rt(a*6):0))}mc(this,"sq",h,t,260,18);let _=wi(1,t*14);this.nod+=(l-this.nod)*_,this.L+=(m-this.L)*_,this.R+=(x-this.R)*_;let b=1/Math.sqrt(Xn(.3,this.sq));r.scale.set(b,this.sq,b),r.position.set(Rt(a*70)*p,u,Bs(a*57)*p),r.rotation.set(0,d,0),s.body.rotation.x=this.nod,s.L.rotation.z=this.L,s.R.rotation.z=this.R,s.eyes.scale.y=c==="sleep"?.08:i.weak?.35:Rt(a*.8)>.985?.1:1,s.ex&&(i.id==="nox"?s.ex.rotation.y=a*1.2:s.ex.rotation.z=Rt(a*2.1)*.05)}};var QM=new Mt,tp={},Tv=n=>tp[n]||(tp[n]=new Mt(n)),yc=class{constructor(t=420){this.n=t,this.P=Array.from({length:t},()=>({l:0})),this.i=0;let e=new Sa;e.setAttribute("position",new xe(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),e.setIndex([0,1,2,0,2,3]),this.a=new On(new Float32Array(t*4),4).setUsage(Na),this.b=new On(new Float32Array(t*4),4).setUsage(Na),this.c=new On(new Float32Array(t*3),3).setUsage(Na),e.setAttribute("a",this.a),e.setAttribute("b",this.b),e.setAttribute("c",this.c),e.instanceCount=0,this.m=new Bt(e,new Ee({transparent:!0,depthWrite:!1,blending:ul,blendSrc:dl,blendDst:Ta,uniforms:{},vertexShader:"attribute vec4 a,b;attribute vec3 c;varying vec2 q;varying vec3 vc;varying vec4 vb;void main(){q=position.xy;vc=c;vb=b;vec4 p=viewMatrix*vec4(a.xyz,1.);float s=sin(b.x),k=cos(b.x);p.xy+=mat2(k,s,-s,k)*position.xy*a.w;gl_Position=projectionMatrix*p;}",fragmentShader:`varying vec2 q;varying vec3 vc;varying vec4 vb;void main(){float r=length(q),a=0.;int s=int(vb.y+.5);vec3 c=vc;if(s==0)a=smoothstep(1.,.75,r);else if(s==1){a=exp(-r*r*4.)-.018;}else if(s==2){float t=abs(mod(atan(q.x,q.y)+.62832,1.256637)-.62832);a=1.-smoothstep(-.1,0.,dot(r*vec2(cos(t),sin(t))-vec2(1.,0.),vec2(.4667,.8844)));c=mix(c,vec3(1.),.4*(1.-r));}else if(s==3){a=smoothstep(1.,.93,r)*smoothstep(.72,.84,r);}else if(s==4){a=smoothstep(1.,.6,length(q*vec2(1.,2.1)));}else if(s==5){a=smoothstep(1.,.0,abs(q.x)*9.)*smoothstep(1.,.2,abs(q.y));}else{a=smoothstep(1.,.92,r)*(.16+.8*smoothstep(.55,1.,r));a+=.8*smoothstep(.22,.1,length(q-vec2(-.4,.42)));}a=clamp(a,0.,1.)*vb.z;if(a<.004)discard;gl_FragColor=vec4(c*a,a*vb.w);
#include <colorspace_fragment>
}`})),this.m.frustumCulled=!1,this.m.renderOrder=8}add(t){let e=this.P[this.i=(this.i+1)%this.n];e.x=t.x,e.y=t.y,e.z=t.z,e.vx=t.vx||0,e.vy=t.vy||0,e.vz=t.vz||0,e.g=t.g||0,e.dr=t.dr??1,e.s0=t.s??.2,e.s1=t.s1??0,e.L=e.l=t.l??.7,e.c=Tv(t.c||"#ffffff"),e.sh=t.sh??1,e.r=t.r??Math.random()*6,e.vr=t.vr||0,e.al=t.al??1,e.ad=t.add?0:1,e.sw=t.sw||0,e.k=t.k||1,e.to=t.to}burst(t,e,i,s=0,r=1){for(let a=0;a<t;a++){let o=Math.random()*6.283,c=Math.random()*2-1,h=Math.sqrt(1-c*c)*i*(.5+Math.random()*.6);this.add({...e,vx:Math.cos(o)*h*r,vz:Math.sin(o)*h*r,vy:c*i*.6+s,s:(e.s||.2)*(.6+Math.random()*.7),vr:(Math.random()-.5)*8,l:(e.l||.7)*(.7+Math.random()*.5),c:Array.isArray(e.c)?e.c[a%e.c.length]:e.c})}}step(t,e){let i=0,s=this.a.array,r=this.b.array,a=this.c.array;for(let o of this.P){if(o.l<=0||(o.l-=t,o.l<=0))continue;let c=Math.exp(-o.dr*t);if(o.vx*=c,o.vz*=c,o.vy=o.vy*c-o.g*t,o.to){let l=o.to,d=1-o.l/o.L;o.vx+=(l.x-o.x)*d*60*t,o.vy+=(l.y+.6-o.y)*d*60*t,o.vz+=(l.z-o.z)*d*60*t}o.x+=o.vx*t+(o.sw?Math.sin(e*2+o.r)*o.sw*t:0),o.y+=o.vy*t,o.z+=o.vz*t,o.r+=o.vr*t;let h=1-o.l/o.L,m=i*4;s[m]=o.x,s[m+1]=o.y,s[m+2]=o.z,s[m+3]=o.s0+(o.s1-o.s0)*h,r[m]=o.r,r[m+1]=o.sh,r[m+2]=o.al*Math.min(1,h*12)*Math.min(1,(1-h)*3),r[m+3]=o.ad;let x=o.ad?1:1.5;a[i*3]=o.c.r*x,a[i*3+1]=o.c.g*x,a[i*3+2]=o.c.b*x,i++}this.m.geometry.instanceCount=i,this.a.needsUpdate=this.b.needsUpdate=this.c.needsUpdate=!0,this.m.visible=i>0}clear(){for(let t of this.P)t.l=0}};function cn(n,t="#ffffff"){let e={shadow:"float a=.42*(1.-smoothstep(.55,1.,r));gl_FragColor=vec4(0.02,0.03,.12,a*k);",mark:"float p=fract(t*2.);float a=.28+.5*step(r,k)+smoothstep(.86,.9,r)*.9;a*=1.-smoothstep(.97,1.,r);gl_FragColor=vec4(c,min(a,.95));",wave:"float a=smoothstep(.6,.96,r)*(1.-smoothstep(.96,1.,r));gl_FragColor=vec4(c*1.5,a*k);",target:"float a=smoothstep(.72,.8,r)*(1.-smoothstep(.93,1.,r));gl_FragColor=vec4(c,a*k);",glow:"float a=pow(max(0.,1.-r),2.);gl_FragColor=vec4(c*1.4,a*k);"}[n],i=new Bt(new Ii(2,2).rotateX(-Math.PI/2),new Ee({transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:{c:{value:new Mt(t)},k:{value:1},t:Vt.uTime},vertexShader:"varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`varying vec2 q;uniform vec3 c;uniform float k,t;void main(){float r=length(q);${e}
#include <colorspace_fragment>
}`}));return i.renderOrder=3,i.k=i.material.uniforms.k,i}var ni=[{id:"kiko",name:"Kiko",color:"#1fc7c4",speed:6.6,jump:1,pulse:3.9,cd:1.4,de:"Der Sternenw\xE4chter. Sein Sternenpuls reicht am weitesten.",en:"The star guardian. His star pulse reaches farthest.",p:"Gro\xDFer Puls",pe:"Wide pulse"},{id:"mira",name:"Mira",color:"#a98cf0",speed:6.4,jump:1.05,pulse:3.1,cd:1.4,glide:!0,de:"Die Mondh\xFCterin springt h\xF6her und gleitet mit ihren Ohren, wenn du SPRUNG h\xE4ltst.",en:"The moon keeper jumps higher and glides on her ears while you hold JUMP.",p:"Gleiten",pe:"Glide"},{id:"boro",name:"Boro",color:"#f0a53a",speed:6.4,jump:1,pulse:3.4,cd:1.6,shield:1,wave:1.5,de:"Der Felsenfreund. Sein Schild f\xE4ngt einen Treffer ab, sein Stampfer bebt weiter.",en:"The rock friend. His shield absorbs one hit and his pound shakes a wider area.",p:"Schild + Beben",pe:"Shield + quake"},{id:"lumi",name:"Lumi",color:"#ff7d9c",speed:7,jump:1,pulse:3.1,cd:1,dash:2,de:"Die Morgenbotin l\xE4uft am schnellsten und kann in der Luft zweimal sprinten.",en:"The dawn messenger runs fastest and can dash twice in the air.",p:"Doppelsprint",pe:"Double dash"}],Wi=n=>ni.find(t=>t.id===n)||ni[0],qi=[{id:0,de:"Original",en:"Original",cost:0,h:0,s:1,v:1},{id:1,de:"Morgenrot",en:"Sunrise",cost:300,h:.42,s:1.05,v:1},{id:2,de:"Waldgeist",en:"Forest spirit",cost:600,h:-.18,s:1,v:.95},{id:3,de:"Mitternacht",en:"Midnight",cost:1e3,h:.14,s:.8,v:.5},{id:4,de:"Zuckerwatte",en:"Cotton candy",cost:1500,h:.28,s:.62,v:1.18},{id:5,de:"Goldstern",en:"Gold star",cost:2500,h:0,s:1,v:1,gold:1}];var{sin:ge,cos:Ze,min:We,max:Di,PI:si,abs:ep,hypot:$n}=Math,Gs=["#ff5f8a","#ffb52e","#49d66a","#3fb4ff","#b06cff"],Ev=n=>()=>(n=(n*16807+11)%2147483647)/2147483647;function An(n,t,e=0){n.index&&(n=n.toNonIndexed());let i=n.attributes.position.count,s=new Float32Array(i*4),r=new Float32Array(i).fill(1),a=n.attributes.position;for(let o=0;o<i;o++){let c=typeof t=="function"?t(a.getX(o),a.getY(o),a.getZ(o)):t,h=parseInt(c.slice(1),16);s[o*4]=(h>>16)/255,s[o*4+1]=(h>>8&255)/255,s[o*4+2]=(h&255)/255,s[o*4+3]=e}return n.setAttribute("aCol",new xe(s,4)),n.setAttribute("aAo",new xe(r,1)),n}function Av(n,t=e=>e){let e=0,i=0,s=n.map(d=>{let u=za(t(d.n));return e+=u.attributes.position.count,i+=u.index.count,[d,u]}),r=new Float32Array(e*3),a=new Int8Array(e*4),o=new Uint8Array(e*4),c=new Float32Array(e),h=new Uint32Array(i),m=0,x=0;for(let[d,u]of s){let p=u.attributes.position,g=u.attributes.normal,f=u.attributes.aCol,v=u.attributes.aAo,_=Ze(d.r),b=ge(d.r),M=d.s;for(let y=0;y<p.count;y++){let w=p.getX(y)*M,C=p.getZ(y)*M,A=g.getX(y),P=g.getZ(y),L=m+y;r[L*3]=d.x+w*_+C*b,r[L*3+1]=d.y+p.getY(y)*M,r[L*3+2]=d.z-w*b+C*_,a[L*4]=(A*_+P*b)*127,a[L*4+1]=g.getY(y)*127,a[L*4+2]=(-A*b+P*_)*127,o[L*4]=f.getX(y)*255,o[L*4+1]=f.getY(y)*255,o[L*4+2]=f.getZ(y)*255,o[L*4+3]=f.getW(y)*255,c[L]=v.getX(y)}let S=u.index;for(let y=0;y<S.count;y++)h[x++]=S.getX(y)+m;m+=p.count}let l=new Ie;return l.setAttribute("position",new xe(r,3)),l.setAttribute("normal",new xe(a,4,!0)),l.setAttribute("aCol",new xe(o,4,!0)),l.setAttribute("aAo",new xe(c,1)),l.setIndex(new xe(h,1)),l.computeBoundingSphere(),l}var zr=n=>Os(n+"~")?n+"~":n,fu={},qe=(n,t)=>fu[n]||(fu[n]=t()),Rv=()=>qe("gem",()=>{let n=[],e=(c,h,m)=>Array.from({length:6},(x,l)=>[Ze((l+m)/6*Me)*c,h,ge((l+m)/6*Me)*c]),i=e(.3,.12,0),s=e(.17,.42,0),r=[0,.47,0],a=[0,-.5,0];for(let c=0;c<6;c++){let h=(c+1)%6;n.push(...i[c],...s[c],...i[h],...s[c],...s[h],...i[h],...s[c],...r,...s[h],...i[c],...i[h],...a)}let o=new Ie;return o.setAttribute("position",new Jt(n,3)),o.computeVertexNormals(),An(o,"#ffffff",.62)}),ip=(n,t=1)=>new Is({color:new Mt(n).multiplyScalar(t),toneMapped:!1}),Cv=n=>new Ee({transparent:!0,side:Ye,depthWrite:!1,uniforms:{t:Vt.uTime,k:{value:0},c:{value:new Mt(n)}},vertexShader:"varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`varying vec2 q;uniform float t,k;uniform vec3 c;void main(){float r=length(q),a=atan(q.x,q.y);float s=sin(a*3.+r*9.-t*5.)*.5+.5;float s2=sin(a*5.-r*14.+t*7.)*.5+.5;vec3 o=mix(c,vec3(1.,.95,.75),s*s2);o+=pow(1.-r,3.)*1.6;float al=(1.-smoothstep(.9,1.,r))*k*(.55+.45*s);gl_FragColor=vec4(o*1.3,al);
#include <colorspace_fragment>
}`}),np=(n,t)=>new Ee({transparent:!0,side:Ye,depthWrite:!1,uniforms:{t:Vt.uTime,c:{value:new Mt(n)},d:{value:new Mt(t)}},vertexShader:"varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`varying vec2 q;uniform float t;uniform vec3 c,d;float h(float x){return fract(sin(x*91.7)*4371.5);}void main(){float x=q.x*11.;float i=floor(x);float f=fract(x);float s=smoothstep(.1,.5,f)*smoothstep(1.,.6,f);float v=fract(q.y*(1.4+h(i))+t*(.7+.4*h(i+3.))+h(i+7.));vec3 o=mix(c,d,s*smoothstep(.5,1.,v)+smoothstep(.93,1.,q.y));float a=(.55+.4*s*v)*smoothstep(0.,.45,q.y)*smoothstep(0.,.06,q.x)*smoothstep(1.,.94,q.x);gl_FragColor=vec4(o,a);
#include <colorspace_fragment>
}`});function Iv(n,t){let e=document.createElement("canvas");e.width=e.height=64;let i=e.getContext("2d");i.fillStyle=t||"#fff";for(let a=0;a<n;a++){let o=n<2?0:15,c=a/n*Me-si/2;i.beginPath(),i.arc(32+Ze(c)*o,32+ge(c)*o,8.5,0,Me),i.lineWidth=6,i.strokeStyle="#2b2358",i.stroke(),i.fill()}let s=new Ps(e);s.colorSpace=He;let r=new Cs(new ns({map:s,depthWrite:!1}));return r.scale.setScalar(.8),r}var Ba=class{constructor(t,e,i={}){this.R=t,this.w=e,this.q=i.q??2;let s=e.L,r=this.T=Hf[s.w],a=e.solids;this.o=i,this.scene=new zn;let o=this.scene;this.disp=[],this.t=0,fu.n=0,this.dark=!!s.dark,this.cave=!!s.cave,Zf(r,s.dark?1:0),Vt.uFogR.value.set(...r.fog),s.cave&&(Vt.uFogR.value.set(20,90,-16,-3),Vt.uFog.value.set("#2b3f8a"),Vt.uFogLow.value.set("#5a7fd0"),Vt.uSky.value.multiplyScalar(.85));let c=a.map(p=>p.y-(p.lift||0));this.seaY=We(...c)+r.seaDy,Vt.uFogR.value.z+=this.seaY+12,Vt.uFogR.value.w+=this.seaY+11,Vt.uLamp.value.set(1,.84,.6,s.dark?1.15:0),Vt.uCut.value=1,Vt.uGlow.value=1,Vt.uHero.value.set(0,-99,0),this.sky=$f(t,r,this.q>1?1024:512,s.dark?.9:s.cave?.5:0),o.background=this.sky.texture,this.disp.push(this.sky),this.sea=Yf(r,this.seaY),o.add(this.sea);let h=this.sun=new Ma(16777215,1);h.castShadow=this.q>0;let m=h.shadow;m.mapSize.setScalar(this.q>1?2048:1024),Object.assign(m.camera,{left:-17,right:17,top:17,bottom:-17,near:1,far:80}),m.bias=-.0012,m.normalBias=.03,m.radius=2.2,o.add(h,h.target);let x=[],l=[];for(let p of a)p._in=-1,(p.mv||p.spin||p.timed||p.crumble||p.need||p.sink||p.crate?l:x).push(p);let d=[.6,.85,1.1][this.q];for(let p=0;p<x.length;p+=9){let g=uu(x.slice(p,p+9),r,d,this.seaY);o.add(g),this.disp.push(g.geometry)}let u={};this.dyn=l.map(p=>{let g;if(p.crate)g=Ua(this.q>1?"kiste":zr("kiste")),g.position.set(p.x,p.y-1,p.z),g.rotation.y=p.yaw;else{let f=[p.k,p.w,p.d,p.c,p.h,!!p.mv,!!p.ice,!!p.timed,!!p.crumble,!!p.need,!!p.sink,p.k==="cap"?p.i%4:0].join();g=qf({...p,i:p.i},r,d,this.seaY),u[f]?(g.geometry.dispose(),g.geometry=u[f]):(u[f]=g.geometry,this.disp.push(g.geometry)),p.k==="rain"&&(g.castShadow=!1)}return o.add(g),{s:p,m:g,a:p.active?1:0,r:p.w+p.d}}),this.items(s,e),this.decor(s,e),this.fx=new yc([220,360,520][this.q]),o.add(this.fx.m),this.actors=e.players.map(p=>new Fr(p.hero.id,qi[i.skins?.[p.i]||0],this.q<1));for(let p of this.actors)o.add(p.g),p.sh=cn("shadow"),p.tg=cn("target",Wi(p.id).color),p.sh.scale.setScalar(.46),p.tg.scale.setScalar(.55),o.add(p.sh,p.tg);this.foes=new Map,e.foes.forEach(p=>this.foe(p)),e.boss&&(this.boss=new xc(e.boss,this.q<1),o.add(this.boss.g),this.beam=[]),this.rings=[],this.shots=new Map,this.marks=[],this.waves=[],this.cam=new yi(46,1,.3,700),this.yaw=e.start.f,this.pt=.37,this.dist=8.6,this.user=0,this.uT=0,this.shake=0,this.tx=new B(e.players[0].x,e.players[0].y,e.players[0].z),this.intro=0,this.mote=0,this.first=1}foe(t){let e=new gc(t,this.q<1);return e.sh=cn("shadow"),e.sh.scale.setScalar(t.r*1.25),this.scene.add(e.g,e.sh),this.foes.set(t,e),e}add(t,e){return t.position.set(e.x,e.y,e.z),this.scene.add(t),t}items(t,e){let i=this.T,s=this.q<1,r=u=>Ua(s?zr(u):u),a=(u,p=!1)=>(u.castShadow=p,u);this.gems=e.gems.map((u,p)=>{let g=new Bt(Rv(),on({tint:0}));g.material.emi.value.set(Gs[p]).multiplyScalar(.55),g.geometry=g.geometry.clone();let f=g.geometry.attributes.aCol,v=new Mt().setStyle(Gs[p]);v.convertLinearToSRGB();for(let M=0;M<f.count;M++)f.setXYZ(M,v.r,v.g,v.b);g.castShadow=!0,g.scale.setScalar(1.15);let _=this.add(new Ue,u);_.add(g);let b=cn("glow",Gs[p]);return b.position.y=-.92,b.scale.setScalar(1.1),_.add(b),this.disp.push(g.geometry),{o:u,g:_,m:g}}),this.stars=e.stars.map(u=>{let p=this.add(new Ue,u),g=r("stern");p.add(g),g.material=Vi("gold",{}),g.scale.setScalar(1.15);let f=cn("glow","#ffd84a");return f.position.y=-.9,f.scale.setScalar(1.3),p.add(f),{o:u,g:p,m:g}});let o=za(zr("funke"));this.coinM=new wr(o,Vi("std"),Di(1,e.coins.length)),this.coinM.frustumCulled=!1,this.scene.add(this.coinM),this.hearts=e.hearts.map(u=>({o:u,m:this.add(r("herz"),u)}));let c=t.puzzle,h={bridge:"schalter",dual:"schalter",key:"schluessel",plates:"platte",timed:"uhr",sequence:"schalter",beacons:t.w===0?"glocke":"feuer"}[c];this.sw=e.sw.map(u=>{let p=this.add(new Ue,u),g=Ua(s?zr(h):h,!0);c==="key"&&(g.position.y=1),p.add(g),p.rotation.y=e.solids[u.s].yaw+si;let f;h==="schalter"&&(f=r("knopf"),f.position.y=.62,p.add(f));let v=cn("glow","#ffe27a");if(v.position.y=.04,v.scale.setScalar(1.7),p.add(v),c==="sequence"){let _=Iv(u.n+1,"#ffe27a");_.position.y=1.9,p.add(_)}return c==="uhr"&&(g.position.y=0),{o:u,g:p,m:g,hl:v,kn:f}}),this.springs=e.springs.map(u=>({o:u,m:this.add(r("feder"),u),k:0})),this.cannons=e.cannons.map(u=>{let p=this.add(r("kanone"),u),g=e.solids[u.to];return p.rotation.y=Math.atan2(g.x-u.x,g.z-u.z),{o:u,m:p,k:0}}),this.cps=e.cps.map(u=>{let p=this.add(new Ue,u),g=new Bt(An(new Ci(.06,.08,2.1,10).translate(0,1.05,0),"#fff4dc",.3),Vi("std")),f=new Bt(An(new Ci(.42,.52,.16,20).translate(0,.08,0),"#ffd36b",.3),Vi("std")),v=new Ii(1.05,.68,10,1).translate(.55,1.68,0),_=new Bt(An(v,"#ffffff",.1),on({side:Ye,extra:{key:"flag",vert:"transformed.z+=sin(uTime*5.+position.x*5.)*.1*position.x;transformed.y+=cos(uTime*4.+position.x*4.)*.04*position.x;"}})),b=r("stern");b.scale.setScalar(.34),b.position.y=2.25;for(let M of[g,f,_])M.castShadow=!0;return p.add(g,f,_,b),p.rotation.y=e.solids[u.s].yaw+si,this.disp.push(g.geometry,f.geometry,_.geometry),{o:u,g:p,f:_,s:b,k:0}}),this.spikes=e.spikes.map(u=>({o:u,m:this.add(r("stachel"),u),k:0})),this.balls=e.balls.map(u=>{let p=this.add(r("kugel"),u);return p.scale.setScalar(u.r/.5),{o:u,m:p}}),this.flames=e.flames.map(u=>{let p=new Bt(qe("fbase",()=>An(new Ci(.42,.56,.18,16),"#5b4048",.2)),Vi("std"));this.add(p,u);let g=new Bt(qe("fcone",()=>new Ci(.5,.32,1,18,8,!0).translate(0,.5,0)),qe("fmat",()=>new Ee({transparent:!0,depthWrite:!1,side:Ye,blending:Gn,uniforms:{t:Vt.uTime},vertexShader:"varying vec2 q;uniform float t;void main(){q=uv;vec3 p=position;p.xz*=1.+.25*sin(p.y*9.-t*14.)*p.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}",fragmentShader:`varying vec2 q;uniform float t;void main(){float n=sin(q.x*25.+t*6.)*.5+sin(q.x*13.-t*9.+q.y*8.)*.5;float a=smoothstep(1.,.3,q.y+n*.18);vec3 c=mix(vec3(1.6,1.15,.35),vec3(1.5,.25,.04),q.y+n*.1);gl_FragColor=vec4(c*a,a);
#include <colorspace_fragment>
}`})));return this.add(g,u),g.renderOrder=6,{o:u,m:g,k:0}}),this.bars=e.bars.map(u=>{let p=this.add(new Ue,u);p.position.y=u.y;for(let f=0;f<u.n;f++){let v=f*Me/u.n,_=new Bt(qe("bar"+u.len,()=>new Er(.15,u.len-.2,6,12).rotateX(si/2).translate(0,0,u.len/2)),qe("barm"+t.w,()=>ip(t.w===4?"#ff7a1c":"#ff3f86",1.7)));_.rotation.y=v,p.add(_)}let g=new Bt(qe("hub",()=>An(new Ci(.36,.5,.7,14),"#fff0cf",.4)),Vi("std"));return g.castShadow=!0,p.add(g),{o:u,g:p}}),this.lasers=e.lasers.map(u=>{let p=e.solids[u.s],g=new Ue;g.position.set(p.x,p.y,p.z),g.rotation.y=p.yaw;let f=new Bt(qe("las"+u.len,()=>new Ci(.09,.09,u.len,10).rotateX(si/2)),qe("lasm",()=>ip("#ff2f6d",2.2))),v=new Ue;f.position.y=.3,v.add(f);for(let b of[-1,1]){let M=new Bt(qe("lash",()=>An(new Hn(.26,14,10),"#ffe1ea",.45)),Vi("std"));M.position.set(0,.3,b*u.len/2),M.castShadow=!0,v.add(M)}let _=cn("glow","#ff5a8c");return _.scale.set(.9,1,u.len/2),_.position.y=.03,v.add(_),u.ax==="v"&&(v.rotation.y=si/2),g.add(v),this.scene.add(g),{o:u,i:v}});let m=this.portal=this.add(new Ue,e.portal);m.rotation.y=e.solids[e.portal.s].yaw+si;let x=new Bt(An(new ya(1.35,.2,14,44).translate(0,1.55,0),"#fff1c9",.42),on());x.castShadow=!0,this.pring=x,this.pdisc=new Bt(new Ls(1.25,40),Cv("#6a5cff")),this.pdisc.position.y=1.55;let l=new Bt(An(new Ci(1.1,1.35,.22,28).translate(0,.11,0),"#ffd36b",.35),Vi("std"));l.receiveShadow=!0;let d=r("stern");d.scale.setScalar(.75),d.position.y=3.1,this.pgl=cn("glow","#9d8cff"),this.pgl.scale.setScalar(3),this.pgl.position.y=.05,m.add(x,this.pdisc,l,d,this.pgl),t.hub&&(m.visible=!1),this.disp.push(x.geometry,l.geometry,this.pdisc.geometry),this.pk=0;for(let u of e.solids)if(u.fall){let p=new Bt(new Ii(2.2,13).translate(0,-6.5,0),qe("fall",()=>np("#7fd0ff","#ffffff"))),[g,f]=ii(u,u.w/2+.22,0);p.position.set(g,u.y-.02,f),p.rotation.y=u.yaw+si/2,p.renderOrder=4,this.scene.add(p),u._fx=[g,f]}}decor(t,e){let i=this.T,s=e.solids,r=Ev(t.id.length*977+t.w*131+s.length*7),a=[],o=[],c=[...e.gems,...e.stars,...e.sw,...e.springs,...e.cannons,...e.cps,...e.spikes,...e.flames,...e.foes,e.portal,...e.hearts],h=_=>_[Math.floor(r()*_.length)],m=s.map(()=>[]);for(let _ of s)_.prev>=0&&(m[_.prev].push(_),m[_.i].push(s[_.prev]));let x=s.filter(_=>(_.k==="isl"||_.k==="cyl")&&!_.mv);for(let _ of x){let b=e.boss?.s===_.i,M=2*(_.w+_.d),S=(A,P,L)=>{if(c.some(I=>I.s===_.i&&$n(I.x-A,I.z-P)<L+.9))return!1;for(let I of m[_.i]){let k=Math.atan2(I.x-_.x,I.z-_.z),z=Math.atan2(A-_.x,P-_.z);if(ep(pi(k,z))<(L>.7?.62:.4))return!1;let V=$n(I.x-_.x,I.z-_.z),O=oe(((A-_.x)*(I.x-_.x)+(P-_.z)*(I.z-_.z))/V/V,0,1);if($n(A-_.x-(I.x-_.x)*O,P-_.z-(I.z-_.z)*O)<L+1.05)return!1}return!a.some(I=>$n(I.x-A,I.z-P)<L+I.R)},y=(A,P,L,I,k)=>{for(let z=0;z<I*5&&I>0;z++){let V=(r()-.5)*_.w,O=(r()-.5)*_.d,[J,X]=ii(_,V,O),j=Li(_,J,X).d;j>-L||j<-L-(P>.7?.9:2.4)||!S(J,X,P)||(a.push({n:"",x:J,y:_.y-.03,z:X,r:r()*Me,s:k*(.8+r()*.45)*(P<.9&&["eis1","nebelkristall","glutkristall","glutfels","pilz2","saeule"].includes(a._n=h(A))?.6:1),R:P,i:_.i}),a[a.length-1].n=a._n||h(A),a._n="",I--)}};e.L.trial;{let A=[e.bars,e.lasers,e.balls].some(P=>P.some(L=>L.s===_.i));_.w*_.d>40&&!A&&y(i.deco.big,.95,.75,b?7:t.trial?1:1+Math.floor(r()*1.8),b?1:.92),A||y(i.deco.mid,.6,.45,b?8:1+Math.floor(r()*2),.85),y(i.deco.small,.28,.3,Math.round(_.w*_.d*.09),.95)}let w={tuft:5.2,sand:.5,snow:.35,ash:.7,star:.8}[i.cover]*[.35,.8,1.25][this.q],C=_.ice?0:Math.round(_.w*_.d*w);for(let A=0;A<C;A++){let P=(r()-.5)*_.w,L=(r()-.5)*_.d,[I,k]=ii(_,P,L),z=Li(_,I,k).d;if(z>-.12)continue;let V=oe(1.25+z*.28,.35,1.1);r()>(z>-.9?.9:.42)||c.some(O=>O.s===_.i&&$n(O.x-I,O.z-k)<.5)||o.push([I,_.y-.02,k,r()*Me,V*(.75+r()*.6),_.i])}}for(let _ of t.decos){let b=s[_.s],[M,S]=ii(b,_.u,_.v);if((_.m==="pfeil"||Os(_.m))&&(a.push({n:_.m,x:M,y:b.y,z:S,r:b.yaw+(_.m==="muehle"?si:0),s:_.sc*(_.m==="muehle"?1.05:1),R:1,i:_.s}),_.m==="muehle")){let y=Ua("fluegel");y.position.set(M+ge(b.yaw+si)*1.1,b.y+3.1,S+Ze(b.yaw+si)*1.1),y.rotation.y=b.yaw+si,this.scene.add(y),(this.mills||=[]).push(y)}}let l=[],d=t.box,u=[],p=[7,12,16][this.q];for(let _=0;_<p*6&&u.length<p;_++){let b=h(s),M=r()*Me,S=17+r()*34,y=b.x+ge(M)*S,w=b.z+Ze(M)*S,C=b.y-15+r()*11;if(s.some(I=>$n(I.x-y,I.z-w)<14)||u.some(I=>$n(I.x-y,I.z-w)<13))continue;let A=5+r()*8,P={k:"isl",i:200+_,x:y,y:i.pillar?this.seaY+1.5+r()*Di(3,b.y-this.seaY-4):C,z:w,w:A,d:A*(.7+r()*.5),c:A*.3,yaw:r()*Me,h:1.6};P.cs=Ze(P.yaw),P.sn=ge(P.yaw),u.push(P);let L=2+Math.floor(r()*3);for(let I=0;I<L;I++){let[k,z]=ii(P,(r()-.5)*A*.55,(r()-.5)*A*.5);a.push({n:h(i.deco.big),x:k,y:P.y-.03,z,r:r()*Me,s:1.1+r()*.5,R:0,i:900+u.length})}if(i.id==="wiese"||i.id==="bucht"&&r()<.5){let I=new Bt(new Ii(2.4,16).translate(0,-8,0),qe("fall",()=>np("#7fd0ff","#ffffff"))),[k,z]=ii(P,0,P.d/2+.2);I.position.set(k,P.y-.05,z),I.rotation.y=P.yaw,I.renderOrder=4,this.scene.add(I)}}if(u.length){let _=uu(u,i,.55,this.seaY);_.castShadow=!1,this.scene.add(_),this.disp.push(_.geometry)}let g=new Map;for(let _ of a){let b=_.i>=900?"f"+_.i%3:Math.floor(_.i/7);(g.get(b)||g.set(b,[]).get(b)).push(_)}let f=Vi("scat",{cut:1}),v=this.q>1;for(let[_,b]of g){let M=Av(b,v&&typeof _=="number"?y=>["baum1","pilz1","baum2","palme","waldbaum","tanne"].includes(y)?zr(y):y:zr),S=new Bt(M,f);S.castShadow=typeof _=="number",S.receiveShadow=!0,this.scene.add(S),this.disp.push(M)}if(o.length){let _=qe("blade"+this.q,()=>{let z=[],V=[],O=[],J=[],X=this.q?5:3;for(let ot=0;ot<X;ot++){let gt=ot/X*Me+ot,Dt=.03+.05*(ot%2),$=ge(gt),at=Ze(gt),_t=.19+.06*(ot%3),Et=Ze(gt)*.052,ht=-ge(gt)*.052,It=z.length/3;z.push($*Dt-Et,0,at*Dt-ht,$*Dt+Et,0,at*Dt+ht,$*(Dt+.06)+Et*.7,_t*.6,at*(Dt+.06)+ht*.7,$*(Dt+.06)-Et*.7,_t*.6,at*(Dt+.06)-ht*.7,$*(Dt+.16),_t,at*(Dt+.16));for(let ve=0;ve<5;ve++)V.push($*.12,.99,at*.12);O.push(.8,.8,1,1,1),J.push(It,It+1,It+2,It,It+2,It+3,It+3,It+2,It+4)}let j=new Ie;return j.setAttribute("position",new Jt(z,3)),j.setAttribute("normal",new Jt(V,3)),j.setAttribute("aAo",new Jt(O,1)),j.setIndex(J),j}),b=new Mt().setStyle(i.tuft[1]).convertLinearToSRGB(),M=new Mt().setStyle(i.tuft[0]).convertLinearToSRGB(),S=_.clone(),y=[];for(let z=0;z<S.attributes.position.count;z++){let V=z%5===4?1:z%5>1?.6:0;y.push(b.r+(M.r-b.r)*V,b.g+(M.g-b.g)*V,b.b+(M.b-b.b)*V,0)}S.setAttribute("aCol",new Jt(y,4)),this.disp.push(S);let w=Vi("grass",{sway:1.1,push:1,side:Ye}),C=new te,A=new Bi,P=new B(0,1,0),L=new B,I=new B;this.grass=[];let k=new Map;for(let z of o){let V=Math.floor(z[5]/3);(k.get(V)||k.set(V,[]).get(V)).push(z)}for(let z of k.values()){let V=new wr(S,w,z.length);z.forEach((O,J)=>{V.setMatrixAt(J,C.compose(L.set(O[0],O[1],O[2]),A.setFromAxisAngle(P,O[3]),I.setScalar(O[4]*1.15)))}),V.receiveShadow=!0,V.computeBoundingSphere(),this.scene.add(V),this.grass.push(V)}}}resize(t,e){this.cam.aspect=t/e;let i=this.cam.aspect;this.cam.fov=i<1?58:46,this.zoom=i<1?1.12+(1-i)*.25:1,this.cam.updateProjectionMatrix()}shakeIt(t){this.shake=Di(this.shake,t)}event(t){let e=this.fx,i=t.p,s=t.o,r=this.T,a={wiese:"#fff6da",wald:"#d9c9ff",bucht:"#fff0cc",frost:"#ffffff",glut:"#c99a93",sterne:"#ffe9b0"}[r.id],o=(h,m,x,l,d,u=.45)=>{let p=cn("wave",d);p.position.set(h,m+.06,x),this.scene.add(p),this.waves.push({m:p,r:l,l:u,L:u})},c=i&&Wi(i.hero.id).color;switch(t.e){case"jump":e.burst(6,{x:i.x,y:i.y+.1,z:i.z,c:a,sh:0,s:.16,l:.4,al:.8},1.8,.4);break;case"jump2":e.burst(9,{x:i.x,y:i.y+.1,z:i.z,c:["#fff3a8","#ffffff",c],sh:2,s:.17,l:.5},2.6,-.8),o(i.x,i.y,i.z,.9,"#ffffff",.3);break;case"dash":e.burst(8,{x:i.x,y:i.y+.5,z:i.z,c:[c,"#ffffff"],sh:1,add:1,s:.3,l:.35},2);break;case"land":e.burst(8,{x:i.x,y:i.y+.08,z:i.z,c:a,sh:0,s:.18,l:.45,al:.8},2.6,.2);break;case"pound":e.burst(16,{x:i.x,y:i.y+.1,z:i.z,c:[a,"#fff3a8"],sh:0,s:.22,l:.5},5,.8),o(i.x,i.y,i.z,2.4,"#fff3a8"),this.shakeIt(.22);break;case"pulse":{let h=new Bt(qe("dome",()=>new Hn(1,32,16,0,Me,0,si/2)),new Ee({transparent:!0,depthWrite:!1,side:Ye,blending:Gn,uniforms:{k:{value:1},c:{value:new Mt(c)}},vertexShader:"varying float y;void main(){y=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"varying float y;uniform float k;uniform vec3 c;void main(){gl_FragColor=vec4((c+.25)*k*(pow(1.-y,3.)*1.1+.06),1.);}"}));h.position.set(t.x,t.y+.05,t.z),h.k=h.material.uniforms.k,this.scene.add(h),this.waves.push({m:h,r:t.r,l:.42,L:.42}),e.burst(14,{x:t.x,y:t.y+.4,z:t.z,c:["#fff3a8",c],sh:2,s:.17,l:.5},6,.3);let m=this.actors[i.i];m&&(m.arm=.3);break}case"gem":e.burst(26,{x:s.x,y:s.y,z:s.z,c:[Gs[this.w.gems.indexOf(s)],"#ffffff"],sh:2,s:.24,l:.8,g:4},5,2),e.add({x:s.x,y:s.y,z:s.z,c:Gs[this.w.gems.indexOf(s)],sh:1,add:1,s:.4,s1:2.6,l:.4});break;case"coin":e.burst(5,{x:s.x,y:s.y,z:s.z,c:["#ffd84a","#fff7cf"],sh:2,s:.13,l:.4},2.4,.8);break;case"star":e.burst(40,{x:s.x,y:s.y,z:s.z,c:["#ffd84a","#ffffff","#ff9ad5","#8fe3ff"],sh:2,s:.28,l:1.1,g:3},7,2.4),e.add({x:s.x,y:s.y,z:s.z,c:"#ffd84a",sh:1,add:1,s:.5,s1:4,l:.5});break;case"heal":e.burst(6,{x:i.x,y:i.y+.8,z:i.z,c:"#ff7fa8",sh:1,s:.2,l:.7},1.2,1.4);break;case"cp":e.burst(30,{x:s.x,y:s.y+1.6,z:s.z,c:["#ffd84a","#7fe3ff","#ff8fb8"],sh:4,s:.17,l:1.3,g:5},4,3);break;case"spring":this.springs.find(h=>h.o===s).k=1,e.burst(8,{x:i.x,y:i.y,z:i.z,c:"#ffffff",sh:0,s:.15,l:.4},3,1);break;case"cannon":{let h=this.cannons.find(m=>m.o===s);h.k=1,e.burst(20,{x:s.x,y:s.y+1.6,z:s.z,c:["#ffffff","#ffd0a0"],sh:0,s:.45,s1:.9,l:.7,al:.8},3,2),this.shakeIt(.25);break}case"switch":e.burst(18,{x:s.x,y:s.y+.8,z:s.z,c:["#ffe27a","#ffffff"],sh:2,s:.2,l:.7},4,1.5),o(s.x,s.y,s.z,2.6,"#ffe27a",.6);break;case"solved":for(let h of this.dyn)h.s.need==="on"&&e.burst(14,{x:h.s.x,y:h.s.y,z:h.s.z,c:["#ff8fb8","#ffe27a","#7fe3ff"],sh:2,s:.22,l:1},4,1);break;case"open":{let h=this.portal.position;e.burst(36,{x:h.x,y:h.y+1.5,z:h.z,c:["#b9a8ff","#ffe27a","#ffffff"],sh:2,s:.26,l:1.2},6,1);break}case"hurt":e.burst(12,{x:i.x,y:i.y+.6,z:i.z,c:["#ffffff","#ff6b7f"],sh:2,s:.22,l:.5},5,1),this.shakeIt(.35);break;case"shield":e.burst(20,{x:i.x,y:i.y+.6,z:i.z,c:"#ffc56b",sh:6,s:.25,l:.7},4,1);break;case"fall":case"back":e.burst(16,{x:i.x,y:i.y+.6,z:i.z,c:[c,"#ffffff"],sh:6,s:.22,l:.7},2.4,1);break;case"out":e.burst(24,{x:i.x,y:i.y+.6,z:i.z,c:[c,"#ffffff"],sh:2,s:.25,l:1},4,2);break;case"kill":e.burst(18,{x:s.x,y:s.y+.4,z:s.z,c:["#ffffff","#ffe27a","#c9a8ff"],sh:0,s:.24,l:.5},4,1),e.burst(6,{x:s.x,y:s.y+.4,z:s.z,c:"#ffd84a",sh:2,s:.2,l:.8,g:6},3,4),this.shakeIt(.1);break;case"crate":e.burst(18,{x:s.x,y:s.y-.5,z:s.z,c:["#c98a4b","#ffd36b","#8a5a34"],sh:4,s:.24,l:.8,g:12},5,4),e.burst(5,{x:s.x,y:s.y,z:s.z,c:"#ffd84a",sh:2,s:.22,l:.7},3,3);break;case"pop":case"splat":e.burst(10,{x:s.x,y:s.y,z:s.z,c:{seed:"#9adf6a",spore:"#e08fff",bubble:"#aef0ff",snow:"#ffffff",lava:"#ff8a2c",ice:"#aee6ff",dark:"#a06cff"}[s.kind]||"#ffffff",sh:s.kind==="bubble"?6:0,s:.2,l:.5},s.blast?6:3,1.5),s.blast&&(o(s.x,s.y,s.z,s.blast*1.2,"#ffd0a0",.35),this.shakeIt(.12));break;case"stun":e.burst(5,{x:s.x,y:s.y+s.h,z:s.z,c:"#ffe27a",sh:2,s:.18,l:.8},1.5,.8);break;case"reflect":e.burst(14,{x:s.x,y:s.y,z:s.z,c:"#8fe3ff",sh:2,s:.25,l:.6},5);break;case"slam":{let h=t.b;e.burst(20,{x:h.x,y:h.cy+.2,z:h.z,c:[a,"#ffffff"],sh:0,s:.4,l:.6},7,1.2),this.shakeIt(.55);break}case"boss":this.shakeIt(.4);break;case"bosshit":{let h=this.w.boss;e.burst(34,{x:h.x,y:h.y+h.h*.7,z:h.z,c:["#ffffff","#ffe27a","#8fe3ff"],sh:2,s:.34,l:.9},9,2),this.shakeIt(.7);break}case"bossdead":this.deadT=2.6,this.shakeIt(1);break;case"emerge":e.burst(24,{x:t.b.x,y:t.b.cy,z:t.b.z,c:["#ff8a2c","#ffd36b"],sh:1,add:1,s:.4,l:.8,g:8},5,6);break;case"spawn":this.foe(s);break;case"win":for(let h of this.actors)h.win=.01;break}}step(t,e={}){let i=this.w,s=this.t+=t,r=this.fx,a=this.cam,o=i.lead||i.players[0],c=this.T;Vt.uTime.value=s;for(let l of i.ev)this.event(l);let h=(l,d=60)=>{let u=l.x-a.position.x,p=l.z-a.position.z;return u*u+p*p<d*d};for(let l of this.dyn){let d=l.s,u=l.m,p=d.crate||!d.broken&&d.active?d.crate&&!d.active?0:1:0;if(d.broken){u.visible=!1;continue}if(!h(d,95)){u.visible=!1;continue}if(l.a+=oe(p-l.a,-t*5,t*2.6),u.visible=l.a>.02,!u.visible||d.crate)continue;let g=l.a<1?1-Math.pow(1-l.a,3)*(p?Ze(l.a*7):1):1;if(u.position.set(d.x,d.y,d.z),u.rotation.y=d.yaw,(d.need||d.timed)&&(u.material.opacity=oe(l.a*1.4,0,1),u.scale.set(Di(.05,g),1,Di(.05,g))),d.timed){let v=d.warn===1?.5+.5*ge(s*18):0;u.material.flash.value.set(1,.45,.55,v*.55),d.warn===2&&(u.visible=!0,u.material.opacity=.25)}d.crumble&&(u.material.transparent=l.a<1,u.material.opacity=l.a,d.warn&&(u.position.x+=ge(s*60)*.04,u.position.z+=Ze(s*53)*.04,Math.random()<t*14&&r.add({x:d.x+(Math.random()-.5)*d.w,y:d.y-.3,z:d.z+(Math.random()-.5)*d.d,c:c.plat[1],sh:0,s:.1,g:12,l:.6})),p||(u.position.y-=(1-l.a)*2));let f=i.players.some(v=>v.on===d);l.dip=(l.dip||0)+((f&&!d.rise?.07:0)-(l.dip||0))*We(1,t*10),u.position.y-=l.dip}for(let l of this.gems)l.g.visible=!l.o.got&&h(l.o),l.g.visible&&(l.g.position.set(l.o.x,l.o.y,l.o.z),l.m.rotation.y=s*1.6,l.m.position.y=ge(s*2.4+l.o.x)*.1,Math.random()<t*3&&r.add({x:l.o.x+(Math.random()-.5)*.9,y:l.o.y+(Math.random()-.5)*.9,z:l.o.z+(Math.random()-.5)*.9,c:"#ffffff",sh:5,add:1,s:.16,l:.6,vy:.3,r:0}));for(let l of this.stars)l.g.visible=!l.o.got&&h(l.o),l.g.visible&&(l.g.position.set(l.o.x,l.o.y,l.o.z),l.m.rotation.y=s*1.9,l.m.position.y=ge(s*2+1)*.1,Math.random()<t*5&&r.add({x:l.o.x+(Math.random()-.5),y:l.o.y+(Math.random()-.5),z:l.o.z+(Math.random()-.5),c:"#fff0a0",sh:5,add:1,s:.2,l:.6,r:0}));{let l=this._M||=new te,d=0,u=this.coinM;for(let p of i.coins)if(!p.got&&h(p,55)){let g=s*2.6+p.x*.8+p.z*.8;l.makeRotationY(g),l.scale(this._V||=new B(1.25,1.25,1.25)),l.setPosition(p.x,p.y+ge(s*3+p.x)*.05,p.z),u.setMatrixAt(d++,l)}u.count=d,u.instanceMatrix.needsUpdate=!0,u.visible=d>0}for(let l of this.hearts)l.m.visible=!l.o.got&&h(l.o),l.m.rotation.y=s*1.5,l.m.scale.setScalar(1+ge(s*5)*.06);for(let l of this.sw){let d=l.o;l.g.position.set(d.x,d.y,d.z),l.hl.k.value=d.on?.9:.28+.2*ge(s*3);let u=i.L.puzzle;if(l.kn){let p=d.on?.5:.66;l.kn.position.y+=(p-l.kn.position.y)*We(1,t*14)}u==="key"&&(l.g.visible=!d.on,l.m.rotation.y=s*1.8,l.m.position.y=1+ge(s*2)*.12),u==="plates"&&(l.m.position.y=-(d.on?.07:d.hold>0?We(.06,d.hold*.1):0),l.m.material.emi.value.setRGB(1,.75,.2).multiplyScalar(d.on?.55:We(.4,d.hold*.7))),u==="timed"&&(l.m.rotation.z=i.till?ge(s*40)*.05:0,l.m.material.emi.value.setRGB(1,.8,.3).multiplyScalar(i.till?.3:0),l.m.position.y=.68),u==="beacons"&&(i.L.w===0?(l.k=(l.k||0)+(d.on?t:0),l.m.rotation.x=d.on?ge(l.k*9)*.5*Math.exp(-l.k*.8):ge(s*1.4)*.04):d.on&&Math.random()<t*40&&r.add({x:d.x+(Math.random()-.5)*.4,y:d.y+.7,z:d.z+(Math.random()-.5)*.4,vy:2.4,c:Math.random()<.5?"#ffb52e":"#ff6a2c",sh:1,add:1,s:.45,l:.6}),i.L.w===0&&l.m.material.emi.value.setRGB(1,.8,.3).multiplyScalar(d.on?.35:0))}for(let l of this.springs){l.k=Di(0,l.k-t*1.6);let d=l.k?Ze((1-l.k)*22)*l.k*.45:0;l.m.position.set(l.o.x,l.o.y,l.o.z),l.m.scale.set(1-d*.3,1+d,1-d*.3)}for(let l of this.cannons)l.k=Di(0,l.k-t*2),l.m.scale.setScalar(1+ge(l.k*si)*.2);for(let l of this.cps)l.k+=((l.o.on?1:0)-l.k)*We(1,t*6),l.f.material.flash.value.set(l.o.on?1:.55,l.o.on?.42:.6,l.o.on?.55:.75,.75),l.f.position.y=(l.k-1)*.95,l.s.rotation.y=s*2,l.s.scale.setScalar(.2+l.k*.22);for(let l of this.spikes)l.k+=((l.o.up?0:-.75)-l.k)*We(1,t*16),l.m.position.y=l.o.y+l.k;for(let l of this.balls)l.m.position.set(l.o.x,l.o.y,l.o.z),l.m.rotation.x+=l.o.vz/l.o.r,l.m.rotation.z-=l.o.vx/l.o.r;for(let l of this.flames){let d=l.o,u=d.k===1?2.8:d.k===2?.45+.15*ge(s*30):.001;l.k+=(u-l.k)*We(1,t*12),l.m.scale.set(d.k===1?1.1:.7,l.k,d.k===1?1.1:.7),l.m.visible=l.k>.02&&h(d),d.k===1&&l.m.visible&&Math.random()<t*14&&r.add({x:d.x+(Math.random()-.5)*.5,y:d.y+1+Math.random()*1.6,z:d.z+(Math.random()-.5)*.5,vy:3,c:"#ff9a3c",sh:1,add:1,s:.18,l:.6})}for(let l of this.bars)l.g.rotation.y=l.o.a||0;for(let l of this.lasers)l.i.position.set(l.o.ax==="v"?0:(l.o.k||0)*l.o.amp,0,l.o.ax==="v"?(l.o.k||0)*l.o.amp:0);if(this.mills)for(let l of this.mills)l.rotation.z=s*.9;for(let l of i.winds)if(h(l,40)&&Math.random()<t*(l.up?14:12)){let d=l.x+(Math.random()-.5)*l.w*.85,u=l.z+(Math.random()-.5)*l.d*.85;if(l.up)r.add({x:d,y:l.y+3+Math.random()*l.h*.5,z:u,vy:4.5,sw:.6,dr:0,c:c.id==="glut"?"#ffb070":c.id==="wiese"?"#ffffff":"#c8f6ff",sh:c.id==="bucht"?6:5,add:c.id==="bucht"?0:1,s:c.id==="bucht"?.1+Math.random()*.18:.5,s1:.2,l:1.3,r:0,al:.7});else{let p=.55+.45*ge(i.t*1.6+l.ph),g=Math.atan2(l.fx,l.fz);r.add({x:d-l.fx*.6,y:l.y+.4+Math.random()*2.6,z:u-l.fz*.6,vx:l.fx*2.6*p,vz:l.fz*2.6*p,dr:0,c:c.id==="frost"?"#ffffff":c.id==="wiese"?"#ffd9ec":"#eaffff",sh:4,s:.15,l:1,vr:5,al:.9})}}for(this.mote+=t*[5,10,15][this.q];this.mote>1;){this.mote--;let l=Math.random()*Me,d=3+Math.random()*14,u=o.x+ge(l)*d,p=o.z+Ze(l)*d,g=o.y+Math.random()*7,f={petal:{c:["#ffd0e4","#ffffff","#fff0a8"][Math.floor(Math.random()*3)],sh:4,s:.1,vy:-.5,vx:.8,sw:.6,vr:2,l:4},firefly:{c:"#d9ff8a",sh:1,add:1,s:.16,sw:.8,vy:.15,l:3.4},bubble:{c:"#dffbff",sh:6,s:.1,vy:.6,sw:.4,l:3,al:.7},snow:{c:"#ffffff",sh:0,s:.055,vy:-1.3,vx:.5,sw:.6,l:4.5},ember:{c:"#ff9a4c",sh:1,add:1,s:.13,vy:1.1,sw:1,l:3},spark:{c:"#ffe9ff",sh:5,add:1,s:.2,vy:.1,l:2.4,r:0}}[c.mote];r.add({x:u,y:c.mote==="snow"||c.mote==="petal"?g+3:g,z:p,dr:0,...f})}if(c.id==="glut"||c.id==="wiese")for(let l of i.solids)l._fx&&h(l,40)&&Math.random()<t*9&&r.add({x:l._fx[0]+(Math.random()-.5)*2,y:l.y-11,z:l._fx[1]+(Math.random()-.5)*2,c:"#ffffff",sh:0,s:.5,s1:1.4,l:1.2,al:.4});if(this.pk+=((i.open?1:0)-this.pk)*We(1,t*4),this.pdisc.material.uniforms.k.value=this.pk*.95+.06,this.pring.material.emi.value.setRGB(.6,.5,1).multiplyScalar(this.pk*.5),this.pgl.k.value=this.pk,this.portal.position.set(i.portal.x,i.portal.y,i.portal.z),i.open&&Math.random()<t*14){let l=Math.random()*Me;r.add({x:this.portal.position.x+Ze(l)*1.8,y:this.portal.position.y+1.5+ge(l)*1.8,z:this.portal.position.z,c:"#c9bcff",sh:2,s:.15,l:.8,vy:.4})}i.players.forEach((l,d)=>{let u=this.actors[d];if(u.g.visible=!l.out,u.update(l,t,i),u.big){let f=u.g.scale.x;u.g.scale.setScalar(ep(u.big-f)<.02?u.big:f+(u.big-f)*We(1,t*7))}let p=!l.out&&Oa(i.near(l),l.x,l.y,l.z,.1);if(u.sh.visible=!!p,p){let f=l.y-p.y;u.sh.position.set(l.x,p.y+.025,l.z),u.sh.scale.setScalar(Di(.2,.48-f*.03)),u.sh.k.value=this.q?oe(.55+f*.1,0,1):1,u.tg.visible=f>.7,u.tg.position.set(l.x,p.y+.035,l.z),u.tg.k.value=oe(f*.4,0,.75)}else u.tg.visible=!1;let g=Wi(l.hero.id).color;l.dash>0||l.fly||l.pound&&l.poundT<=0?r.add({x:l.x,y:l.y+.5,z:l.z,c:g,sh:1,add:1,s:.5,s1:.1,l:.35,dr:5}):l.on&&l.speed>4&&Math.random()<t*9&&r.add({x:l.x,y:l.y+.06,z:l.z,c:l.on.ice?"#ffffff":c.plat[0],sh:0,s:.09,s1:.2,l:.4,vy:.6,al:.6}),l.shield?(u.sd||(u.sd=new Bt(new Hn(.85,24,16),new Ee({transparent:!0,depthWrite:!1,blending:Gn,vertexShader:"varying float f;void main(){vec3 n=normalize(normalMatrix*normal);vec4 v=modelViewMatrix*vec4(position,1.);f=1.-abs(dot(n,normalize(v.xyz)));gl_Position=projectionMatrix*v;}",fragmentShader:"varying float f;void main(){gl_FragColor=vec4(vec3(1.,.7,.3)*pow(f,3.)*.55,1.);}"})),u.sd.position.y=.6,u.g.add(u.sd)),u.sd.visible=!0):u.sd&&(u.sd.visible=!1)}),Vt.uHero.value.set(o.x,o.y,o.z);for(let[l,d]of this.foes){let u=h(l,48);if(d.update(t,i,u),d.sh.visible=d.g.visible&&!l.dead,d.sh.visible){let p=i.solids[l.s];d.sh.position.set(l.x,bi(p,l.x,l.z)+.02,l.z),d.sh.visible=Li(p,l.x,l.z).d<0}}this.bossStep(t);for(let l of i.shots){let d=this.shots.get(l);if(!d){let u={seed:["#7ec94f",.3],spore:["#d07cff",.55],bubble:["#bff4ff",.5],snow:["#ffffff",.05],lava:["#ff7a1c",.85],ice:["#aee6ff",.5],dark:["#8a4dff",.8]}[l.kind];d=new Bt(qe("shot"+l.kind,()=>An(l.kind==="ice"?new ga(1,2.4,6).rotateX(si):new xa(1,3),u[0],u[1])),qe("shotm"+l.kind,()=>on())),d.castShadow=!0,d.scale.setScalar(l.r),this.scene.add(d),this.shots.set(l,d)}d.position.set(l.x,l.y,l.z),d.rotation.x+=l.vz*t/l.r,d.rotation.z-=l.vx*t/l.r,l.kind==="ice"&&d.rotation.set(0,s*4,0),(l.kind==="lava"||l.kind==="dark")&&Math.random()<t*40&&r.add({x:l.x,y:l.y,z:l.z,c:l.kind==="lava"?"#ff9a3c":"#a06cff",sh:1,add:1,s:.4,l:.4})}for(let[l,d]of this.shots)i.shots.includes(l)||(this.scene.remove(d),this.shots.delete(l));for(let l of this.waves){l.l-=t;let d=1-l.l/l.L;l.m.scale.setScalar(Di(.01,l.r*(1-Math.pow(1-d,3)))),l.m.k.value=1-d,l.l<=0&&(this.scene.remove(l.m),l.m.material.dispose())}if(this.waves=this.waves.filter(l=>l.l>0),r.step(t,s),this.camFn?this.camFn(a,t,this):this.camera(t,e),this.grass)for(let l of this.grass)l.visible=l.boundingSphere.center.distanceTo(a.position)<[26,40,62][this.q]+l.boundingSphere.radius;let m=this.sun,x=Vt.uSun.value;m.target.position.set(Math.round(this.tx.x),Math.round(this.tx.y),Math.round(this.tx.z)),m.position.copy(m.target.position).addScaledVector(x,42),this.scene.backgroundRotation.y=s*.004}bossStep(t){let e=this.w.boss;if(!e)return;this.boss.update(t,this.w);let i=this.fx;for(this.deadT>0&&(this.deadT-=t,Math.random()<t*30&&i.burst(5,{x:e.x+(Math.random()-.5)*2,y:e.y+Math.random()*e.h,z:e.z+(Math.random()-.5)*2,c:["#ffffff","#ffe27a","#ff9ad5","#8fe3ff"],sh:2,s:.35,l:.9},5,1.5),this.shakeIt(.2));this.rings.length<e.rings.length;){let a=new Bt(qe("ringg",()=>new Ci(1,1,1,72,1,!0).translate(0,.5,0)),qe("ringm",()=>new Ee({transparent:!0,side:Ye,depthWrite:!1,uniforms:{t:Vt.uTime},vertexShader:"varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`varying vec2 q;uniform float t;void main(){float n=.5+.5*sin(q.x*120.+t*9.);float a=smoothstep(1.,.2,q.y+n*.25);vec3 c=mix(vec3(1.7,1.4,.5),vec3(1.6,.3,.5),q.y);gl_FragColor=vec4(c,a*.95);
#include <colorspace_fragment>
}`})));this.scene.add(a),this.rings.push(a)}this.rings.forEach((a,o)=>{let c=e.rings[o];a.visible=!!c,c&&(a.position.set(c.x,e.cy+.02,c.z),a.scale.set(c.r,.62,c.r))});let s=e.beams.reduce((a,o)=>a+o.n,0);for(;this.beam.length<s;){let a=new Bt(qe("beamg",()=>new Er(.5,1,6,14).rotateX(si/2)),new Is({transparent:!0,toneMapped:!1}));this.scene.add(a),this.beam.push(a)}let r=0;for(let a of e.beams)for(let o=0;o<a.n;o++){let c=this.beam[r++],h=a.a+o*Me/a.n,m=a.warn>0;c.visible=!0,c.position.set(e.x+ge(h)*a.len/2,e.cy+.3,e.z+Ze(h)*a.len/2),c.rotation.y=h,c.scale.set(m?.14:.62,m?.1:.5,a.len/2),c.material.color.setRGB(m?1:1.9,m?.85:.5,m?.3:1.4),c.material.opacity=m?.4+.3*ge(this.t*20):.92}for(;r<this.beam.length;r++)this.beam[r].visible=!1;for(;this.marks.length<e.marks.length;){let a=cn("mark","#ff3f5f");this.scene.add(a),this.marks.push(a)}this.marks.forEach((a,o)=>{let c=e.marks[o];a.visible=!!c,c&&(a.position.set(c.x,e.cy+.05,c.z),a.scale.setScalar(c.r),a.k.value=oe(c.t/c.T,0,1))}),e.weak&&Math.random()<t*10&&i.add({x:e.x+(Math.random()-.5)*2,y:e.y+e.h+.2,z:e.z+(Math.random()-.5)*2,c:"#8fd0ff",sh:2,s:.24,l:.8,vy:.6})}camera(t,e){let i=this.w,s=i.alive.length?i.alive:i.players,r=i.lead||s[0],a=0,o=0,c=0;for(let k of s)a+=k.x,o+=k.y,c+=k.z;a/=s.length,o/=s.length,c/=s.length;let h=0;for(let k of s)h=Di(h,$n(k.x-a,k.z-c));let m=i.boss,x=m&&m.mode!=="sleep"&&!m.dead,l=r.on;l&&!l.crate&&l.yaw!==void 0&&!l.spin&&(this.hd=l.path?this.hd??l.yaw:l.byaw);let d=x&&$n(m.x-a,m.z-c)>3?Math.atan2(m.x-a,m.z-c):this.hd??i.start.f;if(e.cx&&(this.yaw-=e.cx*t*2.6,this.uT=1.6),e.cy&&(this.pt=oe(this.pt+e.cy*t*1.4,.12,1.05),this.uT=1.6),(e.dx||e.dy)&&(this.yaw-=e.dx*.005,this.pt=oe(this.pt+e.dy*.004,.12,1.05),this.uT=2.2),this.uT=Di(0,this.uT-t),e.center&&(this.yaw=r.face,this.uT=0),!this.uT){let k=this.o.follow??1?r.speed>.5||x?1.5:.5:0;this.yaw+=pi(d,this.yaw)*We(1,t*k),this.pt+=((x?.5:.37)-this.pt)*We(1,t*1.2)}let u=(8.5+We(9,h*1.25)+(x?5:0))*(this.zoom||1);x&&(a+=(m.cx-a)*.45,c+=(m.cz-c)*.45,o=m.cy),r.fly&&(u+=4),this.dist+=(u-this.dist)*We(1,t*2.2);let p=this.tx,g=We(1,t*(r.fly?9:7)),f=r.vx*.22,v=r.vz*.22;p.x+=(a+f-p.x)*g,p.z+=(c+v-p.z)*g;let _=r.on||r.vy<-9||r.fly||o>p.y+2.2||o<p.y?o:p.y;p.y+=(_-p.y)*We(1,t*(o<p.y?8:4)),this.first&&(p.set(a,o,c),this.yaw=d,this.dist=u,this.first=0),this.introT>0&&(this.introT-=t);let b=Di(0,this.introT||0)/2.6,M=b*b,S=this.yaw+M*2.2,y=this.pt+M*.2,w=this.dist+M*16;this.winT!==void 0&&(this.winT+=t,r.face+=pi(this.yaw+si,r.face)*We(1,t*6),this.dist+=(4.6*(this.zoom||1)-this.dist)*We(1,t*3),this.pt+=(.12-this.pt)*We(1,t*3));let C=this.cam,A=p.x-ge(S)*Ze(y)*w,P=p.z-Ze(S)*Ze(y)*w,L=p.y+1.3+ge(y)*w;this.shake=Di(0,this.shake-t*1.6);let I=this.shake*this.shake*.35*(this.o.shake??1);C.position.set(A+ge(this.t*61)*I,L+ge(this.t*73)*I,P+Ze(this.t*57)*I),C.lookAt(p.x,p.y+1.15+M*2,p.z),this.camYaw=S}dispose(){for(let t of this.disp)t.dispose?.();this.fx.m.geometry.dispose(),this.scene.traverse(t=>{t.isInstancedMesh&&t.dispose(),t.isSkinnedMesh&&(t.skeleton.dispose(),t.material.dispose())}),this.sun.shadow.map?.dispose(),this.scene.clear()}};var Ti=.34,Xi=1.15,Pv=10.7,Lv=30,Dv=40,vc=class{constructor(t,e){this.i=t,this.setHero(e),this.x=this.y=this.z=0,this.reset()}setHero(t){this.hero=Wi(t),this.hero.shield&&!this.shieldUsed?this.shield=1:this.shield=0}reset(){this.vx=this.vy=this.vz=0,this.on=null,this.face=0,this.hearts=3,this.inv=0,this.buf=0,this.coy=0,this.airJ=1,this.dash=0,this.dashN=1,this.dashCd=0,this.pound=0,this.pcd=0,this.fly=null,this.out=0,this.glide=!1,this.safe=[0,0,0],this.jh=!1,this.lj=this.la=this.ld=!1,this.land=0,this.shieldUsed=!1,this.setHero(this.hero.id),this.bounceT=0,this.air=0,this.idle=0}place(t,e,i,s=0){this.x=t,this.y=e+.02,this.z=i,this.vx=this.vy=this.vz=0,this.on=null,this.face=s,this.fly=null,this.pound=0,this.dash=0,this.safe=[t,e,i]}launch(t,e){this.vy=t,this.on=null,this.coy=0,this.pound=0,this.airJ=1,this.dashN=this.hero.dash||1,this.jh=!1,this.bounceT=.15}step(t,e,i){let s=this.hero,r=i.ev;if(this.inv=Math.max(0,this.inv-t),this.pcd=Math.max(0,this.pcd-t),this.dashCd=Math.max(0,this.dashCd-t),this.land=Math.max(0,this.land-t),this.bounceT=Math.max(0,this.bounceT-t),this.fly)return this.flight(t,i);let a=e.jump&&!this.lj,o=e.act&&!this.la,c=e.dash&&!this.ld;this.lj=e.jump,this.la=e.act,this.ld=e.dash,this.buf=a?.14:Math.max(0,this.buf-t),this.coy=this.on?.1:Math.max(0,this.coy-t),this.air=this.on?0:this.air+t;let h=Math.hypot(e.x,e.z);if(this.idle=h>.1||!this.on?0:this.idle+t,o&&this.pound<=0&&(this.on||this.coy>0?i.action(this):this.air>.08&&(this.pound=1,this.poundT=.2,this.vx*=.2,this.vz*=.2,this.vy=3,this.dash=0,r.push({e:"poundStart",p:this}))),c&&this.dashCd<=0&&this.dashN>0&&!this.pound){this.dash=.2,this.dashCd=.45,this.dashN--;let f=h>.2?Math.atan2(e.x,e.z):this.face;this.face=f,this.da=f,this.vy<0&&(this.vy=0),r.push({e:"dash",p:this})}if(this.pound)this.poundT>0?(this.poundT-=t,this.vy=Math.max(this.vy-20*t,0),this.vx=this.vz=0):this.vy=-24;else if(this.dash>0){this.dash-=t;let f=14.5;this.vx=Math.sin(this.da)*f,this.vz=Math.cos(this.da)*f,this.vy=Math.max(this.vy,0),this.dash<=0&&(this.vx*=.5,this.vz*=.5)}else{let f=this.on?.ice,v=s.speed,_=this.on?f?h>.1?11:4:h>.1?48:58:h>.1?32:10,b=e.x*v,M=e.z*v,S=b-this.vx,y=M-this.vz,w=Math.hypot(S,y),C=Math.min(w,_*t);w>1e-6&&(this.vx+=S/w*C,this.vz+=y/w*C)}this.buf>0&&!this.pound&&(this.coy>0?(this.vy=Pv*s.jump,this.on=null,this.coy=0,this.buf=0,this.jh=!0,this.dash=0,r.push({e:"jump",p:this})):this.airJ>0&&this.bounceT<=0&&(this.airJ--,this.vy=9.4*s.jump,this.buf=0,this.jh=!0,this.dash=0,r.push({e:"jump2",p:this}))),e.jump||(this.jh&&this.vy>3.5&&(this.vy=Math.max(3.5,this.vy-90*t)),this.vy<=3.5&&(this.jh=!1)),(!this.dash||this.dash<=0)&&(this.pound||(this.vy-=(this.vy>0?Lv:Dv)*t)),this.glide=!!s.glide&&!this.pound&&e.jump&&this.vy<-2.4&&!this.on,this.glide&&(this.vy=Math.max(this.vy,-2.4-0)),this.vy=Math.max(this.vy,-26);let m=0,x=0;for(let f of i.winds)if(Math.abs(this.x-f.x)<f.w/2&&Math.abs(this.z-f.z)<f.d/2&&this.y>f.y-.3&&this.y<f.y+f.h)if(f.up)this.pound||(this.vy+=(f.up-this.vy)*Math.min(1,t*5),this.airJ=1);else{let v=.55+.45*Math.sin(i.t*1.6+f.ph);m+=f.fx*v,x+=f.fz*v}let l=this.on,d=this.y;if(l&&l.active){let f=l;if(f.dyaw){let v=this.x-f.x,_=this.z-f.z,b=Math.cos(f.dyaw),M=Math.sin(f.dyaw);this.x=f.x+v*b+_*M,this.z=f.z-v*M+_*b,this.face+=f.dyaw}this.x+=f.dx,this.z+=f.dz,this.y+=f.dy,f.belt&&(this.x+=f.belt[0]*t,this.z+=f.belt[1]*t)}this.x+=(this.vx+m)*t,this.z+=(this.vz+x)*t;for(let f=0;f<2;f++)for(let v of i.near(this)){if(!v.active||v.thin)continue;let _=bi(v,this.x,this.z),b=v.rise?.5:l?.28:.12;if(this.y>=_-b||this.y+Xi<=v.y-v.h-(v.rise?Math.abs(v.rise):0))continue;let M=Li(v,this.x,this.z);if(M.d>=Ti)continue;let S=Ti-M.d;if(M.d<-.9&&!v.wall)continue;this.x+=M.nx*S,this.z+=M.nz*S;let y=this.vx*M.nx+this.vz*M.nz;y<0&&(this.vx-=y*M.nx,this.vz-=y*M.nz),this.dash>0&&v.crate&&i.breakCrate(v,this),this.dash>0&&y<-6&&(this.dash=0)}this.y+=this.vy*t,this.on=null;let u=null,p=-1e9;for(let f of i.near(this)){if(!f.active)continue;let v=Li(f,this.x,this.z).d;if(this.vy>0&&!f.thin&&v<Ti*.5&&d+Xi<=f.y-f.h+.15&&this.y+Xi>f.y-f.h&&(this.vy=-1,this.y=f.y-f.h-Xi,f.crate&&i.breakCrate(f,this)),v<.16){let _=bi(f,this.x,this.z);this.vy<=0&&(d>=_-.3-Math.max(0,f.dy)&&this.y<=_+.001||l&&d-_<.42&&d-_>-.32&&this.y<=_+.4)&&_>p&&(p=_,u=f)}}if(u){let f=-this.vy;this.y=p,this.vy=0,this.on=u,this.airJ=1,this.dashN=s.dash||1,l||(this.land=.16,f>5&&r.push({e:"land",p:this,v:f})),this.pound&&(this.pound=0,this.dashCd=.12,i.poundLand(this,u)),u.crumble&&u.brk<0&&u.back<0&&(u.brk=i.t+(u.crumble===!0?1.5:u.crumble),r.push({e:"crack",s:u})),u.sink&&(u.sinkOn=!0),u.safe!==!1&&!u.mv&&!u.crumble&&!u.timed&&!u.need&&!u.sink&&!u.spin&&!u.crate&&Li(u,this.x,this.z).d<-.7?(this.safeT=(this.safeT||0)+t,this.safeT>.12&&(this.safe[0]=this.x,this.safe[1]=this.y,this.safe[2]=this.z)):this.safeT=0}let g=Math.hypot(this.vx,this.vz);h>.15&&g>.3&&this.dash<=0&&(this.face+=pi(Math.atan2(e.x,e.z),this.face)*(1-Math.exp(-t*16))),this.speed=g}flight(t,e){let i=this.fly;i.t+=t;let s=oe(i.t/i.T,0,1);this.x=i.a[0]+(i.b[0]-i.a[0])*s,this.z=i.a[2]+(i.b[2]-i.a[2])*s,this.y=i.a[1]+(i.b[1]-i.a[1])*s+i.h*4*s*(1-s),this.on=null,this.face=Math.atan2(i.b[0]-i.a[0],i.b[2]-i.a[2]),s>=1&&(this.fly=null,this.vx=Math.sin(this.face)*2,this.vz=Math.cos(this.face)*2,this.vy=-3,this.airJ=1)}};var Nv={hopsa:{r:.42,h:.75,stomp:1},flatter:{r:.38,h:.6,stomp:1,fly:1.25},dornling:{r:.45,h:.75},rollo:{r:.5,h:.8,stomp:1},spucker:{r:.4,h:.95,stomp:1},zwick:{r:.5,h:.6,stomp:1},glutling:{r:.36,h:.7},frosti:{r:.42,h:.75}};function Ur(n,t){let e=Nv[n.type];return{...n,...e,hx:n.x,hy:n.y,hz:n.z,a:Math.sin(n.x*7+n.z*3)*3,st:"idle",tm:0,stun:0,dead:0,vy:0,vx:0,vz:0,ox:0,oz:0,ph:(n.x*1.7+n.z*.9)%Me,jy:0}}function sp(n,t,e){let i=e.solids[n.s];if(!i)return;if(!i.active){n.hidden=!0;return}n.hidden=!1;let s=null,r=1e9;for(let l of e.players)if(!l.out){let d=Math.hypot(l.x-n.x,l.z-n.z);d<r&&(r=d,s=l)}if(!s||r>28)return;let a=e.t;n.tm-=t,n.stun=Math.max(0,n.stun-t);let o=Math.abs(s.y-(n.fly?n.y-n.fly:n.y))<2.6;n.x+=i.dx,n.z+=i.dz;let c=bi(i,n.x,n.z),h=Math.atan2(s.x-n.x,s.z-n.z),m=(l,d)=>{n.a+=pi(l,n.a)*Math.min(1,t*d)},x=(l,d)=>{let u=n.x+Math.sin(l)*d*t,p=n.z+Math.cos(l)*d*t;return Li(i,u,p).d<-.55-n.r*.5?(n.x=u,n.z=p,!0):!1};if(n.stun>0)n.fly?n.y+=(c+.1-n.y)*Math.min(1,t*6):n.y=c,n.st="idle",n.tm=.4;else switch(n.type){case"hopsa":{n.jy+=n.vy*t,n.vy-=22*t,n.jy<=0?(n.jy=0,n.vy=0,n.tm<=0&&(n.vy=5.2,n.tm=.85,n.dir=r<6&&o?h:n.a+1.4)):(m(n.dir,8),x(n.dir,2.1)||(n.dir+=Math.PI*.7)),n.y=c+n.jy;break}case"flatter":{let l=a*.9+n.ph,d=ii(i,(n.u||0)+Math.sin(l)*(n.rad||1.8),(n.v||0)+Math.cos(l)*(n.rad||1.8));n.x=d[0],n.z=d[1],m(l+Math.PI/2+i.yaw,6),n.y=c+n.fly+Math.sin(a*2.1+n.ph)*.55-.55;break}case"dornling":{n.tm<=0&&(n.dir=n.a+Math.PI*(.6+.5*Math.abs(Math.sin(a*3+n.ph))),n.tm=2.4),m(n.dir??0,4),x(n.a,1.5)||(n.tm=Math.min(n.tm,.1)),n.y=c;break}case"rollo":{n.y=c,n.st==="idle"?r<7&&o?(n.st="ready",n.tm=.75,e.ev.push({e:"alert",o:n})):(m(n.ph+a*.5,3),x(n.a,.7)):n.st==="ready"?(m(h,9),n.tm<=0&&(n.st="run",n.tm=1.5,n.dir=n.a)):n.st==="run"?(!x(n.dir,7.2)||n.tm<=0)&&(n.st="dizzy",n.tm=1.6):n.tm<=0&&(n.st="idle");break}case"spucker":{if(n.y=c,r<13&&Math.abs(s.y-n.y)<5){if(m(h,5),n.tm<=0){n.tm=2.5,n.spit=.3;let l=6.2;e.shoot({x:n.x+Math.sin(n.a)*.6,y:n.y+.62,z:n.z+Math.cos(n.a)*.6,vx:Math.sin(n.a)*l,vz:Math.cos(n.a)*l,vy:oe((s.y+.5-n.y-.62)/Math.max(1,r/l),-2,2),kind:"seed",life:2.6,r:.24})}}else n.tm=Math.max(n.tm,.8);n.spit=Math.max(0,(n.spit||0)-t);break}case"zwick":{if(n.y=c,r<8&&o){m(h,6);let l=n.a+Math.PI/2*(n.sd||1);(!x(l,2.8)||n.tm<=0)&&(n.sd=-(n.sd||1),n.tm=1.3),x(n.a,.8)}else m(n.ph,2),x(n.a+Math.PI/2*(n.sd||1),1.3)||(n.sd=-(n.sd||1));break}case"glutling":{let l=(a/2.6+n.ph)%1;n.jy=l<.6?Math.sin(l/.6*Math.PI)*3.4:-.9,n.y=c+n.jy,n.a=h,n.safe=n.jy<-.5;break}case"frosti":{n.y=c,r<7&&o&&(n.vx+=Math.sin(h)*7*t,n.vz+=Math.cos(h)*7*t,m(h,6));let l=Math.hypot(n.vx,n.vz),d=3.6;l>d&&(n.vx*=d/l,n.vz*=d/l),n.vx*=1-.5*t,n.vz*=1-.5*t,l>.05&&!x(Math.atan2(n.vx,n.vz),l)&&(n.vx*=-.7,n.vz*=-.7);break}}if(n.stun>0||!n.safe)for(let l of e.players){if(l.out||l.fly||n.dead)continue;let d=l.x-n.x,u=l.z-n.z,p=Math.hypot(d,u);if(!(p>n.r+Ti||l.y>n.y+n.h||l.y+Xi<n.y)){if(n.stun>0||l.dash>0&&n.type!=="dornling"){e.kill(n,l),l.vy<0&&!l.on&&l.launch(l.pound?6:9);continue}if(n.stomp&&l.vy<-.5&&l.y>n.y+n.h*.35||l.pound&&n.stomp){e.kill(n,l),l.launch(l.lj?12.5:9.5),e.ev.push({e:"stomp",p:l,o:n});continue}e.hurt(l,n.type)&&(l.vx=d/(p||1)*7,l.vz=u/(p||1)*7,l.vy=5,l.on=null)}}}var rp={brummbart:{hp:3,r:1.35,h:2.6,name:"K\xF6nig Brummbart",en:"King Grumblebeard"},spora:{hp:3,r:1,h:3,name:"Madame Spora",en:"Madame Spora"},kaeptn:{hp:3,r:1.6,h:2.2,name:"K\xE4pt\u2019n Zwick",en:"Captain Pinch"},frorr:{hp:3,r:1.5,h:3.2,name:"Frorr der Eisige",en:"Frorr the Frozen"},magmaul:{hp:3,r:1.2,h:3,name:"Magmaul",en:"Magmaw"},nox:{hp:6,r:1.3,h:3.4,name:"Nox, das dunkle Sternenherz",en:"Nox, the Dark Star Heart"}},kv=10,_c=class{constructor(t,e){Object.assign(this,rp[t.id]),this.id=t.id,this.w=e,this.s=t.s;let i=e.solids[t.s];this.cx=i.x,this.cy=i.y,this.cz=i.z,this.ar=t.r||kv,this.max=this.hp,this.reset(),this.hp=this.max,this.dead=!1}reset(){if(this.x=this.cx,this.z=this.cz+(this.id==="magmaul"?this.ar+.6:0),this.y=this.cy,this.w.L.solids[this.s].yaw&&this.id==="magmaul"){let t=this.w.L.solids[this.s].yaw;this.x=this.cx+Math.sin(t)*(this.ar+.6),this.z=this.cz+Math.cos(t)*(this.ar+.6)}this.a=Math.PI+(this.w.solids[this.s].yaw||0),this.mode="sleep",this.tm=0,this.q=[],this.rings=[],this.beams=[],this.marks=[],this.hitT=0,this.weak=!1,this.vy=0,this.hx=this.x,this.hz=this.z,this.act=null,this.sub=0}retry(){let t=this.hp;this.reset(),this.hp=Math.min(this.max,t)}get ph(){return this.max-this.hp}target(){let t=null,e=1e9;for(let i of this.w.players)if(!i.out){let s=Math.hypot(i.x-this.x,i.z-this.z);s<e&&(e=s,t=i)}return this.D=e,t}plan(){let t=this.ph,e=i=>["weak",i||4.2];switch(this.id){case"brummbart":return[...Array(2+t).fill(["leap",1.05-t*.12]),e()];case"spora":return[["spores",1.4+t*.5],["beam",3.2+t*.6,1+(t>0),.95+t*.22],...t>1?[["ringx",2]]:[],e(5)];case"kaeptn":return[["bubbles",1.6],...Array(1+(t>0)).fill(["charge",0]),...t>1?[["ringx",1]]:[],e()];case"frorr":return[...t>0?[["ringx",t]]:[],["snow",6.5],...t>1?[["shards",1.6]]:[],["snow",6.5]];case"magmaul":return[["dive",1.3],["bombs",1.8+t*.4],...t>0?[["beam",2.6,1,.8]]:[],["bite",1],e(3.8)];case"nox":return[[["ringx",1]],[["beam",2.8,1,1.05]],[["ringx",1,1.5]],[["bombs",2.2],["ringx",2]],[["beam",3.4,2,.95],["bombs",1.6]],[["minis",.8],["ringx",2,1.35],["beam",3,2,1.1]]][Math.min(5,t)].concat([e(4.6-t*.15)])}}next(){this.q.length||(this.q=this.plan());let t=this.q.shift();this.act=t,this.mode=t[0],this.tm=0,this.f1=0,this.weak=!1,this.n=0,t[0]==="weak"?(this.weak=!0,this.w.ev.push({e:"weak",b:this})):this.w.ev.push({e:"tele",b:this,a:t[0]})}step(t){let e=this.w;if(this.hitT=Math.max(0,this.hitT-t),this.dead){this.tm+=t;return}let i=this.target();if(!i)return;this.tm+=t;let s=this.tm,r=c=>{this.a+=pi(Math.atan2(i.x-this.x,i.z-this.z),this.a)*Math.min(1,t*c)};if(this.mode==="sleep"){e.count>=e.L.gems.length&&Math.hypot(i.x-this.cx,i.z-this.cz)<this.ar-1&&(e.ev.push({e:"boss",b:this}),this.mode="roar",this.tm=0);return}if(this.mode==="roar"){r(5),s>1.6&&this.next();return}if(this.mode==="ouch")return this.beams.length=this.rings.length=this.marks.length=0,s>1.3&&(this.q=[],this.next()),this.move(t);let a=this.act,o=(c,h,m=1.6)=>{let x=c-this.cx,l=h-this.cz,d=Math.hypot(x,l),u=this.ar-m;return d>u?[this.cx+x/d*u,this.cz+l/d*u]:[c,h]};switch(this.mode){case"weak":s>a[1]&&this.next();break;case"leap":{let c=a[1];if(s<c)r(8),!this.f1&&s>c-.35&&(this.f1=1,[this.tx,this.tz]=o(i.x,i.z),this.sx=this.x,this.sz=this.z,this.marks.push({x:this.tx,z:this.tz,r:1.9,t:0,T:1.15}));else if(s<c+.8){let h=(s-c)/.8;this.x=this.sx+(this.tx-this.sx)*h,this.z=this.sz+(this.tz-this.sz)*h,this.y=this.cy+Math.sin(h*Math.PI)*5}else this.f1===1&&(this.f1=2,this.y=this.cy,this.ring(this.x,this.z,6.2+this.ph,11),e.ev.push({e:"slam",b:this})),s>c+1.5&&this.next();break}case"ringx":{let c=a[1],h=1.15;s>.95+this.n*h&&this.n<c&&(this.n++,this.ring(this.x,this.z,(5.4+this.ph*.25)*(a[2]||1),this.ar+1.5),e.ev.push({e:"slam",b:this})),s>.95+c*h+.9&&this.next();break}case"beam":{this.f1||(this.f1=1,this.beams.push({a:Math.atan2(i.x-this.x,i.z-this.z)+1.3,n:a[2],w:a[3]*(Math.random()<.5?1:-1),len:this.ar+1,warn:1}));let c=this.beams[0];c&&(c.warn-=t,c.warn<=0&&(c.a+=c.w*t)),s>a[1]+1&&(this.beams.length=0,this.next());break}case"spores":{r(3);let c=3+this.ph*2;if(s>.5+this.n*.28&&this.n<c){let h=this.n++/c*Me+s;e.shoot({x:this.x+Math.sin(h)*1.6,y:this.cy+2.2,z:this.z+Math.cos(h)*1.6,vx:Math.sin(h)*2.4,vz:Math.cos(h)*2.4,vy:0,g:1.2,roll:1,kind:"spore",r:.34,life:5})}s>a[1]+1&&this.next();break}case"bubbles":{if(r(4),s>.5+this.n*.22&&this.n<6+this.ph*2){let c=this.a+(this.n++%5-2)*.33;e.shoot({x:this.x+Math.sin(c)*1.9,y:this.cy+.65,z:this.z+Math.cos(c)*1.9,vx:Math.sin(c)*5,vz:Math.cos(c)*5,kind:"bubble",r:.36,life:3})}s>a[1]+.9&&this.next();break}case"charge":{if(s<1)r(9),this.dir=this.a;else{let c=11+this.ph*1.5;this.x+=Math.sin(this.dir)*c*t,this.z+=Math.cos(this.dir)*c*t,this.a=this.dir,Math.hypot(this.x-this.cx,this.z-this.cz)>this.ar-1.7&&(this.x-this.cx)*Math.sin(this.dir)+(this.z-this.cz)*Math.cos(this.dir)>0&&([this.x,this.z]=o(this.x,this.z,1.7),e.ev.push({e:"slam",b:this}),this.next())}break}case"snow":{if(r(5),s>.9&&!this.n){this.n=1;let c=Math.atan2(i.x-this.x,i.z-this.z),h=6.5+this.ph;e.shoot({x:this.x+Math.sin(c)*2.2,y:this.cy+1.4,z:this.z+Math.cos(c)*2.2,vx:Math.sin(c)*h,vz:Math.cos(c)*h,g:14,roll:1,kind:"snow",big:1,r:.85,life:3.2})}s>4&&this.next();break}case"shards":{if(s>.4+this.n*.3&&this.n<5){this.n++;let[c,h]=o(i.x+(Math.random()-.5)*3,i.z+(Math.random()-.5)*3,.8);this.bomb(c,h,"ice")}s>a[1]+1.2&&this.next();break}case"bombs":{if(r(3),s>.4+this.n*.32&&this.n<5+this.ph){this.n++;let c=this.n%2?0:3.4,[h,m]=o(i.x+(Math.random()-.5)*c,i.z+(Math.random()-.5)*c,.8);this.bomb(h,m,this.id==="nox"?"dark":"lava")}s>a[1]+1.4&&this.next();break}case"minis":{if(!this.f1){this.f1=1;for(let c of[-1,1]){let h=Ur({type:"hopsa",s:this.s,x:this.cx+c*5,y:this.cy,z:this.cz+3,u:0,v:0},e);h.mini=!0,e.foes.push(h),e.ev.push({e:"spawn",o:h})}}s>a[1]&&this.next();break}case"dive":{if(s<.6)this.y=this.cy-s/.6*4.5;else{if(!this.f1){this.f1=1;let c=Math.atan2(i.x-this.cx,i.z-this.cz);this.x=this.cx+Math.sin(c)*(this.ar+.6),this.z=this.cz+Math.cos(c)*(this.ar+.6),e.ev.push({e:"emerge",b:this})}this.y=this.cy-4.5+oe((s-.7)/.6,0,1)*4.5,r(20)}s>a[1]&&(this.y=this.cy,this.next());break}case"bite":{if(s<a[1])r(7),!this.f1&&s>a[1]-.5&&(this.f1=1,this.hx=this.x,this.hz=this.z,[this.tx,this.tz]=o(i.x,i.z,3.4),this.marks.push({x:this.tx,z:this.tz,r:1.8,t:0,T:.75}));else{let c=oe((s-a[1])/.28,0,1);this.x=this.hx+(this.tx-this.hx)*c,this.z=this.hz+(this.tz-this.hz)*c,c>=1&&(e.ev.push({e:"slam",b:this}),this.next())}break}}this.id==="magmaul"&&this.mode==="dive"&&this.act?.[0]==="dive"&&s<.02&&(this.y=this.cy),this.move(t),this.harm(i)}ring(t,e,i,s){this.rings.push({x:t,z:e,r:1.2,v:i,max:s})}bomb(t,e,i){this.marks.push({x:t,z:e,r:1.25,t:0,T:1.25}),this.w.shoot({x:this.x,y:this.cy+3,z:this.z,vx:(t-this.x)/1.25,vz:(e-this.z)/1.25,g:2*(9*.9+3)/1.25/1.25*1.2,vy:(this.cy-this.cy-3+(9*.9+3)*1.2)/1.25,kind:i,r:.4,life:1.25+.4,blast:1.35})}move(t){for(let e of this.rings)e.r+=e.v*t;this.rings=this.rings.filter(e=>e.r<e.max);for(let e of this.marks)e.t+=t;this.marks=this.marks.filter(e=>e.t<e.T)}harm(){for(let t of this.w.players){if(t.out||t.fly)continue;let e=t.y-this.cy;if(this.weak){Math.hypot(t.x-this.x,t.z-this.z)<this.r+Ti+.15&&!t.on&&t.vy<-.5&&t.y>this.y+.8&&(this.damage(t),t.launch(12));continue}for(let s of this.rings)e<.5&&Math.abs(Math.hypot(t.x-s.x,t.z-s.z)-s.r)<.28&&this.w.hurt(t,"ring");for(let s of this.beams)if(s.warn<=0&&e<.62){let r=t.x-this.x,a=t.z-this.z;for(let o=0;o<s.n;o++){let c=s.a+o*Me/s.n,h=r*Math.sin(c)+a*Math.cos(c),m=r*Math.cos(c)-a*Math.sin(c);h>.5&&h<s.len&&Math.abs(m)<.42&&this.w.hurt(t,"beam")}}let i=Math.hypot(t.x-this.x,t.z-this.z);if(i<this.r+Ti&&t.y<this.y+this.h&&t.y+Xi>this.y){(this.mode==="charge"&&this.tm>1||this.mode==="leap"&&this.y>this.cy+.1||this.mode==="bite")&&this.w.hurt(t,"boss");let r=this.r+Ti-i,a=(t.x-this.x)/(i||1),o=(t.z-this.z)/(i||1);t.x+=a*r,t.z+=o*r}}}zap(t,e){this.weak&&!this.dead&&Math.hypot(t.x-this.x,t.z-this.z)<this.r+Math.max(2.2,e*.75)&&Math.abs(t.y-this.y)<4&&this.damage(t)}struck(){this.id==="frorr"&&this.damage(null)}damage(t){if(!(this.dead||this.hitT>0))if(this.hp--,this.hitT=1.2,this.weak=!1,this.w.score+=300,this.mode="ouch",this.tm=0,this.q=[],this.w.shots=this.w.shots.filter(e=>e.back),this.hp<=0){this.dead=!0,this.rings=[],this.beams=[],this.marks=[];for(let e of this.w.foes)e.mini&&!e.dead&&(e.dead=.001);this.w.ev.push({e:"bossdead",b:this})}else this.w.ev.push({e:"bosshit",b:this,p:t})}};var Fv={x:0,z:0,jump:!1,act:!1,dash:!1},Or=class{constructor(t,e=["kiko"],i={}){this.L=t,this.opt=i,this.t=0,this.ev=[],this.time=0,this.solids=t.solids.map((a,o)=>Kf({...a,i:o,mv:a.mv&&{...a.mv}}));let s=a=>{let o={...a};return this.fix(o),o};this.gems=t.gems.map(s),this.stars=t.stars.map(s),this.coins=t.coins.map(s),this.hearts=t.hearts.map(s),this.sw=t.sw.map((a,o)=>({...s(a),i:o,on:!1,hold:0})),this.springs=t.springs.map(a=>({...s(a),cd:0,hit:9})),this.cps=t.cps.map(s),this.cannons=t.cannons.map(s),this.winds=t.winds,this.lasers=t.lasers.map(a=>({...s(a)})),this.balls=t.balls.map(s),this.spikes=t.spikes.map(s),this.flames=t.flames.map(s),this.foes=t.foes.map(a=>Ur(s(a),this)),this.bars=t.bars.map(s),this.portal=s(t.portal),this.count=0,this.starN=0,this.coinN=0,this.done=!1,this.solved=t.puzzle==="none",this.seq=0,this.till=0,this.shots=[],this.cp=null,this.score=0,this.hits=0,this.falls=0,this.combo=0,this.lastGem=-99,this.kills=0,this.open=!1,this.ghost=[],this.players=e.map((a,o)=>new vc(o,a));let r=this.players.length;this.start=t.start,this.players.forEach((a,o)=>{let c=this.at(t.start.s,(o-(r-1)/2)*1.2,t.start.v||0);a.place(c[0],c[1],c[2],t.start.f||0)}),this.boss=t.boss?new _c(t.boss,this):null,this.lead=this.players[0],this.over=!1,this.grid()}at(t,e,i,s=0){let r=this.solids[t],a=ii(r,e,i);return[a[0],bi(r,a[0],a[1])+s,a[1]]}fix(t){let e=this.solids[t.s];if(!e)return;let i=ii(e,t.u||0,t.v||0);t.x=i[0],t.z=i[1],t.y=bi(e,t.x,t.z)+(t.h||0)}grid(){this._n=null}near(t){let e=t._near;if(e&&t._nt===this.t)return e;let i=[];for(let s of this.solids){let r=(s.w+s.d)*.5+2.2;Math.abs(s.x-t.x)<r&&Math.abs(s.z-t.z)<r&&i.push(s)}return t._near=i,t._nt=this.t,i}get alive(){return this.players.filter(t=>!t.out)}step(t,e){if(this.done||this.over)return;t=Math.min(t,.05);let i=Math.max(1,Math.ceil(t*110));for(let s=0;s<i&&!this.done&&!this.over;s++)this.sub(t/i,e)}sub(t,e){this.t+=t,this.time+=t;let i=this.t;if(this.L.puzzle==="timed"&&this.till){let s=this.solved;if(this.solved=i<this.till,s&&!this.solved){this.till=0;for(let r of this.sw)r.on=!1;this.ev.push({e:"timeup"})}}for(let s of this.solids)if(s.mv||s.spin||s.timed||s.crumble||s.need||s.sink){let r=s.active;jf(s,i,this.solved),r!==s.active&&this.ev.push({e:s.active?"appear":"vanish",s})}for(let s of this.solids)if(s.sink){let r=this.players.some(a=>a.on===s);s.sk=oe((s.sk||0)+(r?1.1:-1.4)*t,0,s.sink)}for(let s of[this.gems,this.stars,this.coins,this.hearts,this.sw,this.springs,this.cps,this.cannons,this.spikes,this.foes,this.flames])for(let r of s)r.att&&!r.got&&this.fix(r);this.fix(this.portal);for(let s of this.players){if(s.out){if(s.out-=t,s.out<=0){let r=this.alive[0];r&&(s.out=0,s.hearts=3,s.place(r.safe[0],r.safe[1],r.safe[2],r.face),s.inv=2,this.ev.push({e:"back",p:s}))}continue}if(s.step(t,e[s.i]||Fv,this),this.touch(s,t),this.done)return;s.y<this.killY(s)&&this.fall(s)}if(!this.alive.length&&!this.done){this.over=!0,this.ev.push({e:"over"});return}(!this.lead||this.lead.out)&&(this.lead=this.alive[0]),this.moved||(this.moved=e.some(s=>s&&(s.x||s.z||s.jump||s.act||s.dash)));for(let s of this.foes)s.dead?s.dead>0&&(s.dead+=t):this.moved&&sp(s,t,this);for(let s of this.balls){let r=Math.sin((i/s.per+(s.ph||0))*Me),a=this.solids[s.s],o=ii(a,s.u+(s.ax||0)*r,s.v+(s.az||0)*r);s.vx=o[0]-s.x,s.vz=o[1]-s.z,s.x=o[0],s.z=o[1],s.y=bi(a,s.x,s.z)+s.r}this.shotsStep(t),this.boss?.step(t),this.hazards(),!this.open&&this.count>=this.L.gems.length&&this.puzzleDone()?(this.open=!0,this.ev.push({e:"open"})):this.open&&!this.puzzleDone()&&(this.open=!1)}killY(t){return t.safe[1]-9}puzzleDone(){return this.boss?this.boss.dead:this.solved}touch(t,e){let i=this.t,s=(r,a,o=1.3)=>{let c=t.x-r.x,h=t.z-r.z;return c*c+h*h<a*a&&Math.abs(t.y+.5-r.y)<o};for(let r of this.gems)if(!r.got&&s(r,1.05,1.4)){r.got=!0,this.count++,this.combo=i-this.lastGem<9?Math.min(5,this.combo+1):1,this.lastGem=i;let a=100+(this.combo-1)*25;this.score+=a,this.ev.push({e:"gem",p:t,o:r,n:this.count,v:a})}for(let r of this.coins)!r.got&&s(r,.85,1.1)&&(r.got=!0,this.coinN++,this.score+=5,this.ev.push({e:"coin",p:t,o:r}),this.coinN%50===0&&this.heal(t));for(let r of this.stars)!r.got&&s(r,1,1.4)&&(r.got=!0,this.starN++,this.score+=250,this.ev.push({e:"star",p:t,o:r,i:this.stars.indexOf(r)}),this.heal(t));for(let r of this.hearts)!r.got&&s(r,.9,1.2)&&(r.got=!0,this.heal(t));for(let r of this.cps)if(!r.on&&s(r,1.7,2)){r.on=!0,this.cp=r;for(let a of this.alive)a.hearts=3;this.ev.push({e:"cp",p:t,o:r})}for(let r of this.springs)if(r.hit+=e,s(r,.85,1.1)&&t.vy<=.5&&t.y<r.y+.75&&t.y>r.y-.4&&r.hit>.25){if(r.hit=0,t.launch(r.pow||15),r.to!==void 0){let a=this.solids[r.to],o=Math.atan2(a.x-t.x,a.z-t.z);t.face=o}this.ev.push({e:"spring",p:t,o:r})}for(let r of this.cannons)if(!t.fly&&s(r,.95,1.6)&&t.y>r.y-.3){let a=this.solids[r.to],o=[a.x,bi(a,a.x,a.z)+.1,a.z],c=[r.x,r.y+1.7,r.z],h=Math.hypot(o[0]-c[0],o[2]-c[2]);t.fly={a:c,b:o,t:0,T:Math.max(1.1,h/17),h:Math.max(4,h*.22)},this.ev.push({e:"cannon",p:t,o:r})}if(this.L.puzzle==="plates")for(let r of this.sw)r.on||(t.on&&s(r,1.05,.9)?(r.hold+=e,r.hold>.6&&this.activate(r,t)):this.players.length<2&&(r.hold=Math.max(0,r.hold-e*2)));this.open&&s(this.portal,1.3,1.8)&&(this.done=!0,this.ev.push({e:"win",p:t}))}heal(t){t.hearts<3&&t.hearts++,this.ev.push({e:"heal",p:t})}activate(t,e){if(t.on)return;t.on=!0;let i=this.L.puzzle;if(i==="sequence"){if(t.n!==this.seq){for(let s of this.sw)s.on=!1;this.seq=0,this.ev.push({e:"wrong",p:e});return}this.seq++}i==="timed"?(this.till=this.t+(this.L.timer||20),this.solved=!0):this.sw.every(s=>s.on)&&(this.solved=!0),this.ev.push({e:"switch",p:e,o:t,n:this.sw.filter(s=>s.on).length,m:this.sw.length}),this.solved&&this.ev.push({e:"solved",p:e})}action(t){let e=this.L.puzzle;if(["bridge","key","dual","sequence","timed"].includes(e)){for(let i of this.sw)if((!i.on||e==="timed")&&Math.hypot(i.x-t.x,i.z-t.z)<2&&Math.abs(i.y-t.y)<1.6){e==="timed"&&(i.on=!1),this.activate(i,t);return}}this.pulse(t)}pulse(t,e){if(!e){if(t.pcd>0)return;t.pcd=t.hero.cd}let i=e||t.hero.pulse;this.ev.push({e:"pulse",p:t,r:i,x:t.x,y:t.y,z:t.z});for(let s of this.foes)!s.dead&&Math.hypot(s.x-t.x,s.z-t.z)<i+s.r&&Math.abs(s.y-t.y)<3.2&&(s.stun=3.5,this.ev.push({e:"stun",o:s}));for(let s of this.shots)Math.hypot(s.x-t.x,s.z-t.z)<i+s.r&&Math.abs(s.y-t.y)<3&&(s.big?s.back||(s.back=!0,this.ev.push({e:"reflect",o:s})):(s.life=0,this.ev.push({e:"pop",o:s})));if(this.L.puzzle==="beacons")for(let s of this.sw)!s.on&&Math.hypot(s.x-t.x,s.z-t.z)<i&&Math.abs(s.y-t.y)<3&&this.activate(s,t);this.boss?.zap(t,i)}poundLand(t,e){this.ev.push({e:"pound",p:t}),this.pulse(t,1.7*(t.hero.wave||1)),e.crate&&this.breakCrate(e,t,!0)}breakCrate(t,e,i){if(t.broken)return;t.broken=!0,t.active=!1,t.need=0,t.crate=!1;let s=5;this.coinN+=s,this.score+=s*5,i&&(e.vy=7,e.on=null),this.ev.push({e:"crate",o:t,p:e,n:s})}kill(t,e){t.dead=.001,this.kills++,this.score+=40,this.coinN+=3,this.ev.push({e:"kill",o:t,p:e})}hurt(t,e){return t.inv>0||t.out||t.fly?!1:(t.inv=1.8,t.shield?(t.shield=0,t.shieldUsed=!0,this.ev.push({e:"shield",p:t}),!1):(this.opt.god||t.hearts--,this.hits++,this.combo=0,t.pound=0,t.dash=0,this.ev.push({e:"hurt",p:t,why:e}),t.hearts<=0&&this.lose(t),!0))}lose(t){t.out=4,this.ev.push({e:"out",p:t})}fall(t){if(this.falls++,this.opt.god||t.hearts--,this.ev.push({e:"fall",p:t}),t.hearts<=0){this.lose(t),t.y=t.safe[1];return}let e=this.players.length>1&&this.lead!==t&&this.lead&&!this.lead.out?this.lead:t;t.place(e.safe[0],e.safe[1],e.safe[2],t.face),t.inv=2,t.shield}retry(){this.over=!1;let t=this.cp||{s:this.start.s,u:0,v:this.start.v||0};this.players.forEach((e,i)=>{e.out=0;let s=this.at(t.s,(t.u||0)+(i?(i%2?1:-1)*1.1:0),(t.v||0)-.6);e.reset(),e.place(s[0],s[1],s[2],this.L.solids[t.s].yaw||0),e.inv=2}),this.shots.length=0,this.boss?.retry(),this.lead=this.players[0]}shoot(t){this.shots.push({r:.3,life:6,g:0,vy:0,...t}),this.ev.push({e:"shot",o:this.shots[this.shots.length-1]})}shotsStep(t){for(let e of this.shots){if(e.life-=t,e.back&&this.boss&&!this.boss.dead){let i=this.boss,s=i.x-e.x,r=i.z-e.z,a=i.y+1.5-e.y,o=Math.hypot(s,r,a)||1;e.vx=s/o*16,e.vy=a/o*16,e.vz=r/o*16,o<1.8&&(e.life=0,i.struck(e),this.ev.push({e:"pop",o:e}))}if(e.vy-=e.g*t,e.x+=e.vx*t,e.y+=e.vy*t,e.z+=e.vz*t,e.roll){let i=Oa(this.solids,e.x,e.y,e.z,0);i&&(e.y=Math.max(e.y,i.y+e.r),e.y<=i.y+e.r+.02&&(e.vy=0))}else if(e.g&&e.vy<0){let i=Oa(this.solids,e.x,e.y+.3,e.z,0);if(i&&e.y<i.y+e.r*.5&&(e.life=0,this.ev.push({e:"splat",o:e}),e.blast))for(let s of this.alive)Math.hypot(s.x-e.x,s.z-e.z)<e.blast&&Math.abs(s.y-e.y)<1.2&&this.hurt(s,"blast")}if(e.life>0&&!e.back)for(let i of this.alive)Math.hypot(i.x-e.x,i.z-e.z)<e.r+Ti-.06&&i.y<e.y+e.r&&i.y+Xi>e.y-e.r&&(this.hurt(i,"shot"),e.big||(e.life=0))}this.shots=this.shots.filter(e=>e.life>0&&e.y>-60)}hazards(){let t=this.t;for(let e of this.alive)if(!e.fly){for(let i of this.balls)Math.hypot(e.x-i.x,e.z-i.z)<i.r+Ti-.1&&e.y<i.y+i.r-.1&&e.y+Xi>i.y-i.r&&this.hurt(e,"ball");for(let i of this.lasers){let s=this.solids[i.s],r=Math.sin((t/i.per+(i.ph||0))*Me),a=ii(s,0,0),o=e.x-a[0],c=e.z-a[1],h=o*s.cs-c*s.sn,m=o*s.sn+c*s.cs;i.k=r;let x=(i.ax==="v"?m:h)-r*i.amp,l=Math.abs(i.ax==="v"?h:m);Math.abs(x)<.16+Ti*.7&&l<i.len/2&&e.y<s.y+.42&&e.y>s.y-.6&&this.hurt(e,"laser")}for(let i of this.bars){i.a=i.w*t+(i.ph||0);let s=e.x-i.x,r=e.z-i.z;if(!(e.y>i.y+.5||e.y+Xi<i.y-.5))for(let a=0;a<i.n;a++){let o=i.a+a*Me/i.n,c=s*Math.sin(o)+r*Math.cos(o),h=s*Math.cos(o)-r*Math.sin(o);c>.3&&c<i.len+.2&&Math.abs(h)<.2+Ti*.7&&this.hurt(e,"bar")}}for(let i of this.spikes)i.up=i.per?(t/i.per+(i.ph||0))%1<.5:!0,i.up&&Math.abs(e.x-i.x)<(i.r||.85)&&Math.abs(e.z-i.z)<(i.r||.85)&&e.y<i.y+.5&&e.y>i.y-.4&&this.hurt(e,"spike")&&e.launch(9);for(let i of this.flames){let s=(t/i.per+(i.ph||0))%1;i.k=s<.42?1:s>.85?2:0,i.k===1&&Math.hypot(e.x-i.x,e.z-i.z)<.62&&e.y<i.y+2.7&&e.y>i.y-.5&&this.hurt(e,"flame")}}if(this.alive.length)for(let e of this.flames){let i=(t/e.per+(e.ph||0))%1;e.k=i<.42?1:i>.85?2:0}}};var pu=Math.PI/180;function Vs(n,t){let e={gems:[],stars:[],coins:[],hearts:[],sw:[],springs:[],cps:[],cannons:[],winds:[],lasers:[],balls:[],spikes:[],flames:[],bars:[],foes:[],decos:[],solids:[],route:[],notes:[],puzzle:"none",...n},i=e.solids,s=-1,r=0,a=0,o=null,c=(d=r)=>[Math.sin(d),Math.cos(d)],h=(d,u)=>{if(d.k==="cyl")return d.w/2;let p=Math.cos(u-d.yaw),g=Math.sin(u-d.yaw);return Math.min(Math.abs(p)>.001?d.d/2/Math.abs(p):1e9,Math.abs(g)>.001?d.w/2/Math.abs(g):1e9)},m=(d,u)=>(d.i=i.length,Object.assign(d,u),i.push(d),!a&&!u.off&&e.route.push(d.i),d.path=a?1:0,d.i),x=(d,u,p={})=>{let{gap:g=2.2,dx:f=0,dy:v=0,k:_="isl",...b}=p,M=0,S=0,y=0;if(s>=0){let C=i[s],A=h(C,r)+g+(C.exitGap||0)+u/2,[P,L]=c();M=C.x+P*A+L*f,S=C.z+L*A-P*f,y=(C.exitY??C.y)+v}let w=m({k:_,x:M,z:S,y,w:d,d:u,yaw:r,prev:s},b);return s=w,o=i[w],w},l={get i(){return s},get s(){return i[s]},L:e,turn(d){return r+=d*pu,l},isl(d,u,p){return x(d,u,{h:1.6,...p}),o.beltv&&(o.belt=[Math.sin(r)*-o.beltv,Math.cos(r)*-o.beltv]),l},disc(d,u){return x(d*2,d*2,{k:"cyl",c:d,h:1.6,...u}),l},plat(d,u,p){return x(d,u,{k:"plat",h:.45,c:.35,...p}),l},round(d,u){return x(d*2,d*2,{k:"plat",c:d,h:.45,...u}),l},mov(d,u,p={}){let{ax:g="x",amp:f=2.4,per:v=5,ph:_=0,t:b,...M}=p,[S,y]=c(),w={per:v,ph:_,t:b};return g==="x"?(w.x=y*f,w.z=-S*f):g==="z"?(w.x=S*f,w.z=y*f):w.y=f,x(d,u,{k:"plat",h:.45,c:.35,gap:g==="z"?f+1.2:1.8,...M,mv:w}),l},crumble(d,u={}){let{w:p=2.6,d:g=2.6,gap:f=1.5,dy:v=0,zig:_=0,t:b=1.3}=u;for(let M=0;M<d;M++)x(p,g,{k:"plat",h:.4,c:.3,gap:f,dy:v,dx:_*(M%2?1:-1),crumble:b});return l},timed(d,u={}){let{w:p=3,d:g=3,gap:f=1.5,dy:v=0,zig:_=0,per:b=6,on:M=4.4,step:S=.8}=u;for(let y=0;y<d;y++)x(p,g,{k:"plat",h:.4,c:.3,gap:f,dy:v,dx:_*(y%2?1:-1),timed:{per:b,on:M,ph:-y*S+(u.ph||0)}});return l},steps(d,u={}){let{w:p=3,d:g=2.4,gap:f=.9,rise:v=.9,zig:_=0,k:b="plat"}=u;for(let M=0;M<d;M++)x(p,g,{k:b,h:b==="plat"?.5:1.4,c:.4,gap:f,dy:v,dx:_*(M%2?1:-1)});return l},spiral(d,u={}){let{turn:p=45,rise:g=1.1,w:f=2.8,d:v=2.6,gap:_=.8}=u;for(let b=0;b<d;b++)r+=p*pu,x(f,v,{k:"plat",h:.45,c:.4,gap:_,dy:g});return l},ramp(d,u,p={}){let{w:g=4}=p,f=i[s],v=f.exitY??f.y;return x(g,d,{k:"ramp",h:.5,c:.15,gap:-.35,...p,dy:0}),o.y=v+u,o.rise=u,o.exitY=v+u,o.d=d,l},bridge(d,u={}){return x(1.9,d,{k:"bridge",h:.3,c:.1,gap:-.3,...u}),o.next=-.3,l},join(d,u,p){return x(d,u,{h:1.6,gap:-.4,...p}),l},disk(d,u,p){return x(d*2,d*2,{k:"disk",c:d,h:.5,spin:u,...p}),l},lift(d,u,p,g={}){return x(d,u,{k:"plat",h:.5,c:.35,gap:.5,mv:{y:p/2,per:g.per||7,ph:g.ph??-.25,t:"stop"},...g,dy:p/2+(g.dy||0)}),o.exitY=o.y+p/2,o.lift=p,l},side(d,u){let p=s,g=r;return a++,r+=d*pu,u(l),a--,s=p,r=g,l},at(d){return s=d,l},gem(d=0,u=0,p=1){return e.gems.push({s,u:d,v:u,h:p,att:1}),l},star(d=0,u=0,p=1){return e.stars.push({s,u:d,v:u,h:p,att:1}),l},coins(d,u,p,g,f=5,v=.7){for(let _=0;_<f;_++){let b=f<2?0:_/(f-1);e.coins.push({s,u:d+(p-d)*b,v:u+(g-u)*b,h:v,att:i[s].mv?1:0})}return l},ring(d=1.8,u=8,p=.7,g=0,f=0){for(let v=0;v<u;v++)e.coins.push({s,u:g+Math.sin(v/u*6.283)*d,v:f+Math.cos(v/u*6.283)*d,h:p});return l},arc(d=4,u=1.6){let p=i[e.route[e.route.length-2]],g=i[s];if(!p||a)return l;let f=g.x-p.x,v=g.z-p.z,_=Math.hypot(f,v),b=Math.atan2(f,v),M=h(p,b)-.2,S=_-h(g,b)+.2,y=p.exitY??p.y;for(let w=0;w<d;w++){let C=(w+.5)/d,A=M+(S-M)*C;e.coins.push({x:p.x+Math.sin(b)*A,z:p.z+Math.cos(b)*A,y:y+(g.y-y)*C+.7+u*4*C*(1-C)*.6})}return l},heart(d=0,u=0){return e.hearts.push({s,u:d,v:u,h:1}),l},foe(d,u=0,p=0,g){return e.foes.push({type:d,s,u,v:p,...g}),l},sw(d=0,u=0){return e.sw.push({s,u:d,v:u,n:e.sw.length,att:i[s].mv?1:0}),l},cp(d=0,u=0){return e.cps.push({s,u:d,v:u}),l},spring(d=0,u=0,p=15,g){return e.springs.push({s,u:d,v:u,pow:p,...g}),l},cannon(d=0,u=0){let p={s,u:d,v:u,to:-1};return e.cannons.push(p),l._c=p,l},target(){return l._c.to=s,l},wind(d,u=3.2,p={}){let g=i[s],[f,v]=c(),_=d==="x"?[v,-f]:d==="-x"?[-v,f]:d==="z"?[f,v]:[-f,-v];return e.winds.push({x:g.x,z:g.z,y:g.y,w:g.w+5,d:g.d+5,h:7,fx:_[0]*u,fz:_[1]*u,ph:g.i,s,...p}),l},updraft(d=9,u=12,p={}){let g=i[s];return e.winds.push({x:g.x+(p.x||0),z:g.z+(p.z||0),y:g.y-3,w:p.r?p.r*2:g.w,d:p.r?p.r*2:g.d,h:u+3,up:d,ph:0,s}),l},laser(d={}){let u=i[s],p=d.ax||"u";return e.lasers.push({s,ax:p,amp:(p==="v"?u.d:u.w)/2-1.1,len:(p==="v"?u.w:u.d)-.9,per:4.2,ph:0,...d}),l},ball(d,u,p={}){return e.balls.push({s,u:p.u||0,v:p.v||0,ax:d==="x"?u:0,az:d==="x"?0:u,r:.62,per:3.6,ph:0,...p}),l},spikes(d,u,p={}){return e.spikes.push({s,u:d,v:u,r:.72,...p}),l},flame(d,u,p={}){return e.flames.push({s,u:d,v:u,per:3.4,ph:0,...p}),l},bar(d=2,u=3,p=1.3,g={}){return e.bars.push({s,u:0,v:0,h:.28,n:d,len:u,w:p,...g}),l},crate(d,u,p=1,g){let f=i[s],v=Math.cos(f.yaw),_=Math.sin(f.yaw);return i.push({i:i.length,k:"crate",x:f.x+d*v+u*_,z:f.z-d*_+u*v,y:f.y+p,w:1,d:1,h:1,c:.12,yaw:f.yaw,crate:!0,...g}),l},wall(d,u,p,g,f,v){let _=i[s],b=Math.cos(_.yaw),M=Math.sin(_.yaw);return i.push({i:i.length,k:"wall",x:_.x+d*b+u*M,z:_.z-d*M+u*b,y:_.y+f,w:p,d:g,h:f,c:.3,yaw:_.yaw,wall:f>3,...v}),l},deco(d,u,p,g=1,f){return e.decos.push({m:d,s,u,v:p,sc:g,...f}),l},note(d,u,p=5){return e.notes.push({s,de:d,en:u,r:p}),l},boss(d,u=10){return e.boss={id:d,s,r:u},l},end(d=0,u=1.5){return e.portal={s,u:d,v:u},l},begin(d=-2){return e.start={s,v:d,f:r},l},gate(d=6){return x(2.6,d,{k:"rain",h:.25,c:.3,gap:.15,need:"on"}),l},need(d="on"){return i[s].need=d,l}};return ap(l),t(l),zv(e)}function zv(n){if(n.start||(n.start={s:n.route[0],v:-n.solids[n.route[0]].d/2+1.6,f:0}),!n.portal){let s=n.solids[n.route[n.route.length-1]];n.portal={s:s.i,u:0,v:s.d/2-1.8}}for(let s=1;s<n.route.length&&n.coins.length<48;s++){let r=n.solids[n.route[s-1]],a=n.solids[n.route[s]];if(r.mv||a.mv||a.rise||r.rise||a.k==="bridge"||r.k==="bridge"||a.y-(r.exitY??r.y)>2.5)continue;let o=a.x-r.x,c=a.z-r.z,h=Math.hypot(o,c),m=Math.atan2(o,c),x=p=>p.c*2>=p.w-.01?p.w/2:Math.min(p.d/2/Math.max(.01,Math.abs(Math.cos(m-p.yaw))),p.w/2/Math.max(.01,Math.abs(Math.sin(m-p.yaw)))),l=x(r),d=h-x(a);if(d-l<1||d-l>6||n.coins.some(p=>p.s===void 0&&Math.hypot(p.x-(r.x+a.x)/2,p.z-(r.z+a.z)/2)<3))continue;let u=r.exitY??r.y;for(let p=0;p<3;p++){let g=(p+.5)/3,f=l+(d-l)*g;n.coins.push({x:r.x+Math.sin(m)*f,z:r.z+Math.cos(m)*f,y:u+(a.y-u)*g+.8+3*g*(1-g)})}}n.start.f=n.solids[n.start.s].yaw||0;let t=n.solids.map(s=>s.x),e=n.solids.map(s=>s.z),i=n.solids.map(s=>s.y);return n.box=[Math.min(...t)-12,Math.min(...i)-6,Math.min(...e)-12,Math.max(...t)+12,Math.max(...i)+12,Math.max(...e)+12],n}var ms=[{id:"wiese",de:"Sonnenwiesen",en:"Sunny Meadows"},{id:"wald",de:"Glitzerwald",en:"Glimmerwood"},{id:"bucht",de:"Korallenbucht",en:"Coral Cove"},{id:"frost",de:"Frosth\xF6hen",en:"Frost Heights"},{id:"glut",de:"Glutgipfel",en:"Ember Peaks"},{id:"sterne",de:"Sternenhimmel",en:"Starry Sky"}],lp=[],Yt=(n,t,e,i,s,r,a,o)=>lp.push({id:n,w:t,de:e,en:i,tde:r,ten:a,...s,fn:o});Yt("first-light",0,"Das erste Sternenlicht","The First Starlight",{},"Sammle f\xFCnf Kristalle, dann \xF6ffnet sich das Portal.","Collect five crystals to open the portal.",n=>n.isl(11,10).begin(-3).deco("pfeil",-3.4,2.6).coins(0,0,0,3.5,4).note("Bewege dich mit Stick, WASD oder dem Daumen links.","Move with the stick, WASD or your left thumb.").isl(9,8,{gap:1.6}).gem(0,1).arc(3,1).note("SPRINGEN: antippen f\xFCr kleine, halten f\xFCr gro\xDFe Spr\xFCnge. In der Luft geht noch ein zweiter Sprung.","JUMP: tap for small, hold for big jumps. You can jump once more in mid-air.").turn(20).isl(9,9,{gap:2.2,dy:.8}).arc(4).foe("hopsa",1.5,1.5).crate(-2.8,1).crate(-2.8,2.05).note("Spring den Hopsern auf den Kopf oder nutze AKTION f\xFCr den Sternenpuls.","Jump on the hoppers or press ACTION for your star pulse.").turn(25).ramp(6,1.8).join(9,9).gem(-1.5,1).ring(2.4,8,.7,-1.5,1).side(90,t=>t.plat(3,3,{gap:2,dy:.8}).plat(3,3,{gap:2,dy:.9}).star()).turn(-30).steps(3,{rise:.8,gap:1.2,zig:1.2}).isl(10,8,{gap:1.6,dy:.6}).cp(-3,0).gem(1.5,1.5).foe("hopsa",1,-1).turn(-35).bridge(7).isl(8,8,{gap:-.3}).coins(-2,0,2,0,5).spring(0,2.4,16).star(2.8,-1.5).note("Federpilze werfen dich hoch hinaus.","Spring mushrooms launch you high up.").isl(9,8,{gap:2.2,dy:3.2}).gem(0,0).foe("hopsa",-2,1.5).foe("hopsa",2,1.5).turn(20).mov(3.4,3.4,{amp:1.8,per:6}).arc(3).isl(10,9,{gap:1.8}).gem(0,-2).side(-90,t=>t.plat(3,3,{gap:3.4,dy:1}).star().coins(-1,0,1,0,3)).end(0,2.2));Yt("lost-bridge",0,"Die vergessene Br\xFCcke","The Forgotten Bridge",{puzzle:"bridge"},"Der Schalter liegt abseits des Weges. Er ruft die Regenbogenbr\xFCcke.","The switch lies off the path. It calls the rainbow bridge.",n=>n.isl(10,9).begin(-2.6).coins(0,0,0,3,3).mov(3.6,3.6,{amp:2,per:6}).gem(0,0).isl(9,8,{gap:1.8,dy:.4}).foe("hopsa",0,1).crate(3,2).crate(3,1).turn(-40).bridge(6).join(8,8,{gap:-.3}).gem(2,0).side(-80,t=>t.plat(2.8,2.8,{gap:2.4,dy:.6}).plat(2.8,2.8,{gap:2.4,dy:.8}).star()).turn(-20).isl(12,11,{gap:2.4,dy:.6}).cp(-4,-3).foe("zwick",0,2).coins(-3,0,3,0,6).side(90,t=>{t.steps(3,{rise:1,gap:1.4}),t.isl(6,6,{gap:1.6,dy:.8}).sw(0,0).star(2,1.6).note("AKTION neben dem Schalter ruft die Br\xFCcke.","ACTION next to the switch calls the bridge.")}).gate(8).isl(9,8,{gap:.15}).gem(-2,0).foe("hopsa",2,1).turn(35).mov(3,3,{ax:"z",amp:2.6,per:6.5}).arc(4,1).isl(8,8,{gap:4,dy:.5}).gem(0,1).ring(2.2,8,.7,0,1).turn(35).steps(3,{rise:1.1,gap:1.6}).isl(10,9,{gap:2,dy:.6}).gem(0,-2).star(-3.8,0).foe("rollo",0,1));Yt("windmills",0,"Der Windm\xFChlenpfad","The Windmill Trail",{puzzle:"plates"},"Bleib auf jeder Sonnenplatte kurz stehen. Der Wind schiebt mit.","Stand on every sun plate for a moment. Mind the wind.",n=>n.isl(11,9).begin(-2.6).deco("muehle",4,1.5).coins(0,0,0,3,3).isl(9,8,{gap:2.2,dy:.5}).sw(0,0).gem(2.6,2).note("Bleib auf der Platte stehen, bis sie leuchtet.","Stand on the plate until it glows.").turn(25).disk(3.2,.5,{gap:1.6,dy:.4}).coins(-1.5,0,1.5,0,3).disk(3.2,-.6,{gap:1.4,dy:.5}).gem(0,0).isl(9,9,{gap:1.8,dy:.3}).wind("x",3).foe("hopsa",0,0).foe("dornling",2,2).turn(-30).bridge(8).wind("-x",2.4).join(10,9,{gap:-.3}).cp(3.4,-2).sw(-2,1).deco("muehle",3.6,2.4).gem(-3.4,-1.5).side(80,t=>t.mov(3,3,{ax:"z",amp:2,per:5}).plat(3,3,{gap:3.4,dy:.8}).star()).turn(-30).updraftIsle().isl(9,8,{gap:2.2,dy:5}).gem(0,2).foe("flatter",0,0).coins(-2,0,2,0,5).star(-3.6,2.6).turn(20).plat(2.6,2.6,{gap:2.6}).wind("x",3).plat(2.6,2.6,{gap:2.6,dy:.4}).wind("-x",3).isl(9,8,{gap:2.4,dy:.4}).sw(0,1).foe("rollo",0,-1).side(-90,t=>t.crumble(3,{gap:1.6,dy:.4}).plat(3,3,{gap:1.6}).star()).gate(7).isl(11,10,{gap:.15}).gem(0,-2).deco("muehle",-4,3));Yt("waterfall-steps",0,"Die Wasserfall-Kaskaden","The Waterfall Cascades",{puzzle:"key"},"Der Schl\xFCssel liegt hoch \xFCber den Wasserf\xE4llen.","The key lies high above the waterfalls.",n=>n.isl(10,9).begin(-2.6).spring(0,2.6,17).coins(0,-1,0,1,3).isl(8,7,{gap:2,dy:3.4,fall:1}).gem(0,0).foe("hopsa",1.5,1.5).turn(35).mov(3,3,{amp:2,per:5}).mov(3,3,{amp:2,per:5,ph:.5,dy:.6}).isl(9,8,{gap:2,dy:.8,fall:1}).cp(-3,-1.5).gem(2.6,1).foe("flatter",0,1).turn(40).timed(3,{dy:.7,zig:1}).isl(8,8,{gap:1.8,dy:.6,fall:1}).spring(0,2.4,18).coins(-2,0,2,0,5).side(-90,t=>t.plat(3,3,{gap:3,dy:1.2}).star()).isl(8,7,{gap:1.8,dy:4}).gem(0,1).sw(-2,0).star(3,-2).foe("zwick",0,-1).note("Der Schl\xFCssel! AKTION zum Aufheben.","The key! ACTION to pick it up.").turn(50).gate(8).isl(9,9,{gap:.15,fall:1}).gem(-2,0).foe("hopsa",2,2).foe("hopsa",-2,2).turn(30).plat(2.6,2.6,{gap:2.2,dy:-1.4}).plat(2.6,2.6,{gap:2.6,dy:-1.4}).crumble(2,{dy:-.8}).isl(11,10,{gap:2.2,dy:-.8}).gem(0,-2).coins(-3,1,3,1,7).side(100,t=>t.spring(4,0,18).plat(3,3,{gap:1.6,dy:3.6}).star()));Yt("sun-bells",0,"Die Glocken der Sonne","The Bells of the Sun",{puzzle:"beacons"},"L\xE4ute drei Sonnenglocken mit dem Sternenpuls.","Ring three sun bells with your star pulse.",n=>n.isl(10,9).begin(-2.6).coins(0,0,0,3,3).isl(9,8,{gap:2.2,dy:.4}).sw(0,1).gem(-3,-1).note("Der Sternenpuls (AKTION) bringt Glocken zum Klingen.","Your star pulse (ACTION) rings the bells.").turn(-30).isl(12,6,{gap:2.2}).laser({per:5}).coins(-4,0,4,0,6).turn(-30).steps(4,{rise:1,gap:1.4,zig:1.4}).gem().isl(9,9,{gap:1.8,dy:.6}).bar(2,3.4,1.1).ring(2.4,8).side(90,t=>t.plat(3,3,{gap:3,dy:.8}).star()).turn(40).lift(3.6,3.6,5).isl(10,9,{gap:.6}).cp(-3.4,-2).sw(2,1).gem(-2,2).foe("flatter",0,0).foe("hopsa",3,-1).side(-70,t=>t.crumble(3,{dy:.6}).plat(3,3).star()).turn(35).mov(3,3,{ax:"z",amp:2.4,per:5.5}).isl(12,7,{gap:3.8,dy:.4}).laser({per:4}).laser({per:4,ph:.5}).gem(0,2).turn(20).disk(3,.8,{gap:1.8,dy:.4}).isl(9,8,{gap:1.8,dy:.4}).sw(0,0).foe("rollo",0,2).star(3.4,2.6).gate(7).isl(10,9,{gap:.15}).gem(0,-2).ring(2.6,10,.7,0,-1));Yt("brummbart",0,"K\xF6nig Brummbarts H\xFCpfburg","King Grumblebeard\u2019s Court",{puzzle:"boss"},"Brummbart stampft Wellen. Spring dar\xFCber und warte, bis er taumelt.","Grumblebeard stomps shockwaves. Jump them and wait until he is dizzy.",n=>n.isl(10,9).begin(-2.6).gem(-2.5,0).foe("hopsa",1,1).foe("hopsa",-1,2).steps(4,{rise:.9,gap:1.3,zig:1.5}).gem().isl(9,8,{gap:2,dy:.6}).gem(2.5,0).foe("rollo",0,1).star(-3.4,2.4).turn(30).mov(3.2,3.2,{amp:2.2}).crumble(2,{dy:.4}).isl(9,8,{gap:2,dy:.4}).cp(-2.8,0).gem(2,1).crate(-3,2.6).crate(3,2.6).side(90,t=>t.plat(3,3,{gap:3.2,dy:1.2}).star()).turn(-20).bridge(7).disc(10.5,{gap:-.3}).boss("brummbart",10).gem(0,-8.4).star(8,0).end(0,7.5));Yt("trial-wind",0,"Sternpr\xFCfung: Windsprint","Star Trial: Wind Sprint",{trial:1,puzzle:"none",par:55},"Alles br\xF6ckelt, alles weht. Nicht stehen bleiben!","Everything crumbles, everything blows. Keep moving!",n=>n.isl(8,7).begin(-2).crumble(4,{gap:1.8}).gem().coins(-1,0,1,0,3).isl(6,5,{gap:2.4}).wind("x",3.4).star(2,1).turn(45).crumble(4,{gap:2,dy:.5,zig:1.4}).gem().bridge(9,{gap:1.5}).wind("-x",3.2).isl(6,6,{gap:-.3}).cp(0,0).gem(2,1.5).turn(45).mov(2.6,2.6,{amp:2.8,per:3.6}).mov(2.6,2.6,{amp:2.8,per:3.6,ph:.5}).crumble(3,{gap:2.2,dy:.6}).gem().isl(6,6,{gap:2.4}).bar(3,2.6,1.6).star(0,2).turn(40).timed(4,{gap:2,per:4,on:2.8,step:.6}).star().crumble(3,{gap:2.4}).isl(9,8,{gap:2.6}).gem(0,-1));Yt("dancing-forest",1,"Der tanzende Wald","The Dancing Forest",{},"Die gro\xDFen Pilze tanzen im Takt. Ein Stern versteckt sich abseits.","The giant mushrooms dance to the beat. One star hides off the path.",n=>n.isl(10,9).begin(-2.6).coins(0,0,0,3,3).cap(2,{gap:2}).cap(2,{gap:2,dy:.8}).gem().cap(1.8,{gap:2.2,dy:.8,mv:{y:.8,per:4}}).isl(9,8,{gap:2.4,dy:.8}).foe("flatter",0,0).foe("hopsa",2,1).gem(-2.6,1).turn(-35).cap(1.8,{gap:2.4,mv:{y:1,per:4.4}}).cap(1.8,{gap:2.4,mv:{y:1,per:4.4,ph:.5}}).cap(1.8,{gap:2.4,dy:.6,mv:{y:1,per:4.4}}).isl(10,9,{gap:2.4,dy:.8}).cp(-3,-1).gem(2,1).foe("dornling",0,1).side(100,t=>t.cap(1.5,{gap:2.6,dy:.9}).cap(1.4,{gap:2.8,dy:1}).isl(5,5,{gap:2.4,dy:.4}).star().ring(1.6,6)).turn(-30).capSpring(18).cap(2.2,{gap:2,dy:4.6}).star(0,0).cap(2,{gap:2.4,dy:1.2}).cap(1.6,{gap:2.6,mv:{x:2,per:5}}).isl(9,8,{gap:2.6,dy:.4}).gem(0,1).foe("spucker",0,2.6).coins(-3,0,3,0,6).turn(40).cap(1.6,{gap:2.4,dy:-1}).cap(1.6,{gap:2.6,dy:-1.2}).isl(11,10,{gap:2.4,dy:-.6}).gem(0,-2).foe("hopsa",2,0).foe("hopsa",-2,0).side(-90,t=>t.crumble(3,{dy:.7}).cap(1.6,{gap:1.8}).star()));Yt("lightstones",1,"Das R\xE4tsel der Lichtsteine","The Lightstone Puzzle",{puzzle:"sequence"},"Aktiviere die Lichtsteine in der richtigen Reihenfolge: 1, 2, 3.","Activate the lightstones in the right order: 1, 2, 3.",n=>n.isl(10,9).begin(-2.6).coins(0,0,0,3,3).cap(1.8,{gap:2,dy:.6}).gem().isl(9,8,{gap:2.2,dy:.4}).foe("hopsa",0,1).turn(30).bridge(7).disc(8,{gap:-.3}).cp(0,-5.6).sw(0,5.5).sw2(5.5,-2).sw2(-5.5,-2).gem(0,0).foe("dornling",3,2).foe("dornling",-3,2).ring(3.4,12).note("Die Punkte \xFCber den Steinen zeigen die Reihenfolge.","The dots above the stones show the order.").side(90,t=>t.cap(1.5,{gap:2.4,dy:1}).cap(1.5,{gap:2.4,dy:1.2}).star().spring(0,0,18).plat(3,3,{gap:1.6,dy:3.8}).coins(-1,0,1,0,3)).side(-90,t=>t.timed(3,{dy:.5}).plat(3,3,{gap:1.6}).star()).gate(8).isl(9,8,{gap:.15}).gem(2.6,1).foe("spucker",-2.6,2).turn(-40).cap(1.6,{gap:2.4,dy:1,mv:{y:.9,per:4}}).cap(1.6,{gap:2.4,dy:1,mv:{y:.9,per:4,ph:.5}}).isl(9,8,{gap:2.4,dy:.8}).gem(0,0).foe("flatter",0,1).crate(-3,2).crate(3,2).turn(-30).steps(3,{k:"plat",rise:1.1,gap:1.6,zig:1.2}).star().isl(10,9,{gap:2,dy:.6}).gem(0,-2).foe("hopsa",1,1));Yt("lantern-maze",1,"Das Laternenlabyrinth","The Lantern Maze",{puzzle:"plates"},"Drei Laternenplatten warten in drei Richtungen.","Three lantern plates wait in three directions.",n=>n.isl(10,9).begin(-2.6).coins(0,0,0,3,3).crumble(3,{zig:.8}).gem().disc(6.5,{gap:2}).cp(0,0).foe("flatter",0,2).ring(3,10).side(90,t=>t.cap(1.6,{gap:2.4,dy:.7}).turn(-50).cap(1.6,{gap:2.4,dy:.7}).turn(-50).isl(7,7,{gap:2.2,dy:.6}).sw(0,1).gem(-2,-1).foe("hopsa",1,-1).star(2.4,2)).side(-90,t=>t.timed(3,{zig:.8}).turn(50).isl(7,7,{gap:1.8,dy:.3}).sw(0,1).gem(2,-1).foe("dornling",0,0).coins(-2,2,2,2,5)).turn(0).bridge(8).isl(8,7,{gap:-.3}).bar(2,3,1.2).turn(20).crumble(3,{dy:.7,gap:1.8}).isl(9,8,{gap:2,dy:.4}).sw(0,0).gem(3,2).foe("spucker",-3,2.4).side(80,t=>t.cap(1.5,{gap:2.6,dy:1.2}).cap(1.5,{gap:2.8,dy:1.2}).star()).gate(8).cap(2,{gap:.2}).cap(1.8,{gap:2.4,dy:.9}).star(0,0,3.4).isl(10,9,{gap:2.4,dy:.8}).gem(0,-2).foe("hopsa",2,1).foe("hopsa",-2,1));Yt("mushroom-mail",1,"Die fliegende Pilzpost","The Flying Mushroom Post",{puzzle:"dual"},"Zwei Poststationen, zwei Schalter und ein Flug mit der Sternenkanone.","Two post stations, two switches and one star-cannon flight.",n=>n.isl(10,9).begin(-2.6).capSpring(17,0,2.4).cap(2,{gap:2,dy:3.6}).gem().turn(-30).cap(1.8,{gap:2.6,dy:.6}).wind("x",2.6).isl(9,8,{gap:2.4,dy:.6}).sw(0,0).foe("flatter",0,1).coins(-3,2,3,2,6).note("Schalter 1 von 2.","Switch 1 of 2.").side(-90,t=>t.cap(1.5,{gap:2.8,dy:.9}).star()).cannonIsle(20).isl(11,10,{gap:24,dy:3}).target().gem(0,0).cp(-3.6,0).foe("rollo",2,2).ring(2.6,10).turn(50).mov(3,3,{amp:2.4,per:4.6}).cap(1.7,{gap:2.4,dy:.8}).wind("-x",2.8).gem().cap(1.7,{gap:2.6,dy:.8}).wind("x",2.8).isl(9,8,{gap:2.4,dy:.4}).sw(0,1).foe("spucker",3,2).foe("hopsa",-2,0).star(-3.6,2.6).gem(-3.4,-2.2).gate(8).isl(8,7,{gap:.15}).capSpring(18,0,2).turn(30).cap(2.2,{gap:1.8,dy:4.2}).star(0,0,3).isl(10,9,{gap:2.4,dy:.4}).gem(0,-2).coins(-3,1,3,1,7));Yt("night-watch",1,"Die Nachtwache","The Night Watch",{puzzle:"timed",timer:24},"Der Uhrschalter \xF6ffnet den Weg f\xFCr 24 Sekunden. Sammle vorher alles ein!","The clock switch opens the way for 24 seconds. Collect everything first!",n=>n.isl(10,9).begin(-2.6).coins(0,0,0,3,3).isl(12,6,{gap:2.2}).laser({per:4.6}).gem(4.4,0).foe("hopsa",-3,1).turn(35).timed(3,{dy:.6}).isl(9,8,{gap:1.8,dy:.4}).foe("flatter",0,0).gem(0,2).side(-90,t=>t.cap(1.5,{gap:2.4,dy:1}).cap(1.5,{gap:2.4,dy:1}).star()).turn(35).steps(4,{rise:.9,gap:1.4,zig:1.4}).gem().isl(9,9,{gap:2,dy:.5}).bar(3,3.6,1).star(3.6,3.4).turn(-30).isl(10,9,{gap:2.4,dy:.4}).cp(-3.4,-2).sw(0,1).gem(3.4,2).foe("dornling",2,-1).note("Los geht die Zeit mit AKTION am Wecker. Du kannst ihn jederzeit neu starten.","ACTION at the clock starts the timer. You can restart it any time.").gate(6).plat(3,3,{gap:.2}).plat(3,3,{gap:2,dy:.8,need:"on"}).coins(-1,0,1,0,3).plat(3,3,{gap:2.2,dy:.8,need:"on"}).mov(3,3,{amp:1.8,per:5,need:"on"}).star(0,0,2.6).bridge(6,{need:"on",gap:2}).isl(10,9,{gap:-.3}).gem(0,-2));Yt("spora",1,"Madame Sporas Ballsaal","Madame Spora\u2019s Ballroom",{puzzle:"boss"},"Spring \xFCber ihre Rankenstrahlen und puste die Sporen mit dem Puls weg.","Jump her vine beams and burst the spores with your pulse.",n=>n.isl(10,9).begin(-2.6).foe("hopsa",0,1).gem(3,1).cap(1.8,{gap:2.2,dy:.8,mv:{y:.8,per:4}}).cap(1.8,{gap:2.4,dy:.8,mv:{y:.8,per:4,ph:.5}}).gem().isl(9,8,{gap:2.2,dy:.6}).foe("spucker",0,2.4).foe("dornling",0,0).gem(-3,0).side(90,t=>t.cap(1.5,{gap:2.6,dy:1}).star()).turn(-35).timed(3,{dy:.6,zig:1}).isl(9,8,{gap:1.8}).cp(0,0).gem(-2.6,1.6).crate(3,2).crate(3,1).capSpring(18,0,2.6).cap(2.4,{gap:2,dy:4}).star(0,0,3).turn(20).bridge(7).disc(10.5,{gap:-.3,dy:0}).boss("spora",10).gem(0,-8.4).star(-8,0).end(0,7.5));Yt("trial-dark",1,"Sternpr\xFCfung: Tanz im Dunkeln","Star Trial: Dance in the Dark",{trial:1,puzzle:"beacons",par:80,dark:1},"Nur dein Licht zeigt den Weg. Entz\xFCnde drei Leuchtfeuer.","Only your light shows the way. Ignite three beacons.",n=>n.isl(8,7).begin(-2).cap(1.4,{gap:2.4,dy:.5}).cap(1.4,{gap:2.6,dy:.5}).gem().isl(6,6,{gap:2.4}).sw(0,0).foe("dornling",1,1).turn(50).timed(4,{gap:1.8,per:4.6,on:3.2,step:.7}).gem().star(0,0,3).isl(6,6,{gap:2}).bar(2,2.8,1.8).cp(0,-2).turn(50).cap(1.3,{gap:2.6,mv:{y:1.2,per:3.4}}).cap(1.3,{gap:2.6,mv:{y:1.2,per:3.4,ph:.5}}).gem().isl(6,6,{gap:2.4,dy:.6}).sw(0,0).foe("flatter",0,0).star(1.7,1.7).turn(45).crumble(4,{gap:2,zig:1.2}).gem().isl(7,6,{gap:2.4}).sw(0,0).foe("spucker",0,2).side(90,t=>t.cap(1.2,{gap:3,dy:1.2}).star()).gate(6).isl(8,7,{gap:.15}).gem(0,-1));Yt("first-bubbles",2,"Blubber voraus!","Bubbles Ahead!",{},"Blasens\xE4ulen tragen dich nach oben. Halte SPRUNG gedr\xFCckt oder lass dich treiben.","Bubble columns carry you upwards.",n=>n.isl(11,9).begin(-2.6).coins(0,0,0,3,3).isl(9,8,{gap:2.4}).foe("zwick",0,1).gem(3,2).turn(25).updraftIsle().isl(9,8,{gap:2.4,dy:4.6}).gem(0,1).ring(2.2,8).foe("zwick",2,-1).note("Blasen tragen dich hoch und f\xFCllen den Doppelsprung auf.","Bubbles lift you and refill your double jump.").turn(30).plat(3,3,{gap:2.6,sink:2.2}).plat(3,3,{gap:2.6,sink:2.2}).coins(-1,0,1,0,3).plat(3,3,{gap:2.6,sink:2.2}).isl(10,9,{gap:2.4,dy:.4}).cp(-3.4,0).gem(2,1).foe("spucker",3,2.6).side(90,t=>t.plat(3,3,{gap:3,sink:2}).plat(3,3,{gap:3,dy:.8}).star()).turn(-40).mov(4,3.4,{ax:"z",amp:3.4,per:7,k:"boat"}).gem().isl(9,8,{gap:5}).foe("hopsa",1,0).crate(-3,2).crate(-3,1).star(3.6,2.8).turn(-30).updraftIsle(2).updraftIsle(4.6).isl(11,10,{gap:2.4,dy:4.6}).gem(0,-2).coins(-3,1,3,1,7).side(-90,t=>t.plat(3,3,{gap:3.2,dy:1}).star()));Yt("shell-gate",2,"Das Muscheltor","The Shell Gate",{puzzle:"dual"},"Ebbe und Flut heben die Plattformen. Zwei Muschelschalter \xF6ffnen das Tor.","The tide raises the platforms. Two shell switches open the gate.",n=>n.isl(10,9).begin(-2.6).tide(3,0).gem().isl(9,8,{gap:2.2,dy:.6}).foe("zwick",0,1).foe("zwick",2,-1).turn(-35).isl(8,8,{gap:2.4}).spikes(-1.6,0,{per:3}).spikes(0,0,{per:3}).spikes(1.6,0,{per:3}).gem(0,2.4).side(90,t=>t.updraftIsle(2).plat(3,3,{gap:2,dy:4.6}).star().plat(3,3,{gap:2.4,dy:-1}).coins(-1,0,1,0,3)).turn(-30).tide(3,.3).isl(10,9,{gap:2.2,dy:.6}).cp(-3.4,-2).sw(2,1).foe("spucker",-3,2.4).gem(3.8,-2).turn(60).cannonIsle(18).isl(9,9,{gap:22,dy:-2}).target().sw(0,1.4).foe("rollo",0,0).star(-3.6,3).ring(2.4,8).gate(8).isl(8,7,{gap:.15}).gem(2,1).turn(30).mov(3.4,3.4,{amp:2.8,per:5}).mov(3.4,3.4,{amp:2.8,per:5,ph:.5}).star(0,0,3).isl(10,9,{gap:2}).gem(0,-2).foe("zwick",0,1));Yt("coral-garden",2,"Der singende Korallengarten","The Singing Coral Garden",{puzzle:"sequence"},"Die Korallen singen in einer Reihenfolge. H\xF6r auf 1, 2, 3, 4.","The corals sing in order: 1, 2, 3, 4.",n=>n.isl(10,9).begin(-2.6).coins(0,0,0,3,3).disk(3,.7,{gap:2,dy:.4}).gem().disk(3,-.7,{gap:1.8,dy:.4}).isl(9,8,{gap:2}).foe("zwick",0,0).turn(30).bridge(6).disc(8.4,{gap:-.3}).cp(0,-6).sw(-5,3).sw2(5,3).sw2(-5,-3).sw2(5,-3).gem(0,5.6).bar(2,3.6,.9).ring(4.6,14).foe("dornling",0,5).side(-90,t=>t.plat(3,3,{gap:2.8,sink:2}).plat(3,3,{gap:2.8,dy:.6}).star()).gate(8).isl(9,8,{gap:.15}).foe("spucker",3,2.4).foe("spucker",-3,2.4).gem(0,1).turn(-35).updraftIsle().plat(3,3,{gap:2,dy:5}).star().crumble(3,{gap:1.8,dy:-.6}).isl(9,8,{gap:2,dy:-.6}).gem(0,0).foe("rollo",0,2).side(90,t=>t.plat(2.6,2.6,{gap:3.4,dy:1.2}).star()).turn(-30).tide(2,.2).isl(10,9,{gap:2.2,dy:.4}).gem(0,-2));Yt("tide-clock",2,"Die Gezeitenuhr","The Tide Clock",{puzzle:"timed",timer:26},"Wenn die Uhr l\xE4uft, steigen die Riffe aus dem Meer.","While the clock runs, the reefs rise from the sea.",n=>n.isl(10,9).begin(-2.6).coins(0,0,0,3,3).tide(2,0).isl(9,8,{gap:2.2,dy:.5}).gem(3,1).foe("zwick",0,1).turn(40).mov(4,3.4,{ax:"z",amp:3,per:6,k:"boat"}).isl(9,8,{gap:4.6}).ball("x",3,{v:0}).gem(0,2.6).foe("flatter",0,1).side(-90,t=>t.updraftIsle(2).plat(3,3,{gap:2,dy:4.4}).star()).turn(30).plat(3,3,{gap:2.6,sink:2}).plat(3,3,{gap:2.6,sink:2,dy:.5}).gem().isl(10,9,{gap:2.2,dy:.5}).cp(-3.6,-2).sw(0,1).foe("dornling",3,2).gem(-3.6,2.4).crate(3.6,-2).turn(30).plat(3,3,{gap:2,need:"on"}).plat(3,3,{gap:2.4,dy:.7,need:"on"}).coins(-1,0,1,0,3).turn(30).plat(3,3,{gap:2.4,dy:.7,need:"on"}).star(0,0,3).mov(3.2,3.2,{amp:2,per:5,need:"on"}).turn(30).plat(3,3,{gap:2.4,dy:.7,need:"on"}).isl(10,9,{gap:2.2,dy:.4}).gem(0,-2).side(90,t=>t.plat(3,3,{gap:3,dy:1}).star()));Yt("sunken-stairs",2,"Die versunkene Treppe","The Sunken Stairs",{puzzle:"plates"},"Eine Wendeltreppe mitten im Strudel. Drei Platten halten das Wasser zur\xFCck.","A spiral staircase inside a whirlpool. Three plates hold the water back.",n=>n.isl(10,9).begin(-2.6).coins(0,0,0,3,3).isl(8,7,{gap:2.4}).foe("zwick",0,1).sw(0,-1).gem(2.8,2).spiral(8,{turn:45,rise:1,gap:1}).gem().isl(8,8,{gap:1.8,dy:.6}).cp(-2.6,0).foe("spucker",0,2.4).star(3,-2.6).coins(-2,1,2,1,5).turn(20).isl(12,7,{gap:2.4}).ball("x",4.2,{v:1.4}).ball("x",4.2,{v:-1.4,ph:.5}).sw(0,0).gem(4.4,0).turn(-40).updraftIsle(2).updraftIsle(4.4).plat(3.4,3.4,{gap:2,dy:4.4}).gem().side(90,t=>t.crumble(3,{gap:2}).plat(3,3).star()).turn(-30).timed(4,{gap:1.8,dy:-.5,zig:1}).isl(9,8,{gap:2}).sw(0,1).foe("rollo",0,-1).foe("zwick",0,2).star(-3.6,2.8).gate(8).isl(10,9,{gap:.15}).gem(0,-2));Yt("kaeptn",2,"K\xE4pt\u2019n Zwicks Lagune","Captain Pinch\u2019s Lagoon",{puzzle:"boss"},"Lass ihn ins Leere rennen. Prallt er an den Rand, ist er benommen.","Let him charge past you. He gets dizzy when he hits the rim.",n=>n.isl(10,9).begin(-2.6).foe("zwick",0,1).gem(3,0).mov(4,3.4,{ax:"z",amp:3,per:6,k:"boat"}).isl(9,8,{gap:4.6}).gem(-2.6,0).foe("zwick",2,1).foe("zwick",-2,2).turn(35).tide(3,.1).gem().isl(9,8,{gap:2.2,dy:.5}).cp(0,0).gem(3,2).crate(-3,2).crate(-3,1).star(-3.6,-2.4).side(90,t=>t.plat(3,3,{gap:3,sink:2}).plat(3,3,{gap:3,dy:.6}).star()).turn(20).bridge(8).disc(11,{gap:-.3}).boss("kaeptn",10.5).gem(0,-8.8).star(8.4,0).end(0,8));Yt("trial-tide",2,"Sternpr\xFCfung: Springflut","Star Trial: Spring Tide",{trial:1,puzzle:"none",par:65},"Alles sinkt. Bleib in Bewegung!","Everything sinks. Keep moving!",n=>n.isl(8,7).begin(-2).plat(2.4,2.4,{gap:2.6,sink:3}).plat(2.4,2.4,{gap:2.8,sink:3,dy:.4}).gem().plat(2.4,2.4,{gap:2.8,sink:3,dy:.4}).turn(60).updraftIsle(1.6).updraftIsle(4.4,1.6).star(0,0,3).plat(2.8,2.8,{gap:2.2,dy:4.4}).gem().bridge(8,{gap:1.6}).ball("z",2.6,{r:.55}).isl(6,6,{gap:-.3}).cp(0,-1).foe("zwick",0,1).turn(50).mov(2.6,2.6,{amp:3,per:3.8}).gem().mov(2.6,2.6,{amp:3,per:3.8,ph:.5}).tide(3,0).star().isl(6,6,{gap:2.4,dy:.4}).spikes(-1.4,.5,{per:2}).spikes(0,.5,{per:2}).spikes(1.4,.5,{per:2}).gem(0,2).turn(50).crumble(4,{gap:2.4,dy:.5,zig:1.2}).star().isl(8,7,{gap:2.4}).gem(0,0));Yt("icy-climb",3,"Der eisige Aufstieg","The Icy Ascent",{},"Auf Eis rutschst du weiter. Weiche den Schneeb\xE4llen aus.","You keep sliding on ice. Dodge the snowballs.",n=>n.isl(10,9).begin(-2.6).coins(0,0,0,3,3).isl(10,8,{gap:2.2,dy:.5,ice:1}).gem(3,2).foe("frosti",0,1).note("Eis! Fr\xFCh bremsen und mit SPRINT die Richtung wechseln.","Ice! Brake early and use DASH to change direction.").turn(25).ramp(8,2.6,{w:5}).join(9,8,{ice:1}).ball("x",3,{}).gem(0,2.4).side(-90,t=>t.plat(3,3,{gap:2.8,dy:.8}).star()).turn(30).mov(3.4,3.4,{amp:2.4,per:5,ice:1}).steps(3,{rise:1.1,gap:1.5,zig:1}).isl(10,9,{gap:2,dy:.6}).cp(-3.4,-2).gem(2,1).foe("hopsa",0,2).foe("flatter",0,0).ring(2.2,8,.7,2,1).turn(30).ramp(9,3,{w:5}).ball("x",1.7,{v:1.5}).ball("x",1.7,{v:-1.8,ph:.5}).join(8,8,{ice:1}).star(-3,2.6).foe("frosti",0,1).turn(-40).plat(3,3,{gap:2.4,ice:1}).plat(3,3,{gap:2.6,dy:.8,ice:1}).gem().plat(3,3,{gap:2.6,dy:.8,ice:1}).isl(10,9,{gap:2.4,dy:.6}).gem(0,-2).side(90,t=>t.crumble(3,{dy:.6}).plat(3,3).star()));Yt("crystal-cave",3,"Die Kristallh\xF6hle","The Crystal Cave",{puzzle:"key",cave:1},"Der goldene Schl\xFCssel glitzert tief zwischen den Kristallen.","The golden key glitters deep among the crystals.",n=>n.isl(10,9).begin(-2.6).coins(0,0,0,3,3).mov(3.4,3.4,{amp:2.2}).gem().isl(9,8,{gap:2}).foe("frosti",0,1).turn(-40).timed(4,{zig:.9,dy:.3}).isl(9,8,{gap:2}).gem(-3,1).foe("flatter",0,1).spikes(-1.5,0,{per:3}).spikes(0,0,{per:3}).spikes(1.5,0,{per:3}).turn(-40).bridge(7,{ice:1}).disc(7,{gap:-.3}).cp(0,-4.8).gem(0,4.6).foe("dornling",2,2).foe("frosti",-3,0).ring(3,12).side(90,t=>{t.steps(3,{rise:1.2,gap:1.6}).plat(3,3,{gap:2,dy:1}).star()}).side(-90,t=>{t.crumble(3,{dy:.4}).turn(-30).lift(3.4,3.4,5).isl(6,6,{gap:.6}).sw(0,0).star(2,2).foe("flatter",0,0)}).gate(8).isl(9,8,{gap:.15,ice:1}).bar(2,3.6,1.3).gem(3.4,2.6).turn(40).timed(3,{dy:.8,per:5,on:3.6}).star(0,0,3).isl(10,9,{gap:2,dy:.5}).gem(0,-2).foe("frosti",0,1));Yt("frost-pendulum",3,"Das Frostpendel","The Frost Pendulum",{puzzle:"dual"},"Lichtstrahlen pendeln \xFCber das Eis. Zwei Frostschalter \xF6ffnen den Weg.","Light beams swing across the ice. Two frost switches open the way.",n=>n.isl(10,9).begin(-2.6).coins(0,0,0,3,3).isl(12,7,{gap:2.2,ice:1}).laser({per:4.4}).sw(4.4,1).gem(-4.4,1).turn(30).steps(3,{rise:1,gap:1.5,zig:1.2}).isl(9,8,{gap:2,dy:.4}).cp(3,-2).foe("hopsa",0,1).foe("frosti",0,2).gem(-3,2).side(-90,t=>t.mov(3,3,{ax:"z",amp:2.2}).plat(3,3,{gap:3.6,dy:1}).star()).turn(30).timed(3,{gap:1.8,zig:1}).isl(13,8,{gap:2,ice:1}).laser({per:3.8}).laser({per:3.8,ph:.5}).gem(0,0).coins(-5,0,5,0,8).turn(-50).ramp(8,2.8,{w:5}).ball("x",1.8,{}).join(9,9).sw(0,2).foe("rollo",0,0).star(-3.6,3).gem(3.6,-2).gate(8).isl(8,7,{gap:.15,ice:1}).turn(-30).disk(3,1,{gap:2,ice:1}).disk(3,-1,{gap:2,dy:.6,ice:1}).star(0,0,3).isl(10,9,{gap:2,dy:.4}).gem(0,-2).foe("frosti",2,0));Yt("ice-floe-escape",3,"Die Eisschollenflucht","The Ice Floe Escape",{puzzle:"plates"},"Die Schollen brechen. Sichere drei Eissiegel.","The floes are breaking. Secure three ice seals.",n=>n.isl(10,9).begin(-2.6).crumble(4,{w:3.2,d:3,gap:1.7,zig:.9}).gem().isl(9,8,{gap:2}).sw(0,0).foe("frosti",2,2).coins(-3,2,3,2,6).turn(40).crumble(4,{w:3,d:3,gap:1.8,zig:1.2}).isl(8,8,{gap:2.2,ice:1}).wind("x",3).cp(-2.6,0).gem(2.6,1).side(-90,t=>t.plat(2.8,2.8,{gap:3}).crumble(2,{gap:2,dy:.7}).star()).turn(40).mov(3.4,3.4,{ax:"z",amp:2.6,per:5.5,ice:1}).isl(10,8,{gap:4.2}).sw(2.6,1).foe("frosti",-1,1).foe("frosti",1,-1).gem(-3.8,2).star(4,-2.8).turn(-30).crumble(5,{w:2.8,d:2.8,gap:2,dy:.5,zig:1}).wind("-x",3).gem().isl(9,8,{gap:2.2}).sw(0,1).foe("spucker",3,2.6).side(90,t=>t.plat(3,3,{gap:3.2,dy:1.2,ice:1}).star()).gate(8).isl(10,9,{gap:.15}).gem(0,-2).ring(2.6,10));Yt("aurora-tower",3,"Der Auroraturm","The Aurora Tower",{puzzle:"beacons"},"Erklimme den Turm und entz\xFCnde drei Polarlichter.","Climb the tower and light three auroras.",n=>n.isl(11,10).begin(-3).coins(0,0,0,3,3).sw(3.4,1).gem(-3.4,1).spiral(7,{turn:48,rise:1.2,gap:1}).gem().isl(7,7,{gap:1.8,dy:.8,ice:1}).foe("frosti",0,1).spring(2,2,19).star(-2.4,2.4).turn(-45).isl(8,8,{gap:2,dy:4.8}).cp(-2.6,-1).sw(0,1).gem(2.8,1).foe("flatter",0,0).turn(60).spiral(6,{turn:-45,rise:1.3,gap:1.2,w:2.6}).coins(-.8,0,.8,0,3).timed(3,{dy:.8,per:5,on:3.6}).gem().isl(8,7,{gap:2,dy:.6}).bar(3,3,1.1).side(90,t=>t.plat(2.8,2.8,{gap:3.2,dy:1.2}).star()).lift(3.4,3.4,6).isl(9,8,{gap:.6}).sw(0,1).foe("frosti",2,2).foe("frosti",-2,2).gate(7).disc(6,{gap:.15}).gem(0,0).ring(3,12).star(0,0,4));Yt("frorr",3,"Frorrs Thronsaal","Frorr\u2019s Throne Room",{puzzle:"boss"},"Schicke seine Riesenschneeb\xE4lle mit dem Sternenpuls zur\xFCck!","Send his giant snowballs back with your star pulse!",n=>n.isl(10,9).begin(-2.6).foe("frosti",0,2).gem(3.4,1).ramp(9,3,{w:5}).ball("x",1.7,{}).join(9,8,{ice:1}).gem(0,1).foe("frosti",2,1).turn(-35).crumble(3,{w:3,d:3,dy:.5}).gem().isl(9,8,{gap:2}).cp(0,0).gem(-3,2).crate(3,2).crate(3,1).star(3.6,-2.6).side(90,t=>t.plat(3,3,{gap:3,dy:1.2,ice:1}).star()).turn(20).bridge(8,{ice:1}).disc(10.5,{gap:-.3}).boss("frorr",10).gem(0,-8.4).star(-8,0).end(0,7.5));Yt("trial-ice",3,"Sternpr\xFCfung: Rutschpartie","Star Trial: Slip and Slide",{trial:1,puzzle:"none",par:65},"Nur Eis unter den F\xFC\xDFen.","Nothing but ice under your feet.",n=>n.isl(8,7,{ice:1}).begin(-2).plat(2.6,2.6,{gap:2.4,ice:1}).plat(2.6,2.6,{gap:2.6,ice:1,dy:.5}).gem().bridge(9,{gap:1.6,ice:1}).laser({ax:"v",per:4,amp:3.6,len:2.6}).isl(6,6,{gap:-.3,ice:1}).foe("frosti",0,1).star(1.7,1.7).turn(55).disk(2.4,1.3,{gap:2,ice:1}).gem().disk(2.4,-1.3,{gap:2.2,dy:.6,ice:1}).isl(6,6,{gap:2.2,ice:1}).cp(0,0).turn(55).mov(2.8,2.8,{amp:3,per:4,ice:1}).gem().mov(2.8,2.8,{amp:3,per:4,ph:.5,ice:1}).star(0,0,3).isl(9,5,{gap:2.4,ice:1}).ball("x",3.4,{per:2.8}).gem(0,1.4).turn(45).crumble(4,{gap:2.2,w:2.6,zig:1}).star().isl(8,7,{gap:2.4,ice:1}).gem(0,0));Yt("ember-path",4,"Der Pfad der Glut","The Ember Path",{},"Feuers\xE4ulen atmen im Takt. Lauf los, wenn sie kleiner werden.","Fire jets breathe in rhythm. Run when they shrink.",n=>n.isl(10,9).begin(-2.6).coins(0,0,0,3,3).isl(8,9,{gap:2.2}).flame(-1.5,0).flame(0,0).flame(1.5,0).gem(0,3).note("Flammen: warte, bis sie erl\xF6schen.","Flames: wait until they die down.").turn(-30).plat(3,3,{gap:2.4,dy:.6}).foe("glutling",0,3.2).plat(3,3,{gap:3,dy:.6}).gem().isl(9,8,{gap:2.2,dy:.4}).foe("rollo",0,1).side(90,t=>t.crumble(3,{dy:.5}).plat(3,3).star()).turn(-35).bridge(9).flame(0,-2,{per:3}).flame(0,2,{per:3,ph:.5}).join(10,9,{gap:-.3}).cp(-3.6,-2).gem(3,1).foe("spucker",-3,3).foe("hopsa",0,0).turn(30).lift(3.4,3.4,5,{per:6}).isl(9,8,{gap:.6}).bar(2,3.6,1.4).coins(-3,2.6,3,2.6,6).star(3.6,2.8).turn(30).crumble(3,{gap:2,t:1}).gem().foe("glutling",0,2.4).crumble(2,{gap:2,t:1}).isl(10,9,{gap:2.2}).gem(0,-2).foe("rollo",2,1).side(-90,t=>t.plat(3,3,{gap:3.2,dy:1.4}).star()));Yt("gear-forge",4,"Die Zahnradschmiede","The Cogwheel Forge",{puzzle:"plates"},"Riesige Zahnr\xE4der drehen sich \xFCber der Lava. Drei Platten starten den Ofen.","Huge cogwheels turn above the lava. Three plates start the furnace.",n=>n.isl(10,9).begin(-2.6).coins(0,0,0,3,3).disk(3.8,.8,{gap:1.8,k:"gear"}).gem(1.8,0).disk(3.8,-.8,{gap:1.6,dy:.7,k:"gear"}).disk(3.4,1,{gap:1.6,dy:.7,k:"gear"}).star(0,0,3.2).isl(9,8,{gap:2,dy:.4}).sw(0,1).foe("dornling",2,0).gem(-3,2).turn(45).isl(6,12,{gap:2,k:"belt",beltv:3}).spikes(-1.4,1,{per:2.6}).spikes(1.4,1,{per:2.6}).spikes(0,-2,{per:2.6,ph:.5}).coins(0,-4,0,4,6).isl(9,8,{gap:2.4}).cp(-3,-1).sw(2,1).foe("rollo",0,2).gem(3.4,-2).side(-90,t=>t.disk(2,1.6,{gap:2.4,dy:.8,k:"gear"}).disk(2,-1.6,{gap:2.2,dy:.9,k:"gear"}).star()).turn(40).lift(3.6,3.6,6).disk(3.8,.9,{gap:1,k:"gear"}).bar(2,3.6,-1.2).gem(0,0).isl(8,8,{gap:2}).sw(0,1).foe("spucker",2.6,2.6).star(-3,2.8).gate(8).isl(10,9,{gap:.15}).gem(0,-2).foe("hopsa",2,1).foe("hopsa",-2,1));Yt("lava-run",4,"Flucht vor der Lava","Lava Escape",{puzzle:"key"},"Der Vulkanschl\xFCssel liegt am Ende der Feuerallee.","The volcano key lies at the end of fire alley.",n=>n.isl(10,9).begin(-2.6).plat(3,3,{gap:2.2}).foe("glutling",0,2.6).plat(3,3,{gap:2.8}).foe("glutling",0,2.6).gem().plat(3,3,{gap:2.8}).isl(9,8,{gap:2.2,dy:.5}).foe("hopsa",1,1).foe("spucker",-3,2.4).coins(-2,0,2,0,5).turn(-40).isl(5,14,{gap:2.2}).flame(-1,-4).flame(1,-4).flame(-1,0,{ph:.33}).flame(1,0,{ph:.33}).flame(-1,4,{ph:.66}).flame(1,4,{ph:.66}).gem(0,2).coins(0,-5,0,5.6,8).isl(9,8,{gap:2.2}).cp(0,-2).sw(0,1.5).foe("dornling",3,1).star(-3.6,2.8).side(90,t=>t.timed(3,{dy:.7,per:5,on:3.5}).plat(3,3,{gap:1.8}).star()).gate(8).disc(4.5,{gap:.15}).cannon(0,1).turn(-35).isl(10,9,{gap:26,dy:5}).target().gem(0,0).ring(2.4,8).foe("rollo",0,2.6).turn(-30).crumble(4,{gap:2,dy:.7,t:1,zig:1}).gem().mov(3,3,{amp:2.6,per:4}).star(0,0,3).isl(10,9,{gap:2,dy:.4}).gem(0,-2).foe("hopsa",0,1));Yt("smoke-signals",4,"Rauchzeichen","Smoke Signals",{puzzle:"beacons"},"Hei\xDFe Aufwinde tragen dich zu drei Signalfeuern.","Hot updrafts carry you to three signal fires.",n=>n.isl(10,9).begin(-2.6).coins(0,0,0,3,3).updraftIsle(2.4).isl(9,8,{gap:2.4,dy:4.8}).sw(0,1).foe("hopsa",2,0).gem(-3,2).turn(40).plat(2.8,2.8,{gap:2.6}).wind("x",3).plat(2.8,2.8,{gap:2.8}).wind("-x",3).gem().isl(9,9,{gap:2.4}).bar(3,3.8,1.2).cp(0,-3.4).star(0,0,3.4).turn(40).updraftIsle(2).updraftIsle(4.6,2).plat(3,3,{gap:2.2,dy:4.6}).gem().side(90,t=>t.plat(2.8,2.8,{gap:3.6,dy:1.2}).star()).crumble(3,{dy:-.4,gap:2}).isl(9,8,{gap:2,dy:-.4}).sw(0,1).foe("spucker",3,2.6).foe("rollo",-1,0).gem(3.6,-2.6).turn(-50).disk(3,1.1,{gap:2,k:"gear"}).foe("glutling",0,4.4).disk(3,-1.1,{gap:2.6,dy:.7,k:"gear"}).isl(8,8,{gap:2.2,dy:.5}).sw(0,0).foe("flatter",0,1).foe("flatter",0,-1,{rad:2.6}).star(3,3).gate(7).isl(10,9,{gap:.15}).gem(0,-2));Yt("heart-of-fire",4,"Das Herz des Vulkans","The Heart of the Volcano",{puzzle:"timed",timer:28},"28 Sekunden, bis der Vulkan den Weg verschluckt.","28 seconds until the volcano swallows the path.",n=>n.isl(10,9).begin(-2.6).coins(0,0,0,3,3).isl(12,7,{gap:2.2}).laser({per:3.6}).foe("dornling",0,1).gem(4.6,1).turn(35).disk(3.4,1,{gap:2,k:"gear"}).flame(0,0,{per:3}).isl(8,8,{gap:2,dy:.5}).foe("rollo",0,1).gem(-2.8,1).side(-90,t=>t.updraftIsle(1.8).plat(3,3,{gap:2,dy:4.6}).star()).turn(35).spiral(6,{turn:40,rise:1.2,gap:1.2}).gem().isl(10,9,{gap:2,dy:.6}).cp(-3.6,-2).sw(0,1).foe("hopsa",3,2).gem(3.8,2.8).crate(-3.8,2.6).turn(-30).plat(3,3,{gap:2.2,need:"on"}).foe("glutling",0,2.8).plat(3,3,{gap:2.8,dy:.6,need:"on"}).mov(3,3,{amp:2.2,per:4.4,need:"on"}).coins(-1,0,1,0,3).turn(-30).plat(3,3,{gap:2.4,dy:.8,need:"on"}).star(0,0,3).bridge(7,{need:"on",gap:2}).flame(0,0,{per:3}).isl(10,9,{gap:-.3}).gem(0,-2).side(90,t=>t.plat(3,3,{gap:3.4,dy:1.4}).star()));Yt("magmaul",4,"Magmauls Krater","Magmaw\u2019s Crater",{puzzle:"boss"},"Weiche den Lavabomben aus. Bei\xDFt er daneben, steckt er fest.","Dodge the lava bombs. When he bites and misses, he is stuck.",n=>n.isl(10,9).begin(-2.6).foe("rollo",0,2).gem(3.4,0).plat(3,3,{gap:2.4}).foe("glutling",0,2.8).plat(3,3,{gap:3}).gem().isl(9,9,{gap:2.2,dy:.5}).flame(-1.5,0).flame(0,0).flame(1.5,0).gem(0,3).star(-3.6,3).turn(35).disk(3,1,{gap:2,k:"gear"}).disk(3,-1,{gap:2,dy:.6,k:"gear"}).isl(9,8,{gap:2,dy:.4}).cp(0,0).gem(-3,2).crate(3,2).crate(3,1).side(90,t=>t.crumble(3,{t:1}).plat(3,3).star()).turn(20).bridge(8).disc(10.5,{gap:-.3}).boss("magmaul",10).gem(0,-8.4).star(8,0).end(0,6.5));Yt("trial-fire",4,"Sternpr\xFCfung: Feuertaufe","Star Trial: Baptism of Fire",{trial:1,puzzle:"plates",par:85},"Drei Platten, tausend Funken.","Three plates, a thousand sparks.",n=>n.isl(8,7).begin(-2).disk(2.4,1.6,{gap:2.2,k:"gear"}).gem().disk(2.4,-1.6,{gap:2.4,dy:.6,k:"gear"}).isl(6,6,{gap:2.4}).sw(0,0).flame(1.6,0,{per:2.4}).flame(-1.6,0,{per:2.4}).turn(50).crumble(4,{gap:2.2,t:.9,dy:.4}).gem().star(0,0,3.2).isl(5,10,{gap:2.2,k:"belt",beltv:4}).flame(0,-2,{per:2.6}).flame(0,2,{per:2.6,ph:.5}).isl(6,6,{gap:2.4}).cp(0,-1.6).sw(0,1).foe("dornling",1,0).gem(1.7,1.7).turn(50).mov(2.6,2.6,{amp:3,per:3.4}).plat(2.4,2.4,{gap:2.8,dy:.8}).foe("glutling",0,2.4).star().plat(2.4,2.4,{gap:2.8,dy:.8}).gem().isl(7,7,{gap:2.4}).bar(4,3,1).sw(0,0).side(90,t=>t.crumble(2,{gap:2.6,dy:1,t:1}).plat(2.4,2.4,{gap:2.6}).star()).gate(6).isl(8,7,{gap:.15}).gem(0,0));Yt("broken-sky-road",5,"Die zerbrochene Himmelsstra\xDFe","The Broken Sky Road",{puzzle:"dual"},"Zwei Himmelsschalter setzen die Stra\xDFe wieder zusammen.","Two sky switches put the road back together.",n=>n.isl(10,9).begin(-2.6).coins(0,0,0,3,3).plat(4,4,{gap:2}).mov(3.4,3.4,{amp:2.4}).gem().plat(4,4,{gap:2,dy:.6}).foe("hopsa",0,0).isl(9,8,{gap:2.2,dy:.5}).sw(-2.6,1).foe("flatter",0,1).gem(3,2).turn(-45).crumble(3,{gap:2,zig:1}).timed(3,{gap:2,zig:1,ph:1}).gem().isl(9,8,{gap:2,dy:.4}).cp(-3,-1).foe("rollo",0,2).coins(-2,0,2,0,5).side(100,t=>{t.plat(3,3,{gap:2.6,dy:.8}).plat(3,3,{gap:2.8,dy:.9}).isl(6,6,{gap:2.4}).sw(0,0).star(2,2).foe("dornling",0,1)}).side(-90,t=>t.updraftIsle(1.8).plat(3,3,{gap:2,dy:5}).star()).gate(9).isl(8,8,{gap:.15}).gem(0,1).foe("spucker",2.6,2.6).turn(40).disk(2.8,1,{gap:2.2}).disk(2.8,-1,{gap:2.2,dy:.7}).star(0,0,3.2).isl(10,9,{gap:2.2,dy:.4}).gem(0,-2).ring(2.8,10,.7,0,-1));Yt("orbit-garden",5,"Der Orbitgarten","The Orbit Garden",{puzzle:"plates"},"Die Inseln kreisen wie Planeten. Steig im richtigen Moment um.","The islands orbit like planets. Change at the right moment.",n=>n.isl(10,9).begin(-2.6).coins(0,0,0,3,3).orbit(2,6.4).gem().isl(8,8,{gap:2.4,dy:.4}).sw(0,0).foe("dornling",2,2).star(3,-2.8).turn(35).orbit(2.4,5.6,.5).mov(3,3,{amp:2.4,per:5}).gem().isl(9,8,{gap:2.2,dy:.5}).wind("x",3).foe("flatter",0,0).cp(-3,0).turn(35).disk(4,.7,{gap:2}).sw(0,0).bar(2,3.8,-.8).gem(2.6,0).side(90,t=>t.plat(2.8,2.8,{gap:3,dy:1}).plat(2.8,2.8,{gap:3,dy:1}).star()).turn(-40).orbit(2.6,5,0).orbit(2.6,5,.5).coins(-1,0,1,0,3).isl(9,8,{gap:2.6,dy:.4}).sw(0,1).foe("rollo",0,-1).foe("hopsa",2,2).gem(-3.6,2.6).gate(8).orbit(2,6,.2).star(0,0,3).isl(10,9,{gap:2.4}).gem(0,-2));Yt("comet-cannon",5,"Kometenflug","Comet Flight",{puzzle:"sequence"},"Von Kanone zu Kanone quer durch die Galaxie.","From cannon to cannon across the galaxy.",n=>n.disc(5.5).begin(-3).coins(0,-1,0,1.4,3).cannon(0,3).turn(30).disc(5.5,{gap:24,dy:4}).target().gem(0,0).ring(2.6,10).foe("hopsa",2,2).foe("hopsa",-2,2).crumble(3,{gap:2}).isl(8,8,{gap:2.2}).sw(0,1).foe("spucker",2.6,2.6).gem(-3,-1).note("Lichtstein 1. Die anderen liegen weiter vorn.","Lightstone 1. The others lie ahead.").turn(-50).disc(3.4,{gap:2.2}).cannon(0,.8).disc(6,{gap:28,dy:6}).target().cp(0,0).foe("dornling",3,0).foe("dornling",-3,0).gem(0,4).side(90,t=>t.plat(3,3,{gap:3,dy:1}).star()).turn(-40).orbit(2.4,5).isl(8,7,{gap:2.4}).sw(0,0).bar(2,3.2,1.4).star(3,2.4).turn(-30).timed(3,{gap:2,dy:.6,per:5,on:3.6}).gem().disc(5,{gap:2.2}).sw(0,0).foe("flatter",0,0).foe("flatter",0,0,{rad:3}).coins(-3,0,3,0,6).gate(7).disc(3.4,{gap:.15}).cannon(0,.8).isl(11,10,{gap:26,dy:5}).target().gem(0,0).star(-4,3.4));Yt("seconds-of-time",5,"Die Sekunden der Zeit","The Seconds of Time",{puzzle:"timed",timer:30},"Der Wecker startet 30 Sekunden. Zeitinseln kommen und gehen.","The clock starts 30 seconds. Time islands come and go.",n=>n.isl(10,9).begin(-2.6).coins(0,0,0,3,3).timed(3,{gap:1.8}).gem().isl(8,8,{gap:2}).foe("dornling",0,1).laser({per:4}).gem(2.8,2.6).turn(-40).disk(3,.9,{gap:2}).timed(3,{gap:1.8,dy:.7,per:5,on:3.6}).gem().isl(9,8,{gap:2,dy:.4}).foe("rollo",0,1).foe("spucker",3,2.6).side(90,t=>t.timed(3,{gap:2,dy:.6,per:4.4,on:3}).plat(3,3,{gap:1.8}).star()).turn(-30).steps(3,{rise:1.2,gap:1.8,zig:1.4}).isl(10,9,{gap:2}).cp(-3.6,-2).sw(0,1).foe("hopsa",3,0).gem(3.8,2.8).star(-3.8,3).turn(35).timed(3,{gap:1.8,per:5,on:3.8}).plat(3,3,{gap:2.2,dy:.7,need:"on"}).coins(-1,0,1,0,3).turn(35).mov(3,3,{amp:2.2,per:4.4,need:"on"}).plat(3,3,{gap:2.2,dy:.8,need:"on"}).star(0,0,3).timed(2,{gap:1.8,dy:.5,per:5,on:3.8,ph:1}).bridge(6,{need:"on",gap:1.8}).isl(10,9,{gap:-.3}).gem(0,-2));Yt("last-spark",5,"Der letzte Funke","The Last Spark",{puzzle:"beacons"},"Alles, was du gelernt hast. Drei Sternenflammen vor Nox\u2019 Tor.","Everything you have learned. Three star flames before Nox\u2019s gate.",n=>n.isl(10,9).begin(-2.6).coins(0,0,0,3,3).orbit(2.2,5.4).isl(9,8,{gap:2.4,dy:.5}).sw(0,1).foe("hopsa",2,0).foe("dornling",-2,0).gem(3.4,2.6).turn(40).crumble(4,{gap:2,dy:.4,zig:1,t:1}).gem().isl(12,7,{gap:2}).laser({per:3.4}).laser({per:3.4,ph:.5}).coins(-4,0,4,0,7).star(5,2.4).turn(40).disc(3.2,{gap:2.2}).cannon(0,.6).disc(6.4,{gap:24,dy:6}).target().cp(0,0).sw(4,0).foe("rollo",0,3).foe("flatter",-3,0).gem(-4,0).side(-90,t=>t.timed(3,{dy:.7,per:4.6,on:3.2}).plat(3,3,{gap:1.8}).star()).turn(-45).bridge(9).bar(2,1.6,1.8,{v:0}).wind("x",2.4).gem(0,3).isl(8,7,{gap:-.3}).foe("frosti",0,1).foe("spucker",2.6,2.4).turn(-35).disk(2.8,1.2,{gap:2.2}).mov(2.8,2.8,{amp:3,per:4.2}).timed(2,{gap:2,dy:.6,per:4.6,on:3.4}).isl(9,8,{gap:2.2,dy:.4}).sw(0,0).foe("dornling",2,2).foe("dornling",-2,2).star(-3.6,2.8).gate(8).isl(10,9,{gap:.15}).gem(0,-2).ring(3,12,.7,0,-1));Yt("star-heart",5,"Das Herz der Sterne","The Heart of the Stars",{puzzle:"boss"},"Nox h\xE4lt das Sternenherz gefangen. Spring \xFCber Ring und Balken und triff ihn, wenn er blau leuchtet.","Nox holds the star heart captive. Jump the rings and beams and strike when it glows blue.",n=>n.isl(10,9).begin(-2.6).coins(0,0,0,3,3).orbit(2.4,5.4).gem().isl(9,8,{gap:2.4,dy:.4}).foe("hopsa",2,1).foe("flatter",-1,1).gem(-3,2).spring(0,2.8,19).turn(30).isl(8,8,{gap:2.4,dy:4.8}).laser({per:3.8}).gem(0,2.8).star(-3,-2.8).turn(30).timed(3,{gap:2,dy:.5,zig:1}).disk(3,1,{gap:2}).gem().isl(9,8,{gap:2.2,dy:.4}).cp(0,0).crate(3,2).crate(-3,2).crate(3,-2).side(-90,t=>t.plat(3,3,{gap:3.2,dy:1.4}).star()).turn(20).bridge(9).disc(11.5,{gap:-.3}).boss("nox",11).gem(0,-9.2).star(8.8,0).end(0,8));Yt("trial-galaxy",5,"Sternpr\xFCfung: Milchstra\xDFe","Star Trial: Milky Way",{trial:1,puzzle:"none",par:100},"Die h\xE4rteste Strecke der Galaxie.","The toughest course in the galaxy.",n=>n.isl(8,7).begin(-2).orbit(2,4.4).mov(2.4,2.4,{amp:3,per:3.4}).gem().crumble(4,{gap:2.4,dy:.5,t:.9,zig:1.4,w:2.3,d:2.3}).isl(6,6,{gap:2.4}).bar(3,2.8,1.8).star(0,0,3.4).turn(50).timed(5,{gap:2.2,per:4.4,on:3.1,step:.65}).gem().isl(9,5,{gap:2.4}).laser({per:2.6}).laser({per:2.6,ph:.5}).cp(0,0).turn(50).disk(2,2,{gap:2.4}).disk(2,-2,{gap:2.4,dy:.8}).gem().updraftIsle(1.5).updraftIsle(4.6,1.5).plat(2.4,2.4,{gap:2.4,dy:4.6}).star().bridge(9,{gap:1.8}).wind("x",3.4).ball("z",3,{r:.5}).isl(6,6,{gap:-.3,ice:1}).foe("frosti",0,1).gem(2,2).turn(50).orbit(2.6,3.8).orbit(2.6,3.8,.5).crumble(3,{gap:2.6,t:.9}).star().isl(9,8,{gap:2.6}).gem(0,0));function ap(n){let t=n.L;return n.cap=(e,i={})=>n.round(e,{k:"cap",h:.5,...i}),n.capSpring=(e=17,i=0,s=2.4)=>n.spring(i,s,e),n.sw2=(e,i)=>n.sw(e,i),n.updraftIsle=(e=2.2,i=2.2)=>{let s=e>3?e:0;return n.round(i,{gap:2.4,dy:s,k:"vent",h:.5}),n.updraft(8.5,7.5),n},n.tide=(e,i)=>{for(let s=0;s<e;s++)n.plat(3.2,3.2,{gap:2.1,dy:.1,mv:{y:1,per:5,ph:i+s*.22}});return n},n.cannonIsle=()=>(n.disc(3.4,{gap:2.2}).cannon(0,.8),n),n.orbit=(e,i,s=0)=>(n.round(1.7,{gap:2.2+e,mv:{t:"circ",r:e,per:i,ph:s}}),n.s.exitGap=e,n),n}var le=lp.map((n,t)=>({...n,i:t})),NS=le.length,op={};function cp(n){let t=le[n];return op[t.id]||(op[t.id]=Vs({id:t.id,w:t.w,de:t.de,en:t.en,puzzle:t.puzzle||"none",timer:t.timer,trial:t.trial,dark:t.dark,cave:t.cave},t.fn))}var Ha=["first-light","lost-bridge","windmills","waterfall-steps","sun-bells","dancing-forest","lightstones","lantern-maze","mushroom-mail","night-watch","icy-climb","crystal-cave","frost-pendulum","ice-floe-escape","aurora-tower","broken-sky-road","orbit-garden","seconds-of-time","last-spark","star-heart"];function Uv(n){let t=2166136261;for(let e of n)t=Math.imul(t^e.charCodeAt(0),16777619);return t>>>0}var bc=(n=new Date)=>`${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,"0")}-${String(n.getDate()).padStart(2,"0")}`;function hp(n){let t=Uv("funkelfall"+n)||1,e=()=>{t=t+1831565813|0;let x=Math.imul(t^t>>>15,1|t);return x=x+Math.imul(x^x>>>7,61|x)^x,((x^x>>>14)>>>0)/4294967296},i=(x,l)=>x+Math.floor(e()*(l-x+1)),s=x=>x[Math.floor(e()*x.length)],r=i(0,5),a=()=>e()<.5?-1:1,o=[["hopsa","hopsa","rollo","flatter"],["hopsa","dornling","spucker","flatter"],["zwick","zwick","spucker","hopsa"],["frosti","hopsa","flatter","dornling"],["rollo","hopsa","dornling","spucker"],["hopsa","dornling","rollo","flatter"]][r],c=[x=>{for(let l=0,d=i(2,4);l<d;l++)x.plat(3,3,{gap:2+e()*.6,dy:e()*.8})},x=>{let l=2+e();x.mov(3.2,3.2,{amp:l,per:4.4+e()*2}).mov(3.2,3.2,{amp:l,per:5,ph:.5})},x=>x.crumble(i(3,5),{gap:1.8+e()*.3,dy:e()*.5,zig:e()}),x=>x.timed(i(3,4),{gap:1.8,dy:e()*.5,per:5.2,on:3.8}),x=>{let l=.7+e()*.5;x.disk(3,l,{gap:2,k:r===4?"gear":"disk"}).disk(3,-l,{gap:2,dy:.5,k:r===4?"gear":"disk"})},x=>x.steps(i(3,5),{rise:.9+e()*.3,gap:1.5,zig:1+e()*.4}),x=>{let l=a();x.spiral(i(4,6),{turn:42*l,rise:1.1,gap:1.1})},x=>{x.orbit(2.2,5.4+e()).orbit(2.2,5.6,.5)},x=>{for(let l=0;l<3;l++)x.cap(1.7,{gap:2.4,dy:.7,mv:l%2?{y:.8,per:4}:void 0})},x=>x.bridge(8,{gap:1.4}).wind(s(["x","-x"]),2.6),x=>{for(let l=0;l<3;l++)x.plat(3,3,{gap:2.5,sink:2.2,dy:.2})},x=>{x.updraftIsle(2.2),x._up=4.6}],h=(x,l)=>{let d=x._up||e()*.6;x._up=0;let u=i(8,10),p=i(8,9);x.isl(u,p,{gap:2.2,dy:d,ice:r===3&&e()<.5?1:void 0});let g=i(0,5);g===0?x.bar(2,3.2,1.1*a()):g===1?x.laser({per:4.4}):g===2?x.spikes(-1.6,0,{per:3}).spikes(0,0,{per:3}).spikes(1.6,0,{per:3}):g===3&&r===4?x.flame(-1.5,0).flame(1.5,0):x.foe(s(o),e()*2-1,.6).foe(s(o),-2*a(),1.6),x.gem(s([-1,1])*(u/2-1.9),s([-1,1])*1.2),l%2&&x.cp(0,-p/2+1.6),x.coins(-2,p/2-1.4,2,p/2-1.4,5)};return Vs({id:"tag-"+n,w:r,de:"Tagesinsel",en:"Daily Island",puzzle:"none",day:n},x=>{x.isl(10,9).begin(-2.6).coins(0,0,0,3,3);let l=-1,d=[i(0,1),i(2,2),i(3,4)],u=a();for(let p=0;p<5;p++){x.turn(u*i(20,38)),e()<.35&&(u=-u);let g;do g=i(0,c.length-1);while(g===l);l=g,c[g](x),h(x,p),d.includes(p)&&x.side(90*-u,f=>f.plat(3,3,{gap:2.8,dy:.8}).star())}x.turn(u*20).plat(3,3,{gap:2.2}).isl(10,9,{gap:2.2,dy:.3}).ring(2.4,10)})}var Ga="funkelfall-v1",Ov="kiko-sterneninseln-v1",up="funkelfallgeist-",Bv="anmacha-gameach.funkelfall",Sc={up:"KeyW",down:"KeyS",left:"KeyA",right:"KeyD",jump:"Space",act:"KeyE",dash:"ShiftLeft"},Hv=()=>({v:1,lv:{},coins:0,hero:"kiko",skins:{},own:{},seen:{},ach:{},stat:{gems:0,coins:0,kills:0,jumps:0,falls:0,time:0,pounds:0,wins:0},day:{last:"",streak:0,best:{}},last:0,imported:0,set:{music:.55,sfx:.8,q:"auto",lang:"",follow:!0,shake:!0,sens:1,help:!1,hand:"r",size:1,keys:{...Sc}}}),Je=(n,t,e,i)=>typeof n=="number"&&isFinite(n)?Math.min(e,Math.max(t,n)):i,wc=[10,20,32,45,60,80],Mc=class{constructor(t){this.ls=t||(typeof localStorage<"u"?localStorage:null),this.load()}load(){let t=null;try{this.raw=this.ls?.getItem(Ga),t=JSON.parse(this.raw)}catch{}return this.d=this.clean(t),this.d.imported||this.legacy(),this.d}clean(t){let e=Hv();(!t||typeof t!="object")&&(t={});for(let s of le){let r=t.lv?.[s.id];r&&typeof r=="object"&&(e.lv[s.id]={s:Je(r.s,0,7,0)|0,m:Je(r.m,0,3,0)|0,t:Je(r.t,0,36e3,0),p:Je(r.p,0,1e7,0)|0,n:Je(r.n,0,1e6,1)|0})}e.coins=Je(t.coins,0,1e8,0)|0,e.hero=ni.some(s=>s.id===t.hero)?t.hero:"kiko";for(let s of ni){let r=t.own?.[s.id];e.own[s.id]=Array.isArray(r)?r.filter(o=>qi.some(c=>c.id===o)):[];let a=t.skins?.[s.id];e.skins[s.id]=a===0||e.own[s.id].includes(a)?a:0}for(let s of["seen","ach"])if(t[s]&&typeof t[s]=="object")for(let[r,a]of Object.entries(t[s]))/^[\w-]{1,40}$/.test(r)&&(e[s][r]=Je(a,0,1e14,1));for(let s in e.stat)e.stat[s]=Je(t.stat?.[s],0,1e12,0);if(t.day){e.day.last=/^\d{4}-\d\d-\d\d$/.test(t.day.last)?t.day.last:"",e.day.streak=Je(t.day.streak,0,1e5,0)|0;for(let[s,r]of Object.entries(t.day.best||{}).slice(-30))/^\d{4}-\d\d-\d\d$/.test(s)&&(e.day.best[s]=Je(r,0,36e3,0))}e.last=Je(t.last,0,le.length-1,0)|0,e.imported=t.imported?1:0;let i=t.set||{};e.set.music=Je(i.music,0,1,e.set.music),e.set.sfx=Je(i.sfx,0,1,e.set.sfx),["auto","low","mid","high"].includes(i.q)&&(e.set.q=i.q),["de","en"].includes(i.lang)&&(e.set.lang=i.lang);for(let s of["follow","shake","help"])typeof i[s]=="boolean"&&(e.set[s]=i[s]);e.set.sens=Je(i.sens,.3,2,1),e.set.size=Je(i.size,.8,1.4,1),["l","r"].includes(i.hand)&&(e.set.hand=i.hand);for(let s in Sc)typeof i.keys?.[s]=="string"&&/^[A-Za-z]\w{0,20}$/.test(i.keys[s])&&(e.set.keys[s]=i.keys[s]);return e}legacy(){let t=null;try{t=JSON.parse(this.ls?.getItem(Ov))}catch{}if(!t||!Array.isArray(t.stars)||!Array.isArray(t.best))return 0;let e=t.version===1&&t.stars.length===8?[0,1,5,6,10,11,15,19]:null,i=0;return t.best.forEach((s,r)=>{let a=Ha[e?e[r]:r];if(!a||!(s>0))return;let o=Je(t.stars[r],0,3,0)|0,c=t.records?.[r],h=this.d.lv[a]||={s:0,m:0,t:0,p:0,n:0};h.s|=(1<<o)-1,h.m=Math.max(h.m,Je(c?.medal,1,3,1)|0),h.p=Math.max(h.p,Je(s,0,1e7,0)|0),h.n=Math.max(1,h.n),h.old=1,i++}),i&&(this.d.imported=1,this.d.coins+=i*40,ni.some(s=>s.id===t.character)&&(this.d.hero=t.character),this.importedN=i,this.write()),i}write(){try{let t=JSON.stringify(this.d);this.ls?.setItem(Ga,t),this.raw=t}catch{}}refresh(){try{return this.ls.getItem(Ga)===this.raw?!1:(this.load(),!0)}catch{return!1}}rec(t){return this.d.lv[t]}stars(t){let e=this.d.lv[t]?.s||0;return(e&1)+(e>>1&1)+(e>>2&1)}get total(){return le.reduce((t,e)=>t+this.stars(e.id),0)}get done(){return le.filter(t=>this.d.lv[t.id]?.n).length}open(t){let e=le[t];if(!e)return!1;if(this.d.lv[e.id]?.n)return!0;if(e.trial)return this.total>=wc[e.w]&&this.worldOpen(e.w);if(t===0)return!0;let i=t-1;for(;i>=0&&le[i].trial;)i--;if(this.d.lv[le[i].id]?.n)return!0;if(Ha.includes(e.id)){let s=Ha.indexOf(e.id);if(s>0&&this.d.lv[Ha[s-1]]?.old)return!0}return!1}worldOpen(t){return le.some(e=>e.w===t&&!e.trial&&this.open(e.i))}next(){let t=le.findIndex(e=>!e.trial&&this.open(e.i)&&!this.d.lv[e.id]?.n);return t<0?this.d.last:t}finish(t,e){let i=this.d.lv[t]||={s:0,m:0,t:0,p:0,n:0},s={...i},r=(e.mask&1)+(e.mask>>1&1)+(e.mask>>2&1),a=e.help?Math.min(2,r>=2?2:1):r===3&&!e.hits&&!e.falls?3:r>=2?2:1,o=e.mask&~i.s;i.s|=e.mask,i.m=Math.max(i.m,a);let c=!e.help&&(!i.t||e.time<i.t);c&&(i.t=Math.round(e.time*100)/100),i.p=Math.max(i.p,e.score),i.n++,delete i.old;let h=(s.n?0:50)+((o&1)+(o>>1&1)+(o>>2&1))*30+(a>s.m?(a-s.m)*25:0);return this.d.coins+=e.coins+h,this.write(),{medal:a,rec:c,bonus:h,first:!s.n,was:s.t}}ghost(t){try{let e=atob(this.ls.getItem(up+t)||"");if(!e)return null;let i=new Uint8Array(e.length);for(let s=0;s<e.length;s++)i[s]=e.charCodeAt(s);return new Int16Array(i.buffer)}catch{return null}}setGhost(t,e){try{let i=new Uint8Array(Int16Array.from(e.slice(0,9e3)).buffer),s="";for(let r of i)s+=String.fromCharCode(r);this.ls.setItem(up+t,btoa(s))}catch{}}},Gv=["Sonnenwiesen","Glitzerwald","Korallenbucht","Frosth\xF6hen","Glutgipfel","Sternenhimmel"],Vv=["Sunny Meadows","Glimmerwood","Coral Cove","Frost Heights","Ember Peaks","Starry Sky"],Wv=["brummbart","spora","kaeptn","frorr","magmaul","star-heart"],qv=["\u{1F33B}","\u{1F344}","\u{1F41A}","\u2744\uFE0F","\u{1F30B}","\u{1F30C}"],Va=[{id:"first",icon:"\u2728",de:"Erster Funke",en:"First spark",dd:"Schaffe dein erstes Level.",ed:"Finish your first level.",f:n=>n.done>=1},...Wv.map((n,t)=>({id:"w"+t,icon:qv[t],de:Gv[t]+" befreit",en:Vv[t]+" freed",dd:"Besiege den Boss dieser Welt.",ed:"Beat the boss of this world.",f:e=>!!e.d.lv[n]?.n})),{id:"all",icon:"\u{1F451}",de:"Sternenheld",en:"Star hero",dd:"Schaffe alle 36 Hauptlevel.",ed:"Finish all 36 main levels.",f:n=>le.every(t=>t.trial||n.d.lv[t.id]?.n)},{id:"st25",icon:"\u2B50",de:"Sternensucher",en:"Star seeker",dd:"Sammle 25 Sterne.",ed:"Collect 25 stars.",f:n=>n.total>=25},{id:"st75",icon:"\u{1F31F}",de:"Sternenf\xE4nger",en:"Star catcher",dd:"Sammle 75 Sterne.",ed:"Collect 75 stars.",f:n=>n.total>=75},{id:"st126",icon:"\u{1F4AB}",de:"Der ganze Himmel",en:"The whole sky",dd:"Sammle alle 126 Sterne.",ed:"Collect all 126 stars.",f:n=>n.total>=126},{id:"gold1",icon:"\u{1F947}",de:"Makellos",en:"Flawless",dd:"Hole eine Goldmedaille: alle 3 Sterne, kein Treffer, kein Sturz.",ed:"Win a gold medal: all 3 stars, no hit, no fall.",f:n=>Object.values(n.d.lv).some(t=>t.m===3)},{id:"gold12",icon:"\u{1F3C6}",de:"Goldregen",en:"Golden rain",dd:"Hole 12 Goldmedaillen.",ed:"Win 12 gold medals.",f:n=>Object.values(n.d.lv).filter(t=>t.m===3).length>=12},{id:"trial1",icon:"\u{1F3AF}",de:"Gepr\xFCft",en:"Tested",dd:"Bestehe eine Sternpr\xFCfung.",ed:"Pass a star trial.",f:n=>le.some(t=>t.trial&&n.d.lv[t.id]?.n)},{id:"trial6",icon:"\u{1F525}",de:"Meisterpr\xFCfung",en:"Master exam",dd:"Bestehe alle sechs Sternpr\xFCfungen.",ed:"Pass all six star trials.",f:n=>le.every(t=>!t.trial||n.d.lv[t.id]?.n)},{id:"coin1k",icon:"\u{1FA99}",de:"Funkensammler",en:"Spark collector",dd:"Sammle insgesamt 1.000 Funken.",ed:"Collect 1,000 sparks in total.",f:n=>n.d.stat.coins>=1e3},{id:"coin10k",icon:"\u{1F4B0}",de:"Funkenschatz",en:"Spark hoard",dd:"Sammle insgesamt 10.000 Funken.",ed:"Collect 10,000 sparks in total.",f:n=>n.d.stat.coins>=1e4},{id:"kill50",icon:"\u{1F45F}",de:"Hopserschreck",en:"Hopper scare",dd:"Besiege 50 Gegner.",ed:"Defeat 50 enemies.",f:n=>n.d.stat.kills>=50},{id:"kill300",icon:"\u{1F4A5}",de:"Freie Bahn",en:"Clear the way",dd:"Besiege 300 Gegner.",ed:"Defeat 300 enemies.",f:n=>n.d.stat.kills>=300},{id:"pound",icon:"\u2604\uFE0F",de:"Sternstampfer",en:"Star pounder",dd:"Stampfe 50 Mal.",ed:"Pound 50 times.",f:n=>n.d.stat.pounds>=50},{id:"skin",icon:"\u{1F3A8}",de:"Neuer Anzug",en:"New outfit",dd:"Kaufe einen Anzug.",ed:"Buy an outfit.",f:n=>Object.values(n.d.own).some(t=>t.length)},{id:"heroes",icon:"\u{1F91D}",de:"Alle f\xFCr einen",en:"All for one",dd:"Schaffe mit jeder der vier Figuren ein Level.",ed:"Finish a level with each hero.",f:n=>ni.every(t=>n.d.seen["h-"+t.id])},{id:"coop",icon:"\u{1F389}",de:"Zusammen stark",en:"Better together",dd:"Schaffe ein Level zu mehreren.",ed:"Finish a level in co-op.",f:n=>!!n.d.seen.coop},{id:"day1",icon:"\u{1F4C5}",de:"Tagesinsel",en:"Daily island",dd:"Schaffe eine Tagesinsel.",ed:"Finish a daily island.",f:n=>n.d.day.streak>=1||Object.keys(n.d.day.best).length>0},{id:"day7",icon:"\u{1F5D3}\uFE0F",de:"Stammgast",en:"Regular",dd:"Schaffe an 7 Tagen in Folge die Tagesinsel.",ed:"Finish the daily island 7 days in a row.",f:n=>n.d.day.streak>=7},{id:"fast",icon:"\u26A1",de:"Schneller Blitz",en:"Quick flash",dd:"Schaffe ein Hauptlevel in unter 60 Sekunden.",ed:"Finish a main level in under 60 seconds.",f:n=>le.some(t=>!t.trial&&n.d.lv[t.id]?.t>0&&n.d.lv[t.id].t<60)},{id:"par",icon:"\u23F1\uFE0F",de:"Unter Soll",en:"Under par",dd:"Schaffe eine Sternpr\xFCfung unter der Sollzeit.",ed:"Beat the par time of a star trial.",f:n=>le.some(t=>t.trial&&n.d.lv[t.id]?.t>0&&n.d.lv[t.id].t<=t.par)}];function Wa(n){let t=[];for(let e of Va)!n.d.ach[e.id]&&e.f(n)&&(n.d.ach[e.id]=Date.now(),t.push(e));t.length&&n.write();try{n.ls?.setItem(Bv,JSON.stringify({t:"FUNKELFALL",d:Va.map(e=>({id:e.id,icon:e.icon,title:e.de,desc:e.dd})),u:n.d.ach}))}catch{}return t}var gs={up:"ArrowUp",down:"ArrowDown",left:"ArrowLeft",right:"ArrowRight",jump:["Enter","NumpadEnter","Numpad0"],act:["Period","NumpadDecimal","Numpad1"],dash:["ShiftRight","Minus","Numpad2"]},Tc=class{constructor(t){this.set=t,this.k=new Set,this.tap=new Set,this.touch={x:0,z:0,jump:!1,act:!1,dash:!1,on:!1},this.cam={dx:0,dy:0},this.active=!1,this.onPause=null,this.padPrev={},this.last="";let e=s=>/^(INPUT|TEXTAREA|SELECT)$/.test(s.target?.tagName);addEventListener("keydown",s=>{e(s)||s.ctrlKey||s.metaKey||(s.repeat||this.tap.add(s.code),this.k.add(s.code),this.last="kb",this.active&&!s.defaultPrevented&&(s.code==="Escape"||s.code==="KeyP"||s.key==="GoBack"||s.key==="BrowserBack"?(s.preventDefault(),this.onPause?.()):/^(Arrow|Space|Enter|Tab|Minus|Period)/.test(s.code)&&s.preventDefault()))}),addEventListener("keyup",s=>this.k.delete(s.code));let i=()=>{this.k.clear(),this.tap.clear(),this.touchReset?.()};addEventListener("blur",i),document.addEventListener("visibilitychange",()=>{document.hidden&&i()})}pads(){let t=[];try{t=[...navigator.getGamepads?.()||[]].filter(e=>e&&e.connected!==!1)}catch{}return t}kb1(){let t=this.set.keys,e=this.k,i=s=>e.has(s);return{x:(i(t.right)?1:0)-(i(t.left)?1:0),z:(i(t.up)?1:0)-(i(t.down)?1:0),jump:i(t.jump),act:i(t.act)||i("KeyF"),dash:i(t.dash)||i("KeyQ")}}kb2(t){let e=this.k,i=r=>Array.isArray(r)?r.some(a=>e.has(a)):e.has(r);return{x:(i(gs.right)?1:0)-(i(gs.left)?1:0),z:(i(gs.up)?1:0)-(i(gs.down)?1:0),jump:i(gs.jump),act:i(gs.act),dash:i(gs.dash)}}pad(t){let e=t.axes,i=c=>!!t.buttons[c]?.pressed,s=e[0]||0,r=-(e[1]||0),a=Math.hypot(s,r);if(a<.2)s=r=0;else{let c=Math.min(1,(a-.2)/.72)/a;s*=c,r*=c}i(14)&&(s=-1),i(15)&&(s=1),i(12)&&(r=1),i(13)&&(r=-1);let o=c=>Math.abs(c||0)<.2?0:c;return{x:s,z:r,jump:i(0),act:i(2)||i(3),dash:i(1)||i(5)||i(7),cx:o(e[2]),cy:o(e[3]),start:i(9),center:i(4)||i(11)}}read(t){if(t==="kb1")return this.kb1();if(t==="kb2")return this.kb2();if(t==="touch")return{...this.touch};if(t.startsWith("pad")){let e=this.pads().find(i=>i.index===+t.slice(3));return e?this.pad(e):null}return null}merge(t){let e={x:0,z:0,jump:!1,act:!1,dash:!1};for(let i of t)i&&(Math.hypot(i.x,i.z)>Math.hypot(e.x,e.z)&&(e.x=i.x,e.z=i.z),e.jump||=i.jump,e.act||=i.act,e.dash||=i.dash);return e}world(t,e){let{x:i,z:s}=t,r=Math.hypot(i,s);r>1&&(i/=r,s/=r);let a=Math.sin(e),o=Math.cos(e);return{x:a*s-o*i,z:o*s+a*i,jump:t.jump,act:t.act,dash:t.dash}}frame(t,e){let i=this.pads(),s=[];if(!t||t.length<2)s.push(this.world(this.merge([this.kb1(),this.kb2(),this.touch,...i.map(a=>this.pad(a))]),e));else for(let a of t){let o=this.read(a);s.push(this.world(o||{x:0,z:0},e))}if(this.mute)if(s.some(a=>a.jump||a.act||a.dash))for(let a of s)a.jump=a.act=a.dash=!1;else this.mute=!1;let r={cx:0,cy:0,dx:this.cam.dx*this.set.sens,dy:this.cam.dy*this.set.sens,center:this.tap.has("KeyC")};this.cam.dx=this.cam.dy=0;for(let a of i){let o=this.pad(a),c=this.padPrev[a.index]||{};r.cx+=o.cx*this.set.sens,r.cy+=o.cy*this.set.sens,o.center&&!c.center&&(r.center=!0),o.start&&!c.start&&this.onPause?.(),this.padPrev[a.index]=o}return this.tap.clear(),{out:s,cam:r}}presses(){let t=[],e=this.set.keys,i=this.tap,s=(r,a)=>{for(let o in a)a[o]&&t.push([r,o])};s("kb1",{ok:i.has(e.jump),left:i.has(e.left),right:i.has(e.right),back:i.has(e.act),start:0}),s("kb2",{ok:i.has("Enter")||i.has("NumpadEnter"),left:i.has("ArrowLeft"),right:i.has("ArrowRight"),back:i.has("Period")||i.has("Backspace")}),i.has("Escape")&&t.push(["kb","esc"]),i.clear();for(let r of this.pads()){let a=this.pad(r),o={ok:a.jump,back:!!r.buttons[1]?.pressed,left:a.x<-.5,right:a.x>.5,start:a.start},c=this.lob?.[r.index]||o;for(let h in o)o[h]&&!c[h]&&t.push(["pad"+r.index,h]);(this.lob||={})[r.index]=o}return t}bindTouch(t,e,i,s){let r=this.touch,a=null,o=0,c=0,h=new Map,m=new Map,x=()=>{for(let f in s){let v=[...m.values()].includes(f);r[f]=v,s[f].classList.toggle("on",v)}},l=()=>62*this.set.size,d=(f,v)=>{let _=null,b=1e9;for(let M in s){let S=s[M].getBoundingClientRect();if(!S.width)continue;let y=Math.hypot(f-S.left-S.width/2,v-S.top-S.height/2)-S.width/2;y<16&&y<b&&(_=M,b=y)}return _},u=f=>{if(f.pointerType==="mouse"){(f.button===2||f.target===t||f.target.tagName==="CANVAS")&&h.set(f.pointerId,[f.clientX,f.clientY]);return}if(f.target.closest("button:not(.tb)"))return;f.preventDefault();let v=d(f.clientX,f.clientY);if(v){m.set(f.pointerId,v),x();return}(this.set.hand==="l"?f.clientX>innerWidth*.5:f.clientX<innerWidth*.5)&&a===null?(a=f.pointerId,o=f.clientX,c=f.clientY,e.style.transform=`translate(${o}px,${c}px)`,e.classList.add("on"),i.style.transform=""):h.set(f.pointerId,[f.clientX,f.clientY])},p=f=>{if(f.pointerId===a){let _=f.clientX-o,b=f.clientY-c,M=Math.hypot(_,b),S=l();M>S&&(_*=S/M,b*=S/M,M>S*1.5&&(o+=(f.clientX-o)*(1-S*1.5/M),c+=(f.clientY-c)*(1-S*1.5/M),e.style.transform=`translate(${o}px,${c}px)`)),i.style.transform=`translate(${_}px,${b}px)`;let y=M<9?0:Math.min(1,M/(S*.78));r.x=M?_/Math.min(M,S)*y:0,r.z=M?-b/Math.min(M,S)*y:0;return}if(m.has(f.pointerId)){let _=d(f.clientX,f.clientY);_&&_!==m.get(f.pointerId)&&(m.set(f.pointerId,_),x());return}let v=h.get(f.pointerId);v&&(this.cam.dx+=f.clientX-v[0],this.cam.dy+=f.clientY-v[1],v[0]=f.clientX,v[1]=f.clientY)},g=f=>{f.pointerId===a&&(a=null,r.x=r.z=0,e.classList.remove("on")),m.delete(f.pointerId)&&x(),h.delete(f.pointerId)};this.touchReset=()=>{a=null,r.x=r.z=0,m.clear(),h.clear(),x(),e.classList.remove("on")},t.addEventListener("pointerdown",u,{passive:!1}),addEventListener("pointermove",p,{passive:!0}),addEventListener("pointerup",g),addEventListener("pointercancel",g),t.addEventListener("contextmenu",f=>f.preventDefault()),t.addEventListener("touchstart",f=>{f.target.closest("button:not(.tb)")||f.preventDefault()},{passive:!1})}};var dp={titel:55.3846,wiese:91.4286,wald:88.8889,bucht:81.3559,frost:96,glut:69.5652,sterne:82.7586,boss:48},Ec=class{constructor(t){this.set=t,this.bufs={},this.last={}}init(){if(this.c){this.c.state==="suspended"&&this.c.resume();return}let t=window.AudioContext||window.webkitAudioContext;if(!t)return;try{this.c=new t({latencyHint:"interactive"})}catch{return}let e=this.c,i=(m,x)=>{let l=e.createGain();return l.gain.value=m,l.connect(x),l},s=e.createDynamicsCompressor();s.threshold.value=-8,s.ratio.value=6,s.connect(e.destination),this.out=i(1,s),this.mus=i(this.set.music,this.out),this.sfx=i(this.set.sfx,this.out),this.duckG=i(1,this.mus);let r=e.createDelay(.5);r.delayTime.value=.19;let a=i(.24,r),o=i(.22,this.sfx);r.connect(a),r.connect(o),this.echo=i(1,r);let c=this.nb=e.createBuffer(1,e.sampleRate,e.sampleRate),h=c.getChannelData(0);for(let m=0;m<h.length;m++)h[m]=Math.random()*2-1;this.want&&this.music(this.want)}vol(){this.c&&(this.mus.gain.setTargetAtTime(this.set.music,this.c.currentTime,.05),this.sfx.gain.setTargetAtTime(this.set.sfx,this.c.currentTime,.05))}pause(t){this.c&&(t?this.c.suspend():this.c.resume())}duck(t){this.c&&this.duckG.gain.setTargetAtTime(t?.35:1,this.c.currentTime,.15)}async load(t){if(this.bufs[t])return this.bufs[t];let e=await fetch("./assets/musik/"+t+".m4a");if(!e.ok)throw Error(t);let i=await e.arrayBuffer();return this.bufs[t]=await new Promise((s,r)=>{this.c.decodeAudioData(i,s,r)?.catch?.(r)})}async music(t){if(this.want=t,!this.c||this.cur===t)return;this.cur=t;let e=this.node,i=this.c.currentTime;if(e&&(e.g.gain.setTargetAtTime(0,i,.25),setTimeout(()=>{try{e.s.stop()}catch{}},1400)),this.node=null,!t)return;let s;try{s=await this.load(t)}catch{this.cur===t&&(this.cur=null);return}if(this.cur!==t)return;for(let o in this.bufs)o!==t&&dp[o]&&delete this.bufs[o];let r=this.c.createBufferSource(),a=this.c.createGain();r.buffer=s,r.loop=!0,r.loopStart=.12,r.loopEnd=Math.min(s.duration,.12+dp[t]),a.gain.setValueAtTime(0,this.c.currentTime),a.gain.linearRampToValueAtTime(.9,this.c.currentTime+.5),r.connect(a).connect(this.duckG),r.start(0,.1),this.node={s:r,g:a}}async jingle(t){if(this.c){this.duck(1);try{let e=await this.load(t),i=this.c.createBufferSource();i.buffer=e,i.connect(this.mus),i.start(),i.onended=()=>this.duck(0)}catch{this.duck(0)}}}tone(t,e,i={}){let s=this.c,r=s.currentTime+(i.at||0),a=s.createOscillator(),o=s.createGain();a.type=i.t||"sine",a.frequency.setValueAtTime(t,r),i.to&&a.frequency.exponentialRampToValueAtTime(i.to,r+e*(i.k||1));let c=i.v??.2;o.gain.setValueAtTime(1e-4,r),o.gain.exponentialRampToValueAtTime(c,r+(i.a||.006)),o.gain.exponentialRampToValueAtTime(1e-4,r+e),a.connect(o),o.connect(this.sfx),i.e&&o.connect(this.echo),a.start(r),a.stop(r+e+.02)}noise(t,e={}){let i=this.c,s=i.currentTime+(e.at||0),r=i.createBufferSource(),a=i.createGain(),o=i.createBiquadFilter();r.buffer=this.nb,r.loop=!0,o.type=e.t||"lowpass",o.frequency.setValueAtTime(e.f||900,s),e.to&&o.frequency.exponentialRampToValueAtTime(e.to,s+t),o.Q.value=e.q||.8,a.gain.setValueAtTime(1e-4,s),a.gain.exponentialRampToValueAtTime(e.v??.2,s+(e.a||.008)),a.gain.exponentialRampToValueAtTime(1e-4,s+t),r.connect(o).connect(a).connect(this.sfx),r.start(s,Math.random()*.5),r.stop(s+t+.02)}bell(t,e=.16,i=0,s=.5){this.tone(t,s,{v:e,at:i,e:1}),this.tone(t*2.01,s*.6,{v:e*.4,at:i,t:"triangle"}),this.tone(t*4.02,s*.25,{v:e*.18,at:i})}play(t,e={}){if(!this.c||this.c.state!=="running"||this.set.sfx<=0)return;let i=this.c.currentTime,s={coin:.025,land:.08,shot:.08,crack:.1,pop:.05,ui:.03,step:.1}[t]||.04;if(i-(this.last[t]||-9)<s)return;this.last[t]=i;let r=this,a=(o,c=523.25)=>c*Math.pow(2,o/12);switch(t){case"jump":r.tone(300,.17,{to:640,v:.13,t:"triangle"});break;case"jump2":r.tone(420,.18,{to:980,v:.12,t:"triangle"}),r.tone(840,.12,{to:1500,v:.04,at:.03});break;case"dash":r.noise(.24,{f:700,to:3800,t:"bandpass",v:.3}),r.tone(240,.16,{to:520,v:.07,t:"sawtooth"});break;case"land":r.noise(.09,{f:420,v:.16}),r.tone(130,.08,{to:70,v:.12});break;case"poundStart":r.tone(700,.22,{to:1300,v:.09,t:"triangle"});break;case"pound":r.noise(.32,{f:900,to:90,v:.5}),r.tone(150,.3,{to:42,v:.42});break;case"pulse":r.tone(520,.36,{to:1560,v:.1,e:1}),r.tone(780,.3,{to:2340,v:.05,t:"triangle"}),r.noise(.25,{f:1800,to:6e3,t:"bandpass",v:.06});break;case"coin":{this.cn=i-(this.cT||-9)<.9?Math.min(12,(this.cn||0)+1):0,this.cT=i;let o=[0,2,4,7,9,12,14,16,19,21,24,26,28][this.cn];r.tone(a(o,987),.09,{v:.06,t:"square"}),r.tone(a(o+5,987),.24,{v:.07,t:"triangle",at:.05,e:1});break}case"gem":{let o=[0,2,4,7,12][Math.min(4,(e.n||1)-1)];[0,4,7,12,16].forEach((c,h)=>r.bell(a(c+o),.13,h*.06,.7));break}case"star":[0,4,7,12,7,12,16,19,24].forEach((o,c)=>r.bell(a(o),.13,c*.075,.8));break;case"heal":[0,5,9].forEach((o,c)=>r.bell(a(o,659),.09,c*.07,.35));break;case"cp":[0,7,12].forEach((o,c)=>r.bell(a(o,440),.13,c*.11,.6));break;case"spring":r.tone(170,.4,{to:900,v:.2,t:"triangle"}),r.tone(175,.34,{to:460,v:.07,t:"square"});break;case"cannon":r.noise(.5,{f:2200,to:80,v:.55}),r.tone(190,.45,{to:38,v:.45}),r.tone(300,1,{to:1500,v:.05,at:.1});break;case"switch":r.tone(200,.06,{v:.2,t:"square"}),[0,7].forEach((o,c)=>r.bell(a(o),.13,.05+c*.09));break;case"solved":[0,4,7,11,12,16].forEach((o,c)=>r.bell(a(o,587),.13,c*.08,.9));break;case"wrong":r.tone(220,.2,{to:150,v:.13,t:"square"}),r.tone(160,.3,{to:100,v:.13,t:"square",at:.15});break;case"timeup":[4,0,-3].forEach((o,c)=>r.tone(a(o,330),.2,{v:.12,t:"square",at:c*.14}));break;case"tick":r.tone(e.hi?1500:1100,.04,{v:.08,t:"square"});break;case"open":[0,3,7,10,14,17].forEach((o,c)=>r.bell(a(o,392),.11,c*.09,1.1));break;case"hurt":r.tone(520,.28,{to:130,v:.2,t:"sawtooth"}),r.noise(.15,{f:1500,v:.16});break;case"shield":r.tone(900,.3,{to:300,v:.15,t:"triangle",e:1});break;case"fall":r.tone(760,.6,{to:110,v:.16,t:"triangle"});break;case"out":[0,-2,-5,-9].forEach((o,c)=>r.tone(a(o,440),.22,{v:.13,t:"triangle",at:c*.13}));break;case"back":r.bell(660,.12);break;case"stun":r.tone(1200,.2,{to:700,v:.07,t:"triangle"});break;case"stomp":r.tone(260,.13,{to:90,v:.25});break;case"kill":r.noise(.14,{f:2600,to:400,v:.22}),r.tone(420,.16,{to:900,v:.12,t:"triangle"});break;case"crate":r.noise(.2,{f:1800,to:300,v:.4}),[0,.05,.09].forEach(o=>r.tone(180+Math.random()*120,.06,{v:.16,t:"square",at:o}));break;case"shot":r.tone(500,.12,{to:190,v:.08,t:"square"});break;case"pop":r.tone(700,.07,{to:1600,v:.1});break;case"splat":r.noise(.22,{f:700,to:160,v:.26});break;case"reflect":r.bell(1046,.16);break;case"alert":r.tone(880,.07,{v:.09,t:"square"}),r.tone(1175,.1,{v:.09,t:"square",at:.08});break;case"vanish":r.tone(900,.16,{to:500,v:.035});break;case"appear":r.tone(500,.16,{to:900,v:.035});break;case"crack":r.noise(.12,{f:2400,to:600,v:.13});break;case"boss":r.tone(95,1.1,{to:52,v:.4,t:"sawtooth"}),r.noise(1,{f:300,v:.3});break;case"tele":r.tone(330,.16,{v:.08,t:"square"});break;case"weak":[0,5,12].forEach((o,c)=>r.bell(a(o,494),.13,c*.08));break;case"slam":r.noise(.5,{f:600,to:50,v:.7}),r.tone(120,.5,{to:32,v:.5});break;case"bosshit":r.noise(.3,{f:3e3,to:200,v:.4}),[0,7,12].forEach((o,c)=>r.tone(a(o,330),.25,{v:.14,t:"square",at:c*.06}));break;case"bossdead":for(let o=0;o<8;o++)r.noise(.35,{f:1500-o*120,to:80,v:.4,at:o*.22});[0,4,7,12,16,19,24].forEach((o,c)=>r.bell(a(o),.14,1.8+c*.1,1));break;case"emerge":r.noise(.5,{f:300,to:1400,v:.4});break;case"spawn":r.tone(300,.3,{to:700,v:.1,t:"square"});break;case"ui":r.tone(740,.05,{v:.05,t:"triangle"});break;case"ok":r.tone(620,.06,{v:.08,t:"triangle"}),r.tone(930,.12,{v:.08,t:"triangle",at:.05});break;case"no":r.tone(240,.12,{to:180,v:.1,t:"square"});break;case"buy":[0,4,7,12].forEach((o,c)=>r.bell(a(o,784),.11,c*.06));break;case"medal":[0,7,12,19].forEach((o,c)=>r.bell(a(o,523),.13,c*.1,.9));break}}};var fp=()=>Vs({id:"titel",w:0,puzzle:"none",de:"",en:"",hub:1},n=>{n.disc(7.5).begin(0).deco("muehle",4.6,3.4).turn(28).bridge(6).isl(8,7,{gap:-.3}).turn(-60).plat(3,3,{gap:2,dy:1}).plat(3,3,{gap:2,dy:1}).isl(8,8,{gap:2,dy:1}).ring(2.4,10),n.L.portal={s:5,u:0,v:1.6}});function pp(n){let t=le.filter(o=>o.w===n),e=Vs({id:"karte"+n,w:n,puzzle:"none",de:"",en:"",hub:1},o=>{let c=[0,38,-52,44,-40,50];t.forEach((h,m)=>{if(h.trial)return;m&&(o.turn(c[m]),o.bridge(3.4,{gap:-.35,...n===3?{ice:1}:{}})),m===5?o.disc(4.4,m?{gap:-.35,dy:0}:{}):o.isl(7.4,6.4,m?{gap:-.35}:{})})}),i=e.solids,s=i.filter(o=>o.k!=="bridge").map(o=>o.i),r=i[s[3]],a=r.yaw+1.9;return i.push({k:"plat",i:i.length,x:r.x+Math.sin(a)*7.6,z:r.z+Math.cos(a)*7.6,y:r.y+1.2,w:4,d:4,c:2,h:.5,yaw:0,prev:r.i,path:1}),s.push(i.length-1),e.portal={s:s[5],u:0,v:2.4},e.start={s:s[0],v:0,f:0},e.coins.length=0,{L:e,isles:s,idx:t.map(o=>o.i)}}var ce=(n,t=document)=>t.querySelector(n),qa={en:!1},N=(n,t)=>qa.en?t:n,Pe=n=>String(n).replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),Br=(n,t,e="#2b2358")=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${n}" fill="${t}" stroke="${e}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/></svg>`,mu="M12 2.4l2.9 6 6.6.9-4.8 4.6 1.2 6.6-5.9-3.2-5.9 3.2 1.2-6.6L2.500 9.300l6.600-.9z",pe={star:Br(mu,"#ffd23c"),star0:Br(mu,"#d9d0ee","#a99ad8"),heart:Br("M12 20.500S3 15 3 8.700C3 5.500 5.300 3.500 7.800 3.500c1.900 0 3.400 1 4.200 2.500.8-1.500 2.300-2.500 4.200-2.500C18.700 3.500 21 5.500 21 8.700c0 6.300-9 11.800-9 11.800z","#ff4f79"),gem:n=>Br("M12 2l6 6.500L12 22 6 8.500z",n),coin:Br("M12 2.500l2.700 6.800 6.800 2.700-6.800 2.700L12 21.500l-2.700-6.800L2.500 12l6.800-2.700z","#ffc93c"),clock:Br("M12 3a9 9 0 110 18 9 9 0 010-18zM12 7v5l3.500 2","#fff"),pause:'<svg viewBox="0 0 24 24" width="1.4em"><path d="M7 5h3.500v14H7zM13.500 5H17v14h-3.500z" fill="#fff"/></svg>',back:'<svg viewBox="0 0 24 24" width="1.5em"><path d="M15 4l-8 8 8 8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>',next:'<svg viewBox="0 0 24 24" width="1.5em"><path d="M9 4l8 8-8 8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>',lock:'<svg viewBox="0 0 24 24" width="1.3em"><path d="M7 10V8a5 5 0 0110 0v2" fill="none" stroke="currentColor" stroke-width="2.6"/><rect x="5" y="10" width="14" height="10" rx="3" fill="currentColor"/></svg>',arrow:'<svg viewBox="0 0 24 24" width="1.25em" style="vertical-align:-.25em"><path d="M12 3l7 16-7-4-7 4z" fill="#ff5f8a" stroke="#2b2358" stroke-width="1.6" stroke-linejoin="round"/></svg>',jump:'<svg viewBox="0 0 24 24"><path d="M5 13l7-7 7 7M5 19l7-7 7 7" fill="none" stroke="#fff" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"/></svg>',act:`<svg viewBox="0 0 24 24"><path d="${mu}" fill="#fff"/></svg>`,dash:'<svg viewBox="0 0 24 24"><path d="M4 7l6 5-6 5M12 7l6 5-6 5" fill="none" stroke="#fff" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"/></svg>',medal:n=>`<svg class="md" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 2h4l1 5H9zM17 2h-4l-1 5h3z" fill="#ff5f8a" stroke="#2b2358" stroke-width=".9"/><circle cx="12" cy="14" r="7.500" fill="${["#d9d0ee","#e08a4c","#d3dcec","#ffcb3a"][n]}" stroke="#2b2358" stroke-width="1.100"/><circle cx="12" cy="14" r="5.600" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width=".9"/><path d="M12 9.800l1.300 2.700 3 .4-2.200 2.100.6 3-2.700-1.500L9.300 18l.6-3-2.200-2.100 3-.4z" fill="#fff"/></svg>`},Ws=n=>{if(!n)return"\u2013";let t=Math.floor(n/60),e=n-t*60;return t+":"+e.toFixed(1).padStart(4,"0")};function mp(n,t){addEventListener("keydown",e=>{let i=n.querySelector(".nav");if(!i||e.defaultPrevented)return;let s=e.key;if(s==="Escape"||s==="GoBack"||s==="BrowserBack"||s==="Backspace"&&e.target.tagName!=="INPUT"){let d=i.querySelector("[data-back]");d&&(e.preventDefault(),d.click());return}let r={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[s];if(!r){(s==="Enter"||s==="OK")&&!i.contains(document.activeElement)&&(i.querySelector("[autofocus],.p,button")?.focus(),e.preventDefault());return}let a=document.activeElement;if(a?.type==="range"&&r[0])return;let o=[...i.querySelectorAll("button:not([disabled]),input,a[href],summary,select")].filter(d=>d.getClientRects().length);if(!i.contains(a)||a===document.body){(i.querySelector("[autofocus]")||i.querySelector(".p")||o[0])?.focus(),e.preventDefault();return}let c=a.getBoundingClientRect(),h=c.left+c.width/2,m=c.top+c.height/2,x=null,l=1e9;for(let d of o){if(d===a)continue;let u=d.getBoundingClientRect(),p=Math.max(u.left,Math.min(h,u.right)),g=Math.max(u.top,Math.min(m,u.bottom)),f=r[0]?u.left+u.width/2-h:p-h,v=r[1]?u.top+u.height/2-m:g-m,_=f*r[0]+v*r[1],b=Math.abs(f*r[1])+Math.abs(v*r[0]);if(_<4)continue;let M=_+b*2.4;M<l&&(l=M,x=d)}e.preventDefault(),x&&(x.focus({preventScroll:!0}),x.scrollIntoView({block:"nearest",behavior:"smooth"}),t.snd("ui"))})}var Xv=n=>String(n||"").replace(/[\u0000-\u001f<>&"']/g,"").trim().slice(0,18)||N("Jemand","Someone");function $v(n){let t=document.createElement("canvas"),e=t.getContext("2d"),i="700 44px Fredoka, system-ui, sans-serif";e.font=i,t.width=Math.ceil(e.measureText(n).width)+44,t.height=68,e.font=i,e.fillStyle="#2b2358e0",e.beginPath(),e.roundRect(2,2,t.width-4,64,32),e.fill(),e.fillStyle="#fff",e.textBaseline="middle",e.fillText(n,22,36);let s=new Ps(t);s.colorSpace=He;let r=new Cs(new ns({map:s,depthWrite:!1,transparent:!0,toneMapped:!1}));return r.scale.set(t.width/68*.42,.42,1),r}function gp(n){let t=[],e=null,i=()=>n.world(),s=()=>n.view(),r=()=>{let p=i();return p?p.lead&&!p.lead.out?p.lead:p.alive[0]:null},a=["#ffffff","#ffe27a","#ffc12e"],o=["#ff6a88","#ffd23f","#5ee36c","#4fb7ff","#c77dff"],c=(p,g=26,f=6)=>{let v=r();s().fx.burst(g,{x:v.x,y:v.y+.8,z:v.z,c:p,sh:2,s:.32,l:.9},f,3)},h=(p,g,f=1)=>{let v=i(),_=r(),b=_.on&&_.on.i!==void 0&&!_.on.crate&&!_.on.path?_.on:v.solids[_.lastS??-1];if(!b||b.w*b.d<20||v.foes.filter(S=>!S.dead).length>40)return!1;let M=0;for(let S=0;S<40&&M<f;S++){let y=Math.random()*6.28,w=2.6+Math.random()*3,C=_.x+Math.sin(y)*w,A=_.z+Math.cos(y)*w;if(Li(b,C,A).d>-1.1||v.springs.some(J=>Math.hypot(J.x-C,J.z-A)<1.2))continue;let P=ii(b,1,0),L=ii(b,0,1),I=C-b.x,k=A-b.z,z=Ur({s:b.i,type:p,u:I*(P[0]-b.x)+k*(P[1]-b.z),v:I*(L[0]-b.x)+k*(L[1]-b.z),x:C,y:bi(b,C,A),z:A},v);z.tm=1.2,v.foes.push(z);let V=s().foe(z),O=$v(g);O.position.y=z.h+.55,V.g.add(O),s().fx.burst(18,{x:C,y:z.y+.5,z:A,c:["#ffffff","#c9b8ff"],sh:1,s:.5,l:.6},3,1),M++}return M>0},m=(p,g,f,v)=>{let _=t.find(b=>b.key===p);return _?(_.left=g,!0):(f(),t.push({key:p,left:g,off:v,w:i()}),!0)},x={funken:()=>{let p=i();return p.coinN+=10,c(a),n.snd.play("coin"),[N("schenkt dir 10 Funken!","gives you 10 sparks!")]},regen:()=>{let p=i();p.coinN+=50;for(let g=0;g<6;g++)setTimeout(()=>s()&&r()&&c(a,30,8),g*130);return n.snd.play("star"),[N("l\xE4sst 50 Funken regnen!","makes it rain 50 sparks!")]},herz:()=>{let p=i(),g=r();return g.hearts>=3?!1:(p.heal(g),c(["#ff6a88","#ffffff"]),[N("schenkt dir ein Herz!","gives you a heart!")])},schild:()=>{let p=r();return p.shield?!1:(p.shield=1,c("#ffc56b"),n.snd.play("heal"),[N("legt einen Schild um dich!","puts a shield around you!"),N("Der n\xE4chste Treffer prallt ab.","The next hit bounces off.")])},puls:()=>{let p=i(),g=r();return p.pulse(g,7),[N("z\xFCndet einen Riesenpuls!","fires a giant pulse!"),N("Alle Gegner in der N\xE4he sind bet\xE4ubt.","All foes nearby are stunned.")]},hopsa:p=>h("hopsa",p)&&[N("h\xFCpft als Hopsa ins Level!","hops in as a Hopsa!"),N("Spring drauf!","Jump on it!")],flatter:p=>h("flatter",p)&&[N("flattert dir um die Ohren!","flutters around your ears!")],rollo:p=>h("rollo",p)&&[N("rollt als Rollo an!","rolls in as a Rollo!"),N("Achtung, der nimmt Anlauf.","Careful, it charges.")],bande:p=>h("hopsa",p,5)&&[N("schickt eine ganze Bande!","sends a whole gang!"),N("F\xFCnf auf einmal.","Five at once.")],sprung:()=>{let p=r();return p.on?(p.launch(16),c("#ff8ad0"),n.snd.play("spring"),[N("katapultiert dich in die Luft!","launches you into the air!")]):!1},wind:()=>{let p=r(),g=Math.random()*6.28;return p.vx+=Math.sin(g)*9,p.vz+=Math.cos(g)*9,p.on&&p.launch(4),c("#dff4ff",40,9),n.snd.play("dash"),[N("pustet dich um!","blows you over!")]},zeitlupe:()=>m("slow",6,()=>n.slow(.45),()=>n.slow(1))&&[N("bremst die Zeit!","slows down time!")],nacht:()=>{if(i().L.dark)return!1;let p=Vt.uExp.value;return m("nacht",12,()=>{Vt.uExp.value=p*.3,Vt.uLamp.value.w=1.15,d(!0)},g=>{g||(Vt.uExp.value=p,Vt.uLamp.value.w=0),d(!1)})&&[N("macht das Licht aus!","turns off the light!"),N("Dein Stern leuchtet dir den Weg.","Your star lights the way.")]},riese:()=>m("riese",14,()=>{for(let p of s().actors)p.big=1.9},()=>{for(let p of s()?.actors||[])p.big=1})&&[N("macht dich riesig!","makes you huge!")],feuerwerk:()=>{for(let p=0;p<9;p++)setTimeout(()=>{let g=s(),f=g&&i()?.players&&r();f&&(g.fx.burst(44,{x:f.x+(Math.random()-.5)*12,y:f.y+4+Math.random()*4,z:f.z+(Math.random()-.5)*12,c:o[p%5],sh:2,s:.4,l:1.2},8,1),n.snd.play("kill"))},p*220);return[N("z\xFCndet ein Feuerwerk!","sets off fireworks!")]}},l=null;function d(p){l||(l=document.createElement("div"),l.style.cssText="position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at 50% 58%,transparent 14%,#07051ecc 60%);opacity:0;transition:opacity .6s;z-index:1",document.getElementById("c").after(l)),l.style.opacity=p?1:0}function u(p,g,f,v,_){e||(e=document.createElement("div"),e.id="live",document.getElementById("app").append(e));let b=document.createElement("div"),M=/^https:\/\//.test(_?.pic||"")?_.pic:"";if(b.innerHTML=`<span class="av">${Pe(g[0].toUpperCase())}<i>${p}</i></span><p><b>${Pe(g)}</b> ${Pe(f)}${v?`<small>${Pe(v)}</small>`:""}</p>`,M){let S=new Image;S.referrerPolicy="no-referrer",S.alt="",S.onload=()=>b.firstChild.prepend(S),S.src=M}for(e.append(b);e.children.length>3;)e.firstChild.remove();setTimeout(()=>b.remove(),4600)}return{run(p,g,f,v){if(!n.playing()||!r()||r().fly||!x[p])return!1;let _=Xv(f),b=x[p](_);return b?(u(g,_,b[0],b[1],v),!0):!1},step(p){for(let g=t.length-1;g>=0;g--){let f=t[g];(f.w!==i()||(f.left-=p)<=0)&&(t.splice(g,1),f.off(f.w!==i()))}}}}var st=new Mc,$t=st.d.set,vp=()=>{qa.en=($t.lang||((navigator.language||"de").startsWith("de")?"de":"en"))==="en",document.documentElement.lang=qa.en?"en":"de"};vp();var Xe=new Tc($t),ee=new Ec($t),bu=ce("#app"),de={r:null},xp=new URLSearchParams(location.search),ye="load",tt=null,Wt=null,Xt=null,dn=null,Xs=null,Rn=0,$a=1,un=0,Ya=null,Zn=null,Rc=0,Ke=null,$i=!1,ys=2,Ht=null,_p=0,bp=matchMedia("(pointer:none)").matches||/\b(TV|SmartTV|Tizen|Web0S|AFT)\b/i.test(navigator.userAgent),Zs=matchMedia("(pointer:coarse)").matches&&!bp,Jn=document.createElement("div");Jn.id="ui";bu.append(Jn);var Yv={snd:n=>{ee.init(),ee.play(n)}};mp(Jn,Yv);var Mu=window.FUNKELFALL={get w(){return tt},get v(){return Wt},get mode(){return ye},get L(){return Xt},save:st,play:(n,t)=>Cn(n,t),input:Xe,snd:ee,tick:n=>Lp(n),R:de,toast:(...n)=>Gr(...n)},Zv=Mu.live=gp({world:()=>tt,view:()=>Wt,playing:()=>ye==="play"&&!$i&&!un&&!Ke?.won,slow:n=>{$a=n},snd:ee});function ai(n,t="",e={}){if(Jn.innerHTML="",!n)return null;let i=document.createElement("section");i.className="scr nav menu "+t,i.innerHTML=n,Jn.append(i);let s=!0;return i.addEventListener("click",r=>{let a=r.target.closest("[data-a]");!a||a.disabled||(ee.init(),ee.play(a.dataset.a==="back"?"ui":"ok"),e[a.dataset.a]?.(a.dataset.v,a,r))}),(!Zs||document.documentElement.classList.contains("eg-pad"))&&setTimeout(()=>{i.isConnected&&!i.contains(document.activeElement)&&(i.querySelector("[autofocus]")||i.querySelector(".p")||i.querySelector("button"))?.focus({preventScroll:!0})},30),i}var _s=(n="back")=>`<button class="b ic s" data-a="${n}" data-back aria-label="${N("Zur\xFCck","Back")}">${pe.back}</button>`;function Gr(n,t,e){let i=document.createElement("div");i.innerHTML=`<span class="e">${n}</span><span>${Pe(t)}${e?`<small>${Pe(e)}</small>`:""}</span>`,ce("#toast").append(i),setTimeout(()=>i.remove(),4200)}var ri=n=>{let t=ce("#fade");return t.classList.add("on"),new Promise(e=>setTimeout(async()=>{try{await n()}catch(i){console.error(i)}requestAnimationFrame(()=>requestAnimationFrame(()=>{t.classList.remove("on"),e()}))},430))},$s=()=>$t.q==="auto"?ys:{low:0,mid:1,high:2}[$t.q];function Lc(){Wt&&(Wt.dispose(),Wt=null),tt=null}function Su(n,t={}){return Lc(),tt=n,Wt=new Ba(de.r.R,tt,{q:$s(),follow:$t.follow?1:0,shake:$t.shake?1:0,skins:tt.players.map(e=>st.d.skins[e.hero.id]||0),...t}),de.r.set($s()),Wt.resize(de.r.w,de.r.h),Wt}var vs=-1,Yn=null;function Dc(){if(Wt?.kind==="title")return;Su(new Or(fp(),ni.map(t=>t.id),{god:!0}),{}),Wt.kind="title";let n=[[1.05,.1],[-.75,-.55],[2.6,-.5],[-2.4,.15]];tt.players.forEach((t,e)=>{t.shield=0,t.x=n[e][0]*(de.r.w<de.r.h?.62:1),t.z=n[e][1]-1.6,t.y=0,t.face=Math.PI+(e%2?.2:-.15),t.on=tt.solids[0]}),Wt.actors.forEach((t,e)=>t.f=tt.players[e].face),Yn={x:0,y:2.6,z:-10,tx:0,ty:2.1,tz:0},Wt.camFn=(t,e,i)=>{let s=i.t,r=de.r.w<de.r.h,a;if(vs>=0){let c=tt.players[vs];a=r?[c.x+.2,.9,c.z-4.6,c.x,.05,c.z]:[c.x-1,1.2,c.z-4.3,c.x-1.25,.72,c.z]}else a=r?[Math.sin(s*.15)*.5,1.5,-9.6,.05,-.55,0]:[Math.sin(s*.13)*1.3+.6,1.7,-9.4,-.9+0,1.75,0];let o=1-Math.exp(-e*3);["x","y","z","tx","ty","tz"].forEach((c,h)=>Yn[c]+=(a[h]-Yn[c])*o),t.position.set(Yn.x,Yn.y,Yn.z),t.lookAt(Yn.tx,Yn.ty,Yn.tz)}}function Yi(){ye="title",vs=-1,Nc(!1),ee.music("titel"),Dc();let n=st.next(),t=le[n],e=bc(),i=st.d.day.best[e];ai(`<img class="logo" src="./assets/logo.webp" width="1200" height="560" alt="FUNKELFALL">
  <div class="menu"><button class="b p" data-a="go" autofocus>\u25B6 ${st.done?N("Weiter","Continue"):N("Spielen","Play")}</button>${st.done?`<button class="b" data-a="map">\u{1F5FA}\uFE0F ${N("Weltkarte","World map")}</button>`:""}
  <button class="b" data-a="team">\u{1F465} ${N("Zusammen spielen","Play together")}</button><button class="b" data-a="day">\u{1F4C5} ${N("Tagesinsel","Daily island")}${i?" \u2713":""}</button><button class="b" data-a="hero">\u{1F3A8} ${N("Figuren","Heroes")}</button></div>
  <div class="foot"><button class="b s" data-a="set">\u2699\uFE0F ${N("Einstellungen","Settings")}</button><button class="b s" data-a="ach">\u{1F3C6} ${N("Erfolge","Awards")}</button><button class="b s" data-a="more">\u2728 ${N("Extras","Extras")}</button></div>`,"title",{go:()=>{if(!st.d.seen.intro)return Sp(()=>ri(()=>Cn(0)));if(!st.done)return ri(()=>Cn(0));ri(()=>Ys(t.w,n))},map:()=>ri(()=>Ys(le[st.d.last]?.w||0,st.d.last)),team:l_,day:d_,hero:()=>u_(Yi),set:()=>Pc(Yi),ach:()=>f_(Yi),more:Cp}),dn=Xs=null,st.importedN&&(Gr("\u{1F31F}",N("Willkommen zur\xFCck!","Welcome back!"),N(`Dein KIKO-Spielstand ist da: ${st.importedN} Level \xFCbernommen.`,`Your KIKO save is here: ${st.importedN} levels imported.`)),st.importedN=0)}function Mp(n,t){let e=0,i=[-1,0,1,3,-1,2],s=()=>{if(e>=n.length)return vs=-1,t();vs=i[e%i.length],ai(`<div class="col" style="align-items:center"><div class="tx">${n[e]}</div><div class="row"><button class="b p" data-a="n" autofocus>${e<n.length-1?N("Weiter","Next"):N("Los geht\u2019s!","Let\u2019s go!")}</button>${e<n.length-1?`<button class="b s" data-a="x" data-back>${N("\xDCberspringen","Skip")}</button>`:""}</div></div>`,"story",{n:()=>{e++,s()},x:()=>{e=n.length,s()}})};s()}var Sp=n=>{Nc(!1),Dc(),Mp([N("Einst hielt der Himmelskristall alle Inseln am Himmel fest.","Once, the sky crystal held every island up in the sky."),N("Doch in einer Nacht zerbrach er. Tausend Funken fielen herab, und seitdem treiben die Inseln auseinander.","But one night it shattered. A thousand sparks fell, and the islands have been drifting apart ever since."),N("Mira hat es gesehen: Nox, ein dunkler Stern, h\xE4lt das Herz des Kristalls gefangen.","Mira saw it: Nox, a dark star, holds the heart of the crystal captive."),N("Kiko, Mira, Boro und Lumi brechen auf. Sammle die Splitter, \xF6ffne die Portale und bring das Funkeln zur\xFCck!","Kiko, Mira, Boro and Lumi set off. Collect the shards, open the portals and bring the sparkle back!")],()=>{st.d.seen.intro=1,st.write(),n()})},Jv=()=>{Lc(),Dc(),ye="title",ee.music("titel"),Mp([N("Nox\u2019 Schatten zerf\xE4llt. Darunter leuchtet ein kleiner, m\xFCder Stern.","Nox\u2019s shadow crumbles. Beneath it glows a small, tired star."),N("Er wollte das Funkeln nur nicht mehr allein ansehen.","It just did not want to watch the sparkle alone anymore."),N("Der Himmelskristall ist wieder ganz, und die Inseln finden zueinander.","The sky crystal is whole again, and the islands find each other."),N(`FUNKELFALL<br><small>Danke f\xFCrs Spielen! ${st.total} von 126 Sternen gesammelt.</small>`,`FUNKELFALL<br><small>Thank you for playing! ${st.total} of 126 stars collected.</small>`)],()=>ri(()=>Ys(5,le.length-2)))};function Ys(n,t){ye="map",Nc(!1),ee.music("titel");let e=pp(n);Su(new Or(e.L,Xs||[st.d.hero],{god:!0})),Wt.kind="map",tt.players.forEach(a=>a.shield=0),Ht={...e,W:n,sel:Math.max(0,e.idx.indexOf(t)),at:0,yaw:tt.solids[0].yaw+.25},st.open(e.idx[Ht.sel])||(Ht.sel=Math.max(0,e.idx.findLastIndex(a=>st.open(a)&&!le[a].trial))),Ht.at=Ht.sel;let i=tt.solids[e.isles[Ht.at]];tt.players.forEach((a,o)=>{a.x=i.x+o*.9,a.z=i.z,a.y=i.y,a.on=i,a.face=i.yaw+Math.PI});let s={x:i.x,y:i.y,z:i.z},r=tt.solids[0].yaw+.25;Wt.camFn=(a,o)=>{let c=tt.players[0],h=1-Math.exp(-o*4),m=de.r.w<de.r.h;s.x+=(c.x-s.x)*h,s.y+=(c.y-s.y)*h,s.z+=(c.z-s.z)*h;let x=m?21:17,l=.62;a.position.set(s.x-Math.sin(r)*Math.cos(l)*x,s.y+Math.sin(l)*x,s.z-Math.cos(r)*Math.cos(l)*x);let d=m?1:1.8;a.lookAt(s.x+Math.sin(r)*-d,s.y,s.z+Math.cos(r)*-d),Ht.yaw=r},Kv()}function Kv(){let n=Ht.W,t=le.filter(i=>i.w===n).reduce((i,s)=>i+st.stars(s.id),0),e=Ht.idx.map((i,s)=>{let r=le[i],a=st.open(i),o=st.d.lv[r.id]?.n;return`<button class="node ${r.boss||r.puzzle==="boss"?"boss":r.trial?"tr":""} ${a?o?"done":"":"lock"}" data-a="node" data-v="${s}" data-k="${s}" aria-label="${Pe(N(r.de,r.en))}">${a?r.puzzle==="boss"?"\u{1F451}":r.trial?"\u2605":s+1:pe.lock}${o?`<em>${"\u2605".repeat(st.stars(r.id))||"\u2713"}</em>`:""}</button>`}).join("");ai(`${e}<div class="hd">${_s()}<span class="pill">${pe.star}${st.total}</span><span class="pill">${pe.coin}${st.d.coins}</span></div>
  <div class="hd" style="margin-top:.5em"><button class="b ic s" data-a="w" data-v="-1" ${n?"":"disabled"} aria-label="${N("Vorige Welt","Previous world")}">${pe.back}</button><div class="wn">${N(ms[n].de,ms[n].en)}<small>${t}/21 \u2605</small></div><button class="b ic s" data-a="w" data-v="1" ${n<5&&st.worldOpen(n+1)?"":"disabled"} aria-label="${N("N\xE4chste Welt","Next world")}">${n<5&&!st.worldOpen(n+1)?pe.lock:pe.next}</button></div><div class="lvc" id="lvc"></div>`,"map",{back:()=>ri(()=>{Yi()}),w:i=>ri(()=>{let s=Ht.W+ +i,r=le.filter(a=>a.w===s&&!a.trial);Ys(s,(i>0?r[0]:r[r.length-1]).i)}),node:i=>jv(+i),go:()=>{let i=Ht.idx[Ht.sel];st.open(i)&&ri(()=>Cn(i,dn))}}),wp(),Ht.at!==void 0&&requestAnimationFrame(()=>ce(".lvc .go")?.focus({preventScroll:!0}))}function wp(){let n=Ht.idx[Ht.sel],t=le[n],e=st.d.lv[t.id],i=st.open(n),s=st.stars(t.id);document.querySelectorAll(".node").forEach(r=>r.classList.toggle("sel",+r.dataset.k===Ht.sel)),ce("#lvc").innerHTML=`<h3>${Pe(N(t.de,t.en))}</h3><button class="b p go" data-a="go" ${i?"":"disabled"} autofocus>${i?"\u25B6 "+N("Los!","Go!"):pe.lock}</button><p>${i?Pe(N(t.tde,t.ten)):t.trial?N(`\xD6ffnet sich mit ${wc[t.w]} Sternen. Du hast ${st.total}.`,`Opens with ${wc[t.w]} stars. You have ${st.total}.`):N("Schaffe zuerst das Level davor.","Finish the level before it first.")}</p><div class="mt"><span>${[0,1,2].map(r=>r<s?pe.star:pe.star0).join("")}</span>${e?.m?`<span>${["","\u{1F949} Bronze","\u{1F948} "+N("Silber","Silver"),"\u{1F947} Gold"][e.m]}</span>`:""}${e?.t?`<span>\u23F1 ${Ws(e.t)}</span>`:""}${t.par?`<span>${N("Soll","Par")} ${Ws(t.par)}</span>`:""}</div>`}function jv(n){if(n===Ht.sel&&Ht.at===n&&st.open(Ht.idx[n])&&Ht.tapped===n)return ri(()=>Cn(Ht.idx[n],dn));Ht.tapped=n,Ht.sel=n,wp(),st.open(Ht.idx[n])?Ht.go=1:ee.play("no")}function Qv(n){if(!Ht||!tt)return;let t=tt.players[0],e=Ht.isles,i=null;if(Ht.at!==Ht.sel&&st.open(Ht.idx[Ht.sel])){let s=p=>p===6?3:p,r;Ht.at===6?r=3:Ht.sel===6&&Ht.at===3?r=6:r=Ht.at+Math.sign(s(Ht.sel)-Ht.at);let a=tt.solids[e[r]];i=a;let o=a.x-t.x,c=a.z-t.z,h=Math.hypot(o,c),m=9;h<m*n+.05?Ht.at=r:(t.x+=o/h*m*n,t.z+=c/h*m*n,t.face=Math.atan2(o,c)),t.speed=7;let x=Ht.at===6||r===6&&Ht.at===3,l=tt.solids[e[Ht.at]],d=Math.hypot(a.x-l.x,a.z-l.z)||1,u=oe(1-h/d,0,1);t.y=l.y+(a.y-l.y)*u+(x?Math.sin(u*Math.PI)*2.2:0),t.on=x&&u>.05&&u<.95?null:a,t.vy=x?Math.cos(u*Math.PI)*6:0}else t.speed=0,t.vy=0,t.on=tt.solids[e[Ht.at]],t.face+=pi(Ht.yaw+Math.PI,t.face)*Math.min(1,n*7);tt.players.slice(1).forEach((s,r)=>{let a=tt.players[r],o=a.x-s.x,c=a.z-s.z,h=Math.hypot(o,c);if(h>1.05){let m=Math.min(h-1.05,11*n);s.x+=o/h*m,s.z+=c/h*m,s.face=Math.atan2(o,c),s.speed=6}else s.speed=0,s.face+=pi(Ht.yaw+Math.PI,s.face)*Math.min(1,n*7);s.y=a.y,s.on=a.on}),tt.t+=n}var Ac=new B;function t_(){ye!=="map"||!Ht||!Wt||document.querySelectorAll(".node").forEach(n=>{let t=tt.solids[Ht.isles[+n.dataset.k]];Ac.set(t.x-Math.sin(Ht.yaw)*(t.d/2+.3),t.y-.35,t.z-Math.cos(Ht.yaw)*(t.d/2+.3)).project(Wt.cam);let e=(Ac.x*.5+.5)*de.r.w,i=(-Ac.y*.5+.5)*de.r.h;n.style.translate=`${e.toFixed(1)}px ${i.toFixed(1)}px`,n.style.visibility=Ac.z<1&&e>10&&e<de.r.w-10&&i>de.r.h*.16&&i<de.r.h*.84?"":"hidden"})}var mi=(n,t)=>({Space:N("Leertaste","Space"),ShiftLeft:"Shift",ShiftRight:"Shift",ControlLeft:"Strg",Enter:"Enter"})[n]||n.replace(/^Key|^Digit/,"").replace("Arrow","")||t;function Tp(n){let t=document.documentElement.classList.contains("eg-pad"),e=Zs&&!t?null:t?["A","X","B"]:[mi($t.keys.jump),mi($t.keys.act),mi($t.keys.dash)],i=[[/SPRINGEN|SPRUNG|JUMP/g,0],[/AKTION|ACTION/g,1],[/SPRINT|DASH/g,2]],s=Pe(n);return i.forEach(([r,a])=>{s=s.replace(r,o=>e?`<b>${o}</b> <kbd>${e[a]}</kbd>`:`<b>${o}</b>`)}),s}function Cn(n,t,e={}){Xt=typeof n=="object"?n:cp(n);let i=t?.length>1?Xs:[st.d.hero];dn=t?.length>1?t:null,ye="play",$i=!1,Xe.mute=!0,un=0,Rn=0,$a=1,_p=0,Su(new Or(Xt,i,{god:$t.help})),Wt.kind="play",Wt.introT=e.quick?0:2.6,Ke={i:typeof n=="number"?n:-1,L:Xt,falls:0,jumps:0},Ke.i>=0&&(st.d.last=Ke.i,st.write()),ai(""),Nc(!0),ee.music(ms[Xt.w].id==="bucht"?"bucht":["wiese","wald","bucht","frost","glut","sterne"][Xt.w]),Ya=[],Rc=0;let s=i.length<2&&st.ghost(Xt.id);if(Zn=null,s&&s.length>20){let r=new Fr(ni[s[0]]?.id||"kiko",qi[0],!0);r.m.material.transparent=!0,r.m.material.opacity=.32,r.m.material.depthWrite=!1,r.m.castShadow=!1,Wt.scene.add(r.g),Zn={a:r,d:s,p:{x:0,y:0,z:0,vy:0,face:0,on:1,speed:0,airJ:1,inv:0,dash:0}}}hn(N(Xt.de,Xt.en),Xt.day?Xt.day.split("-").reverse().join("."):N(ms[Xt.w].de,ms[Xt.w].en),2.6),xu=-1,qs={},wu=Xt.tde?4.5:0,Ep=N(Xt.tde||"F\xFCnf Kristalle, drei Sterne, f\xFCr alle dieselbe Strecke.",Xt.ten||"Five crystals, three stars, the same course for everyone.")}var xu=-1,qs={},wu=0,Ep="",Xa=ce("#hud");function Nc(n){if(Xa.hidden=!n,ce("#touch").hidden=!(n&&Zs),n){let t=tt.players.length;Xa.innerHTML=`<div class="tl">${tt.players.map((e,i)=>`<span class="pill" data-p="${i}">${t>1?`<span class="who" style="background:${e.hero.color}"></span>`:""}<span class="hh" style="display:inline-flex"></span></span>`).join("")}<span class="pill gems">${Gs.map(e=>`<span class="off">${pe.gem(e)}</span>`).join("")}</span><span class="pill strs">${'<span class="off">'+pe.star+"</span>"}${'<span class="off">'+pe.star+"</span>"}${'<span class="off">'+pe.star+"</span>"}</span></div><div class="tr"><span class="pill">${pe.coin}<b id="cn">0</b></span><span class="pill">${pe.clock}<b id="tm">0:00</b></span><button class="pb" id="pz" aria-label="Pause">${pe.pause}</button></div><div id="goal"></div><div id="boss" hidden></div><div id="clock" hidden></div><div id="big"></div><div id="note" role="status"></div>`,ce("#pz").onclick=e=>{e.preventDefault(),Za()}}}function hn(n,t,e=2.2){let i=ce("#big");i&&(i.classList.remove("on"),i.innerHTML=Pe(n)+(t?`<small>${Pe(t)}</small>`:""),i.style.setProperty("--d",e+"s"),i.style.setProperty("--n",Math.max(12,n.length)),i.offsetWidth,i.classList.add("on"))}var Hr=(n,t,e)=>qs[n]===e?!1:(qs[n]=e,t.innerHTML=e,!0);function e_(){let n=ce("#goal");if(!n)return;let t=tt.lead||tt.players[0],e=null,i="",s=Xt.route,r=l=>{let d=l.s;for(;tt.solids[d].path&&tt.solids[d].prev>=0;)d=tt.solids[d].prev;return s.indexOf(d)},a=tt.gems.filter(l=>!l.got).sort((l,d)=>r(l)-r(d)),o=tt.sw.filter(l=>!l.on).sort((l,d)=>Xt.puzzle==="sequence"?l.n-d.n:r(l)-r(d)),c=tt.boss&&!tt.boss.dead;a.length?(e=a[0],o.length&&Xt.puzzle!=="timed"&&r(o[0])<r(e)&&(e=o[0]),i=N("Kristalle","Crystals")+` ${tt.count}/${tt.gems.length}`,Xt.puzzle==="timed"&&!tt.solved&&tt.solids[e.s].need&&(e=tt.sw[0],i=N("Stell die Uhr!","Start the clock!"))):c?(e=tt.boss,i=tt.boss.mode==="sleep"?N("Auf in die Arena!","Into the arena!"):tt.boss.id==="frorr"?N("Schneeball zur\xFCckpulsen: AKTION","Pulse the snowball back: ACTION"):tt.boss.weak?N("Jetzt drauf!","Hit it now!"):N("Ausweichen!","Dodge!")):tt.puzzleDone()?(e=tt.portal,i=N("Das Portal ist offen!","The portal is open!")):(e=o[0]||tt.sw[0],i={bridge:N("Finde den Schalter","Find the switch"),key:N("Finde den Schl\xFCssel","Find the key"),dual:N("Finde die Schalter","Find the switches"),sequence:N("Lichtsteine in Reihenfolge","Lightstones in order"),beacons:N("Mit dem Puls entz\xFCnden","Light them with your pulse"),plates:N("Auf den Platten stehen","Stand on the plates"),timed:N("Stell die Uhr!","Start the clock!")}[Xt.puzzle]||"",tt.sw.length>1&&(i+=` ${tt.sw.filter(l=>l.on).length}/${tt.sw.length}`));let h=e?Math.atan2(e.x-t.x,e.z-t.z)-Wt.camYaw:0,m=wu>0?Pe(Ep):`<span class="ar">${pe.arrow}</span> ${Tp(i)}`;Hr("goal",n,m);let x=n.querySelector(".ar");x&&(x.style.cssText=`display:inline-block;transform:rotate(${(-h*57.3).toFixed(0)}deg)`)}function i_(n){tt.players.forEach((o,c)=>{let h=Xa.querySelector(`[data-p="${c}"] .hh`);if(Hr("h"+c,h,o.out?`<b>${Math.ceil(o.out)}</b>`:$t.help?pe.heart+"\u221E":[1,2,3].map(m=>`<span class="${m<=o.hearts?"":"off"}">${pe.heart}</span>`).join("")+(o.shield?"\u{1F6E1}\uFE0F":""))&&n){let m=h.parentElement;m.classList.remove("hit"),m.offsetWidth,m.classList.add("hit")}}),qs.g!==tt.count&&(qs.g=tt.count,[...Xa.querySelectorAll(".gems span")].forEach((o,c)=>{tt.gems[c]?.got&&o.className==="off"&&(o.className="pop")})),qs.s!==tt.starN&&(qs.s=tt.starN,[...Xa.querySelectorAll(".strs span")].forEach((o,c)=>{tt.stars[c]?.got&&o.className==="off"&&(o.className="pop")})),Hr("c",ce("#cn"),String(tt.coinN)),Hr("t",ce("#tm"),`${Math.floor(tt.time/60)}:${String(Math.floor(tt.time%60)).padStart(2,"0")}`),wu-=n,e_();let t=tt.boss,e=ce("#boss");if(t){let o=t.mode!=="sleep"&&!t.dead;e.hidden=!o,o&&Hr("b",e,`${Pe(N(t.name,t.en))}<i>${Array.from({length:t.max},(c,h)=>`<b class="${h<t.hp?"on":""}"></b>`).join("")}</i>`)}let i=ce("#clock"),s=tt.till?tt.till-tt.t:0;Xt.puzzle==="timed"&&(i.hidden=!(s>0),s>0&&Hr("k",i,String(Math.ceil(s)))&&(i.classList.toggle("low",s<6),ee.play("tick",{hi:s<6})));let r=tt.lead||tt.players[0],a=r.on?.i;if(a!==void 0&&a!==xu&&Wt.introT<=.3){let o=Xt.notes.find(h=>h.s===a);xu=a;let c=ce("#note");o&&(c.innerHTML=Tp(N(o.de,o.en)),c.classList.add("on"),clearTimeout(c._t),c._t=setTimeout(()=>c.classList.remove("on"),6500))}}var xs=(n,t=.6)=>{if(Zs&&navigator.vibrate)try{navigator.vibrate(n)}catch{}for(let e of Xe.pads())try{e.vibrationActuator?.playEffect?.("dual-rumble",{duration:n*2,strongMagnitude:t,weakMagnitude:t})?.catch?.(()=>{})}catch{}};function n_(){let n=st.d.stat;for(let t of tt.ev)switch(ee.play(t.e,t),t.e){case"gem":Rn=.05,n.gems++,t.n===5&&!tt.puzzleDone()&&hn(N("Alle Kristalle!","All crystals!"),"",1.6);break;case"coin":n.coins++;break;case"star":Rn=.09,hn(N("Stern!","Star!"),`${tt.starN}/3`,1.5),xs(30);break;case"kill":n.kills++,Rn=.045,xs(18,.4);break;case"crate":n.coins+=t.n,Rn=.03;break;case"jump":n.jumps++;break;case"pound":n.pounds++,xs(28);break;case"hurt":xs(60,1),Rn=.06;break;case"fall":n.falls++,xs(40);break;case"cp":hn(N("Gespeichert!","Checkpoint!"),"",1.3);break;case"open":hn(N("Portal offen!","Portal open!"),"",1.8);break;case"solved":Xt.puzzle!=="timed"&&hn(N("Geschafft!","Solved!"),N("Der Weg ist frei.","The way is open."),1.8);break;case"wrong":hn(N("Falsche Reihenfolge","Wrong order"),N("Fang wieder bei 1 an.","Start again at 1."),1.8);break;case"timeup":hn(N("Zeit um!","Time\u2019s up!"),"",1.4);break;case"boss":ee.music("boss"),hn(N(t.b.name,t.b.en),"",2.2);break;case"bosshit":Rn=.14,xs(80,1);break;case"bossdead":$a=.35,xs(200,1),setTimeout(()=>{$a=1,ee.music(["wiese","wald","bucht","frost","glut","sterne"][Xt.w])},1500),hn(N("Besiegt!","Defeated!"),"",2.6);break;case"weak":Ke.tip||(Ke.tip=1,hn(N("Jetzt!","Now!"),"",.9));break;case"over":un=-1.3;break;case"win":r_();break}}function s_(n){if(Rc+=n,tt.players.length<2&&Rc>=.2&&Ya.length<9e3){Rc-=.2;let u=tt.players[0];Ya.push(Math.round(u.x*20),Math.round(u.y*20),Math.round(u.z*20))}if(!Zn)return;let t=Zn.d,e=tt.time/.2,i=Math.floor(e),s=e-i,r=1+i*3;if(r+5>=t.length){Zn.a.g.visible=!1;return}let a=Zn.p,o=u=>t[r+u]/20+(t[r+3+u]-t[r+u])/20*s,c=o(0),h=o(1),m=o(2),x=(t[r+3]-t[r])/4,l=(t[r+5]-t[r+2])/4;a.vy=(t[r+4]-t[r+1])/4,a.on=Math.abs(a.vy)<.6,a.speed=Math.hypot(x,l),a.speed>.4&&(a.face=Math.atan2(x,l)),a.x=c,a.y=h,a.z=m,Zn.a.update(a,n,null);let d=tt.players[0];Zn.a.g.visible=Math.hypot(d.x-c,d.z-m)>1.3}function r_(){un=2.1,Ke.won=1,Rn=0,Wt.winT=0,ee.music(null),ee.jingle("sieg"),xs(60);let n=ce("#goal");n&&(n.hidden=!0)}function a_(){ce("#big").className="",ye="result";let n=tt.stars.reduce((o,c,h)=>o|(c.got?1<<h:0),0),t=tt.starN,e,i=0;for(let o of tt.players)st.d.seen["h-"+o.hero.id]=1;if(tt.players.length>1&&(st.d.seen.coop=1),st.d.stat.time+=tt.time,st.d.stat.wins++,Xt.day){let o=st.d.day,c=new Date(Xt.day+"T12:00:00");c.setDate(c.getDate()-1),i=o.best[Xt.day]||0;let h=!i;e={medal:$t.help?Math.min(2,t>=2?2:1):t===3&&!tt.hits&&!tt.falls?3:t>=2?2:1,rec:!$t.help&&(!i||tt.time<i),bonus:h?100:0,was:i,first:h},h&&(o.streak=o.last===bc(c)?o.streak+1:o.last===Xt.day?o.streak:1,o.last=Xt.day),(e.rec||h)&&(o.best[Xt.day]=Math.round((e.rec?tt.time:i||tt.time)*100)/100),st.d.coins+=tt.coinN+e.bonus,st.write()}else e=st.finish(Xt.id,{mask:n,time:tt.time,hits:tt.hits,falls:tt.falls,score:tt.score+Math.max(0,Math.round(2400-tt.time*6))+t*200,coins:tt.coinN,help:$t.help});e.rec&&tt.players.length<2&&Ya.length>20&&st.setGhost(Xt.id,[ni.findIndex(o=>o.id===tt.players[0].hero.id),...Ya]),Wa(st).forEach((o,c)=>setTimeout(()=>Gr(o.icon,N(o.de,o.en),N(o.dd,o.ed)),700+c*900)),ee.play("medal"),ee.music("titel");let r=-1;Ke.i>=0&&(r=Ke.i+1,le[r]?.trial&&!st.open(r)&&r++,(!le[r]||!st.open(r))&&(r=-1));let a=Xt.id==="star-heart"&&e.first;ai(`<div class="card res" style="overflow:visible">${pe.medal(e.medal)}<h2>${e.medal===3?N("Makellos!","Flawless!"):e.medal===2?N("Stark gemacht!","Well done!"):N("Geschafft!","Level clear!")}</h2><p>${Pe(N(Xt.de,Xt.en))}</p><div class="stars">${[0,1,2].map(o=>(n>>o&1?pe.star:pe.star0).replace("<svg",`<svg style="animation-delay:${.25+o*.2}s"`)).join("")}</div>
  <div class="stat"><div>${Ws(tt.time)}${e.rec&&e.was?` <span class="new">${N("Rekord!","Record!")}</span>`:""}<small>${e.was?N("Beste","Best")+" "+Ws(Math.min(e.was,tt.time)):N("Zeit","Time")}</small></div><div>+${tt.coinN+e.bonus}<small>${N("Funken","Sparks")}</small></div><div>${tt.falls}/${tt.hits}<small>${N("St\xFCrze/Treffer","Falls/hits")}</small></div></div>${Xt.day?`<p>\u{1F525} ${N(`${st.d.day.streak} Tage in Folge`,`${st.d.day.streak} days in a row`)}</p>`:""}${Xt.par?`<p>${tt.time<=Xt.par?"\u23F1\uFE0F "+N("Unter der Sollzeit!","Under par time!"):N("Sollzeit","Par time")+" "+Ws(Xt.par)}</p>`:""}
  <div class="row" style="margin-top:.8em"><button class="b" data-a="map" data-back>\u{1F5FA}\uFE0F</button><button class="b" data-a="again">\u21BB ${N("Nochmal","Again")}</button><button class="b p f" data-a="next" autofocus>${a?N("Weiter","Continue"):r>=0?N("N\xE4chstes Level","Next level"):N("Weiter","Continue")}</button></div></div>`,"mid dim",{again:()=>ri(()=>Cn(Ke.i>=0?Ke.i:Xt,dn,{quick:1})),map:()=>Ic(),next:()=>a?ri(Jv):r>=0?le[r].w!==Xt.w?ri(()=>Ys(le[r].w,r)):ri(()=>Cn(r,dn)):Ic()})}var Ic=()=>ri(()=>{Ke.i>=0?Ys(le[Ke.i].w,Ke.i):(Lc(),Yi())});function Za(){ye!=="play"||$i||un>0||($i=!0,Xe.active=!1,Xe.touchReset?.(),ee.duck(1),ee.play("ui"),ai(`<div class="card"><h2>${N("Pause","Paused")}</h2><p>${Pe(N(Xt.de,Xt.en))} \xB7 ${tt.count}/${tt.gems.length} ${N("Kristalle","crystals")} \xB7 ${tt.starN}/3 ${N("Sterne","stars")}</p><div class="col" style="margin-top:1em"><button class="b p w" data-a="go" data-back autofocus>\u25B6 ${N("Weiterspielen","Resume")}</button><button class="b w" data-a="cp">\u2691 ${N("Zum letzten Speicherpunkt","Back to checkpoint")}</button><button class="b w" data-a="re">\u21BB ${N("Level neu starten","Restart level")}</button><button class="b w" data-a="set">\u2699\uFE0F ${N("Einstellungen","Settings")}</button><button class="b w" data-a="how">\u2754 ${N("Steuerung","Controls")}</button><button class="b w" data-a="out">\u{1F5FA}\uFE0F ${N("Level verlassen","Leave level")}</button></div></div>`,"mid dim",{go:yp,cp:()=>{tt.over=!0,tt.retry(),yp()},re:()=>ri(()=>{ee.duck(0),Cn(Ke.i>=0?Ke.i:Xt,dn,{quick:1})}),set:()=>Pc(()=>{$i=!1,Za()}),how:()=>Tu(()=>{$i=!1,Za()}),out:()=>{ee.duck(0),$i=!1,Ic()}}))}function yp(){ai(""),$i=!1,ee.duck(0),Xe.tap.clear(),Xe.active=Xe.mute=!0}function o_(){ye="over",ee.jingle("verloren"),ai(`<div class="card res"><h2>${N("Kurz verschnaufen","Take a breath")}</h2><p>${tt.cp?N("Es geht am letzten Speicherpunkt weiter. Deine Kristalle und Sterne bleiben.","You continue at the last checkpoint. Your crystals and stars stay."):N("Es geht am Anfang weiter. Deine Kristalle und Sterne bleiben.","You continue at the start. Your crystals and stars stay.")}</p><div class="col" style="margin-top:1em"><button class="b p w" data-a="go" autofocus>\u21BB ${N("Weiter versuchen","Try again")}</button>${$t.help?"":`<button class="b w" data-a="help">\u{1F6DF} ${N("Mit Hilfe spielen (keine Herzen verlieren)","Play with assist (never lose hearts)")}</button>`}<button class="b w" data-a="out" data-back>\u{1F5FA}\uFE0F ${N("Zur Karte","To the map")}</button></div></div>`,"mid dim",{go:()=>{tt.retry(),ye="play",un=0,ai(""),Xe.tap.clear()},help:()=>{$t.help=!0,st.write(),tt.opt.god=!0,tt.retry(),ye="play",un=0,ai("")},out:Ic})}var ke={on:!1,l:[]};function l_(){ye="lobby",vs=-1,ke.l=[],ke.on=!0,Xe.lob=null,Xe.tap.clear(),Jn.innerHTML="";let n=document.createElement("section");n.className="scr mid dim lobby",Jn.append(n),n.addEventListener("click",t=>{let e=t.target.closest("[data-a]");if(!e)return;ee.init(),ee.play("ok");let i=e.dataset.a;if(i==="back")_u();else if(i==="go")Rp();else if(i==="touch")Ap("touch");else if(i==="h"){let s=ke.l[+e.dataset.v];s&&vu(s,1)}}),kc()}var c_=n=>n==="kb1"?`${mi($t.keys.up)}${mi($t.keys.left)}${mi($t.keys.down)}${mi($t.keys.right)}`:n==="kb2"?N("Pfeiltasten","Arrow keys"):n==="touch"?N("Bildschirm","Touch"):"\u{1F3AE} "+(+n.slice(3)+1);function kc(){let n=ke.l.length;Jn.firstChild.innerHTML=`<div class="card big"><div class="top"><button class="b ic s" data-a="back" aria-label="${N("Zur\xFCck","Back")}">${pe.back}</button><h2>${N("Zusammen spielen","Play together")}</h2></div><p>${N("Bis zu vier an einem Ger\xE4t. Jeder dr\xFCckt SPRINGEN auf seinem Controller oder seiner Tastaturh\xE4lfte. Links und rechts wechselt die Figur, noch einmal SPRINGEN startet.","Up to four on one device. Everyone presses JUMP on their controller or half of the keyboard. Left and right change the hero, JUMP again starts.")}</p><div class="row" style="margin:1em 0">${[0,1,2,3].map(t=>{let e=ke.l[t];return e?`<button class="slot on" data-a="h" data-v="${t}" style="--c:${Wi(e.h).color}"><b style="color:${Wi(e.h).color}">${Wi(e.h).name}</b><span>${Pe(c_(e.d))}</span><small>\u25C0 ${N(Wi(e.h).p,Wi(e.h).pe)} \u25B6</small></button>`:`<div class="slot" style="opacity:.6"><span>${N("Spieler","Player")} ${t+1}</span><small>\u{1F3AE} A \xB7 ${Pe(mi($t.keys.jump))} \xB7 Enter</small></div>`}).join("")}</div><div class="row">${Zs&&!ke.l.some(t=>t.d==="touch")?`<button class="b" data-a="touch">\u{1F4F1} ${N("Ich spiele am Bildschirm","I play on the screen")}</button>`:""}<button class="b p f" data-a="go" ${n>1?"":"disabled"}>\u25B6 ${n>1?N("Los geht\u2019s","Let\u2019s go"):N("Noch mindestens zwei Spieler","At least two players needed")}</button></div></div>`}var yu=(n,t)=>!ke.l.some(e=>e!==t&&e.h===n),vu=(n,t)=>{let e=ni.findIndex(i=>i.id===n.h);do e=(e+t+4)%4;while(!yu(ni[e].id,n));n.h=ni[e].id,ee.play("ui"),kc()};function Ap(n){ke.l.length>3||ke.l.some(t=>t.d===n)||(ke.l.push({d:n,h:yu(st.d.hero)?st.d.hero:ni.find(t=>yu(t.id)).id}),ee.play("cp"),kc())}function _u(){ke.on=!1,Yi()}function Rp(){if(ke.l.length<2)return;ke.on=!1,dn=ke.l.map(e=>e.d),Xs=ke.l.map(e=>e.h);let n=dn,t=Xs;ri(()=>{dn=n,Xs=t;let e=st.next();Ys(le[e].w,e)})}function h_(){for(let[n,t]of Xe.presses()){ee.init();let e=ke.l.find(i=>i.d===n);if(t==="esc")return _u();if(e){if(t==="left")vu(e,-1);else if(t==="right")vu(e,1);else if(t==="back"){if(ke.l=ke.l.filter(i=>i!==e),kc(),!ke.l.length)return}else if((t==="ok"||t==="start")&&ke.l.length>1)return Rp()}else if(t==="ok")Ap(n);else if(t==="back"&&n.startsWith("pad")&&!ke.l.length)return _u()}}function u_(n){ye="title",Wt?.kind!=="title"&&(Lc(),Dc());let t=Math.max(0,ni.findIndex(i=>i.id===st.d.hero)),e=i=>{let s=ni[t],r=st.d.skins[s.id]||0,a=st.d.own[s.id];vs=t,ai(`<div class="card" style="margin:auto 0 0 auto;width:min(29em,100%)"><div class="top">${_s()}<h2>${s.name}</h2><span class="pill">${pe.coin}${st.d.coins}</span></div><p>${Pe(N(s.de,s.en))}</p><div class="row" style="margin:.8em 0"><button class="b s" data-a="p" aria-label="${N("Vorige Figur","Previous hero")}">${pe.back}</button><button class="b p f" data-a="use" ${i?"":"autofocus"} ${st.d.hero===s.id?"disabled":""}>${st.d.hero===s.id?"\u2713 "+N("Ausgew\xE4hlt","Selected"):N("Ausw\xE4hlen","Select")}</button><button class="b s" data-a="n" aria-label="${N("N\xE4chste Figur","Next hero")}">${pe.next}</button></div><div class="grid">${qi.map(o=>{let c=!o.id||a.includes(o.id),h=new Mt(s.color).getHSL({},He);return`<button class="tile ${r===o.id?"on":""}" data-a="skin" data-v="${o.id}" ${i==="s"+o.id?"autofocus":""}><span class="sw" style="background:${o.gold?"linear-gradient(#ffe27a,#e09a1c)":`hsl(${((h.h+o.h)*360+360)%360} ${h.s*100*o.s}% ${Math.min(88,h.l*100*o.v)}%)`}"></span>${N(o.de,o.en)}<small>${c?r===o.id?"\u2713":N("Anziehen","Wear"):"\u2726 "+o.cost}</small></button>`}).join("")}</div></div>`,"",{back:()=>{vs=-1,n()},p:()=>{t=(t+3)%4,e("p")},n:()=>{t=(t+1)%4,e("n")},use:()=>{st.d.hero=s.id,st.write(),Wt.actors[t].win=.01,setTimeout(()=>{Wt?.actors[t]&&(Wt.actors[t].win=0)},1500),e()},skin:o=>{let c=qi[+o];if(!c.id||a.includes(c.id))st.d.skins[s.id]=c.id;else if(st.d.coins>=c.cost)st.d.coins-=c.cost,a.push(c.id),st.d.skins[s.id]=c.id,ee.play("buy"),Wa(st).forEach(h=>Gr(h.icon,N(h.de,h.en),N(h.dd,h.ed)));else{ee.play("no"),Gr("\u2726",N("Daf\xFCr fehlen noch Funken","Not enough sparks"),N(`${c.cost-st.d.coins} Funken fehlen.`,`${c.cost-st.d.coins} sparks missing.`));return}st.write(),Wt.actors[t].m.uSkin.value.set(qi[st.d.skins[s.id]].h,qi[st.d.skins[s.id]].s,qi[st.d.skins[s.id]].v,qi[st.d.skins[s.id]].gold||0),e("s"+c.id)}})};e()}function d_(){let n=bc(),t=st.d.day,e=t.best[n],i=hp(n);ai(`<div class="card"><div class="top">${_s()}<h2>${N("Tagesinsel","Daily island")}</h2></div><p>${N("Jeden Tag eine neue Strecke, f\xFCr alle dieselbe. Beim ersten Mal gibt es 100 Funken extra.","A new course every day, the same for everyone. Your first clear gives 100 extra sparks.")}</p><div class="stat"><div>${n.split("-").reverse().slice(0,2).join(".")}.<small>${N(ms[i.w].de,ms[i.w].en)}</small></div><div>${Ws(e)}<small>${N("Deine Zeit","Your time")}</small></div><div>\u{1F525} ${t.streak}<small>${N("Tage in Folge","Day streak")}</small></div></div><button class="b p w" data-a="go" autofocus>\u25B6 ${N("Los!","Go!")}</button></div>`,"mid dim",{back:Yi,go:()=>ri(()=>Cn(i))})}function f_(n){Wa(st),ai(`<div class="card big"><div class="top">${_s()}<h2>${N("Erfolge","Awards")}</h2><span class="pill">\u{1F3C6} ${Object.keys(st.d.ach).length}/${Va.length}</span></div><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(12em,1fr))">${Va.map(t=>`<div class="tile ${st.d.ach[t.id]?"":"no"}" tabindex="0"><span class="e">${t.icon}</span>${Pe(N(t.de,t.en))}<small>${Pe(N(t.dd,t.ed))}</small></div>`).join("")}</div></div>`,"mid dim",{back:n})}function Cp(){let n=st.d.stat,t=ai(`<div class="card big"><div class="top">${_s()}<h2>Extras</h2></div><div class="row"><button class="b s" data-a="story">\u{1F4D6} ${N("Geschichte","Story")}</button><button class="b s" data-a="how">\u2754 ${N("Steuerung","Controls")}</button><button class="b s" data-a="guide">\u{1F4D8} ${N("Anleitung & L\xF6sungen","Guide (German)")}</button><button class="b s" data-a="share">\u{1F517} ${N("Teilen","Share")}</button><button class="b s" data-a="old">\u{1F579}\uFE0F KIKO Klassik</button></div><div class="stat"><div>${st.done}/42<small>Level</small></div><div>${st.total}/126<small>${N("Sterne","Stars")}</small></div><div>${Math.floor(n.time/60)} min<small>${N("Spielzeit","Play time")}</small></div><div>${n.coins}<small>${N("Funken","Sparks")}</small></div><div>${n.kills}<small>${N("Gegner besiegt","Enemies beaten")}</small></div><div>${n.jumps}<small>${N("Spr\xFCnge","Jumps")}</small></div></div><h3 style="margin:.4em 0">\u2601\uFE0F ${N("Spielstand mitnehmen","Take your save with you")}</h3><div class="cloud" id="cloudHere"></div><p style="font-size:.8em;margin-top:.9em">Musik: FluidR3 GM (MIT) \xB7 Schrift: Fredoka (OFL) \xB7 three.js (MIT)</p></div>`,"mid dim",{back:()=>{gu(),Yi()},story:()=>{gu(),Sp(Yi)},how:()=>{gu(),Tu(Cp)},guide:()=>{location.href="../anleitung.html?game=funkelfall"},old:()=>{location.href="../kiko-sterneninseln/"},share:async()=>{let i="https://ricorewioriginal-collab.github.io/easygames/funkelfall/",s=window.EasyGamesDevice?.gameLink?.()||i;try{navigator.share?await navigator.share({title:"FUNKELFALL",url:s}):(await navigator.clipboard.writeText(s),Gr("\u{1F517}",N("Link kopiert","Link copied")))}catch{}}}),e=ce("#cloudMount");e&&t.querySelector("#cloudHere").append(e)}var gu=()=>{let n=ce("#cloudMount");n&&ce("#cloudBox").append(n)};function Tu(n){let t=$t.keys,e=(i,s)=>`<div>${i}</div><div>${s}</div>`;ai(`<div class="card big"><div class="top">${_s()}<h2>${N("Steuerung","Controls")}</h2></div><div class="set" style="grid-template-columns:auto 1fr;font-size:.95em">${e(`<b>${N("Laufen","Move")}</b>`,`${N("Links wischen","Drag on the left")} \xB7 <kbd>${mi(t.up)}</kbd><kbd>${mi(t.left)}</kbd><kbd>${mi(t.down)}</kbd><kbd>${mi(t.right)}</kbd> \xB7 ${N("Pfeile","Arrows")} \xB7 \u{1F3AE} Stick`)}${e(`<b>${N("Springen","Jump")}</b><small>${N("halten = h\xF6her, in der Luft noch einmal","hold = higher, once more in mid-air")}</small>`,`<kbd>${mi(t.jump)}</kbd> \xB7 Enter \xB7 \u{1F3AE} A`)}${e(`<b>${N("Aktion","Action")}</b><small>${N("Schalter oder Sternenpuls, in der Luft Stampfer","switch or star pulse, pound in mid-air")}</small>`,`<kbd>${mi(t.act)}</kbd> \xB7 <kbd>.</kbd> \xB7 \u{1F3AE} X`)}${e(`<b>Sprint</b><small>${N("auch in der Luft, \xFCber weite L\xFCcken","also in mid-air, across wide gaps")}</small>`,`<kbd>${mi(t.dash)}</kbd> \xB7 <kbd>-</kbd> \xB7 \u{1F3AE} B / RB`)}${e(`<b>${N("Kamera","Camera")}</b><small>${N("folgt von selbst","follows by itself")}</small>`,`${N("Rechts wischen","Drag on the right")} \xB7 ${N("Maus ziehen","Drag mouse")} \xB7 \u{1F3AE} ${N("rechter Stick, LB = zur\xFCck","right stick, LB = reset")}`)}${e("<b>Pause</b>","<kbd>Esc</kbd> <kbd>P</kbd> \xB7 \u{1F3AE} Start")}</div><button class="b w" style="margin-top:1em" data-a="keys">\u2328\uFE0F ${N("Tasten \xE4ndern","Change keys")}</button></div>`,"mid dim",{back:n,keys:()=>Ip(()=>Tu(n))})}function Ip(n){let t=null,e={up:N("Vorw\xE4rts","Forward"),down:N("Zur\xFCck","Backward"),left:N("Links","Left"),right:N("Rechts","Right"),jump:N("Springen","Jump"),act:N("Aktion","Action"),dash:"Sprint"},i=r=>{if(!t)return;if(r.preventDefault(),r.stopImmediatePropagation(),r.code!=="Escape"&&!/^Arrow|^Enter|^Numpad/.test(r.code)){for(let o in $t.keys)$t.keys[o]===r.code&&($t.keys[o]=$t.keys[t]);$t.keys[t]=r.code,st.write()}let a=t;t=null,s(a)};addEventListener("keydown",i,!0);let s=r=>ai(`<div class="card"><div class="top">${_s()}<h2>${N("Tasten","Keys")}</h2></div><div class="set">${Object.keys(e).map(a=>`<span>${e[a]}</span><button class="b s" data-a="k" data-v="${a}" ${r===a?"autofocus":""}>${t===a?"\u2026":Pe(mi($t.keys[a]))}</button>`).join("")}</div><p style="margin:.8em 0">${N("Die Pfeiltasten mit Enter, Punkt und Minus gehen immer.","Arrow keys with Enter, period and minus always work.")}</p><button class="b w s" data-a="def">${N("Zur\xFCcksetzen","Reset")}</button></div>`,"mid dim",{back:()=>{removeEventListener("keydown",i,!0),n()},k:a=>{t=a,s(a)},def:()=>{$t.keys={...Sc},st.write(),s()}});s()}function Pc(n){let t=(r,a)=>`<div class="seg">${a.map(([o,c])=>`<button data-a="seg" data-v="${r}:${o}" class="${String($t[r])===String(o)?"on":""}">${c}</button>`).join("")}</div>`,e=(r,a,o,c)=>`<input type="range" min="${a}" max="${o}" step="${c}" value="${$t[r]}" data-k="${r}" aria-label="${r}">`,i=[["true",N("An","On")],["false",N("Aus","Off")]],s=ai(`<div class="card big"><div class="top">${_s()}<h2>${N("Einstellungen","Settings")}</h2></div><div class="set"><span>${N("Musik","Music")}</span>${e("music",0,1,.05)}<span>${N("Ger\xE4usche","Sounds")}</span>${e("sfx",0,1,.05)}<span>${N("Grafik","Graphics")}<small>${N("Automatisch passt sich deinem Ger\xE4t an.","Automatic adapts to your device.")}</small></span>${t("q",[["auto","Auto"],["low",N("Niedrig","Low")],["mid",N("Mittel","Medium")],["high",N("Hoch","High")]])}<span>${N("Hilfe","Assist")}<small>${N("Du verlierst keine Herzen. Gold und Rekorde gibt es nur ohne Hilfe.","You never lose hearts. Gold and records need assist off.")}</small></span>${t("help",i)}<span>${N("Kamera folgt dem Weg","Camera follows the path")}</span>${t("follow",i)}<span>${N("Kamera-Tempo","Camera speed")}</span>${e("sens",.3,2,.1)}<span>${N("Bild wackelt mit","Screen shake")}</span>${t("shake",i)}${Zs?`<span>${N("Kn\xF6pfe","Buttons")}</span>${t("hand",[["r",N("Rechts","Right")],["l",N("Links","Left")]])}<span>${N("Knopfgr\xF6\xDFe","Button size")}</span>${e("size",.8,1.4,.05)}`:""}<span>${N("Sprache","Language")}</span>${t("lang",[["de","Deutsch"],["en","English"]])}</div><div class="row" style="margin-top:1em"><button class="b s" data-a="keys">\u2328\uFE0F ${N("Tasten \xE4ndern","Change keys")}</button><button class="b s" data-a="fs">\u26F6 ${N("Vollbild","Fullscreen")}</button></div></div>`,"mid dim",{back:n,keys:()=>Ip(()=>Pc(n)),fs:()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{})},seg:r=>{let[a,o]=r.split(":");$t[a]=o==="true"?!0:o==="false"?!1:o,st.write(),Ja(),Pc(n),requestAnimationFrame(()=>Jn.querySelector(`[data-v="${r}"]`)?.focus())}});$t.lang||s.querySelector(`[data-v="lang:${qa.en?"en":"de"}"]`).classList.add("on"),s.addEventListener("input",r=>{let a=r.target.dataset.k;a&&($t[a]=+r.target.value,st.write(),Ja(),a==="sfx"&&ee.play("coin"))})}function Ja(){vp(),ee.set=$t,Xe.set=$t,ee.vol(),bu.style.setProperty("--ts",$t.size),ce("#touch").classList.toggle("l",$t.hand==="l"),tt&&(tt.opt.god=$t.help),Wt&&(Wt.o.follow=$t.follow?1:0,Wt.o.shake=$t.shake?1:0),de.r&&de.r.q!==$s()&&(Wt?.kind==="play"?Pp():de.r.set($s())),p_()}function Pp(){let n=Wt,t=tt,e=new Ba(de.r.R,t,{...n.o,q:$s()});e.kind="play",e.yaw=n.yaw,e.pt=n.pt,e.hd=n.hd,e.t=n.t,e.winT=n.winT,n.dispose(),Wt=e,Zn=null,de.r.set($s()),Wt.resize(de.r.w,de.r.h)}function p_(){let n=ce("#touch");n.querySelector("#bj").innerHTML=pe.jump+N("SPRUNG","JUMP"),n.querySelector("#ba").innerHTML=pe.act+N("AKTION","ACTION"),n.querySelector("#bd").innerHTML=pe.dash+"SPRINT",n.querySelector("#th").textContent=N("Laufen","Move")}function Lp(n){if(Wt)if(ye==="play"&&!$i){Xe.active=!0;let t=Xe.frame(dn,Wt.camYaw||0),e=n*$a;Rn>0&&(Rn-=n,e=n*.04);let s=Wt.introT>1.4||Ke.won?t.out.map(()=>({x:0,z:0})):t.out;if(!Ke.won)tt.step(e,s);else for(let r of tt.players)r.speed=0;if(n_(),!Wt)return;Zv.step(n),s_(e),i_(n),Wt.step(e,t.cam),tt.ev.length=0,un>0&&(un-=n)<=0?a_():un<0&&(un+=n)>=0&&o_()}else ye==="play"&&$i||(ye==="lobby"?h_():Xe.tap.clear(),ye!=="play"&&(Xe.active=!1),ye==="map"?Qv(n):tt&&(ye==="title"||ye==="lobby")&&(tt.t+=n),Wt.step(ye==="result"||ye==="over"?n*.6:n),(ye==="map"||ye==="title")&&(tt.ev.length=0))}var Cc=0,m_=0;function Dp(n){requestAnimationFrame(Dp);let t=Math.min(.05,(n-Cc)/1e3||.016),e=(n-Cc)/1e3;if(Cc=n,!(document.hidden||Mu.hold)&&(de.r.resize()&&Wt?.resize(de.r.w,de.r.h),Lp(t),!!Wt&&($i&&m_++%6||de.r.render(Wt.scene,Wt.cam,Wt.T),t_(),_p++>90&&e<.5&&!$i&&de.r.tune(e)<0&&$t.q==="auto"&&ys>0))){ys--;try{localStorage.setItem("funkelfallgrafik",String(ys))}catch{}Wt.kind==="play"?Pp():de.r.set(ys)}}async function g_(){let n=ce("#load b"),t=ce("#load span");t.textContent=N("Die Inseln schweben heran \u2026","The islands are drifting in \u2026"),n.style.width="35%";try{de.r=new dc(ce("#c"))}catch(c){t.textContent=N("Dieses Ger\xE4t kann leider kein 3D (WebGL) anzeigen.","This device cannot display 3D (WebGL)."),console.error(c);return}let e=de.r.R.getContext(),i=e.getExtension("WEBGL_debug_renderer_info"),s=i?String(e.getParameter(i.UNMASKED_RENDERER_WEBGL)):"",r=Zs||bp||/Android|iPhone|iPad/i.test(navigator.userAgent);ys=/SwiftShader|llvmpipe|Basic Render/i.test(s)?0:r?/Adreno \(TM\) [78]\d\d|Apple|Mali-G7[1-9]|Mali-G[67]\d\d|Immortalis|Xclipse/i.test(s)?1:(navigator.hardwareConcurrency||4)<6?0:1:2;try{let c=localStorage.getItem("funkelfallgrafik");c!==null&&(ys=Math.min(ys,+c||0))}catch{}ce("#c").addEventListener("webglcontextlost",c=>{c.preventDefault()}),ce("#c").addEventListener("webglcontextrestored",()=>location.reload());try{await Bf("./assets/")}catch(c){t.innerHTML=N("Die Spieldaten konnten nicht geladen werden.","The game data could not be loaded.")+'<br><br><button class="b p" onclick="location.reload()">\u21BB</button>',console.error(c);return}n.style.width="80%",await new Promise(c=>setTimeout(c,20));let a=ce("#touch");Xe.bindTouch(bu,ce("#stick"),ce("#knob"),{jump:ce("#bj"),act:ce("#ba"),dash:ce("#bd")}),a.style.pointerEvents="none",Xe.onPause=Za,Ja(),de.r.set($s()),Wa(st),Yi();let o=xp.get("level");if(o){let c=le.findIndex(h=>h.id===o||String(h.i)===o);c>=0&&(st.open(c)||xp.get("test"))&&Cn(c)}n.style.width="100%",requestAnimationFrame(c=>{Cc=c,Dp(c),setTimeout(()=>ce("#load").remove(),120)}),document.title="FUNKELFALL",Mu.ready=!0}for(let n of["pointerdown","keydown","touchend"])addEventListener(n,()=>ee.init(),{passive:!0});addEventListener("easygames:pad",()=>ee.init());document.addEventListener("visibilitychange",()=>{document.hidden?(Za(),ee.pause(!0)):(ee.pause(!1),st.refresh()&&($t=st.d.set,Ja(),ye==="title"&&Yi()))});addEventListener("storage",n=>{n.key===Ga&&ye!=="play"&&st.refresh()&&($t=st.d.set,Ja(),ye==="title"&&Yi())});g_();})();
