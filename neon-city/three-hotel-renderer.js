// SPDX-License-Identifier: AGPL-3.0-only
import * as THREE from './vendor/three/three.module.js';
import {friesStage} from './carried-fries.js';
import {createResidentialHall} from './residential-hall.js';
import {createFriesScene} from './fries.js';
import {carriedIceCreamStage} from './carried-ice-cream.js';
import {createThreeCarriedIceCreams} from './three-carried-ice-creams.js';
import {arcadeSpatial} from './arcade-interior.js?v=bricks-2';
import {cafeSpatial} from './three-cafe-spatial.js';
import {createThreeBookshopSpatial} from './three-bookshop-spatial.js';
import {getPubSpatial} from './three-pub-spatial.js';
import {profilePhase} from './render-profile.js';
import {NATIVE_VIEW,OVERLAY_DIM} from './render-camera.js';
import {createThreeStorageScene} from './three-storage-scene.js';
import {createThreeStairwellScene} from './three-stairwell-scene.js';
import {createThreeCorridorScene} from './three-corridor-scene.js';
import {createBlueNoteScene} from './three-blue-note-scene.js';
import {createEstateOffice} from './estate-office.js';
import {createThreeWineShopScene} from './three-wine-shop.js';
import {createThreeCafeScene} from './three-cafe-scene.js';
import {createThreeArcadeScene} from './three-arcade-scene.js';
import {createThreeBookshopScene} from './three-bookshop-scene.js';
import {createThreePubScene} from './three-pub-scene.js';
import {createThreeLavatoryScene,createThreeCubicleScene} from './three-lavatory-scene.js';
import {createThreeHallScene} from './three-hall-scene.js';

import {createThreeCarHorns} from './three-car-horns.js';
import {createThreeStreetScene} from './three-street-scene.js';

// Venues opt into one-way street ownership by registering their scene factory.
const streetWindowVenues=new Map([['residential',({venue,streetScene})=>createResidentialHall(venue,streetScene)],['fries',createFriesScene],['cafe',createThreeCafeScene],['bookshop',createThreeBookshopScene],['blue-note',createBlueNoteScene]]);

function createScene(destination,hotel,floor,streetScene){
  const windowVenue=streetWindowVenues.get(destination);
  if(windowVenue)return windowVenue({streetScene,venue:hotel});
  if(destination==='estate')return createEstateOffice();
  if(destination==='wines')return createThreeWineShopScene();
  if(destination==='street')return createThreeStreetScene();
  if(destination==='lavatory')return createThreeLavatoryScene();
  if(destination==='cubicle')return createThreeCubicleScene({withSink:hotel?.sign==='BLUE NOTE'});
  if(destination==='pub')return createThreePubScene();
  if(destination==='arcade')return createThreeArcadeScene();
  if(destination==='hotel')return createThreeHallScene(hotel);
  if(destination==='corridor')return createThreeCorridorScene(hotel,floor);
  if(destination==='storage')return createThreeStorageScene();
  return createThreeStairwellScene(hotel);
}

