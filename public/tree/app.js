import * as T from './three.js'
const $=s=>document.querySelector(s),main=$('main'),panel=$('section'),modal=$('dialog'),c=$('#fx'),g=c.getContext('2d'),tau=Math.PI*2
const trees='冬青红金 霜雪银蓝 莓果粉金 暮光紫晶 琥珀香槟 薄荷糖霜 极光松林 黑金剧院 奶油云朵 星河深蓝'.split(' '),rank='普通 精良 稀有 史诗 传说 神话 隐藏'.split(' '),color=['#ffe6b6','#77edbf','#84cdff','#e8a5ff','#ffc565','#ff9aad','#ffe6a0'],levels=[0,0,1,2,2,3,3,4,4,5]
const names='小笼包 虾饺 芝麻团 砂糖橘 汤圆 豆沙卷 粽子 青团 芋头酥 糖葫芦 珍珠奶茶 烧麦 月饼 寿桃 葱油拌面 凤梨酥 梅花糕 铜锅涮肉 玉兔馒头 芋泥花 橘子酥 栗子糕 山楂饼 芋圆 莲花酥 月宫酥 红糖糍粑 元宝饺 玫瑰冰粉 锦鲤糕 玉兔赏月 花开富贵 桂花晶粽 三橘开泰 仙桃献瑞 红火沸腾 显眼包 躺平咸鱼 粽想摸鱼 班味奶茶 破防饺 橘势大好'.split(' ')
let data={id:0,ids:[0,9,24,13,30],qty:[5,4,4,4,4],photos:{},size:110,thick:3,snow:true,lights:true,seed:17,draw:0},tab=0,slot=0,angle=0,zoom=1,pan=0,auto=false,immersive=false,W,H,u,hit=[],gone=new Set(),timer,muted=false,audio
function note(s){clearTimeout(timer);$('#msg').textContent=s;timer=setTimeout(()=>$('#msg').textContent='',2300)}
function tone(h=550,d=.12){if(muted)return;try{audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume();let o=audio.createOscillator(),a=audio.createGain(),t=audio.currentTime;o.frequency.setValueAtTime(h,t);o.frequency.exponentialRampToValueAtTime(h*.87,t+d);a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(.055,t+.012);a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a).connect(audio.destination);o.start();o.stop(t+d)}catch{}}
const atlas=new Image();atlas.src='feast43.webp';let pics={}
function draw(ctx,i,x,y,w,h){if(i<42&&atlas.naturalWidth)ctx.drawImage(atlas,i%6*256,Math.floor(i/6)*256,256,256,x,y,w,h);else if(pics[i]?.naturalWidth)ctx.drawImage(pics[i],x,y,w,h)}
function icon(i){return i<=42?'<i style="background-position:'+i%6*20+'% '+Math.floor(i/6)*100/7+'%"></i>':'<i style="background:center/contain no-repeat url('+data.photos[i]+')"></i>'}
const scene=new T.Scene(),cam=new T.OrthographicCamera(-3,3,3,-3,.1,60),renderer=new T.WebGLRenderer({canvas:$('#screen3'),alpha:true,antialias:true,preserveDrawingBuffer:true})
renderer.outputColorSpace=T.LinearSRGBColorSpace
cam.position.set(0,5.6,20);cam.lookAt(0,2.8,0)
const fir=new T.TextureLoader().load('fir.png');fir.flipY=false
let root,lights=[],seq=0,shown=-1
async function load(id){
 let key=++seq
 try{
 let res=await fetch(id+'.bin');if(!res.ok)throw Error()
 let a=new DataView(await res.arrayBuffer()),off=0,group=new T.Group()
 for(let i=0;i<2;i++){
 let n=a.getUint32(off,true);off+=4;let p=new Float32Array(n*3),col=new Uint8Array(n*3),uv=new Uint8Array(n*2)
 for(let j=0;j<n;j++,off+=12){for(let k=0;k<3;k++){p[j*3+k]=a.getInt16(off+2*k,true)/4096;col[j*3+k]=a.getUint8(off+6+k)}uv[2*j]=a.getUint8(off+10);uv[2*j+1]=a.getUint8(off+11)}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(p,3));geo.setAttribute('color',new T.BufferAttribute(col,3,true));geo.setAttribute('uv',new T.BufferAttribute(uv,2,true))
 group.add(new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,map:i?fir:null,alphaTest:i?.38:0})))
 }
 if(seq!==key)return
 lights=[];for(;off<a.byteLength;off+=12)lights.push(new T.Vector3(a.getFloat32(off,true),a.getFloat32(off+4,true),a.getFloat32(off+8,true)))
 if(root){scene.remove(root);root.children.forEach(m=>{m.geometry.dispose();m.material.dispose()})}
 root=group;scene.add(root);shown=id;data.id=id;tint();$('#msg').textContent='';paint()
 }catch(e){note('加载失败，点击皮肤重试')}
}
function tint(){if(!root)return;root.children[1].material.color.set(data.leaf||'#ffffff');$('#sky').style.filter='hue-rotate('+(data.hue??[0,12,87,54,165,110,-49,160,91,33][data.id])+'deg)'}
function resize(){W=main.clientWidth;H=main.clientHeight;let d=Math.min(1.6,devicePixelRatio);renderer.setPixelRatio(d);renderer.setSize(W,H);c.width=W*d;c.height=H*d;c.style.width=W+'px';c.style.height=H+'px';g.setTransform(d,0,0,d,0,0)}
new ResizeObserver(resize).observe(main);resize()
let order=[]
function arrange(){gone.clear();let s=data.seed;order=data.ids.flatMap((id,j)=>Array(data.qty[j]).fill(id));for(let j=order.length-1;j>0;j--){s=(Math.imul(1664525,s)+1013904223)>>>0;let k=s%(j+1);[order[k],order[j]]=[order[j],order[k]]}}
arrange()
function glow(x,y,r,fill){let z=g.createRadialGradient(x,y,0,x,y,r);z.addColorStop(0,'#ffffff');z.addColorStop(.16,fill);z.addColorStop(1,fill+'00');g.fillStyle=z;g.fillRect(x-r,y-r,2*r,2*r)}
let last=0
function frame(t){
 requestAnimationFrame(frame);if(!root||t-last<30)return
 if(auto)angle+=Math.min(50,t-last)*.00046;last=t;t*=.001
 u=Math.min(H/7.55,W/4.9)*zoom
 cam.left=(-.5-pan)*W/u;cam.right=(.5-pan)*W/u;cam.top=H*.5/u;cam.bottom=-cam.top;cam.updateProjectionMatrix()
 root.rotation.y=angle;renderer.render(scene,cam);g.clearRect(0,0,W,H);let mid=W*(.5+pan)
 if(data.lights){
 for(let [i,l] of lights.entries()){let q=l.clone().applyMatrix4(root.matrixWorld);if(q.z<0)continue;q.project(cam);glow((1+q.x)*W/2,(1-q.y)*H/2,u*(.09+.045*Math.sin(i+t*3)),'#ffce66')}
 if(shown>=5)for(let j=0;j<(shown===9?100:32);j++){let a=j*2.4+t*.28;glow(mid+Math.cos(a)*u*2.18,H/2+Math.sin(a)*u*2.58,u*(.035+.03*Math.sin(a*9+t)),'#9de3ff')}
 }
 hit=[]
 let layers=Math.min(7,Math.ceil(Math.sqrt(order.length))),p=0,rem=order.length
 for(let j=0;j<layers;j++){
 let n=j===layers-1?rem:Math.min(rem-layers+j+1,Math.max(1,Math.round(order.length*(layers-j+1)/(layers*(layers+3)/2))))
 rem-=n;let y=layers===1?2.5:1+3.4*j/(layers-1),r=.31+[1.67,1.42,1.72,1.52,1.76][shown%5]*Math.pow((5.02-y)/4.32,[.88,.86,.68,1.06,.8][shown%5])
 for(let k=0;k<n;k++,p++){let a=angle+tau*(k+(j%2)*.48)/n+j*.09,z=Math.cos(a);if(z<-.09||gone.has(p))continue
 let x=mid+Math.sin(a)*r*u,b=H/2+((2.8-y)*.99+r*z*.139)*u,s=u*.0065*data.size*(1-j*.032),id=order[p]
 hit.push({x,y:b,s,id,p,z})}}
 hit.sort((a,b)=>a.z-b.z)
 for(let {x,y,s,id,p,z} of hit){g.save();g.translate(x,y);g.rotate(.045*Math.sin(t*2+p));g.scale(.42+.58*z,1);g.fillStyle='#ffd78c';g.fillRect(-.9,-s*.55,1.8,s*.25)
 if(id>=18&&id<42&&data.lights)for(let k=0;k<(id>=30?8:3);k++)glow(s*.48*Math.cos(k*2.4+t),s*.48*Math.sin(k*2.4+t),s*.105,'#ffca6c')
 g.globalAlpha=.74;draw(g,id,-s/2,-s/2+data.thick*s/48,s,s);g.globalAlpha=1;draw(g,id,-s/2,-s/2,s,s);g.restore()}
 if(data.snow){g.fillStyle='#fff9';for(let j=0;j<85;j++){g.beginPath();g.arc((j*137.5+12*Math.sin(t+j)+W)%W,(j*57+t*(12+j%33))%H,.55+j%4*.33,0,tau);g.fill()}}
}
requestAnimationFrame(frame);load(0)

