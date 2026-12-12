// SPDX-License-Identifier: AGPL-3.0-only
import * as THREE from './vendor/three/three.module.js';
import {createCat} from './vendor/three-cats/cat.js';
import {createThreeInteriorScene} from './three-interior-scene.js';
import {createStorefrontStreet} from './three-storefront-street.js';
import {lavatoryDoorPanels} from './lavatory.js?v=staff-room-1';
import {createThreeBlueNoteSpatial} from './three-blue-note-spatial.js';
import {CLERK_HEIGHT} from './counter-dimensions.js';
import {checkoutScale,modelAt,till,records,fakeDoor,fakeDoorTargetAngle,blueNoteToiletDoor,blueNoteDoor,blueNoteBins,wallRecordRacks,blueNoteStairs,counter,counterOverhang,stairWallThickness,clerk,stairRun,flightDrop,basementFloor,computerFloor,shopCat,catState,instrumentDesk,instrumentClerk,instrumentTill,keyboardTables,amplifiers,pedalCase} from './blue-note-interior.js';

import {drawCylinder,drawRod,drawCounterClerk} from './pub-interior.js?v=bar-taps-1';
import {drawComputerShop} from './blue-note-computers.js';


const storefront={
  doorX:blueNoteDoor.x,
  panes:[1.2,3.7,9.4,11.9].map(x=>({x:x+.09,y:.96,z:.09,w:2.27,h:1.83})),
  preparationPoints:[[3.7,2.4],[11.9,2.4],[8,6]]
};

const cream='#f5dcac',ink='#141c28',brass='#d7a268';
const cabinet='#253b50',surface='#61949b',trim='#94b9bf';
const counterBaseHeight=1.02,countertopThickness=.11;
const fixtureTop=counterBaseHeight+countertopThickness;
function panel(width,height,background,paint){
  const image=document.createElement('canvas');
  image.width=width;image.height=height;
  const g=image.getContext('2d');
  g.fillStyle=background;g.fillRect(0,0,width,height);
  paint(g);
  return image;
}
function lettering(g,words,x,y,size,color){
  g.font='bold '+size+'px sans-serif';g.fillStyle=color;g.fillText(words,x,y);
}
function neonGuitar(){
  return panel(640,256,'#101923',g=>{
    g.save();g.translate(212,150);g.rotate(-.43);
    g.lineJoin='round';g.lineCap='round';g.shadowBlur=16;
    const tube=(path,color,width)=>{
      const line=new Path2D(path);
      g.shadowColor=color;g.strokeStyle=color;g.lineWidth=width;g.stroke(line);
      g.strokeStyle='#fff2de';g.lineWidth=1.4;g.stroke(line);
    };
    tube('M 43 -15 Q 16 -18 10 -44 Q -16 -38 -24 -22 C -44 -10 -68 -40 -92 -17 C -129 17 -95 64 -58 57 Q -34 53 -15 42 Q 4 34 26 42 Q 63 51 68 14 Q 45 24 35 8','#ff5395',6);
    tube('M 28 7 L 233 2 L 252 -11 L 277 -10 L 268 7 L 237 14 L 30 19 Z','#47ddff',5);
    tube('M -62 15 L 34 11 M -60 22 L 34 15','#ffc377',3);
    for(let x=52;x<230;x+=16)g.fillRect(x,6,1,7);
    g.restore();
    lettering(g,'BLUE NOTE',24,36,23,'#73e7ec');
  });
}
// Each wall bay is painted once, including the separate jackets, labels and shelf edges.
const titles=['Side Street','Low Tide','Night Shift','Open Circuit','Two Steps','Sunday Blue',
  'Daybreak','In Motion','Cross Town','First Light','Small Hours','Out West'];
// Drawn in jacket coordinates. Interior contours reveal the sleeve color.
const coverSilhouettes=[
  // Gaunt undead face with ragged hair, hollow eyes and a broken grin.
  'M12 45 L17 23 L12 29 L19 13 L25 16 L26 7 L33 11 L40 4 L44 10 L53 6 L53 14 L61 12 L58 23 L65 42 L56 36 L59 51 L49 42 L47 51 L40 57 L31 54 L25 47 L24 41 L16 50 L19 35 Z M23 25 L35 29 L31 34 L24 32 Z M41 29 L53 24 L51 32 L44 34 Z M36 34 L32 41 L40 39 Z M29 43 L34 45 L35 43 L40 45 L45 41 L43 48 L38 50 L32 48 Z',
  // Raised fist with curled fingers and a thumb across the palm.
  'M25 56 L25 47 L17 36 L15 23 Q15 18 21 18 L23 28 L23 14 Q24 9 30 11 L32 24 L32 10 Q35 5 40 10 L41 23 L42 12 Q47 8 50 14 L50 25 L52 17 Q58 14 59 21 L58 32 L51 43 L47 47 L47 56 Z M27 32 L39 24 L51 27 L50 30 L40 29 L32 36 Z',
  // Pump in profile, with an arched sole and narrow heel.
  'M9 19 L16 13 Q26 23 35 33 Q40 40 47 38 L53 35 Q56 41 65 43 Q70 45 68 50 L44 50 Q38 50 32 41 Q26 30 22 31 Q19 32 18 49 L18 53 L14 53 L14 40 Q15 29 9 19 Z',
  // Electric guitar, angled from the lower bout to the headstock.
  'M12 40 Q13 33 22 33 Q29 33 27 24 Q35 21 35 30 L51 14 L52 9 L60 4 L65 9 L59 17 L55 18 L38 35 Q43 38 49 30 Q50 41 39 44 Q35 45 32 52 Q26 60 17 54 Q9 49 12 40 Z M20 41 L22 39 L29 46 L27 48 Z',
  // Flame tongues curling around a cutout ember.
  'M37 57 Q17 56 16 43 Q15 34 24 23 Q22 35 29 34 Q36 27 32 19 Q30 12 42 4 Q39 14 47 21 Q56 29 51 37 Q57 35 59 26 Q69 47 52 55 Q46 58 37 57 Z M35 51 Q28 47 34 40 Q37 37 38 32 Q39 38 44 42 Q49 49 41 52 Z'
];
let silhouettePaths;

