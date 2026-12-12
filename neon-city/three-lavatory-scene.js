// SPDX-License-Identifier: AGPL-3.0-only
import * as THREE from './vendor/three/three.module.js';
import {createThreeSinkWater} from './three-sink-water.js';
import {withRoundPrimitives} from './three-round-primitives.js';
import {Reflector} from './vendor/three/Reflector.js';
import {CLOSE_WALL_VIEW,createThreeInteriorScene} from './three-interior-scene.js';
import {LAVATORY,blueNoteSink,drawLavatory,drawCubicle,drawLavatoryIndicator,mirrorOf,playerSilhouetteContours} from './lavatory.js?v=staff-room-1';
import {bansheeFrame,bansheePortrait} from './banshee.js?v=6';
import {NATIVE_VIEW} from './render-camera.js';

export function createThreeLavatoryScene({imageFor,now=()=>performance.now()/1000}={}){
  return createThreeInteriorScene({name:'lavatory',viewport:CLOSE_WALL_VIEW,imageFor,
    drawRoom:withRoundPrimitives(helpers=>drawLavatory({...helpers,drawIndicators:false,drawMirrorGlass:false})),
    actorsFor:frame=>[frame.lavatoryLife?.walker,frame.lavatoryLife?.mirrorChild].filter(Boolean),
    actorView:guest=>guest.type===16?{height:1.2,reflectionOnly:true}:{},
    createExtras({scene,builder,material}){
      const flags=LAVATORY.cubicles.map((c,i)=>[false,true].map(occupied=>{
        const mesh=new THREE.Mesh(builder.build(({face})=>drawLavatoryIndicator(face,c,occupied?'#d23a32':'#3f9a4c')),material);
        mesh.name=`lavatory-flag-${i}-${occupied?'engaged':'vacant'}`;scene.add(mesh);return mesh;
      }));
      const water=createThreeSinkWater(LAVATORY.sinks);scene.add(water.group);
      const mirrors=LAVATORY.sinks.map((sink,i)=>{
        const m=mirrorOf(sink),geometry=new THREE.PlaneGeometry(m.z1-m.z0,m.y1-m.y0);
        const mirror=new Reflector(geometry,{textureWidth:640,textureHeight:360,multisample:0,clipBias:0,color:0x7f7f7f});
        mirror.name=`lavatory-mirror-${i}`;mirror.position.set(m.x-.002,(m.y0+m.y1)/2,-(m.z0+m.z1)/2);
        mirror.rotation.y=-Math.PI/2;
        mirror.getRenderTarget().texture.magFilter=THREE.NearestFilter;
        mirror.getRenderTarget().texture.minFilter=THREE.NearestFilter;
        scene.add(mirror);return mirror;
      });
      const silhouette=new THREE.Group();silhouette.name='lavatory-player-silhouette';scene.add(silhouette);
      const silhouetteMaterial=new THREE.MeshBasicMaterial({color:'#0b0b10',toneMapped:false});
      const legs=[[[.025,.95],[.17,.95],[.16,0],[.035,0]],[[-.17,.95],[-.025,.95],[-.035,0],[-.16,0]]];
      for(const [i,points] of [...playerSilhouetteContours(),...legs].entries()){
        const shape=new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,y)));
        const depth=i===0?.20:.16;
        const geometry=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false,steps:1});geometry.translate(0,0,-depth/2);
        const mesh=new THREE.Mesh(geometry,silhouetteMaterial);mesh.layers.set(1);silhouette.add(mesh);
      }
      const reflectors=[...mirrors,...water.reflectors];
      for(const mirror of reflectors){
        const reflect=mirror.onBeforeRender;
        mirror.onBeforeRender=function(renderer,scene,camera){
          // Layer 1 contains reflection-only figures; the normal camera uses 0.
          this.getReflectionCamera(camera).layers.enable(1);
          const visibility=reflectors.map(other=>other.visible);
          reflectors.forEach(other=>{if(other!==this)other.visible=false;});
          try{reflect.call(this,renderer,scene,camera);}
          finally{reflectors.forEach((other,i)=>{other.visible=visibility[i];});}
        };
      }
      return {
        update(frame){
          flags.forEach((pair,i)=>pair.forEach((mesh,j)=>{mesh.visible=(frame.lavatoryOccupied[i]!==false)===!!j;}));
          water.update(frame.lavatoryTaps,now(),frame.running??true);
          silhouette.position.set(frame.player.x,frame.eye-1.65,-frame.player.z);
          silhouette.rotation.y=-frame.player.angle;
        },
        dispose(){
          for(const mesh of flags.flat())mesh.geometry.dispose();water.dispose();
          for(const mirror of mirrors){mirror.geometry.dispose();mirror.dispose();}
          for(const mesh of silhouette.children)mesh.geometry.dispose();silhouetteMaterial.dispose();
        }
      };
    }
  });
}

