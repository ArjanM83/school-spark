// Stories 7 to 13 of the Heksenbos. Grimmelda is a friend now; the trouble
// comes from elsewhere: a dragon's egg, her exam, an ice witch, a ghost,
// a clock that runs backwards, a sea witch and a cake that lives.
import type { Story } from './stories'

export const BOOK2: Story[] = [
  {
    key: 'draak',
    title: 'Het drakenei',
    teaser: 'Roetje vindt een reuzenei in het bos. Krak... wat komt daaruit?',
    chapters: [
      {
        scene: 'ei', title: 'Een reuzenei', icon: 'tak', sums: 3, task: 'Leg 3 takken op het vuur',
        text: [
          'Heks Grimmelda is nu je vriendin. Maar rustig is het nooit in het Heksenbos.',
          'Vannacht krabt Roetje aan je raam. Kom mee! Tussen de bomen ligt een ei, zo groot als een ketel. Het is rood met gouden stippen. En het is ijskoud.',
          '"Een ei moet warm blijven," zegt Grimmelda. "Stook het vuur op!" Elke goede som legt een tak op het vuur.',
        ],
      },
      {
        scene: 'vonkje', title: 'Krak!', icon: 'vlam', sums: 3, task: 'Blus 3 vlammetjes',
        text: [
          'Krak... krak... KRAK! Het ei breekt open. Er komt een kopje uit met grote ogen. En twee kleine vleugels. Een babydraakje!',
          'Het draakje kijkt naar {eenhoorn}. "Mama?" piept het. Dan kriebelt zijn neus. Ha... ha... HATSJOE! Er schiet een vlam uit.',
          'O jee, de hoed van Grimmelda staat in brand! Elke goede som blust een vlammetje.',
        ],
      },
      {
        scene: 'schaduw', title: 'Een schaduw boven het bos', icon: 'wolk', sums: 3, task: 'Vlieg door 3 rookwolken',
        text: [
          'Jullie noemen hem Vonkje. Maar dan trilt de grond. GRRROAAAR! Boven het bos vliegt een schaduw, zo groot als een huis.',
          '"De moederdraak," fluistert Grimmelda. "Ze zoekt haar ei. En ze is boos!" In de verte spuwt de draak vuur naar de wolken.',
          'Vonkje moet snel naar huis, naar de Vuurberg. Spring op de bezem! Elke goede som brengt je door een rookwolk.',
        ],
      },
      {
        scene: 'lava', title: 'De Vuurberg', icon: 'steen', sums: 3, task: 'Spring over 3 stenen',
        text: [
          'Daar is de Vuurberg. De top gloeit rood. Verder vliegen kan niet, de bezem wordt veel te heet.',
          'Voor de grot stroomt een rivier van lava. Blub, blub. Er liggen drie stenen in. Vonkje vindt het prachtig. Jij iets minder.',
          'Niet naar beneden kijken! Elke goede som is een sprong naar de volgende steen.',
        ],
      },
      {
        scene: 'moeder', title: 'De moederdraak', icon: 'draak', sums: 4, task: 'Maak de draak rustig met 4 sommen',
        text: [
          'In de grot is het donker. Dan gaan er twee ogen open, zo groot als lampen. "WIE HEEFT MIJN EI GESTOLEN?"',
          'De moederdraak haalt diep adem. Er kringelt rook uit haar neus. En Vonkje? Die is net in slaap gevallen in je armen!',
          'Ze hoort je niet door haar eigen gebrul. Maar jouw sommen zijn sterker. Nog vier, dan luistert ze.',
        ],
      },
    ],
    ending: {
      scene: 'drakenvlucht', title: 'Vonkje is thuis!',
      text: [
        'Vonkje wordt wakker en gaapt. "Mama!" piept hij. Deze keer tegen de goede. De moederdraak wordt meteen zo lief als een poes.',
        'Als dank brengt ze jullie naar huis. Op haar rug, hoog boven de wolken. Zelfs Grimmelda gilt van plezier.',
        'Alleen {eenhoorn} kijkt een beetje sip. Even mama zijn was toch wel leuk.',
      ],
    },
  },
  {
    key: 'school',
    title: 'De heksenschool',
    teaser: 'Grimmelda moet terug naar school! Haalt ze haar heksendiploma?',
    chapters: [
      {
        scene: 'post', title: 'Post!', icon: 'spreuk', sums: 3, task: 'Oefen 3 spreuken',
        text: [
          'Plons! Een vleermuis laat een brief vallen, midden in de soep. Grimmelda vist hem eruit en wordt bleek.',
          '"Ik heb vroeger gespijbeld," zegt ze zacht. "Ik heb geen heksendiploma. Vannacht moet ik examen doen. Als ik zak, pakken ze mijn toverstok af!"',
          'Vlug oefenen dan. Ze wil een bloem toveren. Poef! Het wordt een stinkende kool. Help haar. Elke goede som is een spreuk die lukt.',
        ],
      },
      {
        scene: 'vliegles', title: 'Juf Kribbelkous', icon: 'hoepel', sums: 3, task: 'Vlieg door 3 hoepels',
        text: [
          'De heksenschool staat op een hoge rots. In de klas zitten twintig kleine heksjes. Grimmelda past maar net in haar bankje. Iedereen giechelt.',
          'Juf Kribbelkous kijkt streng over haar bril. "Eerst vliegles. Door de hoepels, en niet smokkelen!"',
          'Grimmelda bibbert op haar bezem. Jij gaat achterop zitten en stuurt mee. {eenhoorn} juicht vanaf de grond. Elke goede som is een hoepel.',
        ],
      },
      {
        scene: 'drankles', title: 'De lachdrank', icon: 'flesje', sums: 3, task: 'Doe er 3 goede flesjes bij',
        text: [
          'Nu toverdrank. "Maak een lachdrank," zegt de juf. "Wie hem drinkt, moet giechelen."',
          'Grimmelda pakt een pot. O nee, dat is niespoeder! De ketel gaat schudden. De drank wordt paars en bolt op als een ballon. Zo knalt hij!',
          'Vlug, de goede flesjes erbij! Elke goede som maakt de drank weer rustig.',
        ],
      },
      {
        scene: 'kelder', title: 'De donkere kelder', icon: 'lichtje', sums: 3, task: 'Steek 3 lichtjes aan',
        text: [
          '"Nu de moedproef," zegt juf Kribbelkous. "Haal de gouden sleutel uit de kelder."',
          'De trap kraakt. Beneden is het pikdonker. Er druppelt iets. Er schuifelt iets. "Ik durf niet," piept Grimmelda. Een heks die bang is in het donker!',
          'Pak haar hand maar vast. Elke goede som steekt een lichtje aan.',
        ],
      },
      {
        scene: 'examen', title: 'Iets moois', icon: 'spreuk', sums: 4, task: 'Fluister 4 toverwoorden',
        text: [
          'De laatste opdracht. "Tover iets moois," zegt de juf. Het wordt doodstil in de klas.',
          'Iets moois? Grimmelda kan alleen onweer en stank! Haar toverstok trilt. "Denk aan pannenkoeken met sterrenstroop," fluister jij.',
          'Help haar met de toverwoorden. Nog vier goede sommen!',
        ],
      },
    ],
    ending: {
      scene: 'diploma', title: 'Geslaagd!',
      text: [
        'Uit de toverstok komt een regen van gouden sterren. Ze dwarrelen door de hele klas. De heksjes juichen. De juf pinkt een traan weg.',
        '"Een tien!" zegt juf Kribbelkous. "Nou ja. Een zesje. Maar je bent geslaagd." Grimmelda krijgt haar heksendiploma, met een gouden strik.',
        'Thuis hangt ze het boven de ketel. "En jij, {naam}?" vraagt ze. "Hoeveel diploma\'s heb jij al?"',
      ],
    },
  },
  {
    key: 'ijs',
    title: 'De ijsheks',
    teaser: 'Het is zomer, maar het sneeuwt. Wie heeft het Heksenbos bevroren?',
    chapters: [
      {
        scene: 'sneeuwbos', title: 'Sneeuw in de zomer', icon: 'sneeuwvlok', sums: 3, task: 'Baan je door 3 sneeuwhopen',
        text: [
          'Het is hartje zomer. Maar als je wakker wordt, is alles wit. Het sneeuwt! De ketel van Grimmelda is één blok ijs. Aan de snor van Roetje hangen ijspegels.',
          '"Dit is het werk van Vriezelda, de ijsheks," bibbert Grimmelda. "Ze woont in het ijspaleis op de Noordertop. Mijn toverstok is bevroren. Ik kan niets doen!"',
          'Ze geeft je een kan warme chocomel mee voor onderweg. Op pad! Elke goede som baant een weg door een sneeuwhoop.',
        ],
      },
      {
        scene: 'sneeuwpoppen', title: 'De sneeuwpoppen', icon: 'sneeuwbal', sums: 3, task: 'Ontwijk 3 sneeuwballen',
        text: [
          'Onder aan de berg staan drie sneeuwpoppen. Ze hebben ogen van kool en een neus van ijs.',
          'Eentje draait zijn hoofd om. Krak. Ze leven! Het zijn de wachters van de ijsheks. Ze gooien sneeuwballen zo groot als voetballen.',
          'Pats! Die was raak, midden op de neus van {eenhoorn}. Elke goede som ontwijkt een sneeuwbal.',
        ],
      },
      {
        scene: 'ijsmeer', title: 'Het krakende meer', icon: 'ijs', sums: 3, task: 'Schuifel 3 stappen over het ijs',
        text: [
          'Hogerop ligt een bevroren meer. Je moet eroverheen. Het ijs is glad en dun.',
          'Krak... Er komt een barst in het ijs. Hij kruipt naar je voeten. En onder het ijs zwemt een grote schaduw voorbij. Niet kijken!',
          'Heel voorzichtig nu. Elke goede som is een stap dichter bij de kant.',
        ],
      },
      {
        scene: 'ijspaleis', title: 'Het ijspaleis', icon: 'ijspegel', sums: 3, task: 'Smelt 3 ijspegels',
        text: [
          'Daar staat het paleis. Het is helemaal van ijs en het glinstert blauw in het maanlicht. Mooi, maar ijskoud.',
          'Voor de deur hangen ijspegels, zo dik als tralies. Je kunt er niet door. Dan heeft {eenhoorn} een idee. Een hoorn kan lekker warm worden!',
          'Tsss... Elke goede som smelt een ijspegel.',
        ],
      },
      {
        scene: 'vriezelda', title: 'Vriezelda', icon: 'ijsstraal', sums: 4, task: 'Breek 4 ijsstralen',
        text: [
          'Op een troon van ijs zit Vriezelda. Haar haar is wit en haar neus is blauw. "Ik heb het altijd koud," sist ze. "Dus nu heeft iedereen het koud!"',
          'Ze zwaait met haar toverstok. Zzzing! Een ijsstraal. De staart van {eenhoorn} bevriest tot een ijslolly!',
          'Breek haar ijsstralen met je sommen. Nog vier!',
        ],
      },
    ],
    ending: {
      scene: 'chocomel', title: 'Warm vanbinnen',
      text: [
        'De laatste straal spat uit elkaar. Vriezelda rilt. Dan denk jij aan de kan. "Wil je een slokje? Het is chocomel."',
        'Ze neemt een slok. Haar neus wordt roze. "O," zegt ze verbaasd. "Is dit warm? Dat is... lekker." Buiten begint de sneeuw te smelten.',
        'Het is weer zomer in het Heksenbos. Alleen op de verjaardag van Vriezelda sneeuwt het nog. Dan gaat iedereen sleeën. Met chocomel toe.',
      ],
    },
  },
  {
    key: 'spook',
    title: 'Het spookkasteel',
    teaser: 'De hoed van de heks is weggewaaid, het spookkasteel in. Durf jij hem te halen?',
    chapters: [
      {
        scene: 'kasteel', title: 'De weggewaaide hoed', icon: 'web', sums: 3, task: 'Veeg 3 spinnenwebben weg',
        text: [
          'Woesj! Een windvlaag grijpt de hoed van Grimmelda. Hij vliegt over het bos en zo het raam van het oude kasteel in.',
          '"Mijn hoed! Zonder hoed kan ik niet toveren," jammert Grimmelda. "Maar daar ga ik niet in. Daar spookt het!" Een heks die bang is voor spoken. Tja.',
          'Dan gaan {naam} en {eenhoorn} wel. Piep... de deur gaat vanzelf open. Elke goede som veegt een spinnenweb weg.',
        ],
      },
      {
        scene: 'harnassen', title: 'De harnassen', icon: 'helm', sums: 3, task: 'Sluip langs 3 harnassen',
        text: [
          'In de gang staan drie ijzeren harnassen. Vroeger zaten daar ridders in. Nu zijn ze leeg. Toch?',
          'Krrrk. Eén helm draait langzaam jouw kant op. Klang! Een ijzeren voet doet een stap. Ze bewegen!',
          'Op je tenen, en niet niezen. Elke goede som brengt je langs een harnas.',
        ],
      },
      {
        scene: 'spookzaal', title: 'Hoeoeoe!', icon: 'kaars', sums: 3, task: 'Steek 3 kaarsen aan',
        text: [
          'In de grote zaal speelt een piano. Maar er zit niemand achter. De stoelen zweven boven de tafel.',
          'Hoeoeoe! Er waait een koude wind. Daar, bij het plafond, zweeft iets wits. En het draagt een heksenhoed!',
          'Het spook duikt weg in het donker. Je hebt licht nodig. Elke goede som steekt een kaars aan.',
        ],
      },
      {
        scene: 'spookje', title: 'Het spookje', icon: 'roep', sums: 3, task: 'Oefen 3 keer BOE',
        text: [
          'Op zolder vind je het spook. "BOE!" roept het. Jij schrikt niet. Het spook is maar zo groot als een kussen.',
          'Het spookje begint te snikken. "Niemand schrikt van mij. Ik heet Woesj en ik ben het slechtste spook van het land. Met een hoed leek ik enger, dacht ik."',
          'Ach, wat zielig. Help hem een beetje. Elke goede som is een BOE die al beter klinkt.',
        ],
      },
      {
        scene: 'spokenraad', title: 'De grote spoken', icon: 'spook', sums: 4, task: 'Maak Woesj 4 keer groter',
        text: [
          'Bong! Twaalf uur. Door de muur komen drie grote spoken. "Woesj! Vannacht moet iemand van jou schrikken. Anders mag je alleen nog spoken in het fietsenhok!"',
          'Woesj bibbert. Jij fluistert een plan in zijn oor. Buiten bij de poort wacht iemand die heel goed kan gillen...',
          'Met elke goede som wordt Woesj een stukje groter en enger. Nog vier!',
        ],
      },
    ],
    ending: {
      scene: 'gil', title: 'BOE!',
      text: [
        'Woesj zoeft naar buiten, de hoed op zijn kop. "BOEOEOE!" Grimmelda gilt zo hard dat de vleermuizen uit de toren vallen. Ze springt zo de boom in.',
        'De grote spoken klappen in hun handen. Woesj mag blijven! Hij straalt, en geeft de hoed netjes terug.',
        '"Ik schrok niet," zegt Grimmelda vanuit de boom. "Ik deed maar alsof." Roetje weet wel beter.',
      ],
    },
  },
  {
    key: 'baby',
    title: 'Baby Grimmelda',
    teaser: 'De toverklok loopt achteruit. Grimmelda wordt jonger en jonger. Help!',
    chapters: [
      {
        scene: 'klok', title: 'De klok loopt achteruit', icon: 'klok', sums: 3, task: 'Houd de wijzers 3 keer tegen',
        text: [
          'Grimmelda heeft op de heksenmarkt een oude klok gekocht. Tak tik, tak tik. Hé, dat klinkt gek. De wijzers lopen achteruit!',
          'Bong! Bij elke slag wordt Grimmelda jonger. Haar rimpels verdwijnen. Haar jurk wordt te groot. Nu is ze net zo oud als jij!',
          '"Stop die klok!" piept ze. "Als hij twaalf slaat, ben ik helemaal weg!" Elke goede som houdt de wijzers even tegen.',
        ],
      },
      {
        scene: 'babyheks', title: 'Kikkers!', icon: 'kikker', sums: 3, task: 'Vang 3 kikkers',
        text: [
          'Bong! Te laat. Onder de grote heksenhoed kruipt een baby vandaan. Een groene heksenbaby met één tand.',
          'Baby Grimmelda begint te huilen. En te hikken. Hik! Poef, een kikker. Hik! Nog een. Hik! Overal springen kikkers.',
          'Roetje zit boven op de kast en vindt het maar niks. Elke goede som vangt een kikker.',
        ],
      },
      {
        scene: 'babybezem', title: 'Baby op de bezem', icon: 'bezem', sums: 3, task: 'Grijp 3 keer naar de bezem',
        text: [
          'Waar is de baby nu? Daar! Ze is op de bezem gekropen. O nee...',
          'Zoef! De bezem schiet omhoog. Baby Grimmelda vliegt rondjes om de lamp. Ze kraait van de pret. De flesjes vallen van de plank.',
          '{eenhoorn} springt zo hoog als het kan. Elke goede som is een greep naar de bezem.',
        ],
      },
      {
        scene: 'tandwielen', title: 'In de klok', icon: 'tandwiel', sums: 3, task: 'Kruip langs 3 tandwielen',
        text: [
          'Hebbes! De baby ligt in de hoed, met een speen in haar mond. Maar de klok tikt door. Ze wordt nog steeds kleiner.',
          'Alleen de gouden sleutel kan de klok terugdraaien. Die hangt diep in de klok, tussen de wielen. Ze draaien en knarsen. Krrr, krrr.',
          'Jij past er net tussen. Pas op je vingers! Elke goede som brengt je langs een tandwiel.',
        ],
      },
      {
        scene: 'twaalf', title: 'Bijna twaalf uur', icon: 'sleutel', sums: 4, task: 'Draai de sleutel 4 keer om',
        text: [
          'Je hebt de sleutel! Maar de klok begint al te slaan. Bong... bong... bong...',
          'Baby Grimmelda is nu zo klein als een erwt. Ze zwaait naar je vanuit een eierdopje. Nog even en ze is weg!',
          'Draai de sleutel om, vlug! Elke goede som is een draai. Nog vier.',
        ],
      },
    ],
    ending: {
      scene: 'speen', title: 'Weer groot',
      text: [
        'Rrrrr! De wijzers draaien de goede kant op. Grimmelda groeit. Baby, peuter, meisje, heks. Stop! Precies goed.',
        '"Hier praten we nooit meer over," moppert ze. Dat is lastig te verstaan. Ze heeft de speen nog in haar mond.',
        'De klok gaat terug naar de markt. En de kikkers? Die wonen nu in de regenton. Kwaak.',
      ],
    },
  },
  {
    key: 'zee',
    title: 'De zeeheks',
    teaser: 'Blub! De zeeheks heeft de stem van Grimmelda gestolen. Duik je mee?',
    chapters: [
      {
        scene: 'strand', title: 'Blub', icon: 'luchtbel', sums: 3, task: 'Blaas 3 luchtbellen',
        text: [
          'Grimmelda wil een spreuk zeggen. Ze doet haar mond open. "Blub." Er komt alleen een bel uit. Haar stem is weg!',
          'Ze schrijft op een briefje: DE ZEEHEKS HEEFT MIJN STEM. ZE BEWAART STEMMEN IN SCHELPEN, OP DE BODEM VAN DE ZEE.',
          'Op naar het strand! Roetje blijft thuis, die haat water. Onder water heb je lucht nodig. Elke goede som blaast een grote luchtbel.',
        ],
      },
      {
        scene: 'wier', title: 'Het wierwoud', icon: 'wier', sums: 3, task: 'Zwem langs 3 slierten wier',
        text: [
          'Plons! Onder water is het groen en stil. Visjes kijken je na. {eenhoorn} zwemt als een zeepaardje.',
          'Dan kom je in een woud van zeewier. De slierten wiegen heen en weer. Eentje krult om je enkel. En trekt!',
          'Het wier is van de zeeheks. Het wil je vasthouden. Elke goede som maakt je los van een sliert.',
        ],
      },
      {
        scene: 'inktvis', title: 'Acht armen', icon: 'arm', sums: 3, task: 'Ontsnap aan 3 armen',
        text: [
          'Bij een oud scheepswrak ligt iets groots te slapen. Het heeft acht armen en ogen als schoteltjes. De inktvis van de zeeheks!',
          'Hij wordt wakker. "Bezoek! Ik ben Knuffel. Ik wil knuffelen!" Dat klinkt lief. Maar wie Knuffel vastpakt, laat hij nooit meer los.',
          'Daar komen zijn armen. Elke goede som glipt er langs één.',
        ],
      },
      {
        scene: 'schelpen', title: 'Duizend schelpen', icon: 'schelp', sums: 3, task: 'Luister aan 3 schelpen',
        text: [
          'In het wrak liggen wel duizend schelpen. In elke schelp zit een stem. Je houdt er één bij je oor. "Kukeleku!" Een haan.',
          'In de volgende hikt een koning. In die daarna giechelt een baby.',
          'Maar welke is van Grimmelda? Elke goede som is een schelp om aan te luisteren.',
        ],
      },
      {
        scene: 'zeeheks', title: 'Zeeheks Wierelda', icon: 'golf', sums: 4, task: 'Zwem door 4 draaikolken',
        text: [
          'Hihihi! Dat is hem, de stem van Grimmelda. Maar dan wordt het water donker. "Blijf van mijn schelpen af!" Het is zeeheks Wierelda.',
          'Haar haar is van zeewier en ze heeft een vissenstaart. "Met al die stemmen word ik de beste zangeres van de zee!" Ze roert in het water. Een draaikolk!',
          'Houd de schelp goed vast. Elke goede som brengt je door een draaikolk. Nog vier!',
        ],
      },
    ],
    ending: {
      scene: 'zeeklaar', title: 'Hihihi!',
      text: [
        'Je maakt de schelp open. "HIHIHIHI!" De lach van Grimmelda is zo schel dat alle schelpen openspringen. De stemmen zwemmen naar huis, als zilveren visjes.',
        'Wierelda houdt alleen haar eigen stem over. Ze zingt een liedje. Het klinkt als een roestige deur. Maar Knuffel klapt met al zijn acht armen.',
        'Thuis kan Grimmelda weer praten. En mopperen. En krijsen. Roetje stopt zijn poten in zijn oren. Stil was het ook wel fijn.',
      ],
    },
  },
  {
    key: 'taart',
    title: 'Het taartmonster',
    teaser: 'Grimmelda bakt een taart voor de grote wedstrijd. Maar haar taart... leeft!',
    chapters: [
      {
        scene: 'bakken', title: 'De taartenwedstrijd', icon: 'ei', sums: 3, task: 'Klop 3 eieren',
        text: [
          'Morgen is de grote taartenwedstrijd van alle heksen. De winnaar krijgt de Gouden Pollepel. Grimmelda heeft nog nooit gewonnen.',
          '"Dit jaar wel," zegt ze. "Ik bak de grootste taart van het land!" Meel, suiker, spinnenpoten... nee, toch maar aardbeien.',
          'Jij mag helpen. Elke goede som klopt een ei door het beslag.',
        ],
      },
      {
        scene: 'oven', title: 'Te veel groeipoeder', icon: 'slagroom', sums: 3, task: 'Ontwijk 3 klodders slagroom',
        text: [
          '"Nog één snufje groeipoeder," zegt Grimmelda. Maar dan moet ze niezen. Hatsjoe! De hele pot valt in het beslag. "Ach, dat kan vast geen kwaad."',
          'De oven begint te schudden. BOEM! De deur vliegt open. Er klimt een roze taart uit, met ogen van chocola en een mond van slagroom. "HONGER!"',
          'De taart hapt naar de stoel. Hij hapt naar de bezem. En hij spuugt slagroom! Elke goede som ontwijkt een klodder.',
        ],
      },
      {
        scene: 'taartrolt', title: 'De taart gaat ervandoor', icon: 'bezem', sums: 3, task: 'Haal de taart in met 3 sommen',
        text: [
          'Bij elke hap wordt de taart groter. Hij past al niet meer door de deur. Krak! Dan maar dwars door de muur.',
          'Hij rolt het bos in. Hij snuffelt. Hij ruikt iets zoets. In de verte staat de tent van de wedstrijd. Daar staan honderd taarten!',
          'Als hij die allemaal opeet, wordt hij zo groot als een berg. Erachteraan! Elke goede som brengt je dichterbij.',
        ],
      },
      {
        scene: 'tent', title: 'Paniek in de tent', icon: 'taartpunt', sums: 3, task: 'Red 3 taarten',
        text: [
          'Te laat. De taart rolt de tent in. Alle heksen gillen en vliegen door elkaar.',
          'Hap! Daar gaat de pompoentaart. Slurp! De spinnenwebtaart. Het taartmonster is al zo hoog als de tent.',
          'Red wat je redden kunt! Elke goede som redt een taart.',
        ],
      },
      {
        scene: 'kaarsjes', title: 'Wat wil een taart?', icon: 'kaarsje', sums: 4, task: 'Zet 4 kaarsjes op de taart',
        text: [
          'Hoe stop je een taart? Roetje tikt met zijn poot op de pot groeipoeder. Daar staat iets, in heel kleine lettertjes.',
          'ELKE TAART HEEFT ÉÉN WENS: JARIG ZIJN. Natuurlijk! Hij heeft geen honger. Hij wil kaarsjes!',
          'Vlieg naar boven en zet ze erop. Dat valt niet mee, want de taart wiebelt. Elke goede som is een kaarsje. Nog vier!',
        ],
      },
    ],
    ending: {
      scene: 'jarig', title: 'Lang zal hij leven',
      text: [
        'De kaarsjes branden. Alle heksen zingen: "Lang zal hij leven!" De taart zucht diep. Hij krimpt en krimpt, tot hij weer een gewone roze taart is. Met een glimlach van slagroom.',
        'De jury proeft een likje. "Deze taart heeft... karakter." De Gouden Pollepel is voor Grimmelda!',
        'En opeten? Dat durft niemand meer. De taart woont nu op de vensterbank. Elke dag krijgt hij een nieuw kaarsje.',
      ],
    },
  },
]
