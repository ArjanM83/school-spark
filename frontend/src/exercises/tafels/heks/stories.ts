// The stories of the Heksenbos. A story has five chapters; every chapter
// is a piece of text, a drawing (scene) and a task of a few sums. The text
// may use {naam} (the player) and {eenhoorn} (the player's unicorn).
//
// The server stores the story key with the round ("story" in the round's
// settings), so never rename a key. A story opens when the one before it
// was played to the end. To add a story: append it here; the drawings are
// in Scenes.tsx.

import type { Player, Progress } from '../../../lib/api'

export type SceneKey =
  | 'bos' | 'vleermuizen' | 'huisje' | 'ketel' | 'heks' | 'sterren'
  | 'moeras' | 'spin' | 'flesjes' | 'roeren' | 'bezem' | 'regenboog'
  | 'sporen' | 'toren' | 'trap' | 'kooi' | 'vuur' | 'thuis'
  | 'bezemboom' | 'bezemwild' | 'onweer' | 'raven' | 'race' | 'vijver'
  | 'hoed' | 'poort' | 'feest' | 'kaarsen' | 'duel' | 'zon'
  | 'brief' | 'zweef' | 'steen' | 'boek' | 'storm' | 'vriend'

export type TaskIcon =
  | 'doorn' | 'vleermuis' | 'slot' | 'poot' | 'spreuk' | 'paddenstoel' | 'web' | 'flesje' | 'lepel'
  | 'hoef' | 'raaf' | 'trede' | 'vlam' | 'blad' | 'bezem' | 'bliksem' | 'ster' | 'hoed' | 'kom'
  | 'kaars' | 'lichtje' | 'pan' | 'boek'

export type Chapter = {
  scene: SceneKey
  title: string
  text: string[]
  task: string // what the sums do, with the number in it
  icon: TaskIcon
  sums: number
}

export type Story = {
  key: string
  title: string
  teaser: string
  chapters: Chapter[]
  ending: { scene: SceneKey; title: string; text: string[] }
}

