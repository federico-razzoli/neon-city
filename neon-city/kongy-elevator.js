// Fixed ledges and lift cars use the same foot-level coordinates for drawing and landing.
const ledge=(left,right,y)=>({left,right,y});
const start=ledge(42,134,310),middle=ledge(52,134,257),upper=ledge(42,134,200);
const island=ledge(206,282,200),lowerIsland=ledge(206,282,257);
const landing=ledge(354,423,289),step=ledge(359,416,244),shortcut=ledge(354,406,199);
const ledgesRight=[ledge(426,463,212),ledge(481,518,225),ledge(536,598,238)];
const farLedge=ledgesRight[2],balcony=ledge(482,598,165),approach=ledge(315,456,144);
const runway=ledge(40,456,100),goal=ledge(254,380,62);
const ledges=[start,middle,upper,island,lowerIsland,landing,step,shortcut,...ledgesRight,balcony,approach,runway,goal];
const ladder=(x,lower,higher)=>({x,lower,higher});
const ladders=[ladder(67,start,middle),ladder(109,middle,upper),ladder(222,lowerIsland,island),
  ladder(266,lowerIsland,island),ladder(398,landing,step),ladder(377,step,shortcut),
  ladder(572,farLedge,balcony),ladder(388,shortcut,approach),ladder(346,approach,runway),ladder(330,runway,goal)];
const patrols=[[[222,200],[266,200],[266,257],[222,257]],[[512,165],[572,165],[572,238],[552,238],[572,238],[572,165]]];

const centerX=surface=>(surface.left+surface.right)/2;
const contactX=(surface,x)=>Math.max(surface.left,Math.min(surface.right,x));
const footY=(surface,x)=>surface.y+(surface.slope??0)*(contactX(surface,x)-centerX(surface));
const overlapsPlatform=(surface,x,tolerance)=>x+tolerance>surface.left&&x-tolerance<surface.right;
const MAX_SLOPE=.2;
const MAX_JUMP_DESCENT=45;
const GIRL_X=283;

function hitsPlatformSide(surface,fromX,fromY,toX,toY){
  if(toX===fromX)return false;
  const rightward=toX>fromX;
  const edge=rightward?surface.left:surface.right;
  const leadingX=fromX+(rightward?6:-6);
  const fraction=(edge-leadingX)/(toX-fromX);
  if(fraction<0||fraction>1)return false;
  const feet=fromY+(toY-fromY)*fraction;
  const top=footY(surface,edge);
  const previousTop=surface.direction?surface.previousY+surface.previousSlope*(edge-centerX(surface)):top;
  const contactTop=previousTop+(top-previousTop)*fraction;
  return feet>contactTop&&feet-14<contactTop+8;
}

