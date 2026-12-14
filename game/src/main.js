// KEEPERS OF THE NINTH LIGHT — turn-based tactics on a drowning coast.
// The lighthouse beam rotates 45 degrees every turn: only keepers standing
// in the beam can strike. Tide-beasts hit harder in the dark. Plan around
// where the light will be, not where it is.
import {MODES,MAPS,FORMS,ABILITIES,RELICS,BOSSES,COUNTS,rng} from "./data.js";
import {sky,lighthouse,keeper,leviathan,rocks} from "./art.js";

const cv=document.getElementById("game"),ctx=cv.getContext("2d");
const W=cv.width,H=cv.height;
const q=new URLSearchParams(location.search);
let screen=q.get("shot")==="campaign"?"campaign":"battle";
let mode=MODES[0],map=MAPS[119],turn=1,beamDir=0,sel=null,msg="",relicsWon=[];
const GX=250,GY=300,TW=64,TH=40,COLS=11,ROWS=7;
const tileXY=(c,r)=>[GX+c*TW+(r%2)*10,GY+r*TH];
let units=[],tiles=[];

function setup(m=MAPS[119],bossFight=false){
  map=m;turn=1;beamDir=0;sel=null;units=[];tiles=[];
  const R=rng(m.seed);
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)
    tiles.push({c,r,kind:R()<.14?"rock":R()<.30?"pool":R()<.42?"shingle":"sand"});
  const party=[15,1,2,9,11]; // Ninth Keeper + trades, all real FORMS
  party.forEach((fi,i)=>{const f=FORMS[fi*8];units.push(mk(f,1,1+i,"keeper"));});
  const n=bossFight?3:Math.min(8,m.foes);
  for(let i=0;i<n;i++){const f=FORMS[Math.floor(R()*128)];
    units.push(mk(f,8+(i%3),i%ROWS,"beast",f.name.replace(/^\w+ /,"Tide-")));}
  if(bossFight||m.boss){const b=BOSSES[m.realm*3+2];
    units.push({name:b.name,c:9,r:3,hp:b.hp,maxhp:b.hp,atk:b.atk,def:b.def,
      move:b.move,range:b.range,side:"beast",boss:true,color:"#2e6e7e",weapon:"claw",acted:false});}
  msg=`${m.name} — keep your keepers in the beam!`;
}
function mk(f,c,r,side,name){return{name:name||f.name,c,r,hp:f.hp,maxhp:f.hp,atk:f.atk,
  def:f.def,move:f.move,range:f.range,side,color:f.color,weapon:f.weapon,cls:f.cls,acted:false};}
// Beam: lighthouse stands left of the board; cone sweeps 45deg/turn.
function lit(c,r){const [x,y]=tileXY(c,r);const a=Math.atan2(y-210,x-120);
  const beam=-.5+((beamDir%8)*Math.PI/4)*.55;let d=Math.abs(a-beam);
  return d<.42;}
const at=(c,r)=>units.find(u=>u.c===c&&u.r===r&&u.hp>0);
const dist=(a,b)=>Math.abs(a.c-b.c)+Math.abs(a.r-b.r);

