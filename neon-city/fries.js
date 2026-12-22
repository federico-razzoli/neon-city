// SPDX-License-Identifier: AGPL-3.0-only
import {drawFriesWindowFrame,friesWindow} from './fries-window.js';
import {frontageDoorCenter,frontageVenue} from './takeaway-frontage.js';
import {createStorefrontStreet} from './three-storefront-street.js';
import {WalkingQueue} from './walking-queue.js';
import {menuLetters} from './fries-menu-letters.js';
import {Box3,DoubleSide,Group,Mesh,MeshBasicMaterial,PlaneGeometry,ShapeUtils,Sphere,Vector2,Vector3} from './vendor/three/three.module.js';
import {acrossCounterTarget,facingClerkBehindDesk,CLERK_SIDE_REPLY} from './clerk-interaction.js';
import {createThreeInteriorScene,CLOSE_WALL_VIEW} from './three-interior-scene.js';
import {eatFries} from './carried-fries.js';
import {pedestrian} from './world.js?v=start-pub-1';
import {createThreeCarriedIceCreams} from './three-carried-ice-creams.js';
import {nearestSurfaceTarget} from './three-floor-targets.js';
import {drawFriesDoor} from './fries-door.js';
import {Till,TILL_REPLY} from './three-till.js';

const width=7,depth=6.5,height=3,doorWidth=1.4;
export const friesDoor={x:1.2,z:0,halfWidth:doorWidth/2};
export const friesSpawn={x:friesDoor.x+.61,z:.9,angle:.65};
const desk={x:0,z:3.25,w:5.7,d:.7};
const servingPoint={x:4.8,z:4.3,radius:.34};
const toppings=['KETCHUP','MAYO','CHEESE','BBQ'];
const portions=[0,...toppings.map((_,index)=>1<<index)];
const mummyType=12;
const doorLeft=friesDoor.x-doorWidth/2,doorRight=doorLeft+doorWidth;
const displayWall=[doorRight,0,-.12,width-doorRight,height,.12];
const walls=[
  [-.12,0,0,.12,height,depth],[width,0,0,.12,height,depth],
  [0,0,depth,width,height,.12],[0,0,-.12,doorLeft,height,.12],
  displayWall,[doorLeft,2.25,-.12,doorWidth,height-2.25,.12]
];
const entrance=[doorLeft,0,-.12,doorWidth,2.25,.12];
const counter=[desk.x,0,desk.z,desk.w,1.02,desk.d];
const fryers=Array.from({length:4},(_,slot)=>[.48+slot*.64,0,depth-.58,.61,.95,.56]);
const till=new Till(servingPoint.x-.75,desk.z+.35);
const sauces=['#ad2826','#f8e6b7','#df9131','#62372d'].map((color,i)=>({
  x:1.9+i*.28,z:desk.z+.47,color
}));
const tillBox=till.floorBounds();
const fixtures=[
  {minX:tillBox.min.x,maxX:tillBox.max.x,minZ:tillBox.min.z,maxZ:tillBox.max.z},
  ...sauces.map(({x,z})=>({minX:x-.025,maxX:x+.155,minZ:z-.025,maxZ:z+.155})),
  ...fryers.map(([x,,z,w,,d])=>({minX:x,maxX:x+w,minZ:z,maxZ:z+d}))
];
const bodies=[...walls,entrance,counter,...fryers].map(([x,y,z,w,h,d])=>new Box3(new Vector3(x,y,z),new Vector3(x+w,y+h,z+d)));
const probe=new Sphere(new Vector3(),.24);
const delta=new Vector2();
const queueZ=desk.z-.48;
const queueX=index=>servingPoint.x-index*.95;

