// EVERY WORD SHE READS IS HERE. Rewrite in your own voice.
export const NAME = 'Alice'
export const PHOTOS = []   // files in public/photos, e.g. ['photos/1.jpg']; the first one hides behind the frosted window
export const COVER = { title: 'A Christmas Book', for: 'made by hand for', hint: 'break the seal' }
export const GAZETTE = {
  masthead: 'The Alice Gazette',
  headline: ['EXTRA! EXTRA!', 'SHE IS THE FAVOURITE'],
  sub: 'Town has no tree yet. Only she can fix it.',
  weather: ['THE WEATHER', 'Snow, soft and', 'steady all night.', 'Chance of you', 'being missed:', '100%'],
  prompt: 'tap a notice',
  ads: [ // [heading, printed text, your handwritten note]
    ['WANTED', 'One girl to share cocoa. Blanket theft permitted.', 'position is yours'],
    ['LOST', 'A night of sleep. Last seen thinking about her.', 'no reward needed'],
    ['NOTICE', 'Every Alice must eat something before an adventure.', 'yes, you. eat.'],
    ['FOR SALE', 'Nothing. The best things here cannot be bought.', 'they’re yours anyway'],
  ],
}
export const WINDOW = { title: 'It is cold out.', prompt: 'wipe the glass with your finger', message: 'I saved you the seat by the window.', after: 'look, your tree just went by.', plain: 'there you are.', recall: 'not sure about your tree? tap to call it back' }
export const DOORS = { title: 'Little Doors', prompt: 'open them one by one', items: [
  'One cocoa, reserved in your name.', 'One hug, payable in person. No expiry.', 'You pick the film. Even that one.',
  'One long call. I won’t fall asleep. Probably.', 'Your laugh. Still my favourite sound.', 'Last door: your train is waiting.'] }
export const TICKET = { line: 'THE PAPER LINE', admit: 'ADMIT ONE', date: '24 · XII · 2026', note: 'Your tree went by road. You go by rail.' }
export const BACKS = ['', 'The town needs your help.', 'Now look out of the window.', 'Some things are better unwrapped.', 'Dress for the cold.', 'Your tree went ahead. Follow it.', ''] // inside of each turned page (seen on laptop)
export const TREE = { title: 'The Workshop', prompt: 'the town has no tree. make it one', more: 'a little more…', ready: 'send it when it feels right', stamp: 'SEND IT TO THE WORKSHOP', gone: 'Off it goes', turn: 'now turn the page →', colour: 'COLOUR', hint: 'tap Lights again for more strings · Colour changes them', lights: 'LIGHTS', snowy: 'SNOW', clear: 'NO SNOW' }
export const DOLLS = { title: 'Dress for Snow', prompt: { her: 'her wardrobe · tap him for his', him: 'his wardrobe · he needs help' }, hint: 'drag it on · tap again to take it off', smile: 'oh. he likes it.' }
export const ROBIN = { taunt: ['', 'Hey. That’s yours.', 'Quick little thing.', 'One more. You’ve got it.'], caught: 'Got him. Ticket safe.' }
