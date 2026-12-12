// SPDX-License-Identifier: AGPL-3.0-only
import {Box3,Line3,Ray,Vector3} from './vendor/three/three.module.js';
import {CAFE,cafeMovement,cafeBartenderClearance,cafeHome} from './cafe-interior.js';

function box([left,near,right,far],inset=0){
  return new Box3(new Vector3(left+inset,-1,near+inset),new Vector3(right-inset,1,far-inset));
}

export function createThreeCafeSpatial(){
  const floors=cafeMovement.floors.map(b=>box(b));
  // Permit sliding along a padded wall or leaf, as at the counter passage.
  const walls=cafeMovement.obstacles.map(b=>box(b,1e-9));
  const leaves=cafeMovement.bathLeafBounds.map(b=>box(b,1e-9));
  const {chairHalfWidth:w,chairHalfDepth:d,tableClearance}=cafeMovement;
  const chairs=CAFE.chairs.map(({x,z})=>box([x-w,z-d,x+w,z+d]));
  const obstacles=[...walls,...chairs];
  const tables=CAFE.tables.map(({x,z})=>new Vector3(x,0,z));
  const line=new Line3(),ray=new Ray(),hit=new Vector3(),person=new Vector3();

  function crosses(bounds,lengthSq){
    return bounds.containsPoint(line.start)||
      (ray.intersectBox(bounds,hit)!==null&&hit.distanceToSquared(line.start)<=lengthSq);
  }
  function segmentClear(a,b,venue){
    line.start.set(a.x,0,a.z);line.end.set(b.x,0,b.z);
    if(!floors.some(f=>f.containsPoint(line.end))||!floors.some(f=>f.containsPoint(line.start)))return false;
    const stationary=line.start.equals(line.end);
    ray.origin.copy(line.start);
    line.delta(ray.direction).normalize();
    const lengthSq=line.distanceSq();
    if(crosses(leaves[venue?.cafeBathClosed?1:0],lengthSq))return false;
    for(const bounds of obstacles)if(crosses(bounds,lengthSq))return false;
    for(const table of tables){
      const closest=stationary?line.start:line.closestPointToPoint(table,true,hit);
      if(closest.distanceToSquared(table)<=tableClearance**2)return false;
    }
    return true;
  }
  function blockedByPerson(a,b,actor){
    person.set(actor.x,0,actor.z);
    line.start.set(a.x,0,a.z);line.end.set(b.x,0,b.z);
    // Allow someone already touching the clerk to move away.
    if(line.closestPointToPointParameter(person,false)<=0)return false;
    return line.closestPointToPoint(person,true,hit).distanceToSquared(person)<=cafeBartenderClearance**2;
  }
  function move(actor,dx,dz,bartender=cafeHome,venue,onClerkBump){
    const next={x:actor.x+dx,z:actor.z};
    if(dx&&segmentClear(actor,next,venue)){
      if(blockedByPerson(actor,next,bartender))onClerkBump?.();
      else actor.x=next.x;
    }
    next.x=actor.x;next.z+=dz;
    if(dz&&segmentClear(actor,next,venue)){
      if(blockedByPerson(actor,next,bartender))onClerkBump?.();
      else actor.z=next.z;
    }
  }

  // Search from the clerk's current position, including a clear final approach
  // for service stops between grid points. Tissues can be reached at arm's length.
  function routeTo(start,goal,venue,reach=0){
    const queue=[{x:start.x,z:start.z}],visited=new Set(['0,0']);
    for(let i=0;i<queue.length;i++){
      const here=queue[i];
      if(reach?Math.hypot(here.x-goal.x,here.z-goal.z)<=reach:segmentClear(here,goal,venue)){
        const path=[];
        for(let step=here;step.previous;step=step.previous)path.push({x:step.x,z:step.z});
        return path.reverse();
      }
      for(const [dx,dz] of [[.25,0],[-.25,0],[0,.25],[0,-.25]]){
        const next={x:here.x+dx,z:here.z+dz,previous:here};
        const key=Math.round((next.x-start.x)*4)+','+Math.round((next.z-start.z)*4);
        if(visited.has(key)||!segmentClear(here,next,venue))continue;
        visited.add(key);queue.push(next);
      }
    }
    return null;
  }
  return {move,segmentClear,blockedByPerson,routeTo};
}

export const cafeSpatial=createThreeCafeSpatial();
