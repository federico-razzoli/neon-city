// SPDX-License-Identifier: AGPL-3.0-only
import {CLERK_SIDE_REPLY,facingClerkBehindDesk,acrossCounterTarget} from './clerk-interaction.js';
import {PUB} from './pub-interior.js';

import {BLUE_NOTE_CUBICLE,blueNoteSink,drawCubicleFixtures,tapStream,tapVolume} from './lavatory.js';
import {nearestFloorTarget,doorwayTarget,roundCounterTarget,tillTarget} from './three-floor-targets.js';
import {TAKEN} from './inventory.js';
import {Till,TILL_REPLY} from './three-till.js';

export const CAFE={
  width:9,depth:8,door:{x:7.25,z:0},spawn:{x:7.25,z:1,angle:-.28},
  counterHeight:PUB.bar.height,
  tables:[{x:1.74,z:1.12},{x:4.29,z:1.12}],barZ:4.45
};
// Full door footprints, including the handles. Movement adds .25 clearance,
// enough to contain the near plane even when the camera turns beside a jamb.
const entryDoor={x:CAFE.door.x-1,z:0,w:2,d:.25};
const frontFrames=[
  ...[.5,3.05].map(x=>({x,y:.78,w:2.48,h:2.05,depth:.06,color:'#594537',
    pane:{x:x+.09,y:.88,z:.04,w:2.30,h:1.85}})),
  {x:entryDoor.x,y:0,w:entryDoor.w,h:2.95,depth:.11,color:'#305049',
    pane:{x:CAFE.door.x-.78,y:1.05,z:.08,w:1.56,h:1.62}}
];
export const cafePanes=frontFrames.map(frame=>frame.pane);
// The staff lobby opens to the office on the left and the washroom on the right.
const staffDoor={x:6.45,z:CAFE.depth-.22,w:1.64,d:.46};
export const cafeStaffDoorFront={x:staffDoor.x+staffDoor.w/2,z:CAFE.depth-.8,angle:0};
const officeLeft=2.5-(6.4-2.62)*.5;
const rearWall=[officeLeft,11.5,8.26-officeLeft,.12];
const lobbyWindow={x:6.82,y:1.22,w:1.02,h:.91};
const staffWalls=[
  [0,8,6.45,.12],[8.09,8,.91,.12],
  [officeLeft,8,.12,3.5],rearWall,
  ...[6.4,8.14].flatMap(x=>[[x,8.12,.12,.7],[x,10.14,.12,1.36]])
];
// Rotate the Blue Note plan so its entrance faces the staff lobby.
const bath=BLUE_NOTE_CUBICLE,bathX=8.26,bathZ=9.48+bath.width/2;
const footprint=({x,z,w,d})=>[bathX+z,bathZ-x-w,d,w];
const doorEdge=bath.door.x-bath.door.halfWidth;
const bathWalls=[
  [0,0,doorEdge,.08],[bath.width-doorEdge,0,doorEdge,.08],
  [-.1,0,.1,bath.depth],[bath.width,0,.1,bath.depth],[0,bath.depth,bath.width,.1]
];
export const cafeBathOrigin={x:bathX,z:bathZ};
const doorWidth=2*bath.door.halfWidth;
const openLeaf={x:doorEdge,z:0,w:.06,d:doorWidth};
const closedLeaf={x:doorEdge,z:0,w:doorWidth,d:.06};
const openLeafBounds=footprint(openLeaf),closedLeafBounds=footprint(closedLeaf);
function paddedBounds([x,z,w,d]){
  return [x-.25,z-.25,x+w+.25,z+d+.25];
}
const bathLeafBounds=[paddedBounds(openLeafBounds),paddedBounds(closedLeafBounds)];
function outsideBounds(x,z,[left,near,right,far]){
  return x<=left||x>=right||z<=near||z>=far;
}
function clearOfLeaf(x,z,closed){
  return outsideBounds(x,z,bathLeafBounds[closed?1:0]);
}
export function toggleCafeBathDoor(player,venue,companion){
  const closed=!!venue.cafeBathClosed;
  const target={x:bathX+(closed?.03:.82),z:bathZ-doorEdge-(closed?.82:.03),radius:.18};
  if(player.z<bathZ-bath.width||player.z>bathZ||!nearestFloorTarget(player,[target]))return false;
  if(clearOfLeaf(player.x,player.z,!closed)&&
    !(companion?.room==='cafe'&&!clearOfLeaf(companion.x,companion.z,!closed)))
    venue.cafeBathClosed=!closed;
  return true;
}
function bathPlayer(player){
  return {x:bathZ-player.z,z:player.x-bathX,angle:player.angle-Math.PI/2};
}
const sinkTarget={...tapStream(blueNoteSink),radius:.22};
export function facingCafeSink(player){
  return player.x>bathX&&nearestFloorTarget(bathPlayer(player),[sinkTarget]);
}
export function facingCafeToilet(player){
  if(player.x<=bathX||!nearestFloorTarget(bathPlayer(player),[bath.seat]))return null;
  return {...bath.seat,x:bathX+bath.seat.z,z:bathZ-bath.seat.x,angle:bath.seat.angle+Math.PI/2};
}
export function cafeTapVolume(player,venue){
  if(player.z<=CAFE.depth)return 0;
  return tapVolume(bathPlayer(player),[venue.toiletTapOn],[blueNoteSink]);
}
export const cafeLights=[
  {id:'office',x:6.37,z:10.36,lampX:3.55,lampZ:9.8,height:3.65},
  {id:'toilet',x:bathX+.5,z:bathZ-bath.width+.025,lampX:bathX+bath.depth-1.7,lampZ:9.48,height:bath.height}
];
export function toggleCafeLight(player,venue){
  const light=cafeLights.find(l=>(l.id==='office'?player.x<6.4:player.x>=bathX)&&
    nearestFloorTarget(player,[{...l,radius:.09,reach:.95}]));
  if(!light)return false;
  venue.cafeLights??={};
  venue.cafeLights[light.id]=venue.cafeLights[light.id]===false;
  return true;
}
const officeWall=officeLeft+.128;
const desk=[officeWall,9.65,2.025,.65],officeChair=[officeWall+.7875,10.58,.45,.45];
CAFE.officeSeat={x:officeChair[0]+.225,z:officeChair[1]+.225,angle:Math.PI,radius:.32};
const cartons=[[officeWall,8.18,.8,.65],[officeWall,8.9,.55,.47],[officeWall+.85,8.18,.69,.58],[officeWall+1.59,8.2,.59,.55]];
const officeBook={x:desk[0]+.76,z:9.97,radius:.18};
const officeObjects=[officeBook,...cartons.map(([x,z,w,d])=>({
  x:x+w/2,z:z+d/2,radius:Math.min(w,d)/2
}))];
export function cafeOfficeReply(player,venue){
  if(player.z<=CAFE.depth||player.x>=6.4)return null;
  const target=nearestFloorTarget(player,officeObjects);
  if(!target)return null;
  if(target===officeBook)return 'BOOKKEEPING IS IMPORTANT FOR ANY BUSINESS.';
  const reply=venue.cafeBoxesExamined?"REALLY, I SHOULDN'T.":"I SHOULDN'T OPEN THESE BOXES.";
  venue.cafeBoxesExamined=!venue.cafeBoxesExamined;
  return reply;
}
const staffObstacles=[...staffWalls,desk,officeChair,...cartons,
  ...bathWalls.map(([x,z,w,d])=>footprint({x,z,w,d})),footprint(blueNoteSink),footprint(bath.toilet)];
