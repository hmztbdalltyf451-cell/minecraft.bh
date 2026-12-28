const T=THREE;
const R=new T.WebGLRenderer({antialias:true});
R.setPixelRatio(1);
document.body.prepend(R.domElement);
const scene=new T.Scene(), cam=new T.PerspectiveCamera(55,1,.1,900);
// هدف half-float مع العمق، والتحويل لألوان الشاشة مرة واحدة
const rt=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:0});
const post=new T.Scene(), ocam=new T.OrthographicCamera(-1,1,1,-1,0,1);
post.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 uniforms:{map:{value:rt.texture},b:{value:0},f:{value:0},tm:{value:0}},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:'uniform sampler2D map;uniform float b,f,tm;varying vec2 v;void main(){vec4 s=vec4(0.);for(int i=0;i<8;i++)s+=texture2D(map,v+vec2(b*(float(i)/7.-.5),0.));gl_FragColor=s/8.;if(f>0.){vec2 cr=(v-.5)*dot(v-.5,v-.5)*.006;gl_FragColor.r=mix(gl_FragColor.r,texture2D(map,v+cr).r,.8);gl_FragColor.b=mix(gl_FragColor.b,texture2D(map,v-cr).b,.8);vec3 gl=vec3(0.);for(int i=0;i<8;i++){float an=float(i)*.785;vec2 o=vec2(cos(an),sin(an));gl+=max(texture2D(map,v+o*.006).rgb-1.1,0.)*.09+max(texture2D(map,v+o*.022).rgb-1.1,0.)*.035;}gl_FragColor.rgb+=gl;}\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\nif(f>0.){vec3 c=gl_FragColor.rgb;float l=dot(c,vec3(.3,.59,.11));c+=vec3(-.025,.012,.03)*(1.-smoothstep(0.,.5,l))+vec3(.04,.015,-.035)*smoothstep(.4,.8,l)*(1.-smoothstep(.85,1.,l));c=(c-.5)*1.08+.5;c*=1.-dot(v-.5,v-.5)*.55;c+=(fract(sin(dot(v*913.+tm,vec2(12.9,78.2)))*43758.5)-.5)*.035;gl_FragColor.rgb=c;}}'})));
function size(){R.setSize(innerWidth,innerHeight);const v=R.getDrawingBufferSize(new T.Vector2());rt.setSize(v.x,v.y);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();}
addEventListener('resize',size);size();new ResizeObserver(size).observe(document.documentElement);
// عشوائية ثابتة
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
let LOOK=0;
document.querySelectorAll('[data-look]').forEach(b=>b.onclick=()=>{LOOK=+b.dataset.look;look();});

