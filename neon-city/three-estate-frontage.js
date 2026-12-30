// SPDX-License-Identifier: AGPL-3.0-only
import {estateFrontDoorWidth} from './takeaway-frontage.js';

// Storefront coordinates use the same 80-unit wall panel as frontageEntrance.
// Positive relief projects out of the wall, toward the pavement.
export function drawEstateFrontage({box},door){
  function panel(x,y,w,h,back,front,color){
    box(x-door,y,-front,w,h,front-back,color);
  }
  panel(0,0,80,48,.002,.028,'#375661');
  panel(2,34,76,12,.028,.075,'#e8e3d6');
  drawEstateLetters('HOMES 4 ALL',40,42.1,1.4,(x,y,w,h)=>panel(x,y,w,h,.075,.094,'#28444b'));
  panel(3,5,47,26,.028,.055,'#92acaf');
  for(const x of [6,20,34])for(const y of [8,19]){
    panel(x,y,11,9,.055,.072,'#f5efdd');
    panel(x+1,y+4,9,4,.072,.079,'#91adba');
    panel(x+3,y+4,5,3,.079,.086,'#ae7964');
    panel(x+2,y+2,7,.7,.072,.08,'#76807b');
  }
  panel(door-estateFrontDoorWidth/2,0,estateFrontDoorWidth,32,.028,.073,'#d5d4ca');
  panel(door-8.5,8,17,22,.073,.085,'#809da3');
  panel(door+5.5,8,1,5,.085,.15,'#465e63');
}

export function drawEstateLetters(text,center,topRow,unit,stroke){
  const glyphs={
    H:['101','101','111','101','101'], O:['111','101','101','101','111'],
    M:['10001','11011','10101','10001','10001'], E:['111','100','110','100','111'],
    S:['111','100','111','001','111'], 4:['101','101','111','001','001'],
    A:['010','101','111','101','101'], L:['100','100','100','100','111'],
    T:['111','010','010','010','010'], F:['111','100','110','100','100'],
    N:['1001','1101','1011','1001','1001'], Y:['101','101','010','010','010']
  };
  const letters=Array.from(text,letter=>glyphs[letter]);
  const advance=rows=>(rows?.[0].length??2)+1;
  let left=center-(letters.reduce((sum,rows)=>sum+advance(rows),0)-1)*unit/2;
  for(const rows of letters){
    rows?.forEach((row,i)=>{
      for(const run of row.matchAll(/1+/g)){
        stroke(left+run.index*unit,topRow-i*unit,run[0].length*unit,unit);
      }
    });
    left+=advance(rows)*unit;
  }
}
