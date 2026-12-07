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

import {COUNTER_DEPTH,HOTEL_RAIL_HEIGHT,CLERK_HEIGHT,CLERK_RADIUS} from './counter-dimensions.js';
import {facesEntrance} from './entrances.js';
import {drawMagicBoot} from './magic-boot.js';
import {SHOE_COLORS,TEEN_OUTFITS,outfit} from './sprites.js?v=bumps-1';
import {OTHER_PUB_TYPES,PUNK_GIRL_TYPE,pubLimit,characterHeight,characterGirth} from './world.js?v=bumps-1';
import {venueDialogue} from './venue-dialogue.js';
import {register} from './register.js';

// Interior coordinates are local: the street entrance is centred on the south wall.
// Anchor the countertop to its original rear edge.
const barFront=14.8-COUNTER_DEPTH;
const standardStaffHeight=1.89,originalStaffScale=4/3;
const tapScale=CLERK_HEIGHT/(standardStaffHeight*originalStaffScale);
export const PUB_SEATING_SCALE=.9;
// The seated leg model is fitted to the chair for a default-height pedestrian.
export const pubLegScale=type=>PUB_SEATING_SCALE*characterHeight(type)/characterHeight();
// Overlap the bottom of the torso with the bent thighs at seat level.
export const PUB_SEATED_BASE=.55*PUB_SEATING_SCALE;
const chairWidth=.8*PUB_SEATING_SCALE,tableRadius=1.6*PUB_SEATING_SCALE;
export const PUB_TABLE_HEIGHT=1.102*PUB_SEATING_SCALE;
export const PUB={width:30,depth:18,height:5,door:{x:9,z:0},spawn:{x:9,z:1.8,angle:0},
  walls:[{x:17.8,z:0,w:.4,d:6},{x:17.8,z:10,w:.4,d:8}],
  bar:{x:0,z:barFront,w:15,d:COUNTER_DEPTH,height:HOTEL_RAIL_HEIGHT},
  taps:[5,6.1,11.6].map(x=>({x,z:barFront+.2,radius:.18*tapScale,targetHeight:.6*tapScale})),
  staffDoor:{x:16.4,z:18},
  toiletDoor:{x:24.5,z:18},
  shelves:{x:2,z:17.25,w:13,d:.65},
  chandeliers:[{x:9,z:6},{x:9,z:11},{x:24,z:5},{x:24,z:13}],
  bartender:{x:9,z:15.5,radius:CLERK_RADIUS,height:CLERK_HEIGHT},
  // A customer's pint left on the counter, between the taps.
  barBeer:{x:7.1,z:barFront+.35,radius:.13},
  barBeerPositions:[{x:7.1,z:barFront+.35,radius:.13},{x:10.3,z:barFront+.35,radius:.13}],
  tables:[{x:4,z:4,radius:tableRadius},{x:14,z:4,radius:tableRadius},{x:4,z:9,radius:tableRadius},
    {x:22,z:3.5,radius:tableRadius},{x:27,z:3.5,radius:tableRadius},{x:24.5,z:9,radius:tableRadius},
    {x:22,z:14.5,radius:tableRadius},{x:27,z:14.5,radius:tableRadius}]};
