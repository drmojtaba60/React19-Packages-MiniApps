import {openDB, type DBSchema} from 'idb';
import {create} from 'zustand';
import {toJalaali,toGregorian,jalaaliMonthLength} from 'jalaali-js';
export {toJalaali,toGregorian,jalaaliMonthLength};
export const months=['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
export const weekdays=['شنبه','یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه'];
export const fa=(v:number|string)=>String(v).replace(/\d/g,c=>'۰۱۲۳۴۵۶۷۸۹'[Number(c)]);
export const dayKey=(d:Date)=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export const today=()=>dayKey(new Date());
export const fromKey=(key:string)=>{const [y,m,d]=key.split('-').map(Number);return new Date(y,m-1,d,12);};
export const shiftDay=(key:string,n:number)=>{const d=fromKey(key);d.setDate(d.getDate()+n);return dayKey(d);};
export const toKey=(y:number,m:number,d:number)=>{const g=toGregorian(y,m,d);return dayKey(new Date(g.gy,g.gm-1,g.gd,12));};
export const jalali=(key:string)=>toJalaali(fromKey(key));
export const dateLabel=(key:string,year=false)=>{const j=jalali(key);return `${weekdays[(fromKey(key).getDay()+1)%7]}، ${fa(j.jd)} ${months[j.jm-1]}${year?' '+fa(j.jy):''}`;};
export const categories={work:'کاری',personal:'شخصی',other:'سایر'} as const;
export type Category=keyof typeof categories;
export type Appointment={id:string,title:string,date:string,time:string,category:Category,message:string,details:string};
export type Task={id:string,title:string,details:string,done:boolean,priority:'normal'|'high',createdAt:number};
interface PlannerDB extends DBSchema {appointments:{key:string;value:Appointment}; tasks:{key:string;value:Task}; meta:{key:string;value:boolean}}
let connection: ReturnType<typeof connect>|undefined;
function connect(){return openDB<PlannerDB>('roozban',1,{upgrade(db){db.createObjectStore('appointments',{keyPath:'id'});db.createObjectStore('tasks',{keyPath:'id'});db.createObjectStore('meta');}});}
const db=()=>connection??=connect().catch(e=>{connection=undefined;throw e});
const seeds=(key:string):Appointment[]=>[
 ['هماهنگی پروژه',0,'۱۰:۰۰','work','مرور برنامه و تقسیم کارهای هفته'],['قرار قهوه',0,'۱۶:۳۰','personal','دیدار دوستانه بعد از کار'],['پیگیری پروژه',2,'۱۱:۰۰','work','بررسی پیشرفت کار'],['وقت مطالعه',4,'۱۸:۰۰','other',''],['دیدار خانوادگی',-4,'۱۹:۰۰','personal',''],['مرور گزارش',-8,'۰۹:۳۰','work',''],['قرار کتابخانه',7,'۱۵:۰۰','other',''],['صبحانه با دوستان',-13,'۰۹:۰۰','personal',''],['بررسی برنامه ماه',11,'۱۳:۰۰','work','']
].map(([title,delta,time,category,message],i)=>({id:`demo-${i}`,title:String(title),date:shiftDay(key,Number(delta)),time:String(time).replace(/[۰-۹]/g,c=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c))),category:category as Category,message:String(message),details:''}));
async function initialize(){const instance=await db();const tx=instance.transaction(['appointments','meta'],'readwrite');if(!await tx.objectStore('meta').get('initialized')){await Promise.all(seeds(today()).map(a=>tx.objectStore('appointments').put(a)));await tx.objectStore('meta').put(true,'initialized');}await tx.done;return Promise.all([instance.getAll('appointments'),instance.getAll('tasks')]);}
interface Store {appointments:Appointment[];tasks:Task[];status:'loading'|'ready'|'error';error:string;init:()=>Promise<void>;saveAppointment:(data:Appointment)=>Promise<void>;removeAppointment:(id:string)=>Promise<void>;saveTask:(data:Task)=>Promise<void>;removeTask:(id:string)=>Promise<void>;}
let boot:Promise<void>|undefined;
export const usePlanner=create<Store>((set,get)=>({appointments:[],tasks:[],status:'loading',error:'',
 init:()=>boot??=(async()=>{set({status:'loading',error:''});try{const [appointments,tasks]=await initialize();set({appointments,tasks,status:'ready'});}catch{set({status:'error',error:'دسترسی به فضای ذخیره‌سازی مرورگر ممکن نیست.'});}finally{boot=undefined;}})(),
 async saveAppointment(data){await (await db()).put('appointments',data);set({appointments:[...get().appointments.filter(x=>x.id!==data.id),data]});},
 async removeAppointment(id){await (await db()).delete('appointments',id);set({appointments:get().appointments.filter(x=>x.id!==id)});},
 async saveTask(data){await (await db()).put('tasks',data);set({tasks:[...get().tasks.filter(x=>x.id!==data.id),data]});},
 async removeTask(id){await (await db()).delete('tasks',id);set({tasks:get().tasks.filter(x=>x.id!==id)});},
}));
