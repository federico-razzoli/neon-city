// SPDX-License-Identifier: AGPL-3.0-only
import {Box2,Line3,Vector2,Vector3} from './vendor/three/three.module.js';

// Hotel floor plans use (x,z). Store z in the second Box2 coordinate.
export function floorBounds(x,z,width,depth){
  return new Box2(new Vector2(x,z),new Vector2(x+width,z+depth));
}

export function stepHotelMovement(dx,dz,maxStep,step){
  const delta=new Vector2(dx,dz);
  const count=Math.ceil(delta.length()/maxStep);
  if(!count)return;
  delta.divideScalar(count);
  for(let i=0;i<count;i++)if(step(delta.x,delta.y)===false)break;
}

// Sweep between positions so two moving characters cannot step through one another.
const path=new Line3(),center=new Vector3(),nearest=new Vector3(),offset=new Vector3(),motion=new Vector3();
export function hotelPersonBlocks(start,end,person,clearance=.85){
  if(Array.isArray(person))return person.some(p=>hotelPersonBlocks(start,end,p,clearance));
  if(!person)return false;
  path.start.set(start.x,0,start.z);
  path.end.set(end.x,0,end.z);
  center.set(person.x,0,person.z);
  const radiusSq=clearance*clearance;
  path.delta(motion);
  if(!motion.lengthSq())return path.start.distanceToSquared(center)<radiusSq;
  offset.subVectors(path.start,center);
  if(offset.lengthSq()<radiusSq&&offset.dot(motion)>=0)return false;
  return path.closestPointToPoint(center,true,nearest).distanceToSquared(center)<radiusSq;
}
