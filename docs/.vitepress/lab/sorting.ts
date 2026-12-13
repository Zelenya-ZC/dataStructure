import {records,strip,commonCases,treeDots,type Frame,type Lesson,type Variant} from './model'

function sorting(kind:'binary'|'shell'|'heap'|'top'|'bottom'|'radix'):Variant['trace']{
  return input=>{
    const a=records(input),n=a.length,frames:Frame[]=[]
    let limit=n,checks=0,writes=0,info=''
    function show(line:number,message:string,i=-1,j=-1,done=false){
      const color=(k:number)=>done?'green' as const:k===i?'blue' as const:k===j?'gold' as const:undefined
      const labels=a.map(x=>x.label)
      const scene=kind==='heap'?treeDots(labels.slice(0,limit),color):{dots:strip(labels,{},color)}
      scene.dots.forEach((d,k)=>d.id=a[k].id)
      if('edges' in scene)scene.edges=scene.edges.map(e=>({from:a[e.from].id,to:a[e.to].id}))
      const rows:[string,string][]=[['键比较',String(checks)],['原数组写入',String(writes)]]
      if(info)rows.push(['当前状态',info])
      if(kind==='heap')rows.push(['堆区 ｜ 有序区',labels.slice(0,limit).join(' ')+' ｜ '+labels.slice(limit).join(' ')])
      frames.push({...scene,rows,line,message})
    }
    function swap(i:number,j:number,line:number){
      ;[a[i],a[j]]=[a[j],a[i]]
      writes+=2
      show(line,'交换 '+a[j].label+' 与 '+a[i].label+'。',i,j)
    }
    show(1,'相等记录用原位置字母标记。')
    if(kind==='binary'||kind==='shell'){
      for(let gap=kind==='binary'?1:n>>1;gap;gap>>=1){
        for(let i=gap;i<n;i++){
          let l=0,r=i
          const x=a[i]
          info='间距 '+gap+'，待插入 '+x.label
          if(kind==='binary'){
            while(l<r){
              const m=(l+r)>>1
              checks++
              show(5,'在 ['+l+', '+r+') 内检查中点。相等时向右找。',i,m)
              if(x.value<a[m].value)r=m
              else l=m+1
            }
            show(7,'插入位置为 '+l+'，其后记录依次右移。',i,l)
            for(let j=i;j>l;j--)swap(j,j-1,7)
          }else{
            for(let j=i;j>=gap;j-=gap){
              checks++
              show(4,'比较同一组中相距 '+gap+' 的记录。',j,j-gap)
              if(a[j].value>=a[j-gap].value)break
              swap(j,j-gap,5)
            }
          }
        }
      }
    }else if(kind==='heap'){
      function down(i:number){
        while(2*i+1<limit){
          let c=2*i+1
          if(c+1<limit){checks++;if(a[c+1].value>a[c].value)c++}
          checks++
          show(5,'选较大孩子 '+a[c].label+' 与父结点比较。',i,c)
          if(a[i].value>=a[c].value)break
          swap(i,c,6);i=c
        }
      }
      for(let i=(n>>1)-1;i>=0;i--)down(i)
      show(9,'大根堆建成，每轮将最大值送到堆尾。')
      while(limit>1){
        swap(0,limit-1,11)
        limit--
        show(12,'堆缩短一个位置，再从根下沉。',0)
        down(0)
      }
    }else if(kind==='radix'){
      const offset=-Math.min(...input,0),max=Math.max(0,...input)+offset
      for(let p=1;p<=Math.max(1,max)&&n;p*=10){
        const buckets=Array.from({length:10},()=>[] as typeof a)
        const describe=()=>buckets.flatMap((b,i)=>b.length?[i+' → '+b.map(x=>x.label).join(' ')]:[]).join(' ｜ ')
        a.forEach((x,i)=>{
          const d=Math.floor((x.value+offset)/p)%10
          buckets[d].push(x);info=describe()
          show(6,'加 '+offset+' 后取位权 '+p+' 对应的数字 '+d+'，追加到桶尾。',i)
        })
        a.splice(0,n,...buckets.flat());writes+=n
        show(8,'按桶号从小到大收集，同桶保持原顺序。')
      }
    }else{
      function merge(l:number,m:number,r:number){
        let i=l,j=m
        const b:typeof a=[]
        while(i<m||j<r){
          if(i<m&&j<r)checks++
          const left=j===r||i<m&&a[i].value<=a[j].value
          b.push(left?a[i++]:a[j++])
          info='辅助区 '+b.map(x=>x.label).join(' ')
          show(5,'合并 ['+l+', '+m+') 与 ['+m+', '+r+')，取'+(left?'左':'右')+'段首项。',left?i-1:j-1)
        }
        a.splice(l,r-l,...b);writes+=r-l
        show(7,'写回原区间。',l,r-1)
      }
      function rec(l:number,r:number){
        if(r-l<2)return
        const m=(l+r)>>1
        show(11,'在 '+m+' 处分开，先处理左半段。',l,r-1)
        rec(l,m);rec(m,r);merge(l,m,r)
      }
      if(kind==='top')rec(0,n)
      else for(let w=1;w<n;w*=2)for(let i=0;i+w<n;i+=2*w)merge(i,i+w,Math.min(n,i+2*w))
    }
    info=a.map(x=>x.label).join(' ')
    show(1,'排序结束。核对相等项的先后关系。',-1,-1,true)
    return frames
  }
}
export const advancedSort:Lesson={name:'折半插入、希尔与堆排序',cases:{'跨组换位':'2 2 1 3',...commonCases},
  hint:'交换计两次原数组写入，比较只计记录键之间的大小判断。堆排序图只画尚未出堆的部分。',variants:[{
    title:'折半插入',prompt:'将每个新元素插到已经有序的前缀中，相等元素的相对顺序保持不变。',
    code:`void insertion(int a[],int n) {
  for (int i=1;i<n;++i) {
    int l=0,r=i;
    while (l<r) {
      int m=(l+r)/2; if (a[i]<a[m]) r=m; else l=m+1;
    }
    for (int j=i;j>l;--j) swap(a[j],a[j-1]);
  }
}`,
    tips:[[3,'半开区间不含自己','右端点为 i，允许最终插到 i。'],[5,'找第一个严格大于自己的位置','等值向右收缩左界，效果等同 upper_bound。'],[7,'比较与移动分开算','二分只优化定位。逆序时仍有 n(n−1)/2 次相邻交换。']],trace:sorting('binary')
  },{
    title:'希尔排序',prompt:'按折半增量在各组中做插入排序。',
    code:`void shell(int a[],int n) {
  for (int g=n/2;g>0;g/=2)
    for (int i=g;i<n;++i)
      for (int j=i;j>=g && a[j]<a[j-g];j-=g)
        swap(a[j],a[j-g]);
}`,
    tips:[[2,'最后一个有效间距为 1','最后一趟就是直接插入。'],[4,'每次后退一个间距','同组只比较相距 g 的记录，不能写成 j--。'],[5,'远距离交换可能跨过等值项','即使组内稳定，跨组后也可能失稳。']],trace:sorting('shell')
  },{
    title:'堆排序',prompt:'用零基大根堆原地升序排序，down 的第二个参数为有效长度。',
    code:`void heapSort(int a[],int n) {
  auto down=[&](int i,int len){
    for (int c; (c=2*i+1)<len; i=c) {
      if (c+1<len && a[c+1]>a[c]) ++c;
      if (a[i]>=a[c]) break;
      swap(a[i],a[c]);
    }
  };
  for (int i=n/2-1;i>=0;--i) down(i,n);
  for (int end=n-1;end>0;--end) {
    swap(a[0],a[end]);
    down(0,end);
  }
}`,
    tips:[[4,'先确认存在右孩子','选择较大孩子，才能同时满足两侧堆序。'],[9,'从最后一个分支结点向前建堆','零基父下标为 (i−1)/2，建堆总成本线性。'],[12,'有序尾段不再参与下沉','end 已是最大值的位置，有效长度恰为 end。']],trace:sorting('heap')
  }]}
