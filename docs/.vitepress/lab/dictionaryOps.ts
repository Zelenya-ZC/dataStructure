import {strip,type Frame,type TextVariant,type Lesson,type Dot,type Edge} from './model'
function graphEdit(matrix:boolean):TextVariant{
 return {title:matrix?'邻接矩阵':'邻接表',prompt:'固定顶点的有向简单图。维护边数 m，重复写入只改权。顶点下标已检查。',
 code:matrix?`optional<int> g[5][5]; int m=0;
bool exist(int u,int v){ return g[u][v].has_value(); }
void put(int u,int v,int w) {
  if (!exist(u,v)) ++m;
  g[u][v]=w;
}
bool remove(int u,int v) {
  if (!exist(u,v)) return false;
  g[u][v].reset(); --m; return true;
}`:`vector<pair<int,int>> g[5]; int m=0;
auto locate(int u,int v) {
  return find_if(g[u].begin(),g[u].end(),
    [v](auto e){ return e.first==v; });
}
bool exist(int u,int v){ return locate(u,v)!=g[u].end(); }
void put(int u,int v,int w) {
  auto it=locate(u,v);
  if(it!=g[u].end()) it->second=w;
  else { g[u].push_back({v,w}); ++m; }
}
bool remove(int u,int v) {
  auto it=locate(u,v);
  if(it==g[u].end()) return false;
  g[u].erase(it); --m; return true;
}`,
 tips:matrix?[[2,'区分没有边与权为零','用 optional 记录有没有值。'],[4,'新增才增加边数','改权不改变度。'],[9,'先检查存在，再清格','无向图还需同步对称格，边数只减一。']]:
 [[3,'只扫起点的出边','邻接表存终点和权值对。'],[9,'已有边只改第二项','防止重复插入让入度计数失真。'],[15,'删除后迭代器可能失效','vector 还会搬移其后的记录。']],
 traceText(raw){
   const commands=raw.toUpperCase().trim().split(/\s+/).filter(Boolean)
   if(commands.length>16||commands.some(s=>!/^([?-][A-E]{2}|[A-E]{2}-?\d{1,2})$/.test(s)))throw Error('五个顶点 A 到 E，例如 AB3 ?AB -AB。至多 16 步。')
   const letters='ABCDE',arcs=new Map<string,number>(),frames:Frame[]=[],out:string[]=[]
   let index=-1
   function show(line:number,message:string,key='',tag='起点'){
     const focus=letters.indexOf(key[0])
     const dots:Dot[]=[...letters].map((label,id)=>({id,label,x:[42,201,201,375,375][id],y:[131,52,211,52,211][id],tone:id===focus?'blue':label===key[1]?'gold':undefined}))
     const edges:Edge[]=[...arcs].map(([k,w])=>({from:letters.indexOf(k[0]),to:letters.indexOf(k[1]),hot:k===key,arrow:true,lane:arcs.has(k[1]+k[0])?'ring':'direct',label:String(w)}))
     const cells=matrix?[...letters].flatMap(u=>[...letters].map(v=>String(arcs.get(u+v)??'·'))):[...letters].map(u=>u+' → '+([...arcs].filter(([k])=>k[0]===u).map(([k,w])=>k[1]+'('+w+')').join(' → ')||'∅'))
     frames.push({line,message,dots,edges,width:416,height:260,round:true,action:{commands,index,focus,tag},
       panel:{label:matrix?'行、列均为 A 至 E':'出边表',cells,active:key?matrix?focus*5+letters.indexOf(key[1]):focus:-1,columns:matrix?5:1},
       rows:[['边数',String(arcs.size)],['查询结果',out.join('  ')||'—']]})
   }
   show(1,'五个固定顶点，开始时无边。')
   commands.forEach((s,i)=>{
     index=i
     const read=s[0]==='?',remove=s[0]==='-',k=read||remove?s.slice(1):s.slice(0,2)
     if(k[0]===k[1])throw Error('本例不含自环。')
     const hit=arcs.has(k)
     show(matrix?2:3,'检查 '+k[0]+' 到 '+k[1]+' 的边。',k)
     if(read){
       out.push(hit?'有边':'无边');show(matrix?2:6,hit?'存在，边权为 '+arcs.get(k)+'。':'没有这条边。',k,'查询')
     }else if(remove){
       arcs.delete(k);show(matrix?hit?9:8:hit?15:14,hit?'移除该边，边数减一。':'边不存在，计数不动。',k,'删除')
     }else{
       arcs.set(k,Number(s.slice(2)));show(matrix?5:hit?9:10,hit?'只改权值，边数不动。':'加入一条新边。',k,hit?'改权':'连边')
     }
   })
   return frames
 }}
}
export const graphOps:Lesson={name:'图的增删查改',hint:'固定 A 到 E 五个顶点。AB3 写入 A 到 B 权为 3 的边，?AB 查边，-AB 删边。',cases:{'零权与改权':'AB0 AC2 BD4 CE1 ?AB AB5 -AB ?AB','反向边':'AB3 BA2 -AB ?BA','删除缺失':'-AC ?AC AC-2 ?AC'},variants:[graphEdit(true),graphEdit(false)]}

