import { ART, artSrc } from './art.js?v=20261229120038';
import { dayKey, shift } from './habits.js?v=20261229120038';
// Two places a board can live: Firebase (real) or memory (sample).
const uid = () => crypto.randomUUID();
export const TITLE = 'Our someday';

export function sampleStore() {
  const photos = {};
  const both = { red: true, blue: true }, red = { red: true }, blue = { blue: true };
  const now = new Date(), at = n => { const d = new Date(now.getFullYear(), now.getMonth() + n, 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };
  const steps = (...l) => Object.fromEntries(l.map(([t, d], i) => ['s' + i, { t, d: !!d, at: i }]));
  const c = (id, o) => ({ id, words: '', area: 'Us', when: 'Someday', ink: 'red', art: 'birds', photo: null, size: 'M', tilt: 0, z: 1, done: null, pins: both, by: 'red', made: 1, notes: [], steps: {}, cost: null, saved: 0, link: '', x: 0, y: 0, ...o });
  let cards = [
    c('1', { title: 'Row across Rara Lake at sunrise', art: 'boat', ink: 'blue', area: 'Travel', when: at(16), x: .01, y: 34, tilt: -2.2, why: 'We always say one day. This is the day we stop saying it.', words: 'Early bus, warm jackets, one thermos. No phones until breakfast.', cost: 60000, saved: 18000, steps: steps(['Pick the dates', 1], ['Ask for leave'], ['Book the jeep']), notes: [{ by: 'blue', text: 'I am not rowing back.', at: 1 }, { by: 'red', text: 'You row there, I row back. Deal.', at: 2 }] }),
    c('2', { title: 'A brick house with flower pots', art: 'house', ink: 'gold', area: 'Home', x: .3, y: 10, tilt: 1.6, words: 'Two rooms are enough to start.' }),
    c('3', { title: 'See the Himalaya from Poon Hill', art: 'himal', ink: 'red', area: 'Travel', when: at(4), size: 'L', x: .69, y: 30, tilt: -1.2, pins: red, why: 'To feel small in a good way.', habit: { t: 'Climb stairs for 15 minutes', n: 7 }, steps: steps(['Buy good shoes', 1], ['Walk 10 km in one day', 1], ['Book the lodge'], ['Pack']) }),
    c('4', { title: 'Tea together every morning', art: 'tea', ink: 'sky', when: at(1), x: .99, y: 14, tilt: 2.4, size: 'S', by: 'blue', habit: { t: 'Tea with no phones', n: 4 } }),
    c('5', { title: 'Six months of expenses saved', art: 'bank', ink: 'violet', area: 'Money', when: at(11), x: .975, y: 396, tilt: -2.4, cost: 300000, saved: 120000 }),
    c('6', { title: 'My own little shop', art: 'shop', ink: 'green', area: 'Work', when: at(40), x: .6, y: 452, tilt: 2, pins: blue, by: 'blue', words: 'Books in front, coffee at the back.' }),
    c('7', { title: 'Learn to swim', art: 'fish', ink: 'violet', area: 'Health', when: at(7), size: 'S', x: .03, y: 478, tilt: 2.6, pins: blue, by: 'blue' }),
    c('8', { title: 'Ride a tandem around the ring road', art: 'tandem', ink: 'green', area: 'Just for fun', when: at(14), x: .285, y: 466, tilt: -1.8 }),
    c('9', { title: 'Sleep in a tent for the first time', art: 'tent', ink: 'green', area: 'Travel', when: at(-2), done: at(-2) + '-18', donePhoto: 's9', doneRatio: 1.5, doneWords: 'It rained. We laughed the whole night.' }),
    c('10', { title: 'Adopt a very lazy cat', art: 'cat', ink: 'red', area: 'Home', when: at(-4), done: at(-4) + '-02', donePhoto: 's10', doneRatio: 1.5, doneWords: 'She chose us.' }),
    c('11', { title: 'Grow marigolds for Tihar', art: 'marigold', ink: 'gold', area: 'Home', when: at(-1), done: at(-1) + '-08', donePhoto: 's11', doneRatio: .81 })
  ];
  for (const [id, art, ink] of [['s9', 'tent', 'blue'], ['s10', 'cat', 'violet'], ['s11', 'marigold', 'sky']]) photos[id] = { w: ART[art].w, h: ART[art].h, data: artSrc(art, ink) };
  const logs = { 3: { red: {} }, 4: { red: {}, blue: {} } };
  for (let i = 1; i < 10; i++) logs[3].red[shift(dayKey(), -i)] = true;
  for (let i = 0; i < 24; i++) { if (i && i % 2) logs[4].red[shift(dayKey(), -i)] = true; if (i % 3 !== 1) logs[4].blue[shift(dayKey(), -i)] = true; }
  let people = { red: { name: 'You', uid: 'me' }, blue: { name: 'Love', uid: 'you' } }, title = TITLE, areas = ['Just for fun'];
  let tell = () => {}, tellLogs = () => {}, tellLive = () => {}, live = { planes: { blue: { text: 'Good morning, partner', at: Date.now() - 4e6 } }, presence: { blue: Date.now() + 9e8 } }, days = { yesterday: { q: 'What should we never stop doing?', red: 'Evening walks.', blue: 'Sharing the last momo.' } }, tellDay = () => {};
  const push = () => tell({ cards: structuredClone(cards), people: structuredClone(people), title, areas: [...areas] });
  const edit = (id, f) => { cards = cards.map(x => { if (x.id !== id) return x; const y = structuredClone(x); f(y); return y; }); push(); };
  // "steps.abc" style keys work the same way here as in Firestore
  const merge = (o, p) => { for (const [k, v] of Object.entries(p)) { const [a, b] = k.split('.'); if (b) (o[a] ||= {})[b] = v; else o[a] = v; } };
  return {
    sample: true, uid: 'me',
    listen(f) { tell = f; push(); },
    async claim() {}, async seed() {},
    listenLogs(f) { tellLogs = () => f(structuredClone(logs)); tellLogs(); }, async log(id, ink, k, on) { ((logs[id] ||= {})[ink] ||= {})[k] = on; tellLogs(); }, async putLogs(id, l) { logs[id] = l; tellLogs(); }, async removeLogs(id) { delete logs[id]; tellLogs(); },
    listenLive(f) { tellLive = f; f(live); }, listenDay(d, f) { tellDay = () => f(days[d] || {}); tellDay(); return () => {}; }, async beat() {},
    async answer(d, ink, text, q) { days[d] = { ...days[d], q, [ink]: text }; tellDay(); setTimeout(() => { days[d].blue ||= 'You first... okay: anything with you.'; tellDay(); }, 2500); },
    async allDays() { return days; },
    async plane(ink, text) { live = { ...live, planes: { ...live.planes, [ink]: { text, at: Date.now() } } }; tellLive(live); setTimeout(() => { live = { ...live, planes: { ...live.planes, blue: { text: 'Got it. Love you too!', at: Date.now() } } }; tellLive(live); }, 7500); },
    photo: async id => photos[id],
    async addPhoto(p, id = uid()) { photos[id] = p; return id; },
    async removePhoto(id) { delete photos[id]; },
    async put(card) { cards = cards.filter(x => x.id !== card.id).concat(card); push(); },
    async patch(id, p) { edit(id, x => merge(x, p)); },
    async patchMany(m) { cards = cards.map(x => m[x.id] ? { ...x, ...m[x.id] } : x); push(); },
    async note(id, n) { edit(id, x => x.notes = [...(x.notes || []), n]); },
    async addSaved(id, n) { edit(id, x => x.saved = (x.saved || 0) + n); },
    async remove(id) { cards = cards.filter(x => x.id !== id); push(); },
    async saveName(ink, name) { people[ink] = { ...people[ink], name }; push(); },
    async saveTitle(t) { title = t; push(); },
    async addArea(a) { areas = [...new Set([...areas, a])]; push(); },
    async removeArea(a) { areas = areas.filter(x => x !== a); push(); }
  };
}

export async function firebaseGate(config) {
  const f = await import('./vendor/firebase.js?v=20261229120038');
  const app = f.initializeApp(config), auth = f.getAuth(app);
  let db, stops = [], cache = {};
  const open = () => db ||= f.initializeFirestore(app, { localCache: f.persistentLocalCache({ tabManager: f.persistentMultipleTabManager() }) });
  return {
    onUser: cb => f.onAuthStateChanged(auth, cb),
    signIn() { const p = new f.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); return f.signInWithPopup(auth, p); },
    async signOut() {
      stops.forEach(s => s()); stops = []; cache = {};
      await f.signOut(auth);
      // leave no private copy behind on this device
      if (db) { await f.terminate(db); await f.clearIndexedDbPersistence(db).catch(() => {}); }
      location.reload();
    },
    store(user) {
      const d = open(), ref = (c, id) => f.doc(d, c, id);
      return {
        uid: user.uid,
        listen(tell, fail) {
          const s = {}; const go = () => s.cards && s.people && 'title' in s && tell({ ...s });
          stops = [
            f.onSnapshot(f.collection(d, 'cards'), q => { s.cards = q.docs.map(x => ({ ...x.data(), id: x.id })); go(); }, fail),
            f.onSnapshot(f.collection(d, 'people'), q => { s.people = Object.fromEntries(q.docs.map(x => [x.id, x.data()])); go(); }, fail),
            f.onSnapshot(ref('board', 'main'), x => { s.title = x.data()?.title || TITLE; s.areas = x.data()?.areas || []; s.seeded = !!x.data()?.seeded; go(); }, fail)
          ];
        },
        photo: id => cache[id] ||= f.getDoc(ref('photos', id)).then(x => x.data()).catch(e => { delete cache[id]; throw e; }),
        // Two seats, red and blue. A transaction makes sure nobody takes the same one.
        claim: name => f.runTransaction(d, async tx => {
          const seats = await Promise.all(['red', 'blue'].map(async i => [i, (await tx.get(ref('people', i))).data()]));
          if (seats.some(([, p]) => p?.uid === user.uid)) return;
          const free = seats.find(([, p]) => !p?.uid);
          if (!free) throw Object.assign(new Error('full'), { code: 'full' });
          tx.set(ref('people', free[0]), { uid: user.uid, name: free[1]?.name || name });
        }),
        // Starter stamps go in once, only on a board the server says is empty.
        async seed(cards) {
          if (!(await f.getDocsFromServer(f.collection(d, 'cards'))).empty) return f.setDoc(ref('board', 'main'), { seeded: true }, { merge: true });
          return f.runTransaction(d, async tx => {
            if ((await tx.get(ref('board', 'main'))).data()?.seeded) return;
            for (const { id, ...c } of cards) tx.set(ref('cards', id), { ...c, made: 1 });
            tx.set(ref('board', 'main'), { seeded: true }, { merge: true });
          });
        },
        listenLive(tell) {
          const l = { planes: {}, presence: {} }, soft = e => console.warn('live', e.code);
          stops.push(f.onSnapshot(f.collection(d, 'planes'), q => { l.planes = Object.fromEntries(q.docs.map(x => [x.id, x.data()])); tell(l); }, soft),
            f.onSnapshot(f.collection(d, 'presence'), q => { l.presence = Object.fromEntries(q.docs.map(x => [x.id, x.data().at])); tell(l); }, soft));
        },
        listenLogs(tell) { stops.push(f.onSnapshot(f.collection(d, 'logs'), q => tell(Object.fromEntries(q.docs.map(x => [x.id, x.data()]))), e => console.warn('logs', e.code))); },
        log: (id, ink, k, on) => f.setDoc(ref('logs', id), { [ink]: { [k]: on } }, { merge: true }),
        putLogs: (id, l) => f.setDoc(ref('logs', id), l, { merge: true }), removeLogs: id => f.deleteDoc(ref('logs', id)),
        listenDay(key, tell) { const s = f.onSnapshot(ref('daily', key), x => tell(x.data() || {}), e => console.warn('daily', e.code)); stops.push(s); return s; },
        answer: (key, ink, text, q) => f.setDoc(ref('daily', key), { q, [ink]: text }, { merge: true }),
        allDays: async () => Object.fromEntries((await f.getDocs(f.collection(d, 'daily'))).docs.map(x => [x.id, x.data()])),
        plane: (ink, text) => f.setDoc(ref('planes', ink), { text, at: Date.now() }),
        beat: (ink, at) => f.setDoc(ref('presence', ink), { at }),
        async addPhoto(p, id = uid()) { cache[id] = Promise.resolve(p); const w = f.setDoc(ref('photos', id), p); if (navigator.onLine) await w; else w.catch(() => {}); return id; },
        removePhoto: id => f.deleteDoc(ref('photos', id)),
        put: ({ id, ...c }) => f.setDoc(ref('cards', id), c),
        patch: (id, p) => f.updateDoc(ref('cards', id), p),
        patchMany(m) { const b = f.writeBatch(d); for (const id in m) b.update(ref('cards', id), m[id]); return b.commit(); },
        note: (id, n) => f.updateDoc(ref('cards', id), { notes: f.arrayUnion(n) }),
        addSaved: (id, n) => f.updateDoc(ref('cards', id), { saved: f.increment(n) }),
        remove: id => f.deleteDoc(ref('cards', id)),
        saveName: (ink, name) => f.setDoc(ref('people', ink), { name }, { merge: true }),
        saveTitle: title => f.setDoc(ref('board', 'main'), { title }, { merge: true }),
        addArea: a => f.setDoc(ref('board', 'main'), { areas: f.arrayUnion(a) }, { merge: true }),
        removeArea: a => f.setDoc(ref('board', 'main'), { areas: f.arrayRemove(a) }, { merge: true })
      };
    }
  };
}
