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

const reel=$('#reel'),video=$('#reel video');
$('#show-reel').onclick=()=>{
 reel.showModal();
 video.play().catch(()=>{});
};
reel.onclose=()=>video.pause();
reel.onclick=e=>{if(e.target===reel)reel.close()};

// Sample the available Chinese font once, then keep the same particles across words.
const field=$('#field'),canvas=$('#field canvas'),ctx=canvas.getContext('2d');
const labels=['于鸿嘉','AI','人工智能','软件工程'];
const count=innerWidth<760?3500:6200;
const mask=document.createElement('canvas');
mask.width=1200;mask.height=460;
const ink=mask.getContext('2d',{willReadFrequently:true});
let seed=379;
function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
function shape(word){
 ink.clearRect(0,0,1200,460);
 const font='"Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif';
 ink.font='900 300px '+font;
 ink.font='900 '+Math.min(word==='AI'?410:300,300*1030/ink.measureText(word).width)+'px '+font;
 ink.textAlign='center';
 const m=ink.measureText(word);
 ink.fillText(word,600,230+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
 const pixels=ink.getImageData(0,0,1200,460).data,coords=[];
 for(let x=0;x<1200;x+=2)for(let y=0;y<460;y+=2)
  if(pixels[(y*1200+x)*4+3]>100)coords.push([x-600,y-230]);
 return Array.from({length:count},(_,i)=>{
  const base=coords[Math.floor((i+rnd())*coords.length/count)]||[0,0];
  return [base[0]+rnd()*3,base[1]+rnd()*3];
 });
}
const targets=labels.map(shape);
const points=targets[0].map(([x,y],i)=>{
 const mist=i%11===0,phase=rnd()*6.28;
 return {x,y,vx:0,vy:0,phase,r:mist?rnd()*1.7+1:rnd()*3.2+1.9,offset:mist?rnd()**2*125:0};
});
let index=0,active=false,raf=0,last=0,scale=1,down=null,burst=0,hover=null;
const colors=['#70e4ff','#8eceff','#abb2ff','#c499ff','#e497fa','#fffaff'];
function draw(now,instant=false){
 const W=canvas.width,H=canvas.height;
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,H);
 ctx.setTransform(scale,0,0,scale,W/2,H/2);
 ctx.globalCompositeOperation='lighter';
 const t=reduce.matches?0:now/1000;
 const glow=ctx.createLinearGradient(-560,0,560,0);
 colors.slice(0,5).forEach((c,i)=>glow.addColorStop(i/4,c));
 ctx.fillStyle=glow;
 for(let i=0;i<count;i++){
  const p=points[i],goal=targets[index][i],a=p.phase+t*.42;
  const x=goal[0]+Math.sin(a)*p.offset+Math.sin(p.phase+t*1.6)*1.7;
  const y=goal[1]+Math.cos(a)*p.offset+Math.cos(p.phase+t*1.6)*1.7;
  let dx=0,dy=0;
  if(hover&&now>burst){
   const u=x-hover.x,v=y-hover.y,d2=u*u+v*v;
   if(d2<24500){
    const d=Math.sqrt(d2)||1,f=(156-d)*.89/d;
    dx=u*f;dy=v*f;
   }
  }
  if(instant||reduce.matches){
   p.x=x+dx;p.y=y+dy;p.vx=p.vy=0;
  }else{
   const spring=now<burst?.013:.092;
   p.vx=(p.vx+(x+dx-p.x)*spring)*.78;
   p.vy=(p.vy+(y+dy-p.y)*spring)*.78;
   p.x+=p.vx;p.y+=p.vy;
  }
  ctx.globalAlpha=p.offset?.46:.84;
  ctx.fillRect(p.x,p.y,p.r,p.r);
 }
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
}
function loop(now){
 if(!active||document.hidden||reduce.matches)return;
 if(now-last>22){draw(now);last=now}
 raf=requestAnimationFrame(loop);
}
function wake(){
 cancelAnimationFrame(raf);
 if(active&&!document.hidden){
  if(reduce.matches)draw(0,true);else raf=requestAnimationFrame(loop);
 }
}
new ResizeObserver(()=>{
 const dpr=Math.min(2,devicePixelRatio||1);
 canvas.width=Math.round(field.clientWidth*dpr);canvas.height=Math.round(field.clientHeight*dpr);
 scale=Math.min(canvas.width/1200,canvas.height/610);
 draw(performance.now(),true);
}).observe(field);
new IntersectionObserver(([e])=>{active=e.isIntersecting;wake()}).observe(field);
document.addEventListener('visibilitychange',wake);
reduce.addEventListener('change',wake);
function change(next){
 index=(next+labels.length)%labels.length;
 $('#counter').textContent='0'+(index+1)+' / 04';
 field.setAttribute('aria-label','切换粒子文字，当前'+labels[index]);
 all('[data-step]').forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
 burst=performance.now()+165;
 for(const p of points){
  const a=rnd()*Math.PI*2,r=12+40*rnd();
  p.vx=Math.cos(a)*r;p.vy=Math.sin(a)*r;
 }
 if(reduce.matches)draw(0,true);
}
function point(e){
 const rect=canvas.getBoundingClientRect();
 hover={x:((e.clientX-rect.left)/rect.width-.5)*canvas.width/scale,
        y:((e.clientY-rect.top)/rect.height-.5)*canvas.height/scale};
 if(reduce.matches)draw(performance.now(),true);
}
field.onpointermove=point;
field.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return;
 down={x:e.clientX,y:e.clientY,id:e.pointerId};field.setPointerCapture(e.pointerId);point(e);
};
function leave(){hover=null;if(reduce.matches)draw(0,true)}
field.onpointerleave=leave;
field.onpointercancel=()=>{down=null;leave()};
field.onpointerup=e=>{
 if(down?.id!==e.pointerId)return;
 const dx=e.clientX-down.x,dy=e.clientY-down.y;
 down=null;leave();
 if(Math.abs(dy)>25&&Math.abs(dy)>Math.abs(dx))return;
 change(index+(dx>36?-1:1));
};
field.onclick=e=>{if(e.detail===0)change(index+1)};
field.onkeydown=e=>{
 if(['ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault();change(index+(e.key==='ArrowLeft'?-1:1));
 }
};
all('[data-step]').forEach((b,i)=>b.onclick=()=>change(i));

function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content) node.textContent = content;
  return node;
}

