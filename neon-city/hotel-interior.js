/*
Browser Games — standalone browser games, including Neon City.
Copyright (C) 2026 Federico Razzoli <federico.razzoli@vettabase.com>
SPDX-License-Identifier: AGPL-3.0-only

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as published by
the Free Software Foundation, version 3 of the License.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program (see LICENSE in the repository root).
If not, see <https://www.gnu.org/licenses/>.
*/

import {CLERK_SIDE_REPLY,crossesCounterFront,behindClerkDesk} from './clerk-interaction.js';
import {BoxGeometry,CylinderGeometry,DoubleSide,Mesh,MeshBasicMaterial,Raycaster,Vector2,Vector3} from './vendor/three/three.module.js';
import {doorwayTarget,nearestFloorTarget} from './three-floor-targets.js';
import {floorBounds,hotelPersonBlocks,stepHotelMovement} from './three-hotel-spatial.js';
import {COUNTER_DEPTH,HOTEL_RAIL_HEIGHT,CLERK_RADIUS} from './counter-dimensions.js';
import {LAMP,TAKEN} from './inventory.js';
import {register} from './register.js';
import {HOTEL_CORRIDOR,corridorWindowState} from './hotel-corridor.js';
import {businessmanRoute,robotRoute} from './hotel-guest-route.js';
import {facesEntrance} from './entrances.js';
import {drawCylinder,drawRod,drawCounterClerk as drawHotelReceptionist,NURSE_JOY,BLONDE_RECEPTIONIST} from './pub-interior.js?v=court-shoes-1';

// Interior coordinates are local: the street entrance is centred on the south
// wall. The staircase climbs the east wall to a landing; the receptionist
// stands behind a desk in the north-west corner, reached round its east end.
// Keep the back edge of the marble top at its original position.
const deskFront=13.25-COUNTER_DEPTH;
export const HOTEL={width:20,depth:16,height:7,
  door:{x:10,z:0,halfWidth:1.2},spawn:{x:10,z:1.8,angle:0},
  desk:{x:0,z:deskFront,w:8,d:COUNTER_DEPTH,height:HOTEL_RAIL_HEIGHT},
  receptionist:{x:3.6,z:14.4,radius:CLERK_RADIUS},keys:{x:1.2,z:15.7,w:5,d:.3},
  sofa:{x:.3,z:4.6,w:1,d:3.4},
  stairs:{x:16.4,z:3.5,w:3.6,steps:16,rise:.25,run:.5},
  landing:{x:16.4,z:11.5,w:3.6,d:4.5,y:4},
  lift:{x:12,z:16,halfWidth:1.05},liftButton:{x:13.53,z:16,halfWidth:.08},
  palms:[{x:.9,z:3.5,radius:.45},{x:.9,z:9,radius:.45}],
  lamp:{x:1.42,z:deskFront+.38,radius:.3},bell:{x:6,z:deskFront+.5,radius:.25},
  vase:{x:2.6,z:deskFront+.5,radius:.2},
  chandelier:{x:10,z:7}};
export const HOTEL_STAIR_DOOR={x:18.2,z:16,halfWidth:1.2};
export const facingHotelStairDoor=player=>hotelFloorHeight(player.x,player.z)===HOTEL.landing.y&&doorwayTarget(player,HOTEL_STAIR_DOOR,HOTEL_STAIR_DOOR.halfWidth);
export const RECEPTIONISTS=[NURSE_JOY,BLONDE_RECEPTIONIST];
export {drawHotelReceptionist};
// Lobby walls are lit up from their dark facade colours, as if by the chandelier.
const brighter=(color,factor)=>'#'+[1,3,5].map(i=>Math.min(255,Math.round(parseInt(color.slice(i,i+2),16)*factor)).toString(16).padStart(2,'0')).join('');
// The same red carpet runs up the stairs in every hotel.
export const STAIR_CARPET=['#6e2030','#7a2636'];

// Furniture the player cannot walk through, including the banister's newel post.
const lobbyBounds=floorBounds(0,0,HOTEL.width,HOTEL.depth).expandByScalar(-.3);
const lobbyStairs=HOTEL.stairs;
const lobbyFurniture=[HOTEL.desk,HOTEL.keys,HOTEL.sofa,{x:lobbyStairs.x-.1,z:lobbyStairs.z-.3,w:.28,d:.28}]
  .map(({x,z,w,d})=>floorBounds(x,z,w,d));

