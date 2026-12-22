// SPDX-License-Identifier: AGPL-3.0-only
import {MusicLoop} from './music-loop.js?v=visit-buffer-1';
import {addSound,drumKit} from './pub-music.js?v=shared-instruments-1';
import {pluck,rockSnare} from './rock-instruments.js';

const beat=60/84;
const Am=[45,60,64,67],Dm=[38,60,65,69],F=[41,60,65,69],E=[40,59,62,68],G=[43,59,62,67];
const changes=[Am,Dm,Am,E,Am,Dm,F,E,F,G,Am,Am,Dm,E,Am,E];
// Each line starts where the previous one wants to go. The last B leads
// back into the opening C across the buffer seam.
const melody=[
  [[0,72,.68],[.75,76,.22],[1.5,79,.7],[2.75,76,.32],[3.5,74,.58]],
  [[.25,77,.9],[1.5,76,.32],[2,74,1.15],[3.5,71,.44]],
  [[0,72,.68],[.75,76,.22],[1.5,79,.7],[2.75,81,.45],[3.5,79,.45]],
  [[0,80,.95],[1.25,76,.55],[2,74,.72],[3,71,.44],[3.5,68,.44]],
  [[0,69,.7],[.75,72,.22],[1.5,76,1.1],[3,79,.68]],
  [[0,77,.7],[1,74,.45],[1.75,72,.65],[2.75,69,.4],[3.5,72,.45]],
  [[0,77,1.35],[1.5,81,.42],[2,79,.65],[3,77,.65]],
  [[0,76,1.4],[1.75,74,.45],[2.5,71,.68],[3.5,76,.44]],
  [[0,81,1.4],[1.5,79,.22],[1.75,77,.68],[2.75,76,.45],[3.5,74,.45]],
  [[0,79,1.4],[1.5,77,.22],[1.75,74,.68],[2.75,71,.45],[3.5,74,.45]],
  [[0,76,.68],[.75,79,.22],[1.5,84,1.2],[3,83,.45],[3.5,81,.45]],
  [[0,79,1.1],[1.5,76,.68],[2.5,72,.68],[3.5,76,.44]],
  [[0,77,.68],[.75,81,.22],[1.5,84,.95],[2.75,81,.45],[3.5,77,.45]],
  [[0,80,.95],[1.25,83,.45],[2,81,.68],[3,80,.65]],
  [[0,81,.68],[.75,76,.22],[1.5,72,.7],[2.75,69,.5],[3.5,72,.45]],
  [[0,71,.95],[1.25,74,.5],[2,76,.72],[3,68,.4],[3.5,71,.45]]
];

function organ(rate,note,seconds){
  const wave=2*Math.PI*440*2**((note-69)/12);
  return Float32Array.from({length:Math.ceil(seconds*rate)},(_,i)=>{
    const t=i/rate,p=wave*t+.022*Math.sin(2*Math.PI*5*t);
    const envelope=Math.min(1,t/.014,(seconds-t)/.045);
    return envelope*(Math.sin(p)+.32*Math.sin(2*p)+.19*Math.sin(3*p))*(.65+.35*Math.exp(-8*t));
  });
}

function render(chords,rate,samples){
  const kit=drumKit(rate),snare=rockSnare(rate),clips=new Map();
  chords.forEach(([root,...voicing],bar)=>{
    const hit=(pulse,clip,level)=>addSound(samples,rate,(4*bar+pulse)*beat,clip,level);
    function play(voice,pulse,note,length,level){
      const key=[voice,note,length].join('/');
      if(!clips.has(key))clips.set(key,voice==='organ'?organ(rate,note,length*beat):
        pluck(rate,note,length*beat,{muted:voice==='chop',bass:voice==='bass'}));
      hit(pulse,clips.get(key),level);
    }
    for(let i=0;i<4;i++){
      hit(i,kit.hat,.39);
      hit(i+.51,kit.hat,i%2?.83:.64);
      voicing.forEach((note,j)=>play('chop',i+.52+j*.005,note,i%2?.14:.10,.094));
    }
    hit(2,kit.kick,1.05);
    hit(2.018,snare,.23);
    const next=chords[(bar+1)%chords.length][0];
    const bass=bar%2===0?[[0,root,1.16],[1.5,root+7,.40],[2.25,root+12,.63],[3.25,root+7,.38]]:
      [[0,root,.68],[.75,root+12,.39],[1.5,root+7,.88],[2.75,root,.63]];
    bass.push([3.72,next-1,.25]);
    for(const [pulse,note,length] of bass)play('bass',pulse,note,length,.44);
    for(const [pulse,note,length] of melody[bar])play('organ',pulse,note,length,.115);
    if(bar%4===3){
      const roll=bar===15?[2.74,3.07,3.35,3.58,3.76,3.91]:
        bar===7?[3,3.31,3.60,3.84]:[3.46,3.70,3.91];
      roll.forEach((pulse,i)=>hit(pulse,snare,.065+.026*i));
    }
    if(bar%4===0)hit(0,kit.ride,.78);
  });
}

export class FriesMusic extends MusicLoop{
  constructor(){
    super({pieces:[changes],samples:render,loopSeconds:p=>4*p.length*beat,rate:22050,lowpass:6200});
  }
  enter(){this.choose(changes);}
}
