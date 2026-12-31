// Shared helpers for the MATH 254 animations. Plain script, no dependencies. Everything is in the global A.
const A=(()=>{
const $=id=>document.getElementById(id);
// ---- complex numbers are arrays [re, im] ----
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],mul=(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]],
 inv=a=>{const d=a[0]*a[0]+a[1]*a[1];return[a[0]/d,-a[1]/d]},div=(a,b)=>mul(a,inv(b)),sc=(k,a)=>[k*a[0],k*a[1]],abs=a=>Math.hypot(a[0],a[1]),arg=a=>Math.atan2(a[1],a[0]),
 polar=(r,t)=>[r*Math.cos(t),r*Math.sin(t)],exp=a=>polar(Math.exp(a[0]),a[1]),log=a=>[Math.log(abs(a)),arg(a)],
 cos=a=>[Math.cos(a[0])*Math.cosh(a[1]),-Math.sin(a[0])*Math.sinh(a[1])],sin=a=>[Math.sin(a[0])*Math.cosh(a[1]),Math.cos(a[0])*Math.sinh(a[1])];
const num=(v,d=2)=>{const s=(Math.abs(v)<.5*10**-d?0:v).toFixed(d);return s.replace('-','−')};
const fmt=(z,d=2)=>{const a=num(z[0],d),b=num(Math.abs(z[1]),d),o=num(0,d);return a===o&&b===o?'0':b===o?a:a===o?(z[1]<0?'−':'')+b+' i':a+(z[1]<0?' − ':' + ')+b+' i'};
// ---- 2D plane in an <svg>. box=[xmin,xmax,ymin,ymax]; draws a grid; layers are <g>s you fill with innerHTML ----
function Plane(id,box,o={}){
 const el=$(id),[x0,x1,y0,y1]=box,W=600,k=W/(x1-x0),Ht=k*(y1-y0),X=x=>(x-x0)*k,Y=y=>(y1-y)*k,step=o.step||1;let g='';
 el.setAttribute('viewBox',`0 0 ${W} ${Ht}`);
 if(o.grid!==false)for(let i=Math.ceil(x0/step);i*step<=x1;i++)g+=`<path d="M${X(i*step)} 0V${Ht}" stroke="var(--grid)" stroke-width="${i?1:2.5}"/>`;
 if(o.grid!==false)for(let i=Math.ceil(y0/step);i*step<=y1;i++)g+=`<path d="M0 ${Y(i*step)}H${W}" stroke="var(--grid)" stroke-width="${i?1:2.5}"/>`;
 const lab=o.labels||['x','y'];
 if(x0<0&&x1>0)g+=`<text x="${X(0)+8}" y="20">${lab[1]}</text>`;if(y0<0&&y1>0)g+=`<text x="${W-10}" y="${Y(0)-8}" text-anchor="end">${lab[0]}</text>`;
 el.innerHTML=`<g>${g}</g><g></g><g></g>`;const lay=el.children[1],top=el.children[2];
 const path=(p,a='',close)=>`<path d="M${p.map(q=>X(q[0]).toFixed(1)+' '+Y(q[1]).toFixed(1)).join('L')}${close?'Z':''}" ${a.includes('fill=')?'':'fill="none"'} ${a.includes('stroke=')?'':'stroke="var(--main)"'} ${a.includes('stroke-width')?'':'stroke-width="3"'} ${a}/>`;
 const dot=(z,a='')=>`<circle cx="${X(z[0])}" cy="${Y(z[1])}" ${a.includes(' r=')||a.startsWith('r=')?'':'r="6"'} ${a.includes('fill=')?'':'fill="var(--main)"'} ${a}/>`;
 const cross=(z,c='var(--hot)')=>`<path d="M${X(z[0])-8} ${Y(z[1])-8}l16 16m0 -16l-16 16" stroke="${c}" stroke-width="4"/>`;
 const text=(z,t,a='')=>`<text x="${X(z[0])}" y="${Y(z[1])}" ${a}>${t}</text>`;
 const arrow=(a,b,c='var(--hot)',w=4)=>{const ax=X(a[0]),ay=Y(a[1]),bx=X(b[0]),by=Y(b[1]),L=Math.hypot(bx-ax,by-ay);if(L<1)return'';const u=(bx-ax)/L,v=(by-ay)/L,h=Math.min(L,4*w),s=2*w;return`<path d="M${ax} ${ay}L${bx-u*h*.8} ${by-v*h*.8}" stroke="${c}" stroke-width="${w}"/><path fill="${c}" d="M${bx} ${by}L${bx-u*h-v*s} ${by-v*h+u*s}L${bx-u*h+v*s} ${by-v*h-u*s}Z"/>`};
 const at=e=>{const r=el.getBoundingClientRect();return[x0+(e.clientX-r.left)/r.width*(x1-x0),y1-(e.clientY-r.top)/r.height*(y1-y0)]};
 const clamp=z=>[Math.max(x0,Math.min(x1,z[0])),Math.max(y0,Math.min(y1,z[1]))];
 // handles(points, onMove, names): draggable + arrow-key points. Edits the array in place.
 function handles(P,cb,names=[]){el.style.touchAction='none';top.innerHTML=P.map((_,i)=>`<circle class="h" r="10" tabindex="0" role="button" aria-label="${names[i]||'Point '+(i+1)}, move with arrow keys"/>`).join('');const H=[...top.children];let g=null;
  const place=()=>H.forEach((h,i)=>{h.setAttribute('cx',X(P[i][0]));h.setAttribute('cy',Y(P[i][1]))});
  const set=(i,z)=>{P[i]=clamp(z);cb(i);place()};
  H.forEach((h,i)=>{h.addEventListener('pointerdown',e=>{g=i;h.setPointerCapture(e.pointerId);stop()});h.addEventListener('pointermove',e=>{if(g===i)set(i,at(e))});for(const n of['pointerup','pointercancel'])h.addEventListener(n,()=>g=null);
   h.addEventListener('keydown',e=>{const s=(x1-x0)/60,m={ArrowLeft:[-s,0],ArrowRight:[s,0],ArrowUp:[0,s],ArrowDown:[0,-s]}[e.key];if(m){e.preventDefault();stop();set(i,add(P[i],m))}})});
  place();return place}
 return{el,X,Y,box,path,dot,cross,text,arrow,at,clamp,handles,draw:h=>lay.innerHTML=h}}