const barTopThickness=.15;
export const pubWallBandHeight=PUB.bar.height-barTopThickness;
export const pubChairs=()=>PUB.tables.flatMap((table,tableIndex)=>[-1,1].map((side,seat)=>({
  x:table.x-chairWidth/2,z:table.z+side*(table.radius+.05+chairWidth/2)-chairWidth/2,w:chairWidth,d:chairWidth,side,tableIndex,seat
})));
export function facingPubChair(player,patrons=[],reserved){
  let nearest=null,distance=1.5;
  for(const chair of pubChairs()){
    if(patrons[chair.tableIndex]?.[chair.seat]!=null||(reserved?.tableIndex===chair.tableIndex&&reserved?.seat===chair.seat))continue;
    const dx=chair.x+chair.w/2-player.x,dz=chair.z+chair.d/2-player.z;
    const gap=Math.hypot(dx,dz);
    if(gap>distance)continue;
    // Include the chair's width in the viewing cone. Up close, its edges
    // remain usable even when its centre moves away from the crosshair.
    const radius=Math.hypot(chair.w,chair.d)/2;
    const halfAngle=.45+Math.asin(Math.min(1,radius/Math.max(gap,.001)));
    if(gap>radius&&(dx*Math.sin(player.angle)+dz*Math.cos(player.angle))/gap<Math.cos(halfAngle))continue;
    // Do not reach through a dividing wall or a table to sit down.
    let blocked=false;
    for(let t=.1;t<1;t+=.1){
      const x=player.x+dx*t,z=player.z+dz*t;
      if(PUB.walls.some(b=>x>b.x&&x<b.x+b.w&&z>b.z&&z<b.z+b.d)||PUB.tables.some(b=>Math.hypot(x-b.x,z-b.z)<b.radius)){blocked=true;break;}
    }
    if(!blocked){nearest=chair;distance=gap;}
  }
  return nearest;
}
// A random character who would not push their kind over its pub limit, or
// null when every kind is full. Present lists the types already inside.
export function choosePubType(present,random=Math.random){
  const count=new Map();for(const type of present)if(type!=null)count.set(type,(count.get(type)??0)+1);
  const open=OTHER_PUB_TYPES.filter(type=>(count.get(type)??0)<pubLimit(type));
  return open.length?open[Math.floor(random()*open.length)]:null;
}
export const pubTypesPresent=patrons=>patrons.flatMap(seats=>seats?[seats[0],seats[1]]:[]);
export function createPubPatrons(random=Math.random){
  const punkTable=Math.floor(random()*PUB.tables.length),present=[PUNK_GIRL_TYPE];
  return PUB.tables.map((_,index)=>{
    // 10% empty, 45% solo, 45% paired.
    const roll=random(),count=roll<.1?0:roll<.55?1:2,seats=[null,null];
    const first=random()<.5?0:1;
    if(index===punkTable)seats[first]=PUNK_GIRL_TYPE;
    for(let i=0;i<count;i++){
      const seat=(first+i)%2;if(seats[seat]!=null)continue;
      seats[seat]=choosePubType(present,random);present.push(seats[seat]);
    }
    seats.beerSides=[random()<.5?-1:1,random()<.5?-1:1];
    // Outfit variants follow patrons between the street sprite and their seat.
    seats.variants=[random(),random()];
    // Glass colours belong to the pub's persistent seats, not to a camera view.
    seats.beerDark=[random()<1/3,random()<1/3];
    return seats;
  });
}
export function ensureSeatedPubPatron(patrons,type,reserved){
  if(pubTypesPresent(patrons).includes(type))return;
  const chairs=pubChairs().filter(c=>!(c.tableIndex===reserved?.tableIndex&&c.seat===reserved.seat));
  const occupant=c=>patrons[c.tableIndex][c.seat];
  const chair=chairs.find(c=>occupant(c)==null&&patrons[c.tableIndex][1-c.seat]==null)
    ??chairs.find(c=>occupant(c)==null)
    ??chairs.find(c=>occupant(c)!==PUNK_GIRL_TYPE);
  if(chair)patrons[chair.tableIndex][chair.seat]=type;
}
export function facingDoorway(player,target,halfWidth,reach=3){
  const dz=target.z-player.z,forwardZ=Math.cos(player.angle);
  // Aim at the whole doorway, rather than a shrinking cone around its centre.
  // The same facing direction stays valid as the player approaches the wall.
  if(dz*forwardZ<=0||Math.abs(forwardZ)<1e-6)return false;
  const distance=Math.hypot(Math.max(0,Math.abs(player.x-target.x)-halfWidth),dz);
  if(distance>reach)return false;
  const hitX=player.x+Math.sin(player.angle)*dz/forwardZ;
  return Math.abs(hitX-target.x)<=halfWidth+.15;
}
// The nearest round thing in reach and in view, with the same reach and cone as a pub chair.
// A thing may stretch its reach, as the bartender does across the bar.
export function facingNearest(player,things){
  let nearest=null,distance=Infinity;
  for(const thing of things){
    const dx=thing.x-player.x,dz=thing.z-player.z,gap=Math.hypot(dx,dz);
    if(gap>thing.radius+(thing.reach??1.2)||gap>=distance)continue;
    const halfAngle=.45+Math.asin(Math.min(1,thing.radius/Math.max(gap,.001)));
    if(gap>thing.radius&&(dx*Math.sin(player.angle)+dz*Math.cos(player.angle))/gap<Math.cos(halfAngle))continue;
    nearest=thing;distance=gap;
  }
  return nearest;
}
export function facingPubDoor(player,buildings){
  return buildings.find(b=>{
    if(b.sign!=='NEON PUB')return false;
    return facesEntrance(player,b,facingDoorway);
  });
}
export function facingBlueNoteDoor(player,buildings){
  return buildings.find(b=>b.sign==='BLUE NOTE'&&facesEntrance(player,b,facingDoorway));
}
export const facingPubExit=player=>player.z>PUB.door.z&&facingDoorway(player,PUB.door,.7);
export const facingStaffDoor=player=>player.z<PUB.staffDoor.z&&facingDoorway(player,PUB.staffDoor,.7);
export const facingToiletDoor=player=>player.z<PUB.toiletDoor.z&&facingDoorway(player,PUB.toiletDoor,.7);
// Behind the bar the bartender waves the player back to the customers' side.
export const BARTENDER_REPLY='CLIENTS ON THE OTHER SIDE, PLEASE.';
export const behindBar=player=>player.z>PUB.bar.z+PUB.bar.d&&player.x<PUB.walls[0].x;
// The bottles on the backbar. Across the bar only the bartender and what
// stands on the counter are in reach, so they answer from behind it alone.
export const BOTTLES_REPLY='SO MANY BOTTLES!';
export const facingBottles=player=>behindBar(player)&&player.z<PUB.shelves.z&&facingDoorway(player,{x:PUB.shelves.x+PUB.shelves.w/2,z:PUB.shelves.z},PUB.shelves.w/2,5);
export const facingBartender=player=>behindBar(player)&&facingNearest(player,[PUB.bartender])!=null;
// From the customers' side the counter and the aisle behind it add to the usual reach.
export function facingAcrossCounter(player,counter,staff){
  if(player.z>=counter.z)return false;
  // Talk across the counter itself, not around its open end.
  const x=player.x+(staff.x-player.x)*(counter.z-player.z)/(staff.z-player.z);
  if(x<counter.x||x>counter.x+counter.w)return false;
  return facingNearest(player,[{...staff,reach:1.2+staff.z-counter.z}])!=null;
}
export const facingBartenderAcrossBar=player=>facingAcrossCounter(player,PUB.bar,PUB.bartender);
// The pint on the bar belongs to someone else.
export const BAR_BEER_REPLY="IT SMELLS GOOD, BUT IT'S NOT MINE.";
// Each pub keeps the pint first seen on its counter.
export function pubBarBeer(pub,rng=Math.random){
  if(pub.barBeer)pub.barBeer.z=PUB.barBeer.z;
  return pub.barBeer??=({...PUB.barBeerPositions[Math.floor(rng()*PUB.barBeerPositions.length)],dark:rng()<.5});
}
// Target a counter object precisely, so nearby staff can still be addressed.
// Objects are in reach across the counter from either side.
export function facingCounterObject(player,object){
  const dx=object.x-player.x,dz=object.z-player.z;
  const ahead=dx*Math.sin(player.angle)+dz*Math.cos(player.angle);
  if(ahead<=0||Math.hypot(dx,dz)>object.radius+2)return false;
  return Math.abs(dx*Math.cos(player.angle)-dz*Math.sin(player.angle))<=object.radius+.12;
}
export function pubTapReply(player){
  const front=player.z<PUB.bar.z,rear=player.z>PUB.bar.z+PUB.bar.d;
  if(!front&&!rear)return null;
  if(!PUB.taps.some(tap=>facingCounterObject(player,tap)))return null;
  return front?"I CAN'T REACH IT.":"HEY! YOU CAN'T SERVE YOURSELF!";
}
// Pick a line, hear the answer (Space for each further line), then pick again.
// A line that ends the chat does so once its answer has been heard; one with
// a next block offers that block's lines instead, once its answer is over.
// A script is a list of lines, or a list of blocks of lines starting at the first.
// A line that needs a register key is offered only once the player has it; an
// answer given as {say,sets} adds its key to the register as it is said.
// Offered items are answered by item id, or by an `any` gift for every item.
export class StaffTalk{
  // Marks are what has happened in this conversation only: an option or gift
  // with marks adds one, and an option with needsMarks waits for all of its.
  constructor(script=venueDialogue()?.interactive.bartender?.script??[],record=register,inventory=null,gifts={}){this.marks=new Set();this.gifts=gifts;this.inventory=inventory;this.giving=false;this.blocks=Array.isArray(script[0])?script:[script];this.record=record;this.block=0;this.selected=0;this.answer=[];this.over=false;}
  get script(){
    if(this.giving)return [...this.inventory.items.map(item=>{
      const resolve=reply=>typeof reply==='function'?reply(this.record):reply;
      const response=resolve(this.gifts[item.id])??resolve(this.gifts.any)??['NO, THANK YOU.'];
      return {ask:item.name,...(Array.isArray(response)?{answer:response}:response)};
    }),{ask:'BACK',action:'back'}];
    const options=this.blocks[this.block].filter(option=>(!option.visible||option.visible())&&(option.needs==null||option.needs in this.record)&&(option.unless==null||!(option.unless in this.record))&&(option.needsMarks??[]).every(mark=>this.marks.has(mark)));
    const giveRule=this.blocks[this.block].giveAfter;
    return this.inventory&&this.blocks[this.block].allowGifts!==false&&(!giveRule||this.record[giveRule])?[...options,{ask:'GIVE',action:'give',separator:true}]:options;
  }
  get line(){const said=this.answer[0];return said?.say??said??null;}
  move(step){if(!this.line)this.selected=(this.selected+step+this.script.length)%this.script.length;}
  confirm(choice=this.selected){
    if(this.line)this.answer.shift();
    else{
      const option=this.script[choice];
      if(!option||option.disabled)return;
      if(option.action==='give'){this.returnSelection=choice;this.giving=true;this.selected=0;return;}
      if(option.action==='back'){this.giving=false;this.selected=this.returnSelection;return;}
      if(this.giving&&option.accept){
        this.inventory.items.splice(choice,1);
        this.inventory.selected=Math.max(0,Math.min(this.inventory.selected,this.inventory.items.length-1));
        this.giving=false;
        choice=0;
      }
      if(option.marks)this.marks.add(option.marks);
      this.selected=choice;this.chosen=option;this.answer=[...(typeof option.answer==='function'?option.answer():option.answer)];
    }
    const line=this.answer[0];
    if(line?.gives&&!this.record[line.sets])this.inventory.take(line.gives);
    if(line?.sets)this.record[line.sets]=true;
    if(this.line)return;
    this.over=!!this.chosen.ends;
    if(this.chosen.next!=null){this.block=this.chosen.next;this.selected=0;}
  }
}
export function pubPersonBlocks(start,end,person){
  if(Array.isArray(person))return person.some(p=>pubPersonBlocks(start,end,p));
  if(!person)return false;
  const clearance=.85,dx=end.x-start.x,dz=end.z-start.z;
  const distance=Math.hypot(start.x-person.x,start.z-person.z);
  // Allow someone already touching to move away rather than become trapped.
  if(distance<clearance&&(start.x-person.x)*dx+(start.z-person.z)*dz>=0&&Math.hypot(end.x-person.x,end.z-person.z)>distance)return false;
  const length=dx*dx+dz*dz,t=length?Math.max(0,Math.min(1,((person.x-start.x)*dx+(person.z-start.z)*dz)/length)):0;
  return Math.hypot(start.x+dx*t-person.x,start.z+dz*t-person.z)<clearance;
}
// Chair and table bumps report the affected occupied seat once each.
export function moveInPub(player,dx,dz,patrons=[],walker,bumpedSeats=[],bumpedWalkers=[]){
  const radius=.3,obstacles=[...PUB.walls,PUB.bar,PUB.shelves],chairs=pubChairs();
  let bumpedPerson=false;
  const overlaps=(x,z,b)=>x>b.x-radius&&x<b.x+b.w+radius&&z>b.z-radius&&z<b.z+b.d+radius;
  const clear=(x,z)=>{
    const hit=(Array.isArray(walker)?walker:[walker]).find(w=>pubPersonBlocks(player,{x,z},w));
    if(hit){
      if(!bumpedWalkers.includes(hit))bumpedWalkers.push(hit);
      bumpedPerson=true;return false;
    }
    if(x<radius||x>PUB.width-radius||z<radius||z>PUB.depth-radius)return false;
    if(obstacles.some(b=>overlaps(x,z,b)))return false;
    const hitTable=PUB.tables.findIndex(b=>Math.hypot(x-b.x,z-b.z)<b.radius+radius);
    if(hitTable!==-1){
      // Only the table edge near a patron forgives an imprecise approach.
      const nearest=chairs.filter(b=>b.tableIndex===hitTable&&patrons[b.tableIndex]?.[b.seat]!=null)
        .sort((a,b)=>Math.hypot(x-a.x-a.w/2,z-a.z-a.d/2)-Math.hypot(x-b.x-b.w/2,z-b.z-b.d/2))[0];
      if(nearest&&Math.hypot(x-nearest.x-nearest.w/2,z-nearest.z-nearest.d/2)<=1.6*PUB_SEATING_SCALE){
        if(!bumpedSeats.includes(nearest))bumpedSeats.push(nearest);
        bumpedPerson=true;
      }
      return false;
    }
    const hitChairs=chairs.filter(b=>overlaps(x,z,b));
    const hitBartender=Math.hypot(x-PUB.bartender.x,z-PUB.bartender.z)<PUB.bartender.radius+radius;
    const hitPatrons=hitChairs.filter(b=>patrons[b.tableIndex]?.[b.seat]!=null);
    for(const chair of hitPatrons)if(!bumpedSeats.includes(chair))bumpedSeats.push(chair);
    if(hitBartender||hitPatrons.length)bumpedPerson=true;
    return !hitBartender&&!hitChairs.length;
  };
  // Substeps keep running and diagonal motion from crossing furniture or walls.
  const count=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.15));
  for(let i=0;i<count;i++){
    if(dx&&clear(player.x+dx/count,player.z))player.x+=dx/count;
    if(dz&&clear(player.x,player.z+dz/count))player.z+=dz/count;
  }
  return bumpedPerson;
}
// Faceted cylinders give glasses, bottles and tables actual round silhouettes.
export function drawCylinder(face,x,y,z,r,h,color,top=color,rTop=r){
  const n=16,ring=(i,yy,rr)=>({x:x+Math.cos(i*2*Math.PI/n)*rr,y:yy,z:z+Math.sin(i*2*Math.PI/n)*rr});
  for(let i=0;i<n;i++)face([ring(i,y,r),ring(i+1,y,r),ring(i+1,y+h,rTop),ring(i,y+h,rTop)],color);
  face(Array.from({length:n},(_,i)=>ring(i,y+h,rTop)),top);
  face(Array.from({length:n},(_,i)=>ring(i,y,r)),color);
}
// An octagonal rod between two points.
export function drawRod(face,a,b,r,color){
  const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,len=Math.hypot(dx,dy,dz);
  const axis={x:dx/len,y:dy/len,z:dz/len};
  const horizontal=Math.hypot(dx,dz);
  const u=horizontal>.001?{x:-dz/horizontal,y:0,z:dx/horizontal}:{x:1,y:0,z:0};
  const v={x:axis.y*u.z-axis.z*u.y,y:axis.z*u.x-axis.x*u.z,z:axis.x*u.y-axis.y*u.x};
  const point=(p,i)=>{const c=Math.cos(i*Math.PI/4)*r,t=Math.sin(i*Math.PI/4)*r;return {x:p.x+u.x*c+v.x*t,y:p.y+u.y*c+v.y*t,z:p.z+u.z*c+v.z*t};};
  for(let i=0;i<8;i++)face([point(a,i),point(a,i+1),point(b,i+1),point(b,i)],color);
}
// Staff standing behind a counter, facing -z. Types 0-3 tend the pub bar;
// type 3 is Nurse Joy. Type 4 is the blonde hotel receptionist.
export const NURSE_JOY=3,BLONDE_RECEPTIONIST=4;
export function drawCounterClerk(helpers,at,type){
  // The nurse's cap and the large bartender's hair add to the base model height.
  const modelHeight=type===NURSE_JOY?2.08:type===2?1.98:standardStaffHeight;
  drawStaff(helpers,at,type,CLERK_HEIGHT/modelHeight);
}
export function drawStaff({face,box,cylinder=(...args)=>drawCylinder(face,...args)},at,type,staffScale=originalStaffScale){
  const {x,z}=at;
  const staffBox=(px,py,pz,w,h,d,...colors)=>box(x+(px-x)*staffScale,py*staffScale,z+(pz-z)*staffScale,w*staffScale,h*staffScale,d*staffScale,...colors);
  const staffCylinder=(px,py,pz,r,h,color,top=color,rTop=r)=>cylinder(x+(px-x)*staffScale,py*staffScale,z+(pz-z)*staffScale,r*staffScale,h*staffScale,color,top,rTop*staffScale);
  const staffFace=(points,...args)=>face(points.map(p=>({x:x+(p.x-x)*staffScale,y:p.y*staffScale,z:z+(p.z-z)*staffScale})),...args);
  const rocker=type==='rocker';
  const nurse=type===NURSE_JOY,large=type===2,blonde=type===BLONDE_RECEPTIONIST;
  const skin=(rocker||type===0)?'#94624e':nurse?'#f4bdab':blonde?'#efc3a4':'#e2aa8c';
  const hair=(rocker||type===0)?'#201e26':nurse?'#ee7c9e':blonde?'#d9b45a':large?'#88553d':'#49352c';
  const width=large?.86:.56,depth=large?.5:.34,head=large?.23:.19;
  const shirt=rocker?'#23252b':nurse?'#f29bb7':blonde?'#2b3150':large?'#729083':'#eee5cf';
  if(blonde){
    // Trousers over high-heeled court shoes that match her blazer: the toe
    // on the floor in front, the heel raised on a thin stiletto behind.
    for(const dx of [-.16,.08]){
      staffBox(x+dx,.11,z-.1,.16,.71,.22,'#282731');
      staffBox(x+dx+.01,0,z-.2,.14,.05,.12,'#2b3150');
      staffBox(x+dx+.01,.04,z-.12,.14,.07,.08,'#2b3150');
      staffBox(x+dx+.01,.08,z-.06,.14,.03,.16,'#2b3150');
      staffBox(x+dx+.055,0,z+.06,.05,.08,.04,'#2b3150');
    }
  }else if(rocker){
    // A slightly flared skirt meets the existing belt at the waist.
    const skirtCorner=(side,end,y,w,d)=>({x:x+side*w/2,y,z:z+end*d/2});
    const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
    const hem=corners.map(([side,end])=>skirtCorner(side,end,.59,.64,.40));
    const waist=corners.map(([side,end])=>skirtCorner(side,end,.815,width,depth));
    staffFace(hem,'#211d25');
    for(let i=0;i<4;i++){
      const next=(i+1)%4;
      staffFace([hem[i],hem[next],waist[next],waist[i]],i%2?'#302935':'#3b323f');
    }
    for(const dx of [-.16,.08]){
      const legX=x+dx+.08,tights='#413332';
      staffCylinder(legX,.35,z+.01,.074,.12,tights,tights,.069);
      staffCylinder(legX,.47,z+.01,.069,.16,tights,tights,.091);
      staffBox(x+dx-.012,.14,z-.11,.184,.22,.24,'#232427');
      staffBox(x+dx-.012,.04,z-.225,.184,.095,.20,'#303136');
      staffBox(x+dx-.018,0,z-.23,.196,.045,.15,'#151519');
      // The instep rises from the grounded toe to a narrow heel.
      for(const side of [-.012,.172]){
        const px=x+dx+side;
        staffFace([{x:px,y:.04,z:z-.09},{x:px,y:.13,z:z+.09},
          {x:px,y:.18,z:z+.09},{x:px,y:.13,z:z-.09}],'#232427');
      }
      for(const [toeY,heelY] of [[.04,.13],[.13,.18]]){
        staffFace([{x:x+dx-.012,y:toeY,z:z-.09},{x:x+dx+.172,y:toeY,z:z-.09},
          {x:x+dx+.172,y:heelY,z:z+.09},{x:x+dx-.012,y:heelY,z:z+.09}],'#232427');
      }
      staffBox(x+dx+.045,0,z+.07,.07,.15,.055,'#151519');
      staffBox(x+dx-.014,.22,z-.13,.188,.04,.025,'#39393e');
      staffBox(x+dx+.09,.222,z-.139,.045,.035,.012,'#acafb3');
    }
  }else for(const dx of [-.16,.08])staffBox(x+dx,0,z-.1,.16,.82,.22,nurse?'#f5eee5':'#282731');
  staffBox(x-width/2,.8,z-depth/2,width,.57,depth,shirt);
  if(nurse||large){
    staffBox(x-width/2,.48,z-depth/2,width,.38,depth,shirt);
    staffBox(x-width*.34,.52,z-depth/2-.025,width*.68,.73,.03,'#f5eee5');
    staffBox(x-width/2,1.05,z-depth/2-.04,width,.07,.04,'#fff4df');
  }else if(blonde){
    // A navy blazer open over a white blouse, with a brass name badge.
    staffBox(x-.07,1.06,z-depth/2-.03,.14,.31,.04,'#f3ece0');
    staffBox(x+.12,1.17,z-depth/2-.03,.09,.04,.03,'#cfad6b');
  }else if(rocker){
    const beltFront=z-depth/2-.025;
    staffBox(x-width/2-.008,.80,beltFront,width+.016,.065,depth+.04,'#111114');
    staffBox(x-.048,.805,beltFront-.012,.096,.055,.014,'#c5c8ca');
    staffBox(x-.032,.817,beltFront-.015,.064,.031,.005,'#111114');
    staffBox(x-.006,.829,beltFront-.02,.044,.009,.006,'#c5c8ca');
    // Tailor the jacket front in horizontal bands, tapering into the waist.
    const levels=[[.82,0],[.98,.025],[1.08,.085],[1.18,.145],[1.27,.10],[1.36,.01]];
    const profile=[[0,.7],[.12,1],[.21,.80],[width/2,0]];
    const point=(dx,y,projection,offset=0)=>{
      const i=profile.findIndex(([edge])=>edge>=Math.abs(dx));
      const [edge,fullness]=profile[i], [prev,base]=profile[Math.max(0,i-1)];
      const blend=i?(Math.abs(dx)-prev)/(edge-prev):0;
      return {x:x+dx,y,z:z-depth/2-.002-projection*(base+(fullness-base)*blend)-offset};
    };
    for(let row=1;row<levels.length;row++){
      const [low,lower]=levels[row-1],[high,upper]=levels[row];
      for(const side of [-1,1]){
        for(let col=1;col<profile.length;col++){
          const left=side*profile[col-1][0],right=side*profile[col][0];
          staffFace([point(left,low,lower),point(right,low,lower),
            point(right,high,upper),point(left,high,upper)],
            ['#303239','#363940','#27292f'][col-1]);
        }
        if(low>=1.08){
          const lapel=y=>side*(.035+(y-1.08)*.52);
          staffFace([point(lapel(low),low,lower,.008),point(lapel(low)+side*.035,low,lower,.008),
            point(lapel(high)+side*.035,high,upper,.008),point(lapel(high),high,upper,.008)],'#59606b');
        }
      }
      const zipper=y=>-.16+(y-.82)*.48;
      staffFace([point(zipper(low),low,lower,.012),point(zipper(low)+.014,low,lower,.012),
        point(zipper(high)+.014,high,upper,.012),point(zipper(high),high,upper,.012)],'#d3d6d9');
    }
    for(const side of [-1,1]){
      const stud=point(side*.15,1.27,.10,.025);
      staffBox(stud.x-.012,stud.y-.012,stud.z,.024,.024,.012,'#d3d6d9');
    }
  }else{
    staffBox(x-.23,.83,z-.195,.46,.48,.04,'#25232b');
    // White shirt front, pointed collar, black bow tie and brass vest buttons.
    staffBox(x-.085,1.02,z-.24,.17,.33,.04,'#fff4df');
    for(const side of [-1,1])staffBox(x+side*.08-.045,1.27,z-.29,.09,.07,.04,'#24232b');
    for(const y of [.92,1.04,1.16])staffBox(x+.11,y,z-.24,.025,.025,.03,'#cfad6b');
  }
  staffCylinder(x,1.37,z,.09,.12,skin);
  staffCylinder(x,1.49,z,head,.34,skin,skin);
  staffCylinder(x,1.79,z,head+.01,.1,hair);
  for(const dx of [-.08,.07]){
    staffBox(x+dx,1.67,z-head-.01,.035,.04,.025,nurse?'#467b98':blonde?'#3f6f94':'#2a282a');
    if(nurse)staffBox(x+dx-.008,1.705,z-head-.015,.05,.012,.025,'#663e50');
  }
  staffBox(x-.025,1.57,z-head-.04,.055,.09,.07,skin);
  staffBox(x-.045,1.535,z-head-.015,.09,.018,.025,nurse?'#bf627d':blonde?'#c46a78':'#9f6658');
  for(const side of [-1,1]){
    const armX=x+side*(width/2+.065)-.065;
    staffBox(armX,.98,z-.14,.13,.36,.23,shirt);
    staffBox(armX,.98,z-.37,.13,.12,.27,skin);
  }
  if(rocker){
    // Sweep the back hair down to a tie at the nape.
    const hairline=(angle,radius,y)=>({x:x+Math.cos(angle)*radius,y,z:z+Math.sin(angle)*radius});
    for(let i=0;i<12;i++){
      const a=i*Math.PI/12,b=(i+1)*Math.PI/12;
      staffFace([hairline(a,head+.012,1.79),hairline(b,head+.012,1.79),
        hairline(b,head+.012,1.56-.06*Math.sin(b)),hairline(a,head+.012,1.56-.06*Math.sin(a))],hair);
    }
    staffCylinder(x,1.49,z+.21,.06,.055,'#74535e');
    staffCylinder(x,1.34,z+.25,.085,.16,hair,hair,.052);
    staffCylinder(x,1.13,z+.25,.025,.21,hair,hair,.085);
    const lensZ=z-head-.035;
    staffBox(x-.17,1.717,lensZ,.34,.014,.018,'#babfc6');
    for(const side of [-1,1]){
      staffFace([{x:x+side*.015,y:1.715,z:lensZ},{x:x+side*.18,y:1.72,z:lensZ+.005},
        {x:x+side*.15,y:1.635,z:lensZ+.004},{x:x+side*.052,y:1.623,z:lensZ}], '#101722');
      staffBox(x+side*.17-.008,1.7,lensZ+.005,.016,.018,.22,'#989fa8');
      staffBox(x+side*.167-.035,1.41,z-.06,.07,.39,.16,hair);
    }
    staffBox(x-.026,1.69,lensZ-.002,.052,.018,.012,'#babfc6');
  }
  if(large){
    staffCylinder(x,1.76,z+.15,.22,.22,hair);
    for(const side of [-1,1])staffCylinder(x+side*.22,1.49,z,.055,.07,'#d8ba6e');
  }
  if(nurse){
    // Pink hair wraps the rear half of the head down to the nape.
    for(let i=0;i<12;i++){
      const point=(angle,y)=>({x:x+Math.cos(angle)*(head+.025),y,z:z+Math.sin(angle)*(head+.025)});
      const a=i*Math.PI/12,b=(i+1)*Math.PI/12;
      staffFace([point(a,1.48),point(b,1.48),point(b,1.84),point(a,1.84)],hair);
    }
    // Nurse Joy's pink side loops, swept fringe, white cap and pink uniform.
    for(const side of [-1,1]){
      staffCylinder(x+side*.27,1.55,z+.04,.13,.28,hair,'#ffa1bc');
      staffCylinder(x+side*.3,1.5,z+.06,.09,.09,hair);
    }
    staffBox(x-.19,1.76,z-.2,.15,.1,.08,hair);
    staffBox(x+.02,1.8,z-.19,.17,.06,.06,hair);
    staffBox(x-.22,1.88,z-.12,.44,.2,.19,'#fff3e4');
    staffBox(x-.025,1.92,z-.132,.05,.12,.02,'#e16b88');
    staffBox(x-.06,1.955,z-.135,.12,.045,.02,'#e16b88');
    staffBox(x-.08,1.28,z-depth/2-.03,.16,.08,.04,'#fff3e4');
  }
  if(blonde){
    // Long hair falls behind her shoulders, with a soft fringe and
    // strands framing her face.
    for(let i=0;i<12;i++){
      const point=(angle,y)=>({x:x+Math.cos(angle)*(head+.025),y,z:z+Math.sin(angle)*(head+.025)});
      const a=i*Math.PI/12,b=(i+1)*Math.PI/12;
      staffFace([point(a,1.2),point(b,1.2),point(b,1.86),point(a,1.86)],hair);
    }
    staffBox(x-.2,1.76,z-.2,.4,.08,.07,hair);
    for(const side of [-1,1])staffBox(x+side*.175-.035,1.38,z-.17,.07,.4,.1,hair);
  }
}
export function drawPubPint({face,box},x,y,z,dark=false){
  const cylinder=(...args)=>drawCylinder(face,...args);
  cylinder(x,y,z,.1,.27,dark?'#492c22':'#bd873d','#f2e0ae',.13);
  cylinder(x,y+.27,z,.13,.045,'#eee0b0');
  box(x-.08,y+.03,z-.1,.025,.19,.02,dark?'#a68b68':'#e7cca0');
}

