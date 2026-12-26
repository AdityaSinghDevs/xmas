import { SHOPS as WORDS } from '../content.js'
// The three stops: which front, where along the line (0..1), which side, and the words in the street. Interiors: rooms.js.
export const SHOPS = [
  { art: 'shop_post', at: .27, side: -1, ...WORDS.post },
  { art: 'shop_choc', at: .53, side: 1, ...WORDS.choc },
  { art: 'shop_globe', at: .78, side: -1, ...WORDS.globe },
]