// Countertop fixtures were modeled for the original 1.25-high counter.
export const cafeFixtureScale=CAFE.counterHeight/1.25;
export const pastryCase={centerX:2.20,centerZ:CAFE.barZ+.435};
const farPassage=.98;
const counter={x:farPassage,z:CAFE.barZ-.06,w:CAFE.width-farPassage,d:1};
const staff=['cafe-puffs','cafe-bob','cafe-oxford'];
const staffByLocation=new Map();
const availableStaff=[];
export function cafeBartender(venue){
  const location=`${venue.x},${venue.z}`;
  if(staffByLocation.has(location))return staffByLocation.get(location);
  if(!availableStaff.length)availableStaff.push(...staff);
  const [type]=availableStaff.splice(venue.seed%availableStaff.length,1);
  staffByLocation.set(location,type);
  return type;
}
const backbar={x:.35,z:CAFE.depth-.7,w:5.65,d:.7};
export const coffees=['AN ESPRESSO','AN AMERICANO','A CAPPUCCINO'];
export const pastries=['A PLAIN CROISSANT','AN ALMOND CROISSANT','A PAN AU CHOCOLAT'];
export const cafeHome={x:4.25,z:CAFE.barZ+1.62,radius:PUB.bartender.radius};
const till=new Till(CAFE.width-.60,CAFE.barZ+.435);

