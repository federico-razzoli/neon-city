// SPDX-License-Identifier: AGPL-3.0-only
import {BoxGeometry,CylinderGeometry,Group,InstancedMesh,Matrix4,Mesh,MeshBasicMaterial,OrthographicCamera,Raycaster,Scene,Vector2} from './vendor/three/three.module.js';
import {nearestSurfaceTarget} from './three-floor-targets.js';

const digits=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];
const segments=[['a',0,1],['b',.5,.5],['c',.5,-.5],['d',0,-1],['e',-.5,-.5],['f',-.5,.5],['g',0,0]];
const halfDoor=.81,cabDepth=1.9,halfCab=1.12;
const doorClearance=.004,leafHeight=2.24-2*doorClearance;

export function createResidentialLift(room,{top,rise,scale,wallX,center,building}){
  const resources=[],instances=[];
  const geometry=g=>(resources.push(g),g);
  const material=color=>{const m=new MeshBasicMaterial({color});resources.push(m);return m;};
  const cube=geometry(new BoxGeometry()),round=geometry(new CylinderGeometry(1,1,1,20));
  const bronze=material('#937955'),brass=material('#d0b182'),steel=material('#838b8c');
  const walnut=material('#654838'),dark=material('#302a29'),light=material('#ebdcb8');
  const red=material('#ff603e'),ivory=material('#f3e8ca');
  function box(parent,x,y,z,w,h,d,mat){
    const mesh=new Mesh(cube,mat);
    mesh.position.set(x,y,z);mesh.scale.set(w,h,d);parent.add(mesh);return mesh;
  }
  function digit(parent,n,x,y,z,size,mat){
    for(const [letter,dx,dy] of segments){
      if(!digits[n].includes(letter))continue;
      const horizontal=letter==='a'||letter==='d'||letter==='g';
      box(parent,x+dx*size,y+dy*size,z,(horizontal?.85:.18)*size,(horizontal?.18:.83)*size,.006,mat);
    }
  }

  // All landing doors and LED segments share geometry across storeys.
  const count=top+1,placement=new Matrix4();
  function batch(mat,n){
    const mesh=new InstancedMesh(cube,mat,n);
    mesh.frustumCulled=false;room.add(mesh);instances.push(mesh);return mesh;
  }
  function place(mesh,i,x,y,z,w,h,d){
    placement.makeScale(w,h,d).setPosition(x,y,z);mesh.setMatrixAt(i,placement);
    mesh.instanceMatrix.needsUpdate=true;
  }
  const leaves=batch(steel,count*2),screens=batch(dark,count),led=batch(red,count*7);
  for(let i=0;i<count;i++)place(screens,i,wallX-.045,i*rise+2.46,-center,.045,.31,.44);

  const car=new Group();car.position.set(wallX,0,-center);room.add(car);
  box(car,cabDepth/2,-.05,0,cabDepth,.1,halfCab*2,bronze);
  box(car,cabDepth/2,2.27,0,cabDepth,.06,halfCab*2,light);
  box(car,cabDepth,1.12,0,.08,2.24,halfCab*2,walnut);
  for(const sign of [-1,1]){
    box(car,cabDepth/2,1.12,sign*halfCab,cabDepth,2.24,.08,walnut);
    box(car,cabDepth/2,.86,sign*(halfCab-.07),cabDepth-.16,.045,.055,brass);
    box(car,.16,1.12,sign*(halfCab+halfDoor)/2,.06,2.24,halfCab-halfDoor,walnut);
  }
  const carDoors=[-1,1].map(sign=>box(car,.14,1.12,sign*halfDoor/2,.045,leafHeight,halfDoor,steel));

  const panel=new Group(),buttons=[];
  const rows=Math.ceil(count/2),h=rows*.21+.17;
  box(panel,0,0,0,.53,h,.045,bronze);
  for(let n=0;n<count;n++){
    const x=(n%2-.5)*.225,y=((rows-1)/2-Math.floor(n/2))*.21;
    for(const [radius,z,mat] of [[.091,.033,brass],[.075,.053,dark]]){
      const button=new Mesh(round,mat);
      button.rotation.x=Math.PI/2;button.scale.set(radius,.026,radius);
      button.position.set(x,y,z);button.userData.floor=n;panel.add(button);
      buttons.push(button);
    }
    digit(panel,n,x,y,.072,.04,ivory);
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
  mounted.position.set(cabDepth-.05,1.18,0);mounted.rotation.y=-Math.PI/2;car.add(mounted);
  const closeup=new Scene();closeup.add(panel);
  const extent=Math.max(.52,h*.65);
  const camera=new OrthographicCamera(-extent*16/9,extent*16/9,extent,-extent,.01,5);
  camera.position.z=2;camera.updateMatrixWorld();panel.updateMatrixWorld(true);
  const ray=new Raycaster(),pointer=new Vector2();
  let position=building.liftFloor??0,destination=position,open=0,called=false,zoom=false,lastDigit=-1;
  function draw(){
    car.position.y=position*rise;
    const level=Math.round(position);
    // Only the part of a sliding leaf inside the opening is visible.
    // Keep the outside edge at the jamb as the leading edge retracts.
    const outer=halfDoor-doorClearance;
    let visibleLeaves=0;
    for(let i=0;i<count;i++){
      const inner=doorClearance+(i===position?open:0)*(outer-doorClearance);
      if(inner>=outer)continue;
      for(const sign of [-1,1]){
        place(leaves,visibleLeaves++,wallX+.055,i*rise+1.12,-center+sign*(inner+outer)/2,
          .045,leafHeight,outer-inner);
      }
    }
    leaves.count=visibleLeaves;
    const inner=doorClearance+open*(outer-doorClearance);
    carDoors.forEach((leaf,j)=>{
      leaf.visible=open<1;
      leaf.scale.z=outer-inner;
      leaf.position.z=(j?1:-1)*(inner+outer)/2;
    });
    if(level===lastDigit)return;
    lastDigit=level;
    let index=0;
    for(let floor=0;floor<count;floor++)for(const [letter,x,y] of segments){
      if(!digits[level].includes(letter))continue;
      const horizontal='adg'.includes(letter);
      place(led,index++,wallX-.072,floor*rise+2.46+y*.105,-center+x*.105,.008,horizontal?.019:.087,horizontal?.089:.019);
    }
    led.count=index;
  }
  draw();
  const callZ=center+halfDoor+.195;
  const callTarget={minX:wallX*scale,maxX:wallX*scale,minZ:(callZ-.14)*scale,maxZ:(callZ+.14)*scale};
  const panelTarget={minX:(wallX+cabDepth-.10)*scale,maxX:(wallX+cabDepth-.10)*scale,minZ:(center-.32)*scale,maxZ:(center+.32)*scale};
  function choose(n){
    if(!Number.isInteger(n)||n<0||n>top)return;
    destination=n;called=true;zoom=false;
  }
  function inCar(actor){
    return Math.abs(actor.hallHeight-position*rise*scale)<.02&&actor.x>wallX*scale&&
      actor.x<=(wallX+cabDepth)*scale&&Math.abs(actor.z/scale-center)<halfCab;
  }
  return {
    get zoomed(){return zoom;},
    interact(actor){
      if(inCar(actor)){
        if(position===destination&&open===1&&nearestSurfaceTarget(actor,[panelTarget],3)){
          zoom=true;return true;
        }
        return false;
      }
      const floor=Math.round(actor.hallHeight/(rise*scale));
      if(floor<0||floor>top||Math.abs(actor.hallHeight-floor*rise*scale)>.1||
        !nearestSurfaceTarget(actor,[callTarget],2.5))return false;
      choose(floor);return true;
    },
    update(dt,actor){
      const before=position,previousOpen=open,riding=inCar(actor);
      if(called&&destination!==position){
        if(open>0)open=Math.max(0,open-dt*1.8);
        else{
          const direction=Math.sign(destination-position);
          position+=direction*Math.min(Math.abs(destination-position),dt*.75);
          if(position===destination)building.liftFloor=destination;
        }
      }else if(called)open=Math.min(1,open+dt*1.8);
      if(riding)actor.hallHeight=position*rise*scale;
      if(before!==position||open!==previousOpen)draw();
    },
    // Handle only the cab footprint and its threshold. Ordinary hall movement
    // continues to use the hall's floor and wall collisions.
    step(actor,dx,dz,margin){
      if(zoom)return true;
      if(actor.hallHeight>top*rise*scale+.02)return false;
      const x=actor.x+dx,z=actor.z+dz,edge=wallX*scale;
      if(!inCar(actor)&&(actor.x>edge||x<=edge-margin||Math.abs(z/scale-center)>halfDoor))return false;
      const inside=inCar(actor);
      const aligned=position===destination&&open===1&&Math.abs(actor.hallHeight-position*rise*scale)<.02;
      if(x<edge+.23*scale){
        if(!aligned||Math.abs(z/scale-center)>halfDoor-margin/scale)return true;
        if(x<edge-margin&&!inside)return false;
      }
      if(x>(wallX+cabDepth-.04)*scale-margin||Math.abs(z/scale-center)>halfCab-.04-margin/scale)return true;
      actor.x=x;actor.z=z;return true;
    },
    key(key){
      if(key===' '||key==='Enter'||key==='Escape')zoom=false;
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
    dispose(){for(const mesh of instances)mesh.dispose();for(const resource of resources)resource.dispose();}
  };
}
