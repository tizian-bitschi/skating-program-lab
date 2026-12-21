import type {Locale} from './i18n';

// Adult announcement (16 July 2026), pp. 8–11. Sports Rules (12 June 2026),
// Rules 610 and 612. The service alone assesses the program.
const summaries={
 en:{
  downgrade:'W(1A<<) meets this requirement. W alone has no supported classification.',
  adult:'Maximum: 3 per jump kind across classes, 2 per exact jump.',
  seniorLimit:'Maximum: 3 per jump kind, 2 per exact double or higher. Repeat at most two triple or higher codes, only one of them a quad or quint. Two solos of the same triple or higher: 80% for the second.',
  connections:'Maximum: 2 combinations or 1 combination without Euler and 1 sequence. Up to 3 listed jumps in one, 2 in the other. Sequence: direct step into Axel as jump 2 or 3. Euler: once between listed jumps, no change of foot, no jump place or value.',
  spins:'Use different abbreviations.',
  bronze:['Maximum: 4 jump elements. Singles except Axel. Ignore W.','Optional: up to 2 one-position spins. Change of foot optional. Not allowed: flying entry or combination spins. Maximum: level 1.','Optional: ChSq1. Not allowed: StSq, ChSp1.','Maximum: 1 combination of 2 jumps. Not allowed: jump sequences and Euler.'],
  silver:['Maximum: 4 jump elements. Singles including Axel. W counts as 1A<<.','Required: one nonflying one-position spin, with or without change of foot. Optional: second spin of any type, including ChSp1. Maximum: level 2 for regular spins.','Optional: ChSq1. Not allowed: StSq.'],
  gold:['Maximum: 5 jump elements. Singles and 2T, 2S, 2Lo. W counts as 1A<<.','Required: nonflying combination with change of foot, flying spin with or without change of foot and ChSp1. Maximum: level 3 for regular spins.','Optional: StSq through level 2 with a skating movement. Not allowed: ChSq1.'],
  masters:['Maximum: 5 jump elements. Singles and doubles. Required: Axel.','Required: nonflying combination with or without change of foot, flying spin without change of foot and ChSp1. Maximum: level 4 for regular spins.','Optional: StSq through level 4. Not allowed: ChSq1.'],
  senior:['Maximum: 6 jump elements. Singles through quadruples and solo quintuples except 5A. Required: Axel.','Required: combination (flying entry and change of foot optional), separate flying spin without change of foot or position and ChSp1. Maximum: level 4 for regular spins.','Required: StSq and ChSq1. Maximum: level 4 for StSq.']
 },
 de:{
  downgrade:'W(1A<<) erfüllt diese Pflicht. W allein kann der Planer nicht einordnen.',
  adult:'Maximal 3 je Sprungart über alle Drehzahlen, davon 2 je Sprungcode.',
  seniorLimit:'Maximal 3 je Sprungart, ab Doppelsprung 2 je Code. Ab Dreifachsprung maximal 2 Codes wiederholen, davon nur einen Vierfach- oder Fünffachsprung. Bei zwei gleichen Solos ab Dreifachsprung zählt der zweite zu 80 %.',
  connections:'Maximal 2 Kombinationen oder 1 Kombination ohne Euler und 1 Sequenz. Maximal 3 gelistete Sprünge in einem Element, 2 im anderen. Sequenz: direkter Schritt zum Axel als 2. oder 3. Sprung. Euler: einmal zwischen gelisteten Sprüngen, ohne Fußwechsel, ohne Sprungplatz oder Wert.',
  spins:'Verschiedene Kürzel verwenden.',
  bronze:['Maximal 4 Sprungelemente. Einfachsprünge außer Axel. W zählt nicht.','Optional: maximal 2 Pirouetten in je einer Position. Fußwechsel erlaubt. Nicht erlaubt: Einsprung und Kombinationspirouetten. Maximal Level 1.','Optional: ChSq1. Nicht erlaubt: StSq, ChSp1.','Maximal 1 Kombination aus 2 Sprüngen. Nicht erlaubt: Sprungsequenzen und Euler.'],
  silver:['Maximal 4 Sprungelemente. Einfachsprünge einschließlich Axel. W zählt als 1A<<.','Erforderlich: eine Pirouette in einer Position ohne Einsprung, mit oder ohne Fußwechsel. Optional: zweite Pirouette beliebiger Art, auch ChSp1. Maximal Level 2 für reguläre Pirouetten.','Optional: ChSq1. Nicht erlaubt: StSq.'],
  gold:['Maximal 5 Sprungelemente. Einfachsprünge und 2T, 2S, 2Lo. W zählt als 1A<<.','Erforderlich: Kombinationspirouette mit Fußwechsel ohne Einsprung, Pirouette mit Einsprung und optionalem Fußwechsel sowie ChSp1. Maximal Level 3 für reguläre Pirouetten.','Optional: StSq bis Level 2 mit Kürbewegung. Nicht erlaubt: ChSq1.'],
  masters:['Maximal 5 Sprungelemente. Einfach- und Doppelsprünge. Erforderlich: Axel.','Erforderlich: Kombinationspirouette ohne Einsprung mit optionalem Fußwechsel, Pirouette mit Einsprung ohne Fußwechsel und ChSp1. Maximal Level 4 für reguläre Pirouetten.','Optional: StSq bis Level 4. Nicht erlaubt: ChSq1.'],
  senior:['Maximal 6 Sprungelemente. Einfach- bis Vierfachsprünge und fünffache Solosprünge außer 5A. Erforderlich: Axel.','Erforderlich: Kombinationspirouette (Einsprung und Fußwechsel optional), eigene Pirouette mit Einsprung ohne Fuß- oder Positionswechsel und ChSp1. Maximal Level 4 für reguläre Pirouetten.','Erforderlich: StSq und ChSq1. Maximal Level 4 für StSq.']
 },
 ru:{
  downgrade:'W(1A<<) выполняет это требование. Планировщик не распознаёт отдельный W.',
  adult:'Максимум 3 прыжка каждого вида при любом числе оборотов, из них 2 с одним кодом.',
  seniorLimit:'Максимум 3 прыжка каждого вида, начиная с двойных — 2 с одним кодом. Начиная с тройных можно повторить до 2 кодов, из них только один четверной или пятерной. При двух одинаковых сольных прыжках от тройного и выше второй получает 80 %.',
  connections:'Максимум 2 каскада или 1 каскад без ойлера и 1 комбинация. До 3 зачётных прыжков в одном элементе и 2 в другом. В комбинации нужен прямой шаг на аксель вторым или третьим прыжком. Ойлер (Eu) — один раз между зачётными прыжками без смены ноги. Он не занимает место прыжка и не даёт баллов.',
  spins:'Используйте разные коды вращений.',
  bronze:['Максимум 4 прыжковых элемента. Одинарные прыжки, кроме акселя. W не учитывается.','По желанию: до 2 вращений в одной позиции. Смена ноги разрешена. Запрещены прыжок во вращение и комбинированные вращения. Максимум уровень 1.','По желанию: ChSq1. Запрещены StSq и ChSp1.','Максимум 1 каскад из 2 прыжков. Запрещены комбинации прыжков и ойлер (Eu).'],
  silver:['Максимум 4 прыжковых элемента. Одинарные прыжки, включая аксель. W считается как 1A<<.','Обязательно: одно вращение в одной позиции без прыжка, со сменой ноги или без неё. По желанию: второе вращение любого типа, включая ChSp1. Максимум уровень 2 для обычных вращений.','По желанию: ChSq1. Запрещена StSq.'],
  gold:['Максимум 5 прыжковых элементов. Одинарные прыжки и 2T, 2S, 2Lo. W считается как 1A<<.','Обязательны комбинированное вращение со сменой ноги без прыжка, прыжок во вращение со сменой ноги или без неё и ChSp1. Максимум уровень 3 для обычных вращений.','По желанию: StSq до уровня 2 с движением скольжения. Запрещена ChSq1.'],
  masters:['Максимум 5 прыжковых элементов. Одинарные и двойные прыжки. Обязателен аксель.','Обязательны комбинированное вращение без прыжка со сменой ноги или без неё, прыжок во вращение без смены ноги и ChSp1. Максимум уровень 4 для обычных вращений.','По желанию: StSq до уровня 4. Запрещена ChSq1.'],
  senior:['Максимум 6 прыжковых элементов. От одинарных до четверных и отдельные пятерные, кроме 5A. Обязателен аксель.','Обязательны комбинированное вращение (прыжок и смена ноги по желанию), отдельный прыжок во вращение без смены ноги и позиции и ChSp1. Максимум уровень 4 для обычных вращений.','Обязательны StSq и ChSq1. Максимум уровень 4 для StSq.']
 }
};

export function categoryKey(label:string){
 if(label==='women'||label==='men')return 'senior';
 if(label==='bronze'||label==='silver'||label==='gold'||label==='masters')return label;
}

export function categorySummary(locale:Locale,label:string){
 const key=categoryKey(label);
 if(!key)return;
 const copy=summaries[locale];
 const [jumps,spins,other,connections]=copy[key];
 return {jumps:key==='masters'||key==='senior'?jumps+' '+copy.downgrade:jumps,spins:spins+' '+copy.spins,other,connections:connections??copy.connections,repetitions:key==='senior'?copy.seniorLimit:copy.adult};
}