scene.add(new T.HemisphereLight(0xbfdfff,0x3f6b2a,1.8));
const sun=new T.DirectionalLight(0xfff0d0,2.2);sun.position.set(30,50,20);scene.add(sun);
scene.add(new T.Mesh(new T.SphereGeometry(400,32,16),new T.ShaderMaterial({side:T.BackSide,
 vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 p;void main(){float h=clamp(p.y,0.,1.);vec3 c=mix(vec3(.62,.78,.93),vec3(.05,.22,.6),sqrt(h));float s=max(dot(p,normalize(vec3(-.4,.35,-.85))),0.);c+=vec3(1.,.75,.4)*(pow(s,900.)*4.+pow(s,12.)*.3);gl_FragColor=vec4(c,1.);}'})));
const grass=new T.TextureLoader().load('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAIAAACQkWg2AAACkElEQVR4nAXB2W7cVAAA0Lv7+trjbexkZhKlgaadqhLqCxIPPPAjvPIt/AIfxANCQkhIlZIiSugsnUwz492+9l3MOfDHn79bvY6LXZk/D9YAN2Bt2Qmfuz4ZeyNbO0FLKExfhB9/+zxbuGgy9vGvA/WoCKgfoaaowpR3pTxtWpE42bXLHHz3zeLLY+GlDpwgEQmtns3+oYbUYoqo62hpHZ8SgoZhdBi+vAnv/9gPhWIBX731yOFD4/oYu9MsYkMHMEfVbvBT1tUKN6qlpBMj4wSlYL5ij7+XaHkX6MlevfS68xReUG9G2AzPMv71t+HYWNUZEfJwwYw0x00rEkK6SsZL998/q9Wr8PNDkVwFjoB9ORR7Hd04fQnOm66rpZ9ygCbKIGlLyfzoeh3nx86fe9W5pQ5rjhJxMBXw6s18kKbYw3jpy7bvakvETFSHdppTay2BRFY6XvtGaspJlInH909agWDuDMPQHHXylSBexnAFeOLwgAE0dTkhhPgpdQM8SWtHHKZEthpOKFjSw4eGyMI0py5MxWFbYwREQgmFx4NuckU5FAlzA2Ynld14238KCAFCWCersD618cLra5WsvPOuFRG5XYfn3Ril7ulTZUe9fciFYDwgqM+tG/Eq760e4oX79HeDGOo7vd902QtxPjR6AKuXsWntadcYDdBinRSH2o6kOSuMMeZYlkpWUvV6MgghxBxaFm16F1CGvRCjzftnETl2MMSBXz7VlGKt7LsfbqMLDoDNLkW0cIAC+bZbvQldn8OffvneWh1l7v2vT7fvLtSgh0YZPclai5gaM7VnuVwHsrSykm2tUb4dwYC3902Y+uOoZaOsQQhg12eX11HzPC5fJ6f/xlGqUcHsxv8fslhrFmKnMbgAAAAASUVORK5CYII=');
grass.wrapS=grass.wrapT=T.RepeatWrapping;grass.repeat.set(300/1.28,300/1.28);grass.magFilter=T.NearestFilter;grass.colorSpace=T.SRGBColorSpace;grass.anisotropy=8;
const ground=new T.Mesh(new T.PlaneGeometry(300,300),new T.MeshLambertMaterial({map:grass}));
ground.rotation.x=-Math.PI/2;scene.add(ground);

const mats={};const mat=c=>mats[c]||(mats[c]=new T.MeshStandardMaterial({color:c,roughness:.85,flatShading:true}));
function part(g,geo,c,x,y,z){const m=new T.Mesh(geo,mat(c));m.position.set(x,y,z);g.add(m);return m;}
const box=(a,b,c)=>new T.BoxGeometry(a,b,c), ball=(r,d=1)=>new T.IcosahedronGeometry(r,d), cyl=(a,b,h,s=8)=>new T.CylinderGeometry(a,b,h,s);
const make={
 house(g){part(g,box(5,3,4),0xe8d5b0,0,1.5,0);part(g,new T.ConeGeometry(4,2.4,4),0xb5452f,0,4.2,0).rotation.y=Math.PI/4;part(g,box(1,1.8,.1),0x6b4226,0,.9,2.03);for(const x of[-1.6,1.6])part(g,box(.9,.9,.1),0x7fd4ff,x,1.7,2.03);part(g,box(.6,1.6,.6),0x8a8a8a,1.4,4.4,0);},
 tree(g){part(g,cyl(.25,.45,3),0x6b4226,0,1.5,0);[[0,3.8,0,1.6],[1,3.2,.3,1],[-.9,3.3,-.2,1.1],[0,4.9,0,1]].forEach(([x,y,z,r])=>part(g,ball(r),0x2f8f3a,x,y,z));},
 rock(g){part(g,ball(1,0),0x8d929b,0,.5,0).scale.set(1.3,.8,1);part(g,ball(.5,0),0x737984,1.2,.25,.3);},
 flower(g){const c=[0xff5c8a,0xffd23f,0xb57bff][rnd()*3|0];for(let i=0;i<7;i++){const x=rnd()*2-1,z=rnd()*2-1;part(g,cyl(.03,.03,.5,4),0x3b8a2e,x,.25,z);part(g,ball(.14,0),c,x,.55,z);}},
 bush(g){for(let i=0;i<30;i++){const m=part(g,new T.ConeGeometry(.08,.5+rnd()*.5,3),0x4cbb2f,rnd()*2-1,.3,rnd()*2-1);m.rotation.z=rnd()*.5-.25;}}
};

// ===== LOOK 1: تضاريس ومجسمات مفصّلة =====
const H0=(x,z)=>(Math.sin(x*.05)*Math.cos(z*.045)*5+Math.sin(x*.11+z*.07)*1.5)*T.MathUtils.smoothstep(Math.hypot(x,z),14,40);
// بحيرة LOOK 5
const LX=24,LZ=-30,WL=-.4, ss=T.MathUtils.smoothstep;
function H(x,z){let h=H0(x,z);if(LOOK>4){const d=Math.hypot(x-LX,z-LZ);if(d<32){h=T.MathUtils.lerp(.2,h,ss(d,20,32))-2.4*(1-ss(d,9,19));}}return h;}
const tg=new T.PlaneGeometry(300,300,150,150);tg.rotateX(-Math.PI/2);
{const p=tg.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,H(p.getX(i),p.getZ(i)));tg.computeVertexNormals();}
const land=new T.Mesh(tg,new T.MeshLambertMaterial({map:grass}));scene.add(land);
const blades=new T.InstancedMesh(new T.ConeGeometry(.07,.55,3),new T.MeshLambertMaterial({color:0x5fc234}),7000);
{const d=new T.Object3D();seed=11;for(let i=0;i<7000;i++){const x=rnd()*120-60,z=rnd()*120-60;d.position.set(x,H(x,z)+.22,z);d.rotation.set(rnd()*.4-.2,rnd()*6,rnd()*.4-.2);d.scale.setScalar(.6+rnd());d.updateMatrix();blades.setMatrixAt(i,d.matrix);}}
scene.add(blades);
const fine={
 house(g){part(g,box(5.6,.5,4.6),0x777b82,0,.25,0);part(g,box(5,3,4),0xf0dfbd,0,2,0);
  const s=new T.Shape();s.moveTo(-3,0);s.lineTo(0,2.2);s.lineTo(3,0);
  part(g,new T.ExtrudeGeometry(s,{depth:4.6,bevelEnabled:false}),0xa83e2c,0,3.5,-2.3);
  for(const x of[-2.52,2.52])for(const z of[-2.02,2.02])part(g,box(.22,3,.22),0x6b4226,x,2,z);
  part(g,box(1.2,2,.1),0x5a341c,0,1.5,2.04);part(g,ball(.08),0xffd23f,.35,1.45,2.12);part(g,box(1.8,.2,.8),0x8a8e95,0,.4,2.6);
  for(const x of[-1.6,1.6]){part(g,box(1.1,1.1,.1),0x6b4226,x,2.2,2.03);part(g,box(.9,.9,.12),0x8fdcff,x,2.2,2.04);part(g,box(.07,.9,.14),0x6b4226,x,2.2,2.05);part(g,box(1.2,.25,.35),0x8a5a30,x,1.5,2.15);for(let i=-1;i<2;i++)part(g,ball(.14,0),0xff5c8a,x+i*.35,1.72,2.18);}
  part(g,box(.6,1.8,.6),0x8d5a4a,1.5,5,0);part(g,box(.8,.2,.8),0x555555,1.5,5.95,0);},
 tree(g){part(g,cyl(.25,.55,3.4,10),0x6b4226,0,1.7,0);
  for(const a of[-.8,.8]){part(g,cyl(.08,.16,1.6),0x6b4226,a*.8,3.2,0).rotation.z=-a;}
  const c=[0x2f8f3a,0x3da845,0x257a32];for(let i=0;i<22;i++){const a=rnd()*6.28,r=rnd()*1.6;part(g,ball(.55+rnd()*.5),c[i%3],Math.cos(a)*r,3.6+rnd()*2.2,Math.sin(a)*r);}},
 rock(g){for(let i=0;i<5;i++){const m=part(g,ball(.4+rnd()*.7,1),[0x8d929b,0x737984,0x9a9ca0][i%3],rnd()*2-1,.3,rnd()*2-1);m.scale.y=.55+rnd()*.4;m.rotation.set(rnd(),rnd()*6,rnd());}},
 flower(g){const c=[0xff5c8a,0xffd23f,0xb57bff,0xff7a3d];for(let i=0;i<10;i++){const x=rnd()*2.4-1.2,z=rnd()*2.4-1.2,k=c[rnd()*4|0];part(g,cyl(.025,.035,.6,5),0x3b8a2e,x,.3,z);for(let j=0;j<6;j++)part(g,ball(.09,0),k,x+Math.cos(j)*.13,.62,z+Math.sin(j)*.13);part(g,ball(.08),0xfff3a0,x,.66,z);}},
 bush(g){for(let i=0;i<90;i++){const m=part(g,new T.ConeGeometry(.07,.5+rnd()*.7,3),i%2?0x4cbb2f:0x78d23c,rnd()*2.4-1.2,.35,rnd()*2.4-1.2);m.rotation.set(rnd()*.6-.3,0,rnd()*.6-.3);}}
};

// ===== شجر ماين كرافت: سنديان، سنديان كبير، بتولا =====
const BL=1.28;
function pix(fn){const c=document.createElement('canvas');c.width=c.height=16;const g=c.getContext('2d');
 for(let y=0;y<16;y++)for(let x=0;x<16;x++){const col=fn(x,y);if(col){g.fillStyle=col;g.fillRect(x,y,1,1);}}
 const t=new T.CanvasTexture(c);t.magFilter=T.NearestFilter;t.colorSpace=T.SRGBColorSpace;return t;}
const nz=(x,y)=>{const s=Math.sin(x*12.9898+y*78.233)*43758.5453;return s-Math.floor(s);};
const ptex=u=>{const t=new T.TextureLoader().load(u);t.magFilter=T.NearestFilter;t.colorSpace=T.SRGBColorSpace;return t;};
const tx_gold=ptex('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAADaUlEQVR4nCXM30/VdRzH8ef78z3AQT1qwglRm+OHzIEKQZ5i5U1Ni83lrHmJ08m8cBO1CwtiUxFPaG2kqy5MFJ2t1Wqt/HlRrZVbCrI2dZUmpFmOw0EyUw4/zvfz6qLHH/Cwk9ucDHGqL8fe3Vmg194ZtrbGfMmJt3rGbMOqiELgzt2QZ+ry6Dw+YZLR9Xqh+vvv4Woqo5zpM3PKsq1zyNYsd+q9kuG3wXHaNsV0+Ly3hfPzmPOYAYYEXS1FujV4n7pEHJfs+X/c+FKgpoaIvuwNLVEdpaw0yo+Xx/igNa49x8atqiKf5LFxCwVIlCyKgwcnJ3Y1TddUKO6ksqx92qn96IQVF8+gqiKCMF5OmNq7xwzzODw79qeMMGR757BF2jZO06Wfxlhem4dXho++lmFi8MYDyhfPpnnfkE2FhgNeeTbQ0sp8Qg9bO1MWmLCfj0yTx/j1+jifX/DmzHGwba4ufD/Mg0chuRHDA2d6ZUisqHSaOQOqK/Po6Jk0d2NgkpsD43z6g2xdfaBDbxbr9s17PLeikJqqKF9cxApnG+tXRjTlRX1tPssqo/RfyXCoNS6HIHUv5NV6p08uevPKsrCsEJMjeWLC1iTQ3ZSYnPJ0bI7pwMePbF7xbEI5/hgcxdKn52k0/S+7D49Zw1OSCwIaVhby5+37RAJHx/GMNb4QaMETOVy7NkVtTQ57PpywnY25uvLLFE7y7O1+aOA514eZPGfOpei/OsnV6xl2Nc3QiW9CizioXpZHGIKABfNjVJQGuOZk2to2xrS7abosAHlxtt9ZoibK0qp8LvWP8V5rkfZ1T5qy0HFswiLOs+PtEatYFMdGTs/Tt9+lePAwpGBmwGcXZFkPkcBxsKVIgwOjlJbOYkty2NbVO1UvibL7SMZMwpthJ5tzVLssF3C0dz+yPZtiwjztRx9aNnQcanlc2w6kbHWdKQxFTq5Y9fxctiRH7P2WuKzvYJ7KygtpTg5Z1xtF6u1N8/c/WQzHqV5vzhlr601fXfLWsn664sUxzp5Ps7gioLSkAFdSNoetHSnrai3SrYFREok4Ty7J5/Rlb0FgbHjRNCtmZL2xtydjhqisyKG8vIDm/cPmfh+4z5R5LDRKyuMY0HE0Y3hoqENDI8ZfabF5dUSS2L4/bWVlBTQnh6ylMVf/AdfRnKLkWL+mAAAAAElFTkSuQmCC');
const tx_oak=ptex('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAACwElEQVR4nDWSS1MbRxhFz9fdmhlpkAAhZEwQjxi/Qrkqlayyyi/IL01l4UUq21TKC2ftqtixAWNehthIRkgjzUx3f1ko+QO37j33yI/f7uj2Rk4dIs9213n+4piH2x0ebq7w68tT9jaXMAIAvU7OaDojTxPGRcWzvS7Gh0hVe7KG5eff/0Y18s1gjd/+/MDj7Q4HOz0Oz24RgXurTa4/FwhwdTOlLj2urDxRlemsYilLGWy0iVFRAFUEMNagwIfrW8z/dRBsw2Keft3l8tMcUKIqq3nKxbAABYwgsghSlK1eh+F4zlYvxwfl6HKECT4QQqCZJuzcb6OAAE/3uoQQObwYkjdTrAgCKAIiVHWNcw7jnKW3mqGioMpXvZxxMaeqKxJnqaMyK2s0KrOqxhrh7NMY5xzD2wJTVjV7G13OrwqyrEGMSll7RAyvjj6zvb5MVKXbbvHq5AbvI8CidTPBZGmD/nLKZFZBjFgLJ5djnmytkTQcS1kDH5QQldk88mhnBcRgjEFjxMSoC1BAljSo6wDG8fZiCBjenN/QaSX0l1vcFSVJwzCezjBGWOvkGBEBgXae8mVScHw15qcfdjm8GLM/aKMo02KOEcVagw+Rg511VBdT3fvLO5wo88pjbJNZVSOArwPeB47OxzwYdDFGcNYCEKOSJY5BL1+YCEJU8D7QylKMQLuV8njQIwQlakCMIca4uFKVSVFiRDAI7N1fJfjwH11PRLmdlrz/OKKVJRgRqtoTYgQxvHx9hcpCMpc6y/HVF7butUkTR+09Z/9MaLcSnDU8GCwzL2v+Oh2iCtbA94/6JA3LL38cY2ZlzazyfLff593pLQ3rFv4Dr09G7PbbgHCwvYYqzMqa0WTO8xdH7A9WMLubywhwPSrwQam8525estnPiSq8Pb8hSyzvPo6IMeKsZTSZ82R3jfWVJv8CD8pl2t9VWT4AAAAASUVORK5CYII=');
const tx_green=ptex('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAADOUlEQVR4nAXB20+TdxjA8e/zK9K+be25xRaoJbpSDmNDwWz3Ozl0y5JdaIzbxW73Pzk3h9v1Isz4D2wRqCxxtIVJFCilZ5AekL7vs89HsjdHVMWmXujL/J1LuvlbVbJLERUDhSctGVuwVB0X3dY5iSkfxdWqGGeI2W9HtLp1iglPWNRLfQFlY7ki0ZxH69sdjvf7ZD8N68FfffGOuHB7hwBA4cO7KT056pOaC2JKq1UR22F0IaBjNy5qvdiX6BUfgYRFfafHtfsp3Vk9ltCEm8JKTdQBB4dI2o+KYkRc5G6NqNpw1raJzXi0sFIXb8xNKO1FRYnlLC08qYkAuCD/eF9UbTYe78vQ5FJcG/91iUx4aTsdKv+cigDHhx3CaT9rv+wJNuBS4tM+jU9cxHEg/+uhiFHk4x8z6jhCe69D7d+uKLB4b1TfvDhmcGYjLkAMjWJHEAiNWzpsuYhcsSiuNEWmvrmkqENlsy+JuWFNz8VpHXYIJX28rXXZftaS1HWfolBeO5Wrn0dUjNB61WXioxhGMJyfKrEpt1Y3z0QdJTTqA2D7aUsik8Pabw+wz2H6q4TuPGtJIOHGcaBZ7mBSs0FG3vdTL/YkmvPo63wDVGkfdcnejGir8E6GfS6Cox5qrzpM3Y7r2sMDiWa8HO/1MCqw9UdNBKWx3RUQdv+u097t0XpzRvbLiB696IqIEkl7sQc2GME/4iaQ9GHyPx9I7ouE5m4lVIwLFaVR6kvsPS/RjEVjp8f178e1sNoQx3EorTRFjEP+97KEJ9yY+XtJbex2qb7sEJt2a7PUEwGKT2viDQ8RGvPh6ACxhfZ+j8nbEcU24NhsPDgUs59vEU57iWV91DfPZHopoTNfx1VEWHtUlkDqAhuPDiU641Y9h2apz+L9MWUwxPzdpMrCDxmNZDysPyjLB3eSWnn5lsG5DQK1rVMRDPEZS6vFrkx+ElN/2OL18yahcYtgchgTTrl5/tOeXPtuTE8qPZKzQcIZD7VCR2RISC369YLXhQygsNoQjBIatwhfdpNfPhLTLPfAMTi2TXjcDy6l9GddQIhOevXdic1Z22b0RkANsL68L8G0h/WHFbn6WUj/B4bdkE1vZ6juAAAAAElFTkSuQmCC');
const tx_birch=ptex('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAACZ0lEQVR4nFWSPVMTQRjHf8+B46C5i+TugoWRRI0jjLRa4GfRGbUG7RgzgQawSocW+qEoIURDAsyA3F64ZHUsOPNYXDxkq92d5+X/JsnQaOFWkV7/GwCqEAR+fh/EMeIIvh8AYKIIgCAMURTpdPYUlLBc5t9RVQq37yAiiIC1CVEUAYogeV15roxcXl4qgIhw1P+OqqKqlAKfojeLtQk6aRLAmAg/CHELRUCQNE0VlH6/y3CY0Gq16PePAGXp6RKrqyuU787huX6+WVC63Q7V2iOcs9Njfv/+RRAEeK7H6soKiwtPWFxYZHd3l83NLQbxIAc+HMUMLiLW15t0DvaQN69fqqKsra0xPTWNHwaYyMCEiuNMUanMc3R8iEg2ZmNjg16vhyMO8vbNK33//h2V+1VAic7PUVUQCMtzFG57qAIo1iYZb5Q4jvn10yLfOnu5iNXao0nx/0c5POzA5D8IyyDZ48fpWSai/ZlgonNEMr9ddxZQhqMBguB5pWsjrb3IayRNU/3ntYkiECiVSiAOqObNgjKyCaAYY0AhKIcZBQXCMKBQmL22aTQagGTBMpFBBBDhQe1xjmQaoHLvPtM3bl7jPRwNuFP0c02KXglrkwl0GNkLBnGcDTg+6SMIfpDlPTYmy7kIguC6xQy+Qvf7PkmS8OXLV9oHbWR5+Zl+3tmhUq0C4LlXgll7QRybq/wLbG9ts99uk9kiyPKL5zrlONTrdRofGox1DArVWj2nY6Izms0m4/GYRqPBcJiws/MJFZA0vdTT0xP+pCnbHz/SarWYmXHzZmsT4jjOLBMh8ANMbACYn3/IX8O+OMF/G8UNAAAAAElFTkSuQmCC');
const rings=pix((x,y)=>{const d=Math.max(Math.abs(x-7.5),Math.abs(y-7.5))|0;return d>6?'#4e3a20':d%2?'#9c7c48':'#b89762';});
const lm=(map,o)=>new T.MeshLambertMaterial(Object.assign({map},o));
const logMats=(side)=>({side:lm(side),top:lm(rings)});
const oakLog=logMats(tx_oak), birchLog=logMats(tx_birch);
const leafCut={alphaTest:.5,side:T.DoubleSide};
const oakLeaf=lm(tx_green,leafCut), birchLeaf=lm(tx_green,Object.assign({color:0xc4d4b4},leafCut)), goldLeaf=lm(tx_gold,leafCut);
function block(g,x,y,z,m){const b=new T.Mesh(box(BL,BL,BL),m);b.position.set(x*BL,(y+.5)*BL,z*BL);g.add(b);solid(g,x*BL,y*BL,z*BL,BL,BL,BL);}
function log(g,x,y,z,l,side){if(side){const b=new T.Mesh(box(BL,BL,BL).rotateZ(Math.PI/2),l.side);b.position.set(x*BL,(y+.5)*BL,z*BL);g.add(b);solid(g,x*BL,y*BL,z*BL,BL,BL,BL);return;}
 block(g,x,y,z,l.side);const t=new T.Mesh(new T.PlaneGeometry(BL,BL).rotateX(-Math.PI/2),l.top);t.position.set(x*BL,(y+1)*BL+.005,z*BL);g.add(t);}
function crown(g,y,r,m,trunkTop){for(let x=-r;x<=r;x++)for(let z=-r;z<=r;z++){
 if(r>1&&Math.abs(x)===r&&Math.abs(z)===r&&(r>2||rnd()<.6))continue;
 if(!x&&!z&&y<trunkTop)continue;block(g,x,y,z,m);}}
function plus(g,y,m){[[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(([x,z])=>block(g,x,y,z,m));}
function smallTree(g,l,m,h){for(let y=0;y<h;y++)log(g,0,y,0,l);crown(g,h-2,2,m,h);crown(g,h-1,2,m,h);crown(g,h,1,m,h);plus(g,h+1,m);}
const trees={
 tree(g){smallTree(g,oakLog,oakLeaf,4);},
 autumn(g){smallTree(g,oakLog,goldLeaf,4);},
 birch(g){smallTree(g,birchLog,birchLeaf,5);},
 big(g){for(let y=0;y<7;y++)log(g,0,y,0,oakLog);log(g,1,4,0,oakLog,true);log(g,1,0,0,oakLog);log(g,0,0,1,oakLog);
  crown(g,5,2,oakLeaf,7);crown(g,6,3,oakLeaf,7);crown(g,7,3,oakLeaf,7);crown(g,8,2,oakLeaf,7);plus(g,9,oakLeaf);}
};
Object.assign(make,trees);Object.assign(fine,trees);

const hx_dirt=ptex('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAIAAACQkWg2AAACyElEQVR4nAXB2XbSaAAA4OQnbAmEAAkkjUhbqIVCi3az4zjnzIwXnVvfZR7IN/HSM6OterQFbatsyZ99BbJAEr8PffPva1HWXG8Tbta9NgvhyvbdVAymUN1i6ZN+6+37m7NuEwMpxwsmoob9HM+yRcoLwmIWTKRFrrpFGBHLlGiGkg3nfg4jL7geTRkKF2UrWyQAxZQxnACpmMTzD2OIumImCVRjIap2pVJpsGy3xRC5TLFMPz95BhAU+AGiqcZpp/n/t/HpYctywzROfrq5C9HI9VF/4b4fCghIHHdhW9qgzQPHdCxdgrrOcRwSR1Bzrm4fms1mJsJm96OxpDW2mO42P5kJ6wSoug0Gvd0iQcqK3u50p7LVflR+/eoC3fjnh49+P++TJIVs1qKsvXx+pqqyalqYbDjpFFoukrPba45mfkDDC8Y8z8mqJaiOH6GCqO026qgkFnC8kAOYoihEidJdN8FyH27HeB7b4GkoK0mM4FnQ4ZnQ8xmG8Xz3fiLwHAvQJEbiZK/JH+3ye3zpz7OjmWIf7++0m5xiLg3D6v32UlTNVAy4Gn3Q4rFCpQZFCQAkhYSDg87Hr6MnB/tT3U3CDQKwBMPhzX+WLBV2WhGCzBUTiFAqVyjL9RZedD0a1+iSK82vPo9Yno2iiOPqJRzrH+zHmyiNJYa9BDtbjGU7/b3HKz+YyMaDaB12O5cv+sPhkK2Wrj5+iTNEGIZ5PCMI9km3AVJoQqZjKMyqJbKQB+zjHVPXnKUfJyCLxPUqKcn68McMIOg/fw1EqIB8nihX6+YqVi3779NBEqwUc+kubNO2nPWGrlT8NTg7fkqTeajYkumBHJGDmvMg6heD3rub77q16Hd3V+6Kocjlynv74euri54gyusgvJtK47kMBEEoMcx2raBommnYjWpu/vOOrFT9dczWa5d/HEMIkwRVffBi0KnR1C9IwpS1miZqSwAAAABJRU5ErkJggg==');
const hx_cob=ptex('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAIAAACQkWg2AAACYElEQVR4nC2SS0vzQBhG3wnBZKyFXpJocJK4Et1VdBPbZXf6t0UQKuKq4KLkRmE6GS/MZCZp6XyLfPuzOA/PQc/Pz0qpu7s7hNDLywvGGADu7+9d15VS1nVdVVUYhldXV0opSqnV0xhjSun19XXTNIvFwnEcpVRd18YYIcR2u82ybL1eG2MsADDGFEURhiFjfDgcNkKWZbnb7YIgYIwNBgMhRFVVnudxztFyuQSAKIoYY0opAEiSpNfgnEspCSGe5/VuQgi7aZrxeJznOSEkiqK2bT8+PqIoyrIMANI01VoDwGQyAYCyLK3lcokQms1mcRwXRUEpdRwny7K2beM4rqrq7OwMADjnlFJCiKW19n3/8/Mzz/OLiwsAmE6ng8HAdd2iKLbbrVKKc84Y67qOEGJTSgEAY/z9/W2MsSyLc66UIoQkSdI0zWq1cl3X9/2iKMqyRE9PT/t9m6bzv7+/r68vAOhlCCH9jP/qliWEmEwmltb68XHRNEIIYYwJgsBxnN1ut9lsepRzjhAKgmA+n2ut7TiOV6vVeDyu6/r8/LyqquPxKKVsmgZjjDGWUiqlwjA0xqRpaiOEjsfjz89P13VlWY5Go9PT0yRJuq57e3sDAKXUzc1Nn0xRFDalNAiCKIq01uv1mnN+e3urlGrbNgiCw+Hw+/sLAHmeM8Y8z7Pbtu1pSul0OlVKGWO01v3rJycnGOM8zwHg8vKyrmt7Npv1NGOsX/z6+ooxHg6HCCEppRDi4eGhruvNZmNZlv3+/p4kSVmWAMAY832fMSaE2O/3h8PBGBPHMcZ4NBr1vf0D5Puagufnu00AAAAASUVORK5CYII=');
const hx_furn=ptex('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAIAAACQkWg2AAACLklEQVR4nD2STU7zQAyG7ZlJmmYSGip+BDtgwQ1YIjacgmNwNC7Big1CYkNRWgmVP7UhM5M0HY+/xeirF168suXntY03NzfMDADM7JwDAK01IrZtCwBlWXrv+75n5qgrZj45OWHmPM9DCCH4JBl1nb24uOh7Nx7rEIK1djKZfH5+Nk2jnHPW2tPT06qqmqbx3htjiqJM03QymYxGI2b+/f1t2/bw8HC9XquyLPM8z7KsruvHx0ci2m63iAgAAJBlmdb69vY2hNA0DQCIYRjSVBnzN5vNtttt3/chBO89EUV659zLy0tRFMw8DIPw3iNKa7u3t7eus7E6hMDMzOy9b5rV09PTaDQCACJS4/E4TkdEAImIe3t7RMTMQoj1ei2lBOAkSZi5KArVtq0Q4vz8/P7+HiBImSilmDnaQEQi2mw2XddprReLhZJSElHTNMvl0jnHzNPp9O/vbxiGqqqMMUmSaK2ttQCQ57nKsuz6+rpt2/39/YgR7xhPKYQIIUTROTefz1UEFUJ8f38LIYhosVjA/zg7O0PEzWajtTbGWGsVEYUQELGu6+fnZyL6+vqK9Mx8dHSklLq6uiKiJEnKslTRlpTSGLNcLuPid981DMPBwcFqtaqqKopKSvnz8zOdTh8eHoQQQgit9Q7JOVfX9Xw+v7u7Oz4+ZmZljCmK4uPjQ0qZpmmapiGEXUP8yDg8yzLnnELk2Wz2/v5+eXmJiBE9cu6ylPL19bXrOmb+BxgjjCaHSWs3AAAAAElFTkSuQmCC');
const hx_door=ptex('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAgCAIAAACU62+bAAAE4klEQVR4nDXBTYgk5RkA4Pd9v++r+qq6uqv/ZnpndnZ211kdWGSJbIgH0QRCLh5U9BJEUJIQDJEVvHj1JCEkgiCYRDBLDoEgCnrRHBdiAgl7kV1118zsn2PPrt3T3VVdP13fz+vJ58H3fvfEcNCbzbNOOyIia62U0npmBwBeCQTvjWuWlU87yf7+oUw78d71vUAn2bywrkZQDAYR2SMzoyACJAHW4HK++Hx/IpEC6+HjT66+9sGnrz//WF1YKeXPH9/972fjzw5LZZxWnJfNIBY/e+QMO08H44lr3K/e/efbF57a3R5tntrcPJY45sXS/PIP/zg+CB84tXZ62Hn2zY+OFuVRbug/32yLQLz/6jOdiADoxTc+bJqmm8bDrvr8Lxe8Iwnu1xc/vfz2b4a9eK2naGu9R0TeQSeJon77rRd/GoYhADiGRKs0DVnGf/rFTzo6BADnWD60du3wEM5s94aDgRAcnBiAlGXRANN6L0VgZk63+7EOnFshoozjmL0Y9vz60ASSNob9yVFeVs2gH1ifP3BfSugYaTGrJ1NflCtZFMWqMdduTNX/Zw7YGmbmHz+8dTip9m/NgVAQOs/M/pEfnNA6kLFWQlInibJlde7sqUCCQtmKmRjOPbiTl4Y8//CVP19/52UiQ4AUBJqAs7IGoFmRrz/9+2u3D7TWloGIzr3wx8NF/fcLzxzNp54bgShn2SKvTBAE7CCW0aXXn2t1WvmylAjIcPXiSy1ZU0e0othZ5xBkUbDzcO7+NUFGa+hEPQRoGpOkiSm/3RqmfhgGUpVl+c20ysqV7A+SMptqKVrdHrHvpnrvzjjPzNZaGkXoAJIozrNqacTGIJ1MK+mYGfXeOG9nBTMDgAA8vtH51+WvT2x0AOCK3Gms18qf8dfK2kjfGPS+rQERBCJ7ICXCUAGilsToa6/ujG/N7x6deRSBUP71kv/RsQo8fw8ZfS+RRV5M5xKJZ6ZMJlfO398+GItm5eXu9sZ6NDvKm5bGKIBFTXEISRIlLTXqt5idm16Gk0kUUyeOs6Whx3aPHLMOSCpqAOKApvPqyvV7p7eGK+fneR2GChGtQQBYGSsBPKD/Yv8eMCIBewi13D3Z37udVasGAADZOx4NkkEXy3olyyxfFPbszkgQAxAAMLu1QbR3c3F2p48oAACRwdvGAjJQ2hskoUJgFYhQoRKoBOpYiQCEEFKBUsGibLQOYk2BliSEQGStAgDwCAAeSAJL770kms4Lx67fCa21iCiBZDafWiOEBkFEDCBpPM0ni1W3HQmBx3otBmYWjHR4VC6WNTXWccBKsAAk5PG9fNRNjXVr3ahprBSBErKoGgdu0I56/UR2e+lkVl/9amwdAgASH87yh3Y3K+NvHsyqlUPPHiEOxM7pYV0b+bdL5fl1c/LkSCEjCuuNJLE+Sv/9v1v3bfWYWRIZx0AoBXrv5ebxE6b41nsPoVouCwLR0ug9zGbVsB8WVUNE1nE7CavCZuVKPjy88bWjVqgFsk5beW0b8EqJdidOWqEO1HLlhrEWklVbb/ZrCVIUpdsahXEcEhF7T0RFuer31LDf1qEiAueYUF358sABy6QdScF7N+624hAFOMftSBNBIHExX2bgs8LYFRuC0Vr74G6Ov33ybN1Y+B4xSEUAYBwDABFYCwBeAIIg9Pwd6sGQD5Yb25MAAAAASUVORK5CYII=');
const hx_plank=ptex('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAIAAACQkWg2AAACaklEQVR4nCXSy27TQBSA4XNmJvbYYztx0oaicK2EkLhs2LCHNQKJ90A8B2/Do7BASF1UFPWWNIk9ju0Z2+M5LPoC/+LTjz9/fO66LpJShgKRABgAION1Y2QoGCIAIKIn6jp3/u9OeBBS4sG0TccuL/dZlsxnQShiJGbs2A0joFNSOfLbysg0EsYelFRJqJCLR48gipSxdl/o+7Dz4yyOa1OnsVotst9nV2Kzqdf7W84m82yCiLre7CoDwOeJQMS1Hh7Mgr22geD5VF5vavHi9OGrl5Or7f7JMicChuARLi53j09yRHTOEWFtjQcqtX339plouz4ifpwlO91UrTlK1e5gTd39vSnmScA5D4JYydR7Hx0nh7YRVWvqxmRxpEKBGDvn0jgwTbM6SojIA7VtBcAOnfMMyA3i1++1c/0yV8D4PFE3Rb0rzWTC/5wXnOM8jRA5Ik2TUB/abdmJj++fRzIl6Mzgu84sH8TH0xTv+Tkj8kSEiN5T0/ZrXQsC2FX7SCrwIHnIGCsasykqBgwRF/O41DZXwb7taaSmakQsJwjQ94dhxKZteRDC6AMUaRoSDQL8YiZvt5oRWy2na0D8/vU1eVjM1DJXhHB9p8tDzzkgQBoFy0VSlBYZbXULhEhefPrw9uK2OMqiMBDe+9Vyhlxsq/r5Sd67AYD+XpanT5dNW0WhBOBCl02qQhrBGr/WFec8lrz3w9nV5mSqRkezmTTGWOeta2kE4RjTVUNEWRw9XKR9399pY+vm9NmKMWEHW7VdURsAuL8Lv315k6UcgJW6Y5yO80yGAhG996bvC23yNN5VFgAQiSP7D/0gYTvEprFgAAAAAElFTkSuQmCC');
const hx_craft=ptex('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAIAAACQkWg2AAACzklEQVR4nAXBT2gcVRgA8O97f+bN7M6m280mcZcIJsS40agFhZoYlUIVQUgP4kHaSw+ePXnx5FE8eRDxoOJBDx68iAqi0LSWUgQ1bWqxzdaKbJJds7udnZmdmTcz733+fvjuG09sbaxKKaWUXFQ++PC79fYMNxYY2zvoN5vNixeeRwalsTovf965IRbmmo7jaK3TLP+n19149qHru0ePNf3Sisc7y1tbq9E0dhxXZ0V/HDTnGmI0juMUAJQjaOWRJc6x01n96MsdwcK3XzsTZegqGQbar1TnG3jv3rHIsqw24/57eLTcnmfoYKn9WaehPIFl/aRXN+LzT75lQraWGitri0QkEKmCrKbYr1GHW17lQQd7iqwBg7nVrFhs106/+PRhbzRfr94uLCOipNDNxuzB4QAB9rt/jyYPRtqEmRmnSTwJ/+pNv/jqqibuCifLC4GIUZpIJsPD3W6e0/Fdb2UZAATnSkmL9M7H34wmYXr/0jC4zQWItKCdK3fmmideetRb337rzg8Hv1y/24+mvuA/XbrlV9XF7VbtZOPazfKgO9C5EYrjy2efcpXEMvv0vfPnXll79eyp7v2AQ3lms6MccdDvtdoPtxa8WbkYjxOGiBXlCM5IuJ6wl6/+CQCmZFmOvu9LLrLdzxBAOTVHKAMkAMDYMtUlIRHRM6c6SZpNC2Bkxg+GSjpFnmqdEEOdpGAss5YynSepzrJsc3M9K4vhJOZArhSOkIYRF961r9/3PK/iqZJAFLb8/sdbfs1rNqrSwf5gEkyLfphIgb/v/TdTZUfHsVRqOHX3f/vDVVy8vr0xGAZ+xan5vjHmyTVCpGhwGYBeeG7JWtsKovbcQhiNT7+5iYQink6Vy4koiiZBpBmHEzVvkoFkloCVZe57bjCd5KUpJjEhiJ0re/XZOgBFQWgR6n7FrTJLmBfFzRv7wzCpVOXxKGaAAMwU5f+ktnGYa64IwgAAAABJRU5ErkJggg==');
// ===== بيت ماين كرافت =====
const plankM=lm(hx_plank), roofM=lm(hx_plank,{color:0xa87858}), cobM=lm(hx_cob), doorM=lm(hx_door), furnM=lm(hx_furn), craftM=lm(hx_craft);
const glassM=lm(pix((x,y)=>x===0||y===0||x===15||y===15||x===7||y===7?'#8a6a3a':(x+y===5||x+y===20)?'#e8ffff':'#8fc8dc'));
const lanternM=new T.MeshStandardMaterial({color:0xffd27a,emissive:0xffa030,emissiveIntensity:2.2});
function cell(g,w,h,d,x,y,z,m){const b=new T.Mesh(box(w*BL,h*BL,d*BL),m);b.position.set(x*BL,y*BL,z*BL);g.add(b);if(m!==doorM)solid(g,x*BL,(y-h/2)*BL,z*BL,w*BL,h*BL,d*BL);}
const brickM=lm(ptex('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAIAAACQkWg2AAAB2ElEQVR4nD2SzXLbMAyEFxTFn7iKZ+o+QU55zzxlzhn3kHoip1YkgqCAHtgYJwwxO+DuB3p5eXn8MZkZDc5hAADACEQEAFAAHx8fAFT17e3NH6fH98ufEAIzp5TMDN9VayUiMzMzhYUQzMwDeHh4WJYlpcTM9w0ACAghAFiWZRh91ztnblkWZhaRnHPO2TnXqjjQ4XBora3rGmNsramqEbyZ7fveWhMRERnHMeesqmZ2vV6JKKUkImXdfv46mZlf1xVQQHPOZrZtW60VjswsjOPhcJjned/30+lUmM3Mn99/AyBy8zwrDIBzrkdUSvm73Ho/f14BDMPgRYSImLm1lnMmolprtx5C6CmpKg1OVcfB++fn53uORDQMw7Isr6+vT09Px+PxPupkyODP5/M0TfcBMxMRER2Px3meRSSl9A0R27a5aZqYuRNgZlUtpZiZc67WKiKdg5mVUojI11pTSt0iEYlIF6uqiMQYb7dbjLE/jjH4LgVgZhuvMeZhGD7n6zzPcNQ1IQSWWmutTbyImNm6LiklrlJryzE5P3RktmsppZSSUkohyt78uq5GgKNSGXDdmapeLhc4UlUiUmCt/8/Mq2r/DwBgNzNm9t5/fX2Z2RgDfVcX/AMYS2D/PCyczQAAAABJRU5ErkJggg=='));
function chair(g,x,y,z){cell(g,1,.5,1,x,y+.25,z,brickM);cell(g,1,.5,.5,x,y+.75,z+.25,brickM);}
function mcHouse(g){const W=5,D=4,ins=(x,z)=>Math.abs(x)===W||Math.abs(z)===D;
 for(let x=-W;x<=W;x++)for(let z=-D;z<=D;z++){block(g,x,0,z,ins(x,z)?cobM:plankM);if(!ins(x,z))continue;block(g,x,-1,z,cobM);
  const corner=Math.abs(x)===W&&Math.abs(z)===D;
  for(let y=1;y<=3;y++){if(z===D&&(x===0||x===1)&&y<3)continue;
   const win=y===2&&((Math.abs(z)===D&&(Math.abs(x)===3))||(Math.abs(x)===W&&Math.abs(z)===1));
   if(corner)log(g,x,y,z,oakLog);else block(g,x,y,z,win?glassM:plankM);}}
 for(let i=0;i<=D+1;i++){const zs=i<D+1?[i-D-1,D+1-i]:[0];for(const z of zs)for(let x=-W-1;x<=W+1;x++)block(g,x,3+i,z,Math.abs(x)===W+1?cobM:roofM);
  if(i>0)for(const x of[-W,W])for(let z=i-D;z<=D-i;z++)block(g,x,3+i,z,plankM);}
 for(let y=1;y<=9;y++)block(g,3,y,-D-1,cobM);
 for(let x=-2;x<=3;x++)block(g,x,0,D+1,cobM);cell(g,2,.5,1,.5,.25,D+2,cobM);
 for(const x of[-2,3]){cell(g,.22,1,.22,x,1.5,D+1.35,oakLog.side);cell(g,.3,.35,.3,x,2.15,D+1.35,lanternM);}
 // الموقد والكرسي والطاولة والفرن
 for(const x of[-1,1])cell(g,.4,1.2,.8,x*.8,1.6,-D+.9,brickM);cell(g,2,.35,.8,0,2.37,-D+.9,brickM);
 cell(g,1.2,.15,.3,0,1.08,-D+1,oakLog.side);
 chair(g,0,1,-1);
 cell(g,.9,.9,.9,-W+1,1.45,-D+1,craftM);cell(g,.9,.9,.9,-W+1,1.45,-D+2,cobM);
 const f=new T.Mesh(new T.PlaneGeometry(.9*BL,.9*BL).rotateY(Math.PI/2),furnM);f.position.set((-W+1.46)*BL,1.45*BL,(-D+2)*BL);g.add(f);
}
make.house=fine.house=mcHouse;

// ===== ورود ماين كرافت =====
const flowerM=['data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABMElEQVR4nJ1SQUrDQBR9f4pdiAt3IgVBUKvQEpIa8QauRAQv4MpDWBV6DekhegulottgItQbCCW0MWSeiySYNpNI/fBh5s/8x/vvPyGJPEhCRLBKqOJl1eYSwH/ibwBmuVzORq8GyBqnnS5f9ncJ6IVnEUk1K4r4GxqzrsXR1xRN0Tjb2EQQh7D8j5JIZQYEvL02/dkcQ8TwtMYkChFEiZGogYFGeNQhBRA0EEQh/CTB1eTTuKLKEd7ah7y5XIc0FZ4Hr5X7rRBRwfbeZftgDVut+kUZX0kCAoyux/KtCDPLGoAFR+qk1qFmBtCpdwgopfIiuOQFMwABt+/wYugQAug4bTp/dHh8a5dnIWnMk36PWmu4dzbde4tV/1R+KAICwNNgLKcPPbZ2BCppGOcniR81+KsmMjbH9gAAAABJRU5ErkJggg==','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABhUlEQVR4nKWTv04bQRDGv12fSRelCklBMNQUIVawXUVn5Jo8AHJ4BZO3CMiPEOfyAPjoIRIFCg1CSkODIyTHonH+1HC7vxTOGR8+F5FHGq20s/PNfPPtGEDzmJ0r+38AZnVq08DkiTT21IwxuQAmDzmMQSBZ9GWrkElNX6d3Dyh4hTEslFBx1UtYlT/1MhU2Y2h078tmAJD0+09fyZ3T04s3co8TBbY4Dlb3VghWnOzqneqHjpkUXnWuIbB6NKzrrHVlUvCdqIIoaPDkREdviyMW3nsB8hOOR9X2Mni00S4BaLvzGg+jIU+4ACU4hd2EegzNTg08Y9AwhmZUwXu0Hl3zEMB4UOMgoVAykjX6+a2vYFjX11bPNKMKN+unct+tjEHHW9ZMyTmi4NQ4THj5sYcH7XQ2aEZVHF7hAWx2b6cqZygA41nwbwblD8uQoPL+i5nJwL2MmdaMtPZ8UeX2EmuLz6ZUmrRcGVN797nG5a+BnPM6f/8j9y/nLlNmLxw6381PlqS/zSY1Pzt62QIAAAAASUVORK5CYII=','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABC0lEQVR4nK2TzUrDQBSFv9sa3LmzKqj4060rQfAB1PhEVV9A3ftCrlz4AEVMBFEak1pX1oVtclyUSiQzycYDAwN3zuHcc++YJOogCTPz1lsuQhl1ZKdAE6FRoA5ld/O7NWXwrw5cbrwCApQeiezYaXGelVNAAGmoyVPK4PYBslNvn44xQp6F+rjvE+xu85yI7/jVLyLJeYq3E93drGj6eCCloXzvKlP43TxB93JZANHF0P7USlhwhiPAYH9zg89JXgmuVoACdq462ltbZWkxICeHYiYoqg7ciyToXnd0uLXO+3hKu92in7wQn48qFtx7YBD1MjMCouFgRj6rkt0tlJCMv5CJuDcyPH/sB8gRnvW2WtAZAAAAAElFTkSuQmCC','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABRUlEQVR4nJWSvUoDURCFv7kuYTEa8ScRQQsri9gKVla2PoM+gp34ABbqW/gG4ktYiYUBMQYEQU0wUYMkWUj2WCQrIbsr68At7jBn5nxzr0liPKK7mZElXCQYF2YVA7i04kq1qiAIVHmoKbFgFDaJANBofcicx2zOoxP0GSCK84XESV6KL/L1PcLQmCnu8OkO0xEmE0EQqODn8JZ2CRnwfXPFXH6aXq+XiBJr8Pj0TLvbp3t7SeggtzaDJHzfT0RI3kGzLUzM5X2+OgEmo7gwm9gg5gCgtFiwxnudUEar2UwVA8P3TzqhxP7FtjZOlpVWIynuQBKMqDyM++O3RMwoF3tGw9g8XdHW6jpCYGCKE0Qf0MW6G9wdvdr1S200CsrnJY3jZtqBBuLgYlvls5IU/mMHv+GAKYfcEGOSPZODzfPlP6dL4gclKQZ2Y/1hYAAAAABJRU5ErkJggg=='].map(u=>lm(ptex(u),leafCut));
function cross(g,x,z,m){for(const a of[Math.PI/4,-Math.PI/4]){const q=new T.PlaneGeometry(BL*.8,BL*.8).rotateY(a),n=q.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,0,1,0);const f=new T.Mesh(q,m);f.position.set(x,BL*.4,z);g.add(f);}}
make.flower=fine.flower=g=>{for(let i=0;i<5;i++)cross(g,rnd()*2.6-1.3,rnd()*2.6-1.3,flowerM[(i+(rnd()*4|0))%4]);};
// ===== التصادم =====
const solid=(g,x,y,z,w,h,d)=>(g.userData.s||(g.userData.s=[])).push([x-w/2,y,z-d/2,x+w/2,y+h,z+d/2]);
function solidsOf(b,o,a){let l=b.userData.s||[];
 if(o.t==='rock'){const q=new T.Box3().setFromObject(b);l=[[q.min.x,q.min.y,q.min.z,q.max.x,q.max.y,q.max.z]];}
 const c=Math.cos(a),s=Math.sin(a);
 return l.map(([x0,y0,z0,x1,y1,z1])=>{const X=[],Z=[];for(const x of[x0,x1])for(const z of[z0,z1]){X.push(o.x+x*c+z*s);Z.push(o.z-x*s+z*c);}
  return [Math.min(...X),y0,Math.min(...Z),Math.max(...X),y1,Math.max(...Z)];});}
const RAD=.34,TALL=2.4,UP=.7;
function near(x,z){const l=[];for(const i of items)if(Math.abs(i.o.x-x)<16&&Math.abs(i.o.z-z)<16){const y=i.g.position.y;for(const q of i.s)l.push([q[0],q[1]+y,q[2],q[3],q[4]+y,q[5]]);}return l;}
const over=(q,x,z,r=RAD)=>x+r>q[0]+.001&&x-r<q[3]-.001&&z+r>q[2]+.001&&z-r<q[5]-.001;
const blocked=(l,x,y,z,ox,oz)=>l.some(q=>q[4]>y+UP&&q[1]<y+TALL&&over(q,x,z)&&!over(q,ox,oz));

// ===== LOOK 2: خامات PBR =====
const tile=(t)=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t;};
const load=k=>tile(new T.TextureLoader().load(window.TEX[k]));
function paint(fn){const c=document.createElement('canvas');c.width=c.height=256;fn(c.getContext('2d'));return new T.CanvasTexture(c);}
const bricks=(base,gap,rows,cols)=>tile(paint(g=>{g.fillStyle=gap;g.fillRect(0,0,256,256);const h=256/rows,w=256/cols;seed=21;
 for(let r=0;r<rows;r++)for(let i=-1;i<cols;i++){const x=i*w+(r%2)*w/2;g.fillStyle=base;g.fillRect(x+3,r*h+3,w-6,h-6);const k=(i+cols)%cols;g.fillStyle=`rgba(0,0,0,${((r*7+k*3)%5)*.06})`;g.fillRect(x+3,r*h+3,w-6,h-6);}}));
// رطوبة على الخشب: خشونة 0.2 للمبلول و0.6 للجاف
const wet=paint(g=>{g.fillStyle='rgb(153,153,153)';g.fillRect(0,0,256,256);seed=33;g.fillStyle='rgb(51,51,51)';for(let i=0;i<14;i++){g.beginPath();g.ellipse(rnd()*256,rnd()*256,10+rnd()*30,8+rnd()*18,rnd()*3,0,7);g.fill();}});
const pbr=(map,o)=>new T.MeshStandardMaterial(Object.assign({map,bumpMap:map,bumpScale:1.5,roughness:.85},o));
const wood=pbr(load('wood'),{roughness:1,roughnessMap:wet});
wood.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\ndiffuseColor.rgb*=mix(.65,1.,smoothstep(.2,.6,roughnessFactor));');};
const stone=pbr(load('rock'),{}), wall=pbr(bricks('#e6d3ad','#8d7a5c',8,4),{}), roof=pbr(bricks('#b5452f','#4a1a12',10,8),{roughness:.6});
const skin={};[0x6b4226,0x5a341c,0x8a5a30].forEach(c=>skin[c]=wood);[0x777b82,0x8d929b,0x737984,0x9a9ca0,0x8a8e95].forEach(c=>skin[c]=stone);skin[0xf0dfbd]=skin[0x8d5a4a]=wall;skin[0xa83e2c]=roof;
// أرض: عشب مع طريق ترابي
hx_dirt.wrapS=hx_dirt.wrapT=T.RepeatWrapping;
const dirt=hx_dirt, soil=new T.MeshStandardMaterial({map:grass,roughness:.95});
soil.onBeforeCompile=s=>{s.uniforms.dirtMap={value:dirt};
 s.vertexShader='varying vec3 wp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwp=(modelMatrix*vec4(position,1.)).xyz;');
 s.fragmentShader='uniform sampler2D dirtMap;varying vec3 wp;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nvec2 bq=(floor(wp.xz/1.28)+.5)*1.28;float path=1.-step(2.5,abs(bq.x-sin(bq.y*.07)*6.));diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(dirtMap,wp.xz/1.28).rgb,path);');};
const plain=land.material;
// لا عشب مجسّم فوق الطريق
const all=blades.instanceMatrix.array.slice(), cut=all.slice();
for(let i=0;i<7000;i++){const x=all[i*16+12],z=all[i*16+14];if(Math.abs(x-Math.sin(z*.07)*6)<3)cut.fill(0,i*16,i*16+11);}
function skins(){const P=LOOK>1;land.material=P?soil:plain;blades.instanceMatrix.array.set(P?cut:all);blades.instanceMatrix.needsUpdate=true;
 for(const i of items)i.b.traverse(m=>{if(!m.isMesh)return;const b=m.userData.base||(m.userData.base=m.material);m.material=P&&skin[b.color.getHex()]||b;});}

// ===== LOOK 3: شمس غروب دافئة وظلال باردة =====
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.toneMappingExposure=1.1;
const hemi=scene.children.find(o=>o.isHemisphereLight);
const el=12*Math.PI/180, dir=new T.Vector3(-.35,0,-.94).normalize().multiplyScalar(Math.cos(el)).setY(Math.sin(el));
scene.add(sun.target);
sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-32,right:32,top:32,bottom:-32,near:1,far:220});
sun.shadow.bias=-.0004;sun.shadow.normalBias=.06;
const dusk=new T.Mesh(new T.SphereGeometry(390,32,16),new T.ShaderMaterial({side:T.BackSide,uniforms:{d:{value:dir}},
 vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform vec3 d;varying vec3 p;void main(){vec3 n=normalize(p);float h=clamp(n.y,0.,1.);vec3 c=mix(vec3(.9,.42,.18),vec3(.07,.12,.32),pow(h,.45));float s=max(dot(n,d),0.);c+=vec3(1.,.6,.25)*(pow(s,700.)*8.+pow(s,10.)*.7);gl_FragColor=vec4(c,1.);}'}));
scene.add(dusk);
const lamp=new T.PointLight(0xffa640,0,16,1.5);scene.add(lamp);
const glow=new T.MeshStandardMaterial({color:0xffd27a,emissive:0xffa030,emissiveIntensity:2.2});
function light(){const D=LOOK>2;
 dusk.visible=D;sun.castShadow=D;
 sun.color.set(D?0xffa858:0xfff0d0);sun.intensity=D?4:2.2;
 hemi.color.set(D?0x8fb0f0:0xbfdfff);hemi.groundColor.set(D?0x45405a:0x3f6b2a);hemi.intensity=D?1.2:1.8;
 if(!D){sun.position.set(30,50,20);sun.target.position.set(0,0,0);lamp.intensity=0;}
 const tm=D?T.ACESFilmicToneMapping:T.NoToneMapping;
 if(R.toneMapping!==tm){R.toneMapping=tm;post.children[0].material.needsUpdate=true;}
 land.receiveShadow=blades.receiveShadow=true;
 const shade=m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true;};
 hero.traverse(shade);
 for(const i of items){i.b.traverse(shade);if(D)i.b.traverse(m=>{if(m.isMesh&&(m.userData.base||m.material).color.getHex()===0x8fdcff)m.material=glow;});
  else i.b.traverse(m=>{if(m.material===glow)m.material=m.userData.base;});}
}
function follow(){const p=hero.position,sx=Math.round(p.x),sz=Math.round(p.z);
 sun.target.position.set(sx,p.y,sz);sun.position.copy(dir).multiplyScalar(100).add(sun.target.position);
 let best=null,bd=1e9;for(const i of items)if(i.o.t==='house'){const d=Math.hypot(i.o.x-p.x,i.o.z-p.z);if(d<bd){bd=d;best=i;}}
 lamp.intensity=best?25:0;if(best)lamp.position.set(best.o.x+Math.sin(best.g.rotation.y)*8,best.g.position.y+3.6,best.o.z+Math.cos(best.g.rotation.y)*4.8);}

// ===== عشب كثيف مجسّم يتبع الشخصية =====
function tuftGeo(){const p=[],n=[],uv=[],ix=[],r=.45,h=.8;
 [[-r,-r,r,r],[-r,r,r,-r]].forEach(([ax,az,bx,bz],k)=>{p.push(ax,0,az,bx,0,bz,ax,h,az,bx,h,bz);uv.push(0,0,1,0,0,1,1,1);for(let i=0;i<4;i++)n.push(0,1,0);const s=k*4;ix.push(s,s+1,s+2,s+1,s+3,s+2,s,s+2,s+1,s+1,s+2,s+3);});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);return g;}
const tuftTex=new T.TextureLoader().load('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAC1klEQVR4nC3SzW9UVRzH4c/v3Dt3OtPpy9BCQxCraJAQF0bjTiXRGnDl/+fOhWsTDQlNpYGkCCEujDEFSxO6KBHaTDszd+a+nXvO1wUun/1jP/34A85avPdM8wkJkcWlDPA0TSDICL6m01nEcLgkZTotMEvpLHRJi/mEJEmoipx5U5BmEapIDFBFT+oyDEftC1K6tGVNa4FuktJxhvNtJJ+NaUKFpWK/t6tSgTpGni3cVxMCwXU4vrKnQMDT8nx5W61qyrLASQ1mompLIuJGecf2s21JMLzUpWk9la/AIkGRF4Nt3ZxtGTFiBNy8KihijUs7vFjcVZKmDNd6SAJBVOBp+bMmo4oqtqys9UBAIpIswSWZcbh4XxHjw9k3tp/dFUAbApNxTdt61teXuZ5v2fnmI20c3bKoyKure4qJcAtZjxvNHTvdfCLFwOgkJ59WiICzyN+2o+X1PlE141FFjC1v3nusd45v2XiU4/q9DlnqcAjh+Lz7vZkZh4NdbZx8YcNhD4doW8/5qAAnAHxTk1nA5fUZZgYJ/FHfVeJSqsIzWOnwZ31PeV5xdlowuf6XQhMJwGRUIByWpLiDwQN5H5lPay6sd4nyrF8e0D38xECsXxpw+exLm45LZMb5B7/r3cnX9rj6Rf2VIS4KxvOCyXlJt58iJ6ZnJQc81GcLd0wm/kl3VM0Dn3Zu2+S0wrc1Qjxb+lXOOdhPt3Vl8pVZYrze2JNvIgCmhHreIsHSagZBtD4y3nyqj23LqrnHlbnnZvjOXvYfqMo9RwdjFEFRHC0/1JvjEjNwiXF88ZFmRcN86nl98YnyvMIJ8Wp1VyaY5g0CzIxsIQUnesuOpghg8O9xDoJ8VmMW+Wj2rblrk9s2y2vKecvmtQuEQuTTgmruWV3rg6DJI/NRQ9qBq+8PQWKWNzxf+k3u5eqOQhTtjLd9AWG0hcD+l8F4WtJM33p24pGgnHn+A9mm0OXmbSOjAAAAAElFTkSuQmCC');tuftTex.magFilter=T.NearestFilter;tuftTex.colorSpace=T.SRGBColorSpace;
const N=56, STEP=.54, lawn=new T.InstancedMesh(tuftGeo(),new T.MeshLambertMaterial({map:tuftTex,alphaTest:.4}),N*N);
lawn.receiveShadow=true;lawn.frustumCulled=false;scene.add(lawn);
const hash=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s);};
let tx=1e9,tz=1e9;const od=new T.Object3D();
function turf(force){const p=hero.position;if(!force&&Math.hypot(p.x-tx,p.z-tz)<4)return;tx=p.x;tz=p.z;
 const cx=Math.round(tx/STEP),cz=Math.round(tz/STEP),houses=items.filter(i=>i.o.t==='house');let k=0;
 for(let i=0;i<N;i++)for(let j=0;j<N;j++){const gx=cx+i-N/2,gz=cz+j-N/2,x=(gx+hash(gx,gz)-.5)*STEP,z=(gz+hash(gz,gx)-.5)*STEP;
  if(LOOK>1&&Math.abs(x-Math.sin(z*.07)*6)<2.9)continue;
  if(hash(gx+3,gz+7)>.05)continue;
  if(houses.some(h=>Math.hypot(h.o.x-x,h.o.z-z)<9.5))continue;
  if(LOOK>4&&Math.hypot(x-LX,z-LZ)<22&&H(x,z)<WL+.1)continue;
    od.position.set(x,LOOK>0?H(x,z):0,z);od.rotation.y=hash(gx+9,gz)*6.28;od.scale.setScalar(.7+hash(gx,gz+9)*.7);od.updateMatrix();lawn.setMatrixAt(k++,od.matrix);}
 lawn.count=k;lawn.instanceMatrix.needsUpdate=true;}