// Height of the floor underfoot: the stairs rise evenly from their bottom
// step to the landing, so the view climbs smoothly rather than step by step.
export function hotelFloorHeight(x,z){
  const {stairs:s,landing:l}=HOTEL;
  if(x<s.x||z<s.z)return 0;
  return Math.min(l.y,(z-s.z)*s.rise/s.run);
}
// Where a dropped item comes to rest: on the step underfoot, centred along
// it, and just above the carpets, rather than on the smooth ramp the view follows.
export function hotelDropSpot(player){
  const {stairs:s,landing:l}=HOTEL,lift=.015,{x,z}=player;
  if(x<s.x||z<s.z)return {x,z,ground:lift};
  if(z>=l.z)return {x,z,ground:l.y+lift};
  const i=Math.min(s.steps-1,Math.floor((z-s.z)/s.run));
  return {x,z:s.z+(i+.5)*s.run,ground:(i+1)*s.rise+lift};
}
// Ease the wall clearance outward as the player slides onto projecting trim.
export function hotelWallClearance(along,center,halfWidth,projection){
  const radius=.3;
  const beyond=Math.max(0,Math.abs(along-center)-halfWidth-radius);
  return radius+Math.max(0,projection-beyond);
}
// The stairs are entered from their bottom step only: the banister runs the
// length of their open side and round the landing, so nobody climbs over it.
// A robot walking out is in the way, as people are in the pub.
export function moveInHotel(player,dx,dz,walker,hotel={}){
  const radius=.3,{stairs:s}=HOTEL,point=new Vector2();
  let bumpedClerk=false;
  const clear=(x,z)=>{
    point.set(x,z);
    const end={x,z},clerk=hotelReceptionistPosition(hotel);
    if(lobbyFurniture.some(box=>box.distanceToPoint(point)<radius)||
      HOTEL.palms.some(p=>hotelPersonBlocks(player,end,p,p.radius+radius))||
      (z>s.z-.02&&Math.abs(x-s.x)<radius))return false;
    if(hotelPersonBlocks(player,end,clerk,HOTEL.receptionist.radius+radius)){
      bumpedClerk=true;
      return false;
    }
    return !hotelPersonBlocks(player,end,walker);
  };
  stepHotelMovement(dx,dz,.15,(stepX,stepZ)=>{
    const x=lobbyBounds.clampPoint(point.set(player.x+stepX,player.z),point).x;
    const limit=x=>HOTEL.depth-hotelWallClearance(x,HOTEL_STAIR_DOOR.x,1.3,.23);
    const slideZ=Math.min(player.z,limit(x));
    if(stepX&&clear(x,slideZ)){player.x=x;player.z=slideZ;}
    const nextZ=lobbyBounds.clampPoint(point.set(player.x,player.z+stepZ),point).y;
    const z=Math.min(nextZ,limit(player.x));
    if(stepZ&&clear(player.x,z))player.z=z;
  });
  return bumpedClerk;
}
// The street doors are the glazed pair in the middle of the hotel's
// street-facing facade, as drawn on its wall texture.
export function facingHotelDoor(player,buildings){
  return buildings.find(b=>{
    if(b.sign!=='HOTEL')return false;
    return facesEntrance(player,b,doorwayTarget);
  });
}
export const facingHotelExit=player=>player.z>HOTEL.door.z&&doorwayTarget(player,HOTEL.door,HOTEL.door.halfWidth);
export const HOTEL_PLANT_REPLY="IT'S JUST A PLANT.";
export const facingHotelPlant=player=>nearestFloorTarget(player,HOTEL.palms);
// The vase of roses on the reception desk, reached across the counter.
export const VASE_REPLY='A ROSE, IS A ROSE, IS A ROSE';
// One place to sit per sofa cushion; seated players face the hall.
export const sofaSeats=()=>[0,1,2].map(i=>({x:HOTEL.sofa.x+.62,z:HOTEL.sofa.z+.75+i*.95,radius:.3,angle:Math.PI/2}));
export const facingHotelSeat=player=>nearestFloorTarget(player,sofaSeats());
export const BELL_ANSWER="I'M HERE...";
// Standing interactions use yaw. Give each fixture a selectable footprint
// using its layout coordinates, including the low bell on the countertop.
const deskPicker=new Raycaster(),deskMaterial=new MeshBasicMaterial({side:DoubleSide});
const roundFootprint=new CylinderGeometry(1,1,1,32);
function roundDeskTarget(name,fixture){
  const mesh=new Mesh(roundFootprint,deskMaterial);
  mesh.name=name;
  mesh.scale.set(fixture.radius,1,fixture.radius);
  mesh.position.set(fixture.x,0,-fixture.z);
  mesh.updateMatrixWorld();
  return mesh;
}
const lampTarget=roundDeskTarget('lamp',HOTEL.lamp);
const clerkTarget=roundDeskTarget('receptionist',HOTEL.receptionist);
const deskFixtures=[roundDeskTarget('bell',HOTEL.bell),roundDeskTarget('vase',HOTEL.vase)];
const cabinet=HOTEL.keys;
const keyTarget=new Mesh(new BoxGeometry(cabinet.w,1,cabinet.d),deskMaterial);
keyTarget.name='keys';
keyTarget.position.set(cabinet.x+cabinet.w/2,0,-cabinet.z-cabinet.d/2);
keyTarget.updateMatrixWorld();

