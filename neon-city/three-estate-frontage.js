// SPDX-License-Identifier: AGPL-3.0-only
import {friesWindow} from './fries-window.js';
import {estateFrontDoorCenter,estateStreetDoor} from './takeaway-frontage.js';

import {menuLetters} from './fries-menu-letters.js';
import {ShapeUtils,Vector2} from './vendor/three/three.module.js';

// Filled outlines in the same cap-height coordinates as the menu typeface.
const soldD=[[4,0,4,66,25,66,36,65,45,61,52,54,56,45,57,34,56,22,52,12,45,5,36,1,25,0],
  [17,11,25,11,33,13,39,18,42,25,43,34,42,42,39,49,33,53,25,55,17,55]];
const soldTriangles=[];
let pen=0;
for(const char of 'SOLD'){
  const contours=(menuLetters.bold[char]??soldD).map(coords=>{
    const points=[];
    for(let i=0;i<coords.length;i+=2)points.push(new Vector2(pen+coords[i],coords[i+1]));
    return points;
  });
  const points=contours.flat();
  for(const indices of ShapeUtils.triangulateShape(contours[0],contours.slice(1))){
    soldTriangles.push(indices.map(i=>points[i]));
  }
  pen=Math.max(...points.map(p=>p.x))+4;
}
const soldWidth=pen-4;

