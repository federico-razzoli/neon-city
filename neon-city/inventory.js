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
import {droppedTargetDistance} from './three-floor-targets.js';

import {flowersFor} from './flowers.js';
export const TAKEN='TAKEN';
export const ALREADY_HAVE_ONE='I ALREADY HAVE ONE.';
export const PINE_CONE={id:'pine-cone',name:'PINE CONE',description:'A PINE CONE. MOST PROBABLY, FALLEN FROM A PINE.'};
export const LADYBUG={id:'ladybug',name:'LADYBUG',description:'THIS BUG IS A LADY. I THINK.'};
export const FLOWER={id:'flower',name:'FLOWER',description:'A FLOWER.'};
export const LAMP={id:'lamp',name:'LAMP',description:'A BRASS DESK LAMP WITH A GREEN SHADE.'};
export const PASTIS_BOTTLE={id:'pastis-bottle',name:'PASTIS BOTTLE',description:'A BOTTLE OF PASTIS.'};
export const MARIJUANA_PLANT={id:'marijuana-plant',name:'MARIJUANA PLANT',description:'A MARIJUANA PLANT.'};
export const TICKET={id:'ticket',name:'TICKET',description:"IT'S A TICKET FOR THE RADIOACTIVE COWS SHOW!"};
export const HOTEL_NOTE={id:'hotel-note',name:'HOTEL NOTE',description:'IT READS: LISA HAS THE KEY.'};
export function arcadeTokens(count){
  return {id:'arcade-token',count,get name(){return `${this.count} TOKEN${this.count===1?'':'S'}`;},description:'ARCADE TOKENS.'};
}
export function buyNewspaper(title,inventory,wallet){
  const id='newspaper-'+title.toLowerCase().replaceAll(' ','-');
  if(inventory.items.some(item=>item.id===id))return ALREADY_HAVE_ONE;
  if(wallet.pence<100)return "I DON'T HAVE ENOUGH MONEY.";
  const reply=inventory.take({id,name:title,newspaper:true});
  if(reply===TAKEN)wallet.pence-=100;
  return reply;
}
export class Inventory{
  items=[];
  selected=0;
  description=false;
  backpackOpened=false;
  take(item){
    if(item.id==='arcade-token'){
      const stack=this.items.find(entry=>entry.id===item.id);
      if(stack){stack.count+=item.count;return TAKEN;}
    }
    if(!item.bottle&&this.items.some(entry=>entry.id===item.id))return ALREADY_HAVE_ONE;
    this.items.push(item);
    return TAKEN;
  }
  move(step){
    if(this.items.length)this.selected=(this.selected+step+this.items.length)%this.items.length;
    this.description=false;
  }
  get actions(){
    if(!this.current)return [];
    if(this.current.newspaper)return ['DROP','READ'];
    return ['DROP',...(['pine-cone','flower'].includes(this.current.id)?['EAT']:this.current.id==='lamp'?['TURN ON']:this.current.id==='backpack'?['OPEN']:[])];
  }
  act(action,{inBookshop=false,canReadNewspaper=false}={}){
    if(!this.actions.includes(action))return null;
    if(action==='READ')return canReadNewspaper?'THE GAME IS STILL WORK IN PROGRES...':'I NEED TO SIT AND RELAX IN A PROPER PLACE, FIRST.';
    if(action==='OPEN'){
      if(inBookshop)return 'NOT HERE!';
      if(this.backpackOpened)return 'THE BACKPACK IS EMPTY.';
      for(const item of [PASTIS_BOTTLE,MARIJUANA_PLANT])this.take(item);
      this.backpackOpened=true;
      return 'THE BACKPACK CONTAINED SOME STUFF.';
    }
    if(action==='TURN ON')return "I CAN'T. IT'S NOT PLUGGED.";
    if(action==='EAT'){
      this.items.splice(this.selected,1);
      this.selected=Math.max(0,Math.min(this.selected,this.items.length-1));
      this.description=false;
      return 'IT WAS DISGUSTING!';
    }
    return null;
  }
  get current(){return this.items[this.selected];}
}
export function takePineCone(player,chunks,inventory){
  return takeNaturalItem(player,chunks,inventory,false);
}
export function takeOutdoorItem(player,chunks,inventory){
  return takeNaturalItem(player,chunks,inventory,true);
}
function takeNaturalItem(player,chunks,inventory,includeFlowers){
  let nearest=null,distance=3.5;
  for(const chunk of chunks)for(const cone of [...(chunk.park?.cones??[]),...(includeFlowers?flowersFor(chunk):[])]){
    if(cone.taken)continue;
    const dx=cone.x-player.x,dz=cone.z-player.z,gap=Math.hypot(dx,dz);
    if(gap>distance)continue;
    if(gap>.25&&(dx*Math.sin(player.angle)+dz*Math.cos(player.angle))/gap<Math.cos(.45+Math.asin(Math.min(1,.25/gap))))continue;
    nearest=cone;distance=gap;
  }
  if(!nearest)return null;
  const item=nearest.size?{...FLOWER,color:nearest.color,size:nearest.size,centre:nearest.centre}:PINE_CONE;
  const reply=inventory.take(item);
  if(reply===TAKEN)nearest.taken=true;
  return reply;
}

