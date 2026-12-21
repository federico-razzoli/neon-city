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

import {Vector2} from './vendor/three/three.module.js';
import {doorwayTarget,nearestFloorTarget} from './three-floor-targets.js';
import {floorBounds,hotelPersonBlocks,stepHotelMovement} from './three-hotel-spatial.js';
import {register} from './register.js';
import {drawRod} from './pub-interior.js?v=taps-turned-1';
import {hotelInteriorLook,drawHotelPalm,HOTEL_PLANT_REPLY,drawHotelDoubleDoor,hotelWallClearance,STAIR_CARPET} from './hotel-interior.js?v=street-lights-1';

// Door frames are 2.65m tall: the former 1.35m gap above them is now 2.025m.
import {HOTEL_STAIRWELL} from './hotel-layout.js';
export {HOTEL_STAIRWELL};
const {depth:D,rise:R,steps:N,stairStart:S,stairEnd:E}=HOTEL_STAIRWELL;
const RUN=E-S;
// Each hotel keeps its own cash pickup in the first-floor recess beyond the upward flight.
export const stairwellNote=hotel=>hotel.stairwellNote??={x:6.5,z:14.5,ground:0,taken:false};
export const createHotelStairwell=()=>({floor:1,flight:null,floors:HOTEL_STAIRWELL.floors});
// A flight is numbered after its lower floor. Odd flights climb on the east side.
const eastFlight=flight=>flight%2===1;
const climbDistance=(z,flight)=>eastFlight(flight)?z-S:E-z;
export function stairwellHeight(player,state){
  if(state.flight==null)return (state.floor-1)*R;
  return (state.flight-1+climbDistance(player.z,state.flight)/RUN)*R;
}
// Rest dropped items on the centre of the tread beneath the player.
export function stairwellDropSpot(player,state){
  const {flight,floor}=state,lift=.015;
  if(flight===null)return {x:player.x,z:player.z,ground:(floor-1)*R+lift};
  const tread=RUN/N,i=Math.max(0,Math.min(N-1,Math.floor(climbDistance(player.z,flight)/tread)));
  const offset=(i+.5)*tread;
  return {x:player.x,z:eastFlight(flight)?S+offset:E-offset,ground:(flight-1)*R+(i+1)*R/N+lift};
}
export const facingStairwellExit=(player,state)=>state.floor===1&&state.flight===null&&doorwayTarget(player,{x:4,z:0},1.2);
export const facingHotelCorridor=(player,state)=>state.flight===null&&doorwayTarget(player,{x:4,z:D},1.2);

const landingPalm={x:7,z:1,radius:.45};
const hasLandingPalm=(floor,floors)=>floor>1&&floor<floors;
const onPlantLanding=state=>state.flight===null&&hasLandingPalm(state.floor,state.floors);
export const stairwellPlantReply=(player,state)=>onPlantLanding(state)&&nearestFloorTarget(player,[landingPalm])?HOTEL_PLANT_REPLY:null;

// The storage door stands on the west wall, so swap axes to reuse the doorway test.
const STORAGE_DOOR={z:1.5,halfWidth:.5};
// Leaving the storeroom puts the player back before its door, facing east.
export const STORAGE_EXIT={x:.9,z:STORAGE_DOOR.z,angle:Math.PI/2};
export const facingStorageDoor=(player,state)=>state.floor===2&&state.flight===null&&
  doorwayTarget({x:player.z,z:player.x,angle:Math.PI/2-player.angle},{x:STORAGE_DOOR.z,z:0},STORAGE_DOOR.halfWidth);

export const STAIRWELL_LIGHT_REPLY='THIS REMINDS ME... WHY DO THE STREETS HAVE NO LIGHTS?';
const stairwellLights=()=>[1.2,6.8].map(x=>({x,z:D-.2,radius:.25,reach:1.8}));
export function interactStairwellLight(player,state,record=register){
  if(state.flight!==null||!nearestFloorTarget(player,stairwellLights()))return null;
  record.STREETS_HAVE_NO_LIGHTS=true;
  return STAIRWELL_LIGHT_REPLY;
}

