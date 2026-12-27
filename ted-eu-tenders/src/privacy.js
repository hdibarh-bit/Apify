// Personal data filter: some contracts are won by natural persons (sole traders, self-employed doctors,
// architects, consultants). Their names must not leave this Actor. Winners registered under a company
// legal form are always kept. Without one, a first name, a sole-trader marker or TED's own
// "natural person" flag is enough to withhold the name.

const fold = (s) => String(s || '').normalize('NFD').replace(/\p{M}/gu, '').replace(/ł/g, 'l').replace(/Ł/g, 'L')
    .replace(/ø/g, 'o').replace(/Ø/g, 'O').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/ß/g, 'ss').replace(/ı/g, 'i');

export const GIVEN_NAMES = new Set(`
aaron abdel abdelkrim abdul abdullah adam adeline adrian adriana adrien agata agnes agnese agnieszka ahmad ahmed aida aidan aino alain alan alba albert alberto
aldo alejandro aleksander aleksandar aleksandra ales alessandra alessandro alessia alessio alex alexander alexandra alexandre alexandru alexis alfonso alfred alfredo ali alice alicia alicja alina
alison alojz amanda amelie amir amy ana anamaria anastasia anders andras andre andrea andreas andreea andrei andrej andreja andres andrew andrey andrija andris andrius andrzej
angel angela angelika angelo anja anita anja anna annabelle anne anneli annette annick annie anthony antje antoine anton antonella antoni antonio antonios antti anu
arkadiusz armando arnaud arne arnold arthur artur arturo asif asta astrid attila audrey augustin aurelie aurelien aurore axel ayse
baptiste barbara bart bartlomiej bartolome bartosz bastien beata beate beatrice beatriz ben benedetto benedict benjamin benoit bent bernard bernd bernt berta bertrand
bettina bjorn blanca blazej bo bogdan boguslaw boleslaw bozena brian brice brigitte bronislaw bruno
camille camilla carina carita carl carla carles carlo carlos carmen carol carole carolina caroline catalin catarina caterina cathy catherine cecile cecilia cecylia cedric celine cesare cezary chantal charles charlotte
chiara chris christel christelle christian christiane christina christine christoph christophe christopher ciaran claire clara claude claudia claudio claus clemence clement colette colin conor constantin corinne cornelia cornelius cristian cristiana cristina cristobal cyril czeslaw
dace dagmar daiva dalia damian damien damir dan danial daniel daniela daniele danielle danuta danute dariusz darius darko dave david davide davor deborah delphine denis denise desmond detlef diana didier diego dietmar dieter dimitar dimitri dimitrios dimitris dirk domenico domingos dominik dominika dominique donald dorian doris dorota dorothee dorthe dusan
eamon eddy edgar edmond edmund edouard eduard eduardo edward edyta egidio eileen eija eino elaine elena eleni eleonora elisa elisabeth elisabetta elizabeth elke elodie elzbieta emil emilia emilie emiliano emilio emma emmanuel emmanuelle enrico enrique eric erica erik erika erkki ernest ernst erwin esteban estelle esther etienne eugen eugene eugeniusz eva evelyn evelyne evgeni ewa ewelina
fabian fabien fabienne fabio fabrice fabrizio fanny faruk fatima federica federico felix ferdinand ferdinando ferenc fergal fernando filip filippo fiona flavio florence florent florian francesca francesco francis francisco francois francoise frank franz franziska fred frederic frederik frederique fredrik friedrich fritz
gabor gabriel gabriela gabriele gabriella gaetan gaetano gael gareth gary gavin genevieve geoffrey george georges georgi georgios georgeta gerald gerard gerd gerhard gerrit gheorghe giacomo gianluca gianni gilbert gilles gintaras giorgio giovanna giovanni giuseppe giulia giulio gordon goran grace graham graziano gregor gregory grzegorz guido guillaume guillermo gunnar gunter gustav guy gyorgy
halina hanna hannah hannele hannes hannu hans harald harri harry hassan heather hector heidi heike heiko heikki heinrich heinz helen helena helene helga helmut henk hendrik henna henning henri henrich henrik henrike henry henryk herbert hermann herve hilary hilde hildegard holger horia hubert hugo hugues hussein
iain ian ibrahim ida ignacio ignacy igor ileana ilona ilse inese ines inga inge ingeborg ingrid ioan ioana ioannis ion ionel ionut irena irene irina iris irmgard isabel isabella isabelle ismail istvan ivan ivana ivaylo ivo iwona izabela
jaakko jaana jacek jack jackie jacky jacques jakob jakub jalal james jan jana janez janina janine janis janos janusz jari jarmo jaroslav jaroslaw jasmin jason javier jean jeanne jeff jennifer jens jerome jerzy jesper jessica jesus jill jim jimmy jiri joachim joan joana joanna joao joaquin jochen joe joel johan johann johanna johannes john jolanta jonas jonathan jordi jorg jorge jorgen jorn jose josef joseph josip jozef jozsef juan judit judith judy juha jukka jules julia julian julie julien juliette juliusz jurgen jurgita jurij justin justyna jutta
kaisa kalle kamil kamila karel karen kari karin karina karl karol karolina kasia katarina katarzyna kate katharina katherine kathleen kathrin kathy katja katrin kay kazimierz keith ken kenneth kerstin kevin khaled kim kinga kirsi kirsten kjell klaas klaudia klaus konrad konstantin konstantinos krista kristian kristiina kristin kristina kristine kristof krystyna krzysztof kurt
ladislav lars laszlo laura laurence laurent laurie lauri lea leena leif leila lena leo leon leonard leonardo leonida leopold leszek liam lidia lilian lina linas linda lionel lisa ljubica loic lorenz lorenza lorenzo lorna lothar louis louise luc luca lucas lucia lucie lucien lucjan lucyna ludovic luigi luis luisa lukas lukasz lutz lydia lynda lynn
maarit maarten maciej magali magda magdalena magnus maja malcolm malgorzata manfred manon manuel manuela mara marc marcel marcela marcelo marcin marcio marco marcos marcus marek margaret margarita margaux margit margherita maria marian mariana marianna marianne marie marija marina mario marion maris marita marius mariusz marjan marjo mark marketa marko markku markus marlene marta marten martha martin martina martine martyna massimiliano massimo mate mateusz mathias mathieu mathilde matilde matjaz matteo matthew matthias matthieu maurice mauricio maurizio max maxime mehdi mehmet melanie mercedes meike michael michal michel michele micheline michelle miguel mihaela mihai mihail mika mikael mike mikko milan milena milos minna mira miriam miroslav miroslaw mirko morgan mohamed mohammad mohammed monica monika monique morten mostafa muhammad muriel mustafa myriam
nadia nadine nadir natalia natalie nathalie nathan neil nerijus nicholas nick nicola nicolae nicolas nicole niels nigel niklas nikola nikolaj nikolaos nikolay nikos nina noel nora norbert norman nuno
odile olaf ole oleg olga olivier oliver olivia omar orla oscar oskar otto
pablo pamela paola paolo pascal pasi pasquale patrice patricia patricio patrick patrik patrizia patrycja paul paula paulina paulo pauline pavel pawel pedro peggy pekka per petar peter petr petra petri petros philip philippe phil pia pierre pietro piotr pirjo piotrek przemyslaw
quentin rachel radek radoslav radoslaw rafael rafal raffaele raimo raimund rainer ralf ralph ramon raphael raquel raul raymond rebecca regina regine regis reinhard reinhold reijo remi remigiusz renata renate rene ricardo riccardo richard riikka riitta rita robert roberta roberto robin rodolfo rodrigo roger roland rolf romain roman romana romuald ronald rosa rosario ross roswitha roxana ruben rudi rudolf rui rune ruth ryszard
salustiano santiago sabina sabine sabrina said saila sally salvador salvatore sam sami samir samuel sandra sandrine sandro sanna sara sarah saskia sebastian sebastien sergei serge sergio severine shane sharon silke silva silvia silvijus simon simona simone sirpa siobhan slavko slawomir sofia solange sonia sonja sophie soren stanislav stanislaw stefan stefania stefano steffen stephan stephane stephanie stephen steve steven stig stuart susan susana susanna susanne suzanne sven sylvain sylvia sylvie sylwester sylwia szymon
tadeusz tamara tamas tanja tapio tatiana tatjana ted teemu teresa terje theo theodor theresa therese thibault thibaud thibaut thierry thomas thorsten tim timo timothee tina tobias todor tom tomas tomasz tomaz tomislav tommaso tommy toni tony torben torsten traian tristan tuula
udo ulla ulrich ulrike ulf ursula urszula ute uwe
vaclav valentin valentina valentino valeria valerie valter vanessa vasile vasilios veronica veronika veronique vesa vesna victor viktor viktoria vilma vincent vincenzo violeta violetta virginia virginie vit vitalij vito vittorio vivien vlad vladimir volker vytautas
walter waldemar wanda wendy werner wieslaw wieslawa wilfried wilhelm willem william willi wim witold wladyslaw wlodzimierz wojciech wolfgang
xavier yann yannick yasmine yohan yolande youssef yves yvette yvonne zbigniew zdenek zdzislaw zenon zofia zoltan zuzana zygmunt
αναστασιος ανδρεας αντωνιος αικατερινη βασιλειος γεωργιος γιαννης δημητριος δημητρης ελενη εμμανουηλ ευαγγελος θεοδωρος ιωαννης κωνσταντινος κωνσταντινα μαρια μιχαηλ νικολαος παναγιωτης πετρος σοφια σπυριδων σταυρος στυλιανος χρηστος χαραλαμπος
александър ангел асен борис валентин васил виктор владимир георги димитър елена емил иван ивайло ивелина кирил красимир любомир мария мартин милен николай орлин павел петър пламен радослав росен светослав стефан стоян тодор христо цветан юлиан
`.trim().split(/\s+/));
// These first names are also ordinary words or brand elements in one of the TED languages.
for (const w of ['maja', 'ute', 'max', 'bo', 'per', 'ion', 'dan', 'regina', 'mate', 'rosa', 'silva', 'ruben', 'rosario', 'ali', 'sam', 'vit', 'leo', 'mara', 'said', 'vito', 'tom']) GIVEN_NAMES.delete(w);

