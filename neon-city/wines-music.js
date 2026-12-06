// SPDX-License-Identifier: AGPL-3.0-only
import {MusicLoop} from './music-loop.js?v=visit-buffer-1';
import {addSound,drumKit} from './pub-music.js?v=shared-instruments-1';
import {pluck,rockSnare} from './rock-instruments.js';

// Drop-D verse and chorus. Each hit gives the beat, fret and duration in beats.
const verse=[[0,0,.32],[.5,0,.18],[.75,0,.16],[1.5,3,.43],[2,0,.28],[2.5,0,.2],[3,5,.67]];
const answer=[[0,0,.32],[.5,0,.18],[.75,0,.16],[1.5,6,.43],[2,5,.65],[3,3,.65]];
const track={beat:60/136,bars:[verse,answer,verse,answer,
  [[0,8,1.4],[1.5,8,.35],[2,10,1.7]],[[0,5,2.4],[3,3,.72]],
  [[0,8,1.4],[1.5,8,.35],[2,10,1.7]],[[0,12,1.35],[2,10,.45],[2.75,5,.4],[3.5,3,.38]]]};

function renderTrack({beat,bars},rate,samples){
  const kit=drumKit(rate),snare=rockSnare(rate),clips=new Map();
  function hit(at,note,held,level,bass=false){
    const key=[note,held,bass].join('/');
    if(!clips.has(key))clips.set(key,pluck(rate,note,held*beat,{muted:held<.4,bass}));
    addSound(samples,rate,at,clips.get(key),level);
  }
  bars.forEach((phrase,bar)=>{
    const at=pulse=>(bar*4+pulse)*beat;
    for(const [pulse,fret,held] of phrase){
      const root=38+fret;
      hit(at(pulse),root,held,.20);
      hit(at(pulse)+.006,root+7,held,.14);
      if(held>=.4)hit(at(pulse)+.012,root+12,held,.085);
      hit(at(pulse),root-12,held,.17,true);
    }
    for(const pulse of (bar<4?[0,.75,2,2.5]:[0,1.5,2]))addSound(samples,rate,at(pulse),kit.kick,1.15);
    for(const pulse of [1,3])addSound(samples,rate,at(pulse)+.007,snare,.34);
    for(let i=0;i<8;i++)addSound(samples,rate,at(i/2),bar<4?kit.hat:kit.ride,i%2?.32:.56);
    if(bar===0||bar===4)addSound(samples,rate,at(0),kit.crash,.64);
    if(bar===7)for(const pulse of [3.5,3.75])addSound(samples,rate,at(pulse),snare,.24);
  });
}

export class WinesMusic extends MusicLoop{
  constructor(){
    super({pieces:[track],samples:renderTrack,loopSeconds:p=>4*p.bars.length*p.beat,rate:22050,lowpass:6400});
  }
  enter(){this.choose(track);}
}
