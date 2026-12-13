import type {Frame,Dot,Edge} from './model'
export type MovingDot=Dot & {alpha?:number,scale?:number}
export type MovingEdge=Edge & {alpha?:number,draw?:number}
export type Scene=Omit<Frame,'dots'|'edges'> & {
  dots:MovingDot[],edges?:MovingEdge[]
  transfer?:{x:number,y:number,label:string,alpha:number}
  trails?:{x:number,y:number,u:number,v:number,bend:number,alpha:number}[]
}
const key=(e:Edge)=>[e.from,e.to,e.lane].join('/')
const width=(s:Scene)=>s.width||Math.max(300,s.dots.length*76+15)
const solid=(d:Dot)=>d.label!=='·'&&d.label!=='□'&&d.label!=='∅'
export function attention(frame:Frame,last?:Frame){
  const prev=new Map(last?.dots.map(d=>[d.id,d]))
  const visible=frame.dots.filter(solid)
  const hit=frame.dots.find(d=>d.id===frame.action?.focus)
  if(hit)return hit.id
  if(frame.action)return undefined
  const changed=visible.filter(d=>prev.get(d.id)?.tone!==d.tone||prev.get(d.id)?.label!==d.label)
  const edge=frame.edges?.find(e=>e.hot&&!last?.edges?.some(p=>p.hot&&key(p)===key(e)))
  return edge?.to ?? ['gold','blue','red','purple','green'].map(t=>changed.find(d=>d.tone===t)?.id).find(i=>i!==undefined)
    ?? changed.find(d=>prev.get(d.id)?.label!==d.label&&last)?.id
    ?? visible.find(d=>d.tone==='gold'||d.tone==='blue')?.id
}
export function animate(from:Scene,to:Frame){
  const a=new Map(from.dots.map(d=>[d.id,d])),b=new Map(to.dots.map(d=>[d.id,d]))
  const old=new Set(from.edges?.map(key)),future=new Set(to.edges?.map(key))
  const removed=from.dots.filter(d=>!b.has(d.id))
  const lost=from.edges?.filter(e=>!future.has(key(e)))??[]
  const travel=new Map<number,number>()
  for(const d of to.dots){
    const p=a.get(d.id)
    if(!p||!solid(d))continue
    const dx=d.x-p.x
    if(Math.abs(dx)>8&&Math.abs(d.y-p.y)<6&&!to.edges?.length)
      travel.set(d.id,Math.sign(dx)*-Math.min(37,Math.abs(dx)*.33))
  }
  // 同一数据被复制到另一格时，保留源值并独立绘制飞行副本。
  const dest=to.dots.find(d=>solid(d)&&a.has(d.id)&&a.get(d.id)?.label!==d.label)
  const source=dest&&to.rows?.some(([k])=>k==='下排新数组')&&from.dots.find(d=>d.label===dest.label&&d.id!==dest.id&&b.get(d.id)?.label===d.label)
  const lerp=(x:number,y:number,t:number)=>x+(y-x)*t
  return (time:number):Scene=>{
    if(time>=1)return to
    const t=time*time*(3-2*time),lift=4*t*(1-t)
    const trails:Scene['trails']=[]
    const dots:MovingDot[]=to.dots.map(d=>{
      const p=a.get(d.id)
      if(!p){
        const parent=a.get(to.edges?.find(e=>e.to===d.id)?.from??NaN)
        return {...d,alpha:t,scale:.65+.35*t+.1*lift,
          x:parent?lerp(parent.x,d.x,t):d.x,y:parent?lerp(parent.y,d.y,t):d.y-32*(1-t)}
      }
      const bend=travel.get(d.id)||0
      if((bend||p.y!==d.y)&&trails.length<4&&solid(d))trails.push({x:p.x,y:p.y,u:d.x,v:d.y,bend,alpha:lift*.58})
      const flip=p.label!==d.label
      return {...d,alpha:lerp(p.alpha??1,1,t),x:lerp(p.x,d.x,t),y:lerp(p.y,d.y,t)+bend*lift,
        label:flip&&t<.43?p.label:d.label,scale:flip?1-.36*lift:1}
    })
    for(const d of removed)dots.unshift({...d,y:d.y-22*t,alpha:(d.alpha??1)*(1-t),scale:1-.5*t})
    const edges:MovingEdge[]=(to.edges||[]).map(e=>old.has(key(e))?e:{...e,draw:t,alpha:Math.min(1,t*4)})
    for(const e of lost)edges.unshift({...e,alpha:(e.alpha??1)*(1-t),draw:1-t})
    const transfer=source&&dest?{x:lerp(source.x,dest.x,t),y:lerp(source.y,dest.y,t)-22*lift,label:source.label,alpha:Math.min(1,lift*2)}:undefined
    return {...to,dots,transfer,edges:to.edges||lost.length?edges:undefined,trails,
      width:lerp(width(from),width(to),t),height:lerp(from.height||125,to.height||125,t)}
  }
}