export function createThreeHotelRenderer(canvas,{createRenderer=options=>new THREE.WebGLRenderer(options),sceneFor=createScene}={}){
  const renderer=createRenderer({canvas,antialias:false,alpha:false});
  renderer.localClippingEnabled=true;
  renderer.setPixelRatio(1);renderer.setSize(NATIVE_VIEW.width,NATIVE_VIEW.height,false);
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.NoToneMapping;
  // Composite the former CSS hotel shade over the completed 3D view.
  const shadeScene=new THREE.Scene();
  const shadeCamera=new THREE.OrthographicCamera(-1,1,1,-1,0,2);shadeCamera.position.z=1;
  const shadeGeometry=new THREE.PlaneGeometry(2,2);
  const shadeMaterial=new THREE.MeshBasicMaterial({color:0x090715,opacity:.2,transparent:true,
    depthTest:false,depthWrite:false,toneMapped:false});
  const shade=new THREE.Mesh(shadeGeometry,shadeMaterial);shade.name='hotel-shade';shadeScene.add(shade);
  // Title and pause screens dim the frozen view with a left-to-right fade.
  const dimScene=new THREE.Scene();
  const dimGeometry=new THREE.PlaneGeometry(2,2);
  const edges=dimGeometry.attributes.position.array;
  dimGeometry.setAttribute('color',new THREE.Float32BufferAttribute(Array.from({length:edges.length/3},(_,i)=>[1,1,1,edges[i*3]<0?OVERLAY_DIM.left:OVERLAY_DIM.right]).flat(),4));
  const dimMaterial=new THREE.MeshBasicMaterial({color:OVERLAY_DIM.color,vertexColors:true,transparent:true,
    depthTest:false,depthWrite:false,toneMapped:false});
  const dim=new THREE.Mesh(dimGeometry,dimMaterial);dim.name='overlay-dim';dimScene.add(dim);
  const heldScene=new THREE.Scene(),heldCones=createThreeCarriedIceCreams(heldScene);
  const aspect=NATIVE_VIEW.width/NATIVE_VIEW.height;
  const heldCamera=new THREE.OrthographicCamera(-aspect/2,aspect/2,.5,-.5,.01,2);
  heldCamera.position.z=1;
  function composite(scene,camera=shadeCamera){
    const autoClear=renderer.autoClear;renderer.autoClear=false;
    try{renderer.render(scene,camera);}finally{renderer.autoClear=autoClear;}
  }
  let bookshopSpatial=null;
  let horns=null;
  let room=null,hotel=null,destination=null,floor=null;
  function leave(){horns?.dispose();horns=null;bookshopSpatial?.dispose();bookshopSpatial=null;if(!room)return;room.dispose();room=null;hotel=null;destination=null;floor=null;renderer.renderLists.dispose();}
  return {
    estateTarget(){return destination==='estate'?room.target():null;},
    get residentialHall(){return destination==='residential'?room:undefined;},
    get wineShopSpatial(){return destination==='wines'?room.spatial:undefined;},
    playBlueNoteChuckle(context){if(destination==='blue-note')room.playChuckle(context);},
    get blueNoteSpatial(){return destination==='blue-note'?room.spatial:undefined;},
    arcadeSpatial,cafeSpatial,
    get bookshopSpatial(){return bookshopSpatial??=createThreeBookshopSpatial();},
    get pubSpatial(){return getPubSpatial();},
    hitsBenchFace(x,y){return destination==='street'&&room.hitsBenchFace(x,y);},
    render(frame){
      if(frame.cafeRearDark){
        renderer.setClearColor(0x000000,1);
        renderer.clear();
        return;
      }
      const nextDestination=!frame.indoors?'street':frame.insideEstate?'estate':frame.insideResidential?'residential':frame.insideCubicle?'cubicle':frame.insideLavatory?'lavatory':frame.insideFries?'fries':frame.insideWineShop?'wines':frame.insideCafe?'cafe':frame.insidePub?'pub':frame.insideBookshop?'bookshop':frame.insideBlueNote?'blue-note':frame.insideArcade?'arcade':frame.hotelCorridor?'corridor':frame.hotelStorage?'storage':frame.hotelStairs?'stairs':'hotel';
      const nextHotel=nextDestination==='street'?null:['estate','residential','fries','wines','cafe','arcade','blue-note','bookshop','pub','lavatory','cubicle'].includes(nextDestination)?frame.currentVenue:frame.currentHotel;
      const nextFloor=nextDestination==='corridor'?frame.hotelStairs.floor:null;
      if(!room||hotel!==nextHotel||destination!==nextDestination||floor!==nextFloor){
        // Registered window venues inherit outdoor resources. Their extras
        // dispose them with the interior on departure; nothing flows back.
        const streetScene=destination==='street'&&streetWindowVenues.has(nextDestination)?room:null;
        if(streetScene)room=null;
        leave();
        room=profilePhase('neon:three:geometry',()=>sceneFor(nextDestination,nextHotel,nextFloor,streetScene));
        hotel=nextHotel;destination=nextDestination;floor=nextFloor;
        room.prepare?.(renderer,frame);
      }
      profilePhase('neon:three:update',()=>room.update(frame));
      if(destination==='street'){
        if(frame.honkingCars?.length&&frame.audioContext?.state==='running'){
          horns??=createThreeCarHorns(frame.audioContext,room.camera);
          for(const car of frame.honkingCars)horns.play(car);
        }
        horns?.update();
      }
      profilePhase('neon:three:render',()=>{
        if(room.renderBackground?.(renderer,frame)){
          renderer.clearDepth();
          const background=room.scene.background;
          room.scene.background=null;
          try{composite(room.scene,room.camera);}finally{room.scene.background=background;}
        }else renderer.render(room.scene,room.camera);
        const stage=friesStage(frame.player.fries)??carriedIceCreamStage(frame.player.iceCream);
        if(stage){
          heldCones.beginFrame();
          heldCones.drawHeld(stage,frame.player.fries?.topping??frame.player.iceCream?.flavour);
          renderer.clearDepth();
          composite(heldScene,heldCamera);
        }
        if(room.heldScene&&(frame.player.estateWater||(frame.player.pubDrink&&frame.playerSeat?.tableIndex==null))){
          renderer.clearDepth();
          composite(room.heldScene,heldCamera);
        }
        room.renderOverlay?.(renderer,frame);
        if(['hotel','stairs','corridor','storage'].includes(destination))composite(shadeScene);
        if(frame.dimmed)composite(dimScene);
      });
    },
    leave,
    dispose(){leave();heldCones.dispose();shadeGeometry.dispose();shadeMaterial.dispose();dimGeometry.dispose();dimMaterial.dispose();renderer.dispose();},
    get info(){return renderer.info;}
  };
}
