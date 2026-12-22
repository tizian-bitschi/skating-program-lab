export type Locale = 'de' | 'en' | 'ru';
export const keepForSuggestions={
 en:'Keep for suggestions',de:'Für Vorschläge behalten',ru:'Оставить в вариантах'
};
const catalog = {
 en: { category:'Category',language:'Language',limits:'My limits',jumps:'Jumps',spins:'Spins',other:'Steps & choreography',program:'Your program',results:'Program suggestions',empty:'No program entered.',noResults:'No calculation started.',on:'Enabled',off:'Off',basic:'Basic',none:'All permitted elements',unavailable:'Unavailable',repertoire:'Permitted repertoire',loading:'Loading repertoire…',failure:'The repertoire could not be loaded. Check the connection and try again.',retry:'Try again',source:'Rules and scoring table',permitted:'permitted elements',maximum:'Maximum',W:'Waltz jump',T:'Toe loop',S:'Salchow',Lo:'Loop',F:'Flip',Lz:'Lutz',A:'Axel',USp:'Upright spin',SSp:'Sit spin',CSp:'Camel spin',LSp:'Layback spin',CoSp:'Combination spin',flying:'flying entry',change:'change of foot',StSq:'Step sequence',ChSq:'Choreographic sequence',ChSp:'Choreographic spin',adult:'Adult',bronze:'Bronze',silver:'Silver',gold:'Gold',masters:'Masters',women:'Senior Women',men:'Senior Men' },
 de: { category:'Kategorie',language:'Sprache',limits:'Meine Grenzen',jumps:'Sprünge',spins:'Pirouetten',other:'Schritte & Choreo',program:'Dein Programm',results:'Programmvorschläge',empty:'Noch kein Programm eingegeben.',noResults:'Noch keine Berechnung gestartet.',on:'Aktiv',off:'Aus',basic:'Basis',none:'Alle erlaubten Elemente',unavailable:'Nicht verfügbar',repertoire:'Verfügbares Repertoire',loading:'Repertoire wird geladen…',failure:'Das Repertoire konnte nicht geladen werden. Verbindung prüfen und erneut versuchen.',retry:'Erneut versuchen',source:'Regeln und Wertungstabelle',permitted:'verfügbare Elemente',maximum:'Maximum',W:'Dreiersprung',T:'Toeloop',S:'Salchow',Lo:'Rittberger',F:'Flip',Lz:'Lutz',A:'Axel',USp:'Standpirouette',SSp:'Sitzpirouette',CSp:'Waagepirouette',LSp:'Himmelspirouette',CoSp:'Kombinationspirouette',flying:'Einsprung',change:'Fußwechsel',StSq:'Schrittfolge',ChSq:'Choreografische Sequenz',ChSp:'Choreografische Pirouette',adult:'Adult',bronze:'Bronze',silver:'Silber',gold:'Gold',masters:'Masters',women:'Senior Frauen',men:'Senior Männer' },
 ru: { category:'Категория',language:'Язык',limits:'Мои ограничения',jumps:'Прыжки',spins:'Вращения',other:'Шаги и хореография',program:'Ваша программа',results:'Варианты программы',empty:'Программа ещё не введена.',noResults:'Расчёт ещё не начат.',on:'Включено',off:'Выкл.',basic:'Базовый',none:'Максимум категории',unavailable:'Недоступно',repertoire:'Доступные элементы',loading:'Загрузка элементов…',failure:'Не удалось загрузить элементы. Проверьте соединение и повторите попытку.',retry:'Повторить',source:'Правила и таблица стоимости',permitted:'доступных элементов',maximum:'Максимум',W:'Перекидной',T:'Тулуп',S:'Сальхов',Lo:'Риттбергер',F:'Флип',Lz:'Лутц',A:'Аксель',USp:'Вращение стоя',SSp:'Волчок',CSp:'Либела',LSp:'Заклон',CoSp:'Комбинированное вращение',flying:'прыжок во вращение',change:'смена ноги',StSq:'Дорожка шагов',ChSq:'Хореографическая последовательность',ChSp:'Хореографическое вращение',adult:'Adult',bronze:'Бронза',silver:'Серебро',gold:'Золото',masters:'Мастерс',women:'Сеньоры, женщины',men:'Сеньоры, мужчины' }
};
export type TextKey = keyof typeof catalog.en;
export const text=(locale:Locale,key:TextKey)=>catalog[locale][key];
export function browserLocale():Locale { for(const language of navigator.languages){const locale=language.split('-')[0];if(locale==='de'||locale==='en'||locale==='ru')return locale;}return 'en'; }
export function baseValueFormatter(locale:Locale){
 const format=new Intl.NumberFormat(locale,{minimumFractionDigits:2,maximumFractionDigits:2});
 return (hundredths:number|null|undefined)=>hundredths==null?'—':format.format(hundredths/100);
}

export function formName(locale:Locale,id:string):string {
 if(id in catalog.en)return text(locale,id as TextKey);
 const suffix=['CoSp','USp','SSp','CSp','LSp'].find(s=>id.endsWith(s));
 if(!suffix)return id;
 const prefix=id.slice(0,-suffix.length);
 return [text(locale,suffix as TextKey),prefix.includes('F')?text(locale,'flying'):'',prefix.includes('C')?text(locale,'change'):''].filter(Boolean).join(', ');
}

// Jump codes already give the rotation class. Only spins and steps have levels.
// The two choreographic elements have one value. Their code always ends in 1.
export const formCode=(form:string)=>form==='ChSq'||form==='ChSp'?form+'1':form;
export function partLabel(locale:Locale,part:{form:string;level:number|null}):string {
 const {form,level}=part;
 const name=form==='Eu'?(locale==='ru'?'Ойлер':'Euler'):formName(locale,form);
 if(level==null||form==='ChSq'||form==='ChSp')return name;
 if(form.endsWith('Sp')||form==='StSq'){
  const label=locale==='ru'?'уровень':'Level';
  return name+' · '+label+' '+(level||'B');
 }
 return name;
}
