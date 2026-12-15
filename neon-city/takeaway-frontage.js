// SPDX-License-Identifier: AGPL-3.0-only
// The seed survives chunk unloading. The other half of each wall is the door or mural.
export function frontageVenue(building,flank){
  const pair=building.seed%3;
  return flank?(pair===1?'FRIES':'WINES'):(pair===2?'FRIES':'CAFE');
}