function btn(label,fn,cls='',parent=panel){let b=document.createElement('button');b.innerHTML=label;b.className=cls;b.onclick=()=>{tone();fn()};parent.append(b);return b}
function div(cls='',parent=panel){let e=document.createElement('div');e.className=cls;parent.append(e);return e}
function range(label,key,min,max){let e=div();let v=key==='qty'?data.qty[slot]:data[key];e.innerHTML='<small>'+label+' · '+v+'</small><input aria-label="'+label+'" type=range min='+min+' max='+max+' value='+v+'>'
 e.lastChild.oninput=ev=>{let q=+ev.target.value;if(key==='qty'){data.qty[slot]=q;arrange()}else data[key]=q;e.firstChild.textContent=label+' · '+q;tint()}}
function wear(i){data.ids[slot]=i;arrange();paint()}
let shelf=0;function paint(){
 panel.replaceChildren();$('nav').replaceChildren()
 ;['皮肤','挂件','照片','礼物','设置'].forEach((n,i)=>btn(n,()=>{tab=i;paint();panel.scrollTop=0},i===tab?'on':'',$('nav')))
 if(!tab){
 let box=div('grid tree');trees.forEach((n,i)=>btn('<i style="background-position:'+i*100/9+'% 0"></i><em style="color:'+color[levels[i]]+'">'+rank[levels[i]]+'</em>'+n,()=>{delete data.hue;delete data.leaf;load(i)},data.id===i?'sel':'',box))
 }else if(tab===1||tab===2){
 let row=div('grid');row.style.gridTemplateColumns='repeat(5,1fr)'
 data.ids.forEach((id,i)=>btn(icon(id)+'×'+data.qty[i],()=>{slot=i;paint()},slot===i?'sel':'',row))
 let ctl=div('row');ctl.style.margin='8px 0'
 if(data.ids.length<5)btn('新增一款',()=>{if(order.length>=64)return note('请先减少挂件数');slot=data.ids.length;data.ids.push(3);data.qty.push(Math.min(4,64-order.length));arrange();paint()},'',ctl)
 if(data.ids.length>1)btn('移除选中',()=>{data.ids.splice(slot,1);data.qty.splice(slot,1);slot=0;arrange();paint()},'',ctl)
 btn('打乱',()=>{data.seed++;arrange()},'',ctl)
 range('选中款数量','qty',1,64-order.length+data.qty[slot])
 if(tab===2){btn('选择照片并圈选',()=>$('#file').click(),'gold');div().innerHTML='<p>照片仅在本机处理，替换选中的挂件。最多同时使用 5 款。</p>';return}

 let menu=div('menu')
 rank.forEach((n,k)=>btn(n,()=>{shelf=k;paint();panel.scrollTop=panel.querySelector('.menu').offsetTop-panel.firstChild.offsetTop},k===shelf?'on':'',menu))
 menu.children[shelf].scrollIntoView({block:'nearest',inline:'center'})
 let box=div('grid treats')
 for(let i=shelf*6;i<shelf*6+6;i++)btn(icon(i)+names[i],()=>{popup(names[i]+(i>=36?' · '+['今天我最抢镜','先躺为敬','粽有空摸鱼','续命靠这杯','饺子也有心事','好事正在发芽'][i-36]:''));food.innerHTML=icon(i);btn('挂到树上',()=>{wear(i);modal.close()},'gold',actions)},data.ids[slot]===i?'sel':'',box)

 }else if(tab===3){
 panel.innerHTML='<center><div id=food>'+icon(42)+'</div><p>每第三份礼物都会出现隐藏款</p></center>'
 btn('拆开礼物',gift,'gold',panel.firstChild)
 }else{
 let row=div('row');for(let [key,n] of [['snow','飘雪'],['lights','灯光']])btn(n,()=>{data[key]=!data[key];paint()},data[key]?'on':'',row)
 range('挂件大小','size',55,165);range('厚度','thick',1,8);data.hue??=[0,12,87,54,165,110,-49,160,91,33][data.id];range('环境色相','hue',-180,180)
 let d=div();d.innerHTML='<small>树叶染色</small><input type=color value="'+(data.leaf||'#ffffff')+'">';d.lastChild.oninput=e=>{data.leaf=e.target.value;tint()}
 btn('读取本机存档',()=>{let v=localStorage.tree42;if(!v)return note('暂无存档');data=JSON.parse(v);slot=0;for(let k in data.photos){pics[k]=new Image();pics[k].src=data.photos[k]}arrange();load(data.id);paint()})
 div().innerHTML='<p>单指旋转，双指缩放和平移。进入全屏后，点挂件取下，再点一下咬一口。</p>'
 }}
