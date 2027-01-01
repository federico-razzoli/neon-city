// SPDX-License-Identifier: AGPL-3.0-only
import {captureEstateCard} from './estate-cards.js';
import {acrossCounterTarget,facingClerkBehindDesk} from './clerk-interaction.js';
import {doorwayTarget,nearestFloorTarget,nearestSurfaceTarget} from './three-floor-targets.js';
import {createStorefrontStreet} from './three-storefront-street.js';
import {estateFrontDoorCenter,frontageEntrance,frontageVenue} from './takeaway-frontage.js';
import {pubRearDoorPanels} from './pub-interior.js';
import {Box3,PlaneGeometry,Vector3,CylinderGeometry,DoubleSide,Group,Raycaster,Mesh,MeshBasicMaterial,Scene,Vector2} from './vendor/three/three.module.js';
import {createThreeInteriorScene,CLOSE_WALL_VIEW} from './three-interior-scene.js';
import {withRoundPrimitives} from './three-round-primitives.js';
import {floorBounds,stepHotelMovement} from './three-hotel-spatial.js';

const width=8,depth=6.6;
export const estateExit={x:width*estateFrontDoorCenter/80,z:0,halfWidth:.52,height:2.1},estateBackDoor={x:6.95,z:depth,halfWidth:.52,height:2.1};
export const estateSpawn={x:estateExit.x,z:.85,angle:0};
const pane={x:estateExit.x-.43,y:.82,z:0,w:.86,h:estateExit.height-.82-.08};
const displayPane={x:estateExit.x-3.46,y:.82,z:0,w:2.48,h:1.32,trim:.065,color:'#324e58'};
export const estateStreetEntrance=venue=>frontageEntrance(venue,frontageVenue(venue,true)==='HOMES 4 ALL');
const storefront={panes:[pane,displayPane],doorX:estateExit.x,wallFor:estateStreetEntrance,
  preparationPoints:[[estateSpawn.x,estateSpawn.z],[displayPane.x+displayPane.w/2,estateSpawn.z]]};
const desk={x:2.1,z:4.65,w:3.8,d:.88};
const sideDesk={x:1,z:1.55,w:.95,d:3.15};
const seatX=sideDesk.x-.32,seatZ=sideDesk.z+sideDesk.d/2;
const skirtingDepth=.012;
const cooler={x:width-skirtingDepth-.29,z:4.54};
const bin={x:width-skirtingDepth-.21,z:cooler.z-.295-.08-.21};
const clerk={x:desk.x+1.9,z:desk.z+1.17,radius:.32};
const sideClerk={x:seatX,z:seatZ,radius:.32};
// Use the same placement for the rendered workstations and their walking controls.
const stations=[[desk.x+.52,desk.z,0],[sideDesk.x+sideDesk.w,seatZ-.6,Math.PI/2]].map(([x,z,angle])=>{
  const group=new Group();
  group.position.set(x,0,-z);
  group.rotation.y=angle;
  group.updateMatrix();
  return group;
});
const fixtures=stations.map(station=>{
  const bounds=new Box3(new Vector3(0,0,-.81),new Vector3(.95,1.39,0)).applyMatrix4(station.matrix);
  return {type:'computer',minX:bounds.min.x,maxX:bounds.max.x,minZ:-bounds.max.z,maxZ:-bounds.min.z};
});
fixtures.push(
  {type:'dispenser',minX:cooler.x-.32,maxX:cooler.x+.29,minZ:cooler.z-.30,maxZ:cooler.z+.30},
  {type:'bin',minX:bin.x-.21,maxX:bin.x+.21,minZ:bin.z-.21,maxZ:bin.z+.21}
);
export function estateEmployeeAcrossDesk(player,venue){
  const [side,main]=officeChairs(venue);
  if(acrossCounterTarget(player,desk,main))return 'janet';
  const local={x:player.z,z:-player.x,angle:player.angle+Math.PI/2};
  const counter={x:sideDesk.z,z:-sideDesk.x-sideDesk.w,w:sideDesk.d,d:sideDesk.w};
  return acrossCounterTarget(local,counter,{x:side.z,z:-side.x,radius:side.radius})?'jay':null;
}
export function nearbyEstateTarget(player,venue,riding=null){
  const fixture=nearestSurfaceTarget(player,fixtures,1.45);
  if(fixture)return fixture;
  const [side,main]=officeChairs(venue);
  if(facingClerkBehindDesk(player,desk,main))return {type:'staff',chair:main};
  const local={x:player.z,z:-player.x,angle:player.angle+Math.PI/2};
  if(facingClerkBehindDesk(local,{z:-sideDesk.x-sideDesk.w,d:sideDesk.w},
    {x:side.z,z:-side.x,radius:side.radius}))return {type:'staff',chair:side};
  if(doorwayTarget(player,estateBackDoor,estateBackDoor.halfWidth,2))return {type:'back-door'};
  const chair=nearestFloorTarget(player,estateCustomerChairs(venue).filter(seat=>seat!==riding));
  if(chair)return {type:'chair',chair};
  return doorwayTarget(player,estateExit,estateExit.halfWidth)?{type:'exit'}:null;
}
const waterDuration=30;
export function takeEstateWater(player){
  player.estateWater??={remaining:waterDuration,discarding:false};
}
export function sipEstateWater(player,dt){
  const vase=player.estateWater;
  if(!vase)return;
  vase.remaining=Math.max(0,vase.remaining-dt*(vase.discarding?waterDuration/.6:1));
  if(vase.discarding&&vase.remaining===0)delete player.estateWater;
}
export function interactWithEstateStaff(player,chair){
  const behindDesk=chair.axis==='x'?player.z>desk.z+desk.d:player.x<sideDesk.x;
  if(!behindDesk)return null;
  if(player.estateWater){
    delete player.estateWater;
    return 'OK... I WILL THROW IT AWAY FOR YOU.';
  }
  const now=performance.now();
  const previous=chair.spin;
  chair.spin={start:now,from:chairAngle(chair,now),to:(previous?.to??0)+2*Math.PI};
  return previous?"IT'S NOT FUNNY.":"DON'T DO THAT, PLEASE.";
}

