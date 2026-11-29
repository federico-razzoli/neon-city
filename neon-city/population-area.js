// SPDX-License-Identifier: AGPL-3.0-only
export const pedestrianArea={activate:288,retire:320};
export const carArea={activate:288,retire:320};

export function withinArea(x,z,centre,radius){
  return (x-centre.x)**2+(z-centre.z)**2<=radius*radius;
}

export function nearTile(chunk,size,centre,radius,padding=0){
  const dx=Math.max(chunk.x*size-centre.x-padding,centre.x-(chunk.x+1)*size-padding,0);
  const dz=Math.max(chunk.z*size-centre.z-padding,centre.z-(chunk.z+1)*size-padding,0);
  return dx*dx+dz*dz<=radius*radius;
}
