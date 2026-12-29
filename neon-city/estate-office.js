// SPDX-License-Identifier: AGPL-3.0-only
import {Vector2} from './vendor/three/three.module.js';
import {createThreeInteriorScene,CLOSE_WALL_VIEW} from './three-interior-scene.js';
import {withRoundPrimitives} from './three-round-primitives.js';
import {floorBounds,stepHotelMovement} from './three-hotel-spatial.js';

const width=8,depth=6.6;
export const estateExit={x:width*62.5/80,z:.08},estateBackDoor={x:6.95,z:depth-.08};
export const estateSpawn={x:estateExit.x,z:.85,angle:0};
const desk={x:2.1,z:4.65,w:3.8,d:.88};
const sideDesk={x:1,z:1.55,w:.95,d:3.15};
const seatX=sideDesk.x-.32,seatZ=sideDesk.z+sideDesk.d/2;
// Keep the fixtures on the right and halve their original distances to the staff door.
function halfwayToStaffDoor(oldX,oldZ,x){
  const radius=Math.hypot(oldX-estateBackDoor.x,oldZ-estateBackDoor.z)/2;
  return {x,z:estateBackDoor.z-Math.sqrt(radius**2-(x-estateBackDoor.x)**2)};
}
const cooler=halfwayToStaffDoor(7.57,2.345,7.57);
const bin=halfwayToStaffDoor(7.59,3.19,7.76);
const floor=floorBounds(0,0,width,depth).expandByScalar(-.21);
const obstacles=[floorBounds(sideDesk.x,sideDesk.z,sideDesk.w,sideDesk.d),
  floorBounds(seatX-.34,seatZ-.3,.62,.6),floorBounds(desk.x,desk.z,desk.w,desk.d),floorBounds(3.68,5.49,.64,.65),
  floorBounds(cooler.x-.29,cooler.z-.295,.58,.59),floorBounds(bin.x-.21,bin.z-.21,.42,.42)];
const point=new Vector2();
export function moveInEstateOffice(actor,dx,dz){
  function clear(x,z){
    point.set(x,z);
    return floor.containsPoint(point)&&obstacles.every(rect=>rect.distanceToPoint(point)>.21);
  }
  stepHotelMovement(dx,dz,.12,(x,z)=>{
    if(x&&clear(actor.x+x,actor.z))actor.x+=x;
    if(z&&clear(actor.x,actor.z+z))actor.z+=z;
  });
}

// Both listing illustrations use the muted colours of printed property brochures.
function listing(flat){
  const c=document.createElement('canvas');c.width=240;c.height=144;
  const g=c.getContext('2d');
  function rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h);}
  function poly(points,color){
    g.fillStyle=color;g.beginPath();
    points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
    g.closePath();g.fill();
  }
  if(flat){
    rect(0,0,240,144,'#e3dacc');rect(0,99,240,45,'#ad8e75');
    rect(12,9,105,80,'#526775');rect(16,13,97,71,'#a7cbd6');
    for(let i=0;i<7;i++){
      const y=38+i*13%28;
      rect(16+i*14,y,13,84-y,'#829ba7');
      for(let row=y+4;row<80;row+=7)rect(19+i*14,row,6,2,'#b8c9ca');
    }
    rect(62,12,4,73,'#f1ebe2');rect(16,55,97,3,'#f1ebe2');
    poly([[27,130],[163,130],[200,112],[64,112]],'#d5c7b2');
    rect(85,67,132,36,'#527a76');rect(82,91,137,22,'#618882');
    rect(79,83,12,28,'#426a66');rect(211,82,12,29,'#426a66');
    for(const x of [88,209])rect(x,111,5,8,'#684f42');
    rect(150,47,3,10,'#4d5c60');rect(148,43,7,6,'#c37f53');
    rect(138,55,26,19,'#a4afb0');rect(141,60,20,7,'#34474f');
    for(const x of [144,155])rect(x,62,3,3,'#9ededd');
    rect(140,75,23,19,'#697e85');rect(145,78,10,6,'#bcc4bc');
    for(const x of [134,164])rect(x,77,5,16,'#99a6a5');
    for(const x of [141,155]){
      rect(x,92,9,6,'#acb8b9');rect(x,98,7,14,'#87989d');rect(x-2,111,9,5,'#455762');
    }
  }else{
    rect(0,0,240,144,'#b5d1da');rect(0,88,240,56,'#81966c');
    for(const [x,y,r] of [[22,69,24],[222,63,29],[198,78,17]]){
      rect(x-3,y,6,42,'#816b52');g.fillStyle='#647e60';g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
    }
    rect(52,61,134,48,'#dfc6a6');rect(151,30,11,29,'#956d5c');
    poly([[42,63],[77,31],[161,31],[195,63]],'#765b56');
    poly([[92,65],[118,39],[144,65]],'#eee1c6');
    for(const x of [62,149]){
      rect(x,71,25,22,'#f4ebd9');rect(x+2,73,21,18,'#758c93');
      rect(x+12,72,2,20,'#ece2ce');rect(x,82,25,2,'#ece2ce');
    }
    rect(109,72,19,37,'#516c69');rect(122,90,2,2,'#dfc98e');
    poly([[108,109],[130,109],[153,144],[92,144]],'#c4b49e');
    for(const x of [49,70,153,173])rect(x,98,18,10,'#65805c');
  }
  return c;
}

