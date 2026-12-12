// Stories 14 to 20 of the Heksenbos: a mirror witch, a house on chicken
// legs, a house of sweets, as small as an ant, a thief of dreams, a queen
// of cats, and the last one, in which the friends from the earlier
// stories (Vonkje, Woesj, Vriezelda, the spider) come back to help.
import type { Story } from './stories'

export const BOOK3: Story[] = [
  {
    key: 'spiegel',
    title: 'De toverspiegel',
    teaser: 'In de spiegel woont een andere Grimmelda. En die is niet zo aardig...',
    chapters: [
      {
        scene: 'spiegel', title: 'De spiegel op zolder', icon: 'spreuk', sums: 3, task: 'Ontwijk 3 omkeerspreuken',
        text: [
          'Op zolder staat een oude spiegel onder een laken. Grimmelda trekt het laken eraf. "Hé. Mijn spiegelbeeld knipoogt. Maar ik knipoog niet!"',
          'Floep! Een groene hand komt uit het glas en trekt haar naar binnen. En wie stapt eruit? Een heks die precies op haar lijkt. Maar haar ogen zijn gemeen.',
          '"Ik ben Adlemmirg," krast ze. "Eindelijk vrij! Nu keer ik alles om." Elke goede som ontwijkt een omkeerspreuk.',
        ],
      },
      {
        scene: 'omgekeerd', title: 'Alles andersom', icon: 'omkeer', sums: 3, task: 'Draai 3 dingen terug',
        text: [
          'De spiegelheks rent het bos in en tovert erop los. De bomen staan op hun kop, met de wortels in de lucht. De regen valt omhoog.',
          'Roetje blaft. De raven zwemmen in de vijver. En {eenhoorn} kan alleen nog achteruit lopen!',
          'Wat een rommel. Elke goede som draait één ding terug.',
        ],
      },
      {
        scene: 'plafond', title: 'Door het glas', icon: 'hoef', sums: 3, task: 'Loop 3 stappen over het plafond',
        text: [
          'In de spiegel bonst de echte Grimmelda op het glas. Ze schrijft iets met haar vinger. Het staat in spiegelschrift: KOM ME HALEN.',
          'Jij haalt diep adem en stapt door het glas. Het voelt als koud water. In spiegelland is alles andersom. De vloer zit boven. Je loopt op het plafond!',
          'Niet vallen. Of juist wel? Elke goede som is een stap.',
        ],
      },
      {
        scene: 'spiegelzaal', title: 'Honderd heksen', icon: 'spiegel', sums: 3, task: 'Kijk in 3 spiegels',
        text: [
          'Je komt in een zaal vol spiegels. In elke spiegel staat een Grimmelda. Honderd heksen zwaaien naar je. Welke is de echte?',
          'Spiegelbeelden doen alles na. Jij steekt je tong uit. Negenennegentig heksen steken hun tong uit. Eentje kijkt alleen maar boos.',
          'Dat moet haar zijn. Zoek haar op! Elke goede som is een spiegel waar je in kijkt.',
        ],
      },
      {
        scene: 'terug', title: 'Achterstevoren', icon: 'spreuk', sums: 4, task: 'Trek de spiegelheks 4 keer terug',
        text: [
          'Samen springen jullie terug door het glas. Net op tijd! Daar staat Adlemmirg, met een grote steen in haar hand. Ze wil de spiegel kapotgooien.',
          '"Een spiegelbeeld moet terug als je zijn naam omdraait," hijgt Grimmelda. Adlemmirg achterstevoren. Dat is... Grimmelda!',
          'Elke goede som trekt de spiegelheks een stukje terug het glas in. Nog vier!',
        ],
      },
    ],
    ending: {
      scene: 'laken', title: 'Alles weer recht',
      text: [
        'Floep! Adlemmirg zit weer in de spiegel. De bomen draaien om. De regen valt naar beneden. Roetje zegt: "Woef. Eh... miauw."',
        'Grimmelda gooit vlug het laken over de spiegel. Daaronder klinkt een boos stemmetje: "!lew gon eilluj gjirk kI"',
        'Kun jij lezen wat de spiegelheks zegt? Lees maar van achter naar voor.',
      ],
    },
  },
  {
    key: 'kippenhuis',
    title: 'Het huis op kippenpoten',
    teaser: 'Tante Baba komt logeren. Haar huis loopt op kippenpoten... en het gaat ervandoor!',
    chapters: [
      {
        scene: 'kippenhuis', title: 'Tante Baba', icon: 'mais', sums: 3, task: 'Strooi 3 handen maïs',
        text: [
          'Boem. Boem. Boem. De grond trilt. Tussen de bomen komt een huis aanlopen. Een huis op twee grote kippenpoten!',
          'Uit het raam zwaait een oude heks. Het is tante Baba, de oudtante van Grimmelda. Haar huis gaat zitten, net als een kip op een nest. Tok.',
          '"Het is een braaf huis," zegt tante Baba. "Maar vandaag is het zo onrustig." Geef het maar wat lekkers. Elke goede som strooit een hand maïs.',
        ],
      },
      {
        scene: 'huisrent', title: 'Het huis rent weg', icon: 'kopje', sums: 3, task: 'Vang 3 vallende kopjes',
        text: [
          'Jij en {eenhoorn} mogen een nachtje logeren in het kippenhuis. De heksen drinken thee bij Grimmelda. Roetje ligt op je voeten.',
          'Midden in de nacht schuift je bed opzij. De kopjes rammelen. Je kijkt uit het raam. De bomen zoeven voorbij. Het huis rent!',
          'Stap, stap, sprong! Alles vliegt door de kamer. Elke goede som vangt een kopje.',
        ],
      },
      {
        scene: 'dakrit', title: 'Op het dak', icon: 'blad', sums: 3, task: 'Buk voor 3 takken',
        text: [
          '"Huis, stop!" roep jij. Het huis luistert niet. Het rent dwars door het Heksenbos. Roetje is groen van de wagenziekte.',
          'Tante Baba stuurt haar huis met teugels. Die hangen aan de schoorsteen. Dus jij klimt het dak op. De wind giert om je oren.',
          'Pas op, takken! Elke goede som is een keer bukken.',
        ],
      },
      {
        scene: 'kloof', title: 'De kloof', icon: 'teugel', sums: 3, task: 'Trek 3 keer aan de teugels',
        text: [
          'Je hebt de teugels! Maar kijk daar. Het bos houdt op. Recht voor je ligt een diepe kloof. En het huis remt niet!',
          '"Ho! Ho, huisje!" De kippenpoten glijden over de stenen. Steentjes rollen over de rand.',
          'Trek zo hard als je kunt! Elke goede som is een ruk aan de teugels.',
        ],
      },
      {
        scene: 'nest', title: 'Tok, tok, TOOOK', icon: 'ei', sums: 4, task: 'Vang het ei met 4 sommen',
        text: [
          'Net voor de rand draait het huis om. Het klimt een heuvel op. Daar ligt een groot nest van stro. Het huis gaat zitten en begint te schudden.',
          'Tok. Tok. TOOOK! Onder het huis rolt een reusachtig ei vandaan. Het huis wilde niet weglopen. Het moest een ei leggen!',
          'Maar het ei rolt de heuvel af, recht naar de kloof! Ren erachteraan. Nog vier sommen en je hebt het.',
        ],
      },
    ],
    ending: {
      scene: 'kuikenhuis', title: 'Piep!',
      text: [
        'Hebbes! Het ei ligt veilig in je armen. Krak... Er komt een schoorsteentje uit. Dan een deurtje. En twee kleine kippenpootjes. Een babyhuisje! "Piep."',
        'Daar komen de heksen aangevlogen. "Dus daarom was mijn huis zo onrustig," lacht tante Baba. "Het wordt mama!"',
        'Het kleine huisje mag bij Grimmelda blijven. Roetje past er precies in. Eindelijk een huis dat achter hém aan loopt.',
      ],
    },
  },
  {
    key: 'snoep',
    title: 'Het snoephuis',
    teaser: 'In het bos staat opeens een huis van snoep. Gratis! Of toch niet?',
    chapters: [
      {
        scene: 'snoephuis', title: 'Gratis snoep', icon: 'lolly', sums: 3, task: 'Loop langs 3 lolly\'s',
        text: [
          'Vannacht is er iets gegroeid in het bos. Een huis van snoep! Muren van koek, een dak van chocola, ramen van suiker. Op een bord staat: GRATIS.',
          '"Niet opeten!" roept Grimmelda. "Dat huis is van heks Zoetelief. Wie ervan eet, wordt zelf van snoep. Dan zet ze je in haar kast, bij haar verzameling."',
          'Te laat! Pluisje nam al een hap van de deurknop. Zijn staart is nu van drop. Hij loopt zo naar binnen. Erachteraan! Elke goede som brengt je een lolly verder.',
        ],
      },
      {
        scene: 'stroop', title: 'De plakvloer', icon: 'stroop', sums: 3, task: 'Trek 3 keer je voet los',
        text: [
          'Binnen ruikt het heerlijk. Maar de vloer is van stroop. Je schoen blijft plakken. Slurp!',
          'Aan het plafond hangen dropveters. Ze kronkelen als slangen naar beneden en willen je vastbinden.',
          'Niet proeven, hoe lekker het ook ruikt! Elke goede som trekt een voet los.',
        ],
      },
      {
        scene: 'koekmannen', title: 'De koekmannetjes', icon: 'koekman', sums: 3, task: 'Sluip langs 3 koekmannetjes',
        text: [
          'In de gang marcheren koekmannetjes. Links, rechts, links, rechts. Ze hebben knopen van snoepjes en ze kijken streng.',
          'Het zijn de soldaten van Zoetelief. "Halt! Wie niet zoet is, mag er niet in!"',
          'Wacht tot ze zich omdraaien. Elke goede som brengt je langs één koekmannetje.',
        ],
      },
      {
        scene: 'verzameling', title: 'De kast van Zoetelief', icon: 'zuurtje', sums: 3, task: 'Pak 3 zuurtjes',
        text: [
          'Daar is de kast. Er staan dieren van snoep in. Een konijn van marsepein. Een uil van toffee. En Pluisje... Alleen zijn neusje is nog echt!',
          'Wat helpt er tegen te veel zoet? Iets zuurs! Op de hoogste plank staat een pot met de zuurste zuurtjes van de wereld.',
          '{eenhoorn} tilt je op. Elke goede som pakt een zuurtje uit de pot.',
        ],
      },
      {
        scene: 'zoetelief', title: 'Heks Zoetelief', icon: 'suiker', sums: 4, task: 'Breek 4 suikerspreuken',
        text: [
          '"Dag liefje." In de deur staat heks Zoetelief. Ze is roze en rond, met haar van suikerspin. Haar stem is zo zoet als honing. Haar ogen niet.',
          '"Wat een mooie eenhoorn. Die wil ik in mijn kast!" Ze zwaait met een zuurstok. Suikerspreuken suizen om je oren.',
          'Jouw sommen zijn sterker dan suiker. Breek haar spreuken. Nog vier!',
        ],
      },
    ],
    ending: {
      scene: 'gesmolten', title: 'Blèèèh!',
      text: [
        'Pluisje krijgt een zuurtje. Zijn hele snoet trekt scheef. "Blèèèh!" Poef. Hij is weer echt, van neus tot staart. De andere dieren ook.',
        'Jullie rennen naar buiten. Zoetelief wil erachteraan, maar ze blijft plakken in haar eigen stroop. En dan begint het te regenen.',
        'Het hele snoephuis smelt tot een roze plas. "Volgende keer bouw ik van steen," moppert Zoetelief. Pluisje wil nooit meer snoep. Nou ja. Tot morgen.',
      ],
    },
  },
  {
    key: 'mier',
    title: 'Klein als een mier',
    teaser: 'Oeps! Eén druppel krimpdrank en je bent zo klein als een mier.',
    chapters: [
      {
        scene: 'krimp', title: 'Eén druppel', icon: 'laars', sums: 3, task: 'Ontwijk 3 reuzenstappen',
        text: [
          'Grimmelda brouwt een drank. "Nergens aankomen!" zegt ze. Maar {eenhoorn} snuffelt aan een blauw flesje. Tik. Het valt om. Eén druppel spat op jullie neus.',
          'Alles wordt groter en groter. De stoel is een toren. De bezem is een boom. Nee, wacht... JULLIE worden kleiner! Zo klein als een mier.',
          '"Waar zijn die twee nou?" bromt Grimmelda. Boem! Daar komt haar laars. Elke goede som ontwijkt een reuzenstap.',
        ],
      },
      {
        scene: 'reuzenkat', title: 'Roetje heeft trek', icon: 'poot', sums: 3, task: 'Duik 3 keer weg voor de poot',
        text: [
          'Alleen een groeibes maakt je weer groot. Die groeit helemaal achter in de tuin. Voor jou is dat nu een reis van een uur.',
          'Bij de deur ligt Roetje. Hij doet één oog open. Dat oog is zo groot als de maan. Hij likt zijn snor. O nee. Hij denkt dat je een muisje bent!',
          'Klap! Daar komt zijn poot. Elke goede som is een duik opzij.',
        ],
      },
      {
        scene: 'slak', title: 'De snelste slak', icon: 'slak', sums: 3, task: 'Spoor de slak 3 keer aan',
        text: [
          'Net op tijd glip je onder de deur door. Het gras is hier zo hoog als een bos. Een dauwdruppel is zo groot als een ballon.',
          'Er komt een slak voorbij. "Meerijden? Stap maar op. Ik ben de snelste slak van de tuin." Nou... snel is anders.',
          '"Sneller!" roept {naam}. "Dit IS snel," zegt de slak. Elke goede som spoort hem aan.',
        ],
      },
      {
        scene: 'plas', title: 'De zilveren brug', icon: 'web', sums: 3, task: 'Loop over 3 zilveren draden',
        text: [
          'Stop! Voor je ligt een plas. Voor jou is het een meer. Hoe kom je naar de overkant?',
          'Boven je hoofd beweegt iets met acht poten. De spin! "Hé, ik ken jou," zegt ze. "Jij bent van de sommen. Ik span wel een brug voor je."',
          'De draden wiebelen in de wind. Niet naar beneden kijken. Elke goede som is een draad verder.',
        ],
      },
      {
        scene: 'bes', title: 'De groeibes', icon: 'bes', sums: 4, task: 'Klim 4 takken omhoog',
        text: [
          'Daar is de struik. Helemaal bovenin hangt één rode bes. De groeibes!',
          'Maar wat is dat? Een zwarte schaduw. Een raaf landt op de tak en kijkt naar de bes. "Kra. Lekker hapje."',
          'Klimmen, zo snel als je kunt! Elke goede som is een tak hoger. Nog vier, dan ben je er eerder dan de raaf.',
        ],
      },
    ],
    ending: {
      scene: 'groot', title: 'Weer groot!',
      text: [
        'Hap! Jij neemt een klein hapje. Poef, je bent weer gewoon groot. Maar {eenhoorn} neemt een veel te grote hap...',
        'Even is {eenhoorn} zo groot als het huis. De hoorn prikt door een wolk! Gelukkig duurt het maar één minuut.',
        'Daar komt Grimmelda. "Wat doen jullie in mijn bessenstruik? En waarom zit er een slak op je schouder?" "Dat was de snelste rit van mijn leven," zucht de slak.',
      ],
    },
  },
  {
    key: 'droom',
    title: 'De dromendief',
    teaser: 'Niemand droomt meer. Wie steelt er elke nacht alle dromen?',
    chapters: [
      {
        scene: 'bedtijd', title: 'Geen dromen meer', icon: 'wolk', sums: 3, task: 'Zweef 3 wolken omhoog',
        text: [
          'Al een week droomt er niemand meer in het Heksenbos. Roetje droomt niet van muizen. Grimmelda droomt niet van spreuken. En jij droomt ook niet.',
          '"Er is een dromendief," zegt Grimmelda. "Die vang je alleen in Droomland. Drink deze slaapthee maar op. En neem {eenhoorn} mee."',
          'Je ogen worden zwaar. Je bed stijgt op, door het dak, de nacht in. Elke goede som brengt je een wolk hoger.',
        ],
      },
      {
        scene: 'droomland', title: 'Droomland', icon: 'kussen', sums: 3, task: 'Spring over 3 kussens',
        text: [
          'Droomland! De grond is van wolken. Er groeien bomen met kussens eraan. In de verte staat een berg van dekbedden.',
          'Maar het is hier veel te stil. Overal liggen lege droombellen, als zeepbellen zonder kleur. Leeggeroofd.',
          'Een spoor van glitters loopt naar de berg. Volg het! Elke goede som is een sprong van kussen naar kussen.',
        ],
      },
      {
        scene: 'nachtmerries', title: 'De nachtmerries', icon: 'monster', sums: 3, task: 'Jaag 3 nachtmerries weg',
        text: [
          'Uit een donkere wolk kruipen kleine harige monstertjes. Ze hebben scheve tanden en ze grommen. Nachtmerries!',
          'De dief heeft ze losgelaten om je bang te maken. Ze trekken aan de staart van {eenhoorn}. Ze knijpen in je tenen.',
          'Maar weet je waar nachtmerries bang voor zijn? Voor sommen! Elke goede som jaagt er één weg.',
        ],
      },
      {
        scene: 'potten', title: 'Dromen in potjes', icon: 'potje', sums: 3, task: 'Draai 3 deksels los',
        text: [
          'In de berg is een grot. Die staat vol glazen potten. In elke pot zweeft een lichtje. Roze, blauw, goud. Dat zijn de gestolen dromen!',
          'Op één pot staat jouw naam: {naam}. Daarin vliegt een heel klein eenhoorntje rond. Jouw mooiste droom.',
          'Maak ze open! De deksels zitten muurvast. Elke goede som draait er één los.',
        ],
      },
      {
        scene: 'geeuwelda', title: 'Heks Geeuwelda', icon: 'gaap', sums: 4, task: 'Laat de heks 4 keer gapen',
        text: [
          '"Afblijven!" Daar is de dief: heks Geeuwelda, in een nachtjapon, met een slaapmuts op. "Ik kan zelf niet slapen. Dus kijk ik de hele nacht naar jullie dromen. Net televisie!"',
          'Ze pakt haar toverstok. Maar hé, bij jouw eerste som moet ze gapen. Sommen werken bij haar net als schaapjes tellen!',
          'Ga door! Elke goede som is een gaap. Nog vier, dan slaapt ze.',
        ],
      },
    ],
    ending: {
      scene: 'slaap', title: 'Welterusten',
      text: [
        'Geeuwelda zakt op een kussen. Ze snurkt als een beer. En kijk: boven haar hoofd groeit een droombel. Haar eerste eigen droom. Over pannenkoeken.',
        'Alle deksels springen open. De dromen vliegen als gekleurde lichtjes naar huis, naar ieder bed.',
        'Jouw bed zweeft terug naar je kamer. Slaap lekker, {naam}. En droom maar iets moois.',
      ],
    },
  },
  {
    key: 'katten',
    title: 'De kattenkoningin',
    teaser: 'Tingeling... Alle katten lopen weg in de nacht. Ook Roetje. Waar gaan ze heen?',
    chapters: [
      {
        scene: 'kattenrij', title: 'Het belletje', icon: 'poot', sums: 3, task: 'Volg 3 kattensporen',
        text: [
          'Tingeling. Midden in de nacht klinkt er een belletje. Roetje schiet overeind. Zijn ogen zijn zo groot als schoteltjes.',
          'Zonder iets te zeggen loopt hij naar buiten. Daar loopt een lange rij katten, staart omhoog, allemaal dezelfde kant op. "Roetje!" Hij hoort je niet.',
          '{naam} en {eenhoorn} sluipen erachteraan. Elke goede som volgt een spoor.',
        ],
      },
      {
        scene: 'kattenpaleis', title: 'Het kattenpaleis', icon: 'staart', sums: 3, task: 'Stap over 3 staarten',
        text: [
          'De katten verdwijnen in een heuvel, door een rond luikje. Binnen is een paleis van kussens. Er staat een fontein van melk. Honderden katten spinnen.',
          'Op een troon zit een heks met kattenoren en een lange staart. Om haar hals hangt een gouden bel. "Al deze poezen zijn nu van MIJ," spint koningin Miauwra.',
          'Daar, vooraan, zit Roetje. De vloer ligt vol staarten. Elke goede som stapt er over één.',
        ],
      },
      {
        scene: 'snorharen', title: 'Snorharen', icon: 'kat', sums: 3, task: 'Houd 3 keer je oren dicht',
        text: [
          'Je tilt Roetje op. Hij kijkt je aan met lege ogen. "Ik ken jou niet," blaast hij.',
          '"Een mens! En een paard met een punt!" krijst Miauwra. Ze schudt haar bel. Tingeling. Je neus kriebelt. Je krijgt snorharen! En {eenhoorn} begint te spinnen.',
          'De bel maakt van iedereen een kat. Niet luisteren! Elke goede som houdt je oren dicht.',
        ],
      },
      {
        scene: 'lichtje', title: 'Het lichtje', icon: 'lichtje', sums: 3, task: 'Laat het lichtje 3 keer dansen',
        text: [
          'Je hebt al een staart. Je hebt opeens zin in vis. Er is geen tijd te verliezen. Maar hoe pak je de bel af van een heks?',
          'Dan valt er maanlicht op de hoorn van {eenhoorn}. Op de muur danst een lichtvlekje. Miauwra kijkt ernaar. Haar staart zwiept. Ze kan er niet tegen...',
          'Ze springt van haar troon, achter het lichtje aan! Net een echte poes. Elke goede som laat het lichtje dansen.',
        ],
      },
      {
        scene: 'belpakken', title: 'De gouden bel', icon: 'bel', sums: 4, task: 'Luid de bel 4 keer andersom',
        text: [
          'Miauwra springt tegen de muur. Pats! De bel rolt over de vloer. Jij duikt erbovenop.',
          '"Geef hier!" Ze komt eraan, met haar nagels uit. En jij begint al te miauwen...',
          'Luid de bel andersom, dan gaat de betovering weg. Elke goede som is een slag. Nog vier!',
        ],
      },
    ],
    ending: {
      scene: 'schoot', title: 'Naar huis',
      text: [
        'Gnilegnit! Alle katten knipperen met hun ogen. "Miauw? Waar zijn wij?" Ze rennen naar huis. Je snorharen vallen af. Je staart ook. Jammer, eigenlijk.',
        'Miauwra blijft alleen achter. Er rolt een traan over haar wang. "Ik wilde alleen maar een poes op schoot." Dan springt er een oude grijze kat op haar knie. Die blijft. Zomaar.',
        'Thuis ploft Roetje op je kussen. Dank je wel zeggen doet hij niet. Maar hij spint wel. Heel zacht.',
      ],
    },
  },
  {
    key: 'opperheks',
    title: 'De Opperheks',
    teaser: 'De Opperheks is woedend: een heks hoort gemeen te zijn! Red jij Grimmelda?',
    chapters: [
      {
        scene: 'zwartebrief', title: 'De zwarte brief', icon: 'bliksem', sums: 3, task: 'Vlieg door 3 donderwolken',
        text: [
          'Uit de schoorsteen valt een zwarte brief. Grimmelda leest hem voor, met een bibberstem. "JE BENT AARDIG GEWORDEN. DAT MAG NIET. KOM NAAR DE HEKSENRAAD. DE OPPERHEKS."',
          '"Ze pakken mijn hoed af," fluistert ze. "Dan ben ik geen heks meer." Jij pakt haar hand. "Wij gaan mee."',
          'De Zwarte Burcht staat boven op de Donderrots. Het weer wordt slechter en slechter. Elke goede som vliegt door een donderwolk.',
        ],
      },
      {
        scene: 'burcht', title: 'De stenen wachters', icon: 'steenkop', sums: 3, task: 'Geef 3 wachters antwoord',
        text: [
          'Boven de poort zitten drie stenen monsters. Ze hebben vleugels en klauwen en ze kijken heel boos.',
          'Grrrk. Eén steen beweegt. Ze leven! "Wie wil er naar binnen? Alleen wie slim is, mag erdoor."',
          'Slim? Dat ben jij. Elke goede som is een antwoord voor een wachter.',
        ],
      },
      {
        scene: 'heksenraad', title: 'De Heksenraad', icon: 'spreuk', sums: 3, task: 'Houd 3 spreuken tegen',
        text: [
          'In de zaal zitten dertien heksen op hoge stoelen. Op de hoogste zit de Opperheks. Haar hoed raakt het plafond. Haar ogen gloeien als kooltjes.',
          '"Bewijs dat je nog gemeen bent, Grimmelda. Tover die eenhoorn om in een pad!" Het wordt doodstil. "Nee," zegt Grimmelda. "{eenhoorn} is mijn vriend."',
          '"Dan doe ik het zelf!" De Opperheks richt haar toverstok. Elke goede som houdt een spreuk tegen.',
        ],
      },
      {
        scene: 'kerker', title: 'In de kerker', icon: 'tralie', sums: 3, task: 'Smelt 3 tralies',
        text: [
          'Klang! Jullie zitten in de kerker. De hoed van Grimmelda ligt boven, achter slot en grendel. "Morgen ben ik geen heks meer," snikt ze.',
          'Tik, tik. Wie klopt daar? Een bekend snuitje tussen de tralies. Vonkje! En daar zweeft Woesj door de muur. En de spin laat zich zakken aan een draad.',
          '"Jij hebt ons geholpen. Nu helpen wij jou." Vonkje haalt diep adem. Elke goede som smelt een tralie.',
        ],
      },
      {
        scene: 'eindstrijd', title: 'Het grote gevecht', icon: 'ster', sums: 4, task: 'Versla de Opperheks met 4 sommen',
        text: [
          'Terug in de zaal! De Opperheks tovert een storm van zwarte vonken. Maar Vriezelda is er ook, en bevriest ze. Woesj roept BOE. Vonkje niest vuur.',
          '"Hoe kan dat?" krijst de Opperheks. "Ik ben de machtigste heks van allemaal!"',
          'Maar jij hebt vrienden. En sommen. Nog vier, dan is het gedaan.',
        ],
      },
    ],
    ending: {
      scene: 'grootfeest', title: 'Held van het Heksenbos',
      text: [
        'Pfff. De toverstok van de Opperheks hangt slap als een sliert spaghetti. En dan knort haar maag. Heel hard. Grimmelda geeft haar een pannenkoek met sterrenstroop.',
        'De Opperheks proeft. Ze kauwt. Ze slikt. "Hm. Nieuwe regel," zegt ze met volle mond. "Heksen mogen aardig zijn. Maar alleen op zondag. En maandag. Ach, altijd dan."',
        'Die nacht is er feest in de Zwarte Burcht, voor alle heksen, draken, spoken en eenhoorns. En jij, {naam}? Jij krijgt de mooiste titel die er is: Held van het Heksenbos.',
      ],
    },
  },
]
