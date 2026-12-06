// SPDX-License-Identifier: AGPL-3.0-only
import {CLERK_HEIGHT} from './counter-dimensions.js';
import {computerTill,modelAt,computerFloor,computerDisplays,gameBins,computerDesk,computerClerk,blueNoteStairs,stairRun} from './blue-note-interior.js';
import {drawRod,drawCylinder} from './pub-interior.js?v=bar-taps-1';

const cabinet='#253b50',top='#61949b',brass='#d7a268',ink='#262632';
const jacketColors=['#da7756','#ddaf55','#659da7','#a16d99','#7985b4'];
const computerWidths=[.88,.64,.68,.88,.80,.94];
const computerRow=[0,1,2,3,0,1,2,3,4,5];
const screenHeight=.38,crtScale=(screenHeight*4/3)/.60,crtWidth=.80*crtScale;

function drawNewComputer(block,kind){
  const allInOne=kind===4,w=computerWidths[kind];
  const shell=allInOne?'#d5c6a7':'#4a505d';
  const keyColor=allInOne?'#a79b89':'#c4c4ba';
  const deck=allInOne?.055:.095;
  block(-w/2,0,.03,w,deck,allInOne?.275:.44,shell);
  for(let row=0;row<4;row++){
    for(let col=0;col<12;col++)
      block(-.365+col*.061+(row%2)*.012,deck,.095+row*.048,.052,.019,.038,keyColor);
  }
  block(-.19,deck,.045,.38,.018,.034,keyColor);
  if(allInOne){
    // A compact upright computer with the disk drive built into its chin.
    block(-.29,0,.40,.58,.045,.46,'#796e5e');
    block(-.33,.045,.36,.66,.70,.36,shell);
    block(-.29,.08,.72,.58,.62,.20,'#b9ab90');
    block(-.28,.252,.351,.56,.432,.014,'#796e5e');
    block(-.245,.284,.342,.49,.3675,.012,'#9caea4');
    block(-.245,.618,.337,.49,.022,.008,'#e0e2d0');
    block(-.176,.404,.336,.276,.161,.008,'#454d52');
    block(-.166,.414,.331,.256,.125,.008,'#dde0ce');
    block(-.20,.135,.351,.065,.04,.012,'#9d6051');
    block(.012,.134,.35,.24,.028,.014,ink);
  }else{
    // A wide keyboard micro with a separate color monitor and function keys.
    block(-w/2,deck,.29,w,.055,.18,shell);
    for(let i=0;i<5;i++)block(-.35+i*.12,.15,.31,.085,.02,.047,'#ba8262');
    block(-.21,0,.59,.42,.075,.27,'#363a40');
    block(-.37,.075,.50,.74,.54,.29,'#aaa9a1');
    block(-.29,.12,.79,.58,.44,.15,'#92938f');
    block(-.315,.116,.49,.63,.456,.018,'#41434b');
    block(-.26,.149,.48,.52,.39,.016,'#29305a');
    // Pixel-art sunset on the monitor.
    block(.095,.38,.474,.095,.079,.008,'#e4ac72');
    for(let col=0;col<16;col++){
      const h=.05+.019*Math.abs(5-col%10);
      block(-.26+col*.0325,.149,.473,.0325,h,.009,'#847bad');
    }
  }
}

