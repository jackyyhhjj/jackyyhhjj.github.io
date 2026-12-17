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


// Reuse Palm's pre-rendered textures. Fetch only the selected sequence.
const stage=$('.stage'), hand=$('.hand'), orb=$('#orb'), pause=$('#pause');
let current=2, running=!reduce.matches, visible=false, timer, index=0;
const textures=new Map();
async function sequence(id){
 if(!textures.has(id))textures.set(id,(async()=>{
  const response=await fetch('art/fx'+id+'.bin');
  if(!response.ok)throw new Error('Frames unavailable');
  const buf=await response.arrayBuffer(),view=new DataView(buf),urls=[];
  for(let i=0;i<buf.byteLength;){
   const n=view.getUint32(i,true);i+=4;
   urls.push(URL.createObjectURL(new Blob([buf.slice(i,i+n)],{type:'image/jpeg'})));
   i+=n;
  }
  return urls;
 })());
 return textures.get(id);
}
let turn=0;
async function sync(){
 const token=++turn;
 clearInterval(timer);
 pause.textContent=running?'Ⅱ':'▶';
 pause.setAttribute('aria-label',running?'暂停动效':'播放动效');
 if(!visible||!running||document.hidden)return;
 try{
  const frames=await sequence(current);
  if(token!==turn)return;
  timer=setInterval(()=>{index=(index+1)%frames.length;orb.src=frames[index]},125);
 }catch{
  if(token===turn){textures.delete(current);running=false;sync()}
 }
}
for(const b of all('[data-mode]'))b.onclick=()=>{
 current=+b.dataset.mode;index=0;
 all('[data-mode]').forEach(x=>x.setAttribute('aria-pressed',x===b));
 orb.src='art/fx'+current+'.jpg';orb.alt=b.textContent;
 $('#play').style.setProperty('--tone',['#69ceff','#ffc45b','#ce98ff','#69ffd3'][current]);
 sync();
};
pause.onclick=()=>{running=!running;sync()};
new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(stage);
document.addEventListener('visibilitychange',sync);
sync();
let x=51,y=44;
function move(a,b){
 x=Math.max(28,Math.min(72,a));y=Math.max(37,Math.min(55,b));
 hand.style.left=x+'%';hand.style.top=y+'%';
}
function drag(e){
 const r=stage.getBoundingClientRect();
 move(100*(e.clientX-r.left)/r.width,100*(e.clientY-r.top)/r.height)
}
stage.onpointerdown=e=>{stage.setPointerCapture(e.pointerId);drag(e)};
stage.onpointermove=e=>{if(stage.hasPointerCapture(e.pointerId))drag(e)};
stage.onkeydown=e=>{
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return;
 e.preventDefault();
 if(e.key==='Home')move(51,44);
 else move(x+(e.key==='ArrowRight'?4:e.key==='ArrowLeft'?-4:0),y+(e.key==='ArrowDown'?3:e.key==='ArrowUp'?-3:0));
};
const dialog=$('dialog');
const results=[
 ['K3 · 校园卡挂失与补办','校园卡遗失后先在校园卡服务页办理挂失，再携带学生证到明理楼一层服务台申请补卡。受理时间为工作日 09:00—16:30。'],
 ['K1 · 图书馆借阅与开放','图书馆开放时间为周一至周日 08:00—22:00。普通图书借期 30 天，最多续借 1 次。'],
 ['K2 · 图书馆座位预约','自习座位可提前 1 天预约，每次最长 4 小时。预约成功后 20 分钟内签到，否则自动释放。'],
 ['未命中 · 拒答','校园知识库没有天气预报信息，无法据此回答。']
];
all('.questions button').forEach((button,i)=>button.onclick=()=>{
 all('.questions button').forEach(b=>b.setAttribute('aria-pressed',b===button));
 $('#source').textContent=results[i][0];$('#answer').textContent=results[i][1];
});
for(const btn of all('[data-demo]'))btn.onclick=()=>{
 const card=btn.closest('article'), chat=btn.dataset.demo==='p1';
 $('#preview-title').textContent=chat?'校园事务智能体':card.querySelector('h3').textContent;
 $('#large').hidden=chat;$('#samples').hidden=!chat;
 if(chat)$('.questions button').click();
 else $('#large').src=card.querySelector('img').src;
 dialog.showModal();
};
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
