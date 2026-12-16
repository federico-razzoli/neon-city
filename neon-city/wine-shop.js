// SPDX-License-Identifier: AGPL-3.0-only
import {frontageDoorCenter} from './takeaway-frontage.js';
import {facingDoorway} from './pub-interior.js';

export const wineShopSpawn={x:4.85,z:.8,angle:0};
export const wineShelfReplies=[
  'WHITE WINES.','RED WINES.','FRENCH WINES.','ITALIAN WINES.','TERRIBLE WINES.',
  'ROMULAN BEER... WHATEVER IT IS.'
];

export function wineShopEntrance(b){
  // On the west facade the texture runs south to north, and on the east it runs north to south.
  const u=((b.i!==b.j?80:0)+frontageDoorCenter(b,true))/160;
  return {x:b.x+b.i*b.w,z:b.z+b.d*(b.i===0?1-u:u),nx:b.i===0?-1:1,nz:0};
}

export function facingWineShopDoor(player,buildings){
  const local={x:player.z,z:player.x,angle:Math.PI/2-player.angle};
  return buildings.find(b=>{
    if(b.sign!=='CAFE')return false;
    const door=wineShopEntrance(b);
    return (player.x-door.x)*door.nx>0&&facingDoorway(local,{x:door.z,z:door.x},9.5*b.d/160);
  });
}
