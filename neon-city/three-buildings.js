// SPDX-License-Identifier: AGPL-3.0-only
import * as THREE from './vendor/three/three.module.js';
import {drawEstateFrontage} from './three-estate-frontage.js';
import {createFriesFrontage} from './three-fries-frontage.js';
import {createInteriorGeometryBuilder} from './three-interior-scene.js';
import {drawResidentialStreetHut,residentialParapetHeight} from './residential-hall.js';
import {buildingTemplate} from './building-geometry.js';

import {cafeAwningDepth} from './cafe.js';

import {createCafeSignModel,cafeSignClosed,signOffset} from './cafe-door-sign.js';
import {frontageDoorCenter,frontageVenue,frontageEntrance} from './takeaway-frontage.js';
import {cafeEntrance} from './cafe-interior.js';

// Double-sided projecting carton sign, readable along either pavement approach.
function createFriesSign(){
  const positions=[],colors=[];
  function plate(points,thickness,face,edge){
    const shape=new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,y)));
    const source=new THREE.ExtrudeGeometry(shape,{depth:thickness,bevelEnabled:false});
    const vertices=source.attributes.position;
    for(const group of source.groups){
      const tint=new THREE.Color(group.materialIndex===0?face:edge);
      for(let i=group.start;i<group.start+group.count;i++){
        positions.push(vertices.getX(i),vertices.getY(i),vertices.getZ(i)-thickness/2);
        colors.push(tint.r,tint.g,tint.b);
      }
    }
    source.dispose();
  }
  plate([[0,.34],[.62,.34],[.62,.42],[0,.42]],.08,'#707d7b','#39474a');
  for(const [x,tip,lean] of [[.42,.83,-.12],[.56,1.02,-.07],[.71,.94,.02],[.85,1.08,.07],[.99,.85,.14]])
    plate([[x,.37],[x+.11,.37],[x+.11+lean,tip],[x+lean,tip]],.09,'#ffd26e','#bf7b37');
  plate([[.29,.66],[.5,.56],[.85,.53],[1.21,.66],[1.06,-.08],[.43,-.08]],.15,'#be4433','#742e2f');
  plate([[.4,.31],[1.12,.31],[1.1,.23],[.42,.23]],.158,'#ffebbc','#eeb380');
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  return new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({vertexColors:true}));
}

function createCafeAwning(){
  const canvas=document.createElement('canvas');
  canvas.width=10;canvas.height=1;
  const ctx=canvas.getContext('2d');
  for(let i=0;i<10;i++){
    ctx.fillStyle=i%2?'#e6c999':'#98514c';
    ctx.fillRect(i,0,1,1);
  }
  const texture=new THREE.CanvasTexture(canvas);
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.magFilter=THREE.NearestFilter;
  const fabric=new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide,toneMapped:false});
  const drop=33/9-3.36,hemHeight=.21;
  const canopy=new THREE.Mesh(new THREE.PlaneGeometry(1,Math.hypot(cafeAwningDepth,drop)),fabric);
  canopy.rotation.x=-Math.atan2(cafeAwningDepth,drop);
  canopy.position.set(0,-drop/2,cafeAwningDepth/2);
  const hemFabric=fabric.clone();
  hemFabric.color.set('#cbb7af');
  const hem=new THREE.Mesh(new THREE.PlaneGeometry(1,hemHeight),hemFabric);
  hem.position.set(0,-drop-hemHeight/2,cafeAwningDepth);
  const model=new THREE.Group();
  model.name='cafe-awning';
  model.add(canopy,hem);
  return model;
}