// Flights alternate sides, sharing a landing at each turn.
const stairwellBounds=floorBounds(0,0,HOTEL_STAIRWELL.width,D).expandByScalar(-.3);
// Each flight has a solid back face on its lower floor. Keep the
// camera clear of it across the full width, up to the adjoining wall.
const flightWidth=3;
const flightBacks=[
  floorBounds(HOTEL_STAIRWELL.width-flightWidth,E,flightWidth,0).expandByScalar(.3),
  floorBounds(0,S,flightWidth,0).expandByScalar(.3)
];
export function moveInHotelStairwell(player,dx,dz,state,guest){
  const point=new Vector2();
  const step=(x,z)=>{
    stairwellBounds.clampPoint(point.set(x,z),point);
    x=point.x;
    z=Math.min(point.y,D-hotelWallClearance(x,4,1.3,.23));
    if(state.floor===1&&state.flight===null)z=Math.max(z,hotelWallClearance(x,4,1.3,.26));
    if([guest].flat().some(g=>g&&Math.abs(stairwellHeight(player,state)-g.y)<1.5&&hotelPersonBlocks(player,{x,z},g)))return;
    if(onPlantLanding(state)&&hotelPersonBlocks(player,{x,z},landingPalm,landingPalm.radius+.3))return;
    point.set(x,z);
    if(state.flight!==null){
      const east=eastFlight(state.flight);
      if(east?x<5.3:x>2.7)return;
      if(z<=S||z>=E){
        state.floor=state.flight+(climbDistance(z,state.flight)>=RUN?1:0);
        state.flight=null;
      }
    }else{
      const {floor,floors}=state,upEast=eastFlight(floor);
      if(floor<floors&&flightBacks[upEast?0:1].containsPoint(point))return;
      const east=upEast?floor:floor-1,west=upEast?floor-1:floor;
      // Guard the open sides and the closed ends of the descending wells.
      if(z>S-.3&&z<E+.3){
        if(east>0&&east<floors&&Math.abs(x-5)<.3)return;
        if(west>0&&west<floors&&Math.abs(x-3)<.3)return;
        if(floor>1&&(upEast?x<3&&z>=E-.3:x>5&&z<=S+.3))return;
      }
      if(z>S&&z<E){
        const flight=x>=5.3?east:x<=2.7?west:0;
        if(flight>0&&flight<floors){
          if(upEast?player.z>S:player.z<E)return;
          state.flight=flight;
        }
      }
    }
    player.x=x;player.z=z;
  };
  stepHotelMovement(dx,dz,.1,(stepX,stepZ)=>{
    if(stepX)step(player.x+stepX,player.z);
    if(stepZ)step(player.x,player.z+stepZ);
  });
}

