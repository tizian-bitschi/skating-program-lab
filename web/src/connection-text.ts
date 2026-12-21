import type {Locale} from './i18n';

export function jumpKind(locale:Locale,sequence:boolean){
 return {
  en:sequence?'Jump sequence':'Jump combination',
  de:sequence?'Sprungsequenz':'Sprungkombination',
  ru:sequence?'Комбинация прыжков':'Каскад прыжков'
 }[locale];
}

// The service key envelope is context + whole code + direct-step assumption.
// Compare the opaque whole suffix across categories; never parse its jump grammar.
export const connectionIdentity=(key:string)=>key.split(':').slice(3).join(':');
export const isJumpSequence=(key:string)=>key.endsWith(':true');
export const connectionCode=(key:string)=>key.split(':').at(-2)??key;
export const connectionText={
 en:{exclude:'Exclude connection',excluded:'Excluded',scope:'Only this whole connection is excluded. Its solo jumps and longer connections remain available.',sequence:'Direct step into Axel assumed',update:'Update suggestions',outdated:'Outdated',undo:'Undo exclusion',undone:'Exclusion undone.',program:'Program',value:'Credited BV'},
 de:{exclude:'Ausschließen',excluded:'Ausgeschlossen',scope:'Der Ausschluss gilt nur für die gewählte Sprungkombination oder Sprungsequenz. Die Solosprünge bleiben verfügbar.',sequence:'Direkter Schritt in den Axel angenommen',update:'Vorschläge aktualisieren',outdated:'Veraltet',undo:'Ausschluss rückgängig machen',undone:'Ausschluss rückgängig gemacht.',program:'Programm',value:'Angerechneter Basiswert'},
 ru:{exclude:'Исключить',excluded:'Исключено',scope:'Исключается только этот каскад или эта комбинация. Отдельные прыжки остаются доступны.',sequence:'Предполагается прямой шаг в аксель',update:'Обновить варианты',outdated:'Устарело',undo:'Отменить исключение',undone:'Исключение отменено.',program:'Программа',value:'Зачтённая базовая стоимость'}
};