export class FriesShop{
  constructor(chunk,door){
    this.clerk={...servingPoint,yaw:0,stride:0,working:0};
    this.order=null;
    this.chunk=chunk;
    this.door=door;
    this.threshold={x:door.x+.28*door.nx,z:door.z+.28*door.nz};
    this.pavement=[];
    this.people=[];this.queue=[];
    this.row=new WalkingQueue(new Vector2(queueX(0),queueZ),new Vector2(-1,0),queueX(0)-queueX(1),.84,.4);
    this.nextPassCheck=0;
    this.considered=new WeakSet();
  }
  invitePassers(time,companion,speaker){
    const {people}=this.chunk;
    for(let i=people.length-1;i>=0;i--){
      const walker=people[i];
      if(walker.type===mummyType||walker.crossing||walker.detour||walker.yielding||walker.riverMotion)continue;
      const at=pedestrian(this.chunk,walker,time);
      const dx=at.x-this.door.x,dz=at.z-this.door.z;
      const alongside=Math.abs(dx*this.door.nz-dz*this.door.nx);
      const outside=dx*this.door.nx+dz*this.door.nz;
      if(alongside>2||outside<0||outside>4){
        this.considered.delete(walker);
        continue;
      }
      if(this.considered.has(walker))continue;
      this.considered.add(walker);
      if(walker===speaker||walker.type===companion?.type||walker.fries||walker.iceCream||
        this.queue.length+this.pavement.filter(p=>p.phase==='approach').length>=3||Math.random()>=.45)continue;
      // Freeze this exact point of the walker's route until they rejoin it.
      walker.walkTime??=time;
      people.splice(i,1);
      this.pavement.push({...at,walker,resume:at,walkTime:walker.walkTime,wait:3+Math.random()*4,phase:'approach'});
    }
  }
  leave(player){
    if(this.order?.customer===player){
      this.order.wallet.pence+=this.order.price;
      this.order={steps:[this.returnStep()],applied:0};
    }
    this.queue=this.queue.filter(person=>person!==player);
    this.served=false;
  }
  move(actor,dx,dz,player){
    const count=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.14));
    let bumped=false;
    const others=actor===player?this.people:[player,...this.people];
    for(let i=0;i<count;i++)for(const [ax,az] of [[dx/count,0],[0,dz/count]]){
      if(!ax&&!az)continue;
      const x=actor.x+ax,z=actor.z+az;
      probe.center.set(x,.5,z);
      if(bodies.some(box=>box.intersectsSphere(probe)))continue;
      if(actor!==this.clerk&&Math.hypot(x-this.clerk.x,z-this.clerk.z)<.24+this.clerk.radius){bumped=true;continue;}
      if(others.some(p=>p&&p!==actor&&Math.hypot(x-p.x,z-p.z)<.49))continue;
      actor.x=x;actor.z=z;
    }
    return bumped;
  }
  returnStep(){
    return {x:servingPoint.x,z:servingPoint.z,yaw:0,wait:.3};
  }
  startOrder(customer,topping,wallet=null,price=0){
    const [x,,z,w]=fryers[1];
    const steps=[{x:x+w/2,z:z-.36,yaw:Math.PI,wait:.85,collect:true}];
    sauces.forEach((sauce,i)=>{
      const bit=1<<i;
      if(topping===bit)steps.push({x:sauce.x+.065,z:desk.z+desk.d+.34,yaw:0,wait:.65,bit});
    });
    steps.push(this.returnStep());
    this.order={customer,wallet,price,steps,applied:0,carrying:false};
  }
  prepare(dt,player){
    const order=this.order;
    if(!order)return;
    const clerk=this.clerk,step=order.steps[0];
    delta.set(step.x-clerk.x,step.z-clerk.z);
    const distance=delta.length();
    if(distance>.025){
      delta.multiplyScalar(Math.min(1,1.65*dt/distance));
      clerk.yaw=Math.atan2(delta.x,-delta.y);
      const x=clerk.x,z=clerk.z;
      this.move(clerk,delta.x,delta.y,player);
      clerk.stride+=Math.hypot(clerk.x-x,clerk.z-z)*6;
      clerk.working=0;
      return;
    }
    clerk.yaw=step.yaw;clerk.stride=0;
    step.wait-=dt;
    clerk.working=step.collect||step.bit?Math.sin(Math.max(0,step.wait)*Math.PI/.85):0;
    if(step.wait>0)return;
    if(step.collect)order.carrying=true;
    if(step.bit)order.applied|=step.bit;
    if(order.steps.length>1){order.steps.shift();return;}
    const customer=order.customer;
    if(customer){
      if(Math.hypot(customer.x-servingPoint.x,customer.z-queueZ)>.95||customer.z>=desk.z)return;
      customer.fries={age:0,topping:order.applied};
      this.queue=this.queue.filter(p=>p!==customer);
      if(customer===player)this.served=true;
      else customer.phase='depart';
    }
    this.order=null;
  }
  update(dt,time,player,companion,streetPlayer=null,speaker=null){
    const index=this.queue.indexOf(player);
    const atLine=player&&Math.abs(player.z-queueZ)<.68&&player.x>queueX(2)-.75&&player.x<queueX(0)+.7;
    if(!atLine){
      if(index>=0&&this.order?.customer!==player)this.queue.splice(index,1);
      this.served=false;
    }
    else if(!this.served){
      // A walk-in still approaching from the door is behind a player already at the counter.
      const ahead=this.queue.findIndex((guest,i)=>guest!==player&&guest!==this.order?.customer&&
        (index<0||i<index)&&Math.abs(player.x-queueX(i))<.8&&
        this.row.depth(guest)>this.row.depth(player)+.49);
      if(ahead>=0){
        if(index>=0)this.queue.splice(index,1);
        this.queue.splice(ahead,0,player);
      }else if(index<0&&this.queue.length<3&&Math.abs(player.x-queueX(this.queue.length))<.8)this.queue.push(player);
    }
    this.prepare(dt,player);
    this.nextPassCheck-=dt;
    if(this.nextPassCheck<=0){
      this.nextPassCheck=.6;
      this.invitePassers(time,companion,speaker);
    }
    for(const guest of [...this.pavement]){
      eatFries(guest,dt);
      const goal=guest.phase==='approach'?this.threshold:guest.resume;
      delta.set(goal.x-guest.x,goal.z-guest.z);
      const distance=delta.length();
      if(distance>.04){
        delta.multiplyScalar(Math.min(1,dt*guest.walker.speed/distance));
        if(streetPlayer&&Math.hypot(guest.x+delta.x-streetPlayer.x,guest.z+delta.y-streetPlayer.z)<.49&&
          Math.hypot(guest.x-streetPlayer.x,guest.z-streetPlayer.z)>=.49)continue;
        guest.x+=delta.x;guest.z+=delta.y;
        guest.facingX=delta.x;guest.facingZ=delta.y;guest.walkTime+=dt;
        guest.frame=Math.floor(guest.walkTime*6)%4;
      }else if(guest.phase==='approach'){
        if(this.queue.length>=3){guest.phase='return';continue;}
        if([player,...this.people].some(p=>p&&delta.set(p.x-friesDoor.x,p.z-.28).length()<this.row.clearance))continue;
        this.pavement.splice(this.pavement.indexOf(guest),1);
        this.queue.push(guest);
        Object.assign(guest,{x:friesDoor.x,z:.28,phase:'enter'});this.people.push(guest);
      }else{
        if(this.chunk.people.some(walker=>{
          const at=pedestrian(this.chunk,walker,time);
          return Math.hypot(at.x-goal.x,at.z-goal.z)<.5;
        }))continue;
        if(guest.fries)guest.walker.fries=guest.fries;
        this.chunk.people.push(guest.walker);
        this.pavement.splice(this.pavement.indexOf(guest),1);
      }
    }
    for(const guest of [...this.people]){
      eatFries(guest,dt);
      const place=this.queue.indexOf(guest);
      let x=queueX(place),z=queueZ;
      if(guest.phase==='enter'){x=friesDoor.x;z=queueZ;}
      if(guest.phase==='depart'){x=servingPoint.x+.75;z=.85;}
      if(guest.phase==='exit'){x=friesDoor.x;z=.28;}
      delta.set(x-guest.x,z-guest.z);
      const liningUp=guest.phase==='queue'||guest.phase==='enter';
      if(guest.phase==='queue')this.row.offsetToPlace(delta,guest,place,this.queue[place-1]);
      const distance=delta.length();
      if(liningUp)this.row.step(guest,delta,dt,guest.walker.speed,[player,...this.people]);
      if(distance>.06){
        if(!liningUp)delta.multiplyScalar(Math.min(1,dt*guest.walker.speed/distance));
        const oldX=guest.x,oldZ=guest.z;
        this.move(guest,delta.x,delta.y,player);
        if(guest.x!==oldX||guest.z!==oldZ){
          guest.walkTime+=dt;guest.facingX=delta.x;guest.facingZ=delta.y;
        }
      }else if(guest.phase==='enter')guest.phase='queue';
      else if(guest.phase==='depart')guest.phase='exit';
      else if(guest.phase==='exit'){
        this.people.splice(this.people.indexOf(guest),1);
        Object.assign(guest,this.threshold,{phase:'return'});
        this.pavement.push(guest);
      }
      else{
        guest.facingX=0;guest.facingZ=1;
        if(!this.order&&place===0&&(guest.wait-=dt)<=0)this.startOrder(guest,portions[Math.floor(Math.random()*portions.length)]);
      }
    }
  }
  clerkTarget(player){
    if(nearestSurfaceTarget(player,fixtures,1.65))return TILL_REPLY;
    if(facingClerkBehindDesk(player,desk,this.clerk))return CLERK_SIDE_REPLY;
    if(!this.order&&this.queue[0]===player&&acrossCounterTarget(player,desk,this.clerk))return 'fries-clerk';
    return null;
  }
  buy(player,wallet,price,marks){
    if(this.order||this.queue[0]!==player||wallet.pence<price)return false;
    const topping=portions[1+toppings.findIndex(name=>marks?.has(name))];
    wallet.pence-=price;
    this.startOrder(player,topping,wallet,price);
    return true;
  }
}

