import { acceptedChars, normalizeAnswer, toBaybayin, countWords } from '../lib/baybayin'
import type { Mode } from '../lib/gameConfig'

export interface BankItem {
  id: string
  mode: Mode
  /** The Latin Tagalog answer as shown in results (canonical spelling). */
  latin: string
  /** Normalized answer used for grading. */
  normalized: string
  /** Baybayin script shown in the game prompt. */
  baybayin: string
  /** Number of Tagalog words in the item. */
  words: number
  /** Accepted characters per position (e/i and o/u are interchangeable; d and r are not). */
  accepted: string[]
}

function build(mode: Mode, list: readonly string[]): BankItem[] {
  return list.map((latin, index) => {
    const normalized = normalizeAnswer(latin)
    return {
      id: `${mode}-${index}`,
      mode,
      latin,
      normalized,
      baybayin: toBaybayin(latin),
      words: countWords(latin),
      accepted: acceptedChars(normalized),
    }
  })
}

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

export const BANK: Record<Mode, BankItem[]> = {
  words: build('words', RAW_WORDS),
  phrases: build('phrases', RAW_PHRASES),
  sentences: build('sentences', RAW_SENTENCES),
  paragraphs: build('paragraphs', RAW_PARAGRAPHS),
}

/** Simple, short words used by the untimed Practice mode. */
export const PRACTICE_WORDS: readonly string[] = [
  'tubig', 'bahay', 'buwan', 'isda', 'ibon', 'pusa', 'aso', 'kape', 'gatas', 'aklat',
  'lapis', 'puso', 'kamay', 'mata', 'bata', 'bituin', 'bundok', 'kambing', 'bulaklak', 'pag-ibig',
  'araw', 'kaibigan', 'paaralan', 'salamat', 'masaya', 'umaga', 'gabi', 'ilog', 'puno', 'saging',
]