export function drawHotelStairwell({face,quad,box,look:facade,cylinder,rod=(a,b,r,color)=>drawRod(face,a,b,r,color)}){
  const look=hotelInteriorLook(facade);
  const {floors}=HOTEL_STAIRWELL;
  const slabDepth=.12,W=HOTEL_STAIRWELL.width;
  const verticalFace=(x0,z0,x1,z1,bottom,top,color)=>face([
    {x:x0,y:bottom,z:z0},{x:x1,y:bottom,z:z1},{x:x1,y:top,z:z1},{x:x0,y:top,z:z0}
  ],color);
  for(let level=0;level<floors;level++){
    const y=level*R;
    if(hasLandingPalm(level+1,floors))drawHotelPalm(face,landingPalm,y,look,cylinder);
    // Floor openings follow the descending flight, including its lower end.
    const west=eastFlight(level)?W-flightWidth:0,east=west+flightWidth;
    for(let x=0;x<W;x++)for(let z=0;z<D;z++){
      if(level>0&&z>=S&&z<E&&x>=west&&x<east)continue;
      quad(x,y,z,1,1,look.floor[(x+z)%2]);
      quad(x,y-slabDepth,z,1,1,look.column[1]);
    }
    if(level>0){
      const aisle=eastFlight(level)?west:east;
      verticalFace(aisle,S,aisle,E,y-slabDepth,y,look.column[1]);
      for(const z of [S,E])verticalFace(west,z,east,z,y-slabDepth,y,look.column[1]);
    }
    // Run the carpet and edging beneath the door thresholds at both ends.
    quad(3.15,y+.008,0,1.7,D,look.carpet);
    for(const x of [3.1,4.85])quad(x,y+.01,0,.05,D,look.metal);
    for(const [x,z,w,d] of [[-.12,0,.12,D],[8,0,.12,D],[0,-.12,8,.12],[0,D,8,.12]]){
      box(x,y,z,w,1.05,d,look.panel);
      box(x,y+1.05,z,w,.06,d,look.metal);
      box(x,y+1.11,z,w,R-1.11,d,look.wall);
    }
    // Every corridor has the same double doors as the lobby entrance.
    drawHotelDoubleDoor(box,4,y,D-.08,look);
    box(3.65,y+2.76,D-.11,.7,.25,.05,look.wood[0]);
    const spacing=Math.min(.14,.56/Math.max(1,level));
    for(let i=0;i<=level;i++)box(4+(i-level/2)*spacing-.02,y+2.8,D-.18,.04,.16,.04,look.metal);
    // Warm wall lights and a coffered border use the lobby's own finishes.
    for(const {x} of stairwellLights()){
      box(x-.1,y+1.75,D-.17,.2,.45,.06,look.metal);
      box(x-.14,y+1.95,D-.28,.28,.28,.18,'#d8bd8d','#f4ddae');
    }
    // The wood border hangs below the slab. Its old box top lay
    // directly on the upstairs floor along both side walls.
    for(const wallX of [0,W]){
      const besideOpening=level+1<floors&&wallX===(eastFlight(level+1)?W:0);
      const spans=besideOpening?[[0,S],[E,D]]:[[0,D]];
      const innerX=wallX===0?.15:W-.15;
      const bottom=y+R-.15,top=level+1===floors?y+R:y+R-slabDepth;
      for(const [from,to] of spans){
        quad(Math.min(wallX,innerX),bottom,from,.15,to-from,look.wood[0]);
        verticalFace(innerX,from,innerX,to,bottom,top,look.wood[0]);
        if(from>0)verticalFace(wallX,from,innerX,from,bottom,top,look.wood[0]);
        if(to<D)verticalFace(wallX,to,innerX,to,bottom,top,look.wood[0]);
      }
    }
  }
  for(let x=0;x<8;x++)for(let z=0;z<D;z++)quad(x,floors*R,z,1,1,look.panel);
  drawHotelDoubleDoor(box,4,0,.06,look,1);
  // A plain service door on the west wall of the recess beyond the upward flight on floor 2.
  const storageZ=STORAGE_DOOR.z;
  box(.015,R,storageZ-.57,.1,2.4,1.14,'#514d46');
  box(.12,R+.025,storageZ-.5,.045,2.3,1,'#777568');
  box(.17,R+.91,storageZ+.36,.025,.2,.075,'#444642');
  box(.195,R+1.02,storageZ+.29,.045,.035,.13,'#a3a397');
  box(.17,R+1.8,storageZ-.4,.025,.22,.8,'#c4c1ad');
  // Lettering faces into the room: screen-right is increasing world z here.
  const letters={
    S:['111','100','111','001','111'],T:['111','010','010','010','010'],
    O:['111','101','101','101','111'],R:['110','101','110','101','101'],
    A:['010','101','111','101','101'],G:['111','100','101','101','111'],
    E:['111','100','110','100','111']
  },word='STORAGE',size=.024;
  for(const [i,char] of [...word].entries())for(let row=0;row<5;row++)for(let col=0;col<3;col++){
    if(letters[char][row][col]!=='1')continue;
    const z=storageZ-(word.length*4-1)*size/2+(i*4+col)*size,y=R+1.97-(row+1)*size;
    face([{x:.2,y,z},{x:.2,y,z:z+size},{x:.2,y:y+size,z:z+size},{x:.2,y:y+size,z}],'#30332e');
  }

  for(let flight=1;flight<floors;flight++){
    const east=eastFlight(flight);
    const x=east?HOTEL_STAIRWELL.width-flightWidth:0,base=(flight-1)*R,railX=east?5.04:2.96;
    for(let i=0;i<N;i++){
      const z=east?S+i*RUN/N:E-(i+1)*RUN/N,h=(i+1)*R/N;
      const insideX=east?x:x+flightWidth;
      const left=x,right=x+flightWidth,front=east?z:z+RUN/N;
      const topY=base+h,lowY=topY-R/N;
      // Only the tread, riser and aisle side are exposed. The room wall
      // already supplies the outside face along the whole flight.
      quad(left,topY,z,flightWidth,RUN/N,look.column[0]);
      face([{x:left,y:lowY,z:front},{x:right,y:lowY,z:front},
        {x:right,y:topY,z:front},{x:left,y:topY,z:front}],look.column[1]);
      const sideTop=Math.min(topY,base+R-slabDepth);
      face([{x:insideX,y:base,z},{x:insideX,y:base,z:z+RUN/N},
        {x:insideX,y:sideTop,z:z+RUN/N},{x:insideX,y:sideTop,z}],look.column[1]);
      if(i===N-1){
        // The landing slab supplies the upper strip of the rear face.
        const back=east?E:S,underLanding=base+R-slabDepth;
        face([{x:left,y:base,z:back},{x:right,y:base,z:back},
          {x:right,y:underLanding,z:back},{x:left,y:underLanding,z:back}],look.column[1]);
      }
      box(x+.45,base+h-R/N,z-.005,2.1,R/N+.012,RUN/N+.01,...STAIR_CARPET);
      box(x+.4,base+h+.014,east?z+.02:z+RUN/N-.04,2.2,.025,.025,look.metal);
      if(i%2===0)box(railX-.025,base+h,z+RUN/N/2,.05,.95,.05,look.metal);
    }
    const bottom=east?S:E,top=east?E:S;
    rod({x:railX,y:base+1,z:bottom},{x:railX,y:base+R+1,z:top},.045,look.wood[0]);
    // Upper landing guardrails along the well and across its far end.
    for(let z=S;z<=E;z+=.5)box(railX-.025,base+R,z,.05,1,.05,look.metal);
    rod({x:railX,y:base+R+1,z:S},{x:railX,y:base+R+1,z:E},.045,look.wood[0]);
    for(let t=.2;t<3;t+=.5)box(x+t,base+R,bottom-.025,.05,1,.05,look.metal);
    rod({x,y:base+R+1,z:bottom},{x:x+3,y:base+R+1,z:bottom},.045,look.wood[0]);
  }
}
