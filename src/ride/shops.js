// The three stops. LATER: give a shop `interior: el => Promise` (build the room inside `el`, resolve when she is done)
// and the ride will run it instead of the doorstep moment.
export const SHOPS = [
  { art: 'shop_post', at: .27, side: -1, title: 'The Post Office', line: 'There is a letter here with your name on it.', after: 'Keep it. I meant every word.', interior: null },
  { art: 'shop_choc', at: .53, side: 1, title: 'The Chocolate House', line: 'One cup, already paid for.', after: 'Drink it warm.', interior: null },
  { art: 'shop_globe', at: .78, side: -1, title: 'The Snow-Globe Maker', line: 'He keeps small days in glass.', after: 'This one is ours.', interior: null },
]
