# A House in Bethlehem

[Explore in daylight](https://wkejunk.github.io/bethlehem-house-chatgpt/) · [Open the night view](https://wkejunk.github.io/bethlehem-house-chatgpt/#night)

An interactive 3D cutaway of a proposed setting for the Nativity. The house follows [Michael LeFebvre’s article](https://thebiblicalmind.org/article/jesus-born-relatives-house-not-an-inn/) and [his video model](https://vimeo.com/195010092). The dimensions, occupancy, furnishings and figures are illustrative. The Scripture references are [Luke 2:7](https://www.esv.org/Luke+2:7/), [Luke 2:16](https://www.esv.org/Luke+2:16/) and [Luke 22:11](https://www.esv.org/Luke+22:11/), ESV.

## Explore

Open **Explore** to select a room, change the arrangement of the middle bay, or show individual groups of people and animals. The four-room plan draws on an older Israelite design. Luke gives no floor plan or headcount.

- The [E floor plan](https://wkejunk.github.io/bethlehem-house-chatgpt/#plan) traces the rear storeroom and the three parallel bays. Use Labels to hide the outline.
- **Daily work** shows the [tabun oven](https://wkejunk.github.io/bethlehem-house-chatgpt/#oven), [hearth](https://wkejunk.github.io/bethlehem-house-chatgpt/#hearth) and [grinding tools](https://wkejunk.github.io/bethlehem-house-chatgpt/#grinding). Try lifting the oven cover and stew pot lid.
- **Nativity** places the sleeping mat beside the trough. [Walk inside](https://wkejunk.github.io/bethlehem-house-chatgpt/#inside) and scroll or use the zoom buttons to move along the passage. Drag to look around.
- Reveal the fourteen guests upstairs, the Holy Family, the shepherds or the flock separately. The baker and attendant are optional.

- **Shepherds’ field** crosses the valley to the pasture at night. Select **Show the light** to bring in one figure of white light, then again to fill the sky. [Shepherds look up](https://wkejunk.github.io/bethlehem-house-chatgpt/#watch) shows their faces.

## Controls

- Drag to rotate, scroll or pinch to zoom, and Shift-drag to pan.
- Select a room label to read about it. Turn off the labels or people and animals for an unobstructed view.
- Turn the view to look across the terraced hills. The sky, the stars and the bright star keep their places in the world, so the star stands behind the house from the front and leaves the frame as you circle round.
- The sheep and goats graze, chew and flick their ears. They stay still if your device asks for reduced motion.
- Switch on Night to see the stars. Click a clay lamp to change the light, or try the pen gate and bread cover.
- On the ground floor, uncover the [cistern](https://wkejunk.github.io/bethlehem-house-chatgpt/#cistern) at the back of the left workroom. Select [Shepherds](https://wkejunk.github.io/bethlehem-house-chatgpt/#shepherds) to see the kneeling shepherd with a lamb and four visitors carrying staffs.
- In Exterior, click the [front door](https://wkejunk.github.io/bethlehem-house-chatgpt/#door) or its Open and Close button. Use the [manger view](https://wkejunk.github.io/bethlehem-house-chatgpt/#manger) for a closer look at Mary and the child.
- In Exterior, choose [Roof hatch](https://wkejunk.github.io/bethlehem-house-chatgpt/#roof) to look down the ladder. Click the wooden hatch or use the button to open and close it. Select Foot washing to inspect the courtyard pot.

## Ceiling heights

The ceilings are about 2.1 m on the ground floor and 2 m upstairs. `lower` and `upper` at the top of `model.js` set each storey's clear height as a share of an earlier, taller version (1 restores it).

## Run locally

Serve this folder using `python3 -m http.server 8000` and visit `http://localhost:8000/`. The site uses browser-native modules, WebGL 2 and a software rendering fallback. No dependencies or build step are required.

GitHub Pages serves the root of the main branch. The weathering of the walls and timber follows the look of the Israelite house replica at the Harvard Semitic Museum. The hills are illustrative.

To film the pasture frame by frame, set `mode` to `fields` or `watch` in `app.js` and set `field.angel` and `field.host` from 0 to 1. `field.leaving` shows the shepherds setting out, with `field.walk` in seconds. The pasture is modelled the first time it is shown.

The model, landscape and animal movement are in `model.js`, the sky in `sky.js`, the renderers in `render.js` and `compat.js`, and the controls and room notes in `app.js`.