function chairAngle(chair,now){
  if(!chair.spin)return 0;
  const {start,from,to}=chair.spin;
  const progress=Math.min(1,(now-start)/400);
  return to-(to-from)*(1-progress)**2;
}
const obstacles=[floorBounds(sideDesk.x,sideDesk.z,sideDesk.w,sideDesk.d),
  floorBounds(desk.x,desk.z,desk.w,desk.d),
  floorBounds(cooler.x-.29,cooler.z-.295,.58,.59),floorBounds(bin.x-.21,bin.z-.21,.42,.42)];
function officeChairs(venue){
  return venue.estateChairs??=[
    {...sideClerk,axis:'z',min:sideDesk.z+.45,max:sideDesk.z+sideDesk.d-.45,
      bounds:floorBounds(seatX-.34,seatZ-.3,.62,.6)},
    {...clerk,axis:'x',min:desk.x+.95,max:desk.x+desk.w-.45,
      bounds:floorBounds(clerk.x-.32,clerk.z-.33,.64,.65)}
  ];
}
export function estateCustomerChairs(venue){
  return venue.estateCustomerChairs??=[
    {x:sideDesk.x+sideDesk.w+.5,z:sideDesk.z+.37,angle:-Math.PI/2,radius:.36},
    {x:desk.x+desk.w-.35,z:desk.z-.5,angle:0,radius:.36}
  ];
}
const point=new Vector2();
function estateClear(x,z,radius,venue,riding){
  point.set(x,z);
  return x>=radius&&x<=width-radius&&z>=radius&&z<=depth-radius&&
    obstacles.every(rect=>rect.distanceToPoint(point)>radius)&&
    estateCustomerChairs(venue).every(chair=>chair===riding||Math.hypot(chair.x-x,chair.z-z)>radius+chair.radius);
}
export function standFromEstateChair(player,venue){
  for(let i=0;i<16;i++){
    const angle=player.angle+i*Math.PI/8;
    const x=player.x+.62*Math.sin(angle),z=player.z+.62*Math.cos(angle);
    if(estateClear(x,z,.21,venue)&&officeChairs(venue).every(chair=>chair.bounds.distanceToPoint(point)>.21))return {x,z};
  }
  return null;
}
export function moveInEstateOffice(actor,dx,dz,venue,onClerkBump,riding=null,canPush=false){
  const chairs=officeChairs(venue);
  function clear(x,z){
    const radius=riding?riding.radius:.21;
    const pushed=canPush&&!riding&&estateCustomerChairs(venue).find(chair=>
      Math.hypot(chair.x-x,chair.z-z)<=radius+chair.radius);
    if(!estateClear(x,z,radius,venue,riding||pushed))return false;
    if(pushed){
      if(chairs.some(chair=>chair.bounds.distanceToPoint(point)<=radius))return false;
      const nextX=pushed.x+(x-actor.x),nextZ=pushed.z+(z-actor.z);
      if(!estateClear(nextX,nextZ,pushed.radius,venue,pushed)||
        chairs.some(chair=>chair.bounds.distanceToPoint(point)<=pushed.radius))return false;
      pushed.x=nextX;pushed.z=nextZ;
      return true;
    }
    for(const chair of chairs){
      if(chair.bounds.distanceToPoint(point)>radius)continue;
      onClerkBump?.();
      const axis=chair.axis,delta=axis==='z'?z-actor.z:x-actor.x;
      const next=chair[axis]+delta;
      if(delta*(chair[axis]-actor[axis])>0&&next>=chair.min&&next<=chair.max){
        chair[axis]=next;
        const boundsAxis=axis==='z'?'y':'x';
        chair.bounds.min[boundsAxis]+=delta;
        chair.bounds.max[boundsAxis]+=delta;
        return true;
      }
      return false;
    }
    return true;
  }
  stepHotelMovement(dx,dz,.12,(x,z)=>{
    if(x&&clear(actor.x+x,actor.z))actor.x+=x;
    if(z&&clear(actor.x,actor.z+z))actor.z+=z;
  });
  if(riding){riding.x=actor.x;riding.z=actor.z;riding.angle=actor.angle;}
}

