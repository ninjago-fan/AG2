// The no-cussing rule, used by the game and by the server (serve.js).
// cleanWords(text) swaps bad words for stars; hasBadWords(text) spots them.
// Also hides phone numbers and email addresses, because anyone can read the chat.
const BAD_WORDS = ['fuck', 'fuk', 'fck', 'shit', 'sht', 'bitch', 'biatch', 'bastard', 'asshole', 'arsehole', 'dumbass', 'jackass',
  'badass', 'ass', 'arse', 'damn', 'dammit', 'goddamn', 'hell', 'crap', 'piss', 'dick', 'cock', 'pussy', 'cunt', 'twat', 'wank', 'wanker',
  'slut', 'whore', 'porn', 'sex', 'sexy', 'boob', 'boobs', 'tits', 'penis', 'vagina', 'nigger', 'nigga', 'fag', 'faggot', 'retard',
  'retarded', 'bollocks', 'bugger', 'douche', 'motherfucker', 'bullshit', 'wtf', 'stfu', 'kys', 'rape', 'nazi'];
// These are bad even in the middle of another word.
const BAD_INSIDE = ['fuck', 'shit', 'bitch', 'cunt', 'nigger', 'nigga', 'faggot', 'asshole', 'whore', 'motherf'];
const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's', '!': 'i' };

function isBadWord(raw) {
  const w = raw.toLowerCase().replace(/[013457@$!]/g, c => LEET[c]).replace(/[^a-z]/g, '');
  if (!w) return false;
  const squeezed = w.replace(/(.)\1+/g, '$1');        // fuuuck
  const same = b => w === b || w === b + 's' || w === b + 'ed' || w === b + 'ing' || w === b + 'er'
    || (w.length > b.length + 1 && squeezed === b.replace(/(.)\1+/g, '$1'));
  return BAD_WORDS.some(same) || BAD_INSIDE.some(b => w.includes(b) || squeezed.includes(b.replace(/(.)\1+/g, '$1')));
}

// Letters spelled out with gaps ("f u c k") count as one word.
function joinSpelled(text) {
  return text.replace(/(^|\s)((?:\S[\s.\-_*]+){2,}\S)(?=\s|$)/g, (m, gap, w) => (isBadWord(w.replace(/[\s.\-_*]/g, '')) ? gap + '***' : m));
}

function cleanWords(text) {
  return joinSpelled(String(text))
    .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '(HIDDEN)')
    .replace(/\+?\d[\d\s().-]{7,}\d/g, '(HIDDEN)')
    .replace(/\S+/g, w => (isBadWord(w) ? '***' : w));
}
function hasBadWords(text) { return /\*\*\*/.test(cleanWords(String(text).replace(/\*/g, ''))); }

if (typeof module !== 'undefined') module.exports = { cleanWords, hasBadWords };
