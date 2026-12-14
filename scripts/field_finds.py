"""Portable equipment, service points and rides added after the placement audit."""
import re
import struct

# The Flea is an add-on, so its catalogue number is local to this site.
FLEA = 101
SITES = {
    'DrvFusionFleaRepconnREF': ('flea-repconn', 'REPCONN headquarters. Look beside the wrecks in the south car park.'),
    'DrvHangGliderPackBlackMountainREF': ('glider-black-mountain', 'Black Mountain. Check the inner wall of the metal structure.'),
    'DrvHangGliderPackJacobstownREF': ('glider-jacobstown', 'North of Jacobstown, by the tank on the high ridge. Approach the stone rim from the south and aim into the gap for Take.'),
    'DrvHangGliderPackSnipersNestREF': ('glider-snipers-nest', 'Sniper’s Nest. Look along the ridge beside the camp.'),
    'DrvWingsuitNellisHangarsREF': ('wingsuit-nellis', 'Nellis hangars. Look between the generator and the hangar entrance.'),
    'DrvWingsuitGuardianPeakREF': ('wingsuit-guardian', 'Guardian Peak. Look on the ground by the tent.'),
    'DrvBighornerGoodspringsREF': ('bighorner-goodsprings', 'Goodsprings. Look beside the hitching rail for the animal with a saddle.'),
    'DrvBighornerJacobstownREF': ('bighorner-jacobstown', 'Jacobstown. Look near the lodge for the saddled Bighorner.'),
    'DrvBrahminNovacREF': ('brahmin-novac', 'Novac. Check the barrel by the hitching rail. Look for stirrups and a saddle.'),
    'DrvBrahminTradingPost188REF': ('brahmin-188', '188 Trading Post. Look for the saddle beside the parked trucks.'),
    'DrvCowboyLassoGoodspringsREF': ('lasso-goodsprings', 'Goodsprings. Look on the ground at the hitching rail.'),
    'DrvCowboyLassoNovacREF': ('lasso-novac', 'Novac. Check the hitching rail beside the fire barrel.'),
    'DrvCowboyLassoTradingPost188REF': ('lasso-188', '188 Trading Post. Approach from the west and aim beside the hitching rail or between its posts.'),
    'DrvCowboyLassoMojaveOutpostREF': ('lasso-outpost', 'Mojave Outpost. The coil is on the ground beside the hitching rail.'),
    'DrvCrusherControlsREF': ('gibson-crusher', 'Gibson Scrapyard. Look for the press on the driveway and the control station beside the bed.'),
}


