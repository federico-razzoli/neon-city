// SPDX-License-Identifier: AGPL-3.0-only
import * as THREE from './vendor/three/three.module.js';

export function createDialogueHeart(){
  const shape=new THREE.Shape();
  shape.moveTo(0,-.30);
  shape.bezierCurveTo(-.10,-.18,-.35,-.02,-.35,.14);
  shape.bezierCurveTo(-.35,.33,-.10,.36,0,.19);
  shape.bezierCurveTo(.10,.36,.35,.33,.35,.14);
  shape.bezierCurveTo(.35,-.02,.10,-.18,0,-.30);
  const heart=new THREE.Mesh(new THREE.ShapeGeometry(shape),new THREE.MeshBasicMaterial({color:0xff3868,depthTest:false,depthWrite:false}));
  heart.name='bench-dialogue-heart';
  return heart;
}

export function animateDialogueHeart(heart,elapsed){
  const progress=Math.min(1,elapsed/.8);
  heart.scale.setScalar(.12+.88*progress*(2-progress));
}
