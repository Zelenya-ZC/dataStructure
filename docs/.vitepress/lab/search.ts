import { strip, type Lesson, type Frame, type Variant } from './model'

function lookup(kind: 'scan'|'interpolate'|'block'): Variant['trace'] {
  return (input,x) => {
    const a = kind === 'scan' ? input : input.slice().sort((a,b)=>a-b)
    const frames: Frame[] = []
    const path: number[] = []
    let l = 0, r = a.length-1
    const index = a.filter((_,i) => i%3===2 || i===a.length-1)
    function show(line: number, message: string, i = -1, hit = false) {
      const rows: [string,string][] = [['目标值', String(x)],['检查下标', path.join(' → ') || '—']]
      if (kind === 'block') rows.push(['各块最大值',index.join('   ')||'空'])
      frames.push({line, message, rows, dots: strip(a.map(String), {}, k =>
        k===i ? hit ? 'green' : 'gold' : k>=l && k<=r ? 'blue' : undefined)})
    }
    show(1, kind==='scan' ? '保持原顺序，从左到右检查。' : '按升序预处理，蓝色标出候选范围。')
    if (kind === 'block') {
      let b = 0
      for (; b<index.length; b++) {
        const last = Math.min(a.length-1,b*3+2)
        path.push(last)
        show(3, '比较第 ' + (b+1) + ' 块的最大值 ' + index[b] + '。', last)
        if (index[b]>=x) break
        l+=3
      }
      r=Math.min(r,l+2)
      show(4, l>r ? '没有候选块。' : '只需在这个块中顺序扫描。')
    }
    while (l<=r) {
      let i=l
      if (kind==='interpolate') {
        if (x<a[l] || x>a[r]) { show(3,'目标超出端点值域。'); break }
        if (a[l]===a[r]) {
          path.push(l)
          show(4,'两端相等且目标在值域内，直接返回左端点。',l,true)
          return frames
        }
        i=l+Math.floor((x-a[l])*(r-l)/(a[r]-a[l]))
      }
      path.push(i)
      const line = kind==='interpolate'?6:kind==='block'?5:3
      if (a[i]===x) { show(line,'命中下标 '+i+'。',i,true); return frames }
      show(line,'下标 '+i+' 处的值为 '+a[i]+'，继续缩小范围。',i)
      if (kind==='interpolate' && a[i]>x) r=i-1
      else l=i+1
    }
    show(kind==='interpolate'?9:kind==='block'?6:4,'查找失败，返回 −1。')
    return frames
  }
}

export const search: Lesson = {
  name:'静态查找', cases:{'一般':'1 2 5 7 8 10 12 13','重复':'7 3 7 7 7 9','全相等':'7 7 7','缺失':'1 2 4 6 8','空表':''},
  param:['查找值',7], hint:'顺序查找保留输入顺序。插值与分块演示先排序，显示处理后的下标。每块至多三个元素。',
  variants:[{
    title:'顺序查找',prompt:'从无序表中返回 x 首次出现的下标，失败返回 −1。',
    code:`int find(const int a[], int n, int x) {
  for (int i=0; i<n; ++i)
    if (a[i] == x) return i;
  return -1;
}`,
    tips:[[2,'边界是 i < n','空表直接失败。倒序扫描时，第一次命中对应最大的匹配下标。'],[3,'相等就返回','表未排序，遇到大于目标的元素仍要继续找。']],
    trace:lookup('scan')
  },{
    title:'插值查找',prompt:'在非降序整数数组中估计目标位置，返回任意一个匹配下标。',
    code:`int interpolate(const int a[], int n, int x) {
  int l = 0, r = n-1;
  while (l<=r && a[l]<=x && x<=a[r]) {
    if (a[l]==a[r]) return l;
    int m=l+(1LL*x-a[l])*(r-l)/(1LL*a[r]-a[l]);
    if (a[m]==x) return m;
    if (a[m]<x) l=m+1; else r=m-1;
  }
  return -1;
}`,
    tips:[[3,'先检查区间与值域','空区间不能读端点。目标落在端点值之外可立即失败。'],[4,'先消除分母为零','两端值相等时，区间内的值都相等。'],[5,'用值的比例估计位置','先提升为宽整数再做减法与乘法。键很不均匀时可能每次只排除一个元素。']],
    trace:lookup('interpolate')
  },{
    title:'分块查找',prompt:'块间有序，每块至多 3 项。mx 存每块最大值，先选块再在块内查找。',
    code:`int block(const int a[], int n, const vector<int>& mx, int x) {
  int b=0;
  while (b<mx.size() && mx[b]<x) ++b;
  for (int i=3*b; i<n && i<3*b+3; ++i)
    if (a[i]==x) return i;
  return -1;
}`,
    tips:[[3,'选择首个最大值达标的块','若前一块的最大值仍小于 x，它不可能包含目标。块内可以无序。'],[4,'最后一块可能不足三项','同时受数组末尾和块末尾限制。']],
    trace:lookup('block')
  }]
}

