// SPDX-License-Identifier: AGPL-3.0-only
import {tillTarget} from './three-floor-targets.js';
import {Box3,Line3,Ray,Sphere,Vector3} from './vendor/three/three.module.js';

// All queries use gameplay coordinates, with +Z facing into the arcade.
export function createThreeArcadeSpatial(room,movement){
  const {playerRadius:r,visitorClearance}=movement;
  const floor=new Box3(new Vector3(r,-1,r),new Vector3(room.width-r,1,room.depth-r));
  const paddedBox=({x,z,w,d})=>new Box3(new Vector3(x-r,-1,z-r),new Vector3(x+w+r,1,z+d+r));
  const boxes=movement.boxes.map(paddedBox);
  const circles=movement.circles.map(({x,z,radius})=>({
    center:new Vector3(x,0,z),radiusSq:(r+radius)**2
  }));
  const point=new Vector3(),other=new Vector3(),nearest=new Vector3();
  const segment=new Line3(),forward=new Ray(),backward=new Ray();
  const entry=new Vector3(),exit=new Vector3(),sweep=new Box3();
  const visitorRadiusSq=visitorClearance**2;
  const aisleSetback=2.2,rows=new Map();
  for(const cabinet of room.cabinets){
    const row=rows.get(cabinet.z),bounds=boxes[movement.boxes.indexOf(cabinet)];
    if(row)row.union(bounds);
    else rows.set(cabinet.z,bounds.clone());
  }
  // Reserve the space in front of each row for cabinet approaches and departures.
  const aisles=[...rows.values()];
  for(const row of aisles)row.min.z-=aisleSetback;
  function aislePoint(p){
    for(const [cabinetFront,row] of rows){
      if(p.x>row.min.x&&p.x<row.max.x&&p.z>row.min.z&&p.z<cabinetFront)
        return {x:p.x,z:row.min.z-.1};
    }
    return p;
  }

  // Coordinates on a padded face are clear so actors can slide along it.
  function insideBox(p,box){
    return p.x>box.min.x&&p.x<box.max.x&&p.z>box.min.z&&p.z<box.max.z;
  }
  function clear(x,z,people=[]){
    point.set(x,0,z);
    if(!floor.containsPoint(point))return false;
    for(const box of boxes)if(insideBox(point,box))return false;
    for(const circle of circles)if(point.distanceToSquared(circle.center)<circle.radiusSq)return false;
    for(const p of people)if(point.distanceToSquared(other.set(p.x,0,p.z))<visitorRadiusSq)return false;
    return true;
  }

  function crossesBox(box){
    if(!sweep.intersectsBox(box))return false;
    // Clip both ends to the box, then distinguish penetration from contact.
    if(box.containsPoint(segment.start))entry.copy(segment.start);
    else if(!forward.intersectBox(box,entry))return false;
    if(box.containsPoint(segment.end))exit.copy(segment.end);
    else if(!backward.intersectBox(box,exit))return false;
    return insideBox(entry.lerp(exit,.5),box);
  }
  function distanceSqToSegment(center){
    return segment.closestPointToPoint(center,true,nearest).distanceToSquared(center);
  }
  function segmentClear(a,b,people=[],throughAisle=false){
    segment.start.set(a.x,0,a.z);segment.end.set(b.x,0,b.z);
    if(segment.start.equals(segment.end))
      return clear(a.x,a.z,people)&&!(throughAisle&&aisles.some(box=>insideBox(segment.start,box)));
    if(!floor.containsPoint(segment.start)||!floor.containsPoint(segment.end))return false;
    sweep.makeEmpty().expandByPoint(segment.start).expandByPoint(segment.end);
    forward.origin.copy(segment.start);segment.delta(forward.direction).normalize();
    backward.origin.copy(segment.end);backward.direction.copy(forward.direction).negate();
    if(boxes.some(crossesBox)||(throughAisle&&aisles.some(crossesBox)))return false;
    for(const circle of circles)if(distanceSqToSegment(circle.center)<circle.radiusSq)return false;
    for(const p of people){
      other.set(p.x,0,p.z);
      if(distanceSqToSegment(other)>=visitorRadiusSq)continue;
      // If another character has appeared inside the clearance radius,
      // permit a step that increases separation for the entire segment.
      if(segment.start.distanceToSquared(other)<visitorRadiusSq&&
        segment.closestPointToPointParameter(other,false)<=0)continue;
      return false;
    }
    return true;
  }

  const target=(data,x,z,radius)=>({data,bounds:new Sphere(new Vector3(x,0,z),radius)});
  const round=data=>target(data,data.x,data.z,data.radius);
  const games=[...room.cabinets,...room.pinballs].map(b=>target(b,b.x+b.w/2,b.z,.65));
  const seats=room.bridgeChairs.map(round),staff=round(room.attendant),things=[round(room.deskThings[1])];
  const till=room.deskThings[0],tillBounds=till.floorBounds();
  const behindDesk=[staff,...things],acrossDesk=[staff];
  const {desk,door}=room;
  const doorway=new Box3(new Vector3(door.x-.85,0,door.z),new Vector3(door.x+.85,3,door.z));
  const doorAim=doorway.clone().expandByVector(new Vector3(.15,0,0));
  const ray=new Ray(),offset=new Vector3(),hit=new Vector3();
  function aim(player){
    ray.origin.set(player.x,0,player.z);ray.direction.set(Math.sin(player.angle),0,Math.cos(player.angle));
  }
  function nearestTarget(player,targets,reach=1.2,frontOnly=false){
    aim(player);
    let result=null,best=Infinity;
    for(const {data,bounds} of targets){
      if(frontOnly&&player.z>=data.z)continue;
      const gap=offset.subVectors(bounds.center,ray.origin).length();
      if(gap>=best||bounds.distanceToPoint(ray.origin)>reach)continue;
      // Allow the original aiming tolerance on either side of the visible target.
      if(gap>bounds.radius&&ray.direction.angleTo(offset)>.45+Math.asin(bounds.radius/gap))continue;
      best=gap;result=data;
    }
    return result;
  }
  function facingAttendant(player){
    if(player.z>=desk.z)return false;
    const x=player.x+(room.attendant.x-player.x)*(desk.z-player.z)/(room.attendant.z-player.z);
    return x>=desk.x&&x<=desk.x+desk.w&&nearestTarget(player,acrossDesk,1.2+room.attendant.z-desk.z)!==null;
  }
  function facingExit(player){
    aim(player);
    ray.origin.y=1;
    return player.z>door.z&&ray.direction.z<=-1e-6&&doorway.distanceToPoint(ray.origin)<=3&&ray.intersectBox(doorAim,hit)!==null;
  }
  return {clear,segmentClear,aislePoint,aisleSetback,facingAttendant,facingExit,
    game:player=>nearestTarget(player,games,1.2,true),
    seat:player=>nearestTarget(player,seats),
    counterObject:player=>tillTarget(player,tillBounds,1.2+till.radius)?till:nearestTarget(player,player.z>desk.z+desk.d?behindDesk:things)};
}