// Matched on accent-free text. Latin legal forms, then Greek and Cyrillic ones.
const LEGAL = new RegExp(`(?:^|[\\s,.;:"'„”“()/&-])(?:${[
    'g\\.?\\s?m\\.?\\s?b\\.?\\s?h', 'ges\\.?\\s?m\\.?\\s?b\\.?\\s?h', '(?:\\w*gesellschaft|\\w*genossenschaft)', 'm\\.?\\s?b\\.?\\s?h', 'ag', 'kg', 'kgaa', 'ohg', 'og', 'ug', 'gbr', 'se', 'part\\s?g(?:\\s?mbb)?', 'partgmbb', 'eg', 'e\\.g\\.', 'stiftung',
    's\\.?\\s?a\\.?\\s?s?\\.?\\s?u?', 's\\.?\\s?a\\.?\\s?r\\.?\\s?l\\.?\\s?u?', 'eurl', 'snc', 's\\.n\\.c\\.?', 'sci', 'scop', 'scp', 'selarl', 'gie', 'scic', 'sasu',
    's\\.?\\s?l\\.?\\s?(?:[upln]\\.?|n\\.?e\\.?|p\\.?u\\.?)?', 's\\.?\\s?r\\.?\\s?l\\.?\\s?[su]?', 's\\.?\\s?p\\.?\\s?a', 'scarl', 's\\.?\\s?c\\.?\\s?a\\.?\\s?r\\.?\\s?l', 'soc\\.?\\s?coop', 'societa', 'sociedad', 's\\.?\\s?coop', 's\\.?a\\.?t', 'l\\.?d\\.?a', 'limitada', 'unipessoal',
    'ltd', 'limited', 'plc', 'llp', 'llc', 'l\\.?p', 'inc', 'corp(?:oration)?', 'dac', 'clg', 'teoranta', 'teo',
    'b\\.?\\s?v\\.?(?:b\\.?a\\.?)?', 'n\\.?\\s?v', 'v\\.?o\\.?f', 'cvba', 'sprl', 'asbl', 'vzw',
    'a\\s?/\\s?s', 'aps', 'i\\s?/\\s?s', 'p\\s?/\\s?s', 'as', 'asa', 'ab', 'aktiebolag', 'aktiebolaget', 'hb', 'kb', 'oy', 'oyj', 'ab', 'ky', 'ay', 'osk', 'ry',
    'sp\\.?\\s?z\\s?\\.?\\s?o', 'spolk\\w*', 's\\.?\\s?k\\.?\\s?a', 'sp\\.?\\s?[kj]', 'spoldzieln\\w*', 's\\.\\s?a',
    's\\.?\\s?r\\.?\\s?o', 'a\\.?\\s?s', 'v\\.?\\s?o\\.?\\s?s', 'k\\.?\\s?s', 'spol', 'spolecnost', 'o\\.?p\\.?s', 'z\\.?\\s?s', 'z\\.?\\s?u',
    'd\\.?\\s?o\\.?\\s?o', 'd\\.?\\s?d', 'j\\.?\\s?d\\.?\\s?o\\.?\\s?o', 'z\\.?\\s?o\\.?\\s?o', 'k\\.?\\s?d',
    'kft', 'zrt', 'nyrt', 'bt', 'korlatolt', 'reszvenytarsasag', '\\w*tarsasag', 'uab', 'mb', 'ab', 'vsi', 'sia', 'sabiedriba', 'ou', 'osauhing', 'aktsiaselts', 'mtu', 's\\.?\\s?c\\.?\\s?s', 's\\.?c\\.?a',
].join('|')})\\.?(?=$|[\\s,.;:"'„”“()/&-])`, 'i');
const LEGAL_GREEK = /(?:^|[\s,."«»()])(?:Α\.?\s?Ε\.?(?:\s?Β\.?\s?Ε)?|Α\.?Φ\.?Ε\.?Β\.?Ε|Ε\.?\s?Π\.?\s?Ε|Ι\.?\s?Κ\.?\s?Ε|Ι\.?\s?Κ\.?\s?Ε|Ο\.?\s?Ε|Ε\.?\s?Ε|ΕΤΑΙΡ\p{L}*|ΜΟΝΟΠΡΟΣΩΠΗ)(?=$|[\s,."«»()])/iu;
const LEGAL_CYRILLIC = /(?:^|[\s,."„“])(?:Е?ООД|Е?АД|ДЗЗД|СД|КД|КООПЕРАЦИЯ|СДРУЖЕНИЕ|ДРУЖЕСТВО|ФОНДАЦИЯ)(?=$|[\s,."„“])/iu;
// Public bodies, foundations, associations and institutes are often named after a person.
const INSTITUTION = /\b(?:foundation|fondation|fondazione|fundacion|fundacja|fundatia|stift\w*|associa\w*|asocia\w*|stowarzyszenie|verein|institut\w*|istituto|instytut|universi\w*|uniwersytet|hospital|hopital|ospedale|szpital|spitalul|krankenhaus|clinique|klinik\w*|museum|musee|museo|muzeum|school|ecole|escola|skola|bank|banque|banca|caisse|mutuelle|consorzio|consorcio|cooperativ\w*|zavod|ustanova|ministr?\w*|municip\w*|commune|agencia|agentia|france|espana|italia|polska|romania|belgium|deutschland|europe|group|groupe|holding|corporation|company|compagnie|compania)\b/i;
const SOLE_TRADER = /(?:^|\s)(?:tmi|toiminimi|e\.\s?u\.?|inh\.|osvc|szkp|pfa|p\.f\.a\.?|persoana fizica\b.*|intreprindere individuala|praktyka (?:lekarska|pielegniarska)|autonomo|einzelunternehmen|e\.\s?i\.|auto-?entrepreneur)(?=$|[\s,;.])/i;
const TITLE = /^(?:mr|mrs|ms|mme|mlle|herr|frau|sig|sig\.ra|dott|dott\.ssa|dr|avv|arch|ing|geom|prof|mgr|architetto|ingegnere|fysioterapeutti|don|dona)\b\.?\s+(?=\S+\s+\S+)/i;
const SURNAME = /(?:^|\s)(?:\p{L}{3,}(?:(?<!hyg)iene|aite|yte|ute|avicius|evicius|owicz|ewicz|kiewicz|czyk|owsk[ia]|ewsk[ia]|escu))(?=$|[\s,])/iu;

