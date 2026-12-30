import {pedestrianArea,populationActive,withinArea} from './population-area.js';
import {ageCarriedIceCreams} from './river-ice-cream.js';
import {iceCreamVanSolid,iceCreamVanFloor} from './ice-cream-vans.js';
/*
Browser Games — standalone browser games, including Neon City.
Copyright (C) 2026 Federico Razzoli <federico.razzoli@vettabase.com>
SPDX-License-Identifier: AGPL-3.0-only

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as published by
the Free Software Foundation, version 3 of the License.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program (see LICENSE in the repository root).
If not, see <https://www.gnu.org/licenses/>.
*/

import {orientEntrances} from './entrances.js';
import {pedestrianCollisionKernel} from './pedestrian-collisions-wasm.js';
import {seedRiverPeople,riverPerson,advanceRiverPeople,advanceDormantRiver,canOffsetRiverWalker} from './river-pedestrians.js';
export const PEDESTRIAN_TYPES=16;
// Optional per-character traits; characters without an entry use the defaults.
const CHARACTER_TRAITS={
  3:{riverLines:[
    "♪♫ I'M A RADIOACTIVE COW ♪",
    "♪♫ YOU'RE A RADIOACTIVE COW ♪",
    "♪♫ LET'S MOO TOGETHER ♪",
    '♪♫ MOO ♪ MOO ♪ MOO ♪',
    "♪♫ LET'S MOO FOREVER ♪",
    "AND THEN, THERE'S THAT BEAUTIFUL CLAVICHORD SOLO...",
    '♫ ♫ ♫ ♫ ♫ ♫ ♫'
  ],footpathLines:[
    '♪♫ COWS ARE COOL ♪',
    '♪♫ H-BOMBS ARE COOL ♪',
    '♪♫ THEY MESSED UP OUR CELLS ♪',
    '♪♫ THEY FRIED OUR DNA ♪',
    '♪♫ WE KEEP MUTATING ♪',
    '♪♫ MOO-MUTATING ♪',
    '♪♫ MOO-MUTATE LIKE NO TOMORROW ♪',
    'A SONG LIKE THIS MIGHT CHANGE THE WORLD.'
  ]},
  4:{height:1.68,lines:[
    'MY DAD SENT ME TO THE PUB AGAIN.',
    "I DON'T WANT TO GET DRUNK. I WANT TO STUDY MATH.",
    'MY DAD SAYS THAT GETTING DRUNK IS MORE EDUCATIONAL THAN STUDYING.',
    'MY DAD IS A BLOCKHEAD.',
    'BY THE WAY, I LOVE TALKING TO YOU.',
    'SOMETIMES I REALLY FEEL ALONE.'
  ],riverLines:[
    'THE GOVERNMENT SAYS THAT 2 + 2 = 5.',
    "I THINK IT'S 4.",
    "YOU SEE WHY IT'S IMPORTANT TO STUDY MATH?"
  ],footpathLines:[
    'I LOVE THIS PARK.',
    'I WISH IT WERE BIGGER.'
  ]},
  5:{lines:['THIS BEER SUCKS.','THIS PUB SUCKS.','LIFE SUCKS.','THIS CONVERSATION SUCKS.'],riverLines:['THIS RIVER SUCKS.'],footpathLines:['THIS PARK SUCKS.']},
  6:{lines:[
    "DON'T TALK TO THE STUPID ROBOTS.",
    "THEY'RE SO BORING.",
    "THEY'RE OBSESSED WITH LADYBUGS.",
    'ONE OF THEM TOLD ME THAT LADYBUGS ARE THE SMARTEST SPECIES.',
    'THOSE ROBOTS SHOULD SEE A DOCTOR.'
  ]},
  7:{riverLines:["SORRY PAL, I'M IN HURRY."],footpathLines:['SORRY PAL, TIME IS MONEY.']},
  8:{riverLines:[
    'HAVE YOU MET NURSE JOY?',
    'I THINK YOU TWO WOULD GET ALONG.',
    "CAREFUL, THOUGH. I THINK SHE'S UP TO SOMETHING."
  ],footpathLines:[
    'I CAME HERE TO RELAX.',
    "IT DIDN'T WORK."
  ]},
  9:{goesToPub:false},
  10:{height:1.78},
  11:{pubLimit:3,lines:[
    'I WAS CREATED BY AN ADVANCED ALIEN CIVILISATION.',
    'I WAS SENT HERE TO STUDY THE HUMAN BEINGS.',
    "BUT IT'S SUCH A BORING TASK...",
    "I'M STUDYING LADYBUGS, INSTEAD. THEY'RE MORE INTERESTING.",
    "I HOPE MY CREATORS DON'T THROW ME INTO A BLACK HOLE FOR THIS.",
    'DID YOU KNOW THAT LADYBUGS ARE THE SMARTEST SPECIES IN THE GALAXY?',
    'THE MOST BEAUTIFUL LOVE POEMS WERE WRITTEN BY LADYBUGS.',
    'I ADMIRE LADYBUGS.',
    'I REALLY DO.'
  ],riverLines:[
    "I'M HERE TO STUDY HUMANS.",
    'I SUPPOSE I SHOULD STUDY YOU.',
    'NO OFFENCE INTENDED, BUT I FIND YOU RATHER BORING.'
  ],footpathLines:['SO MANY LADYBUGS IN THIS PARK!'],lavatoryLines:[
    'I FEEL MUCH BETTER NOW!',
    'ROBOTS NEED TO GO TO THE TOILET, TOO.',
    'ACTUALLY, MORE OFTEN THAN HUMANS.',
    'BUT NOT AS OFTEN AS LADYBUGS.'
  ]},
  12:{goesToPub:false,weight:.25,riverLines:["THIS DOESN'T LOOK LIKE EGYPT.",'WHY AM I HERE?'],footpathLines:[
    'THERE ARE LOTS OF PLACES LIKE THIS IN EGYPT.',
    'BUT WITH LESS GRASS.',
    'AND MORE SAND.',
    'AND TOURISTS VISITING THE PYRAMIDS.',
    'THEY TASTE GOOD.',
    'I MEAN THE TOURISTS. NOT THE PYRAMIDS.',
    "I GUESS I'M A BIT HOME-SICK."
  ]},
  13:{height:1.6,girth:1.25,lines:[
    'MY WIFE HAS ANOTHER MAN AND ANOTHER WOMAN.',
    'MY DAUGHTER HAS ANOTHER DAD.',
    "BUT I DON'T MIND.",
    'FANCY ANOTHER PINT?'
  ],riverLines:[
    'I WAS PLANNING TO JUMP FROM A BRIDGE AND DISAPPEAR.',
    'BUT NIGHT RIVER MADE MY MOOD BETTER.',
    'THIS HAPPENS EVERY NIGHT.',
    "FUCKING RIVER! I'M STILL HERE BECAUSE OF IT."
  ],footpathLines:[
    'HAVE YOU SEEN MY WIFE AROUND?',
    "OH, WELL. I DON'T NEED HER."
  ]},
  14:{height:1.7,lines:[
    "I'M LEARNING THE PERL PROGRAMMING LANGUAGE.",
    "DO YOU KNOW THAT PERL'S AUTHOR IS A LINGUIST?",
    "A LANGUAGE IS MORE THAN GRAMMAR. IT'S A WAY OF THINKING.",
    "PITY ONE CAN'T PROGRAM ROBOTS WITH PERL.",
    `perl -e 'print "PERL IS GOOD\\n"'`
  ],riverLines:[
    'I LOVE REGULAR EXPRESSIONS.',
    "I'M NOT SURE YOU CAN UNDERSTAND."
  ],footpathLines:[
    'DATABASE BENCHMARKING IS SUCH A FASCINATING SUBJECT!',
    'ESPECIALLY WHEN IT COMES TO REPLICATION AND SHARDING.'
  ]},
  15:{height:1.95,riverLines:[
    "I COME HERE WHEN I'M SAD.",
    'NIGHT RIVER ALWAYS HELPS MY MOOD.',
    'THOSE ROBOTS SCARE ME.'
  ],footpathLines:[
    'SO MANY RACISTS AND BIGOTS IN OUR GOVERNMENT!',
    'THEY KNOW NOTHING ABOUT DEMOCRACY.',
    'FUCKING TROGLODYTES!',
    'SORRY. YOU CAME HERE TO RELAX, NOT TO TALK ABOUT THIS.',
    'SEE YOU LATER.'
  ]}
};
export const goesToPub=type=>CHARACTER_TRAITS[type]?.goesToPub??true;
export const characterHeight=type=>CHARACTER_TRAITS[type]?.height??1.85;
// Horizontal stretch of the sprite; sprites are otherwise half as wide as tall.
export const characterGirth=type=>CHARACTER_TRAITS[type]?.girth??1;
// What a character says, in order, while the player shares their pub table.
// A line given as {say,sets} adds its key to the register as it is said.
export const characterPubLines=type=>CHARACTER_TRAITS[type]?.lines??[];
// What a character says, in order, while the player blocks their way in one
// of these places. Elsewhere, or without lines, they say the usual bump notice.
const PLACE_LINES={river:'riverLines',footpath:'footpathLines',lavatory:'lavatoryLines'};
export const placeLines=(type,place)=>CHARACTER_TRAITS[type]?.[PLACE_LINES[place]]??[];
// The riverside promenade, a park footpath, or null for an ordinary sidewalk.
const walkerPlace=(chunk,p)=>chunk.river?'river':p.detour?'footpath':null;
export const PUB_TYPES=Array.from({length:PEDESTRIAN_TYPES},(_,type)=>type).filter(goesToPub);
export const PUNK_GIRL_TYPE=3;
export const LISA_TYPE=15;
export const OTHER_PUB_TYPES=PUB_TYPES.filter(type=>type!==PUNK_GIRL_TYPE);
// How many of a character may be in one pub at once.
export const pubLimit=type=>CHARACTER_TRAITS[type]?.pubLimit??1;
// Relative chance of meeting each character on the street; pubs ignore it.
export const streetWeight=type=>CHARACTER_TRAITS[type]?.weight??1;
const STREET_WEIGHT_TOTAL=Array.from({length:PEDESTRIAN_TYPES},(_,type)=>streetWeight(type)).reduce((a,b)=>a+b);
// Maps one random draw in [0,1) to a character, in proportion to street weights.
export function streetType(value){
  let target=value*STREET_WEIGHT_TOTAL;
  for(let type=0;type<PEDESTRIAN_TYPES;type++){target-=streetWeight(type);if(target<0)return type;}
  return PEDESTRIAN_TYPES-1;
}
export const BLOCK = 64;
// Night River occupies district rows 4 and 5.
export const RIVER_ROWS = [4];
export const RIVER_WIDTH = 92;
export const WATER_LEVEL = -3.9;
export const RIVER_WALK_HEIGHT=-3.4;
export const RIVER_WALK_WIDTH=6;
// One stairway at the east edge of each bridge approach, on both banks.
// Its 2m landing is followed by twelve 1m treads running east.
export const RIVER_STAIRS={landing:14,start:16,end:28,width:3,steps:12};
export const hasRiverStairs=x=>hasBridge(Math.floor(x/BLOCK));
export function riverWalkPosition(x,z){
  const row=riverStart(Math.floor(z/BLOCK));
  if(row===undefined)return null;
  const first=z<row*BLOCK+64,bank=row*BLOCK+(first?18:110),dir=first?1:-1;
  return {d:(z-bank)*dir,lx:mod(x,BLOCK),bank,dir};
}
// Keep the original outer benches and place a third exactly halfway between.
export function riverBenches(chunk){
  if(mod(chunk.x,3)!==1)return [];
  const first=chunk.z===chunk.riverStart,dir=first?1:-1;
  const bank=chunk.riverStart*BLOCK+(first?18:110);
  const left=(chunk.x-1)*BLOCK+14,length=3*BLOCK-28;
  const margin=(length-4)/2.5;
  return [left+margin+1,left+length/2,left+length-margin-1].map(x=>({x,z:bank+dir*.3,tx:1,tz:0,nx:0,nz:-dir,riverWalk:true}));
}
// Bridges are three blocks apart. Opposite banks occupy opposite alternate gaps.
export function riverIceCreamVan(chunk){
  if(!chunk.river)return null;
  const first=chunk.z===chunk.riverStart;
  if(mod(chunk.x,6)!==(first?1:4))return null;
  const vendorIndex=mod(Math.floor(chunk.x/3),6);
  return chunk.iceCreamVan??={vendorIndex,x:chunk.x*BLOCK+32,z:chunk.riverStart*BLOCK+(first?16:112),first,w:5.8,d:3};
}
// Vans and their ramps lie entirely within the owning river chunk.
export function vanAtStreetPosition(city,actor){
  if(actor.riverWalk)return null;
  const chunk=city.chunks.get(`${Math.floor(actor.x/BLOCK)},${Math.floor(actor.z/BLOCK)}`);
  return chunk?riverIceCreamVan(chunk):null;
}
export function streetFloorHeight(city,actor,{smoothStairs=false}={}){
  const ground=actor.riverWalk?riverWalkHeight(actor.x,actor.z,smoothStairs):groundHeight(actor.x,actor.z);
  const van=vanAtStreetPosition(city,actor);
  return van?Math.max(ground,iceCreamVanFloor(van,actor)):ground;
}
export function riverWalkHeight(x,z,smoothStairs=false){
  const at=riverWalkPosition(x,z);
  if(at&&hasRiverStairs(x)&&at.d<=RIVER_STAIRS.width&&at.lx>=RIVER_STAIRS.landing&&at.lx<RIVER_STAIRS.end){
    if(at.lx<=RIVER_STAIRS.start)return 0;
    const progress=(at.lx-RIVER_STAIRS.start)/(RIVER_STAIRS.end-RIVER_STAIRS.start);
    if(smoothStairs)return RIVER_WALK_HEIGHT*progress;
    return RIVER_WALK_HEIGHT*Math.ceil(progress*RIVER_STAIRS.steps-1e-9)/RIVER_STAIRS.steps||0;
  }
  return RIVER_WALK_HEIGHT;
}
export const BRIDGE_RISE = 6;
export const riverStart = row => RIVER_ROWS.find(start=>row>=start&&row<start+2);
export const isRiverRow = row => riverStart(row)!==undefined;
// Which way the nearest river lies from a row outside it: dz is +1 or -1, and
// blocks counts the rows up to its bank, so 1 means the row borders the river.
export function riverBearing(row) {
  let best=null;
  for(const start of RIVER_ROWS){
    const dz=row<start?1:-1,blocks=row<start?start-row:row-start-1;
    if(!best||blocks<best.blocks)best={dz,blocks};
  }
  return best;
}
export const hasBridge = street => mod(street,3)===0;
export function bridgeHeight(z) {
  const start=riverStart(Math.floor(z/BLOCK));
  if(start===undefined)return 0;
  const t=(z-start*BLOCK-18)/RIVER_WIDTH;
  return t>0&&t<1?BRIDGE_RISE*Math.sin(Math.PI*t):0;
}
export function groundHeight(x,z,riverWalk=false) {
  if(riverWalk)return riverWalkHeight(x,z);
  const lx=mod(x,BLOCK);
  const street=Math.round(x/BLOCK);
  return hasBridge(street)&&(lx<=14||lx>=50)?bridgeHeight(z):0;
}
// A block has a 10% chance of becoming a park, unless another cached park lies
// within two blocks in any direction, diagonals included.
export const PARK_CHANCE = .1;
export const PARK_GAP = 2;
export const PARK_PATH_WIDTH = 3;
// A fingerpost: the board hangs off the side of a 3.75 m pole, from its surface
// out to the arrow tip, which points along z towards the river.
export const RIVER_SIGN = {pole:.08, height:3.75, start:.08, reach:2.48, tip:.45, bottom:2.925, top:3.495};
// Brown tourist signs before two bridges name the place they stand in rather
// than pointing anywhere: lettered on both faces, square to the riverside road,
// well above head height. Each post stands at the kerb of the promenade, 4 m
// along from the bridge pavement, and the panel runs towards the river (az).
export const RIVE_GAUCHE_SIGN = {post:.06, width:1.8, bottom:3.3, top:4.4};
export const RIVE_GAUCHE_SIGNS = [{street:0,side:1},{street:3,side:-1}].map(({street,side})=>
  ({x:street*BLOCK+side*18, z:RIVER_ROWS[0]*BLOCK+8.4, ax:0, az:1,
    reply:'BLACK RIVER AND THE RIVE GAUCHE ARE FAMOUS ALL OVER THE WORLD!'}));