// Both listing illustrations use the muted colours of printed property brochures.
function listing(face,left,bottom,width,height,front,flat){
  // Layer the coloured polygons in print order, facing into the room.
  let z=front;
  function poly(points,color){
    z-=.00035;
    face(points.map(([u,v])=>({x:left+width*u/240,y:bottom+height*(1-v/144),z})),color);
  }
  function rect(x,y,w,h,color){poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],color);}
  if(flat){
    rect(0,0,240,144,'#e3dacc');rect(0,99,240,45,'#ad8e75');
    rect(12,9,105,80,'#526775');rect(16,13,97,71,'#202644');
    for(let i=0;i<7;i++){
      const y=38+i*13%28;
      rect(16+i*14,y,13,84-y,'#353d55');
      for(let row=y+4;row<80;row+=7)rect(19+i*14,row,6,2,'#efbf78');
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
    rect(0,0,240,144,'#202644');rect(0,88,240,56,'#35473f');
    for(const [x,y] of [[23,23],[69,12],[133,19],[208,14]])rect(x,y,2,2,'#d4dbef');
    for(const [x,y,r] of [[26,69,24],[209,63,29],[198,78,17]]){
      rect(x-3,y,6,42,'#443b40');poly(Array.from({length:24},(_,i)=>[x+r*Math.cos(i*Math.PI/12),y+r*Math.sin(i*Math.PI/12)]),'#283b39');
    }
    rect(52,61,134,48,'#837582');rect(151,30,11,29,'#514455');
    poly([[42,63],[77,31],[161,31],[195,63]],'#353144');
    poly([[92,65],[118,39],[144,65]],'#ab99a1');
    for(const x of [62,149]){
      rect(x,71,25,22,'#5c515e');rect(x+2,73,21,18,'#ffcf81');
      rect(x+12,72,2,20,'#67575c');rect(x,82,25,2,'#67575c');
    }
    rect(109,72,19,37,'#37434c');rect(122,90,2,2,'#dfc98e');
    poly([[108,109],[130,109],[153,144],[92,144]],'#746c78');
    for(const x of [49,70,153,173])rect(x,98,18,10,'#293f39');
  }
}

