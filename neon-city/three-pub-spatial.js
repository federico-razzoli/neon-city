// SPDX-License-Identifier: AGPL-3.0-only
import {crossesCounterFront,behindClerkDesk} from './clerk-interaction.js';
import {Box3,Vector3,Line3,Raycaster,Mesh,BoxGeometry,CylinderGeometry,MeshBasicMaterial,DoubleSide,Sphere} from './vendor/three/three.module.js';
import {characterHeight,characterGirth} from './world.js?v=start-pub-1';
import {PUB,pubLegScale,PUB_SEATED_BASE,PUB_SEATING_SCALE,PUB_TABLE_HEIGHT,pubChairs} from './pub-interior.js?v=bar-taps-1';

// Gameplay coordinates have +Z forward; Three.js has reflected Z.
// Solid volumes describe furniture rather than the old expanded clearance zones.
export const pubWalkerRadius=type=>.32*pubLegScale(type)*characterGirth(type);

export function createThreePubSpatial(){
  const geometry=new BoxGeometry(1,1,1),cylinder=new CylinderGeometry(1,1,1,32),material=new MeshBasicMaterial({side:DoubleSide});
  const fixed=[],targets=[],dynamic=[],people=new Map();
  function box(list,b,height,type,data){
    const mesh=new Mesh(geometry,material);mesh.position.set(b.x+b.w/2,height/2,-b.z-b.d/2);mesh.scale.set(b.w,height,b.d);mesh.updateMatrixWorld(true);
    const entry={mesh,type,data,bounds:new Box3().setFromObject(mesh)};list.push(entry);return entry;
  }
  function round(list,x,z,r,height,type,data){
    const mesh=new Mesh(cylinder,material);mesh.position.set(x,height/2,-z);mesh.scale.set(r,height,r);mesh.updateMatrixWorld(true);
    const entry={mesh,type,data,center:new Vector3(x,0,-z),radius:r};list.push(entry);return entry;
  }
  for(const b of PUB.walls)box(fixed,b,PUB.height);
  box(fixed,PUB.bar,PUB.bar.height);box(fixed,PUB.shelves,3,'bottles');
  PUB.tables.forEach((t,index)=>round(fixed,t.x,t.z,t.radius,PUB_TABLE_HEIGHT,'table',index));
  const chairs=pubChairs();for(const chair of chairs)box(fixed,chair,1.35*PUB_SEATING_SCALE,'chair',chair);
  for(const [type,door] of [['exit',PUB.door],['toilet',PUB.toiletDoor],['staff',PUB.staffDoor]])box(targets,{x:door.x-.7,z:door.z-.03,w:1.4,d:.06},2.8,type);
  // The table edge beside a seat belongs to that seat for use and bump replies.
  // The middle and opposite edge of the table do not inherit the seat.
  function tableChair(entry,point){
    if(entry.type!=='table')return null;
    let nearest=null,distance=1.4375*PUB_SEATING_SCALE;
    for(const chair of chairs){
      if(chair.tableIndex!==entry.data)continue;
      const gap=Math.hypot(point.x-chair.x-chair.w/2,-point.z-chair.z-chair.d/2);
      if(gap<distance){nearest=chair;distance=gap;}
    }
    return nearest;
  }
  const ray=new Raycaster(),sphere=new Sphere(),personSphere=new Sphere(),position=new Vector3();
  const bartender=round([],PUB.bartender.x,PUB.bartender.z,PUB.bartender.radius,PUB.bartender.height,'bartender');
  function sync(patrons,walker,beer=PUB.barBeer){
    dynamic.length=0;
    function person(key,x,z,r,height,type,data,y=height/2){
      let entry=people.get(key);
      if(!entry){entry=round([],x,z,r,height,type,data);people.set(key,entry);}
      entry.radius=r;entry.mesh.scale.set(r,height,r);
      entry.data=data;entry.center.set(x,0,-z);entry.mesh.position.set(x,y,-z);entry.mesh.updateMatrixWorld(true);dynamic.push(entry);
    }
    dynamic.push(bartender);
    for(const chair of chairs){
      const type=patrons[chair.tableIndex]?.[chair.seat];
      if(type!=null)person(`seat-${chair.tableIndex}-${chair.seat}`,chair.x+chair.w/2,chair.z+chair.d/2,
        pubWalkerRadius(type),PUB_SEATED_BASE+characterHeight(type)*32/48,'patron',chair);
    }
    // Walker may be one standing person or a list of them.
    [walker].flat().filter(Boolean).forEach((w,i)=>person(i?`walker-${i}`:'walker',w.x,w.z,
      pubWalkerRadius(w.type),characterHeight(w.type),'walker',w));
    // Small counter objects have wider interaction volumes for forgiving aim.
    // These are targeting proxies only; movement colliders stay unchanged.
    person('beer',beer.x,beer.z,beer.radius+.18,.32,'beer',null,PUB.bar.height+.16);
    PUB.taps.forEach((tap,i)=>person(`tap-${i}`,tap.x,tap.z,tap.radius+.2,tap.targetHeight,'tap',null,PUB.bar.height+tap.targetHeight/2));
  }
  const followMeshes=fixed.map(entry=>entry.mesh);
  const seatBounds=new Map(fixed.filter(entry=>entry.type==='chair').map(entry=>[entry.mesh,entry.bounds]));
  const followRay=new Raycaster(),leader=new Vector3(),standPoint=new Vector3(),followHits=[];
  function followGoal(player,gap){
    leader.set(player.x,.8,-player.z);
    function reached(p){
      const {origin,direction}=followRay.ray;
      origin.set(p.x,.8,-p.z);
      direction.subVectors(leader,origin);
      const distance=direction.length();
      if(distance>gap+1e-6)return false;
      if(!distance)return true;
      direction.divideScalar(distance);
      followRay.far=distance;
      followHits.length=0;
      followRay.intersectObjects(followMeshes,false,followHits);
      // A seated leader occupies the chair at the endpoint of the ray.
      return followHits.every(hit=>seatBounds.get(hit.object)?.containsPoint(leader));
    }
    function targetFrom(p){
      standPoint.set(p.x,.8,-p.z).sub(leader).normalize().multiplyScalar(gap).add(leader);
      return {x:standPoint.x,z:-standPoint.z};
    }
    return {reached,targetFrom};
  }
  function routePointCheck(chair,radius=.18){
    const solids=fixed.filter(e=>!chair||e.type!=='chair'||
      e.data.tableIndex!==chair.tableIndex||e.data.seat!==chair.seat);
    solids.push(bartender);
    return p=>{
      if(p.x<radius||p.x>PUB.width-radius||p.z<radius||p.z>PUB.depth-radius)return false;
      position.set(p.x,.8,-p.z);
      sphere.set(position,radius);
      return !solids.some(entry=>intersectsBody(entry,sphere));
    };
  }
  function intersectsBody(entry,body){
    if(entry.bounds)return entry.bounds.intersectsSphere(body);
    personSphere.center.set(entry.center.x,body.center.y,entry.center.z);
    personSphere.radius=entry.radius;
    return body.intersectsSphere(personSphere);
  }

  const step=new Line3(),body=new Sphere(new Vector3(),.85),nearest=new Vector3();
  function blocksPerson(start,end,person){
    if(Array.isArray(person))return person.some(p=>blocksPerson(start,end,p));
    if(!person)return false;
    step.start.set(start.x,0,-start.z);step.end.set(end.x,0,-end.z);
    body.center.set(person.x,0,-person.z);
    if(step.start.equals(step.end))return body.distanceToPoint(step.start)<0;
    // A walker already touching someone can take a step directly away or sideways.
    if(body.distanceToPoint(step.start)<0&&step.closestPointToPointParameter(body.center,false)<=0&&
      step.end.distanceToSquared(body.center)>step.start.distanceToSquared(body.center))return false;
    return body.distanceToPoint(step.closestPointToPoint(body.center,true,nearest))<0;
  }
  function move(player,dx,dz,patrons,walker,bumpedSeats=[],bumpedWalkers=[],radius=.18){
    sync(patrons,walker);let bumped=false;
    const solids=[...fixed,...dynamic.filter(e=>['bartender','patron','walker'].includes(e.type))];
    // A compact body, with substeps shorter than its radius to prevent tunnelling.
    const count=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.08));
    function clear(x,z){
      if(x<radius||z<radius||x>PUB.width-radius||z>PUB.depth-radius)return false;
      position.set(x,.8,-z);sphere.set(position,radius);
      for(const entry of solids){
        if(!intersectsBody(entry,sphere))continue;
        if(!entry.bounds&&Math.hypot(player.x-entry.center.x,player.z+entry.center.z)<radius+entry.radius&&Math.hypot(x-entry.center.x,z+entry.center.z)>Math.hypot(player.x-entry.center.x,player.z+entry.center.z))continue;
        const nearby=entry.type==='chair'?entry.data:tableChair(entry,position);
        const chair=nearby&&patrons[nearby.tableIndex]?.[nearby.seat]!=null?nearby:entry.type==='patron'?entry.data:null;
        if(chair&&!bumpedSeats.includes(chair))bumpedSeats.push(chair);
        if(entry.type==='walker'&&!bumpedWalkers.includes(entry.data))bumpedWalkers.push(entry.data);
        if(chair||entry.type==='bartender'||entry.type==='walker')bumped=true;
        return false;
      }return true;
    }
    for(let i=0;i<count;i++){if(dx&&clear(player.x+dx/count,player.z))player.x+=dx/count;if(dz&&clear(player.x,player.z+dz/count))player.z+=dz/count;}
    return bumped;
  }
  function target(player,patrons,walker,beer){
    sync(patrons,walker,beer);
    const entries=[...fixed,...targets,...dynamic],lookup=new Map(entries.map(e=>[e.mesh,e]));
    const hits=[];
    // Hand/seat and eye rays hit object volumes; taps and beer include aim padding.
    for(const height of [.6,1.45,1.65]){
      ray.set(new Vector3(player.x,height,-player.z),new Vector3(Math.sin(player.angle),0,-Math.cos(player.angle)));ray.far=height===1.65?3.5:2;
      const hit=ray.intersectObjects(entries.map(e=>e.mesh),false)[0];
      if(hit){
        const entry=lookup.get(hit.object),chair=tableChair(entry,hit.point);
        if(entry.type&&(entry.type==='bartender'||hit.distance<=2))hits.push({...entry,...(chair?{type:'chair',data:chair}:{}),distance:hit.distance});
      }
    }
    hits.sort((a,b)=>a.distance-b.distance);
    const hit=hits[0];
    if(hit?.type==='bartender'&&!behindClerkDesk(player,PUB.bar)&&!crossesCounterFront(player,PUB.bar,PUB.bartender))return null;
    if(hit?.type==='chair'&&(patrons[hit.data.tableIndex]?.[hit.data.seat]!=null||(walker?.chair?.tableIndex===hit.data.tableIndex&&walker?.chair?.seat===hit.data.seat)))return null;
    return hit?{type:hit.type,chair:hit.data}:null;
  }
  return {move,target,followGoal,routePointCheck,blocksPerson,dispose(){geometry.dispose();cylinder.dispose();material.dispose();fixed.length=targets.length=dynamic.length=0;people.clear();}};
}

let sharedSpatial;
export function getPubSpatial(){
  return sharedSpatial??=createThreePubSpatial();
}
