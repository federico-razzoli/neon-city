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

import {entranceSide} from './entrances.js';
export const pubDrinks=[
  {name:'House Lager',pence:100,color:'#dba53d'},
  {name:'Amber Ale',pence:100,color:'#ac632c'},
  {name:'Dark Stout',pence:150,color:'#492c22'},
  {name:'Wheat Beer',pence:150,color:'#dfb957'},
  {name:'Orchard Cider',pence:200,color:'#e5b94d'},
  {name:'Grog',pence:300,color:'#814323',mug:true,note:'rum, lime &amp; spice · mug'}
];
const price=drink=>`£${(drink.pence/100).toFixed(2)}`;
export function showPubPrices(list){
  list.innerHTML=pubDrinks.map(drink=>`<div><dt>${drink.name}${drink.note?` <small>${drink.note}</small>`:''}</dt><dd>${price(drink)}</dd></div>`).join('');
}
export function bartenderOrderScript(talk,wallet,player){
  const order=talk.choices.order;
  const blocks=talk.script.slice();
  blocks[0]=blocks[0].map(option=>option===order?{...order,disabled:!!player.pubDrink}:option);
  blocks[order.next]=[...pubDrinks.map(drink=>({
    ask:`${drink.name.toUpperCase()}  ${price(drink)}`,
    disabled:wallet.pence<drink.pence,
    ends:true,
    answer(){
      wallet.pence-=drink.pence;
      player.pubDrink={drink,remaining:1};
      return [];
    }
  })),...blocks[order.next]];
  blocks[order.next].allowGifts=false;
  return blocks;
}
// Menus occupy the centre of every pub wall except the entrance wall.
export function facingPubMenu(player,buildings){
  for(const b of buildings){
    if(b.sign!=='NEON PUB')continue;
    const walls=[
      {x:b.x+b.w/2,z:b.z,nx:0,nz:-1},
      {x:b.x+b.w/2,z:b.z+b.d,nx:0,nz:1},
      {x:b.x,z:b.z+b.d/2,nx:-1,nz:0},
      {x:b.x+b.w,z:b.z+b.d/2,nx:1,nz:0},
    ];
    for(let side=0;side<walls.length;side++){
      if(side===entranceSide(b))continue;
      const wall=walls[side],dx=wall.x-player.x,dz=wall.z-player.z;
      const distance=Math.hypot(dx,dz);
      // Require the outside of this wall, close proximity and a centred view.
      if(dx*wall.nx+dz*wall.nz>=0||distance>3||distance<.01)continue;
      if((dx*Math.sin(player.angle)+dz*Math.cos(player.angle))/distance>=Math.cos(.22))return true;
    }
  }
  return false;
}
