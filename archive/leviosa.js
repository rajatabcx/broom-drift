// The spelling gate. Pure functions, no browser needed, so the jokes can be tested.
export const SPELL = 'leviosa';
export const clean = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[^a-z]/g, '');
export function distance(a, b) { const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]); for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) { d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); } return d[a.length][b.length]; }
// What exactly is wrong with a near miss.
export function mistake(w) { let i = 0; while (i < w.length && w[i] === SPELL[i]) i++; if (w.length === SPELL.length && w[i] === SPELL[i + 1] && w[i + 1] === SPELL[i] && w.slice(i + 2) === SPELL.slice(i + 2)) return { type: 'swap', a: SPELL[i], b: SPELL[i + 1] };
  if (w.length > SPELL.length && w.slice(i + 1) === SPELL.slice(i)) return { type: 'extra', a: w[i] }; if (w.length < SPELL.length && w.slice(i) === SPELL.slice(i + 1)) return { type: 'missing', a: SPELL[i] }; if (w.slice(i + 1) === SPELL.slice(i + 1)) return { type: 'wrong', a: SPELL[i], b: w[i] }; return { type: 'mess' }; }
const U = c => c.toUpperCase();
const L = {
  empty: ['Silence. Bold choice. The broom is also saying nothing.', 'You have to actually say something. I know, I was hoping you wouldn\'t either.', 'Nothing. A perfect summary of your talent so far.'],
  swap: (m) => [`You swapped the ${U(m.a)} and the ${U(m.b)}. The broom briefly tried to fly inside out.`, `${U(m.a)} goes before ${U(m.b)}. Seven letters and you still found a way to shuffle them.`],
  extra: (m) => [`There is an extra ${U(m.a)} in there. It's a spell, not a scream.`, `Take out one ${U(m.a)}. You're casting, not padding an essay.`],
  missing: (m) => [`You dropped an ${U(m.a)}. Check under the broom, next to your dignity.`, `One ${U(m.a)} short. Close enough to embarrass us both.`],
  wrong: (m) => [`${U(m.b)}? It's an ${U(m.a)}. The broom heard that and moved away from you.`, `So close. You put ${U(m.b)} where ${U(m.a)} goes. In my day that turned people into chairs.`],
  mess: w => [`"${w}". All the right letters fell down the stairs.`, `I can see what "${w}" was trying to be. So can the broom. It's laughing.`],
  other: ['Wrong spell. That one is for the grown-ups.', 'That is a different spell and you just used it on a stick.', 'Good spell. Wrong lesson. Sit down.'],
  half: ['That\'s only the warm-up word. The broom is waiting for the other half.', 'You did the hard word and forgot the easy one. Incredible.'],
  polite: ['Manners. Adorable. The broom doesn\'t care.', 'Begging is not a spell. I checked, for you.'],
  fly: ['"Fly." Oh, just "fly". Why didn\'t centuries of wizards think of that.', 'If plain English worked, I would have asked for a better student.'],
  rude: ['I am a cat. I have coughed up things nicer than that word.', 'Language! The broom is only four hundred years old.'],
  help: ['No. It\'s spelled exactly how it sounds, which is clearly no help to you.', 'Hint: it starts with L. Like "loss". Like today.'],
  digits: ['Those are numbers. We are doing the OTHER school subject.', 'You typed a phone number at a broom. It won\'t call back.'],
  long: ['I asked for one word and you wrote me a letter.', 'Too long. The broom fell asleep at the third word.'],
  short: w => [`"${w}". That's not a spell, that's a noise.`, `"${w}"? I've sneezed longer words than that.`],
  same: ['You did the same wrong thing again, but with confidence.', 'Still wrong. It didn\'t get better while I was blinking.', 'Third verse, same as the first. Try different letters.'],
  biscuit: ['Yes, Biscuit. No, I did not choose it. No, it doesn\'t levitate.', 'Do not "here kitty" me. Try the spell.'],
  any: w => [`"${w}"? I'm telling the other cats about this.`, `"${w}". The broom has asked for a different witch.`, `I've coughed up hairballs with better spelling than "${w}".`, `"${w}" just made somebody's soup go cold. Again.`, `Somewhere a teacher felt "${w}" and sat down.`, `"${w}". Bold. Wrong, but bold.`],
};
const OTHERS = /^(lumos|nox|accio|expelliarmus|expectopatronum|avadakedavra|crucio|imperio|alohomora|stupefy|protego|reparo|riddikulus|abracadabra|hocuspocus|opensesame|bibbidibobbidiboo|shazam|sectumsempra|obliviate)$/;
const RUDE = /(fuck|shit|bitch|asshole|bastard|damn|crap|bullshit|stfu|wtf)/;
let bag = {}; export const reset = () => { bag = {}; }; // no line repeats until its group is used up
function pick(k, list, rnd) { const u = bag[k] && bag[k].length ? bag[k] : (bag[k] = list.map((_, i) => i)); const i = u.splice(Math.floor(rnd() * u.length), 1)[0]; return list[Math.min(i, list.length - 1)]; }
export function judge(text, { voice = false, last = '', rnd = Math.random } = {}) {
  const raw = String(text || '').trim(), w = clean(raw), say = (kind, list) => ({ ok: false, kind, line: pick(kind, list, rnd) });
  const core = w.replace(/^wingardium/, '').replace(/^wingardiam/, '');
  if (core === SPELL) return { ok: true, kind: 'cast', full: core !== w };
  // speech engines write this made-up word many ways, so by voice the sound counts, not the letters
  if (voice && core && (distance(core, SPELL) <= 2 || /^(l[aeiou]+v[iey]+[aeiouhw]*[sz][aeiouhr]+)$/.test(core)) && !/(oso|osso)$/.test(core)) return { ok: true, kind: 'cast', full: core !== w };
  if (!raw) return say('empty', L.empty); if (!w) return say(/\d/.test(raw) ? 'digits' : 'empty', /\d/.test(raw) ? L.digits : L.empty);
  const show = raw.length > 22 ? raw.slice(0, 20) + '…' : raw;
  if (w === clean(last)) return say('same', L.same); if (/^wingard/.test(w) && core.length < 3) return say('half', L.half); if (OTHERS.test(w)) return say('other', L.other); if (RUDE.test(w)) return say('rude', L.rude);
  if (/^(pls|please|comeon|sorry)/.test(w)) return say('polite', L.polite); if (/^(fly|up|liftoff|takeoff|float|levitate|flyup|goup)$/.test(w)) return say('fly', L.fly); if (/^(help|hint|idk|idontknow|what|how)/.test(w)) return say('help', L.help); if (/biscuit|cat$|kitty|^cat|meow/.test(w)) return say('biscuit', L.biscuit);
  const d = distance(core, SPELL); if (d <= 2) { const m = mistake(core); return say(m.type, m.type === 'mess' ? L.mess(show) : L[m.type](m)); }
  if (w.length <= 2) return say('short', L.short(show)); if (raw.split(/\s+/).length > 4 || raw.length > 34) return say('long', L.long); return say('any', L.any(show)); }