// Extra reach extends the thighs and moves knees/feet beyond deep seat cushions.
export function drawSeatedCharacterLegs({box},chair,type,variant=0,reach=0){
  const {x,z,side}=chair;
  const forward=side<0?reach:-reach;
  const shoes=type===4?TEEN_OUTFITS[outfit(type,variant)].shoes:SHOE_COLORS[type];
  const trousers=['#21283f','#ec849a','#21283f','#e2a282','#394866','#303344','#f4eff2','#3a3d4c','#d39c80','#5a3d5c','#2f3e5e','#9aa0a8','#d8ccb0','#c7b07a','#6a5040','#3d5f9e'][type];
  // Shorts leave the shins bare.
  const shins={13:'#e9b08f'}[type]??trousers;
  // Her pencil skirt wraps both thighs and stops just short of the knees.
  if(type===8)box(x+.13,.51,z+(side<0?.2:.33)-(side>0?reach:0),.54,.2,.42+reach,'#2a2638');
  for(const dx of [.15,.48]){
    if(type===8)box(x+dx,.52,z+(side<0?.62:.2)+forward,.17,.17,.13,trousers);
    else box(x+dx,.52,z+.2-(side>0?reach:0),.17,.17,.55+reach,trousers);
    box(x+dx,.12,z+(side<0?.57:.06)+forward,.17,.46,.17,shins);
    if(type===3){
      drawMagicBoot({x:x+dx+.085,z:z+(side<0?.70:.09)+forward,ground:.04},box,side);
    }else if(type===1||type===8){
      // Match the street outfit's raised sole and narrow heel at the rear.
      const shoeZ=z+(side<0?.55:-.06)+forward;
      box(x+dx-.025,.10,shoeZ,.22,.06,.3,shoes);
      box(x+dx+.015,.04,shoeZ+(side<0?0:.25),.04,.06,.05,shoes);
    }else box(x+dx-.025,.04,z+(side<0?.55:-.06)+forward,.22,.12,.3,shoes);
  }
}
function chairLocalBox(box,chair){
  const s=PUB_SEATING_SCALE;
  return (x,y,z,w,h,d,...colors)=>box(chair.x+x*s,y*s,chair.z+z*s,w*s,h*s,d*s,...colors);
}

