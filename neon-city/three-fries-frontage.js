// SPDX-License-Identifier: AGPL-3.0-only
import {drawFriesDoor} from './fries-door.js';
import * as THREE from './vendor/three/three.module.js';

// X and Y follow the original 80 by 50 storefront artwork. Relief is in
// world units so a deep sill doesn't distort when the building is scaled.
export function createFriesFrontage(flank){
  const door=flank?62.5:64.5;
  const frame='#293d42',chrome='#b6c4bb',cream='#fff1c9';
  const positions=[],colors=[];
  const cube=new THREE.BoxGeometry(1,1,1).toNonIndexed();
  const vertices=cube.attributes.position;
  function panel(color,x,y,w,h,back,front,bottomColor=color){
    const top=new THREE.Color(color),bottom=new THREE.Color(bottomColor);
    for(let i=0;i<vertices.count;i++){
      const u=vertices.getX(i)+.5,v=.5-vertices.getY(i);
      positions.push(x+w*u-door,-y-h*v,vertices.getZ(i)>0?front:back);
      const tint=v?bottom:top;
      colors.push(tint.r,tint.g,tint.b);
    }
  }
  function rim(color,x,y,w,h,inset,back,front){
    panel(color,x,y,w,inset,back,front);
    panel(color,x,y+h-inset,w,inset,back,front);
    panel(color,x,y+inset,inset,h-2*inset,back,front);
    panel(color,x+w-inset,y+inset,inset,h-2*inset,back,front);
  }
  // Fascia, crown trim and enamel pinstripes.
  panel(frame,0,-50,80,18,0,.022);
  panel('#56272c',0,-49,80,16,.022,.068);
  panel('#903528',1,-48,78,13,.068,.08);
  panel(chrome,0,-50,80,1,.022,.095);
  panel('#f1c781',0,-34.6,80,.6,.068,.093);
  for(let i=0;i<3;i++){
    const length=10-i*2;
    for(const x of [3,77-length])panel('#f5b774',x,-44+i*2,length,.75,.08,.084);
  }

  // Window reveals surround the recessed kitchen display.
  rim(chrome,3,-31,48,23,1,.002,.13);
  rim(frame,4,-30,46,21,1,.002,.108);
  panel('#ffe7a6',5,-29,44,18,.001,.012,'#ae7f57');
  for(let y=-26;y<-15;y+=3)panel('#cbac80',5,y,44,.25,.012,.017);
  for(let x=9;x<49;x+=5)panel('#cbac80',x,-29,.25,14,.017,.02);
  panel('#697273',7,-28,31,2,.021,.064);
  panel('#a8aca0',9,-26,27,1,.021,.061);
  panel('#fff4bd',10,-25,25,.7,.021,.059);
  for(let i=0;i<4;i++){
    const x=8+i*7;
    panel('#665d50',x,-17,6,3,.021,.075);
    panel('#efb04e',x+.6,-16.5,4.8,1,.075,.081);
    panel('#4a4742',x+4.8,-20,.7,3.5,.06,.087);
  }
  for(const [i,color] of ['#ae4433','#f2dbae','#bc842f','#654138'].entries()){
    panel(color,39+i*2,-18,1.4,4,.025,.065);
    panel(cream,39.4+i*2,-19,.6,1,.036,.057);
  }
  panel('#f4dec2',5,-14,44,1,.021,.098);
  panel('#536466',5,-13,44,3,.021,.088);
  panel(frame,26,-30,1,21,.108,.124);
  panel(chrome,2,-8,50,1.4,.001,.18);

  drawFriesDoor((color,x,y,w,h,back,front)=>panel(color,door+x,y,w,h,back,front));

  cube.dispose();
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  const model=new THREE.Group();
  model.add(new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false})));

  const canvas=document.createElement('canvas');
  canvas.width=320;canvas.height=72;
  const g=canvas.getContext('2d');
  g.scale(4,4);g.translate(0,50);
  g.font='italic 900 16px sans-serif';g.textAlign='center';
  g.fillStyle='#52232a';g.fillText('FRIES',40.6,-35.5);
  g.fillStyle=cream;g.fillText('FRIES',40,-36.4);
  const texture=new THREE.CanvasTexture(canvas);
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.magFilter=texture.minFilter=THREE.NearestFilter;texture.generateMipmaps=false;
  const lettering=new THREE.Mesh(new THREE.PlaneGeometry(80,18),
    new THREE.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,toneMapped:false}));
  lettering.position.set(40-door,41,.087);
  model.add(lettering);
  return model;
}
