// SPDX-License-Identifier: AGPL-3.0-only
import {MathUtils,Ray,Sphere,Vector2,Vector3} from './vendor/three/three.module.js';

// Floor coordinates use x/z. The row direction points from its head to its tail.
export class WalkingQueue{
  constructor(head,direction,spacing,clearance,reaction){
    this.head=head.clone();
    this.direction=direction.clone().normalize();
    this.spacing=spacing;
    this.clearance=clearance;
    this.reaction=reaction;
    this.position=new Vector2();
    this.wait=new WeakMap();
    this.ray=new Ray();
    this.body=new Sphere(new Vector3(),clearance);
    this.hit=new Vector3();
  }
  depth(person){
    return this.position.set(person.x,person.z).sub(this.head).dot(this.direction);
  }
  offsetToPlace(out,person,index,leader){
    const depth=leader?Math.max(index*this.spacing,this.depth(leader)+this.spacing):index*this.spacing;
    if(leader&&depth>=this.depth(person))return out.set(0,0);
    return out.copy(this.head).addScaledVector(this.direction,depth).sub(this.position.set(person.x,person.z));
  }
  // Shorten the proposed step at the first occupied space on the path.
  step(person,offset,dt,speed,people){
    const distance=offset.length();
    const ray=this.ray;
    ray.origin.set(person.x,0,person.z);
    ray.direction.set(offset.x,0,offset.y).normalize();
    let room=distance;
    for(const other of people){
      if(!other||other===person)continue;
      this.body.center.set(other.x,0,other.z);
      if(ray.direction.dot(this.hit.subVectors(this.body.center,ray.origin))<=0)continue;
      if(this.body.containsPoint(ray.origin)){room=0;break;}
      if(ray.intersectSphere(this.body,this.hit))room=Math.min(room,ray.origin.distanceTo(this.hit));
    }
    if(room<=.06){
      this.wait.set(person,this.reaction);
      return offset.set(0,0);
    }
    const remaining=this.wait.get(person)??this.reaction;
    this.wait.set(person,Math.max(0,remaining-dt));
    return offset.setLength(MathUtils.clamp(speed*Math.max(0,dt-remaining),0,room));
  }
}