function drawWorkstation(box,face,rod,x,z){
  const beige='#cec5ae',shadow='#958d7c',keys='#e0d8c4',dark='#423f39';
  // The drive bays face the seated agent.
  box(x,0,z+.02,.26,.62,.47,beige);
  for(const y of [.43,.52]){
    box(x+.025,y,z+.489,.21,.065,.008,shadow);
    box(x+.055,y+.027,z+.496,.16,.01,.004,dark);
  }
  box(x+.171,.32,z+.488,.055,.043,.012,dark);
  box(x+.129,.34,z+.488,.018,.012,.014,'#8ac65f');
  for(let row=0;row<5;row++)box(x+.04,.09+row*.028,z+.487,.18,.009,.008,shadow);

  // Deep CRT cabinet, pedestal and inset glass, facing the agent.
  box(x+.41,.83,z+.17,.38,.065,.31,shadow);
  box(x+.37,.895,z+.025,.46,.36,.36,beige);
  box(x+.28,.895,z+.32,.64,.49,.15,beige);
  box(x+.315,.953,z+.469,.57,.40,.008,dark);
  box(x+.845,.919,z+.471,.018,.011,.008,'#a4da71');

  const screen=document.createElement('canvas');
  screen.width=384;screen.height=288;
  const g=screen.getContext('2d');
  g.font='bold 16px monospace';g.textBaseline='top';
  g.fillStyle='#111c45';g.fillRect(0,0,384,288);
  function line(row,label,ink,background){
    if(background){g.fillStyle=background;g.fillRect(0,row*24,384,24);}
    g.fillStyle=ink;g.fillText(label,6,row*24+4);
  }
  line(0,'HOMES 4 ALL   |   SALES.WKS','#fff7c0','#245397');
  line(1,'D7: @SUM(D2..D6)','#8bf2eb');
  line(2,'      A            B      C      D','#12213d','#8fb6b5');
  line(3,' 1  PROPERTY      BEDS   ASK    FEE','#f5dc75');
  const rows=['ASH TERRACE    2   68000  1360','RIVER FLAT     1   45000   900',
    'PARK VILLA     4  128000  2560','MILL ROW       3   82000  1640','HILL COTTAGE   2   76000  1520'];
  rows.forEach((row,i)=>line(4+i,' '+(i+2)+'  '+row,'#e2eafa'));
  line(9,' 7  TOTAL FEES','#f5dc75');
  g.fillStyle='#98dcaa';g.fillRect(298,216,68,24);
  g.fillStyle='#102549';g.fillText('7980',311,220);
  line(11,'F1 HELP     F2 EDIT     F9 CALC','#fff7c0','#245397');
  const glass=z+.479;
  face([[.87,1.34,0,0],[.33,1.34,384,0],[.33,.966,384,288],[.87,.966,0,288]]
    .map(([dx,y,u,v])=>({x:x+dx,y,z:glass,u,v})),dark,screen);

  box(x+.22,.83,z+.54,.73,.035,.27,beige);
  for(let row=0;row<5;row++){
    for(let col=0;col<15;col++){
      if(row===4&&col>=3&&col<=8)continue;
      box(x+.237+col*.039,.865,z+.56+row*.047,.034,.016,.036,keys);
    }
    for(let col=0;col<3;col++)box(x+.84+col*.033,.865,z+.56+row*.047,.028,.016,.036,keys);
  }
  box(x+.354,.865,z+.748,.229,.016,.036,keys);
  const padWidth=.32,padDepth=.30,radius=.025;
  const left=x+.06-padWidth/2,front=z+.53;
  const padTop=[];
  for(const [cx,cz,start] of [
    [padWidth-radius,radius,-Math.PI/2],[padWidth-radius,padDepth-radius,0],
    [radius,padDepth-radius,Math.PI/2],[radius,radius,Math.PI]
  ]){
    for(let step=0;step<=4;step++){
      const angle=start+step*Math.PI/8;
      padTop.push({x:left+cx+radius*Math.cos(angle),y:.839,z:front+cz+radius*Math.sin(angle)});
    }
  }
  face([...padTop].reverse(),'#354f69');
  for(let i=0;i<padTop.length;i++){
    const a=padTop[i],b=padTop[(i+1)%padTop.length];
    face([a,b,{...b,y:.83},{...a,y:.83}],'#354f69');
  }
  box(x+.009,.839,z+.60,.102,.039,.16,beige);
  for(const dx of [.014,.061])box(x+dx,.878,z+.608,.041,.01,.064,keys);
  // Run over the low-Z edge facing the exit, then loop behind the tower.
  function drawCable(points,radius){
    const path=points.map(([dx,y,dz])=>({x:x+dx,y,z:z+dz}));
    for(let i=1;i<path.length;i++)rod(path[i-1],path[i],radius,dark);
  }
  drawCable([[.06,.856,.60],[.065,.845,.55],[.076,.844,.53],
    [.09,.836,.49],[.13,.836,.32],[.12,.836,.15],[.09,.836,.015],
    [.088,.832,-.006],[.087,.818,-.015],[.082,.73,-.018],
    [.12,.55,-.038],[.15,.36,-.04],[.165,.31,-.024],[.17,.35,0]],.005);
  box(x+.155,.338,z-.005,.03,.025,.026,shadow);
  box(x+.52,.955,z-.006,.052,.03,.032,shadow);
  box(x+.054,.414,z-.008,.052,.03,.03,shadow);
  drawCable([[.546,.97,-.006],[.54,.956,-.04],[.51,.88,-.06],
    [.45,.73,-.075],[.31,.53,-.09],[.19,.41,-.08],
    [.115,.386,-.057],[.08,.407,-.034],[.08,.429,-.008]],.007);
}

