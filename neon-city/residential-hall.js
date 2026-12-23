// SPDX-License-Identifier: AGPL-3.0-only
import {drawLiftCallButton} from './lift-call-button.js';
import {Box3,BoxGeometry,Color,CylinderGeometry,LatheGeometry,Vector2,Shape,ExtrudeGeometry,Matrix4,Ray,Sphere,Vector3,InstancedMesh,Mesh,MeshBasicMaterial,Plane,PlaneGeometry} from './vendor/three/three.module.js';
import {createThreeInteriorScene,CLOSE_WALL_VIEW} from './three-interior-scene.js';

import {createElevatedStreetView,streetViewPosition} from './three-elevated-street-view.js';
import {createStorefrontStreet,storefrontWindowView} from './three-storefront-street.js';
import {createResidentialLift} from './residential-lift.js';
import {doorwayTarget,nearestSurfaceTarget} from './three-floor-targets.js';
import {residentialDoorModel,residentialDoorPixelHeight,residentialDoorPixelWidth,residentialEntrance,residentialFrameHeight} from './residential-entrance.js';

const frontHeight=residentialFrameHeight*residentialDoorPixelHeight;
const scale=3.7/2.35; // Finished door frame height divided by its model height.
const parapetHeight=.65;
export const residentialParapetHeight=parapetHeight*scale;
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

// End the roof opening over the half-landing, clear of both stair flights.
const openingEnd=turn+landing/2;
const hutLeft=width-1.8,hutRight=openingEnd+.12,hutFront=near-.12,hutBack=far+.12;
const roofDoorX=width-.9,roofDoorWidth=1.08,roofDoorHeight=2.0,hutHeight=roofDoorHeight+.275;
const roofDoorColor='#494a4b';
const hingeX=roofDoorX-roofDoorWidth/2;

// All dimensions are shared by the walkable roof and the street-view model.
function drawRoofHut(box,wall,facadeColor){
  const wallColor=new Color(facadeColor).multiplyScalar(1.85).getHex();
  const w=hutRight-hutLeft,d=hutBack-hutFront;
  wall(hutLeft,0,hutFront,.12,hutHeight,d,wallColor);
  wall(hutRight-.12,0,hutFront,.12,hutHeight,d,wallColor);
  wall(hutLeft+.12,0,hutFront,w-.24,hutHeight,.12,wallColor);
  const right=hingeX+roofDoorWidth;
  wall(hutLeft+.12,0,far,hingeX-hutLeft-.12,hutHeight,.12,wallColor);
  wall(right,0,far,hutRight-.12-right,hutHeight,.12,wallColor);
  wall(hingeX,roofDoorHeight,far,roofDoorWidth,hutHeight-roofDoorHeight,.12,wallColor);
  for(const x of [hingeX-.045,right])box(x,0,hutBack,.045,roofDoorHeight+.045,.025,'#35363a');
  box(hingeX,roofDoorHeight,hutBack,roofDoorWidth,.045,.025,'#35363a');
  box(hutLeft-.08,hutHeight,hutFront-.08,w+.16,.10,d+.16,roofDoorColor);
  box(hutLeft-.10,hutHeight+.10,hutFront-.10,w+.20,.065,d+.20,roofDoorColor);
}
function drawRoofDoor(box){
  box(0,0,0,roofDoorWidth,roofDoorHeight,.05,roofDoorColor);
  box(.07,.12,.05,roofDoorWidth-.14,roofDoorHeight-.22,.012,'#545555');
  for(const z of [-.035,.063])box(roofDoorWidth-.14,1.0,z,.065,.10,.035,'#a39b87');
}
export function drawResidentialStreetHut(box,wallColor){
  const cx=(hutLeft+hutRight)/2,cz=(hutFront+hutBack)/2;
  const placed=(x,y,z,w,h,d,...colors)=>box((x-cx)*scale,y*scale,(z-cz)*scale,
    w*scale,h*scale,d*scale,...colors);
  drawRoofHut(placed,placed,wallColor);
  drawRoofDoor((x,y,z,...args)=>placed(hingeX+x,y,hutBack+z,...args));
}

