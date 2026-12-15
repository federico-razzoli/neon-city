// SPDX-License-Identifier: AGPL-3.0-only
// Panels use the centre of the threshold as their origin and negative Y above it.
export function drawFriesDoor(panel){
  // Door surround, recessed glazing, pull, kick plate and threshold.
  panel('#b6c4bb',-9.5,-31,19,31,.001,.044);
  panel('#293d42',-8.5,-30,17,29,.044,.053);
  panel('#68736b',-7,-28,14,.6,.053,.084);
  panel('#68736b',-7,-9.6,14,.6,.053,.084);
  for(const x of [-7,6.4])panel('#68736b',x,-27.4,.6,17.8,.053,.084);
  panel('#354d50',-6.4,-27.4,12.8,17.8,.053,.061);
  panel('#82918a',-6.4,-27.4,12.8,2,.061,.063);
  panel('#f4c476',5.1,-15,1,6,.063,.134);
  panel('#b6c4bb',-7,-7,14,5,.053,.066);
  for(let y=-6;y<-2;y++)panel('#7c8c87',-7,y,14,.3,.066,.072);
  panel('#eee3c9',-9.5,-1,19,1,.044,.12);
}
