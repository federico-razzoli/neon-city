import {audioEnabled,audioVolume,setAudioSettings,saveAudioSettings,fxOutput,musicOutput} from './audio-options.js';
import {estateCardImage} from './estate-cards.js';
import {estateSpawn,estateStreetEntrance,estateEmployeeAcrossDesk,nearbyEstateTarget,takeEstateWater,sipEstateWater,interactWithEstateStaff,standFromEstateChair,moveInEstateOffice} from './estate-office.js';
import {CLERK_SIDE_REPLY,CLERK_BUMP_REPLY,behindClerkDesk} from './clerk-interaction.js';
import {randomReply} from './random-reply.js';
import {FriesShop,friesSpawn,friesDoor} from './fries.js';
import {eatFries,spillFries} from './carried-fries.js';
import {frontageVenue,frontageEntrance} from './takeaway-frontage.js';
import {ageCarriedIceCream,dropCarriedIceCream} from './carried-ice-cream.js';
import {iceCreamVendorTalk,LEFT_CAB_DOOR_REPLY,iceCreamVanCabTarget,iceCreamVanCabExit,iceCreamVanCabSeat,interactIceCreamVan} from './ice-cream-vans.js';
import {populationCentre} from './population-area.js';
import {WorkerCity} from './worker-city.js';
import {preloadSignArtwork} from './sign-artwork.js';
import {installSeatedTouch} from './seated-touch.js';
/*
Browser Games — standalone browser games, including Neon City.
Copyright (C) 2026 Federico Razzoli <federico.razzoli@vettabase.com>
SPDX-License-Identifier: AGPL-3.0-only

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as published by
the Free Software Foundation, version 3 of the License.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program (see LICENSE in the repository root).
If not, see <https://www.gnu.org/licenses/>.
*/

import {facingRiverGrate,RIVER_GRATE_MESSAGE,RiverGrateClang,RiverWisps} from './river-grates.js';
import {advanceRiverFall} from './river-fall.js';
import {NATIVE_VIEW} from './render-camera.js';
import {supportsRenderer} from './renderer-support.js';
import {startPhase,endPhase,profilePhase} from './render-profile.js';
import {createDebugMenu,DEBUG_MODE,DEBUG_RIVERSIDE_SPAWN} from './debug-menu.js';
import {residentialDoorAjar,residentialEntrance} from './residential-entrance.js';
import {hallDoor,hallSpawn,residentialFloor} from './residential-hall.js';
import {entranceWall} from './entrances.js';
import {loadCabinetGame} from './cabinet-loader.js?v=kong-ladders-7';
import {loadCabinetDisplay} from './cabinet-display-loader.js';
import {HOTEL_CORRIDOR,corridorWindowView,corridorWindowState,interactCorridorWindow,advanceCorridorWindow,facingCorridorExit,corridorReply,moveInHotelCorridor} from './hotel-corridor.js?v=businessman-door-1';
import {Wallet,preloadMoneyNote} from './money.js?v=hotel-cash-1';
import {enterVenueDialogue,leaveVenueDialogue,venueDialogue,whenVenueDialogueReady} from './venue-dialogue.js';
import {followupFor,pubLines} from './npc-dialogue.js?v=punk-girl-1';
import {drawFlower} from './flowers.js';
import {newspaperFrontPage} from './newspaper-artwork.js';
import {Inventory,TAKEN,buyNewspaper,inventoryImage,takeOutdoorItem,dropItem,takeDroppedItem,drawDroppedToken} from './inventory.js?v=backpack-reward-1';
import {drawMagicBoot} from "./magic-boot.js";
import {ARBRE_MAGIQUE,drawArbreMagique} from './arbre-magique.js';
import {HOTEL_STAIRWELL,stairwellNote,createHotelStairwell,stairwellHeight,stairwellDropSpot,facingStairwellExit,facingHotelCorridor,facingStorageDoor,STORAGE_EXIT,stairwellPlantReply,interactStairwellLight,moveInHotelStairwell} from './hotel-stairwell.js?v=hotel-guests-3';
import {HOTEL_STORAGE,facingStorageExit,interactStorage,moveInHotelStorage,drawDroppedNote} from './hotel-storage.js?v=hotel-note-3';
import {ARCADE,facingArcadeGame,tryArcadeGame,buyArcadeTokens,facingArcadeAttendant,arcadeReply,facingArcadeDoor,facingArcadeExit,facingArcadeSeat,moveInArcade} from './arcade-interior.js?v=bricks-2';
import {ArcadeLife} from './arcade-life.js?v=side-queue-1';
import {LadiesDoorEvent,LADIES_DOOR_TEXT} from './ladies-door.js';
import {CubicleKnockEvent,rollCubicleKnock,loadCubicleKnock,KNOCK_EXIT_TEXT} from './cubicle-knock.js';
import {rollBanshee,bansheeFrame,playBansheeScream} from './banshee.js?v=6';
import {register} from './register.js';
import {PassiveConversation} from './passive-conversation.js';
import {PubLife} from './pub-life.js?v=npc-followup-1';
import {LisaDate,LISA_TYPE} from './lisa-date.js';
import {CoverAttempt,loadCoverGrunt,playCoverGrunt} from './manholes.js?v=reach-4';
import {BLOCK,groundHeight,characterGirth,START,riverIceCreamVan,streetFloorHeight} from './world.js?v=start-pub-1';
import {Traffic} from './traffic.js?v=junction-priority-2';
import {RiverLook} from './river-look.js?v=parks-4';
import {facingBench,pineCone,treeReply,bushReply,signReply} from './parks.js?v=rive-gauche-6';
import {WalkerTalk,talksHere} from './walker-talk.js?v=punk-girl-1';
import {ParkBirds,parkVolume} from './park-birds.js?v=parks-4';
import {arcadeName,arcadeVolume,ArcadeAmbience} from './arcade.js?v=park-entrances-1';
import {TILL_REPLY} from './three-till.js';
import {blueNoteToiletDoor,facingFakeDoor,facingBlueNoteToilet,blueNoteSpawn,blueNoteFloor,moveInBlueNote,facingBlueNoteExit,blueNoteReply} from './blue-note-interior.js';
import {drawDroppedObject} from './dropped-object.js';
import {cafeSpatial} from './three-cafe-spatial.js';
import {nearestFloorTarget,doorwayTarget} from './three-floor-targets.js';
import {CafeService,consumptionTime} from './cafe-service.js';
import {cafeSignClosed} from './cafe-door-sign.js';
import {winePurchases,wineShopSpawn,facingFlankShopDoor,wineShelfReplies} from './wine-shop.js';
import {CAFE,cafeEntrance,cafeOfficeReply,cafeReply,facingFrontShopDoor,facingCafeSink,facingCafeToilet,cafeTapVolume,toggleCafeBathDoor,toggleCafeLight,useCafeStaffDoor,takeCafeTissue} from './cafe-interior.js';
import {BOOKSHOP,facingBookshopDoor,facingBookshopExit,facingBookshopSeat,facingBookseller,booksellerTalk,BOOK_EXIT_REPLY,bookshopReply,moveInBookshop} from './midnite-interior.js';
import {BookshopLife} from './midnite-life.js';
import {previewBackpack,previewBook} from './bookshop-preview.js';
import {drawPastisBottle,drawMarijuanaPlant} from './backpack-contents.js';
import {pubName} from './pub.js?v=park-entrances-1';
import {PUB,PUB_SEATING_SCALE,behindBar,facingNearest,BOTTLES_REPLY,BAR_BEER_REPLY,pubBarBeer,pubTapReply,StaffTalk,facingCounterObject,facingBartender,facingBartenderAcrossBar,facingPubChair,createPubPatrons,ensureSeatedPubPatron,facingToiletDoor,facingStaffDoor,facingBottles,facingPubDoor,facingBlueNoteDoor,facingPubExit,moveInPub} from './pub-interior.js?v=bar-taps-1';
import {LAVATORY,CUBICLE,blueNoteSink,CUBICLE_REPLIES,MIRROR_CHILD_BLACKOUT_TEXT,LavatoryLife,tapVolume,outsideCubicle,rollOccupancy} from './lavatory.js?v=staff-room-1';
import {pubWalkerRadius} from './three-pub-spatial.js';
import {getLavatorySpatial} from './three-lavatory-spatial.js';
import {playFlush} from './flush.js?v=toilet-2';
import {TapWater} from './water.js?v=taps-1';
import {LobbyMusic,LOBBY_MUSIC,LOBBY_PIECES} from './lobby-music.js?v=visit-buffer-1';
import {FriesMusic} from './fries-music.js';
import {CafeMusic} from './cafe-music.js';
import {WinesMusic} from './wines-music.js';
import {BlueNoteMusic} from './blue-note-music.js';
import {BookshopMusic} from './bookshop-music.js';
import {PubMusic,PUB_PIECES,pubMusicHeard} from './pub-music.js?v=shared-instruments-1';
import {HOTEL,HOTEL_STAIR_DOOR,hotelDropSpot,facingHotelStairDoor,RECEPTIONISTS,BELL_ANSWER,HotelLife,nearestHotelGuest,facingHotelDoor,facingHotelExit,hotelDeskTarget,facingHotelSeat,hotelFloorHeight,hotelReply,moveInHotel,switchHotelLamp,advanceHotelReceptionist,drawHotelLamp} from './hotel-interior.js?v=receptionist-lamp-2';
import {playDeskBell} from './desk-bell.js?v=bell-2';
import {facingPubMenu,showPubPrices,bartenderOrderScript} from './pub-menu.js?v=park-entrances-1';
import {ShootingStars,onRiverWalk} from './shooting-stars.js?v=lower-walk-3';
import {URSA_MAJOR,skyDirection} from './sky.js?v=stars-2';
import {HornWarning} from './horn.js?v=junction-priority-1';