export function drawPubChair(box,chair){
  const part=chairLocalBox(box,chair);
  for(const x of [.06,.66])for(const z of [.06,.66])part(x,0,z,.08,.6,.08,'#51382b');
  part(0,.55,0,.8,.12,.8,'#805b3b','#a47a4e');
  const back=chair.side<0?0:.72;
  for(const x of [.04,.68])part(x,.6,back,.08,.75,.08,'#67472e');
  part(.04,1.05,back,.72,.22,.08,'#805b3b');
}

export function drawPubTable(cylinder,table){
  const s=PUB_SEATING_SCALE,{x,z,radius}=table;
  cylinder(x,0,z,.65*s,.12*s,'#3c2a21');
  cylinder(x,.12*s,z,.18*s,.8*s,'#674531','#876443');
  cylinder(x,.92*s,z,radius,.17*s,'#755133','#b78b5c');
  cylinder(x,1.09*s,z,radius-.08*s,.012*s,'#a7794e');
}

export function drawPubPatron({box,seatedPatron=()=>{}},chair,type,variant=0){
  const {x,z,w,d,side}=chair;
  const scale=pubLegScale(type),widthScale=scale*characterGirth(type);
  const legBox=(dx,y,dz,legW,h,legD,...colors)=>box(x+w/2+dx*widthScale,PUB_SEATED_BASE+(y-.55)*scale,
    z+d/2+dz*scale,legW*widthScale,h*scale,legD*scale,...colors);
  drawSeatedCharacterLegs({box:legBox},{x:-.4,z:-.4,side},type,variant);
  seatedPatron({x:x+w/2,z:z+d/2,type,variant,side},false,characterHeight(type),null,PUB_SEATED_BASE);
}