def field_finds(records, field, esm, config, policy):
    by_name = {record.get('editor_id'): record for record in records.values()}
    finds = []
    for editor_id, (slug, location) in SITES.items():
        record = by_name[editor_id]
        base = records[int.from_bytes(field(record, 'NAME'), 'little')]['editor_id']
        entry = dict(id=slug, name=field(by_name[base], 'FULL').decode().rstrip('\0'), category='Gear',
                     kind='discovery', ref=record['form_id'][2:], location=location, region='Mojave',
                     mapPoint=list(struct.unpack('<6f', field(record, 'DATA'))[:2]), approximate=False,
                     state='Pick up', condition='Ready to use.', reserve='', fuel='None', parts='No items',
                     repair=0, tools=0, note='', image=None)
        if base == 'DrvFusionFlea':
            entry.update(profile=FLEA, category='Cars', state='Repair needed', fuel='Reactor Coolant', repair=40,
                         condition='Damaged engine.', reserve='Empty coolant reservoir.',
                         acquisition='Inspect the car with Repair 40. No toolbox is needed. Add Reactor Coolant before driving.',
                         note='Check F10 → World → Vehicles to find → Fusion Flea at REPCONN.', guide='fusion-flea')
        elif base == 'DrvHangGliderPack':
            entry.update(profile=65, name='Hang Glider', category='Air', state='Packed Hang Glider',
                         acquisition='Take the Packed Hang Glider. Outdoors, drop one from Misc in the Pip-Boy. Choose Fly and hold Jump to launch.',
                         note='The Boomer Munitions Manager at Nellis also stocks the pack once you have permission to trade.',
                         condition='Folded in a pack.', guide='hang-glider')
        elif base == 'DrvWingsuit':
            entry.update(acquisition='Equip the Wingsuit Pack under Apparel. Step off a high ledge and press Jump once you’re falling.',
                         note='Also sold by Blake at Crimson Caravan, Quartermaster Bardon at Hoover Dam and the Boomer Munitions Manager at Nellis, subject to trade access.',
                         image='screens/wingsuit.webp', guide='wingsuit')
        elif base == 'DrvBighorner':
            entry.update(profile=66, category='Mounts', state='Tame with Survival', survival='40', access='Tame',
                         acquisition='Activate the saddled Bighorner with Survival 40. Use the mount controls. Horn triggers a headbutt.',
                         condition='Already saddled.', reserve='Uses stamina.', guide='new-mounts')
        elif base == 'DrvBrahmin':
            entry.update(profile=67, category='Mounts', state='Owned locally', access='Buy or steal', parts='1,500 caps to buy',
                         acquisition='Activate the saddled Brahmin and choose Buy or Steal. After buying, activate it again to ride.',
                         condition='Already saddled.', reserve='Uses stamina.', guide='new-mounts')
        elif base == 'DrvCowboyLasso':
            entry.update(acquisition='Take the coil and equip the Cowboy Lasso. Draw it, hold Aim to wind up and press Attack to cast.',
                         note='Hold Sneak to reel in a wild horse, then use Activate when Tame appears.',
                         image='screens/lasso.webp', guide='lasso')
        elif base == 'DrvCrusherControls':
            entry.update(name='Car crusher', category='Services', kind='service', state='Scrapyard', access='Use controls',
                         acquisition='Park on the bed, get out and empty the boot. Check the offer at the controls before confirming.',
                         condition='Pays caps and Scrap Metal.', note='The press permanently destroys accepted vehicles and their contents.',
                         image='screens/crusher.webp', guide='crusher')
        else:
            raise ValueError(f'Unexpected base for {editor_id}: {base}')
        if 'profile' in entry:
            form = config[f'Vehicle{entry["profile"]}']['sForm'].split('|')[1]
            expected = by_name['DrvHangGlider'] if entry['profile'] == 65 else by_name[base]
            assert int(form, 16) == int(expected['form_id'][2:], 16), editor_id
        finds.append(entry)

    for group in ('kPickups', 'kMounts'):
        block = re.search(rf'{group}\[\] = (.*?);', policy)[1]
        for ref, base in re.findall(r'\{(0x\w+), (0x\w+)\}', block):
            record = records[0x01000000 | int(ref, 16)]
            assert record['editor_id'] in SITES and int.from_bytes(field(record, 'NAME'), 'little') == 0x01000000 | int(base, 16)

    editor_id = b'DrvFusionFleaThunderdomeREF\0'
    signature = b'EDID' + struct.pack('<H', len(editor_id)) + editor_id + b'NAME\x04\x00' + field(by_name['DrvFusionFleaRepconnREF'], 'NAME')
    offset = esm.index(signature) - 24
    assert esm[offset:offset + 4] == b'REFR'
    flea = next(e for e in finds if e.get('profile') == FLEA)
    finds.append(dict(flea, id='flea-thunderdome', ref=f'{struct.unpack_from("<I", esm, offset + 12)[0] & 0xFFFFFF:06X}',
                      region='Thunderdome', mapPoint=None, location='Thunderdome. East of the arrival point, beside the stunt equipment.',
                      state='Ready to drive', repair=0, condition='Working car.', reserve='Check the coolant gauge.',
                      acquisition='Open F10 → Racing → Thunderdome. Look for the small blue car with a bubble canopy.', note=''))
    return finds
