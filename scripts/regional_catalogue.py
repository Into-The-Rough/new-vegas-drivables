"""Discoveries outside the Mojave placement audit."""
import struct


CAPITAL_SITES = {
    'springvalebicycle': 'Springvale',
    'springvaleschoolskateboard': 'Springvale School',
    'bigtownskateboard': 'Big Town',
    'littlelamplightpogo': 'Little Lamplight',
    'superdupermarthopper': 'Super-Duper Mart',
    'canterburyunicycle': 'Canterbury Commons',
    'canterburycart': 'Canterbury Commons',
    'tenpennywheelchair': 'Tenpenny Tower',
    'rivetcitywheelchair': 'Rivet City',
    'arefubicycle': 'Arefu',
    'andalebicycle': 'Andale',
}


def add_capital_sites(config, records, entries):
    profiles = {}
    for entry in entries:
        profile = entry.get('profile')
        if profile is None:
            continue
        base = int(config[f'Vehicle{profile}']['sForm'].split('|')[1], 16)
        profiles.setdefault(records[0x01000000 | base]['editor_id'], entry)
    assert set(config['WorldSites']) == set(CAPITAL_SITES), 'refresh the Capital Wasteland site names'
    for site, row in config['WorldSites'].items():
        world, editor_id, *_ = row.split(',')
        assert world == 'Wasteland'
        ride = profiles[editor_id]
        is_cart = ride['profile'] == 48
        access = ('Register your horse in the stable, then back it between the shafts to harness the cart.' if is_cart else
                  'Activate the vehicle to ride it.')
        entries.append(dict(id='ttw-' + site, profile=ride['profile'], name=ride['name'],
                            category=ride['category'], kind='discovery', region='Capital Wasteland',
                            location=CAPITAL_SITES[site], ref=None, mapPoint=None, approximate=False,
                            state='Ready to hitch' if is_cart else 'Ready to ride',
                            condition='Working vehicle', reserve='No fuel required', fuel=ride['fuel'],
                            acquisition=f'With Tale of Two Wastelands and Capital Wasteland finds enabled, the vehicle appears on clear ground near {CAPITAL_SITES[site]} the first time you pass. {access}',
                            note='', repair=0, tools=0, parts='No items', image=None))


def add_skatepark(esm, config, entries):
    #the embedded world stores these references outside the manifest's individual records
    for profile, editor_id, name, category in (
        (3, 'TDSkateparkBicycleREF', 'Bicycle', 'Bikes'),
        (6, 'TDSkateparkBoardREF', 'Skateboard', 'Oddballs'),
        (63, 'TDSkateparkBmxREF', 'BMX Bike', 'Bikes'),
    ):
        edid = editor_id.encode() + b'\0'
        base = int(config[f'Vehicle{profile}']['sForm'].split('|')[1], 16)
        signature = b'EDID' + struct.pack('<H', len(edid)) + edid + b'NAME\x04\x00' + struct.pack('<I', 0x01000000 | base)
        start = esm.index(signature) - 24
        assert esm[start:start + 4] == b'REFR', editor_id
        ref = f'{struct.unpack_from("<I", esm, start + 12)[0] & 0xFFFFFF:06X}'
        board = profile == 6
        access = {'Bicycle': 'Look along the edge of the concrete slab beside the skateboard.',
                  'Skateboard': 'Borrow the board at the edge of the concrete slab. It stays in the arena and returns to its parking spot on your next visit.',
                  'BMX Bike': 'The BMX stands beside the regular bicycle at the edge of the concrete slab. Ride it straight onto the ramps.'}[name]
        entries.append(dict(id='skatepark-skateboard' if board else 'v-' + ref.lower(), profile=profile,
                            name=name, category=category, kind='reward' if board else 'discovery',
                            region='Thunderdome', location='Thunderdome skatepark', ref=ref, mapPoint=None,
                            approximate=False, state='Arena loan' if board else 'Ready to ride',
                            condition='Working vehicle', reserve='No fuel required', fuel='None',
                            acquisition='Enter the Thunderdome through F10 → Racing and head for the skatepark. ' + access,
                            note='', repair=0, tools=0, parts='No items', image=None))
