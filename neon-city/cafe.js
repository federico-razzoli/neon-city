// SPDX-License-Identifier: AGPL-3.0-only
import {frontageVenue} from './takeaway-frontage.js';
import {residentialDoorAjar,residentialDoorArtwork,residentialFrameWidth,residentialFrameHeight} from './residential-entrance.js';
const graffiti=await Promise.all(['cat','koi','boombox','moth','ufo','octopus','window','chase'].map(async name=>{
  const image=new Image();
  image.src=new URL(`./assets/cafe-graffiti-${name}.png`,import.meta.url).href;
  await image.decode();
  return image;
}));

export function drawCafeExterior(g,height,b,side){
  const front=b.j===0?0:1,flank=b.i===0?2:3;
  if(side!==front&&side!==flank)return;
  // North and south wall textures run in opposite directions.
  const cornerAtLeft=side===front?b.i===b.j:b.i!==b.j;
  const halfWidth=80;
  const cornerHalfX=cornerAtLeft?0:halfWidth;
  const farHalfX=halfWidth-cornerHalfX;
  g.save();
  g.translate(0,height);
  function rect(color,x,y,w,h){g.fillStyle=color;g.fillRect(x,y,w,h);}
  function fries(){
    rect('#293d42',0,-32,80,32);
    // Glazed oxblood tiles wrap the piers and the apron below the window.
    for(let row=0;row<8;row++)for(let col=0;col<16;col++)
      rect((row+col)%3?'#71332f':'#803932',col*5,-32+row*4,4.8,3.75);

    g.restore();
  }
  if(side===front){
    const doorCenter=cornerHalfX+halfWidth/2;
    rect('#514653',cornerHalfX,-3,halfWidth,3);
    rect('#82726d',doorCenter-14,-50,28,50);
    rect('#30272c',doorCenter-12,-48,24,48);
    for(const x of [doorCenter-11,doorCenter+1]){
      rect('#564048',x,-46,10,45);
      rect('#262c38',x+2,-43,6,28);
    }
    rect('#d3ad75',doorCenter-3,-13,1,4);
    rect('#d3ad75',doorCenter+2,-13,1,4);
    if(residentialDoorAjar(b))g.drawImage(residentialDoorArtwork(),doorCenter-residentialFrameWidth/2,-residentialFrameHeight,residentialFrameWidth,residentialFrameHeight);
  }else{
    g.imageSmoothingEnabled=false;
    g.drawImage(graffiti[b.seed%graffiti.length],cornerHalfX+4,-46,72,40.5);
    g.imageSmoothingEnabled=true;
  }
  g.translate(farHalfX,0);
  const venue=frontageVenue(b,side===flank);
  if(venue==='FRIES'){fries();return;}
  if(venue==='HOMES 4 ALL'){
    rect('#375661',0,-48,80,48);
    rect('#e8e3d6',2,-46,76,12);
    g.textAlign='center';g.font='bold 10px sans-serif';g.fillStyle='#28444b';
    g.fillText('HOMES 4 ALL',40,-37);
    rect('#92acaf',3,-31,47,26);
    for(const x of [6,20,34])for(const y of [-28,-17]){
      rect('#f5efdd',x,y,11,9);
      rect('#91adba',x+1,y+1,9,4);
      rect('#ae7964',x+3,y+2,5,3);
      rect('#76807b',x+2,y+6,7,1);
    }
    rect('#d5d4ca',52,-32,21,32);
    rect('#809da3',54,-30,17,22);
    rect('#465e63',68,-13,1,5);
  }else if(venue==='CAFE'){
    rect('#25483f',0,-50,80,50);
    rect('#ebcb92',3,-47,74,14);
    g.font='bold 13px serif';g.textAlign='center';g.fillStyle='#273e35';
    g.fillText('CAFE',40,-35);
    rect('#b99770',4,-29,46,25);
    rect('#705047',6,-27,42,20);
    // A pendant lights the table for two in the left pane.
    rect('#d6a373',7,-27,19,13);
    rect('#997055',7,-14,19,7);
    rect('#654a43',16,-27,1,3);
    rect('#f9d99a',14,-24,5,2);
    for(const chair of [8,22]){
      rect('#643e37',chair,-18,3,4);
      rect('#553932',chair,-14,3,1);
      rect('#553932',chair+1,-13,1,4);
    }
    rect('#593c33',16,-15,2,6);
    rect('#593c33',14,-9,6,1);
    rect('#774731',11,-17,12,3);
    rect('#edba80',12,-17,10,1);
    rect('#fff0cb',15,-19,3,2);

    // A wall sconce lights a green booth and a bud vase in the right pane.
    rect('#bd8769',28,-27,19,13);
    rect('#86614e',28,-14,19,7);
    rect('#f8d290',42,-25,4,3);
    rect('#79533c',43,-22,2,2);
    rect('#36554d',29,-20,16,8);
    rect('#668277',30,-19,14,1);
    rect('#45695e',29,-13,16,2);
    rect('#583c34',32,-14,2,6);
    rect('#583c34',41,-14,2,6);
    rect('#e0ad78',31,-16,13,2);
    rect('#a6c8b9',35,-19,3,3);
    rect('#3e624a',36,-22,1,3);
    rect('#f4aba4',35,-23,3,2);
    rect('#ab8563',54,-30,21,30);
    rect('#32423e',56,-28,17,27);
    rect('#a37e61',58,-26,13,16);
    rect('#efd495',69,-9,2,4);
  }else{
    rect('#24493e',4,-50,72,50);
    rect('#ccc8ac',7,-48,66,15);
    rect('#173c32',8,-47,64,13);
    g.font='bold 12px serif';g.textAlign='center';g.fillStyle='#faf2d6';
    g.fillText('WINES',40,-36);
    rect('#ccc8ac',8,-31,42,25);
    rect('#536d68',10,-29,38,21);
    rect('#9bafa0',11,-28,36,18);
    for(const shelfY of [-23,-17,-11]){
      rect('#d3d0b6',11,shelfY,36,1);
      for(let centerX=14;centerX<=44;centerX+=5){
        rect('#396744',centerX,shelfY-5,1,2);
        rect('#27563c',centerX-1,shelfY-3,3,3);
        rect('#e6dfbf',centerX,shelfY-2,1,1);
      }
    }
    rect('#ccc8ac',53,-31,19,31);
    rect('#30584a',55,-29,15,29);
    rect('#89a69d',57,-27,11,15);
    rect('#1c4035',57,-9,11,7);
    rect('#eee6c6',67,-13,2,3);
  }
  g.restore();
}

export const cafeAwningDepth=1.275;
