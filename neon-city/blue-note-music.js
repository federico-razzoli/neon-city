// SPDX-License-Identifier: AGPL-3.0-only
import {MusicLoop} from './music-loop.js?v=visit-buffer-1';
import {addSound,drumKit} from './pub-music.js?v=shared-instruments-1';

import {pluck,rockSnare} from './rock-instruments.js';

const track={beat:60/94,roots:[40,40,40,40,45,45,40,40,47,45,40,47]};

// Syncopated rhythm guitar, with stops before the backbeat.
const riff=[[0,0,.77],[1.5,0,.23],[2,3,.38],[2.5,5,.72]];
function renderBand({beat,roots},rate,samples){
  const kit=drumKit(rate),notes=new Map();
  const snare=rockSnare(rate);
  function play(time,note,beats,level,muted=false,bass=false){
    const key=[note,beats,muted,bass].join('/');
    if(!notes.has(key))notes.set(key,pluck(rate,note,beats*beat,{muted,bass}));
    addSound(samples,rate,time,notes.get(key),level);
  }
  roots.forEach((root,bar)=>{
    const at=pulse=>(bar*4+pulse)*beat;
    const stopTime=bar===8,turn=bar===11;
    const phrase=turn?[[0,0,.58],[1,3,.42],[2,2,.44],[3,1,.49]]:riff;
    for(const [pulse,step,held] of phrase){
      if((stopTime&&pulse>0)||([3,9,10].includes(bar)&&pulse===2.5))break;
      play(at(pulse),root+step,held,.15,held<.3);
      if(pulse===0||step===5)play(at(pulse)+.012,root+step+7,held,.10);
    }
    for(const pulse of [0,1.5,2.5]){
      if(stopTime&&pulse===1.5)continue;
      play(at(pulse),root-12,pulse===0?1.24:.52,.21,false,true);
      addSound(samples,rate,at(pulse),kit.kick,.94);
    }
    for(let eighth=0;eighth<8;eighth++)addSound(samples,rate,at(eighth/2),kit.hat,eighth%2?.33:.56);
    for(const pulse of [1,3])addSound(samples,rate,at(pulse)+.009,snare,.24);
    if(turn)for(const pulse of [3.5,3.75])addSound(samples,rate,at(pulse),snare,.14);
    if(bar===0||stopTime)addSound(samples,rate,at(0),kit.crash,.46);
  });
}

export class BlueNoteMusic extends MusicLoop{
  constructor(){
    super({pieces:[track],samples:renderBand,loopSeconds:p=>4*p.roots.length*p.beat,rate:22050,lowpass:5400});
  }
  enter(){this.choose(track);}
}
