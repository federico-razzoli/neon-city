// SPDX-License-Identifier: AGPL-3.0-only
import {BoxGeometry,Group,Mesh,MeshBasicMaterial} from './vendor/three/three.module.js';

export const residentialFrameWidth=28,residentialFrameHeight=50;
const leafOpening=24;
export const residentialDoorAjar=b=>b.sign==='CAFE'&&b.seed%2===0;

export function residentialEntrance(b){
  // The double door is centred on the corner half of the front facade.
  return {x:b.x+b.w*(b.i===0?.25:.75),z:b.z+b.j*b.d,nz:b.j===0?-1:1,halfWidth:b.w*leafOpening/320};
}

// Door models use the same facade texel coordinates as the opening in the wall.
export function residentialDoorModel(ajar){
  const root=new Group(),geometry=new BoxGeometry(1,1,1),materials=new Map();
  function block(parent,x,y,z,w,h,d,color){
    if(!materials.has(color))materials.set(color,new MeshBasicMaterial({color}));
    const part=new Mesh(geometry,materials.get(color));
    part.scale.set(w,h,d);part.position.set(x,y,z);parent.add(part);
  }
  const half=leafOpening/2,post=(residentialFrameWidth-leafOpening)/2;
  for(const side of [-1,1])block(root,side*(half+post/2),25,0,post,50,1,'#82726d');
  block(root,0,49,0,leafOpening,2,1,'#82726d');
  block(root,0,24,-1.5,leafOpening,48,1,'#191921');
  for(const side of [-1,1]){
    const leaf=new Group();root.add(leaf);
    leaf.position.x=side*11;
    if(ajar&&side===1)leaf.rotation.y=Math.PI/6;
    block(leaf,-side*5,23.5,.2,10,45,.55,'#564048');
    block(leaf,-side*5,29,.54,6,28,.14,'#262c38');
    block(leaf,-side*8.5,11,.83,1,4,.5,'#d3ad75');
  }
  return {root,dispose(){geometry.dispose();for(const material of materials.values())material.dispose();}};
}
