// SPDX-License-Identifier: AGPL-3.0-only
import {PointLight} from './vendor/three/three.module.js';

export function createRobotAntenna(){
  let light;
  return {
    hide(){if(light)light.visible=false;},
    show(card,seated){
      light??=new PointLight(0xff3020,3,3.5);
      if(light.parent!==card)card.add(light);
      // Centre of the existing 3-by-2 red pixel patch on the character card.
      light.position.set(.5/24,.5-1/(seated?32:48),.012);
      light.visible=true;
    },
    dispose(){light?.removeFromParent();light?.dispose();}
  };
}