export function dropItem(inventory,player,chunk,room='street',ground=0){
  if(!inventory.current||!chunk)return null;
  let item=inventory.current;
  if(item.id==='arcade-token'&&item.count>1){
    item.count--;
    item=arcadeTokens(1);
  }else [item]=inventory.items.splice(inventory.selected,1);
  inventory.selected=Math.max(0,Math.min(inventory.selected,inventory.items.length-1));
  inventory.description=false;
  if(item.id===LADYBUG.id)return {item,lost:true};
  const dropped={item,room,x:player.x,z:player.z,ground,angle:player.angle,length:.22,radius:.07};
  (chunk.droppedItems??=[]).push(dropped);
  return dropped;
}
// A small brass coin with a raised rim and an inset square arcade mark.
export function drawDroppedToken(item,face){
  const {x,z,ground=0,angle=0}=item,r=.09,bottom=ground+.006,top=bottom+.018;
  const point=(radius,a,y)=>({x:x+Math.cos(a+angle)*radius,y,z:z+Math.sin(a+angle)*radius});
  const rim=[],centre=[];
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8,b=(i+1)*Math.PI/8;
    face([point(r,a,bottom),point(r,b,bottom),point(r,b,top),point(r,a,top)],i<8?'#98702b':'#c3943e');
    rim.push(point(r,a,top));centre.push(point(r*.73,a,top+.001));
  }
  face(rim,'#e9c56b');
  face(centre,'#bc8d36');
  face([0,1,2,3].map(i=>point(r*.38,Math.PI/4+i*Math.PI/2,top+.002)),'#edca70');
}
export function takeDroppedItem(player,chunks,inventory,room='street',ground=0,underfoot=false){
  let nearest=null,owner=null,distance=3.5;
  for(const chunk of chunks)for(const dropped of chunk.droppedItems??[]){
    if(dropped.room!==room||Math.abs(dropped.ground-ground)>1)continue;
    const gap=dropped.item.id==='spilled-fries'
      ?Math.min(...dropped.chips.map(chip=>droppedTargetDistance(player,chip,underfoot)))
      :droppedTargetDistance(player,dropped,underfoot);
    if(gap>distance)continue;
    nearest=dropped;owner=chunk;distance=gap;
  }
  if(!nearest)return null;
  if(nearest.item.id==='spilled-fries')return 'NOT GONNA EAT THESE FRIES.';
  const reply=inventory.take(nearest.item);
  if(reply===TAKEN)owner.droppedItems.splice(owner.droppedItems.indexOf(nearest),1);
  return reply;
}

// Project the existing world object geometry into a small inventory preview.
// The caller supplies the same drawing routines used for dropped objects.
export function inventoryImage(item,draw){
  const polygons=[];
  const face=(points,color)=>polygons.push({points,color});
  const quad=(x,y,z,w,d,color)=>face([{x,y,z},{x:x+w,y,z},{x:x+w,y,z:z+d},{x,y,z:z+d}],color);
  const box=(x,y,z,w,h,d,color,top=color)=>{
    quad(x,y+h,z,w,d,top);
    face([{x,y,z},{x:x+w,y,z},{x:x+w,y:y+h,z},{x,y:y+h,z}],color);
    face([{x:x+w,y,z},{x:x+w,y,z:z+d},{x:x+w,y:y+h,z:z+d},{x:x+w,y:y+h,z}],color);
    face([{x:x+w,y,z:z+d},{x,y,z:z+d},{x,y:y+h,z:z+d},{x:x+w,y:y+h,z:z+d}],color);
    face([{x,y,z:z+d},{x,y,z},{x,y:y+h,z},{x,y:y+h,z:z+d}],color);
  };
  draw(item,{face,quad,box});
  if(!polygons.length)return '';
  // Look down from the front-right, matching the models' visible front faces.
  const project=p=>({x:(p.x+p.z)*.866,y:(p.x-p.z)*.35-p.y,depth:p.x-p.z+p.y*.4});
  const projected=polygons.map(({points,color})=>({points:points.map(project),color}));
  const points=projected.flatMap(p=>p.points);
  const minX=Math.min(...points.map(p=>p.x)),maxX=Math.max(...points.map(p=>p.x));
  const minY=Math.min(...points.map(p=>p.y)),maxY=Math.max(...points.map(p=>p.y));
  const size=Math.max(maxX-minX,maxY-minY)*1.15;
  const viewBox=[(minX+maxX-size)/2,(minY+maxY-size)/2,size,size].join(' ');
  projected.sort((a,b)=>a.points.reduce((n,p)=>n+p.depth/a.points.length,0)-b.points.reduce((n,p)=>n+p.depth/b.points.length,0));
  const art=projected.map(p=>`<polygon points="${p.points.map(v=>`${v.x},${v.y}`).join(' ')}" fill="${p.color}"/>`).join('');
  return 'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${art}</svg>`);
}
