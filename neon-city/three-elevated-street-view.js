// SPDX-License-Identifier: AGPL-3.0-only
import {createThreeStreetScene} from './three-street-scene.js';

export function streetViewPosition(actor,localX,localZ,wall){
  const across=actor.x-localX,out=actor.z-localZ;
  return {...actor,x:wall.x+wall.nz*across+wall.nx*out,z:wall.z-wall.nx*across+wall.nz*out,
    angle:actor.angle+Math.atan2(wall.nx,wall.nz)};
}

export function createElevatedStreetView(){
  let street=null;
  return {
    render(renderer,frame,player,eye,roofBlockOwner){
      street??=createThreeStreetScene();
      street.update({...frame,player,eye,insideResidential:false,insideHotel:false,indoors:false,
        hotelCorridor:false,hotelStairs:null,itemRoom:'street',roofBlockOwner,
        skyView:{...frame.skyView,angle:player.angle}});
      renderer.render(street.scene,street.camera);
    },
    dispose(){street?.dispose();}
  };
}