// A second board hangs just below the first on the same pole.
export const LOWER_BOARD = {bottom:2.255, top:2.825};
// The game starts in front of the first building of block 0,0, a few steps
// from its corner towards block 1,0: just far enough to see the boards of the
// fingerpost on the sidewalk corner by the crossroads, clear of the walkers.
// Its pole is half as tall again as a park's, with the boards raised to match.
export const START_SIGN = {x:8.6, z:8.6, height:1.5*RIVER_SIGN.height};
export const START = {x:17, z:13.5, angle:Math.atan2(START_SIGN.x-17,START_SIGN.z-13.5)};
// One block down one of the four streets from that crossroads is always a
// park, with a block of buildings in between. No other park is generated as
// close to the fingerpost, so it is the closest park.
export const START_PARKS = [{x:2,z:0},{x:-2,z:0},{x:0,z:2},{x:0,z:-2}];
// From the fingerpost to the nearest point of a block's lawn.
export const startSignDistance = (x,z) => Math.hypot(
  Math.max(x*BLOCK+14-START_SIGN.x,0,START_SIGN.x-x*BLOCK-50),
  Math.max(z*BLOCK+14-START_SIGN.z,0,START_SIGN.z-z*BLOCK-50));
// The boards point along the streets: to the river, and to the start park.
export function startSignBoards(park){
  const dx=(park.x+.5)*BLOCK-START_SIGN.x,dz=(park.z+.5)*BLOCK-START_SIGN.z;
  const parkAxis=Math.abs(dx)>Math.abs(dz)?{dx:Math.sign(dx),dz:0}:{dx:0,dz:Math.sign(dz)};
  const raise=START_SIGN.height-RIVER_SIGN.height;
  return [
    {text:'NIGHT RIVER',dx:0,dz:riverBearing(Math.floor(START_SIGN.z/BLOCK)).dz,bottom:RIVER_SIGN.bottom+raise,top:RIVER_SIGN.top+raise},
    {text:'PARK',...parkAxis,bottom:LOWER_BOARD.bottom+raise,top:LOWER_BOARD.top+raise}
  ];
}
// A walker reaching either end of the footpath takes it one time in four.
export const FOOTPATH_CHANCE = .25;
export const LOAD_RADIUS = 2;
export const KEEP_RADIUS = 3;
export const STREET_VIEW_DISTANCE = 170;
export const RIVER_VIEW_DISTANCE = 260;
const CHUNK_PRELOAD_LEAD = BLOCK / 4;
export const RIVER_LOAD_RADIUS = 4;
export const PEDESTRIAN_MIN_SPEED = .9;
export const PEDESTRIAN_MAX_SPEED = PEDESTRIAN_MIN_SPEED * 2;
export const PERSON_CLEARANCE = .85; // Player radius plus pedestrian radius.
export const PEDESTRIAN_RETRY_INTERVAL=1.5;
export function retryBlockedWalker(p,dt){
  p.stuckTime=(p.stuckTime??0)+dt;
  if(p.stuckTime<PEDESTRIAN_RETRY_INTERVAL)return false;
  p.stuckTime=0;
  return true;
}
const STREET_BUMP_RADIUS = PERSON_CLEARANCE * 1.5; // 50% larger player–NPC collision radius.
export const mod = (n, d) => ((n % d) + d) % d;
function crossesPerson(a,b,person,clearance=PERSON_CLEARANCE) {
  const dx=b.x-a.x,dz=b.z-a.z,length=dx*dx+dz*dz;
  // Walkers already inside clearance can separate along a swept step.
  if(length&&(a.x-person.x)**2+(a.z-person.z)**2<clearance*clearance&&
    (a.x-person.x)*dx+(a.z-person.z)*dz>=0)return false;
  const t=length?Math.max(0,Math.min(1,((person.x-a.x)*dx+(person.z-a.z)*dz)/length)):0;
  return Math.hypot(a.x+dx*t-person.x,a.z+dz*t-person.z)<clearance;
}
// Swept bounds include both the planned step and the stationary alternative.
// Thus the same candidate pairs remain valid as stops propagate through queues.
// Keep array order so collision priority is unchanged.
function createPedestrianPairScratch(){
  return {cells:new Map(),pairs:[],cellPool:[],pairPool:[],seen:[],usedCells:0};
}
function pedestrianPairs(moves,clearance=PERSON_CLEARANCE,scratch=createPedestrianPairScratch()){
  const {cells,pairs,cellPool,pairPool,seen}=scratch,size=4;
  cells.clear();pairs.length=0;seen.fill(0);
  for(let i=0;i<scratch.usedCells;i++)cellPool[i].length=0;
  scratch.usedCells=0;
  for(let i=0;i<moves.length;i++){
    const {before,after}=moves[i];
    const minX=Math.floor((Math.min(before.x,after.x)-clearance)/size),maxX=Math.floor((Math.max(before.x,after.x)+clearance)/size);
    const minZ=Math.floor((Math.min(before.z,after.z)-clearance)/size),maxZ=Math.floor((Math.max(before.z,after.z)+clearance)/size);
    for(let x=minX;x<=maxX;x++)for(let z=minZ;z<=maxZ;z++){
      const key=`${x},${z}`;
      let entries=cells.get(key);
      if(!entries){
        entries=cellPool[scratch.usedCells]??=[];scratch.usedCells++;
        cells.set(key,entries);
      }
      for(const j of entries)if(seen[j]!==i+1){
        seen[j]=i+1;
        const pair=pairPool[pairs.length]??=[];pair[0]=j;pair[1]=i;pairs.push(pair);
      }
      entries.push(i);
    }
  }
  return pairs.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
}

