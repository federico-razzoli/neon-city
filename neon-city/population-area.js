// SPDX-License-Identifier: AGPL-3.0-only
export const pedestrianArea={activate:168,retire:184};
export const carArea={activate:272,retire:288};

export function withinArea(x,z,centre,radius){
  return (x-centre.x)**2+(z-centre.z)**2<=radius*radius;
}

export function nearTile(chunk,size,centre,radius,padding=0){
  const dx=Math.max(chunk.x*size-centre.x-padding,centre.x-(chunk.x+1)*size-padding,0);
  const dz=Math.max(chunk.z*size-centre.z-padding,centre.z-(chunk.z+1)*size-padding,0);
  return dx*dx+dz*dz<=radius*radius;
}

// A single policy covers every camera direction. Cache distant street sightlines
// by eight-unit squares so moving cars and small player movements reuse them.
export function populationCentre(city,observer,block,wall=null,elevated=false){
  const position={x:observer.x,z:observer.z};
  const cell=8;
  const originX=(Math.floor(position.x/cell)+.5)*cell;
  const originZ=(Math.floor(position.z/cell)+.5)*cell;
  let cache=city.populationSightlines;
  if(!cache||cache.x!==originX||cache.z!==originZ){
    cache={x:originX,z:originZ,hidden:new Map()};
    city.populationSightlines=cache;
  }
  const underground=observer.riverWalk||observer.riverFall;
  function active(x,z,radius){
    // The room camera can be displaced from the entrance. Allow that offset
    // on the window side, and keep approaches behind the doorway moving.
    if(!withinArea(x,z,position,radius+(wall?24:0)))return false;
    if(wall)return (x-wall.x)*wall.nx+(z-wall.z)*wall.nz>=-40;
    if(elevated||underground||withinArea(x,z,position,72))return true;
    const tx=Math.floor(x/cell),tz=Math.floor(z/cell);
    // The outer radius fits in fewer than 128 cells along either axis.
    const key=(tx-Math.floor(originX/cell))*128+tz-Math.floor(originZ/cell);
    let hidden=cache.hidden.get(key);
    if(hidden===undefined){
      const dx=(tx+.5)*cell-originX,dz=(tz+.5)*cell-originZ;
      const length=Math.hypot(dx,dz);
      hidden=false;
      // Ordinary blocks have four contiguous buildings occupying [14,50]
      // on both axes. Sample only near occluders, well inside their draw
      // distance. The inset covers both cell errors, car width and movement
      // onto an approach. Open parks, rivers and unloaded blocks never hide it.
      for(let distance=10;distance<Math.min(length-16,105);distance+=8){
        const px=originX+dx*distance/length,pz=originZ+dz*distance/length;
        const bx=Math.floor(px/block),bz=Math.floor(pz/block);
        const lx=px-bx*block,lz=pz-bz*block;
        if(lx<26||lx>38||lz<26||lz>38)continue;
        if(city.chunks.get(`${bx},${bz}`)?.buildings.length===4){hidden=true;break;}
      }
      cache.hidden.set(key,hidden);
    }
    return !hidden;
  }
  return {...position,wall,active};
}

export function populationActive(centre,x,z,radius){
  return centre.active?centre.active(x,z,radius):withinArea(x,z,centre,radius);
}
