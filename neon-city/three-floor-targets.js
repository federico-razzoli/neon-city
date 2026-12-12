// SPDX-License-Identifier: AGPL-3.0-only
import {Box3,Ray,Sphere,Vector3} from './vendor/three/three.module.js';

// Horizontal interaction targets use gameplay coordinates (+Z into the room).
const ray=new Ray(),center=new Vector3(),offset=new Vector3(),hit=new Vector3();
const sphere=new Sphere(),bounds=new Box3();
function aim(player){
  ray.origin.set(player.x,0,player.z);
  ray.direction.set(Math.sin(player.angle),0,Math.cos(player.angle));
}
function roundDistance(thing,radius,reach){
  sphere.center.set(thing.x,0,thing.z);
  sphere.radius=radius;
  if(sphere.distanceToPoint(ray.origin)>reach)return Infinity;
  offset.subVectors(sphere.center,ray.origin);
  const gap=offset.length();
  if(gap<=radius||ray.direction.angleTo(offset)<=.45+Math.asin(radius/gap))return gap;
  return Infinity;
}
export function nearestFloorTarget(player,things){
  aim(player);
  let best=Infinity,nearest=null;
  for(const thing of things){
    const gap=roundDistance(thing,thing.radius,thing.reach??1.2);
    if(gap<best){best=gap;nearest=thing;}
  }
  return nearest;
}
export function droppedTargetDistance(player,thing,underfoot){
  aim(player);
  if(underfoot){
    const gap=center.set(thing.x,0,thing.z).distanceTo(ray.origin);
    return gap<=.8?gap:Infinity;
  }
  return roundDistance(thing,.25,3.25);
}
export function doorwayTarget(player,door,halfWidth,reach=3){
  aim(player);
  if((door.z-player.z)*ray.direction.z<=0||Math.abs(ray.direction.z)<1e-6)return false;
  bounds.min.set(door.x-halfWidth,-1,door.z);
  bounds.max.set(door.x+halfWidth,1,door.z);
  if(bounds.distanceToPoint(ray.origin)>reach)return false;
  bounds.min.x-=.15;bounds.max.x+=.15;
  return ray.intersectsBox(bounds);
}
// Flat fixture faces use floor-plan bounds. The first hit within reach wins.
export function nearestSurfaceTarget(player,targets,reach){
  aim(player);
  let nearest=null,distance=reach;
  for(const target of targets){
    const {minX,maxX,minZ,maxZ}=target;
    if((minX===maxX&&player.x===minX)||(minZ===maxZ&&player.z===minZ))continue;
    bounds.min.set(minX,-1,minZ);
    bounds.max.set(maxX,1,maxZ);
    if(!ray.intersectBox(bounds,hit))continue;
    if(target.openEnd&&hit.z>=maxZ)continue;
    const gap=hit.distanceTo(ray.origin);
    if(gap>0&&gap<distance){nearest=target;distance=gap;}
  }
  return nearest;
}
// Most counters face -Z. The van hatch faces +Z in van-local coordinates.
export function crossesCounterFront(player,counter,staff,customerSide=-1){
  if((player.z-counter.z)*customerSide<=0||(staff.z-counter.z)*customerSide>0)return false;
  center.set(staff.x,0,staff.z);
  ray.origin.set(player.x,0,player.z);
  ray.direction.subVectors(center,ray.origin).normalize();
  bounds.min.set(counter.x,-1,counter.z);
  bounds.max.set(counter.x+counter.w,1,counter.z);
  return ray.intersectsBox(bounds);
}
export function acrossCounterTarget(player,counter,staff){
  if(!crossesCounterFront(player,counter,staff))return false;
  aim(player);
  return Number.isFinite(roundDistance(staff,staff.radius,1.2+staff.z-counter.z));
}
export function roundCounterTarget(player,target,reach,aimRadius){
  aim(player);
  offset.subVectors(center.set(target.x,0,target.z),ray.origin);
  return offset.lengthSq()<=reach**2&&ray.direction.dot(offset)>0&&ray.distanceSqToPoint(center)<=aimRadius**2;
}
export function tillTarget(player,tillBounds,reach){
  aim(player);
  tillBounds.getCenter(center);
  if(center.distanceTo(ray.origin)>reach||ray.direction.dot(offset.subVectors(center,ray.origin))<=0)return false;
  bounds.copy(tillBounds).expandByScalar(.12);
  return ray.intersectBox(bounds,hit)!==null;
}
