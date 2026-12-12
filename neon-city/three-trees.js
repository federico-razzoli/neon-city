// SPDX-License-Identifier: AGPL-3.0-only
import * as THREE from './vendor/three/three.module.js';
import {TREE_COLORS} from './tree-geometry.js';

import {appendParkCylinder} from './three-park-cylinders.js';

// One six-sided trunk and five eight-sided tiers share a single instanced mesh.
export function createThreeTrees(scene,{boundsVisible}={}){
  const positions=[],colors=[],bark=TREE_COLORS.slice(0,4),needles=TREE_COLORS.slice(4);
  appendParkCylinder(positions,colors,0,.45,3,.3,6,bark,{top:false});
  for(const [base,radius,tip,tipRadius] of [
    [3,3.6,6.6,1.5],[6.6,3,10,1.2],[10,2.4,13.2,.9],[13.2,1.8,16,.6],[16,1.15,18,0]
  ])appendParkCylinder(positions,colors,base,radius,tip,tipRadius,8,needles);
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.computeBoundingBox();geometry.computeBoundingSphere();
  const material=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false});
  const parks=new Map(),matrix=new THREE.Matrix4();
  function release(mesh){scene.remove(mesh);mesh.dispose();}
  return {
    beginFrame(frame){
      const loaded=new Set([...frame.city.chunks.values()].map(chunk=>chunk.park).filter(Boolean));
      for(const [park,mesh] of parks){
        if(!loaded.has(park)){release(mesh);parks.delete(park);}else mesh.visible=false;
      }
    },
    draw(chunk){
      const park=chunk.park;if(!park?.trees.length)return;
      let mesh=parks.get(park);
      if(!mesh){
        mesh=new THREE.InstancedMesh(geometry,material,park.trees.length);mesh.name=`park-trees:${chunk.x},${chunk.z}`;
        park.trees.forEach((tree,i)=>{
          matrix.makeScale(tree.scale,tree.scale,tree.scale);matrix.setPosition(tree.x,0,-tree.z);mesh.setMatrixAt(i,matrix);
        });
        mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingBox();mesh.computeBoundingSphere();
        parks.set(park,mesh);scene.add(mesh);
      }
      const box=mesh.boundingBox;
      mesh.visible=!boundsVisible||boundsVisible(box.min.x,box.min.y,-box.max.z,box.max.x,box.max.y,-box.min.z);
    },
    dispose(){for(const mesh of parks.values())release(mesh);parks.clear();geometry.dispose();material.dispose();}
  };
}
