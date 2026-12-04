// SPDX-License-Identifier: AGPL-3.0-only
import {Box2,Vector2} from './vendor/three/three.module.js';
import {CAFE,cafeMovement,cafeBartenderClearance,cafeHome} from './cafe-interior.js';

function box([left,near,right,far]){
  return new Box2(new Vector2(left,near),new Vector2(right,far));
}

// Wall and door clearance permits sliding exactly along the padded edge.
function insideObstacle(bounds,point){
  return point.x>bounds.min.x&&point.x<bounds.max.x&&point.y>bounds.min.y&&point.y<bounds.max.y;
}

export function createThreeCafeSpatial(){
  // Vector2 uses gameplay (x,z) on the floor plane.
  const floors=cafeMovement.floors.map(box);
  const obstacles=cafeMovement.obstacles.map(box);
  const leaves=cafeMovement.bathLeafBounds.map(box);
  const chairs=CAFE.chairs.map(({x,z})=>box([
    x-cafeMovement.chairHalfWidth,z-cafeMovement.chairHalfDepth,
    x+cafeMovement.chairHalfWidth,z+cafeMovement.chairHalfDepth
  ]));
  const tables=CAFE.tables.map(({x,z})=>new Vector2(x,z));
  const tableRadiusSq=cafeMovement.tableClearance**2,bartenderRadiusSq=cafeBartenderClearance**2;
  const point=new Vector2(),staff=new Vector2();

  function onFloor(){
    for(const floor of floors)if(floor.containsPoint(point))return true;
    return false;
  }

  function clear(x,z,leaf){
    point.set(x,z);
    if(!onFloor())return false;
    if(insideObstacle(leaf,point)||point.distanceToSquared(staff)<=bartenderRadiusSq)return false;
    for(const bounds of obstacles)if(insideObstacle(bounds,point))return false;
    for(const chair of chairs)if(chair.containsPoint(point))return false;
    for(const table of tables)if(point.distanceToSquared(table)<=tableRadiusSq)return false;
    return true;
  }

  function move(player,dx,dz,bartender=cafeHome,venue){
    staff.set(bartender.x,bartender.z);
    const leaf=leaves[venue?.cafeBathClosed?1:0];
    if(dx&&clear(player.x+dx,player.z,leaf))player.x+=dx;
    if(dz&&clear(player.x,player.z+dz,leaf))player.z+=dz;
  }
  return {move};
}