function attachDemo() {
  const stageButtons = Array.from(document.querySelectorAll('[data-stage]'));
  const slider = document.getElementById('demo-slider');
  const input = document.getElementById('generation-step');
  const display = document.getElementById('step-display');
  const grid = document.getElementById('token-grid');
  const explanation = document.getElementById('demo-explanation');
  const promptTokens = 4;
  const decodeSteps = Number(input.max);
  let stage = 'prefill';

  for (let i = 0; i < promptTokens + decodeSteps; i += 1) {
    grid.append(element('span', 'token', String(i + 1)));
  }

  function update() {
    const decode = stage === 'decode';
    const step = Number(input.value);
    const newIndex = promptTokens + step - 1;
    slider.hidden = !decode;
    display.value = `${step} / ${decodeSteps}`;
    stageButtons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.stage === stage)));

    Array.from(grid.children).forEach((token, index) => {
      if (!decode) {
        token.className = index < promptTokens ? 'token token-origin' : 'token';
      } else if (index === newIndex) {
        token.className = 'token token-new';
      } else {
        token.className = index < newIndex ? 'token token-reuse' : 'token';
      }
    });

    explanation.textContent = decode
      ? `第 ${step} 步复用 ${newIndex} 个位置的 K/V。只为新输入的位置 ${newIndex + 1} 计算 Q/K/V，再将新 K/V 追加到缓存。`
      : `一次处理提示序列中的 ${promptTokens} 个 token，按因果掩码计算注意力，并保存各位置的 K/V。最后一个位置的输出用于预测第一个续写 token。`;
  }

  stageButtons.forEach((button) => button.addEventListener('click', () => {
    stage = button.dataset.stage;
    update();
  }));
  input.addEventListener('input', update);
  update();
}


attachDemo();
const kvDemo = $('#kv');
$('#open-kv').onclick = () => kvDemo.showModal();
kvDemo.onclick = e => {if (e.target === kvDemo) kvDemo.close()};
if (location.hash === '#featured') {
  $('#p3').scrollIntoView();
  kvDemo.showModal();
}

const themeButton = $('#theme');
const preferredTheme = matchMedia('(prefers-color-scheme: dark)');
function applyTheme(theme) {
  const dark = theme === 'dark';
  document.documentElement.dataset.theme = theme;
  themeButton.setAttribute('aria-pressed', String(dark));
  themeButton.title = dark ? '切换日间模式' : '切换夜间模式';
  $('meta[name="theme-color"]').content = dark ? '#101321' : '#f8f8fb';
}
applyTheme(document.documentElement.dataset.theme);
themeButton.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  try { localStorage.setItem('hongjia-theme', next); } catch {}
});
preferredTheme.addEventListener('change', e => {
  try { if (localStorage.getItem('hongjia-theme')) return; } catch {}
  applyTheme(e.matches ? 'dark' : 'light');
});
