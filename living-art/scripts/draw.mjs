// Draws random starting points for ideas. An AI cannot pick at random: separate
// runs "randomly" pick the same things. This uses the computer's own chance.
//
//   node draw.mjs                      three hands
//   node draw.mjs --count 5
//   node draw.mjs --keep ground,parts  never ask to change these (the artist wants them)
//   node draw.mjs --seed 41            repeat an earlier draw
//   node draw.mjs --pick "One|Two|Three"   choose between ideas that are equally good
//
// --keep accepts: picture ground time cause parts feeling viewer subject
import { randomInt } from 'node:crypto';

const who = `a night nurse|a roofer|a piano tuner|a customs officer|a lock keeper on a canal|a school caretaker|a beekeeper|a crane operator|a proofreader|a lifeguard in winter|a baker at the end of the shift|a surveyor|a bus driver on the last route|a locksmith|a midwife|a glass cleaner on a tower|a seed collector|a referee|a tailor|a lighthouse inspector|a sound engineer|a child who is lost|a diver repairing a pier|a stage hand|a chimney sweep|a translator|a tram signaller|a grave digger|a chess teacher|a florist on the day after a holiday|a weather observer|a shoe repairer|a prison librarian|a ferry cook|a clock winder|a map maker|a goalkeeper|a museum guard|a well digger|a hairdresser|a twin|a pharmacist at night|a farmer in a dry year|a postal sorter|a bridge painter|a dentist|an elevator mechanic|a scaffolder|a wedding photographer|a snow plough driver|a dog walker|a bookkeeper|a street sweeper|a tightrope walker's assistant|a radio operator|a plasterer|a birdwatcher|a new neighbour|someone moving out|someone learning to walk again`.split('|');
const where = `an empty car park at 5 in the morning|a laundry in full use|the back of a theatre|a lift stuck between floors|a market while it is packed away|a school corridor in August|a border post in fog|a hospital waiting room at 3|a greenhouse in snow|a harbour at low tide|a flat above a railway|a swimming pool being drained|a kitchen after a party|a printing works|a stairwell with one broken lamp|a quarry on Sunday|a roof in the first heat|a ferry deck in rain|a repair shop with too many parts|an airport after the last flight|a football pitch at half time|an attic|a tunnel being dug from both ends|a street during a power cut|a petrol station in the desert|a courtroom between two cases|a tailor's back room|a bridge that opens for ships|a playground in wind|a cold store|a bakery window at dawn|a lost property office|a dry riverbed|a building site at lunch|a sorting hall|a hotel room just left|a cinema with the lights on|a village with one shop|a balcony in the ninth week of rain|a lay-by on a mountain road|a data centre at night|a dance hall in the afternoon|a queue that has forgotten its reason|a bath gone cold|a shop on its last day|an orchard after hail`.split('|');
const rule = `things are passed on, never kept|whoever arrives last goes first|every repair uses a piece of something else|two sides must stay level|nothing may touch the same place twice|each one copies its neighbour, a little wrong|the largest must give way|something is counted, and the count is wrong|a place is saved for somebody|what is hidden pushes back|everything is sorted, then sorted again by another rule|a turn is skipped|one mistake is kept and built around|things are lent and come back changed|only the edge is allowed to move|the order is reversed halfway through|whatever stops is taken away|a promise has to be kept later|it must be finished before the light changes|the weak one is carried|a pattern is handed over in the dark|everyone avoids one spot|two people do the same job without knowing|the pieces are too many for the space|something is measured by what it displaces|the first one waits for the last|it only works while it is watched|the copy outlives the original|each gain has to be paid for elsewhere|a gap is moved around instead of being filled|it folds along old creases|one part keeps another part's rhythm`.split('|');
const road = `the bare verb|the witness|the borrowed procedure|the one case|the tasteless version|the unfamiliar tradition|play first`.split('|');
const body = `a crowd that parts and closes|printing inks out of register|wet paint pulled apart|a weave whose threads change places|sand sorted by shaking|two patterns sliding over each other|a sheet that buckles under pressure|cracks running through glaze|foam whose walls keep giving way|a liquid that is thick when pushed|whirls that carry each other|soap film draining in bands|iron powder in a field|cut paper shadows with hard edges|a thick rope of falling syrup folding on itself|ice that grows along a front|light bent by moving water|oil and water changing sides|a net under uneven load|dominoes that stand up again|tiles that must not match their neighbours|a pendulum row drifting out of step|a surface polished by use|mosaic pieces swimming apart|ink climbing through paper|a flock that has to turn|dough that keeps its folds|gravel on a drum|coloured shadows of two lamps|a zip opening and closing|stacked glass that shifts the colours behind it|magnets that refuse each other|bubbles held under a lid|a lattice that flips from one shape to another|waves that cancel in one place|wax that softens and sets|lines that may never cross|a carpet combed two ways|a pile at the angle where it slides|rings meeting rings|a mould spreading by the shortest path|strips curling as they dry|a mixture that separates when left alone|gears of soft material|a drawn line that is always being pulled straight|a curtain of drops with one rhythm|a skin stretched over something moving|colour that depends on speed|a heap that is always being levelled|a knot that tightens when pulled`.split('|');
const habit = {
  picture: `a thing with an inside|a cut-through|a view past something in the way|two views at once|seen from below|far too close|far too small in a large frame|a place with a depth`.split('|'),
  ground: `white|flat strong colour|colours that quarrel|overcast daylight|two grounds that meet|almost no contrast|the colours of one cheap printed thing|bare, unfinished ground`.split('|'),
  time: `a steady rhythm|two speeds that disagree|one sudden change, then living with it|a real ending|starts at its peak|long stillness, honestly still|runs ahead of itself|a different piece at each hour of the day`.split('|'),
  cause: `a decision|a rule from a game|a queue|a mistake|a habit|where the viewer stands|an agreement between two parts|something that is missing`.split('|'),
  parts: `exactly one thing|two that do not get along|five with different characters|a pair|one crowd and one outsider|many, all different|a whole and its missing piece`.split('|'),
  feeling: `greedy|tender|impatient|embarrassed|proud|stubborn|relieved|suspicious|playful|jealous|bored|grateful|reckless|shy|triumphant|homesick`.split('|'),
  viewer: `is awaited|is ignored|is answered too late|makes it worse|is the one being looked at|has arrived in the middle|is trusted with something|is in the way`.split('|'),
  subject: `the work around it|who gains from it|what people do to hide it|what it leaves behind|its opposite|the moment before it|what it costs|its sound, without sound`.split('|'),
};

