// SPDX-License-Identifier: AGPL-3.0-only
import * as THREE from './vendor/three/three.module.js';
import {CLERK_HEIGHT} from './counter-dimensions.js';
import {CAFE,cafeFixtureScale,pastryCase,cafePanes,cafeEntrance,cafeBartender,cafeHome,drawCafeItem,drawCafeRoom,drawCafeLobby,drawCafeCourtyard,drawCafeOffice,drawCafeToilet,drawCafeBathDoor,cafeBathOrigin,cafeLights} from './cafe-interior.js';
import {createDialogueHeart,animateDialogueHeart} from './three-dialogue-heart.js';
import {createThreeSinkWater} from './three-sink-water.js';
import {blueNoteSink} from './lavatory.js';
import {drawCafeBartender} from './cafe-bartenders.js';
import {withRoundPrimitives} from './three-round-primitives.js';
import {createThreeInteriorScene} from './three-interior-scene.js';

import {createStorefrontStreet} from './three-storefront-street.js';

import {consumptionTime} from './cafe-service.js';

import {createCafeSignModel,cafeSignClosed,signOffset} from './cafe-door-sign.js';

const storefront={
  panes:cafePanes,doorX:CAFE.door.x,wallFor:cafeEntrance,
  // Warm each street sightline on entry, including the first turn at the door.
  preparationPoints:[[4.5,3],...cafePanes.map(pane=>[pane.x+pane.w/2,CAFE.spawn.z])]
};