function drawHeels(box,face){
  for(const [dx,dz] of [[.31,-.02],[.46,.025]]){
    const x=clerk.x+dx,z=clerk.z-.51+dz,leather='#593642';
    // Sections from toe to heel. The sole rises over the arch.
    const sections=[[-.05,.025,.003,.022],[.012,.052,.003,.052],
      [.09,.045,.027,.055],[.155,.036,.084,.103],[.19,.035,.084,.139]];
    for(let i=1;i<sections.length;i++){
      const ring=([offset,w,low,high])=>[[-w,low],[w,low],[w,high],[-w,high]]
        .map(([a,y])=>({x:x+a,y,z:z+offset}));
      const a=ring(sections[i-1]),b=ring(sections[i]);
      if(i===1)face(a,leather);
      for(let j=0;j<4;j++){
        const k=(j+1)%4;
        face([a[j],b[j],b[k],a[k]],j===2&&i>=3?'#30272c':leather);
      }
      if(i===sections.length-1)face(b,leather);
    }
    box(x-.011,0,z+.16,.022,.086,.023,'#392b33');
  }
}

function drawEstateDoor({box,face},door){
  const entry=door===estateExit,wallZ=entry?door.z-.1:door.z;
  const left=door.x-door.halfWidth,right=door.x+door.halfWidth;
  if(entry){
    const top=pane.y+pane.h,end=pane.x+pane.w;
    for(const [x,y,w,h] of [[left,0,pane.x-left,door.height],[end,0,right-end,door.height],
      [pane.x,0,pane.w,pane.y],[pane.x,top,pane.w,door.height-top]]){
      box(x,y,wallZ,w,h,.1,'#a5b5b4');
    }
    for(const y of [.91,1.35])box(door.x+.375,y,door.z+.014,.045,.04,.095,'#636f70');
    box(door.x+.37,.86,door.z+.104,.055,.58,.035,'#39494c');
  }else{
    box(left,0,wallZ,right-left,door.height,.1,'#ac9076');
    const z=door.z-.002;
    for(const panel of pubRearDoorPanels(door,['STAFF','ONLY'])){
      // Copy the pub plaque and its letters onto the shorter office door.
      const {x,w,h,color}=panel;
      if(color!=='#24232b'&&color!=='#eee0bb')continue;
      const y=panel.y-2.065+1.4;
      face([{x,y,z},{x:x+w,y,z},{x:x+w,y:y+h,z},{x,y:y+h,z}],color);
    }
    box(door.x+.33,.96,door.z-.08,.12,.035,.08,'#525e60');
  }
}

