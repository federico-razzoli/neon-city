// SPDX-License-Identifier: AGPL-3.0-only
// A picked string travelling around a delay line. The pick position sets its
// harmonic notches, and each trip around the string loses some treble.
export function pluck(rate,note,seconds,{muted=false,bass=false}={}){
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

export function rockSnare(rate){
  const snare=new Float32Array(Math.ceil(rate*.22));
  let seed=241,previous=0;
  for(let i=0;i<snare.length;i++){
    const t=i/rate;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const noise=seed/2147483648-1;
    snare[i]=.53*(noise-.52*previous)*Math.exp(-21*t)+.38*Math.sin(2*Math.PI*187*t)*Math.exp(-35*t);
    previous=noise;
  }
  return snare;
}
