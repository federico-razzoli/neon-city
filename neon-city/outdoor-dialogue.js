// SPDX-License-Identifier: AGPL-3.0-only
import {loadConversations} from './conversation-xml.js';
import {MAGIC_BOOT} from './magic-boot.js';
import {estateCards} from './estate-cards.js';

const speakers={
  3:'punk-girl',4:'teen-girl',5:'tattooed-man',7:'businessman',8:'businesswoman',
  11:'robot',12:'mummy',13:'bald-man',14:'teen-nerd',15:'lisa',
};
const places=new Map();
for(const [place,venue] of [['footpath','park'],['river','riverside']]){
  const url=new URL('./'+venue+'-conversations.xml',import.meta.url);
  loadConversations(url,[MAGIC_BOOT,...estateCards]).then(data=>places.set(place,data))
    .catch(error=>console.error(error));
}

export function outdoorConversation(type,place,kind){
  return places.get(place)?.[kind][speakers[type]];
}
