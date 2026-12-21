import calisthenics from './calisthenics.js';
import gentle from './gentle.js';

// Groups are the sets the moves were made for; the gallery filters by these, body area and equipment.
export const GROUPS = [
  { id: 'calisthenics', name: 'Calisthenics', about: 'Bodyweight, bands, dumbbells, kettlebell, mudgar and a pull-up bar.' },
  { id: 'gentle', name: 'Gentle strength', about: 'For adults over 50: chair-supported, band-first, slow and steady.' },
  { id: 'mobility', name: 'Warm-up and cool-down', about: 'Easy moves to start and finish any session.' },
];

export const AREAS = ['Upper body', 'Lower body', 'Core', 'Full body', 'Mobility'];

// id: [body area, equipment...]
const META = {
  'band-pull-apart': ['Upper body', 'Band'], 'band-face-pull': ['Upper body', 'Band'],
  'kettlebell-swing': ['Full body', 'Kettlebell'], 'mudgar-swing': ['Full body', 'Mudgar'],
  'pull-up': ['Upper body', 'Pull-up bar'], 'bar-hang': ['Upper body', 'Pull-up bar'], 'top-hold': ['Upper body', 'Pull-up bar'],
  'dumbbell-press': ['Upper body', 'Dumbbells'], 'dumbbell-row': ['Upper body', 'Dumbbells'], curls: ['Upper body', 'Dumbbells'],
  'goblet-squat': ['Lower body', 'Dumbbells'], 'glute-bridge': ['Lower body'], 'push-up': ['Upper body'],
  'shoulder-taps': ['Core'], 'mountain-climbers': ['Core'], 'leg-raises': ['Core'], 'fist-plank': ['Core'], 'hollow-hold': ['Core'],
  burpees: ['Full body'], 'band-punches': ['Upper body', 'Band'],
  'sit-to-stand-band': ['Lower body', 'Band', 'Chair'], 'band-side-leg-raise': ['Lower body', 'Band', 'Chair'],
  'seated-band-pull-apart': ['Upper body', 'Band', 'Chair'], 'seated-band-curl': ['Upper body', 'Band', 'Chair'],
  'seated-chin-tuck': ['Upper body', 'Chair'], 'seated-back-extension': ['Upper body', 'Chair'],
  'one-leg-balance': ['Lower body', 'Chair'], 'chair-heel-raise': ['Lower body', 'Chair'], 'seated-band-leg-press': ['Lower body', 'Band', 'Chair'],
  'seated-band-hamstring-curl': ['Lower body', 'Band', 'Chair'], 'seated-band-ankle-press': ['Lower body', 'Band', 'Chair'],
  'seated-knee-lifts': ['Core', 'Chair'], 'stairs-with-rail': ['Lower body', 'Stairs'],
  'march-in-place': ['Mobility'], 'arm-circles': ['Mobility'], 'chair-twist': ['Mobility', 'Chair'],
  'seated-hamstring-stretch': ['Mobility', 'Chair'], 'ankle-circles': ['Mobility', 'Chair'],
};

// Ready-made sessions, in the order you would do them.
export const PROGRAMS = [
  {
    id: 'calisthenics-session', name: 'Calisthenics session', about: 'Warm up, pull, push, legs, core, then a finisher.',
    moves: ['march-in-place', 'arm-circles', 'band-pull-apart', 'band-face-pull', 'bar-hang', 'pull-up', 'top-hold',
      'dumbbell-row', 'push-up', 'dumbbell-press', 'curls', 'goblet-squat', 'glute-bridge', 'kettlebell-swing',
      'mudgar-swing', 'fist-plank', 'hollow-hold', 'leg-raises', 'shoulder-taps', 'mountain-climbers', 'band-punches', 'burpees'],
  },
  {
    id: 'gentle-session', name: 'Gentle strength, 50+', about: 'Chair and band. Warm up, standing legs and balance, seated strength, stretch.',
    moves: ['march-in-place', 'arm-circles', 'ankle-circles', 'sit-to-stand-band', 'band-side-leg-raise', 'chair-heel-raise',
      'one-leg-balance', 'stairs-with-rail', 'seated-band-pull-apart', 'seated-chin-tuck', 'seated-back-extension', 'seated-band-curl', 'seated-band-leg-press',
      'seated-band-hamstring-curl', 'seated-band-ankle-press', 'seated-knee-lifts', 'chair-twist', 'seated-hamstring-stretch'],
  },
];

export const EXERCISES = [...calisthenics, ...gentle].map((e) => {
  const meta = META[e.id];
  if (!meta) throw new Error('No body area for ' + e.id);
  const [area, ...equipment] = meta;
  return { ...e, area, equipment: equipment.length ? equipment : ['Bodyweight'] };
});

const ids = new Set();
for (const e of EXERCISES) {
  if (ids.has(e.id)) throw new Error('Duplicate exercise id: ' + e.id);
  ids.add(e.id);
}
for (const p of PROGRAMS) for (const m of p.moves) if (!ids.has(m)) throw new Error(`${p.id}: unknown move ${m}`);
