// SPDX-License-Identifier: AGPL-3.0-only
import {Box2,Vector2} from './vendor/three/three.module.js';
import {ARCADE,arcadeMovement} from './arcade-interior.js?v=bricks-2';

export function createThreeArcadeSpatial(){
  const {playerRadius:r,visitorClearance}=arcadeMovement;
  const floor=new Box2(new Vector2(r,r),new Vector2(ARCADE.width-r,ARCADE.depth-r));
  const boxes=arcadeMovement.boxes.map(({x,z,w,d})=>new Box2(
    new Vector2(x-r,z-r),new Vector2(x+w+r,z+d+r)
  ));
  const circles=arcadeMovement.circles.map(({x,z,radius})=>({
    center:new Vector2(x,z),radiusSq:(r+radius)**2
  }));
  const point=new Vector2(),visitor=new Vector2(),visitorRadiusSq=visitorClearance**2;

  function clear(x,z,people){
    point.set(x,z);
    if(!floor.containsPoint(point))return false;
    // Exactly touching a padded cabinet edge permits sliding along it.
    for(const box of boxes){
      if(x>box.min.x&&x<box.max.x&&z>box.min.y&&z<box.max.y)return false;
    }
    for(const circle of circles)if(point.distanceToSquared(circle.center)<circle.radiusSq)return false;
    for(const p of people)if(point.distanceToSquared(visitor.set(p.x,p.z))<visitorRadiusSq)return false;
    return true;
  }
  return {clear};
}
