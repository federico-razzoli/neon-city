// SPDX-License-Identifier: AGPL-3.0-only
export function drawLiftCallButton(face,x,z,metal='#8a7047'){
  // Tile the plate and amber square in one plane so their faces never overlap.
  const front=z-.08;
  function tile(left,right,bottom,top,color){
    face([{x:x+left,y:bottom,z:front},{x:x+left,y:top,z:front},
      {x:x+right,y:top,z:front},{x:x+right,y:bottom,z:front}],color);
  }
  tile(-.08,.08,1.05,1.15,metal);
  tile(-.08,-.04,1.15,1.23,metal);
  tile(-.04,.04,1.15,1.23,'#e8b04a');
  tile(.04,.08,1.15,1.23,metal);
  tile(-.08,.08,1.23,1.37,metal);
}
