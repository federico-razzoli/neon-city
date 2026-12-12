// SPDX-License-Identifier: AGPL-3.0-only
import {CLERK_SIDE_REPLY,facingClerkBehindDesk} from './clerk-interaction.js';
import {Till,TILL_REPLY} from './three-till.js';
import {createCatState} from './vendor/three-cats/cat.js';
import {PUB} from './pub-interior.js?v=bar-taps-1';
import {doorwayTarget,roundCounterTarget,tillTarget} from './three-floor-targets.js';

export const blueNoteDoor={x:7.775,z:0,w:1.55};
export const blueNoteSpawn={x:blueNoteDoor.x,z:1.2,angle:0,blueLevel:0};
export const blueNoteBins=[3.4,6.9].flatMap(z=>[
  {x:2.7,z,w:4.25,d:1.35},{x:9.05,z,w:4.25,d:1.35}
]);
export const checkoutScale=PUB.bar.height/1.13;
export function modelAt({box,face,cylinder,rod},x,y,z,scale){
  const point=p=>({...p,x:x+p.x*scale,y:y+p.y*scale,z:z+p.z*scale});
  return {
    box:(dx,dy,dz,w,h,d,...colors)=>box(x+dx*scale,y+dy*scale,z+dz*scale,w*scale,h*scale,d*scale,...colors),
    face:(vertices,...args)=>face(vertices.map(point),...args),
    cylinder:(dx,dy,dz,r,h,color,top=color,rTop=r)=>cylinder(x+dx*scale,y+dy*scale,z+dz*scale,r*scale,h*scale,color,top,rTop*scale),
    rod:(a,b,r,color)=>rod(point(a),point(b),r*scale,color)
  };
}
const roomDepth=14,counterRear=roomDepth-1.475,counterDepth=1;
export const counterOverhang=.05,stairWallThickness=.10;
export const counter={x:0,z:counterRear-counterDepth-counterOverhang,w:6.4,d:counterDepth};
export const clerk={x:3.55,z:counter.z+1.5,radius:PUB.bartender.radius};
export const records={x:counter.x+counter.w-.60,z:counter.z+.495,radius:.35*checkoutScale};
export const till=new Till(counter.x+.74,counter.z+.425);
const tillBounds=till.floorBounds();
export function blueNoteReply(player){
  if(player.blueLevel===2){
    if(roundCounterTarget(player,shopCat,shopCat.radius+2,shopCat.radius+.12))return catState.pet()?'PURR PURR':null;
    if(tillTarget(player,instrumentTillBounds,instrumentTill.radius+2))return TILL_REPLY;
    if(facingClerkBehindDesk(player,instrumentDesk,instrumentClerk))return CLERK_SIDE_REPLY;
    return null;
  }
  if(player.blueLevel===4&&tillTarget(player,computerTillBounds,computerTill.radius+2))return TILL_REPLY;
  if(player.blueLevel===4&&facingClerkBehindDesk(player,computerDesk,computerClerk))return CLERK_SIDE_REPLY;
  if(player.blueLevel)return null;
  if(roundCounterTarget(player,records,records.radius+2,records.radius+.12))return 'SOME INDIE MUSIC.';
  if(tillTarget(player,tillBounds,till.radius+2))return TILL_REPLY;
  if(facingClerkBehindDesk(player,counter,clerk))return CLERK_SIDE_REPLY;
  return null;
}
export const blueNoteStairs=[
  {x:9.9,z:9.89,w:6.1,d:1.845,direction:1,label:'1ST FLOOR'},
  {x:9.9,z:11.855,w:6.1,d:2.145,direction:-1}
];
export const wallRecordRacks=[
  {x:0,z:0,w:.78,d:counter.z-counterOverhang},
  {x:15.22,z:0,w:.78,d:blueNoteStairs[0].z-stairWallThickness}
];
const [upper,lower]=blueNoteStairs;
export const stairRun=.29*17,flightDrop=.18*17,basementFloor=-2*flightDrop;
export const computerFloor=2*flightDrop;
export const fakeDoor={x:upper.x,z:(upper.z+lower.z)/2,w:1.18,h:2.65,depth:.065,
  closedAngle:-Math.PI/2,openAngle:-Math.PI/2-95*Math.PI/180,
  get hingeX(){return this.x-.06;},get hingeZ(){return this.z+this.w/2;}};
