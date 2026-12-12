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

import {PUB,pubChairs,pubPersonBlocks,choosePubType,pubTypesPresent} from './pub-interior.js?v=bumps-1';
import {walkingRoute} from './pub-walking-route.js';
import {PUNK_GIRL_TYPE} from './world.js?v=bumps-1';
const entrance={x:PUB.door.x,z:.4};
const center=c=>({x:c.x+c.w/2,z:c.z+c.d/2});
const sameSeat=(a,b)=>a&&b&&a.tableIndex===b.tableIndex&&a.seat===b.seat;
const seatKey=c=>`${c.tableIndex}:${c.seat}`;

function fallbackRoutePointCheck(chair){
  const radius=.18,chairs=pubChairs().filter(c=>!sameSeat(c,chair));
  return p=>p.x>=radius&&p.x<=PUB.width-radius&&p.z>=radius&&p.z<=PUB.depth-radius&&
    ![...PUB.walls,PUB.bar,PUB.shelves,...chairs].some(b=>p.x>b.x-radius&&p.x<b.x+b.w+radius&&p.z>b.z-radius&&p.z<b.z+b.d+radius)&&
    !PUB.tables.some(b=>Math.hypot(p.x-b.x,p.z-b.z)<b.radius+radius)&&
    Math.hypot(p.x-PUB.bartender.x,p.z-PUB.bartender.z)>PUB.bartender.radius+radius;
}
// Shortest walking routes around the furniture, simplified to straight segments.
export function pubRoute(start,end,chair,spatial,people){
  const clear=spatial?.routePointCheck(chair)??fallbackRoutePointCheck(chair);
  const blocksPerson=spatial?.blocksPerson??pubPersonBlocks;
  return walkingRoute(start,end,clear,people?(a,b)=>blocksPerson(a,b,people):null);
}
export class PubLife{
  constructor(random=Math.random,getSpatial){this.getSpatial=getSpatial;this.random=random;this.arrival=this.delay();this.departure=this.delay();this.walker=null;this.bumps=new Map();this.touching=new Set();}
  delay(){return 30+this.random()*30;}
  // Present lists types inside who are not seated, such as Lisa walking with the player.
  update(dt,patrons,playerSeat,player,present=[]){
    const spatial=this.getSpatial?.(),blocksPerson=spatial?.blocksPerson??pubPersonBlocks;
    this.arrival-=dt;this.departure-=dt;
    if(this.walker){
      const w=this.walker,chair=w.chair??w.departureChair;
      const clear=spatial?.routePointCheck(chair)??fallbackRoutePointCheck(chair);
      let travel=dt*1.3;
      w.detourDelay=Math.max(0,(w.detourDelay??0)-dt);
      while(travel>0&&w.route.length){
        const p=w.route[0],dx=p.x-w.x,dz=p.z-w.z,d=Math.hypot(dx,dz);
        if(d>0){w.facingX=dx/d;w.facingZ=dz/d;}
        const move=Math.min(d,travel,.05),next={x:w.x+(d?dx/d*move:0),z:w.z+(d?dz/d*move:0)};
        if(!clear(next)||blocksPerson(w,next,player)){
          if(w.detourDelay>0)break;
          // A full pub sends a visitor a short way inside and then back out.
          // Retain both legs of that visit when going around someone.
          const shortVisit=!w.chair&&!w.departureChair;
          const goal=shortVisit?p:w.route[w.route.length-1];
          const detour=pubRoute(w,goal,chair,spatial,player);
          w.detourDelay=.5;
          if(!detour)break;
          w.route=shortVisit?detour.concat(w.route.slice(1)):detour;
          continue;
        }
        w.x=next.x;w.z=next.z;w.walkTime+=move/1.3;travel-=move;
        if(d<=move)w.route.shift();
      }
      if(!w.route.length){
        if(w.chair){const seats=patrons[w.chair.tableIndex]??=[null,null];seats[w.chair.seat]=w.type;(seats.variants??=[0,0])[w.chair.seat]=w.variant;}
        this.walker=null;
      }
      return;
    }
    const chairs=pubChairs();
    if(this.arrival<=0&&(this.departure>0||this.arrival<=this.departure)){
      if(blocksPerson(entrance,entrance,player))return;
      this.arrival=this.delay();
      const free=chairs.filter(c=>patrons[c.tableIndex]?.[c.seat]==null&&!sameSeat(c,playerSeat));
      const chair=free[Math.floor(this.random()*free.length)];
      const type=choosePubType([...pubTypesPresent(patrons),...present],this.random);
      if(type==null)return;
      const route=chair?pubRoute(entrance,center(chair),chair,spatial):[{x:entrance.x,z:1},entrance];
      if(route)this.walker={...entrance,type,variant:this.random(),chair,route,walkTime:0,facingX:0,facingZ:1};
    }else if(this.departure<=0){
      this.departure=this.delay();
      const occupied=chairs.filter(c=>patrons[c.tableIndex]?.[c.seat]!=null&&c.tableIndex!==playerSeat?.tableIndex);
      const chair=occupied[Math.floor(this.random()*occupied.length)];
      if(!chair)return;
      if(blocksPerson(center(chair),center(chair),player))return;
      this.leave(chair,patrons);
    }
  }
  // The patron in this chair stands up and walks out.
  leave(chair,patrons){
    if(patrons[chair.tableIndex][chair.seat]===PUNK_GIRL_TYPE)return;
    const start=center(chair),route=pubRoute(start,entrance,chair,this.getSpatial?.());
    if(!route)return;
    this.walker={...start,departureChair:chair,type:patrons[chair.tableIndex][chair.seat],variant:patrons[chair.tableIndex].variants?.[chair.seat]??0,route,walkTime:0,facingX:0,facingZ:-1};
    patrons[chair.tableIndex][chair.seat]=null;
    this.bumps.delete(seatKey(chair));
  }
  // Counts each fresh bump per seat; keeping in contact is still one bump.
  // On a seat's third bump its patron leaves half the time, unless someone is
  // already walking about, and the count starts over either way.
  bump(seats,patrons){
    const touching=new Set(seats.map(seatKey));
    for(const chair of seats){
      const key=seatKey(chair);
      if(this.touching.has(key))continue;
      const count=(this.bumps.get(key)??0)+1;
      if(count<3){this.bumps.set(key,count);continue;}
      this.bumps.delete(key);
      if(!this.walker&&this.random()<.5)this.leave(chair,patrons);
    }
    this.touching=touching;
  }
}
