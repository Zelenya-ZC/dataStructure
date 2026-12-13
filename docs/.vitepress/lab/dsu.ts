import type { Frame, Lesson, TextVariant } from './model'
function union(compress:boolean):TextVariant{
  return {title:compress?'按大小合并与路径压缩':'按大小合并',
    prompt:'根存负的集合大小，其他元素存父下标。初始全为 −1，合并后返回是否发生改变。',
    code:`int find(int x) {
  if (p[x]<0) return x;
  return ${compress?'p[x]=':''}find(p[x]);
}
bool join(int x,int y) {
  x=find(x); y=find(y);
  if (x==y) return false;
  if (p[x]>p[y]) swap(x,y);
  p[x]+=p[y];
  p[y]=x; return true;
}`,
    tips:[[3,compress?'递归返回时直连根':'沿父指针向上走',compress?'每个经过的结点都写回最终代表。集合大小不变。':'保留父链，便于和路径压缩版对比。'],[7,'相同代表直接返回','重复合并不能重复累加大小。'],[8,'负数越小，集合越大','合并前找根，先累加再改小树的父指针。']],
    traceText(raw){
      const data=raw.trim().split(/\s+/)
      if(data.length>17||!/^([1-9]|10)$/.test(data[0]))throw Error('先写元素数 1 到 10，再写至多 16 次操作。')
      const n=Number(data.shift()),p=Array(n).fill(-1) as number[],frames:Frame[]=[]
      function show(line:number,message:string,active=-1){
        const edges=p.flatMap((v,i)=>v>=0?[{from:i,to:v,arrow:true,lane:'direct' as const}]:[])
        const depth=(i:number):number=>p[i]<0?0:1+depth(p[i])
        const order:number[]=[]
        const visit=(i:number)=>{order.push(i);p.forEach((v,j)=>{if(v===i)visit(j)})}
        p.forEach((v,i)=>{if(v<0)visit(i)})
        const dots=p.map((v,i)=>({id:i,label:String(i),x:40+order.indexOf(i)*74,y:38+depth(i)*90,
          tone:i===active?'blue' as const:v<0?'green' as const:undefined}))
        frames.push({line,message,edges,dots,width:n*74+8,height:90+90*Math.max(...p.map((_,i)=>depth(i))),round:true,
          rows:[['父数组',p.join('    ')],['集合数',String(p.filter(x=>x<0).length)]]})
      }
      function find(i:number):number{
        show(2,'检查 '+i+' 的父指针。',i)
        if(p[i]<0)return i
        const r=find(p[i])
        if(compress&&p[i]!==r){p[i]=r;show(3,'将 '+i+' 直接连到根 '+r+'。',i)}
        return r
      }
      show(1,'每个元素自成一组。')
      for(const op of data){
        if(!/^\d(-\d)?$/.test(op)||op.split('-').some(x=>Number(x)>=n))throw Error('下标应在 0 到 '+(n-1)+'，可输入 0-1 或单个下标。')
        const [x,y]=op.split('-').map(Number)
        let i=find(x)
        if(y===undefined){show(2,x+' 所属集合的代表为 '+i+'。',i);continue}
        let j=find(y)
        if(i===j){show(7,'两者已在同一集合。',i);continue}
        if(p[i]>p[j])[i,j]=[j,i]
        show(8,'将根 '+j+' 接到根 '+i+'。',j)
        p[i]+=p[j];p[j]=i
        show(10,'合并完成，集合大小为 '+(-p[i])+'。',i)
      }
      return frames
    }}
}
export const dsu:Lesson={name:'并查集',cases:{'压缩长链':'8 0-1 2-3 0-2 4-5 6-7 4-6 0-4 7 7','重复合并':'4 0-1 1-2 2-0 3','单元素':'1 0-0 0'},
  hint:'第一项为元素数 n，编号从 0 开始。a-b 表示合并，单个下标表示查找。绿色为根。',variants:[union(false),union(true)]}