export function hotelDeskTarget(player,hotel){
  if(hotelFloorHeight(player.x,player.z)>0)return null;
  const desk=HOTEL.desk,clerk=hotelReceptionistPosition(hotel);
  const staffSide=behindClerkDesk(player,desk);
  const targets=[...deskFixtures];
  if(!hotel.lampTaken)targets.push(lampTarget);
  if(staffSide&&player.z<cabinet.z)targets.push(keyTarget);
  if(staffSide||crossesCounterFront(player,desk,clerk)){
    clerkTarget.position.set(clerk.x,0,-clerk.z);
    clerkTarget.updateMatrixWorld();
    targets.push(clerkTarget);
  }
  const clerkReach=staffSide?1.2:1.2+clerk.z-desk.z;
  deskPicker.ray.origin.set(player.x,0,-player.z);
  deskPicker.ray.direction.set(Math.sin(player.angle),0,-Math.cos(player.angle));
  deskPicker.far=Math.max(3,clerkReach);
  for(const {object,distance} of deskPicker.intersectObjects(targets,false)){
    if(object===clerkTarget&&distance<=clerkReach)return staffSide?'staff-side':'receptionist';
    if(object===keyTarget&&distance<=3)return 'keys';
    if(distance<=1.2)return object.name;
  }
  return null;
}
// After a 5–12 second idle interval, a guest starts their route.
// A robot guest leaves a random first-floor room, crosses the stairwell,
// walks down the lobby stairs and
// visits reception for five seconds before heading to the street doors.
// It waits while the player is in its path, and held reports that it is waiting.
const ROBOT=11,GUEST_SPEED=1.3;
export const ROBOT_ROUTE=(()=>{
  const {landing:l,stairs:s,door}=HOTEL,x=l.x+l.w/2;
  return [{x,z:HOTEL.depth-.4},{x,z:s.z-1},{x:s.x-1,z:s.z-1},
    {x:HOTEL.receptionist.x,z:HOTEL.desk.z-.9,wait:5},{x:door.x,z:.4}];
})();
export class HotelLife{
  constructor(random=Math.random,state={}){this.state=state;this.firstEvent=true;this.pending=null;this.random=random;this.wait=this.delay();this.walker=null;this.companion=null;this.trail=[];this.held=false;}
  delay(){return 5+this.random()*7;}
  finishEvent(){this.walker=null;this.companion=null;this.trail=[];this.held=false;this.wait=this.delay();}
  skipEvent(player,scene='lobby',playerY=hotelFloorHeight(player?.x??0,player?.z??0)){
    // Arrival state is committed at spawn, so dismissing a guest completes
    // their trip without reversing their next destination.
    if(this.walker){this.finishEvent();return;}
    this.wait=0;
    this.update(0,player,scene,playerY);
  }
  checkGuestWindow(w){
    if(w.type!==8||w.scene!=='corridor:2'||w.windowChecked)return;
    w.windowChecked=true;
    if(!corridorWindowState(this.state,2).open)return;
    const point=(z,closeWindow=false)=>({x:HOTEL_CORRIDOR.width/2,z,y:0,scene:'corridor:2',closeWindow});
    const detour=[point(w.z),point(HOTEL_CORRIDOR.depth-.8,true)];
    // On arrival, replace the corridor entrance waypoint so the remaining
    // route leads straight to her room after she closes the window.
    if(w.arriving)w.route.splice(w.leg,1,...detour);
    else w.route.splice(w.leg,0,...detour,point(w.z));
  }
  guests(scene='lobby'){
    return [this.walker,this.companion].filter(w=>w&&!w.done&&!w.hidden&&(w.scene??'lobby')===scene);
  }
  guest(scene='lobby'){return this.guests(scene)[0]??null;}
  // Follow the actual path by distance, including zero-distance doorway
  // transitions. Check her next step before committing his movement, so a
  // player blocking either guest holds the whole pair.
  followStep(position,distance,people,scene,finishing=false){
    const total=this.leadDistance+(finishing?0:distance);
    const trail=finishing?this.trail:[...this.trail,{...position,distance:total}];
    const progress=finishing?Math.min(total,this.followDistance+distance):Math.max(0,total-.9);
    let index=0;
    while(index+1<trail.length&&trail[index+1].distance<=progress)index++;
    const a=trail[index],b=trail[index+1]??a;
    const t=b.distance>a.distance?(progress-a.distance)/(b.distance-a.distance):0;
    const positionOnTrail=new Vector3(a.x,a.y,a.z).lerp(new Vector3(b.x,b.y,b.z),t);
    const next={scene:a.scene,x:positionOnTrail.x,z:positionOnTrail.z,y:positionOnTrail.y,
      facingX:b.facingX,facingZ:b.facingZ,walkTime:progress/GUEST_SPEED,hidden:total<.9};
    const follower=this.companion;
    if(!next.hidden&&(next.scene??'lobby')===scene&&people.some(p=>Math.abs(next.y-p.y)<1.5&&
      hotelPersonBlocks(follower.hidden||follower.scene!==next.scene?next:follower,next,p)))return false;
    Object.assign(follower,next);
    this.trail=trail.slice(index);this.leadDistance=total;this.followDistance=progress;
    return true;
  }
  update(dt,player,scene='lobby',playerY=hotelFloorHeight(player?.x??0,player?.z??0),canSeeGuest=()=>false,companion=null){
    const people=[{...player,y:playerY}];
    if(companion)people.push(companion);
    this.held=false;
    if(this.walker){
      const w=this.walker;let travel=dt*GUEST_SPEED;
      if(w.done){
        while(travel>0){
          const move=Math.min(travel,.05);
          if(!this.followStep(null,move,people,scene,true)){this.held=true;return;}
          if(this.followDistance>=this.leadDistance){this.finishEvent();return;}
          travel-=move;
        }
        return;
      }
      while(travel>0){
        this.checkGuestWindow(w);
        if(w.receptionWait>0){
          const elapsed=Math.min(w.receptionWait,travel/GUEST_SPEED);
          w.receptionWait=Math.max(0,w.receptionWait-elapsed);travel-=elapsed*GUEST_SPEED;
          if(w.receptionWait>0||travel<=0)return;
        }
        const target=(w.route??ROBOT_ROUTE)[w.leg];
        if((target.scene??'lobby')!==(w.scene??'lobby')){
          if((target.scene??'lobby')===scene&&people.some(p=>Math.abs((target.y??0)-p.y)<1.5&&hotelPersonBlocks(target,target,p))){this.held=true;return;}
          Object.assign(w,{x:target.x,z:target.z,y:target.y??hotelFloorHeight(target.x,target.z),scene:target.scene});
          if(this.companion)this.trail.push({...w,distance:this.leadDistance});
          continue;
        }
        const direction=new Vector2(target.x-w.x,target.z-w.z),d=direction.length();
        if(!d){
          if(target.closeWindow){
            const window=corridorWindowState(this.state,2);
            if(window.open&&scene===w.scene&&canSeeGuest(w))register.BUSINESSWOMAN_WINDOW_CLOSING_SEEN=true;
            window.open=false;
          }
          if(++w.leg===(w.route??ROBOT_ROUTE).length){
            if(this.companion)w.done=true;
            else this.finishEvent();
            return;
          }
          if(target.wait){w.receptionWait=target.wait;w.facingX=0;w.facingZ=1;}
          continue;
        }
        direction.normalize();w.facingX=direction.x;w.facingZ=direction.y;
        const move=Math.min(d,travel,.05);
        const point=new Vector2(w.x,w.z).addScaledVector(direction,move);
        const next={x:move===d?target.x:point.x,z:move===d?target.z:point.y};
        if((w.scene??'lobby')===scene&&people.some(p=>Math.abs(w.y-p.y)<1.5&&hotelPersonBlocks(w,next,p))){this.held=true;return;}
        next.y=(w.scene??'lobby')==='lobby'?hotelFloorHeight(next.x,next.z):w.y+((target.y??0)-w.y)*(move/d);
        if(this.companion&&!this.followStep({...w,...next},move,people,scene)){this.held=true;return;}
        Object.assign(w,next);w.walkTime+=move/GUEST_SPEED;travel-=move;
      }
      return;
    }
    this.wait-=dt;
    if(this.wait>0)return;
    if(!this.pending){
      const type=this.firstEvent?ROBOT:[ROBOT,7,8][Math.min(2,Math.floor(this.random()*3))];
      const stateKey=type===7?'businessmanInside':type===8?'businesswomanInside':null;
      const arriving=stateKey?!this.state[stateKey]:false;
      const withCompanion=type===7&&(arriving?this.random()<.5:!!this.state.businessmanCompanionInside);
      this.pending={type,stateKey,arriving,withCompanion,route:stateKey?businessmanRoute(arriving,type===8?2:3):robotRoute(this.random)};
    }
    const {type,stateKey,arriving,withCompanion,route}=this.pending,[start]=route;
    // Someone standing at that door keeps it shut until they step aside.
    if((start.scene??'lobby')===scene&&people.some(p=>Math.abs((start.y??hotelFloorHeight(start.x,start.z))-p.y)<1.5&&hotelPersonBlocks(start,start,p)))return;
    this.walker={...start,y:start.y??hotelFloorHeight(start.x,start.z),route,arriving,leg:1,type,variant:0,walkTime:0,facingX:0,facingZ:stateKey&&arriving?1:-1};
    if(stateKey)this.state[stateKey]=arriving;
    if(type===7)this.state.businessmanCompanionInside=arriving&&withCompanion;
    if(withCompanion){
      this.companion={...this.walker,type:1,companion:true,hidden:true};
      this.leadDistance=0;this.followDistance=0;this.trail=[{...this.walker,distance:0}];
    }
    this.checkGuestWindow(this.walker);
    this.firstEvent=false;this.pending=null;
  }
}
// A robot kept waiting by the player has a chat with them (see StaffTalk).
export function nearestHotelGuest(player,guests,ground){
  const targets=guests.filter(g=>Math.abs(g.y-ground)<1.5&&!(g.receptionWait>0))
    .map(guest=>({x:guest.x,z:guest.z,radius:.4,guest}));
  return nearestFloorTarget(player,targets)?.guest;
}
export const KEYS_REPLY="I CAN'T TAKE A KEY FOR FREE...";
// Switches a hotel's reception lamp. After a couple of goes, the
// receptionist asks the player to stop, every time from then on.
export const LAMP_PATIENCE=2;
export function switchHotelLamp(hotel,inventory=null){
  if(hotel.lampTaken)return null;
  if(inventory&&!inventory.items.some(item=>item.id===LAMP.id)&&(hotel.lampShutoffs??0)>=5){
    if(!hotel.lampOffered){
      hotel.lampOffered=true;
      return 'LOOK, I GIVE UP. YOU CAN TAKE THAT DAMN LAMP.';
    }
    const reply=inventory.take(LAMP);
    if(reply===TAKEN){hotel.lampTaken=true;hotel.lampOn=false;hotel.lampOnTime=0;}
    return reply;
  }
  hotel.lampOn=!hotel.lampOn;
  hotel.lampOnTime=0;
  hotel.lampSwitches=(hotel.lampSwitches??0)+1;
  return hotel.lampSwitches>LAMP_PATIENCE?'CAN YOU NOT, PLEASE?':null;
}
// Keep the receptionist and her lamp routine in this hotel's persistent state.
export const hotelReceptionistPosition=hotel=>hotel.receptionistPosition??HOTEL.receptionist;
export function advanceHotelReceptionist(hotel,dt,people){
  let remaining=Math.max(0,dt);
  if(!hotel.receptionistTrip){
    if(!hotel.lampOn){hotel.lampOnTime=0;return;}
    const wait=Math.max(0,3-(hotel.lampOnTime??0));
    hotel.lampOnTime=(hotel.lampOnTime??0)+remaining;
    if(remaining<wait)return;
    remaining-=wait;
    hotel.receptionistTrip='lamp';
  }
  const at=hotel.receptionistPosition??={...HOTEL.receptionist};
  // Stay behind the counter, close enough to reach the lamp.
  const lamp={x:HOTEL.lamp.x,z:HOTEL.desk.z+HOTEL.desk.d+.65};
  if(hotel.receptionistTrip==='lamp'&&!hotel.lampOn)hotel.receptionistTrip='home';
  while(hotel.receptionistTrip){
    const target=hotel.receptionistTrip==='lamp'?lamp:HOTEL.receptionist;
    const point=new Vector2(at.x,at.z),goal=new Vector2(target.x,target.z);
    const distance=point.distanceTo(goal),speed=1.2;
    if(distance)point.lerp(goal,Math.min(1,remaining*speed/distance));
    if(hotelPersonBlocks(at,{x:point.x,z:point.y},people,HOTEL.receptionist.radius+.3))return;
    if(distance>remaining*speed){
      at.x=point.x;at.z=point.y;
      return;
    }
    at.x=target.x;at.z=target.z;remaining-=distance/speed;
    if(hotel.receptionistTrip==='lamp'){
      hotel.lampShutoffs=(hotel.lampShutoffs??0)+1;
      hotel.lampOn=false;hotel.lampOnTime=0;hotel.receptionistTrip='home';
    }else hotel.receptionistTrip=null;
  }
}
// What Space says in the lobby, or null where there is nothing to try.
export function hotelReply(player,deskTarget){
  const {lift,liftButton}=HOTEL;
  if(hotelFloorHeight(player.x,player.z)>0)return null;
  if(player.z<liftButton.z&&doorwayTarget(player,liftButton,liftButton.halfWidth))return "IT'S OUT OF SERVICE";
  if(player.z<lift.z&&doorwayTarget(player,lift,lift.halfWidth))return 'TRY PRESSING THE BUTTON...';
  if(deskTarget==='staff-side')return CLERK_SIDE_REPLY;
  if(deskTarget==='keys')return KEYS_REPLY;
  if(deskTarget==='vase')return VASE_REPLY;
  if(facingHotelPlant(player))return HOTEL_PLANT_REPLY;
  return null;
}

