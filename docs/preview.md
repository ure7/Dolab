# Outfit preview decisions

## What the guest experience shows

The board uses real images or illustrations, side by side. A screenshot remains
a screenshot. The optional 3D button appears only for all-illustrated looks.
It colours an original fixed shirt, trousers and shoes on a rotating display
dummy. A photo does not supply a back view, fabric parameters, garment dimensions
or pattern pieces. We never infer those from a colour or project a screenshot
onto the dummy. No biometric data, uploaded asset or inference API is needed.

The existing signed-in mannequin is a separate 2D SVG compositor. It scales
cutouts into body zones and splits the jacket down the middle to suggest an
opening. That cannot reconstruct sleeves, occlusion or drape. Keep flat lay as
the default there. Do not market either mannequin as a size recommendation.

## Tools and licensing

* [Three.js](https://github.com/mrdoob/three.js/blob/dev/LICENSE) 0.188.0
  powers the prototype. Its MIT notice ships in public/three-license.txt.
  Original procedural meshes avoid third-party clothing and texture rights.
* [Google model-viewer](https://github.com/google/model-viewer/releases)
  has an [Apache 2.0 license](https://github.com/google/model-viewer/blob/master/packages/model-viewer/LICENSE).
  It would simplify rotating a prebuilt GLB, but does not create garments
  from photographs. Retain the license and applicable notices if adopted.
* For better shape quality, evaluate [MPFB](https://github.com/makehumancommunity/mpfb2/releases)
  offline in Blender. Its [core assets](https://static.makehumancommunity.org/about/license.html)
  are CC0, distinct from the software license. Start with the explicitly CC0
  [Shirts 01, Pants 01 and Shoes 01 packs](https://static.makehumancommunity.org/assets/assetpacks/).
  Audit each downloaded file and texture, record origin and license, exclude
  logos, then export a dressed neutral figure with separate colour materials.
  No such assets are bundled here. A bare avatar cannot supply this work.
* Separate pre-existing concern: the account photo editor uses
  [IMG.LY background removal](https://github.com/imgly/background-removal-js).
  Its installed LICENSE.md contains AGPLv3. Review source distribution,
  notices and model terms before a commercial rollout. The guest preview
  does not invoke this library.

## Costs and release gates

The Three.js chunk measured about 135 KB gzipped in the initial production
build. The renderer uses a fixed 480 by 640 buffer and redraws on rotation only.
Hosting still incurs bandwidth. No paid service, GPU server or continuous
render loop is required. The board stays usable when WebGL2 is missing.
Run python tests/display.py alongside tests/studio.py with Playwright Chromium
and WebGL2. Inspect the initial, side and rear captures with DOLAB_SCREENSHOTS=1.

Before promotion, test iOS Safari, low-end Android, context loss and repeated
opening. Check that users understand that the model represents colour only.
Do not scale this feature until users repeatedly prefer it to the flat board.
A small pre-authored GLB is a moderate art and integration project. Real
cloth simulation needs patterns, fabric properties and collision handling
per garment. Photorealistic generation adds model rights, compute costs,
consent and image retention work and still cannot establish fit. Defer both.