function computerBench(block,kind){
  if(kind>=4){drawNewComputer(block,kind);return;}
  const shell=['#c2a883','#b9b7ae','#242431','#e1dfcc'][kind];
  // The deep CRT sits behind the machine, with a front bezel and phosphor raster.
  const crtPart=(x,y,z,w,h,d,color)=>{
    block(x*crtScale,y,z,w*crtScale,h,d,color);
  };
  crtPart(-.32,.0,.50,.64,.07,.35,ink);
  const caseWidth=crtWidth;
  const bezelWidth=.69*crtScale;
  block(-caseWidth/2,.07,.48,caseWidth,.57,.44,shell);
  block(-bezelWidth/2,.125,.467,bezelWidth,.455,.018,'#41434a');
  crtPart(-.30,.16,.454,.60,screenHeight,.018,kind===3?'#19342b':'#20283e');
  const phosphor=kind===3?'#8dc18b':'#919bd0';
  if(kind===1){
    crtPart(-.30,.16,.448,.60,.04,.008,'#967049');
    for(const [x,y] of [[-.19,.30],[.07,.35],[.16,.35]])crtPart(x,y,.448,.08,.035,.008,'#cb9049');
    crtPart(-.08,.20,.447,.035,.06,.009,'#d97a68');
  }else{
    for(let row=0;row<4;row++)crtPart(-.26,.475-row*.048,.448,.18+(row%3)*.1,.014,.008,phosphor);
  }
  if(kind===1){
    // Two-tone front-loading console, dark controller ports and cartridge flap.
    const w=computerWidths[kind];
    block(-w/2,0,.08,w,.10,.36,'#595963');
    block(-w/2,.10,.08,w,.15,.36,shell);
    block(-.28,.16,.072,.37,.068,.012,'#686872');
    block(.15,.105,.07,.085,.14,.375,ink);
    for(const x of [.12,.23])block(x,.035,.069,.072,.035,.015,'#171921');
    return;
  }
  const w=computerWidths[kind];
  block(-w/2,0,.035,w,.09,.39,shell);
  block(-w/2,.09,.23,w,kind===0?.085:.045,.195,shell);
  for(let row=0;row<3;row++)for(let col=0;col<10;col++){
    const x=-w*.45+col*w*.078;
    block(x,.091,.075+row*.05,w*.063,.018,.038,kind===0?'#554438':kind===3?'#797978':'#535366');
  }
  block(-.15,.091,.042,.30,.015,.022,ink);
  if(kind===2){
    ['#cb5758','#ddad48','#73a374','#609db9'].forEach((c,i)=>block(.17+i*.031,.136,.27,.027,.005,.13,c));
  }else if(kind===3){
    for(let i=0;i<3;i++)block(.25+i*.044,.136,.28,.025,.009,.075,'#b65549');
  }else{
    for(let i=0;i<5;i++)block(-.30+i*.04,.176,.31,.025,.005,.065,'#92816e');
  }
}

function drawClerk(worldBox,worldFace){
  const {box:part,face}=modelAt(worldBox,worldFace,computerClerk.x,0,computerClerk.z,CLERK_HEIGHT/1.88);
  const skin='#c68e73',hair='#50343b',teal='#408486';
  for(const dx of [-.18,.025]){
    part(dx,.08,-.08,.15,.76,.21,'#42405a');
    part(dx-.014,0,-.16,.18,.12,.31,'#333440');
  }
  part(-.23,.80,-.12,.46,.62,.29,teal);
  part(-.10,1.28,-.126,.20,.14,.019,'#e6d3af');
  part(-.15,1.12,-.14,.09,.10,.016,'#79a8a4');
  for(const dx of [-.31,.225]){
    part(dx,1.09,-.10,.10,.28,.21,teal);
    part(dx,.90,-.09,.10,.22,.16,skin);
  }
  drawCylinder(face,0,1.40,0,.105,.14,skin);
  drawCylinder(face,0,1.51,0,.178,.30,skin);
  drawCylinder(face,0,1.75,0,.19,.13,hair);
  drawCylinder(face,0,1.54,.15,.14,.24,hair);
  // Eyes sit on the face behind open wire rims; the arms return to the temples.
  for(const side of [-1,1]){
    const cx=side*.069;
    part(cx-.014,1.678,-.168,.028,.017,.012,'#513936');
    const rim=[[.050,.020],[.041,.034],[-.041,.034],[-.050,.020],
      [-.046,-.016],[-.032,-.030],[.032,-.030],[.046,-.016]]
      .map(([dx,dy])=>({x:cx+dx,y:1.689+dy,z:-.187}));
    rim.forEach((pt,i)=>drawRod(face,pt,rim[(i+1)%rim.length],.0045,ink));
    drawRod(face,{x:side*.118,y:1.709,z:-.187},{x:side*.177,y:1.70,z:.014},.005,ink);
  }
  part(-.024,1.699,-.190,.048,.008,.008,ink);
  part(-.042,1.57,-.17,.08,.012,.012,'#995c61');
}