function probes(kind: 'linear'|'quadratic'|'chain'|'double'): Variant['trace'] {
  return (input,x)=>{
    const frames:Frame[]=[]
    const slots:number[][]=Array.from({length:11},()=>[])
    const path:number[]=[]
    const mod=(v:number,m:number)=>((v%m)+m)%m
    function show(line:number,message:string,i=-1,hit=false){
      const dots=strip(slots.map(row=>row.length?String(row[0]):'·'),{},k=>k===i?hit?'green':'gold':undefined)
      const rows:[string,string][]=[['探测路径',path.join(' → ')||'—']]
      if(kind==='chain') rows.push(['非空桶',slots.flatMap((row,k)=>row.length?[k+' → '+row.join(' → ')]:[]).join('   ｜   ')||'空'])
      frames.push({line,message,dots,rows})
    }
    function locate(v:number,insert:boolean){
      path.length=0
      const h=mod(v,11)
      if(kind==='chain'){
        const bucket=slots[h]
        path.push(h)
        show(2,'定位到桶 '+h+'。',h)
        for(const key of bucket){
          show(4,'检查桶中的 '+key+'。',h,key===v)
          if(key===v)return true
        }
        if(insert){bucket.unshift(v);show(5,'把 '+v+' 头插到桶 '+h+'。',h)}
        return false
      }
      for(let t=0;t<11;t++){
        const offset=kind==='linear'?t:kind==='double'?t*(1+mod(v,10)):t*t
        const i=(h+offset)%11
        path.push(i)
        show(4,'键 '+v+' 探测下标 '+i+'。',i)
        if(slots[i][0]===v) return true
        if(!slots[i].length){
          if(insert){slots[i].push(v);show(6,'写入空槽 '+i+'。',i)}
          return false
        }
      }
      if(insert)show(8,'已走完探测序列，插入 '+v+' 失败。')
      return false
    }
    show(1,'表长 11，重复键只存一份。')
    for(const v of input) locate(v,true)
    const found=locate(x,false)
    show(kind==='chain'?found?4:6:found?5:8,found?'找到 '+x+'。':'未找到 '+x+'。',path.at(-1),found)
    return frames
  }
}
function open(kind:'linear'|'quadratic'|'double',title:string,step:string,reason:string):Variant {
  return {title,prompt:'在长度为 11 的散列表查找键 x。槽位是 optional<int>，无删除标记，mod 返回非负余数。',
    code:`int find(const Table& a, int x) {
  int h=mod(x,11);
  for (int t=0; t<11; ++t) {
    int i=(h+${step})%11;
    if (a[i] && *a[i]==x) return i;
    if (!a[i]) return -1;
  }
  return -1;
}`,
    tips:[[3,'限定探测次数','满表失败时也要结束，不能只等空位。'],[4,'从初始地址计算每一步',reason],[6,'区分空槽与墓碑','若支持惰性删除，遇墓碑仍要继续找，只有从未用过的空槽才能终止。']],
    trace:probes(kind)}
}
export const hash:Lesson={
  name:'散列表',cases:{'同一初址':'1 12 23 34 45','回绕':'10 21 32 43','重复键':'1 1 12 12 23','平方探测耗尽':'1 12 23 34 45 56 67','负键':'-10 1 12 23','空表':''},
  param:['查找值',23],caseTargets:{'回绕':32,'平方探测耗尽':67},hint:'依次插入，再查找。表长为 11，初址取非负余数。代码聚焦查找，建表也使用相同的探测次序。',
  variants:[open('linear','线性探测','t','每次向后走一步，末尾回绕。相邻冲突容易形成连续长段。'),
    open('quadratic','二次探测','t*t','这里采用单向平方增量。可能反复访问同一批槽位，即使有空槽也插不进去。'),
    open('double','双重散列','t*(1+mod(x,10))','步长取 1 到 10，与表长 11 互素，一轮能遍历全表。'),
    {title:'拉链法',prompt:'在长度为 11 的桶数组中查找 x。每个桶保存一条链表，返回命中结点或空指针。',
      code:`Node* find(Node* a[], int x) {
  int i=mod(x,11);
  for (Node* p=a[i]; p; p=p->next)
    if (p->key==x) return p;
  // 链尾仍未找到
  return nullptr;
}`,
      tips:[[2,'先找桶，再找结点','同一初址的键共享一条链。图中槽位只显示首结点。'],[4,'检查实际关键字','散列地址相同只说明发生冲突，不能据此认定键相同。']],trace:probes('chain')}]
}