function recordBayLayout(width){
  const columns=Math.floor((width-13)/83);
  return {width,columns,left:Math.floor((width-(columns-1)*83-76)/2)};
}
function recordBay(genre,offset,{width,columns,left}=recordBayLayout(512)){
  silhouettePaths??=coverSilhouettes.map(path=>new Path2D(path));
  const colors=['#df8059','#d8b857','#71a5aa','#bd7583','#8587b5','#99ac79'];
  return panel(width,336,cabinet,g=>{
    lettering(g,genre,12,27,21,cream);
    for(let row=0;row<3;row++){
      const top=40+row*97;
      for(let col=0;col<columns;col++){
        const n=offset+row*(columns===9?10:columns)+col,x=left+col*83;
        g.save();g.translate(x,top);g.fillStyle=colors[(n*5+row)%6];g.fillRect(0,0,76,76);
        g.fillStyle=ink;
        const design=n%(4+coverSilhouettes.length);
        if(design===0){
          g.beginPath();g.arc(38,33,25,0,Math.PI*2);g.fill();
          g.fillStyle=cream;g.beginPath();g.arc(38,33,6,0,Math.PI*2);g.fill();
        }else if(design===1){
          for(let j=0;j<5;j++)g.fillRect(7+j*12,10+j%3*7,7,36-j%3*6);
        }else if(design===2){
          g.beginPath();g.moveTo(4,52);g.lineTo(47,9);g.lineTo(70,52);g.fill();
          g.fillStyle=cream;g.fillRect(15,30,47,4);
        }else if(design===3){
          for(let j=0;j<5;j++){g.beginPath();g.arc(25,24,7+j*6,-1.5,2.2);g.strokeStyle=ink;g.lineWidth=2;g.stroke();}
        }else g.fill(silhouettePaths[design-4],'evenodd');
        lettering(g,titles[n%titles.length],4,69,10,ink);g.restore();
      }
      g.fillStyle=trim;g.fillRect(0,top+76,width,4);
      g.fillStyle=ink;g.fillRect(0,top+80,width,4);
    }
  });
}
const basementSideWall='#375153',basementEndWall='#354849';
// Neutral head height includes its pivot and the crown of the hair.
const doraScale=CLERK_HEIGHT/(1.52+.196+.086);
function drawDora(box,face){
  const {x,z}=instrumentClerk;
  const {box:block,face:localFace}=modelAt(box,face,x,basementFloor,z,doraScale);
  const skin='#c58d73',tee='#804653',denim='#37383d',creamPrint='#e4d3b0';
  for(const side of [-1,1]){
    const leg=side*.135;
    block(leg-.09,.16,-.09,.18,.78,.21,denim);
    block(leg-.095,.19,-.10,.19,.065,.23,'#616067');
    block(leg-.09,.025,-.17,.18,.16,.28,'#27272c');
    block(leg-.095,0,-.18,.19,.034,.30,'#88827a');
    block(leg-.06,.048,-.174,.085,.025,.008,'#726d68');
    block(side*.29-.063,1.00,-.09,.126,.35,.17,skin);
    block(side*.29-.083,1.26,-.11,.166,.18,.21,tee);
    block(side*.29-.085,1.25,-.115,.17,.045,.22,'#985f68');
  }
  block(-.235,.89,-.14,.47,.56,.30,tee);
  // A cream sound-wave print below the pick necklace.
  for(const [i,height] of [.045,.095,.065,.14,.08,.11,.045].entries())
    block(-.137+i*.042,1.12-height/2,-.145,.026,height,.008,creamPrint);
  for(const side of [-1,1])
    drawRod(localFace,{x:side*.09,y:1.45,z:-.15},{x:0,y:1.30,z:-.156},.008,'#33292b');
  localFace([{x:-.048,y:1.32,z:-.166},{x:.048,y:1.32,z:-.166},
    {x:.037,y:1.277,z:-.166},{x:0,y:1.235,z:-.166},{x:-.037,y:1.277,z:-.166}],'#ffd34a');
  drawCylinder(localFace,0,1.435,0,.082,.13,skin);
}

