"""Generate a no-JavaScript companion guide from the exported public content."""
import json
import re
from html import escape
from pathlib import Path
from modder_reference import content as modder_content
from site_navigation import navigation
from site_metadata import metadata, sitemap, PAGES, BASE

ROOT = Path(__file__).resolve().parents[1]
public = ROOT / 'public'
data = json.loads((public / 'content.js').read_text().removeprefix('window.DRIVABLES = ').removesuffix(';\n'))
index = (public / 'index.html').read_text()

def photo(match):
    name, caption = match.groups()
    path = 'assets/' + (name if name.startswith('fleet/') else 'screens/' + name) + '.webp'
    assert (public / path).is_file(), name
    return (f'<figure class="guide-photo"><a href="{path}" data-lightbox data-caption="{escape(caption)}">'
            f'<img src="{path}" alt="{escape(caption)}" loading="lazy" width="1440" height="810"></a>'
            f'<figcaption><span>{escape(caption)}</span><span>Enlarge →</span></figcaption></figure>')


guide = (ROOT / 'pages/field-guide.html').read_text()
guide = re.sub(r'<!--photo ([\w/-]+)\|([^>]+)-->', photo, guide)
kit_rows = []
for vehicle in sorted(data['vehicles'], key=lambda v: v['name']):
    if kit := vehicle.get('kit'):
        options = [label for key, label in [('body', 'Fittings'), ('plate', 'plate'), ('tint', 'tint')] if kit[key]]
        kit_rows.append(f'<li><a href="#ride={vehicle["entries"][0]}">{escape(vehicle["name"])}</a> · {", ".join(options).capitalize()}</li>')
guide = guide.replace('<!--kits-->', ''.join(kit_rows))
index, count = re.subn(r'<!--field-guide-->.*?<!--/field-guide-->', lambda _: '<!--field-guide-->\n' + guide + '<!--/field-guide-->', index, flags=re.S)
assert count == 1
counts = data['counts']
placement_summary = (f"{counts['placements']} discoveries including {counts['ttwPlacements']} in TTW and "
                     f"{counts['optionalPlacements']} in the optional Long 15 · {counts['herds']} wild herds · {len(data['rails'])} hitching posts · Gibson Scrapyard crusher")
index, count = re.subn(r'<!--placement-summary-->.*?<!--/placement-summary-->', lambda _: '<!--placement-summary-->' + placement_summary + '<!--/placement-summary-->', index, flags=re.S)
assert count == 1, 'expected one placement summary slot'
default_rows = ''.join(f'<tr><th scope="row">{escape(row["name"])}</th><td>{escape(row["value"])}</td></tr>' for row in data['defaults'])
index, count = re.subn(r'<!--default-settings-->.*?<!--/default-settings-->', lambda _: '<!--default-settings-->' + default_rows + '<!--/default-settings-->', index, flags=re.S)
assert count == 1, 'expected one default settings slot'
cargo_rows = ''.join(f'<tr><th scope="row">{escape(v["name"])}</th><td>{v["cargo"]:,.0f}</td></tr>' for v in sorted(data['vehicles'], key=lambda v: (v['cargo'], v['name'])) if v['cargo'] > 0)
index, count = re.subn(r'<!--cargo-limits-->.*?<!--/cargo-limits-->', lambda _: '<!--cargo-limits-->' + cargo_rows + '<!--/cargo-limits-->', index, flags=re.S)
assert count == 1, 'expected one cargo limits slot'
index, count = re.subn(r'<!--metadata-->.*?<!--/metadata-->', lambda _: '<!--metadata-->' + metadata('index.html') + '<!--/metadata-->', index, flags=re.S)
assert count == 1, 'expected one metadata slot'
analytics = (ROOT / 'pages/analytics.html').read_text().strip()
index, count = re.subn(r'<!--analytics-->.*?<!--/analytics-->', lambda _: '<!--analytics-->' + analytics + '<!--/analytics-->', index, flags=re.S)
assert count == 1, 'expected one analytics slot'
faq = (ROOT / 'pages/faq.html').read_text()
embedded_faq = faq.replace('<h1>', '<h2>').replace('</h1>', '</h2>').replace('href="index.html#', 'href="#')
index, count = re.subn(r'<!--faq-content-->.*?<!--/faq-content-->', lambda _: '<!--faq-content-->\n' + embedded_faq + '      <!--/faq-content-->', index, flags=re.S)
assert count == 1, 'expected one FAQ content slot'
index, count = re.subn(r'<!--site-navigation-->.*?<!--/site-navigation-->', lambda _: '<!--site-navigation-->' + navigation(index=True) + '<!--/site-navigation-->', index, flags=re.S)
assert count == 1, 'expected one navigation slot'
(public / 'index.html').write_text(index)