const flatOpening=3.5/scale-.11,trim='#584d49';
function drawHallDoor(box,kind,face){
  const lift=kind==='lift',w=lift?1.62:2*doorHalfWidth,wood='#754f40';
  function panel(a,b,w,h,relief,color,thickness=.025){
    box(a,b,-relief-thickness,w,h,thickness,color);
  }
  const opening=kind==='flat'?flatOpening:2.24;
  if(lift){
    panel(-w/2,opening,w,.11,.012,'#29343c');
    const buttonX=-w/2-.195;
    drawLiftCallButton((vertices,color)=>
      face(vertices.map(({x,y,z})=>({x:buttonX+x/scale,y:y/scale,z:z/scale})),color),0,0);
    return;
  }
  panel(-w/2-.08,0,.08,opening+.11,.012,trim);
  panel(w/2,0,.08,opening+.11,.012,trim);
  panel(-w/2,opening,w,.11,.012,trim);
  if(kind==='yard'){
    panel(-w/2,0,w,1.33,.043,wood);
    panel(-w/2,1.82,w,.42,.043,wood);
    for(const edge of [-w/2,.19])panel(edge,1.33,w/2-.19,.49,.043,wood);
  }else if(kind==='flat'){
    panel(-w/2,0,w,opening,.012,wood,.056);
  }

  const handleCenterY=.96+.045/2;
  if(kind==='flat'){
    const bellCenter=w/2+.17;
    panel(bellCenter-.026,handleCenterY-.0425,.052,.085,0,'#625a52',.002);
    const buttonSize=.04/scale;
    panel(bellCenter-buttonSize/2,handleCenterY-buttonSize/2,buttonSize,buttonSize,.002,'#e3d8bb',.001);
    panel(-.19,.65,.38,.09,.074,'#92784f');
    panel(-.165,.667,.33,.058,.080,'#c7aa76');
    panel(-.165,.667,.33,.009,.084,'#806644');
  }
  const handleWidth=.14;
  const handleX=.29;
  panel(handleX,.96,handleWidth,.045,.084,'#d3b780');
}

export const residentialFloor=actor=>Math.round((actor.hallHeight??0)/(rise*scale));

const hallReplies={
  window:["IT'S JUST A WINDOW.","I CAN SEE THE STREET."],
  flat:["IT'S CLOSED.","IT'S A DOOR."],
  bell:["I DON'T KNOW THE PEOPLE WHO LIVE HERE.","I DON'T WANT TO ANNOY THESE PEOPLE."],
  broom:['A BROOM.'],bucket:['A BUCKET.'],yard:["IT'S CLOSED."]
};

