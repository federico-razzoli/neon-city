// SPDX-License-Identifier: AGPL-3.0-only
import {Color,Mesh,OrthographicCamera,Scene,SRGBColorSpace,WebGLRenderTarget} from './vendor/three/three.module.js';

export const estateCards=[['janet','JANET JOYCE'],['jay','JAY JACKSON']].map(([employee,name])=>({
  id:employee+'-card',estateEmployee:employee,name:name+"'S CARD",description:'HOMES 4 ALL'
}));
const images=new Map();
export const estateCardImage=employee=>images.get(employee);

// Photograph the same head and suit the player sees across the desk.
export function captureEstateCard(renderer,model,employee){
  if(images.has(employee))return;
  const size=96,scene=new Scene();
  scene.background=new Color('#acbab7');
  scene.add(new Mesh(model.geometry,model.material));
  const camera=new OrthographicCamera(-.34,.34,.34,-.34,.1,4);
  camera.position.set(employee==='jay'?2:.16,1.29,employee==='jay'?.12:2);
  camera.lookAt(0,1.23,0);
  const target=new WebGLRenderTarget(size,size);
  target.texture.colorSpace=SRGBColorSpace;
  const previous=renderer.getRenderTarget(),pixels=new Uint8Array(size*size*4);
  try{
    renderer.setRenderTarget(target);
    renderer.render(scene,camera);
    renderer.readRenderTargetPixels(target,0,0,size,size,pixels);
  }finally{
    renderer.setRenderTarget(previous);
    target.dispose();
  }
  const card=document.createElement('canvas');
  card.width=360;card.height=164;
  const ctx=card.getContext('2d');
  ctx.fillStyle='#f1eada';ctx.fillRect(0,0,360,164);
  const photo=ctx.createImageData(size,size);
  for(let y=0;y<size;y++){
    const start=(size-1-y)*size*4;
    photo.data.set(pixels.subarray(start,start+size*4),y*size*4);
  }
  ctx.putImageData(photo,16,46);
  ctx.fillStyle='#344e50';ctx.fillRect(0,0,360,32);
  ctx.fillStyle='#f1eada';ctx.font='bold 16px monospace';ctx.fillText('HOMES 4 ALL',16,22);
  ctx.fillStyle='#263e40';ctx.font='bold 24px monospace';
  ctx.fillText(estateCards.find(card=>card.estateEmployee===employee).name.split("'")[0],128,83);
  ctx.fillStyle='#8e948a';
  for(let row=0;row<2;row++){
    let x=129;
    for(const width of (row?[18,27,12,35]:[32,15,24,38,19])){
      ctx.fillRect(x,106+row*11,width,2);x+=width+3;
    }
  }
  images.set(employee,card.toDataURL());
}
