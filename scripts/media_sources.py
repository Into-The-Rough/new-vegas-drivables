"""Vehicle studio images and selected frames from the author's gameplay videos."""
from PIL import Image

RENDERS = {
    1: 'buggy', 2: 'hotrod', 3: 'rustybicycle', 4: 'motorcycle',
    6: 'skateboard', 7: 'oldrustycar', 8: 'unicycle', 9: 'buggy736',
    10: 'corvega', 11: 'truckflatbed', 12: 'wheelchair', 13: 'highwayman',
    14: 'patrolcar', 16: 'deathcar', 17: 'hopper', 18: 'pogo',
    19: 'hoverbike', 20: 'vertibird', 33: 'motorchariot', 34: 'formula',
    35: 'boat02', 36: 'smallplane', 37: 'b29', 15: 'golfcart',
    62: 'hovercraft',
}

STUDIO_RENDERS = {
    49: 'street-cleaner', 50: 'bucket-loader', 51: 'fighter-jet', 52: 'shuriken',
    53: 'scrambler', 54: 'balloon', 55: 'army-truck', 56: 'fire-engine',
    39: 'pershing', 40: 'alien', 41: 'commonwealth', 42: 'marine-apc',
    43: 'interceptor', 44: 'desoto', 45: 'biplane', 46: 'monster-truck',
    100: 'go-kart', 47: 'trailer', 48: 'wooden-cart', 58: 'army-jeep',
    57: 'supercharged-highwayman', 63: 'bmx', 64: 'tandem',
}

CAPTURES = {
    'flight': ('daytime-flight-demo-video', 50.92),
    'parachute': ('parachute-video', 60.67),
    'hover-bike': ('new-vegas-drivables-hoverbike-demo', 86.32),
    'horse-road': ('companion-horses-world-integration-video', 127.41),
    'horse-race': ('wip-horse-racing-video', 48.67),
    'ivanpah': ('ivanpah-race-test-video', 48.85),
    'motorcycle-stunts': ('mmm-donuts-video', 47.27),
    'thunderdome': ('new-vegas-drivables-monster-truck', 68.79),
}


def vehicle_image(profile):
    name = {65: 'hang-glider', 66: 'bighorner', 67: 'brahmin', 101: 'fusion-flea'}.get(profile, RENDERS.get(profile))
    if profile in STUDIO_RENDERS:
        name = STUDIO_RENDERS[profile] + '-studio'
    return f'fleet/{name}.webp' if name else None


def save_vehicle_image(image, destination):
    image = image.convert('RGB').resize((1024, 576), Image.Resampling.LANCZOS)
    image.save(destination, quality=88, method=6)
    thumbnail = destination.with_name(f'{destination.stem}-thumb.webp')
    image.resize((320, 180), Image.Resampling.LANCZOS).save(thumbnail, quality=85, method=6)


def export_renders(source, assets, names=None):
    fleet = assets / 'fleet'
    fleet.mkdir(parents=True, exist_ok=True)
    for name in RENDERS.values() if names is None else names:
        path = source / f'mod/textures/interface/loading/drivables/{name}.dds'
        if not path.exists() and all((fleet / f'{name}{suffix}.webp').exists() for suffix in ('', '-thumb')):
            continue
        with Image.open(path) as image:
            #loading textures are stored at 2:1 and displayed at 16:9 in game
            save_vehicle_image(image, fleet / f'{name}.webp')


def apply_images(data):
    for item in data['entries'] + data['vehicles']:
        path = vehicle_image(item.get('profile'))
        if path:
            item['image'] = path


def export_studio_renders(assets, names=None):
    for name in STUDIO_RENDERS.values() if names is None else names:
        path = assets.parents[1] / 'artifacts/studio' / f'{name}.png'
        destination = assets / 'fleet' / f'{name}-studio.webp'
        if not path.exists() and destination.exists():
            continue
        with Image.open(path) as image:
            save_vehicle_image(image, destination)
