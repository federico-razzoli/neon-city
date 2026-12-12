// SPDX-License-Identifier: AGPL-3.0-only
import {Color,CylinderGeometry,Vector3} from './vendor/three/three.module.js';
import {parkFacetColor} from './parks.js';

// Append to the existing park model, with the first facet starting on +X.
// The palette uses gameplay normals, whose Z is reflected in Three.js.
export function appendParkCylinder(positions,colors,y0,r0,y1,r1,sides,palette,{top=true,bottom=true}={}){
  const shape=new CylinderGeometry(r1,r0,y1-y0,sides,1,false,Math.PI/2);
  const vertices=shape.attributes.position,index=shape.index,middle=(y0+y1)/2;
  const a=new Vector3(),b=new Vector3(),c=new Vector3(),normal=new Vector3(),edge=new Vector3(),color=new Color();
  for(const group of shape.groups){
    if(group.materialIndex===1&&!top||group.materialIndex===2&&!bottom)continue;
    for(let i=group.start;i<group.start+group.count;i+=3){
      a.fromBufferAttribute(vertices,index.getX(i));
      b.fromBufferAttribute(vertices,index.getX(i+1));
      c.fromBufferAttribute(vertices,index.getX(i+2));
      if(group.materialIndex===0){
        normal.subVectors(b,a).cross(edge.subVectors(c,a)).normalize();
        normal.z=-normal.z;
        color.set(parkFacetColor(normal,palette));
      }else color.set(group.materialIndex===1?palette.at(-1):palette[0]);
      for(const point of [a,b,c]){
        positions.push(point.x,point.y+middle,point.z);
        colors.push(color.r,color.g,color.b);
      }
    }
  }
  shape.dispose();
}
