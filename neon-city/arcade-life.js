import {ARCADE,SUPER_CABINET,arcadeSpatial} from './arcade-interior.js?v=bricks-2';

export const ARCADE_VISITOR_TYPES=[14,15,4,0];
const visitorMachines=[...ARCADE.cabinets.filter(machine=>machine!==SUPER_CABINET),...ARCADE.pinballs];
const entrance={x:ARCADE.door.x,z:.5};
const desk={x:ARCADE.attendant.x,z:ARCADE.desk.z-.85};
// Cabinet data can come from independently versioned module imports.
const sameMachine=(a,b)=>Boolean(a&&b&&a.x===b.x&&a.z===b.z);
const machineKey=machine=>`${machine.x},${machine.z}`;
const cabinetSpot=b=>({x:b.x+b.w/2,z:b.z-.7});
const {aislePoint,aisleSetback,segmentClear}=arcadeSpatial;
export function arcadeWalkable(p,people=[]){
  return arcadeSpatial.clear(p.x,p.z,people);
}
// Grid routes keep visitors out of the furniture and away from other players.
export function arcadeRoute(start,end,people=[],throughAisle=false){
  const segment=(a,b)=>segmentClear(a,b,people,throughAisle);
  if(!arcadeWalkable(end,people))return null;
  if(segment(start,end))return [{...end}];
  const step=.25,key=p=>`${p.x},${p.z}`;
  // The nearest grid point can be on the far side of a padded cabinet
  // edge. Start with the actual position and every reachable nearby node.
  const x0=Math.round(start.x/step)*step,z0=Math.round(start.z/step)*step;
  const queue=[],previous=new Map();
  for(const dx of [-step,0,step])for(const dz of [-step,0,step]){
    const node={x:x0+dx,z:z0+dz};
    if(segment(start,node)){previous.set(key(node),null);queue.push(node);}
  }
  let goal;
  for(let i=0;i<queue.length;i++){
    const p=queue[i];
    if(Math.hypot(p.x-end.x,p.z-end.z)<.5&&segment(p,end)){goal=p;break;}
    for(const [dx,dz] of [[step,0],[-step,0],[0,step],[0,-step]]){
      const next={x:p.x+dx,z:p.z+dz};
      if(previous.has(key(next))||!segment(p,next))continue;
      previous.set(key(next),p);queue.push(next);
    }
  }
  if(!goal)return null;
  const route=[end];for(let p=goal;p;p=previous.get(key(p)))route.push(p);route.push(start);route.reverse();
  const result=[];let i=0;
  while(i<route.length-1){let j=route.length-1;while(j>i+1&&!segment(route[i],route[j]))j--;result.push({...route[j]});i=j;}
  return result;
}

