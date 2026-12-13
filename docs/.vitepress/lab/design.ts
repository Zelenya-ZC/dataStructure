import {strip,type Frame,type Lesson,type Variant,type TextVariant} from './model'

function change(dp:boolean):Variant['trace']{
  return (a,target)=>{
    if(target<0||target>24||!a.length||a.some(v=>v<=0))throw Error('请输入正整数面额，金额取 0 到 24。')
    const coins=[...new Set(a)].sort((x,y)=>y-x)
    const d=Array<number>(target+1).fill(Infinity),last=d.slice()
    const frames:Frame[]=[],used:number[]=[]
    d[0]=0
    function show(line:number,message:string,i=-1,j=-1){
      const labels=dp?d.map(x=>isFinite(x)?String(x):'∞'):coins.map(String)
      const dots=strip(labels,{},k=>k===i?'blue':k===j?'gold':undefined)
      if(dp)dots.forEach((p,k)=>{p.x=35+k%7*70;p.y=35+Math.floor(k/7)*82})
      frames.push({line,message,dots,width:dp?494:undefined,height:dp?82*Math.ceil(labels.length/7):undefined,
        rows:[['面额',coins.join(' ')],['目标金额',String(target)],['已取硬币',used.join(' + ')||'—']]})
    }
    let t=target
    show(1,dp?'下标表示金额，格内为最少枚数。':'面额降序，每次取不超过余额的最大面额。')
    if(dp){
      for(let i=1;i<=target;i++){
        for(const c of coins)if(i>=c){
          if(d[i-c]+1<d[i]){
            d[i]=d[i-c]+1;last[i]=c
            show(5,'金额 '+i+' 选择最后一枚 '+c+'，从 '+(i-c)+' 转移。',i,i-c)
          }
        }
        show(3,'金额 '+i+' 的最优值已确定。',i)
      }
      if(isFinite(d[t]))while(t){
        used.push(last[t]);t-=last[t]
        show(8,'按最后一枚硬币倒推，剩余 '+t+'。',t)
      }
    }else{
      for(const [i,c] of coins.entries())while(t>=c){
        used.push(c);t-=c
        show(4,'取 '+c+'，剩余 '+t+'。',i)
      }
    }
    show(dp?7:6,t?dp?'无可行解。':'贪心卡在余额 '+t+'，仍需检查其他选法。':'共取 '+used.length+' 枚。')
    return frames
  }
}
export const coins:Lesson={name:'找零与最优子结构',param:['金额',6],cases:{'贪心次优':'1 3 4','贪心卡住':'3 4','无解':'4 8','常见面额':'1 2 5 10','零金额':'2 3'},caseTargets:{'零金额':0,'常见面额':18},
  hint:'面额可重复取用，金额 0 到 24。同一面额只保留一次。',variants:[{
    title:'最大面额贪心',prompt:'面额按降序排列，每轮使用当前能放入的最大硬币，返回是否恰好凑成。',
    code:`bool greedy(int t) {
  for (int c:coins)
    while (t>=c) {
      take(c); t-=c;
    }
  return t==0;
}`,
    tips:[[3,'面额必须为正','否则余额可能永远不变。'],[6,'剩余为零只代表可行','1、3、4 凑 6 时取 4 导致需要三枚。']],trace:change(false)
  },{
    title:'动态规划',prompt:'求最少硬币数量并输出方案，金额不大，INF 取 t+1。每种面额不限次数。',
    code:`vector<int> d(t+1,t+1),last(t+1);
d[0]=0;
for (int i=1;i<=t;++i)
  for (int c:coins) if (c<=i && d[i-c]+1<d[i]) {
    d[i]=d[i-c]+1; last[i]=c;
  }
if (d[t]>t) return -1;
for (int i=t;i;i-=last[i]) take(last[i]);
return d[t];`,
    tips:[[2,'零金额的最优值是零','正金额初始化为不可达。'],[4,'枚举最后一枚','子问题金额更小，按金额递增填表。'],[7,'不可达时先退出','不能用未填的 last 倒推，否则可能死循环。']],trace:change(true)
  }]}

