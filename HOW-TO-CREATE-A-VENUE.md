# How to create a venue

Every interior and exterior venue element **MUST** be created with Three.js. Build signs and menus entirely from Three.js geometry, including their borders, lettering, and prices.

## Walls and doors

- Every **STAFF ONLY** sign must match the pub’s back-office door sign in size, colors, and lettering, with STAFF above ONLY. See `pubRearDoorPanels` in `neon-city/pub-interior.js` for the reference.
- Walls that meet at a corner MUST have visibly different shades so players can see where one wall ends and the next begins. In a rectangular room, give the two side walls a lighter or darker shade than the front and back walls.
- Define each wall and doorway once in venue-local coordinates. Use those dimensions for the visible surfaces, movement bounds, and door interaction target. Cut the wall mesh around the doorway so the wall and door faces do not overlap and flicker.
- Where two pieces meet, only one should draw each exposed surface. Check junctions between walls, floors, stairs, and trim for overlapping coplanar faces. For example, if the landing floor covers the top of a trim piece, omit that top face.
- For a flush entrance like the café’s, align the inside face of the closed door with the wall and use one continuous movement boundary across both. Keep the handle and sign within the player’s wall clearance. For a door that intentionally projects into the room, derive its collision bounds from the model, including the handle, as WINES does.
- Where players can approach walls closely, pass `viewport: CLOSE_WALL_VIEW` to `createThreeInteriorScene`. Both are exported by `neon-city/three-interior-scene.js`. Leave enough clearance for the corners of the camera’s near plane when the player turns.
- Walk along the wall past each flush door in both directions, turn while pressed against the jamb, and use the door from inside. Check for snagging, visible gaps, and a reachable interaction target.

## Clerks and counters

Use the exports from `neon-city/clerk-interaction.js` for desk interactions. Define the desk and clerk once in venue-local gameplay coordinates. Use the same positions for rendering, targeting and collision. For a moving clerk, pass their current position.

### Talking across the desk

For a standard desk, supply its front-left corner (`x`, `z`), width (`w`) and depth (`d`). The customer approaches from smaller Z. Give the clerk an `x`, `z` and interaction `radius`.

```js
import {
  acrossCounterTarget, facingClerkBehindDesk, CLERK_SIDE_REPLY
} from './clerk-interaction.js';

function interactWithClerk(player, desk, clerk) {
  if (facingClerkBehindDesk(player, desk, clerk)) return CLERK_SIDE_REPLY;
  if (acrossCounterTarget(player, desk, clerk)) return clerk.customerDialogue;
  return null;
}
```

The example assumes the venue stores its dialogue on `clerk.customerDialogue`. Dispatch that result through the venue’s dialogue handler. The arcade attendant, hotel receptionist, pub bartender, and MIDNITE BOOKS bookseller each have their own customer dialogue. The café handles service and story encounters separately. WINES and BLUE NOTE use the staff-side reply without opening a customer conversation.

If the scene already raycasts against meshes, keep its nearest visible hit and reach limit. When the hit is the clerk, use `behindClerkDesk(player, desk)` for the staff side and `crossesCounterFront(player, desk, clerk)` for the customer side. This keeps nearer objects interactive. For a rotated counter, transform both positions into desk-local coordinates. The ice cream van does this for both parking orientations and passes `1` as the fourth argument to `crossesCounterFront` because its hatch faces positive Z.

### Staff-side interactions and bumps

When the player faces the clerk from behind the desk, return `CLERK_SIDE_REPLY` (“CUSTOMERS ON THE OTHER SIDE, PLEASE.”). Handle this before starting customer dialogue. Use the venue’s room and floor checks so a clerk on another floor cannot answer.

When player movement hits the clerk’s collision body, keep the movement blocked and report the contact to the game’s `showClerkBump` handler. It displays `CLERK_BUMP_REPLY` (“HEY! WATCH OUT!”). A movement function can accept an optional `onClerkBump` callback and call `onClerkBump?.()` at the collision, as the café does. If movement already returns a bump result, pass that result to the handler as the hotel does. Omit the callback for companion movement and route planning.
