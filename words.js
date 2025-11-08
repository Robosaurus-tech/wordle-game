// Single-vowel (a/e/i/o/u) four-letter words used as answers
// Note: guesses are not restricted to this list, but answers are picked from here
// Criterion: exactly one vowel total in the word (y is treated as a consonant)

const ANSWERS = [
  // a (single vowel)
  "back","pack","rack","tack","sack","lack","bank","tank","rank","sank","yank","bard","card","hard","lard","mark","park","bark","lark","dark","mart","part","cart","tart","bash","cash","dash","gash","lash","rash","mast","last","past","cast","fast","brag","bran","brat","crab","cram","drab","drag","flag","flak","glad","glam","slam","slab","slat","slap","snap","snag","stab","scam","span","spat","trap","tram","clap","clan","clad","scan","scab","scat","swam","swab","grab","grad","pram","plan","plat","calf","palm","calm",

  // e
  "belt","bent","lent","sent","rent","kent","west","rest","test","pest","nest","best","desk","help","melt","pelt","felt","held","meld","self","yelp","perk","term","fern","perm","verb","pert","nerd","heck","peck","deck","left","lend","pelt","wreck","fret","bred","bled","fled",

  // i
  "milk","silk","silt","tilt","gilt","fill","mill","pill","till","dill","hill","will","mint","lint","hint","tint","pint","ring","sing","king","wing","bind","kind","wind","pick","lick","kick","sick","wick","rick","drip","grip","trip","whip","grim","brim","prim","trim","fish","dish","wish","fist","list","mist","gist","flip","slip","gill",

  // o
  "blot","clot","slot","plot","snot","shot","shop","drop","from","frog","smog","trot","prop","prod","prom","port","sort","fork","pork","cork","born","corn","torn","horn","bold","told","hold","cold","sold","mold","bowl","roll","doll",

  // u
  "burn","turn","curl","hurl","furl","purl","surf","turf","hurt","spur","slur","blur","bunk","sunk","funk","junk","bush","lush","mush","rush","rusk","runt","rung","sung","hung","punk","puff","puck","duck","luck","suck","tuck","burl"
];

// Clean and finalize list (remove non-4-letter and duplicates) and ensure single-vowel constraint
(function sanitize() {
  const vowels = new Set(["a","e","i","o","u"]);
  const filtered = [];
  const seen = new Set();
  for (const w of ANSWERS) {
    if (typeof w !== "string") continue;
    const word = w.toLowerCase().trim();
    if (word.length !== 4) continue;
    if (seen.has(word)) continue;
    let vcount = 0;
    for (const ch of word) if (vowels.has(ch)) vcount++;
    if (vcount === 1 && /^[a-z]{4}$/.test(word)) {
      filtered.push(word);
      seen.add(word);
    }
  }
  // Replace contents in-place
  ANSWERS.length = 0;
  ANSWERS.push(...filtered);
})();

// Fallback minimal list if sanitize removed too many
if (ANSWERS.length === 0) {
  Object.assign(ANSWERS, [
    "brag","trap","slap","plan","grim","milk","fork","sort","belt","burn"
  ]);
}

// Export to window
window.ANSWERS = ANSWERS;


