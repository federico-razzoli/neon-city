// SPDX-License-Identifier: AGPL-3.0-only
const channels={
  music:{enabled:true,volume:100},
  fx:{enabled:true,volume:100}
};

for(const [name,channel] of Object.entries(channels)){
  try{
    channel.enabled=localStorage.getItem('neon-city-'+name)!=='off';
    const volume=Number(localStorage.getItem('neon-city-'+name+'-volume')??100);
    if(Number.isFinite(volume)&&volume>=0&&volume<=100)channel.volume=volume;
  }catch{/* Use the default. */}
}

export function audioEnabled(name){return channels[name].enabled;}

export function audioVolume(name){return channels[name].volume;}

export function setAudioSettings(name,enabled,volume){
  const channel=channels[name];
  channel.enabled=enabled;
  channel.volume=volume;
  if(channel.output)channel.output.gain.value=enabled?volume/100:0;
}

export function saveAudioSettings(name){
  const {enabled,volume}=channels[name];
  try{
    localStorage.setItem('neon-city-'+name,enabled?'on':'off');
    localStorage.setItem('neon-city-'+name+'-volume',String(volume));
  }catch{/* Keep the session setting. */}
}

function output(context,channel){
  if(channel.output?.context!==context){
    channel.output=context.createGain();
    channel.output.gain.value=channel.enabled?channel.volume/100:0;
    channel.output.connect(context.destination);
  }
  return channel.output;
}

export function fxOutput(context){return output(context,channels.fx);}
export function musicOutput(context){return output(context,channels.music);}