def page(title, body, active=''):
    current = active or {'Complete location guide': 'placements', 'Vehicle speeds': 'vehicles', 'Sound & passengers': 'sounds'}.get(title, '')
    extra_head = '<link rel="stylesheet" href="modders.css"><script defer src="modders.js"></script>' if active == 'modders' else ''
    nav = navigation(current)
    filename = next(name for name, details in PAGES.items() if details[0] == title)
    return f'''<!doctype html>
<html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#090909">{metadata(filename)}<link rel="stylesheet" href="style.css"><link rel="stylesheet" href="navigation.css"><script defer src="navigation.js"></script><link rel="stylesheet" href="guides.css"><link rel="stylesheet" href="media.css"><script defer src="gallery.js"></script>{extra_head}<link rel="stylesheet" href="reading.css"><script defer src="reading.js"></script></head>
<body><div class="site-shell"><header class="site-header"><a class="brand" href="index.html">New Vegas Drivables</a><div class="profile-links"><a class="text-link" href="https://www.nexusmods.com/newvegas/mods/100007">Nexus Mods ↗</a><a class="text-link" href="index.html#start">Player guides →</a></div></header>{nav}<main class="plain-page">{body}</main><footer class="site-footer"><p>New Vegas Drivables by <a href="https://www.nexusmods.com/profile/intotherough">intotherough</a>.</p><div><a href="faq.html">FAQ</a><a href="about.html">Ethos & development</a><a href="https://www.youtube.com/@OliverSwanickProductions">YouTube ↗</a><a href="index.html" class="text-link">Home</a><button type="button" class="reading-toggle" data-reading-font aria-pressed="false" hidden>Simpler text</button></div></footer></div>{analytics}</body></html>'''


rows = []
for entry in data['entries']:
    gate = f"Survival {entry['survival']}" if 'survival' in entry else f"Repair {entry['repair']}" if entry['repair'] else 'No repair skill gate'
    guide = f'<br><a href="index.html#{entry["guide"]}">How to use it →</a>' if entry.get('guide') else ''
    requirements = '' if entry['category'] in ('Gear', 'Services') or entry.get('guide') == 'hang-glider' else f"{escape(gate)} · {escape(entry['parts'])}<br>"
    rows.append(f'''<tr id="{entry['id']}"><td><a href="index.html#ride={entry['id']}">{escape(entry['name'])}</a><br>{escape(entry['category'])} · {escape(entry['region'])}</td><td>{escape(entry['location'])}<br><small>{escape(entry['state'])}</small></td><td>{requirements}{escape(entry['acquisition'])}{'<br><em>'+escape(entry['note'])+'</em>' if entry['note'] else ''}{guide}</td><td>{escape(entry['fuel'])}<br>{escape(entry['reserve'])}</td></tr>''')
(public / 'locations.html').write_text(page('Complete location guide', f'''<h1>Complete location list</h1><p>{placement_summary}. The list also covers awards, loans and road traffic. This page includes location spoilers.</p><p>Vehicles to find and Wild horses are on by default under F10 → World. Starting conditions are for discoveries before you use or repair them.</p><div class="table-scroll"><table class="location-table"><thead><tr><th scope="col">Ride, gear or service</th><th scope="col">Location / route</th><th scope="col">How to get or use it</th><th scope="col">Supply / starting reserve</th></tr></thead><tbody>{''.join(rows)}</tbody></table></div>'''))
rows = []
for vehicle in sorted(data['vehicles'], key=lambda v: v['name']):
    links = ''.join(f'<a href="locations.html#{id}">{escape(next(e["location"] for e in data["entries"] if e["id"] == id))}</a>' for id in vehicle['entries'])
    portrait = f'<a class="vehicle-portrait" href="assets/{vehicle["image"]}" data-lightbox data-caption="{escape(vehicle["name"])} · vehicle image"><img src="assets/{vehicle["image"].replace(".webp", "-thumb.webp")}" alt="{escape(vehicle["name"])} vehicle image" width="320" height="180" loading="lazy"></a>' if vehicle['image'] else ''
    rows.append(f'''<tr><th scope="row">{portrait}{escape(vehicle['name'])}<small>{escape(vehicle['description'])}</small></th><td>{escape(vehicle['category'])}</td><td>{round(vehicle['mph'])}</td><td>{round(vehicle['kmh'])}</td><td>{escape(vehicle['fuel'])}</td><td class="vehicle-links">{links}</td></tr>''')
