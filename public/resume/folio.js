const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion:reduce)');
const filters=all('[data-type]');
filters.forEach(b=>b.onclick=()=>{
 for(const f of filters)f.setAttribute('aria-pressed',f===b);
 for(const article of all('[data-kind]'))article.hidden=b.dataset.type!=='0'&&article.dataset.kind!==b.dataset.type;
});
function revealHash(){
 const el=document.getElementById(location.hash.slice(1));
 if(el?.hidden&&el.matches('[data-kind]')){filters[0].click();el.scrollIntoView()}
}
window.addEventListener('hashchange',revealHash);
revealHash();
let timeout;
for(const b of all('[data-copy]'))b.onclick=async()=>{
 const value=b.dataset.copy;
 let ok=false;
 try{await navigator.clipboard.writeText(value);ok=true}catch{
  const field=document.createElement('textarea');
  field.value=value;field.style.position='fixed';field.style.opacity='0';document.body.append(field);
  field.select();try{ok=document.execCommand('copy')}catch{}field.remove();b.focus({preventScroll:true});
 }
 $('#notice').textContent=ok?b.getAttribute('aria-label').slice(2)+'已复制':'请长按或选中号码、邮箱复制';
 clearTimeout(timeout);timeout=setTimeout(()=>$('#notice').textContent='',3500);
};
const nav=all('nav a[href^="#"]').slice(1);
function scrollState(){
 const h=document.documentElement.scrollHeight-innerHeight;
 $('#progress').style.transform='scaleX('+Math.min(1,scrollY/Math.max(1,h))+')';
 const active=h-scrollY<10?nav.at(-1):nav.filter(a=>$(a.hash).getBoundingClientRect().top<160).pop();
 nav.forEach(a=>a.classList.toggle('active',a===active));
}
addEventListener('scroll',scrollState,{passive:true});scrollState();
const appear=new IntersectionObserver(entries=>{
 for(const e of entries)if(e.isIntersecting){e.target.classList.add('arrive');appear.unobserve(e.target)}
});
for(const el of all('article,.row,.heading'))appear.observe(el);

// Generate three point clouds in a shared coordinate system.
const cv=$('canvas'),ctx=cv.getContext('2d'),tau=2*Math.PI,{cos,sin}=Math;
const n=innerWidth<780?6800:13000, points=[],batches=12;
const joints=[[312,427],[230,361],[187,298],[138,258],[94,231],[235,248],[213,167],[203,113],[195,68],[303,232],[302,145],[303,85],[306,36],[362,241],[378,160],[388,111],[398,70],[414,269],[443,210],[460,172],[478,143]];
let seed=66;
function random(){seed=seed*16807%2147483647;return seed/2147483647}
for(let i=0;i<n;i++){
 const u=i/n*tau,v=(i%110)/110*tau,noise=random()**9*66;
 const a=1.5*u,r=76+21*cos(3*u)+noise;
 const R=267+r*cos(v)*cos(a)-42*sin(v)*sin(a)+40*sin(3*u);
 const ring=[R*cos(u),R*sin(u),r*cos(v)*sin(a)+42*sin(v)*cos(a)+142*cos(3*u)];
 const j=1+i%20,A=j%4===1?joints[0]:joints[j-1],B=joints[j],s=random(),w=(j%4===1?33:13)+noise*.35;
 const hand=[(A[0]+(B[0]-A[0])*s-288+w*cos(v))*1.82,(A[1]+(B[1]-A[1])*s-236+w*.33*sin(v))*1.82,w*sin(v)];
 const cube=[(i%24-11.5)*23,(Math.floor(i/24)%24-11.5)*23,(Math.floor(i/576)-Math.floor(n/1152))*23];
 points.push({shapes:[ring,hand,cube],u,v,seed:random(),xyz:[...ring]});
}
let mode=0,playing=!reduce.matches,visible=true,frame=0,last=0,t=0,mx=0,my=0;
function draw(snap){
 ctx.clearRect(0,0,1000,900);
 ctx.globalCompositeOperation='lighter';
 const yaw=mx+.28*sin(t*.47)+(mode===2?.64:0),pitch=my+[.62,0,.42][mode]+.1*cos(t*.5);
 const cy=cos(yaw),sy=sin(yaw),cx=cos(pitch),sx=sin(pitch);
 const roll=mode===0?t*.11-.35:0,cr=cos(roll),sr=sin(roll);
 for(let k=0;k<batches;k++){
  const h=k/(batches-1);
  ctx.fillStyle='hsla('+(167+h*91)+',98%,'+(69-h*9)+'%,.69)';
  for(let i=k;i<n;i+=batches){
   const p=points[i],q=p.xyz,d=p.shapes[mode];
   for(let f=0;f<3;f++)q[f]+=(d[f]-q[f])*(snap?1:.13);
   const x=q[0]*cr-q[1]*sr,y=q[0]*sr+q[1]*cr;
   const z=q[2]+(mode===0?24*sin(5*p.u+t):0);
   const zz=z*cy-x*sy,depth=zz*cx+y*sx,zoom=1300/(1400-depth);
   let size=(1.1+2.5*p.seed)*zoom;
   if(mode===2)size*=.38+1.3*(.5+.5*sin(q[0]*.009+q[1]*.012-t*2))**5;
   ctx.fillRect(500+(x*cy+z*sy)*zoom,450+(y*cx-zz*sx)*zoom,size,size);
  }
 }
 ctx.globalCompositeOperation='source-over';
}
function tick(now){
 if(now-last>32){t+=Math.min(55,now-last)/1000;last=now;draw(false)}
 frame=requestAnimationFrame(tick);
}
function sync(){
 cancelAnimationFrame(frame);$('#pause').textContent=playing?'暂停动效':'播放动效';
 if(playing&&visible)frame=requestAnimationFrame(tick);else draw(true);
}
for(const b of all('[data-mode]'))b.onclick=()=>{
 mode=Number(b.dataset.mode);all('[data-mode]').forEach(x=>x.setAttribute('aria-pressed',x===b));
 if(!playing)draw(true);
};
$('#pause').onclick=()=>{playing=!playing;sync()};
cv.onpointermove=e=>{mx=e.offsetX/cv.clientWidth-.5;my=(e.offsetY/cv.clientHeight-.5)*.7};
cv.onpointerleave=()=>mx=my=0;
new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(cv);
draw(true);sync();
