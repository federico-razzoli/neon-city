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
import {doorwayTarget} from './three-floor-targets.js';
import {floorBounds,hotelPersonBlocks,stepHotelMovement} from './three-hotel-spatial.js';
import {corridorPainting} from './hotel-pictures.js';
import {HOTEL_STAIRWELL} from './hotel-layout.js';
import {hotelInteriorLook,drawHotelDoubleDoor,hotelWallClearance} from './hotel-interior.js?v=street-lights-1';

export const HOTEL_CORRIDOR={width:4.8,depth:24,height:HOTEL_STAIRWELL.rise,spawn:{x:2.4,z:1.2,angle:0},window:{x:.5,y:.65,w:3.8,h:2.4}};
// Number along the corridor in pairs: odd rooms left, even rooms right.
export const corridorRooms=floor=>Array.from({length:10},(_,i)=>({
  number:String(floor*100+i+1).padStart(3,'0'),side:i%2?'right':'left',
  x:i%2?HOTEL_CORRIDOR.width:0,z:4+Math.floor(i/2)*4
}));
export const facingCorridorExit=player=>doorwayTarget(player,{x:HOTEL_CORRIDOR.width/2,z:0},1.2);
const pictures=[[0,10],[1,14]];
const pictureTitles=[
  ['NIGHT SEA, BY FREDERIC','MONTAINS WHITE, BY FREDERIC'],
  ['NIGHT RIVER, BY MR ART','NEON CITY STREETS, BY MR ART'],
  ['THE MOON, BY PAVEL CHEKOV','EXPLORING THE UNKNOWN, BY PAVEL CHEKOV']
];
const pictureIndex=floor=>(floor-1)%pictureTitles.length;
export function corridorReply(player,floor,hotel={}){
  const wallView={x:player.z,z:player.x,angle:Math.PI/2-player.angle};
  for(const [side,z] of pictures){
    const faceX=side?HOTEL_CORRIDOR.width-.11:.11;
    if(doorwayTarget(wallView,{x:z,z:faceX},.62))return pictureTitles[pictureIndex(floor)][side];
  }
  for(const room of corridorRooms(floor)){
    if(doorwayTarget(wallView,{x:room.z,z:room.x},.55)){
      if(room.number==='310'&&hotel.businessmanInside)return hotel.businessmanCompanionInside
        ?"I HEAR THAT SOMEONE'S HAVING FUN INSIDE!"
        :"I HEAR THAT SOMEONE'S PLAYING VIDEOGAMES INSIDE.";
      return "IT'S LOCKED...";
    }
  }
  return null;
}
// The same wall fittings appear on every floor. Include the furthest
// projection of the door handles and the metal picture frames.
const wallFittings=[
  ...corridorRooms(1).map(room=>({right:room.side==='right',z:room.z,halfWidth:.68,depth:.23})),
  ...pictures.map(([side,z])=>({right:!!side,z,halfWidth:.62,depth:.11}))
];
const corridorBounds=floorBounds(0,0,HOTEL_CORRIDOR.width,HOTEL_CORRIDOR.depth).expandByScalar(-.3);
export function moveInHotelCorridor(player,dx,dz,guest){
  const {width}=HOTEL_CORRIDOR,point=new Vector2();
  stepHotelMovement(dx,dz,.1,(stepX,stepZ)=>{
    point.set(player.x+stepX,player.z+stepZ);
    const nearDoor=hotelWallClearance(point.x,width/2,1.3,.26);
    corridorBounds.clampPoint(point,point);
    const z=Math.max(nearDoor,point.y);
    let x=point.x;
    for(const f of wallFittings){
      const clearance=hotelWallClearance(z,f.z,f.halfWidth,f.depth);
      x=f.right?Math.min(x,width-clearance):Math.max(x,clearance);
    }
    if(hotelPersonBlocks(player,{x,z},guest))return false;
    player.x=x;player.z=z;
  });
}
// Each hotel and floor retains its own window position. Progress is continuous,
// so another press during travel reverses it without snapping.
export const corridorWindowState=(hotel,floor)=>(hotel.corridorWindows??={})[floor]??={progress:0,open:false};
export function corridorWindowView(player,state){
  const {depth,window:{x,w}}=HOTEL_CORRIDOR;
  if(!state.open||state.progress<1||!doorwayTarget(player,{x:x+w/2,z:depth},w/2))return null;
  return {standing:{...player},x:x+w/2,z:depth+.16,angle:0,pitch:0};
}
export function interactCorridorWindow(player,state){
  const {depth,window:{x,w}}=HOTEL_CORRIDOR;
  if(!doorwayTarget(player,{x:x+w/2,z:depth},w/2))return false;
  state.open=!state.open;
  return true;
}
export function advanceCorridorWindow(state,dt){
  const step=Math.max(0,dt)/1.2;
  state.progress=state.open?Math.min(1,state.progress+step):Math.max(0,state.progress-step);
}

