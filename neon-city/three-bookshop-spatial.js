// SPDX-License-Identifier: AGPL-3.0-only
import {CLERK_SIDE_REPLY,crossesCounterFront,behindClerkDesk} from './clerk-interaction.js';
import {Box3,Vector3,Sphere,Line3,Ray,Raycaster,Mesh,BoxGeometry,CylinderGeometry,MeshBasicMaterial,DoubleSide} from './vendor/three/three.module.js';
import {TILL_REPLY} from './three-till.js';

import {BOOKSHOP as B,BOOKSHOP_BOOKS,BOOK_CATEGORIES} from './midnite-interior.js';

// Gameplay +Z is reflected into Three.js -Z, as in the rendered room.
const routeRadius=.35;
let floorBounds;
function bookshopBounds(){
  if(floorBounds)return floorBounds;
  const boxes=[...B.shelves,...B.windowShelves,...B.tables,B.counter].map(b=>
    new Box3(new Vector3(b.x,0,-b.z-b.d),new Vector3(b.x+b.w,1,-b.z)));
  // Allow routes tangent to a padded face.
  const paddedBoxes=boxes.map(box=>box.clone().expandByScalar(routeRadius-1e-9));
  const rounds=[...B.chairs,...B.readingTables].map(data=>({
    data,bounds:new Sphere(new Vector3(data.x,.5,-data.z),data.radius)
  }));
  const routeFloor=new Box3(new Vector3(routeRadius,0,-B.depth+routeRadius),
    new Vector3(B.width-routeRadius,1,-routeRadius));
  return floorBounds={boxes,paddedBoxes,rounds,routeFloor};
}
const line=new Line3(),ray=new Ray(),nearest=new Vector3(),person=new Sphere();

function personBounds(actor){
  person.center.set(actor.x,.5,-actor.z);
  person.radius=actor.radius??.3;
  return person;
}

export function bookshopSegmentClear(a,b,people=[]){
  const {routeFloor,paddedBoxes,rounds}=bookshopBounds();
  line.start.set(a.x,.5,-a.z);line.end.set(b.x,.5,-b.z);
  if(!routeFloor.containsPoint(line.start)||!routeFloor.containsPoint(line.end))return false;
  const lengthSq=line.distanceSq();
  ray.origin.copy(line.start);line.delta(ray.direction).normalize();
  for(const box of paddedBoxes){
    if(box.containsPoint(line.start)||lengthSq&&ray.intersectBox(box,nearest)&&nearest.distanceToSquared(line.start)<=lengthSq)return false;
  }
  function closest(center){
    return lengthSq?line.closestPointToPoint(center,true,nearest):line.start;
  }
  for(const {bounds} of rounds){
    if(closest(bounds.center).distanceToSquared(bounds.center)<(bounds.radius+routeRadius)**2)return false;
  }
  for(const actor of people){
    const bounds=personBounds(actor),clearance=Math.max(.85,bounds.radius+routeRadius);
    if(closest(bounds.center).distanceToSquared(bounds.center)>=clearance**2)continue;
    // A person can enter an existing route. Allow movement away from contact.
    if(lengthSq&&line.closestPointToPointParameter(bounds.center,false)<=0)continue;
    return false;
  }
  return true;
}

const position=new Vector3(),sphere=new Sphere();
function furnitureAt(x,z,radius){
  const {boxes,rounds}=bookshopBounds();
  sphere.set(position.set(x,.5,-z),radius);
  if(x<radius||z<radius||x>B.width-radius||z>B.depth-radius)return true;
  if(boxes.some(box=>box.intersectsSphere(sphere)))return true;
  return rounds.find(({bounds})=>sphere.intersectsSphere(bounds))?.data;
}
export function bookshopWalkable(x,z,radius=.3,staff=B.bookseller){
  return !furnitureAt(x,z,radius)&&(!staff||!sphere.intersectsSphere(personBounds(staff)));
}
export function moveInBookshop(player,dx,dz,staff=B.bookseller,people=[],onClerkBump){
  const actors=staff?[staff,...people]:people;
  let bumpedTable=false;
  const radius=.3,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.1));
  function clear(x,z){
    const furniture=furnitureAt(x,z,radius);
    if(furniture){
      if(B.readingTables.includes(furniture))bumpedTable=true;
      return false;
    }
    for(const actor of actors){
      if(sphere.intersectsSphere(personBounds(actor))&&Math.hypot(x-actor.x,z-actor.z)<=Math.hypot(player.x-actor.x,player.z-actor.z)){
        if(actor===staff)onClerkBump?.();
        return false;
      }
    }
    return true;
  }
  for(let i=0;i<n;i++){if(dx&&clear(player.x+dx/n,player.z))player.x+=dx/n;if(dz&&clear(player.x,player.z+dz/n))player.z+=dz/n;}
  return bumpedTable;
}

