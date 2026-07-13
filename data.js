// ============================================================
//  Creative Writing Assistant — Static Data
//  Stop words (for filtering) and Thesaurus (for suggestions)
//
//  THESAURUS covers the most frequently overused words in
//  creative writing, grouped into categories:
//    1. Dialogue verbs        6. Communication verbs
//    2. Movement verbs        7. Adjectives — size/quantity
//    3. Perception verbs      8. Adjectives — emotion/mood
//    4. Mental/emotion verbs  9. Adjectives — appearance/quality
//    5. Physical-action verbs 10. Adverbs & qualifiers
//                            11. Common nouns
//
//  At page load, algorithms.js converts this object into a
//  large SORTED array (THESAURUS_ARRAY). That array is sorted
//  with MERGE-SORT (O(n log n)) and searched with BINARY-SEARCH
//  (O(log n)); LEVENSHTEIN-DISTANCE provides a fuzzy fallback.
// ============================================================


// ── Hash Set — O(1) stop-word membership test ──────────────
const STOP_WORDS = new Set([
  "a","an","the","and","but","or","nor","for","yet","so",
  "at","by","to","in","on","up","as","of","if","is","it",
  "be","do","go","he","me","my","no","us","we","am","are",
  "was","were","has","had","have","did","does","been","being",
  "i","you","she","they","them","their","our","your","its",
  "this","that","these","those","with","from","not","all",
  "can","will","just","also","then","than","when","what",
  "which","who","how","his","her","him","into","onto","upon",
  "about","after","before","during","through","between","among",
  "within","each","both","few","more","most","other","some",
  "such","could","would","should","might","shall","may","even",
  "much","many","here","there","where","now","only","still",
  "ever","never","any","every","own","same","too","very",
  "quite","rather","so","already","again","back","down","out",
  "off","over","under","around","along","away","since","until",
]);