const tillBounds=till.floorBounds();
const tissue={id:'tissue',name:'TISSUE',description:'A PAPER TISSUE.'};
export function takeCafeTissue(player,inventory){
  const inReach=CAFE.tables.some(t=>roundCounterTarget(player,t,1.35,.28));
  if(!inReach)return null;
  const reply=inventory.take(tissue);
  return reply===TAKEN?'TAKEN.':reply;
}

export const officeDeskSide={x:desk[0]+desk[2]+.48,z:desk[1]+desk[3]/2};
export function facingCafeBartender(player,bartender){
  if((player.z>CAFE.depth)!==(bartender.z>CAFE.depth))return false;
  return !!nearestFloorTarget(player,[bartender])||
    (bartender.z>counter.z+counter.d&&acrossCounterTarget(player,counter,bartender));
}

export const facingCafeClerkBehindBar=(player,bartender)=>player.z<=CAFE.depth&&bartender.z<=CAFE.depth&&facingClerkBehindDesk(player,counter,bartender);

export function cafeReply(player,bartender=cafeHome){
  if(tillTarget(player,tillBounds,till.radius+2))return TILL_REPLY;
  if(acrossCounterTarget(player,counter,bartender))return 'PLEASE, HAVE A SEAT.';
  if(facingCafeClerkBehindBar(player,bartender))return CLERK_SIDE_REPLY;
  return null;
}
CAFE.chairs=CAFE.tables.flatMap(({x,z})=>[-1,1].map(side=>({
  x:x+side*.96,z,angle:-side*Math.PI/2,radius:.35
})));

export function cafeEntrance(b){
  const u=(b.i===b.j?80:0)+64.5;
  return {x:b.x+b.w*(b.j===0?u/160:1-u/160),z:b.z+b.j*b.d,nx:0,nz:b.j===0?-1:1};
}
export function facingCafeDoor(player,buildings){
  return buildings.find(b=>{
    if(b.sign!=='CAFE')return false;
    const door=cafeEntrance(b);
    return (player.z-door.z)*door.nz>0&&doorwayTarget(player,door,b.w*10.5/160);
  });
}
export function useCafeStaffDoor(player){
  const door={x:staffDoor.x+staffDoor.w/2,z:CAFE.depth};
  if(Math.abs(player.x-door.x)>staffDoor.w/2||
    !doorwayTarget(player,door,staffDoor.w/2,1.4))return false;
  player.x=door.x;
  player.z=door.z+(player.z<door.z?.8:-.8);
  return true;
}
// Floor-plane bounds for player centres, shared by the movement backends.
export const cafeMovement={
  floors:[
    [.25,.25,CAFE.width-.25,CAFE.depth],
    [officeLeft+.25,8,bathX,11.25],
    [bathX,bathZ-bath.width,bathX+bath.depth,bathZ]
  ],
  obstacles:[...staffObstacles,...[entryDoor,staffDoor,counter,backbar].map(({x,z,w,d})=>[x,z,w,d])].map(paddedBounds),
  bathLeafBounds,
  chairHalfWidth:.5,chairHalfDepth:.51,tableClearance:.87
};
export const cafeBartenderClearance=.64;

const pastryScale=.52;

// Fluted rings taper toward both tips of the crescent.
function drawCroissant(face,x,y,z,bites=0){
  const sides=8,segments=14;
  let previous;
  const first=bites*5;
  for(let i=first;i<=segments;i++){
    const t=i/segments,angle=(t-.5)*Math.PI*1.13;
    const radius=.009+.082*Math.sin(t*Math.PI)**.8*(i%2?.81:1);
    const ring=Array.from({length:sides},(_,j)=>{
      const phi=j*2*Math.PI/sides;
      const edge=angle+(bites&&i===first?.14*Math.sin(phi)**2:0);
      return {x:x+pastryScale*.76*Math.sin(edge)*(.205+radius*Math.cos(phi)),
        y:y+pastryScale*(.065+radius*.78*Math.sin(phi)),
        z:z+pastryScale*(Math.cos(edge)*(.18+radius*Math.cos(phi))-.07)};
    });
    if(!previous&&bites)face(ring,'#ead09a');
    if(previous)for(let j=0;j<sides;j++){
      const next=(j+1)%sides;
      face([previous[j],ring[j],ring[next],previous[next]],j>=4?'#794023':i%2?'#a26032':'#c38548');
    }
    previous=ring;
  }
}