function drawOffice({box,cylinder,face}){
  box(0,-.1,0,width,.1,depth,'#8e9291');
  box(0,3.05,0,width,.08,depth,'#eeeae3');
  for(const [x,z,w,d] of [[-.1,0,.1,depth],[width,0,.1,depth],[0,-.1,width,.1],[0,depth,width,.1]]){
    box(x,0,z,w,3.05,d,'#d9d7cc');
    box(x-.008,0,z-.008,w+.016,.12,d+.016,'#798582');
  }
  for(const x of [2,5.6])box(x,3.01,2,.4,.04,2.5,'#fff8dc');
  for(const [door,entry] of [[estateExit,true],[estateBackDoor,false]]){
    const z=entry?.006:depth-.06;
    box(door.x-.56,0,z,1.12,2.18,.055,'#697777');
    box(door.x-.51,.015,entry?.063:z-.02,1.02,2.1,.018,entry?'#a5b5b4':'#ac9076');
    if(entry)box(door.x-.43,.82,.083,.86,1.2,.014,'#829da2');
    box(door.x+.33,.96,entry?.099:z-.09,.12,.035,.08,'#525e60');
  }
  for(const [x,flat] of [[.65,false],[3.58,true]]){
    const y=1.49,w=2.32,h=1.39,z=depth-.08,p=.045,image=listing(flat);
    box(x-p,y-p,z,w+2*p,h+2*p,.06,'#586466');
    face([{x,y:y+h,z:z-.004,u:0,v:0},{x:x+w,y:y+h,z:z-.004,u:240,v:0},
      {x:x+w,y,z:z-.004,u:240,v:144},{x,y,z:z-.004,u:0,v:144}],'#fff',image);
  }
  const {x,z,w,d}=desk;
  box(x,.74,z,w,.09,d,'#a38a70','#bfaa90');
  for(const leg of [x+.07,x+w-.13])box(leg,0,z+.07,.07,.74,d-.14,'#666e70');
  box(x+.08,.23,z+.08,w-.16,.5,.05,'#b8a68d');
  box(x+.32,.83,z+.28,.45,.025,.22,'#495257');
  box(x+.51,.85,z+.37,.07,.13,.07,'#5a6162');
  box(x+.18,.97,z+.36,.72,.43,.05,'#3e484b');
  box(x+1.6,.833,z+.22,.33,.023,.26,'#eee9dc');

  // Seated agent, facing the entrance with her hands resting on the worktop.
  cylinder(4,0,5.82,.27,.06,'#555d60');cylinder(4,.06,5.82,.04,.38,'#666c6c');
  box(3.71,.44,5.54,.58,.09,.51,'#4e6065');box(3.72,.49,6,.56,.67,.085,'#4e6065');
  for(const lx of [3.81,4.04]){
    box(lx,.44,5.42,.145,.17,.4,'#414351');box(lx,.09,5.4,.145,.36,.14,'#474856');
    box(lx,.025,5.31,.15,.075,.23,'#383739');
  }
  box(3.77,.59,5.67,.46,.55,.23,'#594f63');box(3.945,.91,5.655,.12,.23,.025,'#f0e8da');
  for(const ax of [3.69,4.19]){
    box(ax,.82,5.65,.12,.28,.19,'#594f63');box(ax,.83,5.42,.12,.12,.28,'#594f63');
    box(ax,.84,5.33,.11,.08,.12,'#bb8a70');
  }
  box(3.865,1.14,5.66,.27,.32,.23,'#bb8a70');
  box(3.845,1.39,5.65,.31,.095,.27,'#4b3834');
  box(3.84,1.17,5.84,.32,.25,.09,'#4b3834');
  for(const ex of [3.916,4.048])box(ex,1.31,5.654,.027,.024,.01,'#3f3436');

  // The second agent sits behind the desk, facing the aisle.
  const side=sideDesk;
  box(side.x,.74,side.z,side.w,.09,side.d,'#a38a70','#bfaa90');
  for(const end of [.07,side.d-.13])box(side.x+.07,0,side.z+end,side.w-.14,.74,.06,'#666e70');
  cylinder(seatX,0,seatZ,.27,.06,'#555d60');
  cylinder(seatX,.06,seatZ,.04,.38,'#666c6c');
  box(seatX-.26,.44,seatZ-.30,.54,.09,.60,'#4e6065');
  box(seatX-.34,.49,seatZ-.29,.08,.66,.58,'#4e6065');
  function suitPart(x,y,z,w,h,d,color){box(seatX+.15-x-w,y-.30,seatZ-.89+z,w,h,d,color);}
  for(const leg of [.68,.94]){
    suitPart(-.22,.83,leg,.46,.15,.16,'#414957');
    suitPart(-.22,.43,leg,.14,.4,.16,'#414957');
    suitPart(-.31,.36,leg,.23,.09,.16,'#353438');
  }
  suitPart(.06,.96,.66,.24,.55,.46,'#39495a');
  suitPart(.043,1.22,.82,.025,.28,.14,'#e9e7dc');
  suitPart(.03,1.23,.87,.02,.24,.044,'#8a504c');
  for(const arm of [.55,1.11]){
    suitPart(.09,1.08,arm,.17,.38,.11,'#39495a');
    suitPart(-.16,1.13,arm,.32,.11,.11,'#39495a');
    suitPart(-.24,1.135,arm,.08,.085,.1,'#bf977c');
  }
  suitPart(.065,1.51,.76,.22,.29,.26,'#bf977c');
  suitPart(.055,1.76,.75,.24,.09,.28,'#4e4039');
  for(const eye of [.81,.94])suitPart(.058,1.67,eye,.01,.021,.025,'#403938');

  box(cooler.x-.29,0,cooler.z-.295,.58,.9,.59,'#d6dbd5');
  box(cooler.x-.302,.47,cooler.z-.22,.012,.29,.44,'#677d80');
  for(const [tz,color] of [[-.135,'#718fa9'],[.075,'#bf796b']])box(cooler.x-.362,.69,cooler.z+tz,.06,.07,.07,color);
  cylinder(cooler.x,.9,cooler.z-.005,.13,.11,'#819fa8');
  cylinder(cooler.x,1.01,cooler.z-.005,.235,.4,'#92b9c6','#b4d0d3');
  cylinder(cooler.x,1.41,cooler.z-.005,.23,.04,'#b4d0d3','#b4d0d3',.19);
  cylinder(bin.x,0,bin.z,.17,.43,'#687271','#818b86',.21);
  cylinder(bin.x,.431,bin.z,.18,.004,'#353e40');
}

export function createEstateOffice(){
  return createThreeInteriorScene({name:'estate',viewport:CLOSE_WALL_VIEW,actorsFor:()=>[],
    drawRoom:withRoundPrimitives(drawOffice)
  });
}