// Crossing walkers move sequentially. Refresh their grid entry immediately so
// the next walker sees their accepted position, including a sideways step.
class CrossingPositions {
  constructor(people){
    this.cells=new Map();this.entries=new Map();
    for(const person of people)this.set(person.walker,person);
  }
  set(walker,person){
    const key=`${Math.floor(person.x/4)},${Math.floor(person.z/4)}`,old=this.entries.get(walker);
    if(old?.person.x===person.x&&old.person.z===person.z)return;
    if(old){
      // Keep the collision entry separate from the crossing snapshot, which
      // deliberately retains the positions from the start of this phase.
      old.person.x=person.x;old.person.z=person.z;
      if(old.key===key)return;
      const cell=this.cells.get(old.key);cell.delete(old.person);
      if(!cell.size)this.cells.delete(old.key);
      old.key=key;
    }else{
      this.entries.set(walker,{key,person:{x:person.x,z:person.z,walker}});
    }
    if(!this.cells.has(key))this.cells.set(key,new Set());
    this.cells.get(key).add(this.entries.get(walker).person);
  }
  blocked(walker,before,after){
    const minX=Math.floor((Math.min(before.x,after.x)-PERSON_CLEARANCE)/4),maxX=Math.floor((Math.max(before.x,after.x)+PERSON_CLEARANCE)/4);
    const minZ=Math.floor((Math.min(before.z,after.z)-PERSON_CLEARANCE)/4),maxZ=Math.floor((Math.max(before.z,after.z)+PERSON_CLEARANCE)/4);
    for(let x=minX;x<=maxX;x++)for(let z=minZ;z<=maxZ;z++){
      const cell=this.cells.get(`${x},${z}`);if(!cell)continue;
      for(const person of cell)if(person.walker!==walker&&crossesPerson(before,after,person))return true;
    }
    return false;
  }
}

