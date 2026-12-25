// One chunk per machine: a page only downloads the model it shows.
export const MODELS = {
  'hydraulic-sev-machine': () => import('./sev-press.js'),
  'namkeen-making-machine': () => import('./farsan.js'),
  'batch-fryer': () => import('./fryer.js'),
  'banana-slicer-bs-200': () => import('./banana-slicer.js'),
  'potato-chips-making-machine': () => import('./potato-chips.js'),
  'papad-making-machine': () => import('./papad.js'),
  'namkeen-kadhai-and-wooden-bhatti': () => import('./kadhai.js'),
  'potato-peeler-and-cutter': () => import('./potato-peeler.js'),
  'besan-atta-kneading-machine': () => import('./kneader.js'),
  'oil-dryer-machine': () => import('./oil-dryer.js'),
  'sev-heap': () => import('./sev-heap.js'),
};
