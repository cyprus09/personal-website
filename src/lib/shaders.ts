/** GLSL for the sky. `bake` paints the moon's surface once into a texture; `scene` draws every frame. */

export const vertex = `attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0,1);}`;

const noise = `precision highp float;
float h1(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
vec3 h3(vec3 p){return vec3(h1(p),h1(p+31.7),h1(p+71.3));}
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}`;

/** Surface map: slope east/north in rg, brightness in b. Seas and named craters sit at their real coordinates. */
export const bake = `${noise}varying vec2 v;
vec3 at(float la,float lo){la=radians(la);lo=radians(lo);return vec3(cos(la)*sin(lo),sin(la),cos(la)*cos(lo));}
float pit(float d){return d<1.7?(d<1.?(d*d-1.)*.8:0.)+.42*exp(-pow((d-1.)/.24,2.)):0.;}
float cells(vec3 p,float sd,float keep){vec3 b=floor(p-.5);float s=0.;for(int i=0;i<8;i++){float k=float(i);vec3 c=b+vec3(mod(k,2.),mod(floor(k/2.),2.),floor(k/4.)),r=h3(c+sd);if(h1(c+sd+9.)<keep){float R=.08+.22*r.x*r.x;s+=R*pit(length(p-(c+.5+(r-.5)*.5))/R);}}return s;}
float one(vec3 s,vec3 c,float r){return r*pit(acos(clamp(dot(s,c),-1.,1.))/r);}
float sea(vec3 s,float la,float lo,float r,float w){float d=acos(clamp(dot(s,at(la,lo)),-1.,1.))/radians(r);return smoothstep(1.12,.72,d+w);}
float seas(vec3 s){float w=(fbm(s*3.5)-.5)*1.35+(fbm(s*11.)-.5)*.75,m=0.;
m=max(m,sea(s,34.,-16.,18.,w*.7));m=max(m,sea(s,27.,18.,13.,w*.8));m=max(m,sea(s,8.,30.,17.,w));m=max(m,sea(s,17.,58.,8.,w*.4));m=max(m,sea(s,-6.,50.,14.,w));m=max(m,sea(s,-15.,35.,6.5,w*.6));m=max(m,sea(s,-20.,-16.,12.,w));m=max(m,sea(s,-24.,-39.,7.,w*.9));m=max(m,.92*sea(s,22.,-56.,17.,w));m=max(m,.9*sea(s,3.,-48.,17.,w));m=max(m,.85*sea(s,-9.,-26.,12.,w));m=max(m,.7*sea(s,57.,-20.,7.,w));m=max(m,.7*sea(s,57.,5.,7.,w));m=max(m,.5*sea(s,13.,3.,8.,w*1.3));m=max(m,.9*sea(s,18.,25.,9.,w));m=max(m,.85*sea(s,-8.,37.,8.,w));return m;}
float rays(vec3 s,vec3 c,float len,float n){float d=acos(clamp(dot(s,c),-1.,1.));vec3 e=normalize(cross(vec3(0,1,0),c)),u=cross(c,e);float a=atan(dot(s,u),dot(s,e));float k=pow(ns(vec3(cos(a)*n,sin(a)*n,len*9.)),3.)*2.2;return (k*smoothstep(len,.05,d)*(.6+.6*fbm(s*14.))+smoothstep(.1,.03,d)*.7);}
float H(vec3 s){float q=1.-.75*seas(s),h=0.;
h+=cells(s*4.+3.,1.,.6)*.24*q;h+=cells(s.zxy*8.+5.,2.,.7)*.13*q;h+=cells(s.yzx*17.+1.,3.,.7)*.062*mix(q,1.,.2);h+=cells(s*35.,4.,.6)*.029*mix(q,1.,.3);
h+=one(s,at(-43.,-11.),.05)*.7+one(s,at(10.,-20.),.055)*.7+one(s,at(8.,-38.),.024)*.7+one(s,at(24.,-47.),.026)*.8+one(s,at(-58.,-14.),.11)*.4+one(s,at(51.,-9.),.05)*.35+one(s,at(-9.,-2.),.075)*.4+one(s,at(-11.,61.),.07)*.5+one(s,at(-21.,60.),.07)*.5;
return h+fbm(s*9.)*.022*q+fbm(s*34.)*.007;}
void main(){float lo=(v.x-.5)*6.2831853,la=(v.y-.5)*3.1415927;vec3 s=vec3(cos(la)*sin(lo),sin(la),cos(la)*cos(lo)),T=vec3(cos(lo),0,-sin(lo)),B=cross(s,T);float e=.0035,h=H(s);
vec2 g=vec2(H(normalize(s+T*e))-h,H(normalize(s+B*e))-h)/e;float m=seas(s),a=mix(.86,.36,m)+(fbm(s*7.)-.5)*.3+(fbm(s*30.)-.5)*.16;
a+=rays(s,at(-43.,-11.),1.35,7.)*.3+rays(s,at(10.,-20.),.36,8.)*.3+rays(s,at(8.,-38.),.24,6.)*.3+rays(s,at(24.,-47.),.18,6.)*.4;a-=smoothstep(.055,.035,acos(dot(s,at(51.,-9.))))*.35;
gl_FragColor=vec4(clamp(-g*.5+.5,0.,1.),clamp(a,0.,1.),1);}`;