export function fakeDoorTargetAngle(venue){
  return venue?.fakeDoorOpen?(venue.fakeDoorTarget??fakeDoor.openAngle):fakeDoor.closedAngle;
}
function fakeDoorAngle(venue){
  return venue?.fakeDoorAngle??fakeDoorTargetAngle(venue);
}
function doorClearance(x,z,venue,angle=fakeDoorAngle(venue)){
  const dx=x-fakeDoor.hingeX,dz=z-fakeDoor.hingeZ;
  const c=Math.cos(angle),s=Math.sin(angle);
  const along=Math.abs(dx*c+dz*s-fakeDoor.w/2)-fakeDoor.w/2;
  const across=Math.abs(dz*c-dx*s)-fakeDoor.depth/2;
  return Math.hypot(Math.max(0,along),Math.max(0,across))+Math.min(0,Math.max(along,across));
}
export function facingFakeDoor(player,venue,spatial){
  if(player.blueLevel!==4||player.x>=fakeDoor.x)return false;
  if(spatial)return spatial.facesDoor(player);
  const angle=fakeDoorAngle(venue);
  const c=Math.cos(angle),s=Math.sin(angle);
  const dx=player.x-fakeDoor.hingeX,dz=player.z-fakeDoor.hingeZ;
  // Clip the interaction ray against the leaf in its rotating local coordinates.
  const relative=player.angle+angle;
  let near=0,far=2;
  for(const [origin,direction,min,max] of [
    [dx*c+dz*s,Math.sin(relative),0,fakeDoor.w],
    [-dx*s+dz*c,Math.cos(relative),-fakeDoor.depth/2,fakeDoor.depth/2]
  ]){
    if(Math.abs(direction)<1e-8){
      if(origin<min||origin>max)return false;
    }else{
      const a=(min-origin)/direction,b=(max-origin)/direction;
      near=Math.max(near,Math.min(a,b));
      far=Math.min(far,Math.max(a,b));
    }
  }
  return near<=far;
}
export const computerDesk={x:0,z:counterRear-counterDepth,w:5.5,d:counterDepth};
export const computerTill=new Till(computerDesk.x+.88,computerDesk.z+.435);
const computerTillBounds=computerTill.floorBounds();
export const computerClerk={x:3.3,z:computerDesk.z+1.5,radius:PUB.bartender.radius};
export const computerDisplays=[
  {x:0,z:0,w:computerDesk.d,d:computerDesk.z},
  {x:16-computerDesk.d,z:0,w:computerDesk.d,d:upper.z-stairWallThickness}
];
export const gameBins=[{x:3.2,z:3.5,w:3.4,d:1.25},{x:8.7,z:3.5,w:3.4,d:1.25},
  {x:5.9,z:7,w:3.4,d:1.25}];
export const blueNoteToiletDoor={x:lower.x,z:lower.z+lower.d/2,halfWidth:.6,icon:'unisex'};
export function facingBlueNoteToilet(player){
  const door=blueNoteToiletDoor;
  if(player.blueLevel!==2||player.x>=door.x)return false;
  const view={x:player.z,z:player.x,angle:Math.PI/2-player.angle};
  return doorwayTarget(view,{x:door.z,z:door.x},door.halfWidth,2);
}
export const instrumentDesk={x:0,z:counterRear-counterDepth-counterOverhang,w:7,d:counterDepth};
export const instrumentClerk={x:4,z:instrumentDesk.z+1.5,radius:PUB.bartender.radius};
export const instrumentTill=new Till(instrumentDesk.x+.74,instrumentDesk.z+.475);
const instrumentTillBounds=instrumentTill.floorBounds();
export const shopCat={x:instrumentDesk.x+instrumentDesk.w-.48,z:instrumentDesk.z+.45,radius:.38};
export const catState=createCatState();
export const keyboardTables=[3,8].map(x=>({x,z:4,w:2.7,d:.85}));
export const pedalCase={x:upper.x+.45,z:upper.z-stairWallThickness-.52,w:4.55,d:.52,h:2.12};
export const amplifiers=[
  {z:.65,w:.26,d:.52,h:.41,style:'mini'},
  {z:1.38,w:.42,d:.76,h:.62,style:'compact'},
  {z:2.34,w:.52,d:1.04,h:.82,style:'brown'},
  {z:3.58,w:.42,d:.76,h:.62,style:'compact'},
  {z:4.54,w:.52,d:1.04,h:.82,style:'brown'},
  {z:5.78,w:.72,d:1.22,h:1.48,style:'bass'},
  {z:7.20,w:.75,d:1.04,h:2.08,style:'tower'},
  {z:8.44,w:.72,d:1.22,h:1.48,style:'bass'}
].map(amp=>({...amp,x:16-amp.w}));
const staffFootprint=at=>({clerk:true,x:at.x-.35,z:at.z-.25,w:.7,d:.5});
const groundFixtures=[...blueNoteBins,...wallRecordRacks,counter,
  {x:upper.x,z:upper.z+upper.d,w:upper.w,d:lower.z-upper.z-upper.d},staffFootprint(clerk)];
const basementFixtures=[pedalCase,instrumentDesk,staffFootprint(instrumentClerk),...keyboardTables,...amplifiers,
  {x:0,z:0,w:16,d:.45}];