paint()
let food=$('#food'),desc=$('#desc'),actions=$('#actions')
function popup(txt){food.replaceChildren();actions.replaceChildren();desc.textContent=txt;if(!modal.open)modal.showModal()}
$('#closeIt').onclick=()=>modal.close()
function gift(){let id=++data.draw%3?Math.floor(Math.random()*36):36+(data.draw/3-1)%6;popup((id>=36?'隐藏款 · ':'今日小食 · ')+names[id]);food.innerHTML=icon(id);btn('替换选中款',()=>{wear(id);modal.close()},'gold',actions);btn('再拆一份',gift,'',actions)}
function square(){let a=document.createElement('canvas');a.width=a.height=480;food.append(a);return a}
function eat(o){popup('点一点，咬一口');let a=square(),b=a.getContext('2d'),n=Math.round(data.size/22),i=0;draw(b,o.id,0,0,480,480)
 a.onclick=()=>{if(i===n)return;tone(155+Math.random()*100);i++;b.globalCompositeOperation='destination-out';for(let j=0;j<9;j++){b.beginPath();b.arc(j*60,480*i/n-48,50+Math.random()*13,0,tau);b.fill()}desc.textContent='还剩 '+(n-i)+' 口';a.animate?.([{transform:'scale(.89)'},{transform:'scale(1)'}],240);if(i===n){gone.add(o.p);b.clearRect(0,0,480,480);desc.textContent='吃光啦';modal.close()}}}
