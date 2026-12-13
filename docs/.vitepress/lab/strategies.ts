import {strip,type Lesson,type Frame,type Dot,type Edge} from './model'
export const queens:Lesson={name:'N 皇后',cases:{'四皇后':'4','无解':'3','五皇后':'5','单格':'1','八皇后':'8'},
 hint:'输入棋盘边长 1 到 8，搜索第一组解。金色为候选，绿色为已放置，红色为回退。',variants:[{
  title:'逐行回溯',prompt:'初始所有列和对角线可用，pos 记录每行所选列。返回第一组解。',
  code:`bool solve(int r) {
  if (r==n) return true;
  for (int c=0;c<n;++c) {
    int a=r+c,b=r-c+n-1;
    if (col[c] || up[a] || down[b]) continue;
    col[c]=up[a]=down[b]=true; pos[r]=c;
    if (solve(r+1)) return true;
    col[c]=up[a]=down[b]=false;
  }
  return false;
}`,
  tips:[[4,'两种对角线分别看和与差','差可能为负，加 n−1 平移，两组标记各长 2n−1。'],[6,'每次递归只决定一行','列与两条对角线同步占用。'],[8,'失败才回退','若要统计全部解，到达终点时累加，返回后都要撤销。']],
  trace(a){
    const n=a[0]
    if(a.length!==1||n<1||n>8)throw Error('请输入一个 1 至 8 的整数。')
    const pos:number[]=[],frames:Frame[]=[]
    function show(line:number,message:string,row=-1,col=-1){
      const dots:Dot[]=Array.from({length:n*n},(_,id)=>{
        const r=Math.floor(id/n),c=id%n,focus=row===r&&col===c
        return {id,x:28+c*48,y:28+r*48,label:pos[r]===c||focus?'♛':'·',
          tone:focus?line===8?'red':'gold':pos[r]===c?'green':undefined}
      })
      frames.push({line,message,dots,compact:true,width:n*48+8,height:n*48+8,
        rows:[['各行列号',pos.join('  ')||'—'],['下一行',pos.length===n?'已满':String(pos.length)]]})
    }
    function place(r:number):boolean{
      if(r===n)return true
      for(let c=0;c<n;c++){
        if(pos.some((v,i)=>v===c||Math.abs(v-c)===r-i))continue
        show(5,'第 '+r+' 行第 '+c+' 列未受攻击。',r,c)
        pos.push(c)
        show(6,'占用该列和两条对角线。')
        if(place(r+1))return true
        pos.pop()
        show(8,'后续无解，撤销此处并试下一列。',r,c)
      }
      return false
    }
    show(1,'行列编号均从 0 开始。冲突候选直接跳过。')
    const found=place(0)
    show(found?2:10,found?'找到一组合法摆放。':'候选已穷尽，无解。')
    return frames
  }
}]}
export const partition:Lesson={name:'等和划分',cases:{'需要回退':'2 5 4 3','奇数和':'1 2 4','无解':'2 2 2','重复':'1 1 2 2','空集':''},
 hint:'非负整数，最多 9 项。每个位置至多用一次，允许空组。',variants:[{
  title:'选择与撤销',prompt:'若总和为偶数，从 need=总和/2 出发找一个子集。suffix[i] 是从 i 到末尾的和。',
  code:`bool split(int i,int need) {
  if (!need) return true;
  if (i==n || need<0 || suffix[i]<need) return false;
  chosen[i]=true;
  if (split(i+1,need-a[i])) return true;
  chosen[i]=false;
  return split(i+1,need);
}`,
  tips:[[2,'找到一半即可','剩余项自然组成另一组。若题目禁止空组要另查全零输入。'],[3,'剩余总和不够就剪枝','仅当所有数非负才可如此剪枝。'],[6,'撤销后进入不选分支','两条分支都要推进下标，重复值按位置处理。']],
  trace(a){
    if(a.length>9||a.some(x=>x<0))throw Error('请输入至多 9 个非负数。')
    const sum=a.reduce((s,v)=>s+v,0),picked=new Set<number>(),frames:Frame[]=[]
    function show(line:number,message:string,i:number,need:number){
      frames.push({line,message,dots:strip(a.map(String),{},j=>picked.has(j)?'green':j===i?'gold':undefined),
        rows:[['还差',String(need)],['已选下标',[...picked].join(' ')||'—']]})
    }
    function dfs(i:number,need:number):boolean{
      if(!need)return true
      if(i===a.length||need<0||a.slice(i).reduce((s,v)=>s+v,0)<need){
        show(3,'余额为负或剩余项不足，剪掉这一支。',i,need);return false
      }
      picked.add(i);show(4,'选取下标 '+i+'。',i,need-a[i])
      if(dfs(i+1,need-a[i]))return true
      picked.delete(i);show(6,'撤销下标 '+i+'，转入不选分支。',i,need)
      return dfs(i+1,need)
    }
    show(1,'总和为 '+sum+'。',0,sum/2)
    if(sum%2)show(1,'总和为奇数，不可等分。',-1,sum/2)
    else{
      const ok=dfs(0,sum/2)
      show(ok?2:7,ok?'绿色记录与其余记录的和相同。':'搜索完毕，无法等分。',-1,ok?0:sum/2)
    }
    return frames
  }
}]}
export const skip:Lesson={name:'跳表',cases:{'一般':'1 4 8 11 16 19 25 30 31','未命中':'2 7 12 15 22','重复键':'3 3 8 8 16','空表':''},
 param:['查找值',16],hint:'输入自动去重排序，最多 4 层。调整种子改变晋升结果，比较同一集合的查找路径。',variants:[{
  title:'自顶向下查找',valueLabel:'随机种子',prompt:'头结点拥有全部层，level 为总层数。数组 update 保存每层最后一个严格小于 x 的结点。',
  code:`Node* p=head;
for (int i=level-1;i>=0;--i) {
  while (p->next[i] && p->next[i]->key<x)
    p=p->next[i];
  update[i]=p;
}
p=p->next[0];
return p && p->key==x?p:nullptr;`,
  tips:[[3,'严格小于才右移','等值先停，保持前驱语义，便于插入和删除。'],[5,'记下每层前驱','高层只负责跳过区间，下降时当前位置必有下一层链接。'],[7,'底层再前进一步','先查空再比较键。']],
  trace(input,x,seed){
    const a=[...new Set(input)].sort((a,b)=>a-b)
    let state=seed+101
    function flip(){state=state*48271%2147483647;return state%2===0}
    const h=[4,...a.map(()=>{let k=1;while(k<4&&flip())k++;return k})]
    const frames:Frame[]=[],dots:Dot[]=[],edges:Edge[]=[],path:string[]=[]
    let p=0
    for(let i=3;i>=0;i--){
      let last=-1
      h.forEach((height,j)=>{
        if(height<=i)return
        const id=i*20+j
        dots.push({id,x:38+j*73,y:36+(3-i)*79,label:j?String(a[j-1]):'H'})
        if(last!==-1)edges.push({from:last,to:id,arrow:true,lane:'direct'})
        if(i)edges.push({from:id,to:id-20})
        last=id
      })
    }
    function show(line:number,message:string,i:number,j=p){
      const id=i*20+j
      path.push('L'+i+'·'+(j?a[j-1]:'H'))
      frames.push({line,message,dots:dots.map(d=>({...d,tone:d.id===id?'blue':undefined})),edges,width:h.length*73+4,height:312,round:true,
        rows:[['目标',String(x)],['路径',path.join(' → ')]]})
    }
    for(let i=3;i>=0;i--){
      show(2,'进入第 '+i+' 层。',i)
      while(true){
        const j=h.findIndex((height,k)=>height>i&&k>p)
        if(j<0||a[j-1]>=x)break
        p=j;show(4,'后继小于目标，水平向右。',i)
      }
      show(5,'保存本层前驱。',i)
    }
    show(8,a[p]===x?'命中 '+x+'。':'底层后继为空或键不等，未命中。',0,p<a.length?p+1:p)
    return frames
  }
}]}
export const primality:Lesson={name:'随机判素',cases:{'伪素数':'341 2 3','素数':'37 2 5 7','卡迈克尔数':'561 2 5 7','小合数':'9 2 4','小素数':'2'},
 hint:'先输入待测整数 2 到 999，再给出至多 6 个试验底数，范围 2 到 n−2。固定样本便于重放。',variants:[{
  title:'费马测试',prompt:'对 n≥4 逐个检验给定底数，返回是否通过全部试验。乘积在题设范围内不会溢出。',
  code:`for (long long a:bases) {
  int e=n-1; long long r=1;
  while (e) {
    if (e&1) r=r*a%n;
    a=a*a%n; e>>=1;
  }
  if (r!=1) return false;
}
return true;`,
  tips:[[4,'二进制快速幂','低位为 1 才把当前幂乘入结果。'],[5,'每次平方都取模','同时把指数右移一位。'],[7,'失败可以确认合数','全部通过仍可能是合数，341 在底数 2 下就会通过。']],
  traceText(raw){
    const parts=raw.trim().split(/\s+/)
    const [n,...bases]=parts.map(Number)
    if(parts.some(x=>!/^\d{1,3}$/.test(x))||n<2||bases.length>6||n>3&&!bases.length||bases.some(a=>a<2||a>n-2))throw Error('先写 2 至 999 的 n。n≥4 时给 1 至 6 个底数，取 2 到 n−2。')
    const frames:Frame[]=[]
    function show(line:number,message:string,i=-1,r=1,a=0,e=0){
      frames.push({line,message,dots:strip(bases.map(String),{},j=>j===i?'blue':undefined),
        rows:[['待测数',String(n)],['结果 r',String(r)],['当前幂',String(a)],['剩余指数',String(e)]]})
    }
    if(n<=3){show(1,'2 和 3 可直接判为素数。');return frames}
    for(const [i,x] of bases.entries()){
      let a=x,r=1,e=n-1
      show(2,'检验底数 '+x+'。',i,r,a,e)
      while(e){
        if(e&1){r=r*a%n;show(4,'当前二进制位为 1，乘入结果。',i,r,a,e)}
        a=a*a%n;e>>=1;show(5,'底数平方取模，指数减半取整。',i,r,a,e)
      }
      if(r!==1){show(7,'余数不为 1，确定为合数。',i,r,a,e);return frames}
    }
    show(9,'这些底数全部通过，尚不能断言是素数。')
    return frames
  }
}]}
