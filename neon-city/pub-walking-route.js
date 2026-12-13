// SPDX-License-Identifier: AGPL-3.0-only
export function walkingRoute(start,end,clear,blocked,arrived){
  const step=.25;
  const segment=(a,b)=>{
    if(blocked?.(a,b))return false;
    const n=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.08));
    for(let i=0;i<=n;i++){
      if(!clear({x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n}))return false;
    }
    return true;
  };
  if(arrived?.(start))return [];
  if(!blocked?.(end,end)&&(!arrived||arrived(end))){
    if(segment(start,end))return [end];
  }else if(!arrived)return null;
  const key=p=>`${p.x},${p.z}`,first={x:Math.round(start.x/step)*step,z:Math.round(start.z/step)*step};
  const queue=[],previous=new Map();let goal;
  function seed(p){
    if(segment(start,p)){queue.push(p);previous.set(key(p),null);}
  }
  seed(first);
  // At contact the nearest grid point can be behind the player. Connect to
  // reachable neighbors as well so a bumped patron can step away from them.
  if(blocked){
    for(const dx of [-step,0,step])for(const dz of [-step,0,step]){
      if(dx||dz)seed({x:first.x+dx,z:first.z+dz});
    }
  }
  for(let i=0;i<queue.length;i++){
    const p=queue[i];
    if(arrived?arrived(p):Math.hypot(p.x-end.x,p.z-end.z)<.5&&segment(p,end)){goal=p;break;}
    for(const [dx,dz] of [[step,0],[-step,0],[0,step],[0,-step]]){
      const next={x:p.x+dx,z:p.z+dz};
      if(previous.has(key(next))||!segment(p,next))continue;
      previous.set(key(next),p);queue.push(next);
    }
  }
  if(!goal)return null;
  const route=arrived?[]:[end];for(let p=goal;p;p=previous.get(key(p)))route.push(p);route.push(start);route.reverse();
  const result=[];let i=0;
  while(i<route.length-1){let j=route.length-1;while(j>i+1&&!segment(route[i],route[j]))j--;result.push(route[j]);i=j;}
  return result;
}
