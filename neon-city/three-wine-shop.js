// SPDX-License-Identifier: AGPL-3.0-only
import * as THREE from './vendor/three/three.module.js';
import {CLOSE_WALL_VIEW,createThreeInteriorScene} from './three-interior-scene.js';
import {Till} from './three-till.js';
import {wineShopSpawn} from './wine-shop.js';

export function createThreeWineShopScene(){
  let spatial;
  const interior=createThreeInteriorScene({name:'wines',viewport:CLOSE_WALL_VIEW,actorsFor:()=>[],createExtras({scene,room}){
    const solids=[],targets=[],batches=new Map();
    const cube=new THREE.BoxGeometry(1,1,1),cylinder=new THREE.CylinderGeometry(.5,.5,1,16);
    function lathe(points){
      return new THREE.LatheGeometry(points.map(([r,y])=>new THREE.Vector2(r,y)),16);
    }
    const wine=lathe([[0,0],[.047,0],[.047,.205],[.018,.249],[.016,.315],[0,.315]]);
    const liquor=lathe([[0,0],[.061,0],[.061,.163],[.052,.19],[.02,.21],[.02,.268],[0,.268]]);
    const material=new THREE.MeshLambertMaterial();
    const matrix=new THREE.Matrix4();
    const movingMaterials=new Map(),movingShapes=new Set();
    let parent=null;
    function movingMesh(shape,color,group){
      if(!movingMaterials.has(color))movingMaterials.set(color,new THREE.MeshLambertMaterial({color}));
      const mesh=new THREE.Mesh(shape,movingMaterials.get(color));
      group.add(mesh);movingShapes.add(shape);
      return mesh;
    }
    function place(shape,x,y,z,w,h,d,color){
      matrix.makeScale(w,h,d).setPosition(x,y,-z);
      if(parent){
        const mesh=movingMesh(shape,color,parent);
        mesh.position.set(x,y,-z);mesh.scale.set(w,h,d);
      }else{
        if(!batches.has(shape))batches.set(shape,[]);
        batches.get(shape).push({matrix:matrix.clone(),color});
      }
      if(!shape.boundingBox)shape.computeBoundingBox();
      return shape.boundingBox.clone().applyMatrix4(matrix);
    }
    function box(x,y,z,w,h,d,color){
      return place(cube,x+w/2,y+h/2,z+d/2,w,h,d,color);
    }
    function target(bounds,type,padding=0){
      // The game's standing interaction uses yaw. Project the model onto its floor footprint.
      const footprint=bounds.clone().expandByScalar(padding);
      footprint.min.y=-1;footprint.max.y=1;
      const entry={footprint,type};targets.push(entry);return entry;
    }
    const width=7.6,depth=6,wall='#ccd3c1',green='#34594c',ivory='#e4dcc3';
    box(0,-.1,0,width,.1,depth,'#beb7a3');
    for(let x=.8;x<width;x+=.8)box(x,0,0,.012,.002,depth,'#9a9586');
    for(let z=.8;z<depth;z+=.8)box(0,0,z,width,.002,.012,'#9a9586');
    box(0,2.9,0,width,.12,depth,'#deded1');
    for(const x of [1.6,4.1,6.5]){
      box(x,2.84,1,.22,.06,3.9,'#aab3ac');
      box(x+.025,2.827,1.05,.17,.013,3.8,'#fff6da');
    }
    solids.push(box(-.12,0,0,.12,2.9,depth,wall),box(width,0,0,.12,2.9,depth,'#c2c9b8'),
      box(0,0,-.12,width,2.9,.12,green),box(0,0,depth,width,2.9,.12,wall));
    const doorX=wineShopSpawn.x-.55;
    const door=box(doorX,0,0,1.1,2.22,.055,ivory);
    const doorBounds=door.clone();
    doorBounds.union(box(doorX+.045,.02,.055,1.01,2.15,.035,green));
    doorBounds.union(box(doorX+.12,.95,.09,.86,1.05,.015,'#718c88'));
    doorBounds.union(box(doorX+.13,.85,.1,.14,.035,.075,'#c7c2ac'));
    solids.push(doorBounds);
    target(door,'exit');

    const colors=['#325e40','#465c32','#426e4a','#906030','#697e3e','#824b28'];
    const labels=['#e3d8b3','#d6c4ba','#e9dbac','#b38865','#d6ceb2','#cdb98e'];
    function bottle(x,y,z,style){
      const spirit=style===3||style===5,diameter=spirit ? .125 : .097;
      const body=place(spirit?liquor:wine,x,y,z,1,1,1,colors[style]);
      place(cylinder,x,y+.117,z,diameter,.086,diameter,labels[style]);
      place(cylinder,x,y+.09,z,diameter+.001,.009,diameter+.001,colors[style]);
      place(cylinder,x,y+(spirit ? .259 : .304),z,.041,.035,.041,style%2?'#774443':'#bca36c');
      return body;
    }
    // Each supermarket bay has steel uprights, a back panel, shelf-edge tickets,
    // and two rows of bottles grouped into runs of the same product.
    function rack(x,z,bays,alongZ,front){
      const length=bays*1.18;
      function fitting(u,y,v,w,h,d,color){
        return alongZ?box(x+v,y,z+u,d,h,w,color):box(x+u,y,z+v,w,h,d,color);
      }
      const back=front?0:.38,lip=front ? .38 : 0;
      const baseHeight=.125,postWidth=.035;
      const base=fitting(0,0,0,length,baseHeight,.42,'#7d8781');
      // Infill panels fit between the posts, so each visible face belongs to one part.
      for(let bay=0;bay<=bays;bay++){
        const u=Math.min(bay*1.18,length-postWidth);
        fitting(u,baseHeight,back,postWidth,2.29-baseHeight,.04,'#677970');
        if(bay<bays){
          const next=Math.min((bay+1)*1.18,length-postWidth);
          fitting(u+postWidth,baseHeight,back,next-u-postWidth,2.24-baseHeight,.04,'#9ca9a1');
        }
      }
      for(let row=0;row<5;row++){
        const y=.19+row*.48;
        fitting(0,y-.045,.04,length,.045,.34,'#cad1c9');
        fitting(0,y-.065,lip,length,.045,.04,'#73857c');
        for(let bay=0;bay<bays;bay++)for(let group=0;group<2;group++){
          const u=bay*1.18+group*.57;
          fitting(u+.14,y-.057,front ? .42 : -.007,.13,.038,.007,ivory);
          const style=(bay*2+group+row)%colors.length;
          for(let n=0;n<3;n++)for(const v of [.12,.29]){
            const across=u+.1+n*.168;
            bottle(x+(alongZ?v:across),y,z+(alongZ?across:v),style);
          }
        }
      }
      base.max.y=2.29;solids.push(base);target(base,'shelf');
    }
    rack(0,.55,4,true,true);
    rack(.5,depth-.42,6,false,false);
    rack(.45,0,3,false,true);

    // The customer faces right (+X). The counter runs flush to the entrance wall.
    const desk=box(5.6,0,0,.76,.99,4.1,green);
    const top=box(5.55,.99,0,.86,.09,4.15,'#ad8f70');
    desk.union(top);solids.push(desk);
    // Flat, two-colour wine glasses on the customer-facing panels.
    const goblet=new THREE.Shape();
    goblet.moveTo(-.12,.22);
    goblet.bezierCurveTo(-.15,.09,-.14,-.005,-.012,-.04);
    goblet.lineTo(-.012,-.16);
    goblet.quadraticCurveTo(-.014,-.185,-.09,-.195);
    goblet.lineTo(-.09,-.21);goblet.lineTo(.09,-.21);goblet.lineTo(.09,-.195);
    goblet.quadraticCurveTo(.014,-.185,.012,-.16);
    goblet.lineTo(.012,-.04);
    goblet.bezierCurveTo(.14,-.005,.15,.09,.12,.22);
    goblet.closePath();
    const wineFill=new THREE.Shape();
    wineFill.moveTo(-.114,.115);wineFill.lineTo(.114,.115);
    wineFill.bezierCurveTo(.118,.037,.065,-.008,0,-.019);
    wineFill.bezierCurveTo(-.065,-.008,-.118,.037,-.114,.115);
    wineFill.closePath();
    const emblem=new THREE.ShapeGeometry(goblet).scale(.75,.75,1).rotateY(-Math.PI/2);
    const fill=new THREE.ShapeGeometry(wineFill).scale(.75,.75,1).rotateY(-Math.PI/2);
    for(let z=.14;z<3.9;z+=.95){
      box(5.58,.16,z,.025,.69,.79,'#507062');
      place(emblem,5.577,.505,z+.395,1,1,1,ivory);
      place(fill,5.574,.505,z+.395,1,1,1,'#772c42');
    }
    const till=new Till(5.935,3.45,'-x');
    const tillBounds=new THREE.Box3();
    till.draw((...args)=>tillBounds.union(box(...args)),1.08);
    target(tillBounds,'till',.045);
    const decanter=new THREE.Group(),gobletGroup=new THREE.Group(),person=new THREE.Group();
    room.add(decanter,gobletGroup,person);
    const bottleHome=new THREE.Vector3(6.18,1.08,-.58);
    const glassHome=new THREE.Vector3(6.15,1.08,-.23);
    parent=decanter;
    bottle(0,0,0,0);
    decanter.position.copy(bottleHome);
    parent=gobletGroup;
    place(cylinder,0,.008,0,.11,.016,.11,'#d0dfdb');
    place(cylinder,0,.052,0,.014,.08,.014,'#ceddd8');
    const bowl=lathe([[.012,0],[.058,.04],[.055,.13]]);
    const glassMaterial=new THREE.MeshPhongMaterial({color:'#e0efeb',transparent:true,opacity:.33,side:THREE.DoubleSide,depthWrite:false});
    const glass=new THREE.Mesh(bowl,glassMaterial);
    glass.position.y=.09;gobletGroup.add(glass);
    const pour=lathe([[0,0],[.01,0],[.055,.04],[.054,.075],[0,.075]]);
    const liquid=movingMesh(pour,'#772c42',gobletGroup);
    liquid.position.y=.09;liquid.visible=false;
    gobletGroup.position.copy(glassHome);
    const bottleTarget=target(new THREE.Box3().setFromObject(decanter),'desk',.11);
    const glassTarget=target(new THREE.Box3().setFromObject(gobletGroup),'desk',.11);
    const stream=movingMesh(cylinder,'#772c42',room);
    stream.visible=false;
    parent=person;
    const clerk=new THREE.Box3(),skin='#e5bfa8',hair='#eeeae4',shirt='#657870';
    // Local -Z faces the customers across the desk.
    function part(x,y,z,w,h,d,color){clerk.union(box(6.94+z,y,2.65+x,d,h,w,color));}
    const legs=[];
    for(const x of [-.2,.045]){
      parent=new THREE.Group();person.add(parent);legs.push(parent);
      part(x,.07,-.1,.155,.73,.22,'#46454b');
      part(x-.015,0,-.16,.185,.11,.3,'#312e31');
    }
    parent=person;
    part(-.25,.78,-.14,.5,.61,.29,shirt);
    part(-.1,1,-.155,.2,.375,.025,'#e5dcbe');
    const arms=[-.275,.275].map(offset=>{
      const shoulder=new THREE.Vector3(6.90,1.32,-(2.65+offset));
      const sleeve=movingMesh(cube,shirt,person),hand=movingMesh(cube,skin,person);
      hand.scale.set(.1,.13,.1);
      return {shoulder,sleeve,hand};
    });
    part(-.14,1.38,-.14,.28,.34,.25,skin);
    part(-.155,1.67,-.143,.31,.085,.27,hair);
    for(const x of [-.155,.13])part(x,1.51,-.12,.025,.17,.22,hair);
    part(-.14,1.5,.085,.28,.19,.06,hair);
    part(-.148,1.576,-.156,.296,.022,.023,'#282828');
    for(const x of [-.133,.014])part(x,1.54,-.165,.119,.065,.026,'#161b20');
    part(-.032,1.49,-.18,.064,.069,.05,skin);
    // Two bushy lobes part beneath the nose and taper down toward the cheeks.
    const whisker=new THREE.Shape();
    whisker.moveTo(.002,.005);
    whisker.quadraticCurveTo(.026,.028,.058,.018);
    whisker.quadraticCurveTo(.083,.013,.107,-.019);
    whisker.quadraticCurveTo(.071,-.012,.045,-.016);
    whisker.quadraticCurveTo(.018,-.02,.002,.005);
    const moustache=new THREE.ExtrudeGeometry(whisker,{depth:.016,bevelEnabled:false,curveSegments:5});
    moustache.rotateY(-Math.PI/2);
    place(moustache,6.79,1.478,2.65,1,1,1,hair);
    const otherHalf=moustache.clone().rotateY(Math.PI);
    place(otherHalf,6.774,1.478,2.65,1,1,1,hair);
    parent=null;
    solids.push(clerk);
    const clerkTarget=target(clerk,'clerk',.055),homeBounds=clerk.clone();

    for(const [geometry,items] of batches){
      const mesh=new THREE.InstancedMesh(geometry,material,items.length);
      items.forEach(({matrix,color},i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new THREE.Color(color));});
      room.add(mesh);
      items.length=0;
    }
    scene.add(new THREE.HemisphereLight(0xfff4df,0xbab5a6,1.8));
    const light=new THREE.DirectionalLight(0xffedcf,1.25);
    light.position.set(1,5,1);scene.add(light);
    spatial=createWineShopSpatial(solids,targets,desk,clerk);
    let started=null;
    spatial.startDrink=now=>{
      if(started!==null)return;
      started=now;clerkTarget.busy=true;
    };
    const direction=new THREE.Vector3(),up=new THREE.Vector3(0,1,0);
    const grip=new THREE.Vector3(),rim=new THREE.Vector3(),spout=new THREE.Vector3();
    function progress(t,start,end){
      const p=THREE.MathUtils.clamp((t-start)/(end-start),0,1);
      return p*p*(3-2*p);
    }
    function aimSegment(mesh,a,b,width){
      direction.subVectors(b,a);
      mesh.position.copy(a).addScaledVector(direction,.5);
      mesh.scale.set(width,direction.length(),width);
      mesh.quaternion.setFromUnitVectors(up,direction.normalize());
    }
    function pose(t){
      const travel=progress(t,0,1.65)-progress(t,6.45,8.1);
      person.position.set(-.37*travel,0,2.25*travel);
      const stride=Math.sin(travel*Math.PI*8)*.075;
      legs.forEach((leg,i)=>{leg.position.z=i?stride:-stride;leg.position.y=Math.max(0,leg.position.z)*.5;});
      clerk.copy(homeBounds).translate(person.position);
      clerkTarget.footprint.copy(clerk).expandByScalar(.055);
      clerkTarget.footprint.min.y=-1;clerkTarget.footprint.max.y=1;

      const lift=progress(t,1.95,2.45)-progress(t,3.55,4.05);
      const tilt=progress(t,2.25,2.65)-progress(t,3.35,3.75);
      decanter.position.copy(bottleHome);
      decanter.position.y+=.34*lift;
      decanter.rotation.x=1.85*tilt;
      const sip=progress(t,4.5,5.05)-progress(t,5.65,6.15);
      gobletGroup.position.copy(glassHome);
      gobletGroup.position.x+=.10*sip;
      gobletGroup.position.y+=.27*sip;
      gobletGroup.position.z-=.17*sip;
      gobletGroup.rotation.z=-1.05*sip;
      const level=progress(t,2.65,3.35)-progress(t,5.05,5.65);
      liquid.visible=level>0;
      liquid.scale.set(.4+.6*level,level,.4+.6*level);
      stream.visible=t>=2.65&&t<3.35;
      if(stream.visible){
        decanter.localToWorld(spout.set(0,.32,0));
        gobletGroup.localToWorld(rim.set(0,.115+.05*level,0));
        aimSegment(stream,spout,rim,.013);
      }
      for(const [i,arm] of arms.entries()){
        const holding=i?progress(t,1.65,1.95)-progress(t,4.05,4.35):progress(t,4.15,4.5)-progress(t,6.15,6.45);
        const prop=i?decanter:gobletGroup;
        prop.localToWorld(grip.set(.035,i ? .14 : .075,0));
        person.worldToLocal(grip);
        arm.hand.position.copy(arm.shoulder);arm.hand.position.y-=.49;
        arm.hand.position.z+=i?stride:-stride;
        arm.hand.position.lerp(grip,holding);
        aimSegment(arm.sleeve,arm.shoulder,arm.hand.position,.11);
      }
    }
    function updatePropTarget(entry,prop){
      entry.footprint.setFromObject(prop).expandByScalar(.11);
      entry.footprint.min.y=-1;entry.footprint.max.y=1;
    }
    pose(0);
    return {update(frame){
      if(started===null)return;
      const t=frame.time-started;
      pose(t);
      updatePropTarget(bottleTarget,decanter);
      updatePropTarget(glassTarget,gobletGroup);
      if(t>=8.1){started=null;clerkTarget.busy=false;}
    },dispose(){
      for(const child of room.children)if(child.isInstancedMesh)child.dispose();
      for(const geometry of batches.keys())geometry.dispose();
      for(const geometry of movingShapes)if(!batches.has(geometry))geometry.dispose();
      for(const movingMaterial of movingMaterials.values())movingMaterial.dispose();
      material.dispose();glassMaterial.dispose();bowl.dispose();
    }};
  }});
  return {...interior,spatial};
}

