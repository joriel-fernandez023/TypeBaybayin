import { acceptedChars, normalizeAnswer, toBaybayin, countWords } from '../lib/baybayin'
import type { Language, Mode } from '../lib/gameConfig'

export interface BankItem {
  id: string
  language: Language
  mode: Mode
  /** The Latin answer as shown in results (canonical spelling). */
  latin: string
  /** Normalized answer used for grading. */
  normalized: string
  /** Baybayin script shown in the game prompt. */
  baybayin: string
  /** Number of words in the item. */
  words: number
  /** Accepted character per position (exact vowels; d and r are distinct). */
  accepted: string[]
}

function build(language: Language, mode: Mode, list: readonly string[]): BankItem[] {
  return list.map((latin, index) => {
    const normalized = normalizeAnswer(latin)
    return {
      id: `${language}-${mode}-${index}`,
      language,
      mode,
      latin,
      normalized,
      baybayin: toBaybayin(latin),
      words: countWords(latin),
      accepted: acceptedChars(normalized),
    }
  })
}

/* ------------------------------ Tagalog bank ------------------------------ */

export const RAW_WORDS: readonly string[] = [
  'tubig', 'bahay', 'apoy', 'dagat', 'hangin', 'lupa', 'buwan', 'bituin', 'bundok', 'bulaklak',
  'dahon', 'ibon', 'isda', 'aso', 'pusa', 'langit', 'ulan', 'kidlat', 'kulog', 'ilog',
  'puno', 'sanga', 'ugat', 'gubat', 'bukid', 'palay', 'bigas', 'manok', 'baboy', 'kambing',
  'kalabaw', 'kabayo', 'sisiw', 'daga', 'ahas', 'alon', 'buhangin', 'palengke', 'mais', 'mangga',
  'saging', 'bayabas', 'pakwan', 'gulay', 'tinapay', 'itlog', 'gatas', 'kape', 'kanin', 'ulam',
  'sabaw', 'asin', 'salamat', 'matamis', 'masarap', 'malamig', 'mainit', 'malinis', 'maganda', 'mabuti',
  'masama', 'malaki', 'maliit', 'mataas', 'mababa', 'mabilis', 'mabagal', 'mabait', 'masipag', 'masaya',
  'malungkot', 'bata', 'matanda', 'matapang', 'matalino', 'kaibigan', 'pamilya', 'magulang', 'anak', 'kapatid',
  'bayani', 'bayan', 'bayanihan', 'wika', 'salita', 'kuwento', 'tula', 'awit', 'sayaw', 'saya',
  'lungkot', 'takot', 'tapang', 'bait', 'dunong', 'karunungan', 'pag-ibig', 'pag-asa', 'kalayaan', 'kapayapaan',
  'kagandahan', 'kalusugan', 'kaunlaran', 'pagtulong', 'pagkain', 'hapunan', 'almusal', 'tanghali', 'umaga', 'hapon',
  'gabi', 'araw', 'daigdig', 'paaralan', 'aklat', 'lapis', 'papel', 'gunting', 'upuan', 'bintana',
  'pinto', 'ilaw', 'orasan', 'pera', 'bayad', 'yaman', 'hirap', 'ginhawa', 'ligaya', 'tuwa',
  'galit', 'awa', 'hiya', 'sarap', 'ganda', 'liwanag', 'dilim', 'sinag', 'usok', 'abo',
  'alikabok', 'putik', 'isip', 'puso', 'kamay', 'paa', 'mata', 'ilong', 'tenga', 'bibig',
  'buhok', 'balat', 'buto', 'dugo', 'hininga', 'lakas', 'bagyo',
]

export const RAW_PHRASES: readonly string[] = [
  'magandang umaga',
  'magandang hapon',
  'magandang gabi',
  'salamat po',
  'paalam na',
  'kumusta ka',
  'mahal kita',
  'ingat ka',
  'maligayang bati',
  'araw ng kalayaan',
  'ating bayan',
  'wikang pambansa',
  'puso ng bayan',
  'lakas ng loob',
  'hiyas ng silangan',
  'bahay kubo',
  'tubig na malamig',
  'masarap na pagkain',
  'mabuting kaibigan',
  'tapat na kaibigan',
  'sa aking puso',
  'buwan ng wika',
  'awit ng pag-ibig',
  'liwanag ng buwan',
  'bituin sa langit',
  'alon sa dagat',
  'ibon sa sanga',
  'aso at pusa',
  'bigas at ulam',
  'isda sa ilog',
  'bulaklak sa hardin',
  'guro sa paaralan',
  'bata sa palengke',
  'kape at tinapay',
  'masayang pamilya',
  'matandang puno',
  'mataas na bundok',
  'malawak na dagat',
  'maliit na bahay',
  'mabilis na kidlat',
  'isang magandang umaga',
]