// Full-bleed illustrations for the printed cassette cartons.
function cassetteCovers(panel){
  const jackets=[
    ['ORBIT RUN','#201443','#af376f','#66e0e9'],['LAST LAP','#272058','#ed6652','#ffd05c'],
    ['KEEP OF ASH','#232e53','#778bbb','#ffe6a3'],['DEEP SIGNAL','#072949','#197e85','#f2bf61']
  ];
  return jackets.map(([title,night,horizon,light],index)=>panel(96,132,night,g=>{
    const sky=g.createLinearGradient(0,0,0,132);
    sky.addColorStop(0,night);sky.addColorStop(1,horizon);g.fillStyle=sky;g.fillRect(0,0,96,132);
    const paint=(color,path)=>{g.fillStyle=color;g.fill(new Path2D(path));};
    const disc=(x,y,r,color)=>{g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill();};
    if(index===0){
      for(let i=0;i<27;i++)disc(i*31%96,20+i*17%104,i%4===0?1.2:.55,'#fff4cd');
      disc(73,49,16,'#e79d78');
      paint(light,'M12 111 L41 71 L53 78 Z');
      paint('#d7d7ec','M26 82 L66 40 L58 74 L70 84 L48 79 L34 93 L38 77 Z');
      paint('#435487','M42 75 L62 47 L52 72 Z');
    }else if(index===1){
      disc(60,54,20,light);
      paint(night,'M0 65 L15 53 L27 61 L40 49 L62 66 L76 55 L96 63 V75 H0 Z');
      paint('#372b45','M38 66 H53 L96 126 H0 Z');
      paint(light,'M47 69 H48 L44 85 H41 Z M38 95 H42 L34 119 H26 Z');
      paint('#e63e52','M16 94 L24 84 L31 72 L54 71 L65 84 L72 89 L68 98 L19 101 Z');
      paint('#80d5df','M30 83 L34 74 L52 74 L59 82 Z');
      paint('#ffeaba','M20 91 L32 90 L30 94 L18 95 Z M56 88 L67 87 L65 91 L54 92 Z');
    }else if(index===2){
      disc(68,48,19,light);
      paint('#505782','M0 84 L22 51 L42 75 L57 61 L96 90 V132 H0 Z');
      paint(night,'M0 108 L17 90 L30 89 V65 H26 L36 46 L46 65 H42 V78 H47 V74 H53 V78 H59 V58 H56 L65 39 L74 58 H71 V87 L96 105 V132 H0 Z');
      g.fillStyle=light;
      for(const [x,y] of [[35,70],[63,66],[62,79],[49,85]])g.fillRect(x,y,3,6);
    }else{
      for(let i=0;i<17;i++)disc(i*31%96,30+i*19%86,1+i%3,'#498e98');
      paint('#72c8ab','M77 44 L87 35 L92 34 L90 41 L82 47 L87 48 L84 50 L75 48 L68 53 L70 47 L63 46 L69 44 Z');
      paint('#213449','M0 107 Q20 79 34 99 Q50 119 67 94 L96 81 V132 H0 Z');
      paint(light,'M14 84 Q14 74 29 72 L37 71 V61 H47 V69 L58 70 Q72 71 77 78 L87 71 V90 L76 84 Q56 99 25 91 Z');
      for(const x of [30,42,54,66])disc(x,79,3,'#225566');
    }
    g.fillStyle='#f7e9c6';g.font='italic bold 15px sans-serif';g.fillText(title,5,19,86);
    g.fillRect(5,122,36,2);g.fillRect(5,126,22,1);
  }));
}