function drawPainAuChocolat(face,box,x,y,z,bites=0){
  const scale=.6*pastryScale;
  const profile=[[-.16,0],[-.17,.065],[-.12,.13],[-.055,.15],[.07,.145],[.14,.12],[.17,.06],[.16,0]];
  const end=offset=>profile.map(([dx,dy])=>({x:x+dx*scale,y:y+dy*scale,z:z+offset*scale}));
  const cut=dx=>-.115+bites*.073+(bites?.035*Math.cos(dx*27)**2:0);
  const front=profile.map(([dx,dy])=>({x:x+dx*scale,y:y+dy*scale,z:z+cut(dx)*scale})),back=end(.115);
  face(front,bites?'#e9c98d':'#c48c57');face(back,'#be8250');
  const crust=['#924f2c','#b57540','#c58a4e','#ad6838','#be7e43','#9e5b31','#854828'];
  for(let i=0;i<crust.length;i++)face([front[i],front[i+1],back[i+1],back[i]],crust[i]);
  for(const dx of [-.095,.055]){
    const start=cut(dx+.022)-.01;
    box(x+dx*scale,y+.038*scale,z+start*scale,.045*scale,.045*scale,(.12-start)*scale,'#47291f');
  }
}

export function drawCafeRoom({box,face,quad,cylinder}){
  const {width:w,depth:d,barZ}=CAFE,h=3.65;
  quad(0,0,0,w,d,'#80624e');
  for(let x=0;x<w;x+=.75)quad(x,.003,0,.018,d,'#594638');
  quad(0,h,0,w,d,'#d4b99a');
  box(-.12,0,0,.12,h,d,'#aa8a71');
  box(w,0,0,.12,h,d,'#c8aa86');
  // Keep the customer-facing sides of the rear wall in the front room.
  for(const [x,,width] of staffWalls.slice(0,2))
    box(x,0,d-.002,width,h,.002,'#d8bb91');
  box(6.45,2.86,d-.002,1.64,h-2.86,.002,'#d8bb91');
  let wallX=0;
  for(const {x,y,w:width,h:height,depth,color,pane} of frontFrames){
    box(wallX,0,-.12,x-wallX,h,.12,'#a98569');
    if(y>0)box(x,0,-.12,width,y,.12,'#a98569');
    box(x,y+height,-.12,width,h-y-height,.12,'#a98569');
    box(x,y,0,width,pane.y-y,depth,color);
    box(x,pane.y+pane.h,0,width,y+height-pane.y-pane.h,depth,color);
    box(x,pane.y,0,pane.x-x,pane.h,depth,color);
    box(pane.x+pane.w,pane.y,0,x+width-pane.x-pane.w,pane.h,depth,color);
    wallX=x+width;
  }
  box(wallX,0,-.12,w-wallX,h,.12,'#a98569');
  box(CAFE.door.x+.73,.94,entryDoor.d-.10,.08,.32,.10,'#dcb777');

  for(const {x,z} of CAFE.tables){
    cylinder(x,.05,z,.36,.08,'#403933');
    cylinder(x,.13,z,.085,.72,'#51473b');
    cylinder(x,.85,z,.63,.09,'#835d42','#cd9b69');
    box(x-.16,.94,z-.085,.32,.12,.17,'#45695e','#688a79');
    box(x-.10,1.06,z-.018,.20,.005,.036,'#31483f');
    // Two folded faces give the tissue a visible crease from either seat.
    const fold={x,y:1.19,z:z-.025},base={x,y:1.065,z};
    face([{x:x-.075,y:1.065,z},base,fold,{x:x-.10,y:1.16,z:z+.02}],'#f5efdf');
    face([base,{x:x+.075,y:1.065,z},{x:x+.085,y:1.15,z:z+.03},fold],'#dad9cb');
    cylinder(x,2.75,z,.34,.20,'#a8774d','#dbc59b',.15);
    cylinder(x,2.95,z,.022,h-2.95,'#493d36');
  }
  for(const {x,z,angle} of CAFE.chairs){
    for(const dx of [-.19,.14])for(const dz of [-.19,.14])box(x+dx,0,z+dz,.055,.48,.055,'#584232');
    box(x-.25,.45,z-.25,.5,.10,.5,'#536e60');
    box(x-Math.sign(angle)*.22-.035,.55,z-.25,.07,.40,.5,'#486253');
  }
  const scale=cafeFixtureScale;
  box(counter.x+.05,0,barZ,counter.w-.05,1.12*scale,.85,'#365449');
  for(let x=counter.x+.22;x+.62<counter.x+counter.w;x+=.78)box(x,.15*scale,barZ-.018,.62,.81*scale,.02,'#436356');
  box(counter.x,1.12*scale,counter.z,counter.w,.13*scale,counter.d,'#77583f','#c99868');

  // Model each fixture around its own centre on the countertop.
  const fixtureBox=(cx,cz)=>(x,y,z,w,h,d,...colors)=>
    box(cx+x*scale,CAFE.counterHeight+y*scale,cz+z*scale,w*scale,h*scale,d*scale,...colors);
  till.draw(box,CAFE.counterHeight);
  const caseBox=fixtureBox(pastryCase.centerX,pastryCase.centerZ);
  const caseFace=(points,color)=>face(points.map(({x,y,z})=>({
    x:pastryCase.centerX+x*scale,y:CAFE.counterHeight+y*scale,z:pastryCase.centerZ+z*scale
  })),color);
  const left=-.76,front=-.385;
  caseBox(left,0,front,1.52,.09,.77,'#685343','#cfb58a');
  for(const x of [left+.03,left+1.45])for(const z of [front+.02,front+.70]){
    caseBox(x,.09,z,.045,.48,.045,'#b69870');
  }
  for(const z of [front+.02,front+.70])caseBox(left+.03,.55,z,1.465,.035,.045,'#d6c6ab');
  for(const offset of [.14,.36,.58]){
    for(const dx of [.15,.31,.47,.63])drawPainAuChocolat(caseFace,caseBox,left+dx,.09,front+offset);
    for(const dx of [.85,1.10,1.35])drawCroissant(caseFace,left+dx,.09,front+offset);
  }

  // Glazed running-bond tile behind the worktop, ending before the door trim.
  const tile=document.createElement('canvas');tile.width=576;tile.height=144;
  const glaze=tile.getContext('2d');
  glaze.fillStyle='#859588';glaze.fillRect(0,0,576,144);
  const greens=['#41645d','#456a61','#486d65','#42675e'];
  for(let row=0;row<6;row++)for(let col=-1;col<12;col++){
    const left=col*48+(row%2)*24;
    glaze.fillStyle=greens[(row*3+col+5)%4];glaze.fillRect(left+1,row*24+1,46,22);
    glaze.fillStyle='#68877a';glaze.fillRect(left+2,row*24+2,44,1);
  }
  const tileZ=d-.018;
  face([{x:.24,y:2.89,z:tileZ,u:0,v:0},{x:6.14,y:2.89,z:tileZ,u:576,v:0},
    {x:6.14,y:1.31,z:tileZ,u:576,v:144},{x:.24,y:1.31,z:tileZ,u:0,v:144}],'#ffffff',tile);
  const worktopZ=backbar.z,worktopY=1.32+.07;
  box(backbar.x,.08,worktopZ+.05,backbar.w,1.24,.65,'#79604b');
  for(let x=.48;x+.72<6;x+=.88){
    box(x,.17,worktopZ+.032,.78,1.04,.025,'#93755a');
    box(x+.29,1.06,worktopZ+.006,.2,.032,.035,'#c1ab82');
  }
  box(backbar.x,1.32,worktopZ,backbar.w,.07,backbar.d,'#a99c84','#d7cbb5');
  const machineX=1.60,machineZ=worktopZ+.13;
  box(machineX-.42,worktopY,machineZ,.84,.05,.40,'#676962');
  box(machineX-.42,worktopY+.05,machineZ+.28,.84,.26,.12,'#963f38');
  box(machineX-.42,worktopY+.31,machineZ,.84,.12,.40,'#ad5446','#b5a48e');
  for(const x of [machineX-.20,machineX+.20]){
    cylinder(x,worktopY+.25,machineZ+.11,.045,.06,'#484847');
    cylinder(x,worktopY+.43,machineZ+.20,.064,.085,'#eee1c9');
  }
  const bottleScale=.70;
  const bottleColors=['#557855','#95633e','#586e87','#875355','#597561','#af8152','#637858','#82513e','#667889'];
  for(const [i,color] of bottleColors.entries()){
    const x=3.18+i*.44*bottleScale,z=d-.20;
    cylinder(x,worktopY,z,.11*bottleScale,.32*bottleScale,color);
    cylinder(x,worktopY+.32*bottleScale,z,.11*bottleScale,.07*bottleScale,color,color,.045*bottleScale);
    cylinder(x,worktopY+.39*bottleScale,z,.045*bottleScale,.14*bottleScale,color);
    cylinder(x,worktopY+.11*bottleScale,z,.112*bottleScale,.10*bottleScale,'#ddcfaa');
  }
  box(staffDoor.x,0,d-.12,staffDoor.w,2.86,.12,'#71573f');
  box(6.54,.02,d-.15,1.46,2.73,.04,'#3f5950');
  box(7.76,1.1,staffDoor.z,.14,.07,.08,'#deb574');
  const sign=document.createElement('canvas');sign.width=192;sign.height=48;
  const g=sign.getContext('2d');g.fillStyle='#f2e4c7';g.fillRect(0,0,192,48);
  g.fillStyle='#293b36';g.font='bold 27px sans-serif';g.textAlign='center';g.fillText('STAFF ONLY',96,34);
  const z=d-.17;
  face([{x:6.65,y:2.22,z,u:0,v:0},{x:7.88,y:2.22,z,u:192,v:0},
    {x:7.88,y:1.91,z,u:192,v:48},{x:6.65,y:1.91,z,u:0,v:48}],'#ffffff',sign);
  const menu=document.createElement('canvas');menu.width=640;menu.height=440;
  const chalk=menu.getContext('2d');
  chalk.fillStyle='#304c43';chalk.fillRect(0,0,640,440);
  chalk.fillStyle='#f5e5c7';chalk.font='bold 44px serif';chalk.textAlign='center';
  chalk.fillText('CAFÉ MENU',320,65);
  chalk.font='bold 29px sans-serif';
  [...coffees,...pastries].forEach((item,i)=>{
    const y=126+i*54;
    chalk.textAlign='left';chalk.fillText(item.replace(/^(AN? )/,''),32,y);
    chalk.textAlign='right';chalk.fillText('£1',608,y);
  });
  box(0,1.38,2.27,.06,1.72,2.48,'#6c4832');
  face([{x:.062,y:3.04,z:2.33,u:0,v:0},{x:.062,y:3.04,z:4.69,u:640,v:0},
    {x:.062,y:1.44,z:4.69,u:640,v:440},{x:.062,y:1.44,z:2.33,u:0,v:440}],'#ffffff',menu);
}

