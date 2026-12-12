// SPDX-License-Identifier: AGPL-3.0-only
import {nearestFloorTarget} from './three-floor-targets.js';

export {acrossCounterTarget,crossesCounterFront} from './three-floor-targets.js';
export const CLERK_SIDE_REPLY='CUSTOMERS ON THE OTHER SIDE, PLEASE.';
export const CLERK_BUMP_REPLY='HEY! WATCH OUT!';

export function behindClerkDesk(player,desk){
  return player.z>desk.z+desk.d;
}

export function facingClerkBehindDesk(player,desk,clerk){
  return behindClerkDesk(player,desk)&&nearestFloorTarget(player,[clerk])!==null;
}
