import { achievements, type Achievement } from './data'
const KEY='tam-v2-progress'
export type Attempt={scenarioId:string;safe:boolean;date:string;source?:'practice'|'pause-room'|'rapid';label?:string}
export type Progress={attempts:Attempt[];completedLessons:string[];completedCourses:string[];checklist:string[];daily:string[];roundsPlayed?:number;roundsBest?:number;completedQuizzes?:string[];anatomy?:{done:number;attempts:number}}
const empty:Progress={attempts:[],completedLessons:[],completedCourses:[],checklist:[],daily:[],roundsPlayed:0,roundsBest:0,completedQuizzes:[]}
/** A clean slate — for initial render and for the reset button. */
export const freshProgress=():Progress=>({attempts:[],completedLessons:[],completedCourses:[],checklist:[],daily:[]})
export function getProgress():Progress{try{const raw=localStorage.getItem(KEY);return raw?{...empty,...JSON.parse(raw)}:empty}catch{return empty}}
export function saveProgress(p:Progress){try{localStorage.setItem(KEY,JSON.stringify(p))}catch{/* storage may be unavailable */}}
export function updateProgress(fn:(p:Progress)=>Progress){const next=fn(getProgress());saveProgress(next);return next}

/** How far along an achievement currently is. */
export function metricValue(a:Achievement,p:Progress):number{
  switch(a.metric){
    case 'attempts': return p.attempts.length
    case 'safeChoices': return p.attempts.filter(x=>x.safe).length
    case 'streak': {
      let best=0,cur=0
      for(const x of p.attempts){cur=x.safe?cur+1:0;if(cur>best)best=cur}
      return best
    }
    case 'gameDistinct': return new Set(p.attempts.filter(x=>x.source==='pause-room').map(x=>x.scenarioId)).size
    case 'lessons': return p.completedLessons.length
    case 'courses': return p.completedCourses.length
    case 'dailyDays': return new Set(p.daily ?? []).size
    case 'roundsPlayed': return p.roundsPlayed ?? 0
    case 'roundsBest': return p.roundsBest ?? 0
    default: return 0
  }
}
export function unlocked(p:Progress){return achievements.filter(a=>metricValue(a,p)>=a.goal)}

/** Attempts grouped by local day, oldest of the last `days` first. Used by the progress chart. */
export function lastDays(p:Progress,days=14){
  const out:{label:string;total:number;safe:number}[]=[]
  for(let i=days-1;i>=0;i--){
    const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-i)
    const key=d.toDateString()
    const inDay=p.attempts.filter(a=>new Date(a.date).toDateString()===key)
    out.push({label:i===0?'Today':i===1?'Yest':`${d.getDate()}/${d.getMonth()+1}`,total:inDay.length,safe:inDay.filter(a=>a.safe).length})
  }
  return out
}