export const RAW_SENTENCES: readonly string[] = [
  'Masaya ako ngayon.',
  'Kumain ka na ba?',
  'Magandang umaga po.',
  'Salamat sa tulong mo.',
  'Mahal ko ang aking pamilya.',
  'Pupunta ako sa palengke.',
  'Malamig ang tubig dito.',
  'Masarap ang lutong ulam ni nanay.',
  'Umuulan ngayon sa labas.',
  'Tumataas ang araw sa silangan.',
  'May bituin sa langit ngayong gabi.',
  'Naglalaro ang bata sa tabi ng ilog.',
  'Pupunta kami sa dagat bukas.',
  'Aalis kami nang maaga.',
  'Natutulog ang pusa sa ilalim ng mesa.',
  'Nagbabasa ako ng aklat.',
  'Sumasayaw ang ibon sa hangin.',
  'Masipag ang batang nag-aaral.',
  'Mabait ang aking guro.',
  'Malakas ang ulan kagabi.',
  'Mainit ang kape sa umaga.',
  'Matamis ang mangga at saging.',
  'Malayo ang bahay namin sa bayan.',
  'Maliwanag ang buwan ngayong gabi.',
  'Masaya ang pamilya ko.',
  'Mahalaga ang ating wika.',
  'Dapat tayong magtipid sa tubig.',
  'Tumutugtog ang musika sa bayan.',
  'Pumunta ako sa bukid kasama ng aking lolo.',
  'Huwag kalimutang magdala ng payong.',
  'Ang bayan ay mayaman sa likas na yaman.',
  'Bumili si nanay ng isda sa palengke.',
  'Nagdadala ako ng payong.',
  'Umiiyak ang sanggol.',
  'Hindi ako kumakain ng maanghang na pagkain.',
  'Pumitas ako ng bulaklak para kay nanay.',
  'Nagluto si tatay ng masarap na hapunan.',
  'May malaking puno sa tabi ng bahay namin.',
  'Masayang naglalaro ang bata sa hardin.',
]

export const RAW_PARAGRAPHS: readonly string[] = [
  'Maganda ang ating kalikasan. Sagana ito sa yamang tubig at lupa. May matataas na bundok, malilinis na ilog, at malalawak na dagat na dapat nating ingatan. Ang hanging malinis at tubig na malinaw ay biyaya sa atin. Kaya tayong lahat ay may tungkuling maging mabuti sa kalikasan.',
  'Tuwing umaga, sabay-sabay na nag-aalmusal ang aking pamilya. Si nanay ay nagluluto ng masarap na pagkain. Si tatay ay nagtatrabaho sa bukid. Pagkatapos kumain, pumapasok ako sa paaralan at nag-aaral nang mabuti. Masaya at mapayapa ang aming tahanan.',
  'Noong unang panahon, ang ating ninuno ay sumusulat gamit ang Baybayin. Ito ay isang sinaunang paraan ng pagsulat sa Pilipinas. Bawat titik ay may tunog na maaaring maging pantig. Sa pamamagitan ng kudlit sa itaas o sa ibaba, nagbabago ang tunog nito.',
  'Maagang gumising si Lolo upang magluto ng kape. Pagkatapos, pumupunta siya sa hardin upang diligan ang kanyang maliliit na halaman. Masaya siyang nag-aalaga ng bulaklak at gulay. Kapag hapon na, kasama niya ang kanyang aso sa ilalim ng puno. Doon sila nagpapahinga at nagkukuwento.',
  'Malapit na ang pista sa aming bayan. Abala ang lahat sa paghahanda ng masasarap na pagkain. May nagluluto ng suman at bibingka. May naglalagay din ng maraming bulaklak sa daan. Magkakasama ang magkakapitbahay sa paggawa at pagtulong. Ito ang diwa ng bayanihan.',
  'Malinis at maluwag ang aming paaralan. Puno ito ng matataas na puno at makukulay na bulaklak. Tuwing umaga, naglilinis ang lahat ng silid bago magsimula ang klase. Tinuturuan kami ng aming guro na bumasa at sumulat nang wasto. Mahal namin ang aming paaralan.',
]

/* ------------------------------ English bank ------------------------------ */