const computerFixtures=[...computerDisplays,...gameBins,computerDesk,staffFootprint(computerClerk)];
export const blueNoteMovement={
  width:16,depth:roomDepth,radius:.28,
  fixtures:{0:groundFixtures,2:basementFixtures,4:computerFixtures}
};
const {width,depth,radius}=blueNoteMovement;
const floorSpatial={
  doorClearance,
  onFloor(x,z){return x>=radius&&x<=width-radius&&z>=radius&&z<=depth-radius;},
  hitsFixture(x,z,level,onClerkBump){
    for(const r of blueNoteMovement.fixtures[level]??groundFixtures){
      if(x>r.x-radius&&x<r.x+r.w+radius&&z>r.z-radius&&z<r.z+r.d+radius){
        if(r.clerk)onClerkBump?.();
        return true;
      }
    }
    return false;
  }
};
// Levels 1 and 3 are the switchbacks below and above the ground floor.
export function blueNoteFloor(actor){
  if(actor.blueLevel===2)return basementFloor;
  if(actor.blueLevel===4)return computerFloor;
  if(actor.blueLevel!==1&&actor.blueLevel!==3)return 0;
  const progress=Math.max(0,Math.min(1,(actor.x-upper.x)/stairRun));
  if(actor.blueLevel===3)return actor.z>=lower.z?computerFloor-progress*flightDrop:progress*flightDrop;
  return actor.z>=lower.z?-progress*flightDrop:basementFloor+progress*flightDrop;
}
function pushDoor(actor,x,z,venue,spatial){
  const angle=fakeDoorAngle(venue),c=Math.cos(angle),s=Math.sin(angle);
  const side=(actor.z-fakeDoor.hingeZ)*c-(actor.x-fakeDoor.hingeX)*s;
  const across=(z-actor.z)*c-(x-actor.x)*s;
  if(side*across>=0)return false;
  const direction=Math.sign(across);
  const stop=direction<0?-1.5*Math.PI:-.5*Math.PI;
  // A quarter turn exposes the hinge end even for a push right beside the pivot.
  let low=0,high=Math.min(Math.abs(stop-angle),Math.PI/2);
  if(doorClearance(x,z,venue,angle+direction*high)<radius)return false;
  // Rotate only far enough for the player's collision circle to clear the leaf.
  for(let i=0;i<16;i++){
    const mid=(low+high)/2;
    if(doorClearance(x,z,venue,angle+direction*mid)<radius)low=mid;
    else high=mid;
  }
  venue.fakeDoorAngle=venue.fakeDoorTarget=angle+direction*high;
  spatial.setDoorAngle?.(venue.fakeDoorAngle);
  return true;
}
function moveBlueNoteAxis(actor,x,z,venue,spatial,canPush,onClerkBump){
  if(x===actor.x&&z===actor.z)return;
  if(!spatial.onFloor(x,z))return;
  let level=actor.blueLevel||0;
  const inUpper=z>=upper.z+radius&&z<=upper.z+upper.d-radius;
  const inLower=z>=lower.z+radius;
  if(level===1||level===3){
    if(x<upper.x)level=level===3?(inLower?4:0):(inLower?0:2);
    else if(z<upper.z+radius||(!inUpper&&!inLower&&x<upper.x+stairRun+radius))return;
  }else{
    if(spatial.hitsFixture(x,z,level,onClerkBump))return;
    if(x>=upper.x-radius&&z>=upper.z-radius){
      if(level===2&&!inUpper||level===4&&!inLower||level===0&&!inUpper&&!inLower)return;
      if(x>=upper.x){
        if(actor.x>=upper.x)return;
        level=level===4||level===0&&inUpper?3:1;
      }
    }
  }
  // Let the opening swing pass through actors until the leaf reaches its target.
  if(level===4&&(!venue?.fakeDoorOpen||fakeDoorAngle(venue)===fakeDoorTargetAngle(venue))){
    const clearance=spatial.doorClearance(x,z,venue);
    // A swinging leaf can reach a stationary player. Allow movement out of it.
    if(clearance<radius&&clearance<=spatial.doorClearance(actor.x,actor.z,venue)){
      if(!canPush||!venue?.fakeDoorOpen||!pushDoor(actor,x,z,venue,spatial))return;
    }
  }
  actor.x=x;actor.z=z;actor.blueLevel=level;
}
export function moveInBlueNote(actor,dx,dz,venue,spatial=floorSpatial,canPush=true,onClerkBump){
  moveBlueNoteAxis(actor,actor.x+dx,actor.z,venue,spatial,canPush,onClerkBump);
  moveBlueNoteAxis(actor,actor.x,actor.z+dz,venue,spatial,canPush,onClerkBump);
}
export const facingBlueNoteExit=player=>!player.blueLevel&&doorwayTarget(player,blueNoteDoor,blueNoteDoor.w/2-.12);
