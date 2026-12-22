import type {Source} from './api';
import type {Locale} from './i18n';

const adult='International Adult Figure Skating Competitions Technical Announcement';
const handbook='Technical Panel Handbook, Single Skating';

export function isSportsRules2026(source:Source){
 return source.document==='ISU Sports Rules — Figure Skating' && source.version==='2026-06-12';
}

export function isApplicationSource(source:Source){
 return source.document==='Skating Program Lab input contract';
}

export function edition(source:Source,locale:Locale){
 if(isApplicationSource(source))return '';
 if(!/^\d{4}-\d{2}-\d{2}$/.test(source.version))return source.version;
 return new Intl.DateTimeFormat(locale==='en'?'en-GB':locale,{dateStyle:'long',timeZone:'UTC'}).format(new Date(source.version));
}

// One page or rule of a document with its topics.
interface Citation {page:string;topics:string[]}
const line=({page,topics}:Citation)=>[page,...topics].join(' · ');

// Match the complete citation, including its scope. The same page can also cover deductions.
function citations(source:Source,locale:Locale,finding?:string):Citation[]|null{
 const {document,version,location}=source;
 const tr=(en:string,de:string,ru:string)=>({en,de,ru})[locale];
 const pages=(numbers:string)=>tr(/[–,]/.test(numbers)?'pp.':'p.','S.','с.')+' '+numbers;
 const rule=(number:number)=>tr('Rule','Regel','Правило')+' '+number;
 const at=(page:string,...topics:string[]):Citation=>({page,topics});
 if(document===adult && version==='2026-07-16'){
  for(const [name,n] of Object.entries({Bronze:'11',Silver:'10',Gold:'9',Masters:'8'})){
   const page=pages(n);
   switch(location){
    case 'p. '+n:
    case 'p. 6, time deductions; p. '+n+', required duration':
    case 'p. 11, Bronze fall deductions':return null;
    case 'p. '+n+', '+name+' Free Skating, jumps':
     if(finding==='eligibility' && name==='Bronze')
      return [at(page,tr('Only single jumps other than Axel are permitted.','Nur einfache Sprünge außer Axel sind erlaubt.','Разрешены только одинарные прыжки, кроме акселя.'))];
     if(finding==='jump_exact')return [at(page,tr('Each listed jump can occur at most twice.','Jeder gelistete Sprung ist höchstens zweimal erlaubt.','Каждый прыжок из списка разрешён не более двух раз.'))];
     if(finding)return [at(page,tr('Jump requirements','Sprungregeln','Требования к прыжкам'))];
     return [at(page,tr('Jumps and repetitions','Sprünge und Wiederholungen','Прыжки и повторы'))];
    case 'p. '+n+', Free Skating, spins and level cap; p. 4, precedence':
     return [at(page,tr('Spin types and levels','Pirouettenarten und Level','Виды и уровни вращений')),at(pages('4'),tr('Rule precedence','Regelvorrang','Приоритет правил'))];
    case 'p. '+n+', Free Skating, step sequence eligibility, movement requirements and level cap; p. 4, precedence':
     return [at(page,tr('Step sequence','Schrittfolge','Дорожка шагов'))];
    case 'p. '+n+', Free Skating, choreographic spin and sequence eligibility and counts; p. 4, precedence':
     return [at(page,tr('Choreographic spins and sequences','Choreografische Pirouetten und Sequenzen','Хореографические вращения и последовательности'))];
   }
  }
 }
 if(isSportsRules2026(source)){
  const combinations=at(rule(610)+', '+pages('65'),tr('Jump combinations','Sprungkombinationen','Каскады прыжков'));
  const limits=at(rule(612)+', '+pages('70–71'),tr('Jump repetitions and credit','Sprungwiederholungen und Wertung','Повторы прыжков и зачёт'));
  switch(location){
   case 'pp. 50–51, Rule 502, Senior Free Skating duration and tolerance':
   case 'pp. 11–12, Rule 353.1.n; pp. 50–51, Rule 502':
   case 'pp. 11–12, Rule 353.1.n, progressive Senior fall deductions; p. 51, Rule 503':return null;
   case 'p. 65, Rule 610, jump combinations':return [combinations];
   case 'p. 65, Rule 610, jump combinations; p. 71, Rule 612':
    return [combinations,at(rule(612)+', '+pages('71'),tr('Jump sequences','Sprungsequenzen','Комбинации прыжков'))];
   case 'p. 70, Rule 612, Senior well-balanced program':return [at(rule(612)+', '+pages('70'),tr('Required elements','Pflichtelemente','Обязательные элементы'))];
   case 'pp. 71–72, Rule 612, spins, steps and choreography':
   case 'pp. 70–71, Rule 612, three distinct spins, combination and flying roles, six/ten revolutions':
   case 'pp. 70–71, Rule 612, Senior step sequence and full ice surface':
   case 'pp. 70–72, Rule 612, choreographic spin and sequence':
    return [at(rule(612)+', '+pages('70–72'),tr('Spins, steps and choreography','Pirouetten, Schritte und Choreografie','Вращения, шаги и хореография'))];
   case 'p. 71, Rule 612, compounds, Euler and repetitions; p. 70, individual jumps':
   case 'p. 71, Rule 612, compounds, Euler and repetitions; p. 70, individual jumps; repeated triple, quad and quint types':
    return [at(rule(612)+', '+pages('70–71'),tr('Jump compounds, Euler and repetitions','Sprungverbindungen, Euler und Wiederholungen','Каскады, комбинации, ойлер и повторы'))];
   case 'Rule 612, General remarks for all singles Free Programs, pp. 70-71; same-kind limit':return [limits];
  }
 }
 if(document==='ISU Communication 2786' && version==='2026-06-02' && location==='Single SOV rows; linked table edition')
  return [at(pages('2–9, 14'),tr('Base values for jumps, spins and sequences','Basiswerte für Sprünge, Pirouetten und Folgen','Базовая стоимость прыжков, вращений и дорожек'))];
 if(document==='ISU Communication 2788' && version==='2026-05-19'){
  if(location==='pp. 12, 14, 16, GOE limits and reductions')return null;
  if(location==='p. 3, jump sequences')return [at(pages('3'),tr('Jump sequences','Sprungsequenzen','Комбинации прыжков'))];
  if(!['pp. 2–5, spin and step levels, feature credit and recognition',
       'pp. 2, 4–5, Single spin and step level features and recognition',
       'pp. 2, 4-5, Single spin feature credit, reuse, quotas and level 4'].includes(location))return [at(location)];
  return [at(pages('2–5'),tr('Spin and step levels','Level für Pirouetten und Schritte','Уровни вращений и дорожек шагов'))];
 }
 if(document==='ISU Handbook for Referees and Judges' && version==='2026-05-19' && location==='pp. 2-6, GOE and calls')return null;
 if(document===handbook && version==='2026-07-15'){
  if(location==='pp. 14–25, spins, steps and choreography')
   return [at(pages('14–25'),tr('Spins, steps and choreography','Pirouetten, Schritte und Choreografie','Вращения, шаги и хореография'))];
  if(location==='pp. 6–25, spin/sequence recognition; pp. 30–33, jump repetition and calls')
   return [at(pages('6–25'),tr('Spin and sequence recognition','Anerkennung von Pirouetten und Folgen','Зачёт вращений и дорожек')),
    at(pages('30–33'),tr('Jump repetitions and calls','Sprungwiederholungen und Entscheidungen','Повторы и определение прыжков'))];
  if(location==='pp. 2, 6, 25, 30-33, recognition and calls')
   return [at(pages('14–25'),tr('Spin and sequence recognition','Anerkennung von Pirouetten und Folgen','Зачёт вращений и дорожек')),
    at(pages('2'),tr('Elements without value','Elemente ohne Wert','Элементы без стоимости')),
    at(pages('6, 30–33'),tr('Jump calls','Sprungentscheidungen','Определение прыжков'))];
 }
 if(document==='Technical Committee Q&A 3' && version==='2026-10-08'){
  if(location==='p. 1, Q2–4, starred jumps and repetition order')
   return [at(pages('1'),tr('Question 2, starred jumps in execution order','Frage 2, Sprünge mit Stern in Laufreihenfolge','Вопрос 2, прыжки со звёздочкой в порядке исполнения'))];
  if(location==='p. 1 Q2-4, starred jumps')
   return [at(pages('1'),tr('Question 2, starred jumps','Frage 2, Sprünge mit Stern','Вопрос 2, прыжки со звёздочкой'))];
 }
 if(isApplicationSource(source)){
  if(version==='issue-39' && location==='ListedJump, rotation count')
   return [at(tr('Each listed jump has a positive rotation count.','Jeder gelistete Sprung hat mehr als null Umdrehungen.','Число оборотов каждого прыжка из списка больше нуля.'))];
  return null;
 }
 return [at(location)];
}

export function topic(source:Source,locale:Locale,finding?:string){
 return citations(source,locale,finding)?.map(line).join(' · ')??null;
}

// One entry for each edition of a document. Each page reference occurs once, on its own line, with all its topics.
export function references(sources:Source[],locale:Locale){
 const groups=new Map<string,{source:Source;pages:Map<string,Set<string>>}>();
 for(const original of sources){
  if(isApplicationSource(original))continue;
  const document=original.document==='ISU '+handbook?handbook:original.document;
  const source={...original,document};
  const cited=citations(source,locale);
  if(!cited)continue;
  const key=JSON.stringify([document,source.version]);
  const {pages}=groups.get(key)??groups.set(key,{source,pages:new Map()}).get(key)!;
  for(const {page,topics} of cited)pages.set(page,new Set([...pages.get(page)??[],...topics]));
 }
 return [...groups.values()].map(({source,pages})=>({
  ...source,location:[...pages].map(([page,topics])=>line({page,topics:[...topics]})).join('\n')
 }));
}