export function drawCafeItem({face,box,cylinder,lathe},item,stage){
  if(coffees.includes(item)){
    const small=item===coffees[0],radius=small?.068:.095,height=small?.09:.13;
    cylinder(0,0,0,radius,.015,'#ded2b9');
    const top=height+.015;
    lathe([[radius*.72,.015],[radius,top]],'#f4e7d2');
    lathe([[radius,top],[radius*.89,top]],'#fff4e2');
    lathe([[radius*.89,top],[radius*.62,.024]],'#cfc1ac');
    lathe([[radius*.62,.024],[0,.024]],'#ddcfbb');
    if(stage<3){
      const fill=(3-stage)*.31,y=.024+(height-.009)*fill;
      lathe([[radius*(.62+.27*fill),y],[0,y]],item===coffees[2]?'#d4b085':'#492f22');
    }
    box(radius*.88,height*.42,-.025,.045,.045,.05,'#e5d8c2');
  }else if(item===pastries[2])drawPainAuChocolat(face,box,0,0,0,stage);
  else{
    drawCroissant(face,0,0,0,stage);
    if(item===pastries[1])for(const dx of [-.08,-.025,.045,.09])
      if(!stage||stage===1&&dx>-.065)box(dx*pastryScale,.113*pastryScale,.084*pastryScale,
        .031*pastryScale,.009*pastryScale,.05*pastryScale,'#e8c99a');
  }
}

