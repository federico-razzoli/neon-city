// SPDX-License-Identifier: AGPL-3.0-only
import {createGreetingLight} from './three-greeting-light.js';
import * as THREE from './vendor/three/three.module.js';
import {friesStage} from './carried-fries.js';
import {carriedIceCreamStage} from './carried-ice-cream.js';
import {createThreeCarriedIceCreams} from './three-carried-ice-creams.js';
import {createThreeArtwork} from './three-artwork.js';
import {NATIVE_VIEW} from './render-camera.js';
import {drawDroppedObject} from './dropped-object.js';
import {createBackpackGeometry} from './three-bookshop-models.js';
import {createThreePineCones} from './three-pine-cones.js';
import {createThreeFlowers} from './three-flowers.js';
import {createThreeCharacterCards} from './three-character-cards.js';
import {characterHeight,characterGirth,pedestrianShowsBack} from './world.js?v=start-pub-1';

// Keep near-plane corners within the .18 player clearance in the pub and washrooms.
export const CLOSE_WALL_VIEW={...NATIVE_VIEW,near:.10};

// Reflect world Z to convert the game's left-handed +Z view to Three.js -Z.
export function createInteriorCamera(viewport=NATIVE_VIEW){
  const {width,height,focal,horizon,near,far}=viewport;
  const camera=new THREE.PerspectiveCamera(2*Math.atan(height/(2*focal))*180/Math.PI,width/height,near,far);
  camera.setViewOffset(width,height,0,height/2-horizon,width,height);
  return camera;
}
export function updateInteriorCamera(camera,{position,eye,pitch=0}){
  camera.position.set(position.x,eye,-position.z);
  camera.rotation.set(pitch,-position.angle,0,'YXZ');
  camera.updateMatrixWorld(true);
}

// One vertex-colored mesh per room/object, sharing a single unlit material.
// This is a geometry adapter for existing world-space helpers, not a frame cache.
export function createInteriorGeometryBuilder(){
  const cube=new THREE.BoxGeometry(1,1,1),colors=new Map();
  function build(draw,{onTexture}={}){
    const positions=[],rgb=[];
    const append=(point,color)=>{
      let value=colors.get(color);
      if(!value){value=new THREE.Color(color);colors.set(color,value);}
      positions.push(point.x,point.y,-point.z);rgb.push(value.r,value.g,value.b);
    };
    const face=(vertices,color,texture)=>{
      if(texture&&onTexture){onTexture(vertices,color,texture);return;}
      for(let i=1;i<vertices.length-1;i++)for(const point of [vertices[0],vertices[i],vertices[i+1]])append(point,color);
    };
    const quad=(x,y,z,w,d,color)=>face([{x,y,z},{x:x+w,y,z},{x:x+w,y,z:z+d},{x,y,z:z+d}],color);
    const box=(x,y,z,w,h,d,color,roof=color,left=color)=>{
      const vertices=cube.attributes.position,indices=cube.index;
      for(const group of cube.groups){
        // BoxGeometry groups 1 and 2 are the negative-X and top faces.
        const tint=group.materialIndex===1?left:group.materialIndex===2?roof:color;
        for(let i=group.start;i<group.start+group.count;i++){
          const index=indices.getX(i);
          append({x:x+(vertices.getX(index)+.5)*w,y:y+(vertices.getY(index)+.5)*h,z:z+(vertices.getZ(index)+.5)*d},tint);
        }
      }
    };
    // Native primitives use the same gameplay coordinates and room vertex batch.
    const vertex=new THREE.Vector3();
    function primitive(shape,transform,color,top=color){
      const {position,normal}=shape.attributes;
      const count=shape.index?.count??position.count;
      for(let i=0;i<count;i++){
        const index=shape.index?shape.index.getX(i):i;
        vertex.fromBufferAttribute(position,index).applyMatrix4(transform);
        append(vertex,top!==color&&normal.getY(index)>.99?top:color);
      }
    }
    draw({face,quad,box,primitive});
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    geometry.computeBoundingSphere();
    return geometry;
  }
  return {build,dispose(){cube.dispose();colors.clear();}};
}