// ---- simple 3D view: drag to rotate. scene() returns a list of items {d:depth,s:svgString}; build them with v.quad / v.line / v.arrow / v.dot / v.text ----
function View3(id,o={}){
 const el=$(id),W=600,Ht=o.height||520,k=o.scale||120;let yaw=o.yaw??-.6,pit=o.pitch??.45,scene=()=>[];const c0=o.center||[0,0,0];
 el.setAttribute('viewBox',`0 0 ${W} ${Ht}`);el.classList.add('drag');
 const P=p=>{const x=p[0]-c0[0],y=p[1]-c0[1],z=p[2]-c0[2],a=x*Math.cos(yaw)-y*Math.sin(yaw),b=x*Math.sin(yaw)+y*Math.cos(yaw);return[W/2+k*a,Ht/2-k*(z*Math.cos(pit)+b*Math.sin(pit)),b*Math.cos(pit)-z*Math.sin(pit)]}; // third entry: distance from viewer
 const S=q=>q[0].toFixed(1)+' '+q[1].toFixed(1);
 const quad=(pts,fill='var(--main)',a='')=>{const q=pts.map(P);return{d:q.reduce((s,r)=>s+r[2],0)/q.length,s:`<path d="M${q.map(S).join('L')}Z" fill="${fill}" ${a.includes('fill-opacity')?'':'fill-opacity=".25"'} ${a.includes('stroke=')?'':'stroke="var(--main)" stroke-width="1"'} ${a}/>`}};
 const line=(pts,c='var(--main)',w=3,a='')=>{const q=pts.map(P);return{d:q.reduce((s,r)=>s+r[2],0)/q.length-.01,s:`<path d="M${q.map(S).join('L')}" fill="none" stroke="${c}" stroke-width="${w}" ${a}/>`}};
 const arrow=(a,b,c='var(--hot)',w=3)=>{const p=P(a),q=P(b),L=Math.hypot(q[0]-p[0],q[1]-p[1])||1,u=(q[0]-p[0])/L,v=(q[1]-p[1])/L,h=Math.min(L,4*w),s=1.6*w;return{d:(p[2]+q[2])/2-.02,s:`<path d="M${S(p)}L${q[0]-u*h*.8} ${q[1]-v*h*.8}" stroke="${c}" stroke-width="${w}"/><path fill="${c}" d="M${S(q)}L${q[0]-u*h-v*s} ${q[1]-v*h+u*s}L${q[0]-u*h+v*s} ${q[1]-v*h-u*s}Z"/>`}};
 const dot=(p,c='var(--hot)',r=6)=>{const q=P(p);return{d:q[2]-.03,s:`<circle cx="${q[0]}" cy="${q[1]}" r="${r}" fill="${c}"/>`}};
 const text=(p,t)=>{const q=P(p);return{d:-99,s:`<text x="${q[0]}" y="${q[1]}">${t}</text>`}};
 const axes=(L=2)=>[line([[0,0,0],[L,0,0]],'var(--mid)',2),line([[0,0,0],[0,L,0]],'var(--mid)',2),line([[0,0,0],[0,0,L]],'var(--mid)',2),text([L*1.05,0,0],'x'),text([0,L*1.05,0],'y'),text([0,0,L*1.05],'z')];
 const draw=f=>{if(f)scene=f;el.innerHTML=scene().sort((a,b)=>b.d-a.d).map(i=>i.s).join('')};
 // surface r(u,v) as quads; col(u,v) optional fill
 const surface=(r,[u0,u1,n],[v0,v1,m],col,a)=>{const out=[],hu=(u1-u0)/n,hv=(v1-v0)/m;for(let i=0;i<n;i++)for(let j=0;j<m;j++){const u=u0+i*hu,v=v0+j*hv;out.push(quad([r(u,v),r(u+hu,v),r(u+hu,v+hv),r(u,v+hv)],col?col(u+hu/2,v+hv/2):undefined,a))}return out};
 let g=null;const rot=(a,b)=>{yaw+=a;pit=Math.max(-1.5,Math.min(1.5,pit+b));draw()};
 el.addEventListener('pointerdown',e=>{g=[e.clientX,e.clientY];el.setPointerCapture(e.pointerId)});el.addEventListener('pointermove',e=>{if(!g)return;rot((e.clientX-g[0])*.008,(e.clientY-g[1])*.008);g=[e.clientX,e.clientY]});for(const n of['pointerup','pointercancel'])el.addEventListener(n,()=>g=null);
 el.tabIndex=0;el.addEventListener('keydown',e=>{const m={ArrowLeft:[-.1,0],ArrowRight:[.1,0],ArrowUp:[0,-.1],ArrowDown:[0,.1]}[e.key];if(m){e.preventDefault();rot(...m)}});
 return{el,P,quad,line,arrow,dot,text,axes,surface,draw}}