const canvas=document.querySelector('#view');
const overlay=document.querySelector('#overlay'),start=document.querySelector('#start');
const inventory=new Inventory(),inventoryBox=document.querySelector('#inventory');
const inventoryDetail=document.querySelector('#inventory-detail');
const inventoryMessage=document.querySelector('#inventory-message');
let examinedItem=null,itemAction=0,browserFocused=true;
const wallet=new Wallet(),moneyDisplay=document.querySelector('#money');
moneyDisplay.textContent=wallet.balance;
const pubMenu=document.querySelector('#pub-menu'),talkBox=document.querySelector('#staff-talk');
showPubPrices(pubMenu.querySelector('dl'));
const bookshopBackpack={seen:false,taken:false,returned:false};
let cafeService;
const unattendedCafes=new Map();
let estatePitch=0;
let insideEstate=false,insideResidential=false,insideFries=false,insideWineShop=false,insideCafe=false,insideBlueNote=false,insideBookshop=false,bookshopLife=null;
let insideArcade=false,currentArcadeName='',insidePub=false,insideHotel=false,insideLavatory=false,insideCubicle=null,lavatoryOccupied=[],lavatoryLife=null,lavatoryTaps=[],currentHotel=null,hotelLife=null,streetPosition=null,pubPatrons=[],bartenderType=1,currentPubName='',playerSeat=null,pubLife=null,pubTalk=null;
let windowView=null;
let hotelStairs=null,hotelStorage=false,hotelCorridor=false,currentVenue=null;
let ping=null,cabinetSession=null,arcadeLife=null,cabinetClaim=null;
function closeCabinet(){
  ping?.dispose?.();
  document.querySelector('#game').classList.toggle('amigos',false);
  document.querySelector('#game').classList.toggle('punch',false);
  document.querySelector('#game').classList.toggle('ghost',false);
  document.querySelector('#game').classList.toggle('byker',false);
  document.querySelector('#game').classList.toggle('pinball',false);
  document.querySelector('#game').classList.toggle('bricks',false);
  document.querySelector('#game').classList.toggle('cabinet',false);
  document.querySelector('#game').classList.toggle('amigos-pointer',false);
  ping=null;
  applyTheme();
  cabinetSession?.dispose();cabinetSession=null;
  keys.clear();shiftKeys.clear();
}
async function playCabinet(name,machine){
  cabinetClaim={machine,x:player.x,z:player.z};
  enableSound();
  keys.clear();shiftKeys.clear();coverPressed=false;notice=0;
  document.querySelector('#message').textContent='';document.querySelector('#pace').hidden=true;
  ping={loading:true,update(){}};
  applyTheme();
  document.querySelector('#game').classList.toggle('cabinet',true);
  const session=loadCabinetGame(name);cabinetSession=session;
  try{
    const [game]=await Promise.all([session.ready,prepareCabinetRenderer()]);
    if(cabinetSession!==session)return;
    const reply=tryArcadeGame(machine,inventory);
    if(reply!==name){closeCabinet();notice=3.5;noticeText=reply;return;}
    game.audioContext=audioContext;
    if(audioContext)game.audioOutput=musicOutput(audioContext);
    ping=game;document.querySelector('#game').classList.toggle('pinball',game.kind==='pinball');document.querySelector('#game').classList.toggle('byker',game.kind==='byker');document.querySelector('#game').classList.toggle('ghost',game.kind==='ghost');document.querySelector('#game').classList.toggle('punch',game.kind==='punch');document.querySelector('#game').classList.toggle('amigos',game.kind==='amigos');document.querySelector('#game').classList.toggle('bricks',game.kind==='bricks');keys.clear();canvas.focus();
  }catch(error){
    if(cabinetSession!==session)return;
    closeCabinet();notice=3.5;noticeText='THIS GAME COULD NOT BE LOADED. PLEASE TRY AGAIN.';
  }
}
let activeCompanion=null,banshee=null,bansheeMisses=0,staffTalk=null,cubicleKnock=null,ladiesDoorEvent=null;
const pubBuildings=()=>[...city.chunks.values()].flatMap(chunk=>chunk.buildings);
const indoors=()=>insideEstate||insideResidential||insideFries||insideWineShop||insideCafe||insideBlueNote||insideBookshop||insideArcade||insidePub||insideHotel||insideLavatory||insideCubicle!=null;
// Space at a pub or hotel door goes in or, from inside, back out to the street.
// The pub's TOILET door leads to its lavatory, where a free cubicle opens.
function bookshopSpatial(){return threeRenderer?.bookshopSpatial;}
function bookshopTarget(){return bookshopSpatial()?.target(player,bookshopLife);}
function pubSpatial(){return threeRenderer?.pubSpatial;}
function pubTarget(){return pubSpatial()?.target(player,pubPatrons,pubLife?.walker,currentVenue.barBeer??PUB.barBeer);}
function pubFacing(type,legacy){return pubSpatial()?pubTarget()?.type===type:legacy(player);}
function washroomSpatial(room=insideCubicle?'cubicle':'lavatory'){
  const withSink=room==='cubicle'&&currentVenue?.sign==='BLUE NOTE';
  return getLavatorySpatial(room,withSink);
}
function washroomTarget(){return washroomSpatial().target(player,insideLavatory?lavatoryLife?.walker:null);}
let blackoutStartedAt=0;
function remindPlayerToFinishDrink(){
  notice=4.5;noticeText='I SHOULD FINISH MY DRINK FIRST.';
  document.querySelector('#message').textContent=noticeText;
}
function useDoor(forceCubicleExit=false){
  const previousRoom=debugScene(),previousPlayer={x:player.x,z:player.z};
  let exitReaction='';
  if(insideHotel&&hotelCorridor){
    if(!facingCorridorExit(player))return false;
    Object.assign(player,{x:4,z:HOTEL_STAIRWELL.depth-1.2,angle:Math.PI});hotelCorridor=false;
  }else if(insideHotel&&hotelStairs&&!hotelStorage&&facingHotelCorridor(player,hotelStairs)){
    Object.assign(player,HOTEL_CORRIDOR.spawn);hotelCorridor=true;
  }else if(insideHotel&&hotelStorage){
    if(!facingStorageExit(player))return false;
    Object.assign(player,STORAGE_EXIT);hotelStorage=false;
  }else if(insideHotel&&hotelStairs&&facingStorageDoor(player,hotelStairs)){
    Object.assign(player,HOTEL_STORAGE.spawn);hotelStorage=true;
  }else if(insideHotel&&hotelStairs){
    if(!facingStairwellExit(player,hotelStairs))return false;
    Object.assign(player,{x:HOTEL_STAIR_DOOR.x,z:HOTEL_STAIR_DOOR.z-.9,angle:Math.PI});hotelStairs=null;
  }else if(insideHotel&&facingHotelStairDoor(player)){
    hotelStairs=createHotelStairwell();Object.assign(player,HOTEL_STAIRWELL.spawn);
  }else if(insideBlueNote&&facingFakeDoor(player,currentVenue,threeRenderer?.blueNoteSpatial)){
    currentVenue.fakeDoorOpen=!currentVenue.fakeDoorOpen;
    delete currentVenue.fakeDoorTarget;
    if(currentVenue.fakeDoorOpen)threeRenderer?.playBlueNoteChuckle(audioContext);
    return true;
  }else if(insideBlueNote&&facingBlueNoteToilet(player)){
    insideBlueNote=false;insideCubicle=blueNoteToiletDoor;
    Object.assign(player,CUBICLE.spawn);
  }else if(insidePub&&pubFacing('toilet',facingToiletDoor)){
    if(player.pubDrink){remindPlayerToFinishDrink();return true;}
    Object.assign(player,LAVATORY.spawn);insidePub=false;insideLavatory=true;lavatoryOccupied=rollOccupancy();lavatoryLife=new LavatoryLife();lavatoryTaps=LAVATORY.sinks.map(()=>false);}
  else if(insideLavatory){
    const target=washroomTarget();
    const door=target?.type==='cubicle'?target.data:null;
    const doorIndex=LAVATORY.cubicles.indexOf(door);
    if(door?.icon==='ladies'&&lavatoryOccupied[doorIndex]!==false){
      enableSound();ladiesDoorEvent??=new LadiesDoorEvent();
      if(ladiesDoorEvent.try(lavatoryOccupied,lavatoryLife,register,audioContext,doorIndex)){
        notice=4;noticeText=LADIES_DOOR_TEXT;document.querySelector('#message').textContent=noticeText;
        return true;
      }
    }
    const cubicle=door&&lavatoryOccupied[doorIndex]===false?door:null;
    if(cubicle){
      Object.assign(player,CUBICLE.spawn);insideLavatory=false;insideCubicle=cubicle;
      const blackout=lavatoryLife.enterCubicle(cubicle);
      if(blackout){blackoutStartedAt=performance.now();ladiesDoorEvent?.cancel();cubicleKnock?.dispose();cubicleKnock=null;}
      const emptyLadies=blackout||(cubicle.icon==='ladies'&&lavatoryLife.emptyLadies)||(cubicle.icon==='gents'&&lavatoryLife.emptyGents);
      if(!emptyLadies&&rollBanshee(Math.random,bansheeMisses)){
        bansheeMisses=0;banshee={started:performance.now()};register.PUB_PARANORMAL_ACTIVITIES=true;playBansheeScream(audioContext,2);
      }else if(!emptyLadies){
        bansheeMisses++;
        if(rollCubicleKnock()){
          cubicleKnock=new CubicleKnockEvent();register.PUB_PARANORMAL_ACTIVITIES=true;
          // No visible source for the voice, including a waiting lavatory robot.
          lavatoryLife.walker=null;lavatoryLife.held=false;
        }
      }
    }
    else if(target?.type==='exit'){Object.assign(player,{x:PUB.toiletDoor.x,z:PUB.toiletDoor.z-.9,angle:Math.PI});insideLavatory=false;insidePub=true;lavatoryLife.leaveRoom();seatLisaInPub();}
    else return false;
  }else if(insideCubicle){
    if(!forceCubicleExit&&washroomTarget()?.type!=='exit')return false;
    if(insideCubicle===blueNoteToiletDoor){
      Object.assign(player,{x:blueNoteToiletDoor.x-.9,z:blueNoteToiletDoor.z,angle:-Math.PI/2,blueLevel:2});
      insideBlueNote=true;
    }else{
      if(cubicleKnock){
        cubicleKnock.dispose();cubicleKnock=null;exitReaction=KNOCK_EXIT_TEXT;
        lavatoryLife.wait=Math.max(lavatoryLife.wait,8);
      }
      if(lavatoryLife.cubicleBlackout)exitReaction='THAT WAS... SCARY!';
      lavatoryLife.leaveCubicle();
      Object.assign(player,outsideCubicle(insideCubicle));insideLavatory=true;
    }
    insideCubicle=null;
  }else if(insideResidential&&threeRenderer?.residentialHall?.toggleRoofDoor(player)){
    return true;
  }else if(insideCafe&&useCafeStaffDoor(player)){
    return true;
  }else if(indoors()){
    if(!(insideEstate?currentEstateTarget()?.type==='exit':insideResidential?player.hallHeight===0&&doorwayTarget(player,hallDoor,residentialEntrance(currentVenue).halfWidth):insideFries?doorwayTarget(player,friesDoor,friesDoor.halfWidth):insideWineShop?threeRenderer?.wineShopSpatial?.target(player)==='exit':insideCafe?doorwayTarget(player,CAFE.door,1):insideBlueNote?facingBlueNoteExit(player):insideBookshop?(bookshopSpatial()?bookshopTarget()?.type==='exit':facingBookshopExit(player)):insideArcade?facingArcadeExit(player):insidePub?pubFacing('exit',facingPubExit):facingHotelExit(player)))return false;
    if(insideEstate&&(player.estateWater||playerSeat?.estateChair))return true;
    if(insidePub&&player.pubDrink){remindPlayerToFinishDrink();return true;}
    if(insideBookshop&&bookshopLife?.carried(inventory)){
      notice=4.5;noticeText=BOOK_EXIT_REPLY;keys.clear();shiftKeys.clear();startSpaceHeld=true;
      document.querySelector('#message').textContent=noticeText;return true;
    }
    if(insideCafe&&(cafeSignClosed(currentVenue)||cafeService.encounter||cafeService.afterOfficeLine!=null))unattendedCafes.set(itemRoom(),cafeService);
    if(insideFries){currentVenue.friesShop.leave(player);moneyDisplay.textContent=wallet.balance;}
    exitVenueDialogue();
    delete player.hallHeight;Object.assign(player,streetPosition);insideEstate=insideResidential=insideFries=insideWineShop=insideCafe=insideBlueNote=insideBookshop=insideArcade=insidePub=insideHotel=false;
    lobbyMusic.choose(null);pubMusic.choose(null);bookshopMusic.choose(null);blueNoteMusic.choose(null);winesMusic.choose(null);cafeMusic.choose(null);friesMusic.choose(null);
  }else{
    const buildings=pubBuildings();
    const pub=facingPubDoor(player,buildings),hotel=!pub&&facingHotelDoor(player,buildings);
    const arcade=!pub&&!hotel&&facingArcadeDoor(player,buildings);
    const bookshop=!pub&&!hotel&&!arcade&&facingBookshopDoor(player,buildings);
    const blueNote=!pub&&!hotel&&!arcade&&!bookshop&&facingBlueNoteDoor(player,buildings);
    const venue=pub||hotel||arcade||bookshop||blueNote||facingFrontShopDoor(player,buildings);
    const wineShop=!venue&&facingFlankShopDoor(player,buildings);
    if(venue||wineShop)enterVenue(venue||wineShop,!!wineShop);
    else{
      const building=buildings.find(b=>{
        if(!residentialDoorAjar(b))return false;
        const door=residentialEntrance(b);
        return (player.z-door.z)*door.nz>0&&doorwayTarget(player,door,door.halfWidth);
      });
      if(!building)return false;
      currentVenue=building;
      streetPosition={...player,angle:player.angle+Math.PI};
      delete streetPosition.fries;delete streetPosition.iceCream;
      Object.assign(player,hallSpawn,{hallHeight:0});
      insideResidential=true;
    }
  }
  const room=debugScene();
  if(activeCompanion&&room!==previousRoom){
    activeCompanion.enterRoom(room,currentVenue,previousPlayer,player,
      indoors()?0:streetFloorHeight(city,player),room==='stairs'?{...hotelStairs}:null);
    if(activeCompanion.gone)activeCompanion=null;
  }
  keys.clear();shiftKeys.clear();coverPressed=false;startSpaceHeld=true;notice=exitReaction?5:0;shake=0;steps=0;
  if(exitReaction){noticeText=exitReaction;document.querySelector('#message').textContent=exitReaction;}
  arcadeAmbience.mute();parkBirds.mute();
  return true;
}
function exitVenueDialogue(){
  leaveVenueDialogue();
  pubTalk=null;
  foregroundTalk=null;
  if(staffTalk){staffTalk=null;showStaffTalk();}
}
function seatLisaInPub(){
  if(pubLife.walker?.type===LISA_TYPE){
    if(pubLife.walker.chair)return;
    pubLife.walker=null;
  }
  ensureSeatedPubPatron(pubPatrons,LISA_TYPE,pubLife.walker?.chair,playerSeat);
}
function friesShopFor(venue){
  const door=frontageEntrance(venue,frontageVenue(venue,true)==='FRIES');
  return venue.friesShop??=new FriesShop(city.chunks.get(`${Math.floor(venue.x/BLOCK)},${Math.floor(venue.z/BLOCK)}`),door);
}
function enterVenue(venue,flank=false){
  const shop=venue.sign==='CAFE'?frontageVenue(venue,flank):venue.sign;
  enterVenueDialogue(shop,{
    ...(shop==='WINES'?winePurchases(wallet,inventory):{}),
    'arcade-token':(count,price)=>buyArcadeTokens(wallet,inventory,count,price),
    'plain-fries':(_,price)=>venue.friesShop.buy(player,wallet,price),
    'topped-fries':(_,price)=>venue.friesShop.buy(player,wallet,price,staffTalk.marks)
  });
  const pub=venue.sign==='NEON PUB'&&venue,hotel=venue.sign==='HOTEL'&&venue,arcade=venue.sign==='ARCADE'&&venue,bookshop=venue.sign==='MIDNITE BOOKS'&&venue;
  currentVenue=venue;
  streetPosition={...player,angle:player.angle+Math.PI};
  delete streetPosition.fries;
  delete streetPosition.iceCream;
  if(pub){
    pubBarBeer(pub);
    pubLife=pub.pubLife??=new PubLife(Math.random,pubSpatial);currentPubName=pubName(pub);
    bartenderType=pub.bartenderType??=Math.floor(Math.random()*4);
    pubPatrons=pub.pubPatrons??=createPubPatrons();
    seatLisaInPub();
    pubMusic.choose(PUB_PIECES[Math.floor(Math.random()*PUB_PIECES.length)]);
    Object.assign(player,PUB.spawn);insidePub=true;
  }
  // Each hotel keeps the receptionist first seen on duty there.
  else if(shop==='FRIES'){friesShopFor(venue);friesMusic.enter();Object.assign(player,friesSpawn);insideFries=true;}
  else if(shop==='HOMES 4 ALL'){Object.assign(player,estateSpawn);estatePitch=0;insideEstate=true;}
  else if(shop==='WINES'){winesMusic.enter();Object.assign(player,wineShopSpawn);insideWineShop=true;}
  else if(venue.sign==='CAFE'){
    cafeMusic.enter();Object.assign(player,CAFE.spawn);insideCafe=true;
    const chunk=city.chunks.get(`${Math.floor(venue.x/64)},${Math.floor(venue.z/64)}`);
    const room=itemRoom();
    cafeService=unattendedCafes.get(room)??new CafeService(chunk,room,venue);
    unattendedCafes.delete(room);
  }
  else if(venue.sign==='BLUE NOTE'){blueNoteMusic.enter();Object.assign(player,blueNoteSpawn);insideBlueNote=true;}
  else if(bookshop){bookshopLife=bookshop.bookshopLife??=new BookshopLife(Math.random,bookshopBackpack);bookshopLife.enter();bookshopMusic.enter();Object.assign(player,BOOKSHOP.spawn);insideBookshop=true;}
  else if(arcade){Object.assign(player,ARCADE.spawn);insideArcade=true;cabinetClaim=null;arcadeLife=new ArcadeLife();currentArcadeName=arcadeName(arcade);}
  else{currentHotel=hotel;hotel.receptionist??=RECEPTIONISTS[Math.floor(Math.random()*RECEPTIONISTS.length)];Object.assign(player,HOTEL.spawn);insideHotel=true;hotelLife=new HotelLife(Math.random,hotel);lobbyMusic.choose(LOBBY_PIECES[Math.floor(Math.random()*LOBBY_PIECES.length)]);}
}
// Pub chairs, park benches, arcade bridge chairs and the toilet share one seated mode: locked
// position, limited turning, and looking up or down, until Space returns the
// player to their feet. Getting up from the toilet flushes it.
const SEATED_EYE=1.5;
function lookFromSeat(seat,yaw,pitch){
  let left=seat.cabVan?Math.PI/3:Math.PI/4,right=left;
  let down=seat.cabVan?-Math.PI/4:0;
  if(seat.bench&&activeCompanion?.benchSeated&&activeCompanion.benchVisit.bench===seat.bench){
    const dx=activeCompanion.x-player.x,dz=activeCompanion.z-player.z;
    const sin=Math.sin(seat.angle),cos=Math.cos(seat.angle);
    const side=dx*cos-dz*sin,forward=dx*sin+dz*cos;
    // Stop at the companion's face so the centre of the view can target it.
    const bearing=Math.atan2(side,forward);
    left=Math.max(left,-bearing);right=Math.max(right,bearing);
    const turn=Math.sign(side)*Math.max(-left,Math.min(right,player.angle+yaw-seat.angle));
    if(turn>Math.PI/4){
      // The nearer shoe extends about .3 units sideways from the seat centre.
      // Allow the floor at its heel to clear the bottom edge of the picture.
      const shoeSide=Math.abs(side)-.3*characterGirth(activeCompanion.type);
      const heelForward=forward+.39;
      const depth=shoeSide*Math.sin(turn)+heelForward*Math.cos(turn);
      const lowerField=Math.atan2(NATIVE_VIEW.height-NATIVE_VIEW.horizon,NATIVE_VIEW.focal);
      const tilt=Math.max(0,Math.atan2(SEATED_EYE,depth)-lowerField);
      const shoeBearing=Math.atan2(shoeSide,heelForward);
      const blend=Math.min(1,(turn-Math.PI/4)/Math.max(.01,shoeBearing-Math.PI/4));
      down=-tilt*blend;
    }
  }
  player.angle=Math.max(seat.angle-left,Math.min(seat.angle+right,player.angle+yaw));
  seat.pitch=Math.max(down,Math.min(Math.PI/2,seat.pitch+pitch));
}
// An explicitly started conversation takes priority over ambient talk.
let foregroundTalk=null;
function startPassiveDialogue(lines,isPresent,onFinish){
  if(!lines?.length||foregroundTalk?.isPresent())return;
  const conversation=new PassiveConversation(lines,{loop:false,interval:2.5});
  foregroundTalk={conversation,isPresent,onFinish};
  conversation.advance();
}
function startBenchDialogue(x=0,y=0){
  if(playerSeat?.bench&&activeCompanion?.benchSeated&&activeCompanion.benchVisit.bench===playerSeat.bench&&threeRenderer?.hitsBenchFace(x,y)){
    const seat=playerSeat,companion=activeCompanion;
    const dialogue=companion.benchDialogue?.();
    if(!dialogue?.lines.length)return false;
    startPassiveDialogue(dialogue.lines,()=>playerSeat===seat&&activeCompanion===companion&&companion.benchSeated,dialogue.onFinish);
    return true;
  }
  return false;
}
function talkToStandingCompanion(requireFacing){
  const companion=activeCompanion;
  if(playerSeat||!companion?.visible||companion.state==='leaving'||companion.room!==debugScene())return false;
  const dx=companion.x-player.x,dz=companion.z-player.z,distance=Math.hypot(dx,dz);
  if(distance>3||(!indoors()&&Math.abs(companion.ground-streetFloorHeight(city,player))>1.6))return false;
  const context={player,city};
  const sharedViewReply=companion.sharedViewReply?.(context);
  if(!sharedViewReply&&requireFacing&&dx*Math.sin(player.angle)+dz*Math.cos(player.angle)<distance*.9)return false;
  const reply=sharedViewReply??companion.standingReply(context);
  startPassiveDialogue(Array.isArray(reply)?reply:[reply],
    ()=>activeCompanion===companion&&companion.visible&&companion.room===debugScene()&&!playerSeat);
  return true;
}
function talkToVenueCharacter(id,available,carried=inventory,speaker=null){
  whenVenueDialogueReady(()=>{
    const talk=venueDialogue()?.interactive[id];
    if(talk&&!staffTalk&&available()){
      const script=id==='bartender'?bartenderOrderScript(talk,wallet,player):talk.script;
      talkToStaff(script,talk.label,talk.gifts,carried,speaker);
      staffTalk.venueCharacter=id;
      if(speaker)playCharacterGreeting(speaker);
    }
  });
}
function canTalkToArcadeAttendant(){
  return insideArcade&&!arcadeLife?.deskBusy&&facingArcadeAttendant(player);
}
function talkToBartender(){
  talkToVenueCharacter('bartender',()=>insidePub&&pubFacing('bartender',facingBartenderAcrossBar));
}
function showClerkBump(){
  notice=2.5;noticeText=CLERK_BUMP_REPLY;
}
function bartenderBehindBarReply(){
  const companion=activeCompanion;
  if(companion?.visible&&companion.room==='pub'&&behindBar(companion)&&behindBar(player)){
    startPassiveDialogue(['YOU CAN GIVE A PARTY WITH A LOT OF PEOPLE, IF YOU LIKE.','BUT ON THE OTHER SIDE!'],
      ()=>insidePub&&activeCompanion===companion&&companion.visible&&behindBar(player));
    return;
  }
  notice=2.5;noticeText=CLERK_SIDE_REPLY;
}
function useEstateWaterFixture(type){
  if(type==='dispenser'){takeEstateWater(player);return true;}
  if(type!=='bin')return false;
  if(player.estateWater)player.estateWater.discarding=true;
  else{notice=2.5;noticeText="I DON'T HAVE ANYTHING TO THROW AWAY.";}
  return true;
}
function interactWhileSeated(x=0,y=0){
  if(insideEstate&&playerSeat?.estateChair){
    const target=currentEstateTarget();
    if(useEstateWaterFixture(target?.type))return;
    if(target?.type==='exit'||target?.type==='back-door'){
      notice=2.5;noticeText="I'D PREFER TO STAND UP FIRST...";return;
    }
    if(target?.type==='staff'){
      const reply=interactWithEstateStaff(player,target.chair);
      if(reply){notice=2.5;noticeText=reply;return;}
    }
    const employee=estateEmployeeAcrossDesk(player,currentVenue);
    if(employee){
      talkToVenueCharacter(employee,()=>insideEstate&&playerSeat?.estateChair&&estateEmployeeAcrossDesk(player,currentVenue)===employee);
      return;
    }
  }
  if(!startBenchDialogue(x,y))useSeat();
}
function useSeat(cabSeat=null){
  if(hotelStairs)return false;
  const cafeToiletSeat=insideCafe&&!playerSeat?facingCafeToilet(player):null;
  let greet=false,seatReply=null;
  if(playerSeat?.cabVan){
    // Space never leaves the van: it works whatever in the cab the player looks at.
    const van=playerSeat.cabVan;
    if(playerSeat.slide)return true;
    const target=iceCreamVanCabTarget(player,van,playerSeat.pitch,playerSeat.eye);
    if(target==='tree'){
      const reply=inventory.take({...ARBRE_MAGIQUE});
      if(reply===TAKEN)van.arbreMagiqueTaken=true;
      notice=2.5;noticeText=reply;
    }else if(target==='light')van.cabLightOn=!van.cabLightOn;
    else if(target==='right-door'){van.cabDoorOpen??={};van.cabDoorOpen[1]=!van.cabDoorOpen[1];}
    else if(target==='wheel'){notice=3;noticeText="IF I TRY TO STEAL THIS VAN, IT WON'T END WELL.";}
    else if(target==='left-door'){notice=3;noticeText=LEFT_CAB_DOOR_REPLY;}
    return true;
  }else if(playerSeat){
    // Return to the clear position from which the player sat down.
    const standing=playerSeat.estateChair?standFromEstateChair(player,currentVenue):playerSeat.standing;
    if(!standing)return true;
    if(playerSeat.fastSpinning)seatReply='WOW!';
    player.x=standing.x;player.z=standing.z;
    if(insideCafe&&!playerSeat.toilet)cafeService.stand();
    if(playerSeat.toilet)playFlush(audioContext);
    if(playerSeat.bookshopChair)bookshopLife.stand(playerSeat.bookshopChair,inventory);
    playerSeat=null;eye=1.65;pubTalk=null;
  }else if(insideEstate){
    const target=currentEstateTarget();
    if(target?.type!=='chair')return false;
    const chair=target.chair;
    playerSeat={estateChair:chair,pitch:0};
    Object.assign(player,{x:chair.x,z:chair.z,angle:chair.angle});
    eye=SEATED_EYE;
  }else if(cabSeat){
    playerSeat={...cabSeat,standing:{x:player.x,z:player.z},pitch:0};
    Object.assign(player,{x:cabSeat.x,z:cabSeat.z,angle:cabSeat.angle});
    cabSeat.cabVan.cabDoorOpen[cabSeat.side]=false;
    eye=cabSeat.eye;
    seatReply='USE A AND D TO MOVE AND SPACE TO INTERACT.';
  }else if(insideCubicle||cafeToiletSeat){
    if(insideCubicle&&lavatoryLife?.cubicleBlackout)return false;
    const target=insideCubicle?washroomTarget():null;
    const seat=cafeToiletSeat??(target?.type==='toilet'?target.data:null);
    if(!seat)return false;
    playerSeat={toilet:true,standing:{x:player.x,z:player.z},angle:seat.angle,pitch:0};
    player.x=seat.x;player.z=seat.z;player.angle=seat.angle;eye=seat.eye;
  }else if(insideLavatory||insideBlueNote)return false;
  else if(!insidePub){
    // Park benches outside; the sofa in a hotel lobby; the arcade's bridge chairs.
    const seat=insideCafe?(player.z>CAFE.depth?nearestFloorTarget(player,[CAFE.officeSeat]):nearestFloorTarget(player,CAFE.chairs)):insideBookshop?(bookshopSpatial()?(bookshopTarget()?.type==='chair'?bookshopTarget().data:null):facingBookshopSeat(player)):insideHotel?facingHotelSeat(player):insideArcade?facingArcadeSeat(player):facingBench(player,city.chunks.values(),activeCompanion?.benchSeated?activeCompanion:null);
    if(!seat)return false;
    if(insideBookshop&&bookshopLife.occupied(BOOKSHOP.chairs.indexOf(seat))){notice=2.5;noticeText='THIS TABLE IS OCCUPIED.';return true;}
    playerSeat={bench:seat.bench,standing:{x:player.x,z:player.z},angle:seat.angle,pitch:0};
    if(insideCafe&&seat!==CAFE.officeSeat)cafeService.sit(seat);
    if(insideBookshop){playerSeat.bookshopChair=seat;seatReply=bookshopLife.sit(seat,inventory);}
    player.x=seat.x;player.z=seat.z;player.angle=seat.angle;eye=SEATED_EYE;
  }else{
    const target=pubSpatial()?pubTarget():null;
    const chair=pubSpatial()?(target?.type==='chair'?target.chair:null):facingPubChair(player,pubPatrons,pubLife?.walker?.chair);
    if(!chair)return false;
    const angle=chair.side<0?0:Math.PI;
    playerSeat={tableIndex:chair.tableIndex,seat:chair.seat,standing:{x:player.x,z:player.z},angle,pitch:0};
    player.x=chair.x+chair.w/2;player.z=chair.z+chair.d/2;player.angle=angle;
    eye=SEATED_EYE-.67*(1-PUB_SEATING_SCALE);
    const partner=pubPatrons[chair.tableIndex]?.[1-chair.seat];
    greet=partner!=null;
    const speaker=partner===11?`pub-seat-${chair.tableIndex}:${1-chair.seat}`:null;
    if(speaker)playCharacterGreeting(speaker);
    const seat=playerSeat;
    if(greet)whenVenueDialogueReady(()=>{
      if(playerSeat!==seat)return;
      pubTalk=new PassiveConversation(pubLines(partner),{followup:followupFor(partner,'pub')});
      pubTalk.speaker=speaker;
    });
  }
  keys.clear();shiftKeys.clear();startSpaceHeld=true;notice=greet?2.5:0;steps=0;
  if(greet)noticeText='HI THERE!';
  if(seatReply){notice=4;noticeText=seatReply;}
  return true;
}
const hotelGuestScene=()=>hotelStorage?'storage':hotelCorridor?`corridor:${hotelStairs.floor}`:hotelStairs?'stairs':'lobby';
const hotelGuests=()=>hotelLife?.guests(hotelGuestScene())??[];
const hotelGuest=()=>hotelGuests()[0];
function canSeeHotelGuest(guest){
  // Corridors have an unobstructed view along their length. Looking out of
  // the window faces away from the guest closing it inside.
  if(windowView)return false;
  const dx=guest.x-player.x,dz=guest.z-player.z,sin=Math.sin(player.angle),cos=Math.cos(player.angle);
  const depth=dx*sin+dz*cos,side=dx*cos-dz*sin;
  return depth>.3&&Math.abs(side)<depth*W/(2*F);
}
function canTalkToHotelReceptionist(){
  return insideHotel&&!hotelStairs&&!(hotelLife.guest()?.receptionWait>0)&&hotelDeskTarget(player,currentHotel)==='receptionist';
}
function facingTalkableHotelGuest(){
  const ground=hotelStairs&&!hotelCorridor?stairwellHeight(player,hotelStairs):hotelFloorHeight(player.x,player.z);
  const guest=nearestHotelGuest(player,hotelGuests(),ground);
  if(guest&&(guest.companion||[7,8].includes(guest.type)||hotelLife.held))return guest;
}
function talkToHotelGuest(){
  const guest=facingTalkableHotelGuest();
  if(!guest)return false;
  const id=guest.companion?'companion':guest.type===8?'businesswoman':guest.type===7?'businessman':'robot';
  talkToVenueCharacter(id,()=>insideHotel&&facingTalkableHotelGuest()===guest,id==='robot'?inventory:null,id==='robot'?guest:null);
  return true;
}
function itemRoom(){
  if(!indoors())return 'street';
  const room=insideEstate?'estate':insideResidential?`residential:${residentialFloor(player)}`:insideFries?'fries':insideWineShop?'wines':insideCafe?'cafe':insideBlueNote?'blue-note':insideCubicle?`cubicle:${insideCubicle.x},${insideCubicle.z}`:insideLavatory?'lavatory':insidePub?'pub':insideArcade?'arcade':insideBookshop?'bookshop':hotelStorage?'hotel-storage':hotelCorridor?`hotel-corridor:${hotelStairs.floor}`:hotelStairs?'hotel-stairs':'hotel';
  return `${currentVenue.x},${currentVenue.z}:${room}`;
}
// Where something dropped here comes to rest, and the height it rests at.
function dropSpot(){
  if(!indoors())return {x:player.x,z:player.z,ground:streetFloorHeight(city,player)+.085};
  if(insideResidential)return {x:player.x,z:player.z,ground:player.hallHeight};
  if(insideBlueNote)return {x:player.x,z:player.z,ground:blueNoteFloor(player)};
  if(hotelCorridor)return {x:player.x,z:player.z,ground:.015};
  if(insideHotel&&!hotelStorage)return hotelStairs?stairwellDropSpot(player,hotelStairs):hotelDropSpot(player);
  return {x:player.x,z:player.z,ground:0};
}
const itemGround=()=>dropSpot().ground;
function dropSelectedItem(){
  if(insideBookshop&&inventory.current?.id==='backpack')return 'NOT HERE!';
  // In a van cab whose mirror has lost its arbre magique, dropping one hangs it back there.
  if(playerSeat?.cabVan&&playerSeat.cabVan.arbreMagiqueTaken&&inventory.current?.id===ARBRE_MAGIQUE.id){
    inventory.items.splice(inventory.selected,1);
    inventory.selected=Math.max(0,Math.min(inventory.selected,inventory.items.length-1));
    inventory.description=false;
    playerSeat.cabVan.arbreMagiqueTaken=false;
    return 'PUT BACK.';
  }
  if(playerSeat)return "I NEED TO STAND UP FIRST.";
  if(inventory.current?.bookshopLoan)return 'I SHOULD LEAVE THIS BOOK ON A READING TABLE.';
  const position=indoors()?currentVenue:player;
  const chunk=city.chunks.get(`${Math.floor(position.x/64)},${Math.floor(position.z/64)}`);
  const {x,z,ground}=dropSpot();
  const dropped=dropItem(inventory,{...player,x,z},chunk,itemRoom(),ground);
  if(insideCafe&&dropped?.item.id==='tissue')cafeService.tissueDropped();
  return dropped?(dropped.lost?'LOST':'DROPPED'):null;
}
function showInventory(){
  const list=document.querySelector('#inventory-items');
  list.innerHTML=inventory.items.map((item,i)=>`<li${i===inventory.selected?' aria-current="true"':''}>${item.name}</li>`).join('');
  document.querySelector('#inventory-empty').hidden=inventory.items.length>0;
  document.querySelector('#inventory-description').textContent=inventory.description?(inventory.current?.description??''):'';
  list.querySelector('[aria-current]')?.scrollIntoView({block:'nearest'});
}
function inventoryItemActions(){return ['BACK',...(inventory.current===examinedItem?inventory.actions:[])];}
const inventoryConePreview={x:0,z:0,ground:0,angle:0,length:.22,radius:.07};
function drawInventoryObject(item,{face,quad,box}){
  const position={x:0,z:0,ground:0,angle:0};
  if(item.id==='flower')drawFlower({...item,...position},quad);
  else if(['hotel-note','ticket'].includes(item.id))drawDroppedNote(position,face);
  else if(item.id==='tissue')drawDroppedObject({...position,item},{face,quad,box});
  else if(item.id==='arcade-token')drawDroppedToken(position,face);
  else if(item.id==='lamp')drawHotelLamp(0,0,0,box);
  else if(item.id==='backpack')previewBackpack(position,face);
  else if(item.bottle||item.id==='pastis-bottle')drawPastisBottle(position,box,face);
  else if(item.id==='marijuana-plant')drawMarijuanaPlant(position,box,face);
  else if(item.id==='magic-boot')drawMagicBoot(position,box);
  else if(item.id==='arbre-magique')drawArbreMagique(position,face,{upright:true});
  else if(item.bookshopLoan)previewBook(item,face);
  else if(item.id==='pine-cone')pineCone(inventoryConePreview,face,{x:2,y:3,z:-4});
}
function showItemActions(){
  const actions=inventoryItemActions();
  if(examinedItem)document.querySelector('#inventory-detail-title').textContent=examinedItem.name;
  itemAction=Math.min(itemAction,Math.max(0,actions.length-1));
  document.querySelector('#inventory-actions').innerHTML=actions.map((action,i)=>`<button type="button" data-action="${action}"${i===itemAction?' aria-current="true"':''}>${action}</button>`).join('');
}
function openInventoryItem(){
  if(!inventory.current)return;
  examinedItem=inventory.current;itemAction=0;
  document.querySelector('#inventory-detail-title').textContent=examinedItem.name;
  document.querySelector('#inventory-item-description').textContent=examinedItem.description??'';
  const image=document.querySelector('#inventory-image');
  const preview=examinedItem.estateEmployee?estateCardImage(examinedItem.estateEmployee):examinedItem.newspaper?newspaperFrontPage(examinedItem.name).toDataURL():inventoryImage(examinedItem,drawInventoryObject);
  image.classList.toggle("estate-card",Boolean(examinedItem.estateEmployee));
  image.hidden=!preview;image.alt=examinedItem.name;
  if(preview)image.src=preview;
  showItemActions();inventoryDetail.showModal();
  document.querySelector('#inventory-actions').querySelector('button')?.focus();
}
function closeInventoryItem(){
  inventoryDetail.close();examinedItem=null;showInventory();inventoryBox.focus();
}
function closeInventoryMessage(){
  inventoryMessage.close();inventoryBox.focus();
}
function useInventoryAction(action){
  if(action==='BACK'){closeInventoryItem();return;}
  if(inventory.current!==examinedItem)return;
  const reply=action==='DROP'?dropSelectedItem():inventory.act(action,{
    inBookshop:insideBookshop,
    canReadNewspaper:!!playerSeat&&(insideBookshop||(insideCafe&&!playerSeat.toilet)||(!indoors()&&!!playerSeat.bench))
  });
  if(action==='DROP'&&reply&&!inventory.items.length){
    toggleInventory();
    notice=2.5;noticeText=reply;
    return;
  }
  closeInventoryItem();
  if(reply){
    inventoryMessage.textContent=reply;
    inventoryMessage.showModal();inventoryMessage.focus();
  }
}
inventoryMessage.addEventListener('cancel',e=>{e.preventDefault();closeInventoryMessage();});
inventoryMessage.addEventListener('click',closeInventoryMessage);
inventoryDetail.addEventListener('cancel',e=>{e.preventDefault();closeInventoryItem();});
document.querySelector('#inventory-actions').addEventListener('click',e=>{
  const action=e.target.closest('button[data-action]')?.dataset.action;
  if(action)useInventoryAction(action);
});
function toggleInventory(){
  if(insideCubicle&&lavatoryLife?.cubicleBlackout)return;
  keys.clear();shiftKeys.clear();coverPressed=false;
  if(inventoryBox.open){if(inventoryMessage.open)closeInventoryMessage();if(inventoryDetail.open)closeInventoryItem();inventoryBox.close();canvas.focus();}
  else{
    inventory.description=false;showInventory();inventoryBox.showModal();
    arcadeAmbience.mute();parkBirds.mute();tapWater.mute();
    document.querySelector('#pace').hidden=true;
  }
}
inventoryBox.addEventListener('cancel',e=>{e.preventDefault();toggleInventory();});
const nearPubMenu=()=>!indoors()&&pubBuildings().find(b=>facingPubMenu(player,[b]));
function togglePubMenu(){
  keys.clear();shiftKeys.clear();coverPressed=false;
  if(pubMenu.open){pubMenu.close();startSpaceHeld=true;canvas.focus();}
  else{const pub=nearPubMenu();if(!pub)return;document.querySelector('#pub-menu .menu-eyebrow').textContent=`${pubName(pub)} · DRINKS`;pubMenu.showModal();arcadeAmbience.mute();parkBirds.mute();document.querySelector('#pace').hidden=true;}
}
pubMenu.addEventListener('cancel',e=>e.preventDefault());
// Talking to the bartender, the receptionist or a hotel robot holds the room
// still, as the drinks menu holds the street.
function talkToStaff(script,label,gifts={},carried=inventory,speaker=null){
  keys.clear();shiftKeys.clear();coverPressed=false;notice=0;
  staffTalk=new StaffTalk(script,undefined,carried,gifts);staffTalk.speaker=speaker;talkBox.ariaLabel=label;document.querySelector('#pace').hidden=true;showStaffTalk();
}
function passiveConversation(){
  if(foregroundTalk?.isPresent())return foregroundTalk.conversation;
  return insidePub?pubTalk:insideLavatory?lavatoryTalk.apart===0?lavatoryTalk.conversation:null:!indoors()&&walkerTalk.apart===0?walkerTalk.conversation:null;
}
function startFollowup(){
  const conversation=passiveConversation();
  if(!conversation?.followup||!conversation.ready||conversation.opened)return false;
  conversation.opened=true;
  const {script,label,gifts}=conversation.followup;
  talkToStaff(script,label,gifts,inventory,conversation.speaker);
  return true;
}
function finishStaffTalk(){
  if(insideCafe)cafeService.endTalk();
  if(staffTalk.venueCharacter==='wine-clerk')threeRenderer?.wineShopSpatial?.startDrink(time);
  staffTalk=null;canvas.focus();
}
function answerStaff(choice){
  const answering=!staffTalk.line;
  staffTalk.confirm(choice);
  if(answering&&staffTalk.speaker&&staffTalk.line&&staffTalk.chosen?.ends&&/^bye\b/i.test(staffTalk.chosen.ask)){
    playCharacterGreeting(staffTalk.speaker);
  }
  if(staffTalk.over&&staffTalk.chosen?.starts==='lisa-date'&&insidePub&&playerSeat)startLisaDate();
  moneyDisplay.textContent=wallet.balance;
  if(staffTalk.over)finishStaffTalk();
  showStaffTalk();
}
// Collision body for the companion visible in this room.
const companionIn=room=>activeCompanion?.visible&&activeCompanion.room===room?activeCompanion.body():null;
function startLisaDate(){
  const {tableIndex}=playerSeat,seat=1-playerSeat.seat;
  activeCompanion=new LisaDate({tableIndex,seat,variant:pubPatrons[tableIndex]?.variants?.[seat]??0});
}
function showStaffTalk(){
  const talk=staffTalk;
  talkBox.hidden=!talk;document.querySelector('#touch').hidden=!!talk;
  document.querySelector('#message').textContent='';
  if(!talk)return;
  // The answer takes the place of the choices, in the same box.
  talkBox.innerHTML=talk.line?`<p class="talk-answer">${talk.line}</p>`:
    `${talk.giving?'<p class="give-prompt">SELECT AN OBJECT TO GIVE</p>':''}<ol>${talk.script.map((option,i)=>`<li${option.separator?' class="talk-separator"':''}><button type="button" data-choice="${i}"${option.disabled?' disabled':''}${i===talk.selected?' aria-current="true"':''}>${option.ask}</button></li>`).join('')}</ol>`;
}
// A tap on a choice says it; a tap anywhere on an answer moves the chat on.
talkBox.addEventListener('click',e=>{
  const button=e.target.closest('button');
  if(!staffTalk||!button&&!staffTalk.line)return;
  canvas.focus();
  answerStaff(button?.dataset.choice==null?undefined:Number(button.dataset.choice));
});
const city=new WorkerCity(),player={...START},keys=new Set(),shiftKeys=new Set();
const roadTraffic=new Traffic();
const {width:W,focal:F,horizon}=NATIVE_VIEW;
let eye=1.65;
// Generate a fixed sky around the entire world, rather than wrapping the screen.
const starColors=['#211e33','#27233a','#2d2840','#332d46'];
const stars=Array.from({length:300},()=>({bearing:Math.random()*Math.PI*2,elevation:.1+Math.random()*.35,color:starColors[Math.floor(Math.random()*starColors.length)]}));
// Higher stars are above the level view; they appear when a seated player looks up.
// Uniform over the upper sky, so they do not crowd around the zenith.
for(let i=0;i<700;i++)stars.push({bearing:Math.random()*Math.PI*2,elevation:Math.asin(Math.sin(.45)+Math.random()*(1-Math.sin(.45))),color:starColors[Math.floor(Math.random()*starColors.length)]});
const starfield=[...stars,...URSA_MAJOR].map(skyDirection);
const moon={bearing:.33,elevation:.31};
const shootingStars=new ShootingStars();
const skyView=()=>({angle:player.angle,width:W,focal:F,horizon,pitch:windowView?.pitch??playerSeat?.pitch??0});
let running=false,started=false,time=0,last=0,shake=0,hitCooldown=0,notice=0,steps=0,painted=false,paintedDim=false;
let noticeText='',coverPressed=false,startSpaceHeld=false;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;

