const filters = document.querySelectorAll('[data-type]');
for (const button of filters) button.onclick=()=>{
  for (const b of filters) b.setAttribute('aria-pressed', String(b===button));
  for (const p of document.querySelectorAll('[data-kind]'))
    p.hidden=button.dataset.type!=='0' && button.dataset.type!==p.dataset.kind;
};
document.querySelector('figcaption a').onclick=()=>filters[0].click();
const canvas=document.querySelector('canvas'), c=canvas.getContext('2d');
const pause=document.querySelector('#pause');
let playing=!matchMedia('(prefers-reduced-motion: reduce)').matches, visible=true;
let angle=0,target=0,time=0,last=0,frame;
const joints=[[312,427],[230,361],[187,298],[138,258],[94,231],
 [235,248],[213,167],[203,113],[195,68],
 [303,232],[302,145],[303,85],[306,36],
 [362,241],[378,160],[388,111],[398,70],
 [414,269],[443,210],[460,172],[478,143]];
let seed=13;
function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
const cloud=[],edges=[];
function bone(a,b,width,end){
 const [x,y]=joints[a],[u,v]=joints[b],len=Math.hypot(u-x,v-y);
 edges.push([a,b]);
 for(let i=0;i<len*width*.24;i++){
  const t=rand(),r=width+(end-width)*t,phi=rand()*Math.PI*2;
  const w=Math.cos(phi)*r;
  cloud.push([x+t*(u-x)+(v-y)*w/len,y+t*(v-y)-(u-x)*w/len,r*Math.sin(phi),rand()]);
 }
}
for(let i=1;i<21;i++){
 const base=i%4===1;
 bone(base?0:i-1,i,base?37:20-(i%4||4)*1.5,base?22:15-(i%4||4));
}
for(let i=0;i<4200;i++){
 let t=rand(),a=rand()*6.283;
 cloud.push([315+(106-42*t)*Math.cos(a),245+174*t,36*Math.sin(a),rand()]);
}
edges.push([5,9],[9,13],[13,17]);
function draw(){
 c.clearRect(0,0,600,540);
 c.fillStyle='#36756a';
 for(let i=20;i<600;i+=20)for(let j=20;j<540;j+=20)c.fillRect(i,j,1,1);
 const yaw=angle+.22*Math.sin(time*.00067),cs=Math.cos(yaw),sn=Math.sin(yaw);
 const x=(u,z)=>(u-300)*cs+300+z*sn;
 c.fillStyle='#8bf5c6';
 for(const [u,v,z,o] of cloud){
  c.globalAlpha=(.22+o*.65)*(z>0?1:.49);
  c.fillRect(x(u,z),v,1.65,1.65);
 }
 c.globalAlpha=1;c.strokeStyle='#cbffb4';c.lineWidth=1.4;
 for(const [a,b] of edges){
  c.beginPath();c.moveTo(x(joints[a][0],0),joints[a][1]);c.lineTo(x(joints[b][0],0),joints[b][1]);c.stroke();
 }
 joints.forEach(([u,v],i)=>{
  c.beginPath();c.arc(x(u,0),v,i%4?4:7,0,Math.PI*2);c.fillStyle=i%4?'#133831':'#c2ff64';c.fill();c.stroke();
  if(i%4===0){c.font='14px monospace';c.fillStyle='#deffce';c.fillText(String(i).padStart(2,'0'),x(u,0)+12,v-5)}
 });
 c.fillStyle='#aff1d3';c.font='14px monospace';c.fillText('PALM  /  01',24,34);
 c.fillText('LANDMARKS     21',24,505);c.fillText('骨架示意',510,505);
}
function tick(now){
 if(now-last>32){time+=Math.min(60,now-last);last=now;angle+=(target-angle)*.13;draw()}
 frame=requestAnimationFrame(tick);
}
function sync(){
 cancelAnimationFrame(frame);pause.textContent=playing?'暂停动效':'播放动效';
 if(playing&&visible)frame=requestAnimationFrame(tick);else draw();
}
pause.onclick=()=>{playing=!playing;sync()};
canvas.onpointermove=e=>{target=(e.offsetX/canvas.clientWidth-.5)*1.6};
canvas.onpointerleave=()=>target=0;
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas);
sync();
