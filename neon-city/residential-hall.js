// SPDX-License-Identifier: AGPL-3.0-only
import {Box3,BoxGeometry,CylinderGeometry,LatheGeometry,Vector2,Shape,ExtrudeGeometry,Matrix4,Ray,Sphere,Vector3,Mesh,MeshBasicMaterial,PlaneGeometry} from './vendor/three/three.module.js';
import {createThreeInteriorScene,CLOSE_WALL_VIEW} from './three-interior-scene.js';

import {createStorefrontStreet,storefrontWindowView} from './three-storefront-street.js';
import {residentialDoorModel,residentialDoorPixelHeight,residentialDoorPixelWidth,residentialEntrance,residentialFrameHeight} from './residential-entrance.js';

const frontHeight=residentialFrameHeight*residentialDoorPixelHeight;
const scale=3.7/2.35; // Finished door frame height divided by its model height.
const doorCenter=3,doorHalfWidth=.53;
export const hallDoor={x:doorCenter*scale,z:0,halfWidth:doorHalfWidth*scale};
export const hallSpawn={x:hallDoor.x,z:.85*scale,angle:0};
const width=6,depth=10,landing=1.25;
const windowWidth=3.2,windowSill=.7,windowHeight=1.55;
const pitch=1.6/3,slabThickness=.12;
const originalRise=2*5.4*pitch;
const doorTop=frontHeight/scale;
const rise=doorTop+(originalRise-slabThickness-doorTop)/2+slabThickness;
const run=rise/(2*pitch);
const near=1.3,middle=2.75,far=4.2,margin=.18;
const flightWidth=middle-near-.035;
// Build in hall-local coordinates. The finished mesh and its collision bounds
// share one uniform scale. Counter-scale the tread and riser to keep their size.
const tread=.3375/scale,riser=.18/scale;
const steps=Math.floor(run/tread),flightRun=steps*tread;
const landingLip=rise/2-steps*riser;
const turn=width+run,end=turn+landing;

export const residentialFloor=actor=>Math.round((actor.hallHeight??0)/(rise*scale));