function buildGingerClerk(section){
  const skin='#f0bc99',copper='#cb5422',highlight='#ec7830',auburn='#943813';
  section((box,face)=>{
    // Fitted cream shirt and a burgundy bib apron.
    box(-.16,.72,-.095,.32,.42,.20,'#f2e4cb');
    box(-.095,1.14,-.065,.19,.08,.14,skin);
    // Shape the apron over the bust, tapering back to the waist and straps.
    const bibRows=[[.80,.098,-.113,-.113],[.94,.11,-.119,-.135],
      [1.025,.124,-.131,-.162],[1.10,.10,-.109,-.115]];
    let previous;
    for(const [y,half,edge,peak] of bibRows){
      const row=[[-half,-.094],[-half,edge],[-half*.5,peak],[0,(edge+peak)/2],
        [half*.5,peak],[half,edge],[half,-.094]].map(([x,z])=>({x,y,z}));
      if(previous)for(let i=1;i<row.length;i++)
        face([previous[i-1],previous[i],row[i],row[i-1]],'#a43d32');
      previous=row;
    }
    face(previous,'#a43d32');
    for(const x of [-.095,.068])box(x,1.06,-.103,.027,.08,.016,'#a43d32');
    box(-.155,.59,-.113,.31,.21,.024,'#92372f');
    box(-.115,1.20,-.112,.23,.26,.215,skin);
    for(const x of [-.072,.045])box(x,1.34,-.118,.027,.017,.009,'#403331');
    // Side-swept fringe, temples and a copper braid down her back.
    box(-.128,1.42,-.121,.256,.075,.24,copper);
    box(-.124,1.393,-.125,.15,.032,.024,highlight);
    box(-.125,1.369,-.123,.072,.027,.024,copper);
    box(-.128,1.25,.077,.256,.17,.051,auburn);
    for(const x of [-.131,.110])box(x,1.30,-.089,.021,.122,.169,copper);
    for(let i=0;i<4;i++)
      box(-.046+(i%2)*.021,1.23-i*.057,.118,.082-i*.008,.069,.073,i%2?highlight:copper);
    box(-.022,1.046,.128,.051,.026,.054,'#76382d');
  });
  const legs=[-.134,.038].map(x=>section(box=>{
    box(0,-.63,-.068,.096,.63,.145,'#45444a');
    box(-.009,-.73,-.12,.114,.10,.21,'#322e31');
  },x,.73));
  const arms=[-.236,.16].map(x=>section(box=>{
    box(0,-.19,-.071,.076,.19,.15,'#f2e4cb');
    box(.008,-.44,-.054,.06,.25,.11,skin);
  },x,1.12));
  return {legs,arms,grip:[.038,-.42,.035]};
}

