// SPDX-License-Identifier: AGPL-3.0-only
import {estateFrontDoorCenter,estateStreetDoor} from './takeaway-frontage.js';

// The threshold is the local origin. All dimensions are in street world units.
export function drawEstateFrontage({face,box},span){
  const left=-span*estateFrontDoorCenter/80,right=left+span;
  const jamb=estateStreetDoor.width/2,head=estateStreetDoor.height,top=48/9;
  const enamel='#324e58',stone='#d6c8ae',metal='#9b8a74',sky='#8da8ab';
  function slab(x,y,w,h,front,color,thickness=.015){
    box(x,y,-front,w,h,thickness,color);
  }
  function shape(points,front,color){
    face(points.map(([x,y])=>({x,y,z:-front})),color);
  }
  function line(x,y,u,v,weight,front,color){
    const length=Math.hypot(u-x,v-y),ox=(v-y)*weight/(2*length),oy=(x-u)*weight/(2*length);
    shape([[x+ox,y+oy],[u+ox,v+oy],[u-ox,v-oy],[x-ox,y-oy]],front,color);
  }

  // A run of glazed display cases fits to the left of the existing doorway.
  // The narrow return on its right holds a single full-size property sheet.
  function display(start,end,count){
    const w=end-start,pitch=(w-.14)/count;
    slab(start,0,w,head,.04,enamel);
    slab(start+.065,.17,w-.13,head-.24,.065,'#647d82');
    for(let i=0;i<count;i++){
      const cx=start+.07+(i+.5)*pitch;
      const scale=Math.min(1,pitch/1.15),pw=1.03*scale,ph=1.44*scale;
      const x=cx-pw/2,y=(head-ph)/2+.04;
      function patch(u,v,a,b,front,color){slab(x+u*pw,y+v*ph,a*pw,b*ph,front,color,.002);}
      slab(x,y,pw,ph,.085,'#f6efdc');
      patch(.064,.35,.872,.58,.091,sky);
      patch(.064,.35,.872,.10,.094,'#93a081');
      const terraces=i%3+1,house=.69/terraces;
      for(let k=0;k<terraces;k++){
        const u=.155+k*house,eave=.62+(i%2)*.055;
        patch(u,.42,house,eave-.42,.098,['#d7b189','#c99178','#cebfa2'][i%3]);
        shape([[x+u*pw,y+eave*ph],[x+(u+house*.28)*pw,y+(eave+.14)*ph],
          [x+(u+house*.7)*pw,y+(eave+.14)*ph],[x+(u+house)*pw,y+eave*ph]],.102,'#715755');
        patch(u+house*.14,.49,house*.23,.079,.104,enamel);
        patch(u+house*.61,.42,house*.18,.14,.104,enamel);
      }
      patch(.07,.225,.48,.052,.091,enamel);
      patch(.07,.132,.78,.025,.091,metal);
      if(i>0)slab(start+.07+i*pitch-.012,.17,.024,head-.24,.11,metal);
    }
  }
  display(left,-jamb,Math.max(1,Math.round((-jamb-left)/1.25)));
  display(jamb,right,1);
  slab(-jamb,0,2*jamb,head,.065,'#a5b5b4',.055);
  slab(-.43,.82,.86,1.2,.08,'#829da2');
  slab(-.45,.96,.12,.035,.16,'#525e60',.08);

  // Letter strokes are laid out at a fixed aspect ratio within a fitted plaque.
  const letters={
    H:['0004','0222','2024'],O:['0020','2024','2404','0400'],
    M:['0004','0412','1224','2420'],E:['2000','0004','0424','0222'],
    S:['2404','0402','0222','2220','2000'],4:['0402','0222','2420'],
    A:['0003','0314','1423','2320','0121'],L:['0400','0020']
  };
  const name='HOMES 4 ALL',unit=.102,advance=.35;
  const textWidth=(name.length-1)*advance+2*unit,cx=(left+right)/2;
  const bandHeight=.66,base=head+.13;
  slab(left,head,span,bandHeight,.09,stone);
  slab(cx-textWidth/2-.18,head+.045,textWidth+.36,bandHeight-.09,.12,enamel);
  Array.from(name).forEach((ch,i)=>{
    const x=cx-textWidth/2+i*advance;
    for(const stroke of letters[ch]??[]){
      const [a,b,c,d]=Array.from(stroke,Number);
      line(x+a*unit,base+b*unit,x+c*unit,base+d*unit,.045,.129,'#fff0d1');
    }
  });

  // A continuous band of leaded glass fills the original upper rectangle.
  const upper=head+bandHeight,rail=.13;
  slab(left,upper,span,top-upper,.06,enamel);
  const panes=8,pitch=(span-2*rail)/panes;
  for(let i=0;i<panes;i++){
    const x=left+rail+i*pitch,w=pitch-.045,y=upper+rail,h=top-upper-2*rail;
    slab(x,y,w,h,.085,i%2?'#859a98':'#91a6a0');
    const mid=y+h*.52;
    shape([[x,mid],[x+w/2,mid+.36],[x+w,mid],[x+w/2,mid-.36]],.095,'#c2b494');
    line(x,y+h*.80,x+w,y+h*.80,.025,.098,enamel);
    line(x,y+h*.24,x+w,y+h*.24,.025,.098,enamel);
  }
}
