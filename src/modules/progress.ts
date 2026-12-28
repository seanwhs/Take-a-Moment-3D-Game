import { achievements } from './data'
const KEY='tam-v2-progress'
export type Attempt={scenarioId:string;safe:boolean;date:string}
export type Progress={attempts:Attempt[];completedLessons:string[];completedCourses:string[];checklist:string[]}
const empty:Progress={attempts:[],completedLessons:[],completedCourses:[],checklist:[]}
export function getProgress():Progress{try{const raw=localStorage.getItem(KEY);return raw?{...empty,...JSON.parse(raw)}:empty}catch{return empty}}
export function saveProgress(p:Progress){try{localStorage.setItem(KEY,JSON.stringify(p))}catch{/* storage may be unavailable */}}
export function updateProgress(fn:(p:Progress)=>Progress){const next=fn(getProgress());saveProgress(next);return next}
export function unlocked(p:Progress){return achievements.filter(a=>a.id==='first-step'?p.attempts.length>=1:a.id==='five-scenarios'?p.attempts.length>=5:a.id==='all-safe'?p.attempts.filter(x=>x.safe).length>=3:p.completedCourses.length>=1)}