(public / 'vehicles.html').write_text(page('Vehicle speeds', f'''<h1>Vehicles & speeds</h1><p>Standard top speeds from the F10 garage. Boost, tuning, load and terrain affect your speed in play. Horse speeds depend on individual traits.</p><p><a href="index.html#vehicles">Search, filter and sort the catalogue</a> or <a href="sounds.html">check sounds and passenger positions</a>.</p><div class="table-scroll"><table class="vehicle-table"><thead><tr><th scope="col">Vehicle</th><th scope="col">Type</th><th scope="col">mph</th><th scope="col">km/h</th><th scope="col">Supply</th><th scope="col">Where to find it</th></tr></thead><tbody>{''.join(rows)}</tbody></table></div>'''))
sound_rows = []
passenger_rows = []
for vehicle in sorted(data['vehicles'], key=lambda v: v['name']):
    name = f'<a href="index.html#ride={vehicle["entries"][0]}">{escape(vehicle["name"])}</a>'
    sound_rows.append(f'<tr><th scope="row">{name}</th><td>{escape(vehicle["sound"]["source"])}</td><td>{escape(vehicle["sound"]["detail"])}</td></tr>')
    passenger_rows.append(f'<tr><th scope="row">{name}</th><td>{vehicle["passengers"] or "Solo"}</td><td>{escape(vehicle["passengerNote"])}</td></tr>')
