// SPDX-License-Identifier: AGPL-3.0-only
// WINES model, measured from the centre of the base on the countertop.
const parts=[
  [-.38,0,-.275,.76,.17,.55,'#485154'],
  [-.32,.17,-.035,.64,.30,.18,'#273438'],
  [-.26,.29,-.045,.52,.12,.025,'#a1c3a1']
];

export class Till{
  constructor(x,z,facing='-z'){
    this.x=x;
    this.z=z;
    this.facing=facing;
    this.radius=.38;
  }
  draw(box,counterHeight){
    for(const [dx,dy,dz,w,h,d,color] of parts){
      if(this.facing==='-x')box(this.x+dz,counterHeight+dy,this.z-dx-w,d,h,w,color);
      else box(this.x+dx,counterHeight+dy,this.z+dz,w,h,d,color);
    }
  }
}