export const hint = n => n < 2 ? '' : n < 4 ? 'It sounds like: lev · ee · OH · sa' : n < 6 ? 'L _ V I _ S A' : 'Fine. It is L E V I O S A. I will never respect you again.';
export const FLIGHT = {
  crash: ['The rock was there first.', 'That was a mountain. They are quite large.', 'Did you spell "steer" wrong too?', 'Ow. I live back here, you know.'], ground: ['We are a flying broom, not a mowing broom.', 'Grass. In my good fur.'], tree: ['Leaves. In my tail. I hate it.', 'You found the tree. Well done.'],
  hit: ['You\'re meant to dodge those.', 'My whiskers!', 'Roll! ROLL! Or don\'t, apparently.'], missGate: ['The gate was the big round thing.', 'You missed a hole the size of a house.'], low: ['One heart left. I\'ve started writing my will.'],
  gate: ['Oh. That was almost competent.', 'New world. Try not to spell anything at it.', 'Fine. I felt something. Probably lunch.'], birds: ['I nearly had one. Go back.', 'Birds. Slow down. For science.', 'That one looked at me.'], sonic: ['My ears. My EARS.', 'That noise was us. I want that on record.', 'Slow down. No? Fine. Faster, then.'], counter: ['Oh. You hit it back. I was asleep, do it again.', 'Fine. That was good. Don\'t look at me.'], ward: ['The bubble broke. I felt safe for nearly a minute.', 'You ran out of bubble.'], big: ['I\'d clap, but I have paws. And standards.', 'Show-off.', 'Hm. Not terrible.'], over: ['And that is why I ride facing backwards.', 'We shall never speak of this. I will speak of it constantly.'], wyrm: ['That is a very large snake. Tell it to spell something.'], bramble: ['That is the biggest weed I have ever seen.', 'It has one eye and it does not like yours.'], crow: ['That is a bird. That is too much bird.', 'For once I do not want to chase it.'],
  hit_left: ['Left! It came from the left!', 'Your OTHER right. Left!'], hit_right: ['Right side! Look right!', 'That was from the right. Obviously.'], hit_behind: ['Behind you! BEHIND!', 'From the back. Rude.'], hit_ahead: ['Straight ahead. You watched it happen.', 'It was right in front of you.'], hit_above: ['Up! It came from up!', 'Above us! Look up!'], hit_below: ['Below! Look down!', 'Under us! Who attacks from under?'],
  warn_left: ['Left!', 'Left, left, LEFT!'], warn_right: ['Right!', 'On your right!'], warn_behind: ['Behind you!', 'Back! Behind us!'], warn_ahead: ['In front!', 'Ahead! Move!'], warn_above: ['Above!', 'Look up!'], warn_below: ['Below!', 'Down there!'],
};