let audioContext,ouchBuffer,ouchLoading;
let riverGrateClang=null;
const hornWarning=new HornWarning();
const honkingCars=[];
const coverAttempt=new CoverAttempt();
const riverLook=new RiverLook();
const riverWisps=new RiverWisps();
const walkerTalk=new WalkerTalk(Math.random,onCharacterGreeting),lavatoryTalk=new WalkerTalk(Math.random,onCharacterGreeting);
const arcadeAmbience=new ArcadeAmbience();
const parkBirds=new ParkBirds();
const tapWater=new TapWater();
const lobbyMusic=new LobbyMusic(),pubMusic=new PubMusic(),bookshopMusic=new BookshopMusic(),blueNoteMusic=new BlueNoteMusic(),winesMusic=new WinesMusic(),cafeMusic=new CafeMusic(),friesMusic=new FriesMusic();
function resumeAudio(){
  const Context=window.AudioContext||window.webkitAudioContext;
  if(!Context)return;
  audioContext??=new Context();
  if(audioContext.state!=='running')audioContext.resume().catch(()=>{});
  return audioContext;
}
function enableSound(){
  try{
    if(!resumeAudio())return;
    loadMummyWhisper();
    loadCoverGrunt(audioContext);
    loadCubicleKnock(audioContext);
    ouchLoading??=fetch(new URL('./assets/ouch-short.wav',import.meta.url))
      .then(response=>{if(!response.ok)throw new Error('Sound unavailable');return response.arrayBuffer();})
      .then(data=>audioContext.decodeAudioData(data))
      .then(buffer=>{ouchBuffer=buffer;})
      .catch(()=>{ouchLoading=null;});
  }catch{ /* Audio support is optional; movement must still work. */ }
}
let soundingCharacter=null,greetingSoundEnd=0,greetingSequence=0;
function onCharacterGreeting(walker,conversation){
  if(walker.type!==11&&walker.type!==12)return;
  conversation.speaker=walker;
  playCharacterGreeting(walker);
}
function playCharacterGreeting(speaker){
  if(audioContext?.state!=='running'||!audioEnabled('fx')||!audioVolume('fx'))return;
  const now=audioContext.currentTime;
  const sequence=++greetingSequence;
  if(speaker.type===12){
    soundingCharacter=null;
    loadMummyWhisper().then(buffer=>{
      if(sequence!==greetingSequence)return;
      if(!buffer||audioContext.state!=='running'||!audioEnabled('fx')||!audioVolume('fx')){
        soundingCharacter=null;return;
      }
      const source=audioContext.createBufferSource();
      source.buffer=buffer;source.connect(fxOutput(audioContext));
      source.onended=()=>source.disconnect();
      const start=audioContext.currentTime;
      source.start(start);soundingCharacter=speaker;greetingSoundEnd=start+buffer.duration;
    });
    return;
  }
  soundingCharacter=speaker;
  // Two rising whistles and a quick downward answer, each with a soft attack.
  for(const [offset,length,from,to] of [[0,.08,960,1440],[.11,.13,1120,2050],[.27,.11,1580,810]]){
    const start=now+offset,end=start+length;
    greetingSoundEnd=end;
    const voice=audioContext.createOscillator(),gain=audioContext.createGain();
    voice.type='triangle';
    voice.frequency.setValueAtTime(from,start);
    if(to<from){
      voice.frequency.setValueAtTime(1210,start+length*.32);
      voice.frequency.setValueAtTime(980,start+length*.54);
      voice.frequency.setValueAtTime(to,start+length*.74);
    }else voice.frequency.exponentialRampToValueAtTime(to,end);
    const modulator=audioContext.createOscillator(),depth=audioContext.createGain();
    modulator.frequency.setValueAtTime(from*.5,start);
    modulator.frequency.exponentialRampToValueAtTime(to*.5,end);
    depth.gain.setValueAtTime(from*.32,start);
    depth.gain.exponentialRampToValueAtTime(20,end);
    modulator.connect(depth);depth.connect(voice.frequency);
    gain.gain.setValueAtTime(0,start);
    gain.gain.linearRampToValueAtTime(.065,start+.009);
    gain.gain.exponentialRampToValueAtTime(.0001,end);
    voice.connect(gain);gain.connect(fxOutput(audioContext));
    voice.onended=()=>{modulator.disconnect();depth.disconnect();voice.disconnect();gain.disconnect();};
    modulator.start(start);modulator.stop(end);
    voice.start(start);voice.stop(end);
  }
}
let mummyWhisperLoading;
function loadMummyWhisper(){
  return mummyWhisperLoading??=fetch(new URL('./assets/mummy-whisper.wav',import.meta.url))
    .then(response=>{if(!response.ok)throw new Error('Whisper unavailable');return response.arrayBuffer();})
    .then(data=>audioContext.decodeAudioData(data))
    .catch(()=>{mummyWhisperLoading=null;return null;});
}
function playOuch(){
  if(!ouchBuffer||audioContext?.state!=='running')return;
  const source=audioContext.createBufferSource();
  const gain=audioContext.createGain();
  gain.gain.value=.35;
  source.buffer=ouchBuffer;
  source.connect(gain);
  gain.connect(fxOutput(audioContext));
  source.onended=()=>{source.disconnect();gain.disconnect();};
  source.start();
}

