# New Vegas Drivables website

A standalone GitHub Pages site for the mod, using Monofonto and F10-style navigation.
The home page uses artwork from the mod's showcase videos and links into the
beginner guide, placement map, vehicle speeds, driving, stunts, new locations,
races, horse guide, fuel and repairs, and sound mappings. A separate ethos and
development page is authored in `pages/about.html`. The FAQ is authored in
`pages/faq.html`, including release plans, compatibility and optional presentation
settings. The page generator includes it in the main FAQ tab and the standalone
FAQ page, and shares the main navigation with the standalone pages.
No framework or backend. Cloudflare Web Analytics is installed from the shared
`pages/analytics.html` snippet on the guide and header gallery pages.
The author links go to https://www.nexusmods.com/profile/intotherough and
https://www.youtube.com/@OliverSwanickProductions.
The main Nexus links use https://www.nexusmods.com/newvegas/mods/100007,
the mod page supplied for launch. Its public availability has not been verified.

## Preview

Open `public/index.html` directly, or run `npm run preview` and visit
http://localhost:4173. The site also works beneath a GitHub project path.

Windows entry point: `D:\plugins\drivables-nvse-site\public\index.html`.

The Modders page has been accepted for publication. Open
`D:\plugins\drivables-nvse-site\public\modders.html`. It covers road-car authoring, component notes, command search,
events, script examples and troubleshooting. The full author kit is not bundled.

Navigation has six main sections: Home, Vehicles, Guides, Activities, Modders and
FAQ. Vehicles groups the catalogue, placements and sound. Guides groups the
introduction, controls, combat, fuel and repairs, on the road, horses and the F10
menu reference. Activities groups races, the horde challenge, stunts and new
locations. Each group shows a contextual second row. The shared
hierarchy lives in `scripts/site_navigation.py`, with the same generated markup
on the interactive index and standalone pages. Existing fragment URLs remain
valid. About and credits remain in the footer.

The road patrols guide for mod authors is `pages/patrols.html`, published as `patrols.html` and linked from the
Modders page. It shares the Modders styles and its copy button.

Edit `pages/modders.html` for the guide and `pages/command-notes.json` for command
explanations. Refresh signatures with
`python3 scripts/import-commands.py /path/to/DrivablesNVSE`, then run
`python3 scripts/build-pages.py`. The importer checks annotations against the
registered command list and excludes reserved no-op slots. `pages/commands.json`
is the portable snapshot used by the page generator. Source metadata establishes
syntax and condition support, while the handwritten notes describe behaviour.
Run `BROWSER_EXECUTABLE=/path/to/chrome node tests/modders.cjs` against the preview
server to check filtering, deep links, copy buttons and small-screen layouts.

## Publish on GitHub Pages

Repository: https://github.com/Into-The-Rough/new-vegas-drivables

Website: https://into-the-rough.github.io/new-vegas-drivables/

Pages is configured to use GitHub Actions. Push this repository's `main` branch
to `origin` to deploy updates automatically. The **Publish field guide** workflow
can also be run manually. Only the `public/` folder becomes the website.

The workflow follows the [official GitHub Pages workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).
The mod source repository is private and is not needed to publish this site.

## Update the guide

The exported `public/content.js` contains public player-facing records only.
To refresh it from the local mod checkout (Python 3 and Pillow required):

```sh
python3 scripts/sync-content.py /path/to/DrivablesNVSE
python3 scripts/build-pages.py
npm run check
```

Edit the 1.1.0 chapters in `pages/field-guide.html`. The page builder inserts those chapters and expands their screenshot references. The export combines the placement audit with current ESM form records, horse
records, shipped INI defaults, supplies, cargo limits, speeds and race routes.
It checks the form manifest against the ESM hash and checks coverage of current
vehicle profiles and managed discoveries. The existing map calibration is retained. Speeds use
the F10 garage conversion of 70 game units per metre. The restore gates and public
text live in the export scripts. Update those when the implementation changes.
`site_copy.py` applies UK spelling and punctuation conventions to imported copy.
`sound_sources.py` supplies the public recording descriptions. The active audio
profile selects each description. Passenger counts, boost and parachute support
come directly from the vehicle configuration.
GitHub Actions publishes the committed export without access to private sources.