const DIGITS={0:['111','101','101','101','111'],1:['010','110','010','010','111'],2:['111','001','111','100','111'],3:['111','001','111','001','111'],4:['101','101','111','001','001'],5:['111','100','111','001','111'],6:['111','100','111','101','111'],7:['111','001','010','010','010'],8:['111','101','111','101','111'],9:['111','101','111','001','111']};

export function drawHotelCorridor({face,quad,box,look:facade,floor,windowState={progress:0},casements=true}){
  const look=hotelInteriorLook(facade),{width:W,depth:D,height:H,window:win}=HOTEL_CORRIDOR;
  for(let x=0;x<W;x+=.8)for(let z=0;z<D;z++)quad(x,0,z,.8,1,look.floor[(Math.round(x/.8)+z)%2]);
  quad(.8,.008,0,W-1.6,D,look.carpet);
  for(const x of [.75,W-.8])quad(x,.012,0,.05,D,look.metal);
  quad(0,H,0,W,D,look.panel);
  for(const [x,z,w,d] of [[-.12,0,.12,D],[W,0,.12,D],[0,-.12,W,.12]]){
    box(x,0,z,w,1.05,d,look.panel);
    box(x,1.05,z,w,.06,d,look.metal);
    box(x,1.11,z,w,H-1.11,d,look.wall);
  }
  // The far wall surrounds a real opening; exterior geometry sits beyond it.
  // The sill replaces the wall's top beneath it. Keeping both caps at win.y
  // leaves coplanar faces that flicker when looking down through the window.
  const sillLeft=win.x-.1,sillRight=win.x+win.w+.1;
  for(const [x,y,w,h] of [[0,0,sillLeft,win.y],[sillLeft,0,sillRight-sillLeft,win.y-.07],
    [sillRight,0,W-sillRight,win.y],[0,win.y+win.h,W,H-win.y-win.h],
    [0,win.y,win.x,win.h],[win.x+win.w,win.y,W-win.x-win.w,win.h]])box(x,y,D,w,h,.12,look.wall);
  for(const x of [0,W-.1])box(x,H-.12,0,.1,.12,D,look.wood[0]);
  drawHotelDoubleDoor(box,W/2,0,.06,look,1);
  for(const room of corridorRooms(floor)){
    const left=room.side==='left',at=(offset,width)=>left?offset:W-offset-width;
    box(at(.01,.08),0,room.z-.68,.08,2.6,1.36,look.metal);
    box(at(.09,.035),.04,room.z-.6,.035,2.48,1.2,look.wood[0]);
    for(const y of [.22,1.15])box(at(.125,.025),y,room.z-.49,.025,.78,.98,look.wood[1]);
    box(at(.16,.07),.99,room.z+.39,.07,.045,.15,look.metal);
    box(at(.155,.025),1.95,room.z-.27,.025,.3,.54,look.metal);
    // Read left-to-right from either wall, using depth-tested, smooth glyphs.
    const size=.038,sign=left?1:-1,x=left?.185:W-.185;
    for(const [i,digit] of [...room.number].entries())for(let row=0;row<5;row++)for(let col=0;col<3;col++){
      if(DIGITS[digit][row][col]!=='1')continue;
      const z=room.z+sign*((i*4+col-5.5)*size),y=2.195-row*size;
      face([{x,y,z},{x,y,z:z+sign*size},{x,y:y-size,z:z+sign*size},{x,y:y-size,z}],look.wood[0],null,true);
    }
  }
  // Three evenly spaced flush ceiling lights, with brass surrounds and warm diffusers.
  for(const z of [D/6,D/2,D*5/6]){
    box(W/2-.48,H-.1,z-.68,.96,.1,1.36,look.metal);
    box(W/2-.4,H-.14,z-.6,.8,.04,1.2,'#f4ddae');
  }
  // Repeat the painting pairs on higher floors.
  for(const [side,z] of pictures){
    const at=(off,w)=>side?W-off-w:off;
    const frameX=at(.03,.08);
    for(const y of [1.35,2.02])box(frameX,y,z-.62,.08,.07,1.24,look.metal);
    for(const edge of [-.62,.55])box(frameX,1.42,z+edge,.08,.6,.07,look.metal);
    const image=corridorPainting(pictureIndex(floor)+1,side),x=at(.11,0),direction=side?-1:1;
    face([[0,0],[1,0],[1,1],[0,1]].map(([u,v])=>({
      x,y:2.02-v*.6,z:z+direction*(u-.5)*1.1,u:u*image.width,v:v*image.height
    })), '#ffffff',image);
  }
  drawCorridorWindow(face,box,look,floor,windowState.progress,casements);
}