export function createThreeInteriorScene({name,viewport=NATIVE_VIEW,drawRoom,createRoomGeometry,createExtras,imageFor,actorsFor=frame=>frame.hotelGuests,actorView=()=>({}),background='#3a2d36',createMaterial}){
  const scene=new THREE.Scene(),camera=createInteriorCamera(viewport);
  scene.background=new THREE.Color(background);
  const builder=createInteriorGeometryBuilder();
  const receivesGreetingLight=['pub','lavatory','corridor','stairs'].includes(name);
  const RoomMaterial=receivesGreetingLight?THREE.MeshLambertMaterial:THREE.MeshBasicMaterial;
  const material=createMaterial?createMaterial():new RoomMaterial({vertexColors:true,side:THREE.DoubleSide,toneMapped:false});
  if(receivesGreetingLight)scene.add(new THREE.AmbientLight(0xffffff,Math.PI));
  if(material.isMeshLambertMaterial)material.flatShading=true;
  const artworkMeshes=createThreeArtwork();
  const room=createRoomGeometry?new THREE.Mesh(createRoomGeometry(),material):drawRoom?new THREE.Mesh(builder.build(drawRoom,{onTexture(vertices,color,image){scene.add(artworkMeshes.mesh(vertices,image));}}),material):new THREE.Group();
  room.name=`${name}-room`;scene.add(room);
  const extras=createExtras?.({scene,camera,room,builder,material,artwork:artworkMeshes});
  const dropped=new Map(),actors=new Map(),artwork=new Map(),cards=createThreeCharacterCards();
  const actorGeometry=new THREE.PlaneGeometry(1,1),seatedGeometry=new THREE.PlaneGeometry(1,1);
  const seatedUV=seatedGeometry.attributes.uv;
  for(let i=0;i<seatedUV.count;i++)seatedUV.setY(i,1-(1-seatedUV.getY(i))*32/48);
  let disposed=false,cones,flowers;
  function actorMaterial(image){
    let entry=artwork.get(image);
    if(!entry){
      const texture=new THREE.CanvasTexture(image);
      texture.colorSpace=THREE.SRGBColorSpace;texture.magFilter=THREE.NearestFilter;texture.minFilter=THREE.NearestFilter;
      texture.generateMipmaps=false;
      const material=new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide,alphaTest:.5,toneMapped:false});
      entry={texture,material};artwork.set(image,entry);
    }
    return entry.material;
  }
  const greetingLight=createGreetingLight();
  const carriedCones=createThreeCarriedIceCreams(scene);
  function update(frame){
    if(disposed)throw new Error('Interior scene has been disposed.');
    updateInteriorCamera(camera,{position:frame.player,eye:frame.eye,pitch:frame.insideEstate?frame.estatePitch??0:frame.windowView?.pitch??frame.playerSeat?.pitch??0});
    extras?.update?.(frame);
    // Native collectible renderers are created lazily and share templates and
    // instance buffers across matching drops. Natural outdoor objects stay out
    // of the room even though the city chunks also contain parks and rivers.
    for(const chunk of frame.city.chunks.values())for(const item of chunk.droppedItems??[]){
      if(item.room!==frame.itemRoom)continue;
      if(item.item.id==='pine-cone')cones??=createThreePineCones(scene,{natural:false,polygonOffset:false,materialTemplate:material});
      if(item.item.id==='flower')flowers??=createThreeFlowers(scene,{natural:false,polygonOffset:false,materialTemplate:material});
    }
    cones?.beginFrame(frame);flowers?.beginFrame(frame);
    for(const chunk of frame.city.chunks.values()){cones?.draw(chunk,frame.itemRoom);flowers?.draw(chunk,frame.itemRoom);}
    const present=new Set();
    for(const chunk of frame.city.chunks.values())for(const item of chunk.droppedItems??[]){
      if(item.room!==frame.itemRoom)continue;
      if(item.item.id==='pine-cone'||item.item.id==='flower')continue;
      present.add(item);
      if(!dropped.has(item)){
        const nativeBackpack=item.item.id==='backpack';
        const geometry=nativeBackpack?createBackpackGeometry():builder.build(helpers=>drawDroppedObject(item,helpers));
        const mesh=new THREE.Mesh(geometry,material);
        if(nativeBackpack)mesh.position.set(item.x,item.ground??0,-item.z);
        mesh.name=`dropped-${item.item.id}`;dropped.set(item,mesh);scene.add(mesh);
      }
    }
    for(const [item,mesh] of dropped)if(!present.has(item)){
      scene.remove(mesh);mesh.geometry.dispose();dropped.delete(item);
    }
    const guests=[...(actorsFor(frame)??[]),...(extras?.actors?.()??[])],presentActors=new Set();
    if(frame.activeCompanion?.visible&&frame.activeCompanion.room===(name==='hall'?'hotel':name)&&name!=='pub')guests.push(frame.activeCompanion);
    greetingLight.hide();
    carriedCones.beginFrame();
    for(const guest of guests){
      const key=guest.id??guest;presentActors.add(key);
      let mesh=actors.get(key);
      if(!mesh){mesh=new THREE.Mesh(actorGeometry,material);mesh.name=`${name}-guest`;mesh.userData.actorId=typeof key==='string'?key:null;actors.set(key,mesh);scene.add(mesh);}
      const view=guest===frame.activeCompanion&&name!=='pub'?{}:actorView(guest,frame),seated=!!view.seated;
      mesh.layers.set(view.reflectionOnly?1:0);
      const frameIndex=seated?1:Math.floor(guest.walkTime*6)%4;
      const back=view.back??pedestrianShowsBack(guest,frame.player);
      const greetingLit=frame.soundingCharacter===guest||frame.soundingCharacter===key;
      if(imageFor&&!greetingLit){
        // Retain support for callers supplying custom character artwork.
        mesh.geometry=seated?seatedGeometry:actorGeometry;
        mesh.material=actorMaterial(imageFor(guest.type,frameIndex,back,guest.variant));
      }else{
        mesh.geometry=cards.geometry(guest.type,frameIndex,back,guest.variant,seated,greetingLit);
        mesh.material=greetingLit&&guest.type===12?cards.litMaterial:cards.material;
      }
      const height=view.height??(seated?48*.0375:characterHeight(guest.type));
      const pixelSize=height/48,drawnHeight=(seated?32:48)*pixelSize;
      const base=seated?(view.seatBase??.67):(guest.y??0);
      mesh.scale.set(24*pixelSize*characterGirth(guest.type),drawnHeight,1);
      mesh.position.set(guest.x,base+drawnHeight/2,-guest.z);mesh.rotation.y=-frame.player.angle;
      if(greetingLit)greetingLight.show(mesh,seated,guest.type,back);
      if(guest.iceCream||guest.fries)carriedCones.draw({position:{x:guest.x,y:mesh.position.y-drawnHeight/2,z:guest.z},
        height:drawnHeight,width:mesh.scale.x,stage:friesStage(guest.fries)??carriedIceCreamStage(guest.iceCream),
        flavour:guest.fries?.topping??guest.iceCream?.flavour,angle:frame.player.angle,back});
    }
    carriedCones.endFrame();
    for(const [guest,mesh] of actors)if(!presentActors.has(guest)){scene.remove(mesh);actors.delete(guest);}
  }
  function dispose(){
    if(disposed)return;disposed=true;greetingLight.dispose();carriedCones.dispose();
    room.geometry?.dispose();extras?.dispose();cones?.dispose();flowers?.dispose();
    for(const mesh of dropped.values())mesh.geometry.dispose();
    dropped.clear();actors.clear();actorGeometry.dispose();seatedGeometry.dispose();
    for(const {texture,material} of artwork.values()){texture.dispose();material.dispose();}
    artwork.clear();cards.dispose();artworkMeshes.dispose();material.dispose();builder.dispose();scene.clear();
  }
  return {scene,camera,update,dispose,prepare:extras?.prepare?.bind(extras)};
}
