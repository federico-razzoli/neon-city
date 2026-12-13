// SPDX-License-Identifier: AGPL-3.0-only
import {Box2,Vector2,Vector3,Ray,Matrix4,Group,Mesh,BoxGeometry} from './vendor/three/three.module.js';
import {blueNoteMovement,computerFloor,fakeDoor} from './blue-note-interior.js';

export function createThreeBlueNoteSpatial(doorLeaf){
  const {width,depth,radius,fixtures}=blueNoteMovement;
  const floor=new Box2(new Vector2(radius,radius),new Vector2(width-radius,depth-radius));
  const point=new Vector2();
  const boxesByLevel={};
  for(const [level,rectangles] of Object.entries(fixtures)){
    boxesByLevel[level]=rectangles.map(({x,z,w,d})=>new Box2(
      new Vector2(x-radius,z-radius),new Vector2(x+w+radius,z+d+radius)
    ));
  }

  doorLeaf.geometry.computeBoundingBox();
  const leaf=doorLeaf.geometry.boundingBox;
  const queryHeight=computerFloor+fakeDoor.h/2;
  const localPoint=new Vector3(),ray=new Ray(),inverse=new Matrix4();

  return {
    setDoorAngle(angle){doorLeaf.parent.rotation.y=angle;},
    doorClearance(x,z){
      doorLeaf.worldToLocal(localPoint.set(x,queryHeight,-z));
      if(!leaf.containsPoint(localPoint))return leaf.distanceToPoint(localPoint);
      // Negative clearance lets a player caught by the swing move toward an edge.
      return -Math.min(localPoint.x-leaf.min.x,leaf.max.x-localPoint.x,
        localPoint.z-leaf.min.z,leaf.max.z-localPoint.z);
    },
    facesDoor(player){
      doorLeaf.updateWorldMatrix(true,false);
      inverse.copy(doorLeaf.matrixWorld).invert();
      ray.origin.set(player.x,queryHeight,-player.z);
      ray.direction.set(Math.sin(player.angle),0,-Math.cos(player.angle));
      ray.applyMatrix4(inverse);
      return leaf.containsPoint(ray.origin)||
        (ray.intersectBox(leaf,localPoint)!==null&&ray.origin.distanceToSquared(localPoint)<=4);
    },
    onFloor(x,z){return floor.containsPoint(point.set(x,z));},
    hitsFixture(x,z,level,onClerkBump){
      point.set(x,z);
      // The padded edge itself is walkable, so the player can slide along it.
      const boxes=boxesByLevel[level]??boxesByLevel[0];
      for(let i=0;i<boxes.length;i++){
        const box=boxes[i];
        if(box.containsPoint(point)&&x!==box.min.x&&x!==box.max.x&&z!==box.min.y&&z!==box.max.y){
          if((fixtures[level]??fixtures[0])[i].clerk)onClerkBump?.();
          return true;
        }
      }
      return false;
    }
  };
}

let fallback;
export function blueNoteFallbackSpatial(angle){
  if(!fallback){
    const hinge=new Group(),leaf=new Mesh(new BoxGeometry(fakeDoor.w,fakeDoor.h,fakeDoor.depth));
    hinge.position.set(fakeDoor.hingeX,computerFloor,-fakeDoor.hingeZ);
    leaf.position.set(fakeDoor.w/2,fakeDoor.h/2,0);
    hinge.add(leaf);
    fallback=createThreeBlueNoteSpatial(leaf);
  }
  fallback.setDoorAngle(angle);
  return fallback;
}