function drawDoraHead({face:headFace}){
  const skin='#c58d73';
  drawCylinder(headFace,0,0,0,.13,.22,skin,skin,.155);
  for(const side of [-1,1]){
    drawCylinder(headFace,side*.059,.115,-.13,.016,.017,'#34292b');
    const hoop=Array.from({length:10},(_,i)=>{
      const angle=i*Math.PI/5;
      return {x:side*.15+.027*Math.cos(angle),y:.058+.034*Math.sin(angle),z:-.03};
    });
    hoop.forEach((p,i)=>drawRod(headFace,p,hoop[(i+1)%hoop.length],.006,'#dbdce0'));
  }
  drawRod(headFace,{x:-.028,y:.061,z:-.135},{x:.03,y:.064,z:-.135},.006,'#995e58');
  drawCylinder(headFace,0,.196,0,.16,.086,'#30282a');
  for(let i=0;i<14;i++){
    const a=i*Math.PI/7;
    drawCylinder(headFace,.14*Math.cos(a),.145+.04*Math.max(0,-Math.sin(a))+.012*(i%2),
      .14*Math.sin(a),.049,.085,i%3?'#30282a':'#443437','#443437',.038);
  }
}
function createDoraHead(scene,builder,material){
  const head=new THREE.Mesh(builder.build(drawDoraHead),material);
  head.scale.setScalar(doraScale);
  head.position.set(instrumentClerk.x,basementFloor+1.52*doraScale,-instrumentClerk.z);
  scene.add(head);
  const tilt=.12;
  const turnDelay=()=>20000+Math.random()*10000;
  let from=tilt,to=tilt,start=performance.now(),nextTurn=start+turnDelay();
  head.rotation.z=tilt;
  return {
    update(){
      const now=performance.now();
      if(now>=nextTurn){
        from=to;
        if(from===0)to=Math.random()<.5?-tilt:tilt;
        else to=Math.random()<.5?-from:0;
        start=now;
        nextTurn=now+turnDelay();
      }
      head.rotation.z=THREE.MathUtils.lerp(from,to,THREE.MathUtils.smoothstep(now-start,0,800));
    },
    dispose(){head.removeFromParent();head.geometry.dispose();}
  };
}
function drawPedalCase(box,face){
  const {x,z,w,d,h}=pedalCase,y=basementFloor,frame='#38464b';
  box(x,y,z,w,.32,d,frame);
  box(x,y+.32,z+d-.04,w,h-.32,.04,'#79736c');
  for(const side of [x,x+w-.06])box(side,y+.32,z,.06,h-.32,d,frame);
  box(x,y+h-.06,z,w,.06,d,frame);
  box(x+w/2-.018,y+.32,z,.036,h-.32,.03,frame);
  box(x+w/2+.05,y+1.02,z-.028,.026,.16,.035,'#c6c9c3');
  const finishes=['#c65944','#527caa','#c29542','#588163','#8e6097','#bcb7a8','#607477','#c47d48'];
  for(let row=0;row<3;row++){
    const top=y+.46+row*.57;
    box(x+.06,top-.04,z+.035,w-.12,.04,d-.08,'#b1aca0');
    for(let col=0;col<10;col++){
      const variant=(col+row*3)%4,width=.18+.05*variant,depth=.20+.032*variant;
      const cx=x+.28+col*(w-.56)/9,front=z+.09,body=.085+.012*variant;
      box(cx-width/2,top,front,width,body,depth,finishes[(col+row*3)%finishes.length]);
      drawCylinder(face,cx,top+body,front+.055,.023,.019,'#909799','#d2d3cb');
      for(let knob=0;knob<2+variant%2;knob++)
        drawCylinder(face,cx-width*.28+knob*.057,top+body,front+depth-.052,.021,.028,'#25282a','#46494a');
    }
  }
}
function drawInstrumentShop({box,quad,face}){
  const floor=basementFloor;
  quad(0,floor,0,16,14,'#706258');
  box(-.1,floor,0,.1,-floor,14,basementSideWall);
  box(16,floor,0,.1,-floor,14,basementSideWall);
  box(0,floor,-.1,16,-floor,.1,basementEndWall);
  box(0,floor,14,16,-floor,.1,basementEndWall);
  const door=blueNoteToiletDoor;
  for(const panel of lavatoryDoorPanels(door.z,door.halfWidth,false,door.icon,.8)){
    const {w,h,color}=panel,x=door.x-.01,y=floor+panel.y,z=panel.x;
    face([{x,y,z},{x,y,z:z+w},{x,y:y+h,z:z+w},{x,y:y+h,z}],color);
  }
  const colors=['#ad4936','#e0ad55','#438781','#67394b'];
  const steelSide=[[-.06,.64],[-.14,.62],[-.20,.58],[-.225,.52],[-.22,.46],
    [-.19,.41],[-.17,.37],[-.17,.33],[-.19,.29],[-.245,.23],[-.28,.17],
    [-.29,.10],[-.28,.04],[-.25,-.015],[-.19,-.055],[-.11,-.078]];
  const steelOutline=[[0,.645],...steelSide,[0,-.085],...steelSide.slice().reverse().map(([x,y])=>[-x,y])];
  for(let i=0;i<12;i++){
    // Facing this wall from the shop, the lowest x is on the right.
    const x=1+i*1.25,bass=i>=8,steel=i===0,y=floor+(bass?.925:1);
    const outline=steel?steelOutline:[[-.10,.64],[-.22,.70],[-.25,.48],[-.16,.33],[-.28,.18],[-.27,.03],
      [-.16,-.08],[.13,-.08],[.27,.02],[.28,.18],[.16,.35],[.24,.53],[.22,.64],[.10,.53]];
    // Fan triangles keep the cutaways on either side of the neck.
    const point=([dx,dy])=>({x:x+dx,y:y+dy,z:.31});
    for(let n=0;n<outline.length;n++)
      face([point([0,.30]),point(outline[n]),point(outline[(n+1)%outline.length])],steel?'#afbec1':colors[i%4]);
    if(steel){
      // Concentric metal rings and grille slots distinguish the resonator.
      for(const [radius,tint,depth] of [[.178,'#e1e6e4',.312],[.154,'#748589',.314],[.118,'#bcc8c9',.316]]){
        const disc=Array.from({length:24},(_,j)=>{
          const a=j*Math.PI/12;
          return {x:x+radius*Math.cos(a),y:y+.22+radius*Math.sin(a),z:depth};
        });
        face(disc,tint);
      }
      for(const offset of [-.09,-.045,.045,.09])
        box(x+offset-.009,y+.15,.317,.018,.14,.002,'#506165');
    }else{
      // Negative x is the viewer's right on this display wall.
      for(const [dx,dy] of [[-.166,.17],[-.166,.065]]){
        const rim=Array.from({length:10},(_,n)=>{
          const angle=n*Math.PI/5;
          return {x:x+dx+.027*Math.cos(angle),y:y+dy+.027*Math.sin(angle),z:.312};
        });
        const cap=rim.map(p=>({...p,z:.343}));
        for(let n=0;n<rim.length;n++){
          const next=(n+1)%rim.length;
          face([rim[n],rim[next],cap[next],cap[n]],'#393735');
        }
        face(cap,'#d4c9ae');
      }
    }
    const neck=bass?1.27:.85;
    box(x-.055,y+.48,.26,.11,neck,.07,'#aa7950');
    box(x-.08,y+.48+neck,.26,.16,.21,.07,'#d6ad70');
    box(x-.11,y+.2,.31,.22,.06,.03,'#e1d9cb');
    for(let n=0;n<(bass?4:6);n++)
      box(x-.04+n*(bass?.027:.016),y+.23,.345,.004,neck+.38,.008,'#c5c1ae');
  }
  for(const {x,z,w,d,h,style} of amplifiers){
    if(style==='bass'||style==='tower'){
      const gripX=x+w/2-.14,gripY=floor+h*.58;
      for(const side of [-1,1]){
        const sideZ=side<0?z:z+d;
        for(const mountX of [gripX,gripX+.245])
          box(mountX,gripY,sideZ+(side<0?-.06:0),.035,.045,.06,'#585b60');
        box(gripX,gripY,sideZ+(side<0?-.085:.06),.28,.045,.025,'#313338');
      }
    }
    if(style==='compact'||style==='mini'||style==='tower'){
      box(x,floor,z,w,h,d,'#151619');
      const grilleHeight=style==='tower'?256:96;
      const grille=panel(128,grilleHeight,'#232528',g=>{
        const speakers=style==='tower'?[64,192]:[48];
        for(const cy of speakers){
          const radius=style==='tower'?52:39;
          for(const [scale,color] of [[1,'#64666a'],[.93,'#111214'],[.79,'#383a3c'],[.32,'#1a1b1d']]){
            g.fillStyle=color;
            g.beginPath();g.arc(64,cy,radius*scale,0,2*Math.PI);g.fill();
          }
        }
        g.fillStyle='#535457';
        for(let y=2;y<grilleHeight;y+=5)
          for(let u=(y%2)*2;u<128;u+=5)g.fillRect(u,y,1,1);
      });
      const front=x-.003,low=floor+.05*h,high=floor+.95*h;
      face([{x:front,y:high,z:z+.035*d,u:0,v:0},{x:front,y:high,z:z+.965*d,u:128,v:0},
        {x:front,y:low,z:z+.965*d,u:128,v:grilleHeight},{x:front,y:low,z:z+.035*d,u:0,v:grilleHeight}],cream,grille);
      // Recessed top controls leave the full front available for the grille.
      box(x+w*.18,floor+h,z+d*.14,w*.30,.008,d*.72,'#37393b');
      for(let knob=0;knob<3;knob++)
        drawCylinder(face,x+w*.32,floor+h+.008,z+d*(.28+knob*.2),d*.029,.026,'#1b1c1e','#929396');
      continue;
    }
    const bass=style==='bass';
    box(x,floor,z,w,h,d,bass?'#24262a':'#3c322b');
    const grille=panel(128,128,bass?'#313539':'#756857',g=>{
      const cones=bass?[[36,36],[92,36],[36,92],[92,92]]:[[64,64]];
      for(const [cx,cy] of cones){
        const radius=bass?25:49;
        g.fillStyle=bass?'#202226':'#493e34';
        g.beginPath();g.arc(cx,cy,radius,0,2*Math.PI);g.fill();
        g.fillStyle='#302e2c';
        g.beginPath();g.arc(cx,cy,radius*.36,0,2*Math.PI);g.fill();
      }
      g.fillStyle=bass?'#606369':'#ac9778';
      for(let i=0;i<128;i+=4){g.fillRect(i,0,1,128);g.fillRect(0,i,128,1);}
    });
    const front=x-.003,low=floor+.07,high=floor+h-.18;
    face([{x:front,y:high,z:z+.05,u:0,v:0},{x:front,y:high,z:z+d-.05,u:128,v:0},
      {x:front,y:low,z:z+d-.05,u:128,v:128},{x:front,y:low,z:z+.05,u:0,v:128}],cream,grille);
    box(x-.012,high+.025,z+.05,.014,.10,d-.1,bass?'#777c80':'#ac966c');
    for(let knob=0;knob<5;knob++)
      box(x-.035,high+.055,z+.13+knob*.115,.025,.047,.047,'#202124');
    if(!bass){
      for(const dz of [-.15,.12])box(x+w*.45,floor+h,z+d/2+dz,.075,.045,.03,'#56585a');
      box(x+w*.45,floor+h+.045,z+d/2-.15,.075,.035,.30,'#28292b');
    }
  }
  for(const [index,{x,z,w,d}] of keyboardTables.entries()){
    box(x,floor+.84,z,w,.18,d,index===0?'#242a33':'#454443');
    const panelZ=z+d-.10;
    const buttonCount=index===0?6:8;
    for(let button=0;button<buttonCount;button++)
      box(x+w/2-.36+button*.12,floor+1.02,panelZ-.035,.095,.025,.07,'#54585c','#92979a');
    drawCylinder(face,x+w-.16,floor+1.02,panelZ,.034,.014,'#27292b');
    drawCylinder(face,x+w-.16,floor+1.034,panelZ,.023,.012,'#cc1725','#ff5054');
    const left=x+w*.23,right=x+w*.77,middle=z+d/2,steel='#474b50';
    for(const [foot,top,offset] of [[left,right,-.026],[right,left,.026]]){
      drawRod(face,{x:foot,y:floor+.033,z:middle+offset},{x:top,y:floor+.81,z:middle+offset},.026,steel);
      for(const [support,y] of [[foot,floor+.033],[top,floor+.81]]){
        drawRod(face,{x:support,y,z:z+.06},{x:support,y,z:z+d-.06},.031,steel);
        for(const end of [z+.06,z+d-.14])
          drawRod(face,{x:support,y,z:end},{x:support,y,z:end+.08},.033,'#26282b');
      }
    }
    drawRod(face,{x:x+w/2,y:floor+.4215,z:middle-.06},{x:x+w/2,y:floor+.4215,z:middle+.06},.047,'#6d7275');
    const key=(w-.16)/28;
    for(let i=0;i<28;i++){
      const right=x+w-.08-i*key,back=z+d-.2;
      const left=right-key+.006;
      const hasSharp=![2,6].includes(i%7);
      const followsSharp=i%7!==0&&i%7!==3;
      const rearLeft=hasSharp?right-key*.70:left;
      const rearRight=followsSharp?right-key*.25:right;
      box(left,floor+1.02,back-.52,right-left,.04,.20,'#e9e4cf');
      box(rearLeft,floor+1.02,back-.32,rearRight-rearLeft,.04,.32,'#e9e4cf');
      if(hasSharp)box(right-key*1.25,floor+1.02,back-.32,key*.55,.04,.32,'#26272a');
    }
  }
  const {x,z,w,d}=instrumentDesk;
  box(x,floor,z,w,counterBaseHeight,d,cabinet);
  box(x,floor+counterBaseHeight,z-counterOverhang,w+counterOverhang,countertopThickness,d+2*counterOverhang,trim,surface);
  instrumentTill.draw(box,floor+fixtureTop);
  drawDora(box,face);
}
function drawRoom({box,quad,face}){
  function hanging(x,y,z,dx,dz,h,image){
    const w=image.width,v=image.height;
    face([{x,y:y+h,z,u:0,v:0},{x:x+dx,y:y+h,z:z+dz,u:w,v:0},
      {x:x+dx,y,z:z+dz,u:w,v},{x,y,z,u:0,v}],cream,image);
  }
  const wood='#684737',oak='#ab805c',wall='#41575a';
  const [upper,lower]=blueNoteStairs;
  const stairOuterWall='#718489',stairDivider='#596e73';
  drawComputerShop({box,quad,face,hanging,panel,stairOuterWall,stairDivider});
  drawInstrumentShop({box,quad,face});
  drawPedalCase(box,face);
  // A separate soffit hides the undersides of the upstairs fixtures.
  // Its two panels meet at the stairwell corner and leave both flights clear.
  const ceiling=-.24,frontOfStairs=upper.z-stairWallThickness;
  quad(0,ceiling,0,16,frontOfStairs,'#464e50');
  quad(0,ceiling,frontOfStairs,upper.x,14-frontOfStairs,'#464e50');
  for(const [x,z] of [[2,3],[10,3],[2,7],[10,7],[2,11]]){
    box(x,ceiling-.07,z,4,.07,.18,'#778486');
    box(x+.06,ceiling-.10,z+.025,3.88,.03,.13,'#ffe3aa');
  }
  for(const [x,label] of [[6.775,'GUITARS'],[14.275,'BASSES']]){
    const sign=panel(224,48,ink,g=>lettering(g,label,10,37,38,cream));
    hanging(x,basementFloor+3.05,.04,-2.8,0,.6,sign);
  }
  box(upper.x,basementFloor,upper.z-stairWallThickness,upper.w,-basementFloor,stairWallThickness,basementEndWall);
  // A continuous mid-tone separates the divider at the turn from the outer walls.
  box(upper.x,basementFloor,upper.z+upper.d,stairRun,computerFloor-basementFloor,lower.z-upper.z-upper.d,stairDivider,stairDivider,wall);
  box(lower.x,basementFloor,lower.z,.08,ceiling-basementFloor,lower.d,basementSideWall);
  const concrete='#73797b';
  quad(0,0,0,16,lower.z,concrete);quad(0,0,lower.z,lower.x,lower.d,concrete);
  box(-.1,0,0,.1,4.5,14,wall);box(16,0,0,.1,computerFloor,14,wall);
  box(0,0,14,upper.x,computerFloor,.1,wall);
  box(upper.x,0,14,upper.w,computerFloor,.1,stairOuterWall);
  quad(0,4.5,0,16,upper.z,'#383d3c');quad(0,4.5,upper.z,upper.x,14-upper.z,'#383d3c');
  for(const z of [3,7,11])box(1,4.43,z,8,.04,.08,'#ffe3aa');
  let edge=0;
  for(const {x,y,w,h} of storefront.panes){
    box(edge,0,-.1,x-edge,4.5,.1,wall);
    box(x,0,-.1,w,y,.1,wall);
    box(x,y+h,-.1,w,4.5-y-h,.1,wall);
    edge=x+w;
    for(const jamb of [x-.09,x+w])box(jamb,.85,.02,.09,2.05,.06,wood);
    for(const rail of [.85,y+h])box(x,rail,.02,w,.11,.06,wood);
  }
  box(edge,0,-.1,16-edge,4.5,.1,wall);
  const doorLeft=blueNoteDoor.x-blueNoteDoor.w/2,leafWidth=blueNoteDoor.w-.24;
  box(doorLeft,0,.02,blueNoteDoor.w,2.75,.12,wood);
  box(doorLeft+.12,.14,.15,leafWidth,2.48,.04,'#375364');
  box(doorLeft+.12,.14,.2,leafWidth,.57,.035,oak);
  box(doorLeft+blueNoteDoor.w-.38,1,.24,.045,.42,.08,brass);
  function topEdges(x,z,w,d){
    for(const [ax,az,bx,bz] of [[x,z,x+w,z],[x+w,z,x+w,z+d],
      [x+w,z+d,x,z+d],[x,z+d,x,z]]){
      face([{x:ax,y:counterBaseHeight,z:az},{x:bx,y:counterBaseHeight,z:bz},
        {x:bx,y:fixtureTop,z:bz},{x:ax,y:fixtureTop,z:az}],surface);
    }
  }
  function topFace(x,z,w,d,image){
    const u=image?.width??1,v=image?.height??1;
    face([{x,y:fixtureTop,z,u:0,v},{x:x+w,y:fixtureTop,z,u,v},
      {x:x+w,y:fixtureTop,z:z+d,u,v:0},{x,y:fixtureTop,z:z+d,u:0,v:0}],surface,image);
  }
  // The wall stand and its flat display share album artwork.
  const genres=[['ROCK','SOUL','BLUES','INDIE'],['LIVES & BOOTLEGS','METAL & PUNK']];
  wallRecordRacks.forEach(({x,z,w,d},index)=>{
    const rightWall=x>0;
    const top=fixtureTop;
    box(x,0,z,w,counterBaseHeight,d,cabinet);
    topEdges(x,z,w,d);
    const bayLength=d/genres[index].length;
    const gap=rightWall?.02:.05,panelLength=bayLength-gap,panelHeight=rightWall?2.15:1.72;
    const layout=recordBayLayout(rightWall?Math.round(336*panelLength/panelHeight):512);
    genres[index].forEach((genre,i)=>{
      const start=z+i*bayLength;
      const image=recordBay(genre,index*31+i*7,layout);
      if(rightWall)hanging(15.91,top+.16,start+bayLength-.01,0,-panelLength,panelHeight,image);
      else hanging(.12,top+.16,start,0,panelLength,panelHeight,image);
      if(i>0){
        const stripStart=start-(rightWall?gap/2:gap);
        box(rightWall?15.91:.11,top+.16,stripStart,.01,panelHeight,gap,surface);
      }
      const slots=Math.floor(bayLength/.52),spacing=bayLength/slots,size=spacing-.065;
      const width=256,height=Math.round(width*bayLength/w);
      const lid=panel(width,height,surface,g=>{
        const coverWidth=size*width/w,coverHeight=size*height/bayLength;
        for(let slot=0;slot<slots;slot++){
          const u=layout.left+(slot%layout.columns)*83,v=40+((1+Math.floor(slot/layout.columns))%3)*97;
          const near=(slot*spacing+.03)*height/bayLength;
          g.save();
          g.translate(width/2,height-near-coverHeight/2);
          g.rotate(rightWall?Math.PI/2:-Math.PI/2);
          g.drawImage(image,u,v,76,76,-coverHeight/2,-coverWidth/2,coverHeight,coverWidth);
          g.restore();
        }
      });
      topFace(x,start,w,bayLength,lid);
    });
  });
  const singlesArtwork=recordBay('FRESH SINGLES',47);
  hanging(.32,1.2,13.95,3.3,0,2.17,singlesArtwork);
  hanging(4.7,2.22,13.94,4.85,0,1.94,neonGuitar());
  blueNoteBins.forEach(({x,z,w,d},i)=>{
    box(x+.1,0,z+.1,w-.2,.64,d-.2,cabinet);
    box(x,.64,z,w,.33,d,surface);
    for(let col=0;col<8;col++)for(let row=0;row<11;row++){
      const colors=['#d8ad78','#485960','#b45e52','#657c85','#b9b397'];
      box(x+.07+col*.52,.94,z+.08+row*.11,.48,.42+row*.012,.027,colors[(i+col+row)%5]);
    }
  });
  const {x,z,w,d}=counter;
  box(x,0,z,w,counterBaseHeight,d,cabinet);
  box(x,counterBaseHeight,z-counterOverhang,w+.06,countertopThickness,d+2*counterOverhang,surface);
  for(let i=0;i<6;i++)box(x+.1+i*w/6,.12,z-.016,w/6-.17,.74,.016,'#39566c');
  till.draw(box,fixtureTop);
  const stack=modelAt(box,face,records.x,fixtureTop,records.z,checkoutScale);
  const recordColors=['#bd404f','#438f98','#9975b0','#dba249'];
  recordColors.forEach((color,i)=>{
    const left=-.34+i*.012,base=i*.013,front=-.315;
    stack.box(left,base,front,.65,.013,.63,color);
    const y=base+.0131,u=10+i*83,v=40;
    stack.face([{x:left,y,z:front+.63,u,v},{x:left+.65,y,z:front+.63,u:u+76,v},
      {x:left+.65,y,z:front,u:u+76,v:v+76},{x:left,y,z:front,u,v:v+76}],color,singlesArtwork);
  });
  drawCounterClerk({box,face},clerk,'rocker');
  const metal='#384851',steel='#adb9ba';
  box(upper.x,0,upper.z-stairWallThickness,upper.w,computerFloor,stairWallThickness,stairOuterWall);
  // The lintel sits on the room side of the opening. The floor above
  // supplies its top, and the divider supplies the face between flights.
  const lintelBack=upper.x-.12,lintelBottom=2.65;
  const lintelFace=(x,start,end)=>face([
    {x,y:lintelBottom,z:start},{x,y:lintelBottom,z:end},
    {x,y:computerFloor,z:end},{x,y:computerFloor,z:start}
  ],wall);
  lintelFace(lintelBack,14,upper.z);
  lintelFace(upper.x,upper.z,upper.z+upper.d);
  lintelFace(upper.x,lower.z,14);
  quad(lintelBack,lintelBottom,upper.z,.12,14-upper.z,wall);
  face([{x:lintelBack,y:lintelBottom,z:upper.z},{x:upper.x,y:lintelBottom,z:upper.z},
    {x:upper.x,y:computerFloor,z:upper.z},{x:lintelBack,y:computerFloor,z:upper.z}],wall);
  for(const {x,z,w,d,direction} of blueNoteStairs){
    const run=.29,rise=.18,steps=17;
    const height=steps*rise*direction,end=x+steps*run;
    for(let i=0;i<steps;i++){
      const depth=x+i*run,top=(i+1)*rise*direction;
      box(depth,top-rise-.05,z,run,rise+.05,d,'#49575e','#899497');
      box(depth+.012,top+.002,z,.025,.008,d,'#c3ccc8');
    }
    box(end,height-.18,z,x+w-end,.18,d,metal,'#899497');
    const railZ=z+d-.12;
    drawRod(face,{x:x+.05,y:.93,z:railZ},{x:end,y:height+.93,z:railZ},.036,steel);
    for(let i=1;i<steps;i+=4){
      const y=.93+direction*i*rise,depth=x+i*run;
      drawRod(face,{x:depth,y,z:railZ},{x:depth,y:y-.07,z:z+d},.022,metal);
    }
  }
  const end=upper.x+stairRun;
  // Complete the upward switchback over the basement entrance.
  box(end,flightDrop-.18,upper.z+upper.d,16-end,.18,14-upper.z-upper.d,metal,'#899497');
  for(let i=0;i<17;i++){
    const x=end-(i+1)*.29,top=flightDrop+(i+1)*.18;
    box(x,top-.21,lower.z,.29,.21,lower.d,'#49575e','#899497');
    box(x+.265,top+.002,lower.z,.025,.008,lower.d,'#c3ccc8');
  }
  drawRod(face,{x:end,y:flightDrop+.93,z:13.88},{x:lower.x,y:2*flightDrop+.93,z:13.88},.036,steel);
  box(end,-flightDrop-.18,upper.z,16-end,.18,lower.z-upper.z,metal);
  for(let i=0;i<17;i++){
    const x=end-(i+1)*.29,top=-flightDrop-(i+1)*.18;
    box(x,top-.21,upper.z,.29,.21,upper.d,'#49575e','#899497');
    box(x+.265,top+.002,upper.z,.025,.008,upper.d,'#c3ccc8');
  }
  drawRod(face,{x:end,y:-flightDrop+.93,z:upper.z+.12},
    {x:upper.x,y:basementFloor+.93,z:upper.z+.12},.036,steel);
}
function fakeDoorArtwork(side){
  const reveal=side==='reveal';
  return panel(320,560,reveal?'#100d20':'#304650',g=>{
    g.textAlign='center';
    if(!reveal){
      g.fillStyle='#20323c';g.fillRect(12,12,296,536);
      g.strokeStyle='#799298';g.lineWidth=4;g.strokeRect(19,19,282,522);
      g.fillStyle='#eed99e';g.fillRect(41,128,238,68);
      lettering(g,'FAKE DOOR',160,174,36,'#20262b');
      // Opposite faces read left to right from opposite ends of the leaf.
      const handleX=side==='inside'?320-245-42:245;
      g.fillStyle='#bed0d2';g.fillRect(handleX,285,42,12);
      return;
    }
    g.translate(0,-28);
    g.lineCap='round';g.lineJoin='round';g.shadowBlur=12;
    g.shadowColor='#ff289d';lettering(g,'WE TOLD YOU',160,100,39,'#ff88ce');
    g.shadowColor='#00cffc';lettering(g,"IT'S FAKE!",160,159,48,'#99faff');
    g.translate(161,340);g.rotate(-.15);
    g.strokeStyle=g.shadowColor='#ffbb32';g.lineWidth=7;
    g.beginPath();g.ellipse(0,0,106,112,0,0,2*Math.PI);g.stroke();
    for(const side of [-1,1]){
      g.strokeStyle=g.shadowColor='#ffdc62';g.beginPath();
      g.moveTo(side*65,-44);g.lineTo(side*32,-31);g.lineTo(side*63,-22);g.stroke();
      g.strokeStyle=g.shadowColor='#52e7ff';g.beginPath();
      g.moveTo(side*88,-22);g.quadraticCurveTo(side*120,-20,side*127,-3);
      g.quadraticCurveTo(side*119,12,side*88,-22);g.stroke();
    }
    g.strokeStyle=g.shadowColor='#ff458e';g.beginPath();g.moveTo(-80,-4);
    g.quadraticCurveTo(0,18,78,-5);g.bezierCurveTo(59,112,-48,131,-80,-4);g.stroke();
    g.fillStyle='#ffe8d4';g.fillRect(-29,10,22,25);g.fillRect(-3,11,20,18);
    g.fillStyle='#ff539c';g.beginPath();g.ellipse(8,72,28,11,-.2,0,2*Math.PI);g.fill();
  });
}
function playDoorChuckle(audioContext,output){
  const now=audioContext.currentTime;
  // Three little "heh" sounds and a higher, squeaky last one.
  for(const [offset,pitch,duration] of [[0,345,.13],[.17,384,.12],[.32,355,.15],[.54,420,.19]]){
    const start=now+offset,end=start+duration;
    const voice=audioContext.createOscillator();
    voice.type='sawtooth';
    voice.frequency.setValueAtTime(pitch*.88,start);
    voice.frequency.exponentialRampToValueAtTime(pitch*1.09,start+.035);
    voice.frequency.exponentialRampToValueAtTime(pitch*.79,end);
    const envelope=audioContext.createGain();
    envelope.gain.setValueAtTime(0,start);
    envelope.gain.linearRampToValueAtTime(.18,start+.025);
    envelope.gain.exponentialRampToValueAtTime(.001,end);
    envelope.connect(output);
    const formants=[770,1950,3100].map(frequency=>{
      const filter=audioContext.createBiquadFilter();
      filter.type='bandpass';filter.Q.value=3;
      filter.frequency.setValueAtTime(frequency,start);
      filter.frequency.linearRampToValueAtTime(frequency*.9,end);
      voice.connect(filter);filter.connect(envelope);
      return filter;
    });
    voice.onended=()=>{voice.disconnect();for(const filter of formants)filter.disconnect();envelope.disconnect();};
    voice.start(start);voice.stop(end);
  }
}

