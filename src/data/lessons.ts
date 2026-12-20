import { BB } from '../lib/baybayin'

export type LessonBlock =
  | { kind: 'p'; text: string }
  | { kind: 'heading'; text: string }
  | { kind: 'list'; items: string[] }
  | { kind: 'chart' }
  | { kind: 'examples'; items: { latin: string; label?: string; note?: string }[] }
  | { kind: 'callout'; tone: 'tip' | 'note' | 'warn'; title: string; text: string }
  | { kind: 'rules'; items: { title: string; text: string; example: string; result: string }[] }
  | {
      kind: 'r-table'
      rows: { sound: string; traditional: string[]; modern: string[]; how: string }[]
    }

export interface Lesson {
  id: string
  number: number
  title: string
  tagline: string
  minutes: number
  blocks: LessonBlock[]
}

export const LESSONS: Lesson[] = [
  {
    id: 'what-is-baybayin',
    number: 1,
    title: 'What Is Baybayin?',
    tagline: 'A pre-colonial Philippine script and how it works.',
    minutes: 3,
    blocks: [
      {
        kind: 'p',
        text: 'Baybayin is the ancient writing system of the Philippines. Long before Spanish ships reached the islands, early Filipinos were already writing on bamboo, leaves and other materials using a flowing script of curved strokes. It was used most widely in Luzon and travelled along the same trade routes that connected the islands to the wider Malay world.',
      },
      {
        kind: 'p',
        text: 'Baybayin is an **abugida** — a writing system in which every consonant carries a built-in vowel. The glyph {{ba}} is not just a "b": it already reads "ba". Small marks above, below or beside a glyph change that vowel. That single idea unlocks most of the script.',
      },
      { kind: 'heading', text: 'A script with deep roots' },
      {
        kind: 'p',
        text: "The script belongs to the Brahmic family of writing systems and is closely related to Kawi, an old script of Java. The name \"Baybayin\" comes from the Tagalog root \"baybay\", meaning to spell. In 1593 the Doctrina Christiana, one of the earliest books printed in the Philippines, was printed with both Latin and Baybayin text.",
      },
      {
        kind: 'examples',
        items: [
          { latin: 'baybayin', label: 'baybayin', note: 'Baybayin written in Baybayin' },
          { latin: 'pilipinas', label: 'Pilipinas', note: 'The name of the country' },
          { latin: 'wika', label: 'wika', note: 'language' },
        ],
      },
      { kind: 'heading', text: 'Decline and revival' },
      {
        kind: 'p',
        text: 'Under Spanish rule the Latin alphabet slowly replaced Baybayin in everyday writing. The script survived in communities and in documents such as the 17th-century Baybayin writings of Bulacan. Today, artists, historians and young Filipinos are rediscovering it: it appears on clothing, tattoos, book covers and, of course, on screens like this one.',
      },
      {
        kind: 'callout',
        tone: 'note',
        title: 'Reading direction',
        text: 'Baybayin is written from left to right, and words are separated by spaces. Older writing used a single vertical mark {{=᜵}} like a comma and a double mark {{=᜶}} like a period.',
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'How to use this page',
        text: "Each lesson ends with examples you can study. When you're ready, open Practice to drill what you've learned with instant feedback. Practice is untimed and is never saved to your records.",
      },
    ],
  },
  {
    id: 'the-chart',
    number: 2,
    title: 'The Baybayin Chart',
    tagline: 'Three vowels, fifteen consonants, and the marks that change them.',
    minutes: 5,
    blocks: [
      {
        kind: 'p',
        text: 'The chart below shows everything you need for everyday Baybayin: three vowels and fifteen consonants. Read it row by row. Each row uses the same letters with a different vowel sound — basic **a**, kudlit above for **e / i**, kudlit below for **o / u**, and a krus-kudlit that cancels the vowel.',
      },
      { kind: 'chart' },
      { kind: 'heading', text: 'How to read the rows' },
      {
        kind: 'list',
        items: [
          '**Row 1 · basic form.** Each consonant glyph carries the vowel a: {{ba}}, {{ka}}, {{da}}, {{ra}} and so on. The first cell, {{=ᜀ}}, is the independent vowel a.',
          '**Row 2 · kudlit above.** A small mark above the glyph turns the vowel into e or i: {{ba}} becomes {{bi}} (or "be"). The first cell, {{=ᜁ}}, is the independent vowel e / i.',
          '**Row 3 · kudlit below.** A small mark below the glyph turns the vowel into o or u: {{ba}} becomes {{bu}} (or "bo"). The first cell, {{=ᜂ}}, is the independent vowel o / u.',
          '**Row 4 · krus-kudlit.** The cross-shaped mark below the glyph stops the vowel. {{ba}} + krus becomes a plain "b" at the end of a syllable. These forms only apply to the consonants.',
        ],
      },
      {
        kind: 'callout',
        tone: 'note',
        title: 'One glyph, several sounds',
        text: 'Notice that e and i share one glyph, and o and u share another. Modern Baybayin also adds a separate RA glyph, {{=ᜍ}}, so D and R are no longer ambiguous. This site uses the modern chart: D is {{=ᜇ}} and R is {{=ᜍ}}.',
      },
      {
        kind: 'examples',
        items: [
          { latin: 'b', label: 'b', note: 'ᜊ᜔ — ba + krus-kudlit' },
          { latin: 'kambing', label: 'kambing', note: 'Watch the final ng' },
          { latin: 'araw', label: 'araw', note: 'The r uses the modern RA glyph' },
        ],
      },
    ],
  },
  {
    id: 'inherent-a',
    number: 3,
    title: "Rule 1 · The Built-in 'a'",
    tagline: 'Every consonant glyph already carries the vowel a.',
    minutes: 2,
    blocks: [
      {
        kind: 'p',
        text: 'In Baybayin a consonant is never written alone. The basic glyph for b, {{ba}}, already reads **ba**; the glyph for s, {{sa}}, already reads **sa**. You only add a mark when you want a different vowel or no vowel at all.',
      },
      {
        kind: 'examples',
        items: [
          { latin: 'ba', label: 'ba', note: 'b + a — no mark needed' },
          { latin: 'ka', label: 'ka', note: 'k + a' },
          { latin: 'ha', label: 'ha', note: 'h + a' },
          { latin: 'ma', label: 'ma', note: 'm + a' },
          { latin: 'sa', label: 'sa', note: 's + a' },
          { latin: 'ta', label: 'ta', note: 't + a' },
          { latin: 'wa', label: 'wa', note: 'w + a' },
          { latin: 'ya', label: 'ya', note: 'y + a' },
        ],
      },
      { kind: 'heading', text: 'From syllables to words' },
      {
        kind: 'p',
        text: 'A simple word is just its syllables written one after another: **bata** is {{ba}} + {{ta}}, **kama** is {{ka}} + {{ma}}, and **bahay** is {{ba}} + {{hay}}.',
      },
      {
        kind: 'examples',
        items: [
          { latin: 'bata', label: 'bata', note: 'child · ba + ta' },
          { latin: 'sala', label: 'sala', note: 'living room · sa + la' },
          { latin: 'kama', label: 'kama', note: 'bed · ka + ma' },
          { latin: 'bahay', label: 'bahay', note: 'house · ends with a final y' },
        ],
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'Remember',
        text: 'No mark means "a". If you can hear an "a" after a consonant, you can write the basic glyph by itself.',
      },
    ],
  },
  {
    id: 'kudlit',
    number: 4,
    title: 'Rule 2 · Kudlit Above and Below',
    tagline: 'One small mark changes the vowel — e / i above, o / u below.',
    minutes: 4,
    blocks: [
      {
        kind: 'p',
        text: 'A **kudlit** is a small mark added to a consonant glyph to change its vowel. The chart you studied uses two kudlit marks: one above the glyph for **e / i**, and one below the glyph for **o / u**. That is all it takes to turn {{ba}} into {{bi}} or {{bu}}.',
      },
      {
        kind: 'examples',
        items: [
          { latin: 'bi', label: 'bi / be', note: 'ba + kudlit above' },
          { latin: 'bu', label: 'bu / bo', note: 'ba + kudlit below' },
          { latin: 'ki', label: 'ki / ke', note: 'ka + kudlit above' },
          { latin: 'ku', label: 'ku / ko', note: 'ka + kudlit below' },
          { latin: 'ti', label: 'ti / te', note: 'ta + kudlit above' },
          { latin: 'tu', label: 'tu / to', note: 'ta + kudlit below' },
        ],
      },
      { kind: 'heading', text: 'Building words with kudlit' },
      {
        kind: 'p',
        text: 'Now words come alive: **tubig** is {{tu}} + {{bi}} + final g, **kape** is {{ka}} + {{pe}}, and **puso** is {{pu}} + {{so}}.',
      },
      {
        kind: 'examples',
        items: [
          { latin: 'tubig', label: 'tubig', note: 'wa-ter · tu + bi + g' },
          { latin: 'kape', label: 'kape', note: 'cof-fee · ka + pe' },
          { latin: 'puso', label: 'puso', note: 'heart · pu + so' },
          { latin: 'bili', label: 'bili', note: 'buy · bi + li' },
          { latin: 'buko', label: 'buko', note: 'co-co-nut · bu + ko' },
          { latin: 'sulat', label: 'sulat', note: 'writ-ing · su + la + final t' },
        ],
      },
      {
        kind: 'callout',
        tone: 'note',
        title: 'Why e/i and o/u share marks',
        text: 'Classical Baybayin had only three vowels: a, i and u. Speakers heard e as i and o as u, so one mark had to serve both. This means {{bi}} could be read "bi" or "be". In the quiz, both readings are accepted whenever the Baybayin allows them.',
      },
    ],
  },
  {
    id: 'krus-kudlit',
    number: 5,
    title: 'Rule 3 · Stopping the Vowel',
    tagline: 'The krus-kudlit cancels the vowel and leaves a final consonant.',
    minutes: 3,
    blocks: [
      {
        kind: 'p',
        text: 'Many Tagalog syllables end in a consonant: tubig, bundok, hangin, aklat. Baybayin handles these with a **krus-kudlit** (the cross-shaped mark in the chart, also called a virama). Placed below a glyph, it cancels the built-in vowel so the glyph is read as a plain consonant.',
      },
      {
        kind: 'examples',
        items: [
          { latin: 'b', label: 'b', note: 'ba + krus-kudlit = final b' },
          { latin: 'k', label: 'k', note: 'ka + krus-kudlit = final k' },
          { latin: 'n', label: 'n', note: 'na + krus-kudlit = final n' },
          { latin: 'ng', label: 'ng', note: 'nga + krus-kudlit = final ng' },
          { latin: 't', label: 't', note: 'ta + krus-kudlit = final t' },
          { latin: 's', label: 's', note: 'sa + krus-kudlit = final s' },
        ],
      },
      { kind: 'heading', text: 'Syllables that end in a consonant' },
      {
        kind: 'p',
        text: 'Write the final consonant with a krus-kudlit right after the syllable it closes: **tubig** is {{tu}} + {{bi}} + {{=ᜄ᜔}} (final g), and **bundok** is {{bu}} + {{=ᜈ᜔}} (final n) + {{do}} + {{=ᜃ᜔}} (final k).',
      },
      {
        kind: 'examples',
        items: [
          { latin: 'tubig', label: 'tubig', note: 'water' },
          { latin: 'bundok', label: 'bundok', note: 'mountain · bun + dok' },
          { latin: 'hangin', label: 'hangin', note: 'wind · ha + ngin' },
          { latin: 'aklat', label: 'aklat', note: 'book · ak + lat' },
          { latin: 'kambing', label: 'kambing', note: 'goat · kam + bing' },
          { latin: 'salamat', label: 'salamat', note: 'thank you · sa + la + mat' },
        ],
      },
      {
        kind: 'callout',
        tone: 'note',
        title: 'Krus or pamudpod?',
        text: 'The chart uses the cross-shaped krus-kudlit introduced during the Spanish period. Many modern writers prefer a small curved mark called a pamudpod. Both do the same job: they cancel the vowel. This site follows the chart, so you will see the cross.',
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'Watch for "ng"',
        text: 'The letters n and g together make one sound, "ng", and one glyph: {{=ᜅ}}. Write {{nga}} as a single glyph, and a final "ng" as that glyph with a krus-kudlit: {{=ᜅ᜔}}.',
      },
    ],
  },
  {
    id: 'letter-r',
    number: 6,
    title: 'Rule 4 · The Letter R',
    tagline: 'Modern Baybayin gives R its own glyph, keeping D and R distinct.',
    minutes: 3,
    blocks: [
      {
        kind: 'p',
        text: 'Classical Baybayin had no separate letter for R. Writers used the D glyph for both sounds, and readers relied on the word to tell them apart. Modern Baybayin fixes that ambiguity with a dedicated **RA** glyph, {{=ᜍ}}. This site follows the modern chart, so **D and R are written — and graded — separately**.',
      },
      {
        kind: 'p',
        text: 'The new glyph behaves exactly like every other consonant: it carries a built-in **a**, and the same kudlit marks change its vowel. Compare the traditional and modern spellings below.',
      },
      {
        kind: 'r-table',
        rows: [
          { sound: 'Ra', traditional: [BB.DA], modern: [BB.RA], how: 'Base character (inherent a sound)' },
          {
            sound: 'Re / Ri',
            traditional: [BB.DA + BB.VOWEL_I],
            modern: [BB.RA + BB.VOWEL_I],
            how: 'Dot or mark above the character',
          },
          {
            sound: 'Ro / Ru',
            traditional: [BB.DA + BB.VOWEL_U],
            modern: [BB.RA + BB.VOWEL_U],
            how: 'Dot or mark below the character',
          },
          {
            sound: 'R (consonant)',
            traditional: [BB.DA + BB.VIRAMA, BB.DA + BB.PAMUDPOD],
            modern: [BB.RA + BB.VIRAMA, BB.RA + BB.PAMUDPOD],
            how: 'Cross (krus-kudlit) or slash (pamudpod) below to cancel the vowel',
          },
        ],
      },
      { kind: 'heading', text: 'R with every vowel' },
      {
        kind: 'examples',
        items: [
          { latin: 'ra', label: 'ra', note: 'The base glyph — built-in a' },
          { latin: 're', label: 're / ri', note: 'RA + kudlit above' },
          { latin: 'ro', label: 'ro / ru', note: 'RA + kudlit below' },
          { latin: 'r', label: 'r', note: 'RA + krus-kudlit — final r' },
        ],
      },
      {
        kind: 'p',
        text: 'Because the glyph is new, old and new spellings can look different. **araw** was traditionally {{=ᜀᜇᜏ᜔}}; in the modern chart it is {{=ᜀᜍᜏ᜔}}. Both tell the same story, but only the modern form shows the R explicitly.',
      },
      {
        kind: 'examples',
        items: [
          { latin: 'araw', label: 'araw', note: 'sun / day · a + ra + w' },
          { latin: 'paaralan', label: 'paaralan', note: 'school · pa + a + ra + lan' },
          { latin: 'maraming', label: 'maraming', note: 'many · ma + ra + ming' },
          { latin: 'rosas', label: 'rosas', note: 'rose · ro + sas' },
          { latin: 'karunungan', label: 'karunungan', note: 'knowledge · ka + ru + nu + ngan' },
        ],
      },
      {
        kind: 'callout',
        tone: 'note',
        title: 'Krus or pamudpod?',
        text: 'The final R can be closed with the cross-shaped krus-kudlit {{=ᜍ᜔}} or the curved pamudpod {{=ᜍ᜕}}. Both cancel the vowel. This site draws the krus in the chart and the quiz, and accepts the same reading either way.',
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'D and R are not interchangeable here',
        text: 'Older charts let one glyph stand for both D and R, but the modern chart separates them. In Play and Practice, a D answer will not be accepted for an R prompt, or the other way around. The vowels e/i and o/u still share marks.',
      },
    ],
  },
  {
    id: 'independent-vowels',
    number: 7,
    title: 'Rule 5 · Vowels on Their Own',
    tagline: 'When a syllable starts with a vowel, use an independent vowel glyph.',
    minutes: 3,
    blocks: [
      {
        kind: 'p',
        text: 'Consonant glyphs cannot stand alone without a consonant. So when a word or syllable begins with a vowel — or when a new syllable starts with a vowel after another vowel — Baybayin uses one of three **independent vowel glyphs**.',
      },
      {
        kind: 'examples',
        items: [
          { latin: 'a', label: 'a', note: 'Independent vowel a' },
          { latin: 'i', label: 'i / e', note: 'Independent vowel e / i' },
          { latin: 'u', label: 'u / o', note: 'Independent vowel o / u' },
        ],
      },
      { kind: 'heading', text: 'Vowels at the start of a syllable' },
      {
        kind: 'p',
        text: 'In **ikaw** the first syllable is "i", so it opens with {{=ᜁ}} followed by {{kaw}}. In **tao** the syllables are "ta" and "o", so the "o" uses {{=ᜂ}}: {{ta}} + {{=ᜂ}}. In **paaralan** the two a sounds at the start each get their own {{=ᜀ}}.',
      },
      {
        kind: 'examples',
        items: [
          { latin: 'ikaw', label: 'ikaw', note: 'you · i + kaw' },
          { latin: 'ulan', label: 'ulan', note: 'rain · u + lan' },
          { latin: 'apoy', label: 'apoy', note: 'fire · a + poy' },
          { latin: 'tao', label: 'tao', note: 'person · ta + o' },
          { latin: 'oo', label: 'oo', note: 'yes · o + o' },
          { latin: 'paaralan', label: 'paaralan', note: 'school · pa + a + ra + lan' },
        ],
      },
      {
        kind: 'callout',
        tone: 'note',
        title: 'A small historical detail',
        text: 'The kudlit was originally invented so that a consonant could be written without a vowel. Later writers applied the same idea to the vowel glyphs themselves, which is why some old charts show the e/i and o/u vowels as an "a" glyph with a mark above or below. The independent vowels {{=ᜁ}} and {{=ᜂ}} are the modern standard.',
      },
    ],
  },
  {
    id: 'reading',
    number: 8,
    title: 'Rule 6 · Reading Words & Sentences',
    tagline: 'Put every rule together and read Baybayin with confidence.',
    minutes: 4,
    blocks: [
      {
        kind: 'p',
        text: 'Reading Baybayin is really a matter of splitting each word into syllables. Work left to right, one glyph at a time: a consonant glyph with no mark is a "ba / ka / …" syllable, a kudlit above or below changes the vowel, and a krus-kudlit closes the syllable with a bare consonant.',
      },
      { kind: 'heading', text: 'A five-step reading routine' },
      {
        kind: 'list',
        items: [
          '**Find the spaces.** Each space separates one Tagalog word.',
          '**Group glyphs into syllables.** A consonant plus a kudlit is one syllable; a consonant plus a krus-kudlit is a final consonant.',
          '**Read the vowels loosely.** e/i share a mark and o/u share a mark. Use the word you recognise to decide which sound fits.',
          '**Treat ng as one glyph.** {{=ᜅ}} is "nga"; with a krus it is the final "ng".',
          '**Read R as R.** The modern chart gives R its own glyph: {{=ᜍ}} in {{=ᜀᜍᜏ᜔}} is the "r" in araw. D keeps its own glyph, {{=ᜇ}}.',
        ],
      },
      {
        kind: 'examples',
        items: [
          { latin: 'magandang umaga', label: 'magandang umaga', note: 'Good morning · ma-gan-dang u-ma-ga' },
          { latin: 'salamat po', label: 'salamat po', note: 'Thank you · sa-la-mat po' },
          { latin: 'Masaya ako ngayon.', label: 'Masaya ako ngayon.', note: 'I am happy today.' },
        ],
      },
      { kind: 'heading', text: 'Punctuation and spacing' },
      {
        kind: 'p',
        text: 'Modern Baybayin keeps spaces between words. Hyphenated words like **pag-ibig** keep the break between their parts: {{pag}} ends with a krus-kudlit on the g, then {{ibig}} starts fresh with an independent {{=ᜁ}}. In the quiz, punctuation is ignored — type the words and let the script do the talking.',
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'Ready to test yourself?',
        text: 'Open Practice for untimed drills with instant explanations. When you feel confident, head to the Play page and translate Baybayin against the clock — or with five lives and no timer at all.',
      },
    ],
  },
]

export const LESSON_IDS = LESSONS.map((lesson) => lesson.id)
