// EVERY WORD SHE READS IS HERE. Rewrite in your own voice.
export const NAME = 'Alice'
export const PHOTOS = Array.from({ length: 12 }, (_, i) => `photos/${i + 1}.webp`)   // files in public/photos, e.g. ['photos/1.jpg']; shown in the museum only
// HIS WORDS: one line under each photo, in order
export const CAPTIONS = PHOTOS.map((_, i) => `your words, no. ${i + 1}`)
export const COVER = { title: 'A Christmas Book', for: 'made by hand for', hint: 'pull the ribbon down', more: 'keep pulling…' }
export const GAZETTE = {
  masthead: 'The Alice Gazette',
  headline: ['THE TREE IS GONE', 'NO TREE, NO CHRISTMAS'],
  sub: 'Town square found empty on Christmas Eve',
  weather: ['THE WEATHER', 'Bitterly cold.', 'Snow all night.', 'Chance of you', 'being missed:', '100%'],
  story: 'The lamps are low and the shops are waiting. The town says only one person can put this right.',
  wanted: 'WANTED: ONE ALICE', errands: ['1. Make the town a new tree.', '2. Tie a wish to it, and see it off.', '3. It leaves unlit. Find it a match.', '4. Wrap up, pack cocoa, and follow it.'],
  sign: 'sign here to take the job', signed: 'ACCEPTED', after: 'now turn the page →',
}
export const FLOW = {
  errands: ['tree', 'wish', 'send-off', 'match', 'wrap up', 'cocoa'],
  next: ['Wish tied. Turn the page and see your tree off →', 'It’s gone ahead, with no light. Find it a match →', 'Match in pocket. It’s freezing: dress warm →', 'Warm enough. One thing for the road →', 'All packed. Now go after your tree →'],
}
export const WISH = { title: 'Tie a Wish', prompt: 'every tree travels with one wish. choose yours', options: ['slow mornings', 'a kinder year', 'somewhere that feels like home', 'more reasons to laugh'], own: 'or write your own', done: 'it travels with your tree' }
export const WINDOW = { title: 'See It Off', prompt: 'your tree is leaving. wipe the glass', message: 'There it goes.', after: 'your tree and your wish, on the way.', plain: 'it left a while ago.' }
export const DOORS = { title: 'Find the Match', prompt: 'the tree left unlit. open the doors', items: [
  'A button. Nobody knows whose.', 'One hug, payable in person. No expiry.', 'Your laugh. Still my favourite sound.',
  'A blank map. No peeking yet.', 'One film night. You pick. Even that one.'], match: 'THE MATCH! Keep it safe.' }
export const COCOA = { title: 'Cocoa for the Road', prompt: 'stir in circles', mallows: 'now tap to drop in marshmallows', done: 'lid on. still warm.' }
export const TICKET = { line: 'THE PAPER LINE', admit: 'ADMIT ONE', date: '24 · XII · 2026', note: 'Your tree went by road. You go by rail.', dest: 'DESTINATION: a surprise' }
export const BACKS = ['', 'A town needs help.', 'Make it yours.', 'One wish each.', 'Wave it off.', 'Six little doors.', 'Dress for the cold.', 'Something warm.', ''] // inside of each turned page (seen on laptop)
export const TREE = { title: 'The Workshop', prompt: 'the square is empty. make its tree', more: 'a little more…', ready: 'send it when it feels right', stamp: 'SEND IT TO THE SQUARE', gone: 'Off it goes', turn: 'now turn the page →', colour: 'COLOUR', hint: 'tap Lights again for more strings · Colour changes them', lights: 'LIGHTS', snowy: 'SNOW', clear: 'NO SNOW' }
export const DOLLS = { title: 'Wrap Up Warm', prompt: { her: 'you’re going out. dress, then tap him', him: 'he’s coming along. dress him too' }, hint: 'tap an outfit · tap it again for pyjamas', smile: 'oh. he likes it.' }
export const ROBIN = { taunt: ['He has your ticket. Tap him.', 'Hey. That’s yours.', 'Quick little thing.', 'One more. You’ve got it.'], caught: 'Got him. Ticket safe.' }

// leap, ride and finale
export const RIDE = { punch: 'tap your ticket to punch it', whistle: 'now pull the whistle', go: 'Hold on.', lantern: 'someone with a lantern is just ahead', stoke: 'hold to stoke the engine', needle: 'tap to start the music', door: 'tap the door', on: 'tap to ride on', arrive: 'The line ends here.', lamps: 'tap to put out the lamps' }
// the tour runs on the song (seconds into war-is-over.mp3). Loudness is flat from 0:40 to 3:00: set `peak` by ear.
export const SONG = { depart: 8, peak: 273.3 /* 1:00 into the second play */, bar: 2.461, loopBars: 4 }
// finale: [seconds after the peak, point on the cue sheet in ride.js]
export const CUES = [[0, 0], [5, 8], [32, 40], [54, 80], [74, 118], [106, 160], [141, 188], [149, 194]]
export const FINALE = {
  build: 'Your tree. The way you made it.', windows: 'The town can see it now.', shops: 'Everything you found comes with you.', climb: 'Higher.', palm: 'where I keep it',
  memories: ['the cocoa is still warm'], wish: 'you wished for', dot: 'your tree is still dark. tap to strike your match', bright: 'There you are.',
  // HIS LAST WORDS: replace these lines with your own
  last: ['Merry Christmas, Alice.', 'I could not be there,', 'so I built you a town.', 'Your tree is lit in it.', '— Aditya'], save: 'tap to keep a postcard',
}