// ---- motion: play(ms, s=>...) runs s from 0 to 1; obeys reduced motion ----
let raf=0;const stop=()=>cancelAnimationFrame(raf);
function play(ms,f,done){stop();if(matchMedia('(prefers-reduced-motion:reduce)').matches){f(1);done?.();return}let t0;const go=t=>{t0??=t;const s=Math.min(1,(t-t0)/ms);f(s);if(s<1)raf=requestAnimationFrame(go);else done?.()};raf=requestAnimationFrame(go)}
// ---- choose(id, labels, cb): a row of buttons, one pressed. slider(id, cb): existing <input type=range id>, with <output id="{id}-v"> optional ----
function choose(id,labels,cb,start=0){const el=$(id);el.innerHTML=labels.map((l,i)=>`<button id="${id}-${i}">${l}</button>`).join('');const set=i=>{[...el.children].forEach((b,k)=>b.setAttribute('aria-pressed',k===i));cb(i)};[...el.children].forEach((b,i)=>b.onclick=()=>set(i));set(start);return set}
function slider(id,cb,show=v=>num(v)){const el=$(id),out=$(id+'-v'),run=()=>{if(out)out.textContent=show(+el.value);cb(+el.value)};el.addEventListener('input',()=>{stop();run()});run();return v=>{el.value=v;run()}}
// ---- numerics ----
const range=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
// complex line integral of f along z(t), a<=t<=b; returns the running values (last one is the integral)
function integrate(f,z,a,b,n=800){let s=[0,0];const out=[s],h=(b-a)/n;for(let i=0;i<n;i++){const t=a+i*h;s=add(s,mul(f(z(t+h/2)),sub(z(t+h),z(t))));out.push(s)}return out}
return{$,add,sub,mul,inv,div,sc,abs,arg,polar,exp,log,cos,sin,num,fmt,Plane,View3,play,stop,choose,slider,range,integrate}})();