function drawWindowWall(box,left,right,z,depth,color){
  const {x,y,w,h}=lobbyWindow;
  box(left,0,z,x-left,3.65,depth,color);
  box(x+w,0,z,right-x-w,3.65,depth,color);
  box(x,0,z,w,y,depth,color);
  box(x,y+h,z,w,3.65-y-h,depth,color);
}

function drawCafeRearWalls({box},left,right,[back,front,west,east]){
  const h=3.65;
  if(left===6.52)drawWindowWall(box,left,right,11.492,.008,back);
  else box(left,0,11.492,right-left,h,.008,back);
  if(left!==6.52)box(left,0,8.12,right-left,h,.008,front);
  else box(left,2.86,8.12,right-left,h-2.86,.008,front);
  for(const [edge,paint] of [[left,west],[right-.008,east]]){
    if(edge===left&&left===officeLeft+.12){
      box(edge,0,8.12,.008,h,3.38,paint);
    }else{
      box(edge,0,8.12,.008,h,.7,paint);
      box(edge,0,10.14,.008,h,1.36,paint);
      box(edge,2.55,8.82,.008,h-2.55,1.32,paint);
    }
  }
}

export function drawCafeLobby({box,quad}){
  const d=CAFE.depth,h=3.65;
  quad(6.4,0,d,1.86,3.5,'#867665');
  quad(6.4,h,d,1.86,3.5,'#d4b99a');
  for(const wall of staffWalls){
    const [x,z,w,depth]=wall;
    if(wall===rearWall)drawWindowWall(box,x,x+w,z,depth,'#d8bb91');
    else box(x,0,z,w,h,depth,'#d8bb91');
  }
  box(6.45,2.86,d,1.64,h-2.86,.12,'#d8bb91');
  for(const x of [6.4,8.14])box(x,2.55,8.82,.12,h-2.55,1.32,'#d8bb91');
  drawCafeRearWalls({box},6.52,8.14,['#dedbb5','#f2efce','#e5e2ba','#ebe8c5']);
  const {x,y,w,h:height}=lobbyWindow,z=rearWall[1]-.025,frame='#53615a';
  for(const side of [x,x+w-.045])box(side,y,z,.045,height,.17,frame);
  box(x,y+height-.045,z,w,.045,.17,frame);
  box(x-.045,y-.045,z-.07,w+.09,.085,.24,'#958d78');
  for(const offset of [.25,.5,.75])box(x+w*offset-.012,y+.04,z+.06,.024,height-.085,.024,'#38423f');
  box(staffDoor.x,0,d,staffDoor.w,2.86,.12,'#71573f');
  box(6.54,.02,d+.12,1.46,2.73,.04,'#3f5950');
  box(7.76,1.1,d+.16,.14,.07,.08,'#deb574');
}

