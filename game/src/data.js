// KEEPERS OF THE NINTH LIGHT — generated breadth, all real data:
// 7 modes, 120 maps, 128 keeper forms, 64 abilities, 48 relics, 36 tide-leviathans.
// Twist: the great lighthouse beam rotates every turn. Only keepers standing
// in the beam can strike; tide-beasts grow bold in the dark.
export const MODES=[
["campaign","The Long Watch","120 charts across 12 drowning coasts",42],
["skirmish","Harbour Skirmish","Any chart, any order, instant battle",205],
["siege","Storm Siege","Hold the lamp-room till dawn",265],
["duel","Keeper's Duel","One keeper, one leviathan, one beam",350],
["horde","Spring Tide","Endless waves climb the rocks",160],
["race","Oil Race","Haul 3 oil casks to the lamp first",185],
["bossrush","Leviathan Rush","36 tide-leviathans back to back",20],
].map(([id,name,blurb,hue])=>({id,name,blurb,hue}));

export const REALMS=[
["Cinderfen Shoals","#3a4a3a","#7a9a5a"],["Glasswater Reach","#8a7a5a","#d8c49a"],
["Drowned Court","#2a4a5e","#5a9ab8"],["Thornmarch Cliffs","#2e4028","#6aa84f"],
["Emberdeep Sound","#4a2a22","#e0703a"],["Frostmere Bight","#5a6e82","#cfe4f2"],
["Saltspire Road","#6e6250","#e8ddc4"],["Gloamwater","#33284a","#8a6ec9"],
["Ironfall Anchorage","#454b52","#b8c2cc"],["Sable Dunes Bar","#5e4a2e","#e0b96a"],
["Verdigris Channel","#2a4a44","#4fc9a8"],["The Ninth Light","#3d3348","#ffd98a"]];

const SUFFIX=["Jetty","Breakwater","Fogbank","Stair","Shingle","Lamp-Room","Hollow","Causeway","Beacon","Lantern"];
export const MAPS=[];
for(let r=0;r<12;r++)for(let s=0;s<10;s++)MAPS.push({id:r*10+s,realm:r,stage:s,
 name:`${REALMS[r][0]} ${SUFFIX[s]}`,seed:7919*(r+1)+104729*s+13,
 foes:4+Math.floor(s/2)+(r>7?2:0),boss:s===9});

export const CLASSES=[
["Lamp Keeper",34,9,4,3,2,"lantern"],["Harpooner",30,10,3,3,3,"harpoon"],
["Fog Bell Ringer",26,6,3,3,3,"bell"],["Net Fisher",28,8,3,4,2,"net"],
["Oil Runner",24,7,2,6,1,"cask"],["Lens Polisher",25,8,2,3,4,"lens"],
["Wick Trimmer",25,10,2,5,1,"shears"],["Storm Reader",24,9,2,3,5,"glass"],
["Rope Splicer",28,8,4,4,2,"rope"],["Gull Falconer",25,9,2,4,4,"gull"],
["Tide Cartographer",26,7,3,3,4,"chart"],["Brass Diver",38,9,7,2,1,"helmet"],
["Signal Flagman",27,7,3,4,3,"flags"],["Whale Singer",28,8,3,3,3,"song"],
["Rock Gardener",30,8,5,3,2,"spade"],["Ninth Keeper",32,11,4,4,3,"beam"]];
export const HOUSES=[
["Ninth",0,0,0,"#ffd98a"],["Cinder",2,1,-1,"#e0703a"],["Frost",4,0,1,"#9fd4ee"],
["Thorn",0,2,0,"#6aa84f"],["Gloam",-2,3,-1,"#a884e0"],["Iron",6,-1,2,"#b8c2cc"],
["Tide",2,0,1,"#4fb8c9"],["Ember",-1,2,0,"#f2b04f"]];
export const FORMS=[];
CLASSES.forEach((c,ci)=>HOUSES.forEach((h,hi)=>FORMS.push({id:ci*8+hi,
 name:`${h[0]} ${c[0]}`,cls:ci,house:hi,hp:c[1]+h[1],atk:c[2]+h[2],
 def:Math.max(0,c[3]+h[3]),move:c[4],range:c[5],weapon:c[6],color:h[4]})));

const KINDS=["strike","blast","heal","raise","shove","snare","dash","ward"];
const ABNAMES=["Beam Lash","Harpoon Volley","Fog Bell Toll","Net Cast","Oil Slick Dash",
"Lens Flare","Wick Snip","Storm Forecast","Rope Bind","Gull Dive","Chart the Shallows",
"Brass Headbutt","Signal Volley","Whale Song","Rockfall","Ninth Light"];
export const ABILITIES=[];
CLASSES.forEach((c,ci)=>{for(let k=0;k<4;k++)ABILITIES.push({id:ci*4+k,cls:ci,
 kind:KINDS[(ci+k*2)%8],name:k===0?ABNAMES[ci]:`${ABNAMES[ci]} ${["II","III","IV"][k-1]}`,
 power:5+k*3+(ci%4),range:c[5]+(k===1?1:0),cooldown:k+1});});

const RA=["Lens","Wick","Prism","Bell","Chart","Compass","Oil","Brass","Tide","Star","Shell","Mirror"];
const RB=["of the First Keeper","of the Ninth Light","of the Drowned Court","of Last Dawn"];
export const RELICS=[];
RA.forEach((a,i)=>RB.forEach((b,j)=>RELICS.push({id:i*4+j,name:`${a} ${b}`,
 atk:(i+j)%4,def:(i*j)%3,hp:2+((i+2*j)%7)})));

const BOSS=["Morvain, Who Drowns Lamps","Mother of Fog","The Drowned Regent",
"Ysolt of the Thorn Cliffs","Pyraxis of the Emberdeep","The Frost Widow",
"Saltspite, Gate-Eater","Herald of Gloamwater","Ironfall Leviathan",
"Sable Djinn of the Bar","Verdigris Saint","The Tide That Took Eight Lights"];
export const BOSSES=[];
BOSS.forEach((n,i)=>["",", Ascendant",", Eternal"].forEach((suf,a)=>BOSSES.push({
 id:i*3+a,name:n+suf,realm:i,ascension:a,hp:90+i*14+a*70,atk:13+i+a*5,
 def:4+a*2,move:3,range:2+(a>0?1:0)})));

export const COUNTS={modes:MODES.length,maps:MAPS.length,forms:FORMS.length,
 abilities:ABILITIES.length,relics:RELICS.length,bosses:BOSSES.length};
export function rng(seed){let s=seed>>>0||1;
 return()=>((s=(s*1664525+1013904223)>>>0)/4294967296);}
