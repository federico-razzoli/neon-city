// SPDX-License-Identifier: AGPL-3.0-only
import {CAFE,pastryCase,coffees,pastries,cafeHome,cafeFloorClear,cafeBartenderClearance,cafeBartender,facingCafeBartender,officeDeskSide,cafeStaffDoorFront} from './cafe-interior.js';

import {cafeSignClosed,reopenCafeSign,turnCafeSign,signOffset} from './cafe-door-sign.js';

import {register} from './register.js';

export const consumptionTime=30;
const pickupDelay=3;
const insideGap={x:.49,z:cafeHome.z},outsideGap={x:.49,z:3.45};

const names={'cafe-bob':'NIAMH','cafe-puffs':'NAOMI','cafe-oxford':'EDGAR'};
const afterOffice=['WOW...','IT WAS... GREAT.','I GUESS I SHOULD OPEN THE CAFE AGAIN.'];

// Search the walkable floor for a spot within arm's reach of the tissue.
function pathToTissue(tissue){
  const start={x:4.25,z:6},queue=[start],visited=new Set(['4.25,6']);
  for(let i=0;i<queue.length;i++){
    const point=queue[i];
    if(Math.hypot(point.x-tissue.x,point.z-tissue.z)<=.55){
      const path=[];
      for(let step=point;step;step=step.previous)path.push({x:step.x,z:step.z});
      return path.reverse();
    }
    for(const [dx,dz] of [[.25,0],[-.25,0],[0,.25],[0,-.25]]){
      const x=point.x+dx,z=point.z+dz,key=x+','+z;
      if(visited.has(key)||!cafeFloorClear(x,z))continue;
      visited.add(key);queue.push({x,z,previous:point});
    }
  }
}

