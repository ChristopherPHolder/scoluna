import type { Locale } from '../../../core/messages';
import type { SkillId } from '../../../core/skills/skills';

/**
 * Other words for what a game practises, as grown-ups and children look for it: "multiplication"
 * for the times tables, "geometry" for shapes. The names of the games, their descriptions, topics
 * and skills are searched anyway, so only words that stand in none of them belong here.
 */
type Words = Readonly<Record<Locale, string>>;
const words = (en: string, de: string, es: string, fr: string): Words => ({ en, de, fr, es });

const PLUS = words(
  '+ plus add addition sum sums maths math arithmetic',
  '+ plus addieren addition dazu rechnen kopfrechnen mathe',
  '+ más suma sumas sumar calcular matemáticas mates',
  '+ plus addition ajouter somme calcul calculer maths',
);
const MINUS = words(
  '- minus subtract subtraction maths math arithmetic',
  '- minus subtrahieren subtraktion abziehen wegnehmen rechnen kopfrechnen mathe',
  '- menos resta restas restar calcular matemáticas mates',
  '- moins soustraction enlever calcul calculer maths',
);
const TIMES = words(
  '× x multiply multiplication times tables maths math',
  '× x mal malnehmen multiplizieren multiplikation einmaleins 1x1 rechnen mathe',
  '× x por multiplicar multiplicación multiplicaciones tablas matemáticas mates',
  '× x fois multiplier multiplication tables calcul maths',
);
const SHARE = words(
  '÷ : divide division sharing remainder maths math',
  '÷ : geteilt teilen dividieren division rest rechnen mathe',
  '÷ : dividir división divisiones entre repartir resto matemáticas mates',
  '÷ : divisé diviser division partager reste calcul maths',
);
const both = (a: Words, b: Words): Words =>
  words(`${a.en} ${b.en}`, `${a.de} ${b.de}`, `${a.es} ${b.es}`, `${a.fr} ${b.fr}`);
const SUMS = both(PLUS, MINUS);
const GEOMETRY = words('geometry', 'geometrie', 'geometría', 'géométrie');
const LOGIC = words(
  'logic puzzle riddle think clever strategy',
  'logik logisch rätsel knobeln denken strategie',
  'lógica acertijo rompecabezas pensar estrategia',
  'logique énigme réfléchir stratégie',
);
const SCIENCE = words(
  'science physics experiment technology',
  'sachkunde physik experiment technik naturwissenschaft',
  'ciencia ciencias física experimento tecnología',
  'sciences physique expérience technique',
);