function drawOffice({box,face}){
  box(0,-.1,0,width,.1,depth,'#8e9291');
  box(0,3.05,0,width,.08,depth,'#eeeae3');
  for(const x of [-.1,width]){
    box(x,0,0,.1,3.05,depth,'#c2c5bd');
    box(x<0?0:width-skirtingDepth,0,0,skirtingDepth,.12,depth,'#74807e');
  }
  for(const door of [estateExit,estateBackDoor]){
    const entry=door===estateExit,wallZ=entry?door.z-.1:door.z;
    const left=door.x-door.halfWidth,right=door.x+door.halfWidth;
    for(const [x,w] of [[0,left],[right,width-right]]){
      if(entry&&x===0){
        const {x:start,y,w:opening,h,trim,color}=displayPane;
        const end=start+opening,top=y+h;
        for(const [sx,sy,sw,sh] of [[0,0,start,3.05],[end,0,left-end,3.05],
          [start,0,opening,y],[start,top,opening,3.05-top]]){
          box(sx,sy,wallZ,sw,sh,.1,'#d9d7cc');
        }
        for(const sx of [start-trim,end])box(sx,y,0,trim,h,.045,color);
        box(start-trim,top,0,opening+2*trim,trim,.045,color);
        box(start-trim,y-trim,0,opening+2*trim,trim,.085,color);
      }else box(x,0,wallZ,w,3.05,.1,'#d9d7cc');
      const start=Math.max(.012,x),end=Math.min(width-.012,x+w);
      box(start,0,entry?door.z:door.z-.012,end-start,.12,.012,'#798582');
    }
    box(left,door.height,wallZ,right-left,3.05-door.height,.1,'#d9d7cc');
  }
  for(const x of [2,5.6])box(x,3.01,2,.4,.04,2.5,'#fff8dc');
  for(const [x,flat] of [[.65,false],[3.58,true]]){
    const y=1.49,w=2.32,h=1.39,z=depth-.08,p=.045;
    box(x-p,y-p,z,w+2*p,h+2*p,.08,'#586466');
    listing(face,x,y,w,h,z,flat);
  }
  const {x,z,w,d}=desk;
  box(x,.74,z,w,.09,d,'#a38a70','#bfaa90');
  for(const leg of [x+.07,x+w-.13])box(leg,0,z+.07,.07,.74,d-.14,'#666e70');
  drawHeels(box,face);
  box(x+1.6,.833,z+.22,.33,.023,.26,'#eee9dc');

  const side=sideDesk;
  box(side.x,.74,side.z,side.w,.09,side.d,'#a38a70','#bfaa90');
  for(const end of [.07,side.d-.13])box(side.x+.07,0,side.z+end,side.w-.14,.74,.06,'#666e70');
}

function drawDispenser({box,cylinder}){
  box(cooler.x-.29,0,cooler.z-.295,.58,.9,.59,'#d6dbd5');
  box(cooler.x-.302,.47,cooler.z-.22,.012,.29,.44,'#677d80');
  for(const [tz,color] of [[-.135,'#718fa9'],[.075,'#bf796b']])box(cooler.x-.362,.69,cooler.z+tz,.06,.07,.07,color);
  cylinder(cooler.x,.9,cooler.z-.005,.13,.11,'#819fa8');
  cylinder(cooler.x,1.01,cooler.z-.005,.235,.4,'#92b9c6','#b4d0d3');
  cylinder(cooler.x,1.41,cooler.z-.005,.23,.04,'#b4d0d3','#b4d0d3',.19);
}

function drawBin({cylinder}){
  cylinder(bin.x,0,bin.z,.17,.43,'#687271','#818b86',.21);
  cylinder(bin.x,.431,bin.z,.18,.004,'#353e40');
}