sound_rows.append('<tr><th scope="row"><a href="index.html#horses">Horses</a></th><td>Horse recordings</td><td>Hoofbeats, breathing and vocal sounds support pace, movement and behaviour.</td></tr>')
(public / 'sounds.html').write_text(page('Sound & passengers', f'''<h1>Sound & passengers</h1><p>Recording sources are sound-design choices. They do not change a vehicle’s Fallout identity or fuel supply. <a href="index.html#sounds">Search the sound mappings</a>.</p><div class="table-scroll"><table class="sound-table"><thead><tr><th scope="col">Ride</th><th scope="col">Recording source</th><th scope="col">How it is used</th></tr></thead><tbody>{''.join(sound_rows)}</tbody></table></div><h2>Passenger positions</h2><p>These counts exclude the driver. Some positions require a dog or a humanoid companion. <a href="index.html#driving=companions">Read the companion guide</a>.</p><div class="table-scroll"><table class="passenger-table"><thead><tr><th scope="col">Vehicle</th><th scope="col">Passengers</th><th scope="col">Seating</th></tr></thead><tbody>{''.join(passenger_rows)}</tbody></table></div>'''))
(public / 'about.html').write_text(page('Ethos & development', (ROOT / 'pages/about.html').read_text()))
(public / 'faq.html').write_text(page('FAQ', faq, 'faq'))
(public / 'modders.html').write_text(page('Modders', modder_content(), 'modders'))
(public / 'patrols.html').write_text(page('Road patrols', (ROOT / 'pages/patrols.html').read_text(), 'modders'))
(public / 'credits.html').write_text(page('Credits', '''<h1>Credits & sources</h1><h2>The mod</h2><p>New Vegas Drivables is a Fallout: New Vegas mod by <a href="https://www.nexusmods.com/profile/intotherough">intotherough</a>. Watch the mod on <a href="https://www.youtube.com/@OliverSwanickProductions">Oliver Swanick Productions</a>.</p><h2>Thanks</h2><p>The mod is built on a lot of other people’s work. Same list as the Nexus page.</p><ul><li>The Long 15 team for the NCR Army Jeep, and the Dry Wells team for the motor chariot’s cart and tyres</li><li>Mazetism and Shiroyel for the Commonwealth Tank, with Bethesda’s original Fallout 4 assets</li><li>Renafox3d, TwoWeeks2Live and Schuckster for the Marine LVTP-8A</li><li>Renafox for the Old Rusty Car and the DeSoto, and Renafoxmaster for the Corvega</li><li>Malbers Animations for the horses (Horse AnimSet Pro). DonaldBinks’s Fallout 4 ghoul horse was the inspiration for the ghoul look, nothing from it is used</li><li>sarayel / Dawid Marciniak (Interceptor), Vlasov Konstantin (Highwayman), 3DE_Study (Hotrod), geevisual55 (Apocalyptic Buggy), Andre_Rmntc (Type 736 Buggy), SkynZombieZ (M26 Pershing), Vijaysarathi (Hover Bike), Leartes Studios and Retroepic (Formula Racer), amogusstrikesback2 (H1 Monster Truck), GRIP420 (Go Kart), Schwaeli (biplane), KevinAz61 (balloon), valerij1987 (hovercraft)</li><li>Andrei Milin and 1CharlieSheen (motorcycle), Hurricane (Scrambler), Spitfire’s Archive (Shuriken), Piotr “Pjot” Dyderski (bicycle), Erdem Dağdelen (BMX), Sameer.Rayeen (tandem), Bora Özakaltun (unicycle), neverfollow81 (wheelchair), RoboHoloclone12 (pogo stick), Doremi Harukaze (Hopper), Jamoues (skateboard), Max Keeley (skatepark kit)</li><li>Filip (wooden cart), Phoenix_Connor (covered car), PropShop (stunt ramp), Skipperino (toolbox), TopNotch Assets (parachute), Finley Searle (jerry can), kryoxshade and hoxsvl (wheels), dnte (horse manure)</li><li>GoodListener (horse nicker) and F.M.Audio (trailer chain), plus CC0 sounds by o_ciz, gecop, Alexbuk, Kuvainraastaja, ldezem, Pól, CeebFrack, craigsmith and 13FPanska_Mikova_Adela, and a CC0 rust texture from Poly Haven. The jet cannon is cut from US Air Force footage on DVIDS (public domain)</li><li>Bought animation packs: Car Interaction Animset Vol.1, the cyclist animations from 3dexport, a parachute animation pack, a skateboard pack from Fab and Bike Rampage</li><li>The xNVSE team, without whom none of this works</li></ul><h2>The guide</h2><p>Locations, restoration requirements and unlock routes come from the mod’s placement records and implementation notes. Vehicle speeds use the same settings and conversion as the F10 garage. Circuit diagrams follow the race routes. The new flight, lasso, mount, garage and scrapyard pictures are in-game captures. Vehicle renders and showcase artwork come from the mod’s own assets and videos. The amber text, selection outlines and tabs follow the in-game F10 menu.</p><h2>Vehicle models</h2><p>These studio images show models adapted for New Vegas Drivables under <a href="https://creativecommons.org/licenses/by/4.0/">Creative Commons Attribution 4.0 International</a>.</p><ul><li><a href="https://sketchfab.com/3d-models/hovercraft-inspired-by-far-cry-6-game-7535f0a6888647948c2d3d6fe91f5a1e">Hovercraft inspired by Far Cry 6 game</a> by valerij1987, converted and retextured for the mod.</li><li><a href="https://sketchfab.com/3d-models/bmx-bike-fe10f12853044affbdc9e835eabc2c81">BMX Bike</a> by Erdem Dağdelen, converted and rigged for the mod.</li><li><a href="https://sketchfab.com/3d-models/fallout-2-highwayman-1ce01ad4b09d4c59babc4a411e3c0065">Fallout 2 Highwayman</a> by Vlasov Konstantin, converted and rigged for the mod. The Supercharged Highwayman image uses its clean livery.</li></ul><h2>Map & game</h2><p>The Mojave map artwork and Fallout: New Vegas belong to their respective rights holders. This is an unofficial fan project.</p><h2>Font</h2><p>Monofonto by Ray Larabie, the typeface used for the game’s menu text. This site includes the unmodified 2.000 release and its <a href="assets/monofonto-readme.html">original readme and licence</a>, which permits use and redistribution. The original package is available from <a href="https://www.abstractfonts.com/font/845">Abstract Fonts</a>. The designer’s current catalogue is at <a href="https://typodermicfonts.com/monofonto/">Typodermic Fonts</a>.</p>'''))
print('Generated locations.html, vehicles.html, sounds.html, about.html, faq.html, credits.html, modders.html and patrols.html.')

(public / 'sitemap.xml').write_text(sitemap())
(public / 'robots.txt').write_text('User-agent: *\nAllow: /\nSitemap: ' + BASE + 'sitemap.xml\n')