function mergeVariant(rec:boolean):Variant{
  return {title:rec?'自顶向下':'自底向上',prompt:'用共享的辅助数组 b 对半开区间做稳定归并排序。',
    code:`void merge(int a[],int b[],int l,int m,int r) {
  int i=l,j=m,k=l;
  while (i<m || j<r) {
    bool left=j==r || (i<m && a[i]<=a[j]);
    b[k++]=left?a[i++]:a[j++];
  }
  copy(b+l,b+r,a+l);
}
${rec?`void sortRange(int a[],int b[],int l,int r) {
  if (r-l<2) return;
  int m=l+(r-l)/2;
  sortRange(a,b,l,m); sortRange(a,b,m,r);
  merge(a,b,l,m,r);
}`:`void sortAll(int a[],int b[],int n) {
  for (int w=1;w<n;w*=2)
    for (int i=0;i+w<n;i+=2*w)
      merge(a,b,i,i+w,min(n,i+2*w));
}`}`,
    tips:[[4,'先判耗尽再取元素','短路判断保护两段的末尾。相等时左段优先。'],[7,'只写回本次区间','临时数组可全程复用。'],[10,rec?'长度小于二立即返回':'段长每轮翻倍',rec?'先让左右有序，再合并。':'落单的末段留到下一轮，右界不超过 n。']],trace:sorting(rec?'top':'bottom')}
}
export const mergeSort:Lesson={name:'二路归并',cases:commonCases,variants:[mergeVariant(true),mergeVariant(false)]}
export const radix:Lesson={name:'基数排序',cases:{'正负混合':'-9 11 2 -9 15 0 -12',...commonCases},variants:[{
  title:'最低位优先 LSD',prompt:'输入范围 −99 到 99，先平移键，再按十进制从低位到高位稳定分配。',
  code:`void radix(vector<int>& a) {
  if (a.empty()) return;
  int off=-min(0,*min_element(a.begin(),a.end()));
  int top=max(1,*max_element(a.begin(),a.end())+off);
  for (int p=1;p<=top;p*=10) {
    vector<int> b[10]; for (int x:a) b[(x+off)/p%10].push_back(x);
    a.clear();
    for (auto& q:b) a.insert(a.end(),q.begin(),q.end());
  }
}`,
  tips:[[3,'统一平移保留大小关系','先消除负数的负余数问题。更宽的输入须防止取负和位权溢出。'],[6,'只用当前位分桶','入桶存原记录，桶内先进先出。'],[8,'收集保持低位成果','每轮结束后已按处理过的低位整体有序。']],trace:sorting('radix')
}]}