export function createResidentialHall(building,streetScene){
  const top=building.upperFloors,roofY=(top+1)*rise;
  // Align the stair head with the hut at the centre of this building.
  const originX=building.x+building.w/2-(hutLeft+hutRight)*scale/2;
  const originZ=building.z+building.d/2-(hutFront+hutBack)*scale/2;
  const roofW=building.w/scale,roofD=building.d/scale;
  const left=(building.x-originX)/scale,right=left+roofW;
  const front=(building.z-originZ)/scale,back=front+roofD;
  const doorTarget={x:roofDoorX*scale,z:hutBack*scale};
  let roofDoorOpen=false,doorMesh;
  function toggleRoofDoor(actor){
    if(Math.abs((actor.hallHeight??0)-roofY*scale)>.02||
      !doorwayTarget(actor,doorTarget,roofDoorWidth*scale/2))return false;
    roofDoorOpen=!roofDoorOpen;
    doorMesh.rotation.y=roofDoorOpen?Math.PI/2:0;
    return true;
  }
  const entry=residentialEntrance(building);
  const entryHalfWidth=entry.halfWidth/scale;
  const entryHeight=doorTop;
  const targets=Array.from({length:top+1},()=>[]);
  function addTarget(floor,kind,x,z,w,d){
    targets[floor].push({kind,minX:x*scale,maxX:(x+w)*scale,minZ:z*scale,maxZ:(z+d)*scale});
  }
  const floors=[],walls=[],groundObstacles=[];
  const ray=new Ray(new Vector3(),new Vector3(0,-1,0)),hit=new Vector3();
  const body=new Sphere(new Vector3(),margin);
  const standingBounds=new Box3();
  const maxStep=riser*scale+.012;
  function move(actor,dx,dz){
    const count=Math.max(1,Math.ceil(Math.hypot(dx,dz)/margin));
    for(let i=0;i<count;i++)for(const [ax,az] of [[dx/count,0],[0,dz/count]]){
      if(!ax&&!az)continue;
      if(lift.step(actor,ax,az,margin))continue;
      const previous=actor.hallHeight??0;
      ray.origin.set(actor.x+ax,previous+maxStep,actor.z+az);
      body.center.copy(ray.origin);body.center.y=previous+.45;
      if(Math.abs(previous-roofY*scale)<.02){
        const x=hingeX*scale,z=hutBack*scale;
        const leaf=standingBounds;
        leaf.min.set(x-(roofDoorOpen?.05*scale:0),previous,z);
        leaf.max.set(x+(roofDoorOpen?0:roofDoorWidth)*scale,previous+roofDoorHeight*scale,
          z+(roofDoorOpen?roofDoorWidth:.05)*scale);
        if(leaf.intersectsSphere(body))continue;
      }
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
        if(floor>=0&&floor<=top&&Math.abs(height-previous)<=maxStep)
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
  const railWidth=.05/scale,railDepth=.045/scale,railHeight=1.35/scale-railDepth;
  const picketWidth=.0375/scale,picketCount=2*(1+Math.ceil((steps-1)/3));
  const railColor='#62514a';
  const stairSide='#69635e';
  function drawFlights({box,primitive},groundFloor){
    // A single extruded tread-and-riser profile per flight has no internal box faces.
    // Size the guard relative to the walking actor.
    for(const ascending of [true,false]){
      const z=ascending?near:middle+.035;
      const height=i=>ascending?(i+1)*riser:rise-i*riser;
      const profile=new Shape();
      const enclosed=groundFloor&&ascending;
      profile.moveTo(0,enclosed?0:height(0)-.22);
      for(let i=0;i<steps;i++){
        const h=height(i);
        profile.lineTo(i*tread,h);profile.lineTo((i+1)*tread,h);
      }
      // The scaled flight is not an integer number of treads. The
      // landing takes the remaining length and small change in elevation.
      box(width+flightRun,rise/2+(ascending?0:landingLip)-.12,z,
        run-flightRun,.12,flightWidth,'#584d49','#827a72');
      if(enclosed){
        const lipX=width+flightRun;
        box(lipX,0,z,run-flightRun,rise/2-.12,flightWidth,stairSide);
      }
      profile.lineTo(flightRun,enclosed?0:height(steps-1)-.22);profile.closePath();
      const flight=new ExtrudeGeometry(profile,{depth:flightWidth,bevelEnabled:false});
      primitive(flight,new Matrix4().makeTranslation(width,0,z),stairSide,'#ada59a');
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
      primitive(rail,new Matrix4().makeTranslation(width,0,railZ),railColor);
      rail.dispose();
      for(let i=0;i<picketCount;i++){
        const x=tread/2+i*(flightRun-tread)/(picketCount-1);
        const base=height(Math.floor(x/tread));
        box(width+x-picketWidth/2,base,railZ+(railWidth-picketWidth)/2,
          picketWidth,railY(x)-base+railDepth/2,picketWidth,'#575453');
      }
    }
  }
  let lift;
  const liftCenter=5.55;
  const doorPlacements={flat:[],lift:[]};
  const room=createThreeInteriorScene({name:'residential',viewport:CLOSE_WALL_VIEW,background:'#24253e',actorsFor:()=>[],createExtras({scene,room,builder,material}){
    room.scale.setScalar(scale);
    lift=createResidentialLift(room,{top,rise,scale,wallX:width,center:liftCenter,building,scene});
    const doorInstances=[];
    for(const [kind,placements] of Object.entries(doorPlacements)){
      if(!placements.length)continue;
      const geometry=builder.build(({box,face})=>drawHallDoor(box,kind,face));
      const mesh=new InstancedMesh(geometry,material,placements.length);
      placements.forEach((matrix,index)=>mesh.setMatrixAt(index,matrix));
      room.add(mesh);
      doorInstances.push(mesh);
    }
    let upperFlights;
    if(top>0){
      const geometry=builder.build(parts=>drawFlights(parts,false));
      upperFlights=new InstancedMesh(geometry,material,top);
      const placement=new Matrix4();
      for(let floor=1;floor<=top;floor++)upperFlights.setMatrixAt(floor-1,placement.makeTranslation(0,floor*rise,0));
      room.add(upperFlights);
    }
    doorMesh=new Mesh(builder.build(({box})=>drawRoofDoor(box)),material);
    doorMesh.position.set(hingeX,roofY,-hutBack);
    room.add(doorMesh);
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
        if(rooftopObserver(frame.player))return {visible:false};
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
    // The interior hall extends beyond its street lot. From the roof only the
    // part inside the facade can be seen, including the stairs through the hatch.
    const lotPlanes=[
      new Plane(new Vector3(1,0,0),-left*scale),new Plane(new Vector3(-1,0,0),right*scale),
      new Plane(new Vector3(0,0,-1),-front*scale),new Plane(new Vector3(0,0,1),back*scale)
    ];
    const hallMaterials=[material,glass,pane.material,entrance.root.material];
    let clipped=false;
    return {prepare:windows.prepare.bind(windows),update(frame){
      lift.updateReflection(frame);
      windows.update(frame);
      const onRoof=Boolean(rooftopObserver(frame.player));
      if(clipped===onRoof)return;
      clipped=onRoof;
      for(const mat of hallMaterials)mat.clippingPlanes=onRoof?lotPlanes:null;
    },dispose(){
      lift.dispose();
      for(const mesh of doorInstances){mesh.geometry.dispose();mesh.dispose();}
      upperFlights?.geometry.dispose();upperFlights?.dispose();windows.dispose();glazing.dispose();glass.dispose();doorMesh.geometry.dispose();entrance.dispose();pane.geometry.dispose();pane.material.dispose();}};
  },drawRoom({box,primitive}){
    function solid(collection,x,y,z,w,h,d,...colors){
      collection.push(new Box3(new Vector3(x,y,z),new Vector3(x+w,y+h,z+d)));
      box(x,y,z,w,h,d,...colors);
    }
    const floorSlab=(...args)=>solid(floors,...args);
    const wall=(...args)=>solid(walls,...args);
    const plaster='#b8b0a1',tile='#827a72';
    function door(wall,along,y,kind){
      function doorTarget(kind,center,halfWidth){
        const floor=Math.round(y/rise);
        if(wall==='left'||wall==='right'){
          addTarget(floor,kind,wall==='left'?.025:width-.025,center-halfWidth,0,2*halfWidth);
        }else{
          addTarget(floor,kind,center-halfWidth,wall==='back'?depth-.025:.025,2*halfWidth,0);
        }
      }
      if(kind==='flat'||kind==='yard')doorTarget(kind,along,doorHalfWidth);
      if(kind==='flat'){
        const sign=wall==='right'||wall==='front'?-1:1;
        doorTarget('bell',along+sign*(doorHalfWidth+.17),.12);
      }
      const lateral=wall==='left'||wall==='right';
      const x=lateral?(wall==='left'?0:width):along;
      const z=lateral?along:(wall==='back'?depth:0);
      if(kind==='yard'){
        drawHallDoor((a,b,c,...args)=>box(x+a,y+b,z+c,...args),kind);
        return;
      }
      const angle={back:0,left:Math.PI/2,right:-Math.PI/2,front:Math.PI}[wall];
      doorPlacements[kind].push(new Matrix4().makeRotationY(angle).setPosition(x,y,-z));
    }
    // Segment each wall around its doors; use the same opening for the leaf and collision.
    function hallWall(side,y,start,end,doors){
      const lateral=side==='left'||side==='right';
      const fixed={left:-.12,right:width,front:-.12,back:depth}[side];
      const color=lateral?plaster:'#a9a094';
      function segment(from,to,bottom,height){
        if(to<=from)return;
        if(y===top*rise)height=Math.min(height,rise-slabThickness-bottom);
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
        if(kind!=='lift')walls.push(barrier);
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
        addTarget(floor,'window',left,0,windowWidth,0);
        hallWall('front',y,0,left,[]);
        hallWall('front',y,right,width,[]);
        wall(left,y,-.12,windowWidth,windowSill,.12,'#a9a094');
        wall(left,y+head,-.12,windowWidth,rise-head-(floor===top?slabThickness:0),.12,'#a9a094');
        for(const x of [left,doorCenter-.03,right-.06])
          box(x,y+windowSill,-.08,.06,windowHeight,.10,trim);
        box(left,y+head-.06,-.08,windowWidth,.06,.10,trim);
        box(left-.07,y+windowSill-.04,-.12,windowWidth+.14,.08,.24,trim);
      }
      hallWall('back',y,0,width,[[doorCenter,floor?'flat':'yard']]);
      hallWall('right',y,0,near,[]);
      hallWall('right',y,far,depth,floor?[[liftCenter,'lift'],[8.25,'flat']]:[[liftCenter,'lift']]);
      if(floor===0){
        // A recessed yard wall and fence are visible through the glazed opening.
        box(-width,0,depth+2,width*3,4,.12,'#404c50');
        for(let x=-2;x<width+2;x+=.28)box(x,0,depth+1.4,.25,1.72,.08,'#53655b');
      }
      box(2.45,y+rise-.16,4.85,1.1,.04,.30,'#ede3bd');
      // At the roof opening the slab edge supplies the last strip of wall.
      const stairWallHeight=floor===top?rise-slabThickness:rise;
      for(const z of [near-.12,far])wall(width+.12,y,z,end-width-.12,stairWallHeight,.12,'#989086');
      wall(end,y,near,.12,stairWallHeight,far-near,'#a9a094');
      if(floor===0)floorSlab(width,-.12,near,end-width,.12,far-near,tile,'#a69c8e');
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
          const bounds=geometry.boundingBox.clone().applyMatrix4(pose);
          groundObstacles.push(bounds);
          addTarget(0,'broom',bounds.min.x,bounds.min.z,bounds.max.x-bounds.min.x,bounds.max.z-bounds.min.z);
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
        const bounds=bucket.boundingBox.clone().applyMatrix4(bucketPose);
        groundObstacles.push(bounds);
        addTarget(0,'bucket',bounds.min.x,bounds.min.z,bounds.max.x-bounds.min.x,bounds.max.z-bounds.min.z);
        bucket.dispose();
      }
      floorSlab(turn,y+rise/2-.12,near,landing,.12,far-near,trim,tile);
      if(floor===0)drawFlights({box,primitive},true);
      for(const ascending of [true,false]){
        const z=ascending?near:middle+.035;
        const height=i=>ascending?(i+1)*riser:rise-i*riser;
        const railZ=ascending?z+flightWidth-railWidth:z;
        const railY=x=>(ascending?x*pitch:rise-x*pitch)+railHeight;
        for(let i=0;i<steps;i++){
          const from=i*tread,to=i===steps-1?run:(i+1)*tread;
          const base=height(i);
          if(floor===0&&ascending){
            groundObstacles.push(new Box3(new Vector3(width+from,0,z),
              new Vector3(width+(i+1)*tread,base,z+flightWidth)));
          }
          walls.push(new Box3(new Vector3(width+from,y+base,railZ),
            new Vector3(width+to,y+Math.max(railY(from),railY(to))+railDepth,railZ+railWidth)));
        }
        if(floor===0&&ascending)groundObstacles.push(new Box3(
          new Vector3(width+flightRun,0,z),new Vector3(turn,rise/2,z+flightWidth)));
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
    function deck(x,z,w,d){
      floorSlab(x,roofY-slabThickness,z,w,slabThickness,d,building.color);
    }
    // Four slabs leave the stair opening clear all the way to the top landing.
    deck(left,front,roofW,near-front);
    deck(left,far,roofW,back-far);
    deck(left,near,width-left,far-near);
    deck(openingEnd,near,right-openingEnd,far-near);
    // Close the ceiling over any interior footprint extending beyond the roof.
    if(left>0)box(0,roofY-slabThickness,0,left,slabThickness,depth,plaster);
    if(back<depth)box(Math.max(0,left),roofY-slabThickness,back,width-Math.max(0,left),slabThickness,depth-back,plaster);
    for(const z of [front,back-.12])wall(left,roofY,z,roofW,parapetHeight,.12,'#66646b','#99959a');
    for(const x of [left,right-.12])wall(x,roofY,front+.12,.12,parapetHeight,roofD-.24,'#66646b','#99959a');
    drawRoofHut((x,y,z,...args)=>box(x,roofY+y,z,...args),
      (x,y,z,...args)=>wall(x,roofY+y,z,...args),building.color);
    const lining=.002,innerLeft=hutLeft+.12,innerRight=hutRight-.12;
    for(const x of [innerLeft,innerRight-lining])
      box(x,roofY,near,lining,hutHeight,far-near,'#a89f8d');
    box(innerLeft,roofY,near,innerRight-innerLeft,hutHeight,lining,'#c8bfa9');
    const jamb=hingeX+roofDoorWidth;
    box(innerLeft,roofY,far-lining,hingeX-innerLeft,hutHeight,lining,'#c8bfa9');
    box(jamb,roofY,far-lining,innerRight-jamb,hutHeight,lining,'#c8bfa9');
    box(hingeX,roofY+roofDoorHeight,far-lining,roofDoorWidth,hutHeight-roofDoorHeight,lining,'#c8bfa9');
    const guardEnd=middle+.035+railWidth;
    const guardLength=guardEnd-near;
    box(width-railWidth,roofY+railHeight,near,railWidth,railDepth,guardLength,railColor);
    const posts=1+Math.ceil((guardLength-picketWidth)/((flightRun-tread)/(picketCount-1)));
    for(let i=0;i<posts;i++){
      const z=near+i*(guardLength-picketWidth)/(posts-1);
      box(width-(railWidth+picketWidth)/2,roofY,z,picketWidth,railHeight,picketWidth,'#575453');
    }
    walls.push(new Box3(new Vector3(width-railWidth,roofY,near),
      new Vector3(width,roofY+railHeight+railDepth,guardEnd)));
  }});
  room.interactionReply=actor=>{
    const floor=residentialFloor(actor);
    if(!targets[floor]||Math.abs((actor.hallHeight??0)-floor*rise*scale)>.2)return null;
    const target=nearestSurfaceTarget(actor,targets[floor],2.5);
    if(!target)return null;
    const replies=hallReplies[target.kind];
    return replies[Math.floor(Math.random()*replies.length)];
  };
  room.toggleRoofDoor=toggleRoofDoor;
  room.move=move;
  const street=createElevatedStreetView();
  const streetOrigin={x:originX,z:originZ,nx:0,nz:1};
  const stairHead={x:width*scale,z:(middle+.035+far)*scale/2};
  function rooftopObserver(actor){
    if((actor.hallHeight??0)+1.65<roofY*scale)return null;
    return streetViewPosition(actor,0,0,streetOrigin);
  }
  return {...room,
    lift,
    renderOverlay(renderer){lift.render(renderer);},
    streetObserver(actor){
      return rooftopObserver(actor)??streetViewPosition({...actor,...stairHead},0,0,streetOrigin);
    },
    prepare(renderer,frame){
      room.prepare(renderer,frame);
      // Warm the actual rooftop scene from the top flight before presenting the hall.
      const observer=streetViewPosition({...frame.player,...stairHead},0,0,streetOrigin);
      for(const angle of [0,Math.PI/2,Math.PI,-Math.PI/2]){
        street.render(renderer,frame,{...observer,angle},building.h+1.65,building);
      }
    },
    renderBackground(renderer,frame){
      const player=rooftopObserver(frame.player);
      if(!player)return false;
      street.render(renderer,frame,player,building.h+(frame.eye-roofY*scale),building);
      return true;
    },
    dispose(){street.dispose();room.dispose();}
  };
}