function buildStandardClerk(section,skin,hair){
  section(box=>{
    box(-.24,.78,-.14,.48,.62,.29,'#f0e3c7');
    box(-.16,.8,-.155,.32,.48,.015,'#a43d32');
    box(-.15,1.4,-.15,.3,.34,.28,skin);box(-.16,1.69,-.16,.32,.09,.3,hair);
    const nape=1.49;
    box(-.156,nape,.119,.312,1.69-nape,.022,hair);
    for(const x of [-.157,.135])box(x,1.58,-.12,.025,.12,.24,hair);
    for(const x of [-.09,.06])box(x,1.58,-.157,.035,.024,.007,'#342e2c');
  });
  const legs=[-.2,.04].map(x=>section(box=>box(0,-.79,-.1,.16,.79,.22,'#42464b'),x,.79));
  const arms=[-.34,.24].map(x=>section(box=>{
    box(0,-.38,-.11,.1,.38,.21,'#eee0c5');box(0,-.58,-.1,.1,.2,.15,skin);
  },x,1.35));
  return {legs,arms,grip:[.05,-.55,.05]};
}

export function createFriesScene({venue,streetScene}){
  const center=frontageDoorCenter(venue,frontageVenue(venue,true)==='FRIES');
  const xScale=doorWidth/19,yScale=entrance[4]/31;
  const roomX=x=>friesDoor.x+(x-center)*xScale;
  const pane={x:roomX(friesWindow.x),y:-(friesWindow.y+friesWindow.h)*yScale,z:0,
    w:friesWindow.w*xScale,h:friesWindow.h*yScale};
  const storefront={panes:[pane],doorX:friesDoor.x,wallFor:b=>b.friesShop.door,
    preparationPoints:[[pane.x+pane.w/2,friesSpawn.z]]};
  return createThreeInteriorScene({name:'fries',viewport:CLOSE_WALL_VIEW,actorsFor:()=>venue.friesShop.people,drawRoom({box,face}){
    box(0,-.1,0,width,.1,depth,'#b8a994');box(0,height,0,width,.12,depth,'#eadac4');
    for(const wall of walls){
      if(wall===displayWall)continue;
      const spansRoomDepth=wall[5]===depth;
      box(...wall,spansRoomDepth?'#cbb69a':'#e8d5b9');
    }
    const right=pane.x+pane.w,top=pane.y+pane.h;
    for(const [x,y,w,h] of [[doorRight,0,pane.x-doorRight,height],[right,0,width-right,height],
      [pane.x,0,pane.w,pane.y],[pane.x,top,pane.w,height-top]]){
      box(x,y,-.12,w,h,.12,'#e8d5b9');
    }
    drawFriesWindowFrame((color,x,y,w,h,back,front)=>{
      box(roomX(x),-(y+h)*yScale,back,w*xScale,h*yScale,front-back,color);
    });
    // Looking back toward the street reverses X on screen. The pull stays
    // on the same physical edge of the leaf when seen from either side.
    const reliefScale=yScale*9;
    drawFriesDoor((color,x,y,w,h,back,front)=>{
      box(friesDoor.x+x*doorWidth/19,-(y+h)*yScale,(back-.044)*reliefScale,
        w*doorWidth/19,h*yScale,(front-back)*reliefScale,color);
    });
    box(...counter,'#aa4235','#ded3bd');
    till.draw(box,1.02);
    for(const {x,z,color} of sauces){
      box(x,1.02,z,.13,.25,.13,color);box(x+.04,1.27,z+.04,.05,.07,.05,'#eee7cb');
    }
    // Fry baskets behind the serving hatch.
    for(const fryer of fryers){
      const x=fryer[0];
      box(...fryer,'#777f80','#394347');
      box(x+.07,.95,depth-.49,.47,.05,.37,'#bf9949');
      for(let i=0;i<5;i++)box(x+.09+i*.083,1,depth-.45,.04,.04,.24,'#eab94e');
    }
    const unit=3.6/384,menuZ=depth-.01;
    function menuRect(x,y,w,h,color,z){
      const left=2.15+x*unit,top=2.82-y*unit;
      face([{x:left,y:top-h*unit,z},{x:left+w*unit,y:top-h*unit,z},
        {x:left+w*unit,y:top,z},{x:left,y:top,z}],color);
    }
    menuRect(0,0,384,96,'#9a362c',menuZ);
    for(const rect of [[3.5,3.5,377,1],[3.5,91.5,377,1],[3.5,4.5,1,87],[379.5,4.5,1,87]])
      menuRect(...rect,'#f5d98f',menuZ-.001);
    for(const [line,size,baseline,letters] of [
      ['FRIES',28,31,menuLetters.bold],
      ['PLAIN £1   /   ONE TOPPING £2',16,57,menuLetters.bold],
      [toppings.join(' · '),14,80,menuLetters.regular]
    ]){
      const advance=size*.6;
      let x=192-line.length*advance/2;
      for(const letter of line){
        if(letter!==' '){
          const rings=letters[letter].map(coords=>{
            const ring=[];
            for(let i=0;i<coords.length;i+=2)ring.push(new Vector2(coords[i],coords[i+1]));
            return ring;
          });
          rings.sort((a,b)=>Math.abs(ShapeUtils.area(b))-Math.abs(ShapeUtils.area(a)));
          const triangles=ShapeUtils.triangulateShape(rings[0],rings.slice(1));
          const points=rings.flat().map(point=>({
            x:2.15+(x+point.x*size/100)*unit,y:2.82-(baseline-point.y*size/100)*unit,z:menuZ-.001
          }));
          for(const triangle of triangles)face(triangle.map(i=>points[i]),'#fff0c8');
        }
        x+=advance;
      }
    }
  },createExtras({scene,builder,material}){
    const street=createStorefrontStreet(scene,storefront,{streetScene});
    const glass=new Mesh(new PlaneGeometry(pane.w,pane.h),new MeshBasicMaterial({
      color:'#9cb6b1',transparent:true,opacity:.27,side:DoubleSide,depthWrite:false
    }));
    glass.position.set(pane.x+pane.w/2,pane.y+pane.h/2,0);
    scene.add(glass);
    const model=new Group();
    scene.add(model);
    const style=Math.floor(venue.seed/3)%3;
    function section(draw,x=0,y=0,z=0){
      const mesh=new Mesh(builder.build(({box,face})=>draw(box,face)),material);
      mesh.position.set(x,y,z);model.add(mesh);return mesh;
    }
    const {legs,arms,grip}=style===1?buildGingerClerk(section):
      buildStandardClerk(section,style===0?'#764a33':'#c49372',style===0?'#e9e7db':'#513629');
    const carton=new Group();carton.position.set(...grip);arms[1].add(carton);
    if(style===1){
      const scale=1.15;
      model.scale.setScalar(scale);
      carton.scale.setScalar(1/scale);
    }
    const food=createThreeCarriedIceCreams(carton);
    return {prepare:(renderer,frame)=>street.prepare(renderer,frame),update(frame){
      street.update(frame);
      const {clerk,order}=venue.friesShop;
      model.position.set(clerk.x,0,-clerk.z);model.rotation.y=clerk.yaw;
      const swing=.29*Math.sin(clerk.stride);
      legs[0].rotation.x=swing;legs[1].rotation.x=-swing;
      arms[0].rotation.x=-swing-clerk.working*.95;
      arms[1].rotation.x=order?.carrying?-.95:swing-clerk.working*.85;
      carton.rotation.x=-arms[1].rotation.x;
      food.beginFrame();
      if(order?.carrying)food.draw({position:{x:0,y:0,z:0},height:0,width:0,stage:'fries-full',flavour:order.applied,angle:0});
      food.endFrame();
    },dispose(){
      street.dispose();glass.geometry.dispose();glass.material.dispose();scene.remove(glass);
      food.dispose();
      for(const child of model.children)child.geometry.dispose();
      scene.remove(model);
    }};
  }});
}
