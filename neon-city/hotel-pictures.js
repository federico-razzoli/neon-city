// SPDX-License-Identifier: AGPL-3.0-only
// Small pixel paintings sized to the corridor frames.
const images=new Map();
export function corridorPainting(floor,side){
  const key=floor*2+side;
  if(images.has(key))return images.get(key);
  const canvas=document.createElement('canvas');
  canvas.width=132;canvas.height=72;
  const g=canvas.getContext('2d');
  function rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h);}
  function shape(color,...points){
    g.fillStyle=color;g.beginPath();g.moveTo(...points[0]);
    for(const p of points.slice(1))g.lineTo(...p);
    g.closePath();g.fill();
  }
  function oval(x,y,rx,ry,color){
    g.fillStyle=color;g.beginPath();g.ellipse(x,y,rx,ry,0,0,2*Math.PI);g.fill();
  }
  function skyline(base){
    for(let i=0;i<12;i++){
      const x=i*12-3,h=8+(i*17)%23;
      rect(x,base-h,11,h,'#242038');
      for(let j=3;j<h-2;j+=5)rect(x+2+(j%3),base-j,3,1,i%2?'#aa8482':'#738fa5');
    }
  }
  function stars(){
    for(let i=0;i<29;i++)rect((i*47)%132,(i*i*13+7)%72,1,1,'#c4cbdc');
  }
  if(floor===1&&!side){
    rect(0,0,132,72,'#253c50');
    rect(0,49,132,23,'#64746b');
    rect(92,16,16,16,'#d8bd8d');
    rect(7,52,37,2,'#83918a');
    rect(32,21,19,2,'#687c89');
  }else if(floor===1){
    rect(0,0,132,72,'#b7cad0');
    oval(100,15,7,7,'#ece0bd');
    shape('#818eaa',[0,46],[21,22],[34,32],[56,12],[84,44],[105,22],[132,45],[132,72],[0,72]);
    shape('#43576c',[0,62],[24,40],[34,45],[68,9],[93,42],[105,36],[132,59],[132,72],[0,72]);
    shape('#e3e5da',[50,28],[68,9],[80,25],[70,20],[66,24],[63,20]);
    shape('#394e50',[0,48],[29,55],[62,64],[104,50],[132,44],[132,72],[0,72]);
  }else if(floor===2&&!side){
    rect(0,0,132,72,'#50415c');skyline(35);
    rect(0,35,132,37,'#283a54');
    for(let i=0;i<30;i++)rect((i*41)%132,38+(i*7)%30,3+i%8,1,i%3?'#425571':'#9b768c');
    // Bridge deck and piers across the far bank, stone quay in the foreground.
    rect(0,31,132,3,'#998789');rect(0,34,132,2,'#38323e');
    for(const x of [12,57,104])rect(x,35,4,8,'#4c4753');
    shape('#71616c',[0,46],[70,72],[0,72]);
    shape('#b09a94',[0,44],[78,72],[68,72],[0,47]);
    for(let i=0;i<5;i++)rect(i*15,38+i*5.4,1,7,'#292732');
    shape('#38313f',[0,38],[62,60],[62,62],[0,40]);
  }else if(floor===2){
    rect(0,0,132,72,'#45374e');skyline(37);
    shape('#292939',[0,4],[52,25],[52,41],[0,62]);
    shape('#342b43',[132,1],[79,25],[79,41],[132,63]);
    shape('#66566a',[0,62],[54,39],[77,39],[132,63],[132,72],[0,72]);
    shape('#242534',[0,72],[60,39],[72,39],[132,72]);
    for(const [x,y,w,h,c] of [[4,19,24,3,'#f087b3'],[12,26,3,14,'#76ced3'],[33,29,10,2,'#d6a770'],[89,29,14,2,'#7bd4c9'],[113,11,4,25,'#cb76b4']])rect(x,y,w,h,c);
    shape('#b99c78',[62,72],[65,56],[67,56],[67,72]);
    rect(73,46,12,4,'#443548');rect(73,48,3,1,'#ef8390');rect(82,48,3,1,'#ef8390');
  }else if(!side){
    rect(0,0,132,72,'#171b2b');stars();
    oval(96,15,7,7,'#6994af');shape('#c2cecc',[90,12],[97,11],[99,14],[103,15],[96,15]);
    rect(0,34,132,38,'#aaa7aa');
    for(const [x,y,w] of [[22,37,3],[68,36,2],[109,39,4]])oval(x,y,w,1,'#898790');
    for(const [x,y,w,h] of [[19,50,10,3],[93,47,5,2],[79,64,21,6],[39,69,6,2]]){
      oval(x,y,w,h,'#dad3ca');oval(x+1,y-1,w-1,h,'#646270');
    }
  }else{
    rect(0,0,132,72,'#151a2c');stars();
    // Original Enterprise in profile: saucer forward, tapered hull and paired nacelles aft.
    shape('#8d9cab',[76,46],[91,22],[96,22],[82,47]);
    oval(99,21,20,3,'#95a5b2');oval(81,21,3,3,'#cb7865');
    shape('#bac6c7',[52,30],[61,31],[72,47],[61,46]);
    shape('#a4b3ba',[56,44],[75,42],[99,46],[83,51],[64,53],[54,49]);
    oval(55,48,3,4,'#c39a6c');
    shape('#bcc7ca',[72,45],[91,27],[96,27],[80,47]);
    oval(103,26,21,4,'#c1cbca');rect(94,26,25,1,'#758793');oval(84,26,4,4,'#dc876a');
    oval(41,30,28,5,'#7c8f9e');oval(40,28,29,4,'#ced5d1');oval(42,25,8,3,'#adbcc3');
  }
  images.set(key,canvas);
  return canvas;
}