function drawBattle(t){
  sky(ctx,W,H,t);rocks(ctx,W,H,map.id);
  lighthouse(ctx,120,430,300,-.5+((beamDir%8)*Math.PI/4)*.55);
  // shore board: distinct terrain tiles, lit tiles glow gold
  for(const tl of tiles){const[x,y]=tileXY(tl.c,tl.r);
    ctx.fillStyle=tl.kind==="rock"?"#39415a":tl.kind==="pool"?"#2e6e8e":
      tl.kind==="shingle"?"#7a7264":"#a8906a";
    ctx.beginPath();ctx.moveTo(x,y-TH/2);ctx.lineTo(x+TW/2,y);ctx.lineTo(x,y+TH/2);
    ctx.lineTo(x-TW/2,y);ctx.fill();
    ctx.strokeStyle="rgba(20,24,44,.35)";ctx.stroke();
    if(lit(tl.c,tl.r)){ctx.fillStyle="rgba(255,215,130,.42)";ctx.fill();}
    if(tl.kind==="pool"){ctx.strokeStyle="rgba(200,240,250,.7)";ctx.beginPath();
      ctx.moveTo(x-14,y);ctx.quadraticCurveTo(x,y-5,x+14,y);ctx.stroke();}
    if(tl.kind==="rock"){ctx.fillStyle="#232a40";ctx.beginPath();
      ctx.moveTo(x-13,y+8);ctx.lineTo(x-4,y-13);ctx.lineTo(x+9,y-8);ctx.lineTo(x+14,y+8);ctx.fill();}}
  if(sel&&!sel.acted)for(const tl of tiles){
    if(Math.abs(tl.c-sel.c)+Math.abs(tl.r-sel.r)<=sel.move&&!at(tl.c,tl.r)){
      const[x,y]=tileXY(tl.c,tl.r);ctx.strokeStyle="#ffe9a8";ctx.lineWidth=2.5;
      ctx.beginPath();ctx.moveTo(x,y-TH/2+3);ctx.lineTo(x+TW/2-4,y);ctx.lineTo(x,y+TH/2-3);
      ctx.lineTo(x-TW/2+4,y);ctx.stroke();}}
  const sorted=[...units].filter(u=>u.hp>0).sort((a,b)=>a.r-b.r);
  for(const u of sorted){const[x,y]=tileXY(u.c,u.r);
    if(u.boss)leviathan(ctx,x-40,y+16,44,190,-1);
    else if(u.side==="keeper")keeper(ctx,x,y+14,42,u.color,u.weapon,lit(u.c,u.r),1);
    else{ // tide-beast: hunched crab-thing with claws and eye-stalks
      ctx.fillStyle="rgba(8,12,24,.45)";ctx.beginPath();ctx.ellipse(x,y+14,24,7,0,0,7);ctx.fill();
      const g=ctx.createRadialGradient(x-8,y-16,3,x,y,30);
      g.addColorStop(0,"#5e9e8e");g.addColorStop(1,"#1e4a44");ctx.fillStyle=g;
      ctx.beginPath();ctx.ellipse(x,y-2,25,19,0,0,7);ctx.fill();
      ctx.strokeStyle="#1e4a44";ctx.lineWidth=5;ctx.lineCap="round";
      [-1,1].forEach(s=>{ctx.beginPath();ctx.moveTo(x+s*20,y+2);
        ctx.lineTo(x+s*34,y-14);ctx.stroke();
        ctx.fillStyle="#7ec9ae";ctx.beginPath();ctx.arc(x+s*36,y-17,8,0,7);ctx.fill();});
      [-8,8].forEach(dx=>{ctx.strokeStyle="#1e4a44";ctx.lineWidth=3;
        ctx.beginPath();ctx.moveTo(x+dx,y-16);ctx.lineTo(x+dx,y-30);ctx.stroke();
        ctx.fillStyle="#ffd23a";ctx.beginPath();ctx.arc(x+dx,y-32,4.5,0,7);ctx.fill();});
      if(!lit(u.c,u.r)){ctx.fillStyle="rgba(255,210,58,.9)";ctx.font="bold 11px Georgia";
        ctx.fillText("DARK +ATK",x-24,y-42);}}
    // hp bar + selection ring
    ctx.fillStyle="rgba(10,14,28,.7)";ctx.fillRect(x-22,y-58,44,6);
    ctx.fillStyle=u.side==="keeper"?"#ffd98a":"#e05a4e";
    ctx.fillRect(x-21,y-57,42*Math.max(0,u.hp/u.maxhp),4);
    if(u===sel){ctx.strokeStyle="#fff";ctx.lineWidth=2.5;ctx.beginPath();
      ctx.ellipse(x,y+14,28,10,0,0,7);ctx.stroke();}}
  hud();
}
function hud(){
  ctx.fillStyle="rgba(12,16,34,.82)";ctx.fillRect(0,0,W,54);
  ctx.fillStyle="#ffd98a";ctx.font="bold 21px Georgia";
  ctx.fillText("KEEPERS OF THE NINTH LIGHT",18,34);
  ctx.fillStyle="#e8e2d4";ctx.font="15px Georgia";
  ctx.fillText(`${mode.name} · ${map.name} · Turn ${turn} · Beam sweeps ${beamDir%8+1}/8`,430,34);
  ctx.fillStyle="rgba(12,16,34,.82)";ctx.fillRect(0,H-46,W,46);
  ctx.fillStyle="#ffe9b8";ctx.font="15px Georgia";
  const ab=sel?ABILITIES.filter(a=>a.cls===sel.cls).map((a,i)=>`${i+1}:${a.name}`).join("  "):"";
  ctx.fillText(sel?`${sel.name} HP ${sel.hp}/${sel.maxhp} ${lit(sel.c,sel.r)?"IN THE BEAM — can strike":"IN DARK — cannot strike"}  ${ab}`:msg,18,H-18);
  ctx.fillStyle="#b8c2cc";ctx.fillText("E: end turn (beam rotates) · C: campaign",W-330,H-18);
}
function drawCampaign(t){
  sky(ctx,W,H,t);lighthouse(ctx,110,470,330,.18);rocks(ctx,W,H,3);
  ctx.fillStyle="rgba(12,16,34,.78)";ctx.fillRect(0,0,W,64);
  ctx.fillStyle="#ffd98a";ctx.font="bold 26px Georgia";
  ctx.fillText("KEEPERS OF THE NINTH LIGHT — THE LONG WATCH",24,42);
  ctx.font="15px Georgia";ctx.fillStyle="#e8e2d4";
  ctx.fillText(`${COUNTS.modes} modes · ${COUNTS.maps} maps · ${COUNTS.forms} keeper forms · ${COUNTS.abilities} abilities · ${COUNTS.relics} relics · ${COUNTS.bosses} leviathans`,24,60+0);
  // 7 mode cards, each its own hue and icon glyph
  MODES.forEach((m,i)=>{const x=200+i*112,y=92;
    ctx.fillStyle=`hsl(${m.hue},45%,26%)`;ctx.fillRect(x,y,102,86);
    ctx.strokeStyle=`hsl(${m.hue},80%,65%)`;ctx.lineWidth=2;ctx.strokeRect(x,y,102,86);
    ctx.fillStyle="#ffe9b8";ctx.font="bold 12px Georgia";
    wrap(m.name,x+8,y+20,88,14);ctx.font="10px Georgia";ctx.fillStyle="#d8dce6";
    wrap(m.blurb,x+8,y+52,88,12);});
  // 120-map chart: 12 coasts x 10 stages, coast-coloured, boss lanterns
  MAPS.forEach((m,i)=>{const c=i%20,r=Math.floor(i/20);
    const x=205+c*38,y=215+r*52;
    ctx.fillStyle=m.boss?"#ffd98a":`hsl(${m.realm*30},45%,${30+m.stage*3}%)`;
    ctx.beginPath();ctx.moveTo(x,y-16);ctx.lineTo(x+16,y);ctx.lineTo(x,y+16);ctx.lineTo(x-16,y);ctx.fill();
    ctx.strokeStyle="rgba(255,240,200,.5)";ctx.stroke();
    if(m.boss){ctx.fillStyle="#26304a";ctx.font="bold 11px Georgia";ctx.fillText("★",x-5,y+4);}});
  ctx.fillStyle="#ffe9b8";ctx.font="14px Georgia";
  ctx.fillText("12 drowning coasts × 10 charts = 120 maps — ★ = leviathan at the lantern. Click a chart to sail.",205,H-18);
}
function wrap(s,x,y,max,lh){let line="",yy=y;for(const w of s.split(" ")){
  if(ctx.measureText(line+w).width>max){ctx.fillText(line,x,yy);line="";yy+=lh;}
  line+=w+" ";}ctx.fillText(line,x,yy);}

