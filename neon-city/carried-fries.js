// SPDX-License-Identifier: AGPL-3.0-only
export function friesStage(food){
  if(!food||food.age>=30)return null;
  return food.age<10?'fries-full':food.age<20?'fries-half':'fries-last';
}
export function eatFries(person,dt){
  if(person.fries&&(person.fries.age+=dt)>=30)delete person.fries;
}
