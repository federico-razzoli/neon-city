# Remaining Three.js work across venues

The arcade now uses Three.js targets for cabinet and pinball controls, seats, the attendant, counter objects, and the exit. Talking to the attendant still relies on a manual check that the line from the player to the attendant crosses the front of the token desk. That work is tracked under **Across-counter conversations** below. Visitors use the venue’s collision bounds when choosing routes and checking each movement step. The room mesh includes native Three.js cylinders and rods, the bridge display, and both framed space pictures. Playable cabinet games keep their own renderers by design.

The café uses Three.js interaction targets and WINES till bounds. The clerk plans and follows service routes against the same collision bounds used by the player and companion. The café room, clerk, drinks, and washroom fixtures batch native round geometry. Dropped-item pickups use a shared Three.js query across venues.

Pub patrons sample Three.js furniture and bartender bounds when planning routes and plan a detour if the player or companion blocks a walking step. In the pub lavatory, the robot walks directly to the pub door and waits when the player blocks it. The lavatory and cubicles use Three.js collision and interaction queries, and batch native round geometry for their fixtures. The bartender is stationary.

MIDNITE BOOKS visitors and the bookseller plan routes and check each movement step against the bookshop’s Three.js furniture and person bounds.

BLUE NOTE uses Three.js targets for the ground-floor and basement clerks, both interactive tills, the counter records, the cat, the exit, and the basement toilet entrance. Both till targets use the shared WINES model’s bounds. On the computer floor, the fake door swings open 95° even when the player stands in its path. At the end of the opening swing, the door becomes solid and the player can push it.

| Where | What should be fixed |
|---|---|
| Hotel lobby, corridors, stairwell, and storage | Convert the remaining facing and proximity checks for doors, staff, seats, and fixtures to Three.js interaction targets. |
| Indoor companions and movement fallbacks | Route companion movement and fallback collision checks through the same spatial queries used for the player, with clearance appropriate to each actor. |
| Interactive tills across venues | Derive the remaining till targets from the shared WINES model’s bounds and orientation. Apply the venue’s reach and response rules to that target. |
| Across-counter conversations | Replace the arcade’s desk-front calculation and the shared `facingAcrossCounter` calculation with one Three.js query that checks whether the line from player to staff crosses the counter front. Hotel reception uses the shared calculation directly, and the pub and MIDNITE BOOKS use it in their fallback paths. The café already uses a Three.js counter-front query. Preserve each venue’s facing, reach, and counter-side rules. |
| Cylinders and rods in venue models | Use native Three.js geometry where the hotel, BLUE NOTE, and pub staff models still build cylinders or rods face by face. Preserve faceted silhouettes, cap colors, and existing mesh batching. The pub furniture and MIDNITE BOOKS models already use native cylinders. |

WINES already uses native Three.js geometry and ray-tests the clerk’s model bounds for the behind-counter reply. Its clerk interaction and room geometry need no changes for these items.