export class CafeService {
  bartender={...cafeHome,rotation:0};
  route=[];
  meals=[];
  constructor(chunk,room,venue){
    this.venue=venue;
    this.name=venue?names[cafeBartender(venue)]:null;
    const prefix='CAFE_'+this.name;
    this.events={introduced:prefix+'_INTRODUCED',complimented:prefix+'_COMPLIMENTED',
      breakfast:prefix+'_BREAKFAST_RECEIVED',tissue:prefix+'_TISSUE_APOLOGY_DUE',sign:prefix+'_SIGN_APOLOGY_DUE',
      invited:prefix+'_OFFICE_INVITATION',completed:prefix+'_OFFICE_ENCOUNTER'};
    this.chunk=chunk;
    this.room=room;
  }
  collectTissue(tissue){
    const path=pathToTissue(tissue);
    if(!path)return;
    const last=path[path.length-1];
    this.route.push(...path.slice(0,-1),{...last,arrive:()=>{
      const drops=this.chunk.droppedItems,index=drops.indexOf(tissue);
      if(index>=0)drops.splice(index,1);
      this.route.push(...path.slice(0,-1).reverse(),{...cafeHome,rotation:0});
    }});
  }
  sit(seat){
    this.seat=seat;
    this.seatedTable=CAFE.tables[Math.floor(CAFE.chairs.indexOf(seat)/2)];
    this.pending=!this.orderInProgress&&!this.meals.length;
  }
  stand(){
    this.seat=null;this.seatedTable=null;this.pending=false;
    if(this.approaching){
      const next=this.route[0];
      this.route=[];
      if(next!==insideGap){
        if(next!==outsideGap)this.route.push(outsideGap);
        this.route.push(insideGap);
      }
      this.route.push({...cafeHome,rotation:0});
      this.approaching=false;
    }
  }
  atTable(table){return {x:table.x,z:table.z+.94};}
  returnToBar(arrive){
    this.route.push(outsideGap,insideGap,{...cafeHome,rotation:0,arrive});
  }
  tissueDropped(){register[this.events.tissue]=true;}
  get personalTopicsAvailable(){
    const {breakfast,tissue,sign}=this.events;
    return !!register[breakfast]&&!register[tissue]&&!register[sign];
  }
  get keepsSignClosed(){
    return !!register[this.events.complimented]&&!register[this.events.completed];
  }
  turnSign(player){
    if(!turnCafeSign(player,this.venue,CAFE.door))return false;
    if(!this.keepsSignClosed)register[this.events.sign]=true;
    return true;
  }
  reopenSign(){
    const signX=CAFE.door.x-signOffset;
    const aisle={x:signX-.48,z:outsideGap.z};
    this.route.push(insideGap,outsideGap,aisle,{x:aisle.x,z:.72,rotation:Math.atan2(signX-aisle.x,.72-.15),wait:.35,
      arrive:()=>reopenCafeSign(this.venue)},aisle);
    this.returnToBar();
  }
  interact(player){
    if(!facingCafeBartender(player,this.bartender))return false;
    if((this.encounter==='walking'||this.encounter==='waiting')&&this.bartender.z>CAFE.depth){
      this.walkToDesk();
      return true;
    }
    if(this.encounter==='desk'){
      this.encounter='heart';
      this.heartAge=0;
      player.angle=Math.atan2(this.bartender.x-player.x,this.bartender.z-player.z);
      return true;
    }
    if(this.afterOfficeLine!=null){
      const line=afterOffice[this.afterOfficeLine++];
      if(this.afterOfficeLine===afterOffice.length)this.afterOfficeLine=null;
      return line;
    }
    if(this.encounter)return true;
    if(!this.personalTopicsAvailable||!register[this.events.complimented]||
      register[this.events.invited]||!cafeSignClosed(this.venue))return false;
    register[this.events.invited]=true;
    this.encounter='invited';
    return true;
  }
  walkToOffice(){
    this.encounter='walking';
    // Use the same staff doorway crossing as the player.
    this.route.push({x:7.27,z:6.9},{x:7.27,z:7.2,arrive:()=>{this.bartender.z=8.8;}},
      {x:7.27,z:9.48},{x:5.65,z:9.48,rotation:Math.PI/2,arrive:()=>{
        if(this.encounter==='walking')this.encounter='waiting';
      }});
  }
  walkToDesk(){
    this.encounter='goingToDesk';
    this.route.push({...officeDeskSide,rotation:Math.PI/2,arrive:()=>{this.encounter='desk';}});
  }
  update(dt,openTalk,wallet,player){
    for(const meal of this.meals){
      // Once the meal is finished, the empty cup's pickup delay runs independently.
      if(meal.table===this.seatedTable||meal.age>=consumptionTime)meal.age+=dt;
    }
    this.meals=this.meals.filter(meal=>meal.coffee||meal.age<consumptionTime);
    if(this.encounter==='invited'&&!this.route.length)this.walkToOffice();
    if(this.encounter==='heart'){
      player.angle=Math.atan2(this.bartender.x-player.x,this.bartender.z-player.z);
      this.heartAge+=dt;
      if(this.heartAge>=1.6){
        Object.assign(player,cafeStaffDoorFront);
        Object.assign(this.bartender,cafeHome,{rotation:0});
        this.encounter=null;
        this.afterOfficeLine=0;
        register[this.events.completed]=true;
      }
      return;
    }
    if(this.encounter==='waiting'&&player?.z>CAFE.depth&&player.x<6.4){
      this.walkToDesk();
    }
    if(this.encounter&&!this.route.length)return;
    if(!this.route.length&&!this.talking&&this.venue&&this.afterOfficeLine==null&&!this.keepsSignClosed&&cafeSignClosed(this.venue)){
      this.reopenSign();
    }
    if(!this.route.length&&!this.talking){
      const empty=this.meals.find(meal=>meal.coffee&&meal.age>=consumptionTime+pickupDelay);
      if(empty)this.route.push(insideGap,outsideGap,{...this.atTable(empty.table),arrive:()=>{
        this.meals.splice(this.meals.indexOf(empty),1);
        this.carrying={coffee:empty.coffee,age:consumptionTime};
        this.returnToBar(()=>{this.carrying=null;});
      }});
    }
    if(!this.route.length&&this.pending){
      const seat=this.seat;
      const table=this.seatedTable;
      this.pending=false;this.approaching=true;
      this.route.push(insideGap,outsideGap,{...this.atTable(table),arrive:()=>{
        this.approaching=false;
        if(this.seat!==seat||this.pending){this.returnToBar();return;}
        this.talking=true;
        this.bartender.rotation=Math.atan2(seat.x-table.x,this.bartender.z-seat.z);
        openTalk(this.dialogue(table,wallet));
      }});
    }
    if(!this.route.length&&!this.talking){
      const tissue=this.chunk?.droppedItems?.find(drop=>drop.room===this.room&&drop.item.id==='tissue');
      if(tissue)this.collectTissue(tissue);
    }
    const target=this.route[0];
    if(!target)return;
    const b=this.bartender,dx=target.x-b.x,dz=target.z-b.z,distance=Math.hypot(dx,dz);
    if(distance>.001)b.rotation=Math.atan2(dx,-dz);
    if(player&&distance>0){
      // Check the closest point on this step, including steps that reach a waypoint.
      const towardPlayer=((player.x-b.x)*dx+(player.z-b.z)*dz)/distance;
      if(towardPlayer>0){
        const fraction=Math.min(towardPlayer,dt*1.8,distance)/distance;
        if(Math.hypot(b.x+dx*fraction-player.x,b.z+dz*fraction-player.z)<=cafeBartenderClearance)return;
      }
    }
    if(distance>dt*1.8){b.x+=dx/distance*dt*1.8;b.z+=dz/distance*dt*1.8;return;}
    b.x=target.x;b.z=target.z;
    if(target.rotation!=null)b.rotation=target.rotation;
    if(target.wait>0){target.wait-=dt;return;}
    this.route.shift();
    target.arrive?.();
  }
  endTalk(){
    if(this.talking){this.talking=false;this.returnToBar();}
  }
  dialogue(table,wallet){
    let coffee=null;
    const choices=(items,select)=>[...items,null].map(item=>select(item,item?item+' (£1)':'NO, THANK YOU.'));
    const coffeeOptions=choices(coffees,(item,ask)=>{
      const option={ask,disabled:!!item&&wallet.pence<100,answer:()=>{
        coffee=item;option.next=2;
        return ['WOULD YOU LIKE A PASTRY?'];
      }};
      return option;
    });
    const pastryOptions=choices(pastries,(pastry,ask)=>{
      const cost=()=>(Number(!!coffee)+Number(!!pastry))*100;
      const option={ask,get disabled(){return wallet.pence<cost();},answer:()=>{
        option.ends=true;
        if(!cost())return ['UH... OK.'];
        wallet.pence-=cost();
        this.orderInProgress=true;
        this.talking=false;
        this.route.push(outsideGap,insideGap);
        if(coffee)this.route.push({x:1.58,z:6.85,rotation:Math.PI,wait:3});
        if(pastry)this.route.push({x:pastryCase.centerX,z:5.87,rotation:0,wait:3});
        this.route.push({...insideGap,arrive:()=>{this.carrying={coffee,pastry};}},outsideGap,{...this.atTable(table),arrive:()=>{
          this.carrying=null;
          this.orderInProgress=false;
          this.meals.push({coffee,pastry,table,age:0});
          register[this.events.breakfast]=true;
          this.returnToBar();
        }});
        return ['JUST A MINUTE, PLEASE.'];
      }};
      return option;
    });
    const {introduced,complimented,tissue,sign}=this.events;
    const personal=()=>this.personalTopicsAvailable;
    const apology=(ask,event)=>({ask,needs:event,answer:()=>{
      delete register[event];
      return ["IT'S OK."];
    }});
    const options=[
      {ask:'HI!',marks:'greeted',answer:['HI, SWEETIE!']},
      apology('SORRY FOR DROPPING A TISSUE ON THE FLOOR.',tissue),
      apology('SORRY FOR PLAYING WITH THE SIGN.',sign),
      {ask:"WHAT'S YOUR NAME?",visible:personal,needsMarks:['greeted'],unless:introduced,answer:[{say:`MY NAME? I'M ${this.name}...`,sets:introduced}]},
      {ask:`YOUR EYES ARE BEAUTIFUL, ${this.name}.`,visible:personal,needsMarks:['greeted'],needs:introduced,unless:complimented,
        answer:[{say:"THANK YOU. YOU DON'T SAY THAT TO ANYONE, DO YOU?",sets:complimented}]},
      {ask:"I'M READY TO ORDER.",answer:['WOULD YOU LIKE SOME COFFEE?'],next:1},
      {ask:'BYE!',answer:['SEE YOU LATER!'],ends:true}];
    return [options,coffeeOptions,pastryOptions];
  }
}
