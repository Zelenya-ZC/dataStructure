import type {Lesson} from './model'
import {task,graphHint,example} from './network'
const plain={'六个顶点':example,'零权边':'4 AB0 AC2 BD3','断开':'5 AB2 CD1','孤立点':'1'}
export const storage:Lesson={name:'图的存储',cases:plain,hint:graphHint+' 按有向图存储。',variants:[
  task('matrix','邻接矩阵','将有向边存入初值为空的 optional 权重矩阵。',
`vector<vector<optional<int>>> a(n,vector<optional<int>>(n));
for (auto [u,v,w]:edges)
  a[u][v]=w;`,
  [[1,'不存在与权重为零分开','optional 为空表示无边。使用无穷大哨兵时避免直接做加法。'],[3,'行出列入','无向图还要写入对称位置。']]),
  task('adj','邻接表','用动态数组作为每个顶点的出边表，保留输入次序。',
`vector<vector<pair<int,int>>> g(n);
for (auto [u,v,w]:edges)
  g[u].push_back({v,w});`,
  [[1,'每个顶点都有表头','孤立点对应空表。'],[3,'存终点与权值','若改成链表头插，遍历次序会反转。']])
]}
export const connectivity:Lesson={name:'连通性与欧拉回路',hint:graphHint+' 两个演示分别按有向、无向解释，忽略权。',cases:{
  '单向桥':'6 AB BC CA BD DF FE ED','两个环共点':'5 AB BC CA BD DE EB','断开的环':'6 AB BC CA DE EF FD','链':'4 AB BC CD','空边集':'3'
},variants:[
  task('scc','强连通分量','Kosaraju 两遍 DFS。finish 退出时追加顶点，collect 收集一次搜索的全部顶点。',
`vector<int> order;
for (int u=0;u<n;++u) if (!seen[u]) finish(g,u,order);
auto rev=transpose(g);
fill(seen.begin(),seen.end(),false);
for (auto i=order.rbegin();i!=order.rend();++i)
  if (!seen[*i]) collect(rev,*i);`,
  [[2,'按退出时间排','第一遍要覆盖整图，不能按发现次序压入。'],[3,'反向每一条边','顶点不变，清空访问标记。'],[6,'每次启动收集一个分量','第二遍从最后完成的点开始。']]),
  task('euler','无向欧拉回路','Hierholzer 算法。s 是任意非孤立顶点，无边时取 A。takeUnused 跳过用过的边，成功时同时标记两向。',
`vector<int> st{s},route;
if (hasOddDegree()) return {};
while (!st.empty()) {
  int u=st.back(),v;
  if (takeUnused(u,v))
    st.push_back(v);
  else { route.push_back(u); st.pop_back(); }
}
if (route.size()!=m+1) return {};
reverse(route.begin(),route.end()); return route;`,
  [[2,'回路要求全偶度','开放通路则容许两个奇度点，从其中一个出发。'],[6,'标记边而非顶点','无向边两个方向要共享一份编号。'],[9,'输出顶点数等于边数加一','回退时收集再逆序，长度不足说明遗漏了另一分量。']])
]}
export const mst:Lesson={name:'最小生成树',hint:graphHint+' 输入按无向边处理，等权时按输入顺序。',cases:{...plain,'等权':'4 AB1 AC1 BD1 CD1','负权':'4 AB-3 BD1 CD2 AC4'},variants:[
  task('prim','Prim','从 A 开始，cutMin 从所有边中选一端已加入的最轻跨界边，返回可空值。',
`seen[0]=true;
while (tree.size()<n-1) {
  auto e=cutMin(edges,seen);
  if (!e) break;
  tree.push_back(*e); seen[e->u]=seen[e->v]=true;
}
return tree.size()==n-1;`,
  [[3,'检查两端标记异或','允许反方向跨界。若两端均未选，暂时不能接入。'],[4,'没有边时先检查连通性','未收满 n−1 条就停，说明图断开。'],[5,'一轮增加一个新点','优化时维护各未选顶点到集合的最轻边。']]),
  task('kruskal','Kruskal','并查集初始每点自成一组。按权递增考虑无向边，每条边只存一次。',
`stable_sort(edges.begin(),edges.end(),byWeight);
for (auto e:edges) {
  int x=find(e.u),y=find(e.v);
  if (x==y) continue;
  join(x,y); tree.push_back(e);
  if (tree.size()==n-1) break;
}
return tree.size()==n-1;`,
  [[1,'按边权而非端点排序','相同权重可以产生多种合法答案。'],[4,'代表相同会成环','两端已有路径，新边不能再加入。'],[5,'接纳后才合并','若结束时不足 n−1 条边，得到生成森林。']])
]}
const dagCases={...plain,'两条关键路径':'4 AB2 AC3 BD3 CD2','有向环':'4 AB BC CA CD','多源汇':'5 AC3 BC2 CD2 CE4'}
export const schedule:Lesson={name:'拓扑排序与关键路径',hint:graphHint+' 有向边代表先后依赖，权为工期。',cases:dagCases,variants:[
  task('topo','拓扑排序','Kahn 算法。in 为入度副本，q 初始加入全部零入度顶点。',
`enqueueSources(q,in);
while (!q.empty()) {
  int u=q.front(); q.pop(); order.push_back(u);
  for (auto [v,w]:g[u])
    if (--in[v]==0) q.push(v);
} if (order.size()!=n) reportCycle();`,
  [[1,'所有源点都要入队','孤立点也有零入度。'],[5,'减到零才入队','入度初值和遍历的出边必须采用相同计数口径。'],[6,'核对输出总数','剩下的点还可能只是环的下游。']]),
  task('critical','关键路径','AOE 网，拓扑扫描同步求最早时刻。takeSource 取一个零入度点，release 将新零入度点入队。',
`vector<int> ve(n,0),order;
while (takeSource(u)) {
  order.push_back(u);
  for (auto [v,w]:g[u]) { ve[v]=max(ve[v],ve[u]+w);
    release(v); }
} if (order.size()!=n) return false;
vector<int> vl(n,*max_element(ve.begin(),ve.end()));
for (int u:reversed(order)) for (auto [v,w]:g[u])
  vl[u]=min(vl[u],vl[v]-w);
for (auto [u,v,w]:edges) if (ve[u]==vl[v]-w) emit(u,v);`,
  [[4,'正推取最大','所有前序完成才能开始。多源点最早为 0。'],[9,'逆推取最小','不能耽误任一后续活动，所有终点以总工期初始化。'],[10,'判断活动的时差','起点最早时刻等于终点最迟时刻减工期，才是关键活动。']])
]}
export const paths:Lesson={name:'最短路径',hint:graphHint+' 有向图，单源从 A 出发。BFS 忽略权值。',cases:{...plain,
  '有负边无环':'4 AB2 AC5 CB-6 BD1 CD4','可达负环':'4 AB1 BC-4 CA2 CD3','不可达负环':'5 AB2 CD-5 DE2 EC1','正权环':'4 AB BC CA CD'
},variants:[
  task('dijkstra','Dijkstra','d 初始除源点为 0 外均为 INF。extractMin 扫描未定点，返回有限距离最小者或 −1。relax 同时记录前驱。',
`if (hasNegativeEdge()) return false;
while (true) {
  int u=extractMin(d,done); if (u<0) break;
  done[u]=true;
  for (auto [v,w]:g[u]) relax(u,v,w);
}`,
  [[3,'选距源点最近的未定点','比较整条路径的累计长度。'],[4,'确定后不再更新','非负边保证后续绕行无法降低这个值。'],[5,'松弛时同步写前驱','严格改善才改写，避免零权环造成前驱成环。']]),
  task('bellman','Bellman-Ford','初始 d[A]=0，其余为 INF。relax 对有限起点做严格改善并返回是否改变。',
`for (int i=1;i<n;++i) {
  bool changed=false;
  for (auto [u,v,w]:edges)
    changed |= relax(u,v,w);
  if (!changed) break;
}
for (auto [u,v,w]:edges) if (d[u]!=INF && d[v]>d[u]+w) reportNegativeCycle();`,
  [[2,'最多 n−1 轮','没有可达负环时总能选一条简单最短路。'],[4,'每条边都要执行','不要让逻辑或的短路跳过后续松弛。'],[7,'多查一遍可达边','不可达负环不影响本源点。']]),
  task('dag','DAG 最短路','初始 d[A]=0，其他无穷大。按拓扑顺序松弛，允许负权。',
`enqueueSources(q,in);
while (!q.empty()) {
  int u=q.front(); q.pop(); ++count;
  for (auto [v,w]:g[u]) { if (d[u]!=INF) relax(u,v,w);
    if (--in[v]==0) q.push(v); }
} if (count!=n) reportCycle();`,
  [[1,'所有零入度点参与排序','源点 A 可以有入边。拓扑源点与路径起点是不同概念。'],[4,'每条边至多松弛一次','处理 u 时它的全部前驱都已处理。'],[5,'不可达顶点也要释放出边','否则可能误判为环。']]),
  task('bfs','无权最短路','按边数求距离，未访问点初值为 INF。',
`d[s]=0; q.push(s);
while (!q.empty()) {
  int u=q.front(); q.pop();
  for (auto [v,w]:g[u]) if (d[v]==INF) {
    d[v]=d[u]+1; prev[v]=u; q.push(v);
  }
}`,
  [[1,'源点距离为零','先标记再入队。'],[5,'首次发现即确定','队列按层推进，前驱记录从哪一层过来。']]),
  task('floyd','Floyd-Warshall','对角为 0，无边为 INF。更新所有点对距离，整数范围足以容纳有限和。',
`initDistances(d,edges);
for (int k=0;k<n;++k)
  for (int i=0;i<n;++i)
    for (int j=0;j<n;++j)
      if (d[i][k]!=INF && d[k][j]!=INF)
        d[i][j]=min(d[i][j],d[i][k]+d[k][j]);
for (int i=0;i<n;++i) if (d[i][i]<0) reportNegativeCycle();`,
  [[2,'最外层枚举中间点','第 k 轮允许路径内部使用前 k+1 个顶点。'],[5,'两个子段都必须可达','哨兵加负数可能错误地变成有限值。'],[7,'检查对角线','负值代表存在负环，只影响可经过该环的点对。']])
]}
