// SPDX-License-Identifier: AGPL-3.0-only
import * as THREE from './vendor/three/three.module.js';
import {createThreeInteriorScene} from './three-interior-scene.js';
import {createThreeStreetScene} from './three-street-scene.js';
import {HOTEL_STAIRWELL} from './hotel-layout.js';
import {createRenderCamera} from './render-camera.js';
import {HOTEL_CORRIDOR,drawHotelCorridor,drawCorridorCasement,corridorWindowAngle,corridorWindowState} from './hotel-corridor.js?v=businessman-door-1';
import {hotelLook} from './hotel.js?v=park-entrances-1';
import {hotelInteriorLook} from './hotel-interior.js?v=street-lights-1';
export function createThreeCorridorScene(hotel,floor,{imageFor}={}){
  const facade=hotelLook(hotel),look=hotelInteriorLook(facade);
  const room=createThreeInteriorScene({name:'corridor',background:'#000',imageFor,
    drawRoom:helpers=>drawHotelCorridor({...helpers,look:facade,floor,casements:false}),
    createExtras({scene,builder,material}){
      const leaves=[];
      const {depth,window:{x,w}}=HOTEL_CORRIDOR;
      for(const side of [0,1]){
        const hinge=side?x+w-.08:x+.08,baseZ=depth+.01;
        const geometry=builder.build(({face})=>drawCorridorCasement((vertices,color)=>{
          face(vertices.map(p=>({...p,x:p.x-hinge,z:p.z-baseZ})),color);
        },look,side,0));
        const group=new THREE.Group(),mesh=new THREE.Mesh(geometry,material);group.add(mesh);
        group.name=side?'corridor-window-right':'corridor-window-left';group.position.set(hinge,0,-baseZ);
        leaves.push({group,geometry,sign:side?-1:1});scene.add(group);
      }
      return {
        update(frame){
          const angle=corridorWindowAngle(corridorWindowState(hotel,floor).progress);
          for(const {group,sign} of leaves)group.rotation.y=sign*angle;
        },
        dispose(){for(const {geometry} of leaves)geometry.dispose();}
      };
    }
  });
  const {depth,window:{x,y,w,h}}=HOTEL_CORRIDOR;
  const elevation=6+(floor-1)*HOTEL_STAIRWELL.rise;
  const visibility=createRenderCamera();
  const clip=new THREE.Plane(),planes=[clip];
  let street=null;
  return {...room,
    renderBackground(renderer,frame){
      const pitch=frame.windowView?.pitch??0;
      visibility.set({position:frame.player,eye:frame.eye,pitch});
      if(!frame.windowView&&!visibility.boundsVisible(x,y,depth,x+w,y+h,depth))return false;
      const wall=frame.corridorStreetWall,{nx,nz}=wall;
      const across=frame.player.x-(x+w/2),out=frame.player.z-depth;
      const player={...frame.player,x:wall.x+nz*across+nx*out,z:wall.z-nx*across+nz*out,
        angle:frame.player.angle+Math.atan2(nx,nz)};
      street??=createThreeStreetScene();
      street.update({...frame,player,eye:frame.eye+elevation,insideHotel:false,indoors:false,
        hotelCorridor:false,hotelStairs:null,itemRoom:'street',skyView:{...frame.skyView,angle:player.angle}});
      // Only the world beyond the facade belongs in the window. The corridor
      // draws its own wall and casements with a fresh depth buffer afterwards.
      clip.normal.set(nx,0,-nz);clip.constant=-nx*wall.x-nz*wall.z-.02;
      const previous=renderer.clippingPlanes;
      renderer.clippingPlanes=planes;
      try{renderer.render(street.scene,street.camera);}finally{renderer.clippingPlanes=previous;}
      return true;
    },
    dispose(){street?.dispose();room.dispose();}
  };
}