// The threshold is the local origin. All dimensions are in street world units.
export function drawEstateFrontage({face,box},span){
  const left=-span*estateFrontDoorCenter/80,right=left+span;
  const jamb=estateStreetDoor.width/2,head=estateStreetDoor.height,displayHead=2.1;
  const windowTop=-friesWindow.y/9,fasciaBase=windowTop+.07;
  const enamel='#324e58',metal='#9b8a74',sky='#202644';
  function slab(x,y,w,h,front,color,thickness=.015){
    box(x,y,-front,w,h,thickness,color);
  }
  function shape(points,front,color){
    face(points.map(([x,y])=>({x,y,z:-front})),color);
  }
  function strokeOutline(x,y,u,v,weight){
    const length=Math.hypot(u-x,v-y),ox=(v-y)*weight/(2*length),oy=(x-u)*weight/(2*length);
    return [[x+ox,y+oy],[u+ox,v+oy],[u-ox,v-oy],[x-ox,y-oy]];
  }

  const letters={
    H:['0004','0222','2024'],O:['0020','2024','2404','0400'],
    M:['0004','0412','1224','2420'],E:['2000','0004','0424','0222'],
    S:['2404','0402','0222','2220','2000'],4:['0402','0222','2420'],
    A:['0003','0314','1423','2320','0121'],L:['0400','0020'],
  };
  function wordGeometry(word){
    const outlines=[];
    Array.from(word).forEach((ch,i)=>{
      for(const stroke of letters[ch]){
        const [a,b,c,d]=Array.from(stroke,Number);
        outlines.push(strokeOutline(i*.35+a*.102,b*.102,i*.35+c*.102,d*.102,.045));
      }
    });
    const xs=outlines.flatMap(points=>points.map(([x])=>x));
    const min=Math.min(...xs);
    return {outlines,min,width:Math.max(...xs)-min};
  }

  // A run of glazed display cases fits to the left of the existing doorway.
  // The narrow return on its right holds one column of property sheets.
  function display(start,end,count){
    const w=end-start,pitch=(w-.14)/count;
    slab(start,0,w,fasciaBase,.04,enamel);
    slab(start+.065,.17,w-.13,displayHead-.17,.065,'#647d82');
    for(let i=0;i<count;i++){
      const cx=start+.07+(i+.5)*pitch;
      const scale=Math.min(1,pitch/1.15),pw=1.03*scale,ph=1.44*scale;
      const x=cx-pw/2,lowerY=(displayHead-ph)/2+.04;
      const upperY=(lowerY+windowTop)/2;
      for(const [row,y] of [lowerY,upperY].entries()){
        const design=i+row;
        function patch(u,v,a,b,front,color){slab(x+u*pw,y+v*ph,a*pw,b*ph,front,color,.002);}
        slab(x,y,pw,ph,.085,'#f6efdc');
        patch(.064,.35,.872,.58,.091,sky);
        patch(.064,.35,.872,.10,.094,'#31463f');
        patch(design%2?.21:.74,.85,.032,.023,.094,'#d4dbef');
        const terraces=design%3+1,house=.69/terraces;
        for(let k=0;k<terraces;k++){
          const u=.155+k*house,eave=.62+(design%2)*.055;
          patch(u,.42,house,eave-.42,.098,['#756477','#805b63','#626c80'][design%3]);
          shape([[x+u*pw,y+eave*ph],[x+(u+house*.28)*pw,y+(eave+.14)*ph],
            [x+(u+house*.7)*pw,y+(eave+.14)*ph],[x+(u+house)*pw,y+eave*ph]],.102,'#312e45');
          patch(u+house*.14,.49,house*.23,.079,.104,'#ffd78e');
          patch(u+house*.61,.42,house*.18,.14,.104,enamel);
        }
        patch(.07,.225,.48,.052,.091,enamel);
        patch(.07,.132,.78,.025,.091,metal);
        const sold=start===left?(row===1&&i===1)||(row===0&&i===3):row===0;
        if(sold){
          const unit=.90*pw/soldWidth,angle=Math.PI/12;
          for(const triangle of soldTriangles){
            shape(triangle.map(p=>{
              const dx=(p.x-soldWidth/2+.16*(p.y-33))*unit,dy=p.y*unit;
              return [cx+dx*Math.cos(angle)-dy*Math.sin(angle),
                y+.33*ph+dx*Math.sin(angle)+dy*Math.cos(angle)];
            }),.117,'#b31c23');
          }
        }
      }
      if(i>0)slab(start+.07+i*pitch-.012,.17,.024,displayHead-.24,.11,metal);
    }
  }
  display(left,-jamb,Math.max(1,Math.round((-jamb-left)/1.25)));
  display(jamb,right,1);
  slab(-jamb,0,2*jamb,head,.065,'#a5b5b4',.055);
  slab(-.43,.82,.86,head-.82-.08,.08,'#829da2');
  const trim=.045;
  for(const x of [-jamb-trim,jamb])slab(x,0,trim,head,.105,enamel,.05);
  slab(-jamb-trim,head,2*(jamb+trim),trim,.105,enamel,.05);

  // Two stand-offs leave room for a hand behind the street-side pull.
  for(const y of [.91,1.35])slab(-.42,y,.045,.04,.17,'#636f70',.095);
  slab(-.425,.86,.055,.58,.20,'#39494c',.035);

  slab(-jamb,head,2*jamb,fasciaBase-head,.04,enamel);
  slab(left+.065,head,span-.13,windowTop-head,.065,'#647d82');
  slab(left+.065,displayHead,-jamb-left-.065,head-displayHead,.065,'#647d82');
  slab(jamb,displayHead,right-jamb-.065,head-displayHead,.065,'#647d82');

  // A shallow backlit case, centred between the door lintel and the fascia.
  const panelWidth=2*(jamb+trim),panelHeight=.53;
  const panelY=(head+trim+windowTop-panelHeight)/2;
  slab(-panelWidth/2,panelY,panelWidth,panelHeight,.13,'#283c42',.065);
  slab(-jamb,panelY+.035,2*jamb,panelHeight-.07,.136,'#edcb92');
  const prices=['68000','92000','87500'];
  const segments=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];
  const bars={a:[0,2,1,2],b:[1,2,1,1],c:[1,1,1,0],d:[0,0,1,0],
    e:[0,0,0,1],f:[0,1,0,2],g:[0,1,1,1]};
  for(const [i,price] of prices.entries()){
    const cx=(i-1)*.337,y=panelY+.064;
    slab(cx-.151,y,.302,.40,.143,'#fff0d0');
    const roof=.235+.025*(i%2);
    slab(cx-.112,y+.17,.224,roof-.17,.15,enamel,.002);
    shape([[cx-.136,y+roof],[cx,y+roof+.091],[cx+.136,y+roof]],.15,enamel);
    slab(cx-.075,y+.195,.038,.039,.155,'#ffdd91',.002);
    slab(cx+.04,y+.169,.038,.062,.155,'#ffdd91',.002);
    for(const [column,digit] of Array.from(price).entries()){
      const x=cx-.115+column*.05;
      for(const segment of segments[digit]){
        const [a,b,c,d]=bars[segment];
        shape(strokeOutline(x+a*.033,y+.044+b*.035,x+c*.033,y+.044+d*.035,.011),.15,enamel);
      }
    }
  }
  slab(-jamb,panelY+panelHeight-.04,2*jamb,.009,.156,'#fff7df',.002);

  slab(left,fasciaBase,span,.66,.12,enamel);
  const words=['HOMES','4','ALL'].map(wordGeometry),logoWidth=.64,gap=.22;
  const groupWidth=words.reduce((width,word)=>width+gap+word.width,logoWidth);
  const groupLeft=(left+right-groupWidth)/2;
  const logoX=groupLeft+logoWidth/2,logoY=fasciaBase+.11;
  // A gold gable over two cream walls, with an open doorway between them.
  shape([[logoX-.32,logoY+.22],[logoX,logoY+.47],[logoX,logoY+.37],
    [logoX-.32,logoY+.12]],.129,'#e4b56b');
  shape([[logoX,logoY+.47],[logoX+.32,logoY+.22],[logoX+.32,logoY+.12],
    [logoX,logoY+.37]],.129,'#e4b56b');
  for(const side of [-1,1]){
    const inner=logoX+side*.075,outer=logoX+side*.23;
    shape([[inner,logoY],[outer,logoY],[outer,logoY+.14],[inner,logoY+.26]],.129,'#fff0d1');
  }
  let wordLeft=groupLeft+logoWidth+gap;
  for(const word of words){
    for(const outline of word.outlines){
      shape(outline.map(([x,y])=>[wordLeft+x-word.min,fasciaBase+.13+y]),.129,'#fff0d1');
    }
    wordLeft+=word.width+gap;
  }
}
