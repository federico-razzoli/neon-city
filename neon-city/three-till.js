// SPDX-License-Identifier: AGPL-3.0-only
import {Box3,Vector3} from './vendor/three/three.module.js';

// WINES model, measured from the centre of the base on the countertop.
const parts=[
  [-.38,0,-.275,.76,.17,.55,'#485154'],
  [-.32,.17,-.035,.64,.30,.18,'#273438'],
  [-.26,.29,-.045,.52,.12,.025,'#a1c3a1']
];

export const TILL_REPLY="DON'T TOUCH IT, PLEASE.";

export class Till{
  constructor(x,z,facing='-z'){
    this.x=x;
    this.z=z;
    this.facing=facing;
    this.radius=.38;
  }
  floorBounds(){
    const bounds=new Box3();
    this.draw((x,y,z,w,h,d)=>{
      bounds.expandByPoint(new Vector3(x,0,z));
      bounds.expandByPoint(new Vector3(x+w,0,z+d));
    },0);
    return bounds;
  }
  draw(box,counterHeight){
    for(const [dx,dy,dz,w,h,d,color] of parts){
      if(this.facing==='-x')box(this.x+dz,counterHeight+dy,this.z-dx-w,d,h,w,color);
      else box(this.x+dx,counterHeight+dy,this.z+dz,w,h,d,color);
    }
  }
}
