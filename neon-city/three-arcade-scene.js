// SPDX-License-Identifier: AGPL-3.0-only
import {CircleGeometry,Matrix4,PlaneGeometry,RingGeometry,Shape,ShapeGeometry,Vector2} from './vendor/three/three.module.js';
import {withRoundPrimitives} from './three-round-primitives.js';
import {createThreeInteriorScene} from './three-interior-scene.js';
import {drawArcadeInterior} from './arcade-interior.js?v=bricks-2';

function drawRoom(helpers){
  const {primitive}=helpers,transform=new Matrix4();
  const plane=new PlaneGeometry(),disc=new CircleGeometry(1,40);
  const ring=new RingGeometry(.75,.98,20,1,Math.PI,Math.PI);
  function place(shape,x,y,z,w,h,d,color,top=color){
    primitive(shape,transform.makeScale(w,h,d).setPosition(x,y,z),color,top);
  }
  function planetBand(points,color){
    const outline=new Shape(points.map(p=>new Vector2(p.x,p.y)));
    const band=new ShapeGeometry(outline);
    primitive(band,transform.makeTranslation(0,0,points[0].z),color);
    band.dispose();
  }
  drawArcadeInterior({...helpers,planetBand,
    panel:(x,y,z,w,h,color)=>place(plane,x+w/2,y+h/2,z,w,h,1,color),
    ellipse:(x,y,rx,ry,z,color)=>place(disc,x,y,z,rx,ry,1,color),
    frontRing:(x,y,z,color)=>place(ring,x,y,z,1,.21,1,color)
  });
  for(const shape of [plane,disc,ring])shape.dispose();
}

export function createThreeArcadeScene({imageFor}={}){
  return createThreeInteriorScene({name:'arcade',drawRoom:withRoundPrimitives(drawRoom),
    background:'#17172b',imageFor,actorsFor:frame=>frame.arcadeLife?.people
  });
}
