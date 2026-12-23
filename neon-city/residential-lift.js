// SPDX-License-Identifier: AGPL-3.0-only
import {BoxGeometry,BufferGeometry,Color,DoubleSide,Float32BufferAttribute,Group,InstancedMesh,Matrix4,Mesh,MeshBasicMaterial,OrthographicCamera,PlaneGeometry,Raycaster,Scene,Vector2} from './vendor/three/three.module.js';
import {createRoomMirror,createMirrorPlayer} from './three-room-mirror.js';
import {fxOutput} from './audio-options.js';
import {nearestSurfaceTarget} from './three-floor-targets.js';

const digits=['','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];
const segments=[['a',0,1],['b',.5,.5],['c',.5,-.5],['d',0,-1],['e',-.5,-.5],['f',-.5,.5],['g',0,0]];
// The diagonal slash distinguishes the ground-floor zero from the letter O.
const groundGlyph=[
  [0,.89,1.54,.22],[0,-.89,1.54,.22],
  [-.66,0,.22,1.56],[.66,0,.22,1.56],[0,0,.19,1.90,-Math.PI/5]
];
const floorGlyphs=digits.map((active,n)=>n===0?groundGlyph:segments
  .filter(([letter])=>active.includes(letter))
  .map(([letter,x,y])=>'adg'.includes(letter)?[x,y,.85,.18]:[x,y,.18,.83]));
const halfDoor=.81,cabDepth=1.9,halfCab=1.12;
// One continuous surface per leaf. The black seal is part of the face itself.
function doorFace(){
  const points=[],colors=[];
  function strip(from,to,color){
    const tint=new Color(color);
    for(const [z,y] of [[from,0],[to,0],[to,1],[from,0],[to,1],[from,1]]){
      points.push(0,y,z);
      colors.push(tint.r,tint.g,tint.b);
    }
  }
  strip(0,.019,'#050607');
  strip(.019,1,'#778891');
  const face=new BufferGeometry();
  face.setAttribute('position',new Float32BufferAttribute(points,3));
  face.setAttribute('color',new Float32BufferAttribute(colors,3));
  return face;
}

export function createResidentialLift(room,{top,rise,scale,wallX,center,building,scene}){
  const resources=[],instances=[];
  const geometry=g=>(resources.push(g),g);
  const material=color=>{const m=new MeshBasicMaterial({color});resources.push(m);return m;};
  const cube=geometry(new BoxGeometry()),plane=geometry(new PlaneGeometry());
  const graphite=material('#29343c'),steel=material('#778891'),slate=material('#495963');
  const glass=material('#182831'),accent=material('#85dfdf'),white=material('#e3f2ef');
  function box(parent,x,y,z,w,h,d,mat){
    const mesh=new Mesh(cube,mat);
    mesh.position.set(x,y,z);mesh.scale.set(w,h,d);parent.add(mesh);return mesh;
  }
  function panelFace(parent,x,y,z,w,h,mat){
    const mesh=new Mesh(plane,mat);
    mesh.position.set(x,y,z);mesh.scale.set(w,h,1);parent.add(mesh);return mesh;
  }
  function digit(parent,n,x,y,z,size,mat){
    for(const [dx,dy,w,h,angle=0] of floorGlyphs[n]){
      panelFace(parent,x+dx*size,y+dy*size,z,w*size,h*size,mat).rotation.z=angle;
    }
  }

  // All landing doors and LED segments share geometry across storeys.
  const count=top+1,placement=new Matrix4();
  function batch(mat,n,shape=cube){
    const mesh=new InstancedMesh(shape,mat,n);
    mesh.frustumCulled=false;room.add(mesh);instances.push(mesh);return mesh;
  }
  const landingRotation=new Matrix4();
  function place(mesh,i,x,y,z,w,h,d,angle=0){
    placement.makeScale(w,h,d);
    if(angle)placement.premultiply(landingRotation.makeRotationX(-angle));
    placement.setPosition(x,y,z);mesh.setMatrixAt(i,placement);
    mesh.instanceMatrix.needsUpdate=true;
  }
  const leafGeometry=geometry(doorFace());
  const leafMaterial=new MeshBasicMaterial({vertexColors:true,side:DoubleSide});
  resources.push(leafMaterial);
  function doorPair(parent,x,y,z){
    return [-1,1].map(sign=>{
      const mesh=new Mesh(leafGeometry,leafMaterial);
      mesh.position.set(x,y,z);
      mesh.rotation.y=sign<0?Math.PI:0;
      mesh.scale.set(1,2.24,halfDoor);
      parent.add(mesh);
      return mesh;
    });
  }
  const landingDoors=Array.from({length:count},(_,i)=>doorPair(room,wallX+.06,i*rise,-center));
  const landingFace=geometry(new PlaneGeometry().rotateY(-Math.PI/2));
  const screens=batch(glass,count,landingFace),led=batch(material('#ff3931'),count*7,landingFace);
  for(let i=0;i<count;i++)place(screens,i,wallX-.046,i*rise+2.46,-center,1,.25,.50);

  const car=new Group();car.position.set(wallX,0,-center);room.add(car);
  // Keep the full-width shell behind the back of the landing wall (.12).
  // Only the doorway-width sill spans the wall, and stays at its landing when the cab travels.
  const cabFront=.14,shellLength=cabDepth-cabFront,shellCenter=cabFront+shellLength/2;
  box(car,shellCenter,-.05,0,shellLength,.1,halfCab*2,graphite);
  const sills=batch(graphite,count);
  for(let floor=0;floor<count;floor++){
    place(sills,floor,wallX+cabFront/2,floor*rise-.05,-center,cabFront,.1,halfDoor*2);
  }
  box(car,shellCenter,2.27,0,shellLength,.06,halfCab*2,graphite);
  box(car,cabDepth,1.12,0,.08,2.24,halfCab*2,slate);
  for(const sign of [-1,1]){
    box(car,shellCenter,1.12,sign*halfCab,shellLength,2.24,.08,slate);
    box(car,shellCenter,2.23,sign*.78,shellLength-.18,.024,.10,white);
    if(sign===1){
      box(car,shellCenter,1.57,sign*(halfCab-.046),shellLength-.12,.32,.018,graphite);
      box(car,shellCenter,1.42,sign*(halfCab-.06),shellLength-.12,.018,.014,accent);
      box(car,shellCenter,.86,sign*(halfCab-.07),shellLength-.16,.045,.055,steel);
    }
    box(car,.16,1.12,sign*(halfCab+halfDoor)/2,.06,2.24,halfCab-halfDoor,slate);
  }
  const carDoors=doorPair(car,.16,0,0);

  const mirrorWidth=1.72,mirrorHeight=1.3,frameWidth=.018;
  const mirrorX=cabDepth-.055,mirrorY=1.26;
  box(car,mirrorX+.006,mirrorY,0,.01,mirrorHeight+2*frameWidth,mirrorWidth+2*frameWidth,material('#adb1b3'));
  const mirror=createRoomMirror(mirrorWidth,mirrorHeight);
  mirror.rotation.y=-Math.PI/2;
  mirror.position.set(mirrorX,mirrorY,0);
  car.add(mirror);
  const mirrorPlayer=createMirrorPlayer(scene);
  const reflect=mirror.onBeforeRender;
  mirror.onBeforeRender=function(renderer,scene,camera){
    this.getReflectionCamera(camera).layers.enable(1);
    reflect.call(this,renderer,scene,camera);
  };

  const panel=new Group(),buttons=[];
  const rows=Math.ceil(count/2),h=rows*.105+.065;
  panelFace(panel,0,0,0,.245,h,glass);
  for(let n=0;n<count;n++){
    const x=(n%2-.5)*.108,y=((rows-1)/2-Math.floor(n/2))*.105;
    const button=panelFace(panel,x,y,.001,.078,.073,slate);
    button.userData.floor=n;
    buttons.push(button);
    digit(panel,n,x,y,.002,.019,white);
  }
  // Repeated button faces and numeral segments share draw calls in the car.
  // Keep individual pickable meshes in the close-up for Three.js raycasting.
  const mounted=new Group();
  const partsByMaterial=new Map();
  for(const part of panel.children){
    if(!partsByMaterial.has(part.material))partsByMaterial.set(part.material,[]);
    partsByMaterial.get(part.material).push(part);
  }
  for(const [mat,parts] of partsByMaterial){
    const mesh=new InstancedMesh(parts[0].geometry,mat,parts.length);
    parts.forEach((part,i)=>{part.updateMatrix();mesh.setMatrixAt(i,part.matrix);});
    mounted.add(mesh);instances.push(mesh);
  }
  const panelZ=-halfCab+.056;
  mounted.position.set(shellCenter,1.18,panelZ);
  car.add(mounted);
  const displayY=h/2+.088;
  const indicators=[panel,mounted].map(parent=>{
    panelFace(parent,0,displayY,0,.22,.13,glass);
    return Array.from({length:7},()=>panelFace(parent,0,displayY,.001,1,1,led.material));
  });
  const closeup=new Scene();closeup.add(panel);
  const extent=Math.max(.52,h*.65);
  const camera=new OrthographicCamera(-extent*16/9,extent*16/9,extent,-extent,.01,5);
  camera.position.z=2;camera.updateMatrixWorld();panel.updateMatrixWorld(true);
  const ray=new Raycaster(),pointer=new Vector2();
  let position=building.liftFloor??0,destination=position,open=0,doorState='closed',holdTime=0,zoom=false,lastDigit=-1;
  let soundLoad=null,soundBuffer=null,doorDirection=0,travelling=false;
  const voices=new Map();
  function playCue(context,slot,channel,distance){
    if(!soundBuffer||context?.state!=='running')return;
    voices.get(channel)?.stop();
    const source=context.createBufferSource(),gain=context.createGain();
    source.buffer=soundBuffer;
    gain.gain.value=.75/(1+.22*distance);
    source.connect(gain);gain.connect(fxOutput(context));
    voices.set(channel,source);
    source.onended=()=>{
      source.disconnect();gain.disconnect();
      if(voices.get(channel)===source)voices.delete(channel);
    };
    source.start(0,slot*1.4,channel==='doors'?.56:1.4);
  }
  function draw(){
    car.position.y=position*rise;
    const level=Math.round(position);
    // At a landing the same pair is visible from the hallway and the cab.
    // Between floors the moving cab needs its own closed inner surface.
    const docked=Number.isInteger(position);
    for(const leaf of carDoors)leaf.visible=!docked;
    for(let floor=0;floor<count;floor++){
      const amount=floor===position?open:0;
      landingDoors[floor].forEach((leaf,index)=>{
        leaf.visible=amount<1;
        leaf.position.z=-center+(index===0?-1:1)*halfDoor*amount;
        leaf.scale.z=halfDoor*(1-amount);
      });
    }
    if(level===lastDigit)return;
    lastDigit=level;
    const glyph=floorGlyphs[level];
    for(const indicator of indicators)indicator.forEach((mesh,i)=>{
      mesh.visible=i<glyph.length;
      if(!mesh.visible)return;
      const [x,y,w,h,angle=0]=glyph[i];
      mesh.rotation.z=angle;
      mesh.position.set(x*.045,displayY+y*.045,.001);
      mesh.scale.set(w*.045,h*.045,1);
    });
    let index=0;
    for(let floor=0;floor<count;floor++)for(const [x,y,w,h,angle] of glyph){
      place(led,index++,wallX-.047,floor*rise+2.46+y*.084,-center+x*.084,1,h*.084,w*.084,angle);
    }
    led.count=index;
  }
  draw();
  const callZ=center+halfDoor+.195;
  const callTarget={minX:wallX*scale,maxX:wallX*scale,minZ:(callZ-.14)*scale,maxZ:(callZ+.14)*scale};
  const panelTarget={minX:(wallX+shellCenter-.16)*scale,maxX:(wallX+shellCenter+.16)*scale,
    minZ:(center-panelZ)*scale,maxZ:(center-panelZ)*scale};
  function choose(n){
    if(!Number.isInteger(n)||n<0||n>top)return;
    destination=n;
    zoom=false;
    if(n===position){
      doorState=open===1?'holding':'opening';
      holdTime=5;
    }
  }
  function inCar(actor){
    return Math.abs(actor.hallHeight-position*rise*scale)<.02&&actor.x>wallX*scale&&
      actor.x<=(wallX+cabDepth)*scale&&Math.abs(actor.z/scale-center)<halfCab;
  }
  return {
    updateReflection(frame){mirrorPlayer.update(frame);},
    get zoomed(){return zoom;},
    interact(actor){
      if(inCar(actor)){
        if(Number.isInteger(position)&&nearestSurfaceTarget(actor,[panelTarget],3)){
          zoom=true;return true;
        }
        return false;
      }
      const floor=Math.round(actor.hallHeight/(rise*scale));
      if(floor<0||floor>top||Math.abs(actor.hallHeight-floor*rise*scale)>.1||
        !nearestSurfaceTarget(actor,[callTarget],2.5))return false;
      choose(floor);return true;
    },
    update(dt,actor,companion,droppedItems,context){
      if(context&&!soundLoad){
        soundLoad=fetch(new URL('./assets/residential-lift.wav',import.meta.url))
          .then(response=>response.ok?response.arrayBuffer():Promise.reject())
          .then(data=>context.decodeAudioData(data))
          .then(buffer=>{soundBuffer=buffer;}).catch(()=>{});
      }
      const before=position,previousOpen=open,riding=inCar(actor);
      const companionRiding=companion&&inCar(companion);
      if(doorState==='holding'){
        holdTime-=dt;
        if(holdTime<=0)doorState='closing';
      }
      if(doorState==='closing'){
        const doorX=(wallX+.06)*scale,doorZ=center*scale,floorY=position*rise*scale;
        const across=(body,radius)=>Math.abs(body.x-doorX)<=radius&&
          Math.abs(body.z-doorZ)<=halfDoor*scale+radius&&
          Math.abs((body.hallHeight??body.ground??0)-floorY)<.18;
        const roomId=building.x+','+building.z+':residential:'+position;
        if(across(actor,.18)||(companion&&across(companion,.18))||
          droppedItems?.some(item=>item.room===roomId&&across(item,.18))){
          doorState='opening';
        }else{
          open=Math.max(0,open-dt*1.8);
          if(open===0)doorState='closed';
        }
      }else if(doorState==='closed'&&destination!==position){
        const remaining=destination-position;
        position=Math.abs(remaining)<=dt*.75?destination:position+Math.sign(remaining)*dt*.75;
        if(position===destination){
          building.liftFloor=position;
          doorState='opening';
        }
      }
      if(doorState==='opening'){
        open=Math.min(1,open+dt*1.8);
        if(open===1){doorState='holding';holdTime=5;}
      }
      if(riding)actor.hallHeight=position*rise*scale;
      if(companionRiding)companion.ground=companion.y=companion.hallHeight=position*rise*scale;
      const moving=before!==position,direction=Math.sign(open-previousOpen);
      if(moving||direction){
        const distance=Math.hypot(actor.x-wallX*scale,actor.z-center*scale,
          (actor.hallHeight??0)-position*rise*scale);
        if(moving&&!travelling)playCue(context,2,'motor',distance);
        if(moving&&position===destination)playCue(context,3,'motor',distance);
        if(direction&&direction!==doorDirection)playCue(context,direction>0?0:1,'doors',distance);
        draw();
      }
      travelling=moving&&position!==destination;
      doorDirection=direction;
    },
    // Handle only the cab footprint and its threshold. Ordinary hall movement
    // continues to use the hall's floor and wall collisions.
    step(actor,dx,dz,margin){
      if(zoom)return true;
      if(actor.hallHeight>top*rise*scale+.02)return false;
      const x=actor.x+dx,z=actor.z+dz,edge=wallX*scale;
      if(!inCar(actor)&&(actor.x>edge||x<=edge-margin||Math.abs(z/scale-center)>halfDoor))return false;
      const inside=inCar(actor);
      const aligned=Number.isInteger(position)&&Math.abs(actor.hallHeight-position*rise*scale)<.02;
      const retreating=inside&&actor.x>=(wallX+.06)*scale&&dx>0;
      if(x<edge+.23*scale&&!retreating){
        if(!aligned||Math.abs(z/scale-center)>open*halfDoor-margin/scale)return true;
        if(x<edge-margin&&!inside)return false;
      }
      if(x>(wallX+cabDepth-.04)*scale-margin||Math.abs(z/scale-center)>halfCab-.04-margin/scale)return true;
      actor.x=x;actor.z=z;return true;
    },
    key(key){
      if(key===' '||key==='Enter'||key==='Escape')zoom=false;
      else if(key==='g'||key==='G')choose(0);
      else if(/^\d$/.test(key))choose(Number(key));
    },
    pointer(x,y){
      pointer.set(x,y);ray.setFromCamera(pointer,camera);
      const hit=ray.intersectObjects(buttons,false)[0];
      if(hit)choose(hit.object.userData.floor);
      else if(!ray.intersectObject(panel.children[0],false).length)zoom=false;
    },
    render(renderer){
      if(!zoom)return;
      const auto=renderer.autoClear;renderer.autoClear=false;
      try{renderer.clearDepth();renderer.render(closeup,camera);}finally{renderer.autoClear=auto;}
    },
    dispose(){for(const source of voices.values())source.stop();mirror.geometry.dispose();mirror.dispose();mirrorPlayer.dispose();for(const mesh of instances)mesh.dispose();for(const resource of resources)resource.dispose();}
  };
}