export function createBlueNoteScene({streetScene}={}){
  let spatial,playChuckle;
  const room=createThreeInteriorScene({name:'blue-note',drawRoom,createExtras({scene,camera,builder,material:roomMaterial}){
    const doraHead=createDoraHead(scene,builder,roomMaterial);
    const cat=createCat(THREE,{scene,camera,state:catState,rotationY:.83,
      position:new THREE.Vector3(shopCat.x,basementFloor+fixtureTop,-shopCat.z),refDistance:shopCat.radius+2.2});
    const street=createStorefrontStreet(scene,storefront,{streetScene});
    const geometry=new THREE.PlaneGeometry(1,1);
    function doorArtworkMaterial(side){
      const texture=new THREE.CanvasTexture(fakeDoorArtwork(side));
      texture.colorSpace=THREE.SRGBColorSpace;
      return new THREE.MeshBasicMaterial({map:texture,toneMapped:false});
    }
    const neonPanel=new THREE.Mesh(geometry,doorArtworkMaterial('reveal'));
    neonPanel.scale.set(fakeDoor.w,fakeDoor.h,1);
    neonPanel.rotation.y=-Math.PI/2;
    neonPanel.position.set(fakeDoor.x-.012,computerFloor+fakeDoor.h/2,-fakeDoor.z);
    let listener,chuckle;
    playChuckle=context=>{
      if(!context||context.state==='closed')return;
      if(!chuckle){
        THREE.AudioContext.setContext(context);
        listener=new THREE.AudioListener();
        camera.add(listener);
        chuckle=new THREE.PositionalAudio(listener);
        chuckle.setRefDistance(1.5);
        chuckle.setNodeSource(context.createGain());
        neonPanel.add(chuckle);
        camera.updateMatrixWorld(true);
        neonPanel.updateMatrixWorld(true);
      }
      playDoorChuckle(context,chuckle.source);
    };
    const hinge=new THREE.Group();
    hinge.position.set(fakeDoor.hingeX,computerFloor,-fakeDoor.hingeZ);
    hinge.rotation.y=fakeDoor.closedAngle;
    const doorGeometry=new THREE.BoxGeometry(fakeDoor.w,fakeDoor.h,fakeDoor.depth);
    const doorEdge=new THREE.MeshBasicMaterial({color:'#304650',toneMapped:false});
    const outerFace=doorArtworkMaterial('outside'),innerFace=doorArtworkMaterial('inside');
    const doorLeaf=new THREE.Mesh(doorGeometry,[doorEdge,doorEdge,doorEdge,doorEdge,outerFace,innerFace]);
    doorLeaf.position.set(fakeDoor.w/2,fakeDoor.h/2,0);
    hinge.add(doorLeaf);
    scene.add(neonPanel,hinge);
    spatial=createThreeBlueNoteSpatial(doorLeaf);
    let lastDoorFrame;
    const loader=new THREE.TextureLoader();
    const posters=[];
    const [upper,lower]=blueNoteStairs;
    function addPoster(band,width,height,x,y,z,rotation=0){
      const texture=loader.load(new URL(`./assets/blue-note-${band}.png`,import.meta.url).href);
      texture.colorSpace=THREE.SRGBColorSpace;
      const poster=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({map:texture,toneMapped:false}));
      poster.scale.set(width,height,1);
      poster.position.set(x,y,z);
      poster.rotation.y=rotation;
      scene.add(poster);
      posters.push(poster);
    }
    let left=upper.x+.24;
    for(const [band,aspect] of [['fault-choir',2/3],['paper-satellites',2/3],['radioactive-cows',3/4]]){
      const height=2.3,width=height*aspect;
      addPoster(band,width,height,left+width/2,2.95,-upper.z+stairWallThickness+.012);
      left+=width+.20;
    }
    // Face the approaching player from the end wall at the basement stair turn.
    const landingPosters=['tin-pan-riot','radioactive-cows-cowbell','night-ferry'];
    const landingWidth=lower.z+lower.d-upper.z;
    landingPosters.forEach((band,i)=>{
      const z=upper.z+(i+.5)*landingWidth/landingPosters.length;
      addPoster(band,1.12,1.68,upper.x+upper.w-.012,1.6-flightDrop,-z,-Math.PI/2);
    });
    for(const [progress,entranceBand,basementBand] of [
      [.28,'the-rattletraps','velvet-static'],[.73,'brass-orbit','low-tide']
    ]){
      const x=upper.x+stairRun*progress,rise=flightDrop*progress;
      addPoster(entranceBand,1.12,1.68,x,1.6-rise,-(lower.z+lower.d)+.012);
      addPoster(basementBand,1.12,1.68,x,basementFloor+rise+1.6,-upper.z-.012,Math.PI);
    }
    const material=new THREE.MeshBasicMaterial({color:'#7295aa',transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide,toneMapped:false});
    const cabinetGlass=new THREE.Mesh(geometry,material);
    cabinetGlass.scale.set(pedalCase.w-.12,pedalCase.h-.38,1);
    cabinetGlass.position.set(pedalCase.x+pedalCase.w/2,basementFloor+.32+cabinetGlass.scale.y/2,-pedalCase.z-.012);
    scene.add(cabinetGlass);
    for(const {x,y,z,w,h} of storefront.panes){
      const pane=new THREE.Mesh(geometry,material);
      pane.position.set(x+w/2,y+h/2,-z);pane.scale.set(w,h,1);scene.add(pane);
    }
    return {
      prepare:(renderer,frame)=>street.prepare(renderer,frame),
      update(frame){
        const now=performance.now(),target=fakeDoorTargetAngle(frame.currentVenue);
        const step=lastDoorFrame===undefined?Infinity:(now-lastDoorFrame)*.004;
        const remaining=target-hinge.rotation.y;
        hinge.rotation.y=Math.abs(remaining)<=step?target:hinge.rotation.y+Math.sign(remaining)*step;
        frame.currentVenue.fakeDoorAngle=hinge.rotation.y;
        lastDoorFrame=now;
        doraHead.update();cat.update(frame);street.update(frame);
      },
      dispose(){
        if(chuckle){
          chuckle.disconnect();chuckle.gain.disconnect();chuckle.removeFromParent();
          listener.gain.disconnect();listener.removeFromParent();
        }
        doorGeometry.dispose();doorEdge.dispose();
        for(const face of [outerFace,innerFace]){face.map.dispose();face.dispose();}
        for(const poster of [...posters,neonPanel]){poster.material.map.dispose();poster.material.dispose();}
        doraHead.dispose();cat.dispose();street.dispose();geometry.dispose();material.dispose();
      }
    };
  },actorsFor:()=>[]});
  room.spatial=spatial;
  room.playChuckle=playChuckle;
  return room;
}