// ===== LOOK 4: غيوم ذات حجم وضباب بعيد، بلا مطر =====
const cu=dusk.material.uniforms;cu.k={value:0};cu.t={value:0};
dusk.material.fragmentShader=dusk.material.fragmentShader.replace('void main(){',`uniform float k,t;
float hs(vec3 q){return fract(sin(dot(q,vec3(17.1,113.5,57.7)))*43758.5453);}
float ns(vec3 q){vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
float den(vec3 q){q.x+=t*.03;float v=ns(q)*.6+ns(q*2.7)*.27+ns(q*7.)*.13;return smoothstep(.5,.72,v);}
void main(){`).replace('gl_FragColor=',`if(k>0.&&n.y>.02){float a=0.;vec3 col=vec3(0.);float j=hs(vec3(gl_FragCoord.xy,1.));
for(int i=0;i<7;i++){float y=1.+(float(i)+j)*.1;vec3 q=n*(y/(n.y+.12));float de=den(q*1.3)*.45;if(de>0.){float lit=clamp(1.-den(q*1.3+d*.35),0.,1.);vec3 cc=mix(vec3(.11,.13,.24),vec3(1.,.62,.28),lit*(.25+.75*pow(s,3.)));col+=(1.-a)*de*cc;a+=(1.-a)*de;}}
float gap=1.-.85*pow(s,25.);float fade=smoothstep(.02,.2,n.y)*gap;c=c*(1.-a*fade)+col*fade;}
gl_FragColor=`);
dusk.material.needsUpdate=true;
const haze=new T.Fog(0xb5704a,30,160);
// دمج القطع
function merge(g){const by=new Map();g.children.forEach(m=>{m.updateMatrix();const q=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();q.applyMatrix4(m.matrix);m.geometry.dispose();(by.get(m.material)||by.set(m.material,[]).get(m.material)).push(q);});
 g.clear();by.forEach((list,mt)=>{const o=new T.BufferGeometry();for(const [n,s] of [['position',3],['normal',3],['uv',2]]){const a=new Float32Array(list.reduce((t,q)=>t+q.attributes.position.count*s,0));let k=0;for(const q of list){a.set(q.attributes[n].array,k);k+=q.attributes.position.count*s;}o.setAttribute(n,new T.BufferAttribute(a,s));}list.forEach(q=>q.dispose());g.add(new T.Mesh(o,mt));});}