// Paint each closed rear door as disjoint rectangles on the wall plane.
// Replacing covered rectangles avoids depth/painter-order swaps at grazing angles.
export function pubRearDoorPanels(door,words){
  let panels=[{x:door.x-.78,y:0,w:1.56,h:3,color:'#a08057'}];
  function paint(x,y,w,h,color){
    const next=[];
    for(const p of panels){
      const left=Math.max(x,p.x),right=Math.min(x+w,p.x+p.w),bottom=Math.max(y,p.y),top=Math.min(y+h,p.y+p.h);
      if(left>=right||bottom>=top){next.push(p);continue;}
      if(p.x<left)next.push({...p,w:left-p.x});
      if(right<p.x+p.w)next.push({...p,x:right,w:p.x+p.w-right});
      if(p.y<bottom)next.push({...p,x:left,w:right-left,h:bottom-p.y});
      if(top<p.y+p.h)next.push({...p,x:left,y:top,w:right-left,h:p.y+p.h-top});
    }
    next.push({x,y,w,h,color});panels=next;
  }
  paint(door.x-.7,0,1.4,2.9,'#49332d');
  paint(door.x+.48,1.05,.12,.18,'#d9b671');
  paint(door.x-.25,2.065,.5,.32,'#24232b');
  words.forEach((word,line)=>{
    const size=word.length>5?.0125:.0145,left=door.x-(word.length*6-1)*size/2;
    [...word].forEach((char,letter)=>PUB_DOOR_LETTERING[char].forEach((row,j)=>[...row].forEach((cell,k)=>{
      if(cell==='1')paint(left+(letter*6+k)*size,(words.length===1?2.27:2.336)-line*.133-(j+1)*size,size,size,'#eee0bb');
    })));
  });
  return panels;
}