export function drawCafeCourtyard({box,quad,face}){
  const left=4.55,right=10.15,near=rearWall[1]+rearWall[3],back=near+4.3;
  const width=right-left,depth=back-near;
  quad(left,0,near,width,depth,'#55575b');
  for(let row=0;row<8;row++)for(let col=0;col<7;col++){
    const tint=['#72716c','#696c69','#77756f'][(row+2*col)%3];
    box(left+col*.8,.001,near+row*depth/8,.785,.012,depth/8-.015,tint);
  }
  box(left-.1,0,near,.1,5.2,depth,'#786b65');
  box(right,0,near,.1,5.2,depth,'#686b6e');
  box(left,0,back,width,5.2,.12,'#927f70');
  quad(left,5.2,near,width,depth,'#333748');
  // Separate homes open onto the same paved yard.
  for(const [i,x] of [left+.48,left+3.36].entries()){
    box(x,0,back-.05,.86,2.16,.05,'#544d48');
    box(x+.055,.025,back-.07,.75,2.07,.025,i?'#455d58':'#63534c');
    box(x+.65,.94,back-.105,.08,.045,.04,'#bfaa82');
    for(const y of [1.02,3.08]){
      const wx=x+1.08;
      box(wx,y,back-.06,.83,1.02,.06,'#4b4643');
      box(wx+.06,y+.07,back-.075,.71,.87,.018,i?'#7d898b':'#d5b583');
      box(wx+.39,y+.06,back-.10,.04,.9,.028,'#57514b');
      box(wx-.055,y-.055,back-.13,.94,.07,.14,'#ab9b88');
    }
  }
  // Towels hang in front of the far wall, giving the view a second depth plane.
  const lineZ=back-1.05;
  box(left,2.37,lineZ,width,.016,.016,'#514c47');
  for(const [x,color,length] of [[6.5,'#b9c9bf',.69],[7.18,'#c29781',.53],[7.89,'#a2afb9',.78]]){
    face([{x,y:2.38,z:lineZ},{x:x+.48,y:2.38,z:lineZ},
      {x:x+.45,y:2.38-length,z:lineZ-.055},{x:x+.025,y:2.36-length,z:lineZ-.08}],color);
  }
  for(const x of [6.62,7.78])box(x,0,back-.68,.09,.42,.35,'#514b44');
  for(const z of [back-.77,back-.58])box(6.48,.42,z,1.54,.065,.16,'#967c62');
}