export class KongElevator{
  constructor(level,player){
    Object.assign(player,{x:58,y:start.y,support:start});
    this.speed=Math.min(48,23+Math.floor(level/3)*4);
    this.cars=[];
    for(const direction of [-1,1]){
      const x=direction<0?170:318;
      for(let i=0;i<3;i++)this.cars.push({...ledge(x-17,x+17,150+i*62),direction,slope:0});
    }
    this.surfaces=[...ledges,...this.cars];
    this.items=[
      {kind:'purse',x:245,y:lowerIsland.y,request:"WHERE'S MY PURSE?"},
      {kind:'heel',x:371,y:landing.y,request:'WHERE ARE MY SHOES?'},
      {kind:'lipstick',x:farLedge.right-8,y:farLedge.y,request:"WHERE'S MY LIPSTICK?"}
    ];
    this.fires=patrols.map(path=>({path,x:path[0][0],y:path[0][1],next:1,direction:1}));
    this.springs=[];
    this.spawnIn=.7;
  }
  update(game,dt,vertical,horizontal,jump,speed,climbSpeed){
    const p=game.player;
    for(const car of this.cars){
      car.previousY=car.y;
      car.previousSlope=car.slope;
      const load=p.support===car?(p.x-centerX(car))/((car.right-car.left)/2):0;
      const target=MAX_SLOPE*Math.max(-1,Math.min(1,load));
      car.slope+=Math.sign(target-car.slope)*Math.min(Math.abs(target-car.slope),dt*.8);
      car.y+=car.direction*this.speed*dt;
      const wrapped=car.y<144||car.y>=330;
      if(wrapped)car.y-=car.direction*186;
      if(p.support===car){
        if(wrapped){game.die({ghostOnly:car.direction>0});return;}
        p.y=footY(car,p.x);
      }
    }
    if(p.climb){
      const target=vertical<0?p.climb.higher:p.climb.lower;
      if(vertical){
        const distance=target.y-p.y;
        p.y+=Math.sign(distance)*Math.min(Math.abs(distance),climbSpeed*dt);
        if(p.y===target.y){p.support=target;p.climb=null;}
      }
    }else{
      const rung=vertical&&ladders.find(l=>Math.abs(l.x-p.x)<=7.5&&(vertical<0?l.lower:l.higher)===p.support);
      if(rung){p.climb=rung;p.support=null;p.x=rung.x;}
      else{
        if(jump&&!game.jumpHeld&&p.support){
          p.jumpPeakY=p.y;p.jumpDirection=horizontal;p.support=null;p.air=true;p.vy=-155;game.jumpHeld=true;
        }
        const move=p.air?p.jumpDirection:horizontal;
        if(move)p.facing=Math.sign(move);
        const downhillDrift=(p.support?.slope??0)*speed;
        const previousX=p.x;
        p.x+=(move*speed+downhillDrift)*dt;
        if(p.support)p.y=footY(p.support,p.x);
        if(p.support&&!overlapsPlatform(p.support,p.x,4)){
          p.fellFrom=p.support;
          p.support=null;p.air=true;p.dropped=true;p.vy=0;p.jumpPeakY=p.y;p.jumpDirection=move;
        }
        if(p.air){
          const from=p.y;
          p.vy+=500*dt;p.y+=p.vy*dt;
          p.jumpPeakY=Math.min(p.jumpPeakY,p.y);
          // Compare against both positions of a moving car, ignoring its return to the shaft entrance.
          for(const surface of this.surfaces){
            if(surface===p.fellFrom)continue;
            if(surface.direction&&Math.abs(surface.y-surface.previousY)>1)continue;
            if(hitsPlatformSide(surface,previousX,from,p.x,p.y)){game.die();return;}
            const y=footY(surface,p.x);
            const before=surface.direction?surface.previousY+surface.previousSlope*(contactX(surface,p.x)-centerX(surface)):y;
            if(p.vy<=0||from>before||p.y<y||!overlapsPlatform(surface,p.x,6))continue;
            if(p.dropped){p.y=y;game.die();return;}
            p.y=y;p.support=surface;p.air=false;p.vy=0;break;
          }
          if(p.dropped?p.y>=360:p.y-p.jumpPeakY>MAX_JUMP_DESCENT){game.die({ghostOnly:p.y>=330});return;}
        }
      }
    }
    for(const item of this.items){
      if(!item.taken&&Math.abs(item.x-p.x)<11&&p.y>=item.y-13&&p.y-14<item.y){
        item.taken=true;game.score+=300;
      }
    }
    for(const fire of this.fires){
      const [x,y]=fire.path[fire.next],dx=x-fire.x,dy=y-fire.y,distance=Math.hypot(dx,dy);
      const travel=(dy===0?speed:climbSpeed)*dt;
      if(distance<=travel){
        fire.x=x;fire.y=y;
        if(Math.random()<.25)fire.direction*=-1;
        fire.next=(fire.next+fire.direction+fire.path.length)%fire.path.length;
      }
      else{fire.x+=dx/distance*travel;fire.y+=dy/distance*travel;}
      if(Math.abs(fire.x-p.x)<9&&p.y>fire.y-13&&p.y-14<fire.y){game.die();return;}
    }
    this.spawnIn-=dt;
    if(this.spawnIn<=0){
      this.springs.push({x:83,y:94,period:52+Math.random()*8});
      this.spawnIn=3.1;
    }
    for(const spring of this.springs){
      if(spring.x<469){
        spring.x=Math.min(469,spring.x+138*dt);
        spring.y=94-24*Math.abs(Math.sin((spring.x-83)*Math.PI/spring.period));
      }else spring.y+=156*dt;
      if(Math.abs(spring.x-p.x)<10&&spring.y+5>p.y-14&&spring.y-5<p.y){game.die();return;}
    }
    this.springs=this.springs.filter(s=>s.y<340);
    if(p.support===goal&&Math.abs(p.x-GIRL_X)<=12){
      const missing=this.items.filter(item=>!item.taken);
      if(missing.length){
        this.rejection={time:0,lines:missing.map(item=>item.request),angle:0};
        p.facing=-1;
      }else game.finishLevel();
    }
  }
  advanceRejection(game,dt){
    const scene=this.rejection,p=game.player;
    scene.time+=dt;
    if(scene.time<1.25)return;
    p.x+=115*dt;
    scene.angle+=dt*15;
    if(p.support&&p.x>p.support.right){p.support=null;p.vy=0;}
    if(!p.support){
      const previousY=p.y;
      p.vy+=500*dt;p.y+=p.vy*dt;
      if(p.x<=runway.right&&p.y>=runway.y){p.support=runway;p.y=runway.y;}
      else if(p.y>330||ledges.some(s=>p.x>=s.left&&p.x<=s.right&&previousY<s.y&&p.y>=s.y))game.die({ghostOnly:true});
    }
  }
  draw(ctx,rect,sprite,clock){
    for(const x of [170,318]){
      rect(x-4,140,2,194,'#385ce0');rect(x+3,140,2,194,'#385ce0');
    }
    for(const l of ladders){
      for(const dx of [-5,4])rect(l.x+dx,l.higher.y,2,l.lower.y-l.higher.y,'#00dfff');
      for(let y=l.higher.y+4;y<l.lower.y;y+=6)rect(l.x-4,y,9,2,'#00dfff');
    }
    for(const s of this.surfaces){
      const color=s.direction?'#ffe050':'#ff5579',w=s.right-s.left;
      ctx.save();
      ctx.translate(centerX(s),s.y);
      ctx.transform(1,s.slope??0,0,1,0,0);
      ctx.translate(-centerX(s),-s.y);
      rect(s.left,s.y,w,2,color);rect(s.left,s.y+6,w,2,color);
      for(let x=s.left+2;x<s.right-4;x+=10){rect(x,s.y+2,2,2,color);rect(x+2,s.y+4,2,2,color);}
      ctx.restore();
    }
    for(const item of this.items)if(!item.taken)sprite(item.kind,item.x-5,item.y-10);
    sprite('monkey',48,49,3);sprite('girl',GIRL_X-5,48);
    if(this.rejection){
      const {time,lines}=this.rejection;
      if(time>=1.18&&time<1.52){
        rect(GIRL_X+1,58,8,2,'#ffbd80');rect(GIRL_X+8,56,3,4,'#ff70be');
      }
      const left=GIRL_X+12,top=27,height=lines.length*11+5;
      rect(left,top,128,height,'#ffffff');
      rect(left-3,top+height-5,4,3,'#ffffff');
      rect(left-5,top+height-2,3,2,'#ffffff');
      ctx.fillStyle='#191025';ctx.font='bold 10px monospace';
      lines.forEach((line,i)=>ctx.fillText(line,left+64,top+11+i*11));
    }
    for(const f of this.fires){
      const flicker=Math.floor(clock*9)%2;
      rect(f.x-5,f.y-9,10,9,'#ff5020');rect(f.x-4+4*flicker,f.y-14,3,7,'#ff5020');
      rect(f.x-2,f.y-7,5,6,'#ffcf40');
    }
    for(const s of this.springs){
      for(let i=0;i<3;i++){
        rect(s.x-5,s.y-4+i*3,10,1,'#fff5bd');rect(s.x+(i%2?3:-5),s.y-3+i*3,2,2,'#ff8fac');
      }
    }
  }
}
