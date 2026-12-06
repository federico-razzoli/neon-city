// SPDX-License-Identifier: AGPL-3.0-only
import {MusicLoop} from './music-loop.js?v=visit-buffer-1';
import {addSound,drumKit} from './pub-music.js?v=shared-instruments-1';

const track={beat:60/94,roots:[40,40,40,40,45,45,40,40,47,45,40,47]};

// A picked string travelling around a delay line. The pick position sets its
// harmonic notches, and each trip around the string loses some treble.
function pluck(rate,note,seconds,{muted=false,bass=false}={}){
  const period=rate/(440*2**((note-69)/12));
  const length=Math.ceil(period)+2,line=new Float32Array(length);
  for(let i=0;i<length;i++){
    const x=(i%period)/period;
    line[i]=(x<.18?x/.18:(1-x)/.82)-.5;
  }
  const clip=new Float32Array(Math.ceil(seconds*rate));
  const delay=period-.5;
  let head=0,previous=0,cabinet=0;
  for(let i=0;i<clip.length;i++){
    const t=i/rate;
    const pos=(head-delay+length)%length,index=Math.floor(pos),fraction=pos-index;
    const string=line[index]+fraction*(line[(index+1)%length]-line[index]);
    line[head]=(string+previous)*.4995;
    previous=string;head=(head+1)%length;
    const decay=Math.exp(-t*(muted?18:bass?3.6:1.7));
    const amp=Math.tanh(string*decay*(bass?2.2:5.8));
    cabinet+=(bass?.13:.42)*(amp-cabinet);
    clip[i]=cabinet*Math.min(1,i/(rate*.002),(clip.length-i)/(rate*.026));
  }
  return clip;
}

// Syncopated rhythm guitar, with stops before the backbeat.
const riff=[[0,0,.77],[1.5,0,.23],[2,3,.38],[2.5,5,.72]];
function renderBand({beat,roots},rate,samples){
  const kit=drumKit(rate),notes=new Map();
  const snare=new Float32Array(Math.ceil(rate*.22));
  let seed=241,previous=0;
  for(let i=0;i<snare.length;i++){
    const t=i/rate;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const noise=seed/2147483648-1;
    snare[i]=.53*(noise-.52*previous)*Math.exp(-21*t)+.38*Math.sin(2*Math.PI*187*t)*Math.exp(-35*t);
    previous=noise;
  }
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
