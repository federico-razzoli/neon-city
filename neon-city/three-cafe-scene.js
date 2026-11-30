// SPDX-License-Identifier: AGPL-3.0-only
import * as THREE from './vendor/three/three.module.js';
import {CAFE,pastryCase,cafePanes,cafeEntrance,cafeBartender,cafeHome,drawCafeItem,drawCafeRoom} from './cafe-interior.js';
import {drawCafeBartender} from './cafe-bartenders.js';
import {createThreeInteriorScene} from './three-interior-scene.js';

import {createStorefrontStreet} from './three-storefront-street.js';

import {consumptionTime} from './cafe-service.js';

const storefront={
  panes:cafePanes,doorX:CAFE.door.x,wallFor:cafeEntrance,
  // Warm each street sightline on entry, including the first turn at the door.
  preparationPoints:[[4.5,3],...cafePanes.map(pane=>[pane.x+pane.w/2,CAFE.spawn.z])]
};

export function createThreeCafeScene({venue,streetScene}){
  return createThreeInteriorScene({
    name:'cafe',drawRoom:drawCafeRoom,actorsFor:()=>[],
    createExtras({room,scene,builder,material:roomMaterial}){
      const street=createStorefrontStreet(scene,storefront,{streetScene});
      const paneGeometry=new THREE.PlaneGeometry(1,1);
      const paneMaterial=new THREE.MeshBasicMaterial({color:'#9cb6b1',transparent:true,opacity:.27,
        side:THREE.DoubleSide,depthWrite:false});
      for(const p of cafePanes){
        const mesh=new THREE.Mesh(paneGeometry,paneMaterial);
        mesh.scale.set(p.w,p.h,1);mesh.position.set(p.x+p.w/2,p.y+p.h/2,-p.z);
        room.add(mesh);
      }
      const geometry=new THREE.BoxGeometry(pastryCase.width-.06,.48,.72);
      const material=new THREE.MeshBasicMaterial({color:'#ceeae5',transparent:true,opacity:.12,depthWrite:false});
      const glass=new THREE.Mesh(geometry,material);
      glass.position.set(pastryCase.centerX,1.58,-(CAFE.barZ+.44));
      room.add(glass);
      const staff=new THREE.Mesh(builder.build(h=>drawCafeBartender(h,{x:0,z:0},cafeBartender(venue))),roomMaterial);
      room.add(staff);
      const models=new Map(),orders=new Map();
      function placeOrder(order,parent,x,y,z){
        const stage=Math.min(3,Math.floor((order.age??0)*3/consumptionTime));
        let group=orders.get(order);
        if(!group){
          group=new THREE.Group();
          orders.set(order,group);parent.add(group);
          group.position.set(x,y,z);
        }
        if(group.userData.stage===stage)return;
        group.userData.stage=stage;
        group.clear();
        for(const [index,item] of [order.coffee,order.pastry].entries()){
          if(!item||(index===1&&stage===3))continue;
          const key=item+stage;
          if(!models.has(key))models.set(key,builder.build(h=>drawCafeItem(h,item,stage)));
          const mesh=new THREE.Mesh(models.get(key),roomMaterial);
          mesh.position.x=index?.17:-.17;
          group.add(mesh);
        }
      }
      function update(frame){
        street.update(frame);
        const service=frame.cafeService,b=service?.bartender??cafeHome;
        staff.position.set(b.x,0,-b.z);staff.rotation.y=b.rotation??0;
        if(service?.carrying)placeOrder(service.carrying,staff,0,1.16,.28);
        for(const meal of service?.meals??[]){
          placeOrder(meal,room,meal.table.x,.942,-meal.table.z-.26);
        }
        for(const [order,group] of orders){
          if(order===service?.carrying||service?.meals.includes(order))continue;
          group.removeFromParent();orders.delete(order);
        }
      }
      return {prepare:(renderer,frame)=>street.prepare(renderer,frame),update,
        dispose(){
          staff.geometry.dispose();for(const model of models.values())model.dispose();
          street.dispose();paneGeometry.dispose();paneMaterial.dispose();geometry.dispose();material.dispose();
        }};
    }
  });
}
