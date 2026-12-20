import type {Locale} from './i18n';

// Display text for docs/guide/categories.md, based on the 2026/27 Adult
// announcement pp. 8–11 and Senior Rule 612. Only the service assesses plans.
const summaries={
 en:{
  bronze:['Up to 4 jump elements. Singles except Axel.','Up to 2 one-position spins without flying entry, level 1 maximum.','ChSq1 optional.'],
  silver:['Up to 4 jump elements. Singles including Axel.','One nonflying one-position spin. A second spin is optional. Regular spins through level 2.','ChSq1 optional.'],
  gold:['Up to 5 jump elements. Singles and 2T, 2S, 2Lo.','Nonflying combination with change of foot, flying spin and ChSp1. Regular spins through level 3.','StSq optional through level 2.'],
  masters:['Up to 5 jump elements. Singles and doubles. Axel required.','Nonflying combination, flying spin without change of foot and ChSp1. Regular spins through level 4.','StSq optional through level 4.'],
  senior:['Up to 6 jump elements. Singles through quadruples and solo quintuples except quintuple Axel. Axel required.','Combination, separate flying spin without change of foot or position and ChSp1. Regular spins through level 4.','StSq and ChSq1 required. StSq through level 4.']
 },
 de:{
  bronze:['Bis zu 4 Sprungelemente. Einfachsprünge außer Axel.','Bis zu 2 Pirouetten in je einer Position ohne Einsprung, höchstens Level 1.','ChSq1 freiwillig.'],
  silver:['Bis zu 4 Sprungelemente. Einfachsprünge einschließlich Axel.','Eine Pirouette in einer Position ohne Einsprung. Zweite Pirouette freiwillig. Reguläre Pirouetten bis Level 2.','ChSq1 freiwillig.'],
  gold:['Bis zu 5 Sprungelemente. Einfachsprünge und 2T, 2S, 2Lo.','Kombinationspirouette mit Fußwechsel ohne Einsprung, Pirouette mit Einsprung und ChSp1. Reguläre Pirouetten bis Level 3.','StSq freiwillig bis Level 2.'],
  masters:['Bis zu 5 Sprungelemente. Einfach- und Doppelsprünge. Axel erforderlich.','Kombinationspirouette ohne Einsprung, Pirouette mit Einsprung ohne Fußwechsel und ChSp1. Reguläre Pirouetten bis Level 4.','StSq freiwillig bis Level 4.'],
  senior:['Bis zu 6 Sprungelemente. Einfach- bis Vierfachsprünge und fünffache Solosprünge außer fünffachem Axel. Axel erforderlich.','Kombinationspirouette, eigene Pirouette mit Einsprung ohne Fuß- oder Positionswechsel und ChSp1. Reguläre Pirouetten bis Level 4.','StSq und ChSq1 erforderlich. StSq bis Level 4.']
 },
 ru:{
  bronze:['До 4 прыжковых элементов. Одинарные прыжки, кроме акселя.','До 2 вращений в одной позиции без прыжка, до уровня 1.','ChSq1 по желанию.'],
  silver:['До 4 прыжковых элементов. Одинарные прыжки, включая аксель.','Одно вращение в одной позиции без прыжка. Второе вращение по желанию. Обычные вращения до уровня 2.','ChSq1 по желанию.'],
  gold:['До 5 прыжковых элементов. Одинарные прыжки и 2T, 2S, 2Lo.','Комбинированное вращение со сменой ноги без прыжка, прыжок во вращение и ChSp1. Обычные вращения до уровня 3.','StSq по желанию до уровня 2.'],
  masters:['До 5 прыжковых элементов. Одинарные и двойные прыжки. Аксель обязателен.','Комбинированное вращение без прыжка, прыжок во вращение без смены ноги и ChSp1. Обычные вращения до уровня 4.','StSq по желанию до уровня 4.'],
  senior:['До 6 прыжковых элементов. От одинарных до четверных и отдельные пятерные, кроме пятерного акселя. Аксель обязателен.','Комбинированное вращение, отдельный прыжок во вращение без смены ноги и позиции и ChSp1. Обычные вращения до уровня 4.','Обязательны StSq и ChSq1. StSq до уровня 4.']
 }
};

export function categorySummary(locale:Locale,label:string){
 const key=label==='women'||label==='men'?'senior':label;
 return Object.hasOwn(summaries[locale],key)?summaries[locale][key as keyof typeof summaries.en]:undefined;
}
