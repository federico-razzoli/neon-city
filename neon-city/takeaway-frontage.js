// SPDX-License-Identifier: AGPL-3.0-only
// The seed survives chunk unloading. The other half of each wall is the door or mural.
const venues=['CAFE','WINES','FRIES','HOMES 4 ALL'];
export function frontageVenue(building,flank){
  const front=building.seed%venues.length;
  const offset=flank?1+Math.floor(building.seed/venues.length)%(venues.length-1):0;
  return venues[(front+offset)%venues.length];
}

export function frontageDoorCenter(building,flank){
  const venue=frontageVenue(building,flank);
  if(venue==='CAFE')return 64.5;
  if(venue==='WINES'||venue==='HOMES 4 ALL')return 62.5;
  return flank?17.5:15.5;
}

export function frontageEntrance(b,flank){
  const farHalfAtRight=flank?b.i!==b.j:b.i===b.j;
  const u=((farHalfAtRight?80:0)+frontageDoorCenter(b,flank))/160;
  if(flank)return {x:b.x+b.i*b.w,z:b.z+b.d*(b.i===0?1-u:u),nx:b.i===0?-1:1,nz:0};
  return {x:b.x+b.w*(b.j===0?u:1-u),z:b.z+b.j*b.d,nx:0,nz:b.j===0?-1:1};
}