export const RAW_ENGLISH_WORDS: readonly string[] = [
  'cat', 'cab', 'can', 'cap', 'car', 'cow', 'cup', 'city', 'cake', 'coin',
  'camp', 'coat', 'cold', 'corn', 'crab', 'crow', 'cycle', 'music', 'pencil', 'picnic',
  'ocean', 'bicycle', 'candle', 'doctor', 'factor', 'jacket', 'jelly', 'jump', 'jungle', 'project',
  'object', 'enjoy', 'major', 'quick', 'queen', 'quiet', 'quote', 'square', 'liquid', 'quest',
  'question', 'van', 'vine', 'voice', 'village', 'visit', 'value', 'river', 'seven', 'silver',
  'travel', 'glove', 'love', 'have', 'very', 'vivid', 'valley', 'box', 'fox', 'six',
  'wax', 'mix', 'fix', 'exit', 'exam', 'next', 'text', 'extra', 'axis', 'taxi',
  'exact', 'zebra', 'zero', 'zone', 'zoo', 'puzzle', 'amaze', 'prize', 'size', 'lazy',
  'crazy', 'frozen', 'yellow', 'yarn', 'yard', 'young', 'year', 'yummy', 'yesterday', 'banana',
  'table', 'window', 'garden', 'monkey', 'happy', 'family', 'computer', 'animal', 'orange', 'umbrella',
  'elephant', 'idea', 'office', 'open', 'under', 'apple', 'egg', 'igloo', 'onion', 'avocado',
  'island', 'oil', 'oven', 'owl', 'airplane', 'hotel', 'pizza', 'panda', 'tiger', 'rabbit',
  'flower', 'forest', 'mountain', 'sunset', 'cloud', 'green', 'brown', 'black', 'white', 'purple',
  'number', 'letter', 'picture', 'treasure', 'adventure', 'keyboard', 'notebook', 'squirrel', 'penguin', 'dolphin',
  'giraffe', 'kangaroo', 'butterfly', 'dragonfly', 'firefly', 'lighthouse', 'sunflower', 'waterfall', 'volcano', 'tornado',
  'blizzard', 'breeze', 'jumping', 'walking', 'talking', 'singing', 'reading', 'writing', 'drawing', 'playing',
  'cooking', 'baking', 'running', 'swimming', 'climbing', 'dancing', 'laughing', 'smiling', 'thinking', 'dreaming',
  'exploring', 'wondering', 'whispering', 'celebrating',
]

export const RAW_ENGLISH_PHRASES: readonly string[] = [
  'good morning',
  'good afternoon',
  'good evening',
  'thank you very much',
  'you are welcome',
  'see you soon',
  'have a nice day',
  'exciting journey',
  'quiet forest',
  'brave knight',
  'beautiful garden',
  'silver moon',
  'golden sunrise',
  'fresh breeze',
  'clear blue sky',
  'warm cup of tea',
  'slice of pizza',
  'bowl of fruit',
  'glass of juice',
  'box of crayons',
  'six yellow ducks',
  'seven white swans',
  'five green frogs',
  'two lazy cats',
  'three happy dogs',
  'four little birds',
  'one red fox',
  'a quick fox jumps',
  'the lazy dog sleeps',
  'a zebra in the zoo',
  'a queen with a crown',
  'a quiet afternoon',
  'a visit to the village',
  'a journey to the west',
  'a letter from a friend',
  'a walk in the garden',
  'a cup of hot coffee',
  'a piece of chocolate cake',
  'a very cold morning',
  'a very warm welcome',
  'a colorful umbrella',
  'a wonderful adventure',
  'a curious little monkey',
  'a funny cartoon',
  'a busy city street',
  'a peaceful river bank',
  'a box of chocolate',
  'a quiz about animals',
  'a ticket to the concert',
  'a smile on your face',
]

export const RAW_ENGLISH_SENTENCES: readonly string[] = [
  'The quick brown fox jumps over the lazy dog.',
  'My cat likes to sleep on the sofa.',
  'Can you pass me the blue cup?',
  'We saw a zebra at the city zoo.',
  'The queen wore a crown made of gold.',
  'Please be quiet in the library.',
  'I would like a glass of orange juice.',
  'A friendly fox lives near the river.',
  'The jazz band plays every Friday night.',
  'My cousin gave me a shiny silver coin.',
  'She bought a purple jacket and a yellow scarf.',
  'We explored a quiet forest behind the village.',
  'The brave knight carried a heavy shield.',
  'Do you enjoy reading adventure stories?',
  'Our garden is full of colorful flowers.',
  'He fixed the broken clock with great care.',
  'The little puppy jumped into the box.',
  'Six yellow chicks followed their mother.',
  'We watched a beautiful sunset by the sea.',
  'The museum has an amazing collection of art.',
  'I packed an extra sweater for the journey.',
  'My favorite season is cozy winter.',
  'They traveled to a peaceful island by boat.',
  'The volcano erupted with a loud rumble.',
  'A curious monkey grabbed the bright umbrella.',
  'We listened to the gentle breeze through the trees.',
  'The puzzle has a thousand tiny pieces.',
  'She smiled and waved from the window.',
  'Every morning, the baker makes fresh bread.',
  'Let us celebrate with music and dancing!',
]

