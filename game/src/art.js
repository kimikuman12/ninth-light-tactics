// Painterly canvas art for KEEPERS OF THE NINTH LIGHT: dusk sky, sea,
// the striped lighthouse and its rotating beam, keepers, tide-leviathans.
export function sky(ctx,W,H,t=0){
  const g=ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,"#1b2340");g.addColorStop(.42,"#4a3a63");
  g.addColorStop(.68,"#c96a4e");g.addColorStop(.82,"#f2b06a");g.addColorStop(1,"#2a4a63");
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  ctx.fillStyle="#ffe9b8";ctx.beginPath();ctx.arc(W*.78,H*.30,34,0,7);ctx.fill();
  ctx.fillStyle="rgba(255,233,184,.25)";ctx.beginPath();ctx.arc(W*.78,H*.30,58,0,7);ctx.fill();
  for(let i=0;i<70;i++){const x=(i*137.5)%W,y=(i*89.3)%(H*.45);
    ctx.fillStyle=`rgba(255,255,255,${.25+.5*((i*7)%10)/10})`;ctx.fillRect(x,y,2,2);}
  // layered headlands for depth
  const ridge=(base,amp,col,ph)=>{ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(0,H);
    for(let x=0;x<=W;x+=24)ctx.lineTo(x,base+Math.sin(x*.008+ph)*amp+Math.sin(x*.021+ph*2)*amp*.4);
    ctx.lineTo(W,H);ctx.fill();};
  ridge(H*.62,26,"rgba(58,48,86,.75)",1.7);
  ridge(H*.72,20,"rgba(38,44,72,.9)",4.1);
  // sea with sun glitter
  const sg=ctx.createLinearGradient(0,H*.74,0,H);
  sg.addColorStop(0,"#35607e");sg.addColorStop(1,"#12283e");
  ctx.fillStyle=sg;ctx.fillRect(0,H*.74,W,H*.26);
  for(let i=0;i<90;i++){const y=H*.76+((i*53)%(H*.22)),x=(i*197.3+t*14)%W;
    ctx.strokeStyle=`rgba(255,205,140,${.12+.3*((i*3)%7)/7})`;ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+18+((i*11)%30),y);ctx.stroke();}
  // gulls
  ctx.strokeStyle="rgba(20,24,44,.85)";ctx.lineWidth=2.4;
  for(let i=0;i<7;i++){const x=W*(.12+i*.11),y=H*(.14+((i*29)%12)/100),s=9+((i*7)%6);
    ctx.beginPath();ctx.moveTo(x-s,y);ctx.quadraticCurveTo(x-s/2,y-s*.7,x,y);
    ctx.quadraticCurveTo(x+s/2,y-s*.7,x+s,y);ctx.stroke();}
}
export function lighthouse(ctx,x,baseY,h,beamAngle){
  const w=h*.20;
  ctx.fillStyle="rgba(10,14,28,.45)";ctx.beginPath();
  ctx.ellipse(x,baseY+8,w*1.7,14,0,0,7);ctx.fill();
  // tapered striped tower with shaded side
  for(let i=0;i<6;i++){const y0=baseY-h*(i/6),y1=baseY-h*((i+1)/6);
    const w0=w*(1-i*.07),w1=w*(1-(i+1)*.07);
    ctx.fillStyle=i%2?"#b8433a":"#f0e4cc";ctx.beginPath();
    ctx.moveTo(x-w0/2,y0);ctx.lineTo(x+w0/2,y0);ctx.lineTo(x+w1/2,y1);ctx.lineTo(x-w1/2,y1);ctx.fill();
    ctx.fillStyle="rgba(30,20,50,.28)";ctx.beginPath();
    ctx.moveTo(x,y0);ctx.lineTo(x+w0/2,y0);ctx.lineTo(x+w1/2,y1);ctx.lineTo(x,y1);ctx.fill();}
  // gallery + lamp room
  const topY=baseY-h;
  ctx.fillStyle="#26304a";ctx.fillRect(x-w*.42,topY-10,w*.84,12);
  const lg=ctx.createRadialGradient(x,topY-30,2,x,topY-30,44);
  lg.addColorStop(0,"#fff6d8");lg.addColorStop(.4,"#ffd98a");lg.addColorStop(1,"rgba(255,190,90,0)");
  ctx.fillStyle=lg;ctx.beginPath();ctx.arc(x,topY-30,44,0,7);ctx.fill();
  ctx.fillStyle="#ffe9a8";ctx.fillRect(x-w*.26,topY-46,w*.52,34);
  ctx.strokeStyle="#26304a";ctx.lineWidth=3;ctx.strokeRect(x-w*.26,topY-46,w*.52,34);
  ctx.fillStyle="#8c332c";ctx.beginPath();ctx.moveTo(x-w*.4,topY-46);
  ctx.lineTo(x,topY-46-h*.11);ctx.lineTo(x+w*.4,topY-46);ctx.fill();
  ctx.fillStyle="#ffd98a";ctx.beginPath();ctx.arc(x,topY-46-h*.11,4,0,7);ctx.fill();
  // windows + door
  ctx.fillStyle="#ffe9a8";
  [.28,.52,.76].forEach(f=>ctx.fillRect(x-4,baseY-h*f,8,13));
  ctx.fillStyle="#26304a";ctx.beginPath();
  ctx.moveTo(x-9,baseY);ctx.lineTo(x-9,baseY-26);ctx.quadraticCurveTo(x,baseY-38,x+9,baseY-26);
  ctx.lineTo(x+9,baseY);ctx.fill();
  // the rotating beam (the twist, made visible)
  if(beamAngle!==null&&beamAngle!==undefined){
    const L=h*2.6,spread=.16;
    const bg=ctx.createRadialGradient(x,topY-30,10,x,topY-30,L);
    bg.addColorStop(0,"rgba(255,236,170,.75)");bg.addColorStop(1,"rgba(255,210,110,0)");
    ctx.fillStyle=bg;ctx.beginPath();ctx.moveTo(x,topY-30);
    ctx.lineTo(x+Math.cos(beamAngle-spread)*L,topY-30+Math.sin(beamAngle-spread)*L);
    ctx.lineTo(x+Math.cos(beamAngle+spread)*L,topY-30+Math.sin(beamAngle+spread)*L);
    ctx.fill();}
  return {lampX:x,lampY:topY-30};
}
export function keeper(ctx,x,y,s,color,weapon,lit=true,face=1){
  ctx.fillStyle="rgba(8,12,24,.45)";ctx.beginPath();ctx.ellipse(x,y+2,s*.62,s*.16,0,0,7);ctx.fill();
  const bob=Math.sin(x*.1)*1.5;
  // oilskin coat (trapezoid body, shaded)
  ctx.fillStyle=color;ctx.beginPath();
  ctx.moveTo(x-s*.34,y);ctx.lineTo(x-s*.20,y-s*.95+bob);ctx.lineTo(x+s*.20,y-s*.95+bob);
  ctx.lineTo(x+s*.38,y);ctx.fill();
  ctx.fillStyle="rgba(0,0,0,.25)";ctx.beginPath();
  ctx.moveTo(x,y);ctx.lineTo(x,y-s*.95+bob);ctx.lineTo(x+s*.20,y-s*.95+bob);ctx.lineTo(x+s*.38,y);ctx.fill();
  ctx.fillStyle="rgba(255,255,255,.20)";ctx.fillRect(x-s*.20,y-s*.95+bob,s*.10,s*.95);
  // belt + boots
  ctx.fillStyle="#3a2c20";ctx.fillRect(x-s*.30,y-s*.42,s*.62,s*.10);
  ctx.fillRect(x-s*.34,y-s*.07,s*.26,s*.07);ctx.fillRect(x+s*.10,y-s*.07,s*.26,s*.07);
  // head, sou'wester hat, beard
  ctx.fillStyle="#e8b48c";ctx.beginPath();ctx.arc(x,y-s*1.12+bob,s*.21,0,7);ctx.fill();
  ctx.fillStyle="#e8e2d4";ctx.beginPath();ctx.arc(x+face*s*.05,y-s*.98+bob,s*.16,0,Math.PI);ctx.fill();
  ctx.fillStyle="#c9a227";ctx.beginPath();
  ctx.ellipse(x,y-s*1.28+bob,s*.34,s*.10,0,0,7);ctx.fill();
  ctx.beginPath();ctx.arc(x,y-s*1.30+bob,s*.20,Math.PI,0);ctx.fill();
  ctx.fillStyle="#222";ctx.beginPath();ctx.arc(x+face*s*.10,y-s*1.14+bob,s*.035,0,7);ctx.fill();
  // arm + tool of the trade
  ctx.strokeStyle=color;ctx.lineWidth=s*.15;ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(x+face*s*.16,y-s*.82+bob);ctx.lineTo(x+face*s*.48,y-s*.55+bob);ctx.stroke();
  const hx=x+face*s*.48,hy=y-s*.55+bob;
  ctx.lineWidth=s*.07;
  if(weapon==="harpoon"||weapon==="beam"){ctx.strokeStyle="#7a5a38";
    ctx.beginPath();ctx.moveTo(hx-face*s*.1,hy+s*.35);ctx.lineTo(hx+face*s*.35,hy-s*.75);ctx.stroke();
    ctx.fillStyle="#cfd8e2";ctx.beginPath();ctx.moveTo(hx+face*s*.35,hy-s*.75);
    ctx.lineTo(hx+face*s*.22,hy-s*.52);ctx.lineTo(hx+face*s*.48,hy-s*.55);ctx.fill();}
  else if(weapon==="bell"){ctx.fillStyle="#d8a83a";ctx.beginPath();
    ctx.arc(hx,hy+s*.05,s*.17,Math.PI,0);ctx.fill();ctx.fillRect(hx-s*.19,hy+s*.03,s*.38,s*.07);}
  else if(weapon==="net"){ctx.strokeStyle="rgba(230,225,205,.9)";ctx.lineWidth=1.6;
    for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(hx,hy);
      ctx.lineTo(hx+face*s*.5,hy+s*.35+i*s*.13);ctx.stroke();}
    ctx.beginPath();ctx.arc(hx+face*s*.5,hy+s*.35,s*.3,-1.2,1.2);ctx.stroke();}
  else{ // lantern (default): the keeper's light
    if(lit){const g=ctx.createRadialGradient(hx,hy+s*.1,2,hx,hy+s*.1,s*.85);
      g.addColorStop(0,"rgba(255,240,190,.9)");g.addColorStop(1,"rgba(255,200,100,0)");
      ctx.fillStyle=g;ctx.beginPath();ctx.arc(hx,hy+s*.1,s*.85,0,7);ctx.fill();}
    ctx.fillStyle="#26304a";ctx.fillRect(hx-s*.11,hy-s*.06,s*.22,s*.34);
    ctx.fillStyle=lit?"#ffe9a8":"#5a6474";ctx.fillRect(hx-s*.07,hy,s*.14,s*.22);}
  if(!lit){ctx.fillStyle="rgba(16,22,44,.45)";ctx.beginPath();
    ctx.ellipse(x,y-s*.62,s*.55,s*.78,0,0,7);ctx.fill();}
}
export function leviathan(ctx,x,y,s,hue=190,face=-1){
  ctx.fillStyle="rgba(8,16,30,.5)";ctx.beginPath();ctx.ellipse(x,y+s*.1,s*1.5,s*.22,0,0,7);ctx.fill();
  const body=`hsl(${hue},45%,30%)`,belly=`hsl(${hue},40%,52%)`,fin=`hsl(${hue+30},60%,45%)`;
  // coiled serpent body: overlapping shaded arcs rising from the sea
  for(let i=0;i<5;i++){const bx=x+face*i*s*.52,by=y-Math.sin(i*.9)*s*.55,r=s*(.62-i*.07);
    const g=ctx.createRadialGradient(bx-r*.3,by-r*.4,r*.1,bx,by,r);
    g.addColorStop(0,belly);g.addColorStop(1,body);ctx.fillStyle=g;
    ctx.beginPath();ctx.arc(bx,by,r,0,7);ctx.fill();
    ctx.fillStyle=fin;ctx.beginPath();ctx.moveTo(bx,by-r*.85);
    ctx.lineTo(bx-face*r*.55,by-r*1.45);ctx.lineTo(bx+face*r*.35,by-r*.7);ctx.fill();}
  // head: jaw, teeth, glowing eye, barnacle crown
  const hx=x+face*s*2.35,hy=y-s*1.25;
  const g=ctx.createRadialGradient(hx-s*.2,hy-s*.3,4,hx,hy,s*.85);
  g.addColorStop(0,belly);g.addColorStop(1,body);ctx.fillStyle=g;
  ctx.beginPath();ctx.ellipse(hx,hy,s*.78,s*.52,face*.25,0,7);ctx.fill();
  ctx.fillStyle=body;ctx.beginPath();ctx.ellipse(hx+face*s*.42,hy+s*.34,s*.52,s*.20,face*.15,0,7);ctx.fill();
  ctx.fillStyle="#f4ecd8";
  for(let i=0;i<6;i++){const tx=hx+face*(s*.05+i*s*.15);
    ctx.beginPath();ctx.moveTo(tx,hy+s*.22);ctx.lineTo(tx+face*s*.06,hy+s*.46);ctx.lineTo(tx+face*s*.12,hy+s*.20);ctx.fill();}
  ctx.fillStyle="#ffd23a";ctx.beginPath();ctx.arc(hx-face*s*.18,hy-s*.20,s*.13,0,7);ctx.fill();
  ctx.fillStyle="#141824";ctx.beginPath();ctx.ellipse(hx-face*s*.18,hy-s*.20,s*.045,s*.11,0,0,7);ctx.fill();
  ctx.fillStyle="rgba(240,235,220,.85)";
  for(let i=0;i<5;i++){ctx.beginPath();ctx.arc(hx-s*.4+i*s*.2,hy-s*.48-Math.sin(i)*s*.06,s*.07,0,7);ctx.fill();}
  // spray
  ctx.fillStyle="rgba(220,240,250,.75)";
  for(let i=0;i<26;i++){const a=i*2.4,r=s*(.7+((i*37)%40)/40);
    ctx.beginPath();ctx.arc(x+Math.cos(a)*r*1.6,y+Math.sin(a)*r*.22,s*.045,0,7);ctx.fill();}
}
export function rocks(ctx,W,H,seed=1){
  for(let i=0;i<14;i++){const x=(i*173+seed*61)%W,y=H*.80+((i*97)%(H*.17)),s=26+((i*41)%54);
    ctx.fillStyle="#2c3247";ctx.beginPath();ctx.moveTo(x-s,y);
    ctx.lineTo(x-s*.4,y-s*.55);ctx.lineTo(x+s*.25,y-s*.72);ctx.lineTo(x+s,y);ctx.fill();
    ctx.fillStyle="rgba(255,190,130,.20)";ctx.beginPath();ctx.moveTo(x-s*.4,y-s*.55);
    ctx.lineTo(x+s*.25,y-s*.72);ctx.lineTo(x+s*.1,y-s*.2);ctx.lineTo(x-s*.15,y-s*.25);ctx.fill();
    ctx.strokeStyle="rgba(225,245,250,.65)";ctx.lineWidth=2.5;ctx.beginPath();
    ctx.moveTo(x-s*1.05,y+3);ctx.quadraticCurveTo(x,y+9,x+s*1.05,y+3);ctx.stroke();}
}
