// SPDX-License-Identifier: AGPL-3.0-only
import {NEWSPAPER_LOOKS} from './newspaper-artwork.js';
import {drawSpilledFries} from './carried-fries.js';
import {drawFlower} from './flowers.js';
import {drawDroppedToken} from './inventory.js?v=backpack-reward-1';
import {drawDroppedNote} from './hotel-storage.js?v=hotel-note-3';
import {drawHotelLamp} from './hotel-interior.js?v=receptionist-lamp-2';
import {previewBackpack} from './bookshop-preview.js';
import {drawPastisBottle,drawMarijuanaPlant} from './backpack-contents.js';
import {drawPineConeGeometry as pineCone} from './pine-cone-geometry.js';
import {drawMagicBoot} from './magic-boot.js';
import {drawArbreMagique} from './arbre-magique.js';

// A null viewer emits complete geometry for a retained renderer. Canvas passes
// its current viewpoint to retain the existing pine-cone visibility optimization.
export function drawDroppedObject(item,{face,quad,box},viewer=null){
  if(item.item.id==='spilled-fries')drawSpilledFries(item,face);
  else if(item.item.id==='flower')drawFlower({...item.item,...item},quad);
  else if(item.item.estateEmployee||['hotel-note','ticket'].includes(item.item.id))drawDroppedNote(item,face);
  else if(item.item.newspaper){
    const {x,z,ground}=item,y=ground+.015;
    box(x-.15,ground+.003,z-.19,.3,.012,.38,'#bdb398','#e2d8b9');
    quad(x-.13,y+.001,z+.12,.26,.04,NEWSPAPER_LOOKS[item.item.name].masthead);
    quad(x-.13,y+.001,z-.04,.12,.13,'#41414d');
    for(let row=0;row<8;row++)quad(x+.01,y+.001,z-.15+row*.034,.12,.01,'#57535a');
  }
  else if(item.item.id==='tissue'){
    const {x,z,ground=0}=item,y=ground+.012;
    const creaseA={x:x-.085,y:y+.025,z:z-.07},creaseB={x:x+.08,y:y+.018,z:z+.07};
    face([creaseA,{x:x+.09,y,z:z-.065},creaseB],'#f5efdf');
    face([creaseA,creaseB,{x:x-.09,y,z:z+.075}],'#dad9cb');
  }
  else if(item.item.id==='arcade-token')drawDroppedToken(item,face);
  else if(item.item.id==='lamp')drawHotelLamp(item.x,(item.ground??0)+.006,item.z,box);
  else if(item.item.id==='backpack')previewBackpack(item,face);
  else if(item.item.bottle||item.item.id==='pastis-bottle')drawPastisBottle(item,box,face);
  else if(item.item.id==='marijuana-plant')drawMarijuanaPlant(item,box,face);
  else if(item.item.id==='magic-boot')drawMagicBoot(item,box);
  else if(item.item.id==='arbre-magique')drawArbreMagique(item,face);
  else pineCone(item,face,viewer);
}