export function createThreeBookshopSpatial(){
  const cube=new BoxGeometry(1,1,1),cylinder=new CylinderGeometry(1,1,1,32),material=new MeshBasicMaterial({side:DoubleSide});
  const fixed=[],dynamic=[];
  function box(list,b,height,type,data,y=height/2){
    const mesh=new Mesh(cube,material);mesh.position.set(b.x+b.w/2,y,-b.z-b.d/2);mesh.scale.set(b.w,height,b.d);mesh.updateMatrixWorld(true);
    list.push({mesh,type,data});
  }
  function round(list,b,height,type,data,y=height/2){
    const mesh=new Mesh(cylinder,material);mesh.position.set(b.x,y,-b.z);mesh.scale.set(b.radius,height,b.radius);mesh.updateMatrixWorld(true);
    list.push({mesh,type,data});
  }
  B.shelves.forEach((b,i)=>box(fixed,b,3.34,'reply',BOOK_CATEGORIES[i]));
  B.windowShelves.forEach(b=>box(fixed,b,1.35,'reply',"I SHOULDN'T TAKE THESE."));
  B.tables.forEach(b=>box(fixed,b,1));box(fixed,B.counter,B.counter.height);
  B.chairs.forEach(b=>round(fixed,b,1.42,'chair',b));
  B.readingTables.forEach(b=>round(fixed,b,.68,undefined,b));
  box(fixed,{x:B.door.x-.85,z:0,w:1.7,d:.04},3,'exit');
  B.till.draw((x,y,z,w,h,d)=>box(fixed,{x,z,w,d},h,'reply',TILL_REPLY,y+h/2),B.counter.height);
  round(fixed,B.deskBook,.2,'reply',"A BOOK I'VE ALREADY READ.",B.counter.height+.12);
  function sync(life){
    dynamic.length=0;
    round(dynamic,{...B.bookseller,...life?.seller},B.bookseller.height,'seller',null);
    for(const p of life?.people??[])round(dynamic,{...p,radius:.3},p.state==='reading'?1.9:2.4,p.replies||p.book?'visitor':null,p);
    if(!life?.backpackTaken)round(dynamic,B.backpack,.8,'backpack',null,.4);
    for(const b of BOOKSHOP_BOOKS)if(!life||life.onDisplay(b))round(dynamic,b,.16,'book',b,1.08);
    for(const b of life?.visitorBooks??[])if(b.state==='reading')round(dynamic,{...B.readingTables[b.seat],radius:.3},.16,'leftBook',b,.76);
  }
  const ray=new Raycaster();
  function target(player,life){
    sync(life);
    const entries=[...fixed,...dynamic],lookup=new Map(entries.map(e=>[e.mesh,e])),meshes=entries.map(e=>e.mesh),hits=[];
    for(const height of [.6,1.08,B.counter.height+.12,1.4,1.65]){
      ray.set(position.set(player.x,height,-player.z),new Vector3(Math.sin(player.angle),0,-Math.cos(player.angle)));ray.near=0;ray.far=3.5;
      const hit=ray.intersectObjects(meshes,false)[0];
      if(!hit)continue;
      const e=lookup.get(hit.object),reach=e.type==='seller'?3.5:e.type==='exit'?1.8:e.type==='chair'?2:1.7;
      if(e.type&&hit.distance<=reach)hits.push({type:e.type,data:e.data,distance:hit.distance});
    }
    hits.sort((a,b)=>a.distance-b.distance);
    const hit=hits[0]??null;
    if(hit?.type==='seller'&&behindClerkDesk(player,B.counter))return {type:'reply',data:CLERK_SIDE_REPLY};
    if(hit?.type==='seller'&&life?.atDesk!==false&&!crossesCounterFront(player,B.counter,life?.seller??B.bookseller))return null;
    return hit;
  }
  return {move:moveInBookshop,target,dispose(){cube.dispose();cylinder.dispose();material.dispose();fixed.length=dynamic.length=0;}};
}
