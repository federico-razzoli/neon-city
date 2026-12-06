// SPDX-License-Identifier: AGPL-3.0-only
import {MusicLoop} from './music-loop.js?v=visit-buffer-1';
import {addSound,drumKit} from './pub-music.js?v=shared-instruments-1';
import {pluck,rockSnare} from './rock-instruments.js';

// Rootless guitar voicings keep common tones as the bass moves underneath.
const e9={root:40,guitar:[56,62,66]};
const gmaj9={root:43,guitar:[57,59,66]};
const a9={root:45,guitar:[55,59,61]};
const fsm7={root:42,guitar:[57,61,64]};
const b9={root:47,guitar:[57,61,63]};

// A blues in E with a brief G major color and a ii–V turnaround.
const track={beat:60/104,bars:[
  [[0,e9]], [[0,e9],[2.75,gmaj9]], [[0,gmaj9],[1.5,e9]], [[0,e9],[3.25,a9]],
  [[0,a9]], [[0,a9]], [[0,e9]], [[0,e9]],
  [[0,fsm7]], [[0,b9]], [[0,e9]], [[0,e9],[2.25,b9]]
]};
const bassLine=[[0,0,.6],[.75,12,.2],[1.5,7,.35],[2.25,0,.42],[3,12,.2],[3.5,7,.32]];

function renderTrack({beat,bars},rate,samples){
  const kit=drumKit(rate),snare=rockSnare(rate),clips=new Map();
  function stringHit(time,note,seconds,bass){
    const key=[note,seconds,bass].join('/');
    if(!clips.has(key))clips.set(key,pluck(rate,note,seconds,{bass,muted:!bass}));
    addSound(samples,rate,time,clips.get(key),bass?.26:.09);
  }
  bars.forEach((changes,bar)=>{
    const at=pulse=>(bar*4+pulse)*beat;
    const chordAt=pulse=>changes.findLast(([start])=>start<=pulse)[1];
    const nextRoot=bars[(bar+1)%bars.length][0][1].root;
    for(const [pulse,interval,held] of bassLine){
      const root=chordAt(pulse).root;
      // Approach a new downbeat by a semitone on the last pickup.
      const note=pulse===3.5&&root!==nextRoot?nextRoot+Math.sign(root-nextRoot):root+interval;
      stringHit(at(pulse),note,held*beat,true);
    }
    const strokes=bar%2?[.5,1.75,2.5,3.25]:[.5,1.5,2.75,3.5];
    for(const pulse of new Set([...strokes,...changes.slice(1).map(([start])=>start)])){
      chordAt(pulse).guitar.forEach((note,i)=>stringHit(at(pulse)+i*.006,note,.12,false));
    }
    for(const pulse of [0,1.5,2.25])addSound(samples,rate,at(pulse),kit.kick,1);
    for(const pulse of [1,3])addSound(samples,rate,at(pulse)+.008,snare,.28);
    for(let i=0;i<8;i++)addSound(samples,rate,at(i/2),kit.hat,i%2?.55:.8);
    if(bar===bars.length-1)addSound(samples,rate,at(3.75),snare,.15);
  });
}

export class CafeMusic extends MusicLoop{
  constructor(){
    super({pieces:[track],samples:renderTrack,loopSeconds:p=>4*p.bars.length*p.beat,rate:22050,lowpass:6400});
  }
  enter(){this.choose(track);}
  updateRoom(context,z,depth){
    const behindStaffDoor=z>depth;
    this.update(context,behindStaffDoor?.015:.42,behindStaffDoor?850:this.lowpass);
  }
}