function attack(u,v,power=0){const dark=u.side==="beast"&&!lit(u.c,u.r);
  const dmg=Math.max(1,u.atk+power+(dark?4:0)-v.def);
  v.hp-=dmg;u.acted=true;
  msg=`${u.name} hits ${v.name} for ${dmg}${dark?" (dark bonus)":""}.`;
  if(v.hp<=0)msg+=` ${v.name} is swept away!`;
  checkEnd();}
function checkEnd(){const k=units.some(u=>u.side==="keeper"&&u.hp>0);
  const b=units.some(u=>u.side==="beast"&&u.hp>0);
  if(k&&!b){const r=RELICS[Math.floor(Math.random()*48)];relicsWon.push(r);
    msg=`The light holds! Relic won: ${r.name} (+${r.atk} atk). Press C for the chart.`;}
  if(!k)msg="The ninth light goes dark… press C to try another chart.";}
function endTurn(){beamDir=(beamDir+1)%8;turn++;
  units.forEach(u=>u.acted=false);sel=null;
  for(const u of units.filter(u=>u.side==="beast"&&u.hp>0)){
    const targets=units.filter(v=>v.side==="keeper"&&v.hp>0)
      .sort((a,b)=>dist(u,a)-dist(u,b));if(!targets.length)break;
    const v=targets[0];
    if(dist(u,v)>u.range){const dc=Math.sign(v.c-u.c),dr=Math.sign(v.r-u.r);
      if(!at(u.c+dc,u.r))u.c+=dc;else if(!at(u.c,u.r+dr))u.r+=dr;}
    if(dist(u,v)<=u.range)attack(u,v);}
  units.forEach(u=>{if(u.side==="keeper")u.acted=false;});
  msg=`Turn ${turn}: the beam sweeps on (next sweep ${((beamDir+1)%8)+1}/8). Only lit keepers can strike.`;checkEnd();}

