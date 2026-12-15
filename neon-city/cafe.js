// SPDX-License-Identifier: AGPL-3.0-only
import {frontageVenue} from './takeaway-frontage.js';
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
    const door=side===front?64.5:62.5;
    const frame='#293d42',chrome='#b6c4bb',cream='#fff1c9',red='#903528';
    rect(frame,0,-50,80,50);
    // Glazed oxblood tiles wrap the piers and the apron below the window.
    for(let row=0;row<8;row++)for(let col=0;col<16;col++)
      rect((row+col)%3?'#71332f':'#803932',col*5,-32+row*4,4.8,3.75);

    // Enamel fascia with a raised cream wordmark and swept pinstripes.
    rect('#56272c',0,-49,80,16);rect(red,1,-48,78,13);
    rect(chrome,0,-50,80,1);rect('#f1c781',0,-34.6,80,.6);
    for(const end of [false,true]){
      for(let i=0;i<3;i++){
        const length=10-i*2;
        rect('#f5b774',end?77-length:3,-44+i*2,length,.75);
      }
    }
    g.font='italic 900 16px sans-serif';g.textAlign='center';
    g.fillStyle='#52232a';g.fillText('FRIES',40.6,-35.5);
    g.fillStyle=cream;g.fillText('FRIES',40,-36.4);

    // Warm tiled kitchen seen through a steel-framed display window.
    rect(chrome,3,-31,48,23);rect(frame,4,-30,46,21);
    const light=g.createLinearGradient(0,-29,0,-10);
    light.addColorStop(0,'#ffe7a6');light.addColorStop(1,'#a97a53');
    rect(light,5,-29,44,18);
    for(let y=-26;y<-15;y+=3)rect('#cbac80',5,y,44,.25);
    for(let x=9;x<49;x+=5)rect('#cbac80',x,-29,.25,14);
    rect('#697273',7,-28,31,2);rect('#a8aca0',9,-26,27,1);
    rect('#fff4bd',10,-25,25,.7);
    for(let i=0;i<4;i++){
      const x=8+i*7;
      rect('#665d50',x,-17,6,3);rect('#efb04e',x+.6,-16.5,4.8,1);
      rect('#4a4742',x+4.8,-20,.7,3.5);
    }
    for(const [i,tint] of ['#ae4433','#f2dbae','#bc842f','#654138'].entries()){
      rect(tint,39+i*2,-18,1.4,4);rect(cream,39.4+i*2,-19,.6,1);
    }
    rect('#f4dec2',5,-14,44,1);rect('#536466',5,-13,44,3);
    rect(frame,26,-30,1,21);rect(chrome,2,-8,50,1.4);
    // A glazed door with a brass pull and a ribbed steel kick plate.
    rect(chrome,door-9.5,-31,19,31);rect(frame,door-8.5,-30,17,29);
    rect('#68736b',door-7,-28,14,19);rect('#354d50',door-6.4,-27.4,12.8,17.8);
    rect('#82918a',door-6.4,-27.4,12.8,2);
    rect('#f4c476',door+5.1,-15,1,6);rect(chrome,door-7,-7,14,5);
    for(let y=-6;y<-2;y++)rect('#7c8c87',door-7,y,14,.3);
    rect('#eee3c9',door-9.5,-1,19,1);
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
    g.translate(farHalfX,0);
    if(frontageVenue(b,side===flank)==='FRIES'){fries();return;}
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
    g.imageSmoothingEnabled=false;
    g.drawImage(graffiti[b.seed%graffiti.length],cornerHalfX+4,-46,72,40.5);
    g.imageSmoothingEnabled=true;
    g.translate(farHalfX,0);
    if(frontageVenue(b,side===flank)==='FRIES'){fries();return;}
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