// Each 26-pixel band contains one row of windows. Moving down a band
// advances the original lighting seed by 8 modulo both 11 and 3.
function createWindowAtlas(){
  const canvas=document.createElement('canvas');
  canvas.width=160;canvas.height=26*33;
  const ctx=canvas.getContext('2d');
  for(let seed=0;seed<33;seed++){
    const y=26*seed;
    for(let x=9;x<155;x+=25){
      const lit=(x*17+8*13+seed)%11>4;
      ctx.fillStyle=lit?((x+8+seed)%3?'#777086':'#b2968b'):'#14172a';
      ctx.fillRect(x,y,12,15);
      ctx.fillStyle='#252238';ctx.fillRect(x+5,y,2,15);ctx.fillRect(x,y+7,12,2);
    }
  }
  const atlas=new THREE.CanvasTexture(canvas);
  atlas.colorSpace=THREE.SRGBColorSpace;
  atlas.magFilter=atlas.minFilter=THREE.NearestFilter;atlas.generateMipmaps=false;
  return atlas;
}

// Return the bottom texel of the row crossed by the adjoining roof or its parapet.
function coveredWindowRow(b,side,roof){
  if(!roof||b.h<=roof.h)return -100;
  const sharedEdge=side<2
    ? (side===0?b.z===roof.z+roof.d:b.z+b.d===roof.z)&&b.x<roof.x+roof.w&&roof.x<b.x+b.w
    : (side===2?b.x===roof.x+roof.w:b.x+b.w===roof.x)&&b.z<roof.z+roof.d&&roof.z<b.z+b.d;
  if(!sharedEdge)return -100;
  const first=(b.sign==='CAFE'?50:65)+11;
  const edge=(roof.h+residentialParapetHeight)*9;
  const bottom=first+26*Math.floor((edge-first)/26);
  return bottom>=first&&bottom<edge&&bottom+15>roof.h*9?bottom:-100;
}

function wallMaterial(texture,atlas,building,row){
  const material=new THREE.MeshBasicMaterial({map:texture,toneMapped:false});
  material.onBeforeCompile=shader=>{
    shader.uniforms.coveredRow=row;
    shader.uniforms.windowAtlas={value:atlas};
    shader.uniforms.wallColour={value:new THREE.Color(building.color)};
    shader.uniforms.wallLayout={value:new THREE.Vector3(building.h*9,texture.image.height*160/texture.image.width,building.seed%33)};
    shader.fragmentShader=`uniform sampler2D windowAtlas;
      uniform float coveredRow;
      uniform vec3 wallColour;
      uniform vec3 wallLayout;
      `+shader.fragmentShader.replace('#include <map_fragment>',`
      float fromBottom = vMapUv.y * wallLayout.x;
      float column = floor(vMapUv.x * 160.0);
      bool covered = fromBottom > coveredRow && fromBottom <= coveredRow + 15.0;
      // Baked hotel storefronts also contain windows beside the vertical sign.
      bool bakedWindow = column >= 9.0 && mod(column - 9.0, 25.0) < 12.0
        && (wallLayout.y < 144.0 || column < 132.0 || coveredRow >= 137.0);
      if (covered && (fromBottom >= wallLayout.y || bakedWindow)) {
        diffuseColor.rgb *= wallColour;
      } else if (fromBottom < wallLayout.y) {
        diffuseColor *= texture2D(map, vec2(vMapUv.x, fromBottom / wallLayout.y));
      } else {
        float y = floor(wallLayout.x - fromBottom - 5.5);
        float band = mod(wallLayout.z + 8.0 * floor(y / 26.0), 33.0);
        float atlasY = band * 26.0 + mod(y, 26.0) + 0.5;
        vec4 pane = texture2D(windowAtlas, vec2(vMapUv.x, 1.0 - atlasY / 858.0));
        diffuseColor.rgb *= mix(wallColour, pane.rgb, pane.a);
      }`);
  };
  return material;
}

