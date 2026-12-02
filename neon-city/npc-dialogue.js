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

import {venueDialogue} from './venue-dialogue.js';
import {characterPubLines} from './world.js?v=start-pub-1';

const pubIds={3:'punk-pub',15:'lisa-pub'};
export const pubLines=type=>venueDialogue()?.passive[pubIds[type]]??characterPubLines(type);

const TATTOOED_MAN={
  label:'Talk to the tattooed man',
  script:[
    {ask:'I LIKE YOUR TATTOOS!',answer:['NAH. THEY SUCK.']},
    {ask:'LIFE IS GOOD',answer:['SURE. IF YOU LIKE THINGS THAT SUCK.']},
    {ask:'BYE!',answer:['IT WAS GREAT TALKING TO YOU!'],ends:true},
  ],
  gifts:{
    'pastis-bottle':["PASTIS SUCKS. BUT I'D BE HAPPY TO ACCEPT SOME BEER."],
    flower:['THIS FLOWER SUCKS.','IT REALLY DOES.'],
    'pine-cone':['THIS PINE CONE SUCKS.','IT REALLY DOES.'],
  },
};
const PUNK_OUTDOOR_GIFTS={
  ticket:['WHAT DO YOU MEAN YOU HAVE A SURPRISE FOR ME?',
    'OK, YOU HAVE MY ATTENTION... MEET ME AT THE PUB!'],
  any:record=>'RADIOACTIVE_COWS_TICKET_MENTIONED' in record&&!('PUNK_GIRL_HAS_TICKET' in record)
    ?['THIS IS NOT A TICKET FOR THE RADIOACTIVE COWS SHOW!','FIND ME ONE, IF YOU WANT TO MARRY ME.']
    :['THANKS BUT NO THANKS.'],
};
const PUNK_GIRL={
  river:{
    label:'Talk to the punk girl',
    script:[
      [{ask:'I LOVE BLACK RIVER.',answer:['I LOVE IT, TOO.',"I WONDER IF IT'S RADIOACTIVE?"],next:1},
        {ask:'DO YOU COME HERE OFTEN?',answer:['YEAH. THIS PLACE IS SPECIAL.']},
        {ask:'BYE!',answer:['MOO-MOO-BYE!'],ends:true}],
      [{ask:"I DON'T THINK SO.",answer:["OH, WELL. IT'S STILL BEAUTIFUL."],next:0}],
    ],
    gifts:PUNK_OUTDOOR_GIFTS,
  },
  footpath:{
    label:'Talk to the punk girl',
    script:[
      {ask:'DO YOU LIKE THIS PARK?',answer:["YEAH. IT'S A BIT SMALL, THOUGH."]},
      {ask:'BYE!',answer:['MOO-MOO-BYE!'],ends:true},
    ],
    gifts:PUNK_OUTDOOR_GIFTS,
  },
};
// The interactive conversation each character opens, by place, once their
// place-specific lines are over.
const LAVATORY_ROBOT={
  label:'Talk to the robot',
  script:[
    {ask:'BUT HOW DO YOU PEE?',answer:["THAT'S A PRIVATE QUESTION."]},
    {ask:'YOU SAID... LADYBUGS?',answer:['YES. THE HIGHEST FORM OF LIFE IN YOUR GALAXY!']},
    {ask:'HAVE YOU SEEN OR HEARD ANYTHING UNUSUAL IN THE TOILET?',needs:'PUB_PARANORMAL_ACTIVITIES',answer:[
      'YES. A WEIRD GIRL SINGING A WEIRD SONG IN A CUBICLE.',
      "I DIDN'T GET EVERY WORD, BUT IT WAS ABOUT...",
      'A COW, I THINK.',
    ]},
    {ask:'BYE!',answer:['BYE!'],ends:true},
  ],
};
const FOLLOWUPS={
  11:{lavatory:LAVATORY_ROBOT},
  3:PUNK_GIRL,
  5:{pub:TATTOOED_MAN,river:TATTOOED_MAN,footpath:TATTOOED_MAN},
};
export const followupFor=(type,place)=>{
  if(place==='pub'&&pubIds[type])return venueDialogue()?.interactive[pubIds[type]]??null;
  return FOLLOWUPS[type]?.[place]??null;
};