// السماء تُرسم بثلث الدقة
const daySky=scene.children.find(o=>o.isMesh&&o.material.side===T.BackSide);
const skyScene=new T.Scene();skyScene.add(dusk);
const srt=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false});
function drawSky(){const D=LOOK>2;daySky.visible=!D;scene.background=D?srt.texture:null;if(!D)return;
 const a=Math.max(1,rt.width/3|0),b=Math.max(1,rt.height/3|0);if(srt.width!==a||srt.height!==b)srt.setSize(a,b);R.setRenderTarget(srt);R.render(skyScene,cam);}
// ===== LOOK 5: ماء عميق =====
const wu={t:{value:0},d:{value:dir},hp:{value:new T.Vector3()}};
const water=new T.Mesh(new T.PlaneGeometry(40,40,80,80).rotateX(-Math.PI/2),new T.ShaderMaterial({uniforms:wu,
vertexShader:`uniform float t;varying vec3 w;varying vec2 l;varying float c;
void main(){vec3 p=position;l=p.xz;vec4 q=modelMatrix*vec4(p,1.);c=sin(q.x*.55+t*1.3)*.07+sin(q.z*.8-t*1.7+q.x*.3)*.05;q.y+=c;w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
fragmentShader:`uniform float t;uniform vec3 d,hp;varying vec3 w;varying vec2 l;varying float c;
float hs(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
void main(){if(length(l)>20.)discard;vec3 V=cameraPosition-w;float dist=length(V);V/=dist;
 float fade=1./(1.+dist*.05);vec2 q=w.xz*1.6+vec2(t*.7,t*.45);
 float dx=ns(q+vec2(.2,0))-ns(q-vec2(.2,0)),dz=ns(q+vec2(0,.2))-ns(q-vec2(0,.2));
 vec3 N=normalize(vec3(-cos(w.x*.55+t*1.3)*.05-dx*.5*fade,1.,-cos(w.z*.8-t*1.7)*.05-dz*.5*fade));
 float F=.02+.98*pow(1.-max(dot(N,V),0.),5.);vec3 R=reflect(-V,N);R.y=abs(R.y);
 float s=max(dot(R,d),0.);vec3 sky=mix(vec3(.9,.42,.18),vec3(.07,.12,.32),pow(clamp(R.y,0.,1.),.45));
 vec2 cp=R.xz/(R.y+.12);float cl=smoothstep(.5,.75,ns(cp*1.4+t*.03)*.7+ns(cp*4.)*.3)*smoothstep(.03,.25,R.y)*(1.-pow(s,25.));
 sky=mix(sky,vec3(.11,.13,.24),cl*.8);sky+=vec3(1.,.6,.25)*pow(s,10.)*.7;
 vec3 deep=vec3(.003,.035,.042);
 deep+=vec3(0.,.22,.12)*pow(max(dot(-V.xz,normalize(d.xz))/max(length(V.xz),.01),0.),3.)*smoothstep(.0,.11,c);
 vec3 col=mix(deep,sky,F)+vec3(1.,.7,.35)*pow(s,mix(60.,400.,fade))*5.*step(.45,ns(q*5.));
 vec2 sh=w.xz-hp.xz+normalize(d.xz)*1.2;col*=1.-.5*(1.-smoothstep(.4,1.3,length(sh)));
 col=mix(col,vec3(.46,.16,.07),smoothstep(30.,160.,dist));
 gl_FragColor=vec4(col,1.);}`}));
water.position.set(LX,WL,LZ);scene.add(water);
let wet5=false;
function lake(){const on=LOOK>4;water.visible=on;if(on===wet5)return;wet5=on;const p=tg.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,H(p.getX(i),p.getZ(i)));p.needsUpdate=true;tg.computeVertexNormals();tg.computeBoundingSphere();}
// ===== LOOK 7: جزيئات GPU: نار ودخان وشرر ويراعات =====
const FX=0,FZ=9, fire=new T.Group();scene.add(fire);
for(let i=0;i<4;i++){const m=part(fire,cyl(.13,.13,1.4,6),0x3a2314,0,.18,0);m.rotation.set(0,i*.8,Math.PI/2);}
for(let i=0;i<9;i++)part(fire,ball(.2,0),0x6d7078,Math.cos(i*.7)*.85,.1,Math.sin(i*.7)*.85);
fire.position.set(FX,0,FZ);
const flameLight=new T.PointLight(0xff7a22,0,14,1.5);flameLight.position.set(FX,1.2,FZ);scene.add(flameLight);
const pu={t:{value:0}};
function cloudOf(max,kind,add){const g=new T.BufferGeometry(),pos=new Float32Array(max*3),se=new Float32Array(max);for(let i=0;i<max;i++)se[i]=Math.random();
 g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('se',new T.BufferAttribute(se,1));
 const m=new T.ShaderMaterial({uniforms:pu,transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending,
 vertexShader:`uniform float t;attribute float se;varying float a,s;
 void main(){vec3 p=position;s=se;float r=fract(se*37.);
 ${kind==='smoke'?'a=fract(t*.18+se);p+=vec3(a*a*2.2+sin(se*40.+a*5.)*.3,a*4.5,cos(se*23.+a*4.)*.35);float z=.35+a*1.5;'
 :kind==='fire'?'a=fract(t*(r<.8?1.3:.5)+se);float an=se*91.;float h=r<.8?a*1.5:a*4.;p+=vec3(cos(an)*.45*(1.-a)+sin(t*3.+an)*.1*a,h+.2,sin(an)*.45*(1.-a));float z=r<.8?.55*(1.-a):.07;'
 :'a=.5+.5*sin(t*2.+se*60.);p+=vec3(sin(t*.3+se*50.)*2.,sin(t*.7+se*20.)*.5,cos(t*.25+se*70.)*2.);float z=.09;'}
 vec4 v=modelViewMatrix*vec4(p,1.);gl_PointSize=min(z*700./-v.z,90.);gl_Position=projectionMatrix*v;}`,
 fragmentShader:`varying float a,s;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float k=1.-d*d;
 ${kind==='smoke'?'gl_FragColor=vec4(mix(vec3(.12,.1,.11),vec3(.55,.4,.33),a),k*.45*(1.-a)*smoothstep(0.,.1,a));'
 :kind==='fire'?'gl_FragColor=vec4(mix(vec3(6.,3.,.7),vec3(2.5,.35,.02),a),k*(1.-a));'
 :'gl_FragColor=vec4(vec3(2.5,3.,.8),k*a);'}}`});
 const o=new T.Points(g,m);o.frustumCulled=false;scene.add(o);return o;}
const smoke=cloudOf(264,'smoke'), flames=cloudOf(110,'fire',true), flies=cloudOf(60,'fly',true);
{const p=flames.geometry.attributes.position;for(let i=0;i<110;i++)p.setXYZ(i,FX,0,FZ);
 const q=flies.geometry.attributes.position;seed=55;for(let i=0;i<60;i++){const x=rnd()*40-20,z=rnd()*40-30;q.setXYZ(i,x,.6+rnd()*1.8,z);}}
function effects(){const on=LOOK>6;fire.visible=smoke.visible=flames.visible=false;flies.visible=on;flameLight.intensity=0;if(!on)return;
 const src=[[FX,.9,FZ]];for(const i of items)if(i.o.t==='house'&&src.length<11){const c=Math.cos(i.o.r),s=Math.sin(i.o.r);{const a=Math.round(i.o.r/(Math.PI/2))*Math.PI/2,cc=Math.cos(a),ss2=Math.sin(a);src.push([i.o.x+3.84*cc-6.4*ss2,i.g.position.y+13,i.o.z-3.84*ss2-6.4*cc]);}}
 const p=smoke.geometry.attributes.position;let k=0;for(const e of src)for(let j=0;j<24;j++)p.setXYZ(k++,e[0],e[1],e[2]);p.needsUpdate=true;smoke.geometry.setDrawRange(0,k);}
let items=[];
function place(o){if(o.t==='block'||o.t==='bed'){addProp(o);return;}const g=new T.Group();seed=o.s;const a=new T.Group(),b=new T.Group();make[o.t](a);seed=o.s;fine[o.t](b);merge(a);merge(b);g.add(a,b);g.position.set(o.x,0,o.z);g.rotation.y=trees[o.t]||o.t==='house'?Math.round(o.r/(Math.PI/2))*Math.PI/2:o.r;scene.add(g);items.push({o,g,a,b,s:solidsOf(b,o,g.rotation.y)});if(o.t==='house')houseExtras(items[items.length-1]);look();}
function look(){const L=LOOK>0;ground.visible=!L;land.visible=blades.visible=L;extra.forEach(m=>m.visible=L);
 for(const i of items){i.a.visible=!L;i.b.visible=L;i.g.position.y=L?H(i.o.x,i.o.z):0;}
 skins();light();lake();effects();blades.visible=false;cu.k.value=LOOK>3?1:0;scene.fog=LOOK>3?haze:null;turf(true);}
const save=()=>{try{localStorage.world3=JSON.stringify(items.map(i=>i.o).filter(o=>!o.fixed));}catch(e){}};

const hero=new T.Group();scene.add(hero);const extra=[];
// شخصية بسكن ماين كرافت
const mcTex=new T.TextureLoader().load(window.SKIN);mcTex.magFilter=mcTex.minFilter=T.NearestFilter;mcTex.generateMipmaps=false;mcTex.colorSpace=T.SRGBColorSpace;
const sm=new T.MeshLambertMaterial({map:mcTex,alphaTest:.5}), PX=.08;
function cube(wd,h,d,u,v,grow){const g=box((wd+grow)*PX,(h+grow)*PX,(d+grow)*PX),a=g.attributes.uv;
 [[u+d+wd,v+d,d,h],[u,v+d,d,h],[u+d,v,wd,d],[u+d+wd,v,wd,d],[u+d,v+d,wd,h],[u+2*d+wd,v+d,wd,h]].forEach(([x,y,fw,fh],f)=>{for(let k=0;k<4;k++){const n=f*4+k;a.setXY(n,(x+a.getX(n)*fw)/64,1-(y+(1-a.getY(n))*fh)/64);}});
 return new T.Mesh(g,sm);}
function piece(parent,y,wd,h,d,base,over,grow){for(const [uv,gr] of [[base,0],[over,grow]]){const m=cube(wd,h,d,uv[0],uv[1],gr);m.position.y=y*PX;parent.add(m);}}
const pivot=(x,y)=>{const p=new T.Group();p.position.set(x*PX,y*PX,0);hero.add(p);return p;};
piece(pivot(0,0),28,8,8,8,[0,0],[32,0],1);piece(pivot(0,0),18,8,12,4,[16,16],[16,32],.5);
const legs=[pivot(-2,12),pivot(2,12)], arms=[pivot(-6,22),pivot(6,22)];
piece(legs[0],-6,4,12,4,[0,16],[0,32],.5);piece(legs[1],-6,4,12,4,[16,48],[0,48],.5);
piece(arms[0],-4,4,12,4,[40,16],[40,32],.5);piece(arms[1],-4,4,12,4,[32,48],[48,48],.5);
// وضع المجسم حيث تصوّب
function aim(){const d=cam.getWorldDirection(new T.Vector3()),q=new T.Vector3();
 for(let t=2;t<35;t+=.4){q.copy(cam.position).addScaledVector(d,t);if(q.y<=(LOOK?H(q.x,q.z):0))return q;}
 return q.set(hero.position.x-Math.sin(yaw)*9,0,hero.position.z-Math.cos(yaw)*9);}
document.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{
 const t=b.dataset.add,q=aim(),p=hero.position;let dx=q.x-p.x,dz=q.z-p.z;const l=Math.hypot(dx,dz)||1,min=t==='house'?14:trees[t]?6:2.5;
 if(l<min){dx=-Math.sin(yaw)*min;dz=-Math.cos(yaw)*min;}
 place({t,x:p.x+dx,z:p.z+dz,r:yaw,s:1+(Math.random()*1e6|0)});save();});
undo.onclick=()=>{const i=items.pop();if(i){scene.remove(i.g);i.g.traverse(m=>m.geometry&&m.geometry.dispose());save();}};

LOOK=9;look();
let jx=0,jy=0,jid=null,yaw=0,cid=null,lx=0,walk=0;
const move=e=>{const r=joy.getBoundingClientRect();let x=(e.clientX-r.left-55)/45,y=(e.clientY-r.top-55)/45,l=Math.max(1,Math.hypot(x,y));jx=x/l;jy=y/l;dot.style.transform=`translate(${jx*35}px,${jy*35}px)`;};
joy.onpointerdown=e=>{jid=e.pointerId;joy.setPointerCapture(jid);move(e);};
joy.onpointermove=e=>{if(e.pointerId===jid)move(e);};
joy.onpointerup=joy.onpointercancel=()=>{jid=null;jx=jy=0;dot.style.transform='';};
let pitch=-.25,view=0,jh=0,vy=0,ly=0,prevYaw=0,bob=0;
R.domElement.onpointerdown=e=>{if(cid===null){cid=e.pointerId;lx=e.clientX;ly=e.clientY;}};
addEventListener('pointermove',e=>{if(e.pointerId!==cid)return;yaw-=(e.clientX-lx)*.006;pitch=T.MathUtils.clamp(pitch-(e.clientY-ly)*.005,-1.25,1.1);lx=e.clientX;ly=e.clientY;});
addEventListener('pointerup',e=>{if(e.pointerId===cid)cid=null;});addEventListener('pointercancel',e=>{if(e.pointerId===cid)cid=null;});
jump.onpointerdown=()=>{if(jh<=0)vy=8;};
eye.onclick=()=>{view=(view+1)%3;cross.style.display=view===2?'none':'block';};
const camPos=new T.Vector3(),head=new T.Vector3();let fresh=true;
function camera(dt){const p=hero.position,film=LOOK>7;
 const moving=Math.hypot(jx,jy)>.1&&jh<=0;bob=film&&moving?Math.sin(walk*2)*.04:0;
 head.set(p.x,p.y+2.3+bob,p.z);const d=new T.Vector3(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));
 hero.visible=view!==1;
 const want=head.clone();if(view===0)want.addScaledVector(d,-8);if(view===2)want.addScaledVector(d,8);
 if(view!==1){const l=near(p.x,p.z),v=want.clone().sub(head),q3=new T.Vector3();
  for(let t=.05;t<=1;t+=.04){q3.copy(head).addScaledVector(v,t);if(l.some(q=>q3.y>q[1]&&q3.y<q[4]&&over(q,q3.x,q3.z,.15))){want.copy(head).addScaledVector(v,Math.max(0,t-.08));break;}}}
 if(view!==1)want.y=Math.max(want.y,(LOOK?H(want.x,want.z):0)+.9);
 if(!film||view===1||fresh)camPos.copy(want);else camPos.lerp(want,1-Math.exp(-dt*14));fresh=false;
 cam.position.copy(camPos);cam.lookAt(view===0?head.clone().addScaledVector(d,10):view===1?want.clone().add(d):head);
 const fov=film&&view===1?70:60;if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix();}
 let dy=yaw-prevYaw;prevYaw=yaw;post.children[0].material.uniforms.b.value=film?T.MathUtils.clamp(dy*.12,-.012,.012):0;}
let amp=0;hero.rotation.y=Math.PI;
function step(dt){
 const m=Math.hypot(jx,jy);
 if(m>.1){let x=jx*Math.cos(yaw)+jy*Math.sin(yaw),z=-jx*Math.sin(yaw)+jy*Math.cos(yaw);
  if(view===2){x=-x;z=-z;}
  const to=Math.atan2(x,z)-hero.rotation.y;hero.rotation.y+=Math.atan2(Math.sin(to),Math.cos(to))*Math.min(1,dt*14);
  const p=hero.position,sp=(m>.95?9:6)*dt,l=near(p.x,p.z);
  const nx=T.MathUtils.clamp(p.x+x*sp,-140,140);if(!blocked(l,nx,p.y,p.z,p.x,p.z))p.x=nx;
  const nz2=T.MathUtils.clamp(p.z+z*sp,-140,140);if(!blocked(l,p.x,p.y,nz2,p.x,p.z))p.z=nz2;
  walk+=dt*10*m;}
 const p=hero.position,l=near(p.x,p.z),base=LOOK?H(p.x,p.z):0;let floor=base;
 for(const q of l)if(q[4]<=p.y+UP&&q[4]>floor&&over(q,p.x,p.z))floor=q[4];
 const was=jh===0&&vy<=0;vy-=22*dt;let ny=p.y+vy*dt;
 if(vy>0)for(const q of l)if(q[1]>=p.y+TALL-.05&&q[1]<ny+TALL&&over(q,p.x,p.z)){ny=q[1]-TALL;vy=0;}
 if(ny<=floor||(was&&ny-floor<UP)){ny=floor;vy=0;jh=0;}else jh=1;
 p.y=ny;
 amp+=((m>.1?Math.min(1,m):0)-amp)*Math.min(1,dt*10);const s=Math.sin(walk)*.75*amp+(jh>0?.5:0);legs[0].rotation.x=s;legs[1].rotation.x=-s;arms[0].rotation.x=-s;arms[1].rotation.x=s;
}
// ===== البابان المتحركان =====
const flameM=new T.MeshBasicMaterial({map:pix((x,y)=>nz(x,y)*14>16-y?null:y>11?'#fff2a0':y>7?'#ffb020':'#f05a10'),alphaTest:.5,side:T.DoubleSide});
function houseExtras(i){const g=i.g;i.doors=[-1,1].map(s=>{const p=new T.Group();p.position.set((.5+s)*BL,BL,4*BL);const m=new T.Mesh(box(BL,2*BL,.16),doorM);m.position.set(-s*BL/2,BL,0);p.add(m);g.add(p);return{p,s,a:0};});
 const f=fire.clone();f.visible=true;f.position.set(0,BL,-3*BL);f.scale.setScalar(.75);
 const fl=cloudOf(110,'fire',true);fl.visible=true;f.add(fl);const l=new T.PointLight(0xff8a30,14,11,1.4);l.position.set(0,1,.6);f.add(l);g.add(f);i.fire=f;}
function animHouses(dt,now,who){for(const i of items){if(!i.doors)continue;const c=Math.cos(i.g.rotation.y),s=Math.sin(i.g.rotation.y),dx=i.o.x+.64*c+5.12*s,dz=i.o.z-.64*s+5.12*c;
 const open=who.some(h=>Math.hypot(h.position.x-dx,h.position.z-dz)<3.2);
 for(const d of i.doors){d.a+=((open?1:0)-d.a)*Math.min(1,dt*4);d.p.rotation.y=-d.s*d.a*1.75;}}}
// ===== نظام المشاهد: المشهد كله من scene.json =====
const SCENE=window.SCENE||{};
const texOf=u=>{const t=ptex(u);return t;};
function addProp(o){const g=new T.Group(),a=new T.Group(),b=new T.Group();g.add(a,b);let s=[];
 if(o.t==='block'){const url=(window.TX||{})[o.n];if(!url)return;const m=new T.Mesh(box(BL,BL,BL),lm(texOf(url),{alphaTest:.5}));m.position.y=((o.y||0)+.5)*BL;m.castShadow=m.receiveShadow=true;g.add(m);
  s=[[o.x-BL/2,(o.y||0)*BL,o.z-BL/2,o.x+BL/2,((o.y||0)+1)*BL,o.z+BL/2]];}
 else{if(!window.BEDTX)return;const m=lm(texOf(window.BEDTX),{alphaTest:.5}),P=BL/16;
  const uvs=(q,f,c)=>{const t=q.attributes.uv;c.forEach(([x,y],k)=>t.setXY(f*4+k,x/64,1-y/64));},rc=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x0,y1],[x1,y1]];
  const q=box(16*P,6*P,32*P);[[[22,38],[22,6],[28,38],[28,6]],[[6,6],[6,38],[0,6],[0,38]],rc(6,6,22,38),rc(28,6,44,38),rc(22,6,38,0),rc(6,6,22,0)].forEach((c,f)=>uvs(q,f,c));
  const top=new T.Mesh(q,m);top.position.y=6*P;top.castShadow=true;g.add(top);
  [[-1,-1,0,38],[1,-1,12,38],[-1,1,0,44],[1,1,12,44]].forEach(([sx,sz,u,v])=>{const l=box(3*P,3*P,3*P);for(let f=0;f<6;f++)uvs(l,f,f===2?rc(u+3,v,u+6,v+3):f===3?rc(u+6,v,u+9,v+3):rc(u,v+3,u+3,v+6));const k=new T.Mesh(l,m);k.position.set(sx*6.5*P,1.5*P,sz*14.5*P);g.add(k);});
  s=[[o.x-.64,0,o.z-1.28,o.x+.64,.72,o.z+1.28]];}
 g.position.set(o.x,0,o.z);scene.add(g);items.push({o,g,a,b,s});look();}
function neck(ch){const h=ch.children[0];h.position.y=24*PX;h.children.forEach(m=>m.position.y-=24*PX);return h;}
function rig(c){const head=neck(c),[,body,l0,l1,a0,a1]=c.children,up=new T.Group();up.position.y=12*PX;c.add(up);
 for(const o of[head,body,a0,a1]){o.position.y-=12*PX;up.add(o);}return{c,head,up,legs:[l0,l1],arms:[a0,a1]};}
const base=hero.clone(true);rig(hero);
// ===== التفاعلات: مجسمات بكسلية من صنعنا، بدون إيموجي =====
const PIX={vein:['..#.#..','..#.#..','###.###','.......','###.###','..#.#..','..#.#..'],
 heart:['.##.##.','#######','#######','.#####.','..###..','...#...'],
 ask:['.###.','#...#','...#.','..#..','.....','..#..'],bang:['##','##','##','##','..','##'],
 z:['#####','...#.','..#..','.#...','#####'],note:['..###','..#.#','..#..','..#..','###..','###..'],
 bulb:['.###.','#####','#####','.###.','.#.#.','.###.'],drop:['.#.','.#.','###','###','.#.']};
const fxM={};const flat=c=>fxM[c]||(fxM[c]=new T.MeshBasicMaterial({color:c}));
function voxel(name,color,px){const g=new T.Group(),m=PIX[name];m.forEach((row,y)=>[...row].forEach((v,x)=>{if(v!=='#')return;const q=new T.Mesh(box(px,px,px),flat(color));q.position.set((x-(row.length-1)/2)*px,((m.length-1)/2-y)*px,0);g.add(q);}));return g;}
function makeFx(head){const on=(p,o)=>{o.visible=false;p.add(o);return o;},many=(n,f)=>Array.from({length:n},f);
 const patch=(x,c)=>{const q=new T.Mesh(box(.14,.07,.02),flat(c));q.position.set(x,.2,.375);return q;};
 const vein=voxel('vein',0xff2a1a,.04);vein.position.set(.27,.58,.41);
 return{vein:on(head,vein),blush:[on(head,patch(-.2,0xff6f8a)),on(head,patch(.2,0xff6f8a))],
  sweat:on(head,voxel('drop',0x7fd0ff,.05)),
  steam:many(8,()=>on(scene,new T.Mesh(box(.12,.12,.12),new T.MeshBasicMaterial({color:0xdddddd,transparent:true})))),
  splash:many(6,()=>on(scene,new T.Mesh(box(.06,.06,.06),flat(0x6fc8ff)))),
  hearts:many(4,()=>on(scene,voxel('heart',0xff3b6b,.045))),zs:many(3,()=>on(scene,voxel('z',0x9fdcff,.055))),
  notes:many(3,()=>on(scene,voxel('note',0xffd23f,.05))),
  ask:on(scene,voxel('ask',0xffe14a,.09)),bang:on(scene,voxel('bang',0xff4030,.09)),bulb:on(scene,voxel('bulb',0xffb400,.08))};}
function fxTick(f,mood,el,x,y,z,yaw){const face=o=>o.lookAt(cam.position.x,o.position.y,cam.position.z);
 const show=(o,v)=>{(Array.isArray(o)?o:[o]).forEach(q=>q.visible=v);return v;};
 const pop=v=>v<.25?v/.25*1.3:v<.4?1.3-(v-.25)*2:1;
 if(show(f.vein,mood==='angry'))f.vein.scale.setScalar(pop(Math.min(el,1))*(1+Math.max(0,S(el*9))*.25));
 show(f.blush,mood==='love'||mood==='shy');
 if(show(f.sweat,mood==='sweat'||mood==='shy')){const u=(el*.7)%1;f.sweat.position.set(.34,.6-u*.4,.4);}
 if(show(f.steam,mood==='angry'))f.steam.forEach((q,i)=>{const u=(el*1.1+i/8)%1,d=i%2?1:-1;q.position.set(x+Math.cos(yaw)*d*(.4+u*.5),y+u*.6,z-S(yaw)*d*(.4+u*.5));q.scale.setScalar(.5+u);q.material.opacity=.7*(1-u);});
 if(show(f.splash,mood==='cry'))f.splash.forEach((q,i)=>{const u=(el*1.7+i/6)%1,a=i*1.05;q.position.set(x+S(yaw)*.7+Math.cos(a)*u*.6,H(x,z)+.05+S(u*3.14)*.3,z+Math.cos(yaw)*.7+S(a)*u*.6);q.scale.setScalar(1-u*.6);});
 const rise=(list,name,speed,spread)=>{if(!show(list,mood===name))return;list.forEach((q,i)=>{const u=(el*speed+i/list.length)%1;q.position.set(x+S(u*6+i*2)*spread,y-.2+u*1.3,z+Math.cos(i*2.4)*spread*.5);q.scale.setScalar(.4+S(u*3.14)*.8);face(q);});};
 rise(f.hearts,'love',.6,.45);rise(f.zs,'sleep',.45,.3);rise(f.notes,'music',.8,.7);
 for(const[o,n]of[[f.ask,'ask'],[f.bang,'shock'],[f.bulb,'idea']])if(show(o,mood===n)){o.position.set(x,y+.55+S(el*3)*.06,z);o.scale.setScalar(pop(Math.min(el,1)));face(o);}}
function dropFx(f){Object.values(f).flat().forEach(o=>o.parent&&o.parent.remove(o));}
const tearM=new T.MeshBasicMaterial({color:0x6fc8ff});
let cast=[];
function makeActor(a){const c=base.clone(true),url=(window.SKINS||{})[a.skin];let m=sm;
 if(url){const t=texOf(url);t.minFilter=T.NearestFilter;t.generateMipmaps=false;m=new T.MeshLambertMaterial({map:t,alphaTest:.5});}
 c.traverse(o=>{if(o.isMesh){o.material=m;o.castShadow=true;}});scene.add(c);const r=rig(c);c.rotation.set(0,(a.yaw||0)*Math.PI/180,0,"YXZ");
 const tears=[0,1,2,3].map(i=>{const q=new T.Mesh(box(.07,.14,.07),tearM);q.visible=false;r.head.add(q);return q;});
 const fx=makeFx(r.head);
 const list=(a.do||[]).slice().sort((x,y)=>x[0]-y[0]);
 return{a,r,tears,fx,list,i:-1,x:a.at[0],z:a.at[1],yaw:(a.yaw||0)*Math.PI/180,from:null,ph:0};}
// كل حركة ترجع زوايا الجسم المطلوبة، والانتقال بينها ناعم
const S=Math.sin, Z={lx:0,rx:0,ax:0,az:0,bx:0,bz:0,hx:0,hy:0,up:0,y:0,lie:0};
const ACT={idle:t=>({ax:S(t*1.6)*.04,bx:-S(t*1.6)*.04}),
 walk:(t,p)=>({lx:S(p)*.7,rx:-S(p)*.7,ax:-S(p)*.7,bx:S(p)*.7}),
 run:(t,p)=>({lx:S(p)*1.2,rx:-S(p)*1.2,ax:-S(p)*1.3,bx:S(p)*1.3,up:.25,y:Math.abs(S(p))*.12}),
 sneak:(t,p)=>({lx:S(p)*.45,rx:-S(p)*.45,up:.5,hx:-.35,ax:-.3,bx:-.3}),
 jump:t=>({y:Math.abs(S(t*4))*.9,ax:-2.6,bx:-2.6}),
 sit:()=>({lx:-1.57,rx:-1.57,y:-.8,ax:-.5,bx:-.5}),
 sleep:()=>({lie:1,y:.9}),
 wave:t=>({bx:-2.8,bz:S(t*9)*.45}),
 point:()=>({bx:-1.55}),
 nod:t=>({hx:S(t*7)*.3}),
 shake:t=>({hy:S(t*8)*.55}),
 bow:()=>({up:.9,hx:.2}),
 cry:t=>({ax:-1.9,bx:-1.9,az:.35,bz:-.35,hx:.4,hy:S(t*14)*.08,up:.15+S(t*12)*.04}),
 angry:t=>({ax:-.35,bx:-.35,az:-.35,bz:.35,hy:S(t*22)*.12,up:.12,y:Math.max(0,S(t*11))*.1}),
 cheer:t=>({ax:-3,bx:-3,az:S(t*10)*.25,bz:-S(t*10)*.25,y:Math.abs(S(t*6))*.45}),
 dance:t=>({ax:-1.6+S(t*6)*1.2,bx:-1.6-S(t*6)*1.2,lx:S(t*6)*.35,rx:-S(t*6)*.35,hy:S(t*3)*.4,up:S(t*6)*.08,y:Math.abs(S(t*6))*.15}),
 clap:t=>({ax:-1.3,bx:-1.3,az:.3+S(t*16)*.25,bz:-.3-S(t*16)*.25}),
 think:t=>({bx:-2.1,bz:-.5,hx:.12,hy:S(t*.9)*.2}),
 punch:t=>({bx:-1.6*Math.max(0,S(t*8)),ax:-1.6*Math.max(0,-S(t*8))}),
 facepalm:()=>({bx:-2.35,bz:-.55,hx:.45,up:.1}),
 love:t=>({ax:-1.2,bx:-1.2,az:.55,bz:-.55,hy:S(t*3)*.18,hx:.08,y:Math.abs(S(t*4))*.06}),
 shy:t=>({ax:-.3,bx:-.3,az:.25,bz:-.25,hx:.4,hy:.35+S(t*2)*.1,up:.08}),
 ask:t=>({hy:.25,hx:-.15+S(t*2)*.05,bx:-.5,bz:.5}),
 shock:t=>({ax:-2.2,bx:-2.2,az:-.6,bz:.6,up:-.25,hx:-.25,y:t<.5?S(t*6.28)*.5:0}),
 laugh:t=>({up:-.12+S(t*14)*.12,hx:-.3+S(t*14)*.12,ax:-.7,bx:-.7,az:.5,bz:-.5,y:Math.abs(S(t*14))*.07}),
 idea:()=>({bx:-2.9,hx:-.2,y:0}),
 sweat:t=>({hy:S(t*5)*.45,bx:-2.4,bz:-.35,up:.06})};
function actorTick(q,t,dt){const L=q.list;while(q.i+1<L.length&&t>=L[q.i+1][0]){q.i++;q.from=[q.x,q.z];}
 const cur=L[q.i],name=cur?cur[1]:'idle',arg=cur?cur[2]:null,el=cur?t-cur[0]:t;let act=ACT[name]?name:'idle';
 if((name==='walk'||name==='run'||name==='sneak')&&arg){const speed=name==='run'?5:name==='sneak'?1.1:2.2,dx=arg[0]-q.from[0],dz=arg[1]-q.from[1],d=Math.hypot(dx,dz),u=d?Math.min(1,el*speed/d):1;
  q.x=q.from[0]+dx*u;q.z=q.from[1]+dz*u;if(u<1){q.yaw=Math.atan2(dx,dz);q.ph+=dt*speed*2.8;}else act='idle';}
 else if(typeof arg==='number')q.yaw=arg*Math.PI/180;
 if(name==='emote')act='idle';
 const P=Object.assign({},Z,ACT[act](el,q.ph)),r=q.r,k=1-Math.exp(-dt*12),go=(o,p,v)=>o[p]+=(v-o[p])*k;
 go(r.legs[0].rotation,'x',P.lx);go(r.legs[1].rotation,'x',P.rx);go(r.arms[0].rotation,'x',P.ax);go(r.arms[0].rotation,'z',P.az);go(r.arms[1].rotation,'x',P.bx);go(r.arms[1].rotation,'z',P.bz);
 go(r.head.rotation,'x',P.hx);go(r.head.rotation,'y',P.hy);go(r.up.rotation,'x',P.up);
 const c=r.c,d=q.yaw-c.rotation.y;c.rotation.y+=Math.atan2(S(d),Math.cos(d))*k;go(c.rotation,'x',-1.5708*P.lie);
 let floor=H(q.x,q.z);for(const it of near(q.x,q.z))if(over(it,q.x,q.z,.1)&&it[4]<=floor+1.4&&it[4]>floor&&!P.lie)floor=it[4];
 q.y=q.y===undefined?floor:q.y+(floor+P.y-q.y)*k;c.position.set(q.x,q.y,q.z);
 const mood=name==='emote'?arg:name==='dance'?'music':name;
 const lie=P.lie?1:0,hx=q.x-S(q.yaw)*2.3*lie,hz=q.z-Math.cos(q.yaw)*2.3*lie,hy=q.y+(lie?.6:2.7);
 fxTick(q.fx,mood,el,hx,hy,hz,q.yaw);
 q.tears.forEach((m,i)=>{m.visible=name==='cry';const f=(el*1.6+i*.25)%1;m.position.set((i%2?.14:-.14),.32-f*.9,.34+f*.15);});}
const rain=new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(new Float32Array(900*6),3)),new T.LineBasicMaterial({color:0xaecbff,transparent:true,opacity:.55}));
rain.frustumCulled=false;rain.visible=false;scene.add(rain);
const drops=Array.from({length:900},()=>[rnd()*36-18,rnd()*16,rnd()*36-18]);
function pour(dt,c){const p=rain.geometry.attributes.position;drops.forEach((d,i)=>{d[1]-=22*dt;if(d[1]<0)d[1]+=16;const x=c.x+d[0],y=c.y-2+d[1],z=c.z+d[2];p.setXYZ(i*2,x,y,z);p.setXYZ(i*2+1,x+.05,y+.6,z);});p.needsUpdate=true;}
let FILM=null,ft=0;
const vec=a=>new T.Vector3(a[0],a[1],a[2]),ease=v=>(v=Math.min(1,Math.max(0,v)))*v*(3-2*v);
function startFilm(){if(FILM)return;ft=0;cast=(SCENE.actors||[{id:'me',skin:'me',at:[0,6],do:[]}]).map(makeActor);FILM={back:hero.position.clone()};hero.visible=false;document.body.classList.add('film');}
function stopFilm(){if(!FILM)return;for(const q of cast){scene.remove(q.r.c);dropFx(q.fx);}cast=[];hero.position.copy(FILM.back);hero.visible=true;FILM=null;rain.visible=false;document.body.classList.remove('film');R.toneMappingExposure=1.1;haze.color.set(0xb5704a);light();turf(true);}
function filmTick(dt){ft+=dt;const t=ft;if(t>(SCENE.duration||12)){stopFilm();return;}
 for(const q of cast)actorTick(q,t,dt);
 const who=id=>(cast.find(q=>q.a.id===id)||cast[0]).r.c.position;hero.position.copy(who());
 const K=SCENE.camera&&SCENE.camera.length?SCENE.camera:null;
 if(K){let i=0;while(i<K.length-1&&t>K[i].to)i++;const s=K[i],t0=i?K[i-1].to:0,u=ease((t-t0)/(s.to-t0)),target=id=>Array.isArray(id)?vec(id):who(id).clone().add(new T.Vector3(0,1.6,0));
  const off=v=>s.follow?vec(v).add(who(s.follow)):vec(v);cam.position.lerpVectors(off(s.pos),off(s.end||s.pos),u);cam.lookAt(target(s.look));}
 else{const c=who(),a=t*.25;cam.position.set(c.x+S(a)*7,c.y+3.4,c.z+Math.cos(a)*7);cam.lookAt(c.x,c.y+1.6,c.z);}
 cam.position.y=Math.max(cam.position.y,H(cam.position.x,cam.position.z)+.6);
 rain.visible=!!SCENE.rain;if(rain.visible){pour(dt,who());R.toneMappingExposure=.68;haze.color.set(0x34465e);sun.intensity=1;}
 const fov=T.MathUtils.clamp(2*Math.atan(Math.tan(32*Math.PI/180)/cam.aspect)*180/Math.PI,55,82);if(Math.abs(cam.fov-fov)>.1){cam.fov=fov;cam.updateProjectionMatrix();}}
// أزرار: سكن جديد، مراحل LOOK، نسخ العالم
const tool=(txt,top,fn)=>{const b=document.createElement('button');b.className='tool';b.textContent=txt;b.style.cssText=`position:fixed;left:8px;top:${top}px`;b.onclick=fn;document.body.append(b);return b;};
const pick=document.createElement('input');pick.type='file';pick.accept='image/png';
pick.onchange=()=>{const f=pick.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>{const im=new Image();im.onload=()=>{mcTex.image=im;mcTex.needsUpdate=true;};im.src=rd.result;};rd.readAsDataURL(f);};
tool('👕 سكن',60,()=>pick.click());
const lb=tool('✨ LOOK 9',108,()=>{LOOK=(LOOK+1)%10;lb.textContent='✨ LOOK '+LOOK;look();});
addEventListener('keydown',e=>{if(/^[0-9]$/.test(e.key)){LOOK=+e.key;lb.textContent='✨ LOOK '+LOOK;look();}});
tool('📋 عالمي',156,()=>{const s=JSON.stringify(items.map(i=>{const{fixed,...o}=i.o;return o;}));(navigator.clipboard?navigator.clipboard.writeText(s):Promise.reject()).catch(()=>prompt('انسخ:',s));});
cross.onclick=()=>document.body.classList.toggle('build');
filmBtn.onclick=startFilm;stopBtn.onclick=stopFilm;

(SCENE.build||[]).forEach(o=>place(Object.assign({s:1,r:0},o,{fixed:1})));
try{JSON.parse(localStorage.world3||'[]').forEach(place);}catch(e){}
let last=performance.now(),frames=0,mark=last;
(function loop(now){requestAnimationFrame(loop);const dt=Math.min(Math.max((now-last)/1000||0,0),.05);last=now;
 if(FILM)filmTick(dt,now);else step(dt);
 const p=hero.position;if(!FILM)camera(dt);animHouses(dt,now,FILM?cast.map(q=>q.r.c):[hero]);
 if(LOOK>2)follow();cu.t.value=wu.t.value=pu.t.value=now*.001;if(LOOK>6)wu.hp.value.copy(hero.position);turf();drawSky();{const u=post.children[0].material.uniforms;u.f.value=LOOK>8?1:0;u.tm.value=now%1000*.001;}frames++;if(now-mark>1000){fps.textContent=Math.round(frames*1000/(now-mark))+' FPS';frames=0;mark=now;}R.setRenderTarget(rt);R.render(scene,cam);R.setRenderTarget(null);R.render(post,ocam);
})(last);
