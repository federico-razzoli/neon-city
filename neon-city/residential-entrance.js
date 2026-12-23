// SPDX-License-Identifier: AGPL-3.0-only
import {CanvasTexture,DoubleSide,Mesh,MeshBasicMaterial,NearestFilter,PlaneGeometry,SRGBColorSpace} from './vendor/three/three.module.js';

export const residentialFrameWidth=28,residentialFrameHeight=50;
const leafOpening=24;
export const residentialDoorPixelHeight=1/9;
export const residentialDoorPixelWidth=b=>b.w/160;
// Debug: open every existing residential entrance. Turn off to open the
// even-seeded half. Only the split storefront layout contains a door slot.
const debugOpenAllResidentialDoors=true;
export const residentialDoorAjar=b=>b.sign==='CAFE'&&(debugOpenAllResidentialDoors||b.seed%2===0);

export function residentialEntrance(b){
  // The double door is centred on the corner half of the front facade.
  return {x:b.x+b.w*(b.i===0?.25:.75),z:b.z+b.j*b.d,nz:b.j===0?-1:1,halfWidth:residentialDoorPixelWidth(b)*leafOpening/2};
}

// Both scenes use this opaque drawing.
let entranceArtwork;
function drawEntrance(){
  const canvas=document.createElement('canvas');
  const resolution=8;
  canvas.width=residentialFrameWidth*resolution;canvas.height=residentialFrameHeight*resolution;
  const ctx=canvas.getContext('2d');
  ctx.scale(resolution,resolution);
  ctx.fillStyle='#82726d';ctx.fillRect(0,0,28,50);
  ctx.fillStyle='#191921';ctx.fillRect(2,2,24,48);
  ctx.fillStyle='#564048';ctx.fillRect(3,4,10,45);
  ctx.fillStyle='#262c38';ctx.fillRect(5,7,6,28);
  ctx.fillStyle='#d3ad75';ctx.fillRect(11,37,1,4);

  // The old hinges were 22 texels apart with two 10-texel leaves.
  const originalGap=22-10-10*Math.cos(Math.PI/6);
  const gap=originalGap/2;
  const hinge=24,freeEdge=13+gap;
  function leafPanel(near,far,top,bottom,color){
    function point(distance,y){
      const t=distance/10;
      // Recede toward the centre of the view along the free edge.
      const scale=1/(1+t*gap/28);
      return [hinge+(freeEdge-hinge)*t*scale*(1+gap/28),26.5+(y-26.5)*scale];
    }
    ctx.fillStyle=color;
    ctx.beginPath();
    ctx.moveTo(...point(near,top));ctx.lineTo(...point(far,top));
    ctx.lineTo(...point(far,bottom));ctx.lineTo(...point(near,bottom));
    ctx.closePath();ctx.fill();
  }
  leafPanel(0,10,4,49,'#564048');
  leafPanel(2,8,7,35,'#262c38');
  leafPanel(8,9,37,41,'#d3ad75');
  return canvas;
}

export function residentialDoorArtwork(){
  return entranceArtwork??=drawEntrance();
}

export function residentialDoorModel(mirrored=false){
  const texture=new CanvasTexture(residentialDoorArtwork());
  if(mirrored){
    texture.repeat.x=-1;
    texture.offset.x=1;
  }
  texture.colorSpace=SRGBColorSpace;
  texture.magFilter=texture.minFilter=NearestFilter;
  texture.generateMipmaps=false;
  const geometry=new PlaneGeometry(residentialFrameWidth,residentialFrameHeight);
  geometry.translate(0,residentialFrameHeight/2,0);
  const material=new MeshBasicMaterial({map:texture,side:DoubleSide,toneMapped:false});
  const root=new Mesh(geometry,material);
  return {root,dispose(){geometry.dispose();texture.dispose();material.dispose();}};
}