function createWineShopSpatial(solids,targets,desk,clerk){
  const position=new THREE.Vector3(),step=new THREE.Vector3(),up=new THREE.Vector3(0,1,0);
  const sphere=new THREE.Sphere(new THREE.Vector3(),.24);
  const ray=new THREE.Ray(),hit=new THREE.Vector3(),block=new THREE.Vector3();
  let pushingClerk=false;
  function move(actor,dx,dz){
    position.set(actor.x,.45,-actor.z);
    step.set(dx,0,-dz);
    const count=Math.max(1,Math.ceil(step.length()/.14));
    step.divideScalar(count);
    let bumped=false;
    for(let i=0;i<count;i++)for(const axis of ['x','z']){
      if(!step[axis])continue;
      sphere.center.copy(position);sphere.center[axis]+=step[axis];
      const solid=solids.find(bounds=>bounds.intersectsSphere(sphere));
      if(solid===clerk)bumped=true;
      if(!solid)position.copy(sphere.center);
    }
    actor.x=position.x;actor.z=-position.z;
    return bumped;
  }
  return {
    move,
    movePlayer(player,forward,side,speed){
      step.set(side,0,-forward).applyAxisAngle(up,-player.angle).multiplyScalar(speed);
      const bumped=move(player,step.x,-step.z);
      const fresh=bumped&&!pushingClerk;
      pushingClerk=bumped;
      return fresh;
    },
    target(player){
      ray.origin.set(player.x,0,-player.z);
      ray.direction.set(Math.sin(player.angle),0,-Math.cos(player.angle));
      let nearest=null,reach=2;
      for(const {footprint,type,busy} of targets){
        if(busy)continue;
        let kind=type;
        if(type==='clerk'){
          if(player.x<desk.min.x&&ray.intersectBox(desk,block)&&Math.abs(block.x-desk.min.x)<1e-6)kind='wine-clerk';
          else if(player.x<=desk.max.x||ray.origin.z<desk.min.z||ray.origin.z>desk.max.z)continue;
        }
        if(!ray.intersectBox(footprint,hit))continue;
        const distance=ray.origin.distanceTo(hit);
        if(distance>reach)continue;
        if(type==='shelf'&&ray.intersectBox(desk,block)&&ray.origin.distanceTo(block)<distance)continue;
        nearest=kind;reach=distance;
      }
      return nearest;
    }
  };
}