let cabinetRenderer,cabinetRendererLoading,cabinetDisplaySession,threeRenderer,threeCanvas,threeRendererLoading;
function syncArcadeDisplay(){
  if(insideArcade){
    if(cabinetDisplaySession)return;
    const session=loadCabinetDisplay(canvas,NATIVE_VIEW);cabinetDisplaySession=session;
    cabinetRendererLoading=session.ready.then(renderer=>{
      if(cabinetDisplaySession===session)cabinetRenderer=renderer;
    });
    // The arcade room remains usable on failure; playing reports the error.
    cabinetRendererLoading.catch(()=>{});
  }else if(cabinetDisplaySession){
    closeCabinet();cabinetDisplaySession.dispose();cabinetDisplaySession=null;
    cabinetRenderer=null;cabinetRendererLoading=null;
  }
}
async function prepareCabinetRenderer(){
  if(!insideArcade)throw new Error('Enter the arcade before playing');
  syncArcadeDisplay();await cabinetRendererLoading;
}
async function prepareThreeRenderer(){
  if(threeRenderer)return;
  threeRendererLoading??=(async()=>{
    const [{createThreeHotelRenderer}]=await Promise.all([import('./three-hotel-renderer.js'),preloadMoneyNote(),preloadSignArtwork()]);
    const surface=document.createElement('canvas');surface.id='three-view';surface.hidden=true;
    surface.setAttribute('aria-hidden','true');
    try{threeRenderer=createThreeHotelRenderer(surface);}
    catch(error){surface.remove();throw new Error(`Three.js could not start: ${error.message}.`);}
    canvas.after(surface);threeCanvas=surface;
  })();
  try{await threeRendererLoading;}finally{threeRendererLoading=null;}
}
let startWhenReady=false;
async function prepareRendererAtStartup(){
  try{
    await Promise.all([prepareThreeRenderer(),city.update(player.x,player.z)]);
    start.innerHTML='STEP INTO THE NIGHT <span>→</span>';
    start.disabled=false;
    if(startWhenReady&&browserFocused){
      if(optionsDialog.open)optionsDialog.close();
      play();
    }
    painted=false; // Show the dimmed starting scene behind the title, as when paused.
  }catch(error){
    document.querySelector('#description').textContent=error.message;
    start.innerHTML='3D RENDERING UNAVAILABLE';
  }finally{start.removeAttribute('aria-busy');}
}
async function selectDebugDestination(id,park,companion){
  if(!supportsRenderer(id,'three'))throw new Error('This renderer is not available for that destination.');
  await prepareThreeRenderer();
  await debugTravel(id,park);
  if(companion==='lisa'&&insideWineShop&&!threeRenderer.wineShopSpatial)render();
  activeCompanion=companion==='lisa'?debugLisa():null;
  if(insidePub&&!activeCompanion)seatLisaInPub();
  painted=false;
}
function debugLisa(){
  const start=playerSeat?.standing??player;
  const spawn={room:debugScene(),x:start.x,z:start.z};
  let variant=0;
  if(insidePub){
    for(const seats of pubPatrons){
      const seat=seats.indexOf(LISA_TYPE);
      if(seat>=0){variant=seats.variants?.[seat]??0;seats[seat]=null;}
    }
    if(pubLife.walker?.type===LISA_TYPE){variant=pubLife.walker.variant;pubLife.walker=null;}
  }
  const follower=new LisaDate({spawn,variant});
  follower.riverWalk=player.riverWalk;
  // Find a nearby standing position using the destination's normal collisions.
  for(const offset of [0,Math.PI/2,-Math.PI/2,Math.PI]){
    follower.x=start.x;follower.z=start.z;
    if(insideBlueNote)follower.blueLevel=player.blueLevel;
    if(spawn.room==='stairs')follower.stairs={...hotelStairs};
    const angle=player.angle+offset,dx=.15*Math.sin(angle),dz=.15*Math.cos(angle);
    for(let step=0;step<10;step++){
      if(insidePub)pubSpatial().move(follower,dx,dz,pubPatrons,pubLife.walker,[],[],pubWalkerRadius(follower.type));
      else if(indoors())moveIndoorCompanion(follower,dx,dz);
      else city.move(follower,dx,dz);
    }
    if(Math.hypot(follower.x-start.x,follower.z-start.z)>1.3)break;
  }
  follower.ground=indoors()?0:groundHeight(follower.x,follower.z,follower.riverWalk);
  follower.faceMovement(player.x-follower.x,player.z-follower.z);
  return follower;
}
// Debug spawns have no previous doorway. Use the room entrance for their departure.
const companionRooms={residential:{spawn:hallSpawn},fries:{spawn:friesSpawn},wines:{spawn:wineShopSpawn},cafe:CAFE,'blue-note':{spawn:blueNoteSpawn},hotel:HOTEL,stairs:HOTEL_STAIRWELL,corridor:HOTEL_CORRIDOR,
  storage:HOTEL_STORAGE,lavatory:LAVATORY,cubicle:CUBICLE,bookshop:BOOKSHOP,arcade:ARCADE};
