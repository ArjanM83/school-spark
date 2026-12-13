// The stories of the Elfendorp: the elves of the Kerstman in the days
// before Christmas. See heks/stories.ts for how a story is built. Who is
// who: Pip (the smallest elf), Vlok (a young reindeer with a white star),
// Grom (the ice dwarf) and Bolle (a polar bear cub). The last story brings
// them all back.
import type { Story } from '../heks/stories'

export const BOOK_ELF: Story[] = [
  {
    key: 'elf-lijstjes',
    title: 'De weggewaaide verlanglijstjes',
    teaser: 'Een sneeuwstorm blaast alle verlanglijstjes het Elfendorp uit. Vang jij ze terug?',
    chapters: [
      {
        scene: 'e_dorp', title: 'Storm in het Elfendorp', icon: 'lijstje', sums: 3, task: 'Vang 3 verlanglijstjes',
        text: [
          'Ver weg op de Noordpool ligt het Elfendorp. Hier wonen de elfjes van de Kerstman.',
          'Woesj! Een sneeuwstorm blaast de deur van het postkantoor open. Alle verlanglijstjes vliegen naar buiten!',
          '"Help!" roept elfje Pip. {naam} en {eenhoorn} rennen erachteraan. Elke goede som vangt een lijstje.',
        ],
      },
      {
        scene: 'e_dennen', title: 'Lijstjes in de bomen', icon: 'den', sums: 3, task: 'Schud 3 dennenbomen',
        text: [
          'De wind heeft de lijstjes het dennenbos in geblazen.',
          'Daar hangen ze, hoog in de takken. Pip is veel te klein om erbij te komen.',
          '{eenhoorn} duwt met de hoorn tegen een stam. Elke goede som schudt een boom leeg.',
        ],
      },
      {
        scene: 'e_uil', title: 'De sneeuwuil', icon: 'uil', sums: 3, task: 'Geef de sneeuwuil 3 goede antwoorden',
        text: [
          'Op een tak zit een grote witte sneeuwuil. Onder haar vleugel ligt een stapeltje papier.',
          '"Oehoe," zegt de uil. "Deze blaadjes zijn lekker warm. Ik houd ze."',
          '"Maar ik ben dol op sommen. Weet jij er drie? Dan mag je ze hebben."',
        ],
      },
      {
        scene: 'e_sneeuwpop', title: 'De sneeuwpop wil ruilen', icon: 'sneeuwbal', sums: 3, task: 'Rol 3 sneeuwballen',
        text: [
          'Een sneeuwpop zwaait met het laatste lijstje. Hij wil het niet zomaar geven.',
          '"Ik sta hier zo alleen," zegt de sneeuwpop. "Maak je een vriendje voor mij?"',
          'Dat kan! Voor een sneeuwpop heb je drie sneeuwballen nodig. Elke goede som rolt er één.',
        ],
      },
      {
        scene: 'e_post', title: 'Terug in het postkantoor', icon: 'lijstje', sums: 4, task: 'Sorteer 4 stapels post',
        text: [
          'Alle lijstjes zijn terug. Maar ze liggen helemaal door elkaar!',
          'De Kerstman komt binnen. "Ho ho, wat een rommel. Zo weet ik niet wie wat wil."',
          'Sorteer de post snel in de vakjes. Nog vier stapels, dan ben je klaar.',
        ],
      },
    ],
    ending: {
      scene: 'e_kerstman', title: 'Alles is terecht!',
      text: [
        'Het laatste lijstje glijdt in zijn vakje. De Kerstman leest ze allemaal voor.',
        '"Een step, een knuffelbeer, een doos met kleurpotloden... Er is er niet één kwijt!"',
        'Pip springt in de lucht. "Dank je wel, {naam}! Dank je wel, {eenhoorn}! Nu kan het kerstfeest doorgaan."',
      ],
    },
  },
  {
    key: 'elf-machine',
    title: 'Paniek in de werkplaats',
    teaser: 'De speelgoedmachine is op hol geslagen en spuugt overal knuffelberen uit!',
    chapters: [
      {
        scene: 'e_machine', title: 'Het regent beren', icon: 'beer', sums: 3, task: 'Vang 3 knuffelberen',
        text: [
          'In de werkplaats maken de elfjes al het speelgoed. Dat doet de grote speelgoedmachine.',
          'Maar vandaag gaat het mis. Ratel, ratel, PLOP! De machine spuugt knuffelberen door de hele kamer.',
          'Vang ze op voordat ze vies worden. Elke goede som vangt een beer.',
        ],
      },
      {
        scene: 'e_band', title: 'De band gaat te hard', icon: 'cadeau', sums: 3, task: 'Pak 3 cadeaus van de band',
        text: [
          'Nu draait de lopende band ook nog op topsnelheid.',
          'De cadeaus schieten voorbij. Aan het eind vallen ze zo op de grond!',
          'Pak ze van de band. Elke goede som redt een cadeau.',
        ],
      },
      {
        scene: 'e_robots', title: 'Robots op de vlucht', icon: 'sleutel', sums: 3, task: 'Vang 3 opwindrobots',
        text: [
          'Tik, tik, tik. Wat loopt daar over de vloer?',
          'De opwindrobots zijn uit hun doos geklommen. Ze marcheren naar de deur!',
          'Vang ze voordat ze buiten in de sneeuw staan. Elke goede som pakt er één.',
        ],
      },
      {
        scene: 'e_tandwielen', title: 'In de machine', icon: 'tandwiel', sums: 3, task: 'Zet 3 tandwielen vast',
        text: [
          'Pip doet een luikje open. "Kijk, daar zit het probleem!"',
          'Binnen in de machine draaien grote tandwielen. Eén tandwiel is losgeschoten en ligt op de bodem.',
          'Zet de tandwielen weer vast. Bij elke goede som klikt er één op zijn plek.',
        ],
      },
      {
        scene: 'e_hendel', title: 'De grote hendel', icon: 'hendel', sums: 4, task: 'Trek 4 keer aan de hendel',
        text: [
          'De machine sist en piept nog steeds. Alle lampjes knipperen.',
          '"De rode hendel!" roept Pip. "Die zet de machine weer op rustig. Maar hij zit muurvast."',
          'Samen lukt het wel. Trek vier keer zo hard als je kunt!',
        ],
      },
    ],
    ending: {
      scene: 'e_klaar', title: 'De machine zoemt weer',
      text: [
        'Klak! De hendel schiet omlaag. De machine zucht diep en begint zachtjes te zoemen.',
        'Een voor een rollen er keurige cadeaus uit. Met een strik erom.',
        '"Precies op tijd," zegt Pip. "Zonder jullie lag de werkplaats nu vol beren."',
      ],
    },
  },
  {
    key: 'elf-vlok',
    title: 'Vlok durft niet te vliegen',
    teaser: 'Het jongste rendier is bang voor de lucht. Help jij Vlok de eerste sprong te maken?',
    chapters: [
      {
        scene: 'e_stal', title: 'Verstopt in het hooi', icon: 'wortel', sums: 3, task: 'Lok Vlok met 3 wortels',
        text: [
          'In de stal van de rendieren is het druk. Iedereen oefent voor de kerstnacht.',
          'Alleen Vlok niet. Vlok is het jongste rendier, met een witte ster op zijn kop. Hij zit verstopt achter het hooi.',
          '"Ik durf niet te vliegen," fluistert hij. Lok hem eerst maar eens naar buiten. Elke goede som is een wortel.',
        ],
      },
      {
        scene: 'e_springen', title: 'Eerst springen', icon: 'sneeuwvlok', sums: 3, task: 'Spring over 3 sneeuwhopen',
        text: [
          '"Vliegen begint met springen," zegt {naam}. "Kijk maar naar {eenhoorn}!"',
          '{eenhoorn} springt met een boog over een sneeuwhoop. Vlok kijkt met grote ogen.',
          'Nu Vlok. Elke goede som is een sprong over een sneeuwhoop.',
        ],
      },
      {
        scene: 'e_zweven', title: 'Een klein stukje los', icon: 'wolk', sums: 3, task: 'Zweef langs 3 wolkjes',
        text: [
          'Bij de laatste sprong gebeurt er iets geks. Vlok komt niet meer neer!',
          'Hij zweeft. Een klein stukje boven de sneeuw. "Ik val niet," zegt hij verbaasd.',
          'Rustig aan, Vlok. Zweef langs drie wolkjes. Elke goede som brengt je een wolkje verder.',
        ],
      },
      {
        scene: 'e_mist', title: 'Mist', icon: 'lantaarn', sums: 3, task: 'Steek 3 lantaarns aan',
        text: [
          'Dan komt er mist opzetten. Dikke, witte mist. Vlok ziet de stal niet meer.',
          '"Ik wil naar beneden," piept hij. "Ik zie niks!"',
          'Langs het pad staan lantaarns. Steek ze aan, dan vindt Vlok de weg. Elke goede som geeft licht.',
        ],
      },
      {
        scene: 'e_vlucht', title: 'Hoog in de lucht', icon: 'ster', sums: 4, task: 'Vlieg langs 4 sterren',
        text: [
          'De mist trekt weg. Boven de wolken is de lucht vol sterren.',
          'De Kerstman spant Vlok voor de slee. "Eén proefrondje, kleintje. Ik ben erbij."',
          'Daar gaan ze! Vlieg langs vier sterren en weer terug.',
        ],
      },
    ],
    ending: {
      scene: 'e_voorop', title: 'Vlok voorop',
      text: [
        'De slee landt zacht in de sneeuw. Vlok trilt nog een beetje. Maar nu van blijdschap.',
        '"Wie zo goed vliegt, mag voorop," zegt de Kerstman. "Jouw witte ster wijst ons de weg."',
        'Vlok geeft {eenhoorn} een duwtje met zijn neus. Dat betekent: dank je wel.',
      ],
    },
  },
  {
    key: 'elf-ster',
    title: 'De ster van de kerstboom',
    teaser: 'De grote kerstboom blijft donker, want de ster van de piek is weg. Wie heeft hem?',
    chapters: [
      {
        scene: 'e_boomdonker', title: 'De boom blijft donker', icon: 'poot', sums: 3, task: 'Zoek 3 sporen in de sneeuw',
        text: [
          'Op het plein van het Elfendorp staat de grootste kerstboom van de wereld.',
          'Maar de lichtjes doen het niet. Die gaan pas aan als de gouden ster op de piek staat. En de ster is weg!',
          'In de sneeuw staan kleine voetstappen. Elke goede som vindt een spoor.',
        ],
      },
      {
        scene: 'e_sporen', title: 'Naar de IJsberg', icon: 'ijs', sums: 3, task: 'Klim over 3 ijsrotsen',
        text: [
          'De sporen lopen het dorp uit. Steeds verder, tot aan de IJsberg.',
          'Onderaan de berg is een donker gat. Een grot! Daar gaan de sporen naar binnen.',
          'Het pad ernaartoe ligt vol gladde ijsrotsen. Elke goede som helpt je er één over.',
        ],
      },
      {
        scene: 'e_ijsgrot', title: 'De ijsgrot', icon: 'ijspegel', sums: 3, task: 'Ontwijk 3 ijspegels',
        text: [
          'In de grot is het koud en stil. Drup. Drup. Aan het plafond hangen lange ijspegels.',
          'Heel in de verte gloeit iets. Een warm, geel licht.',
          'Krak! Er valt een ijspegel. Pas op! Elke goede som is een sprong opzij.',
        ],
      },
      {
        scene: 'e_grom', title: 'Grom de ijsdwerg', icon: 'raadsel', sums: 3, task: 'Los 3 raadsels van Grom op',
        text: [
          'Op een troon van ijs zit een dwerg met een baard van ijspegels. In zijn armen houdt hij de ster.',
          '"Ik ben Grom," bromt hij. "In mijn grot is het altijd donker. Deze ster is van mij."',
          '"Je krijgt hem alleen als je mijn drie raadsels weet. En dat lukt toch niemand."',
        ],
      },
      {
        scene: 'e_piek', title: 'De ster op de piek', icon: 'trede', sums: 4, task: 'Klim 4 treden van de ladder',
        text: [
          'Grom kijkt sip naar zijn lege armen. "Nu is het weer donker bij mij."',
          '"Kom dan mee," zegt {naam}. "Bij de boom is licht genoeg voor iedereen." Grom denkt na. Dan knikt hij.',
          'Terug op het plein staat de ladder klaar. Nog vier treden tot de piek!',
        ],
      },
    ],
    ending: {
      scene: 'e_boomlicht', title: 'Honderd lichtjes',
      text: [
        'De ster klikt op de piek. Floep! Alle lichtjes springen aan. Rood, geel, blauw en roze.',
        'Grom staat vooraan. Zijn baard glinstert in alle kleuren. Hij lacht voor het eerst in honderd jaar.',
        '"Kom maar elke avond kijken," zegt Pip. En dat doet Grom.',
      ],
    },
  },
  {
    key: 'elf-bolle',
    title: 'Het ijsbeertje in de voorraadkamer',
    teaser: 'Wie snurkt daar tussen de kerstkoekjes? Breng het ijsbeertje terug naar mama.',
    chapters: [
      {
        scene: 'e_voorraad', title: 'Gesnurk tussen de koekjes', icon: 'poot', sums: 3, task: 'Sluip 3 stappen dichterbij',
        text: [
          'Pip wil kerstkoekjes halen uit de voorraadkamer. Maar wat is dat voor geluid?',
          'Rrrr... pfff... Boven op de zakken ligt een wit bolletje te slapen. Een ijsbeertje! Zijn snuit zit vol kruimels.',
          'Sluip er zachtjes naartoe. Elke goede som is een stap.',
        ],
      },
      {
        scene: 'e_glijden', title: 'Bolle wil spelen', icon: 'sneeuwvlok', sums: 3, task: 'Glij 3 keer van de heuvel',
        text: [
          'Het beertje wordt wakker en gaapt. "Ik ben Bolle," zegt hij. "Ik ben mama kwijt. Maar eerst wil ik spelen!"',
          'Bolle rent naar buiten en glijdt op zijn buik de heuvel af. Joehoe!',
          'Glij maar mee. Elke goede som is een ritje naar beneden.',
        ],
      },
      {
        scene: 'e_berensporen', title: 'Grote sporen', icon: 'poot', sums: 3, task: 'Volg 3 grote sporen',
        text: [
          'Na het spelen wordt Bolle stil. "Waar is mama nou?"',
          '{eenhoorn} snuffelt aan de sneeuw. Daar! Sporen van hele grote poten. Ze lopen naar de zee.',
          'Volg de sporen. Elke goede som brengt je bij het volgende.',
        ],
      },
      {
        scene: 'e_schotsen', title: 'Over het ijs', icon: 'ijs', sums: 3, task: 'Spring over 3 ijsschotsen',
        text: [
          'De sporen houden op bij het water. Op de zee drijven ijsschotsen.',
          'Aan de overkant ligt een witte heuvel. Zou mama daar zijn?',
          'Spring van schots naar schots. Elke goede som is een sprong. Niet uitglijden!',
        ],
      },
      {
        scene: 'e_mamabeer', title: 'Mama slaapt', icon: 'roep', sums: 4, task: 'Roep 4 keer heel hard',
        text: [
          'In de witte heuvel zit een hol. En in het hol ligt een enorme ijsbeer te slapen.',
          '"Mama!" piept Bolle. Maar zijn stem is veel te zacht. Mama snurkt gewoon door.',
          'Roep maar mee. Vier keer heel hard, dan wordt ze vast wakker!',
        ],
      },
    ],
    ending: {
      scene: 'e_berenknuffel', title: 'Een berenknuffel',
      text: [
        'Mama beer doet één oog open. Dan springt ze op. "Bolle! Ik heb je overal gezocht!"',
        'Ze geeft Bolle de grootste knuffel van de hele Noordpool.',
        'Bolle zwaait {naam} en {eenhoorn} na. "Tot gauw! En bewaar een koekje voor mij!"',
      ],
    },
  },
  {
    key: 'elf-kerstnacht',
    title: 'De grote kerstnacht',
    teaser: 'Vannacht moeten alle cadeaus rond. Vlieg mee op de slee van de Kerstman!',
    chapters: [
      {
        scene: 'e_laden', title: 'De slee laden', icon: 'cadeau', sums: 3, task: 'Laad 3 zakken op de slee',
        text: [
          'Het is zover: kerstnacht! De slee staat klaar op het plein.',
          'De elfjes sjouwen met zakken vol cadeaus. "{naam} en {eenhoorn} gaan mee," zegt de Kerstman. "Ik kan wel hulp gebruiken."',
          'Eerst laden. Elke goede som tilt een zak op de slee.',
        ],
      },
      {
        scene: 'e_opstijgen', title: 'Opstijgen', icon: 'bel', sums: 3, task: 'Rinkel 3 keer met de bellen',
        text: [
          'Vlok staat voorop, met zijn witte ster. Hij durft!',
          'De Kerstman pakt de teugels. "Als de bellen rinkelen, stijgen we op."',
          'Rinkel drie keer. Elke goede som laat de bellen klinken.',
        ],
      },
      {
        scene: 'e_daken', title: 'Over de daken', icon: 'cadeau', sums: 3, task: 'Breng 3 cadeaus door de schoorsteen',
        text: [
          'De slee landt zacht op een dak. Beneden slaapt iedereen.',
          'De Kerstman kijkt op zijn lijst. "Hier wonen drie kinderen. Ssst, niet te hard lachen."',
          'Elke goede som laat een cadeau door de schoorsteen glijden.',
        ],
      },
      {
        scene: 'e_storm', title: 'Sneeuwstorm', icon: 'lichtje', sums: 3, task: 'Volg 3 lichtjes van Grom',
        text: [
          'Boven de bergen begint het te stormen. Overal sneeuw! Vlok ziet geen ster meer.',
          'Maar kijk, daar op de top. Daar staat Grom de ijsdwerg, met een lantaarn van ijs.',
          '"Hierlangs!" roept hij. Volg zijn lichtjes door de storm.',
        ],
      },
      {
        scene: 'e_laatste', title: 'Het laatste huis', icon: 'cadeau', sums: 4, task: 'Breng de laatste 4 cadeaus rond',
        text: [
          'De storm is voorbij. Maar de lucht wordt al een beetje roze. De zon komt bijna op!',
          'Er is nog één huis over, met vier cadeaus.',
          'Snel, voordat de kinderen wakker worden. Nog vier!',
        ],
      },
    ],
    ending: {
      scene: 'e_kerstfeest', title: 'Vrolijk kerstfeest!',
      text: [
        'Net op tijd. De zak is leeg en de slee vliegt terug naar het Elfendorp.',
        'In de werkplaats is het feest. Vlok is er, en Bolle het ijsbeertje, en Grom met zijn glimmende baard.',
        'Onder de boom liggen nog twee cadeaus. Op het ene staat {naam}. Op het andere staat {eenhoorn}. Vrolijk kerstfeest!',
      ],
    },
  },
]