The guide covers 52 ride types and 87 discoveries, including eleven in TTW and two in the optional Long 15, alongside five wild herds and the Gibson Scrapyard crusher. The showroom, arena loans and road finds have separate acquisition entries. Camp Golf provides the Golf Cart discovery. The go-kart
comes from the `racing.karts` add-on pack rather than the main INI, exported as
profile 100 with its own studio render. The nine hitching rails are read from
`tools/add_hitching_rails.py` and drawn on the placement map beside the herds.

City-world discoveries use explicitly approximate regional pins with on-page
directions. The Big MT reward never uses its dormant Mojave authoring coordinates.
The location toggle controls the interactive guide only. The complete location
list intentionally contains all spoilers. No console command assumes a user's
load-order prefix. The map switch also hides starting conditions and unlock details in its entry panel. The catalogue and other guides are explicitly outside its scope.

## Verify

```sh
npm ci
npx playwright install chromium
npm run preview
# in another terminal
npm run check
npm test
```

`BROWSER_EXECUTABLE` can select an existing Chromium/Chrome executable.
`SITE_URL` defaults to `http://127.0.0.1:4173`. Browser checks cover desktop,
tablet, phone, vehicle filters and speed units, stunt controls, course diagrams,
horse traits, marker selection, URL links, spoilers, storage failure,
no-JavaScript fallback, clipboard and project-path hosting. Screenshots go to
the ignored `artifacts/` folder.

The font is the unmodified Monofonto 2.000 by Ray Larabie, matching the
game’s list and label typeface. `public/assets/monofonto-readme.html` preserves
the accompanying original licence and notices. Source:
https://www.abstractfonts.com/font/845 (font and readme in the same package).
Do not replace it with a newer desktop-only release without checking its licence.
Map and vehicle renders come from the existing mod workspace. The home page
uses the original Monster Truck, Bicycle Races, Mmm... Donuts and Companion
Horses Demo thumbnails from the author's video folders. The images are copied
without alteration. Full video files are not bundled. The public credits page
records provenance. Original font licence notices are preserved.

The sound audit uses active `DrivablesNVSEAudio.ini` banks and their provenance,
including the fleet choices, tracked choices, motorcycle, DeSoto and Monster
Truck manifests. Older donor recommendations can describe superseded choices.
The driving guide follows the current ride hints and runtime policies. Sound
sources describe the recording basis, independently of fuel type and vehicle lore.

The visual controller reference has 23 ride, gear and garage layouts, Xbox and Steam Deck
labels, and a weapon-drawn mode. `control-data.js` follows `RideControlsPolicy.h`,
the current plane input and parachute input. Shared actions assume the stock
Fallout pad layout. Stunt combinations use the same button renderer. Check the
source again when controls change, including tap/hold behaviour. The FAQ follows ConfigMenu.cpp and WorldPage.cpp. The FAQ allows the author’s tentative 2027 timing for revisiting NVForever.

The 1.1.0 chapters and four new fleet entries use in-game captures. Older vehicle images use the mod's 25 studio loading-screen renders. They
are exported at their intended display aspect ratio, with small catalogue
thumbnails. Another 23 renders use the matching shipped models and liveries. Eight guide stills come from the author's own videos. The source
folders and frame positions are recorded in `scripts/media_sources.py`. Refresh
these with `python3 scripts/import-media.py /path/to/DrivablesNVSE /path/to/Videos`.
The regular content export retains the vehicle image mapping. The screenshots
are normal captured frames with no scene alterations. Images can be enlarged
from the guides, catalogue and placement entries.

