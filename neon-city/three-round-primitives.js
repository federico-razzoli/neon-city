// SPDX-License-Identifier: AGPL-3.0-only
import {CylinderGeometry,LatheGeometry,Matrix4,Vector2,Vector3} from './vendor/three/three.module.js';

// Append each transformed primitive to the caller's existing vertex batch.
export function withRoundPrimitives(draw){
  return (helpers,...args)=>{
    const {primitive}=helpers,transform=new Matrix4();
    const shaft=new CylinderGeometry(1,1,1,8,1,true),cylinders=new Map();
    function cylinder(x,y,z,r,h,color,top=color,rTop=r){
      const ratio=rTop/r;
      if(!cylinders.has(ratio))cylinders.set(ratio,new CylinderGeometry(ratio,1,1,16));
      primitive(cylinders.get(ratio),transform.makeScale(r,h,r).setPosition(x,y+h/2,z),color,top);
    }
    function lathe(profile,color){
      const shape=new LatheGeometry(profile.map(([r,y])=>new Vector2(r,y)),16);
      primitive(shape,transform.identity(),color);
      shape.dispose();
    }
    function rod(a,b,r,color){
      const start=new Vector3(a.x,a.y,a.z),axis=new Vector3(b.x,b.y,b.z).sub(start);
      const length=axis.length();
      if(!length)return;
      axis.divideScalar(length);
      const radial=new Vector3(-axis.z,0,axis.x);
      if(radial.lengthSq()===0)radial.set(1,0,0);
      radial.normalize();
      const tangent=new Vector3().crossVectors(axis,radial);
      transform.makeBasis(tangent,axis,radial).scale(new Vector3(r,length,r));
      transform.setPosition(start.addScaledVector(axis,length/2));
      primitive(shaft,transform,color);
    }
    try{
      return draw({...helpers,cylinder,lathe,rod},...args);
    }finally{
      shaft.dispose();
      for(const shape of cylinders.values())shape.dispose();
    }
  };
}
