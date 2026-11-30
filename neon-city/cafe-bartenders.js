// SPDX-License-Identifier: AGPL-3.0-only
import {drawCylinder,drawRod} from './pub-interior.js';

// Café uniforms and silhouettes, in local coordinates facing the customers (-Z).
const looks={
  'cafe-puffs':{skin:'#80513e',hair:'#302123',shirt:'#edbd69',apron:'#345d57',shoulder:.26,height:1.98},
  'cafe-bob':{skin:'#efc4ad',hair:'#603b30',shirt:'#a95556',apron:'#363f52',shoulder:.24,height:1.91},
  'cafe-oxford':{skin:'#d9a387',hair:'#493632',shirt:'#6587a1',apron:'#655244',shoulder:.31,height:2.07}
};

export function drawCafeBartender({box,face},at,type){
  const {skin,hair,shirt,apron,shoulder,height}=looks[type];
  const point=(x,y,z)=>({x:at.x+x,y:y*height,z:at.z+z});
  function block(x,y,z,w,h,d,color){box(at.x+x,y*height,at.z+z,w,h*height,d,color);}
  function round(x,y,z,r,h,color,topRadius=r){
    drawCylinder(face,at.x+x,y*height,at.z+z,r,h*height,color,color,topRadius);
  }
  function limb(a,b,r,color){drawRod(face,point(...a),point(...b),r,color);}
  for(const side of [-1,1]){
    const x=side*.13;
    if(type==='cafe-bob'){
      block(x-.08,.095,-.095,.16,.365,.21,'#39383e');
      block(x-.058,.04,-.04,.116,.056,.13,skin);
      block(x-.085,0,-.185,.17,.015,.30,'#564137');
      block(x-.072,.015,-.172,.144,.028,.27,skin);
      for(const strapZ of [-.115,-.015])block(x-.075,.016,strapZ,.15,.032,.03,'#965e44');
    }else{
      block(x-.08,.02,-.095,.16,.44,.21,'#39383e');
      block(x-.09,0,-.17,.18,.065,.29,'#302c2a');
    }
    limb([side*shoulder,.72,0],[side*(shoulder+.05),.58,-.045],.092,shirt);
    limb([side*(shoulder+.05),.58,-.045],[side*(shoulder-.02),.57,-.24],.066,skin);
  }
  block(-shoulder,.43,-.14,shoulder*2,.33,.29,shirt);
  block(-.22,.33,-.155,.44,.20,.31,apron);
  block(-.16,.50,-.163,.32,.18,.024,apron);
  for(const x of [-.13,.10])block(x,.67,-.16,.033,.09,.025,apron);
  block(-.09,.54,-.19,.18,.055,.015,'#81705e');
  round(0,.75,0,.085,.07,skin);
  round(0,.80,-.012,.136,.055,skin,.164);
  round(0,.855,-.012,.164,.105,skin);
  for(const x of [-.072,.045])block(x,.887,-.168,.028,.017,.017,'#312725');
  block(-.021,.85,-.185,.042,.038,.033,skin);
  block(-.037,.825,-.153,.074,.009,.016,'#9c6457');
  round(0,.942,0,.174,.053,hair,.15);
  if(type==='cafe-puffs'){
    for(const side of [-1,1]){
      round(side*.16,.952,.045,.082,.056,hair,.108);
      round(side*.16,1.008,.045,.108,.042,hair,.066);
      round(side*.155,.849,-.023,.021,.025,'#deb36a');
    }
    block(-.15,.946,-.143,.30,.022,.06,'#bd7149');
  }else if(type==='cafe-bob'){
    block(-.17,.78,.055,.34,.185,.13,hair);
    for(const x of [-.175,.125])block(x,.807,-.075,.05,.15,.18,hair);
    block(-.145,.924,-.162,.22,.035,.065,hair);
  }else{
    block(-.15,.963,-.145,.24,.047,.20,hair);
    for(const x of [-.10,.025])block(x,.728,-.155,.075,.035,.035,'#accaDA');
    for(const y of [.705,.735])block(-.009,y,-.165,.018,.01,.016,'#e5ddc8');
  }
}