export function createThreeCubicleScene({now=()=>performance.now(),portraitFor=bansheePortrait,withSink=false}={}){
  const room=createThreeInteriorScene({name:'cubicle',viewport:CLOSE_WALL_VIEW,drawRoom:withRoundPrimitives(helpers=>drawCubicle({...helpers,withSink})),actorsFor:()=>[],
    createExtras:withSink?({scene})=>{
      const water=createThreeSinkWater([blueNoteSink]);
      scene.add(water.group);
      return {update(frame){water.update([frame.currentVenue.toiletTapOn],now()/1000,frame.running);},dispose:()=>water.dispose()};
    }:undefined});
  let overlay;
  return {...room,
    renderOverlay(renderer,frame){
      const blackout=frame.lavatoryLife?.cubicleBlackout;
      if(!frame.banshee&&!blackout)return;
      const seconds=frame.banshee?(now()-frame.banshee.started)/1000:0,state=blackout?{dark:true,opacity:0}:bansheeFrame(seconds);
      if(!state.dark&&!state.opacity)return;
      if(!overlay){
        const {width,height}=NATIVE_VIEW,scene=new THREE.Scene();
        const geometry=new THREE.PlaneGeometry(1,1);
        const blackMaterial=new THREE.MeshBasicMaterial({color:0x000000,depthTest:false,depthWrite:false,toneMapped:false});
        const black=new THREE.Mesh(geometry,blackMaterial);black.name='cubicle-blackout';
        black.position.set(width/2,height/2,0);black.scale.set(width,height,1);scene.add(black);
        const texture=new THREE.Texture();texture.colorSpace=THREE.SRGBColorSpace;
        texture.minFilter=THREE.LinearFilter;texture.magFilter=THREE.LinearFilter;texture.generateMipmaps=false;
        const material=new THREE.MeshBasicMaterial({map:texture,transparent:true,depthTest:false,depthWrite:false,toneMapped:false});
        const spirit=new THREE.Mesh(geometry,material);spirit.name='cubicle-banshee';spirit.renderOrder=1;scene.add(spirit);
        const camera=new THREE.OrthographicCamera(0,width,height,0,0,2);camera.position.z=1;
        overlay={geometry,blackMaterial,texture,material,black,spirit,scene,camera};
      }
      overlay.black.visible=!!state.dark;
      const image=state.opacity>0?portraitFor():null;
      overlay.spirit.visible=!!(image?.complete&&image.naturalWidth&&image.naturalHeight&&state.opacity>0);
      if(overlay.spirit.visible){
        // Upload the original PNG once; subsequent frames only update the mesh.
        if(overlay.texture.image!==image){overlay.texture.image=image;overlay.texture.needsUpdate=true;}
        const h=NATIVE_VIEW.height*.98,w=h*image.naturalWidth/image.naturalHeight;
        overlay.spirit.scale.set(w,h,1);
        overlay.spirit.position.set(NATIVE_VIEW.width/2,NATIVE_VIEW.height/2-Math.sin(seconds*2)*2,0);
        overlay.material.opacity=.25*Math.max(0,Math.min(1,state.opacity));
      }
      const autoClear=renderer.autoClear;renderer.autoClear=false;
      try{renderer.render(overlay.scene,overlay.camera);}finally{renderer.autoClear=autoClear;}
    },
    dispose(){room.dispose();if(overlay){overlay.geometry.dispose();overlay.blackMaterial.dispose();overlay.material.dispose();overlay.texture.dispose();overlay=null;}}
  };
}
