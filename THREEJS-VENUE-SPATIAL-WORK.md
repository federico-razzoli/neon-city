# Remaining Three.js work across venues

The arcade now uses Three.js targets for cabinet and pinball controls, seats, the attendant, counter objects, and the exit. Talking to the attendant still relies on a manual check that the line from the player to the attendant crosses the front of the token desk. That work is tracked under **Across-counter conversations** below. Visitors use the venue’s collision bounds when choosing routes and checking each movement step. Playable cabinet games keep their own renderers by design.

| Where | What should be fixed |
|---|---|
| Café | Use Three.js targets for the clerk, till, seats, doors, sign, switches, and pickup items. Use the venue’s collision bounds for the clerk’s service routes. |
| BLUE NOTE | Extend Three.js targeting to the clerks, counter objects, cat, exit, and toilet entrance. Preserve each interaction’s floor and reach requirements. |
| Hotel lobby, corridors, stairwell, and storage | Convert the remaining facing and proximity checks for doors, staff, seats, and fixtures to Three.js interaction targets. |
| Pub and MIDNITE BOOKS | Use the venue’s Three.js obstacle and person bounds when patrons, visitors, and staff choose and follow routes. |
| Indoor companions and movement fallbacks | Route companion movement and fallback collision checks through the same spatial queries used for the player, with clearance appropriate to each actor. |
| Dropped items across venues | Replace the separate pickup angle and distance calculation with a shared Three.js query. Preserve room, floor, reach, and underfoot pickup rules. |
| Interactive tills across venues | Derive each existing till target from the shared WINES model’s bounds and orientation. Apply the venue’s reach and response rules to that target. |
| Across-counter conversations | Replace the arcade’s desk-front calculation and the shared `facingAcrossCounter` calculation with one Three.js query that checks whether the line from player to staff crosses the counter front. The café and hotel reception use the shared calculation directly. The pub and MIDNITE BOOKS use it in their fallback paths. Preserve each venue’s facing, reach, and counter-side rules. |
| Cylinders and rods in venue models | Use native Three.js geometry where the arcade, café, hotel, lavatories, BLUE NOTE, and pub staff models still build cylinders or rods face by face. Preserve faceted silhouettes, cap colors, and existing mesh batching. The pub furniture and MIDNITE BOOKS models already use native cylinders. |
| Arcade wall art | Build the bridge display and both framed space pictures with native Three.js geometry. The display includes a star field, an amber planet with colored bands and rings, a blue planet with surface markings, and a moon. Keep the rear ring behind the amber planet and the near arc across its lower half. Preserve the rectangular stars, planets, and rings in the two framed pictures and batch all artwork into the combined room mesh. |

WINES already uses native Three.js geometry and ray-tests the clerk’s model bounds for the behind-counter reply. Its clerk interaction and room geometry need no changes for these items.