export const STORIES: Story[] = [
  {
    key: 'sterren',
    title: 'De gestolen sterren',
    teaser: 'Heks Grimmelda heeft alle sterren uit de lucht gestolen. Haal jij ze terug?',
    chapters: [
      {
        scene: 'bos', title: 'Het donkere bos', icon: 'doorn', sums: 3, task: 'Tover 3 doornstruiken weg',
        text: [
          'Het is nacht. Maar wat is dat? Er staat geen enkele ster aan de lucht!',
          'Heks Grimmelda heeft ze allemaal gestolen. Ze zitten in een kist in haar huis, diep in het Heksenbos.',
          '{naam} en {eenhoorn} gaan de sterren terughalen. Maar het pad zit dicht met doornstruiken. Elke goede som tovert er één weg!',
        ],
      },
      {
        scene: 'vleermuizen', title: 'Gefladder in de nacht', icon: 'vleermuis', sums: 3, task: 'Jaag 3 vleermuizen weg',
        text: [
          'Het bos is donker en stil. Krak! Wat was dat?',
          'Daar komen ze: de vleermuizen van de heks! Ze fladderen om jullie heen en piepen heel hard.',
          'Laat zien dat je niet bang bent. Met elke goede som vliegt er één weg.',
        ],
      },
      {
        scene: 'huisje', title: 'Het heksenhuis', icon: 'slot', sums: 3, task: 'Open 3 toversloten',
        text: [
          'Daar staat het huis van de heks. Het is scheef en er komt groene rook uit de schoorsteen.',
          '{eenhoorn} duwt met de hoorn tegen de deur. Hij gaat niet open. Er zitten drie toversloten op!',
          'Elke goede som maakt een slot open.',
        ],
      },
      {
        scene: 'ketel', title: 'Sst, de kat slaapt', icon: 'poot', sums: 3, task: 'Sluip 3 stappen langs de kat',
        text: [
          'Piep... de deur gaat open. Binnen borrelt een grote ketel.',
          'Naast de ketel ligt Roetje, de zwarte kat van de heks. Hij slaapt. Achter hem staat de kist met de sterren!',
          'Sluip zachtjes langs de kat. Elke goede som is een stap.',
        ],
      },
      {
        scene: 'heks', title: 'Heks Grimmelda', icon: 'spreuk', sums: 4, task: 'Breek 4 spreuken van de heks',
        text: [
          '"Hihihi! Wie zit daar aan mijn sterren?"',
          'Daar is heks Grimmelda! Ze zwaait met haar toverstok. Groene vonken spatten door de kamer.',
          'Maar jouw sommen zijn sterker dan haar spreuken. Breek ze alle vier!',
        ],
      },
    ],
    ending: {
      scene: 'sterren', title: 'De sterren zijn vrij!',
      text: [
        'Pang! De laatste spreuk knalt uit elkaar. De kist springt open.',
        'Honderden sterren vliegen door de schoorsteen naar buiten. De hele lucht twinkelt weer!',
        'Grimmelda stampt op de grond. "Dit is nog niet voorbij!" roept ze. En ze vliegt weg op haar bezem.',
      ],
    },
  },
  {
    key: 'drank',
    title: 'De grijze toverdrank',
    teaser: 'Alle kleuren zijn weg! Brouw de regenboogdrank voordat de heks je vindt.',
    chapters: [
      {
        scene: 'moeras', title: 'Alles is grijs', icon: 'paddenstoel', sums: 3, task: 'Pluk 3 toverpaddenstoelen',
        text: [
          'O nee! {eenhoorn} wordt wakker en is helemaal grijs. Alle kleuren zijn weg!',
          'Grimmelda heeft een grijze toverdrank over het land gegoten. Alleen een regenboogdrank maakt het weer goed.',
          'Daarvoor heb je toverpaddenstoelen nodig. Ze groeien in het moeras. Elke goede som plukt er één.',
        ],
      },
      {
        scene: 'spin', title: 'De spin in de grot', icon: 'web', sums: 3, task: 'Verdien 3 zilveren draden',
        text: [
          'Nu nog zilveren draden van een spinnenweb. Die hangen in de oude grot.',
          'In het web zit een dikke spin met glimmende ogen. Ze kijkt je aan...',
          '"Je krijgt mijn draden," zegt de spin. "Maar alleen als je mijn sommen weet."',
        ],
      },
      {
        scene: 'flesjes', title: 'De keuken van de heks', icon: 'flesje', sums: 3, task: 'Zoek 3 flesjes met kleur',
        text: [
          'Het laatste wat je nodig hebt, staat in de keuken van de heks: flesjes met kleur.',
          'Je klimt door het raam. Overal staan potten en flesjes. Op één staat: kikkersnot. Bah!',
          'Zoek snel de drie goede flesjes, voordat de heks thuiskomt.',
        ],
      },
      {
        scene: 'roeren', title: 'Roeren maar', icon: 'lepel', sums: 3, task: 'Roer 3 keer in de ketel',
        text: [
          'Alles gaat in de ketel. Plons! De drank borrelt en sist.',
          'Nu moet je roeren met de grote lepel.',
          'Bij elke goede som krijgt de drank er een kleur bij.',
        ],
      },
      {
        scene: 'bezem', title: 'De heks komt thuis', icon: 'spreuk', sums: 4, task: 'Houd 4 spreuken tegen',
        text: [
          'Whoesj! Daar komt Grimmelda aan op haar bezem. "Blijf van mijn ketel af!" krijst ze.',
          'Ze gooit spreuken naar de drank om hem te laten mislukken.',
          'Houd ze tegen met je sommen. Nog vier, dan is de drank klaar!',
        ],
      },
    ],
    ending: {
      scene: 'regenboog', title: 'Alle kleuren zijn terug!',
      text: [
        'De drank spuit omhoog als een fontein. Rood, oranje, geel, groen, blauw en paars!',
        '{eenhoorn} heeft alle kleuren weer terug. En het hele land ook.',
        'Grimmelda krijgt een klodder roze op haar neus. "Bah, roze!" moppert ze. En weg is ze.',
      ],
    },
  },
  {
    key: 'toren',
    title: 'Pluisje in de toren',
    teaser: 'De heks heeft het kleinste eenhoorntje gevangen. Durf jij haar toren in?',
    chapters: [
      {
        scene: 'sporen', title: 'Waar is Pluisje?', icon: 'hoef', sums: 3, task: 'Volg 3 sporen',
        text: [
          'Help! Pluisje is weg. Pluisje is het kleinste eenhoorntje van de stal.',
          'Grimmelda heeft hem meegenomen naar haar toren op de Kale Berg.',
          '{naam} en {eenhoorn} gaan hem redden. Volg de sporen door het bos. Elke goede som is een spoor.',
        ],
      },
      {
        scene: 'toren', title: 'De raven op wacht', icon: 'raaf', sums: 3, task: 'Stuur 3 raven weg',
        text: [
          'Daar is de toren. Hij is zo hoog dat de top bijna de maan raakt.',
          'Op het hek zitten drie zwarte raven. Zij houden de wacht voor de heks. "Kra! Niemand mag erdoor!"',
          'Raven houden niet van sommen. Elke goede som stuurt er één weg.',
        ],
      },
      {
        scene: 'trap', title: 'De krakende trap', icon: 'trede', sums: 3, task: 'Klim 3 trappen omhoog',
        text: [
          'Binnen is een wenteltrap. Hij draait en draait omhoog.',
          'De treden kraken. Aan de muur hangen schilderijen van heksen. Hun ogen kijken je na!',
          'Durf je verder? Elke goede som brengt je een trap hoger.',
        ],
      },
      {
        scene: 'kooi', title: 'De kooi', icon: 'slot', sums: 3, task: 'Open 3 sloten van de kooi',
        text: [
          'Helemaal boven staat een kooi. Daarin zit Pluisje. Hij huilt zachtjes.',
          '"Niet bang zijn, we halen je eruit!" fluistert {naam}.',
          'Op de kooi zitten drie sloten. Elke goede som maakt er één open.',
        ],
      },
      {
        scene: 'vuur', title: 'Een muur van vuur', icon: 'vlam', sums: 4, task: 'Blus 4 vlammen',
        text: [
          'BOEM! De deur vliegt open. Grimmelda! "Dat eenhoorntje is van mij! Ik heb zijn glitters nodig!"',
          'Ze tovert een muur van vuur voor de trap. Jullie kunnen niet meer weg!',
          'Blus het vuur met je sommen. Vier goede sommen en de weg is vrij.',
        ],
      },
    ],
    ending: {
      scene: 'thuis', title: 'Pluisje is gered!',
      text: [
        'Sssss... het vuur dooft. Pluisje springt op de rug van {eenhoorn}. Rennen!',
        'Jullie roetsjen de trap af, de deur uit en het bos door. Thuis!',
        'Pluisje geeft je een natte neuskus. Heel in de verte krijst Grimmelda: "Ik krijg jullie nog wel!"',
      ],
    },
  },
  {
    key: 'bezem',
    title: 'De wilde bezem',
    teaser: 'De bezem van de heks is ontsnapt. Kun jij erop blijven zitten?',
    chapters: [
      {
        scene: 'bezemboom', title: 'Iets valt uit de lucht', icon: 'blad', sums: 3, task: 'Schud 3 keer aan de boom',
        text: [
          'Krak! Boem! Midden in de nacht valt er iets uit de lucht.',
          'Het is de bezem van Grimmelda! Hij hangt hoog in een boom en spartelt als een vis.',
          'Zonder bezem kan de heks niet vliegen. Haal hem snel naar beneden! Elke goede som schudt aan de boom.',
        ],
      },
      {
        scene: 'bezemwild', title: 'Hou je vast!', icon: 'bezem', sums: 3, task: 'Tem de bezem met 3 sommen',
        text: [
          'Plof. Daar ligt de bezem. {naam} stapt erop.',
          'Maar de bezem wil niet! Hij bokt en springt als een wild paard. Hou je vast!',
          'Elke goede som maakt hem een beetje tammer.',
        ],
      },
      {
        scene: 'onweer', title: 'Dwars door het onweer', icon: 'bliksem', sums: 3, task: 'Ontwijk 3 bliksemflitsen',
        text: [
          'Zoef! De bezem schiet de lucht in, dwars door een donkere wolk.',
          'Het dondert en het flitst. Overal om je heen knettert de bliksem!',
          'Stuur goed. Elke goede som ontwijkt een bliksemflits.',
        ],
      },
      {
        scene: 'raven', title: 'De raven komen', icon: 'raaf', sums: 3, task: 'Schud 3 raven af',
        text: [
          'Achter je klinkt gekras. Drie raven van de heks zitten je achterna.',
          '"Kra! Geef terug die bezem!" Ze pikken naar de bezemstaart.',
          'Vlieg sneller! Elke goede som schudt een raaf af.',
        ],
      },
      {
        scene: 'race', title: 'De race naar de maan', icon: 'ster', sums: 4, task: 'Win de race met 4 sommen',
        text: [
          'En daar is Grimmelda zelf. Ze vliegt op... een stofzuiger?!',
          '"Die bezem is van mij!" gilt ze. "Wie het eerst bij de maan is, mag hem houden!"',
          'Een wedstrijd! Geef gas met je sommen. Nog vier en je bent er.',
        ],
      },
    ],
    ending: {
      scene: 'vijver', title: 'Gewonnen!',
      text: [
        'Jij tikt als eerste de maan aan. Gewonnen!',
        'De stofzuiger van Grimmelda sputtert. Pruttel, pruttel... plons! Ze landt midden in de eendenvijver.',
        'De bezem maakt een blij rondje en brengt je netjes naar huis. Wat een nacht!',
      ],
    },
  },
  {
    key: 'feest',
    title: 'Het heksenfeest',
    teaser: 'Grimmelda wil dat het altijd nacht blijft. Sluip het heksenfeest binnen!',
    chapters: [
      {
        scene: 'hoed', title: 'Een heksenhoed', icon: 'hoed', sums: 3, task: 'Naai 3 stukken aan je hoed',
        text: [
          'Vannacht is het volle maan. Alle heksen van het land komen naar het grote heksenfeest.',
          'Grimmelda heeft een plan. Ze wil een spreuk doen waardoor het altijd nacht blijft. Nooit meer zon!',
          'Jij moet haar stoppen. Maar dan heb je wel een heksenhoed nodig. Elke goede som naait een stuk aan je hoed.',
        ],
      },
      {
        scene: 'poort', title: 'Het wachtwoord', icon: 'slot', sums: 3, task: 'Zeg het wachtwoord: 3 sommen',
        text: [
          'Met je hoed op lijk je net een echte heks. {eenhoorn} verstopt zich onder een zwarte deken.',
          'Bij de poort zit een dikke pad. "Kwaak. Wat is het wachtwoord?"',
          'Het wachtwoord is drie sommen. Weet jij ze?',
        ],
      },
      {
        scene: 'feest', title: 'Wormensoep', icon: 'kom', sums: 3, task: 'Eet 3 happen wormensoep',
        text: [
          'Je bent binnen! Overal dansen heksen om een groot vuur.',
          'Een heks met een wrat op haar neus geeft je een kom. "Wormensoep, lekker warm!" Gatsie.',
          'Als je niet eet, zien ze dat je geen heks bent. Elke goede som is een hap. Ogen dicht en slikken!',
        ],
      },
      {
        scene: 'kaarsen', title: 'De zwarte kaarsen', icon: 'kaars', sums: 3, task: 'Blaas 3 zwarte kaarsen uit',
        text: [
          'Dan wordt het stil. Grimmelda klimt op een steen en steekt drie zwarte kaarsen aan.',
          '"Altijd nacht, nooit meer licht..." De maan wordt donkerder en donkerder.',
          'Snel! Blaas de kaarsen uit. Elke goede som dooft er één.',
        ],
      },
      {
        scene: 'duel', title: 'Het toverduel', icon: 'spreuk', sums: 4, task: 'Win het toverduel met 4 sommen',
        text: [
          '"JIJ weer!" krijst Grimmelda. Je hoed is afgevallen!',
          'Alle heksen kijken. Grimmelda richt haar toverstok op jou. Een toverduel!',
          'Jouw sommen tegen haar spreuken. Wie wint?',
        ],
      },
    ],
    ending: {
      scene: 'zon', title: 'Daar is de zon!',
      text: [
        'Pfff... uit de toverstok van Grimmelda komt alleen nog een slap sliertje rook.',
        'De andere heksen gieren van het lachen. En daar, achter de bergen, komt de zon op.',
        'Grimmelda trekt haar hoed over haar oren en sluipt weg. Het is gewoon weer ochtend.',
      ],
    },
  },
  {
    key: 'geheim',
    title: 'Het geheim van Grimmelda',
    teaser: 'Een raaf brengt een briefje: de heks heeft hulp nodig. Is het een valstrik?',
    chapters: [
      {
        scene: 'brief', title: 'Een briefje', icon: 'lichtje', sums: 3, task: 'Volg 3 dwaallichtjes',
        text: [
          'Tik, tik, tik. Er zit een raaf voor het raam met een briefje in zijn snavel.',
          'Op het briefje staat: KOM SNEL. DE HEKS HEEFT HULP NODIG. Eronder staat een pootje van Roetje, de kat.',
          'Is dit een valstrik? {naam} en {eenhoorn} gaan toch. Volg de dwaallichtjes door het bos.',
        ],
      },
      {
        scene: 'zweef', title: 'Alles vliegt', icon: 'pan', sums: 3, task: 'Vang 3 vliegende spullen',
        text: [
          'In het heksenhuis is alles in de war. Stoelen, pannen en boeken vliegen door de kamer!',
          'Roetje zit bibberend op de kast. "Miauw! De toverstok luistert niet meer naar de heks. Hij is zelf de baas geworden!"',
          'Bukken! Vang de vliegende spullen. Elke goede som vangt er één.',
        ],
      },
      {
        scene: 'steen', title: 'Voeten van steen', icon: 'bliksem', sums: 3, task: 'Ontwijk 3 flitsen van de toverstok',
        text: [
          'In de hoek staat Grimmelda. Ze kan niet meer bewegen. Haar voeten zijn al van steen!',
          '"Help me," fluistert ze. "Het was mijn eigen stomme spreuk."',
          'De toverstok zweeft boven haar hoofd en schiet flitsen naar je. Ontwijk ze!',
        ],
      },
      {
        scene: 'boek', title: 'Het toverboek', icon: 'boek', sums: 3, task: 'Maak 3 regels leesbaar',
        text: [
          'Roetje wijst met zijn staart. "Het toverboek! Daar staat de spreuk in die alles stopt."',
          'Het boek is dik en stoffig. De letters dansen over het papier.',
          'Elke goede som maakt een regel leesbaar.',
        ],
      },
      {
        scene: 'storm', title: 'De spreuk', icon: 'spreuk', sums: 4, task: 'Zeg 4 toverwoorden',
        text: [
          'Nu de spreuk! De toverstok raast door de kamer. De steen kruipt al tot de neus van de heks!',
          'Vlug, voordat het te laat is.',
          'Elke goede som is een toverwoord. Nog vier!',
        ],
      },
    ],
    ending: {
      scene: 'vriend', title: 'Een nieuwe vriendin',
      text: [
        'Tingeling! De toverstok valt op de grond. Het is weer een gewoon stokje. De steen verdwijnt.',
        'Grimmelda wiebelt met haar tenen. Dan doet ze iets wat ze nog nooit heeft gedaan: ze lacht. "Dank je wel. Ik was zo vaak boos, omdat ik zo alleen was."',
        'Die avond bakt ze pannenkoeken met sterrenstroop. Voor {naam}, voor {eenhoorn} en voor Roetje. En de sterren? Die blijven voortaan gewoon aan de lucht.',
      ],
    },
  },
]

export const storyByKey = (key: string | undefined) => STORIES.find((s) => s.key === key)

// The number of right answers a story asks.
export const storySums = (s: Story) => s.chapters.reduce((n, c) => n + c.sums, 0)

// fill puts the player and the unicorn in a line of text.
export const fill = (text: string, naam: string, eenhoorn: string) =>
  text.replaceAll('{naam}', naam).replaceAll('{eenhoorn}', eenhoorn)

export const heksRoute = (playerId: number, story?: string) => `p/${playerId}/rekenen/tafels/spel/heks${story ? `/${story}` : ''}`

// storyOpen: may this player start story number i? The first one is always
// open, the others after the story before them; a parent may play them all.
export function storyOpen(player: Player, progress: Progress | null, i: number): boolean {
  return i === 0 || player.role === 'ouder' || !!progress?.stories?.[STORIES[i - 1].key]
}