function casterBase({rod,cylinder,face},x,z){
  cylinder(x,.115,z,.043,.325,'#666c6c');
  for(let i=0;i<5;i++){
    const angle=i*2*Math.PI/5,dx=Math.cos(angle),dz=Math.sin(angle);
    const cx=x+.25*dx,cz=z+.25*dz;
    rod({x,y:.15,z},{x:cx,y:.095,z:cz},.023,'#555d60');
    cylinder(cx,.045,cz,.017,.066,'#787c7a');
    const cap=offset=>Array.from({length:12},(_,j)=>{
      const t=j*Math.PI/6,r=.045*Math.cos(t);
      return {x:cx+dx*r-dz*offset,y:.045+.045*Math.sin(t),z:cz+dz*r+dx*offset};
    });
    const left=cap(-.024),right=cap(.024);
    face(left,'#383c40');face(right,'#383c40');
    for(let j=0;j<12;j++){
      const k=(j+1)%12;
      face([left[j],left[k],right[k],right[j]],'#292c30');
    }
  }
}

function drawMainChair(parts,occupied=true){
  const {box}=parts;
  // Seated agent, facing the entrance with her hands resting on the worktop.
  function agentBox(x,y,z,w,h,d,color){box(clerk.x+x,y,clerk.z+z,w,h,d,color);}
  casterBase(parts,clerk.x,clerk.z);
  agentBox(-0.29,.44,-0.28,.58,.09,.51,'#4e6065');agentBox(-0.28,.49,0.18,.56,.67,.085,'#4e6065');
  if(!occupied)return;
  // One continuous skirt drapes over her lap and down across both knees.
  agentBox(-.23,.52,-.42,.46,.12,.51,'#514557');
  agentBox(-.235,.405,-.43,.47,.13,.125,'#514557');
  const tights='#84656a';
  for(const lx of [-.16,.06]){
    agentBox(lx,.055,-.408,.10,.36,.105,tights);
    agentBox(lx-.004,0,-.505,.108,.066,.20,tights);
  }
  agentBox(-0.23,.59,-0.15,.46,.55,.23,'#594f63');agentBox(-0.055,.91,-0.165,.12,.23,.025,'#f0e8da');
  for(const ax of [-.31,.19]){
    agentBox(ax,.82,-0.17,.12,.28,.19,'#594f63');agentBox(ax,.83,-0.4,.12,.12,.28,'#594f63');
    agentBox(ax,.84,-0.49,.11,.08,.12,'#bb8a70');
  }
  agentBox(-0.135,1.14,-0.16,.27,.32,.23,'#bb8a70');
  agentBox(-0.155,1.39,-0.17,.31,.095,.27,'#4b3834');
  agentBox(-0.16,1.17,0.02,.32,.25,.09,'#4b3834');
  for(const ex of [-.084,.048])agentBox(ex,1.31,-0.166,.027,.024,.01,'#3f3436');
}

function drawSideChair(parts,occupied=true){
  const {box}=parts;
  casterBase(parts,seatX,seatZ);
  box(seatX-.26,.44,seatZ-.30,.54,.09,.60,'#4e6065');
  box(seatX-.34,.49,seatZ-.29,.08,.66,.58,'#4e6065');
  if(!occupied)return;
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
}

