import { consonantGlyph } from '../lib/baybayin'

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

// Legacy Unicode forms are used only in the "traditional" column of the R table.
const LEGACY_DA = '\u1707'
const LEGACY_VOWEL_I = '\u1712'
const LEGACY_VOWEL_U = '\u1713'
const LEGACY_VIRAMA = '\u1714'
const LEGACY_PAMUDPOD = '\u1715'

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
        text: 'Baybayin is an **abugida** — a writing system in which every consonant carries a built-in vowel. The glyph {{ba}} is not just a "b": it already reads "ba". Small marks above or below a glyph change that vowel. That single idea unlocks most of the script.',
      },
      { kind: 'heading', text: 'A script with deep roots' },
      {
        kind: 'p',
        text: 'The script belongs to the Brahmic family of writing systems and is closely related to Kawi, an old script of Java. The name "Baybayin" comes from the Tagalog root "baybay", meaning to spell. In 1593 the Doctrina Christiana, one of the earliest books printed in the Philippines, was printed with both Latin and Baybayin text.',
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
        text: 'Baybayin is written from left to right, and words are separated by spaces. Older writing used a single vertical mark like a comma and a double mark like a period; modern writing can also use ordinary punctuation.',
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
    title: 'The Modern Baybayin Chart',
    tagline: 'Five distinct vowels, twenty-three consonants, and six forms for every consonant.',
    minutes: 5,
    blocks: [
      {
        kind: 'p',
        text: 'This is the Modern Baybayin chart: **five independent vowels** and **twenty-three consonants** in chart order, from Ba to Za. Each consonant row has six columns. The first five change the vowel — inherent **a**, bar above for **e**, ring above for **i**, ring below for **o**, bar below for **u** — and the last column uses the x-shaped kudlit below to cancel the vowel and leave a final consonant.',
      },
      { kind: 'chart' },
      { kind: 'heading', text: 'How to read the chart' },
      {
        kind: 'list',
        items: [
          '**Top row · independent vowels.** Five separate glyphs for {{a}} a, {{e}} e, {{i}} i, {{o}} o and {{u}} u. Each vowel has its own shape, so a syllable that begins with a vowel always uses the exact matching glyph.',
          '**Column A · inherent vowel.** Each consonant glyph already carries the vowel a: {{ba}}, {{ca}}, {{da}}, {{fa}} and so on through {{za}}.',
          '**Column E · bar above.** A horizontal bar above the consonant turns its vowel into e: {{ba}} becomes {{be}}.',
          '**Column I · ring above.** A small ring above the consonant turns its vowel into i: {{ba}} becomes {{bi}}.',
          '**Column O · ring below.** A small ring below the consonant turns its vowel into o: {{ba}} becomes {{bo}}.',
          '**Column U · bar below.** A horizontal bar below the consonant turns its vowel into u: {{ba}} becomes {{bu}}.',
          '**Column final · x-shaped kudlit below.** The x below the glyph stops the vowel: {{ba}} becomes a plain final {{b}}.',
        ],
      },
      {
        kind: 'callout',
        tone: 'note',
        title: 'Every vowel is written exactly',
        text: 'Unlike classical Baybayin, the Modern Baybayin chart does not share marks between vowels. e is a bar above and i is a ring above; o is a ring below and u is a bar below. The chart also adds new consonants — C, F, J, Ñ, Q, V, X and Z — with Ña as its own row, separate from Nga. D and R are separate too.',
      },
      {
        kind: 'examples',
        items: [
          { latin: 'be', label: 'be', note: 'ba + bar above' },
          { latin: 'bi', label: 'bi', note: 'ba + ring above' },
          { latin: 'bo', label: 'bo', note: 'ba + ring below' },
          { latin: 'bu', label: 'bu', note: 'ba + bar below' },
          { latin: 'kambing', label: 'kambing', note: 'Watch the final ng' },
          { latin: 'zebra', label: 'zebra', note: 'English spelling, letter by letter' },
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
    title: 'Rule 2 · The Four Vowel Marks',
    tagline: 'Four distinct marks: bar above for e, ring above for i, ring below for o, bar below for u.',
    minutes: 4,
    blocks: [
      {
        kind: 'p',
        text: 'A **kudlit** is a small mark added to a consonant glyph to change its vowel. Modern Baybayin uses **four different vowel marks**: a **horizontal bar above** for **e**, a **small ring above** for **i**, a **small ring below** for **o**, and a **horizontal bar below** for **u**. That gives every consonant five vowel forms — all distinct.',
      },
      {
        kind: 'examples',
        items: [
          { latin: 'be', label: 'be', note: 'ba + bar above' },
          { latin: 'bi', label: 'bi', note: 'ba + ring above' },
          { latin: 'bo', label: 'bo', note: 'ba + ring below' },
          { latin: 'bu', label: 'bu', note: 'ba + bar below' },
          { latin: 'ke', label: 'ke', note: 'ka + bar above' },
          { latin: 'ki', label: 'ki', note: 'ka + ring above' },
          { latin: 'ko', label: 'ko', note: 'ka + ring below' },
          { latin: 'ku', label: 'ku', note: 'ka + bar below' },
          { latin: 'ti', label: 'ti', note: 'ta + ring above' },
          { latin: 'te', label: 'te', note: 'ta + bar above' },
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
          { latin: 'tubig', label: 'tubig', note: 'water · tu + bi + final g' },
          { latin: 'kape', label: 'kape', note: 'coffee · ka + pe (bar above)' },
          { latin: 'puso', label: 'puso', note: 'heart · pu + so (ring below)' },
          { latin: 'bili', label: 'bili', note: 'buy · bi + li (ring above)' },
          { latin: 'buko', label: 'buko', note: 'coconut · bu + ko (bar below)' },
          { latin: 'sulat', label: 'sulat', note: 'writing · su + la + final t' },
        ],
      },
      {
        kind: 'callout',
        tone: 'warn',
        title: 'e is not i, and o is not u',
        text: 'Classical Baybayin shared one mark for e and i and another for o and u, but Modern Baybayin does not. The glyph {{be}} is different from {{bi}}, and {{bo}} is different from {{bu}}. In Play and Practice they are graded strictly: an e is never accepted for an i, and an o is never accepted for a u.',
      },
    ],
  },
  {
    id: 'krus-kudlit',
    number: 5,
    title: 'Rule 3 · Stopping the Vowel',
    tagline: 'The x-shaped kudlit below cancels the vowel and leaves a final consonant.',
    minutes: 3,
    blocks: [
      {
        kind: 'p',
        text: 'Many Tagalog syllables end in a consonant: tubig, bundok, hangin, aklat. Baybayin handles these with a **vowel-killing kudlit** — an **x-shaped mark below** the glyph in the Modern Baybayin chart. Placed below a glyph, it cancels the built-in vowel so the glyph is read as a plain consonant.',
      },
      {
        kind: 'examples',
        items: [
          { latin: 'b', label: 'b', note: 'ba + x kudlit = final b' },
          { latin: 'k', label: 'k', note: 'ka + x kudlit = final k' },
          { latin: 'n', label: 'n', note: 'na + x kudlit = final n' },
          { latin: 'ng', label: 'ng', note: 'nga + x kudlit = final ng' },
          { latin: 't', label: 't', note: 'ta + x kudlit = final t' },
          { latin: 's', label: 's', note: 'sa + x kudlit = final s' },
        ],
      },
      { kind: 'heading', text: 'Syllables that end in a consonant' },
      {
        kind: 'p',
        text: 'Write the final consonant with the x kudlit right after the syllable it closes: **tubig** is {{tu}} + {{bi}} + {{g}} (final g), and **bundok** is {{bu}} + {{n}} (final n) + {{do}} + {{k}} (final k).',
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
        title: 'X, krus or pamudpod?',
        text: 'The chart footnote says the x-shaped kudlit is interchangeable with other vowel-killer forms. The old cross-shaped krus-kudlit (U+1714) and the curved pamudpod (U+1715) do the same job, and this app still accepts both when you paste legacy Baybayin text. New Baybayin written here always uses the modern x-shaped form.',
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'Watch for "ng"',
        text: 'The letters n and g together make one sound, "ng", and one glyph: {{nga}}. Write {{nga}} as a single glyph, and a final "ng" as that glyph with the x kudlit: {{ng}}.',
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
        text: 'Classical Baybayin had no separate letter for R. Writers used the D glyph for both sounds, and readers relied on the word to tell them apart. Modern Baybayin fixes that ambiguity with a dedicated **RA** glyph. This site follows the modern chart, so **D and R are written — and graded — separately**.',
      },
      {
        kind: 'p',
        text: 'The new glyph behaves exactly like every other consonant: it carries a built-in **a**, and the same vowel marks change its vowel. Compare the traditional and modern spellings below.',
      },
      {
        kind: 'r-table',
        rows: [
          { sound: 'Ra', traditional: [LEGACY_DA], modern: [consonantGlyph('r', 'a')], how: 'Base character (inherent a sound)' },
          {
            sound: 'Re',
            traditional: [LEGACY_DA + LEGACY_VOWEL_I],
            modern: [consonantGlyph('r', 'e')],
            how: 'Bar above the character',
          },
          {
            sound: 'Ri',
            traditional: [LEGACY_DA + LEGACY_VOWEL_I],
            modern: [consonantGlyph('r', 'i')],
            how: 'Ring above the character',
          },
          {
            sound: 'Ro',
            traditional: [LEGACY_DA + LEGACY_VOWEL_U],
            modern: [consonantGlyph('r', 'o')],
            how: 'Ring below the character',
          },
          {
            sound: 'Ru',
            traditional: [LEGACY_DA + LEGACY_VOWEL_U],
            modern: [consonantGlyph('r', 'u')],
            how: 'Bar below the character',
          },
          {
            sound: 'R (consonant)',
            traditional: [LEGACY_DA + LEGACY_VIRAMA, LEGACY_DA + LEGACY_PAMUDPOD],
            modern: [consonantGlyph('r', 'final')],
            how: 'X kudlit below cancels the vowel; legacy krus or pamudpod also decode',
          },
        ],
      },
      { kind: 'heading', text: 'R with every vowel' },
      {
        kind: 'examples',
        items: [
          { latin: 'ra', label: 'ra', note: 'The base glyph — built-in a' },
          { latin: 're', label: 're', note: 'RA + bar above' },
          { latin: 'ri', label: 'ri', note: 'RA + ring above' },
          { latin: 'ro', label: 'ro', note: 'RA + ring below' },
          { latin: 'ru', label: 'ru', note: 'RA + bar below' },
          { latin: 'r', label: 'r', note: 'RA + x kudlit — final r' },
        ],
      },
      {
        kind: 'p',
        text: 'Because the glyph is new, old and new spellings can look different. **araw** was traditionally written with DA; in the modern chart it uses RA. Both tell the same story, but only the modern form shows the R explicitly.',
      },
      {
        kind: 'examples',
        items: [
          { latin: 'araw', label: 'araw', note: 'sun / day · a + ra + final w' },
          { latin: 'paaralan', label: 'paaralan', note: 'school · pa + a + ra + lan' },
          { latin: 'maraming', label: 'maraming', note: 'many · ma + ra + ming' },
          { latin: 'rosas', label: 'rosas', note: 'rose · ro + sas' },
          { latin: 'karunungan', label: 'karunungan', note: 'knowledge · ka + ru + nu + ngan' },
        ],
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'D and R are not interchangeable here',
        text: 'Older charts let one glyph stand for both D and R, but the modern chart separates them. In Play and Practice, a D answer will not be accepted for an R prompt, or the other way around. The vowels are strict too: e, i, o and u each have their own mark.',
      },
    ],
  },
  {
    id: 'independent-vowels',
    number: 7,
    title: 'Rule 5 · Vowels on Their Own',
    tagline: 'When a syllable starts with a vowel, use the matching independent vowel glyph.',
    minutes: 3,
    blocks: [
      {
        kind: 'p',
        text: 'Consonant glyphs cannot stand alone without a consonant. So when a word or syllable begins with a vowel — or when a new syllable starts with a vowel after another vowel — Baybayin uses one of **five independent vowel glyphs**: A, E, I, O and U. Each one has its own distinct shape.',
      },
      {
        kind: 'examples',
        items: [
          { latin: 'a', label: 'a', note: 'Independent vowel a' },
          { latin: 'e', label: 'e', note: 'Independent vowel e' },
          { latin: 'i', label: 'i', note: 'Independent vowel i' },
          { latin: 'o', label: 'o', note: 'Independent vowel o' },
          { latin: 'u', label: 'u', note: 'Independent vowel u' },
        ],
      },
      { kind: 'heading', text: 'Vowels at the start of a syllable' },
      {
        kind: 'p',
        text: 'In **ikaw** the first syllable is "i", so it opens with the independent vowel i followed by {{kaw}}. In **tao** the syllables are "ta" and "o", so the "o" uses the independent vowel o: {{ta}} + {{o}}. In **paaralan** the two a sounds at the start each get their own independent vowel a.',
      },
      {
        kind: 'examples',
        items: [
          { latin: 'ikaw', label: 'ikaw', note: 'you · i + kaw' },
          { latin: 'ulan', label: 'ulan', note: 'rain · u + lan' },
          { latin: 'apoy', label: 'apoy', note: 'fire · a + poy' },
          { latin: 'tao', label: 'tao', note: 'person · ta + o' },
          { latin: 'oo', label: 'oo', note: 'yes · o + o' },
          { latin: 'elepante', label: 'elepante', note: 'elephant · e + le + pan + te' },
        ],
      },
      {
        kind: 'callout',
        tone: 'note',
        title: 'Five vowels, five shapes',
        text: 'Some old charts show e or i as an "a" glyph with a mark above it. Modern Baybayin instead gives each vowel its own independent glyph, and the marks on consonants are distinct as well. That means an e at the start of a word is written with the e glyph, not with a or i.',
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
        text: 'Reading Baybayin is really a matter of splitting each word into syllables. Work left to right, one glyph at a time: a consonant glyph with no mark is a "ba / ca / …" syllable, a mark above or below changes the vowel exactly, and the x-shaped kudlit closes the syllable with a bare consonant.',
      },
      { kind: 'heading', text: 'A five-step reading routine' },
      {
        kind: 'list',
        items: [
          '**Find the spaces.** Each space separates one word.',
          '**Group glyphs into syllables.** A consonant plus a vowel mark is one syllable; a consonant plus the x kudlit is a final consonant.',
          '**Read every vowel exactly.** Bar above is e, ring above is i, ring below is o, and bar below is u. None of them are interchangeable.',
          '**Treat ng as one glyph.** {{nga}} is "nga"; with the x kudlit it is the final "ng". Ña is a separate row of its own.',
          '**Read R as R and D as D.** The modern chart gives R its own glyph: {{ra}} in {{araw}}. D keeps its own glyph, {{da}}.',
        ],
      },
      {
        kind: 'examples',
        items: [
          { latin: 'magandang umaga', label: 'magandang umaga', note: 'Good morning · ma-ga-n-dang u-ma-ga' },
          { latin: 'salamat po', label: 'salamat po', note: 'Thank you · sa-la-mat po' },
          { latin: 'Masaya ako ngayon.', label: 'Masaya ako ngayon.', note: 'I am happy today.' },
        ],
      },
      { kind: 'heading', text: 'Punctuation and spacing' },
      {
        kind: 'p',
        text: 'Modern Baybayin keeps spaces between words. Hyphenated words like **pag-ibig** keep the break between their parts: the first part ends with an x kudlit on the g, then the second part starts fresh with an independent vowel i. In the quiz, punctuation is ignored — type the words and let the script do the talking.',
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'Ready to test yourself?',
        text: 'Open Practice for untimed drills with instant explanations. When you feel confident, head to the Play page and translate Baybayin against the clock — or with five lives and no timer at all. You can choose Tagalog or English vocabulary in both.',
      },
    ],
  },
  {
    id: 'new-letters-english',
    number: 9,
    title: 'Rule 7 · New Letters & English Words',
    tagline: 'Write the new consonants and spell English words with the same abugida rules.',
    minutes: 4,
    blocks: [
      {
        kind: 'p',
        text: 'Modern Baybayin completes the alphabet with letters that older charts did not have: **C, F, J, Ñ, Q, V, X and Z**. Together with the other fifteen consonants, that makes 23 consonant rows — from Ba to Za — and every one of them follows the same six-form pattern you already know.',
      },
      { kind: 'heading', text: 'The new consonants' },
      {
        kind: 'list',
        items: [
          '**C and K are separate.** {{ca}} is its own glyph, distinct from {{ka}}, so both spellings are written and read exactly.',
          '**F and V are separate.** {{fa}} and {{va}} each have their own row, alongside {{pa}} and {{ba}}.',
          '**J and Y are separate.** {{ja}} and {{ya}} have different shapes and different rows.',
          '**Q is its own letter.** {{qa}} carries the q sound; in English words like "queen" the qu pair is written {{qu}} followed by the rest of the word.',
          '**X and Z are separate.** {{xa}} and {{za}} are the last two rows of the chart; X is not written as K + S.',
          '**Ña is separate from Nga.** {{ña}} has its own row between Na and Nga; {{nga}} keeps its own glyph.',
        ],
      },
      {
        kind: 'examples',
        items: [
          { latin: 'ca', label: 'ca', note: 'new consonant C' },
          { latin: 'fe', label: 'fe', note: 'new consonant F' },
          { latin: 'ji', label: 'ji', note: 'new consonant J' },
          { latin: 'ño', label: 'ño', note: 'new consonant Ñ' },
          { latin: 'qu', label: 'qu', note: 'new consonant Q' },
          { latin: 'va', label: 'va', note: 'new consonant V' },
          { latin: 'xi', label: 'xi', note: 'new consonant X' },
          { latin: 'za', label: 'za', note: 'new consonant Z' },
        ],
      },
      { kind: 'heading', text: 'English words, letter by letter' },
      {
        kind: 'p',
        text: 'English is written with the same abugida rules. Spell the word from left to right: a consonant and the vowel after it share one syllable glyph; vowels on their own use an independent vowel glyph; and any consonant left without a vowel — a final letter or part of a cluster — takes the x-shaped kudlit. The letters stay in order, so reading the Baybayin back gives the same English spelling.',
      },
      {
        kind: 'p',
        text: '**cat** is {{ca}} + {{t}} (final t). **fox** is {{fo}} + {{x}} (final x). **zebra** is {{ze}} + {{b}} (final b) + {{ra}}. **quick** is {{qu}} + {{i}} + {{c}} (final c) + {{k}} (final k).',
      },
      {
        kind: 'examples',
        items: [
          { latin: 'cat', label: 'cat', note: 'ca + final t' },
          { latin: 'fox', label: 'fox', note: 'fo + final x' },
          { latin: 'zebra', label: 'zebra', note: 'ze + final b + ra' },
          { latin: 'quick', label: 'quick', note: 'qu + i + final c + final k' },
          { latin: 'queen', label: 'queen', note: 'qu + e + e + final n' },
          { latin: 'juice', label: 'juice', note: 'ju + i + ce' },
          { latin: 'yellow', label: 'yellow', note: 'ye + final l + lo + final w' },
          { latin: 'puzzle', label: 'puzzle', note: 'pu + final z + final z + le' },
          { latin: 'mountain', label: 'mountain', note: 'mo + u + final n + ta + i + final n' },
        ],
      },
      { kind: 'heading', text: 'English in Play and Practice' },
      {
        kind: 'p',
        text: 'On the Play page, choose **English** under Play Mode; on the Practice page, switch the vocabulary to English. Both use the same four formats — per words, per phrases, per sentences and per paragraphs — and the same strict grading. Practice\'s Recognize and Write drills always cover the full 143-glyph chart, while Read drills use the chosen language.',
      },
      {
        kind: 'p',
        text: 'English records are saved in a separate book from Tagalog records. Existing records count as Tagalog, and the Records page has a Tagalog / English switch; clearing records clears both books.',
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'Try the translator sandbox',
        text: 'The Practice translator sandbox has no language switch — type either Tagalog or English and it encodes both. Paste Modern Baybayin or legacy Unicode Baybayin back in and it will show the reading in Latin letters.',
      },
    ],
  },
]

export const LESSON_IDS = LESSONS.map((lesson) => lesson.id)