export const PUB_DOOR_LETTERING={
  S:['01111','10000','10000','01110','00001','00001','11110'],
  T:['11111','00100','00100','00100','00100','00100','00100'],
  A:['01110','10001','10001','11111','10001','10001','10001'],
  F:['11111','10000','10000','11110','10000','10000','10000'],
  O:['01110','10001','10001','10001','10001','10001','01110'],
  N:['10001','11001','11001','10101','10011','10011','10001'],
  L:['10000','10000','10000','10000','10000','10000','11111'],
  Y:['10001','10001','01010','00100','00100','00100','00100'],
  I:['11111','00100','00100','00100','00100','00100','11111'],
  E:['11111','10000','10000','11110','10000','10000','11111']
};

export function drawPubBar(box){
  const b=PUB.bar,bodyHeight=pubWallBandHeight,front=b.z+.1;
  box(b.x,0,front,b.w,bodyHeight,b.d-.2,'#61412e');
  // Equal panels fill the frontage with matching end margins and no overshoot.
  const margin=.15,gap=.15,count=Math.round(b.w/1.1);
  const panelWidth=(b.w-2*margin-(count-1)*gap)/count;
  for(let i=0;i<count;i++){
    const x=b.x+margin+i*(panelWidth+gap);
    box(x,.15,front-.015,panelWidth,.78,.035,'#95653e');
    box(x+.08,.23,front-.04,panelWidth-.16,.62,.04,'#6a4531');
  }
  box(b.x,bodyHeight,b.z,b.w+.1,barTopThickness,b.d,'#9e7047','#cea16c');
  box(b.x,.2,front-.3,b.w,.07,.07,'#bca26b');
}