// ── Hash Map — word → synonyms ─────────────────────────────
// ~300 curated entries. Converted to a sorted array at startup
// (via MERGE-SORT) for O(log n) BINARY-SEARCH lookups.
const THESAURUS = {

  // ══════════════════════════════════════════════════════════
  //  CATEGORY 1 — DIALOGUE VERBS
  // ══════════════════════════════════════════════════════════
  added:       ["appended","supplemented","interjected","inserted","contributed","offered","tacked on","chimed"],
  admitted:    ["confessed","acknowledged","conceded","revealed","disclosed","owned up","divulged","recognised"],
  agreed:      ["concurred","assented","consented","acquiesced","conceded","aligned","accepted","yielded"],
  announced:   ["proclaimed","declared","pronounced","broadcast","heralded","revealed","trumpeted","unveiled"],
  answered:    ["responded","replied","retorted","countered","returned","rejoined","reacted","shot back"],
  argued:      ["contended","maintained","asserted","protested","disputed","objected","debated","challenged"],
  asked:       ["enquired","questioned","queried","demanded","pressed","probed","implored","quizzed","beseeched"],
  begged:      ["pleaded","implored","entreated","beseeched","petitioned","appealed","supplicated","importuned"],
  boasted:     ["bragged","crowed","gloated","preened","swaggered","vaunted","trumpeted","showed off"],
  called:      ["cried out","beckoned","summoned","hailed","hollered","exclaimed","announced","proclaimed"],
  commanded:   ["ordered","directed","instructed","decreed","dictated","charged","mandated","demanded"],
  complained:  ["grumbled","griped","protested","lamented","bemoaned","whined","carped","objected"],
  cried:       ["wept","sobbed","wailed","whimpered","howled","lamented","bawled","blubbered","keened"],
  demanded:    ["insisted","commanded","required","pressed","ordered","exacted","dictated","compelled"],
  explained:   ["elaborated","clarified","expounded","illustrated","outlined","detailed","described","set out"],
  greeted:     ["welcomed","hailed","saluted","acknowledged","received","addressed","met","embraced"],
  groaned:     ["moaned","lamented","sighed","bemoaned","rumbled","grumbled","muttered","winced"],
  interrupted: ["interjected","cut in","broke in","intervened","interceded","jumped in","burst out"],
  laughed:     ["chuckled","cackled","giggled","snickered","guffawed","tittered","roared","sniggered","beamed"],
  lied:        ["fabricated","deceived","misled","falsified","distorted","invented","concocted","dissembled"],
  mentioned:   ["noted","remarked","observed","referenced","alluded to","cited","touched on","brought up"],
  mumbled:     ["muttered","mouthed","slurred","stammered","garbled","murmured","droned","trailed off"],
  muttered:    ["grumbled","mumbled","breathed","murmured","growled","grunted","rumbled","seethed"],
  nodded:      ["inclined his head","gestured","motioned","signalled","acknowledged","bowed","dipped his chin"],
  ordered:     ["commanded","instructed","directed","decreed","dictated","charged","mandated","demanded"],
  promised:    ["vowed","pledged","swore","guaranteed","assured","undertook","committed","gave his word"],
  refused:     ["declined","rejected","rebuffed","spurned","resisted","denied","dismissed","turned down"],
  repeated:    ["reiterated","restated","echoed","reprised","recapped","reaffirmed","hammered","parroted"],
  replied:     ["responded","answered","countered","returned","retorted","rejoined","shot back","reacted"],
  said:        ["whispered","declared","murmured","exclaimed","announced","confessed","insisted","breathed","stated","voiced","uttered","affirmed","proclaimed","articulated","maintained"],
  screamed:    ["shrieked","howled","screeched","bellowed","roared","yelled","cried out","wailed","hollered"],
  shouted:     ["bellowed","roared","thundered","barked","boomed","cried","called out","blurted","yelled"],
  sighed:      ["exhaled","breathed","lamented","murmured wistfully","groaned softly","deflated","yielded"],
  smiled:      ["beamed","grinned","smirked","simpered","lit up","brightened","curved his lips","radiated warmth"],
  stammered:   ["stuttered","faltered","spluttered","stumbled","gulped","choked out","fumbled","hesitated"],
  suggested:   ["proposed","recommended","advised","hinted","implied","put forward","offered","intimated"],
  told:        ["informed","instructed","advised","notified","revealed","disclosed","apprised","briefed","warned"],
  warned:      ["cautioned","alerted","admonished","forewarned","advised","counselled","threatened","signalled"],
  whispered:   ["breathed","murmured","hissed","mouthed","confided","sighed","rustled","spoke softly"],
  wondered:    ["mused","pondered","speculated","reflected","questioned","deliberated","contemplated","considered"],

  // ══════════════════════════════════════════════════════════
  //  CATEGORY 2 — MOVEMENT VERBS
  // ══════════════════════════════════════════════════════════
  advanced:    ["progressed","proceeded","pressed on","pushed forward","marched","surged","gained ground","forged ahead"],
  approached:  ["neared","closed in","drew near","advanced on","converged","bore down","edged toward","loomed"],
  arrived:     ["reached","landed","appeared","materialised","turned up","showed up","made it","descended"],
  began:       ["commenced","embarked","initiated","launched","stirred","roused","set forth","instigated","ignited"],
  came:        ["arrived","appeared","emerged","approached","advanced","drew near","materialised","surfaced","descended"],
  chased:      ["pursued","hunted","hounded","tracked","stalked","dogged","tailed","ran after"],
  climbed:     ["scaled","ascended","clambered","scrambled","mounted","hauled himself up","surmounted","shinned"],
  crawled:     ["crept","slithered","dragged himself","writhed","inched","edged","scrabbled","snaked"],
  crept:       ["stole","slunk","tiptoed","sneaked","edged","inched","slithered","prowled"],
  danced:      ["twirled","swayed","glided","whirled","pirouetted","waltzed","spun","flitted"],
  drove:       ["steered","navigated","piloted","careened","cruised","sped","motored","barrelled"],
  entered:     ["stepped into","crossed the threshold","passed through","infiltrated","slipped inside","breached","arrived in"],
  escaped:     ["fled","broke free","slipped away","evaded","eluded","vanished","absconded","bolted","retreated"],
  fell:        ["collapsed","tumbled","plunged","toppled","crumpled","dropped","cascaded","plummeted","lurched","sank"],
  fled:        ["escaped","bolted","sprinted away","vanished","retreated","scattered","dispersed","absconded"],
  flew:        ["soared","glided","swooped","darted","sailed","winged","hurtled","streaked"],
  floated:     ["drifted","glided","hovered","bobbed","wafted","coasted","meandered","sailed"],
  followed:    ["pursued","tracked","shadowed","trailed","stalked","chased","tailed","dogged","haunted"],
  jumped:      ["leapt","sprang","bounded","vaulted","hurtled","launched","propelled himself","catapulted","soared"],
  landed:      ["touched down","alighted","settled","dropped","descended","came to rest","grounded","perched"],
  left:        ["departed","exited","withdrew","retreated","vanished","slipped away","abandoned","forsook","escaped"],
  marched:     ["strode","tramped","paraded","filed","advanced","stomped","trooped","processed"],
  moved:       ["advanced","shifted","migrated","progressed","stirred","edged","glided","journeyed","swept","drifted"],
  passed:      ["overtook","surpassed","went by","traversed","crossed","slipped past","transited","elapsed"],
  ran:         ["sprinted","bolted","dashed","hurtled","tore","charged","raced","galloped","fled","careered"],
  returned:    ["came back","retraced","doubled back","reverted","reappeared","rebounded","circled back","resurfaced"],
  rose:        ["ascended","climbed","lifted","soared","emerged","surfaced","loomed","mounted","elevated"],
  rushed:      ["hurried","hastened","scrambled","hurtled","barrelled","tore","charged","dashed","stormed"],
  sailed:      ["cruised","glided","voyaged","coasted","drifted","navigated","skimmed","breezed"],
  slid:        ["glided","slipped","skated","coasted","slithered","skimmed","eased","swept"],
  spun:        ["whirled","twirled","rotated","pivoted","reeled","gyrated","swivelled","wheeled"],
  stepped:     ["strode","paced","trod","advanced","edged","ventured","moved","planted his foot"],
  stopped:     ["halted","froze","stiffened","ceased","paused","hesitated","checked","stood still"],
  stumbled:    ["tripped","lurched","staggered","faltered","reeled","floundered","pitched","blundered"],
  swam:        ["glided","paddled","stroked","floated","crawled","waded","surged","propelled"],
  threw:       ["hurled","flung","tossed","launched","pitched","catapulted","lobbed","cast","propelled"],
  travelled:   ["journeyed","voyaged","roamed","trekked","ventured","wandered","traversed","migrated"],
  turned:      ["spun","wheeled","pivoted","swung round","veered","twisted","rotated","whirled","glanced back"],
  walked:      ["strode","marched","sauntered","trudged","crept","wandered","strolled","ambled","shuffled","paced","prowled","slinked"],
  wandered:    ["roamed","meandered","drifted","strayed","rambled","ambled","roved","strolled"],
  went:        ["ventured","journeyed","advanced","retreated","drifted","hurried","scrambled","plunged","headed","proceeded"],

  // ══════════════════════════════════════════════════════════
  //  CATEGORY 3 — PERCEPTION VERBS
  // ══════════════════════════════════════════════════════════
  felt:        ["sensed","perceived","experienced","endured","harboured","underwent","suffered","detected","registered","discerned"],
  gazed:       ["stared","peered","gaped","contemplated","surveyed","regarded","fixated","drank in"],
  glanced:     ["peeked","glimpsed","looked briefly","darted a look","cast an eye","flicked her gaze","checked"],
  heard:       ["caught","detected","discerned","perceived","picked up","distinguished","registered","made out","listened to"],
  knew:        ["understood","recognised","realised","sensed","grasped","comprehended","discerned","appreciated","was certain"],
  listened:    ["heeded","attended","harkened","tuned in","strained to hear","eavesdropped","absorbed","hung on"],
  looked:      ["gazed","peered","glanced","scrutinised","observed","surveyed","stared","squinted","beheld","studied","fixed her eyes on","cast her gaze"],
  noticed:     ["observed","detected","registered","discerned","caught sight of","spotted","recognised","remarked","became aware of"],
  observed:    ["watched","noted","perceived","monitored","surveyed","regarded","studied","scrutinised"],
  saw:         ["witnessed","observed","glimpsed","perceived","discerned","beheld","detected","caught sight of","spotted","made out"],
  sensed:      ["felt","detected","perceived","intuited","discerned","picked up on","registered","divined"],
  smelled:     ["caught the scent of","detected","inhaled","breathed in","noticed the odour of","sensed","discerned"],
  stared:      ["gazed","gaped","glared","peered","gawked","fixated","bored into","drank in"],
  tasted:      ["savoured","sampled","detected","experienced","relished","encountered","noticed the flavour of"],
  touched:     ["brushed","grazed","stroked","traced","pressed","fingered","ran her hand along","caressed","skimmed"],
  watched:     ["observed","studied","tracked","followed","monitored","surveyed","scrutinised","regarded","kept her eyes on"],

  // ══════════════════════════════════════════════════════════
  //  CATEGORY 4 — MENTAL & EMOTION VERBS
  // ══════════════════════════════════════════════════════════
  believed:    ["trusted","held","maintained","was convinced","was certain","supposed","assumed","accepted","was persuaded"],
  considered:  ["contemplated","weighed","pondered","deliberated","mulled","reflected on","examined","assessed"],
  decided:     ["resolved","determined","concluded","settled on","chose","opted","committed","elected","decreed"],
  doubted:     ["questioned","distrusted","suspected","wavered","hesitated","mistrusted","second-guessed","disbelieved"],
  dreaded:     ["feared","shrank from","recoiled from","cringed at","agonised over","was terrified of","quailed at"],
  enjoyed:     ["relished","savoured","delighted in","revelled in","treasured","basked in","appreciated","cherished"],
  expected:    ["anticipated","awaited","foresaw","presumed","reckoned on","counted on","envisaged","predicted"],
  feared:      ["dreaded","trembled at","recoiled from","shrank from","quailed at","was terrified of","agonised over"],
  forgot:      ["lost sight of","neglected","omitted","overlooked","dismissed","blocked out","erased","let slip"],
  found:       ["discovered","uncovered","unearthed","located","stumbled upon","encountered","detected","identified"],
  got:         ["obtained","acquired","retrieved","seized","secured","received","procured","gained","earned","collected"],
  hated:       ["loathed","despised","detested","abhorred","resented","scorned","was repulsed by","reviled"],
  hoped:       ["longed","yearned","prayed","wished","anticipated","aspired","craved","expected","dreamed"],
  imagined:    ["envisaged","pictured","conjured","visualised","conceived","fantasised","projected","dreamed of"],
  liked:       ["admired","favoured","appreciated","fancied","was fond of","took to","warmed to","enjoyed"],
  loved:       ["adored","cherished","treasured","worshipped","idolised","revered","doted on","was devoted to"],
  made:        ["crafted","forged","fashioned","created","constructed","devised","sculpted","conjured","assembled","produced","wrought"],
  meant:       ["intended","implied","suggested","signified","denoted","conveyed","indicated","referred to"],
  needed:      ["required","demanded","lacked","craved","depended on","called for","hungered for","yearned for"],
  planned:     ["schemed","plotted","designed","mapped out","arranged","orchestrated","devised","charted"],
  put:         ["placed","positioned","set","rested","laid","deposited","arranged","situated","installed","fixed"],
  realised:    ["understood","grasped","recognised","discovered","dawned on","became aware","appreciated","saw clearly"],
  remembered:  ["recalled","recollected","retrieved","summoned","dredged up","revisited","reflected on","evoked"],
  seemed:      ["appeared","suggested","implied","indicated","conveyed","projected","radiated","exuded","gave the impression"],
  started:     ["commenced","initiated","launched","embarked","triggered","instigated","ignited","set in motion"],
  thought:     ["pondered","contemplated","deliberated","mused","reflected","considered","reasoned","weighed","mulled","brooded"],
  took:        ["seized","grasped","claimed","captured","snatched","commandeered","appropriated","lifted","drew","accepted"],
  tried:       ["attempted","endeavoured","strove","struggled","laboured","worked","made every effort","ventured"],
  understood:  ["grasped","comprehended","fathomed","perceived","discerned","appreciated","registered","absorbed"],
  wanted:      ["desired","craved","yearned for","longed for","needed","coveted","sought","hungered for","thirsted for"],
  wished:      ["longed","yearned","hoped","craved","desired","hankered","pined","dreamed"],
  worried:     ["fretted","agonised","stewed","brooded","despaired","fussed","obsessed","tormented himself"],

  // ══════════════════════════════════════════════════════════
  //  CATEGORY 5 — PHYSICAL-ACTION VERBS
  // ══════════════════════════════════════════════════════════
  broke:       ["shattered","fractured","splintered","cracked","smashed","ruptured","demolished","snapped"],
  brought:     ["carried","delivered","fetched","conveyed","transported","bore","hauled","produced"],
  built:       ["constructed","erected","assembled","fashioned","raised","forged","fabricated","established"],
  burned:      ["scorched","seared","charred","smouldered","blazed","incinerated","singed","kindled"],
  carried:     ["bore","hauled","lugged","transported","conveyed","shouldered","ferried","toted"],
  caught:      ["seized","snagged","snatched","captured","grasped","intercepted","trapped","ensnared"],
  closed:      ["shut","sealed","fastened","secured","latched","bolted","slammed","clasped"],
  covered:     ["concealed","cloaked","shrouded","blanketed","veiled","enveloped","masked","obscured"],
  cut:         ["sliced","severed","gashed","carved","slit","incised","cleaved","hacked"],
  dropped:     ["released","let fall","discarded","abandoned","cast down","relinquished","shed","jettisoned"],
  filled:      ["crammed","packed","stuffed","loaded","brimmed","saturated","flooded","replenished"],
  gave:        ["offered","presented","bestowed","granted","handed","proffered","donated","yielded"],
  grabbed:     ["seized","snatched","clutched","grasped","latched onto","wrenched","wrested","yanked"],
  held:        ["gripped","clutched","clasped","grasped","cradled","embraced","secured","retained"],
  hit:         ["struck","smacked","battered","pounded","slammed","walloped","clobbered","thumped"],
  kept:        ["retained","preserved","held onto","maintained","stored","hoarded","guarded","withheld"],
  killed:      ["slew","slaughtered","destroyed","annihilated","dispatched","exterminated","felled","extinguished"],
  opened:      ["unfastened","unsealed","unlatched","parted","revealed","exposed","unlocked","flung wide"],
  pulled:      ["dragged","hauled","tugged","wrenched","yanked","towed","heaved","drew"],
  pushed:      ["shoved","thrust","propelled","forced","drove","rammed","nudged","heaved"],
  discarded:   ["jettisoned","ejected","expelled","dumped","scrapped","evicted","cast out","abandoned"],
  used:        ["employed","utilised","wielded","applied","harnessed","deployed","exercised","exploited"],

  // ══════════════════════════════════════════════════════════
  //  CATEGORY 6 — COMMUNICATION & ABSTRACT VERBS
  // ══════════════════════════════════════════════════════════
  changed:     ["transformed","altered","modified","converted","shifted","adjusted","reshaped","overhauled"],
  described:   ["depicted","portrayed","characterised","detailed","illustrated","rendered","conveyed","sketched"],
  helped:      ["assisted","aided","supported","facilitated","bolstered","backed","abetted","relieved"],
  showed:      ["revealed","displayed","exhibited","demonstrated","presented","exposed","unveiled","manifested"],
  taught:      ["instructed","educated","trained","coached","tutored","enlightened","schooled","imparted"],
  worked:      ["laboured","toiled","strove","operated","functioned","grafted","exerted","slaved"],

  // ══════════════════════════════════════════════════════════
  //  CATEGORY 7 — ADJECTIVES: SIZE / QUANTITY
  // ══════════════════════════════════════════════════════════
  big:         ["vast","enormous","colossal","immense","towering","monumental","mammoth","imposing","hulking","formidable","staggering"],
  deep:        ["profound","fathomless","bottomless","cavernous","abyssal","unplumbed","yawning","immeasurable"],
  empty:       ["hollow","barren","desolate","vacant","void","bereft","stripped","gutted","forsaken","lifeless"],
  full:        ["brimming","overflowing","packed","teeming","crammed","saturated","laden","replete"],
  huge:        ["gigantic","immense","colossal","titanic","gargantuan","monumental","vast","stupendous"],
  large:       ["vast","expansive","sprawling","sweeping","immense","enormous","monumental","colossal","boundless","towering"],
  little:      ["tiny","minute","diminutive","slight","modest","scant","meagre","minuscule"],
  long:        ["extended","protracted","endless","interminable","sprawling","elongated","drawn-out","lingering"],
  short:       ["brief","fleeting","curt","abrupt","compact","truncated","clipped","momentary"],
  small:       ["tiny","petite","minute","slender","delicate","compact","slight","diminutive","minuscule","modest","negligible"],
  tall:        ["towering","lofty","soaring","elevated","statuesque","imposing","gangly","looming"],
  wide:        ["broad","expansive","sweeping","vast","spacious","yawning","cavernous","boundless"],

  // ══════════════════════════════════════════════════════════
  //  CATEGORY 8 — ADJECTIVES: EMOTION / MOOD
  // ══════════════════════════════════════════════════════════
  afraid:      ["terrified","petrified","aghast","horror-struck","paralysed with fear","trembling","unnerved","dread-filled"],
  angry:       ["furious","incensed","wrathful","seething","indignant","livid","enraged","irate","incandescent","smouldering"],
  anxious:     ["apprehensive","uneasy","fretful","on edge","agitated","tense","disquieted","fraught"],
  bored:       ["listless","apathetic","restless","jaded","weary","disengaged","indifferent","stultified"],
  brave:       ["fearless","valiant","intrepid","courageous","dauntless","gallant","undaunted","stouthearted"],
  calm:        ["serene","tranquil","composed","placid","unruffled","still","peaceful","imperturbable","collected"],
  confused:    ["bewildered","disoriented","perplexed","baffled","dumbfounded","mystified","at a loss","muddled"],
  excited:     ["exhilarated","electrified","ecstatic","animated","ebullient","feverish","elated","thrilled","galvanised"],
  glad:        ["delighted","pleased","gratified","cheered","overjoyed","thankful","content","heartened"],
  happy:       ["elated","jubilant","radiant","blissful","overjoyed","gleeful","euphoric","exultant","buoyant","enraptured"],
  jealous:     ["envious","covetous","resentful","begrudging","green-eyed","possessive","grudging","spiteful"],
  lonely:      ["isolated","forsaken","desolate","solitary","abandoned","bereft","forlorn","estranged","adrift"],
  nervous:     ["anxious","apprehensive","tense","jittery","unsettled","on edge","agitated","fraught","uneasy"],
  proud:       ["triumphant","dignified","resolute","distinguished","unbowed","imperious","majestic","exultant"],
  sad:         ["mournful","desolate","grief-stricken","melancholy","forlorn","sorrowful","despondent","wretched","bereft","anguished"],
  scared:      ["terrified","petrified","horror-stricken","trembling","paralysed","aghast","unnerved","panic-stricken"],
  shocked:     ["stunned","staggered","aghast","dumbfounded","thunderstruck","flabbergasted","reeling","dazed"],
  tired:       ["exhausted","spent","drained","weary","haggard","hollow-eyed","bone-tired","depleted","enervated"],
  upset:       ["distressed","distraught","troubled","agitated","perturbed","shaken","rattled","dismayed"],

  // ══════════════════════════════════════════════════════════
  //  CATEGORY 9 — ADJECTIVES: APPEARANCE / QUALITY / VALUE
  // ══════════════════════════════════════════════════════════
  bad:         ["dreadful","abysmal","wretched","vile","treacherous","sinister","deplorable","grievous","corrupt","contemptible"],
  beautiful:   ["breathtaking","resplendent","magnificent","ethereal","exquisite","radiant","stunning","sublime","bewitching","luminous"],
  bright:      ["dazzling","blazing","brilliant","incandescent","luminous","gleaming","radiant","blinding","searing","vivid"],
  clean:       ["spotless","immaculate","pristine","gleaming","sanitised","unsullied","polished","untainted"],
  clear:       ["transparent","crystalline","lucid","limpid","unclouded","pellucid","pure","translucent"],
  cold:        ["freezing","icy","glacial","biting","bitter","frosty","arctic","numbing","piercing","bleak"],
  dangerous:   ["perilous","treacherous","hazardous","precarious","menacing","lethal","volatile","deadly"],
  dark:        ["shadowed","obscure","murky","tenebrous","dim","dusky","gloomy","lightless","sombre","impenetrable","stygian"],
  dead:        ["lifeless","inanimate","still","cold","hollow","vacant","inert","extinguished","silent","forsaken"],
  difficult:   ["arduous","gruelling","formidable","punishing","daunting","relentless","exacting","tortuous","forbidding"],
  dirty:       ["filthy","grimy","soiled","squalid","begrimed","muddy","stained","grubby"],
  dry:         ["arid","parched","desiccated","withered","barren","scorched","dehydrated","brittle"],
  easy:        ["effortless","simple","straightforward","undemanding","painless","manageable","facile","uncomplicated"],
  evil:        ["malevolent","sinister","wicked","corrupt","villainous","treacherous","diabolical","nefarious","insidious"],
  fast:        ["swift","rapid","fleet","breakneck","blistering","lightning-quick","frenzied","meteoric","searing"],
  good:        ["exceptional","remarkable","splendid","admirable","superb","virtuous","commendable","sterling","exemplary","consummate"],
  hard:        ["formidable","arduous","gruelling","unyielding","relentless","ironclad","demanding","punishing","uncompromising"],
  heavy:       ["weighty","leaden","ponderous","cumbersome","hefty","burdensome","massive","oppressive"],
  hot:         ["scorching","blazing","sweltering","searing","torrid","stifling","blistering","furnace-like","oppressive"],
  important:   ["crucial","pivotal","vital","momentous","paramount","weighty","consequential","significant"],
  light:       ["luminous","radiant","gleaming","shimmering","pale","incandescent","glowing","lustrous","ethereal","gossamer"],
  loud:        ["deafening","thunderous","booming","blaring","raucous","resounding","ear-splitting","clamorous"],
  new:         ["fresh","novel","pioneering","unprecedented","emerging","nascent","innovative","untried","original","uncharted"],
  nice:        ["delightful","charming","enchanting","gracious","pleasant","refined","agreeable","lovely","appealing","winsome"],
  old:         ["ancient","weathered","timeworn","venerable","archaic","aged","antique","decrepit","wizened","time-ravaged"],
  poor:        ["destitute","impoverished","penniless","needy","deprived","indigent","insolvent","wretched"],
  quiet:       ["silent","hushed","muted","still","inaudible","muffled","subdued","noiseless","breathless","soundless"],
  rich:        ["wealthy","affluent","opulent","prosperous","moneyed","lavish","sumptuous","abundant"],
  rough:       ["coarse","jagged","craggy","abrasive","uneven","rugged","gnarled","harsh"],
  sharp:       ["keen","honed","razor-edged","pointed","incisive","piercing","cutting","acute"],
  silent:      ["hushed","muted","noiseless","still","breathless","soundless","wordless","voiceless","inaudible"],
  smooth:      ["sleek","glassy","polished","silken","seamless","velvety","even","frictionless"],
  soft:        ["gentle","tender","supple","plush","downy","cushioned","velvety","yielding"],
  strange:     ["peculiar","uncanny","bizarre","eerie","unsettling","otherworldly","inexplicable","unfathomable","surreal"],
  strong:      ["formidable","powerful","indomitable","invincible","unyielding","resolute","stalwart","robust","commanding"],
  terrible:    ["horrifying","dreadful","appalling","devastating","harrowing","nightmarish","catastrophic","ghastly","ruinous"],
  ugly:        ["grotesque","hideous","repulsive","haggard","monstrous","gnarled","twisted","contorted","ghastly"],
  warm:        ["balmy","gentle","tender","golden","mellow","glowing","radiant","comforting","temperate","enveloping"],
  weak:        ["frail","fragile","feeble","faltering","trembling","diminished","crumbling","hollow","powerless"],
  wet:         ["drenched","sodden","saturated","soaked","sopping","waterlogged","damp","dripping"],

  // ══════════════════════════════════════════════════════════
  //  CATEGORY 10 — ADVERBS & QUALIFIERS
  // ══════════════════════════════════════════════════════════
  almost:      ["nearly","virtually","practically","all but","well-nigh","approaching","bordering on","just short of"],
  always:      ["perpetually","invariably","eternally","unfailingly","consistently","endlessly","ceaselessly","forever"],
  carefully:   ["cautiously","painstakingly","meticulously","methodically","deliberately","with precision","vigilantly","scrupulously"],
  clearly:     ["evidently","unmistakably","plainly","manifestly","starkly","transparently","indisputably","without question"],
  finally:     ["at last","ultimately","eventually","in the end","conclusively","at length","once and for all"],
  gently:      ["tenderly","softly","delicately","lightly","carefully","lovingly","soothingly","with care"],
  harshly:     ["brutally","savagely","mercilessly","relentlessly","fiercely","without mercy","cruelly","sharply"],
  loudly:      ["deafeningly","thunderously","boisterously","uproariously","at full volume","clamorously","shrilly"],
  often:       ["frequently","repeatedly","regularly","habitually","recurrently","time and again","persistently"],
  perfectly:   ["flawlessly","immaculately","faultlessly","impeccably","without blemish","precisely","to perfection"],
  quickly:     ["swiftly","rapidly","hastily","briskly","at once","without delay","in an instant","urgently"],
  quietly:     ["silently","soundlessly","softly","inaudibly","without a word","with a whisper","in hushed tones"],
  really:      ["truly","genuinely","sincerely","thoroughly","absolutely","undeniably","profoundly","certainly","deeply"],
  simply:      ["merely","plainly","only","purely","wholly","solely","without complication","straightforwardly"],
  slightly:    ["faintly","marginally","barely","fractionally","imperceptibly","subtly","just a trace","scarcely"],
  slowly:      ["languidly","unhurriedly","leisurely","ponderously","sluggishly","at a crawl","deliberately","measured"],
  softly:      ["gently","tenderly","delicately","faintly","lightly","with a hush","barely audibly","in a murmur"],
  suddenly:    ["abruptly","in an instant","without warning","unexpectedly","all at once","sharply","in a heartbeat","out of nowhere"],
  usually:     ["typically","ordinarily","generally","customarily","habitually","as a rule","commonly","routinely"],
  very:        ["exceedingly","remarkably","profoundly","intensely","enormously","deeply","acutely","supremely","immeasurably","extraordinarily"],

  // ══════════════════════════════════════════════════════════
  //  CATEGORY 11 — COMMON NOUNS
  // ══════════════════════════════════════════════════════════
  anger:       ["fury","wrath","rage","indignation","ire","outrage","resentment","exasperation"],
  child:       ["youngster","infant","toddler","juvenile","offspring","urchin","minor","little one"],
  darkness:    ["gloom","murk","shadow","blackness","obscurity","dusk","nightfall","pitch-black"],
  fear:        ["terror","dread","panic","fright","trepidation","alarm","foreboding","horror"],
  fire:        ["blaze","inferno","conflagration","flames","wildfire","pyre","furnace","firestorm"],
  friend:      ["companion","ally","confidant","comrade","associate","cohort","intimate","partner"],
  house:       ["dwelling","residence","abode","homestead","habitation","domicile","lodging","quarters"],
  idea:        ["notion","concept","thought","conception","inspiration","brainchild","theory","premise"],
  journey:     ["voyage","expedition","trek","odyssey","pilgrimage","excursion","passage","quest"],
  glow:        ["radiance","gleam","luminescence","brilliance","shimmer","glimmer","incandescence","sheen"],
  night:       ["nightfall","darkness","dusk","evening","twilight","midnight","the small hours","nighttime"],
  noise:       ["din","clamour","racket","uproar","cacophony","commotion","clatter","tumult"],
  pain:        ["agony","anguish","torment","suffering","affliction","distress","throbbing","hurt"],
  path:        ["trail","track","route","passage","course","way","pathway","road"],
  place:       ["location","spot","site","locale","setting","venue","position","locality"],
  problem:     ["dilemma","predicament","obstacle","quandary","complication","difficulty","setback","crisis"],
  rain:        ["downpour","deluge","drizzle","shower","torrent","cloudburst","squall","precipitation"],
  road:        ["highway","lane","avenue","route","thoroughfare","boulevard","byway","causeway"],
  silence:     ["stillness","hush","quiet","calm","tranquillity","noiselessness","lull","peace"],
  sky:         ["heavens","firmament","expanse","atmosphere","horizon","canopy","azure","vault"],
  smile:       ["grin","beam","smirk","simper","leer","twinkle","curve of the lips"],
  storm:       ["tempest","gale","squall","hurricane","cyclone","maelstrom","deluge","blizzard"],
  tree:        ["oak","timber","sapling","evergreen","conifer","bough","trunk","woodland giant"],
  voice:       ["tone","utterance","murmur","timbre","inflection","resonance","cadence","intonation"],
  water:       ["torrent","current","stream","flood","tide","cascade","rapids","depths"],
  wind:        ["gale","breeze","gust","draught","zephyr","squall","current","bluster"],

};