export function drawCafeOffice({box,quad}){
  quad(officeLeft+.12,0,8.12,6.4-officeLeft-.12,3.38,'#867665');
  quad(officeLeft+.12,3.65,8.12,6.4-officeLeft-.12,3.38,'#d4b99a');
  drawCafeRearWalls({box},officeLeft+.12,6.4,['#8a503c','#d6a381','#ab7054','#e8bea1']);
  function furniture([x,z,w,depth],height,color){
    for(const dx of [.04,w-.1])for(const dz of [.04,depth-.1])
      box(x+dx,0,z+dz,.06,height,.06,'#584232');
    box(x,height,z,w,.08,depth,color);
  }
  furniture(desk,.75,'#966d49');
  furniture(officeChair,.44,'#76604c');
  box(officeChair[0],.52,officeChair[1]+.4,.45,.43,.05,'#76604c');
  box(desk[0]+.58,.83,9.83,.36,.055,.28,'#354d42');
  box(desk[0]+.60,.848,9.825,.33,.025,.01,'#d9cdb0');
  quad(desk[0]+.67,.886,9.91,.18,.085,'#cdb98a');
  box(desk[0]+1.08,.83,9.85,.014,.014,.15,'#263749');
  for(const [i,[x,z,w,depth]] of cartons.entries()){
    for(let layer=0;layer<[5,3,4,2][i];layer++){
      box(x,layer*.43,z,w,.425,depth,'#a57e53');
      box(x+w*.45,layer*.43+.38,z-.002,.075,.047,depth+.004,'#cfac7a');
    }
  }
}

function bathDrawing(world){
  const box=(x,y,z,w,h,d,...colors)=>world.box(bathX+z,y,bathZ-x-w,d,h,w,...colors);
  const quad=(x,y,z,w,d,color)=>world.quad(bathX+z,y,bathZ-x-w,d,w,color);
  const face=(points,color)=>world.face(points.map(({x,y,z})=>({x:bathX+z,y,z:bathZ-x})),color);
  const cylinder=(x,y,z,...args)=>world.cylinder(bathX+z,y,bathZ-x,...args);
  const rotate=p=>({x:bathX+p.z,y:p.y,z:bathZ-p.x});
  const rod=(a,b,...args)=>world.rod(rotate(a),rotate(b),...args);
  return {box,quad,face,cylinder,rod};
}
export function drawCafeBathDoor(world,closed){
  const {box}=bathDrawing(world);
  const leaf=closed?closedLeaf:openLeaf;
  box(leaf.x,0,leaf.z,leaf.w,2.55,leaf.d,'#3f5950');
  if(closed){
    box(doorEdge+.85,1.06,-.055,.09,.06,.17,'#deb574');
    box(doorEdge+.47,1.85,.06,.06,.06,.08,'#c6ccd0');
  }else{
    box(doorEdge-.055,1.06,.85,.17,.06,.09,'#deb574');
    box(doorEdge+.06,1.85,.47,.08,.06,.06,'#c6ccd0');
  }
}
export function drawCafeToilet(world){
  const fixtures=bathDrawing(world);
  const {box,quad}=fixtures;
  quad(0,0,0,bath.width,bath.depth,'#c6ccc5');
  for(let x=0;x<bath.width;x+=.5)quad(x,.002,0,.015,bath.depth,'#969e98');
  for(let z=0;z<bath.depth;z+=.5)quad(0,.002,z,bath.width,.015,'#969e98');
  quad(0,bath.height,0,bath.width,bath.depth,'#d4b99a');
  const paints=['#b9d7da','#b9d7da','#7ba5ae','#d4e7e6','#517c88'];
  bathWalls.forEach(([x,z,w,d],i)=>box(x,0,z,w,bath.height,d,paints[i]));
  box(doorEdge,2.55,0,2*bath.door.halfWidth,bath.height-2.55,.08,paints[0]);
  // Fixed exhaust grille above the cistern.
  box(bath.seat.x-.24,2.06,bath.depth-.035,.48,.34,.035,'#535f60');
  for(let i=0;i<6;i++)
    box(bath.seat.x-.21,2.09+i*.046,bath.depth-.052,.42,.022,.02,'#94a3a1');
  drawCubicleFixtures(fixtures,{withSink:true});
}
