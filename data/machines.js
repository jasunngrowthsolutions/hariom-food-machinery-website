// Single source of truth. Names, descriptions, products and WhatsApp wording come
// unchanged from the original website. Part names describe the 3D illustration.
export const COMPANY = {
  name: 'Hariom Food Machinery & Tools', wa: '919893533793', phone: '+919893533793', phoneText: '+91 98935 33793', phone2: '+919109915793', phone2Text: '+91 91099 15793',
};
export const HELLO = 'Hello Hariom Food Machinery & Tools, ';
export const GENERAL = HELLO + 'I want details of your namkeen machines. Please share the available sizes and price. My production requirement is: ';
const ask = (n) => HELLO + `I want details of the ${n}. Please share the available sizes and price. My daily production requirement is: `;
export const MACHINES = [
  { slug: 'hydraulic-sev-machine', name: 'Hydraulic Sev Machine', kind: 'Sev forming', field: '#F4B92A', core: true, act: 'Pump the Lever',
    text: 'Presses besan dough through interchangeable dies, so one machine covers your full sev range, variety after variety.',
    makes: ['Ratlami Sev', 'Aloo Sev', 'Gathiya', 'Ompudi', 'Papdi', 'Aloo Bhujia', 'Fulvadi'], modes: 'Change the Die',
    parts: { frame: ['Steel frame', 'Holds the press square while the jack pushes.'], jack: ['Hydraulic jack', 'Each stroke of the lever adds pressure.'], springs: ['Return springs', 'Lift the plate back up for the next fill.'], ram: ['Ram', 'Carries the pressure down into the dough.'], cylinder: ['Dough cylinder', 'Filled with besan dough before each press.'], die: ['Die', 'Its holes decide which sev comes out.'] },
    pair: [['besan-atta-kneading-machine', 'Kneads besan atta to a consistent dough before it reaches the sev die.'], ['batch-fryer', 'Ask for the pan size that matches the forming machine before it.'], ['oil-dryer-machine', 'Removes excess oil after frying.']], eg: 'I want to make Ratlami sev…' },
  { slug: 'namkeen-making-machine', name: 'Namkeen Making Machine / Farsan Machine', short: 'Namkeen Making Machine', kind: 'Namkeen forming', field: '#2FB3AE', core: true, act: 'Run It',
    text: 'Motor-driven forming machine for steady namkeen and farsan production runs through the working day.', makes: ['Namkeen', 'Farsan'],
    parts: { motor: ['Motor', 'Drives the machine through the working day.'], drive: ['Belt drive', 'Carries the motor’s turn along the arm.'], cover: ['Drive cover', 'Keeps hands and dough away from the belt.'], barrel: ['Dough barrel', 'Holds the dough above the die.'], die: ['Die and wiper', 'Forms the namkeen as the dough is pushed out.'], stand: ['Rolling stand', 'Moves the head into place over the pan.'] },
    pair: [['besan-atta-kneading-machine', 'Kneads besan atta to a consistent dough first.'], ['batch-fryer', 'Circular batch frying for sev and farsan.'], ['oil-dryer-machine', 'Removes excess oil after frying.']], eg: 'I want to make farsan…' },
  { slug: 'batch-fryer', name: 'Batch Fryer / Circular Fryer', kind: 'Frying', field: '#F0953A', core: true, act: 'Run It',
    text: 'Circular batch frying for sev and farsan. Ask for the pan size that matches the forming machine before it.', makes: ['Batch Frying', 'Circular Pan'],
    parts: { pan: ['Circular pan', 'Holds the oil and one batch at a time.'], stirrer: ['Stirrer', 'Turns the batch so it fries evenly.'], burner: ['Burner', 'Heats the oil from the side.'], chimney: ['Chimney', 'Takes the hot gas up and away.'], valve: ['Drain valves', 'Let the oil out for cleaning.'], body: ['Body', 'Steel panels around the pan and heat.'] },
    pair: [['hydraulic-sev-machine', 'Forms the sev that goes into this pan.'], ['oil-dryer-machine', 'Removes excess oil after frying.'], ['namkeen-kadhai-and-wooden-bhatti', 'For units that fry the classic way.']], eg: 'I fry sev and farsan…' },
  { slug: 'banana-slicer-bs-200', name: 'Banana Slicer BS-200', kind: 'Slicing', field: '#A9C23F', core: true, act: 'Run It',
    text: 'Slices raw banana into round, oval and long patta shapes, ready for the fryer.', makes: ['Round', 'Oval', 'Long Patta Shape'], modes: 'Change the Slice',
    wa: HELLO + 'I want details of the Banana Slicer BS-200. Please share the price and details. My daily production requirement is: ',
    parts: { tubes: ['Feed tubes', 'Straight or tilted, they set the slice shape.'], table: ['Top table', 'Keeps the tubes steady over the blade.'], blade: ['Blade disc', 'Cuts one slice at every pass.'], motor: ['Motor', 'Spins the disc from below.'], door: ['Front door', 'Opens for cleaning.'], tray: ['Chute and tray', 'Collects the slices for the fryer.'] },
    pair: [['batch-fryer', 'The slices are ready for the fryer.'], ['oil-dryer-machine', 'Removes excess oil after frying.']], eg: 'I want round banana chips…' },
  { slug: 'potato-chips-making-machine', name: 'Potato Chips Making Machine', kind: 'Chips cutting', field: '#CFA66C', core: true, act: 'Run It',
    text: 'Cuts potatoes into even chips for frying. Pair it with a peeler and cutter if preparation is slowing you down.', makes: ['Potato Chips'],
    parts: { hopper: ['Feed hopper', 'Potatoes go in here.'], blade: ['Blade wheel', 'Cuts every chip to the same thickness.'], drum: ['Drum', 'Guides the potatoes on to the blades.'], cover: ['Cover', 'Closes over the wheel and turns the chips down.'], body: ['Body', 'Carries the motor and the switch.'], tray: ['Tray', 'Collects the cut chips.'] },
    pair: [['potato-peeler-and-cutter', 'Keeps the chips line fed without hand peeling.'], ['batch-fryer', 'Even cutting is what makes chips fry uniformly.'], ['oil-dryer-machine', 'Removes excess oil after frying.']], eg: 'I want to make potato chips…' },
  { slug: 'papad-making-machine', name: 'Papad Making Machine', kind: 'Papad forming', field: '#8EC3E0', core: true, act: 'Run It',
    text: 'For steady papad production with even thickness across every sheet.', makes: ['Papad'],
    parts: { springs: ['Pressure springs', 'Set how hard the roller presses.'], roller: ['Roller', 'Spreads the dough into a thin sheet.'], plate: ['Turning plate', 'Turns the papad so it comes out round and even.'], body: ['Body', 'Holds the motor under the plate.'], pedal: ['Foot bar', 'Leaves both hands free.'], stack: ['Side table', 'Papad stacks here, ready for drying.'] },
    pair: [['besan-atta-kneading-machine', 'Kneads atta to a consistent dough.']], eg: 'I want to make papad…' },
  { slug: 'namkeen-kadhai-and-wooden-bhatti', name: 'Namkeen Kadhai and Wooden Bhatti Fryer', short: 'Kadhai and Wooden Bhatti', kind: 'Frying', field: '#EE6F47', act: 'Stir It',
    text: 'Traditional kadhai frying over a wooden bhatti, for units that fry the classic way.', makes: ['Kadhai', 'Wooden Bhatti'],
    parts: { jhara: ['Jhara', 'Lifts and turns the namkeen in the oil.'], kadhai: ['Kadhai', 'A wide pan with a deep, round bottom.'], bhatti: ['Bhatti', 'Holds the fire close under the pan.'], fire: ['Wood fire', 'Fed from the front.'] },
    pair: [['hydraulic-sev-machine', 'Presses the sev that goes into the kadhai.'], ['oil-dryer-machine', 'Removes excess oil after frying.']], eg: 'I fry namkeen in a kadhai…' },
  { slug: 'potato-peeler-and-cutter', name: 'Potato Peeler and Potato Cutter', kind: 'Preparation', field: '#A9BACB', act: 'Run It',
    text: 'Preparation machines that keep the chips line fed without hand peeling.', makes: ['Peeling', 'Cutting'],
    parts: { drum: ['Peeling drum', 'Potatoes tumble against its wall.'], plate: ['Rough plate', 'Spins below and rubs the skin off.'], water: ['Water line', 'Washes the peel away.'], motor: ['Motor', 'Turns the plate.'], stand: ['Stand', 'Lifts the drum to working height.'], cutter: ['Cutter', 'Slices the peeled potatoes.'] },
    pair: [['potato-chips-making-machine', 'Cuts potatoes into even chips for frying.'], ['batch-fryer', 'Fries the chips in batches.']], eg: 'I peel potatoes by hand today…' },
  { slug: 'besan-atta-kneading-machine', name: 'Besan Atta Kneading Machine', kind: 'Dough', field: '#F1D07A', act: 'Run It',
    text: 'Kneads besan atta to a consistent dough before it reaches the sev die.', makes: ['Besan', 'Atta'],
    parts: { dough: ['Dough', 'Besan or atta with water and spice.'], paddle: ['Paddles', 'Fold the dough over and over.'], trough: ['Trough', 'A round bottom leaves no dry corners.'], drive: ['Motor box', 'Turns the paddle shaft.'], handle: ['Tilt handle', 'Tips the finished dough out.'], frame: ['Frame', 'Stands the trough at hand height.'] },
    pair: [['hydraulic-sev-machine', 'Presses the dough through interchangeable dies.'], ['namkeen-making-machine', 'Motor-driven forming for namkeen and farsan.'], ['papad-making-machine', 'Presses papad to an even thickness.']], eg: 'I knead besan by hand today…' },
  { slug: 'oil-dryer-machine', name: 'Oil Extraction / Oil Dryer Machine', short: 'Oil Dryer Machine', kind: 'Finishing', field: '#F29BAA', act: 'Spin It',
    text: 'Removes excess oil after frying, so the finished namkeen stays crisp in the pack.', makes: ['Oil Extraction', 'Oil Drying'],
    parts: { basket: ['Spinning basket', 'Throws the oil out through its holes.'], drum: ['Outer drum', 'Catches the oil and sends it to the spout.'], lid: ['Lid', 'Closes before the basket spins.'], mounts: ['Spring mounts', 'Take up the shake.'], motor: ['Motor', 'Spins the basket from below.'], can: ['Oil can', 'Collects the oil that comes off.'] },
    pair: [['batch-fryer', 'Fries the batch before it comes here.'], ['namkeen-kadhai-and-wooden-bhatti', 'For units that fry the classic way.']], eg: 'My namkeen is oily after frying…' },
].map((m) => ({ ...m, wa: m.wa || ask(m.name), short: m.short || m.name }));
export const bySlug = Object.fromEntries(MACHINES.map((m) => [m.slug, m]));
export const FINDER = {
  items: {
    'Sev and Namkeen': { slug: 'hydraulic-sev-machine', title: 'Hydraulic Sev Machine', why: 'Interchangeable dies cover Ratlami sev, aloo sev, gathiya, ompudi, papdi, aloo bhujia and fulvadi from one setup. Add a batch fryer and the line is complete.', ask: 'Your daily quantity in kg, the varieties you plan to make, and your city.' },
    'Banana Chips': { slug: 'banana-slicer-bs-200', title: 'Banana Slicer BS-200', why: 'One slicer gives you round, oval and long patta shapes, so you can match the chip style your buyers already ask for.', ask: 'The chip shape you want, your daily banana quantity, and your city.' },
    'Potato Chips': { slug: 'potato-chips-making-machine', title: 'Potato Chips Making Machine', why: 'Even cutting is what makes chips fry uniformly. If peeling and cutting by hand is your bottleneck, ask about the peeler and cutter in the same enquiry.', ask: 'Your daily potato quantity, whether you also need a peeler, and your city.' },
    'Papad': { slug: 'papad-making-machine', title: 'Papad Making Machine', why: 'Even thickness across every sheet means uniform drying and frying, with far less breakage than hand-rolled papad.', ask: 'The papad size you make, your daily quantity, and your city.' },
    'Not Sure': { slug: 'namkeen-making-machine', label: 'Not Sure, Help Me Choose', title: 'We Will Help You Choose', why: 'Tell us the item you want to sell and roughly how much per day. We will point you to the right machine instead of the biggest one.', ask: 'The item you want to make, your expected daily quantity, and your city.' },
  },
  sizes: {
    'Small Production': 'Starting or trial production. A smaller machine keeps the first investment lower while you test your market. Share your daily quantity so we do not undersize it.',
    'Medium Production': 'Regular daily production for a growing unit. Confirm your batch quantity and working hours before finalising, so the forming machine and fryer stay matched.',
    'Large Production': 'High daily output with less idle time between batches. Share your peak-day quantity and available floor space so the full line is matched correctly.',
  },
};