export function createThreeCafeScene({venue,streetScene}){
  return createThreeInteriorScene({
    name:'cafe',drawRoom:withRoundPrimitives(drawCafeRoom),actorsFor:()=>[],
    createExtras({room,scene,builder,material:roomMaterial}){
      const signModel=createCafeSignModel();
      const sign=new THREE.Mesh(signModel.geometry,signModel.materials[0]);
      sign.position.set(CAFE.door.x-signOffset,1.84,-CAFE.door.z);
      sign.rotation.y=Math.PI;
      room.add(sign);
      let turn=Number(cafeSignClosed(venue)),lastSignTime=null;
      const plateGeometry=new THREE.BoxGeometry(.14,.21,.025);
      const rockerGeometry=new THREE.BoxGeometry(.065,.12,.035);
      const shadeGeometry=new THREE.CylinderGeometry(.20,.24,.08,16);
      const rearMaterial=new THREE.MeshStandardMaterial({
        vertexColors:true,side:THREE.DoubleSide,roughness:1
      });
      const switchMaterial=new THREE.MeshStandardMaterial({color:0xd6d0bd,roughness:1});
      const interior=new THREE.Scene();
      const heart=createDialogueHeart();
      heart.visible=false;
      heart.geometry.center();
      const heartOverlay=new THREE.Scene();
      heartOverlay.add(heart);
      const heartCamera=new THREE.OrthographicCamera(-1,1,1,-1,.1,2);
      heartCamera.position.z=1;
      const viewport=new THREE.Vector4();
      const lobby=builder.build(drawCafeLobby);
      lobby.computeVertexNormals();
      interior.add(new THREE.Mesh(lobby,rearMaterial));
      const courtyard=builder.build(drawCafeCourtyard);
      interior.add(new THREE.Mesh(courtyard,roomMaterial));
      const doors=[false,true].map(closed=>{
        const geometry=builder.build(world=>drawCafeBathDoor(world,closed));
        geometry.computeVertexNormals();
        const mesh=new THREE.Mesh(geometry,rearMaterial);
        interior.add(mesh);
        return mesh;
      });
      const water=createThreeSinkWater([blueNoteSink]);
      water.group.position.set(cafeBathOrigin.x,0,-cafeBathOrigin.z);
      water.group.rotation.y=-Math.PI/2;
      interior.add(water.group);
      const fixtures=cafeLights.map(({id,x,z,lampX,lampZ,height})=>{
        const light=new THREE.PointLight(0xffe8c4,10.08,id==='office'?4.7:3.9);
        light.position.set(lampX,height-.135,-lampZ);
        interior.add(light);
        const geometry=builder.build(id==='office'?drawCafeOffice:withRoundPrimitives(drawCafeToilet));
        geometry.computeVertexNormals();
        interior.add(new THREE.Mesh(geometry,rearMaterial));
        const plate=new THREE.Mesh(plateGeometry,switchMaterial);
        plate.position.set(x,1.26,-z);
        plate.rotation.y=id==='office'?-Math.PI/2:Math.PI;
        const rocker=new THREE.Mesh(rockerGeometry,switchMaterial);
        rocker.position.z=.022;
        plate.add(rocker);
        interior.add(plate);
        const shade=new THREE.Mesh(shadeGeometry,new THREE.MeshStandardMaterial({color:0xd7d2c4,emissive:0xffebc2}));
        shade.position.set(lampX,height-.045,-lampZ);
        interior.add(shade);
        const fixture={id,geometry,shade,light,rocker};
        setLight(fixture,venue.cafeLights?.[id]!==false);
        return fixture;
      });
      // The rear shares the café depth buffer and receives only the two ceiling lights.
      scene.onAfterRender=(renderer,mainScene,camera)=>{
        const autoClear=renderer.autoClear;
        renderer.autoClear=false;
        try{
          renderer.render(interior,camera);
          if(heart.visible){
            renderer.getCurrentViewport(viewport);
            const aspect=viewport.z/viewport.w;
            heartCamera.right=Math.max(1,aspect);
            heartCamera.left=-heartCamera.right;
            heartCamera.top=Math.max(1,1/aspect);
            heartCamera.bottom=-heartCamera.top;
            heartCamera.updateProjectionMatrix();
            renderer.render(heartOverlay,heartCamera);
          }
        }finally{renderer.autoClear=autoClear;}
      };
      const street=createStorefrontStreet(scene,storefront,{streetScene});
      const paneGeometry=new THREE.PlaneGeometry(1,1);
      const paneMaterial=new THREE.MeshBasicMaterial({color:'#9cb6b1',transparent:true,opacity:.27,
        side:THREE.DoubleSide,depthWrite:false});
      for(const p of cafePanes){
        const mesh=new THREE.Mesh(paneGeometry,paneMaterial);
        mesh.scale.set(p.w,p.h,1);mesh.position.set(p.x+p.w/2,p.y+p.h/2,-p.z);
        room.add(mesh);
      }
      const geometry=new THREE.BoxGeometry(1.46,.48,.72);
      const material=new THREE.MeshBasicMaterial({color:'#ceeae5',transparent:true,opacity:.12,depthWrite:false});
      const glass=new THREE.Mesh(geometry,material);
      glass.scale.setScalar(cafeFixtureScale);
      glass.position.set(pastryCase.centerX,CAFE.counterHeight+.33*cafeFixtureScale,-pastryCase.centerZ);
      room.add(glass);
      const staff=new THREE.Mesh(builder.build(withRoundPrimitives(h=>drawCafeBartender(h,{x:0,z:0},cafeBartender(venue)))),roomMaterial);
      staff.geometry.computeBoundingBox();
      const bounds=staff.geometry.boundingBox;
      staff.scale.setScalar(CLERK_HEIGHT/(bounds.max.y-bounds.min.y));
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
          if(!models.has(key))models.set(key,builder.build(withRoundPrimitives(h=>drawCafeItem(h,item,stage))));
          const mesh=new THREE.Mesh(models.get(key),roomMaterial);
          mesh.position.x=index?.17:-.17;
          group.add(mesh);
        }
      }
      function setLight({shade,light,rocker},on){
        light.visible=on;
        shade.material.emissiveIntensity=on?1:0;
        rocker.rotation.x=on?-.22:.22;
      }
      function update(frame){
        street.update(frame);
        const target=Number(cafeSignClosed(venue));
        const step=lastSignTime===null?1:Math.max(0,frame.time-lastSignTime)*3;
        lastSignTime=frame.time;
        turn+=Math.sign(target-turn)*Math.min(step,Math.abs(target-turn));
        sign.rotation.y=Math.PI+(turn-Math.round(turn))*Math.PI;
        sign.material=signModel.materials[1-Math.round(turn)];
        doors[0].visible=!venue.cafeBathClosed;
        doors[1].visible=!!venue.cafeBathClosed;
        water.group.visible=venue.cafeLights?.toilet!==false;
        water.update([venue.toiletTapOn],frame.time,frame.running);
        for(const fixture of fixtures){
          const on=venue.cafeLights?.[fixture.id]!==false;
          if(fixture.light.visible!==on)setLight(fixture,on);
        }
        const service=frame.cafeService,b=service?.bartender??cafeHome;
        heart.visible=service?.encounter==='heart';
        if(heart.visible)animateDialogueHeart(heart,service.heartAge);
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
          for(const {geometry,shade,light} of fixtures){
            geometry.dispose();shade.material.dispose();light.dispose();
          }
          for(const door of doors)door.geometry.dispose();
          heart.geometry.dispose();heart.material.dispose();
          signModel.dispose();
          water.dispose();lobby.dispose();courtyard.dispose();rearMaterial.dispose();switchMaterial.dispose();
          plateGeometry.dispose();rockerGeometry.dispose();shadeGeometry.dispose();
          staff.geometry.dispose();for(const model of models.values())model.dispose();
          street.dispose();paneGeometry.dispose();paneMaterial.dispose();geometry.dispose();material.dispose();
        }};
    }
  });
}