function hotelActorHeight(actor,room){
  if(room==='stairs')return stairwellHeight(actor,actor===player?hotelStairs:actor.stairs);
  return room==='hotel'?hotelFloorHeight(actor.x,actor.z):0;
}
function hotelBody(actor,room){
  return {x:actor.x,z:actor.z,y:hotelActorHeight(actor,room)};
}
function hotelCompanion(room){
  return activeCompanion?.visible&&activeCompanion.room===room?hotelBody(activeCompanion,room):null;
}
function moveHotelActor(actor,room,dx,dz){
  if(!dx&&!dz)return false;
  const people=hotelGuests();
  const other=actor===player?hotelCompanion(room):hotelBody(player,room);
  if(other)people.push(other);
  if(room==='hotel')return moveInHotel(actor,dx,dz,people,currentHotel);
  if(room==='stairs')moveInHotelStairwell(actor,dx,dz,actor===player?hotelStairs:actor.stairs,people);
  else if(room==='corridor')moveInHotelCorridor(actor,dx,dz,people);
  else moveInHotelStorage(actor,dx,dz,people);
}
function moveIndoorCompanion(actor,dx,dz){
  const x=actor.x,z=actor.z;
  switch(actor.room){
    case 'hotel': case 'stairs': case 'corridor': case 'storage':
      moveHotelActor(actor,actor.room,dx,dz);
      actor.ground=actor.y=hotelActorHeight(actor,actor.room);
      break;
    case 'lavatory': washroomSpatial('lavatory').move(actor,dx,dz,lavatoryLife?.walker);break;
    case 'cubicle': washroomSpatial('cubicle').move(actor,dx,dz);break;
    case 'residential': threeRenderer?.residentialHall?.move(actor,dx,dz);actor.ground=actor.y=actor.hallHeight??0;break;
    case 'fries': currentVenue.friesShop.move(actor,dx,dz,player);break;
    case 'estate': moveInEstateOffice(actor,dx,dz,currentVenue);break;
    case 'wines': threeRenderer?.wineShopSpatial?.move(actor,dx,dz);break;
    case 'cafe': cafeSpatial.move(actor,dx,dz,cafeService?.bartender,currentVenue);break;
    case 'blue-note': moveInBlueNote(actor,dx,dz,currentVenue,threeRenderer?.blueNoteSpatial,false);actor.y=actor.ground=blueNoteFloor(actor);break;
    case 'bookshop': moveInBookshop(actor,dx,dz,bookshopLife.seller,bookshopLife.people);break;
    case 'arcade': moveInArcade(actor,dx,dz,arcadeLife.people);break;
  }
  actor.faceMovement(actor.x-x,actor.z-z);
}
function selectRenderSurface(useThree){
  if(threeCanvas)threeCanvas.hidden=!useThree;
  canvas.classList.toggle('webgl-active',useThree);
  if(!useThree)threeRenderer?.leave();
}
function corridorStreetWall(){
  const front=entranceWall(currentHotel),nx=-front.nx,nz=-front.nz;
  const chunk=city.chunks.get(`${Math.floor(currentHotel.x/BLOCK)},${Math.floor(currentHotel.z/BLOCK)}`);
  // Continue the entrance axis across adjoining lots to the rear sidewalk.
  let distance=0;
  for(const b of chunk.buildings){
    const x=nx>0?b.x+b.w:b.x,z=nz>0?b.z+b.d:b.z;
    distance=Math.max(distance,(x-front.x)*nx+(z-front.z)*nz);
  }
  return {x:front.x+nx*distance,z:front.z+nz*distance,nx,nz};
}
function render(){
  const trackStreetView=DEBUG_MODE&&running&&!ping&&!indoors();
  if(!trackStreetView)chunkViewStats.previousMisses.clear();
  syncArcadeDisplay();
  document.querySelector('#game').classList.toggle('amigos-pointer',Boolean(ping?.kind==='amigos'&&ping.pointerColor&&ping.pointerVisible&&!ping.over));
  if(ping){if(cabinetRenderer){selectRenderSurface(false);cabinetRenderer.draw(ping,running,!overlay.hidden);}return;}
  if(!indoors())eye=playerSeat?.cabVan?playerSeat.eye+(playerSeat.slide?.lift??0):(playerSeat?SEATED_EYE:1.65)+(player.riverFall?.height??streetFloorHeight(city,player,{smoothStairs:true}));
  else if(!playerSeat)eye=1.65+(insideResidential?player.hallHeight:insideBlueNote?blueNoteFloor(player):insideHotel&&!hotelStorage&&!hotelCorridor?(hotelStairs?stairwellHeight(player,hotelStairs):hotelFloorHeight(player.x,player.z)):0);
  const cafeRearDark=insideCafe&&cafeService.encounter!=='heart'&&player.z>CAFE.depth&&
    currentVenue.cafeLights?.office===false&&currentVenue.cafeLights?.toilet===false;
  document.querySelector('#game').classList.toggle('cafe-rear-dark',cafeRearDark);
  document.querySelector('.scanlines').classList.toggle('pub-shade',insidePub||insideLavatory||insideCubicle!=null);
  document.querySelector('.scanlines').classList.toggle('hotel-shade',insideHotel);
  if(soundingCharacter&&audioContext.currentTime>=greetingSoundEnd)soundingCharacter=null;
  const frame={
    soundingCharacter,player,eye,estatePitch,windowView,playerSeat,running,time,audioContext,
    corridorStreetWall:hotelCorridor?corridorStreetWall():null,
    cafeRearDark,cafeService,insideEstate,insideResidential,insideFries,insideWineShop,insideCafe,insideBlueNote,insideBookshop,bookshopLife,insideArcade,arcadeLife,
    insideHotel,hotelCorridor,hotelStairs,hotelStorage,currentHotel,
    insideCubicle,insideLavatory,insidePub,lavatoryOccupied,lavatoryTaps,lavatoryLife,
    pubPatrons,bartenderType,currentVenue,pubLife,activeCompanion,city,roadTraffic,honkingCars,wallet,
    banshee,shake,steps,starfield,moon,shootingStars,skyView:skyView(),hotelGuests:hotelGuests(),itemRoom:itemRoom(),indoors:indoors(),
    benchHeart:foregroundTalk?.isPresent()&&foregroundTalk.conversation.currentCue?.heart,
    riverWisps:indoors()?null:riverWisps.view,
    chunkViewStats:trackStreetView?chunkViewStats:null,
    dimmed:!overlay.hidden
  };
  selectRenderSurface(true);
  if(threeRenderer)profilePhase('neon:three:frame',()=>threeRenderer.render(frame));
}
// Debug travel shares venue initialization with ordinary door entry.
function debugScene(){return insideEstate?'estate':insideResidential?'residential':insideFries?'fries':insideWineShop?'wines':insideCafe?'cafe':insideBlueNote?'blue-note':insideBookshop?'bookshop':insideArcade?'arcade':insideHotel?(hotelStorage?'storage':hotelCorridor?'corridor':hotelStairs?'stairs':'hotel'):insideCubicle?'cubicle':insideLavatory?'lavatory':insidePub?'pub':'street';}
async function debugTravel(id,park){
  if(id===debugScene()||id==='initial'&&!indoors()&&player.x===START.x&&player.z===START.z)return;
  ladiesDoorEvent?.cancel();
  cubicleKnock?.dispose();cubicleKnock=null;
  const origin=indoors()?streetPosition:player;
  const signs={estate:'CAFE',fries:'CAFE',wines:'CAFE',cafe:'CAFE','blue-note':'BLUE NOTE',pub:'NEON PUB',lavatory:'NEON PUB',cubicle:'NEON PUB',hotel:'HOTEL',stairs:'HOTEL',storage:'HOTEL',corridor:'HOTEL',arcade:'ARCADE',bookshop:'MIDNITE BOOKS'};
  const shopName=id==='estate'?'HOMES 4 ALL':id.toUpperCase();
  let venue;
  if(signs[id]){
    await city.update(origin.x,origin.z);
    venue=[...city.chunks.values()].flatMap(c=>c.buildings).filter(b=>b.sign===signs[id]&&(b.sign!=='CAFE'||[false,true].some(flank=>frontageVenue(b,flank)===shopName))).sort((a,b)=>Math.hypot(a.x-origin.x,a.z-origin.z)-Math.hypot(b.x-origin.x,b.z-origin.z))[0];
    if(!venue)throw new Error('No matching venue nearby. Explore more streets and try again.');
  }
  if(insideFries){currentVenue.friesShop.leave(player);moneyDisplay.textContent=wallet.balance;}
  if(playerSeat?.bookshopChair)bookshopLife.stand(playerSeat.bookshopChair,inventory);
  exitVenueDialogue();
  playerSeat=null;windowView=null;eye=1.65;delete player.riverWalk;delete player.pubDrink;delete player.estateWater;
  delete player.hallHeight;insideEstate=insideResidential=insideFries=insideWineShop=insideCafe=insideBlueNote=insideBookshop=insideArcade=insideHotel=insidePub=insideLavatory=false;insideCubicle=null;hotelStorage=hotelCorridor=false;hotelStairs=null;
  lobbyMusic.choose(null);pubMusic.choose(null);bookshopMusic.choose(null);blueNoteMusic.choose(null);winesMusic.choose(null);cafeMusic.choose(null);friesMusic.choose(null);
  if(venue){
    const flank=venue.sign==='CAFE'&&frontageVenue(venue,true)===shopName;
    const wall=venue.sign==='CAFE'?frontageEntrance(venue,flank):entranceWall(venue);
    Object.assign(player,{x:wall.x+wall.nx,z:wall.z+wall.nz,angle:Math.atan2(-wall.nx,-wall.nz)});
    enterVenue(venue,flank);
    if(['stairs','storage','corridor'].includes(id)){
      hotelStairs=createHotelStairwell();Object.assign(player,HOTEL_STAIRWELL.spawn);
      if(id==='storage'){hotelStairs.floor=2;hotelStorage=true;Object.assign(player,HOTEL_STORAGE.spawn);}
      if(id==='corridor'){hotelCorridor=true;Object.assign(player,HOTEL_CORRIDOR.spawn);}
    }
    if(['lavatory','cubicle'].includes(id)){
      insidePub=false;insideLavatory=true;lavatoryOccupied=rollOccupancy();lavatoryLife=new LavatoryLife();lavatoryTaps=LAVATORY.sinks.map(()=>false);Object.assign(player,LAVATORY.spawn);
      if(id==='cubicle'){insideLavatory=false;insideCubicle=LAVATORY.cubicles[0];lavatoryOccupied[0]=false;Object.assign(player,CUBICLE.spawn);}
    }
  }else{
    Object.assign(player,id==='initial'?START:id==='river'?DEBUG_RIVERSIDE_SPAWN:park);
    await city.update(player.x,player.z);
  }
  notice=shake=steps=0;painted=false;
}
const chunkViewStats={missingInView:0,drawnLate:0,previousMisses:new Set(),currentMisses:new Set()};
let streetChunkEntries=0,missingStreetChunkEntries=0;
const debugMenu=DEBUG_MODE?createDebugMenu({
  resetChunkStats(){
    streetChunkEntries=0;
    missingStreetChunkEntries=0;
    chunkViewStats.missingInView=0;
    chunkViewStats.drawnLate=0;
    chunkViewStats.previousMisses.clear();
  },
  chunkStats:()=>({entries:streetChunkEntries,missing:missingStreetChunkEntries,missingInView:chunkViewStats.missingInView,drawnLate:chunkViewStats.drawnLate}),
  canOpen:()=>running&&!ping&&!cabinetSession&&!banshee&&!pubMenu.open&&!inventoryBox.open&&!staffTalk,
  pause:()=>{running=false;keys.clear();shiftKeys.clear();coverPressed=startSpaceHeld=false;arcadeAmbience.mute();parkBirds.mute();tapWater.mute();muteBackgroundMusic();document.querySelector('#pace').hidden=true;},
  resume:()=>{running=true;last=performance.now();canvas.focus();},
  nearestPark:()=>{
    const origin=indoors()?streetPosition:player;
    const parks=[...city.parkBlocks].map(key=>key.split(',').map(Number));
    parks.sort((a,b)=>Math.hypot(a[0]*64+32-origin.x,a[1]*64+32-origin.z)-Math.hypot(b[0]*64+32-origin.x,b[1]*64+32-origin.z));
    const [x,z]=parks[0];const chunk=city.chunks.get(`${x},${z}`);
    const path=chunk?.park?.path;
    return path?{...path[0],angle:Math.atan2(path[1].x-path[0].x,path[1].z-path[0].z)}:{x:x*64+12,z:z*64+32,angle:Math.PI/2};
  },travel:selectDebugDestination,wallet,inventory,register,updateMoney:()=>{moneyDisplay.textContent=wallet.balance;}
}):null;
// The header button shows what it will do: pause while playing, play otherwise.
const pauseButton=document.querySelector('#pause');
const pauseIcon=pauseButton.querySelector('path');
function syncPauseButton(){
  pauseIcon.setAttribute('d',running?'M5 3h5v18H5z M14 3h5v18h-5z':'M6 3v18l15-9z');
  pauseButton.title=running?'Pause':'Play';
  pauseButton.setAttribute('aria-label',pauseButton.title+' game');
}
function pause(){if(banshee||pubMenu.open||inventoryBox.open||staffTalk)return;cubicleKnock?.stopAudio();startSpaceHeld=false;running=false;ping?.syncInput?.(canvas,false);arcadeAmbience.mute();parkBirds.mute();tapWater.mute();muteBackgroundMusic();keys.clear();shiftKeys.clear();coverPressed=false;document.querySelector('#pace').hidden=true;overlay.hidden=false;start.innerHTML='BACK TO THE NIGHT <span>→</span>';document.querySelector('#description').textContent='The night can wait.';syncPauseButton();start.focus();}
function play(){if(start.disabled||debugMenu?.open)return;if(pubMenu.open||inventoryBox.open||staffTalk)return;enableSound();running=true;started=true;overlay.hidden=true;document.querySelector('#game').classList.remove('first-load');syncPauseButton();keys.clear();shiftKeys.clear();coverPressed=false;canvas.focus();last=performance.now();}
start.addEventListener('click',play);pauseButton.addEventListener('click',()=>running?pause():play());syncPauseButton();
const optionsButton=document.querySelector('#options-button');
const optionsDialog=document.querySelector('#options');
const themeSelect=document.querySelector('#theme');
function playOptionsBeep(action){
  try{
    const context=resumeAudio();
    if(!context)return;
    const tone=context.createOscillator(),gain=context.createGain();
    const now=context.currentTime,end=now+(action==='change'?.045:.095);
    tone.type='square';
    tone.frequency.value=action==='cancel'?330:660;
    if(action==='apply')tone.frequency.setValueAtTime(880,now+.045);
    if(action==='cancel')tone.frequency.setValueAtTime(262,now+.045);
    gain.gain.setValueAtTime(0,now);
    gain.gain.linearRampToValueAtTime(.025,now+.004);
    gain.gain.exponentialRampToValueAtTime(.0001,end);
    tone.connect(gain);gain.connect(fxOutput(context));
    tone.onended=()=>{tone.disconnect();gain.disconnect();};
    tone.start(now);tone.stop(end);
  }catch{/* The settings also work without audio support. */}
}
const audioControls=['music','fx'].map(name=>{
  const toggle=document.getElementById(name);
  const slider=document.getElementById(name+'-volume');
  const control=slider.closest('.volume-control');
  const [decrease,increase]=control.querySelectorAll('button');
  const ticks=control.querySelector('.volume-ticks');
  for(let level=0;level<=Number(slider.max);level++)ticks.append(document.createElement('span'));
  function updateScale(){
    slider.style.setProperty('--volume',slider.valueAsNumber*10+'%');
    decrease.disabled=slider.disabled||slider.value===slider.min;
    increase.disabled=slider.disabled||slider.value===slider.max;
  }
  function setEnabled(enabled){
    toggle.setAttribute('aria-pressed',String(enabled));
    toggle.textContent=enabled?'On':'Off';
    slider.disabled=!enabled;
    updateScale();
  }
  function changeVolume(){
    updateScale();
    setAudioSettings(name,!slider.disabled,slider.valueAsNumber*10);
    playOptionsBeep('change');
  }
  decrease.addEventListener('click',()=>{slider.stepDown();changeVolume();});
  increase.addEventListener('click',()=>{slider.stepUp();changeVolume();});
  function handleVolumeKey(event){
    if(slider.disabled||event.target===slider)return;
    if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return;
    event.preventDefault();
    slider.focus();
    if(event.key==='ArrowLeft')decrease.click();
    else increase.click();
  }
  control.addEventListener('keydown',handleVolumeKey);
  toggle.addEventListener('keydown',handleVolumeKey);
  toggle.addEventListener('click',()=>{
    setEnabled(slider.disabled);
    setAudioSettings(name,!slider.disabled,audioVolume(name));
    playOptionsBeep('change');
  });
  slider.addEventListener('input',changeVolume);
  return {name,slider,setEnabled};
});
const optionsTabs=Array.from(optionsDialog.querySelectorAll('[role=tab]'));
function selectOptionsTab(selected){
  for(const tab of optionsTabs){
    const active=tab===selected;
    tab.setAttribute('aria-selected',String(active));
    tab.tabIndex=active?0:-1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden=!active;
  }
}
for(const tab of optionsTabs){
  tab.addEventListener('click',()=>selectOptionsTab(tab));
  tab.addEventListener('keydown',event=>{
    const index=optionsTabs.indexOf(tab),count=optionsTabs.length;
    const next={ArrowRight:(index+1)%count,ArrowLeft:(index+count-1)%count,Home:0,End:count-1}[event.key];
    if(next===undefined)return;
    event.preventDefault();
    selectOptionsTab(optionsTabs[next]);
    optionsTabs[next].focus();
  });
}
function applyTheme(){
  const activeTheme=ping?null:themeSelect.value;
  document.querySelector('.scanlines').classList.toggle('crt',activeTheme==='CRT');
  document.documentElement.classList.toggle('fog-theme',activeTheme==='Fog');
  document.documentElement.classList.toggle('green-theme',activeTheme==='Green');
}
try{
  const storedTheme=localStorage.getItem('neon-city-theme');
  if(Array.from(themeSelect.options).some(option=>option.value===storedTheme)) themeSelect.value=storedTheme;
}catch{/* Storage may be unavailable. */}
let savedTheme=themeSelect.value;
applyTheme();
themeSelect.addEventListener('change',()=>{applyTheme();playOptionsBeep('change');});
let originalAudio=[];
optionsDialog.querySelector('form').addEventListener('submit',event=>{
  const action=event.submitter?.value;
  if(action==='apply'||action==='cancel')playOptionsBeep(action);
  if(action!=='apply')return;
  originalAudio=[];
  savedTheme=themeSelect.value;
  for(const {name} of audioControls)saveAudioSettings(name);
  try{localStorage.setItem('neon-city-theme',savedTheme);}catch{/* Keep the selection for this session. */}
});
function openOptions(){
  keys.clear();
  shiftKeys.clear();
  coverPressed=false;
  originalAudio=audioControls.map(({name})=>({name,enabled:audioEnabled(name),volume:audioVolume(name)}));
  selectOptionsTab(optionsTabs[0]);
  for(const {name,slider,setEnabled} of audioControls){
    slider.value=Math.round(audioVolume(name)/10);
    setEnabled(audioEnabled(name));
  }
  optionsDialog.showModal();
  optionsTabs[0].focus();
}
optionsButton.addEventListener('click',openOptions);
// Handle Space before focused controls can activate or consume it.
window.addEventListener('keydown',e=>{
  if(e.code!=='Space'&&e.key!==' ')return;
  if(optionsDialog.open)return;
  if(debugMenu?.open||(running&&!startSpaceHeld))return;
  e.preventDefault();
  e.stopImmediatePropagation();
  if(e.repeat||running)return;
  startSpaceHeld=true;
  if(start.disabled)startWhenReady=true;
  else play();
},{capture:true});
optionsDialog.addEventListener('keydown',event=>{
  event.stopPropagation();
  if(event.target.matches('.options-actions button')&&['ArrowLeft','ArrowRight'].includes(event.key)){
    event.preventDefault();
    const buttons=event.target.parentElement.querySelectorAll('button');
    (event.target===buttons[0]?buttons[1]:buttons[0]).focus();
    return;
  }
  if(event.target.matches('input[type=range]')&&['Home','End','PageUp','PageDown'].includes(event.key)){
    event.preventDefault();
    return;
  }
  if(event.key!=='ArrowUp'&&event.key!=='ArrowDown')return;
  event.preventDefault();
  const controls=Array.from(optionsDialog.querySelectorAll('button,select,input'))
    .filter(control=>!control.disabled&&control.tabIndex>=0&&!control.closest('[hidden]'));
  const index=controls.indexOf(document.activeElement);
  const direction=event.key==='ArrowDown'?1:-1;
  controls[(index+direction+controls.length)%controls.length].focus();
});
optionsButton.addEventListener('keydown',e=>{
  if(e.key==='Enter'||e.key===' ')e.stopPropagation();
});
optionsDialog.addEventListener('close',()=>{
  for(const {name,enabled,volume} of originalAudio)setAudioSettings(name,enabled,volume);
  originalAudio=[];
  themeSelect.value=savedTheme;
  applyTheme();
  if(running)canvas.focus();
});
let hotelEventPresses=0,hotelEventKey=null;
const valid=new Set(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d','Shift','Escape',' ']);
window.addEventListener('keydown',e=>{if(debugMenu?.open||e.target?.closest?.('input,textarea,select,[contenteditable]'))return;if(debugMenu?.handleKey(e))return;if(banshee){e.preventDefault();return;}const k=e.code==='Space'||e.key==='Enter'?' ':e.key.length===1?e.key.toLowerCase():e.key;
if(running&&threeRenderer?.residentialHall?.lift.zoomed){
  e.preventDefault();
  if(!e.repeat)threeRenderer.residentialHall.lift.key(e.key);
  return;
}
if(k==='o'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!document.querySelector('dialog[open]')){
  e.preventDefault();
  if(!e.repeat)openOptions();
  return;
}
if(running&&insideHotel&&!pubMenu.open&&!inventoryBox.open&&!staffTalk&&!windowView&&['h','x'].includes(k)&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
  e.preventDefault();
  if(!e.repeat){
    if(hotelEventKey!==k){hotelEventKey=k;hotelEventPresses=0;}
    if(++hotelEventPresses===3){
      hotelEventPresses=0;
      hotelLife.skipEvent(player,hotelGuestScene(),hotelStairs&&!hotelCorridor?stairwellHeight(player,hotelStairs):hotelFloorHeight(player.x,player.z));
    }
  }
  return;
}
hotelEventPresses=0;hotelEventKey=null;
if(pubMenu.open){
  if(k===' '&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey){
    e.preventDefault();
    if(!e.repeat)togglePubMenu();
  }
  return;
}
if(ping){
  if(ping.kind==='byker'&&ping.intro&&running){
    ping.skipIntro();keys.clear();
    if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&!['F5','F12','Tab'].includes(k))e.preventDefault();
    return;
  }
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(ping.kind==='kong'&&k==='x'){
    e.preventDefault();
    if(running&&!ping.over&&!e.repeat)ping.pressLevelSkip();
    return;
  }
  if(ping.kind==='ghost'){
    if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','s','a','d',' ','Escape'].includes(k))return;
    e.preventDefault();
    if(k==='Escape'||ping.over&&k===' '&&!e.repeat){closeCabinet();startSpaceHeld=k===' ';canvas.focus();}
    else if(running&&!e.repeat)ping.keyDown(k);
    return;
  }
  if(ping.kind==='punch'){
    if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','s','a','d','z','x',' ','Escape'].includes(k))return;
    e.preventDefault();
    if(k==='Escape'||ping.over&&k===' '&&!e.repeat){closeCabinet();startSpaceHeld=k===' ';canvas.focus();}
    else if(running){if(!e.repeat)ping.keyDown(k);keys.add(k);}
    return;
  }
  if(ping.kind==='pinball'&&(k==='a'||k==='d')){e.preventDefault();if(running&&!e.repeat)ping.nudge(k==='a'?-1:1);return;}
  if(ping.kind==='pinball'&&ping.over&&k==='Enter'){e.preventDefault();closeCabinet();canvas.focus();return;}
  const controls=ping.kind?['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','s','a','d',' ','Escape']:['ArrowUp','ArrowDown','w','s',' ','Escape'];
  if(!controls.includes(k)&&!(ping.crossed&&k.length===1))return;
  e.preventDefault();
  if(ping.crossed){if(!e.repeat&&running){ping.continueCrossing();keys.clear();}return;}
  if(ping.won&&k!=='Escape')return;
  if(k==='Escape'||ping.over&&k===' '&&!e.repeat){closeCabinet();startSpaceHeld=k===' ';canvas.focus();}
  else if(!ping.loading&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','s','a','d',' '].includes(k))keys.add(k);
  return;
}
if(inventoryBox.open){
  // Only consume inventory controls; leave browser shortcuts and focus keys alone.
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','i','Escape',' '].includes(k))return;
  e.preventDefault();
  if(inventoryMessage.open){
    if(k==='i'){if(!e.repeat)toggleInventory();}
    else if([' ','Escape'].includes(k)&&!e.repeat)closeInventoryMessage();
  }else if(inventoryDetail.open){
    if(k==='Escape'){if(!e.repeat)closeInventoryItem();}
    else if(k==='i'){if(!e.repeat)toggleInventory();}
    else if(k===' '&&!e.repeat){
      const focused=document.activeElement;
      useInventoryAction(focused?.dataset?.action??inventoryItemActions()[itemAction]);
    }else{
      const step={ArrowUp:-1,ArrowLeft:-1,ArrowDown:1,ArrowRight:1}[k];
      if(step){
        const actions=inventoryItemActions();
        itemAction=(itemAction+step+actions.length)%actions.length;
        showItemActions();
        document.querySelector('#inventory-actions').querySelector(`[data-action="${inventoryItemActions()[itemAction]}"]`)?.focus();
      }
    }
  }else if(k==='i'||k==='Escape'){if(!e.repeat)toggleInventory();}
  else if(k===' '){if(!e.repeat)openInventoryItem();}
  else{const step={ArrowUp:-1,ArrowLeft:-1,ArrowDown:1,ArrowRight:1}[k];if(step){inventory.move(step);showInventory();}}
  return;
}
if(windowView&&running&&k!=='Escape'){
  e.preventDefault();
  if(k===' '&&!e.repeat){Object.assign(player,windowView.standing);windowView=null;keys.clear();shiftKeys.clear();startSpaceHeld=true;}
  else if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(k))keys.add(k);
  return;
}
if(k==='i'&&running&&!staffTalk){e.preventDefault();if(!e.repeat)toggleInventory();return;}
if(staffTalk){
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  const choice=/^[1-9]$/.test(k)&&!staffTalk.line&&Number(k)<=staffTalk.script.length;
  if(!['Escape',' ','ArrowUp','ArrowDown','w','s'].includes(k)&&!choice)return;
  e.preventDefault();
  if(e.repeat)return;
  if(k==='Escape'){finishStaffTalk();showStaffTalk();}
  else if(k===' '){answerStaff();startSpaceHeld=!staffTalk;}
  else if(/^[1-9]$/.test(k)&&!staffTalk.line&&k<=staffTalk.script.length)answerStaff(Number(k)-1);
  else{const step={ArrowUp:-1,w:-1,ArrowDown:1,s:1}[k];if(step){staffTalk.move(step);showStaffTalk();}}
  return;
}if(!valid.has(k)&&!(insideEstate&&(k==='PageUp'||k==='PageDown')))return;if(k==='Escape'){if(running)pause();return;}
if(k===' '&&!running){
  e.preventDefault();
  if(!e.repeat){play();startSpaceHeld=true;}
  return;
}
if(k===' '&&startSpaceHeld){e.preventDefault();return;}
if(running){
  e.preventDefault();
  handleWorldInput(k,e);
}});
function interactTouchGround(){
  const pickedUp=takeDroppedItem(player,city.chunks.values(),inventory,itemRoom(),itemGround(),true);
  if(pickedUp){bookshopLife?.resetBookInteraction();notice=2.5;noticeText=pickedUp;return;}
  const note=!indoors()?wallet.note:insideHotel&&hotelStairs&&!hotelCorridor&&hotelStairs.floor===1&&hotelStairs.flight===null?stairwellNote(currentHotel):null;
  const cash=note&&wallet.takeNote(player,note,true);
  if(cash){moneyDisplay.textContent=wallet.balance;notice=2.5;noticeText=cash;return;}
  if(!indoors()){coverPressed=true;enableSound();}
}
function handleWorldInput(k,e){
  if(insideCafe&&cafeService.encounter==='heart')return;
  if(e.key==='Enter'&&!e.repeat&&!foregroundTalk?.isPresent()&&startBenchDialogue())return;
  if(k===' '&&!e.repeat&&!playerSeat&&!indoors()){
    for(const chunk of city.chunks.values()){
      const van=riverIceCreamVan(chunk),reply=van&&interactIceCreamVan(player,van,companionIn('street'));
      if(reply?.vendorTalk){
        const companion=activeCompanion?.state==='following'?activeCompanion:null;
        talkToStaff(iceCreamVendorTalk(wallet,player,companion),'Talk to the ice cream vendor',{},null);
        return;
      }
      if(reply!==null){if(reply?.cabVan){useSeat(reply);return;}if(reply){notice=2.5;noticeText=reply;}return;}
    }
  }
  if(k===' '&&!e.repeat&&!foregroundTalk?.isPresent()&&talkToStandingCompanion(e.key!=='Enter'))return;
  const conversation=e.key==='Enter'&&passiveConversation();
  if(conversation?.lines?.length&&!conversation.ready){
    if(!e.repeat){
      const line=conversation.advance();
      if(startFollowup())return;
      if(line&&conversation!==foregroundTalk?.conversation){notice=2.5;noticeText=line;document.querySelector('#message').textContent=line;}
    }
    return;
  }
  if(k===' '&&!e.repeat&&playerSeat){interactWhileSeated();return;}
  if(k===' '&&!e.repeat&&!indoors()){
    const line=walkerTalk.interact(player,city.pedestrians(time));
    if(startFollowup())return;
    if(line){notice=2.5;noticeText=line;document.querySelector('#message').textContent=line;return;}
  }
  if(k===' '&&!e.repeat&&insideHotel&&talkToHotelGuest())return;
  if(k===' '&&!e.repeat&&insideHotel&&hotelCorridor){
    const pickedUp=takeDroppedItem(player,city.chunks.values(),inventory,itemRoom(),itemGround());
    if(pickedUp){bookshopLife?.resetBookInteraction();notice=2.5;noticeText=pickedUp;return;}
    if(useDoor())return;
    if(interactCorridorWindow(player,corridorWindowState(currentHotel,hotelStairs.floor))){notice=0;return;}
    const reply=corridorReply(player,hotelStairs.floor,hotelLife.walker?.type===7?{}:currentHotel);
    if(reply){notice=2.5;noticeText=reply;document.querySelector('#message').textContent=reply;}
    return;
  }
  if(k===' '&&!e.repeat&&insideHotel&&hotelStorage){
    const pickedUp=takeDroppedItem(player,city.chunks.values(),inventory,itemRoom(),itemGround());
    if(pickedUp){bookshopLife?.resetBookInteraction();notice=2.5;noticeText=pickedUp;return;}
    if(useDoor())return;
    const reply=interactStorage(player,currentHotel,inventory);
    if(reply){notice=2.5;noticeText=reply;document.querySelector('#message').textContent=reply;}
    return;
  }
  if(k===' '&&!e.repeat&&insideHotel&&hotelStairs){
    const pickedUp=takeDroppedItem(player,city.chunks.values(),inventory,itemRoom(),itemGround());
    if(pickedUp){bookshopLife?.resetBookInteraction();notice=2.5;noticeText=pickedUp;return;}
    if(hotelStairs.floor===1&&hotelStairs.flight===null){
      const cash=wallet.takeNote(player,stairwellNote(currentHotel));
      if(cash){moneyDisplay.textContent=wallet.balance;notice=2.5;noticeText=cash;return;}
    }
    if(useDoor())return;
    const plantReply=stairwellPlantReply(player,hotelStairs);
    if(plantReply){
      notice=2.5;noticeText=plantReply;
      if(hotelStairs.floor===2&&!register.HOTEL_PLANT_POUND_FOUND){
        wallet.pence+=100;
        register.HOTEL_PLANT_POUND_FOUND=true;
        moneyDisplay.textContent=wallet.balance;
        noticeText='I FOUND £1!';
      }
      return;
    }
    const lightReply=interactStairwellLight(player,hotelStairs);
    if(lightReply){notice=4.5;noticeText=lightReply;document.querySelector('#message').textContent=lightReply;}
    return;
  }
  if(k===' '&&!e.repeat&&insideCubicle&&lavatoryLife?.cubicleBlackout){useDoor();return;}
  if(k===' '&&!e.repeat){const pickedUp=takeDroppedItem(player,city.chunks.values(),inventory,itemRoom(),itemGround());if(pickedUp){bookshopLife?.resetBookInteraction();notice=2.5;noticeText=pickedUp;return;}if(insideArcade){const machine=facingArcadeGame(player);if(machine){if(machine!==cabinetClaim?.machine&&arcadeLife?.occupied(machine)){notice=2.5;noticeText='SOMEONE IS ALREADY PLAYING THIS CABINET.';return;}const reply=tryArcadeGame(machine,inventory,false);if(reply==='PINBALL'||reply==='BYKER'||reply==='GHOST'||reply==='PUNCH'||reply==='PING'||reply==='GROG'||reply==='KONGY KONG'||reply==='AMIGOS'||reply==='METEORS'||reply==='BRICKS'||reply==='SUPER'){playCabinet(reply,machine);}else{notice=3.5;noticeText=reply;}return;}}
    if(!indoors()&&!player.riverWalk){
      const machine=facingNearest(player,Array.from(city.chunks.values()).flatMap(chunk=>chunk.newspaperMachines));
      if(machine){
        noticeText=buyNewspaper(machine.paper,inventory,wallet);notice=2.5;
        moneyDisplay.textContent=wallet.balance;
        return;
      }
    }
    if(insideResidential){
      if(useDoor())return;
      const hall=threeRenderer?.residentialHall;
      if(hall?.lift.interact(player)){keys.clear();shiftKeys.clear();return;}
      const reply=hall?.interactionReply(player);
      if(reply){notice=3.5;noticeText=reply;}
      return;
    }
    if(insideFries){
      if(useDoor())return;
      const target=currentVenue.friesShop.clerkTarget(player);
      if(target==='fries-clerk')talkToVenueCharacter(target,()=>insideFries&&currentVenue.friesShop.clerkTarget(player)===target,null);
      else if(target){notice=2.5;noticeText=target;}
      return;
    }
    if(insideEstate){
      const target=currentEstateTarget();
      const fixture=target?.type;
      if(useEstateWaterFixture(fixture))return;
      if((!fixture||fixture==='staff')&&estateEmployeeAcrossDesk(player,currentVenue)){
        notice=2.5;noticeText='PLEASE, HAVE A SEAT.';return;
      }
      const reply=fixture==='computer'?'DO NOT TOUCH IT, PLEASE.':fixture==='staff'?interactWithEstateStaff(player,target.chair):null;
      if(reply){notice=2.5;noticeText=reply;}
      else if(fixture==='back-door'){notice=2.5;noticeText="IT'S CLOSED.";}
      else if(fixture==='chair')useSeat();
      else if(fixture==='exit')useDoor();
      return;
    }
    if(insideWineShop){
      const target=threeRenderer?.wineShopSpatial?.target(player);
      if(target==='exit'){useDoor();return;}
      if(target==='wine-clerk'){
        talkToVenueCharacter('wine-clerk',()=>insideWineShop&&threeRenderer?.wineShopSpatial?.target(player)==='wine-clerk',null);
        return;
      }
      const reply=target==='shelf'?randomReply(wineShelfReplies):target==='clerk'?CLERK_SIDE_REPLY:target==='till'?TILL_REPLY:target==='desk'?'DO NOT TOUCH, PLEASE.':null;
      if(reply){notice=2.5;noticeText=reply;}
      return;
    }
    if(insideCafe&&!playerSeat){
      if(cafeService.turnSign(player))return;
      const encounterReply=cafeService.interact(player);
      if(encounterReply){
        if(typeof encounterReply==='string'){notice=4.5;noticeText=encounterReply;}
        return;
      }
      if(toggleCafeLight(player,currentVenue))return;
      if(facingCafeSink(player)){
        enableSound();currentVenue.toiletTapOn=!currentVenue.toiletTapOn;return;
      }
      if(toggleCafeBathDoor(player,currentVenue,activeCompanion))return;
      const reply=cafeOfficeReply(player,currentVenue)??takeCafeTissue(player,inventory);
      if(reply){notice=2.5;noticeText=reply;return;}
    }
    if(useSeat()){bookshopLife?.resetBookInteraction();return;}if(useDoor()){bookshopLife?.resetBookInteraction();return;}if(insideCafe){
    const reply=cafeReply(player,cafeService.bartender);
    if(reply){notice=2.5;noticeText=reply;}
    return;
  }if(insideBlueNote){
    const reply=blueNoteReply(player);
    if(reply==='PURR PURR'&&audioContext?.state!=='running')enableSound();
    if(reply){notice=2.5;noticeText=reply;}
    return;
  }if(insideBookshop){const target=bookshopSpatial()?bookshopTarget():undefined;const reply=bookshopLife.interact(player,inventory,target)??(target===undefined?bookshopReply(player,bookshopLife):target?.type==='reply'?target.data:null);if(reply){notice=4;noticeText=reply;}else if(bookshopLife.atDesk&&(target===undefined?facingBookseller(player):target?.type==='seller'))talkToStaff(booksellerTalk(bookshopLife.backpack),'Talk to the bookseller',bookshopLife.booksellerGifts(inventory));return;}if(insideArcade){const reply=arcadeReply(player);if(reply){notice=2.5;noticeText=reply;}else if(canTalkToArcadeAttendant())talkToVenueCharacter('attendant',canTalkToArcadeAttendant,null);return;}if(insideHotel){
    const target=hotelDeskTarget(player,currentHotel);
    if(target==='lamp'){
      const complaint=switchHotelLamp(currentHotel,inventory);
      if(complaint){notice=2.5;noticeText=complaint;}
    }else if(target==='bell'){
      playDeskBell(audioContext);notice=2.5;noticeText=BELL_ANSWER;
    }else if(target==='receptionist'){
      talkToVenueCharacter('receptionist',canTalkToHotelReceptionist);
    }else{
      const reply=hotelReply(player,target);
      if(reply){notice=2.5;noticeText=reply;}
    }
    return;
  }if(insideLavatory){
      const target=washroomTarget();
      if(target?.type==='cubicle'&&lavatoryOccupied[LAVATORY.cubicles.indexOf(target.data)]!==false){notice=2.5;noticeText=randomReply(CUBICLE_REPLIES);}
      else if(target?.type==='sink'){enableSound();lavatoryTaps[target.data]=!lavatoryTaps[target.data];lavatoryLife.triggerMirrorChild(register);}
      return;
    }if(insideCubicle){
      if(insideCubicle===blueNoteToiletDoor&&washroomTarget()?.type==='sink'){
        enableSound();currentVenue.toiletTapOn=!currentVenue.toiletTapOn;
      }
      return;
    }if(insidePub){if(pubSpatial()){
      const target=pubTarget();
      if(target?.type==='bartender'){
        if(behindClerkDesk(player,PUB.bar))bartenderBehindBarReply();
        else talkToBartender();
      }else{
        const reply=target?.type==='staff'?"IT'S LOCKED...":target?.type==='beer'?BAR_BEER_REPLY:target?.type==='bottles'?BOTTLES_REPLY:target?.type==='tap'?(player.z<PUB.bar.z?"I CAN'T REACH IT.":"HEY! YOU CAN'T SERVE YOURSELF!"):null;
        if(reply){notice=2.5;noticeText=reply;}
      }return;
    }const tapReply=pubTapReply(player);if(facingStaffDoor(player)){notice=2.5;noticeText="IT'S LOCKED...";}else if(facingCounterObject(player,currentVenue.barBeer??PUB.barBeer)){notice=2.5;noticeText=BAR_BEER_REPLY;}else if(tapReply){notice=2.5;noticeText=tapReply;}else if(facingBartender(player))bartenderBehindBarReply();else if(facingBartenderAcrossBar(player))talkToBartender();else if(facingBottles(player)){notice=2.5;noticeText=BOTTLES_REPLY;}return;}if(nearPubMenu()){togglePubMenu();return;}const cash=wallet.takeNote(player);if(cash){moneyDisplay.textContent=wallet.balance;notice=2.5;noticeText=cash;return;}const bush=bushReply(player,city.chunks.values(),inventory);if(bush){notice=6;noticeText=bush;return;}const reply=takeOutdoorItem(player,city.chunks.values(),inventory)??treeReply(player,city.chunks.values())??signReply(player,city.chunks.values());if(reply){notice=2.5;noticeText=reply;return;}coverPressed=true;enableSound();}
  if(!e.touch){keys.add(k);syncShift(e);}
}
function syncShift(e){
  if(e.key==='Shift'){if(e.type==='keydown')shiftKeys.add(e.code);else shiftKeys.delete(e.code);}
  if(e.shiftKey||shiftKeys.size)keys.add('Shift');else keys.delete('Shift');
}
window.addEventListener('keyup',e=>{if(e.code==='Space'||e.key===' '||e.key==='Enter')startSpaceHeld=false;keys.delete(e.code==='Space'||e.key==='Enter'?' ':e.key.length===1?e.key.toLowerCase():e.key);if(running&&!pubMenu.open&&!inventoryBox.open&&!banshee&&!staffTalk)syncShift(e);});
function muteBackgroundMusic(){lobbyMusic.mute();pubMusic.mute();bookshopMusic.mute();blueNoteMusic.mute();winesMusic.mute();cafeMusic.mute();friesMusic.mute();}
window.addEventListener('blur',()=>{browserFocused=false;muteBackgroundMusic();if(running)pause();});
window.addEventListener('focus',()=>{browserFocused=true;});
document.addEventListener('visibilitychange',()=>{if(document.hidden){muteBackgroundMusic();if(running)pause();}});
// Capture taps across the whole screen before movement buttons handle them.
window.addEventListener('pointerdown',e=>{
  const lift=threeRenderer?.residentialHall?.lift;
  if(running&&lift?.zoomed){
    e.preventDefault();e.stopImmediatePropagation();
    const rect=canvas.getBoundingClientRect();
    lift.pointer((e.clientX-rect.left)*2/rect.width-1,1-(e.clientY-rect.top)*2/rect.height);
    return;
  }
  if(running&&ping?.kind==='byker'&&ping.intro){e.preventDefault();e.stopImmediatePropagation();ping.skipIntro();keys.clear();return;}
  if(!running||ping?.kind!=='frog')return;
  e.preventDefault();e.stopImmediatePropagation();
  keys.clear();
  if(ping.over)closeCabinet();else ping.tap();
},{capture:true,passive:false});
for(const button of document.querySelectorAll('[data-key]')){
  button.addEventListener('pointerdown',e=>{if(!running||pubMenu.open||inventoryBox.open||banshee||staffTalk)return;e.preventDefault();button.setPointerCapture(e.pointerId);if(ping?.crossed){ping.continueCrossing();keys.clear();return;}keys.add(button.dataset.key);});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(event,()=>keys.delete(button.dataset.key));
}
function currentEstateTarget(){
  if(Math.abs(estatePitch)>.01){
    const aimed=threeRenderer?.estateTarget();
    if(aimed&&(aimed.type!=='chair'||aimed.chair!==playerSeat?.estateChair))return aimed;
  }
  return nearbyEstateTarget(player,currentVenue,playerSeat?.estateChair);
}
function tiltEstateView(delta){estatePitch=Math.max(-1.45,Math.min(1.45,estatePitch+delta));}
const touchControls=installSeatedTouch(canvas,{
  getSeat:()=>playerSeat,
  canUse:()=>running&&!threeRenderer?.residentialHall?.lift.zoomed&&!windowView&&!ping&&!pubMenu.open&&!inventoryBox.open&&!banshee&&!staffTalk&&!debugMenu?.open,
  look:(yaw,pitch)=>{
    if(insideEstate)tiltEstateView(pitch);
    if(!playerSeat||playerSeat.estateChair){player.angle+=yaw;return;}
    lookFromSeat(playerSeat,yaw,pitch);
  },
  stand:(x,y)=>{if(!playerSeat?.cabVan)interactWhileSeated(x,y);},
  tap:ground=>{
    if(ground){interactTouchGround();return;}
    handleWorldInput(' ',{key:' ',repeat:false,touch:true});
  }
});
function amigosPointer(e,type){
  if(!running||ping?.kind!=='amigos')return false;
  e.preventDefault();
  const r=canvas.getBoundingClientRect();
  if(type==='down'){if(ping.over){closeCabinet();return true;}canvas.setPointerCapture(e.pointerId);}
  ping.pointer(type,(e.clientX-r.left)*640/r.width,(e.clientY-r.top)*360/r.height);
  if(ping.exitRequested)closeCabinet();
  return true;
}
function cabinetPointer(e,type){
  if(!running||!['punch','ghost','pinball'].includes(ping?.kind))return;
  e.preventDefault();
  if(type==='down'){
    if(ping.over){closeCabinet();return;}
    canvas.setPointerCapture(e.pointerId);
  }
  const r=canvas.getBoundingClientRect();
  ping.pointer(type,(e.clientX-r.left)*640/r.width,(e.clientY-r.top)*360/r.height,e.pointerId);
}
for(const [event,type] of [['pointerdown','down'],['pointerup','up'],['pointercancel','cancel']])canvas.addEventListener(event,e=>cabinetPointer(e,type));
canvas.addEventListener('pointermove',e=>amigosPointer(e,'move'));
canvas.addEventListener('pointercancel',e=>amigosPointer(e,'cancel'));
canvas.addEventListener('pointerup',e=>amigosPointer(e,'up'));
canvas.addEventListener('contextmenu',e=>{if(ping?.kind==='amigos'){e.preventDefault();ping.menu=!ping.menu;}});
canvas.addEventListener('pointerdown',e=>{if(amigosPointer(e,'down'))return;if(!running)return;if(ping?.crossed){ping.continueCrossing();keys.clear();}else if(ping?.kind==='kong')keys.add(' ');});
for(const event of ['pointerup','pointercancel','pointerleave'])canvas.addEventListener(event,()=>keys.delete(' '));
function tick(now){
  honkingCars.length=0;
  if(city.failure&&running){
    pause();
    document.querySelector('#description').textContent=city.failure.message;
    start.disabled=true;
  }
  const touchWalking=touchControls.update();
  startPhase('neon:simulation');
  // Camera input follows elapsed time through ordinary slow frames. Bound long
  // stalls, while retaining the smaller simulation step for safe movement.
  const elapsed=Math.max(0,(now-last)/1000),cameraDt=Math.min(elapsed,.25),dt=Math.min(elapsed,.04);last=now;
  if(banshee){
    keys.clear();shiftKeys.clear();coverPressed=false;
    document.querySelector('#pace').hidden=true;
    document.querySelector('#message').textContent='';
    if(!bansheeFrame((now-banshee.started)/1000).active){banshee=null;notice=3.5;noticeText='WTF WAS THAT??...';}
  }
  if(player.riverWalk||riverGrateClang){
    riverGrateClang??=new RiverGrateClang();
    riverGrateClang.update(cameraDt,player,audioContext,Boolean(running&&!indoors()&&!playerSeat&&!ping&&!pubMenu.open&&!inventoryBox.open&&!staffTalk&&!banshee&&!debugMenu?.open&&browserFocused&&!document.hidden));
  }
  const blackoutAge=insideCubicle&&lavatoryLife?.cubicleBlackout?now-blackoutStartedAt:0;
  if(blackoutAge>=5000)useDoor(true);
  ladiesDoorEvent?.update(elapsed,audioContext,Boolean(insideLavatory),Boolean(running&&!pubMenu.open&&!inventoryBox.open&&!staffTalk&&!debugMenu?.open&&browserFocused&&!document.hidden));
  cubicleKnock?.update(elapsed,audioContext,Boolean(running&&insideCubicle&&!pubMenu.open&&!inventoryBox.open&&!staffTalk&&!debugMenu?.open&&browserFocused));
  if(cabinetClaim&&(player.x!==cabinetClaim.x||player.z!==cabinetClaim.z||!insideArcade))cabinetClaim=null;
  if(running&&insideArcade)arcadeLife?.update(cameraDt,player,cabinetClaim?.machine,Boolean(staffTalk));
  if(running&&ping)ping.update(ping.kind==='amigos'?elapsed:cameraDt,(ping.kind==='pinball'?(keys.has('ArrowDown')?1:0):(keys.has('ArrowDown')||keys.has('s')?1:0)-(keys.has('ArrowUp')||keys.has('w')?1:0)),ping.kind==='frog'?Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft')):(ping.kind==='punch'||ping.kind==='kong'||ping.kind==='meteors'||ping.kind==='byker'||ping.kind==='bricks')?(keys.has('ArrowRight')||keys.has('d')?1:0)-(keys.has('ArrowLeft')||keys.has('a')?1:0):0,ping.kind==='punch'?false:keys.has(' '),keys.has('ArrowLeft')||keys.has('a'),keys.has('ArrowRight')||keys.has('d'));
  if(ping?.crossed||ping?.won)keys.clear();
  if(running&&!ping&&!pubMenu.open&&!inventoryBox.open&&!banshee&&!staffTalk){
    for(const [room,service] of unattendedCafes){
      if(service.encounter)continue;
      service.update(cameraDt,null,wallet);
      if(service.afterOfficeLine==null&&!cafeSignClosed(service.venue)&&!service.route.length)unattendedCafes.delete(room);
    }
    shootingStars.update(cameraDt,Boolean(hotelCorridor&&windowView)||!indoors()&&(onRiverWalk(player)||Boolean(playerSeat?.cabVan)),skyView());
    sipEstateWater(player,dt);
    eatFries(player,dt);
    ageCarriedIceCream(player,dt);ageCarriedIceCream(activeCompanion,dt);
    time+=dt;hitCooldown=Math.max(0,hitCooldown-dt);shake=Math.max(0,shake-dt*12);notice=Math.max(0,notice-dt);
    if(hotelCorridor&&!windowView&&keys.has('ArrowUp')){
      windowView=corridorWindowView(player,corridorWindowState(currentHotel,hotelStairs.floor));
      if(windowView){Object.assign(player,{x:windowView.x,z:windowView.z,angle:windowView.angle});keys.clear();shiftKeys.clear();coverPressed=false;notice=0;shake=0;steps=0;}
    }
    const pace=!windowView&&!playerSeat&&(keys.has('Shift')||touchControls.running)?3:1;
    document.querySelector('#pace').hidden=pace===1;
    if(insideEstate)tiltEstateView((Number(keys.has('PageUp'))-Number(keys.has('PageDown')))*cameraDt*1.65);
    const turn=Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'));
    const fastSpin=!!playerSeat?.estateChair&&keys.has('Shift')&&turn!==0;
    if(playerSeat?.estateChair){
      if(playerSeat.fastSpinning&&!fastSpin){notice=2.5;noticeText='WOW!';}
      playerSeat.fastSpinning=fastSpin;
    }
    player.angle+=turn*cameraDt*(fastSpin?4*Math.PI:1.65*pace);
    if(windowView){
      player.angle=Math.max(windowView.angle-Math.PI/4,Math.min(windowView.angle+Math.PI/4,player.angle));
      const tilt=Number(keys.has('ArrowUp'))-Number(keys.has('ArrowDown'));
      windowView.pitch=Math.max(-Math.PI/2,Math.min(Math.PI/2,windowView.pitch+tilt*cameraDt*1.65));
    }
    if(playerSeat&&!playerSeat.estateChair){
      const tilt=Number(keys.has('ArrowUp'))-Number(keys.has('ArrowDown'));
      lookFromSeat(playerSeat,0,tilt*cameraDt*1.65);
      // Sideways keys or a two-finger sideways drag slide across the van cab bench to the other seat.
      const across=Math.sign(Number(keys.has('d'))-Number(keys.has('a'))+touchControls.strafe);
      // From the passenger seat, a fresh move right through the open right-hand door leaves the van.
      const exitVan=playerSeat.cabVan;
      if(exitVan&&across===1&&playerSeat.across!==1&&playerSeat.seat===1&&!playerSeat.slide&&exitVan.cabDoorOpen?.[1]){
        const exit=iceCreamVanCabExit(exitVan);
        Object.assign(player,city.solid(exit.x,exit.z)?playerSeat.standing:exit);
        playerSeat=null;eye=1.65;keys.clear();shiftKeys.clear();notice=0;steps=0;
      }
      if(playerSeat)playerSeat.across=across;
      if(playerSeat?.cabVan&&across&&across!==playerSeat.seat&&!playerSeat.slide){
        playerSeat.seat=across;
        playerSeat.slide={from:{x:player.x,z:player.z},t:0};
        Object.assign(playerSeat,iceCreamVanCabSeat(playerSeat.cabVan,across));
      }
      if(playerSeat?.slide){
        // Ease across over about a second, rising slightly mid-way as the player half-stands.
        const slide=playerSeat.slide;slide.t=Math.min(1,slide.t+cameraDt/.9);
        const k=slide.t*slide.t*(3-2*slide.t);
        player.x=slide.from.x+(playerSeat.x-slide.from.x)*k;player.z=slide.from.z+(playerSeat.z-slide.from.z)*k;
        slide.lift=.08*Math.sin(Math.PI*slide.t);
        if(slide.t>=1)playerSeat.slide=null;
      }
    }
    const forward=Math.max(-1,Number(touchWalking||keys.has('ArrowUp')||keys.has('w'))-Number(keys.has('ArrowDown')||keys.has('s'))-touchControls.backward),side=Math.max(-1,Math.min(1,Number(keys.has('d'))-Number(keys.has('a'))+touchControls.strafe)),speed=dt*5.8*pace/Math.max(1,Math.hypot(forward,side));
    if(indoors())hornWarning.update(dt,null,[]);
    if(!indoors())riverWisps.update(dt,player);
    if(activeCompanion){
      const room=debugScene(),layout=companionRooms[room];
      const warning=activeCompanion.update(dt,{room,door:layout?.spawn,moveIndoors:moveIndoorCompanion,player,seated:!!playerSeat,bench:playerSeat?.bench,gate:indoors()?null:riverWisps.gate,patrons:pubPatrons,pubWalker:pubLife?.walker,city,
        ground:indoors()?0:groundHeight(player.x,player.z,player.riverWalk)});
      if(warning){notice=2.5;noticeText=warning;}
      if(activeCompanion.gone){
        activeCompanion=null;
        if(insidePub)seatLisaInPub();
      }
    }
    const roofObserver=insideResidential&&threeRenderer?.residentialHall?.streetObserver(player);
    if(roofObserver||insideEstate||insideFries||insideCafe||insideBookshop||insideBlueNote||hotelCorridor){
      const wall=roofObserver?null:hotelCorridor?corridorStreetWall():insideEstate?estateStreetEntrance(currentVenue):insideFries?currentVenue.friesShop.door:insideCafe?cafeEntrance(currentVenue):entranceWall(currentVenue);
      if(roofObserver)city.update(roofObserver.x,roofObserver.z);
      const area=populationCentre(city,roofObserver||wall,BLOCK,wall,Boolean(roofObserver));
      city.updatePopulation(area,time,null,dt,roadTraffic);
      roadTraffic.update(city.chunks.values(),time,dt,null,city.crossingPeople?.()??[],area);
      city.advancePedestrians(dt,roofObserver||{x:currentVenue.x+currentVenue.w/2,z:currentVenue.z+currentVenue.d/2},time,null,roadTraffic);
    }
    if(insidePub){
      if(player.pubDrink&&playerSeat?.tableIndex!=null){
        player.pubDrink.remaining-=cameraDt/consumptionTime;
        if(player.pubDrink.remaining<=0)delete player.pubDrink;
      }
      const companionBody=companionIn('pub');
      pubLife?.update(dt,pubPatrons,playerSeat,companionBody?[player,companionBody]:player,activeCompanion?[activeCompanion.type]:[]);
      const line=pubTalk?.update(dt);
      if(line){notice=2.5;noticeText=line;}
      const bumpedSeats=[],bumpedWalkers=[];
      const move=pubSpatial()?.move??moveInPub;
      const bumpedPerson=!playerSeat&&move(player,(Math.sin(player.angle)*forward+Math.cos(player.angle)*side)*speed,(Math.cos(player.angle)*forward-Math.sin(player.angle)*side)*speed,pubPatrons,[pubLife?.walker,companionBody].filter(Boolean),bumpedSeats,bumpedWalkers);
      if(companionBody)activeCompanion.yieldToPlayer(dt,bumpedWalkers.includes(companionBody),player,(person,dx,dz)=>pubSpatial().move(person,dx,dz,pubPatrons,pubLife?.walker,[],[],pubWalkerRadius(person.type)));
      pubLife?.bump(bumpedSeats,pubPatrons);
      if(bumpedPerson)showClerkBump();
      document.querySelector('#message').textContent=notice?noticeText:'';
      document.querySelector('#location').textContent=`${currentPubName} / ${player.x<18?'BAR ROOM':'LOUNGE'}`;
    }else if(insideLavatory){
      // The pub waits, as it was, for the player to come back through.
      const spatial=washroomSpatial();
      lavatoryLife.update(dt,lavatoryOccupied,player,spatial.blocksPerson,spatial.robotPointClear);
      // A robot the player keeps waiting talks, as walkers outside do.
      const line=lavatoryTalk.update(dt,lavatoryLife.held?[{walker:lavatoryLife.walker,place:'lavatory'}]:[]);
      if(line){notice=2.5;noticeText=line;}
      spatial.move(player,(Math.sin(player.angle)*forward+Math.cos(player.angle)*side)*speed,(Math.cos(player.angle)*forward-Math.sin(player.angle)*side)*speed,lavatoryLife.walker);
      document.querySelector('#message').textContent=ladiesDoorEvent?.text||(notice?noticeText:'');
      document.querySelector('#location').textContent=`${currentPubName} / LAVATORY`;
    }else if(insideCubicle){
      if(!playerSeat){
        const dx=(Math.sin(player.angle)*forward+Math.cos(player.angle)*side)*speed;
        const dz=(Math.cos(player.angle)*forward-Math.sin(player.angle)*side)*speed;
        washroomSpatial().move(player,dx,dz);
      }
      document.querySelector('#message').textContent=lavatoryLife?.cubicleBlackout?(blackoutAge>=2000?"SOMETHING IS TOUCHING MY LEG...":MIRROR_CHILD_BLACKOUT_TEXT):cubicleKnock?.text||(notice?noticeText:'');
      document.querySelector('#location').textContent=insideCubicle===blueNoteToiletDoor?'BLUE NOTE / TOILET':`${currentPubName} / ${insideCubicle.icon.toUpperCase()}`;
    }else if(insideResidential){
      const companion=activeCompanion?.visible&&activeCompanion.room==='residential'?activeCompanion:null;
      const chunk=city.chunks.get(`${Math.floor(currentVenue.x/64)},${Math.floor(currentVenue.z/64)}`);
      threeRenderer?.residentialHall?.lift.update(cameraDt,player,companion,chunk?.droppedItems,audioContext);
      threeRenderer?.residentialHall?.move(player,(Math.sin(player.angle)*forward+Math.cos(player.angle)*side)*speed,
        (Math.cos(player.angle)*forward-Math.sin(player.angle)*side)*speed);
      document.querySelector('#message').textContent=notice?noticeText:'';
      document.querySelector('#location').textContent='FLATS';
    }else if(insideFries){
      const shop=currentVenue.friesShop;
      if(shop.move(player,(Math.sin(player.angle)*forward+Math.cos(player.angle)*side)*speed,(Math.cos(player.angle)*forward-Math.sin(player.angle)*side)*speed,player))showClerkBump();
      shop.update(cameraDt,time,player,activeCompanion);
      document.querySelector('#message').textContent=notice?noticeText:'';
      document.querySelector('#location').textContent='FRIES';
    }else if(insideEstate){
      const riding=playerSeat?.estateChair;
      const moveSpeed=riding?speed*.4:speed;
      moveInEstateOffice(player,(Math.sin(player.angle)*forward+Math.cos(player.angle)*side)*moveSpeed,
        (Math.cos(player.angle)*forward-Math.sin(player.angle)*side)*moveSpeed,currentVenue,showClerkBump,riding,true);
      document.querySelector('#message').textContent=notice?noticeText:'';
      document.querySelector('#location').textContent='HOMES 4 ALL';
    }else if(insideWineShop){
      if(threeRenderer?.wineShopSpatial?.movePlayer(player,forward,side,speed))showClerkBump();
      document.querySelector('#message').textContent=notice?noticeText:'';
      document.querySelector('#location').textContent='WINES';
    }else if(insideCafe){
      cafeService.update(cameraDt,script=>talkToStaff(script,'Talk to the bartender',{},null),wallet,player);
      if(!playerSeat&&cafeService.encounter!=='heart'){
        cafeSpatial.move(player,(Math.sin(player.angle)*forward+Math.cos(player.angle)*side)*speed,(Math.cos(player.angle)*forward-Math.sin(player.angle)*side)*speed,cafeService.bartender,currentVenue,showClerkBump);
      }
      document.querySelector('#message').textContent=notice?noticeText:'';
      document.querySelector('#location').textContent='CAFE';
    }else if(insideBlueNote){
      moveInBlueNote(player,(Math.sin(player.angle)*forward+Math.cos(player.angle)*side)*speed,(Math.cos(player.angle)*forward-Math.sin(player.angle)*side)*speed,currentVenue,threeRenderer?.blueNoteSpatial,true,showClerkBump);
      document.querySelector('#message').textContent=notice?noticeText:'';
      document.querySelector('#location').textContent='BLUE NOTE';
    }else if(insideBookshop){
      bookshopLife.update(dt,player,playerSeat?.bookshopChair);
      const bumpedTable=!playerSeat&&moveInBookshop(player,(Math.sin(player.angle)*forward+Math.cos(player.angle)*side)*speed,(Math.cos(player.angle)*forward-Math.sin(player.angle)*side)*speed,bookshopLife.seller,bookshopLife.people,showClerkBump);
      if(pace>1&&bumpedTable&&!bookshopLife.bumpedReadingTable){
        notice=2.5;noticeText=randomReply(['OUCH! MY KNEE!','OUCH! I THINK I LOST 1 HP!']);
      }
      bookshopLife.bumpedReadingTable=pace>1&&bumpedTable;
      document.querySelector('#message').textContent=notice?noticeText:'';
      document.querySelector('#location').textContent='MIDNITE BOOKS';
    }else if(insideArcade){
      if(!playerSeat)moveInArcade(player,(Math.sin(player.angle)*forward+Math.cos(player.angle)*side)*speed,(Math.cos(player.angle)*forward-Math.sin(player.angle)*side)*speed,arcadeLife?.people,threeRenderer?.arcadeSpatial?.clear,showClerkBump);
      arcadeAmbience.update(audioContext,1,dt);
      document.querySelector('#message').textContent=notice?noticeText:'';
      document.querySelector('#location').textContent=currentArcadeName;
    }else if(insideHotel){
      const room=debugScene(),companion=hotelCompanion(room);
      advanceHotelReceptionist(currentHotel,dt,room==='hotel'?[player,...hotelGuests(),...(companion?[companion]:[])]:undefined);
      hotelLife.update(dt,player,hotelGuestScene(),hotelActorHeight(player,room),canSeeHotelGuest,companion);
      if(hotelCorridor)advanceCorridorWindow(corridorWindowState(currentHotel,hotelStairs.floor),dt);
      if(!windowView&&!playerSeat){
        const dx=(Math.sin(player.angle)*forward+Math.cos(player.angle)*side)*speed;
        const dz=(Math.cos(player.angle)*forward-Math.sin(player.angle)*side)*speed;
        if(moveHotelActor(player,room,dx,dz))showClerkBump();
      }
      document.querySelector('#message').textContent=notice?noticeText:'';
      document.querySelector('#location').textContent=hotelCorridor?`HOTEL / FLOOR ${hotelStairs.floor} / CORRIDOR`:hotelStorage?'HOTEL / FLOOR 2 / STORAGE':hotelStairs?`HOTEL / FLOOR ${hotelStairs.floor} / STAIRWELL`:'HOTEL / LOBBY';
    }else{
    const takeawayWalkers=[];
    for(const chunk of city.chunks.values()){
      if(Math.abs(chunk.x-Math.floor(player.x/BLOCK))>1||Math.abs(chunk.z-Math.floor(player.z/BLOCK))>1)continue;
      for(const venue of chunk.buildings){
        if(venue.sign==='CAFE'&&(frontageVenue(venue,false)==='FRIES'||frontageVenue(venue,true)==='FRIES')){
          const shop=friesShopFor(venue);
          shop.update(cameraDt,time,null,activeCompanion,player,walkerTalk.walker);
          for(const guest of shop.pavement)takeawayWalkers.push({x:guest.x,z:guest.z,walker:guest.walker,place:null});
        }
      }
    }
    const companionBody=companionIn('street'),companionBlocks=companionBody?[companionBody]:[];
    const area=populationCentre(city,player,BLOCK);
    city.updatePopulation(area,time,walkerTalk.walker,dt,roadTraffic,[player,...companionBlocks]);
    const people=city.pedestrians(time-dt);
    people.push(...takeawayWalkers);
    if(companionBody)people.push(companionBody);
    const bumped=[],bumpedCars=[];
    const bumpedPedestrian=!playerSeat&&city.move(player,(Math.sin(player.angle)*forward+Math.cos(player.angle)*side)*speed,(Math.cos(player.angle)*forward-Math.sin(player.angle)*side)*speed,people,bumped,roadTraffic.cars,bumpedCars,showClerkBump);
    if(companionBody)activeCompanion.yieldToPlayer(dt,bumped.includes(companionBody),player,(person,dx,dz)=>
      city.move(person,dx,dz,people.filter(p=>p!==companionBody),[],roadTraffic.cars),city);
    const fallReply=player.riverFall?advanceRiverFall(player,dt):null;
    if(fallReply){notice=2.5;noticeText=fallReply;}
    // On the promenade or a footpath, someone with lines for it answers a bump with them instead.
    if(bumpedPedestrian&&!bumped.some(talksHere)){notice=2.5;noticeText=CLERK_BUMP_REPLY;}
    if(!playerSeat&&(forward||side))steps+=dt*10*pace;
    if(DEBUG_MODE){
      const cx=Math.floor(player.x/BLOCK),cz=Math.floor(player.z/BLOCK);
      if(city.center && (city.center.x!==cx || city.center.z!==cz)){
        streetChunkEntries++;
        if(!city.chunks.has(`${cx},${cz}`))missingStreetChunkEntries++;
      }
    }
    city.update(player.x,player.z);
    arcadeAmbience.update(audioContext,arcadeVolume(player,city.chunks.values()),dt);
    parkBirds.update(audioContext,parkVolume(player,city.chunks.values()),dt);
    const streetPlayer=player.riverWalk?null:player;
    // Companions stop traffic only on crossings.
    const cars=roadTraffic.update(city.chunks.values(),time,dt,streetPlayer,[...(city.crossingPeople?.()??[]),...companionBlocks],area);
    const warningCar=hornWarning.update(dt,streetPlayer,cars);
    if(warningCar)honkingCars.push(warningCar);
    // Waiting cars remain solid even while their warning is on cooldown.
    for(const c of cars)if(c.waiting&&!player.riverWalk){
      const dx=player.x-c.x,dz=player.z-c.z,hx=c.axis?2.8:1.5,hz=c.axis?1.5:2.8;
      const overlapping=Math.abs(dx)<hx&&Math.abs(dz)<hz;
      if(overlapping){
        if(hx-Math.abs(dx)<hz-Math.abs(dz))player.x=c.x+(dx>=0?hx:-hx);
        else player.z=c.z+(dz>=0?hz:-hz);
      }
      if((overlapping||bumpedCars.includes(c))&&!hitCooldown){
        honkingCars.push(c);notice=2.5;noticeText='HEY! STAY OFF MY CAR!';hitCooldown=1.5;
      }
    }
    collision: if(!hitCooldown&&!player.riverWalk)for(const c of cars){
      if(c.waiting)continue;
      if(Math.abs(player.x-c.x)<(c.axis?2.8:1.5)&&Math.abs(player.z-c.z)<(c.axis?1.5:2.8)){
        const side=c.axis?(player.z>=c.z?1:-1):(player.x>=c.x?1:-1);
        const chunk=city.chunks.get(`${Math.floor(player.x/BLOCK)},${Math.floor(player.z/BLOCK)}`);
        const spill=player.fries&&spillFries(player,chunk,streetFloorHeight(city,player));
        city.move(player,c.axis?c.dir*2.5:side*7,c.axis?side*7:c.dir*2.5,people,[],cars);shake=7;notice=2.5;noticeText=spill??dropCarriedIceCream(player)??'HEY! WATCH THE TRAFFIC.';hitCooldown=1.5;playOuch();
        break collision;
      }
    }
    if(player.riverWalk&&coverPressed&&facingRiverGrate(player)){
      notice=4.5;noticeText=RIVER_GRATE_MESSAGE;
    }else if(riverLook.try(player,coverPressed||keys.has(' '),coverPressed)){
      notice=4.5;noticeText="THIS IS NIGHT RIVER. IT'S BEAUTIFUL...";
    }else if((coverPressed||keys.has(' '))&&coverAttempt.try(player,city.chunks.values(),time,!coverPressed)){
      notice=2.5;noticeText="IT'S TOO HEAVY.";
      playCoverGrunt(audioContext);
    }
    coverPressed=false;
    const held=city.advancePedestrians(dt,player,time,walkerTalk.apart===0?walkerTalk.walker:null,roadTraffic,companionBlocks)??[];
    const line=walkerTalk.update(dt,[...bumped,...held]);
    if(line){notice=2.5;noticeText=line;}
    document.querySelector('#message').textContent=notice?noticeText:'';
    document.querySelector('#location').textContent=`MIDNIGHT DISTRICT / ${Math.floor(player.x/64)}, ${Math.floor(player.z/64)}`;
    }
    if(foregroundTalk){
      const {conversation,isPresent,onFinish}=foregroundTalk;
      if(!isPresent())foregroundTalk=null;
      else{
        conversation.update(dt);
        if(conversation.ready){foregroundTalk=null;onFinish?.();}
        else document.querySelector('#message').textContent=conversation.currentLine;
      }
    }
  }
  // Before the first start the title shows the street living on behind the
  // dim: traffic and pedestrians advance; the player, input and sound do not.
  // A later pause is never ambient, because started stays true.
  const ambient=!running&&!started&&!start.disabled&&!indoors();
  if(ambient){
    time+=dt;
    const area=populationCentre(city,player,BLOCK);
    city.updatePopulation(area,time,null,dt,roadTraffic,[player]);
    roadTraffic.update(city.chunks.values(),time,dt,player,city.crossingPeople?.()??[],area);
    city.advancePedestrians(dt,player,time,null,roadTraffic);
  }
  if(running&&!ping&&!staffTalk&&!inventoryBox.open&&!pubMenu.open&&!banshee)startFollowup();
  // Running taps are heard only in the lavatory, louder nearer the sinks.
  if(running&&!pubMenu.open&&!inventoryBox.open)tapWater.update(audioContext,insideCafe?cafeTapVolume(player,currentVenue):insideLavatory?tapVolume(player,lavatoryTaps):insideCubicle===blueNoteToiletDoor?tapVolume(player,[currentVenue.toiletTapOn],[blueNoteSink]):0);
  // Ambient music plays throughout the hotel lobby, and boogie-woogie in the
  // pub, heard faintly from the lavatory but not from inside a cubicle.
  if(running&&browserFocused&&!document.hidden){
    if(insideCafe)cafeMusic.updateRoom(audioContext,player.z,CAFE.depth);
    friesMusic.update(audioContext,insideFries?.48:0);
    winesMusic.update(audioContext,insideWineShop?.48:0);
    blueNoteMusic.update(audioContext,insideBlueNote?.48:0);
    bookshopMusic.update(audioContext,insideBookshop?.36:0);
    lobbyMusic.update(audioContext,insideHotel?LOBBY_MUSIC.volume:0);
    const pubHeard=pubMusicHeard(insidePub?'pub':insideLavatory?'lavatory':insideCubicle?'cubicle':'street');
    pubMusic.update(audioContext,pubHeard.volume,pubHeard.lowpass);
  }
  endPhase('neon:simulation');
  // Paused frames stay frozen; repaint once when the title/pause dim toggles.
  // Only the ambient title screen redraws every frame while not running.
  if(running||ambient||!painted||paintedDim!==!overlay.hidden){render();painted=true;paintedDim=!overlay.hidden;}
  requestAnimationFrame(tick);
}
// The initially disabled start button keeps click/Space input on the title
// screen until the shared engine is ready. No venue scene is constructed here.
if(start.disabled)prepareRendererAtStartup();
city.update(player.x,player.z);requestAnimationFrame(tick);
