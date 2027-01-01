// SPDX-License-Identifier: AGPL-3.0-only
import {loadConversations} from './conversation-xml.js';
import {estateCards} from './estate-cards.js';
import {MAGIC_BOOT} from './magic-boot.js';

// The key is the building sign. Only an explicit opt-in loads <id>-conversations.xml.
const venues={
  'HOMES 4 ALL':{id:'estate',hasConversationXml:true},
  'NEON PUB':{id:'pub',hasConversationXml:true},
  'BLUE NOTE':{id:'blue-note',hasConversationXml:false},
  'MIDNITE BOOKS':{id:'bookshop',hasConversationXml:false},
  HOTEL:{id:'hotel',hasConversationXml:true},
  ARCADE:{id:'arcade',hasConversationXml:true},
  WINES:{id:'wines',hasConversationXml:true},
  FRIES:{id:'fries',hasConversationXml:true},
  CAFE:{id:'cafe',hasConversationXml:false},
};

let visit=null;

export function leaveVenueDialogue(){
  if(!visit)return;
  visit.controller.abort();
  visit.data=null;
  visit=null;
}

export function enterVenueDialogue(sign,purchases){
  leaveVenueDialogue();
  const venue=venues[sign];
  if(venue?.hasConversationXml!==true)return;
  const controller=new AbortController();
  const current={controller,data:null,pending:null};
  visit=current;
  const url=new URL(`./${venue.id}-conversations.xml`,import.meta.url);
  current.pending=loadConversations(url,[MAGIC_BOOT,...estateCards],controller.signal,purchases).then(data=>{
    if(visit===current)current.data=data;
  }).catch(error=>{
    if(!controller.signal.aborted)console.error(error);
  }).finally(()=>{current.pending=null;});
}

export function venueDialogue(){
  return visit?.data;
}

// A player may interact before the request finishes, or leave before it returns.
export function whenVenueDialogueReady(action){
  const current=visit;
  if(current?.pending){
    current.pending.then(()=>{if(visit===current)action();});
  }else action();
}
