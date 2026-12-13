import type { Frame,TextVariant,Edge } from './model'
type Arc={u:number,v:number,w:number}
type Rows=[string,string][]
type Method='matrix'|'adj'|'prim'|'kruskal'|'topo'|'critical'|'bfs'|'dijkstra'|'bellman'|'dag'|'floyd'|'euler'|'scc'
const abc='ABCDEF'
const fmt=(x:number)=>x===Infinity?'∞':String(x)
const names=(a:number[])=>a.map(i=>abc[i]).join(' ')||'—'
const desc=(e:Arc)=>abc[e.u]+abc[e.v]+'('+e.w+')'
export const graphHint='先写顶点数 1 到 6，再写边。AB3 表示 A 到 B 权为 3，省略权时为 1。顶点从 A 连续编号。无自环、无重边。'
export const example='6 AB4 AC2 BC1 BD5 CE3 DE2 DF3 EF6'
export function network(method:Method):TextVariant['traceText']{
  return raw=>{
    const tokens=raw.trim().toUpperCase().split(/\s+/)
    const n=Number(tokens.shift())
    if(!Number.isInteger(n)||n<1||n>6||tokens.length>15)throw Error('请先写顶点数 1 到 6，边不超过 15 条。')
    const directed=!['prim','kruskal','euler'].includes(method)
    const unweighted=['bfs','euler','scc'].includes(method)
    const edges:Arc[]=[],frames:Frame[]=[]
    const ids=Array.from({length:n},(_,i)=>i)
    const adj=ids.map(()=>[] as Arc[])
    for(const token of tokens){
      if(!/^[A-F]{2}(-?\d{1,2})?$/.test(token))throw Error('边请写成 AB、AB0 或 AB-2，权值范围 −99 到 99。')
      const u=abc.indexOf(token[0]),v=abc.indexOf(token[1]),w=unweighted?1:Number(token.slice(2)||1)
      if(u>=n||v>=n||u===v||adj[u].some(e=>e.v===v))throw Error('请检查 '+token+' 的端点范围、自环或重边。')
      const edge={u,v,w}
      adj[u].push(edge);edges.push(edge)
      if(!directed)adj[v].push({u:v,v:u,w})
    }
    const done=new Set<number>(),chosen=new Set<Arc>()
    let reversed=false
    function show(line:number,message:string,rows:Rows=[],active=-1,hot?:Arc,limit=edges.length){
      const dots=ids.map(id=>{
        const rank=[[0],[0,1],[0,1,2],[0,1,3,2],[0,1,4,2,3],[0,1,5,2,4,3]][n-1][id]
        const t=2*Math.PI*rank/n
        return {id,x:n===1?255:255-206*Math.cos(t),y:148-107*Math.sin(t),label:abc[id],
          tone:id===active?'blue' as const:done.has(id)?'green' as const:undefined}
      })
      const links:Edge[]=edges.slice(0,limit).map(e=>{
        const both=directed&&adj[e.v].some(a=>a.v===e.u)
        return {from:reversed?e.v:e.u,to:reversed?e.u:e.v,arrow:directed,lane:both?'ring':'direct',
          hot:chosen.has(e)||hot===e,label:unweighted?undefined:String(e.w)}
      })
      frames.push({line,message,rows,dots,edges:links,round:true,width:510,height:296})
    }
    if(method==='matrix'||method==='adj'){
      const matrix=ids.map(()=>ids.map(()=> '·')),list=ids.map(()=>[] as string[])
      function rows():Rows{return ids.map(i=>[abc[i],method==='matrix'?matrix[i].join('    '):list[i].join(' → ')||'∅'])}
      show(1,'按 A 到 '+abc[n-1]+' 排列，点号表示没有边。',rows(),-1,undefined,0)
      edges.forEach((e,k)=>{
        matrix[e.u][e.v]=String(e.w);list[e.u].push(abc[e.v]+'('+e.w+')')
        show(3,'写入出边 '+desc(e)+'。',rows(),e.u,e,k+1)
      })
    }else if(method==='prim'||method==='kruskal'){
      let total=0
      const parent=ids.slice()
      const root=(i:number):number=>parent[i]===i?i:root(parent[i])
      const prim=method==='prim'
      function rows():Rows{
        return [['选中边',[...chosen].map(desc).join(' ')||'—'],['总权值',String(total)],prim?['已加入',names([...done])]:['集合代表',names(ids.map(root))]]
      }
      if(prim)done.add(0)
      show(1,prim?'从 A 开始生长。':'将所有边按权升序排列。',rows())
      const sorted=edges.slice().sort((a,b)=>a.w-b.w)
      while(chosen.size<n-1){
        const e=prim?sorted.find(e=>done.has(e.u)!==done.has(e.v)):sorted.shift()
        if(!e)break
        show(3,prim?'选择跨越已选与未选顶点的最轻边 '+desc(e)+'。':'检查 '+desc(e)+' 的两个代表。',rows(),e.v,e)
        const u=root(e.u),v=root(e.v)
        if(u===v){show(4,'两端已连通，舍弃该边。',rows());continue}
        parent[v]=u;done.add(e.u);done.add(e.v);chosen.add(e);total+=e.w
        show(5,'接纳 '+desc(e)+'。',rows())
      }
      show(7,chosen.size===n-1?'最小生成树完成。':prim?'图不连通，只得到 A 所在分量的树。':'图不连通，得到最小生成森林。',rows())
    }else if(method==='euler'){
      const stack:number[]=[],route:number[]=[]
      const rows=():Rows=>[['栈',names(stack)],['逆序收集',names(route)],['已用边',chosen.size+' / '+edges.length]]
      const start=ids.find(i=>adj[i].length)||0
      show(1,'检查非零度顶点的连通性和各点度数。',[['度',ids.map(i=>adj[i].length).join('  ')]])
      if(ids.some(i=>adj[i].length%2)){show(2,'存在奇度顶点，不能形成欧拉回路。');return frames}
      stack.push(start)
      while(stack.length){
        const u=stack.at(-1)!
        const e=edges.find(e=>!chosen.has(e)&&(e.u===u||e.v===u))
        if(e){
          chosen.add(e);stack.push(e.u===u?e.v:e.u)
          show(6,'走一条未用边并标记两个方向。',rows(),stack.at(-1),e)
        }else{
          route.push(stack.pop()!)
          show(7,'栈顶已无可走的边，弹出并记录。',rows(),u)
        }
      }
      show(9,chosen.size===edges.length?'回路为 '+names(route.slice().reverse())+'。':'仍有边未使用，非零度顶点不连通。',rows())
    }else if(method==='scc'){
      const order:number[]=[],groups:number[][]=[]
      const rows=():Rows=>[['完成次序',names(order)],['强连通分量',groups.map(names).join(' ｜ ')||'—']]
      function dfs(u:number){
        done.add(u)
        if(reversed){groups.at(-1)!.push(u);show(6,'在反图中访问 '+abc[u]+'。',rows(),u)}
        for(const e of edges){
          const v=reversed?e.u:e.v
          if((reversed?e.v:e.u)===u&&!done.has(v))dfs(v)
        }
        if(!reversed){order.push(u);show(2,'退出 '+abc[u]+'，记录完成次序。',rows(),u)}
      }
      for(const u of ids)if(!done.has(u))dfs(u)
      done.clear();reversed=true
      show(3,'反转全部边，按完成次序的逆序启动 DFS。',rows())
      for(const u of order.slice().reverse())if(!done.has(u)){groups.push([]);dfs(u)}
      show(6,'每一轮反图搜索得到一个强连通分量。',rows())
    }else if(method==='floyd'){
      const d=ids.map(i=>ids.map(j=>i===j?0:Infinity))
      for(const e of edges)d[e.u][e.v]=e.w
      const rows=():Rows=>ids.map(i=>[abc[i],d[i].map(fmt).join('    ')])
      show(1,'行是起点，列是终点。先写入对角线和直接边。',rows())
      for(const k of ids){
        show(2,'允许经过中间点 '+abc[k]+'。',rows(),k)
        for(const i of ids)for(const j of ids)if(d[i][j]>d[i][k]+d[k][j]){
          d[i][j]=d[i][k]+d[k][j]
          show(6,abc[i]+' 经 '+abc[k]+' 到 '+abc[j]+' 缩短到 '+d[i][j]+'。',rows(),k)
        }
        if(ids.some(i=>d[i][i]<0)){show(7,'出现负对角元，检测到负环。受影响的点对没有有限最短路。',rows());return frames}
      }
      show(7,'距离矩阵完成，∞ 表示不可达。',rows())
    }else{
      const deg=ids.map(()=>0),prev=ids.map(()=>-1)
      for(const e of edges)deg[e.v]++
      const project=method==='critical',topo=method==='topo'
      const d=ids.map(i=>i===0||project?0:Infinity),late:number[]=[],order:number[]=[],q:number[]=[]
      function rows():Rows{
        const result:Rows=[['顶点',ids.map(i=>abc[i]).join('   ')]]
        if(topo||project||method==='dag')result.push(['入度',deg.join('   ')],['拓扑序',names(order)])
        if(!topo)result.push([project?'最早时刻':'距离',d.map(fmt).join('   ')])
        if(late.length)result.push(['最迟时刻',late.join('   ')])
        if(!topo&&!project)result.push(['前驱',prev.map(i=>abc[i]||'·').join('   ')])
        if(q.length)result.push(['队列',names(q)])
        return result
      }
      function relax(e:Arc,line:number){
        const {u,v,w}=e
        if(project?d[u]+w<=d[v]:d[u]+w>=d[v])return false
        d[v]=d[u]+w;prev[v]=u
        show(line,desc(e)+' 更新 '+abc[v]+' 为 '+d[v]+'。',rows(),v,e)
        return true
      }
      if((method==='dijkstra'||project)&&edges.some(e=>e.w<0)){
        show(1,project?'活动工期不能为负。':'存在负边，停止 Dijkstra。可切换 Bellman-Ford。',rows());return frames
      }
      if(method==='bfs'){
        q.push(0);show(1,'从 A 出发，忽略权值，只计边数。',rows())
        while(q.length){
          const u=q.shift()!;done.add(u)
          show(3,'取出队首 '+abc[u]+'。',rows(),u)
          for(const e of adj[u])if(d[e.v]===Infinity){q.push(e.v);relax(e,5)}
        }
      }else if(method==='dijkstra'){
        while(true){
          const u=ids.filter(i=>!done.has(i)&&isFinite(d[i])).sort((i,j)=>d[i]-d[j])[0]
          if(u===undefined)break
          done.add(u);show(4,'确定当前距离最小的 '+abc[u]+'。',rows(),u)
          for(const e of adj[u])relax(e,5)
        }
      }else if(method==='bellman'){
        for(let i=1;i<n;i++){
          let changed=false
          show(2,'开始第 '+i+' 轮全边扫描。',rows())
          for(const e of edges)if(relax(e,4))changed=true
          if(!changed)break
        }
        const e=edges.find(e=>d[e.u]+e.w<d[e.v])
        if(e){show(7,'仍可松弛 '+desc(e)+'，存在从 A 可达的负环。',rows(),e.v,e);return frames}
      }else{
        q.push(...ids.filter(i=>!deg[i]))
        show(1,'所有入度为 0 的顶点入队。',rows())
        while(q.length){
          const u=q.shift()!;order.push(u);done.add(u)
          show(3,'输出 '+abc[u]+' 并移除其出边。',rows(),u)
          for(const e of adj[u]){
            if(!topo)relax(e,4)
            if(!--deg[e.v])q.push(e.v)
            show(5,abc[e.v]+' 入度减一。',rows(),e.v,e)
          }
        }
        if(order.length<n){show(6,'队列已空但仍有未输出的点，图中存在有向环。',rows());return frames}
        if(project){
          const duration=Math.max(...d)
          late.push(...ids.map(()=>duration))
          for(const u of order.slice().reverse())for(const e of adj[u]){
            late[u]=Math.min(late[u],late[e.v]-e.w)
            show(9,'逆推 '+abc[u]+' 最迟允许时刻。',rows(),u,e)
          }
          for(const e of edges)if(d[e.u]+e.w===late[e.v])chosen.add(e)
          show(10,'工期 '+duration+'，高亮全部零时差活动。',[...rows(),['关键活动',[...chosen].map(desc).join(' ')||'无']]);return frames
        }
      }
      show(topo?6:1,topo?'拓扑序生成完毕。':'从 A 出发计算完成，∞ 表示不可达。',rows())
    }
    return frames
  }
}
export function task(method:Method,title:string,prompt:string,code:string,tips:TextVariant['tips']):TextVariant{
  return {title,prompt,code,tips,traceText:network(method)}
}