/**
 * R resolution, M moon centre and radius, P phase age / longitude / latitude, N night, T time,
 * G vinyl, A moon opacity, S scroll, D pixel ratio, Q quiet reading background, W record angle.
 */
export const scene = `${noise}uniform vec2 R;uniform vec3 M;uniform vec3 P;uniform float N,T,G,A,S,D,Q,W;uniform sampler2D X,L;
void main(){vec2 f=gl_FragCoord.xy,u=f/R;float y=u.y,dusk=sin(3.14159*N);
vec3 dy=mix(vec3(.80,.90,.95),vec3(.46,.72,.90),smoothstep(0.,.95,y)),nt=mix(vec3(.085,.19,.25),vec3(.028,.075,.11),smoothstep(0.,.9,y)),dk=mix(vec3(.90,.57,.54),vec3(.35,.36,.54),smoothstep(0.,1.,y));
vec3 sky=mix(mix(dy,nt,smoothstep(.3,1.,N)),dk,dusk*.85);
float asp=R.x/R.y;vec2 q=vec2(u.x*asp,u.y+S*.00012);
float dl=1.-N;if(dl>.01){float c=fbm(vec3(q*vec2(1.2,3.4)+vec2(T*.008,0),T*.006));sky=mix(sky,vec3(1.,.985,.97),smoothstep(.5,.86,c)*.55*dl);}
if(N>.3&&length((f-M.xy)/M.z)>1.-step(A,.5)){vec2 g=vec2(f.x,f.y+S*.06*D)/(D*34.),i=floor(g);vec3 r=h3(vec3(i,3.));float d=length(fract(g)-.2-.6*r.xy)*34.;float st=step(.62,r.z)*smoothstep(1.5*r.z,.2,d)*(.55+.45*sin(T*(.5+r.x)+r.y*40.));sky+=st*smoothstep(.5,1.,N)*.75;}
sky=mix(sky,mix(vec3(.988,.986,.976),vec3(.047,.085,.11),N),Q);vec2 p=(f-M.xy)/M.z;float l=length(p);vec3 c=sky;
float lit=.5+.5*-cos(6.28318*P.x);
if(l>=1.)c+=vec3(.72,.76,.72)*N*(1.-G)*(1.-.6*Q)*A*lit*(.45+.55*clamp(dot(p/l,vec2(sin(6.28318*P.x),.1))+abs(cos(6.28318*P.x)),0.,1.))*(.17*exp(-(l-1.)*3.2)+.16*exp(-(l-1.)*16.));
if(l<1.02){float z=sqrt(max(0.,1.-l*l));vec3 n=vec3(p,z);float cs=cos(P.z),sn=sin(P.z);float sy=n.y*cs+n.z*sn,sz=-n.y*sn+n.z*cs;
float lo=atan(n.x,sz)+P.y,la=asin(clamp(sy,-1.,1.));vec4 t=texture2D(X,vec2(lo/6.2831853+.5,la/3.1415927+.5));vec2 g=(t.xy-.5)*2.;
vec3 E=normalize(cross(vec3(0,cs,sn),n)),B=cross(n,E),b=normalize(n+E*g.x+B*g.y);
float a=6.2831853*P.x;vec3 K=normalize(vec3(sin(a),.12,-cos(a)));
float geo=dot(n,K),br=smoothstep(-.03,.12,geo)*pow(clamp(dot(b,K)*1.1,0.,1.),.62),al=t.z;
vec3 mn=mix(sky*.75+vec3(.035,.045,.05)*(.5+al),vec3(1.,.975,.92)*(.16+.92*al),br);
vec3 md=mix(mix(sky,vec3(1),.10+.08*al),mix(sky*.86,vec3(1.,.995,.985),clamp(.05+al*1.12,0.,1.)),br);
vec3 mm=mix(md,mn,smoothstep(.3,.9,N));mm=mix(mm,mix(vec3(.09,.17,.23)+.05*al,vec3(.97,.95,.91)*(.22+.8*al),br),Q*(1.-N*.6));
if(G>.001){float an=atan(p.y,p.x),w=W;float gr=.5+.5*sin(l*M.z/D*1.9);float hi=pow(abs(cos(an-.75)),14.)+.6*pow(abs(cos(an+.9)),26.);
vec3 vy=vec3(.035,.04,.045)+gr*.022+hi*(.16+.12*gr);float band=smoothstep(.006,.0,abs(l-.58))+smoothstep(.006,.0,abs(l-.8));vy*=1.-.5*band;
if(l<.36){vec2 k=mat2(cos(w),-sin(w),sin(w),cos(w))*p/.36;vy=texture2D(L,vec2(k.x,-k.y)*.5+.5).rgb;vy*=smoothstep(1.,.975,l/.36)*.9+.1;}
if(l<.022)vy=sky;mm=mix(mm,vy,smoothstep(G*1.3-.15,G*1.3-.3,l));}
c=mix(c,mm,A*smoothstep(1.,1.-2.2/M.z,l));}
c+=(h1(vec3(f,1.))-.5)*.014;gl_FragColor=vec4(c,1);}`;
