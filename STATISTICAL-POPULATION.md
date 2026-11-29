# Statistical street population

## Goal

Reduce the time spent updating outdoor pedestrians and traffic as the player moves through the city. Streets the player can observe should keep their existing movement, density and interactions. Turning around should reveal people and cars already on their way, and someone watching a crossing from a venue window should be able to step outside and see it continue.

## Simulation area

Maintain a circular simulation area around the player, independent of the direction they face. Give pedestrians and cars separate activation distances, initially set to the same conservative value. The current street renderer considers cars up to 260 world units away. An initial activation distance of 288 units would leave 28 units for traffic to enter the simulation before reaching that limit. Treat this value as a starting point to verify during play. Keep the existing drawing and fog rules.

Use a slightly larger retirement distance for each population. As the player approaches, populate routes and lanes entering the activation area. Once active, an actor continues moving until it passes the retirement distance, provided it can safely leave play. The gap between the two distances prevents repeated spawning and removal when the player moves back and forth near a boundary.

The first version should preserve behaviour and establish a baseline. Ordinary chunks are 64 units wide and the city loads a five-by-five square around the player's chunk. A 288-unit circle covers that entire square, even from a corner of the current chunk. Initial savings will therefore come mainly from previously visited chunks still held in memory and from the outer river area. A substantial reduction on ordinary streets will depend on later tuning.

## Population and movement

Keep pedestrian routes and movement with the city and keep car movement and junction handling with the traffic system. Both systems use the same distance policy to select their active population. Apply it to the movement loops and their inputs, including collision indexes, crossing requests and traffic candidate generation. Scanning every loaded actor each frame merely to decide whether to skip it would retain some of the cost this change is intended to remove.

Populate the starting area before its first visible frame. As new areas enter range, use the expected pedestrian density for each route and the existing traffic streams for each lane. Reuse spacing and spawn checks so incoming actors have room to move. Traffic must be able to admit a stream when a lane becomes active again inside a chunk that stayed loaded. Keep enough route context for river walkers whose paths extend beyond their home chunk. Preserve the city's random sequence when changing when pedestrians are created, since subsequent draws also determine parks and street fixtures.

Within the active area, run the current movement rules, including following, braking, giving way, crossing and reacting to the player. Let a crossing or junction interaction finish before retiring a participant if its removal would affect someone still active. Beyond the retirement distance, ordinary passers-by can be discarded and replaced later at the expected density. Preserve individual state for companions, ongoing conversations and characters carrying items or other persistent state. A distant character whose identity matters can retain that state until their route becomes active again. A companion currently travelling with the player continues to use the companion system.

## Venues

In the bookshop and Blue Note, centre the outdoor simulation on the venue's street entrance. Keep the surrounding population active while the player is inside and hand it back to the outdoor view on exit. A car waiting for a pedestrian seen through the window should still be waiting if the player steps outside a moment later.

In venues without a street view, retain the existing outdoor pause and resume on exit.

## Later optimisations

- **Reduce the pedestrian radius first.** Character cards have a 105-unit camera-depth cutoff. Check their farthest visible position at the edges of the screen and through windows, then allow space for walkers to enter view and for an approaching car to respond to a crossing request. Tune pedestrian activation and retirement distances together while leaving traffic at its initial settings.
- **Tune the car radius independently.** Check long streets, bridges, river approaches and window views to establish where a moving car can first be seen. Include enough distance for following, braking and junction priority before reducing the margin. If a long sightline needs the full radius in only part of the city, consider a smaller radius elsewhere.
- **Reduce outdoor work around windowed venues.** If measurements show a worthwhile cost indoors, limit simulation to the streets and approaches serving the visible windows. Keep enough population around the exit for the first outdoor view, including actors the player just watched.

Compare each change against the same ordinary street walk, river approach and visit to a windowed venue. Record active pedestrian and car counts, time spent updating each population, and total frame time. Include quick turns, reversing direction at the activation boundary, and stepping outside during a crossing when checking continuity.

## Project status

Initial version implemented. Both populations activate at 288 units and retire at 320 units. Dormant pedestrians retain their route state while their chunk stays loaded. Traffic admits incoming stream cars at the active boundary. Frame-time savings and the smaller radii proposed above still need measurement.