Vehicles without loading-screen artwork are rendered from their shipped meshes and textures
with `scripts/render-studio.py`, using softbox lighting and a reflective floor.
Extract with `python3 scripts/render-studio.py --source /path/to/DrivablesNVSE
--work /path/to/site/artifacts/studio`, then run Blender in background mode with
`--python scripts/render-studio.py -- --work /path/to/site/artifacts/studio`.
Use Windows paths for Windows Blender. `--vehicle desoto commonwealth` limits
either stage to selected vehicles. Extraction needs PyFFI, Pillow and NumPy. Add `--game-data /path/to/FalloutNewVegas/Data`
when a mesh references vanilla textures. Extraction uses the mod’s BSA reader,
and skinned geometry is posed before rendering.
Rendering uses Cycles and does not alter the game assets.
The media importer keeps the bundled images when these local sources are absent.

The 18 original PNG description headers are hosted under `public/nexus-headers/`.
Open https://into-the-rough.github.io/new-vegas-drivables/nexus-headers/ for the
previews, direct image URLs and BBCode. Refresh them with
`python3 scripts/import-nexus-headers.py /path/to/Ready-to-Upload`.
The files are copied unchanged. Keep these filenames stable because Nexus
descriptions link to them directly.

## Shared mod-page graphics

The reusable ITR Modding header library is at
https://into-the-rough.github.io/new-vegas-drivables/mod-graphics/.
It contains public PNG images and BBCode examples. Mod descriptions and private
plugin source files are not bundled with the website.

- `public/mod-graphics/shared/ivory-amber/v1/headers/`: common section headings.
- `public/mod-graphics/shared/ivory-amber/v1/subheaders/`: smaller subsection headings.
- `public/mod-graphics/mods/<mod-slug>/v1/title.png`: individual branded titles.
- `pages/mod-graphics/<mod-slug>.json`: each mod's title and heading list.

For another mod, copy the JSON manifest, change its slug/title and add any heading
labels it needs. Render with the local Gothic 821 Condensed font:

```sh
python3 scripts/build-mod-graphics.py \
  --config pages/mod-graphics/sniper-elite-killcam.json \
  --font /path/to/Gothic821Condensed-Regular.otf \
  --description /path/to/nexus_description.bbcode \
  --output /path/to/local/mod-page-folder
```

The output folder contains `nexus_description.bbcode`, `header-bbcode.txt`,
`Ready to Upload/` PNGs and private `.work` backups/previews. The script replaces
the page title, section headings, INI subsection headings and Optional label,
then checks that the remaining description text is unchanged. It does not edit
the supplied description in place.

Shared images are reused across mods; do not rename or delete published images.
Changing the font, palette or layout requires a new style version (`v2`, etc.).
The builder refuses to silently overwrite a shared image with different pixels.
Only publish the generated public assets and their manifest, never a private
description file or the font file. Existing `/nexus-headers/` URLs remain valid.

## Site presentation

Shared descriptions, canonicals, social previews and the sitemap come from
`scripts/site_metadata.py`. The homepage has a silent 32-second gameplay preview, downloaded only on demand.
Its YouTube link uses the author-selected video. Rebuild the preview with
`python3 scripts/make-gameplay-preview.py /path/to/Videos` (FFmpeg required).
Release status is on the homepage and in `pages/faq.html`. Installation guidance covers prerequisites, first installation on an existing character and rollback with a pre-install save.

Monofonto remains the default. The Simpler text button in the footer changes body text to a
system sans serif and persists locally across pages. It leaves headings and
navigation in Monofonto and still works when browser storage is unavailable.

Keyboard defaults in `public/keyboard-data.js` were checked against the mod's
`RideControlsPolicy.h`, `RideControls.cpp`, `Config.h` and shipped INI. Movement,
Activate, Jump, Crouch, Fire, Aim, Camera and Pip-Boy follow the game's bindings.
Other ride keys use the mod's defaults. Keep the keyboard reference in step with
those sources when bindings change. The control and stunt selectors share their
input device within the page.

Run `python3 scripts/optimise-images.py` after replacing homepage source artwork
(Pillow and ImageMagick required). It makes WebP cards, a small map thumbnail and
PNG icons from the existing SVG mark. The original JPEGs remain available for
existing links and social previews.
