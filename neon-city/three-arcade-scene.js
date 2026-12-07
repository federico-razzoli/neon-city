// SPDX-License-Identifier: AGPL-3.0-only
import {CircleGeometry,CylinderGeometry,Matrix4,PlaneGeometry,RingGeometry,Shape,ShapeGeometry,Vector2,Vector3} from './vendor/three/three.module.js';
import {createThreeInteriorScene} from './three-interior-scene.js';
import {drawArcadeInterior} from './arcade-interior.js?v=bricks-2';

function drawRoom(helpers){
  const {primitive}=helpers,transform=new Matrix4();
  const plane=new PlaneGeometry(),disc=new CircleGeometry(1,40);
  const ring=new RingGeometry(.75,.98,20,1,Math.PI,Math.PI);
  const shaft=new CylinderGeometry(1,1,1,8,1,true),cylinders=new Map();
  function place(shape,x,y,z,w,h,d,color,top=color){
    primitive(shape,transform.makeScale(w,h,d).setPosition(x,y,z),color,top);
  }
  function cylinder(x,y,z,r,h,color,top=color,rTop=r){
    const ratio=rTop/r;
    if(!cylinders.has(ratio))cylinders.set(ratio,new CylinderGeometry(ratio,1,1,16));
    place(cylinders.get(ratio),x,y+h/2,z,r,h,r,color,top);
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
  function planetBand(points,color){
    const outline=new Shape(points.map(p=>new Vector2(p.x,p.y)));
    const band=new ShapeGeometry(outline);
    primitive(band,transform.makeTranslation(0,0,points[0].z),color);
    band.dispose();
  }
  drawArcadeInterior({...helpers,cylinder,rod,planetBand,
    panel:(x,y,z,w,h,color)=>place(plane,x+w/2,y+h/2,z,w,h,1,color),
    ellipse:(x,y,rx,ry,z,color)=>place(disc,x,y,z,rx,ry,1,color),
    frontRing:(x,y,z,color)=>place(ring,x,y,z,1,.21,1,color)
  });
  for(const shape of [plane,disc,ring,shaft,...cylinders.values()])shape.dispose();
}

export function createThreeArcadeScene({imageFor}={}){
  return createThreeInteriorScene({name:'arcade',drawRoom,
    background:'#17172b',imageFor,actorsFor:frame=>frame.arcadeLife?.people
  });
}