export function createResidentialHall(building,streetScene){
  const top=building.upperFloors;
  const entry=residentialEntrance(building);
  const entryHalfWidth=entry.halfWidth/scale;
  const entryHeight=doorTop;
  const floors=[],walls=[],groundObstacles=[];
  const ray=new Ray(new Vector3(),new Vector3(0,-1,0)),hit=new Vector3();
  const body=new Sphere(new Vector3(),margin);
  const standingBounds=new Box3();
  const maxStep=riser*scale+.012;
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
      // Walk on the continuous pitch beneath the tread artwork, joining
      // both landings at their exact heights in either direction.
      const along=ray.origin.x-width*scale;
      const z=ray.origin.z/scale;
      const lower=z>=near&&z<=middle-.035;
      const upper=z>=middle+.035&&z<=far;
      if(along>=0&&along<=run*scale&&(lower||upper)){
        const storey=rise*scale;
        const offset=lower?along*pitch:storey-along*pitch;
        const floor=Math.round((previous-offset)/storey);
        const height=floor*storey+offset;
        if(floor>=0&&floor<top&&Math.abs(height-previous)<=maxStep)
          highest=Math.max(highest,height);
      }
      if(Number.isFinite(highest)){
        if(highest===0&&along>0){
          standingBounds.min.set(ray.origin.x-margin,0,ray.origin.z-margin);
          standingBounds.max.set(ray.origin.x+margin,1.65+margin,ray.origin.z+margin);
          if(groundObstacles.some(obstacle=>obstacle.intersectsBox(standingBounds)))continue;
        }
        actor.x=ray.origin.x;actor.z=ray.origin.z;actor.hallHeight=highest;
      }
    }
  }
  const room=createThreeInteriorScene({name:'residential',viewport:CLOSE_WALL_VIEW,actorsFor:()=>[],createExtras({scene,room}){
    room.scale.setScalar(scale);
    for(const bounds of [floors,walls,groundObstacles])for(const box of bounds){
      box.min.multiplyScalar(scale);
      box.max.multiplyScalar(scale);
    }
    const entrance=residentialDoorModel(true);
    entrance.root.position.set(hallDoor.x,0,-.012);
    entrance.root.rotation.y=Math.PI;
    entrance.root.scale.set(residentialDoorPixelWidth(building),residentialDoorPixelHeight,1);
    scene.add(entrance.root);
    const pane=new Mesh(new PlaneGeometry(.38,.49),new MeshBasicMaterial({
      color:'#a6c8be',transparent:true,opacity:.48,depthWrite:false
    }));
    pane.position.set(doorCenter,1.575,-depth+.06);
    room.add(pane);
    const panes=Array.from({length:top},(_,i)=>({
      x:(doorCenter-windowWidth/2)*scale,y:((i+1)*rise+windowSill)*scale,
      z:0,w:windowWidth*scale,h:windowHeight*scale
    }));
    const layout={
      panes,doorX:hallDoor.x,wallFor:()=>({...entry,nx:0}),
      heightOffset:0,
      preparationPoints:panes.map((_,i)=>[hallDoor.x,.7,(i+1)*rise*scale+1.65])
    };
    const windows=createStorefrontStreet(scene,layout,{
      streetScene,
      windowViewFor(frame){
        // Interior storeys are taller than their corresponding facade rows.
        const floor=Math.max(1,Math.min(top,(frame.eye-1.65)/(rise*scale)));
        layout.heightOffset=floor*rise*scale-frontHeight-(floor-1)*26/9;
        return storefrontWindowView(frame,layout);
      }
    });
    const glazing=new PlaneGeometry(windowWidth,windowHeight);
    const glass=new MeshBasicMaterial({color:'#a6c8be',transparent:true,opacity:.15,depthWrite:false});
    for(let floor=1;floor<=top;floor++){
      const window=new Mesh(glazing,glass);
      window.position.set(doorCenter,floor*rise+windowSill+windowHeight/2,.045);
      window.rotation.y=Math.PI;
      room.add(window);
    }
    return {prepare:windows.prepare.bind(windows),update:frame=>windows.update(frame),dispose(){windows.dispose();glazing.dispose();glass.dispose();entrance.dispose();pane.geometry.dispose();pane.material.dispose();}};
  },drawRoom({box,primitive}){
    function solid(collection,x,y,z,w,h,d,...colors){
      collection.push(new Box3(new Vector3(x,y,z),new Vector3(x+w,y+h,z+d)));
      box(x,y,z,w,h,d,...colors);
    }
    const floorSlab=(...args)=>solid(floors,...args);
    const wall=(...args)=>solid(walls,...args);
    const plaster='#b8b0a1',trim='#584d49',wood='#754f40',tile='#827a72';
    const stairSide='#69635e';
    const flatOpening=3.5/scale-.11;
    // Door details are drawn in wall-local coordinates, facing into the hall.
    function door(wall,along,y,kind){
      function panel(a,b,w,h,relief,color,thickness=.025){
        const u=along+a;
        if(wall==='left')box(relief,y+b,u,thickness,h,w,color);
        if(wall==='right')box(width-relief-thickness,y+b,u,thickness,h,w,color);
        if(wall==='front')box(u,y+b,relief,w,h,thickness,color);
        if(wall==='back')box(u,y+b,depth-relief-thickness,w,h,thickness,color);
      }
      const lift=kind==='lift',w=lift?1.62:2*doorHalfWidth;
      const opening=kind==='flat'?flatOpening:2.24;
      panel(-w/2-.08,0,.08,opening+.11,.012,trim);
      panel(w/2,0,.08,opening+.11,.012,trim);
      panel(-w/2,opening,w,.11,.012,trim);
      if(kind==='yard'){
        panel(-w/2,0,w,1.33,.043,wood);
        panel(-w/2,1.82,w,.42,.043,wood);
        for(const edge of [-w/2,.19])panel(edge,1.33,w/2-.19,.49,.043,wood);
      }else if(kind==='flat'){
        panel(-w/2,0,w,opening,.012,wood,.056);
      }else panel(-w/2,.015,w,opening,.043,'#838b8c');
      if(lift){
        panel(-.012,.02,.024,2.22,.075,'#42494a');
        panel(w/2+.13,1,.13,.23,.04,'#595d60');
        panel(w/2+.17,1.08,.05,.05,.073,'#ead99e');
      }else{
        const handleCenterY=.96+.045/2;
        if(kind==='flat'){
          const bellCenter=(wall==='front'||wall==='right'?-1:1)*(w/2+.17);
          panel(bellCenter-.026,handleCenterY-.0425,.052,.085,0,'#625a52',.002);
          const buttonSize=.04/scale;
          panel(bellCenter-buttonSize/2,handleCenterY-buttonSize/2,buttonSize,buttonSize,.002,'#e3d8bb',.001);
          panel(-.19,.65,.38,.09,.074,'#92784f');
          panel(-.165,.667,.33,.058,.080,'#c7aa76');
          panel(-.165,.667,.33,.009,.084,'#806644');
        }
        const handleWidth=.14;
        const handleX=wall==='front'||wall==='right'?-.29-handleWidth:.29;
        panel(handleX,.96,handleWidth,.045,.084,'#d3b780');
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
        const height=kind==='entry'?entryHeight:kind==='flat'?flatOpening:2.24;
        const half=kind==='entry'?entryHalfWidth:kind==='lift'?.81:doorHalfWidth,left=along-half,right=along+half;
        segment(cursor,left,0,rise);
        segment(left,right,height,rise-height);
        const barrier=lateral?new Box3(new Vector3(fixed,y,left),new Vector3(fixed+.12,y+height,right)):
          new Box3(new Vector3(left,y,fixed),new Vector3(right,y+height,fixed+.12));
        walls.push(barrier);
        if(kind!=='entry')door(side,along,y,kind);
        cursor=right;
      }
      segment(cursor,end,0,rise);
    }
    for(let floor=0;floor<=top;floor++){
      const y=floor*rise;
      floorSlab(0,y-slabThickness,0,width,slabThickness,depth,tile,'#a69c8e');
      for(let z=1;z<depth;z++)for(let x=0;x<width;x++)
        box(x+(x?.014:0),y+.002,z,1-(x?.014:0),.003,.014,'#847c74');
      for(let x=1;x<width;x++)box(x,y+.002,0,.014,.003,depth,'#847c74');
      hallWall('left',y,0,depth,floor?[[3,'flat'],[7,'flat']]:[]);
      if(floor===0)hallWall('front',y,0,width,[[doorCenter,'entry']]);
      else{
        const left=doorCenter-windowWidth/2,right=left+windowWidth,head=windowSill+windowHeight;
        hallWall('front',y,0,left,[]);
        hallWall('front',y,right,width,[]);
        wall(left,y,-.12,windowWidth,windowSill,.12,'#a9a094');
        wall(left,y+head,-.12,windowWidth,rise-head,.12,'#a9a094');
        for(const x of [left,doorCenter-.03,right-.06])
          box(x,y+windowSill,-.08,.06,windowHeight,.10,trim);
        box(left,y+head-.06,-.08,windowWidth,.06,.10,trim);
        box(left-.07,y+windowSill-.04,-.12,windowWidth+.14,.08,.24,trim);
      }
      hallWall('back',y,0,width,[[doorCenter,floor?'flat':'yard']]);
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
      if(floor===0){
        solid(groundObstacles,turn,0,near,landing,rise/2-.12,flightWidth,stairSide);
        const lean=Math.PI/10,radius=.014,length=1.12,brushDepth=.09;
        const broomPose=new Matrix4().makeRotationZ(-lean);
        broomPose.setPosition(end-(length+.16)*Math.sin(lean)-radius*Math.cos(lean),
          brushDepth/2*Math.sin(lean),far-.21);
        function broomPart(geometry,height,color){
          const pose=broomPose.clone().multiply(new Matrix4().makeTranslation(0,height,0));
          primitive(geometry,pose,color);
          geometry.computeBoundingBox();
          groundObstacles.push(geometry.boundingBox.clone().applyMatrix4(pose));
          geometry.dispose();
        }
        broomPart(new BoxGeometry(brushDepth,.115,.32),.115/2,'#b39358');
        broomPart(new BoxGeometry(brushDepth,.055,.32),.115+.055/2,'#6e533d');
        broomPart(new CylinderGeometry(radius,radius,length,16),.16+length/2,'#a57e51');
        const bucketScale=1.25,bucketX=end-.26,bucketZ=far-.64;
        const bucket=new LatheGeometry([[0,.01],[.10,.01],[.14,.25],[.145,.265],
          [.13,.265],[.094,.026],[0,.026]].map(([r,h])=>new Vector2(r,h)),20);
        const bucketPose=new Matrix4().makeScale(bucketScale,bucketScale,bucketScale);
        bucketPose.setPosition(bucketX,0,bucketZ);
        primitive(bucket,bucketPose,'#777777','#aaaaaa');
        bucket.computeBoundingBox();
        groundObstacles.push(bucket.boundingBox.clone().applyMatrix4(bucketPose));
        bucket.dispose();
      }
      floorSlab(turn,y+rise/2-.12,near,landing,.12,far-near,trim,tile);
      // A single extruded tread-and-riser profile per flight has no internal box faces.
      // Size the guard relative to the walking actor.
      const railWidth=.05/scale,railDepth=.045/scale,railHeight=1.35/scale-railDepth;
      const picketWidth=.0375/scale;
      const picketCount=2*(1+Math.ceil((steps-1)/3));
      const railColor='#62514a';
      for(const ascending of [true,false]){
        const z=ascending?near:middle+.035;
        const height=i=>ascending?(i+1)*riser:rise-i*riser;
        const profile=new Shape();
        const enclosed=floor===0&&ascending;
        profile.moveTo(0,enclosed?0:height(0)-.22);
        for(let i=0;i<steps;i++){
          const h=height(i);
          profile.lineTo(i*tread,h);profile.lineTo((i+1)*tread,h);
          if(enclosed){
            groundObstacles.push(new Box3(new Vector3(width+i*tread,0,z),
              new Vector3(width+(i+1)*tread,h,z+flightWidth)));
          }
        }
        // The scaled flight is not an integer number of treads. The
        // landing takes the remaining length and small change in elevation.
        box(width+flightRun,y+rise/2+(ascending?0:landingLip)-.12,z,
          run-flightRun,.12,flightWidth,trim,tile);
        if(enclosed){
          const lipX=width+flightRun;
          box(lipX,0,z,run-flightRun,rise/2-.12,flightWidth,stairSide);
          groundObstacles.push(new Box3(new Vector3(lipX,0,z),new Vector3(turn,rise/2,z+flightWidth)));
        }
        profile.lineTo(flightRun,enclosed?0:height(steps-1)-.22);profile.closePath();
        const flight=new ExtrudeGeometry(profile,{depth:flightWidth,bevelEnabled:false});
        primitive(flight,new Matrix4().makeTranslation(width,y,z),stairSide,'#ada59a');
        flight.dispose();

        // Each flight carries its own handrail along the open edge.
        const railZ=ascending?z+flightWidth-railWidth:z;
        const railY=x=>(ascending?x*pitch:rise-x*pitch)+railHeight;
        const handrail=new Shape();
        handrail.moveTo(0,railY(0));
        handrail.lineTo(run,railY(run));
        handrail.lineTo(run,railY(run)+railDepth);
        handrail.lineTo(0,railY(0)+railDepth);
        handrail.closePath();
        const rail=new ExtrudeGeometry(handrail,{depth:railWidth,bevelEnabled:false});
        primitive(rail,new Matrix4().makeTranslation(width,y,railZ),railColor);
        rail.dispose();
        for(let i=0;i<picketCount;i++){
          const x=tread/2+i*(flightRun-tread)/(picketCount-1);
          const base=height(Math.floor(x/tread));
          box(width+x-picketWidth/2,y+base,railZ+(railWidth-picketWidth)/2,
            picketWidth,railY(x)-base+railDepth/2,picketWidth,'#575453');
        }
        for(let i=0;i<steps;i++){
          const from=i*tread,to=i===steps-1?run:(i+1)*tread;
          const base=height(i);
          walls.push(new Box3(new Vector3(width+from,y+base,railZ),
            new Vector3(width+to,y+Math.max(railY(from),railY(to))+railDepth,railZ+railWidth)));
        }
      }
      // Square return butts against both full-width end faces at the landing.
      const lowerEdge=near+(middle-near-.035)-railWidth;
      const upperEdge=middle+.035+railWidth;
      const landingY=y+rise/2;
      box(turn,landingY+railHeight,lowerEdge,railWidth,railDepth,upperEdge-lowerEdge,railColor);
      walls.push(new Box3(new Vector3(turn,landingY,lowerEdge),
        new Vector3(turn+railWidth,landingY+railHeight+railDepth,upperEdge)));
      if(floor>0){
        // The previous flight ends beside this flight's start at the hall edge.
        box(width-railWidth,y+railHeight,lowerEdge,railWidth,railDepth,upperEdge-lowerEdge,railColor);
        walls.push(new Box3(new Vector3(width-railWidth,y,lowerEdge),
          new Vector3(width,y+railHeight+railDepth,upperEdge)));
      }
    }
    box(0,(top+1)*rise-slabThickness,0,width,slabThickness,depth,plaster);
    box(width,(top+1)*rise-.12,near,end-width,.12,far-near,plaster);
  }});
  room.move=move;
  return room;
}