export class ArcadeLife{
  constructor(random=Math.random){this.random=random;this.people=[];this.arrival=5+random()*5;this.lastDepartedType=null;this.playedCabinets=new Set();}
  get busy(){return this.people.some(p=>p.state!=='playing'&&p.state!=='waiting');}
  get deskBusy(){return this.people.some(p=>p.state==='desk');}
  occupied(machine,except=null){return this.people.some(p=>p!==except&&sameMachine(p.machine,machine));}
  delay(){return 10+this.random()*10;}
  travel(p,state,target,player){
    const blockers=this.people.filter(other=>other!==p);
    if(player)blockers.push({x:player.x,z:player.z});
    const from=aislePoint(p),to=aislePoint(target);
    let route=[];
    for(const [a,b,throughAisle] of [[p,from,false],[from,to,true],[to,target,false]]){
      if(a===b)continue;
      const leg=arcadeRoute(a,b,blockers,throughAisle);
      if(!leg){
        // An occupied approach point need not block the whole row.
        route=arcadeRoute(p,target,blockers);
        if(!route)return false;
        break;
      }
      route.push(...leg);
    }
    p.state=state;p.route=route;p.machine=null;return true;
  }
  joinQueue(p,machine,player){
    if(!player||this.people.some(other=>other!==p&&['waiting','to-queue','to-controls'].includes(other.state)))return false;
    const controls=cabinetSpot(machine);
    // Stay alongside the player, within this cabinet's frontage and out of the aisle.
    const z=Math.min(machine.z-.35,player.z);
    if(z<machine.z-aisleSetback+.3)return false;
    const sides=[machine.x,machine.x+machine.w].sort((a,b)=>Math.abs(b-player.x)-Math.abs(a-player.x));
    for(const x of sides){
      if(Math.abs(x-player.x)<.7||Math.abs(x-player.x)>1.4)continue;
      if(this.travel(p,'to-queue',{x,z},player)){
        p.machine=machine;
        p.watchAngle=Math.atan2(controls.x-x,machine.z-z);
        return true;
      }
    }
    return false;
  }
  play(p,playerMachine,player){
    const free=visitorMachines.filter(b=>!sameMachine(b,p.machine)&&!this.occupied(b));
    // Share a random rotation across visitors, so a small crowd does not keep
    // returning to the same few games. Occupied games remain eligible later.
    const fresh=free.filter(machine=>!this.playedCabinets.has(machineKey(machine)));
    const repeated=free.filter(machine=>this.playedCabinets.has(machineKey(machine)));
    for(const [cycle,candidates] of [fresh,repeated].entries())while(candidates.length){
      const [machine]=candidates.splice(Math.floor(this.random()*candidates.length),1);
      const reachable=sameMachine(machine,playerMachine)
        ?this.joinQueue(p,machine,player)
        :this.travel(p,'to-cabinet',cabinetSpot(machine),player);
      if(reachable){
        if(cycle===1)this.playedCabinets.clear();
        this.playedCabinets.add(machineKey(machine));p.machine=machine;return true;
      }
    }
    return false;
  }
  advanceVisitor(p,dt,player,playerMachine,deskTalking){
    if(p.state==='to-cabinet'&&(sameMachine(p.machine,playerMachine)||this.occupied(p.machine,p))){
      // Reservations normally prevent this; also handle a player taking the
      // target while the visitor approaches, or independently restored state.
      if(!sameMachine(p.machine,playerMachine)||!this.joinQueue(p,p.machine,player)){
        if(!this.play(p,playerMachine,player))return;
      }
    }
    if(p.state==='desk'){
      p.wait=Math.max(0,p.wait-dt);
      if(p.wait===0)this.play(p,playerMachine,player);
    }else{
      // Stop before the player, keeping the route ready to resume.
      const blockers=this.people.filter(other=>other!==p);
      if(player)blockers.push(player);
      let travel=dt*1.4;
      while(travel>0&&p.route.length){
        const target=p.route[0],dx=target.x-p.x,dz=target.z-p.z,d=Math.hypot(dx,dz);
        if(d<.000001){p.route.shift();continue;}
        const move=Math.min(travel,d,.05);
        const next=move===d?target:{x:p.x+dx/d*move,z:p.z+dz/d*move};
        p.facingX=dx/d;p.facingZ=dz/d;
        if(!segmentClear(p,next,blockers)){
          // The player may have stepped into the aisle since this trip began.
          p.retryIn=(p.retryIn??0)-dt;
          if(p.retryIn<=0){
            const machine=p.machine;
            if(p.state==='to-controls')p.state='waiting';
            else if(this.travel(p,p.state,p.route[p.route.length-1],player))p.machine=machine;
            else this.play(p,playerMachine,player);
            p.retryIn=.5;
          }
          break;
        }
        p.retryIn=0;
        // The player's own desk conversation takes priority.
        if(p.state==='to-desk'&&deskTalking&&Math.hypot(next.x-desk.x,next.z-desk.z)<1)break;
        p.x=next.x;p.z=next.z;p.walkTime+=move/1.4;travel-=move;
        if(move===d)p.route.shift();
      }
      if(!p.route.length){
        p.walkTime=1/6;
        if(p.state==='to-exit'){
          this.people.splice(this.people.indexOf(p),1);
          this.lastDepartedType=p.type;
          this.arrival=5+this.random()*5;
        }
        else if(p.state==='to-queue'){p.state='waiting';p.facingX=Math.sin(p.watchAngle);p.facingZ=Math.cos(p.watchAngle);}
        else if(p.state==='to-desk'){p.state='desk';p.wait=5;p.facingX=0;p.facingZ=1;}
        else{p.state='playing';p.wait=5+this.random()*5;p.facingX=0;p.facingZ=1;}
      }
    }
  }
  update(dt,player=null,playerMachine=null,deskTalking=false){
    this.arrival-=dt;
    for(const p of this.people)if(p.state==='playing')p.wait=Math.max(0,p.wait-dt);
    const waiter=this.people.find(p=>p.state==='waiting');
    if(waiter&&!sameMachine(waiter.machine,playerMachine)){
      const controls=cabinetSpot(waiter.machine);
      const blockers=this.people.filter(p=>p!==waiter);
      if(player)blockers.push(player);
      if(arcadeWalkable(controls,blockers)){
        const route=arcadeRoute(waiter,controls,blockers);
        if(route){
          waiter.route=route;
          waiter.state='to-controls';
        }
      }
    }
    // The short walk from the side of a cabinet to its controls can
    // run alongside the arcade's one ordinary visitor movement.
    const handoff=this.people.find(p=>p.state==='to-controls');
    const active=this.people.find(p=>p!==handoff&&p.state!=='playing'&&p.state!=='waiting');
    if(handoff)this.advanceVisitor(handoff,dt,player,playerMachine,deskTalking);
    if(active){
      this.advanceVisitor(active,dt,player,playerMachine,deskTalking);
      return;
    }
    if(this.arrival<=0&&this.people.length<3&&arcadeWalkable(entrance,player?[...this.people,player]:this.people)){
      const types=ARCADE_VISITOR_TYPES.filter(type=>type!==this.lastDepartedType&&!this.people.some(p=>p.type===type));
      const p={...entrance,type:types[Math.floor(this.random()*types.length)],variant:this.random(),walkTime:0,facingX:0,facingZ:1};
      if(this.travel(p,'to-desk',desk,player)){
        this.people.push(p);this.arrival=this.delay();return;
      }
    }
    // Only one visitor can leave their game or enter on the same update.
    for(const finished of this.people){
      if(finished.state!=='playing'||finished.wait>0)continue;
      const choice=this.random();
      if(choice<.35&&this.travel(finished,'to-exit',entrance,player))return;
      if(choice>=.35&&choice<.5&&this.travel(finished,'to-desk',desk,player))return;
      if(this.play(finished,playerMachine,player))return;
    }

  }
}