export const hotelInteriorLook=facade=>({...facade,wall:brighter(facade.wall,1.6),panel:brighter(facade.panel,1.35),wood:facade.wood.map(color=>brighter(color,1.25))});

export function drawHotelPalm(face,p,y,look,cylinder=(...args)=>drawCylinder(face,...args)){
  cylinder(p.x,y,p.z,.32,.9,look.metal,'#2a1c16',.4);
  cylinder(p.x,y+.9,p.z,.06,1.65,'#5b4430');
  for(let i=0;i<7;i++){
    const angle=i*2*Math.PI/7,c=Math.cos(angle),s=Math.sin(angle);
    const tip={x:p.x+c*.95,y:y+1.875,z:p.z+s*.95},mid={x:p.x+c*.5,y:y+2.775,z:p.z+s*.5};
    const base={x:p.x,y:y+2.55,z:p.z},w={x:-s*.13,z:c*.13};
    const color=i%2?'#2a5a3c':'#356f4b';
    face([base,{x:mid.x+w.x,y:mid.y,z:mid.z+w.z},tip,{x:mid.x-w.x,y:mid.y,z:mid.z-w.z}],color);
  }
}

// Matching panelled double doors, with separate leaves and brass handles.
export function drawHotelDoubleDoor(box,x,y,z,look,facing=-1){
  const front=z+facing*.09;
  box(x-1.3,y,z-.06,2.6,2.65,.12,look.metal);
  for(const side of [-1,1]){
    const left=x+(side<0?-1.19:.025);
    box(left,y+.03,front,1.165,2.49,.035,look.wood[0]);
    for(const bottom of [.22,1.35])box(left+.12,y+bottom,front+facing*.025,.925,.9,.025,look.wood[1]);
    box(x+side*.14-.025,y+1.05,front+facing*.06,.05,.25,.05,look.metal);
  }
}