function nearest(divide:boolean):TextVariant['traceText']{
  return raw=>{
    const pairs=raw.trim().split(/\s+/).filter(Boolean)
    if(pairs.length>10||pairs.some(s=>!/^\d,\d$/.test(s)))throw Error('请输入至多 10 个点，例如 1,2 3,4。坐标为 0 至 9。')
    const pts=pairs.map((s,id)=>({id,x:+s[0],y:+s[2],label:'ABCDEFGHIJ'[id]}))
    type P=typeof pts[number]
    const frames:Frame[]=[]
    let best=Infinity,checks=0,answer='—',edge:{from:number,to:number,hot:boolean}[]=[]
    function show(line:number,message:string,group:P[],i?:P,j?:P){
      frames.push({line,message,width:494,height:494,round:true,edges:edge.slice(),
        dots:pts.map(p=>({id:p.id,x:31+p.x*48,y:463-p.y*48,label:p.label,
          tone:p===i||p===j?'gold':group.includes(p)?'blue':undefined})),
        rows:[['子问题',group.map(p=>p.label).join(' ')||'—'],['检查对数',String(checks)],['全局最短',answer+(isFinite(best)?'，距离平方 '+best:'')]]})
    }
    function test(a:P,b:P,group:P[],line:number){
      checks++
      const z=(a.x-b.x)**2+(a.y-b.y)**2
      if(z<best){best=z;answer=a.label+' 和 '+b.label;edge=[{from:a.id,to:b.id,hot:true}]}
      show(line,'比较 '+a.label+' 与 '+b.label+'，距离平方为 '+z+'。',group,a,b)
      return z
    }
    function solve(group:P[]):number{
      let d=Infinity
      if(!divide||group.length<=3){
        for(let i=0;i<group.length;i++)for(let j=i+1;j<group.length;j++)d=Math.min(d,test(group[i],group[j],group,divide?2:4))
        return d
      }
      const m=group.length>>1,x=group[m].x
      show(3,'按横坐标分半，右半的起始横坐标为 '+x+'。',group)
      d=Math.min(solve(group.slice(0,m)),solve(group.slice(m)))
      const band=group.filter(p=>(p.x-x)**2<d).sort((a,b)=>a.y-b.y)
      show(5,'只保留横向距离平方小于 '+d+' 的点，按纵坐标排序。',band)
      for(let i=0;i<band.length;i++)for(let j=i+1;j<band.length&&(band[j].y-band[i].y)**2<d;j++)
        d=Math.min(d,test(band[i],band[j],band,8))
      return d
    }
    show(1,'各点按输入顺序命名，高亮线段表示当前全局最近对。',pts)
    solve(pts.slice().sort((a,b)=>divide?a.x-b.x:0))
    show(1,pts.length<2?'点数不足，无法组成点对。':'最近点对为 '+answer+'。',[])
    return frames
  }
}
export const closest:Lesson={name:'枚举与分治',cases:{'跨越分界':'0,1 1,7 4,5 5,5 8,2 9,8','同横坐标':'2,1 2,4 2,8 2,6','重合':'1,1 5,5 1,1 8,9','单点':'5,5'},
 hint:'输入 x,y，坐标为 0 到 9，最多十个点。重合点共享位置，以文字中的编号区分。',variants:[
  {title:'枚举点对',prompt:'返回平面最近点对的距离平方。dist2 使用足够宽的数值类型。',
    code:`double d=INF;
for (int i=0;i<n;++i)
  for (int j=i+1;j<n;++j)
    d=min(d,dist2(p[i],p[j]));
return d;`,
    tips:[[3,'只取 i 小于 j','排除自己并消除重复，两点坐标相同仍有不同编号。'],[4,'比较距离平方即可','开方严格单调，最终需要距离时再开方。']],traceText:nearest(false)},
  {title:'分治与带状区',prompt:'点按 x 排序。brute 枚举小区间，strip 在当前区间中收集横距平方小于 d 的点并按 y 排序。',
    code:`double solve(int l,int r) {
  if (r-l<=3) return brute(l,r);
  int m=(l+r)/2;
  double d=min(solve(l,m),solve(m,r));
  auto q=strip(l,r,p[m].x,d);
  for (int i=0;i<q.size();++i)
    for (int j=i+1;j<q.size() && dy2(q[i],q[j])<d;++j)
      d=min(d,dist2(q[i],q[j]));
  return d;
}`,
    tips:[[4,'先求两侧内部最小值','还必须处理跨分界的点对。'],[5,'不要改变原数组的横坐标次序','带状区单独按 y 排序。'],[7,'纵距已不小于当前最优距离就停','这里 d 与 dy2 都是平方，单位要一致。']],traceText:nearest(true)}
 ]}
export const optimal:Lesson={name:'最优二叉搜索树',cases:{'热点在侧':'8 2 1 3','等频':'1 1 1 1 1','零权':'0 5 0','空表':''},
 hint:'依次输入有序键的成功查找频次，非负，最多 8 项。图中下标即键编号。',variants:[{
  title:'区间动态规划',prompt:'只计成功查找，根比较一次。d 与 root 为二维表，空区间代价为 0，sum 由前缀和提供。',
  code:`for (int len=1;len<=n;++len)
  for (int l=0;l+len<=n;++l) {
    int r=l+len; d[l][r]=INF;
    for (int k=l;k<r;++k) {
      int cost=d[l][k]+d[k+1][r]+sum(l,r);
      if (cost<d[l][r]) {
        d[l][r]=cost; root[l][r]=k;
      }
    }
  }`,
  tips:[[1,'区间从短到长','根把有序键分成两个连续区间。'],[5,'两个子问题都跳过根','左右为 [l,k) 与 [k+1,r)，整体加一次全部频次。'],[7,'记下最优根','从完整区间按 root 递归即可恢复树。']],
  trace(a){
    if(a.length>8||a.some(x=>x<0))throw Error('需要 0 到 8 个非负频次。')
    const n=a.length,frames:Frame[]=[],d=Array.from({length:n+1},()=>Array(n+1).fill(0)),root=d.map(r=>r.slice())
    const expr=(l:number,r:number):string=>l===r?'·':root[l][r]+'('+expr(l,root[l][r])+','+expr(root[l][r]+1,r)+')'
    function show(line:number,message:string,l=0,r=0,k=-1){
      frames.push({line,message,dots:strip(a.map(String),{},i=>i===k?'gold':i>=l&&i<r?'blue':undefined),
        rows:[['区间','['+l+', '+r+')'],['最小代价',String(d[l][r])],['当前最优树',expr(l,r)]]})
    }
    show(1,'空区间的代价为零。')
    for(let len=1;len<=n;len++)for(let l=0;l+len<=n;l++){
      const r=l+len,w=a.slice(l,r).reduce((x,y)=>x+y,0)
      d[l][r]=Infinity
      for(let k=l;k<r;k++){
        const cost=d[l][k]+d[k+1][r]+w,better=cost<d[l][r]
        if(better){d[l][r]=cost;root[l][r]=k}
        show(better?7:5,'以 '+k+' 为根的代价是 '+cost+(better?'，更新最优根。':'，保留原选择。'),l,r,k)
      }
    }
    show(7,'完整区间求解结束。',0,n,n?root[0][n]:-1)
    return frames
  }
}]}
