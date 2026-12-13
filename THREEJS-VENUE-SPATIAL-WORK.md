# Remaining Three.js work across venues

The arcade now uses Three.js targets for cabinet and pinball controls, seats, the attendant, counter objects, and the exit. The arcade, café, hotel, pub, and MIDNITE BOOKS check that the line from customer to staff crosses the counter front. Both ice cream van orientations use the same Three.js check across the serving hatch. Visitors use the venue’s collision bounds when choosing routes and checking each movement step. The room mesh includes native Three.js cylinders and rods, the bridge display, and both framed space pictures. Playable cabinet games keep their own renderers by design.

The café uses Three.js interaction targets and WINES till bounds. The clerk plans and follows service routes against the same collision bounds used by the player and companion. The café room, clerk, drinks, and washroom fixtures batch native round geometry. Dropped-item pickups use a shared Three.js query across venues.

Pub patrons sample Three.js furniture and bartender bounds when planning routes and plan a detour if the player or companion blocks a walking step. In the pub lavatory, the robot walks directly to the pub door and waits when the player blocks it. The lavatory and cubicles use Three.js collision and interaction queries, and batch native round geometry for their fixtures. The bartender is stationary.

MIDNITE BOOKS visitors and the bookseller plan routes and check each movement step against the bookshop’s Three.js furniture and person bounds.

BLUE NOTE uses Three.js targets for the clerks on all three floors, all three tills, the counter records, the cat, the exit, and the basement toilet entrance. Across venues, tills use the unscaled WINES model and interaction bounds derived from its geometry. On the computer floor, the fake door swings open 95° even when the player stands in its path. At the end of the opening swing, the door becomes solid and the player can push it.

The hotel uses Three.js interaction targets for doors, staff, guests, seats, and fixtures in the lobby, corridors, stairwell, and storage room. In all four areas, the player and companion use the same movement bounds and block each other. Moving guests and the receptionist also check the companion. Stairwell encounters account for each person’s elevation.

The hotel, BLUE NOTE, and pub staff batch native Three.js cylinders and rods. The ice cream van batches its round exterior supports, cab controls, and rear utensils with the body. Park pines and signposts use native cylinders with the original facet palettes.

Indoor companions use the player’s venue collision queries. Pub companions plan routes and check each step with clearance for their character size. Movement before a venue renderer is ready uses the same collision geometry in MIDNITE BOOKS, BLUE NOTE, the pub, and the washrooms.

WINES already uses native Three.js geometry and ray-tests the clerk’s model bounds for the behind-counter reply. Its clerk interaction and room geometry need no changes for these items.

## Hotel analysis

The hotel already uses Three.js for most of its 3D work. I found two places worth addressing, in priority order.

1. The lobby’s lit meshes are missing surface normals. The hall uses MeshLambertMaterial and a SpotLight for the desk lamp. The shared geometry builder emits positions and colors but drops the normals from the source primitives. That leaves the spotlight without the surface directions it needs to shade the desk correctly. The café already calls computeVertexNormals() on its lit geometry. I’d apply the same pattern to the hall’s lit meshes first. Hall lighting · Geometry builder · Café implementation
2. The corridor maintains a second camera just to check whether the window is visible. It feeds the player pose into a custom camera that calculates five clipping planes by hand. The room already has a Three.js PerspectiveCamera. A THREE.Frustum derived from that camera can check the window bounds with intersectsBox(). That would preserve the shortcut that skips rendering the street when the window is offscreen, while keeping visibility tied to the camera that draws the room. Corridor window check · Custom plane calculations
