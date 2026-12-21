// SPDX-License-Identifier: AGPL-3.0-only
import {PointLight} from './vendor/three/three.module.js';

export function createGreetingLight(){
  let antenna,eyes;
  function place(light,card,x,y,z){
    if(light.parent!==card)card.add(light);
    light.position.set(x,y,z);light.visible=true;
  }
  return {
    hide(){
      if(antenna)antenna.visible=false;
      if(eyes)for(const eye of eyes)eye.visible=false;
    },
    show(card,seated,type,back){
      const rows=seated?32:48;
      if(type===12){
        eyes??=[new PointLight(0x32ff18,1.4,3.5),new PointLight(0x32ff18,1.4,3.5)];
        for(const [i,eye] of eyes.entries()){
          place(eye,card,(i*4-1)/24,.5-8.5/rows,back?-.055:.055);
        }
      }else{
        antenna??=new PointLight(0xff3020,3,3.5);
        place(antenna,card,.5/24,.5-1/rows,.012);
      }
    },
    dispose(){
      for(const light of [antenna,...(eyes??[])]){light?.removeFromParent();light?.dispose();}
    }
  };
}