$('#file').onchange=e=>{let file=e.target.files[0];if(!file)return;e.target.value='';let im=new Image();im.onload=()=>{URL.revokeObjectURL(im.src);popup('沿着想保留的部分画一圈');let a=square(),b=a.getContext('2d'),p=[],s=480/Math.max(im.width,im.height),w=im.width*s,h=im.height*s
 function reset(){b.clearRect(0,0,480,480);b.drawImage(im,(480-w)/2,(480-h)/2,w,h)}
 reset();a.onpointerdown=e=>{reset();a.setPointerCapture(e.pointerId);p=[];b.beginPath();b.strokeStyle='#ffdf92';b.lineWidth=4}
 a.onpointermove=e=>{if(!a.hasPointerCapture(e.pointerId))return;let x=e.offsetX*480/a.clientWidth,y=e.offsetY*480/a.clientWidth;p.push([x,y]);b.lineTo(x,y);b.stroke()}
 function commit(mask){if(mask&&p.length<3)return desc.textContent='请先在图上画圈';reset();let out=document.createElement('canvas');out.width=out.height=320;let ctx=out.getContext('2d'),x=0,y=0,size=480
 if(mask){let xs=p.map(t=>t[0]),ys=p.map(t=>t[1]);x=Math.min(...xs);y=Math.min(...ys);let w=Math.max(...xs)-x,h=Math.max(...ys)-y;size=Math.max(w,h,5);x-=(size-w)/2;y-=(size-h)/2;b.closePath();b.globalCompositeOperation='destination-in';b.fill()}
 ctx.drawImage(a,x,y,size,size,0,0,320,320);let id=42+1;while(data.ids.includes(id))id++;pics[id]=out;out.naturalWidth=320;data.photos[id]=out.toDataURL();wear(id);modal.close()}
 btn('使用圈选',()=>commit(true),'gold',actions);btn('整张使用',()=>commit(false),'',actions)}
 im.onerror=()=>note('请换一张 JPG 或 PNG 照片');im.src=URL.createObjectURL(file)}
