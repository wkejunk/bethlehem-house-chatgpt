# A House in Bethlehem

[Explore in daylight](https://wkejunk.github.io/bethlehem-house-chatgpt/) · [Open the night view](https://wkejunk.github.io/bethlehem-house-chatgpt/#night)

An interactive 3D cutaway of a proposed setting for the Nativity. The house follows [Michael LeFebvre’s article](https://thebiblicalmind.org/article/jesus-born-relatives-house-not-an-inn/) and [his video model](https://vimeo.com/195010092). The dimensions, occupancy, furnishings and figures are illustrative. The Scripture references are [Luke 2:7](https://www.esv.org/Luke+2:7/), [Luke 2:16](https://www.esv.org/Luke+2:16/) and [Luke 22:11](https://www.esv.org/Luke+22:11/), ESV.

## Explore

- Drag to rotate, scroll or pinch to zoom, and Shift-drag to pan.
- Select a room label to read about it. Turn off the labels or people and animals for an unobstructed view.
- Switch on Night to see the stars. Click a clay lamp to change the light, or try the pen gate and bread cover.
- On the ground floor, uncover the [cistern](https://wkejunk.github.io/bethlehem-house-chatgpt/#cistern) at the back of the left workroom. Select [Shepherds](https://wkejunk.github.io/bethlehem-house-chatgpt/#shepherds) to see the kneeling shepherd with a lamb and four visitors carrying staffs.
- In Exterior, click the [front door](https://wkejunk.github.io/bethlehem-house-chatgpt/#door) or its Open and Close button. Use the [manger view](https://wkejunk.github.io/bethlehem-house-chatgpt/#manger) for a closer look at Mary and the child.
- In Exterior, choose [Roof hatch](https://wkejunk.github.io/bethlehem-house-chatgpt/#roof) to look down the ladder. Click the wooden hatch or use the button to open and close it. Select Foot washing to inspect the courtyard pot.

## Run locally

Serve this folder using `python3 -m http.server 8000` and visit `http://localhost:8000/`. The site uses browser-native modules, WebGL 2 and a software rendering fallback. No dependencies or build step are required.

GitHub Pages serves the root of the main branch. The model is in `model.js`, the sky in `sky.js`, the renderers in `render.js` and `compat.js`, and the controls and room notes in `app.js`.