// The lobby in the hotel's own colours (see hotelLook), empty but for the receptionist.
export function drawHotelInterior({face,quad,box,look:facade,receptionist=NURSE_JOY,lampOn=false,lampTaken=false,receptionistPosition=HOTEL.receptionist,drawReceptionist=true,
  cylinder=(...args)=>drawCylinder(face,...args),rod=(...args)=>drawRod(face,...args)}){
  const look=hotelInteriorLook(facade);
  const {width:W,depth:D,height:H}=HOTEL;
  // Marble chequer underfoot, a dark coffered ceiling overhead.
  for(let x=0;x<W;x++)for(let z=0;z<D;z++)quad(x,0,z,1,1,look.floor[(x+z)%2]);
  for(let x=0;x<W;x+=2)for(let z=0;z<D;z+=2)quad(x,H,z,2,2,(x+z)%4?'#3a2d36':'#443541');
  // A carpet runner leads from the doors towards the middle of the hall.
  const runnerLength=HOTEL.desk.z-3;
  quad(9,.01,0,2,runnerLength,look.carpet);
  for(const x of [8.9,11])quad(x,.012,0,.1,runnerLength,look.metal);
  // Walls: wood panelling below a brass rail, the hotel's colour above.
  // The south wall stops at the doorway, so no panel overlaps the doors.
  const wall=(x0,z0,x1,z1)=>{
    const n=Math.ceil(Math.hypot(x1-x0,z1-z0));
    for(let i=0;i<n;i++){
      const a=i/n,b=(i+1)/n,p=(t,y)=>({x:x0+(x1-x0)*t,y,z:z0+(z1-z0)*t});
      face([p(a,0),p(b,0),p(b,HOTEL_RAIL_HEIGHT),p(a,HOTEL_RAIL_HEIGHT)],look.panel);
      face([p(a,HOTEL_RAIL_HEIGHT),p(b,HOTEL_RAIL_HEIGHT),p(b,1.28),p(a,1.28)],look.metal);
      face([p(a,1.28),p(b,1.28),p(b,H),p(a,H)],look.wall);
    }
  };
  const {door}=HOTEL,left=door.x-door.halfWidth,right=door.x+door.halfWidth;
  wall(0,0,left,0);wall(right,0,W,0);
  wall(0,D,W,D);wall(0,0,0,D);wall(W,0,W,D);
  face([{x:left,y:3,z:0},{x:right,y:3,z:0},{x:right,y:H,z:0},{x:left,y:H,z:0}],look.wall);
  // Glazed double doors onto the night street.
  face([{x:left,y:0,z:0},{x:right,y:0,z:0},{x:right,y:3,z:0},{x:left,y:3,z:0}],look.metal);
  for(const [x0,x1] of [[left+.1,door.x-.06],[door.x+.06,right-.1]]){
    face([{x:x0,y:.1,z:.01},{x:x1,y:.1,z:.01},{x:x1,y:2.9,z:.01},{x:x0,y:2.9,z:.01}],'#151a2c');
    face([{x:x0+.15,y:.3,z:.015},{x:x0+.3,y:.3,z:.015},{x:x0+.3,y:2.6,z:.015},{x:x0+.15,y:2.6,z:.015}],'#1f2840');
  }
  for(const x of [door.x-.3,door.x+.22])box(x,1.1,.02,.08,.6,.06,'#d2b678');
  // A gilt cornice runs round the top of the walls.
  for(const [x0,z0,x1,z1] of [[0,.02,W,.02],[0,D-.02,W,D-.02],[.02,0,.02,D],[W-.02,0,W-.02,D]])
    face([{x:x0,y:H-.35,z:z0},{x:x1,y:H-.35,z:z1},{x:x1,y:H-.2,z:z1},{x:x0,y:H-.2,z:z0}],look.metal);

  // Reception: a marble-topped desk, the key cabinet and the receptionist.
  const {desk}=HOTEL,at=receptionistPosition;
  const bodyHeight=desk.height-.15,front=desk.z+.1;
  box(desk.x,0,front,desk.w,bodyHeight,desk.d-.15,look.wood[0]);
  box(desk.x-.05,bodyHeight,desk.z,desk.w+.1,.15,desk.d,look.column[1],look.column[0]);
  // Raised panels about 1.1 m wide, spaced evenly along the whole front.
  const gap=.2,panels=Math.round((desk.w-gap)/(1.1+gap)),panel=(desk.w-gap)/panels-gap;
  for(let i=0;i<panels;i++){
    const x=desk.x+gap+i*(panel+gap);
    box(x,.15,front-.03,panel,bodyHeight-.35,.03,look.wood[1]);
    box(x+.1,.25,front-.05,panel-.2,bodyHeight-.55,.02,look.wood[0]);
  }
  box(desk.x,bodyHeight-.2,front-.06,desk.w,.05,.04,look.metal);
  const {keys}=HOTEL;
  box(keys.x,1.4,keys.z,keys.w,1.5,keys.d,look.wood[1]);
  for(let row=0;row<3;row++)for(let col=0;col<8;col++){
    box(keys.x+.15+col*.6,1.52+row*.45,keys.z-.03,.45,.32,.03,'#1f120e');
    if((row*8+col)%3)box(keys.x+.35+col*.6,1.6+row*.45,keys.z-.05,.05,.14,.02,look.metal);
  }
  const {bell}=HOTEL;
  cylinder(bell.x,desk.height,bell.z,.07,.04,look.metal);cylinder(bell.x,desk.height+.04,bell.z,.06,.06,look.metal,look.metal,.01);
  // A banker's lamp and a vase of roses on the counter. The lamp starts off;
  // lit, its bulb glows under the shade and warms the marble beneath it.
  const {lamp}=HOTEL;
  if(!lampTaken){
    drawHotelLamp(lamp.x,desk.height,lamp.z,box,look.metal,lampOn);
    if(lampOn){quad(lamp.x-.45,desk.height+.002,desk.z+.05,.9,.75,'#c4b494');quad(lamp.x-.25,desk.height+.003,desk.z+.2,.5,.42,'#dccb9f');}
  }
  const {vase}=HOTEL;
  cylinder(vase.x,desk.height,vase.z,.09,.3,'#7f95a0','#9fb3bd',.06);
  // Slender stems, folded pointed leaves and cupped petals around a tight bud.
  // The blooms lean towards the visitor so the layered centres can be seen.
  for(const [dx,dz,bloomHeight,phase] of [[0,-.025,.56,0],[-.105,.025,.49,1.7],[.105,.035,.51,3.4]]){
    const base={x:vase.x+dx*.2,y:desk.height+.26,z:vase.z};
    const middle={x:vase.x+dx*.55,y:desk.height+(.26+bloomHeight)/2,z:vase.z+dz*.4};
    const head={x:vase.x+dx,y:desk.height+bloomHeight,z:vase.z+dz};
    rod(base,middle,.009,'#365b32');rod(middle,head,.008,'#48743c');
    for(const side of [-1,1]){
      const root={x:middle.x,y:middle.y+side*.025,z:middle.z};
      const tip={x:root.x+side*.095,y:root.y+.065,z:root.z-.025};
      const ridge={x:root.x+side*.052,y:root.y+.043,z:root.z-.015};
      const edge=z=>({x:root.x+side*.05,y:root.y+.025,z:root.z+z});
      face([root,edge(-.04),tip,ridge],'#527c40');
      face([root,ridge,tip,edge(.018)],'#294c2c');
      rod(root,tip,.0025,'#78934f');
    }
    // Green sepals curl away from the underside of each flower.
    for(let i=0;i<5;i++){
      const a=phase+i*Math.PI*2/5,p=(r,y,angle)=>({x:head.x+Math.cos(angle)*r,y:head.y+y,z:head.z+Math.sin(angle)*r});
      face([p(.018,-.025,a-.5),p(.075,-.015,a),p(.018,-.025,a+.5)],'#355b32');
    }
    const point=(r,a,y)=>({x:head.x+Math.cos(a)*r,y:head.y+y*.94+Math.sin(a)*r*.34,z:head.z+Math.sin(a)*r*.94-y*.34});
    for(const [ring,count,radius,height] of [[0,7,.105,.005],[1,6,.076,.025],[2,5,.045,.047]]){
      for(let petal=0;petal<count;petal++){
        const angle=phase+petal*Math.PI*2/count+ring*.55,spread=Math.PI/count*1.25;
        // Three radial bands round the petal and turn its rim gently outward.
        const vertex=(row,t)=>{
          const arch=Math.sin(t*Math.PI),a=angle+(t*2-1)*spread;
          const r=radius*[.2,.72,1][row];
          const y=height+[0,.035,.035][row]+[.008,.024,.04][row]*arch;
          return point(r,a,y);
        };
        for(let band=0;band<2;band++)for(let segment=0;segment<4;segment++){
          const a=segment/4,b=(segment+1)/4;
          const shades=band?['#a52443','#c53b57','#df5870','#b92d4c']:['#68172e','#8e203a','#a92b46','#801b32'];
          face([vertex(band,a),vertex(band,b),vertex(band+1,b),vertex(band+1,a)],shades[(segment+petal)%4]);
        }
      }
    }
    // A curled central petal closes the flower instead of a flat coloured cap.
    for(let i=0;i<12;i++){
      const a=phase+i*.48,b=a+.48,r=.025*(1-i/16),next=.025*(1-(i+1)/16);
      face([point(r,a,.085),point(next,b,.087),point(next*.65,b,.11),point(r*.65,a,.108)],i%3?'#b12b48':'#e3637a');
    }
  }
  if(drawReceptionist)drawHotelReceptionist({face,box,cylinder},at,receptionist);

  // A velvet sofa against the west wall, facing the hall.
  const sofa=HOTEL.sofa;
  box(sofa.x,.12,sofa.z,sofa.w,.33,sofa.d,look.velvet[0]);
  box(sofa.x,.12,sofa.z,.28,.95,sofa.d,look.velvet[0],look.velvet[1]);
  for(const z of [sofa.z-.01,sofa.z+sofa.d-.24])box(sofa.x,.12,z,sofa.w+.02,.6,.25,look.velvet[1]);
  for(let i=0;i<3;i++)box(sofa.x+.28,.45,sofa.z+.3+i*.95,.68,.12,.9,look.velvet[1]);
  for(const z of [sofa.z+.05,sofa.z+sofa.d-.15])for(const x of [sofa.x+.05,sofa.x+sofa.w-.15])box(x,0,z,.1,.12,.1,look.wood[1]);

  for(const palm of HOTEL.palms)drawHotelPalm(face,palm,0,look,cylinder);

  // The staircase: marble steps under a red carpet with brass stair rods,
  // and a banister along its open side, climbing to the landing.
  const {stairs:st,landing:ld}=HOTEL;
  for(let i=0;i<st.steps;i++){
    const z=st.z+i*st.run,h=(i+1)*st.rise;
    box(st.x,0,z,st.w,h,st.run,look.column[1],look.column[0]);
    box(st.x+.6,h-st.rise,z-.015,st.w-1.2,st.rise+.015,st.run+.015,...STAIR_CARPET);
    box(st.x+.55,h+.015,z+st.run-.04,st.w-1.1,.03,.03,look.metal);
  }
  box(ld.x,0,ld.z,ld.w,ld.y,ld.d,look.panel,STAIR_CARPET[1]);
  box(ld.x+.6,ld.y,ld.z,ld.w-1.2,.015,ld.d,...STAIR_CARPET);
  const railX=st.x+.04,railHeight=.95;
  box(st.x-.1,0,st.z-.3,.28,1.25,.28,look.wood[1]);
  cylinder(st.x+.04,1.25,st.z-.16,.1,.12,look.metal);
  for(let i=1;i<st.steps;i+=2)box(railX-.03,(i+1)*st.rise,st.z+i*st.run+.2,.06,railHeight,.06,look.metal);
  rod({x:railX,y:1.2,z:st.z-.16},{x:railX,y:ld.y+railHeight,z:ld.z},.04,look.wood[0]);
  for(let z=ld.z+.5;z<D;z+=.6)box(railX-.03,ld.y,z,.06,railHeight,.06,look.metal);
  rod({x:railX,y:ld.y+railHeight,z:ld.z},{x:railX,y:ld.y+railHeight,z:D},.04,look.wood[0]);
  // Double doors lead from the lobby landing into the upper-floor stairwell.
  drawHotelDoubleDoor(box,HOTEL_STAIR_DOOR.x,ld.y,D-.08,look);

  // The lift: brass doors under a floor dial, with a call button.
  const {lift}=HOTEL;
  box(lift.x-1.25,0,D-.08,2.5,3.35,.08,look.metal);
  for(const x of [lift.x-1.05,lift.x+.01])box(x,0,D-.12,1.04,3.1,.04,'#5f5a52');
  box(lift.x-.02,0,D-.13,.04,3.1,.02,'#3c3732');
  box(lift.x-.35,3.5,D-.08,.7,.3,.06,'#1a1210');
  box(lift.x-.05,3.6,D-.1,.1,.1,.02,'#d8c48c');
  const button=HOTEL.liftButton;
  box(button.x-button.halfWidth,1.05,D-.08,2*button.halfWidth,.32,.06,look.metal);
  box(button.x-.04,1.15,D-.1,.08,.08,.02,'#e8b04a');

  // A crystal chandelier hangs over the middle of the hall.
  const ch=HOTEL.chandelier,base=H-3;
  for(let y=base+.5;y<H-.05;y+=.15)rod({x:ch.x,y,z:ch.z},{x:ch.x,y:y+.1,z:ch.z},.02,look.metal);
  cylinder(ch.x,base-.25,ch.z,.12,.25,look.metal,look.metal,.25);
  cylinder(ch.x,base,ch.z,.25,.15,look.metal,look.metal,.1);
  cylinder(ch.x,base+.15,ch.z,.06,.4,look.metal);
  for(const [radius,y,count] of [[1,0,10],[.55,.45,6]])for(let i=0;i<count;i++){
    const angle=i*2*Math.PI/count,tip={x:ch.x+Math.cos(angle)*radius,y:base+y+.1,z:ch.z+Math.sin(angle)*radius};
    rod({x:ch.x,y:base+y,z:ch.z},tip,.025,look.metal);
    cylinder(tip.x,tip.y,tip.z,.05,.18,'#dfcda4','#f2e2bb');
    cylinder(tip.x,tip.y+.18,tip.z,.04,.09,'#f4bb64','#ffe5aa',0);
    box(tip.x-.02,tip.y-.3,tip.z-.02,.04,.22,.04,'#c9d4dc');
  }
}

// Shared desk and dropped lamp geometry, with its base at y.
export function drawHotelLamp(x,y,z,box,metal='#b99953',on=false){
  box(x-.13,y,z-.1,.26,.03,.2,metal);
  box(x-.03,y+.03,z-.03,.06,.29,.06,metal);
  box(x-.27,y+.3,z-.13,.55,.12,.26,'#2a5a40','#356b4e');
  box(x-.2,y+.26,z-.08,.4,.04,.16,on?'#ffe7a0':'#5a5040');
}