// Centered on the lot so each shared roof can face any of the four streets.
function drawRoof({box},kind,w,d,wallColor){
  const edge='#38364b',cap='#625d72',shade='#262639';
  for(const z of [-d/2,d/2-.2])box(-w/2,0,z,w,.38,.2,edge,cap,shade);
  for(const x of [-w/2,w/2-.2])box(x,0,-d/2+.2,.2,.38,d-.4,shade,cap,edge);

  if(kind===4){
    drawResidentialStreetHut(box,wallColor);
  }else if(kind===0){
    // Ventilation cabinet with a recessed grille.
    box(-5,0,2,2.4,.18,1.6,shade);
    box(-4.9,.18,2.1,2.2,.85,1.4,'#49495c','#727084',edge);
    box(-4.72,1.03,2.28,1.84,.025,1.04,shade);
    for(let i=0;i<7;i++)box(-4.62+i*.25,1.055,2.3,.07,.04,1,'#646779');
  }else if(kind===1){
    // Aerial on a weighted foot.
    box(3,0,-4,.9,.28,.9,edge,cap,shade);
    box(3.41,.28,-3.59,.08,2.52,.08,'#888397');
    for(let i=0;i<3;i++){
      const span=1.8-i*.35;
      box(3.45-span/2,1.85+i*.4,-3.58,span,.06,.06,'#9891a5');
    }
  }else if(kind===2){
    // Raised access hatch with a lipped cover and pull handle.
    box(-3,0,-5,1.5,.24,2,shade);
    box(-3.06,.24,-5.06,1.62,.1,2.12,edge,cap);
    for(const x of [-2.48,-2.08])box(x,.34,-3.3,.06,.1,.06,shade);
    box(-2.48,.44,-3.3,.46,.05,.06,shade);
  }
}