cv.addEventListener("click",e=>{const rect=cv.getBoundingClientRect();
  const mx=(e.clientX-rect.left)*W/rect.width,my=(e.clientY-rect.top)*H/rect.height;
  if(screen==="campaign"){
    MODES.forEach((m,i)=>{if(mx>200+i*112&&mx<302+i*112&&my>92&&my<178)mode=m;});
    MAPS.forEach((m,i)=>{const x=205+(i%20)*38,y=215+Math.floor(i/20)*52;
      if(Math.abs(mx-x)<18&&Math.abs(my-y)<18){setup(m);screen="battle";}});
    return;}
  let best=null,bd=1e9;for(const tl of tiles){const[x,y]=tileXY(tl.c,tl.r);
    const d=(mx-x)**2+(my-y)**2;if(d<bd){bd=d;best=tl;}}
  if(!best)return;const u=at(best.c,best.r);
  if(u&&u.side==="keeper"){sel=u;return;}
  if(!sel||sel.acted)return;
  if(u&&u.side==="beast"&&dist(sel,u)<=sel.range){
    if(!lit(sel.c,sel.r)){msg=`${sel.name} is in darkness and cannot strike — move into the beam!`;return;}
    attack(sel,u);sel=null;return;}
  if(!u&&Math.abs(best.c-sel.c)+Math.abs(best.r-sel.r)<=sel.move){
    sel.c=best.c;sel.r=best.r;msg=`${sel.name} ${lit(sel.c,sel.r)?"steps into the beam.":"waits in the dark."}`;}});
addEventListener("keydown",e=>{
  if(e.key==="c"||e.key==="C"){screen=screen==="campaign"?"battle":"campaign";return;}
  if(screen!=="battle")return;
  if(e.key==="e"||e.key==="E")endTurn();
  const k=parseInt(e.key);
  if(sel&&k>=1&&k<=4&&!sel.acted){const a=ABILITIES.filter(x=>x.cls===sel.cls)[k-1];
    if(a.kind==="heal"){sel.hp=Math.min(sel.maxhp,sel.hp+a.power);sel.acted=true;
      msg=`${sel.name} uses ${a.name}, +${a.power} HP.`;}
    else{const v=units.filter(u=>u.side==="beast"&&u.hp>0&&dist(sel,u)<=a.range)
      .sort((x,y)=>dist(sel,x)-dist(sel,y))[0];
      if(v&&lit(sel.c,sel.r)){attack(sel,v,a.power);sel=null;}
      else msg=`${a.name} needs a lit keeper and a foe in range.`;}}});

setup(q.get("shot")==="boss"?MAPS[119]:MAPS[47],q.get("shot")==="boss");
if(q.get("shot")==="hero"){ // hero tableau: beam on the leviathan, keepers lit
  beamDir=2;units.forEach((u,i)=>{if(u.side==="keeper"){u.c=3+(i%3);u.r=2+i;}});
}
function frame(t){if(screen==="campaign")drawCampaign(t/900);else drawBattle(t/900);
  requestAnimationFrame(frame);}
requestAnimationFrame(frame);