const opt = { count: '3', keep: '', seed: '', pick: '' };
const args = process.argv.slice(2);
for (let i = 0; i < args.length; i += 2) {
  const k = args[i].replace(/^--/, '');
  if (!args[i].startsWith('--') || !(k in opt) || args[i + 1] === undefined) {
    console.error('Usage: node draw.mjs [--count 3] [--keep ground,parts] [--seed 41] [--pick "One|Two|Three"]');
    process.exit(1);
  }
  opt[k] = args[i + 1];
}
const count = Number(opt.count);
if (!Number.isInteger(count) || count < 1 || count > 20) { console.error('--count must be a whole number from 1 to 20'); process.exit(1); }
const keep = opt.keep.split(',').map((s) => s.trim()).filter(Boolean);
const unknown = keep.filter((k) => !(k in habit));
if (unknown.length) { console.error(`Unknown in --keep: ${unknown.join(', ')}. Use: ${Object.keys(habit).join(' ')}`); process.exit(1); }
if (opt.seed && !/^\d+$/.test(opt.seed)) { console.error('--seed must be a whole number'); process.exit(1); }

const seed = opt.seed ? Number(opt.seed) : randomInt(1, 1e9);
let state = seed >>> 0;
const random = () => { // mulberry32
  state = (state + 0x6d2b79f5) >>> 0;
  let t = state;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const shuffle = (list) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

if (opt.pick) {
  const list = opt.pick.split('|').map((s) => s.trim()).filter(Boolean);
  if (list.length < 2) { console.error('--pick needs at least two titles with | between them'); process.exit(1); }
  console.log(`Chance chose: ${shuffle(list)[0]} (draw ${seed})`);
  process.exit(0);
}

const bodies = shuffle(body), people = shuffle(who), places = shuffle(where), rules = shuffle(rule), roads = shuffle(road);
const free = Object.keys(habit).filter((k) => !keep.includes(k));
console.log(`Draw ${seed} (repeat it with --seed ${seed}${keep.length ? ` --keep ${keep.join(',')}` : ''})`);
for (let i = 0; i < count; i++) {
  const change = shuffle(free).slice(0, 2).map((k) => `${k}: ${shuffle(habit[k])[0]}`);
  console.log(`\nHand ${i + 1}`);
  console.log(`  road    ${roads[i % roads.length]}`);
  console.log(`  eyes    ${people[i % people.length]}`);
  console.log(`  place   ${places[i % places.length]}`);
  console.log(`  rule    ${rules[i % rules.length]}`);
  console.log(`  body    ${bodies[(2 * i) % bodies.length]}; ${bodies[(2 * i + 1) % bodies.length]}`);
  if (change.length) console.log(`  change  ${change.join('; ')}`);
}