// `flagged` is TED's own natural-person indicator for this winner, when published.
export function isNaturalPerson(raw, { flagged = false, country = '' } = {}) {
    const name = String(raw || '').replace(/&amp;/g, '&').replace(/_\d+$/, '').replace(/\s+/g, ' ').trim();
    if (!name) return false;
    const f = fold(name);
    if (SOLE_TRADER.test(f) || /^EI\s/.test(f)) return true;
    // INSEE notation for natural persons: "DUPONT*JEAN/".
    if (/\p{L}\s?\*\s?\/?\p{L}[\p{L}\s-]*\//u.test(f)) return true;
    if (country === 'HUN' && /\be\.?\s?v\.?$/i.test(f)) return true;
    if (country === 'SVN' && /\bs\.?\s?p\.?(?=$|[\s,])/i.test(f)) return true;
    if (country === 'BGR' && /^["„]?ЕТ\s/u.test(name)) return true;
    // A civil-law partnership (s.c.) is a contract between natural persons: not counted as a legal form.
    if (LEGAL.test(f) || LEGAL_GREEK.test(f) || LEGAL_CYRILLIC.test(name)) return false;
    if (flagged) return true;
    const words = f.toLowerCase().split(/[^\p{L}]+/u).filter((w) => w.length > 1);
    if (words.length < 2) return false;
    if (INSTITUTION.test(f)) return false;
    if (TITLE.test(f)) return true;
    return words.some((w) => GIVEN_NAMES.has(w)) || SURNAME.test(f);
}