export function drawComputerShop({box:worldBox,quad,face:worldFace,hanging,panel,stairOuterWall,stairDivider}){
  const box=(x,y,z,...args)=>worldBox(x,y+computerFloor,z,...args);
  const face=(vertices,...args)=>worldFace(vertices.map(p=>({...p,y:p.y+computerFloor})),...args);
  const [upper,lower]=blueNoteStairs;
  quad(0,computerFloor,0,16,upper.z,'#777879');
  quad(0,computerFloor,upper.z,upper.x,14-upper.z,'#777879');
  // The stairwell stays open above the turn and both flights.
  box(-.1,0,0,.1,4.5,14,'#41575a');box(16,0,0,.1,4.5,14,'#41575a');
  box(0,0,-.1,16,4.5,.1,'#465c60');box(0,0,14,upper.x,4.5,.1,'#465c60');
  box(upper.x,0,14,upper.w,4.5,.1,stairOuterWall);
  box(upper.x,0,upper.z-.1,upper.w,4.5,.1,stairOuterWall);
  // The landing wall and divider form one L up to the ceiling.
  // Draw its exposed faces so the two arms meet without an overlapping cap.
  const roomEdge=upper.x,insideEdge=roomEdge+.10,outerEdge=roomEdge+upper.w;
  const dividerFront=upper.z+upper.d,dividerBack=lower.z,ceilingHeight=4.5;
  function wallFace(x1,z1,x2,z2,color){
    face([{x:x1,y:0,z:z1},{x:x2,y:0,z:z2},
      {x:x2,y:ceilingHeight,z:z2},{x:x1,y:ceilingHeight,z:z1}],color);
  }
  wallFace(roomEdge,upper.z,roomEdge,dividerBack,'#41575a');
  wallFace(insideEdge,upper.z,insideEdge,dividerFront,'#41575a');
  wallFace(insideEdge,dividerFront,outerEdge,dividerFront,stairDivider);
  wallFace(roomEdge,dividerBack,outerEdge,dividerBack,stairDivider);
  // Only the landing wall and the span above the turn are exposed underneath.
  quad(roomEdge,computerFloor,upper.z,insideEdge-roomEdge,dividerFront-upper.z,'#41575a');
  quad(roomEdge+stairRun,computerFloor,dividerFront,upper.w-stairRun,dividerBack-dividerFront,stairDivider);
  quad(0,computerFloor+ceilingHeight,0,16,14,'#383d3c');
  for(const z of [2.3,6.1,10.1])box(2,4.43,z,7,.04,.10,'#ffe3aa');

  const counterHeight=1.02,cap=.11,shelf=counterHeight+cap;
  function drawCounter({x,z,w,d}){
    box(x,0,z,w,counterHeight,d,cabinet);
    box(x,counterHeight,z,w,cap,d,top);
  }
  drawCounter(computerDesk);
  computerDisplays.forEach(({x,z,w,d},side)=>{
    drawCounter({x,z,w,d});
    // Bench coordinates run across each machine and back towards its wall.
    const bays=side?4:computerRow.length;
    const bayWidth=d/(side?4:8);
    const widths=computerWidths.map(w=>Math.max(w,crtWidth));
    const gap=(bayWidth-(widths[0]+widths[1])/2)/2;
    let nextEdge=z+bayWidth/2-widths[0]/2;
    for(let bay=0;bay<bays;bay++){
      const kind=side?1:computerRow[bay];
      const width=widths[kind];
      const center=side?z+(bay+.5)*bayWidth:nextEdge+width/2;
      nextEdge+=width+gap;
      const point=(across,y,back)=>({x:side?x+back:x+w-back,y:shelf+y,z:center+(side?-across:across)});
      const block=(a,y,b,width,height,depth,color)=>{
        const p=point(side?a+width:a,y,side?b:b+depth);
        box(p.x,p.y,p.z,depth,height,width,color);
      };
      if(!side||bay===0){
        computerBench(block,kind);
        continue;
      }
      if(bay===1){
        for(const [i,a] of [-.99,-.43,.13,.69].entries()){
          const grip=['#bd554b','#d09b50','#414954','#576c9b'][i];
          const height=[.20,.16,.18,.16][i];
          const gripWidth=i<2?.14:.11;
          block(a,0,.21,.34,.085,.34,i%2?'#666673':ink);
          block(a+.13,.085,.33,.06,height,.06,'#a3a6a4');
          block(a+.16-gripWidth/2,.085+height,.36-gripWidth/2,gripWidth,i<2?.11:.12,gripWidth,grip);
          block(a+.03,.085,.23,.07,.03,.07,'#d17254');
          if(i>=2)block(a+.24,.085,.23,.07,.03,.07,grip);
        }
      }else if(bay===2){
        for(const [i,a] of [-1.17,-.57,.03,.63].entries()){
          const shell=['#c5c4ba','#adaeb6','#494558','#c1b79d'][i];
          block(a,0,.24,.55,.065,.24,shell);block(a+.025,.065,.26,.50,.012,.20,ink);
          block(a+.09,.078,.28,.046,.015,.14,'#797986');block(a+.044,.078,.326,.14,.016,.046,'#797986');
          const buttons=['#d45150','#a74951','#d9a450','#65a4ad'][i];
          for(const offset of [.36,.43])block(a+offset,.078,.29+(i>=2&&offset>.4?.045:0),.055,.024,.055,buttons);
          if(i>=2)block(a+.23,.078,.31,.055,.012,.019,'#aca7a2');
        }
      }else{
        for(const [i,a] of [-.55,.55].entries()){
          const radius=i?.34:.30,color=i?'#8c5139':ink;
          block(a-.30,0,.24,.60,.14,.44,i?'#585861':ink);
          const hub=point(a,.40,.42);
          drawRod(face,point(a,.12,.56),hub,.065,'#565862');
          const rim=Array.from({length:16},(_,n)=>{
            const angle=n*Math.PI/8;
            return point(a+radius*Math.cos(angle),.40+.25*Math.sin(angle),.42+.12*Math.sin(angle));
          });
          rim.forEach((p,n)=>drawRod(face,p,rim[(n+1)%16],.033,color));
          for(const n of i?[2,6,12]:[0,8,12])drawRod(face,hub,rim[n],.028,i?'#b9af96':'#9b9d9e');
        }
      }
    }
  });
  const covers=cassetteCovers(panel);
  for(const [bay,{x,z,w,d}] of gameBins.entries()){
    box(x,0,z,w,.89,d,cabinet);box(x-.035,.89,z-.035,w+.07,.085,d+.07,top);
    for(const edge of [z,z+d-.055])box(x,.975,edge,w,.13,.055,brass);
    for(let col=0;col<7;col++)for(let row=0;row<3;row++){
      const left=x+.12+col*.46,front=z+.14+row*.32;
      const tape=(bay+col)%2===0,color=jacketColors[(bay+col+row)%5];
      if(tape){
        const width=.32,height=.44,depth=.048;
        box(left,.975,front,width,height,depth,color,'#ebd7af');
        const cover=covers[(bay+col+row)%covers.length];
        // Face the outer rows towards the aisles on either side of the bin.
        const reverse=row===2;
        hanging(left+(reverse?width:0),computerFloor+.975,front+(reverse?depth+.001:-.001),
          reverse?-width:width,0,height,cover);
      }else{
        box(left,.975,front,.34,.29,.064,'#434750');
        box(left+.026,1.07,front-.008,.288,.16,.011,color);
        box(left+.04,1.022,front-.009,.26,.021,.012,'#ab9368');
      }
    }
  }
  computerTill.draw(box,shelf);
  drawClerk(box,face);
  const sign=panel(640,320,'#17222c',g=>{
    g.textAlign='center';g.lineJoin='round';
    for(const [words,y,size,color] of [['WELCOME TO THE',66,43,'#6ce2ea'],['COMPUTERS',167,94,'#ff719d'],['TEMPLE',268,94,'#ff719d']]){
      g.font='bold '+size+'px sans-serif';g.lineWidth=3;g.strokeStyle=color;g.shadowColor=color;g.shadowBlur=11;
      g.strokeText(words,320,y);g.shadowBlur=0;g.lineWidth=1;g.strokeStyle='#ffe4de';g.strokeText(words,320,y);
    }
  });
  hanging(15.98,computerFloor+1.98,7.6,0,-5.0,2.5,sign);
}
