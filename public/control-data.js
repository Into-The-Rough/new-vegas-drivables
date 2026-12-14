window.DRIVABLES_CONTROLS = (() => {
  const road = [['DUp','Lights','Tap'],['DDown','Ignition','Tap'],['DLeft','Radio on / off','Tap'],['DRight','Next station','Tap']];
  const look = ['R3','Look behind','Hold'];
  const horn = ['L3','Horn','Press'];
  const drive = [['RT','Accelerate','Hold'],['LT','Brake / reverse','Hold'],['LS','Steer','Left / right']];
  const rides = {
    car: {name:'Car & truck', weapon:true, recover:true, controls:[...drive,['LB','Handbrake','Hold'],['RB','Boost, where fitted','Hold'],horn,look], extras:road},
    kart: {name:'Go-kart', recover:true, controls:[...drive,['LB','Handbrake','Hold'],['RB','Boost','Hold'],horn,look], extras:road.slice(0,2), note:'No fuel. The boost recharges. Reverse is available for recovery.'},
    motorcycle: {name:'Motorcycle', weapon:true, recover:true, controls:[...drive,['Y','Wheelie','Hold while moving'],['LB','Handbrake','Hold'],['RB','Boost, where fitted','Hold'],horn,look], extras:road, note:'Shuriken and Scrambler have no boost or radio.'},
    bicycle: {name:'Bicycle, BMX & tandem', weapon:true, recover:true, controls:[['RT','Pedal','Hold'],['LT','Brake','Hold'],['LS','Steer','Left / right'],['RB','Sprint using AP','Hold'],['Y','Wheelie','Hold'],['LB','Kick during a bicycle race','Press'],['DUp','Light / throw race dynamite','Hold / release'],['L3','Bell','Press'],look], note:'For a bunny hop, hold Sprint and press Jump together.'},
    skateboard: {name:'Skateboard', recover:true, controls:[['RT','Kick to build speed','Hold'],['RB','Sprint kick using AP','Hold'],['LT','Foot brake / push backwards','Hold'],['LS','Steer / spin in the air','Left / right'],['Y','Ollie / pump on a ramp','Hold, release to pop'],['LB','Manual / grab in the air','Hold'],['L3','Crouch','Press'],look], note:'Keep Forward held as you release Jump for a kickflip. Land on a rail or a ledge edge to grind it.'},
    hopper: {name:'Pogo Stick & Hopper', weapon:true, recover:true, controls:[['RT','Keep bouncing','Hold'],['LS','Steer','Left / right'],['Y','Charged jump','Hold on the ground, then release'],look]},
    horse: {name:'Horse', weapon:true, drawn:[['L3','Gait up / sprint','Tap / hold'],['DRight','Kick','Press']], controls:[['RT','Move forward','Hold'],['LT','Gait down','Tap'],['LS','Steer','Left / right'],['RB','Gait up / sprint','Tap / hold'],['Y','Jump','Press'],['LB','Footwork / sidestep','Hold near a standstill'],['DLeft','Free look','Hold'],['DDown','Stop','Press'],['DUp','Pat / care wheel','Tap / hold'],['L3','Kick','Press'],look], note:'By default the horse follows your view. Hold Footwork and steer sideways for small side steps near a standstill. Tap Sprint to increase gait or hold it to sprint. On foot, hold D-pad down to open horse care.'},
    hover: {name:'Hover Bike', weapon:true, controls:[...drive,['RB','Boost','Hold'],['Y','Hop','Press'],['L3','Repulsor pulse','Press'],look], extras:road, note:'Double-tap the left stick sideways to dodge. Use the brake trigger to slow down. Handbrake has no default pad button.'},
    vtol: {name:'Vertibird & Alien Recon Craft', controls:[['LS','Move / steer','Tilt'],['RB','Climb','Hold'],['LB','Descend','Hold'],['RT','Fire weapon, where fitted','Hold'],['Y','Payload, where fitted','Press'],['X','Thermal view / stow gun','Tap / hold'],['LT','Flares','Press'],['L3','Alien tractor beam','Hold'],['R3','Landing gear','Press']], extras:[['DUp','Searchlight: aim, hold, off','Tap'],...road.slice(1)], note:'On the Vertibird, Horn is unused and Lights cycles the searchlight. On the Alien Recon Craft, hold Horn for the tractor beam. The warp boost has no default controller button. Assign it in the in-game Controls menu if you want to use it on a pad.'},
    plane: {name:'Planes & fighter jet', controls:[['RT','Increase throttle','Hold'],['LT','Reduce throttle / brake','Hold'],['LS','Pitch / bank','Pull back to raise the nose'],['RS','Free look','Tilt'],['LB','Rudder left','Hold'],['RB','Rudder right','Hold'],['L3','Landing gear','Press'],['DUp','Cruise hold','Press'],['Y','Payload, where fitted','Press'],['X','Fire gun, where fitted','Hold'],look], extras:road.slice(1), note:'Build speed before pulling back. Gear controls only retract gear on aircraft fitted with retractable gear.'},
    boat: {name:'Boat & hovercraft', controls:[...drive,horn,look], extras:road, note:'The hovercraft uses boat controls. Steer early to allow for sideways drift.'},
    tank: {name:'Tank', recover:true, controls:[['LS','Drive / steer','Tilt'],['RS','Aim turret','Tilt'],['RT','Fire cannon','Press'],['LT','Gunner’s sight in first person','Hold'],['Y','Secondary weapon, where fitted','Press, or hold for the flamer'],['X','Thermal view','Tap'],['LB','Handbrake','Hold'],horn,look], extras:road, note:'The Pershing fires a guided missile salvo. The Commonwealth Tank holds the button for its flame projector.'},
    industrial: {name:'Street Cleaner & Bucket Loader', recover:true, controls:[...drive,['Y','Sweeper / work mode','Tap'],['RB','Tip bucket forward','Hold in work mode'],['LB','Tilt bucket back','Hold in work mode'],horn,look], extras:road, note:'Stop the loader before entering work mode. Triggers raise or lower the arm and the left stick turns the cab. Toggle work mode again to return to driving.'},
    balloon: {name:'Observation Balloon', controls:[['RB','Burner / climb','Hold'],['LB','Vent / descend','Hold'],['LS','Slow movement / turn basket','Tilt'],['DDown','Ignition','Tap']], note:'The burner uses Flamer Fuel. Heat builds slowly and wind gets stronger with height. The balloon supplies a parachute.'},
    wingsuit: {name:'Wingsuit Pack', special:true, controls:[['Y','Spread / fold wings','Press while falling'],['LS','Dive / flare','Forward / back'],['LS','Bank','Left / right'],['LB','Change camera','Tap'],['A','Open stocked parachute','After folding']], note:'Equip under Apparel. Release Jump after take-off and press it again in free fall. The suit does not supply a parachute.'},
    glider: {name:'Hang Glider', controls:[['RB','Launch / gain lift','Hold'],['LS','Dive / flare','Forward / back'],['LS','Bank','Left / right'],['LB','Air brake','Hold']], note:'Drop one Packed Hang Glider outdoors from Misc. Select Fly. Circle in rising air and flare before landing.'},
    lasso: {name:'Cowboy Lasso · on foot', special:true, controls:[['LT','Wind up','Hold'],['RT','Cast / release','Press'],['L3','Tug / reel in','Tap / hold'],['A','Tame / hogtie / untie','Press at prompt'],['R3','Pick up / put down','Press at prompt'],['X','Draw','Press']], note:'Equip and draw the lasso first. Release Aim before casting to cancel. Quick throws use Attack alone.'},
    'mounted-lasso': {name:'Cowboy Lasso · mounted', special:true, controls:[['X','Draw / put away','Press / hold'],['LB','Wind up','Hold'],['RB','Cast / release','Press'],['L3','Tug / reel in','Tap / hold']], note:'The bumpers change when you draw the lasso. Dismount for Hogtie.'},
    bighorner: {name:'Saddled Bighorner', controls:[['RT','Move forward','Hold'],['LT','Slow down','Press'],['LS','Steer','Left / right'],['RB','Sprint','Hold'],['Y','Jump','Press'],['L3','Headbutt','Press while holstered'],['DUp','Pat / care wheel','Tap / hold'],['DDown','Stop','Press'],['R3','Look behind','Hold']], note:'Steer with your view by default. Tame with Survival 40.'},
    brahmin: {name:'Pack Brahmin', controls:[['RT','Move forward','Hold'],['LT','Slow down','Press'],['LS','Steer','Left / right'],['RB','Sprint','Hold'],['L3','Moo','Press while holstered'],['DUp','Pat / care wheel','Tap / hold'],['DDown','Stop','Press'],['R3','Look behind','Hold']], note:'Steer with your view by default. The Brahmin can pull a Wooden Cart but cannot jump.'},
    flea: {name:'Fusion Flea', recover:true, controls:[...drive,['LB','Handbrake','Hold'],horn,look], extras:road, note:'One seat. Bring Reactor Coolant to REPCONN.'},
    customise: {name:'Garage · Customise & Manage', special:true, controls:[['L3','Customise','Garage'],['R3','Manage','Garage'],['A','Try / remove part','Customise'],['Y','Standard','Customise'],['L3','Review purchases','Customise'],['A','Confirm purchase','Review'],['B','Back','Press']], note:'Open the Garage and select your own parked ride nearby to preview changes.'},
    parachute: {name:'Parachute', controls:[['A','Deploy / cut away','Release after bailing, then press again'],['LS','Steer canopy','Tilt'],['L3','Faster descent','Hold'],['LS','Flare for landing','Pull back near the ground']], note:'Check for “Parachute packed” before leaving the aircraft. Pressing Activate again under an open canopy cuts it away.'}
  };
  const stunts = {
    'Cars/Handbrake skid': ['Hold',['LB','LS'],'Steer while applying the handbrake.'],
    'Motorcycle/Wheelie': ['Hold',['Y'],'While moving. Release to lower the front wheel.'],
    'Motorcycle/Stoppie': ['Hold',['LT'],'At speed, with the throttle released.'],
    'Motorcycle/Burnout': ['Hold together',['RT','LB'],'Near a standstill, with steering centred.'],
    'Motorcycle/Donut': ['Hold together',['RT','LB','LS'],'Start the burnout, then steer.'],
    'Motorcycle/Air control': ['Use either',['RT','LT'],'Adjust pitch while airborne.'],
    'Bicycle/Wheelie': ['Hold',['Y'],'While moving.'],
    'Bicycle/Bunny hop': ['Press together',['RB','Y'],'Sprint and jump.'],
    'Skateboard/Ollie': ['Hold, then release',['Y'],'While rolling. A longer hold pops higher.'],
    'Skateboard/Kickflip': ['Hold, then release',['RT','Y'],'Keep Forward held as you let go of Jump.'],
    'Skateboard/Manual': ['Hold',['LB'],'Release before you lose balance.'],
    'Skateboard/Spin': ['Hold in the air',['LS'],'Left or right, held in the air. 180 up to 720.'],
    'Skateboard/Grab': ['Hold in the air',['LB'],'Not on a kickflip.'],
    'Skateboard/Pump': ['Hold, then release',['Y'],'Up a ramp’s curve, let go at the top.'],
    'Skateboard/Grind': ['Land on a rail',['Y'],'Ollie onto a rail or a ledge edge with some speed.'],
    'Hopper/Charged jump': ['Hold, then release',['Y'],'Charge while grounded.'],
    'Pogo Stick/Charged jump': ['Hold, then release',['Y'],'Charge while grounded.'],
    'Hover Bike/Side dodge': ['Double-tap',['LS'],'Left or right. Let the stick return between taps.'],
    'Hover Bike/Hop': ['Press',['Y'],'Settle back down before hopping again.'],
    'Hover Bike/Repulsor pulse': ['Press',['L3'],'Click the left stick. Two-second cooldown.'],
    'Aircraft/Roll': ['Hold sideways',['LS'],'Use the Stunt Biplane and leave room.'],
    'Aircraft/Loop': ['Pull back',['LS'],'Build speed and leave plenty of height.'],
    'Horse/Rear': ['Press together',['RB','LT'],'While standing still.']
  };
  return {rides, stunts};
})();
