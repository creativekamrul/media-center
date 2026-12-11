import {createContext,useCallback,useContext,useId,useLayoutEffect,useRef,useState,type ReactNode} from 'react'
export interface TrailItem {label:string;run?:()=>void}
type Entry={scope:string;items:TrailItem[];priority:number;order:number}
const Context=createContext<{scope:string;entries:Map<string,Entry>;register:(key:string,entry:Omit<Entry,'order'>)=>()=>void}|null>(null)
export function NavigationScope({scope,children}:{scope:string;children:ReactNode}){
 const [entries,setEntries]=useState(new Map<string,Entry>()),order=useRef(0)
 const register=useCallback((key:string,entry:Omit<Entry,'order'>)=>{
  setEntries(old=>new Map(old).set(key,{...entry,order:++order.current}))
  return()=>setEntries(old=>{const next=new Map(old);next.delete(key);return next})
 },[])
 return <Context.Provider value={{scope,entries,register}}>{children}</Context.Provider>
}
/** Callbacks stay fresh without publishing a new trail on every render. */
export function usePageTrail(scope:string,items:TrailItem[],priority=0,enabled=true){
 const context=useContext(Context),key=useId(),latest=useRef(items);latest.current=items
 const register=context?.register,signature=JSON.stringify(items.map(i=>[i.label,!!i.run]))
 useLayoutEffect(()=>{
  if(!register||!enabled)return
  return register(key,{scope,priority,items:latest.current.map((item,index)=>({label:item.label,run:item.run?()=>latest.current[index]?.run?.():undefined}))})
 },[register,key,scope,signature,priority,enabled])
}
export function AppBreadcrumb({label,home}:{label:string;home:()=>void}){
 const context=useContext(Context)
 const current=context&&[...context.entries.values()].filter(e=>e.scope===context.scope).sort((a,b)=>b.priority-a.priority||b.order-a.order)[0]
 const path=current?.items.length?current.items:[{label}]
 const items=path.map((item,index)=>index===0&&['music','audiobooks','podcasts','local','tools'].includes(context?.scope??'')?{...item,label}:item)
 return <nav className="breadcrumb app-breadcrumb" aria-label="Breadcrumb"><button aria-label="Go to your collection" onClick={home}>Your collection</button>{items.map((item,index)=><span className="breadcrumb-part" key={index}><span aria-hidden="true">/</span>{index===items.length-1?<strong aria-current="page" title={item.label}>{item.label}</strong>:item.run?<button aria-label={`Go to ${item.label}`} title={item.label} onClick={item.run}>{item.label}</button>:<span title={item.label}>{item.label}</span>}</span>)}</nav>
}