function hashEdit(chain:boolean):TextVariant{
 return {title:chain?'拉链法 · 摘链':'线性探测 · 墓碑',prompt:'按集合语义插入、查找和删除。m 为 7，mod 返回非负余数。op 分别为 +、?、-。返回操作是否成功。',
 code:chain?`auto& b=table[mod(x,m)]; // list<int>
auto it=find(b.begin(),b.end(),x);
if(op=='?') return it!=b.end();
if(op=='-') {
  if(it==b.end()) return false;
  b.erase(it); return true;
}
if(it!=b.end()) return false;
b.push_front(x); return true;`:`int first=-1;
for(int t=0;t<m;++t) {
  int i=(mod(x,m)+t)%m;
  if(state[i]==Used && key[i]==x) {
    if(op=='-') state[i]=Deleted;
    return op!='+';
  }
  if(state[i]==Deleted && first<0) first=i;
  if(state[i]==Empty) {
    if(first<0) first=i;
    break;
  }
}
if(op!='+' || first<0) return false;
key[first]=x; state[first]=Used; return true;`,
 tips:chain?[[2,'只检查对应桶','桶里仍要逐项比键。'],[6,'命中后直接摘除','其他记录不依赖它维持探测路径。'],[8,'先去重再头插','相同键不增加集合大小。']]:
 [[5,'删除标记为墓碑','查找跨过墓碑，遇到从未使用的空槽才停。'],[8,'只记首个可复用槽','继续向后排查同键，不能马上写入。'],[14,'探测最多一圈','未遇空槽也可能存在可用墓碑。']],
 traceText(raw){
   const commands=raw.trim().split(/\s+/).filter(Boolean)
   if(commands.length>18||commands.some(x=>!/^[-+?]-?\d{1,2}$/.test(x)))throw Error('最多 18 条指令，例如 +1 +8 -1 ?8。')
   const buckets=Array.from({length:7},()=>[] as number[]),dead=new Set<number>(),frames:Frame[]=[],out:string[]=[]
   let index=-1
   function show(line:number,message:string,j=-1,tag='探测'){
     frames.push({line,message,dots:strip(buckets.map((b,i)=>String(b[0]??(dead.has(i)?'×':'·'))),{},i=>i===j?'gold':dead.has(i)?'red':undefined),
       action:{commands,index,focus:j,tag},panel:chain?{label:'各桶链表',cells:buckets.map((b,i)=>i+' → '+(b.join(' → ')||'∅')),columns:1,active:j}:undefined,
       rows:[['活键数',String(buckets.flat().length)],['查询结果',out.join('  ')||'—']]})
   }
   show(1,'表长为 7，点号表示从未使用。')
   commands.forEach((cmd,k)=>{
     index=k
     const op=cmd[0],x=Number(cmd.slice(1)),h=(x%7+7)%7
     let first=-1
     for(let t=0;t<(chain?1:7);t++){
       const i=(h+t)%7,b=buckets[i],pos=b.indexOf(x)
       show(chain?2:3,'检查位置 '+i+'，目标键 '+x+'。',i)
       if(pos>=0){
         if(op==='?')out.push('命中')
         if(op==='-'){b.splice(pos,1);if(!chain)dead.add(i)}
         show(chain?op==='-'?6:op==='?'?3:8:op==='-'?5:6,op==='-'?chain?'摘除匹配项。':'保留墓碑，后续探测仍可经过。':op==='?'?'找到目标。':'拒绝重复键。',i,op==='-'?'删除':'命中');return
       }
       if(chain){first=i;break}
       if(dead.has(i)){if(first<0)first=i;show(8,'遇到墓碑，继续探测。',i,'跨过');continue}
       if(!b.length){if(first<0)first=i;break}
     }
     if(op==='+'&&first>=0){
       buckets[first].unshift(x);dead.delete(first);show(chain?9:15,'将 '+x+' 写入位置 '+first+'。',first,'写入')
     }else{
       if(op==='?')out.push('缺失')
       show(chain?op==='?'?3:5:14,op==='+'?'表满，无可用位置。':'未找到该键。')
     }
   })
   return frames
 }}
}
export const hashOps:Lesson={name:'散列表的增删查',cases:{'跨过墓碑':'+1 +8 +15 -8 ?15 +22 ?22','墓碑之后有重键':'+1 +8 -1 +8 ?8','满表复用':'+0 +1 +2 +3 +4 +5 +6 -2 +9 ?9','负键':'+-1 +6 --1 ?6'},
 hint:'+x 插入，-x 删除，?x 查找。× 表示墓碑，· 表示空槽。拉链图在上方显示桶首。',variants:[hashEdit(false),hashEdit(true)]}