// Align the view with the exterior window rows, spaced 26 pixels apart at 9 pixels per unit.
export function corridorElevation(floor){
  const {y,h}=HOTEL_CORRIDOR.window;
  return (65+11+15/2+(floor-1)*26)/9-y-h/2;
}
function drawCorridorWindow(face,box,look,floor,progress,casements){
  const {width:W,depth:D,window:{x,y,w,h}}=HOTEL_CORRIDOR;
  const wall=(x,y,z,w,h,color)=>face([{x,y,z},{x:x+w,y,z},{x:x+w,y:y+h,z},{x,y:y+h,z}],color);
  // Continue the hotel wall below the sill when the player leans outside.
  const ground=-corridorElevation(floor);
  wall(-10,ground,D+.12,24,-ground,look.wall);
  for(const [fx,fy,fw,fh] of [[x,y,w,.08],[x,y+h-.08,w,.08],[x,y,.08,h],[x+w-.08,y,.08,h]])box(fx,fy,D-.06,fw,fh,.12,look.metal);
  box(x-.1,y-.07,D-.22,w+.2,.07,.38,look.column[0]);
  // Two outward-opening casements. Their rails, handles and glass highlights
  // all rotate around the outer jambs; the view through the glass stays clear.
  if(casements)for(const side of [0,1])drawCorridorCasement(face,look,side,progress);
}

export const corridorWindowAngle=progress=>progress*progress*(3-2*progress)*Math.PI*.45;
// The same casement geometry is drawn directly by Canvas or retained at progress
// zero and rotated around its jamb by Three.js.
export function drawCorridorCasement(face,look,side,progress){
  const {depth:D,window:{x,y,w,h}}=HOTEL_CORRIDOR;
  const angle=corridorWindowAngle(progress),leafWidth=(w-.16)/2,leafHeight=h-.16;
  const hinge=side?x+w-.08:x+.08,sign=side?-1:1;
  const point=(u,v,d)=>({x:hinge+sign*(u*Math.cos(angle)-d*Math.sin(angle)),y:y+.08+v,z:D+.01+u*Math.sin(angle)+d*Math.cos(angle)});
  const rail=(u,v,d,rw,rh,rd,color)=>{
    const a=point(u,v,d),b=point(u+rw,v,d),c=point(u+rw,v+rh,d),e=point(u,v+rh,d);
    const A=point(u,v,d+rd),B=point(u+rw,v,d+rd),C=point(u+rw,v+rh,d+rd),E=point(u,v+rh,d+rd);
    for(const vertices of [[a,b,c,e],[A,E,C,B],[a,A,B,b],[e,c,C,E],[a,e,E,A],[b,B,C,c]])face(vertices,color);
  };
  for(const [u,v,rw,rh] of [[0,0,leafWidth,.055],[0,leafHeight-.055,leafWidth,.055],[0,0,.055,leafHeight],[leafWidth-.055,0,.055,leafHeight],[0,leafHeight*.55,leafWidth,.045]])rail(u,v,-.035,rw,rh,.07,look.metal);
  rail(leafWidth-.12,leafHeight*.42,-.1,.035,.22,.065,look.metal);
  // Thin reflected streaks make the moving glass visible without hiding the skyline.
  for(const v of [.25,leafHeight*.65]){
    const u=leafWidth*.3;
    face([point(u,v,0),point(u+.018,v,0),point(u+.22,v+.28,0),point(u+.202,v+.28,0)],'#6e7b88');
  }
}
