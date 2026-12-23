// SPDX-License-Identifier: AGPL-3.0-only
import * as THREE from './vendor/three/three.module.js';
import {Reflector} from './vendor/three/Reflector.js';
import {playerSilhouetteContours} from './lavatory.js?v=staff-room-1';

export function createRoomMirror(width,height){
  const mirror=new Reflector(new THREE.PlaneGeometry(width,height),{textureWidth:640,textureHeight:360,multisample:0,clipBias:0,color:0x7f7f7f});
  const texture=mirror.getRenderTarget().texture;
  texture.magFilter=texture.minFilter=THREE.NearestFilter;
  return mirror;
}

export function createMirrorPlayer(scene){
  const silhouette=new THREE.Group();
  const silhouetteMaterial=new THREE.MeshBasicMaterial({color:'#0b0b10',toneMapped:false});
  const legs=[[[.025,.95],[.17,.95],[.16,0],[.035,0]],[[-.17,.95],[-.025,.95],[-.035,0],[-.16,0]]];
  for(const [i,points] of [...playerSilhouetteContours(),...legs].entries()){
    const shape=new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,y)));
    const depth=i===0?.20:.16;
    const geometry=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false,steps:1});geometry.translate(0,0,-depth/2);
    const mesh=new THREE.Mesh(geometry,silhouetteMaterial);mesh.layers.set(1);silhouette.add(mesh);
  }
  scene.add(silhouette);
  return {
    update(frame){
      silhouette.position.set(frame.player.x,frame.eye-1.65,-frame.player.z);
      silhouette.rotation.y=-frame.player.angle;
    },
    dispose(){
      scene.remove(silhouette);
      for(const mesh of silhouette.children)mesh.geometry.dispose();
      silhouetteMaterial.dispose();
    }
  };
}
