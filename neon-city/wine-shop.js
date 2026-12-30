// SPDX-License-Identifier: AGPL-3.0-only
import {frontageDoorHalfWidth,frontageEntrance,frontageVenue} from './takeaway-frontage.js';
import {facingDoorway} from './pub-interior.js';

export const wineShopSpawn={x:4.85,z:.8,angle:0};
export const wineShelfReplies=[
  'WHITE WINES.','RED WINES.','FRENCH WINES.','ITALIAN WINES.','TERRIBLE WINES.',
  'ROMULAN BEER... WHATEVER IT IS.'
];

const bottles={
  'terrible-wine':'TERRIBLE WINE',
  'white-wine':'WHITE WINE',
  'red-wine':'RED WINE',
  'french-wine':'FRENCH WINE',
  'italian-wine':'ITALIAN WINE',
  'romulan-beer':'ROMULAN BEER'
};
export function winePurchases(wallet,inventory){
  return Object.fromEntries(Object.entries(bottles).map(([id,name])=>[id,(_count,price)=>{
    const complimentary=wallet.pence<price;
    if(complimentary&&(id!=='terrible-wine'||inventory.items.some(item=>item.bottle||item.id==='pastis-bottle')))return false;
    inventory.take({id,name,bottle:true,description:`A BOTTLE OF ${name}.`});
    if(complimentary)return 'complimentary';
    wallet.pence-=price;
    return true;
  }]));
}

export function facingFlankShopDoor(player,buildings){
  const local={x:player.z,z:player.x,angle:Math.PI/2-player.angle};
  return buildings.find(b=>{
    if(b.sign!=='CAFE')return false;
    const door=frontageEntrance(b,true);
    return (player.x-door.x)*door.nx>0&&facingDoorway(local,{x:door.z,z:door.x},frontageDoorHalfWidth(frontageVenue(b,true),b.d));
  });
}
