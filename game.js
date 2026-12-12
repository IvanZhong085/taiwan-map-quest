'use strict';
const $ = id => document.getElementById(id);
const icons={
 county:'<path d="M2 7 9 4l7 3 6-3v15l-6 3-7-3-7 3Z" fill="#79d7ad" stroke="#347465" stroke-width="1.5"/><path d="M9 5v13l7 3V8Z" fill="#ffdf7d" stroke="none"/><path d="M20 7c0 4-5 8.7-5 8.7S10 11 10 7a5 5 0 0 1 10 0" fill="#ff6f57" stroke="#a74427" stroke-width="1.3"/><circle cx="15" cy="7" r="2" fill="white" stroke="none"/>',
 town:'<g stroke="#955b42" stroke-width="1.5"><path fill="#ffdda1" d="M3 10h12v11H3Z"/><path fill="#ff8661" d="M1 10 9 3l8 7Z"/><path fill="#c8f5d4" d="M13 13h9v8h-9Z"/><path fill="#50c7ac" d="m11 13 6-6 6 6Z"/><path fill="#fff" d="M7 21v-6h3v6m6-5h2v2h-2Z"/></g>',
 lake:'<g stroke-width="1.5"><path fill="#83d688" stroke="#438662" d="m1 15 7-12 5 8 4-6 6 10Z"/><path d="m5 8 3-5 3 5-3-1Z" fill="white" stroke="none"/><ellipse cx="12" cy="17" rx="10.5" ry="4" fill="#68ceff" stroke="#3086bb"/><path stroke="white" d="M6 16h5m1 2h5"/></g>',
 river:'<g stroke="#398ab2" stroke-width="1.5"><path d="M4 3c27 1-9 8 10 10 12 1 11 5 3 9H5c16-7-4-4-3-10C3 7 20 6 4 3Z" fill="#7cd9ff"/><path d="M3 18q3 2 5 1M16 8q3-2 6-1"/></g>',
 reservoir:'<g stroke-width="1.5"><path fill="#7acaff" stroke="#387caa" d="M1 12q4-3 7 0t7 0q5-4 8 0v8H1Z"/><path fill="#9cabbc" stroke="#566880" d="M5 4h14l2 14-4 1-2-10h-2l1 10h-4l1-10H9L7 19l-4-1Z"/><path stroke="#566880" d="M3 4h18"/><path stroke="#2f90c7" fill="#86dffa" d="M1 18q4-3 7 0t7 0q5-4 8 0v3H1Z"/></g>',
 sound:'<path d="M3 9v6h4l6 5V4L7 9Z" fill="currentColor"/><path d="M16.5 8a6 6 0 0 1 0 8m2.8-11a10 10 0 0 1 0 14"/>',
 mute:'<path d="M3 9v6h4l6 5V4L7 9Z" fill="currentColor"/><path d="m17 9 5 6m-5 0 5-6"/>',
 help:'<circle cx="12" cy="12" r="9.7"/><path d="M9.2 9a2.9 2.9 0 0 1 5.8.2c0 2.4-3 2.2-3 4.6m0 3.1v.1"/>',
 restart:'<path d="M4 11a8.2 8.2 0 1 1 2.3 7M4 5v6h6"/>',
 plus:'<path d="M12 4v16M4 12h16"/>',minus:'<path d="M4 12h16"/>',
 fit:'<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/><circle cx="12" cy="12" r="2" fill="currentColor"/>',
 batch:'<rect x="5" y="4" width="14" height="17" rx="2.5"/><rect x="9" y="2" width="6" height="4" rx="1.5" fill="white"/><path d="M9 11h6m-6 5h6"/>',
 single:'<path d="M14 2 5 14h6l-1 8 9-12h-6Z" fill="currentColor" stroke-width="1.5"/>',
 check:'<path d="m4 12 5 5L20 6" stroke-width="3.4"/>',
 hint:'<path d="M9 17q0-2-2-4a7 7 0 1 1 10 0q-2 2-2 4Z" fill="#ffdd62" stroke="#dc941b" stroke-width="1.7"/><path d="M10 20h4m-3 2h2" stroke="#678493"/><path stroke="#fff" d="M9 8q0-2 2-2"/>',
 skip:'<path d="M5 6 15 12 5 18Z" fill="currentColor"/><path d="M19 6v12" stroke-width="3"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>'
};
const icon=n=>'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" fill="none">'+icons[n]+'</svg>';
const themes={county:'縣市',town:'鄉鎮',lake:'湖泊',river:'溪流',reservoir:'水庫'};
const prompts={county:'這是哪個縣市？',town:'這是哪個鄉鎮市區？',lake:'這是哪座湖泊？',river:'這是哪條河川？',reservoir:'這是哪座水庫？'};
const project=([lon,lat])=>[(lon-120)*183,(25.3-lat)*200];
const options=$('options'), map=$('map'), dlg=$('dialog');
const sessions={};
let island,towns,water,credits,mode='county',county='彰化縣',grade='batch',items,game;
let sound=true,audio,advance,toastTimer;
let camera={z:1,dx:0,dy:0},transform,pointer;
const key=()=>mode+'-'+(mode==='town'?county:'')+'-'+grade;
const firstQuestion={county:9,town:0,lake:3,river:5,reservoir:1};
const waterMode=()=>mode!=='town'&&mode!=='county';
const total=()=>Object.keys(game.entries).length;
const correct=i=>game.entries[i]===items[i].name;
const points=()=>items.filter((_,i)=>correct(i)).length;
const has=i=>game.entries[i]!==undefined;
const question=()=>items[game.at];
function chime(type){
 if(!sound)return;
 try{
   audio??=new (window.AudioContext||window.webkitAudioContext)();
   if(audio.state==='suspended')audio.resume();
   const notes=({yes:[523,659,784],win:[523,659,784,1047],no:[349,294],tap:[660]})[type];
   notes.forEach((f,i)=>{
     const tone=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+i*.095;
     tone.type='sine';tone.frequency.value=f;gain.gain.setValueAtTime(.001,t);
     gain.gain.exponentialRampToValueAtTime(.085,t+.015);gain.gain.exponentialRampToValueAtTime(.001,t+(type==='tap' ? .11 : .31));
     tone.connect(gain);gain.connect(audio.destination);tone.start(t);tone.stop(t+.35);
   });
 }catch{}
}
function toast(t,ms=1700){
 clearTimeout(toastTimer);$('notice').hidden=!t;$('notice').textContent=t;
 if(t)toastTimer=setTimeout(()=>{$('notice').hidden=true},ms);
}
function newGame(repeat=false){
 const at=repeat?Math.floor(Math.random()*items.length):firstQuestion[mode];
 return {at,entries:{},done:false};
}
function save(){
 try{sessionStorage.setItem('tw-map-1',JSON.stringify({mode,county,grade,sessions,sound}));}catch{}
}
function change(){
 clearTimeout(advance);advance=null;toast('');
 items=mode==='county'?island.items:mode==='town'?towns[county].items:water[mode];
 game=sessions[key()]??=newGame();
 // Older sessions could have used the same answer twice.
 if(!game.done){
   const used=new Set();
   for(const [i,name] of Object.entries(game.entries)){
     if(used.has(name)){
       delete game.entries[i];game.at=Number(i);
       toast('重複的答案已取回，請重新選擇');
     }else used.add(name);
   }
 }
 buildOptions();
 if(grade==='single'&&!game.done&&has(game.at))game.at=items.findIndex((_,i)=>!has(i));
 $('region').value=county;$('local').hidden=mode!=='town';
 for(const b of $('tabs').children)b.setAttribute('aria-pressed',b.dataset.mode===mode);
 for(const g of ['batch','single'])$(g).setAttribute('aria-pressed',grade===g);
 camera={z:1,dx:0,dy:0};paint();
}
function buildOptions(){
 const n=items.length;
 const columns=n<=4?2:n<=12?3:n<=24?4:5;
 options.style.setProperty('--cols',columns);
 options.style.setProperty('--rows',Math.ceil(n/columns));
 options.classList.toggle('dense',columns===5);
 options.classList.toggle('short',n<=12);
 options.replaceChildren(...items.map(({name})=>{
   const button=document.createElement('button');
   button.textContent=name;
   button.classList.toggle('long',name.length>3);
   button.onclick=()=>submitChoice(name);
   return button;
 }));
}
function lockUsed(){
 const used=new Set(Object.values(game.entries));
 for(const b of options.children)b.disabled=used.has(b.textContent);
}
function paint(){
 save();
 const count=game.done?points():total(),ready=total()===items.length;
 $('tally').textContent=grade==='batch'&&!game.done?'填答進度':'答對題數';
 $('count').textContent=count;$('total').textContent=items.length;
 $('fill').style.width=count/items.length*100+'%';
 $('question').hidden=game.done;
 $('summary').hidden=!game.done;
 lockUsed();
 if(game.done)summary();
 else{
   $('ask').textContent=ready?'全部填好了！':prompts[mode];
   $('guide').className=ready?'ready':'';
   $('guide').textContent=ready?'點地圖上的地名可以取回修改':grade==='batch'&&count?
     '點已填的地名可以取回修改':'點選名稱，填入問號的位置';
   $('submit').hidden=!ready;
   document.querySelector('.actions').hidden=ready;
 }
 draw();
}
function gradeSheet(){
 if(grade!=='batch'||game.done||total()!==items.length)return;
 game.done=true;game.at=-1;camera={z:1,dx:0,dy:0};paint();
 const perfect=points()===items.length;
 chime(perfect?'win':'yes');
 if(!perfect)mistakes();
}
function summary(){
 const score=points(),perfect=score===items.length,i=game.at;
 let msg='<h2>'+(perfect?'全部答對了！':'答對 '+score+' / '+items.length+' 題')+'</h2>';
 if(i>=0)msg+='<div class="detail '+(correct(i)?'':'bad')+'">'+(correct(i)?'答對了！這裡是 <b>'+items[i].name+'</b>':'你填了 '+game.entries[i]+'<br>正確答案是 <b>'+items[i].name+'</b>')+'</div>';
 else msg+=perfect?'<img src="star.svg" alt=""><p>你完成了這張地圖！</p>':'<p>點地圖上的地名，對照你的答案。</p>';
 if(!perfect)msg+='<button id="mistakes">查看錯題（'+(items.length-score)+'）</button>';
 msg+='<button class="primary" id="retry">'+icon('restart')+(perfect?'再玩一次':'再練錯題')+'</button>';
 if(!perfect)msg+='<button id="again">整張重玩</button>';
 $('summary').innerHTML=msg;
 if(!perfect){$('mistakes').onclick=mistakes;$('again').onclick=restart}
 $('retry').onclick=()=>{
   if(perfect)return restart();
   for(let j=0;j<items.length;j++)if(!correct(j))delete game.entries[j];
   game.done=false;game.at=items.findIndex((_,j)=>!has(j));change();
 };
}
function mistakes(){
 const wrong=items.map((d,i)=>correct(i)?'':'<button data-bad="'+i+'"><span>你填了 '+game.entries[i]+'</span><b>正解 '+d.name+'</b></button>').join('');
 popup('答對 '+points()+' / '+items.length+' 題','<p>點一筆錯題，就能在地圖上找到它。</p><div class="wrongList">'+wrong+'</div><button class="primary" id="reviewMap">看批改後的地圖</button>');
 $('reviewMap').onclick=()=>dlg.close();
 document.querySelectorAll('[data-bad]').forEach(b=>b.onclick=()=>{dlg.close();go(+b.dataset.bad)});
}
function next(){
 if(advance)return;
 const pending=items.map((_,i)=>i).filter(i=>i!==game.at&&!has(i));
 if(pending.length)return go(pending[Math.floor(Math.random()*pending.length)]);
 if(total()!==items.length){toast('只剩這一格了！');return}
 game.at=-1;game.done=grade==='single';camera={z:1,dx:0,dy:0};paint();
}
function go(i){
 if(advance||i<0||i>=items.length)return;
 if(grade==='single'&&!game.done&&has(i)){toast(items[i].name+' 已答對！');return}
 const returned=!game.done&&grade==='batch'?game.entries[i]:null;
 if(returned)delete game.entries[i];
 game.at=i;toast('');
 if(camera.z>1&&transform){
    const [a,b]=pos(items[i].xy);
    if(a<40||b<70||a>transform.w-40||b>transform.h-40){
       camera.dx+=transform.w/2-a;camera.dy+=transform.h/2-b;
    }
 }
 paint();
 if(returned){$('guide').className='returned';$('guide').textContent='已取回「'+returned+'」，請重新選擇'}
}
function submitChoice(a){
 if(advance||game.done||game.at===-1||Object.values(game.entries).includes(a))return;
 const i=game.at;
 if(grade==='batch'){game.entries[i]=a;chime('tap');next();return}
 if(a!==items[i].name){
   chime('no');$('guide').textContent='還不是這裡，再試一次！';$('guide').className='wrong';return
 }
 game.entries[i]=a;save();$('guide').textContent='答對了！這裡是'+a;$('guide').className='success';
 $('count').textContent=total();$('fill').style.width=total()/items.length*100+'%';lockUsed();
 chime(total()===items.length?'win':'yes');
 if(total()===items.length){game.done=true;game.at=-1;paint();return}
 advance=setTimeout(()=>{advance=null;next()},1050);draw();
}
function clue(){
 if(advance||game.done||game.at<0)return;
 const d=question();
 let list=d.hint;
 if(mode==='town'){
   const [x,y,w,h]=towns[county].box, [cx,cy]=d.xy;
   const dir=(cy<y+.36*h?'北':cy>y+.64*h?'南':'')+(cx<x+.36*w?'西':cx>x+.64*w?'東':'');
   const place=dir.length===2?dir[1]+dir[0]:dir;
   list=['位置在'+county+'地圖的'+(place?place+'邊':'中間')+'。','名字的第一個字是「'+d.name[0]+'」。'];
 }
 if(!Array.isArray(list))list=[list];
 const other=list.length===2?'<button class="primary" id="hintTwo">再給我一個提示</button>':'<button class="primary" id="gotHint">知道了</button>';
 popup('小提示','<p id="hintText">'+list[0]+'</p>'+other);
 if($('hintTwo'))$('hintTwo').onclick=()=>{
   $('hintText').textContent=list[1];$('hintTwo').textContent='知道了';$('hintTwo').onclick=()=>dlg.close()
 };
 if($('gotHint'))$('gotHint').onclick=()=>dlg.close();
}
function restart(){sessions[key()]=newGame(true);change()}
function popup(title,html){
 $('dlgTitle').textContent=title;$('dlgContent').innerHTML=html;
 if(!dlg.open)dlg.showModal();
 dlg.scrollTop=0
}
function help(){
 const links=credits.links.map(([n,u])=>'<a href="'+u+'" target="_blank" rel="noopener">'+n+'</a>').join('<br>');
 popup('怎麼玩？','<p><b>① 看地圖</b>　找問號標示的地方，或點一下你想填的區域。地圖可以用兩指縮放，放大後可拖曳，鄉鎮題可切換縣市。</p>'+
 '<p><b>② 選地名</b>　點一下名稱就能填入。已用過的名稱會變灰，不能重複選。按「提示」能取得線索。</p>'+
 '<p><b>③ 選擇批改方式</b></p><p><b>整張批改</b>　點地圖上已填的名稱就能取回，想對調兩格就先取回兩個名稱。全部填完再按「送出批改」，才會看到對錯。</p>'+
 '<p><b>逐題批改</b>　點選後就知道對錯。答錯可以再選，答對才會鎖定名稱，自動換下一題。</p><p>各主題和批改方式的進度分開保留，按進度旁的重來按鈕可以重新開始。</p>'+
 '<details><summary>關於地圖與資料來源</summary><p>這是地理位置練習用的簡化圖。連江、金門和烏坵採用移位小圖，部分小島放大或省略，位置與大小請以正式地圖為準。</p>'+
 '<p>行政界線取自內政部國土測繪中心的<a target="_blank" href="https://data.gov.tw/dataset/7441">鄉鎮市區界線</a>，使用 <a target="_blank" href="https://github.com/dkaoster/taiwan-atlas">Taiwan Atlas</a> 2021.9.20 版本整併及簡化。<a target="_blank" href="map-license.txt">MIT 授權</a>。字型採用源泉圓體月子集，<a target="_blank" href="font-license.txt">SIL OFL 1.1</a>。</p>'+
 '<p>'+credits.notice+'</p><p>'+credits.credit+'<a href="'+credits.license+'" target="_blank">授權條款</a></p>'+links+'</details>');
}
const status=i=>!has(i)?'':game.done||grade==='single'?correct(i)?'good':'bad':'placed';
const active=i=>i===game.at&&!game.done&&!advance;
const reviewing=i=>game.done&&i===game.at;
const pos=([x,y])=>[transform.x+x*transform.k,transform.y+y*transform.k];
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
function draw(){
 if(!items)return;
 const w=map.clientWidth,h=map.clientHeight;
 if(w<1||h<1)return;
 const compact=w<540,isTown=mode==='town',waterOnly=waterMode();
 const box=isTown?towns[county].box:[-148,0,516,681];
 const horiz=box[2],vert=box[3];
 const smallTown=isTown&&h<470;
 const top=smallTown?35:isTown?(compact?82:108):compact?39:Math.max(h*.068,43);
 const clean=isTown||total()>4||camera.z>1;
 document.querySelector('.art').hidden=clean;
 const bottom=smallTown?14:isTown?26:compact?18:Math.max(h*.06,26);
 const unit=Math.min((w-(compact?(isTown?98:36):108))/(isTown?horiz:waterOnly?420:544),(h-top-bottom)/vert);
 const k=camera.z*unit;
 const xCenter=isTown?140:waterOnly?184:compact?140:151;
 const yCenter=isTown?340:340.5;
 const span=(camera.z-1)*.5;
 camera.dx=clamp(camera.dx,-span*w,span*w);camera.dy=clamp(camera.dy,-span*h,span*h);
 const offset=smallTown?clamp((w-horiz*k)/2-44,0,48):0;
 const x=w/2+offset-xCenter*k+camera.dx, y=top+(h-top-bottom)/2-yCenter*k+camera.dy;
 transform={x,y,k,w,h};map.setAttribute('viewBox','0 0 '+w+' '+h);
 $('plus').disabled=camera.z>=6;$('minus').disabled=camera.z<=1;
 const scene=$('scene');scene.setAttribute('transform','translate('+x+' '+y+') scale('+k+')');
 const inset=(i,x0,y0,width,height)=>'<rect class="inset" data-i="'+i+'" x="'+x0+'" y="'+y0+'" width="'+width+'" height="'+height+'" rx="16"/>';
 const label=(s,a,b)=>'<text class="oceanName" x="'+a+'" y="'+b+'" font-size="'+((compact?13:18)/unit)+'">'+s+'</text>';
 const path=(d,c,other='')=>'<path class="'+c+'" d="'+d+'" '+other+'/>';
 let back='',front='',targets='';
 if(!isTown){
   back+='<g pointer-events="none">'+path(island.outline,'shadow','transform="translate(0 '+(4/k)+')"')+path(island.outline,'shore')+'</g>';
   if(!waterOnly){
     back+=inset(21,-151,83,130,103)+inset(20,-151,198,130,78);
   }
   if(!clean&&(!compact||h>320))back+=label('臺灣海峽',waterOnly?-64:20,waterOnly?127:72)+label('太平洋',402,273);
 }else{
   if(county==='金門縣')back+=inset(items.findIndex(a=>a.name==='烏坵鄉'),281,117,118,95);
   back+='<g pointer-events="none">'+items.map(d=>path(d.d,'shadow','transform="translate(0 '+(3/k)+')"')).join('')+items.map(d=>path(d.d,'shore')).join('')+'</g>';
 }
 const regions=isTown?items:island.items;
 regions.forEach((d,i)=>{
    if(waterOnly&&i>=19)return;
    if(waterOnly){front+=path(d.d,'region faint','pointer-events="none"');return}
    const c='region '+status(i)+(active(i)?' target':reviewing(i)?' reviewing':'');
    const content=path(d.d,c,'data-i="'+i+'"');
    if(active(i)||reviewing(i))targets+=content;else front+=content;
 });
 if(waterOnly)items.forEach((d,i)=>{
    const r=(compact?6.7:8.6)/k;
    const content='<g data-i="'+i+'" class="spot '+status(i)+(active(i)?' target':reviewing(i)?' reviewing':'')+'">'+
     (d.line?path(d.line,'stream','style="stroke:white;stroke-width:8.5"')+path(d.line,'stream')+path(d.line,'stream','style="stroke:transparent;stroke-width:24"'):
     '<circle cx="'+d.xy[0]+'" cy="'+d.xy[1]+'" r="'+(17/k)+'" fill="transparent"/><circle class="waterdot" cx="'+d.xy[0]+'" cy="'+d.xy[1]+'" r="'+r+'" fill="#298cda" stroke="white" stroke-width="3" vector-effect="non-scaling-stroke"/>')+'</g>';
    if(active(i)||reviewing(i))targets+=content;else front+=content
 });
 scene.innerHTML=back+front+targets;
 drawTags();
}
function drawTags(){
 const {w,h,k}=transform, small=w<540, list=[],rects=[];
 let pin='',lines='',text='';
 const obstacles=['.hud','.zoom','.compass','.bear'];
 const bounds=map.getBoundingClientRect();
 for(const id of obstacles){
   const r=document.querySelector(id).getBoundingClientRect();
   rects.push([r.left-bounds.left,r.top-bounds.top,r.right-bounds.left,r.bottom-bounds.top]);
 }
 items.forEach((d,i)=>{
   const [x,y]=pos(d.xy);
   if(active(i)){
     const sh=small?(h<310 ? .52 : .68):1, flip=y<64*sh||rects.some(r=>x+20*sh>r[0]&&x-20*sh<r[2]&&y>r[1]&&y-64*sh<r[3]);
     const u=flip?1:-1;
     const height=sh*60;
     pin='<g class="pin" transform="translate('+x+' '+y+') scale('+sh+')"><ellipse cy="1" rx="10" ry="4.4" fill="#9a4e1855"/>'+
        '<g transform="scale(1 '+(-u)+')"><path d="M0 0 C-7-8-23-24-23-38a23 23 0 1 1 46 0C23-24 7-8 0 0Z" fill="#ff624c" stroke="white" stroke-width="3.5"/>'+
        '<path d="M-17-42q2-9 11-12" fill="none" stroke="#ffa08b" stroke-width="3" stroke-linecap="round"/></g>'+
        '<text y="'+(u*38+11)+'" font-weight="900" font-size="32" text-anchor="middle" fill="white">?</text></g>';
     rects.push([x-24*sh,Math.min(y,y+u*height),x+24*sh,Math.max(y,y+u*height)]);
   }
   if(has(i)&&!active(i))list.push({i,x,y});
 });
 list.sort((a,b)=>(items[a.i].r||0)-(items[b.i].r||0));
 for(const {i,x,y} of list){
   if(x<0||x>w||y<0||y>h)continue;
   const c=status(i), bad=c==='bad', good=c==='good';
   const selected=reviewing(i);
   const name=game.done?items[i].name:game.entries[i];
   const fs=small?13:15,half=(name.length*fs+12+((bad||good)?fs+1:0))/2, hh=fs*.5+4;
   let chosen=null,min=Infinity;
   const coords=[[0,0]];
   for(let r=hh*2+2;r<Math.min(w,380);r+=hh*2+2){
     const angle=x>w*.53?0:Math.PI;
     for(let j=0;j<16;j++)coords.push([r*Math.cos(angle+Math.PI*j/8),r*Math.sin(angle+Math.PI*j/8)])
   }
   for(const [dx,dy] of coords){
     const a=x+dx,b=y+dy,box=[a-half-1,b-hh-1,a+half+1,b+hh+1];
     if(box[0]<0||box[1]<1||box[2]>w||box[3]>h-3)continue;
     if(rects.some(r=>r[0]<box[2]&&r[1]<box[3]&&r[2]>box[0]&&r[3]>box[1]))continue;
     let penalty=Math.hypot(dx,dy)+Math.abs(dy)*.55;
     if(!dx&&!dy&&(items[i].r||0)*k<half*.8)penalty+=small?67:52;
     if((dx||dy)&&box[0]<x+5&&box[2]>x-5&&box[1]<y+5&&box[3]>y-5)penalty+=90;
     items.forEach((d,j)=>{
       if(j===i)return;
       const [s,t]=pos(d.xy);
       if(s>box[0]-4&&s<box[2]+4&&t>box[1]-5&&t<box[3]+5)penalty+=has(j)?75:195;
     });
     if(penalty<min){chosen=[a,b,box];min=penalty}
     if(!penalty||Math.hypot(dx,dy)>min+32)break;
   }
   if(!chosen)continue;
   const [a,b,box]=chosen;rects.push(box);
   const color=bad?'#bf4327':good?'#08794a':'#135978';
   const opacity=game.done&&game.at!==-1&&!selected ? .33 : 1;
   if(a!==x||b!==y)lines+='<path class="tagline" opacity="'+opacity+'" d="M'+x+' '+y+' L'+a+' '+b+'" stroke="'+color+'" stroke-width="1.3" fill="none" pointer-events="none"/><circle cx="'+x+'" cy="'+y+'" r="2.6" fill="'+color+'" pointer-events="none"/>';
   text+='<g class="mapTag" opacity="'+opacity+'" data-i="'+i+'" transform="translate('+a+' '+b+')"><rect x="'+(-half)+'" y="'+(-hh)+'" width="'+(half*2)+'" height="'+(hh*2)+'" rx="7" fill="'+(selected?'#ffe081':'white')+'" stroke="'+color+'" stroke-width="'+(selected?2.5:1.1)+'"/><text fill="'+color+'" text-anchor="middle" y="'+(fs*.36)+'" font-size="'+fs+'">'+(bad?'× ':good?'✓ ':'')+name+'</text></g>';
 }
 $('tags').innerHTML=lines+text+pin;
}
function zoom(factor,px,py){
 const {w,h}=transform,old=camera.z;
 camera.z=clamp(camera.z*factor,1,6);
 const ratio=camera.z/old;
 camera.dx=camera.dx*ratio+((px??w/2)-w/2)*(1-ratio);
 camera.dy=camera.dy*ratio+((py??h/2)-h/2)*(1-ratio);
 draw();
}
const contacts=new Map();
function distance(){
 const [a,b]=contacts.values();
 return Math.hypot(a.x-b.x,a.y-b.y);
}
let pinch;
map.onpointerdown=e=>{
 if(e.button!==0)return;
 map.setPointerCapture(e.pointerId);
 contacts.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(contacts.size>1){pointer=null;pinch=distance();return}
 const hit=e.target.closest('[data-i]');
 pointer={id:e.pointerId,x:e.clientX,y:e.clientY,dx:camera.dx,dy:camera.dy,i:hit?Number(hit.dataset.i):-1};
};
map.onpointermove=e=>{
 if(!contacts.has(e.pointerId))return;
 contacts.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(contacts.size===2){
   const [a,b]=contacts.values(),r=map.getBoundingClientRect(),d=distance();
   if(pinch>1)zoom(d/pinch,(a.x+b.x)/2-r.left,(a.y+b.y)/2-r.top);
   pinch=d;return;
 }
 if(!pointer||pointer.id!==e.pointerId)return;
 const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;
 if(Math.hypot(dx,dy)>7)pointer.moved=true;
 if(pointer.moved&&camera.z>1){camera.dx=pointer.dx+dx;camera.dy=pointer.dy+dy;draw()}
};
map.onpointerup=e=>{
 contacts.delete(e.pointerId);
 if(!pointer||pointer.id!==e.pointerId)return;
 const p=pointer;pointer=null;
 if(!p.moved){
    let i=p.i;
    if(i<0){
      const b=map.getBoundingClientRect();let min=17;
      items.forEach((d,j)=>{const [x,y]=pos(d.xy),l=Math.hypot(x+b.left-e.clientX,y+b.top-e.clientY);if(l<min){i=j;min=l}});
    }
    if(game.done&&(i<0||i===game.at)){game.at=-1;paint()}else if(i>=0)go(i)
 }
};
map.onpointercancel=e=>{contacts.delete(e.pointerId);pointer=null};
map.addEventListener('wheel',e=>{
 if(e.ctrlKey)return;e.preventDefault();const r=map.getBoundingClientRect();
 zoom(e.deltaY>0?1/1.18:1.18,e.clientX-r.left,e.clientY-r.top);
},{passive:false});
function configure(){
 $('tabs').innerHTML=Object.entries(themes).map(([m,s])=>'<button data-mode="'+m+'">'+icon(m)+s+'</button>').join('');
 $('tabs').onclick=e=>{const b=e.target.closest('button');if(b&&mode!==b.dataset.mode){mode=b.dataset.mode;change()}};
 $('region').innerHTML=island.items.map(d=>'<option>'+d.name+'</option>').join('');
 $('region').onchange=e=>{county=e.target.value;change()};
 for(const id of ['plus','minus','fit','restart','help'])$(id).innerHTML=icon(id);
 for(const id of ['batch','single','hint','skip'])$(id).insertAdjacentHTML('afterbegin',icon(id));
 dlg.querySelector('.close').innerHTML=icon('close');
 dlg.addEventListener('click',e=>{
   if(e.target!==dlg)return;const r=dlg.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close();
 });
 $('plus').onclick=()=>{
   if(game.at<0||camera.z>1)return zoom(1.5);
   zoom(1.5,...pos(question().xy))
 };$('minus').onclick=()=>zoom(1/1.5);
 $('fit').onclick=()=>{camera={z:1,dx:0,dy:0};draw()};
 $('help').onclick=help;
 $('restart').onclick=()=>{
   if(!total())return restart();
   popup('重新開始？','<p>這會清除這張地圖目前的答案，其他練習的進度會保留。</p><div class="two"><button id="back">繼續作答</button><button class="primary" id="resetNow">重新開始</button></div>');
   $('back').onclick=()=>dlg.close();$('resetNow').onclick=()=>{dlg.close();restart()};
 };
 $('hint').onclick=clue;$('skip').onclick=next;$('submit').innerHTML=icon('check')+'送出批改';$('submit').onclick=gradeSheet;
 const volume=()=>{$('sound').innerHTML=icon(sound?'sound':'mute');$('sound').setAttribute('aria-label',sound?'關閉音效':'開啟音效')};
 volume();$('sound').onclick=()=>{sound=!sound;volume();chime('tap');save()};
 for(const g of ['batch','single'])$(g).onclick=()=>{
   if(grade===g)return;grade=g;change();toast(g==='batch'?'全部填完，送出後才批改':'每答一題就會批改')
 };
 new ResizeObserver(draw).observe(map);
 change();
}
async function start(){
 [island,towns,water,credits]=await Promise.all(['island','towns','water','water-sources'].map(f=>fetch(f+'.json').then(r=>r.json())));
 for(const d of [...water.lake,...water.reservoir])d.xy=project(d.xy);
 for(const d of water.river){
    const xy=d.xy.map(project);
    d.line='M'+xy.map(a=>a.join(',')).join(' ');
    d.xy=xy[Math.floor(xy.length/2)];
 }
 try{
   const prior=JSON.parse(sessionStorage.getItem('tw-map-1'));
   if(prior&&themes[prior.mode]&&towns[prior.county]){
     mode=prior.mode;grade=prior.grade;county=prior.county;sound=prior.sound;Object.assign(sessions,prior.sessions)
   }
 }catch{}
 configure();
}
start().catch(error=>{console.error(error);$('guide').textContent='地圖載入失敗，請重新整理。'});

