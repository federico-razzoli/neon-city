// SPDX-License-Identifier: AGPL-3.0-only
// Coordinates in the 80 by 50 storefront artwork, viewed from the pavement.
export const friesWindow={x:29,y:-31,w:48,h:23};
export function drawFriesWindowFrame(panel){
  function rim(color,x,y,w,h,inset,back,front){
    panel(color,x,y,w,inset,back,front);
    panel(color,x,y+h-inset,w,inset,back,front);
    panel(color,x,y+inset,inset,h-2*inset,back,front);
    panel(color,x+w-inset,y+inset,inset,h-2*inset,back,front);
  }
  const {x,y,w,h}=friesWindow;
  rim('#b6c4bb',x,y,w,h,1,.002,.13);
  rim('#293d42',x+1,y+1,w-2,h-2,1,.002,.108);
  panel('#293d42',x+23,y+1,1,h-2,.108,.124);
  panel('#b6c4bb',x-1,y+h,w+2,1.4,.001,.18);
}