$('#save').onclick=()=>{try{for(let k in data.photos)if(!data.ids.includes(+k))delete data.photos[k];localStorage.tree42=JSON.stringify(data);note('已保存，可在设置中读取')}catch{note('浏览器存储不足')}}
$('#share').onclick=()=>{if(!root)return;let a=document.createElement('canvas');a.width=c.width;a.height=c.height;let b=a.getContext('2d'),bg=new Image();bg.onload=()=>{b.filter=$('#sky').style.filter||'none';b.drawImage(bg,0,0,a.width,a.height);b.filter='none';for(let layer of [renderer.domElement,c])b.drawImage(layer,0,0,a.width,a.height);popup('长按图片保存');let im=new Image();im.src=a.toDataURL();im.style='max-width:100%;max-height:52dvh';food.append(im);btn('下载图片',()=>{let l=document.createElement('a');l.href=im.src;l.download='我的圣诞树.png';l.click()},'gold',actions)};bg.src='Winter.jpg'}

let touches=new Map(),start,dist,midX,moved
function pair(){let [a,b]=touches.values();return [Math.hypot(a.x-b.x,a.y-b.y),(a.x+b.x)/2]}
c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);touches.set(e.pointerId,e);start=e;moved=touches.size>1;auto=false;$('#spin').textContent='▷ 自转';if(moved)[dist,midX]=pair()}
c.onpointermove=e=>{let prev=touches.get(e.pointerId);if(!prev)return;touches.set(e.pointerId,e);if(touches.size>1){let [d,m]=pair();zoom=Math.max(.6,Math.min(3,zoom*d/Math.max(dist,1)));pan=Math.max(-.45,Math.min(.45,pan+(m-midX)/W));dist=d;midX=m}else{if(Math.hypot(e.x-start.x,e.y-start.y)>5)moved=true;if(moved&&(e.buttons===2||e.shiftKey))pan=Math.max(-.45,Math.min(.45,pan+(e.x-prev.x)/W));else if(moved)angle+=(e.x-prev.x)*.013}}
c.onpointercancel=e=>{touches.delete(e.pointerId);moved=true}
c.onpointerup=e=>{touches.delete(e.pointerId);if(moved)return;let x=e.offsetX,y=e.offsetY,o=[...hit].reverse().find(o=>Math.hypot(o.x-x,o.y-y)<o.s*.55);if(o&&immersive)eat(o);else if(Math.abs(x-W*(.5+pan))<1.4*u&&Math.abs(y-H/2-2.53*u)<u*.44)gift();else if(o)note('进入全屏，点挂件试吃')}
c.oncontextmenu=e=>e.preventDefault();c.onwheel=e=>{e.preventDefault();zoom=Math.max(.6,Math.min(3,zoom*Math.exp(-e.deltaY*.001)))}
$('#spin').onclick=e=>{auto=!auto;e.target.textContent=auto?'暂停':'▷ 自转'}
$('#home').onclick=()=>{angle=pan=0;zoom=1}
function toggle(){immersive=!immersive;document.body.classList.toggle('full',immersive);$('#spin').hidden=$('#home').hidden=immersive;$('#leave').hidden=!immersive;gone.clear();if(immersive){tone();note('点击挂件试吃 · 双指缩放')}}
$('#full').onclick=$('#leave').onclick=toggle
$('#sound').onclick=e=>{muted=!muted;e.target.textContent=muted?'♫ 关':'♫ 开';tone()}
let beat=0;setInterval(()=>{if(immersive&&!document.hidden)tone([523,659,784,988,880,784,659,587,440,523,659,784,698,659,587,392][beat++%16],.65)},460)


