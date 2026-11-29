# Statistical street population

## Goal

Keep street movement believable while reducing the CPU time spent on pedestrians and cars outside the player's view. The simulation area follows the player in every direction, so turning around requires no population reset.

## Street simulation

| Population | Activation distance | Retirement distance |
| --- | ---: | ---: |
| Pedestrians | 168 | 184 |
| Cars | 272 | 288 |

Distances are in world units. A character card is drawn out to 105 units of camera depth. The wider pedestrian radius covers the screen corners and leaves room for movement into view. Cars can be drawn up to 260 units away on an open road. Their outer radius preserves those long views along streets, bridges and rivers. Separate retirement distances keep actors moving as they leave the active area.

On the street, the nearest 72 units stay active in every direction. Farther out, a street-level observer can skip actors hidden behind the solid interior of a nearby built-up block. The check uses cached eight-unit squares for the observer and the actor, with clearance inside the building footprint for their positions and actor size. Parks, rivers and missing chunks supply no occlusion. From the lower river walk the simulation uses distance alone.

## Dormant pedestrian routes

While their owner chunk is loaded, a dormant walker retains their identity, route position and outdoor simulation timestamp. When their possible travel brings them near the active area, convert elapsed time to distance and jump between route decisions. Carry unused distance through a crossing, a park footpath or a river stairway. An eligible painted crossing has a 50% crossing chance. A walker passing a park footpath entrance has a 25% chance of turning onto it and an even choice of pavement directions at the far end. River walkers have a 25% chance of taking an available stairway. These are the same probabilities used during live movement. Each walker seeds a repeatable choice sequence from their appearance variant. Dormant decisions consume no additional draws from the city generator.

Dormant walkers ignore collisions. On reactivation, try their calculated position, then small offsets along the same route. Check local pedestrians, the player and traffic before admitting them. If the available positions are occupied, defer admission. Crossing pedestrians must also respect live traffic before entering the road. Bound catch-up work after a long absence by sampling a reachable position on the route after 16 route events.

Walkers already crossing a road, stepping aside, speaking to the player, visiting an ice-cream van or carrying an ice cream remain active while their chunk stays loaded. Walkers on park footpaths and river stairs are eligible for dormancy. Companions keep their own movement system.

## Traffic

Traffic keeps its lane streams, braking, crossing and junction rules. When a previously hidden or distant lane becomes active, its stream supplies candidates subject to the existing spacing and priority checks. Waiting vehicles, turning vehicles and cars clearing junctions can finish their manoeuvres. The movement loops build crossing and river collision data from the participating walkers.

## Venues

The bookshop and Blue Note use the street entrance as the simulation centre. The whole window-facing side stays eligible regardless of where the player looks. An extra 24 units around the entrance accommodates the indoor camera offset. A 40-unit strip behind the frontage keeps traffic and pedestrians approaching the exit active. Leaving restores the outdoor area and keeps the actors already in view. Other venues retain their existing outdoor pause.

## Project status

Implemented. The earlier 288-unit baseline produced no noticeable change during play. CPU savings and in-game continuity with the tighter settings have yet to be measured.
