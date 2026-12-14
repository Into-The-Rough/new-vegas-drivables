window.DRIVABLES_KEYBOARD = (() => {
  const road = [['L','Lights','Tap'],['V','Ignition','Tap'],['J','Radio on / off','Tap'],['K','Next station','Tap']];
  const drive = [['W','Accelerate','Hold'],['S','Brake / reverse','Hold'],['A / D','Steer','Hold']];
  const boost = ['Left Shift','Boost, where fitted','Hold'];
  const brake = ['Left Alt','Handbrake','Hold'];
  const horn = ['R','Horn','Press'];
  const look = ['C','Look behind','Hold'];
  const jump = ['Space','Jump','Press'];
  const rides = {
    car: {controls:[...drive,brake,boost,horn,look], extras:road},
    kart: {controls:[...drive,brake,['Left Shift','Boost','Hold'],horn,look], extras:road.slice(0,2), note:'No fuel. The boost recharges. Reverse is available for recovery.'},
    motorcycle: {controls:[...drive,['Space','Wheelie','Hold while moving'],brake,boost,horn,look], extras:road, note:'Shuriken and Scrambler have no boost or radio.'},
    bicycle: {controls:[['W','Pedal','Hold'],['S','Brake','Hold'],['A / D','Steer','Hold'],['Left Shift','Sprint using AP','Hold'],['Space','Wheelie','Hold'],brake,['Left mouse','Kick during a bicycle race','Press'],['Right mouse','Light / throw race dynamite','Hold / release'],['R','Bell','Press'],look], note:'Hold Left Shift and press Space for a bunny hop.'},
    skateboard: {controls:[['W','Kick to build speed','Hold'],['Left Shift','Sprint kick using AP','Hold'],['S','Foot brake / push backwards','Hold'],['A / D','Steer / spin in the air','Hold'],['Space','Ollie / pump on a ramp','Hold, release to pop'],['Left Alt','Manual / grab in the air','Hold'],['Left Ctrl','Crouch','Press'],look], note:'Keep W held as you release Space for a kickflip. Land on a rail or a ledge edge to grind it.'},
    hopper: {controls:[['W','Keep bouncing','Hold'],['A / D','Steer','Hold'],['Space','Charged jump','Hold on the ground, then release'],look]},
    horse: {controls:[['W','Move forward','Hold'],['S','Gait down','Tap'],['A / D','Steer','Hold'],['Left Shift','Gait up / sprint','Tap / hold'],jump,['X','Footwork / sidestep','Hold near a standstill'],['F','Free look','Hold'],['Left Alt','Stop','Press'],['H','Pat / care wheel','Tap / hold'],['R','Kick','Press'],look], note:'By default the horse follows your view. Hold X and A or D for small side steps near a standstill. On foot, H interacts with a nearby horse or calls your horse from farther away. Tap Left Shift to increase gait, or hold it to sprint.'},
    hover: {controls:[...drive,brake,boost,['Space','Hop','Press'],['R','Repulsor pulse','Press'],look], extras:road, note:'Double-tap A or D to dodge sideways. Hold Left Alt to slow down and prevent boost.'},
    vtol: {controls:[['W / S','Move forward / back','Hold'],['A / D','Steer','Hold'],['Space','Climb','Hold'],['Left Ctrl','Descend','Hold'],['Left mouse','Fire weapon, where fitted','Hold'],['Q','Payload, where fitted','Press'],['R','Thermal view / stow gun','Tap / hold'],['N','Landing gear','Press'],['Numpad 1','Flares, where fitted','Press'],['Left Shift','Alien warp boost','Hold']], extras:[['L','Searchlight: aim, hold, off','Tap'],...road.slice(1)], note:'On the Alien Recon Craft, hold R for the tractor beam.'},
    plane: {controls:[['W','Increase throttle','Hold'],['S','Reduce throttle / brake','Hold'],['Mouse','Pitch / bank','Move'],['Right mouse','Free look','Hold'],['A / D','Rudder left / right','Hold'],['N','Landing gear','Press'],['Numpad 5','Cruise hold','Press'],['Q','Payload, where fitted','Press'],['Left mouse','Fire gun, where fitted','Hold'],look], extras:road.slice(1), note:'Build speed on a clear runway before pitching up. Mouse direction follows your flight settings.'},
    boat: {controls:[...drive,horn,look], extras:road, note:'The hovercraft uses boat controls. Steer early to allow for sideways drift.'},
    tank: {controls:[...drive,['Mouse','Aim turret','Move'],['Left mouse','Fire cannon','Press'],['Right mouse','Gunner’s sight in first person','Hold'],['Q','Secondary weapon, where fitted','Press, or hold for the flamer'],['I','Thermal view','Tap'],brake,horn,look], extras:road},
    industrial: {controls:[...drive,['N','Sweeper / work mode','Tap'],['Space','Tip bucket forward','Hold in work mode'],['Left Ctrl','Tilt bucket back','Hold in work mode'],brake,horn,look], extras:road, note:'Stop the loader and press N. W / S raise or lower the arm, A / D turn the cab, Space / Left Ctrl tilt the bucket. Press N again to return to driving.'},
    balloon: {controls:[['Space','Burner / climb','Hold'],['Left Ctrl','Vent / descend','Hold'],['W / S','Slow forward / backward movement','Hold'],['A / D','Turn basket','Hold'],['V','Ignition','Tap']], note:'The burner uses Flamer Fuel. Heat builds slowly, so begin venting early to land. Wind gets stronger with height.'},
    wingsuit: {controls:[['Space','Spread / fold wings','Press while falling'],['W / S','Dive / flare','Hold'],['A / D','Bank','Hold'],['F','Change camera','Tap'],['E','Open stocked parachute','After folding']], note:'Equip under Apparel. Release Jump after take-off and press it again in free fall. The suit does not supply a parachute.'},
    glider: {controls:[['Space','Launch / gain lift','Hold'],['W / S','Dive / flare','Hold'],['A / D','Bank','Hold'],['Left Ctrl','Air brake','Hold']], note:'Drop one Packed Hang Glider outdoors from Misc. Select Fly. Circle in rising air and flare before landing.'},
    lasso: {controls:[['Right mouse','Wind up','Hold'],['Left mouse','Cast / release','Press'],['Left Ctrl','Tug / reel in','Tap / hold'],['E','Tame / hogtie / untie','Press at prompt'],['Z','Pick up / put down','Press at prompt']], note:'Equip and draw the lasso first. Release Aim before casting to cancel. Quick throws use Attack alone.'},
    'mounted-lasso': {controls:[['G','Draw / put away','Press'],['Right mouse','Wind up','Hold'],['Left mouse','Cast / release','Press'],['Left Ctrl','Tug / reel in','Tap / hold']], note:'Draw the lasso in the saddle. Dismount for Hogtie.'},
    bighorner: {controls:[['W','Move forward','Hold'],['S','Slow down','Press'],['A / D','Steer','Hold'],['Left Shift','Sprint','Hold'],['Space','Jump','Press'],['R','Headbutt','Press while holstered'],['H','Pat / care wheel','Tap / hold'],['Left Alt','Stop','Press'],['C','Look behind','Hold']], note:'Steer with your view by default. Tame with Survival 40.'},
    brahmin: {controls:[['W','Move forward','Hold'],['S','Slow down','Press'],['A / D','Steer','Hold'],['Left Shift','Sprint','Hold'],['R','Moo','Press while holstered'],['H','Pat / care wheel','Tap / hold'],['Left Alt','Stop','Press'],['C','Look behind','Hold']], note:'Steer with your view by default. The Brahmin can pull a Wooden Cart but cannot jump.'},
    flea: {controls:[...drive,brake,horn,look], extras:road},
    customise: {controls:[['C','Customise','Garage'],['G','Manage','Garage'],['Enter','Try / remove part','Customise'],['R','Standard','Customise'],['Space','Review purchases','Customise'],['Enter','Confirm purchase','Review'],['Esc','Back','Press']], note:'Open the Garage and select your own parked ride nearby to preview changes.'},
    parachute: {controls:[['E','Deploy / cut away','Release after bailing, then press again'],['W A S D','Steer canopy','Hold'],['Left Ctrl','Faster descent','Hold'],['S','Flare for landing','Hold near the ground']], note:'Check for “Parachute packed” before bailing out. Press E again to deploy. Pressing it with the canopy open cuts it away.'}
  };
  const stunts = {
    'Cars/Handbrake skid':['Left Alt','A / D'],
    'Motorcycle/Wheelie':['Space'],
    'Motorcycle/Stoppie':['S'],
    'Motorcycle/Burnout':['W','Left Alt'],
    'Motorcycle/Donut':['W','Left Alt','A / D'],
    'Motorcycle/Air control':['W','S'],
    'Bicycle/Wheelie':['Space'],
    'Bicycle/Bunny hop':['Left Shift','Space'],
    'Skateboard/Ollie':['Space'],
    'Skateboard/Kickflip':['W','Space'],
    'Skateboard/Manual':['Left Alt'],
    'Skateboard/Spin':['A / D'],
    'Skateboard/Grab':['Left Alt'],
    'Skateboard/Pump':['Space'],
    'Skateboard/Grind':['Space'],
    'Hopper/Charged jump':['Space'],
    'Pogo Stick/Charged jump':['Space'],
    'Hover Bike/Side dodge':['A / D'],
    'Hover Bike/Hop':['Space'],
    'Hover Bike/Repulsor pulse':['R'],
    'Aircraft/Roll':['Mouse'],
    'Aircraft/Loop':['Mouse'],
    'Horse/Rear':['Left Shift','S']
  };
  return {rides, stunts};
})();