export const RAW_ENGLISH_PARAGRAPHS: readonly string[] = [
  'The quick fox trots across the quiet meadow. A lazy cat watches from the warm window. Six yellow bees buzz around the purple flowers. In the distance, a zebra grazes beside the clear river. It is a peaceful afternoon in the valley.',
  'My family visits a small village every summer. We stay in a cozy cabin near the forest. In the morning, we hike along the rocky trail and collect shiny stones. My cousin catches fish in the river, while I draw pictures of the mountains. Every evening, we share stories around a bright fire.',
  'The city library is my favorite place to explore. Rows of books wait quietly on wooden shelves. I can read about brave knights, distant planets, and amazing animals. My friend enjoys mysteries, while I prefer adventure stories. We always leave with a box of new books and a smile.',
  'A young inventor built a clever robot from a box of spare parts. The robot could answer questions, fix broken toys, and even play a small drum. When the inventor pressed a button, the robot began to dance around the room. Everyone laughed and clapped with joy.',
  'Winter brings cold wind and soft white snow to our town. We wear warm jackets and wrap bright scarves around our necks. The children build a funny snowman and zip down the frozen hill on wooden sleds. When the evening comes, we drink hot cocoa by the window.',
  'The zoo welcomes visitors from every corner of the world. A giant panda munches bamboo, and a playful penguin dives into cool water. Nearby, a giraffe stretches its long neck toward the leaves. The excited children point and wave at the amazing animals.',
]

export const RAW_BY_LANGUAGE: Record<Language, Record<Mode, readonly string[]>> = {
  tagalog: {
    words: RAW_WORDS,
    phrases: RAW_PHRASES,
    sentences: RAW_SENTENCES,
    paragraphs: RAW_PARAGRAPHS,
  },
  english: {
    words: RAW_ENGLISH_WORDS,
    phrases: RAW_ENGLISH_PHRASES,
    sentences: RAW_ENGLISH_SENTENCES,
    paragraphs: RAW_ENGLISH_PARAGRAPHS,
  },
}

export const BANK_BY_LANGUAGE: Record<Language, Record<Mode, BankItem[]>> = {
  tagalog: {
    words: build('tagalog', 'words', RAW_WORDS),
    phrases: build('tagalog', 'phrases', RAW_PHRASES),
    sentences: build('tagalog', 'sentences', RAW_SENTENCES),
    paragraphs: build('tagalog', 'paragraphs', RAW_PARAGRAPHS),
  },
  english: {
    words: build('english', 'words', RAW_ENGLISH_WORDS),
    phrases: build('english', 'phrases', RAW_ENGLISH_PHRASES),
    sentences: build('english', 'sentences', RAW_ENGLISH_SENTENCES),
    paragraphs: build('english', 'paragraphs', RAW_ENGLISH_PARAGRAPHS),
  },
}

/** Tagalog bank kept as the default export for simple imports. */
export const BANK: Record<Mode, BankItem[]> = BANK_BY_LANGUAGE.tagalog

/** Simple, short Tagalog words used by the untimed Practice read drill. */
export const PRACTICE_WORDS: readonly string[] = [
  'tubig', 'bahay', 'buwan', 'isda', 'ibon', 'pusa', 'aso', 'kape', 'gatas', 'aklat',
  'lapis', 'puso', 'kamay', 'mata', 'bata', 'bituin', 'bundok', 'kambing', 'bulaklak', 'pag-ibig',
  'araw', 'kaibigan', 'paaralan', 'salamat', 'masaya', 'umaga', 'gabi', 'ilog', 'puno', 'saging',
]

/** Short English words that exercise the new consonants in Practice. */
export const PRACTICE_WORDS_ENGLISH: readonly string[] = [
  'cat', 'cup', 'city', 'cake', 'coin', 'fox', 'box', 'six', 'wax', 'zebra',
  'zero', 'zoo', 'quiz', 'queen', 'quiet', 'quick', 'van', 'vine', 'voice', 'jam',
  'jar', 'jelly', 'jump', 'joy', 'yarn', 'yellow', 'yes', 'yard', 'fish', 'fan',
  'fire', 'five', 'very', 'love', 'give', 'face', 'nice', 'rice', 'mice', 'race',
  'price', 'juice', 'fuzzy', 'dizzy', 'pizza', 'vivid',
]

export const PRACTICE_WORDS_BY_LANGUAGE: Record<Language, readonly string[]> = {
  tagalog: PRACTICE_WORDS,
  english: PRACTICE_WORDS_ENGLISH,
}