export const SEARCH_WORDS: Readonly<Partial<Record<SkillId, Words>>> = {
  amounts: words('count counting dots', 'zählen anzahl punkte', 'contar puntos', 'compter points'),
  compare: words(
    '< > = bigger smaller greater less than equal',
    '< > = größer kleiner gleich mehr weniger vergleich',
    '< > = mayor menor igual más menos',
    '< > = supérieur inférieur égal grand petit',
  ),
  ten: PLUS,
  plus20: PLUS,
  minus20: MINUS,
  sums20: SUMS,
  steps: words(
    'counting skip count rhythm music',
    'zählen zahlenfolge rhythmus musik',
    'contar series ritmo música',
    'compter suites rythme musique',
  ),
  order: words(
    'number line counting to 100',
    'zahlenstrahl hunderterfeld hundertertafel zählen',
    'recta numérica contar',
    'droite numérique compter',
  ),
  place: words(
    'place value hundreds thousand',
    'stellenwert hunderter tausender',
    'valor posicional centenas millar',
    'numération centaines millier',
  ),
  plus100: PLUS,
  minus100: MINUS,
  sums100: SUMS,
  missing: SUMS,
  doubles: words('double half halve twice', 'doppelt hälfte halb', 'doble mitad', 'double moitié'),
  times: TIMES,
  share: SHARE,
  longTimes: TIMES,
  longShare: SHARE,
  bigNumbers: words('thousand large', 'tausend große', 'mil grandes', 'mille grands'),
  aboutNumbers: words(
    'round rounding estimate guess',
    'runden schätzen ungefähr',
    'redondear estimar',
    'arrondir estimer',
  ),
  mixed: both(SUMS, both(TIMES, SHARE)),
  stories: both(
    SUMS,
    words(
      'word problem text story theater theatre',
      'textaufgabe sachaufgabe geschichte theater',
      'problema historia teatro',
      'problème histoire théâtre',
    ),
  ),
  money: words(
    'coins euro cent shop shopping pay price',
    'münzen euro cent einkaufen bezahlen laden preis',
    'monedas euro céntimo tienda comprar pagar precio',
    'pièces euro centime magasin acheter payer prix',
  ),
  investing: words(
    'money save business coins',
    'geld sparen wirtschaft münzen bauernhof',
    'dinero ahorrar negocio monedas granja',
    'argent épargner économie pièces ferme',
  ),
  codes: words(
    'code spy secret cipher letters abc',
    'code geheim geheimschrift spion buchstaben abc',
    'código espía secreto letras abc',
    'code espion secret lettres abc',
  ),
  time: words(
    'clock watch hour minute half past o’clock',
    'uhr uhrzeit stunde minute halb viertel',
    'reloj hora minuto media cuarto',
    'horloge montre heure minute demie quart',
  ),
  calendar: words(
    'date birthday season year january monday',
    'datum geburtstag jahreszeit jahr wochentag monat',
    'fecha cumpleaños estación año semana mes',
    'date anniversaire saison année semaine mois',
  ),
  length: words(
    'measure ruler centimetre cm metre mm long',
    'messen lineal zentimeter cm meter mm länge',
    'medir regla centímetro cm metro mm largo',
    'mesurer règle centimètre cm mètre mm long',
  ),
  weight: words(
    'scale kilogram kg gram litre heavy weigh',
    'waage gewicht kilogramm kg gramm liter schwer wiegen',
    'balanza peso kilogramo kg gramo litro pesado',
    'balance poids kilogramme kg gramme litre lourd',
  ),
  area: GEOMETRY,
  perimeter: GEOMETRY,
  areaPerimeter: GEOMETRY,
  fractions: words(
    'fraction half quarter third pizza share',
    'bruch bruchrechnen hälfte viertel drittel pizza',
    'fracción mitad cuarto tercio',
    'fraction moitié quart tiers',
  ),
  data: words(
    'chart graph statistics diagram table',
    'diagramm tabelle statistik daten',
    'gráfico estadística tabla datos',
    'graphique statistiques tableau données',
  ),
  chance: words(
    'luck probability dice odds',
    'glück zufall wahrscheinlichkeit würfel',
    'suerte azar probabilidad dado',
    'chance hasard probabilité dé',
  ),
  combinations: words(
    'combine probability',
    'kombinieren kombinatorik',
    'combinar combinaciones',
    'combiner combinaisons',
  ),
  patterns: words(
    'pattern sequence colours',
    'muster reihe folge farben',
    'patrón serie secuencia colores',
    'motif suite couleurs',
  ),
  shapes: both(
    GEOMETRY,
    words(
      'mirror symmetry cube triangle square circle',
      'spiegel symmetrie würfel dreieck quadrat kreis',
      'espejo simetría cubo triángulo cuadrado círculo',
      'miroir symétrie cube triangle carré cercle',
    ),
  ),
  routes: words(
    'coding programming directions arrows robot',
    'programmieren richtung pfeile rechts links weg',
    'programar direcciones flechas derecha izquierda',
    'programmer directions flèches droite gauche',
  ),
  networks: both(LOGIC, words('maze path colouring', 'weg malen labyrinth', 'camino pintar', 'chemin peindre')), // prettier-ignore
  foresight: both(LOGIC, words('maze sliding', 'labyrinth schieben', 'laberinto deslizar', 'labyrinthe glisser')), // prettier-ignore
  logic: LOGIC,
  memory: words(
    'remember memorise memory',
    'merken gedächtnis erinnern memory',
    'recordar memorizar memoria',
    'retenir mémoriser mémoire',
  ),
  planets: words(
    'space solar system astronomy rocket sun moon earth mars',
    'weltall weltraum sonnensystem astronomie rakete sonne mond erde mars',
    'espacio sistema solar astronomía cohete sol luna tierra marte',
    'espace système solaire astronomie fusée soleil lune terre mars',
  ),
  geography: words(
    'geography map countries continents cities oceans animals',
    'erdkunde geografie karte länder kontinente städte meere tiere',
    'geografía mapa países continentes ciudades océanos animales',
    'géographie carte pays continents villes océans animaux',
  ),
  fitting: both(GEOMETRY, words('jigsaw tangram puzzle', 'puzzle tangram', 'puzle tangram', 'puzzle tangram')), // prettier-ignore
  deduction: both(LOGIC, words('detective', 'detektiv', 'detective', 'détective')),
  coordinates: words(
    'grid battleship map search',
    'gitter schiffe versenken karte suchen',
    'cuadrícula hundir la flota mapa buscar',
    'grille bataille navale carte chercher',
  ),
  machines: both(SCIENCE, LOGIC),
  features: both(LOGIC, words('set look attention', 'hinschauen aufmerksamkeit konzentration', 'atención observar', 'attention observer')), // prettier-ignore
  rules: LOGIC,
  spelling: words(
    'letters alphabet abc write writing crossword english language',
    'buchstaben alphabet abc schreiben rechtschreibung kreuzworträtsel deutsch sprache',
    'letras alfabeto abc escribir ortografía crucigrama lengua',
    'lettres alphabet abc écrire orthographe mots croisés français',
  ),
  reading: words(
    'read letter story language comprehension',
    'lesen text brief leseverständnis deutsch sprache',
    'leer texto carta comprensión lengua',
    'lire texte lettre compréhension français',
  ),
  body: both(SCIENCE, words('biology doctor skeleton heart animals', 'biologie arzt skelett herz tiere', 'biología médico esqueleto corazón animales', 'biologie médecin squelette cœur animaux')), // prettier-ignore
  nature: both(SCIENCE, words('biology animal fox frog plant', 'biologie tier fuchs frosch pflanze', 'biología animal zorro rana planta', 'biologie animal renard grenouille plante')), // prettier-ignore
  electricity: both(SCIENCE, words('electricity electric battery lamp wire', 'strom elektrizität elektrisch batterie lampe kabel', 'electricidad eléctrico pila lámpara cable', 'électricité électrique pile lampe câble')), // prettier-ignore
  history: words(
    'past dinosaurs knights romans timeline old',
    'vergangenheit dinosaurier ritter römer zeitstrahl früher',
    'pasado dinosaurios caballeros romanos línea del tiempo',
    'passé dinosaures chevaliers romains frise chronologique',
  ),
  light: both(SCIENCE, words('mirror laser', 'spiegel laser', 'espejo láser', 'miroir laser')),
  gears: both(SCIENCE, words('gear wheel', 'zahnrad getriebe rad', 'rueda engranaje', 'roue engrenage')), // prettier-ignore
  floating: both(SCIENCE, words('swim water boat ship', 'schwimmen wasser boot schiff', 'flotar agua barco', 'nager eau bateau')), // prettier-ignore
};