// Artwork differs by building, while all wall sides share four unit meshes.
// The GPU handles projection and back-face culling; transforms and vertex/UV
// buffers are retained until the building unloads or the street scene closes.
export function createThreeBuildings(scene,{boundsVisible}={}){
  const roofBuilder=createInteriorGeometryBuilder(),roofs=new Map();
  const roofMaterial=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,toneMapped:false});
  const estateFrontages=new Map();
  const friesFrontages=new Map();
  const models=new Map(),buildings=new Map();let atlas=null,awningModel=null,friesSign=null,signModel=null,disposed=false;
  // Which sides face the viewer; overwritten by each draw call and read only within it.
  let roofBuilding=null;
  const visible=[false,false,false,false];
  function geometry(side){
    if(models.has(side))return models.get(side);
    const source=buildingTemplate(),positions=[],uvs=[];
    const normal=[new THREE.Vector3(0,0,1),new THREE.Vector3(0,0,-1),new THREE.Vector3(-1,0,0),new THREE.Vector3(1,0,0)][side];
    for(let panel=0;panel<8;panel++){
      const points=Array.from({length:4},(_,i)=>{const k=((side*8+panel)*4+i)*5;return new THREE.Vector3(source[k],source[k+1],-source[k+2]);});
      for(let i=1;i<3;i++){
        const indices=[0,i,i+1];
        if(new THREE.Vector3().subVectors(points[i],points[0]).cross(new THREE.Vector3().subVectors(points[i+1],points[0])).dot(normal)<0)[indices[1],indices[2]]=[indices[2],indices[1]];
        for(const index of indices){const p=points[index],k=((side*8+panel)*4+index)*5;positions.push(p.x,p.y,p.z);uvs.push(source[k+3]/160,1-source[k+4]);}
      }
    }
    const result=new THREE.BufferGeometry();result.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));result.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
    result.computeBoundingSphere();models.set(side,result);return result;
  }
  function release(entry){scene.remove(entry.group);for(const {texture,material} of entry.artwork.values()){texture.dispose();material.dispose();}}
  return {
    beginFrame(frame){
      roofBuilding=frame.roofBuilding;
      // Previous version, which allocated two arrays and a callback every frame:
      // const loaded=new Set([...frame.city.chunks.values()].flatMap(chunk=>chunk.buildings??[]));
      const loaded=new Set();
      for(const chunk of frame.city.chunks.values())for(const building of chunk.buildings??[])loaded.add(building);
      // Previous version, which created a [building,entry] pair for every entry every frame:
      // for(const [building,entry] of buildings){if(!loaded.has(building)){release(entry);buildings.delete(building);}else entry.group.visible=false;}
      buildings.forEach((entry,building)=>{if(!loaded.has(building)){release(entry);buildings.delete(building);}else entry.group.visible=false;});
    },
    draw(building,imageFor,viewer){
      const {x,z,w,d,h}=building;
      // Redundant: world-scene.js already applies the same bounds check before calling draw.
      // if(boundsVisible&&!boundsVisible(x,0,z,x+w,h,z+d))return;
      let entry=buildings.get(building);
      if(!entry){
        const group=new THREE.Group();group.name=`building:${x},${z}`;group.matrixAutoUpdate=false;scene.add(group);
        // Half the roofs have only a parapet. Reuse geometry across lots.
        const kind=building.sign==='CAFE'?4:Math.min(building.seed%6,3);
        const wallColor=kind===4?building.color:'',key=`${w}:${d}:${kind}:${wallColor}`;
        if(!roofs.has(key))roofs.set(key,roofBuilder.build(parts=>drawRoof(parts,kind,w,d,wallColor)));
        const roof=new THREE.Mesh(roofs.get(key),roofMaterial);
        roof.position.set(.5,1,-.5);
        roof.scale.set(1/w,1/h,1/d);
        if(w===d&&kind!==4)roof.rotation.y=Math.floor(building.seed/6)%4*Math.PI/2;
        group.add(roof);
        let sign=null,estateFrontage=null,estateSide;
        if(building.sign==='CAFE'&&(frontageVenue(building,false)==='CAFE'||frontageVenue(building,true)==='CAFE')){
          signModel??=createCafeSignModel();
          const door=cafeEntrance(building);
          sign=new THREE.Mesh(signModel.geometry,signModel.materials[0]);
          sign.position.set((door.x-x+door.nz*signOffset+door.nx*.025)/w,1.84/h,(z-door.z+door.nx*signOffset-door.nz*.025)/d);
          sign.scale.set(1/w,1/h,1/d);
          sign.rotation.y=Math.atan2(door.nx,-door.nz);
          group.add(sign);
          awningModel??=createCafeAwning();
          const awning=awningModel.clone();
          // The building group scales unit walls to the lot dimensions.
          awning.position.set(door.nx?building.i:(building.i===0?.75:.25),33/9/h,door.nx?(building.j===0?-.75:-.25):-building.j);
          awning.scale.set(.5,1/h,1/(door.nx?w:d));
          awning.rotation.y=sign.rotation.y;
          group.add(awning);
        }
        if(building.sign==='CAFE'){
          const estateFlank=frontageVenue(building,true)==='HOMES 4 ALL';
          if(estateFlank||frontageVenue(building,false)==='HOMES 4 ALL'){
            const door=frontageEntrance(building,estateFlank);
            const span=estateFlank?d:w;
            if(!estateFrontages.has(span))estateFrontages.set(span,roofBuilder.build(parts=>drawEstateFrontage(parts,span/2)));
            const frontage=new THREE.Mesh(estateFrontages.get(span),roofMaterial);
            estateFrontage=frontage;
            estateSide=estateFlank?2+building.i:building.j;
            frontage.position.set((door.x-x)/w,0,(z-door.z)/d);
            frontage.rotation.y=Math.atan2(door.nx,-door.nz);
            frontage.scale.set(1/span,1/h,1/(estateFlank?w:d));
            group.add(frontage);
          }
          const flank=frontageVenue(building,true)==='FRIES';
          if(flank||frontageVenue(building,false)==='FRIES'){
            const door=frontageEntrance(building,flank);
            const doorCenter=frontageDoorCenter(building,flank);
            if(!friesFrontages.has(flank))friesFrontages.set(flank,createFriesFrontage(doorCenter));
            const frontage=friesFrontages.get(flank).clone();
            frontage.position.set((door.x-x)/w,0,(z-door.z)/d);
            frontage.rotation.y=Math.atan2(door.nx,-door.nz);
            frontage.scale.set(1/160,1/(9*h),1/(flank?w:d));
            group.add(frontage);
            friesSign??=createFriesSign();
            const blade=friesSign.clone();
            // Mount two artwork pixels inside the left edge of the fascia.
            const offset=(2-doorCenter)/160;
            blade.position.copy(frontage.position);
            blade.position.x-=door.nz*offset;
            blade.position.z-=door.nx*offset;
            blade.position.y=3.65/h;
            blade.rotation.y=Math.atan2(door.nz,door.nx);
            blade.scale.set(1/(flank?w:d),1/h,1/(flank?d:w));
            group.add(blade);
          }
        }
        entry={group,sign,estateFrontage,estateSide,walls:new Map(),artwork:new Map(),transform:null};buildings.set(building,entry);
      }
      // Previous version, which allocated an array and a callback every frame:
      // const transform=[x,z,w,d,h];
      // if(!entry.transform||transform.some((value,i)=>value!==entry.transform[i])){
      //   entry.group.position.set(x,0,-z);entry.group.scale.set(w,h,d);entry.group.updateMatrix();entry.transform=transform;
      // }
      const placed=entry.transform;
      if(!placed||placed.x!==x||placed.z!==z||placed.w!==w||placed.d!==d||placed.h!==h){
        entry.group.position.set(x,0,-z);entry.group.scale.set(w,h,d);entry.group.updateMatrix();entry.transform={x,z,w,d,h};
      }
      if(entry.sign)entry.sign.material=signModel.materials[Number(cafeSignClosed(building))];
      entry.group.visible=true;
      // Keep side-level visibility checks to avoid empty draw calls and lazy
      // artwork requests. Individual panels stay on the GPU for face culling.
      // Previous version, which allocated a new array every frame:
      // const visible=[viewer.z<z,viewer.z>z+d,viewer.x<x,viewer.x>x+w];
      visible[0]=viewer.z<z;visible[1]=viewer.z>z+d;visible[2]=viewer.x<x;visible[3]=viewer.x>x+w;
      if(entry.estateFrontage)entry.estateFrontage.visible=visible[entry.estateSide];
      for(const [side,mesh] of entry.walls)mesh.visible=visible[side];
      for(let side=0;side<4;side++)if(visible[side]){
        const image=imageFor(side);let artwork=entry.artwork.get(image);
        if(!artwork){
          const texture=new THREE.CanvasTexture(image);texture.colorSpace=THREE.SRGBColorSpace;texture.magFilter=THREE.NearestFilter;texture.minFilter=THREE.NearestFilter;texture.generateMipmaps=false;
          atlas??=createWindowAtlas();
          const row={value:-100};
          const material=wallMaterial(texture,atlas,building,row);
          artwork={texture,material,row};entry.artwork.set(image,artwork);
        }
        artwork.row.value=coveredWindowRow(building,side,roofBuilding);
        let mesh=entry.walls.get(side);
        if(!mesh){mesh=new THREE.Mesh(geometry(side),artwork.material);mesh.name=`building-wall:${side}`;mesh.matrixAutoUpdate=false;entry.walls.set(side,mesh);entry.group.add(mesh);}
        mesh.material=artwork.material;mesh.visible=true;
      }
    },
    dispose(){
      if(disposed)return;disposed=true;
      for(const geometry of roofs.values())geometry.dispose();
      roofs.clear();roofBuilder.dispose();roofMaterial.dispose();
      signModel?.dispose();
      for(const frontage of friesFrontages.values())for(const mesh of frontage.children){
        mesh.geometry.dispose();mesh.material.map?.dispose();mesh.material.dispose();
      }
      friesFrontages.clear();
      for(const geometry of estateFrontages.values())geometry.dispose();
      estateFrontages.clear();
      friesSign?.geometry.dispose();friesSign?.material.dispose();
      if(awningModel){
        awningModel.children[0].material.map.dispose();
        for(const mesh of awningModel.children){mesh.geometry.dispose();mesh.material.dispose();}
      }
      for(const entry of buildings.values())release(entry);buildings.clear();for(const model of models.values())model.dispose();models.clear();atlas?.dispose();
    }
  };
}
