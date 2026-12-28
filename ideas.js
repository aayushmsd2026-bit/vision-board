// Starter stamps, ideas for blank spaces, daily questions and short love notes.
export const IDEAS = [
  { title: 'Trek somewhere with no signal', art: 'himal', ink: 'red', area: 'Travel' },
  { title: 'Our own home with a sunny window', art: 'house', ink: 'gold', area: 'Home' },
  { title: 'Save for six quiet months', art: 'bank', ink: 'violet', area: 'Money' },
  { title: 'Ride a bicycle for two', art: 'tandem', ink: 'green', area: 'Us' },
  { title: 'Tea together, phones away', art: 'tea', ink: 'sky', area: 'Us' },
  { title: 'Learn to swim', art: 'fish', ink: 'blue', area: 'Health' },
  { title: 'Take a night boat ride', art: 'boat', ink: 'blue', area: 'Travel' },
  { title: 'Read the same book', art: 'book', ink: 'blue', area: 'Learning' },
  { title: 'Sleep in a tent under stars', art: 'tent', ink: 'green', area: 'Travel' },
  { title: 'Grow flowers on the roof', art: 'marigold', ink: 'gold', area: 'Home' },
  { title: 'Open a tiny shop', art: 'shop', ink: 'sky', area: 'Work' },
  { title: 'Adopt a lazy cat', art: 'cat', ink: 'red', area: 'Home' },
  { title: 'Fly to a new country', art: 'plane', ink: 'green', area: 'Travel' },
  { title: 'Cook one new dish a month', art: 'tea', ink: 'gold', area: 'Home' },
  { title: 'Learn ten words of a new language', art: 'book', ink: 'violet', area: 'Learning' },
  { title: 'Take our parents on a trip', art: 'plane', ink: 'sky', area: 'Travel' },
  { title: 'Watch a sunrise without photos', art: 'himal', ink: 'violet', area: 'Us' },
  { title: 'Have a dance lesson', art: 'birds', ink: 'violet', area: 'Us' },
  { title: 'Print our photos on paper', art: 'book', ink: 'gold', area: 'Us' },
  { title: 'Plant a tree and visit it', art: 'marigold', ink: 'green', area: 'Us' }
];
const day = (n, base = new Date()) => { const d = new Date(base.getFullYear(), base.getMonth() + n, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };
const B = { red: true, blue: true };
const S = (i, idea, o) => ({ id: 'starter-' + i, ...IDEAS[idea], words: '', when: 'Someday', photo: null, ratio: null, size: 'M', tilt: 0, z: i, done: null, pins: B, notes: [], steps: {}, cost: null, saved: 0, link: '', starter: true, by: 'red', x: 0, y: 0, ...o });
export const starters = () => [
  S(1, 6, { when: day(16), x: .01, y: 34, tilt: -2.2, words: 'Warm jackets, one thermos.' }),
  S(2, 1, { x: .3, y: 10, tilt: 1.6, words: 'Two rooms are enough to start.' }),
  S(3, 0, { when: day(4), size: 'L', x: .69, y: 30, tilt: -1.2, steps: { a1: { t: 'Pick the dates', d: false, at: 1 }, a2: { t: 'Ask for leave', d: false, at: 2 }, a3: { t: 'Break in the shoes', d: false, at: 3 } } }),
  S(4, 4, { when: day(1), size: 'S', x: .99, y: 14, tilt: 2.4 }),
  S(5, 2, { when: day(11), x: .975, y: 400, tilt: -2.4, cost: 100000, words: 'Change the amount to your own.' }),
  S(6, 10, { when: day(30), x: .6, y: 456, tilt: 2 }),
  S(7, 5, { when: day(7), size: 'S', x: .03, y: 482, tilt: 2.6 }),
  S(8, 3, { when: day(14), x: .285, y: 470, tilt: -1.8 })
];
export const QUESTIONS = [
  'What small thing did I do this week that you liked?', 'We get one free day tomorrow. What do we do?', 'Which meal would you eat with me every week?', 'What should we never stop doing?', 'Where should we be on this day next year?',
  'What are you proud of me for?', 'Which old photo of us is your favourite?', 'What would our shop sell?', 'What is one thing you want to learn with me?', 'What made you laugh today?',
  'What does our perfect morning look like?', 'What should we spend less on?', 'What should we happily spend more on?', 'Which trip should come first?', 'What do you need more of from me this week?',
  'What song sounds like us?', 'What would we name a cat?', 'What is a tiny habit we could start tomorrow?', 'What did you think when we first talked?', 'What is the bravest thing you have done?',
  'Which room of our home are you most excited about?', 'What should we cook on Saturday?', 'What is worrying you that I can help with?', 'What do you hope we are like at sixty?', 'What is your favourite time of day with me?',
  'What is one place in Nepal we must see together?', 'What would you like to be thanked for?', 'What did you dream about as a child?', 'What should our family tradition be?', 'If we wrote a book, what is the first line?',
  'What made this week easier?', 'What is the best gift you ever got?', 'What would you do with a free month?', 'Which dream on this board excites you most today?', 'What is one thing we already did that once felt impossible?'
];
export const NOTES = ['I love you', 'I miss you', 'Sending a hug', 'Proud of you', 'Eat something nice', 'Call me when free'];
