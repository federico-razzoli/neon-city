# Remaining Three.js work across venues

| Where | What should be fixed |
|---|---|
| Arcade | Use Three.js targets for cabinets, pinball, seats, the attendant, counter objects, and the exit. Use the venue’s collision bounds when visitors choose and follow routes. |
| Café | Use Three.js targets for the clerk, till, seats, doors, sign, switches, and pickup items. Use the venue’s collision bounds for the clerk’s service routes. |
| BLUE NOTE | Extend Three.js targeting to the clerks, counter objects, cat, exit, and toilet entrance. Preserve each interaction’s floor and reach requirements. |
| Hotel lobby, corridors, stairwell, and storage | Convert the remaining facing and proximity checks for doors, staff, seats, and fixtures to Three.js interaction targets. |
| Pub and MIDNITE BOOKS | Use the venue’s Three.js obstacle and person bounds when patrons, visitors, and staff choose and follow routes. |
| Indoor companions and movement fallbacks | Route companion movement and fallback collision checks through the same spatial queries used for the player, with clearance appropriate to each actor. |
| Dropped items across venues | Replace the separate pickup angle and distance calculation with a shared Three.js query. Preserve room, floor, reach, and underfoot pickup rules. |
| Interactive tills across venues | Derive each existing till target from the shared WINES model’s bounds and orientation. Apply the venue’s reach and response rules to that target. |
