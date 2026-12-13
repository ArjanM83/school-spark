// The stories of the Eenhoornvallei: the valley where the unicorns live,
// with the animals of the wood. See heks/stories.ts for how a story is
// built. Who is who: Stip (a foal), koningin Goudhoorn, Roest (a fox cub),
// Sproet (a little dragon) and Brom (a thundercloud). The last story
// brings them back.
import type { Story } from '../heks/stories'

export const BOOK_EENHOORN: Story[] = [
  {
    key: 'eh-regenboog',
    title: 'De gebroken regenboog',
    teaser: 'De regenboog boven de vallei is in stukken gevallen. Zoek jij de kleuren terug?',
    chapters: [
      {
        scene: 'u_vallei', title: 'Krak, zegt de regenboog', icon: 'boogje', sums: 3, task: 'Zoek 3 glinsters in het gras',
        text: [
          'Achter de bergen ligt de Eenhoornvallei. Daar staat altijd een regenboog. Altijd!',
          'Maar vandaag klinkt er een harde krak. De regenboog breekt. De stukken vallen overal neer.',
          'Zonder regenboog kunnen de eenhoorns niet toveren. {naam} en {eenhoorn} gaan zoeken. Elke goede som vindt een glinster.',
        ],
      },
      {
        scene: 'u_klaprozen', title: 'Rood bij de klaprozen', icon: 'bloem', sums: 3, task: 'Pluk 3 klaprozen voor de konijntjes',
        text: [
          'In het veld vol klaprozen ligt het rode stuk. Twee konijntjes zitten ernaast.',
          '"Wat een mooi glijbaantje," zeggen ze. "Mogen wij het houden?"',
          '"Het is van de regenboog," zegt {naam}. "Maar jullie krijgen er iets voor terug." Elke goede som plukt een klaproos.',
        ],
      },
      {
        scene: 'u_beek', title: 'Blauw in de beek', icon: 'steen', sums: 3, task: 'Spring over 3 stenen',
        text: [
          'Het blauwe stuk is in de beek gevallen. Je ziet het glimmen onder het water.',
          'Een kikker zit op een steen. "Kwaak! Je moet naar de overkant. Daar is het ondiep."',
          'Spring van steen naar steen. Elke goede som is een sprong.',
        ],
      },
      {
        scene: 'u_berg', title: 'Paars op de berg', icon: 'wolk', sums: 3, task: 'Klim langs 3 wolken omhoog',
        text: [
          'Het paarse stuk is het hoogst gevlogen. Het ligt boven op een wolk, bij de top van de berg.',
          '{eenhoorn} zet een hoef op het steile pad. Het is hoog. Niet naar beneden kijken!',
          'Klim langs de wolken omhoog. Elke goede som brengt je een wolk verder.',
        ],
      },
      {
        scene: 'u_lijmen', title: 'Glitterlijm', icon: 'boogje', sums: 4, task: 'Plak 4 stukken vast',
        text: [
          'Alle stukken liggen bij elkaar. Maar hoe krijg je een regenboog weer heel?',
          '"Met glitterlijm," zegt {eenhoorn}. Uit de hoorn komt een straal van licht.',
          'Jouw sommen maken de lijm sterk. Nog vier stukken vastplakken!',
        ],
      },
    ],
    ending: {
      scene: 'u_regenboog', title: 'Zes kleuren, heel en al',
      text: [
        'Het laatste stuk klikt op zijn plek. De regenboog staat er weer. Rood, oranje, geel, groen, blauw en paars.',
        'De konijntjes dansen eronder. De vlinders vliegen er dwars doorheen.',
        '"Hij is nog mooier dan eerst," zeggen de eenhoorns. Dat komt door de glitterlijm.',
      ],
    },
  },
  {
    key: 'eh-stip',
    title: 'Stip wil ook glinsteren',
    teaser: 'De hoorn van veulentje Stip glinstert niet. Alleen de maanbloem kan helpen.',
    chapters: [
      {
        scene: 'u_stip', title: 'Een doffe hoorn', icon: 'hart', sums: 3, task: 'Troost Stip 3 keer',
        text: [
          'Alle eenhoorns in de vallei hebben een hoorn die glinstert. Alleen die van Stip niet.',
          'Stip is een klein veulentje. Zijn hoorn is grijs en dof. "Ik ben geen echte eenhoorn," snikt hij.',
          '"Wel waar," zegt {naam}. "We gaan je helpen." Maar eerst troosten. Elke goede som is een aai.',
        ],
      },
      {
        scene: 'u_uil', title: 'De wijze uil', icon: 'uil', sums: 3, task: 'Beantwoord 3 vragen van de uil',
        text: [
          'In de oude eik woont een uil met een brilletje. Zij weet alles.',
          '"Een doffe hoorn? Daar helpt maar één ding tegen: de maanbloem. Die bloeit vannacht, op het eiland in het Maanmeer."',
          '"Maar eerst wil ik weten of jullie slim genoeg zijn." Ze stelt drie vragen.',
        ],
      },
      {
        scene: 'u_vuurvliegjes', title: 'Lichtjes in het donker', icon: 'lichtje', sums: 3, task: 'Volg 3 vuurvliegjes',
        text: [
          'Het wordt donker. Het pad naar het Maanmeer gaat dwars door het bos.',
          'Stip kruipt dicht tegen {eenhoorn} aan. "Ik zie niks meer," fluistert hij.',
          'Daar! Kleine gele lichtjes. De vuurvliegjes wijzen de weg. Elke goede som volgt er één.',
        ],
      },
      {
        scene: 'u_maanmeer', title: 'Het Maanmeer', icon: 'steen', sums: 3, task: 'Stap over 3 stenen',
        text: [
          'Het bos gaat open. Daar ligt het Maanmeer, glad als een spiegel.',
          'In het midden is een eilandje. Er staat een bloem op, maar de knop zit nog dicht.',
          'Over de stenen kun je erheen. Elke goede som is een stap. Voorzichtig, ze zijn glad!',
        ],
      },
      {
        scene: 'u_maanbloem', title: 'De maanbloem', icon: 'maanbloem', sums: 4, task: 'Laat 4 blaadjes opengaan',
        text: [
          'De maan komt boven de bomen uit. Een straal van licht valt precies op de knop.',
          'Langzaam gaat hij open. Maar hij heeft hulp nodig, want de nacht is kort.',
          'Elke goede som vouwt een blaadje open. Nog vier!',
        ],
      },
    ],
    ending: {
      scene: 'u_glinster', title: 'Stip glinstert',
      text: [
        'Stip raakt de bloem aan met het puntje van zijn hoorn. Tingeling!',
        'Van onder tot boven begint de hoorn te stralen. Zilver, blauw en wit. Feller dan alle sterren.',
        '"Ik glinster!" juicht Stip. De uil knipoogt. "Dat zat er altijd al in, kleintje."',
      ],
    },
  },
  {
    key: 'eh-wolkenkasteel',
    title: 'Het feest in het wolkenkasteel',
    teaser: 'Een vlinder brengt een uitnodiging voor het bal. Maar wie staat daar voor de poort?',
    chapters: [
      {
        scene: 'u_vlinder', title: 'Post van een vlinder', icon: 'vlinder', sums: 3, task: 'Vang 3 vlinders',
        text: [
          'Er fladdert een grote roze vlinder door de vallei. Hij draagt een brief.',
          '"Voor {naam} en {eenhoorn}," staat erop. "Kom vanavond naar het bal in het wolkenkasteel!"',
          'Maar de vlinder is zo blij dat hij niet stil wil zitten. Zijn vriendjes ook niet. Elke goede som vangt er één.',
        ],
      },
      {
        scene: 'u_trap', title: 'De regenboogtrap', icon: 'boogje', sums: 3, task: 'Klim 3 kleuren omhoog',
        text: [
          'Het wolkenkasteel zweeft hoog boven de vallei. Daar wonen de eenhoorns met vleugels.',
          'Wie geen vleugels heeft, neemt de regenboogtrap. Elke tree heeft een andere kleur.',
          'Elke goede som brengt je een kleur hoger.',
        ],
      },
      {
        scene: 'u_wolken', title: 'Wolkenspringen', icon: 'wolk', sums: 3, task: 'Spring over 3 wolken',
        text: [
          'De trap houdt op. Het laatste stuk moet je springen, van wolk naar wolk.',
          'Een eenhoorn met vleugels doet het voor. "Wolken zijn zacht. Net een trampoline!"',
          'Boing! Elke goede som is een sprong.',
        ],
      },
      {
        scene: 'u_donder', title: 'Brom voor de poort', icon: 'bliksem', sums: 3, task: 'Maak de donderwolk 3 keer aan het lachen',
        text: [
          'Voor de poort hangt een dikke grijze donderwolk. Hij kijkt heel boos.',
          '"Ik ben Brom. Niemand heeft mij gevraagd voor het bal. Dus niemand komt erin!" Er knettert een bliksem.',
          'Arme Brom. Een boze wolk moet je aan het lachen maken. Elke goede som is een grapje.',
        ],
      },
      {
        scene: 'u_bal', title: 'Het bal', icon: 'noot', sums: 4, task: 'Dans 4 dansen',
        text: [
          'Brom schatert het uit. Van het lachen wordt hij helemaal wit. "Kom maar binnen. Mag ik ook mee?" Natuurlijk!',
          'In de balzaal klinkt muziek. De eenhoorns met vleugels zweven over de vloer.',
          'Dans mee. Elke goede som is een dans.',
        ],
      },
    ],
    ending: {
      scene: 'u_kasteelfeest', title: 'Vuurwerk boven de wolken',
      text: [
        'Om middernacht gaat iedereen naar buiten. Boven het kasteel knalt vuurwerk in alle kleuren.',
        'Brom zweeft bovenaan. Hij maakt geen bliksem meer, alleen nog maar zachte witte vlokjes.',
        '"Dit was het mooiste bal ooit," zegt {naam}. {eenhoorn} hinnikt. Dat betekent ja.',
      ],
    },
  },
  {
    key: 'eh-vosje',
    title: 'Het verdwaalde vosje',
    teaser: 'In het hoge gras huilt een klein vosje. De dieren van het bos helpen je de weg te vinden.',
    chapters: [
      {
        scene: 'u_vosje', title: 'Gesnik in het gras', icon: 'druppel', sums: 3, task: 'Droog 3 tranen',
        text: [
          'Snif. Snif. Wie huilt daar in het hoge gras?',
          'Het is een klein vosje. "Ik ben Roest," snikt hij. "Ik liep achter een vlinder aan. En nu weet ik de weg naar huis niet meer."',
          '{eenhoorn} geeft hem een zacht duwtje. Niet huilen, Roest. Elke goede som droogt een traan.',
        ],
      },
      {
        scene: 'u_egel', title: 'De egel weet een stukje', icon: 'paddenstoel', sums: 3, task: 'Spring over 3 paddenstoelen',
        text: [
          'Bij de paddenstoelen scharrelt een egel. "Een vossenhol? Dat is voorbij de grote eik."',
          '"Volg het paddenstoelenpad maar. Ik ga niet mee, ik ben veel te langzaam."',
          'Hup, eroverheen. Elke goede som is een sprong over een paddenstoel.',
        ],
      },
      {
        scene: 'u_eekhoorn', title: 'De eekhoorn in de eik', icon: 'eikel', sums: 3, task: 'Raap 3 eikels',
        text: [
          'Daar is de grote eik. Boven op een tak zit een eekhoorn te mopperen.',
          '"Al mijn eikels zijn gevallen! Raap ze op, dan vertel ik hoe je verder moet."',
          'Elke goede som raapt een eikel.',
        ],
      },
      {
        scene: 'u_hert', title: 'Over de rivier', icon: 'steen', sums: 3, task: 'Steek over op 3 stenen',
        text: [
          '"Over de rivier en dan rechtdoor," zei de eekhoorn. Maar de rivier is breed.',
          'Aan de overkant staat een hertje. "Hier liggen stenen onder water. Ik wijs ze aan!"',
          'Steek over. Elke goede som is een steen.',
        ],
      },
      {
        scene: 'u_donkerbos', title: 'Het donkere stuk', icon: 'lichtje', sums: 4, task: 'Steek 4 lichtjes aan',
        text: [
          'Het laatste stuk is donker. De bomen staan dicht op elkaar. Roest rilt.',
          '"Oehoe," klinkt het boven jullie. Een uil! "De vuurvliegjes slapen. Maak ze maar wakker."',
          'Elke goede som steekt een lichtje aan. Bij vier zie je het hele pad.',
        ],
      },
    ],
    ending: {
      scene: 'u_vossenhol', title: 'Thuis',
      text: [
        'Achter de laatste boom is een heuvel met een gat erin. Er komt een grote vos uit gerend.',
        '"Roest! Daar ben je!" Mama vos likt hem over zijn hele snuit.',
        'Roest zwaait met zijn staart naar {naam} en {eenhoorn}. "Kom morgen spelen! Ik weet de weg nu."',
      ],
    },
  },
  {
    key: 'eh-waterval',
    title: 'De slapende waterval',
    teaser: 'De waterval staat droog en de bloemen hangen slap. Wat is er aan de hand in de kristallen grot?',
    chapters: [
      {
        scene: 'u_droog', title: 'Geen druppel meer', icon: 'druppel', sums: 3, task: 'Geef 3 bloemen water',
        text: [
          'Elke ochtend drinken de eenhoorns bij de waterval. Maar vandaag is hij droog. Helemaal droog!',
          'De bloemen laten hun kopjes hangen. De poel is een kuil met zand.',
          '{naam} heeft nog een beetje water in een emmer. Elke goede som geeft een bloem te drinken.',
        ],
      },
      {
        scene: 'u_grot', title: 'De kristallen grot', icon: 'kristal', sums: 3, task: 'Tik 3 kristallen aan',
        text: [
          'Het water komt uit de berg. Achter de waterval zit een grot. Daar moet je zijn.',
          'Binnen is het donker. Maar aan de wanden groeien kristallen. Paars, blauw en roze.',
          'Tik ze aan, dan geven ze licht. Elke goede som laat er één stralen.',
        ],
      },
      {
        scene: 'u_vleermuisjes', title: 'Vleermuisjes', icon: 'vleermuis', sums: 3, task: 'Volg 3 vleermuisjes',
        text: [
          'De grot splitst zich in drie gangen. Welke moet je hebben?',
          'Aan het plafond hangen vleermuisjes. Kleine paarse, met grote ogen. "Piep! Wij weten waar het water is!"',
          'Ze vliegen voor je uit. Elke goede som volgt er één.',
        ],
      },
      {
        scene: 'u_draakje', title: 'Wie ligt daar?', icon: 'draak', sums: 3, task: 'Kietel het draakje 3 keer',
        text: [
          'Helemaal achterin is de bron. En midden op de bron ligt iets oranjes te slapen.',
          'Een draakje! Hij ligt precies op het gat waar het water uit moet komen. En hij snurkt.',
          'Roepen helpt niet. Kietelen wel! Elke goede som is een kietel.',
        ],
      },
      {
        scene: 'u_stenen', title: 'Stenen rollen', icon: 'steen', sums: 4, task: 'Rol 4 stenen weg',
        text: [
          'Het draakje wordt giechelend wakker. "Ik ben Sproet. Het was hier zo lekker warm. Is dat de bron? Oeps!"',
          'Sproet springt opzij. Maar het water komt nog niet. Er liggen stenen voor de gang naar buiten.',
          '{eenhoorn} duwt en Sproet helpt mee. Nog vier stenen!',
        ],
      },
    ],
    ending: {
      scene: 'u_waterval', title: 'Het water is terug',
      text: [
        'De laatste steen rolt weg. Woesj! Het water schiet de gang door en stort van de rots.',
        'De poel loopt vol. De bloemen gaan rechtop staan. In de druppels hangt een kleine regenboog.',
        'Sproet spettert in het water. "Hier slaap ik voortaan naast," belooft hij. "Niet erop."',
      ],
    },
  },
  {
    key: 'eh-sterren',
    title: 'De nacht van de vallende sterren',
    teaser: 'Eén keer per jaar vallen de wenssterren. Alle vrienden van de vallei gaan mee de berg op.',
    chapters: [
      {
        scene: 'u_koningin', title: 'Koningin Goudhoorn', icon: 'hoorn', sums: 3, task: 'Poets 3 hoorns',
        text: [
          'Op de heuvel staat koningin Goudhoorn. Ze heeft gouden manen, grote vleugels en een kroontje.',
          '"Vannacht vallen de wenssterren," zegt ze. "Wie er één vangt, mag een wens doen. We gaan samen de berg op."',
          'Voor zo\'n nacht moet je er netjes uitzien. Elke goede som poetst een hoorn.',
        ],
      },
      {
        scene: 'u_optocht', title: 'De optocht', icon: 'hoef', sums: 3, task: 'Loop 3 bochten de berg op',
        text: [
          'Wat een optocht! Stip loopt voorop, met zijn glinsterende hoorn als lampje.',
          'Daarachter komen Sproet het draakje, Roest het vosje en een konijntje dat stiekem is meegegaan.',
          'Het pad slingert omhoog. Elke goede som is een bocht.',
        ],
      },
      {
        scene: 'u_vallend', title: 'Daar gaan ze!', icon: 'ster', sums: 3, task: 'Vang 3 vallende sterren',
        text: [
          'Boven op de berg is de hemel heel dichtbij. Iedereen is stil.',
          'Zoef! Daar gaat de eerste. En nog één. Het regent sterren!',
          'Spring ernaar. Elke goede som vangt een vallende ster.',
        ],
      },
      {
        scene: 'u_wolkdek', title: 'Wolken ervoor', icon: 'wolk', sums: 3, task: 'Blaas 3 wolken weg',
        text: [
          'O nee. Er schuiven dikke wolken voor de sterren. Je ziet er niet één meer.',
          '"Allemaal blazen!" roept de koningin. Sproet blaast een wolkje rook. Roest blaast zijn wangen bol.',
          'Blaas mee. Elke goede som blaast een wolk weg.',
        ],
      },
      {
        scene: 'u_wens', title: 'De grote wensster', icon: 'ster', sums: 4, task: 'Vang de wensster in 4 sprongen',
        text: [
          'De lucht is weer open. En daar komt hij: de grootste ster van allemaal.',
          'Hij valt langzaam, met een lange gouden staart. Recht naar de top van de berg.',
          'Die vang je niet in één keer. Vier sprongen, steeds een stukje hoger!',
        ],
      },
    ],
    ending: {
      scene: 'u_wensfeest', title: 'Eén wens voor iedereen',
      text: [
        'Hebbes! De wensster ligt warm en zacht tussen jullie in. Hij geeft licht als een lampion.',
        '"Wat wens je, {naam}?" vraagt de koningin. Dat is niet moeilijk: dat alle vrienden van de vallei altijd vrienden blijven.',
        'De ster straalt nog feller. Dat betekent: die wens komt uit. {eenhoorn} hinnikt het hardst van allemaal.',
      ],
    },
  },
]
