import {fxOutput} from './audio-options.js';
// SPDX-License-Identifier: AGPL-3.0-only
import {AudioContext,AudioListener,PositionalAudio} from './vendor/three/three.module.js';
import {createHornTone} from './horn.js?v=junction-priority-1';
import {groundHeight} from './world.js?v=start-pub-1';

export function createThreeCarHorns(context,camera){
  AudioContext.setContext(context);
  const listener=new AudioListener();
  listener.gain.disconnect();
  listener.gain.connect(fxOutput(context));
  camera.add(listener);
  const active=new Map();

  function release(sound){
    if(!active.delete(sound))return;
    sound.disconnect();
    sound.gain.disconnect();
  }

  return {
    play(car){
      const sound=new PositionalAudio(listener);
      sound.setRefDistance(3);
      sound.setNodeSource(createHornTone(context,()=>release(sound)));
      active.set(sound,car);
    },
    update(){
      // A car can keep sounding as it moves out of view.
      for(const [sound,car] of active){
        sound.position.set(car.x,groundHeight(car.x,car.z)+1,-car.z);
        sound.updateMatrixWorld();
      }
    },
    dispose(){
      for(const sound of active.keys())release(sound);
      listener.removeFromParent();
      listener.gain.disconnect();
    }
  };
}
