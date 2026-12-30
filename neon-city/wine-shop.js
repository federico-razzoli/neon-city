// SPDX-License-Identifier: AGPL-3.0-only
import {frontageDoorHalfWidth,frontageEntrance,frontageVenue} from './takeaway-frontage.js';
import {facingDoorway} from './pub-interior.js';

export const wineShopSpawn={x:4.85,z:.8,angle:0};
export const wineShelfReplies=[
  'WHITE WINES.','RED WINES.','FRENCH WINES.','ITALIAN WINES.','TERRIBLE WINES.',
  'ROMULAN BEER... WHATEVER IT IS.'
];

export function facingFlankShopDoor(player,buildings){
  const local={x:player.z,z:player.x,angle:Math.PI/2-player.angle};
  return buildings.find(b=>{
    if(b.sign!=='CAFE')return false;
    const door=frontageEntrance(b,true);
    return (player.x-door.x)*door.nx>0&&facingDoorway(local,{x:door.z,z:door.x},(frontageDoorHalfWidth(frontageVenue(b,true)))*b.d/160);
  });
}
