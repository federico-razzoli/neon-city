// SPDX-License-Identifier: AGPL-3.0-only
import * as THREE from './vendor/three/three.module.js';
import {doorwayTarget} from './three-floor-targets.js';

export const signOffset=.46,signWidth=.57;
const closedCafes=new Set();
const locationKey=venue=>venue.x+','+venue.z;
export const cafeSignClosed=venue=>closedCafes.has(locationKey(venue));

export const reopenCafeSign=venue=>closedCafes.delete(locationKey(venue));

export function turnCafeSign(player,venue,door){
  // Resolve the sign before the exit, using the doorway's interaction reach.
  if(!doorwayTarget(player,{x:door.x-signOffset,z:door.z},signWidth/2))return false;
  const key=locationKey(venue);
  if(!closedCafes.delete(key))closedCafes.add(key);
  return true;
}

export function createCafeSignModel(){
  const materials=['OPEN','CLOSED'].map((label,index)=>{
    const canvas=document.createElement('canvas');
    canvas.width=384;canvas.height=224;
    const ctx=canvas.getContext('2d');
    ctx.strokeStyle='#d6bb88';ctx.lineWidth=6;
    ctx.beginPath();ctx.moveTo(38,83);ctx.lineTo(192,5);ctx.lineTo(346,83);ctx.stroke();
    ctx.fillStyle='#ead7ad';ctx.fillRect(0,80,384,144);
    ctx.fillStyle=index?'#793c37':'#25483f';ctx.fillRect(7,87,370,130);
    ctx.fillStyle='#fff2d7';ctx.font='bold 84px sans-serif';
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,192,156);
    const map=new THREE.CanvasTexture(canvas);
    map.colorSpace=THREE.SRGBColorSpace;
    return new THREE.MeshBasicMaterial({map,alphaTest:.5,toneMapped:false});
  });
  const geometry=new THREE.PlaneGeometry(signWidth,signWidth*224/384);
  return {geometry,materials,dispose(){
    geometry.dispose();
    for(const material of materials){material.map.dispose();material.dispose();}
  }};
}