// Let an actor already inside the collision area retreat without getting stuck.
// Others are people who block walkers as the player does, without being
// talked to: Lisa, walking with the player.
const crossesAny=(a,b,people)=>people.some(person=>crossesPlayer(a,b,person));
function crossesPlayer(a,b,person){
  if((a.riverWalk||person.riverWalk)&&Math.abs((a.ground??groundHeight(a.x,a.z,a.riverWalk))-(person.ground??groundHeight(person.x,person.z,person.riverWalk)))>1.5)return false;
  const dx=b.x-a.x,dz=b.z-a.z;
  if(Math.hypot(a.x-person.x,a.z-person.z)<STREET_BUMP_RADIUS&&
    (a.x-person.x)*dx+(a.z-person.z)*dz>=0&&
    Math.hypot(b.x-person.x,b.z-person.z)>Math.hypot(a.x-person.x,a.z-person.z))return false;
  return crossesPerson(a,b,person,STREET_BUMP_RADIUS);
}
export function random(seed) {
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
// Each vending machine sells one of these papers; game.js styles them.
export const NEWSPAPERS = ['DAILY BUGLE', 'NEON NEWS', 'THE RECORD'];
// Total floors, including the storefront, in seeded generation order.
const buildingFloorCounts = [2, 3, 5, 6, 7, 8, 9, 10];
const cafeFloorCounts = [3, 4, 5, 6, 7, 8, 9, 10];
const signs = ['HOTEL', 'COCKTAILS', 'NEON PUB', 'BLUE NOTE', 'DREAMS', 'ARCADE', 'MIDNITE BOOKS', 'CLUB 87', 'CAFE'];
const neon = ['#ff46b5', '#55e8ef', '#af78ff', '#ffbc57'];
const CROSSING_CHANCE=.5;
const FOOTPATH_EXIT_REVERSE_CHANCE=.5;
function dormantChoice(p){
  // The saved appearance seed costs no additional chunk-generator draws.
  const seed=p.choiceSeed??Math.floor(p.variant*4294967296);
  p.choiceSeed=(Math.imul(1664525,seed)+1013904223)>>>0;
  return p.choiceSeed/4294967296;
}

function finishCrossing(p,c,destination){
  const x=c.x+c.dx*c.distance-destination.x*BLOCK,z=c.z+c.dz*c.distance-destination.z*BLOCK;
  const corner=x===11?(z===11?0:3):(z===11?1:2);
  p.reverse=!p.reverse;
  p.phase=mod(corner*42-p.walkTime*p.speed*(p.reverse?-1:1),168);
  delete p.crossing;
}

function advanceDormantWalker(city,chunk,p,distance){
  if(p.riverMotion){
    advanceDormantRiver(chunk,p,distance,dormantChoice);
    p.walkTime+=distance/p.speed;
    return chunk;
  }
  const saved=p.crossing;
  if(saved&&city.chunks.get(`${saved.target.x},${saved.target.z}`)!==saved.target){
    // Rejoin the original corner if the other pavement unloaded during sleep.
    const west=saved.x===chunk.x*BLOCK+11,north=saved.z===chunk.z*BLOCK+11;
    const corner=west?(north?0:3):(north?1:2);
    p.phase=corner*42-p.walkTime*p.speed*(p.reverse?-1:1);
    delete p.crossing;
  }
  for(let events=0;distance>1e-8;events++){
    const crossing=p.crossing,detour=p.detour,dir=p.reverse?-1:1;
    const phase=mod(p.phase+p.walkTime*p.speed*dir,168);
    let junction=null,corner=-1,remaining;
    if(crossing)remaining=22-crossing.distance;
    else if(detour)remaining=detour.total-detourDistance(detour,p);
    else{
      // Skip the arrival just processed, including floating-point roundoff.
      for(let i=0;i<4;i++){
        const d=mod((i*42-phase)*dir,168);
        if(d>1e-7&&(corner<0||d<remaining)){corner=i;remaining=d;}
      }
      for(const end of chunk.park?footpathJunctions(chunk):[]){
        const d=mod((end.at-phase)*dir,168);
        if(d>1e-7&&d<remaining){junction=end;remaining=d;}
      }
    }
    remaining=Math.max(0,remaining);
    const step=events>=16?dormantChoice(p)*Math.min(distance,remaining):Math.min(distance,remaining);
    p.walkTime+=step/p.speed;
    if(crossing)crossing.distance+=step;
    if(step<remaining||events>=16)break;
    distance-=step;
    if(crossing){
      crossing.distance=22;
      chunk=crossing.target;
      finishCrossing(p,crossing,chunk);
    }else if(detour){
      p.reverse=p.footpathChoice?.reverse??(dormantChoice(p)<FOOTPATH_EXIT_REVERSE_CHANCE);
      p.phase=detour.exit-p.walkTime*p.speed*(p.reverse?-1:1);
      delete p.detour;
      delete p.footpathChoice;
    }else if(junction){
      const take=p.footpathChoice?.at===junction.at?p.footpathChoice.take:dormantChoice(p)<FOOTPATH_CHANCE;
      delete p.footpathChoice;
      if(take){
        p.detour=footpathDetour(chunk,junction.end);
        p.detour.start=p.walkTime;
      }
    }else{
      const side=mod(corner-(p.reverse?0:1),4);
      if((side===0||side===3)&&dormantChoice(p)<CROSSING_CHANCE){
        const dx=side===0?dir:0,dz=side===3?-dir:0;
        const target=city.chunks.get(`${chunk.x+dx},${chunk.z+dz}`);
        if(target&&!target.river){
          const x=chunk.x*BLOCK+[11,53,53,11][corner],z=chunk.z*BLOCK+[11,11,53,53][corner];
          p.crossing={x,z,dx,dz,target,distance:0,started:true,request:{x:x+11*dx,z:z+11*dz}};
        }
      }
    }
  }
  return chunk;
}
// Try neighbours on the same route segment without crossing another decision.
function placeDormantWalker(chunk,p,time,occupied,traffic){
  const m=p.riverMotion,c=p.crossing,d=p.detour;
  if(c&&traffic&&!traffic.canCross(c.request)){
    c.distance=0;
    c.started=false;
  }
  if(m?.mode==='stairs'&&occupied.some(q=>{
    const other=q.walker?.riverMotion;
    return other?.mode==='stairs'&&other.key===m.key&&(m.retreating||other.retreating||other.direction!==m.direction);
  }))return null;
  const originalTime=p.walkTime,originalS=m?.s,originalDistance=c?.distance;
  const dir=p.reverse?-1:1;
  const phase=mod(p.phase+originalTime*p.speed*dir,168);
  const stops=!c&&!m&&!d?[0,42,84,126,...(chunk.park?footpathJunctions(chunk).map(j=>j.at):[])]:[];
  for(const offset of [0,-1.4,1.4,-2.8,2.8]){
    if(c){
      const distance=originalDistance+offset;
      if(distance<0||distance>22||(!c.started&&offset!==0))continue;
      c.distance=distance;
    }else if(d){
      const distance=(originalTime-d.start)*p.speed+offset;
      if(distance<0||distance>d.total)continue;
    }else if(m){
      if(!canOffsetRiverWalker(chunk,p,originalS,offset))continue;
      m.s=originalS+offset;
    }else if(offset&&stops.some(stop=>mod((stop-phase)*dir*Math.sign(offset),168)<=Math.abs(offset)))continue;
    p.walkTime=originalTime+offset/p.speed;
    const at=pedestrian(chunk,p,time),ground=at.ground??groundHeight(at.x,at.z);
    if(occupied.some(q=>Math.abs((q.ground??groundHeight(q.x,q.z,q.riverWalk))-ground)<1.5&&
        Math.hypot(q.x-at.x,q.z-at.z)<PERSON_CLEARANCE))continue;
    if(traffic?.cars.some(car=>Math.abs(groundHeight(car.x,car.z)-ground)<2&&
        Math.abs(car.x-at.x)<(car.turn||car.axis?3.4:1.7)&&Math.abs(car.z-at.z)<(car.turn||!car.axis?3.4:1.7)))continue;
    return {...at,walker:p};
  }
  p.walkTime=originalTime;
  if(m)m.s=originalS;
  if(c)c.distance=originalDistance;
  return null;
}

export class City {
  // Keep dormant identities with their loaded route. The worker still generates
  // the same population with the same random draws, including on a revisit.
  updatePopulation(centre,time,speaker,dt=0,traffic=null,blockers=[]){
    this.populationTime=(this.populationTime??0)+dt;
    const last=this.populationCheck;
    if(last&&last.windowed===!!centre.wall&&time>=last.time&&time-last.time<.5&&withinArea(centre.x,centre.z,last,4))return;
    this.populationCheck={x:centre.x,z:centre.z,time,windowed:!!centre.wall};
    let occupied;
    const transfers=[];
    for(const chunk of this.chunks.values()){
      const firstVisit=!chunk.populationInitialized;
      chunk.populationInitialized=true;
      const dormant=chunk.dormantPeople;
      // An ordinary pavement loop stays inside its block. Only boundary
      // blocks and the river's multi-block routes need individual positions.
      const farX=(chunk.x+(centre.x<(chunk.x+.5)*BLOCK?1:0))*BLOCK;
      const farZ=(chunk.z+(centre.z<(chunk.z+.5)*BLOCK?1:0))*BLOCK;
      if(!chunk.river&&!dormant?.length&&withinArea(farX,farZ,centre,72)&&!centre.wall)continue;
      for(let i=(dormant?.length??0)-1;i>=0;i--){
        const walker=dormant[i],anchor=walker.dormantPosition;
        const distance=(this.populationTime-walker.dormantAt)*walker.speed;
        // No route can get closer than this straight-line travel bound.
        if(!withinArea(anchor.x,anchor.z,centre,pedestrianArea.activate+(centre.wall?24:0)+distance))continue;
        if(!populationActive(centre,anchor.x,anchor.z,pedestrianArea.activate)&&distance<4){
          delete walker.waitingToWake;
          continue;
        }
        const destination=advanceDormantWalker(this,chunk,walker,walker.waitingToWake?0:distance);
        walker.dormantAt=this.populationTime;
        const at=pedestrian(destination,walker,time);
        walker.dormantPosition=at;
        if(populationActive(centre,at.x,at.z,pedestrianArea.activate)){
          occupied??=[...blockers,...this.pedestrians(time)];
          const placed=placeDormantWalker(destination,walker,time,occupied,traffic);
          if(placed){
            dormant.splice(i,1);
            delete walker.dormantAt;
            delete walker.dormantPosition;
            delete walker.waitingToWake;
            destination.people.push(walker);
            occupied.push(placed);
            continue;
          }
          walker.waitingToWake=true;
          walker.dormantPosition=pedestrian(destination,walker,time);
        }else delete walker.waitingToWake;
        if(destination!==chunk){
          dormant.splice(i,1);
          transfers.push({destination,walker});
        }
      }
      for(let i=chunk.people.length-1;i>=0;i--){
        const walker=chunk.people[i];
        if(walker===speaker||walker.crossing||walker.yielding||
            walker.fries||walker.iceCream||walker.riverMotion?.mode==='ice-cream')continue;
        const at=pedestrian(chunk,walker,time);
        if(populationActive(centre,at.x,at.z,firstVisit?pedestrianArea.activate:pedestrianArea.retire))continue;
        walker.walkTime??=time;
        walker.dormantAt=this.populationTime;
        walker.dormantPosition=at;
        (chunk.dormantPeople??=[]).push(walker);
        chunk.people.splice(i,1);
      }
    }
    for(const {destination,walker} of transfers)(destination.dormantPeople??=[]).push(walker);
  }

  constructor(seed = Date.now()) {
    this.rng = random(seed); this.chunks = new Map();
    this.startPark = START_PARKS[Math.floor(this.rng() * START_PARKS.length)];
    this.startSignBoards = startSignBoards(this.startPark);
    this.parkBlocks = new Set([`${this.startPark.x},${this.startPark.z}`]);
  }
  update(x, z) {
    const cx = Math.floor(x / BLOCK), cz = Math.floor(z / BLOCK);
    for (const [key, c] of this.chunks) if (Math.max(Math.abs(c.x - cx), Math.abs(c.z - cz)) > (c.river?RIVER_LOAD_RADIUS:KEEP_RADIUS)) this.chunks.delete(key);
    for (let i = cx - RIVER_LOAD_RADIUS; i <= cx + RIVER_LOAD_RADIUS; i++) for (let j = cz - RIVER_LOAD_RADIUS; j <= cz + RIVER_LOAD_RADIUS; j++) {
      const offsetX=Math.abs(i-cx),offsetZ=Math.abs(j-cz);
      const river=isRiverRow(j);
      if(offsetZ>LOAD_RADIUS || (offsetX>LOAD_RADIUS && !river)){
        // Updates happen on block entry. Cover the view from every point in
        // this block, plus walking distance for the next worker response.
        const dx=Math.max(0,offsetX-.5)*BLOCK,dz=Math.max(0,offsetZ-.5)*BLOCK;
        const preloadDistance=(river?RIVER_VIEW_DISTANCE:STREET_VIEW_DISTANCE)+CHUNK_PRELOAD_LEAD;
        if(dx*dx+dz*dz>preloadDistance*preloadDistance)continue;
      }
      const key = `${i},${j}`;
      if (!this.chunks.has(key)) this.chunks.set(key, this.generate(i, j));
    }
    // Remember discovered parks even when their chunks leave the loaded area.
    for(const chunk of this.chunks.values())orientEntrances(chunk,this.parkBlocks);
  }
  generate(x, z) {
    const r = this.rng, buildings = [], people = [];
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const floorIndex=Math.floor(r()*buildingFloorCounts.length);
      const color=['#24233c','#30233c','#1f303b','#38283c'][Math.floor(r()*4)];
      let sign=signs[Math.floor(r()*signs.length)];
      if(x===0 && z===0 && i===0 && j===0)sign='NEON PUB';
      const isCafe=sign==='CAFE';
      const floors=(isCafe?cafeFloorCounts:buildingFloorCounts)[floorIndex];
      const upperFloors=floors-1;
      if(sign==='HOTEL' && upperFloors<3)sign='COCKTAILS';

      // Facades use 9 pixels per world unit. Each upper floor has a 15px
      // window and an 11px gap below it, with half a gap above the top row.
      const storefrontPixels=isCafe?50:65;
      const h=(storefrontPixels+upperFloors*(15+11)+5.5)/9;
      const building={x:x*BLOCK+14+i*18, z:z*BLOCK+14+j*18, w:18, d:18, h, color, sign, neon:neon[Math.floor(r()*neon.length)], seed:Math.floor(r()*10000), i, j};
      if(sign==='HOTEL'||isCafe)building.upperFloors=upperFloors;
      buildings.push(building);
    }
    // Jitter separated slots so new pedestrians never spawn inside each other.
    // Assign speed once, using a separate random draw from appearance.
    const population=isRiverRow(z)&&z===riverStart(z)&&hasBridge(x)?14:7;
    for(let i=0;i<population;i++) people.push({phase:i*24+r()*20,speed:PEDESTRIAN_MIN_SPEED+r()*(PEDESTRIAN_MAX_SPEED-PEDESTRIAN_MIN_SPEED),type:streetType(r()),reverse:r()>.5,variant:r(),walkTime:0});
    if(isRiverRow(z)){
      const start=riverStart(z);
      // A three-block loop follows both banks between consecutive bridges.
      const chunk={x,z,river:true,riverStart:start,riverBenches:riverBenches({x,z,riverStart:start}),buildings:[],people:[],manholes:[],newspaperMachines:[]};
      if(z===start&&hasBridge(x))chunk.people=seedRiverPeople(chunk,people,r);
      return chunk;
    }
    const startPark=x===this.startPark.x&&z===this.startPark.z;
    const park=startPark||r()<PARK_CHANCE&&!this.parkNear(x,z)?parkLayout(x,z,r):null;
    if(park){buildings.length=0;this.parkBlocks.add(`${x},${z}`);}
    else this.parkBlocks.delete(`${x},${z}`);
    const manholes=[],sides=[0,1,2,3];
    // A park can turn a door onto either exterior wall after generation.
    // Along every facade the possible door centres are at 23 and 41.
    // These slots keep the entire cover clear of both doorway approaches.
    const slots=park?[16,20,24,28,32,36,40,44]:[16,28,32];
    const count=Math.floor(r()*4);
    for(let i=0;i<count;i++){
      const [side]=sides.splice(Math.floor(r()*sides.length),1);
      const along=slots[Math.floor(r()*slots.length)]+r()*1.5;
      const across=10+r()*2;
      const lx=[along,64-across,along,across][side];
      const lz=[across,along,64-across,along][side];
      manholes.push({x:x*BLOCK+lx,z:z*BLOCK+lz,radius:.65});
    }
    // Only the shared blank edges between unlike venues can host a cabinet.
    // These seams leave the windows and central doors of both venues clear.
    const newspaperMachines=[],neighbors=[[0,2],[1,3],[0,1],[2,3]];
    for(let side=0;side<4&&!park;side++)if(r()<.07){
      const [a,b]=neighbors[side].map(index=>buildings[index]);
      if(a.sign===b.sign)continue;
      const along=side<2?(a.x+a.w+b.x)/2:(a.z+a.d+b.z)/2;
      const across=(side<2?a.z:a.x)+(side===0||side===2?-.9*.85/2:(side<2?a.d:a.w)+.9*.85/2);
      newspaperMachines.push({x:side<2?along:across,z:side<2?across:along,side,w:(side<2?1:.9)*.85,d:(side<2?.9:1)*.85,radius:.425,paper:NEWSPAPERS[Math.floor(r()*NEWSPAPERS.length)]});
    }
    return { x, z, buildings, people, manholes, newspaperMachines, park };
  }
  parkNear(x,z) {
    // The start park counts even before it is cached, and stays the closest.
    if(Math.max(Math.abs(this.startPark.x-x),Math.abs(this.startPark.z-z))<=PARK_GAP)return true;
    if(startSignDistance(x,z)<=startSignDistance(this.startPark.x,this.startPark.z))return true;
    for(const c of this.chunks.values())if(c.park&&Math.max(Math.abs(c.x-x),Math.abs(c.z-z))<=PARK_GAP)return true;
    return false;
  }
  solid(x,z, radius=.45,onClerkBump) {
    // All blocks share the same footprint, so collision works before a chunk is loaded.
    const lx=mod(x,BLOCK),lz=mod(z,BLOCK);
    const start=riverStart(Math.floor(z/BLOCK));
    if(start!==undefined){
      const chunk=this.chunks.get(`${Math.floor(x/BLOCK)},${Math.floor(z/BLOCK)}`);
      const van=riverIceCreamVan(chunk??{x:Math.floor(x/BLOCK),z:Math.floor(z/BLOCK),river:true,riverStart:start});
      if(van&&iceCreamVanSolid(van,x,z,radius,onClerkBump))return true;
      const street=Math.round(x/BLOCK);
      if(RIVE_GAUCHE_SIGNS.some(s=>Math.hypot(x-s.x,z-s.z)<RIVE_GAUCHE_SIGN.post+radius))return true;
      const onBridge=hasBridge(street)&&Math.abs(x-street*BLOCK)<=14-radius;
      return !onBridge&&z>start*BLOCK+18-radius&&z<start*BLOCK+110+radius;
    }
    const chunk=this.chunks.get(`${Math.floor(x/BLOCK)},${Math.floor(z/BLOCK)}`);
    if(lx>14-radius && lx<50+radius && lz>14-radius && lz<50+radius){
      // Unloaded blocks keep the building footprint; parks block trees, bushes, signs, and benches.
      const park=chunk?.park;
      if(!park)return true;
      return (park.bushes??[]).some(b=>Math.hypot(x-b.x,z-b.z)<b.radius+radius)||park.trees.some(t=>Math.hypot(x-t.x,z-t.z)<t.radius+radius)||
        (park.sign!=null&&Math.hypot(x-park.sign.x,z-park.sign.z)<RIVER_SIGN.pole+radius)||
        park.benches.some(b=>Math.abs((x-b.x)*b.tx+(z-b.z)*b.tz)<1.08+radius&&Math.abs((x-b.x)*b.nx+(z-b.z)*b.nz)<.3+radius);
    }
    if(Math.hypot(x-START_SIGN.x,z-START_SIGN.z)<RIVER_SIGN.pole+radius)return true;
    return (chunk?.newspaperMachines??[]).some(m=>Math.abs(x-m.x)<m.w/2+radius&&Math.abs(z-m.z)<m.d/2+radius);
  }
  pedestrians(time) {
    // Each position keeps its walker, so a bump can tell who was bumped and where.
    return [...this.chunks.values()].flatMap(chunk=>chunk.people.map(p=>({...pedestrian(chunk,p,time),walker:p,place:walkerPlace(chunk,p)})));
  }
  crossingPeople(){
    return [...this.chunks.values()].flatMap(chunk=>chunk.people.filter(p=>p.crossing).map(p=>p.crossing.request));
  }
  advanceCrossings(dt,player,time,traffic,others=[]){
    const blockers=[player,...others];
    const handled=new Set(),transfers=[];
    let positions;
    const crossingBlocked=(walker,before,after)=>{
      positions??=new CrossingPositions(this.pedestrians(time));
      return positions.blocked(walker,before,after);
    };
    const crossingPeople=[];
    for(const chunk of this.chunks.values())for(const walker of chunk.people){
      if(walker.crossing?.started)crossingPeople.push({...pedestrian(chunk,walker,time),walker});
    }
    for(let i=0;i<crossingPeople.length;i++)for(let j=i+1;j<crossingPeople.length;j++){
      const a=crossingPeople[i],b=crossingPeople[j],ca=a.walker.crossing,cb=b.walker.crossing;
      if(ca.returning||cb.returning||ca.yielding||cb.yielding||ca.dx*cb.dx+ca.dz*cb.dz!==-1)continue;
      if(ca.request.x!==cb.request.x||ca.request.z!==cb.request.z)continue;
      if(Math.hypot(a.x-b.x,a.z-b.z)>1.5||(b.x-a.x)*ca.dx+(b.z-a.z)*ca.dz<=0)continue;
      // Choose the same walker regardless of chunk iteration order. Hold its
      // forward progress until it has stepped aside and the other has passed.
      const p=ca.dx+ca.dz>0?a.walker:b.walker;
      p.crossing.yielding={partner:p===a.walker?b.walker:a.walker,stage:'out'};
    }
    for(const chunk of this.chunks.values())for(const p of [...chunk.people]){
      try{
        if(p.crossingExit){delete p.crossingExit;continue;}
        if(!p.crossing&&!chunk.river&&!p.detour&&!p.yielding){
          p.walkTime??=time-dt;
          const at=pedestrian(chunk,p,time);
          const {side,t}=pedestrianRoute(chunk,p,p.walkTime);
          const remaining=p.reverse?t:42-t;
          if(remaining>p.speed*dt+1e-8)continue;
          const corner=mod(side+(p.reverse?0:1),4);
          const x=chunk.x*BLOCK+[11,53,53,11][corner],z=chunk.z*BLOCK+[11,11,53,53][corner];
          if(crossesAny(at,{x,z},blockers)||crossingBlocked(p,at,{x,z}))continue;
          // Only the north and west pavement edges have painted stripes.
          if(at.facingX&&z!==chunk.z*BLOCK+11||at.facingZ&&x!==chunk.x*BLOCK+11)continue;
          // One draw per arrival, including a declined crossing.
          const attempt=this.rng()<CROSSING_CHANCE;
          if(!attempt)continue;
          const dx=at.facingX,dz=at.facingZ;
          const target=this.chunks.get(`${chunk.x+dx},${chunk.z+dz}`);
          if(!target||target.river)continue;
          p.walkTime+=remaining/p.speed;
          p.crossing={x,z,dx,dz,distance:0,target,request:{x:x+dx*11,z:z+dz*11}};
        }
        const c=p.crossing;
        if(!c)continue;
        handled.add(p);
        if(!c.started){
          if(!traffic.canCross(c.request)){p.stuckTime=0;continue;}
          c.started=true;
        }
        const before=pedestrian(chunk,p,time),y=c.yielding;
        const blocked=after=>crossesAny(before,after,blockers)||crossingBlocked(p,before,after);
        const point=(distance,offset)=>({x:c.x+c.dx*distance-c.dz*offset,z:c.z+c.dz*distance-c.dx*offset});
        const direction=c.returning?-1:1,offset=c.offset??0;
        let nextOffset=offset,distance=c.distance;
        if(y){
          const partner=crossingPeople.find(q=>q.walker===y.partner);
          if(y.stage==='wait'&&partner?.walker.crossing?.distance!==y.partnerDistance){
            y.partnerDistance=partner?.walker.crossing?.distance;p.stuckTime=0;
          }
          if(y.stage==='wait'&&(!partner||(partner.x-before.x)*c.dx+(partner.z-before.z)*c.dz < -1.3))y.stage='back';
          if(y.stage==='out')nextOffset=Math.min(1.3,offset+dt*1.8);
          if(y.stage==='back')nextOffset=Math.max(0,offset-dt*1.8);
        }else{
          distance=Math.max(0,Math.min(22,c.distance+direction*p.speed*dt));
          if(distance===c.distance)nextOffset=Math.max(0,offset-dt*1.8);
        }
        if(blocked(point(distance,nextOffset))||y?.stage==='wait'){
          if(!retryBlockedWalker(p,dt))continue;
          distance=Math.max(0,Math.min(22,c.distance-direction*p.speed*dt));
          nextOffset=offset;
          if(blocked(point(distance,offset)))continue;
          c.returning=!c.returning;
          delete c.yielding;
        }else p.stuckTime=0;
        c.distance=distance;c.offset=nextOffset;p.walkTime+=dt;
        if(c.yielding){
          if(y.stage==='out'&&nextOffset===1.3)y.stage='wait';
          if(y.stage==='back'&&nextOffset===0)delete c.yielding;
        }
        if(!nextOffset&&!c.yielding&&(c.returning?distance===0:distance===22))transfers.push({chunk,p,c});
      }finally{if(positions&&handled.has(p))positions.set(p,pedestrian(chunk,p,time));}
    }
    for(const {chunk,p,c} of transfers){
      const destination=c.returning?chunk:c.target;
      if(destination!==chunk){chunk.people.splice(chunk.people.indexOf(p),1);destination.people.push(p);}
      finishCrossing(p,c,destination);p.crossingExit=true;
    }
    return handled;
  }
  // Returns {walker, place} for each walker on the promenade or a footpath
  // that the player is standing in the way of.
  advancePedestrians(dt,player,time,speaker=null,traffic=null,others=[]) {
    const blockers=[player,...others];
    ageCarriedIceCreams(this,dt);
    const crossingWalkers=traffic?this.advanceCrossings(dt,player,time,traffic,others):new Set();
    const crossingPositions=[];
    if(crossingWalkers.size){
      for(const chunk of this.chunks.values())for(const walker of chunk.people){
        if(crossingWalkers.has(walker))crossingPositions.push(pedestrian(chunk,walker,time));
      }
    }
    const heldInPlace=advanceRiverPeople(this,dt,player,time,speaker,others);
    const riverCells=new Map();
    for(const chunk of this.chunks.values())for(const walker of chunk.people)if(walker.riverMotion){
      const q=pedestrian(chunk,walker,time);
      const key=`${Math.floor(q.x/4)},${Math.floor(q.z/4)}`;
      if(!riverCells.has(key))riverCells.set(key,[]);riverCells.get(key).push(q);
    }
    const riverBlocked=(before,after)=>{
      if(!riverCells.size)return false;
      const ground=groundHeight(after.x,after.z);
      for(let x=Math.floor((Math.min(before.x,after.x)-PERSON_CLEARANCE)/4);x<=Math.floor((Math.max(before.x,after.x)+PERSON_CLEARANCE)/4);x++)
        for(let z=Math.floor((Math.min(before.z,after.z)-PERSON_CLEARANCE)/4);z<=Math.floor((Math.max(before.z,after.z)+PERSON_CLEARANCE)/4);z++)
          if((riverCells.get(`${x},${z}`)??[]).some(q=>Math.abs(q.ground-ground)<1.5&&crossesPerson(before,after,q)))return true;
      return false;
    };
    // Keep an encounter stopped until the player clears every participant's
    // forward route, even if they have already cleared the original speaker.
    this.conversationWaiters??=new Map();
    const waiters=this.conversationWaiters,walkers=new Map();
    for(const chunk of this.chunks.values())for(const p of chunk.people){
      p.walkTime??=time-dt;
      walkers.set(p,chunk);
    }
    for(const p of waiters.keys())if(!walkers.has(p))waiters.delete(p);
    const routeBlocked=(p,chunk,clearance)=>{
      const a=pedestrian(chunk,p,time);
      if(player.riverWalk&&Math.abs(groundHeight(a.x,a.z)-groundHeight(player.x,player.z,true))>1.5)return false;
      return crossesPerson(a,{x:a.x+a.facingX*4,z:a.z+a.facingZ*4},player,clearance);
    };
    if(waiters.size&&![...waiters].some(([p,chunk])=>routeBlocked(p,chunk,1.6)))waiters.clear();
    const speakerChunk=walkers.get(speaker);
    if(speakerChunk&&routeBlocked(speaker,speakerChunk,1.6))waiters.set(speaker,speakerChunk);
    if(waiters.size){
      for(const [p,chunk] of walkers){
        const at=pedestrian(chunk,p,time);
        // Extra space around the player leaves an exit between approaching NPCs.
        if(Math.hypot(at.x-player.x,at.z-player.z)<=2.4+p.speed*dt&&routeBlocked(p,chunk,1.6))waiters.set(p,chunk);
      }
    }
    // Reuse scratch storage across chunks and frames. It contains no
    // walker references once this movement phase has finished.
    const scratch=this.pedestrianScratch??={pairs:createPedestrianPairScratch(),positions:new Map(),stationary:[],stationaryPool:[]};
    // Sidewalk loops in separate blocks are at least 22 units apart.
    for(const chunk of this.chunks.values()){
      const people=chunk.people.filter(p=>!p.riverMotion);
      if(!people.length)continue;
      for(const p of people)p.walkTime??=time-dt;
      const positions=scratch.positions;positions.clear();
      const at=p=>{
        if(!positions.has(p))positions.set(p,pedestrian(chunk,p,time));
        return positions.get(p);
      };
      const stationaryPairs=clearance=>{
        const moves=scratch.stationary;moves.length=0;
        for(let i=0;i<people.length;i++){
          const move=scratch.stationaryPool[i]??={before:null,after:null};
          move.before=move.after=at(people[i]);moves.push(move);
        }
        return pedestrianPairs(moves,clearance,scratch.pairs);
      };
      // Reserve one yielding pedestrian per encounter. Their route clock stays
      // frozen until they have stepped out, let the other pass, and returned.
      for(const [i,j] of stationaryPairs(1.2)){
        const a=people[i],b=people[j];
        if(crossingWalkers.has(a)||crossingWalkers.has(b)||waiters.has(a)||waiters.has(b)||a.yielding||b.yielding||a.detour||b.detour||a.reverse===b.reverse)continue;
        const pa=at(a),pb=at(b);
        const gap=Math.hypot(pa.x-pb.x,pa.z-pb.z);
        if(gap>1.2)continue;
        const na=pedestrian(chunk,{...a,walkTime:a.walkTime+.05},time);
        const nb=pedestrian(chunk,{...b,walkTime:b.walkTime+.05},time);
        if(Math.hypot(na.x-nb.x,na.z-nb.z)>=gap)continue;
        // Always choose the forward walker, independent of array order.
        const p=a.reverse?b:a,partner=p===a?b:a;
        const {side}=pedestrianRoute(chunk,p,p.walkTime);
        const dx=[0,1,0,-1][side],dz=[-1,0,1,0][side];
        const origin=at(p),target={x:origin.x+dx*1.3,z:origin.z+dz*1.3};
        if(crossesAny(origin,target,blockers)||people.some(q=>q!==p&&crossesPerson(origin,target,at(q))))continue;
        p.yielding={dx,dz,offset:0,stage:'out',partner,partnerTime:partner.walkTime,passDistance:gap+1.2};
      }
      // Recover interrupted sidesteps too: their route clocks are deliberately
      // frozen, so ordinary blocked-walker recovery cannot release them.
      for(const p of people){
        const y=p.yielding;
        if(!y||waiters.has(p))continue;
        if(y.stage==='wait'&&y.lastPartnerTime!==y.partner?.walkTime){
          y.lastPartnerTime=y.partner?.walkTime;p.stuckTime=0;
        }
        if((p.stuckTime??0)>=PEDESTRIAN_RETRY_INTERVAL){
          if(y.stage==='out')y.stage='back';
          else if(y.stage==='wait')y.stage='back';
          else if(y.stage==='back')y.stage='escape';
        }
        if(y.stage==='escape'){
          const origin=at(p),target=pedestrian(chunk,{...p,yielding:undefined},time);
          if(!crossesAny(origin,target,blockers)&&!people.some(q=>q!==p&&crossesPerson(origin,target,at(q))))y.stage='back';
        }
        if(y.stage==='back'&&y.offset===0){delete p.yielding;p.stuckTime=0;}
      }
      const moves=people.filter(p=>!crossingWalkers.has(p)).map(p=>{
        p.walkTime??=time-dt;
        const before=at(p);
        const y=p.yielding;
        const waitingForSideStep=people.some(q=>q.yielding?.partner===p&&q.yielding.stage==='out');
        if(y?.stage==='wait'&&y.partner&&(y.partner.walkTime-y.partnerTime)*y.partner.speed>=y.passDistance)y.stage='back';
        const offset=y?(y.stage==='out'?Math.min(1.3,y.offset+dt*1.8):y.stage==='back'?Math.max(0,y.offset-dt*1.8):y.offset):0;
        // Turning onto or off the footpath is part of the planned step, so the
        // collision checks below see where the walker will really be.
        const route=!y&&!waitingForSideStep&&chunk.park?this.footpathStep(chunk,p,dt):null;
        const after=pedestrian(chunk,{...p,...route,walkTime:p.walkTime+((y&&y.stage!=='escape')||waitingForSideStep?0:dt),yielding:y?{...y,offset}:undefined},time);
        const held=waiters.has(p)||crossesPlayer(before,after,player);
        return {p,before,after,offset,waitingForSideStep,route,held,blocked:held||crossesAny(before,after,others)||this.solid(after.x,after.z)||crossingPositions.some(q=>crossesPerson(before,after,q))||riverBlocked(before,after)};
      });
      // Walkers with lines for their place stay to talk while the player blocks them.
      const talking=new Set();
      for(const move of moves){
        const place=walkerPlace(chunk,move.p);
        if(!move.held||!place)continue;
        heldInPlace.push({walker:move.p,place});
        if(placeLines(move.p.type,place).length)talking.add(move.p);
      }
      // Resolve from one shared snapshot. Repeat so a stop propagates backwards
      // through a queue in this frame, regardless of array order.
      if(!pedestrianCollisionKernel(moves,PERSON_CLEARANCE)){
        const collisionPairs=pedestrianPairs(moves,PERSON_CLEARANCE,scratch.pairs);
        let changed=true;
        while(changed){
          changed=false;
          for(const [i,j] of collisionPairs){
            const a=moves[i],b=moves[j];
            const endA=a.blocked?a.before:a.after,endB=b.blocked?b.before:b.after;
            if(!crossesPerson(
              {x:a.before.x-b.before.x,z:a.before.z-b.before.z},
              {x:endA.x-endB.x,z:endA.z-endB.z},{x:0,z:0}))continue;
            const va={x:a.after.x-a.before.x,z:a.after.z-a.before.z};
            const vb={x:b.after.x-b.before.x,z:b.after.z-b.before.z};
            let stop=[a,b];
            if(va.x*vb.x+va.z*vb.z>0){
              // Same direction: only the follower yields, so a faster follower
              // cannot permanently pin the pedestrian in front of them.
              const aBehind=(b.before.x-a.before.x)*(va.x+vb.x)+(b.before.z-a.before.z)*(va.z+vb.z)>0;
              stop=[aBehind?a:b];
            }
            for(const move of stop)if(!move.blocked){move.blocked=true;changed=true;}
          }
        }
      }
      // Detect a sustained pedestrian deadlock, including a stalled sidestep.
      for(const move of moves){
        const moving=!move.blocked&&Math.hypot(move.after.x-move.before.x,move.after.z-move.before.z)>1e-6;
        move.p.stuckTime=moving?0:(move.p.stuckTime??0)+dt;
        move.p.turnCooldown=Math.max(0,(move.p.turnCooldown??0)-dt);
      }
      for(const move of moves)if(!move.blocked){
        const y=move.p.yielding;
        if(!y){
          if(move.waitingForSideStep)continue;
          move.p.walkTime+=dt;
          if(move.route){Object.assign(move.p,move.route);if(!move.p.detour)delete move.p.detour;delete move.p.footpathChoice;}
          continue;
        }
        if(y.stage==='escape')move.p.walkTime+=dt;
        y.offset=move.offset;
        if(y.stage==='out'&&y.offset===1.3)y.stage='wait';
        if(y.stage==='back'&&y.offset===0)delete move.p.yielding;
      }
      positions.clear();
      const turnAround=p=>{
        if(crossingWalkers.has(p)||waiters.has(p)||(p.yielding&&p.yielding.stage!=='escape')||p.turnCooldown||p.stuckTime<PEDESTRIAN_RETRY_INTERVAL||talking.has(p))return false;
        // On the footpath, walk back the way they came.
        const turned=p.detour?{detour:reverseDetour(p.detour,p)}:{phase:mod(p.phase+2*p.walkTime*p.speed*(p.reverse?-1:1),chunk.river?552:168),reverse:!p.reverse};
        const origin=at(p);
        const next=pedestrian(chunk,{...p,...turned,walkTime:p.walkTime+.2},time);
        if(this.solid(next.x,next.z)||riverBlocked(origin,next)||crossingPositions.some(q=>crossesPerson(origin,next,q))||crossesAny(origin,next,blockers)||people.some(q=>q!==p&&crossesPerson(origin,next,at(q))))return false;
        Object.assign(p,turned);positions.delete(p);p.stuckTime=0;p.turnCooldown=3;delete p.footpathChoice;
        return true;
      };
      // Retry each blocked walker independently. When the rear is occupied,
      // only the free end can turn until it has walked far enough away.
      for(const {p} of moves)if(p.stuckTime>=PEDESTRIAN_RETRY_INTERVAL&&!p.turnCooldown){
        if(!turnAround(p)&&(!p.yielding||p.yielding.stage==='escape'))p.stuckTime=0;
      }
    }
    scratch.positions.clear();
    for(const move of scratch.stationaryPool)move.before=move.after=null;
    return heldInPlace;
  }
  // Plans a walker's next dt on a park block: the state to adopt if the step
  // goes ahead, or null to keep walking as before. A choice made at a blocked
  // step is kept, so waiting at a junction does not roll the dice again.
  footpathStep(chunk,p,dt) {
    const walkTime=p.walkTime+dt,step=dt*p.speed;
    if(p.detour){
      const walked=(walkTime-p.detour.start)*p.speed;
      if(walked<p.detour.total)return null;
      // Back on the sidewalk at the far end, heading left or right at random.
      p.footpathChoice??={reverse:this.rng()<FOOTPATH_EXIT_REVERSE_CHANCE};
      const {reverse}=p.footpathChoice,dir=reverse?-1:1;
      return {detour:undefined,reverse,phase:p.detour.exit+(walked-p.detour.total)*dir-walkTime*p.speed*dir};
    }
    // Did this step reach a footpath end? Ties at the start of a step do not
    // count, so a walker leaving the footpath does not decide again at once.
    const dir=p.reverse?-1:1,now=mod(p.phase+walkTime*p.speed*dir,168);
    for(const junction of footpathJunctions(chunk)){
      const passed=mod((junction.at-now)*-dir,168);
      if(passed>=step-1e-9)continue;
      if(p.footpathChoice?.at!==junction.at)p.footpathChoice={at:junction.at,take:this.rng()<FOOTPATH_CHANCE};
      if(!p.footpathChoice.take)return {};
      const detour=footpathDetour(chunk,junction.end);
      detour.start=walkTime-passed/p.speed;
      return {detour};
    }
    return null;
  }
  // Bumped people are also added to the optional bumped list.
  move(p,dx,dz,people=[],bumped=[],cars=[],bumpedCars=[],onClerkBump) {
    let bumpedPedestrian=false;
    const reach=Math.hypot(dx,dz)+STREET_BUMP_RADIUS;
    const nearby=people.filter(person=>Math.abs((person.ground??groundHeight(person.x,person.z))-groundHeight(p.x,p.z,p.riverWalk))<1.5&&Math.hypot(person.x-p.x,person.z-p.z)<=reach);
    const approachesFace=(x,face,radius)=>{
      const from=p.x-face,to=x-face;
      return Math.abs(to)<radius&&(Math.abs(to)<Math.abs(from)||from*to<0);
    };
    const blocked=(x,z)=>{
      const at=riverWalkPosition(x,z),gate=at&&hasRiverStairs(x)&&at.lx>=RIVER_STAIRS.landing+.45&&at.lx<=RIVER_STAIRS.start-.45&&at.d>=-.5&&at.d<=RIVER_STAIRS.width;
      const before=groundHeight(p.x,p.z,p.riverWalk);
      if(p.riverWalk){
        if(!at||(!gate&&(at.d<.45||at.d>RIVER_WALK_WIDTH-.45)))return true;
        const chunk=this.chunks.get(`${Math.floor(x/BLOCK)},${Math.floor(z/BLOCK)}`);
        const benches=chunk?.riverBenches??riverBenches({x:Math.floor(x/BLOCK),z:Math.floor(z/BLOCK),riverStart:riverStart(Math.floor(z/BLOCK))});
        if(benches.some(b=>Math.abs(x-b.x)<1.45&&Math.abs(z-b.z)<.75))return true;
        if(hasRiverStairs(x)&&at.d>=0&&at.d<=RIVER_STAIRS.width+.45){
          const rear=x-at.lx+RIVER_STAIRS.landing;
          if(approachesFace(x,rear,.45))return true;
          const edge=at.bank+at.dir*RIVER_STAIRS.width;
          const feet=p.riverFall?.height??before;
          if((p.z-edge)*at.dir>=0&&(z-p.z)*at.dir<=0&&at.d<RIVER_STAIRS.width+.45&&
            riverWalkHeight(x,edge)>feet+Math.abs(RIVER_WALK_HEIGHT)/RIVER_STAIRS.steps+.01)return true;
        }
        if(riverWalkHeight(x,z)-before>Math.abs(RIVER_WALK_HEIGHT)/RIVER_STAIRS.steps+.01)return true;
      }else if(!gate&&this.solid(x,z,.45,x!==p.x||z!==p.z?onClerkBump:undefined))return true;
      const height=groundHeight(x,z,p.riverWalk||gate&&at.d>=0);
      if(at){
        const street=Math.round(x/BLOCK),start=riverStart(Math.floor(z/BLOCK))*BLOCK;
        // Include the player's radius around the bridge fascia and railing.
        // Lower-path walkers can still pass beneath the entire structure.
        const side=street*BLOCK+(x<street*BLOCK?-14:14);
        if(hasBridge(street)&&Math.abs(x-side)<.55&&z>=start+18-.45&&z<=start+110+.45){
          const deck=bridgeHeight(Math.max(start+18,Math.min(start+110,z)));
          // Test lateral steps at the player's current height. The destination
          // may already be off the deck, where groundHeight returns zero.
          const feet=x===p.x?height:p.riverFall?.height??before;
          if(feet<deck+1.2&&feet+1.65>deck-1.4&&
            (x===p.x||approachesFace(x,side,.55)))return true;
        }
      }
      const car=cars.find(car=>car.waiting&&Math.abs(groundHeight(car.x,car.z)-height)<1.5&&Math.abs(x-car.x)<(car.axis?2.8:1.5)&&Math.abs(z-car.z)<(car.axis?1.5:2.8));
      if(car){if(!bumpedCars.includes(car))bumpedCars.push(car);return true;}
      const hit=x!==p.x||z!==p.z?nearby.filter(person=>
        Math.hypot(x-person.x,z-person.z)<=Math.hypot(p.x-person.x,p.z-person.z)&&
        crossesPerson(p,{x,z},person,STREET_BUMP_RADIUS)):[];
      if(hit.length){
        for(const person of hit)if(!bumped.includes(person))bumped.push(person);
        bumpedPedestrian=true;
      }
      return nearby.some(person=>crossesPlayer(p,{x,z},person));
    };
    const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.3));
    const layer=()=>{
      const at=riverWalkPosition(p.x,p.z);
      if(at&&at.d>=0&&(p.riverWalk||hasRiverStairs(p.x)&&at.lx>=RIVER_STAIRS.landing+.45&&at.lx<=RIVER_STAIRS.start-.45&&at.d<=RIVER_STAIRS.width))p.riverWalk=true;
      else if(p.riverWalk)delete p.riverWalk;
    };
    const moveAxis=(x,z)=>{
      if(blocked(x,z))return;
      const before=groundHeight(p.x,p.z,p.riverWalk);
      p.x=x;p.z=z;layer();
      const after=groundHeight(p.x,p.z,p.riverWalk);
      if(p.riverWalk&&before-after>Math.abs(RIVER_WALK_HEIGHT)/RIVER_STAIRS.steps+.01&&!p.riverFall)
        p.riverFall={height:before,start:before,velocity:0};
    };
    for(let i=0;i<steps;i++){
      moveAxis(p.x+dx/steps,p.z);
      moveAxis(p.x,p.z+dz/steps);
    }
    return bumpedPedestrian;
  }
}
// Shortest distance from a point to the footpath's centre line.
export function pathDistance(path,x,z){
  let best=Infinity;
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],dx=b.x-a.x,dz=b.z-a.z,length=dx*dx+dz*dz;
    const t=length?Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/length)):0;
    best=Math.min(best,Math.hypot(a.x+dx*t-x,a.z+dz*t-z));
  }
  return best;
}
// The lawn spans local 14..50. A winding footpath joins two opposite sidewalks,
// meeting each one squarely. "along" runs between those sidewalks.
function parkLayout(x,z,r){
  const axis=Math.floor(r()*2),half=PARK_PATH_WIDTH/2;
  const at=(along,across)=>axis?{x:x*BLOCK+across,z:z*BLOCK+along}:{x:x*BLOCK+along,z:z*BLOCK+across};
  // Bends on either side of the middle make an S; on the same side, a C.
  // Their size keeps every curve wider than the path, so its edges never fold.
  const bend=r()<.5?-1:1,mid=32+(r()-.5)*4;
  const keys=r()<.6
    ?[[14,mid-bend*r()*3],[26,mid+bend*(4.5+r()*2.5)],[38,mid-bend*(4.5+r()*2.5)],[50,mid+bend*r()*3]]
    :[[14,mid-bend*(1+r()*3)],[26,mid+bend*(5+r()*3)],[38,mid+bend*(5+r()*3)],[50,mid-bend*(1+r()*3)]];
  // Hermite segments through the key points; the ends leave the sidewalks squarely.
  const tangents=keys.map((k,i)=>i===0||i===keys.length-1?[18,0]:[(keys[i+1][0]-keys[i-1][0])/2,(keys[i+1][1]-keys[i-1][1])/2]);
  const path=[];
  for(let i=0;i<keys.length-1;i++)for(let step=i?1:0;step<=10;step++){
    const t=step/10,h00=2*t**3-3*t**2+1,h10=t**3-2*t**2+t,h01=-2*t**3+3*t**2,h11=t**3-t**2;
    const along=h00*keys[i][0]+h10*tangents[i][0]+h01*keys[i+1][0]+h11*tangents[i+1][0];
    const across=h00*keys[i][1]+h10*tangents[i][1]+h01*keys[i+1][1]+h11*tangents[i+1][1];
    path.push(at(along,across));
  }
  // Benches sit beside the path, parallel to it, with their backs away from it.
  const benches=[],inLawn=(px,pz)=>px-x*BLOCK>=15&&px-x*BLOCK<=49&&pz-z*BLOCK>=15&&pz-z*BLOCK<=49;
  for(const range of [[6,12],[18,24]])for(let tries=0;tries<12;tries++){
    const i=range[0]+Math.floor(r()*(range[1]-range[0])),side=r()<.5?-1:1;
    const a=path[i-1],b=path[i+1],length=Math.hypot(b.x-a.x,b.z-a.z);
    const tx=(b.x-a.x)/length,tz=(b.z-a.z)/length,nx=-tz*side,nz=tx*side;
    const bench={x:path[i].x+nx*(half+.65),z:path[i].z+nz*(half+.65),tx,tz,nx,nz};
    const corners=[[-1.08,-.3],[1.08,-.3],[-1.08,.3],[1.08,.3]].map(([u,v])=>({x:bench.x+tx*u+nx*v,z:bench.z+tz*u+nz*v}));
    if(corners.some(c=>!inLawn(c.x,c.z)||pathDistance(path,c.x,c.z)<half+.2))continue;
    benches.push(bench);break;
  }
  // Parks away from the river have a fingerpost on the lawn's river-side edge,
  // read face-on from the street along that edge.
  const bearing=riverBearing(z);
  let sign=null;
  if(bearing.blocks>1)for(const lx of [17,47,20,44,23,41,26,38,29,35,32]){
    const pole={x:x*BLOCK+lx,z:z*BLOCK+(bearing.dz>0?47:17),dz:bearing.dz};
    const tip={x:pole.x,z:pole.z+pole.dz*RIVER_SIGN.reach};
    if(pathDistance(path,pole.x,pole.z)<half+1||pathDistance(path,tip.x,tip.z)<half+.3)continue;
    if(benches.some(b=>Math.hypot(b.x-pole.x,b.z-pole.z)<2.2||Math.hypot(b.x-tip.x,b.z-tip.z)<1.6))continue;
    sign=pole;break;
  }
  // Pines stand 16-22 units tall. Their lowest boughs start above head height,
  // so only trunks block walking; boughs may overhang the path.
  const trees=[],count=3+Math.floor(r()*3);
  for(let tries=0;trees.length<count&&tries<200;tries++){
    const along=17+r()*30,across=17+r()*30,scale=.9+r()*.3,p=at(along,across);
    const crown=3.6*scale,radius=.45*scale;
    if(pathDistance(path,p.x,p.z)<half+1.2)continue;
    if(benches.some(b=>Math.hypot(b.x-p.x,b.z-p.z)<2.6))continue;
    // Boughs stay clear of the sign, so it stands against the sky.
    if(sign&&Math.hypot(sign.x-p.x,sign.z-p.z)<crown+.5)continue;
    if(trees.some(t=>Math.hypot(t.x-p.x,t.z-p.z)<t.crown+crown))continue;
    trees.push({...p,scale,crown,radius});
  }
  // A few fallen cones lie on the grass beneath each pine, never on the path.
  const cones=[];
  for(const t of trees)for(let placed=0,count=1+Math.floor(r()*2),tries=0;placed<count&&tries<10;tries++){
    const angle=r()*Math.PI*2,distance=(1+r()*2.2)*t.scale,cx=t.x+Math.cos(angle)*distance,cz=t.z+Math.sin(angle)*distance;
    const cone={x:cx,z:cz,angle:r()*Math.PI*2,length:.16+r()*.08,radius:.055+r()*.02};
    if(!inLawn(cx,cz)||pathDistance(path,cx,cz)<half+.3)continue;
    if(benches.some(b=>Math.hypot(b.x-cx,b.z-cz)<1.3))continue;
    cones.push(cone);placed++;
  }
  // Sample the same lawn area as trees, without favouring the footpath.
  const bushes=[];
  for(let tries=0;!bushes.length&&tries<200;tries++){
    const bush={...at(17+r()*30,17+r()*30),radius:1.2,stage:0};
    const gap=pathDistance(path,bush.x,bush.z);
    if(gap<half+1.5)continue;
    if(trees.some(t=>Math.hypot(t.x-bush.x,t.z-bush.z)<t.radius+2))continue;
    if(benches.some(b=>Math.hypot(b.x-bush.x,b.z-bush.z)<3))continue;
    if(sign&&Math.hypot(sign.x-bush.x,sign.z-bush.z)<3)continue;
    bushes.push(bush);
  }
  return {axis,path,benches,trees,cones,sign,bushes};
}
// Loop positions of the sidewalk points level with each footpath end.
export function footpathJunctions(chunk){
  const {axis,path}=chunk.park,lx=q=>q.x-chunk.x*BLOCK,lz=q=>q.z-chunk.z*BLOCK;
  const first=path[0],last=path.at(-1);
  // Axis 0 joins the x=11 and x=53 sidewalks; axis 1 joins z=11 and z=53.
  return axis
    ?[{end:0,at:lx(first)-11},{end:1,at:84+53-lx(last)}]
    :[{end:0,at:126+53-lz(first)},{end:1,at:42+lz(last)-11}];
}
// The walk from one sidewalk, along the whole footpath, to the opposite one.
function footpathDetour(chunk,end){
  const {axis,path}=chunk.park,points=end?[...path].reverse():[...path];
  const out=(q,toward)=>axis?{x:q.x,z:q.z+toward*3}:{x:q.x+toward*3,z:q.z};
  const outward=end?1:-1;
  points.unshift(out(points[0],outward));points.push(out(points.at(-1),-outward));
  const lengths=[0];
  for(let i=1;i<points.length;i++)lengths.push(lengths[i-1]+Math.hypot(points[i].x-points[i-1].x,points[i].z-points[i-1].z));
  const exit=footpathJunctions(chunk)[1-end].at;
  return {points,lengths,total:lengths.at(-1),exit,entry:footpathJunctions(chunk)[end].at};
}
const detourDistance=(detour,p)=>(p.walkTime-detour.start)*p.speed;
function reverseDetour(detour,p){
  const walked=Math.min(detour.total,detourDistance(detour,p));
  const points=[...detour.points].reverse(),lengths=detour.lengths.map(l=>detour.total-l).reverse();
  return {points,lengths,total:detour.total,exit:detour.entry,entry:detour.exit,start:p.walkTime-(detour.total-walked)/p.speed};
}
function detourPosition(detour,distance){
  const d=Math.max(0,Math.min(detour.total,distance)),{points,lengths}=detour;
  let i=1;
  while(i<points.length-1&&lengths[i]<d)i++;
  const a=points[i-1],b=points[i],t=(d-lengths[i-1])/((lengths[i]-lengths[i-1])||1);
  const length=Math.hypot(b.x-a.x,b.z-a.z)||1;
  return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,facingX:(b.x-a.x)/length,facingZ:(b.z-a.z)/length};
}
// The route walks the sides width, length, width, length in turn. routeSide
// returns the side and leaves the distance along it in routeT, so the hot
// pedestrian() path allocates nothing but its result.
let routeT=0;
function routeSide(width,length,p,time){
  let t=mod(p.phase+time*p.speed*(p.reverse?-1:1),2*(width+length)),side=0;
  if(t>=width){t-=width;side=1;
    if(t>=length){t-=length;side=2;
      if(t>=width){t-=width;side=3;}}}
  routeT=t;
  return side;
}
function pedestrianRoute(chunk,p,time){
  const length=chunk.river?106:42;
  const width=chunk.river?170:42;
  const side=routeSide(width,length,p,time);
  return {side,t:routeT,length,width};
}
const ROUTE_FACING_X=[1,0,-1,0],ROUTE_FACING_Z=[0,1,0,-1];
export function pedestrian(chunk,p,time) {
  time=p.walkTime??time;
  if(p.riverMotion)return riverPerson(chunk,p);
  if(p.crossing){
    const c=p.crossing;
    return {x:c.x+c.dx*c.distance-c.dz*(c.offset??0),z:c.z+c.dz*c.distance-c.dx*(c.offset??0),facingX:c.dx*(c.returning?-1:1),facingZ:c.dz*(c.returning?-1:1),type:p.type,frame:c.started?Math.floor(time*p.speed*5+p.phase)%4:0,variant:p.variant};
  }
  if(p.detour){
    const at=detourPosition(p.detour,(time-p.detour.start)*p.speed);
    return {...at,type:p.type,frame:Math.floor(time*p.speed*5+p.phase)%4,variant:p.variant};
  }
  const length=chunk.river?106:42,width=chunk.river?170:42;
  const side=routeSide(width,length,p,time),t=routeT;
  const along=side===0?11+t:side===1?11+width:side===2?11+width-t:11;
  const across=side===0?11:side===1?11+t:side===2?11+length:11+length-t;
  return {x:chunk.x*64+along+(p.yielding?p.yielding.dx*p.yielding.offset:0),z:(chunk.river?chunk.riverStart:chunk.z)*64+across+(p.yielding?p.yielding.dz*p.yielding.offset:0),facingX:ROUTE_FACING_X[side]*(p.reverse?-1:1),facingZ:ROUTE_FACING_Z[side]*(p.reverse?-1:1),type:p.type,frame:Math.floor(time*p.speed*5+p.phase)%4,variant:p.variant};
}
export function pedestrianShowsBack(person,viewer) {
  return (viewer.x-person.x)*person.facingX+(viewer.z-person.z)*person.facingZ<0;
}
export function traffic(chunk,time) {
  const cars=[];
  // Identify each car in the moving stream so its colour survives tile crossings.
  for(let axis=0;axis<2;axis++)for(let dir=-1;dir<=1;dir+=2){
    // The street through the middle of a wide river is removed.
    if(!axis&&isRiverRow(chunk.z)&&!hasBridge(chunk.x))continue;
    if(axis&&isRiverRow(chunk.z)&&chunk.z!==riverStart(chunk.z))continue;
    const lane=axis?chunk.z:chunk.x, phase=time*10*dir+lane*17+dir*13;
    // Stable per-car jitter gives normal lanes 65–70m gaps (6.5–7s).
    // Bank roads retain their 64m stream, thinned to 128m by Traffic.
    const riverside=axis&&RIVER_ROWS.some(row=>lane===row||lane===row+2);
    const spacing=riverside?64:67.5,origin=(axis?chunk.x:chunk.z)*BLOCK;
    const offset=id=>riverside?0:random(Math.imul(id,1597334677)^Math.imul(lane,3812015801)^Math.imul(axis+1,958282807)^Math.imul(dir,1103515245))()*2.5;
    // Include a car whose jitter moves it across the nominal tile boundary.
    let carId=Math.ceil((origin-phase-(riverside?0:2.5))/spacing);
    let position=phase+carId*spacing+offset(carId);
    if(position<origin){carId++;position=phase+carId*spacing+offset(carId);}
    if(position>=origin+BLOCK)continue;
    const t=position-origin;
    const appearance=random(Math.imul(carId,73856093)^Math.imul(lane,19349663)^Math.imul(axis+1,83492791)^Math.imul(dir,2654435761));
    const colour=appearance();
    // Relative weights: normal 10, London taxi 1, hippie van 1, Mercedes 1.
    const model=appearance()*13;
    const type=model<1?'taxi':model<2?'hippie-van':model<3?'mercedes':'normal';
    cars.push({stream:`${axis}:${dir}:${lane}:${carId}`,x:chunk.x*64+(axis?t:dir*3),z:chunk.z*64+(axis?-dir*3:t),axis,dir,type,color:['#e94054','#397fe0','#f173bc','#43c18b'][Math.floor(colour*4)]});
  }
  return cars;
}
