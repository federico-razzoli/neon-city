# How to create a venue

Every interior and exterior venue element **MUST** be created with Three.js. Build signs and menus entirely from Three.js geometry, including their borders, lettering, and prices.

## Walls and doors

- Every **STAFF ONLY** sign must use the standard plaque dimensions (0.50 wide by 0.32 high in world units), a dark background (`#24232b`), and cream block lettering (`#eee0bb`). Center STAFF above ONLY. Use the standard 5-by-7 glyphs with a cell size of 0.0145 and one cell between letters.
- Walls that meet at a corner MUST have visibly different shades so players can see where one wall ends and the next begins. In a rectangular room, give the two side walls a lighter or darker shade than the front and back walls.
- Define each wall and doorway once in venue-local coordinates. Use those dimensions for the visible surfaces, movement bounds, and door interaction target. Cut the wall mesh around the doorway so the wall and door faces do not overlap and flicker.
- Where two pieces meet, only one should draw each exposed surface. Check junctions between walls, floors, stairs, and trim for overlapping coplanar faces. For example, if the landing floor covers the top of a trim piece, omit that top face.
- For a flush entrance, align the inside face of the closed door with the wall and use one continuous movement boundary across both. Keep the handle and sign within the player’s wall clearance. For a door that intentionally projects into the room, derive its collision bounds from the model, including the handle.
- Where players can approach walls closely, pass `viewport: CLOSE_WALL_VIEW` to `createThreeInteriorScene`. Both are exported by `neon-city/three-interior-scene.js`. Leave enough clearance for the corners of the camera’s near plane when the player turns.
- Walk along the wall past each flush door in both directions, turn while pressed against the jamb, and use the door from inside. Check for snagging, visible gaps, and a reachable interaction target.

## Translucent storefront windows

1. Define the pane once in room coordinates as `{x,y,z,w,h}`, with the storefront at `z:0`. Build the opaque wall or door around that opening. Keep the movement boundary continuous. If the glass is part of an interactive door, include the pane in the door target.
2. In `createExtras`, share a unit `PlaneGeometry(1,1)` across panes. Scale each mesh to `(w,h,1)` and center it at `(x+w/2, y+h/2, -z)`. For lightly tinted glass, use a `MeshBasicMaterial` with `transparent:true`, `side:DoubleSide`, and `depthWrite:false`. A tint of `#9cb6b1` at `opacity:.27` is one example. Share the material across panes with the same finish.
3. Register the factory in `streetWindowVenues` in `neon-city/three-hotel-renderer.js`. Pass the inherited `streetScene` to `createStorefrontStreet(scene, layout, {streetScene})`. The layout supplies `panes`, the room's `doorX`, a `wallFor(venue)` that returns the physical street entrance and outward normal, and `preparationPoints` looking out through the glass. Resolve the actual frontage for venues that can occupy a side wall.
4. Forward the interior's `prepare(renderer,frame)` and `update(frame)` to the street window. Preparation warms the exterior on entry. During play the helper skips exterior updates when the pane is out of view, culls street objects against the visible opening, and clips at the facade. Use the room camera's pitch for visibility and the exterior view. Include the entrance in the game's indoor street-population update so pedestrians and traffic keep moving.
5. On exit, call `street.dispose()` and dispose the pane geometry and material. The interior owns the inherited street scene for that visit.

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

The example assumes the venue stores its dialogue on `clerk.customerDialogue`. Dispatch that result through the venue’s dialogue handler. Use the customer-side branch for the dialogue, service, or story event supported by the counter. If the counter has no customer interaction, return `null` on that side.

If the scene already raycasts against meshes, keep its nearest visible hit and reach limit. When the hit is the clerk, use `behindClerkDesk(player, desk)` for the staff side and `crossesCounterFront(player, desk, clerk)` for the customer side. This keeps nearer objects interactive. For a rotated counter, transform both positions into desk-local coordinates. If the customer-facing edge is on the positive Z side in local coordinates, pass `1` as the fourth argument to `crossesCounterFront`.

### Staff-side interactions and bumps

When the player faces the clerk from behind the desk, return `CLERK_SIDE_REPLY` (“CUSTOMERS ON THE OTHER SIDE, PLEASE.”). Handle this before starting customer dialogue. Use the venue’s room and floor checks so a clerk on another floor cannot answer.

When player movement hits the clerk’s collision body, keep the movement blocked and report the contact to the game’s `showClerkBump` handler. It displays `CLERK_BUMP_REPLY` (“HEY! WATCH OUT!”). A movement function can accept an optional `onClerkBump` callback and call `onClerkBump?.()` at the collision. If movement already returns a bump result, pass that result to the handler. Omit the callback for companion movement and route planning.