export function drawPubTaps(box,cylinder){
  // Brass beer towers, with spouts, handles and drip trays facing the bartender.
  const y=PUB.bar.height;
  for(const {x,z} of PUB.taps){
    const tapBox=(dx,dy,dz,w,h,d,...colors)=>
      box(x+dx*tapScale,y+dy*tapScale,z+dz*tapScale,w*tapScale,h*tapScale,d*tapScale,...colors);
    const tapCylinder=(dy,dz,r,h,...colors)=>
      cylinder(x,y+dy*tapScale,z+dz*tapScale,r*tapScale,h*tapScale,...colors);
    tapBox(-.24,0,.05,.48,.025,.55,'#44484a','#a7a9a7');
    for(let i=0;i<5;i++)tapBox(.175-i*.09,.025,.09,.025,.01,.48,'#363a3a');
    tapCylinder(0,0,.14,.07,'#c4a76b');
    tapCylinder(.07,0,.065,.48,'#ba995d','#e0cb95');
    tapBox(-.06,.46,-.02,.12,.12,.35,'#d4bd83');
    tapCylinder(.37,.33,.045,.12,'#d4bd83');
    tapCylinder(.58,.25,.035,.14,'#c7a973');
    tapCylinder(.72,.25,.065,.2,'#312a2a','#6a513a');
  }
}