export function createEstateOffice({streetScene}={}){
  const heldScene=new Scene();
  const plastic=new MeshBasicMaterial({color:0xe6f4f6,transparent:true,opacity:.36,depthWrite:false,side:DoubleSide});
  const vessel=new Mesh(new CylinderGeometry(.081,.055,.19,18,1,true),plastic);
  const water=new Mesh(new CylinderGeometry(.079,.053,.18,18),new MeshBasicMaterial({color:0x8ccde0}));
  vessel.add(water);
  vessel.rotation.set(.24,0,-.08);
  heldScene.add(vessel);
  const picker=new Raycaster();
  const aim=new Vector2();
  const pickable=[];
  const office=createThreeInteriorScene({name:'estate',viewport:CLOSE_WALL_VIEW,actorsFor:()=>[],
    drawRoom:withRoundPrimitives(drawOffice),
    createExtras({scene,room,builder,material,artwork}){
      const street=createStorefrontStreet(scene,storefront,{streetScene});
      const paneGeometry=new PlaneGeometry(1,1);
      const paneMaterial=new MeshBasicMaterial({
        color:'#9cb6b1',transparent:true,opacity:.27,side:DoubleSide,depthWrite:false
      });
      for(const opening of storefront.panes){
        const glass=new Mesh(paneGeometry,paneMaterial);
        glass.scale.set(opening.w,opening.h,1);
        glass.position.set(opening.x+opening.w/2,opening.y+opening.h/2,-opening.z);
        if(opening===pane)glass.userData.target={type:'exit',reach:3};
        scene.add(glass);pickable.push(glass);
      }
      // Untagged room geometry occludes the interactive meshes behind it.
      pickable.push(room);
      const station=new Group();
      const stationGeometry=builder.build(withRoundPrimitives(({box,face,rod})=>drawWorkstation(box,face,rod,0,0)),{
        onTexture(vertices,color,image){station.add(artwork.mesh(vertices,image));}
      });
      station.add(new Mesh(stationGeometry,material));
      for(const placement of stations){
        const group=station.clone();
        group.position.copy(placement.position);
        group.quaternion.copy(placement.quaternion);
        for(const mesh of group.children)mesh.userData.target={type:'computer',reach:1.9};
        pickable.push(...group.children);
        scene.add(group);
      }
      const fixtures=[
        ['bin',drawBin,2],['dispenser',drawDispenser,1.9],
        ['exit',parts=>drawEstateDoor(parts,estateExit),3],
        ['back-door',parts=>drawEstateDoor(parts,estateBackDoor),2]
      ].map(([type,draw,reach])=>{
        const mesh=new Mesh(builder.build(withRoundPrimitives(draw)),material);
        mesh.userData.target={type,reach};
        scene.add(mesh);pickable.push(mesh);
        return mesh;
      });
      const models=[[drawSideChair,sideClerk],[drawMainChair,clerk]];
      const meshes=[...models,...models].map(([draw,origin],i)=>{
        const geometry=builder.build(withRoundPrimitives(parts=>draw(parts,i<2)));
        geometry.translate(-origin.x,0,origin.z);
        const mesh=new Mesh(geometry,material);
        mesh.userData.target={type:i<2?'staff':'chair',reach:2};
        scene.add(mesh);pickable.push(mesh);
        return mesh;
      });
      return {
        prepare(renderer,frame){
          captureEstateCard(renderer,meshes[0],'jay');
          captureEstateCard(renderer,meshes[1],'janet');
          street.prepare(renderer,frame);
        },
        update(frame){
          street.update(frame);
          const {currentVenue,player}=frame;
          if(player.estateWater){
            const level=Math.ceil(5*player.estateWater.remaining/waterDuration)/5;
            water.visible=level>0;
            water.scale.set(.67+.33*level,level,.67+.33*level);
            water.position.y=-.09+.09*level;
            vessel.position.set(player.iceCream||player.fries?-.43:.43,-.405,0);
          }
          const staff=officeChairs(currentVenue),customers=estateCustomerChairs(currentVenue),now=performance.now();
          meshes.forEach((mesh,i)=>{
            const chair=i<2?staff[i]:customers[i-2];
            mesh.userData.target.chair=chair;
            mesh.position.set(chair.x,0,-chair.z);
            mesh.rotation.y=i<2?chairAngle(chair,now):(i===2?Math.PI/2:Math.PI)-chair.angle;
          });
        },
        dispose(){
          street.dispose();paneGeometry.dispose();paneMaterial.dispose();
          stationGeometry.dispose();
          for(const mesh of [...meshes,...fixtures])mesh.geometry.dispose();
          water.geometry.dispose();water.material.dispose();
          vessel.geometry.dispose();plastic.dispose();heldScene.clear();
        }
      };
    }
  });
  function target(){
    picker.setFromCamera(aim,office.camera);
    picker.far=3;
    const hit=picker.intersectObjects(pickable,false)[0];
    const selected=hit?.object.userData.target;
    return selected&&hit.distance<=selected.reach?selected:null;
  }
  return {...office,heldScene,target};
}
