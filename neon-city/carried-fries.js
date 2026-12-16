// SPDX-License-Identifier: AGPL-3.0-only
export function friesStage(food){
  if(!food||food.age>=30)return null;
  return food.age<10?'fries-full':food.age<20?'fries-half':'fries-last';
}
export function eatFries(person,dt){
  if(person.fries&&(person.fries.age+=dt)>=30)delete person.fries;
}

export function spillFries(person,chunk,ground){
  const stage=friesStage(person.fries);
  if(!stage||!chunk)return null;
  const count=stage==='fries-full'?11:stage==='fries-half'?6:2;
  const chips=Array.from({length:count},()=>{
    const direction=Math.random()*2*Math.PI,radius=.12+.4*Math.random();
    return {x:person.x+Math.cos(direction)*radius,z:person.z+Math.sin(direction)*radius,
      angle:Math.random()*Math.PI,length:.11+.065*Math.random()};
  });
  (chunk.droppedItems??=[]).push({item:{id:'spilled-fries'},room:'street',x:person.x,z:person.z,
    ground,chips,topping:person.fries.topping});
  delete person.fries;
  return 'OUCH! I DROPPED MY FRIES!';
}

export function drawSpilledFries(spill,face){
  const sauces=['#b83427','#fff1cf','#ef9629','#673b2a'].filter((_,i)=>spill.topping&(1<<i));
  for(const [i,chip] of spill.chips.entries()){
    const dx=Math.cos(chip.angle),dz=Math.sin(chip.angle);
    const point=(along,across,h)=>({x:chip.x+along*dx-across*dz,y:spill.ground+h,z:chip.z+along*dz+across*dx});
    const half=chip.length/2;
    const corners=[[-half,-.014],[-half,.014],[half,.014],[half,-.014]];
    const top=corners.map(([a,b])=>point(a,b,.029));
    const base=corners.map(([a,b])=>point(a,b,.003));
    face(top,'#f1bc4e');
    for(let j=0;j<4;j++){
      const k=(j+1)%4;
      face([base[j],base[k],top[k],top[j]],'#ce9037');
    }
    if(sauces.length)face([point(0,-.014,.030),point(0,.014,.030),
      point(.025,.014,.030),point(.025,-.014,.030)],sauces[i%sauces.length]);
  }
}