export function drawPubInterior({face,quad,box,patrons=[],seatedPatron=()=>{},bartenderType=1,barBeer=PUB.barBeer,drawBartender=true,drawBarBeer=true}){
  for(let x=0;x<PUB.width;x+=2)for(let z=0;z<PUB.depth;z+=2){
    quad(x,0,z,2,2,'#70513c');
    quad(x,PUB.height,z,2,2,'#31262a');
  }
  // Small wall panels preserve depth ordering around the open connecting arch.
  const wall=(x,z,dx,dz)=>{
    for(let t=0;t<1;t+=.125){
      const points=(low,high)=>[{x:x+dx*t,y:low,z:z+dz*t},{x:x+dx*(t+.125),y:low,z:z+dz*(t+.125)},{x:x+dx*(t+.125),y:high,z:z+dz*(t+.125)},{x:x+dx*t,y:high,z:z+dz*t}];
      face(points(0,pubWallBandHeight),'#51362e');face(points(pubWallBandHeight,PUB.height),'#876b53');
    }
  };
  wall(0,0,8.3,0);wall(9.7,0,PUB.width-9.7,0);let rearX=0;
  for(const door of [PUB.staffDoor,PUB.toiletDoor]){
    wall(rearX,PUB.depth,door.x-.78-rearX,0);
    face([{x:door.x-.78,y:3,z:PUB.depth},{x:door.x+.78,y:3,z:PUB.depth},{x:door.x+.78,y:PUB.height,z:PUB.depth},{x:door.x-.78,y:PUB.height,z:PUB.depth}],'#876b53');
    rearX=door.x+.78;
  }
  wall(rearX,PUB.depth,PUB.width-rearX,0);wall(0,0,0,PUB.depth);wall(PUB.width,0,0,PUB.depth);
  for(const b of PUB.walls){wall(b.x,b.z,b.w,0);wall(b.x,b.z+b.d,b.w,0);wall(b.x,b.z,0,b.d);wall(b.x+b.w,b.z,0,b.d);}
  box(17.8,3.2,6,.4,PUB.height-3.2,4,'#51362e');
  // The entrance replaces its wall section. Non-overlapping coplanar panels
  // cannot swap depth order with a wall behind them when the camera turns.
  const xs=[8.3,9.45,9.57,9.7],ys=[0,1,1.18,2.9,PUB.height];
  for(let i=0;i<xs.length-1;i++)for(let j=0;j<ys.length-1;j++){
    const x=xs[i],right=xs[i+1],y=ys[j],top=ys[j+1];
    let color=y<2.9?'#38262a':'#876b53';
    if(x===9.45&&y===1)color='#e9c47e';
    face([{x,y,z:0},{x:right,y,z:0},{x:right,y:top,z:0},{x,y:top,z:0}],color);
  }
  // Matching closed doors share the rear wall and compact, smoothed signs.
  for(const [staff,words] of [[PUB.staffDoor,['STAFF','ONLY']],[PUB.toiletDoor,['TOILET']]]){
    for(const p of pubRearDoorPanels(staff,words)){
      face([{x:p.x,y:p.y,z:staff.z},{x:p.x+p.w,y:p.y,z:staff.z},{x:p.x+p.w,y:p.y+p.h,z:staff.z},{x:p.x,y:p.y+p.h,z:staff.z}],p.color,null,true);
    }
  }
  const cylinder=(...args)=>drawCylinder(face,...args);
  const bottle=(x,y,z,i)=>{
    const glass=['#395640','#6b442a','#3a554f'][i%3],r=.095+(i%2)*.015,h=.27+(i%3)*.025;
    cylinder(x,y,z,r,h,glass,glass);
    cylinder(x,y+h,z,r,.075,glass,glass,.04);
    cylinder(x,y+h+.075,z,.04,.13,glass,'#bda477');
    cylinder(x,y+h+.2,z,.045,.035,'#bda477');
    cylinder(x,y+.09,z,r+.003,.11,'#d6c7a0','#bcab83');
    box(x-.015,y+.1,z-r-.008,.03,.07,.009,'#8a4b38');
    box(x-r*.55,y+.025,z-r*.83,.018,.2,.008,'#80907c');
  };
  const pint=(...args)=>drawPubPint({face,box},...args);
  for(const [tableIndex,b] of PUB.tables.entries()){
    drawPubTable(cylinder,b);
    for(let seat=0;seat<2;seat++)if(patrons[tableIndex]?.[seat]!=null){
      // Pick once per seat so glasses never jump sides while looking around.
      const seats=patrons[tableIndex];
      seats.beerSides??=[Math.random()<.5?-1:1,Math.random()<.5?-1:1];
      seats.beerDark??=[Math.random()<1/3,Math.random()<1/3];
      pint(b.x+seats.beerSides[seat]*.65*PUB_SEATING_SCALE,PUB_TABLE_HEIGHT,b.z+(seat===0?-1:1)*(b.radius-.45*PUB_SEATING_SCALE),seats.beerDark[seat]);
    }
  }
  for(const chair of pubChairs()){
    const {tableIndex,seat}=chair;
    drawPubChair(box,chair);
    const type=patrons[tableIndex]?.[seat],variant=patrons[tableIndex]?.variants?.[seat]??0;
    if(type!=null){
      drawPubPatron({box,seatedPatron},chair,type,variant);
    }
  }
  drawPubBar(box);
  // Wooden backbar uprights and shelves, stocked with necks, shoulders, labels and caps.
  for(const x of [2,6.3,10.6,14.8])box(x,.5,17.35,.15,2.8,.55,'#65452f');
  for(const y of [.8,1.65,2.5]){
    box(PUB.shelves.x,y,PUB.shelves.z,PUB.shelves.w,.12,PUB.shelves.d,'#9c704b','#c09564');
    for(let i=0;i<28;i++)bottle(2.35+i*.44,y+.12,17.55,i);
  }
  drawPubTaps(box,cylinder);
  if(drawBarBeer)pint(barBeer.x,PUB.bar.height,barBeer.z,barBeer.dark);
  // Four regulars behind the bar: chosen once when this pub is first entered.
  if(drawBartender)drawCounterClerk({face,box},PUB.bartender,bartenderType);
  // Suspended antique brass chandeliers, each with six curved candle arms.
  const rod=(...args)=>drawRod(face,...args);
  for(const {x,z} of PUB.chandeliers){
    const base=PUB.height-1.35,brass='#96713d',highlight='#c09a59';
    cylinder(x,PUB.height-.09,z,.22,.09,brass);
    // Alternating oval links make the suspension read as a chain.
    for(let y=base+.45;y<PUB.height-.12;y+=.13){
      const alongX=Math.round(y*100)%2===0;
      const points=Array.from({length:8},(_,i)=>({x:x+(alongX?Math.cos(i*Math.PI/4)*.055:0),y:y+Math.sin(i*Math.PI/4)*.085,z:z+(alongX?0:Math.cos(i*Math.PI/4)*.055)}));
      for(let i=0;i<8;i++)rod(points[i],points[(i+1)%8],.014,highlight);
    }
    cylinder(x,base-.18,z,.1,.18,brass,highlight,.2);
    cylinder(x,base,z,.23,.2,brass,highlight,.12);
    cylinder(x,base+.2,z,.07,.3,brass);
    for(let i=0;i<6;i++){
      const angle=i*Math.PI/3;
      const armPoint=(r,y)=>({x:x+Math.cos(angle)*r,y:base+y,z:z+Math.sin(angle)*r});
      const curve=[[.1,.08],[.35,-.06],[.65,-.1],[.85,-.03],[1,.15],[1,.3]];
      for(let j=1;j<curve.length;j++)rod(armPoint(...curve[j-1]),armPoint(...curve[j]),.035,brass);
      const tip=armPoint(1,.3);
      cylinder(tip.x,tip.y,tip.z,.16,.05,brass,highlight);
      cylinder(tip.x,tip.y+.05,tip.z,.065,.26,'#dfcda4','#f2e2bb');
      cylinder(tip.x,tip.y+.31,tip.z,.055,.13,'#f4bb64','#ffe5aa',0);
    }
  }
}
