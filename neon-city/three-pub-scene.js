// SPDX-License-Identifier: AGPL-3.0-only
import {withRoundPrimitives} from './three-round-primitives.js';
import {characterHeight,characterGirth} from './world.js?v=start-pub-1';
import {Mesh,Scene} from './vendor/three/three.module.js';
import {createThreeSeatedCharacters} from './three-seated-characters.js';
import {CLOSE_WALL_VIEW,createThreeInteriorScene} from './three-interior-scene.js';
import {createThreePubObjects} from './three-pub-objects.js';
import {PUB,pubLegScale,PUB_SEATED_BASE,PUB_SEATING_SCALE,PUB_TABLE_HEIGHT,pubChairs,drawCounterClerk} from './pub-interior.js?v=bar-taps-1';

export function createThreePubScene({imageFor}={}){
  const heldScene=new Scene();
  const pub=createThreeInteriorScene({name:'pub',viewport:CLOSE_WALL_VIEW,imageFor,
    actorsFor:frame=>[frame.pubLife?.walker,frame.activeCompanion?.visible&&frame.activeCompanion.room==='pub'?frame.activeCompanion:null].filter(Boolean),
    actorView:(person,frame)=>({
      height:characterHeight(person.type),seated:person.seated,seatBase:PUB_SEATED_BASE,
      back:person.seated?(frame.player.z-person.z)*person.side>0:undefined
    }),
    createExtras({scene,room,builder,material}){
      const seated=createThreeSeatedCharacters();
      const objects=createThreePubObjects();room.add(objects.group);
      const chairs=pubChairs(),seats=new Map(),drinks=new Map();let actors=[],bartenderType;
      const bartender=new Mesh(undefined,material),beer=objects.createPint('pub-bar-beer');
      const playerGlass=objects.createPint('player-pub-drink');
      bartender.name='pub-bartender';scene.add(bartender,beer.group);
      for(const chair of chairs){const key=`${chair.tableIndex}:${chair.seat}`,drink=objects.createPint(`pub-drink-${key}`);drink.group.visible=false;drinks.set(key,drink);scene.add(drink.group);}
      return {
        actors:()=>actors,
        update(frame){
          if(bartenderType!==frame.bartenderType){
            bartenderType=frame.bartenderType;bartender.geometry.dispose();
            bartender.geometry=builder.build(withRoundPrimitives(helpers=>drawCounterClerk(helpers,PUB.bartender,bartenderType)));
          }
          const pint=frame.currentVenue.barBeer??PUB.barBeer;beer.set(pint.x,PUB.bar.height,pint.z,pint.dark);
          const order=frame.player.pubDrink,glass=playerGlass.group;
          glass.visible=!!order;
          if(order){
            const seat=frame.playerSeat;
            playerGlass.fill(order);
            if(seat?.tableIndex!=null){
              const table=PUB.tables[seat.tableIndex],side=seat.seat===0?-1:1;
              if(glass.parent!==scene)scene.add(glass);
              glass.position.set(table.x-side*.22*PUB_SEATING_SCALE,PUB_TABLE_HEIGHT,-(table.z+side*(table.radius-.45*PUB_SEATING_SCALE)));
              glass.rotation.set(0,0,0);
            }else{
              if(glass.parent!==heldScene)heldScene.add(glass);
              glass.position.set(frame.player.iceCream?-.46:.46,-.47,0);
              glass.rotation.set(.18,0,-.08);
            }
          }
          actors=[];
          for(const chair of chairs){
            const {tableIndex,seat}=chair,key=`${tableIndex}:${seat}`,patrons=frame.pubPatrons[tableIndex],type=patrons?.[seat],drink=drinks.get(key);
            drink.group.visible=type!=null;
            let entry=seats.get(key);
            if(type==null){
              if(entry){scene.remove(entry.mesh);seats.delete(key);}
              continue;
            }
            patrons.beerSides??=[Math.random()<.5?-1:1,Math.random()<.5?-1:1];
            patrons.beerDark??=[Math.random()<1/3,Math.random()<1/3];
            const variant=patrons.variants?.[seat]??0,side=patrons.beerSides[seat],dark=patrons.beerDark[seat],table=PUB.tables[tableIndex];
            drink.set(table.x+side*.65*PUB_SEATING_SCALE,PUB_TABLE_HEIGHT,table.z+(seat===0?-1:1)*(table.radius-.45*PUB_SEATING_SCALE),dark);
            const signature=JSON.stringify([type,variant]);
            if(entry?.signature!==signature){
              if(entry){scene.remove(entry.mesh);}
              const actor={x:chair.x+chair.w/2,z:chair.z+chair.d/2,type,variant,side:chair.side,id:`pub-seat-${key}`,seated:true};
              const mesh=new Mesh(seated.geometry(type,variant,chair.side),seated.material);
              const scale=pubLegScale(type);
              mesh.scale.set(scale*characterGirth(type),scale,scale);
              mesh.position.set(actor.x,PUB_SEATED_BASE-.55*scale,-actor.z);
              mesh.name=`pub-seat-${key}`;scene.add(mesh);entry={mesh,actor,signature};seats.set(key,entry);
            }
            actors.push(entry.actor);
          }
        },
        dispose(){heldScene.clear();bartender.geometry.dispose();seated.dispose();seats.clear();actors=[];objects.dispose();drinks.clear();}
      };
    }
  });
  return {...pub,heldScene};
}
