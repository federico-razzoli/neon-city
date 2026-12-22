// SPDX-License-Identifier: AGPL-3.0-only
import {Box3,Shape,ExtrudeGeometry,Matrix4,Ray,Sphere,Vector3,Mesh,MeshBasicMaterial,PlaneGeometry} from './vendor/three/three.module.js';
import {createThreeInteriorScene,CLOSE_WALL_VIEW} from './three-interior-scene.js';

export const hallDoor={x:3,z:0,halfWidth:.53},hallSpawn={x:3,z:.85,angle:0};
const width=6,depth=10,run=5.4,landing=1.25;
// Keep the original stair pitch: each three units of run climbs 1.6 units.
const rise=2*run*(1.6/3);
const near=1.3,middle=2.75,far=4.2,steps=16,margin=.18;
const turn=width+run,end=turn+landing;

export const residentialFloor=actor=>Math.round((actor.hallHeight??0)/rise);

export function createResidentialHall(building){
  const top=building.upperFloors;
  const floors=[],walls=[],firstFlight=[];
  const ray=new Ray(new Vector3(),new Vector3(0,-1,0)),hit=new Vector3();
  const body=new Sphere(new Vector3(),margin);
  const standingBounds=new Box3();
  const maxStep=rise/(2*steps)+.012;
  function move(actor,dx,dz){
    const count=Math.max(1,Math.ceil(Math.hypot(dx,dz)/margin));
    for(let i=0;i<count;i++)for(const [ax,az] of [[dx/count,0],[0,dz/count]]){
      if(!ax&&!az)continue;
      const previous=actor.hallHeight??0;
      ray.origin.set(actor.x+ax,previous+maxStep,actor.z+az);
      body.center.copy(ray.origin);body.center.y=previous+.45;
      if(walls.some(wall=>wall.intersectsSphere(body)))continue;
      let highest=-Infinity;
      for(const floor of floors){
        if(floor.max.y<=ray.origin.y&&floor.max.y>=previous-maxStep&&ray.intersectBox(floor,hit))
          highest=Math.max(highest,floor.max.y);
      }
      if(Number.isFinite(highest)){
        if(highest===0&&ray.origin.x>=width){
          standingBounds.min.set(ray.origin.x-margin,maxStep,ray.origin.z-margin);
          standingBounds.max.set(ray.origin.x+margin,1.65+margin,ray.origin.z+margin);
          if(firstFlight.some(tread=>tread.intersectsBox(standingBounds)))continue;
        }
        actor.x=ray.origin.x;actor.z=ray.origin.z;actor.hallHeight=highest;
      }
    }
  }
  const room=createThreeInteriorScene({name:'residential',viewport:CLOSE_WALL_VIEW,actorsFor:()=>[],createExtras({scene}){
    const pane=new Mesh(new PlaneGeometry(.38,.49),new MeshBasicMaterial({
      color:'#a6c8be',transparent:true,opacity:.48,depthWrite:false
    }));
    pane.position.set(hallDoor.x,1.575,-depth+.06);
    scene.add(pane);
    return {dispose(){pane.geometry.dispose();pane.material.dispose();}};
  },drawRoom({box,primitive}){
    function solid(collection,x,y,z,w,h,d,...colors){
      collection.push(new Box3(new Vector3(x,y,z),new Vector3(x+w,y+h,z+d)));
      box(x,y,z,w,h,d,...colors);
    }
    const floorSlab=(...args)=>solid(floors,...args);
    const wall=(...args)=>solid(walls,...args);
    const plaster='#b8b0a1',trim='#584d49',wood='#754f40',tile='#827a72';
    // Door details are drawn in wall-local coordinates, facing into the hall.
    function door(wall,along,y,kind){
      function panel(a,b,w,h,relief,color){
        const u=along+a;
        if(wall==='left')box(relief,y+b,u,.025,h,w,color);
        if(wall==='right')box(width-relief-.025,y+b,u,.025,h,w,color);
        if(wall==='front')box(u,y+b,relief,w,h,.025,color);
        if(wall==='back')box(u,y+b,depth-relief-.025,w,h,.025,color);
      }
      const lift=kind==='lift',w=lift?1.62:2*hallDoor.halfWidth;
      panel(-w/2-.08,0,.08,2.35,.012,trim);
      panel(w/2,0,.08,2.35,.012,trim);
      panel(-w/2,2.24,w,.11,.012,trim);
      if(kind==='yard'){
        panel(-w/2,0,w,1.33,.043,wood);
        panel(-w/2,1.82,w,.42,.043,wood);
        for(const edge of [-w/2,.19])panel(edge,1.33,w/2-.19,.49,.043,wood);
      }else panel(-w/2,.015,w,2.24,.043,lift?'#838b8c':wood);
      if(lift){
        panel(-.012,.02,.024,2.22,.075,'#42494a');
        panel(w/2+.13,1,.13,.23,.04,'#595d60');
        panel(w/2+.17,1.08,.05,.05,.073,'#ead99e');
      }else{
        if(kind!=='yard')panel(-.38,.27,.76,.60,.074,'#614237');
        panel(.29,.96,.14,.045,.084,'#d3b780');
      }
    }
    // Segment each wall around its doors; use the same opening for the leaf and collision.
    function hallWall(side,y,start,end,doors){
      const lateral=side==='left'||side==='right';
      const fixed={left:-.12,right:width,front:-.12,back:depth}[side];
      const color=lateral?plaster:'#a9a094';
      function segment(from,to,bottom,height){
        if(to<=from)return;
        if(lateral)wall(fixed,y+bottom,from,.12,height,to-from,color);
        else wall(from,y+bottom,fixed,to-from,height,.12,color);
      }
      let cursor=start;
      for(const [along,kind] of doors){
        const half=kind==='lift'?.81:hallDoor.halfWidth,left=along-half,right=along+half;
        segment(cursor,left,0,rise);
        segment(left,right,2.24,rise-2.24);
        const barrier=lateral?new Box3(new Vector3(fixed,y,left),new Vector3(fixed+.12,y+2.24,right)):
          new Box3(new Vector3(left,y,fixed),new Vector3(right,y+2.24,fixed+.12));
        walls.push(barrier);
        door(side,along,y,kind);
        cursor=right;
      }
      segment(cursor,end,0,rise);
    }
    for(let floor=0;floor<=top;floor++){
      const y=floor*rise;
      floorSlab(0,y-.12,0,width,.12,depth,tile,'#a69c8e');
      for(let z=1;z<depth;z++)for(let x=0;x<width;x++)
        box(x+(x?.014:0),y+.002,z,1-(x?.014:0),.003,.014,'#847c74');
      for(let x=1;x<width;x++)box(x,y+.002,0,.014,.003,depth,'#847c74');
      hallWall('left',y,0,depth,floor?[[3,'flat'],[7,'flat']]:[]);
      hallWall('front',y,0,width,[[hallDoor.x,floor?'flat':'entry']]);
      hallWall('back',y,0,width,[[hallDoor.x,floor?'flat':'yard']]);
      hallWall('right',y,0,near,[]);
      hallWall('right',y,far,depth,floor?[[5.55,'lift'],[8.25,'flat']]:[[5.55,'lift']]);
      if(floor===0){
        // A recessed yard wall and fence are visible through the glazed opening.
        box(-width,0,depth+2,width*3,4,.12,'#404c50');
        for(let x=-2;x<width+2;x+=.28)box(x,0,depth+1.4,.25,1.72,.08,'#53655b');
      }
      box(2.45,y+rise-.16,4.85,1.1,.04,.30,'#ede3bd');
      for(const z of [near-.12,far])wall(width+.12,y,z,end-width-.12,rise,.12,'#989086');
      wall(end,y,near,.12,rise,far-near,'#a9a094');
      if(floor===0)floorSlab(width,-.12,near,end-width,.12,far-near,tile,'#a69c8e');
      if(floor===top){
        wall(width,y,near,.12,rise,middle-near,plaster);
        break;
      }
      floorSlab(turn,y+rise/2-.12,near,landing,.12,far-near,trim,tile);
      // A single extruded tread-and-riser profile per flight has no internal box faces.
      for(const ascending of [true,false]){
        const z=ascending?near:middle+.035;
        const flightWidth=middle-near-.035,tread=run/steps;
        const height=i=>ascending?(i+1)*rise/(2*steps):rise-i*rise/(2*steps);
        const profile=new Shape();
        profile.moveTo(0,height(0)-.22);
        for(let i=0;i<steps;i++){
          const h=height(i);
          profile.lineTo(i*tread,h);profile.lineTo((i+1)*tread,h);
          floors.push(new Box3(new Vector3(width+i*tread,y+h-.12,z),
            new Vector3(width+(i+1)*tread,y+h,z+flightWidth)));
          if(floor===0&&ascending){
            // Clearance below the inclined soffit uses its lower edge at this tread.
            firstFlight.push(new Box3(new Vector3(width+i*tread,h-.22-rise/(2*steps),z),
              new Vector3(width+(i+1)*tread,h,z+flightWidth)));
          }
        }
        profile.lineTo(run,height(steps-1)-.22);profile.closePath();
        const flight=new ExtrudeGeometry(profile,{depth:flightWidth,bevelEnabled:false});
        primitive(flight,new Matrix4().makeTranslation(width,y,z),'#69635e','#ada59a');
        flight.dispose();
      }
    }
    box(0,(top+1)*rise-.12,0,width,.12,depth,plaster);
    box(width,(top+1)*rise-.12,near,end-width,.12,far-near,plaster);
  }});
  room.move=move;
  return room;
}
