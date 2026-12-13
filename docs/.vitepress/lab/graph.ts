import type { Frame, Lesson, Variant, Edge } from './model'

function graphTrace(bfs: boolean): Variant['trace'] {
  return input => {
    const links: Edge[] = []
    const adj: number[][] = Array.from({ length: 6 }, () => [])
    const frames: Frame[] = [], output: number[] = [], pending: number[] = []
    const seen = new Set<number>()
    for (const pair of input) {
      const u = Math.floor(pair / 10), v = pair % 10
      if (u < 1 || u > 6 || v < 1 || v > 6 || u === v) throw Error('边应由两个不同的顶点编号组成，例如 12。编号范围为 1 到 6。')
      if (adj[u-1].includes(v)) continue
      links.push({ from: u, to: v })
      adj[u-1].push(v)
      adj[v-1].push(u)
    }
    function show(line: number, message: string, current = 0) {
      const dots = adj.map((_, i) => ({
        id: i + 1, x: [100,270,440,100,270,440][i], y: i < 3 ? 52 : 202, label: String(i + 1),
        tone: i + 1 === current ? 'blue' as const : output.includes(i + 1) ? 'green' as const : seen.has(i+1) ? 'purple' as const : undefined
      }))
      frames.push({ line, message, dots, edges: links, height: 255, width: 540, round: true,
        rows: [[bfs ? '队列' : '调用栈', pending.join('  ') || '空'], ['输出', output.join('  ') || '—'],
          ['尚未发现', dots.filter(d => !seen.has(d.id)).map(d => d.id).join('  ') || '无']] })
    }
    show(1, '从顶点 1 出发，按边的输入顺序枚举邻居。')
    function dfs(u: number) {
      seen.add(u)
      output.push(u)
      pending.push(u)
      show(2, '标记并访问顶点 ' + u + '。', u)
      for (const v of adj[u-1]) if (!seen.has(v)) dfs(v)
      pending.pop()
      show(4, '顶点 ' + u + ' 的邻居都已处理，返回。', u)
    }
    if (bfs) {
      pending.push(1)
      seen.add(1)
      show(3, '起点标记后入队。', 1)
      while (pending.length) {
        const u = pending.shift()!
        output.push(u)
        show(5, '取出队首并访问。', u)
        for (const v of adj[u-1]) if (!seen.has(v)) {
          seen.add(v)
          pending.push(v)
          show(7, '发现 ' + v + '，立即标记并入队。', v)
        }
      }
    } else dfs(1)
    show(1, '起点所在的连通分量遍历结束。')
    return frames
  }
}

export const graph: Lesson = {
  name: '图的遍历', cases: { '有环': '12 14 23 25 36 45 56', '不连通': '12 14 25 36', '孤立点': '' },
  hint: '固定 6 个顶点。输入无向边，例如 12 表示连接 1 与 2。重复边只保留第一条。',
  variants: [{
    title: '深度优先 DFS', prompt: '从 u 遍历可达顶点。adj 为邻接表，seen 初始为全假，visit 输出顶点。',
    code: `void dfs(int u) {
  seen[u] = true; visit(u);
  for (int v : adj[u])
    if (!seen[v]) dfs(v);
}`,
    tips: [[2, '先标记再深入', '无向边可以走回父结点，延迟标记可能无限递归。'], [4, '返回后继续枚举', '调用栈记住每一层未检查的下一条边。改用显式栈时也可保存邻居下标。']],
    trace: graphTrace(false)
  }, {
    title: '广度优先 BFS', prompt: '使用队列遍历起点 s 可达的顶点。adj 为邻接表，seen 初始为全假。',
    code: `void bfs(int s) {
  std::queue<int> q;
  seen[s] = true; q.push(s);
  while (!q.empty()) {
    int u = q.front(); q.pop(); visit(u);
    for (int v : adj[u]) if (!seen[v]) {
      seen[v] = true; q.push(v);
    }
  }
}`,
    tips: [[3, '起点同样需要标记', '否则邻居可能再把起点加回队列。'], [7, '发现时标记', '让每个顶点至多入队一次。第一次发现时就可确定无权最短距离。']],
    trace: graphTrace(true)
  },{
    title:'深度优先 · 显式栈',prompt:'用栈帧保存顶点和下一邻居下标，严格复现递归 DFS 的访问和回退次序。邻接表按输入顺序。',
    code:`void dfs(int s) {
  vector<pair<int,int>> st;
  seen[s]=true; visit(s); st.push_back({s,0});
  while (!st.empty()) {
    int u=st.back().first;
    int& i=st.back().second;
    if (i==adj[u].size()) { st.pop_back(); continue; }
    int v=adj[u][i++];
    if (seen[v]) continue;
    seen[v]=true; visit(v); st.push_back({v,0});
  }
}`,
    tips:[[6,'每层保存下一条待看边','用引用修改栈内游标，压入新帧后不再使用旧引用。'],[8,'先推进游标，再进入孩子','返回后继续检查下一条边。'],[10,'发现就标记并访问','每个点最多入栈一次，出栈只表示回退。']],
    trace(input,target,value){
      const initial=graphTrace(false)(input,target,value)[0]
      const adj=Array.from({length:7},()=>[] as number[])
      for(const e of initial.edges!){adj[e.from].push(e.to);adj[e.to].push(e.from)}
      const st=[[1,0]],out=[1],frames:Frame[]=[]
      function show(line:number,message:string,u:number){
        frames.push({...initial,line,message,dots:initial.dots.map(d=>({...d,tone:d.id===u?'blue':out.includes(d.id)?'green':undefined})),
          rows:[['显式栈',st.map(([v,i])=>v+'·'+i).join('  ')||'空'],['输出',out.join('  ')]]})
      }
      show(3,'访问 1 并保存第一帧。点号后是下一邻居下标。',1)
      while(st.length){
        const top=st.at(-1)!,u=top[0]
        if(top[1]===adj[u].length){st.pop();show(7,'邻居全部处理，弹栈。',st.at(-1)?.[0]??0);continue}
        const v=adj[u][top[1]++]
        show(8,'检查 '+u+' 到 '+v+'，当前帧下标加一。',v)
        if(!out.includes(v)){out.push(v);st.push([v,0]);show(10,'首次发现 '+v+'，压入新帧。',v)}
      }
      return frames
    }
  }]
}
