export const gameHtml = String.raw`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>Skyline Courier — Flight Game</title>
<style>
  *{box-sizing:border-box}html,body{margin:0;height:100%;overflow:hidden;background:#07111f;font-family:Inter,ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#fff}
  #wrap{position:fixed;inset:0}canvas{display:block;width:100%;height:100%;touch-action:none}
  .hud{position:absolute;inset:0;pointer-events:none;padding:18px}
  .top{display:flex;justify-content:space-between;align-items:flex-start;gap:16px}
  .brand{font-weight:900;letter-spacing:.16em;text-transform:uppercase;font-size:13px;text-shadow:0 2px 18px #0008}
  .brand b{display:block;font-size:28px;letter-spacing:.02em;text-transform:none}
  .stats{display:flex;gap:10px;flex-wrap:wrap;justify-content:flex-end}
  .pill{background:#07111f99;border:1px solid #ffffff2e;border-radius:999px;padding:9px 13px;backdrop-filter:blur(10px);font-weight:800;box-shadow:0 10px 30px #0005}
  .pill span{color:#8ee7ff}.pill em{font-style:normal;color:#ffd166}
  #bar{position:absolute;left:18px;bottom:18px;width:min(320px,44vw)}
  .label{font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#d8f4ff;text-shadow:0 1px 8px #000}
  .track{height:10px;border-radius:99px;background:#ffffff26;border:1px solid #ffffff33;overflow:hidden;margin:6px 0 12px}
  .fill{height:100%;border-radius:99px;transition:width .15s}
  #hull{background:linear-gradient(90deg,#ff5d73,#ffd166,#55f0a6)}#boost{background:linear-gradient(90deg,#38bdf8,#a78bfa)}
  #msg{position:absolute;left:50%;top:18%;transform:translateX(-50%);font-size:clamp(22px,4vw,46px);font-weight:950;text-align:center;text-shadow:0 4px 30px #000;opacity:0;transition:opacity .2s;white-space:nowrap}
  #panel{position:absolute;inset:0;display:grid;place-items:center;background:radial-gradient(circle at 50% 35%,#123a5c66,#02081288 65%);pointer-events:auto}
  .card{width:min(620px,calc(100vw - 32px));background:#07111fd9;border:1px solid #ffffff2b;border-radius:28px;padding:30px;box-shadow:0 30px 90px #000a;backdrop-filter:blur(16px);text-align:center}
  .card h1{margin:0;font-size:clamp(38px,7vw,72px);line-height:.95;letter-spacing:-.04em}
  .card h1 span{background:linear-gradient(90deg,#8ee7ff,#ffd166,#ff7ab6);-webkit-background-clip:text;background-clip:text;color:transparent}
  .card p{color:#cfeaff;line-height:1.55;font-size:17px}
  .keys{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:18px 0}
  kbd{background:#fff;color:#07111f;border-radius:8px;padding:5px 9px;font-weight:900;box-shadow:0 3px 0 #9db7c9}
  button{pointer-events:auto;border:0;border-radius:999px;padding:15px 26px;font-size:17px;font-weight:950;cursor:pointer;color:#07111f;background:linear-gradient(90deg,#8ee7ff,#ffd166);box-shadow:0 14px 36px #38bdf855}
  button:hover{transform:translateY(-1px)}button:active{transform:translateY(1px)}
  .small{font-size:13px!important;color:#93b8cc!important}
  #touch{position:absolute;right:18px;bottom:18px;display:none;gap:10px;pointer-events:auto}
  #touch button{width:64px;height:64px;padding:0;border-radius:50%;background:#ffffff22;color:#fff;border:1px solid #ffffff44;backdrop-filter:blur(8px)}
  @media(pointer:coarse){#touch{display:flex}.brand b{font-size:20px}.pill{padding:7px 10px;font-size:13px}}
</style>
</head>
<body>
<div id="wrap">
<canvas id="game"></canvas>
<div class="hud">
  <div class="top">
    <div class="brand">Skyline Courier<b>Deliver the dawn</b></div>
    <div class="stats">
      <div class="pill">Score <span id="score">0</span></div>
      <div class="pill">Rings <em id="rings">0</em></div>
      <div class="pill">Combo <span id="combo">×1</span></div>
      <div class="pill">Speed <span id="speed">0</span> kt</div>
      <div class="pill">Alt <span id="altitude">1,240</span> ft</div>
      <div class="pill">Hdg <span id="heading">090°</span></div>
    </div>
  </div>
  <div id="msg"></div>
  <div id="bar">
    <div class="label">Hull</div><div class="track"><div class="fill" id="hull" style="width:100%"></div></div>
    <div class="label">Boost — Shift / Space</div><div class="track"><div class="fill" id="boost" style="width:100%"></div></div>
  </div>
  <div id="touch"><button id="down">▼</button><button id="up">▲</button><button id="boostBtn">⚡</button></div>
</div>
<div id="panel"><div class="card">
  <h1>Skyline<br><span>Courier</span></h1>
  <p>Thread glowing delivery rings over a neon coastal city. Chain clean passes for combos, dodge towers and storm drones, and spend boost only when the next ring is worth it.</p>
  <div class="keys"><span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> / arrows steer</span><span><kbd>Shift</kbd> boost</span><span><kbd>P</kbd> pause</span><span>Mouse / touch drag</span></div>
  <button id="start">Take off</button>
  <p class="small">Best score is saved on this device. Sound starts after takeoff; press M to mute.</p>
</div></div>
</div>
<script>
(() => {
'use strict';
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
const $=id=>document.getElementById(id);
let W=0,H=0,DPR=1;
function resize(){DPR=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=W*DPR;canvas.height=H*DPR;ctx.setTransform(DPR,0,0,DPR,0,0)}
addEventListener('resize',resize);resize();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const rand=(a,b)=>a+Math.random()*(b-a);
const TAU=Math.PI*2;
let state='menu',last=performance.now(),time=0,shake=0,flash=0;
let score=0,ringsHit=0,combo=1,comboTimer=0,best=+(localStorage.getItem('skyline-best')||0);
let hull=100,boost=100,distance=0,level=1;
const plane={x:0,y:0,vx:0,vy:0,bank:0,pitch:0,speed:1};
const keys=new Set();let pointer=null,touchBoost=false,muted=false,audio=null,master=null;
let rings=[],towers=[],drones=[],clouds=[],particles=[],stars=[],birds=[];
function seed(){
  rings=[];towers=[];drones=[];clouds=[];particles=[];stars=[];birds=[];
  for(let i=0;i<150;i++)stars.push({x:Math.random(),y:Math.random()*.55,r:rand(.5,1.8),p:rand(0,TAU)});
  for(let i=0;i<34;i++)clouds.push({x:rand(-1,1),y:rand(-.75,.75),z:rand(.08,1),s:rand(.5,1.6)});
  for(let i=0;i<9;i++)spawnRing(0.25+i*.22);
  for(let i=0;i<16;i++)spawnTower(.15+i*.16);
  for(let i=0;i<7;i++)spawnDrone(.45+i*.35);
  for(let i=0;i<12;i++)birds.push({x:rand(-1,1),y:rand(-.55,-.1),z:rand(.2,.9),p:rand(0,TAU)});
}
function spawnRing(z){rings.push({x:rand(-.72,.72),y:rand(-.48,.42),z:z??rand(1.7,2.2),r:rand(.16,.24),hit:false,missed:false,spin:rand(0,TAU)})}
function spawnTower(z){const side=Math.random()<.5?-1:1;towers.push({x:side*rand(.48,1.05),z:z??rand(1.8,2.4),w:rand(.13,.28),h:rand(.35,.95),hue:rand(205,275),windows:Array.from({length:42},()=>Math.random())})}
function spawnDrone(z){drones.push({x:rand(-.8,.8),y:rand(-.45,.35),z:z??rand(1.8,2.6),p:rand(0,TAU),hit:false})}
seed();
function reset(){score=0;ringsHit=0;combo=1;comboTimer=0;hull=100;boost=100;distance=0;level=1;plane.x=0;plane.y=0;plane.vx=0;plane.vy=0;plane.speed=1;seed();updateHud()}
function message(text,color='#fff'){const m=$('msg');m.textContent=text;m.style.color=color;m.style.opacity=1;clearTimeout(message.t);message.t=setTimeout(()=>m.style.opacity=0,950)}
function beep(freq,dur=.12,type='sine',gain=.08){if(!audio||muted)return;const o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.setValueAtTime(freq,audio.currentTime);o.frequency.exponentialRampToValueAtTime(Math.max(40,freq*.72),audio.currentTime+dur);g.gain.setValueAtTime(gain,audio.currentTime);g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+dur);o.connect(g).connect(master);o.start();o.stop(audio.currentTime+dur)}
function initAudio(){if(audio)return;try{audio=new(window.AudioContext||window.webkitAudioContext)();master=audio.createGain();master.gain.value=.55;master.connect(audio.destination)}catch(e){}}
function start(){initAudio();if(audio&&audio.state==='suspended')audio.resume();reset();state='playing';$('panel').style.display='none';message('Thread the rings!','#8ee7ff');beep(523,.16,'triangle',.09);setTimeout(()=>beep(784,.18,'triangle',.08),110)}
function end(){state='over';best=Math.max(best,score);localStorage.setItem('skyline-best',best);
  $('panel').innerHTML='<div class="card"><h1>Flight<br><span>complete</span></h1><p>Score <b>'+score.toLocaleString()+'</b> · Rings <b>'+ringsHit+'</b> · Best <b>'+best.toLocaleString()+'</b></p><p>The city lights are still on. One cleaner line through the rings can beat that.</p><button id="again">Fly again</button><p class="small">Tip: release boost before a ring to keep your line stable, then punch out for the combo.</p></div>';
  $('panel').style.display='grid';$('again').onclick=start;beep(196,.35,'sawtooth',.06)}
$('start').onclick=start;
addEventListener('keydown',e=>{const k=e.key.toLowerCase();keys.add(k);if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();
  if(k==='m'){muted=!muted;message(muted?'Muted':'Sound on')}
  if(k==='p'&&state==='playing'){state='paused';message('Paused — P to resume','#ffd166')}else if(k==='p'&&state==='paused'){state='playing';message('Go!','#8ee7ff')}
  if((k==='enter'||k===' ')&&state!=='playing')start();});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
canvas.addEventListener('pointerdown',e=>{pointer={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(pointer)pointer={x:e.clientX,y:e.clientY}});
canvas.addEventListener('pointerup',()=>pointer=null);canvas.addEventListener('pointercancel',()=>pointer=null);
for(const [id,key] of [['up','arrowup'],['down','arrowdown']]){const el=$(id);el.addEventListener('pointerdown',e=>{e.preventDefault();keys.add(key)});el.addEventListener('pointerup',()=>keys.delete(key));el.addEventListener('pointerleave',()=>keys.delete(key))}
$('boostBtn').addEventListener('pointerdown',e=>{e.preventDefault();touchBoost=true});$('boostBtn').addEventListener('pointerup',()=>touchBoost=false);
function updateHud(){$('score').textContent=score.toLocaleString();$('rings').textContent=ringsHit;$('combo').textContent='×'+combo;$('speed').textContent=Math.round(118*plane.speed);$('altitude').textContent=Math.round(1240-plane.y*520).toLocaleString();$('heading').textContent=String(Math.round((90+plane.bank*42+360)%360)).padStart(3,'0')+'°';$('hull').style.width=clamp(hull,0,100)+'%';$('boost').style.width=clamp(boost,0,100)+'%'}
function burst(x,y,color,n=24){for(let i=0;i<n;i++){const a=rand(0,TAU),s=rand(30,260);particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:rand(.35,.9),t:0,color,r:rand(1.5,4)})}}
function project(x,y,z){const s=1/Math.max(.06,z);return{x:W/2+(x-plane.x*.22)*W*.42*s,y:H*.54+(y-plane.y*.18)*H*.48*s,s}}
function damage(amount,why){if(state!=='playing')return;hull-=amount;combo=1;comboTimer=0;shake=Math.max(shake,12);flash=.35;message(why,'#ff8fa3');beep(110,.25,'sawtooth',.09);if(hull<=0){hull=0;burst(W/2,H*.68,'#ffd166',70);end()}updateHud()}
function update(dt){
  time+=dt;
  const wantBoost=(keys.has('shift')||keys.has(' ')||touchBoost)&&boost>0&&state==='playing';
  plane.speed=lerp(plane.speed,wantBoost?1.75:1,dt*3);
  if(state==='playing'){boost=clamp(boost+(wantBoost?-34*dt:13*dt),0,100);distance+=dt*plane.speed;score+=Math.round(dt*18*plane.speed);
    const nl=1+Math.floor(distance/18);if(nl>level){level=nl;message('Level '+level+' — traffic thickens','#ffd166');beep(659,.16,'triangle',.08)}
    comboTimer-=dt;if(comboTimer<=0)combo=1;
  }
  let ax=0,ay=0;
  if(keys.has('a')||keys.has('arrowleft'))ax-=1;if(keys.has('d')||keys.has('arrowright'))ax+=1;
  if(keys.has('w')||keys.has('arrowup'))ay-=1;if(keys.has('s')||keys.has('arrowdown'))ay+=1;
  if(pointer&&state==='playing'){ax+=clamp((pointer.x/W-.5)*2.4-plane.x,-1,1);ay+=clamp((pointer.y/H-.55)*2.2-plane.y,-1,1)}
  if(state==='menu'){ax=Math.sin(time*.45)*.35;ay=Math.cos(time*.6)*.22}
  plane.vx=lerp(plane.vx,ax*1.55,dt*5);plane.vy=lerp(plane.vy,ay*1.25,dt*5);
  plane.x=clamp(plane.x+plane.vx*dt,-.92,.92);plane.y=clamp(plane.y+plane.vy*dt,-.68,.68);
  plane.bank=lerp(plane.bank,plane.vx*.72,dt*6);plane.pitch=lerp(plane.pitch,plane.vy*.35,dt*6);
  const dz=dt*.34*plane.speed*(state==='playing'?1:.45);
  for(const c of clouds){c.z-=dz*.55;if(c.z<.04){c.z=rand(1.5,2.2);c.x=rand(-1.1,1.1);c.y=rand(-.8,.8)}}
  for(const b of birds){b.z-=dz*.7;b.x+=Math.sin(time*2+b.p)*dt*.03;if(b.z<.05){b.z=rand(1.4,2);b.x=rand(-1,1)}}
  for(const r of rings){const before=r.z;r.z-=dz;r.spin+=dt*1.4;
    if(state==='playing'&&before>.16&&r.z<=.16&&!r.hit&&!r.missed){
      const d=Math.hypot(plane.x-r.x,plane.y-r.y);
      if(d<r.r){r.hit=true;ringsHit++;combo=clamp(combo+ (comboTimer>0?1:0),1,9);comboTimer=4;const pts=250*combo;score+=pts;boost=clamp(boost+12,0,100);const p=project(r.x,r.y,.18);burst(p.x,p.y,'#ffd166',34);message('+'+pts+'  ×'+combo,'#ffd166');beep(740+combo*45,.16,'triangle',.09)}
      else{r.missed=true;combo=1;message('Ring missed','#cfeaff');beep(220,.14,'sine',.05)}
    }
    if(r.z<.03)Object.assign(r,{x:rand(-.72,.72),y:rand(-.48,.42),z:rand(1.9,2.35),r:rand(.15,.23),hit:false,missed:false});
  }
  for(const t of towers){const before=t.z;t.z-=dz;
    if(state==='playing'&&before>.17&&t.z<=.17&&Math.abs(plane.x-t.x)<t.w*.72&&plane.y>.28-t.h*.55)damage(18,'Tower scrape!');
    if(t.z<.03)Object.assign(t,{x:(Math.random()<.5?-1:1)*rand(.48,1.05),z:rand(2,2.6),w:rand(.13,.28),h:rand(.35,.95),hue:rand(205,275)});
  }
  for(const d of drones){const before=d.z;d.z-=dz*1.08;d.x+=Math.sin(time*2.2+d.p)*dt*.12;d.y+=Math.cos(time*1.8+d.p)*dt*.05;
    if(state==='playing'&&before>.17&&d.z<=.17&&!d.hit&&Math.hypot(plane.x-d.x,plane.y-d.y)<.17){d.hit=true;damage(14,'Drone strike!')}
    if(d.z<.03)Object.assign(d,{x:rand(-.8,.8),y:rand(-.45,.35),z:rand(2,2.8),hit:false});
  }
  for(const p of particles){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=180*dt}
  particles=particles.filter(p=>p.t<p.life);
  if(wantBoost&&Math.random()<.75)particles.push({x:W/2+rand(-18,18),y:H*.72+rand(-4,10),vx:rand(-35,35),vy:rand(180,340),life:rand(.25,.55),t:0,color:Math.random()<.5?'#8ee7ff':'#ffd166',r:rand(2,5)});
  shake=Math.max(0,shake-dt*34);flash=Math.max(0,flash-dt);
  updateHud();
}
function rounded(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r)}
function drawSky(){
  const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#071735');g.addColorStop(.38,'#17456e');g.addColorStop(.62,'#7c4d7d');g.addColorStop(.78,'#ff9e64');g.addColorStop(1,'#17324f');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  for(const s of stars){ctx.globalAlpha=.35+.55*Math.abs(Math.sin(time+s.p));ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(s.x*W,s.y*H,s.r,0,TAU);ctx.fill()}ctx.globalAlpha=1;
  const sx=W*.72,sy=H*.34,sr=Math.min(W,H)*.16;const sg=ctx.createRadialGradient(sx,sy,0,sx,sy,sr*2.4);sg.addColorStop(0,'#fff7c2');sg.addColorStop(.28,'#ffd166');sg.addColorStop(.55,'#ff7ab655');sg.addColorStop(1,'#ff7ab600');ctx.fillStyle=sg;ctx.beginPath();ctx.arc(sx,sy,sr*2.4,0,TAU);ctx.fill();
  ctx.fillStyle='#ffe8a3';ctx.beginPath();ctx.arc(sx,sy,sr*.52,0,TAU);ctx.fill();
  // distant mountains
  for(let layer=0;layer<3;layer++){ctx.fillStyle=['#24466d99','#183453bb','#0d233ddd'][layer];ctx.beginPath();ctx.moveTo(0,H*.72);
    for(let x=0;x<=W;x+=W/18){const y=H*(.62+layer*.055)+Math.sin(x*.006+layer*2+time*.015*(layer+1))*H*.035+Math.sin(x*.017+layer)*H*.014;ctx.lineTo(x,y)}
    ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.closePath();ctx.fill()}
  // sea / city floor glow
  const fg=ctx.createLinearGradient(0,H*.72,0,H);fg.addColorStop(0,'#ff9e6433');fg.addColorStop(1,'#04101f');ctx.fillStyle=fg;ctx.fillRect(0,H*.72,W,H*.28);
  ctx.strokeStyle='#8ee7ff33';ctx.lineWidth=1;for(let i=0;i<14;i++){const y=H*.74+Math.pow(i/14,1.7)*H*.25;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}
  for(let i=-8;i<=8;i++){ctx.beginPath();ctx.moveTo(W/2+i*W*.025,H*.73);ctx.lineTo(W/2+i*W*.16,H);ctx.stroke()}
}
function drawCloud(c){const p=project(c.x,c.y,c.z),s=c.s*p.s*54;if(p.x<-s*3||p.x>W+s*3||p.y<-s||p.y>H+s)return;ctx.save();ctx.globalAlpha=clamp(.16+c.z*.18,.16,.5);ctx.fillStyle='#ffe9f4';
  for(const [dx,dy,r] of [[-1,.15,.62],[-.35,-.18,.85],[.35,-.05,.95],[1,.18,.58]]){ctx.beginPath();ctx.ellipse(p.x+dx*s,p.y+dy*s,r*s,r*s*.42,0,0,TAU);ctx.fill()}ctx.restore()}
function drawTower(t){const p=project(t.x,.62,t.z),w=t.w*W*.42*p.s,h=t.h*H*.72*p.s;if(p.x+w<-80||p.x-w>W+80)return;
  const g=ctx.createLinearGradient(p.x-w/2,0,p.x+w/2,0);g.addColorStop(0,'hsl('+t.hue+' 55% 12%)');g.addColorStop(.5,'hsl('+t.hue+' 62% 25%)');g.addColorStop(1,'hsl('+t.hue+' 55% 9%)');ctx.fillStyle=g;rounded(p.x-w/2,p.y-h,w,h,Math.min(10,w*.12));ctx.fill();
  ctx.fillStyle='#8ee7ff';ctx.globalAlpha=.75;ctx.fillRect(p.x-w/2,p.y-h,w,Math.max(2,4*p.s));ctx.globalAlpha=1;
  const cols=Math.max(2,Math.floor(w/18)),rows=Math.max(3,Math.floor(h/24));
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const on=t.windows[(i*7+j*11)%t.windows.length]>.38;ctx.fillStyle=on?'#ffd166':'#8ee7ff22';ctx.globalAlpha=on?.9:.5;ctx.fillRect(p.x-w/2+6+i*(w-12)/cols,p.y-h+12+j*(h-20)/rows,Math.max(2,w/cols*.42),Math.max(2,h/rows*.34))}ctx.globalAlpha=1;
  ctx.strokeStyle='#ff5d73';ctx.lineWidth=Math.max(1,2*p.s);ctx.beginPath();ctx.moveTo(p.x,p.y-h);ctx.lineTo(p.x,p.y-h-18*p.s);ctx.stroke();ctx.fillStyle=Math.sin(time*5+t.z*9)>0?'#ff5d73':'#ffd166';ctx.beginPath();ctx.arc(p.x,p.y-h-20*p.s,Math.max(2,4*p.s),0,TAU);ctx.fill()}
function drawRing(r){const p=project(r.x,r.y,r.z),rad=r.r*W*.42*p.s;if(rad<2||p.x<-rad*2||p.x>W+rad*2)return;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.sin(r.spin)*.08);ctx.scale(1,.92);
  ctx.shadowColor=r.hit?'#55f0a6':'#ffd166';ctx.shadowBlur=24*p.s;ctx.lineWidth=Math.max(2,11*p.s);ctx.strokeStyle=r.hit?'#55f0a6':(r.missed?'#ffffff55':'#ffd166');ctx.beginPath();ctx.arc(0,0,rad,0,TAU);ctx.stroke();
  ctx.shadowBlur=0;ctx.lineWidth=Math.max(1,3*p.s);ctx.strokeStyle='#fff8';ctx.beginPath();ctx.arc(0,0,rad*.86,0,TAU);ctx.stroke();
  for(let i=0;i<8;i++){const a=r.spin+i*TAU/8;ctx.fillStyle=i%2?'#8ee7ff':'#fff';ctx.beginPath();ctx.arc(Math.cos(a)*rad,Math.sin(a)*rad,Math.max(1.5,4*p.s),0,TAU);ctx.fill()}
  if(r.z>.75&&r.z<1.25){ctx.fillStyle='#fff';ctx.font='900 '+Math.max(11,15*p.s)+'px system-ui';ctx.textAlign='center';ctx.fillText('DELIVERY',0,-rad-12*p.s)}ctx.restore()}
function drawDrone(d){const p=project(d.x,d.y,d.z),s=p.s;if(s<.25)return;ctx.save();ctx.translate(p.x,p.y);ctx.shadowColor='#ff5d73';ctx.shadowBlur=16*s;
  ctx.fillStyle='#1b2436';rounded(-34*s,-10*s,68*s,20*s,10*s);ctx.fill();ctx.fillStyle='#ff5d73';ctx.beginPath();ctx.arc(0,0,8*s,0,TAU);ctx.fill();
  ctx.strokeStyle='#dbeafe';ctx.lineWidth=3*s;for(const dx of [-42,42]){ctx.beginPath();ctx.ellipse(dx*s,-16*s,24*s,5*s,Math.sin(time*35+dx)*.18,0,TAU);ctx.stroke();ctx.beginPath();ctx.moveTo(dx*.55*s,-4*s);ctx.lineTo(dx*s,-14*s);ctx.stroke()}ctx.restore()}
function drawBird(b){const p=project(b.x,b.y,b.z),s=p.s*13,flap=Math.sin(time*9+b.p)*s*.55;ctx.strokeStyle='#0b1c30cc';ctx.lineWidth=Math.max(1,s*.14);ctx.beginPath();ctx.moveTo(p.x-s,p.y-flap);ctx.quadraticCurveTo(p.x-s*.35,p.y+s*.25,p.x,p.y);ctx.quadraticCurveTo(p.x+s*.35,p.y+s*.25,p.x+s,p.y-flap);ctx.stroke()}
function drawPlane(){
  const x=W/2+plane.x*W*.16,y=H*.68+plane.y*H*.16+Math.sin(time*3)*3,s=Math.min(W,H)/620;
  ctx.save();ctx.translate(x,y);ctx.rotate(plane.bank*.55);ctx.scale(s,s*(1-Math.abs(plane.pitch)*.12));
  ctx.shadowColor='#000';ctx.shadowBlur=28;ctx.shadowOffsetY=18;
  // wings
  let g=ctx.createLinearGradient(-190,0,190,0);g.addColorStop(0,'#2563eb');g.addColorStop(.5,'#8ee7ff');g.addColorStop(1,'#2563eb');ctx.fillStyle=g;
  ctx.beginPath();ctx.moveTo(-18,8);ctx.lineTo(-205,72);ctx.lineTo(-178,92);ctx.lineTo(-28,48);ctx.closePath();ctx.fill();
  ctx.beginPath();ctx.moveTo(18,8);ctx.lineTo(205,72);ctx.lineTo(178,92);ctx.lineTo(28,48);ctx.closePath();ctx.fill();
  ctx.fillStyle='#ffd166';ctx.fillRect(-196,66,34,10);ctx.fillRect(162,66,34,10);
  // tail
  ctx.fillStyle='#1d4ed8';ctx.beginPath();ctx.moveTo(-12,58);ctx.lineTo(-82,104);ctx.lineTo(-58,112);ctx.lineTo(-8,82);ctx.closePath();ctx.fill();
  ctx.beginPath();ctx.moveTo(12,58);ctx.lineTo(82,104);ctx.lineTo(58,112);ctx.lineTo(8,82);ctx.closePath();ctx.fill();
  ctx.fillStyle='#ff7ab6';ctx.beginPath();ctx.moveTo(0,42);ctx.lineTo(-18,112);ctx.lineTo(18,112);ctx.closePath();ctx.fill();
  // fuselage
  g=ctx.createLinearGradient(-42,0,42,0);g.addColorStop(0,'#dbeafe');g.addColorStop(.45,'#fff');g.addColorStop(1,'#93c5fd');ctx.fillStyle=g;
  ctx.beginPath();ctx.moveTo(0,-118);ctx.bezierCurveTo(34,-82,42,-20,34,58);ctx.bezierCurveTo(28,96,14,116,0,116);ctx.bezierCurveTo(-14,116,-28,96,-34,58);ctx.bezierCurveTo(-42,-20,-34,-82,0,-118);ctx.fill();
  ctx.fillStyle='#ff7ab6';ctx.fillRect(-35,34,70,13);
  // canopy
  g=ctx.createLinearGradient(-24,-82,24,-20);g.addColorStop(0,'#b8f3ff');g.addColorStop(.55,'#0ea5e9');g.addColorStop(1,'#172554');ctx.fillStyle=g;
  ctx.beginPath();ctx.ellipse(0,-48,24,42,0,0,TAU);ctx.fill();ctx.fillStyle='#ffffffaa';ctx.beginPath();ctx.ellipse(-8,-66,7,20,-.35,0,TAU);ctx.fill();
  // engines / exhaust
  for(const dx of [-72,72]){ctx.fillStyle='#172554';rounded(dx-17,42,34,48,14);ctx.fill();ctx.fillStyle=plane.speed>1.25?'#ffd166':'#38bdf8';ctx.beginPath();ctx.ellipse(dx,92,11,plane.speed>1.25?24:12,0,0,TAU);ctx.fill()}
  ctx.restore();
  // reticle
  ctx.save();ctx.strokeStyle='#ffffff88';ctx.lineWidth=2;const rx=W/2+plane.x*W*.25,ry=H*.5+plane.y*H*.25;ctx.beginPath();ctx.arc(rx,ry,18,0,TAU);ctx.stroke();ctx.beginPath();ctx.moveTo(rx-28,ry);ctx.lineTo(rx-10,ry);ctx.moveTo(rx+10,ry);ctx.lineTo(rx+28,ry);ctx.moveTo(rx,ry-28);ctx.lineTo(rx,ry-10);ctx.moveTo(rx,ry+10);ctx.lineTo(rx,ry+28);ctx.stroke();ctx.restore();
}
function draw(){
  ctx.save();if(shake)ctx.translate(rand(-shake,shake),rand(-shake,shake));
  drawSky();
  const far=[...clouds].sort((a,b)=>b.z-a.z);for(const c of far)if(c.z>.75)drawCloud(c);
  for(const b of birds)drawBird(b);
  const objs=[...towers.map(o=>({z:o.z,f:()=>drawTower(o)})),...rings.map(o=>({z:o.z,f:()=>drawRing(o)})),...drones.map(o=>({z:o.z,f:()=>drawDrone(o)}))].sort((a,b)=>b.z-a.z);
  for(const o of objs)o.f();
  for(const c of far)if(c.z<=.75)drawCloud(c);
  drawPlane();
  for(const p of particles){ctx.globalAlpha=1-p.t/p.life;ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,TAU);ctx.fill()}ctx.globalAlpha=1;
  // vignette + damage flash
  const v=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.75);v.addColorStop(0,'#0000');v.addColorStop(1,'#02081266');ctx.fillStyle=v;ctx.fillRect(0,0,W,H);
  if(flash>0){ctx.fillStyle='rgba(255,45,85,'+(flash*.45)+')';ctx.fillRect(0,0,W,H)}
  if(state==='paused'){ctx.fillStyle='#02081288';ctx.fillRect(0,0,W,H);ctx.fillStyle='#fff';ctx.font='950 44px system-ui';ctx.textAlign='center';ctx.fillText('PAUSED',W/2,H/2)}
  ctx.restore();
}
function frame(now){const dt=clamp((now-last)/1000,0,.033);last=now;if(state!=='paused')update(dt);draw();requestAnimationFrame(frame)}
updateHud();requestAnimationFrame(frame);
})();
</script>
</body>
</html>
`;
