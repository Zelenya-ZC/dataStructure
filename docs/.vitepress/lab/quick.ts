import { commonCases, records, strip, type Frame, type Lesson } from './model'

export const quick: Lesson = {
  name: '快速排序', cases: commonCases,
  variants: [{
    title: '挖坑法', prompt: '在闭区间 [l, r] 内升序排序，取首元素为基准。允许关键字重复。',
    code: `void quick(int a[], int l, int r) {
  if (l >= r) return;
  int i = l, j = r, k = a[l];
  while (i < j) {
    while (i < j && a[j] >= k) --j;
    a[i] = a[j];
    while (i < j && a[i] <= k) ++i;
    a[j] = a[i];
  }
  a[i] = k;
  quick(a, l, i - 1);
  quick(a, i + 1, r);
}`,
    tips: [[3, '挖出左端，先找右边', 'k 单独保存。左侧空位需要一个小于 k 的值，因此 j 先行。'],
      [5, '相等时也要推进', '本写法覆盖后没有额外的 ++i 或 --j。两侧同时去掉等号，全相等数组就会停在原地。'],
      [6, '空位随覆盖而转移', '右侧的小值填左坑，原位置成为新坑。两指针相遇时自赋值无影响。'],
      [10, '相遇才归位', '此时左侧都 ≤ k，右侧都 ≥ k。只有基准到达了确定的位置。'],
      [11, '递归必须缩小区间', '这个返回位置是基准下标，左右两段都排除它。其他划分法返回的分界点可能有不同含义。']],
    trace(values) {
      const a = records(values)
      const done = new Set<number>()
      const frames: Frame[] = []
      const stack: string[] = []
      let hole = -1, pivot = ''
      function show(line: number, message: string, i = -1, j = -1) {
        const dots = strip(a.map((v, t) => t === hole ? '□' : v.label), { i, j }, t =>
          t === hole ? 'purple' : done.has(t) ? 'green' : t === i || t === j ? 'gold' : undefined)
        dots.forEach((dot, t) => { dot.id = t === hole ? -1 : a[t].id })
        frames.push({ line, dots, message, rows: [['调用栈', stack.join(' → ') || '已返回'], ['暂存 k', pivot || '—']] })
      }
      function sort(l: number, r: number) {
        stack.push('[' + l + ', ' + r + ']')
        if (l >= r) {
          if (l === r) done.add(l)
          show(2, l === r ? '单元素已就位。' : '空区间直接返回。')
          stack.pop()
          return
        }
        let i = l, j = r
        const k = a[l]
        hole = i
        pivot = k.label
        show(3, '暂存首元素，左端形成第一个空位。', i, j)
        while (i < j) {
          while (i < j && a[j].value >= k.value) {
            --j
            show(5, '右侧值大于或等于基准，j 左移。', i, j)
          }
          if (i < j) {
            a[i] = a[j]
            hole = j
            show(6, '较小值填入左坑，空位移到右侧。', i, j)
          }
          while (i < j && a[i].value <= k.value) {
            ++i
            show(7, '左侧值小于或等于基准，i 右移。', i, j)
          }
          if (i < j) {
            a[j] = a[i]
            hole = i
            show(8, '较大值填入右坑，空位移到左侧。', i, j)
          }
        }
        a[i] = k
        hole = -1
        pivot = ''
        done.add(i)
        show(10, '指针相遇，基准归位。绿色表示位置已确定。', i, j)
        sort(l, i - 1)
        sort(i + 1, r)
        stack.pop()
      }
      sort(0, a.length - 1)
      show(12, '所有区间处理完毕。观察相等记录的相对次序。')
      return frames
    }
  },{
    title:'三路划分与显式栈',prompt:'闭区间快排，用显式栈保存端点。三路划分后跳过整个等值段，优先处理较小区间。',
    code:`void quick3(int a[],int n) {
  vector<pair<int,int>> st{{0,n-1}};
  while (!st.empty()) {
    auto [l,r]=st.back(); st.pop_back();
    if (l>=r) continue;
    int lt=l,i=l,gt=r,k=a[l];
    while (i<=gt) {
      if (a[i]<k) swap(a[lt++],a[i++]);
      else if (a[i]>k) swap(a[i],a[gt--]);
      else ++i;
    }
    pair<int,int> x{l,lt-1},y{gt+1,r};
    if (lt-l<r-gt) swap(x,y);
    if (x.first<x.second) st.push_back(x);
    if (y.first<y.second) st.push_back(y);
  }
}`,
    tips:[[6,'把基准的值单独保存','后面会交换数组中的记录，不能一直读取 a[l] 作为基准。'],
      [8,'小于段和等于段一起向右扩展','左端换过来的元素已知等于基准，或是一次自交换。'],
      [9,'右端换入的是未知值','只减 gt，留在原地继续检查 i。'],
      [13,'大段先压栈，小段先处理','左右子段都排除等值段。较小者最多为原长度的一半，待处理栈深为对数级。']],
    trace(values){
      const a=records(values),frames:Frame[]=[],done=new Set<number>()
      const st:[number,number][]=[[0,a.length-1]]
      function show(line:number,message:string,lt=-1,i=-1,gt=-1,key='—'){
        const dots=strip(a.map(x=>x.label),{},j=>done.has(j)?'green':j===i?'gold':j>=lt&&j<i?'purple':j>=i&&j<=gt?'blue':undefined)
        dots.forEach((d,j)=>d.id=a[j].id)
        frames.push({line,message,dots,rows:[['待处理栈',st.map(pair=>'['+pair.join(',')+']').join(' ')||'空'],
          ['基准',key],['lt / i / gt',lt<0?'—':[lt,i,gt].join(' / ')]]})
      }
      show(2,'右侧为栈顶，取出闭区间。')
      while(st.length){
        const [l,r]=st.pop()!
        if(l>=r){if(l===r)done.add(l);continue}
        let lt=l,i=l,gt=r
        const k=a[l].value
        show(6,'待检查区间为 ['+i+', '+gt+']，紫色表示等值段。',lt,i,gt,String(k))
        while(i<=gt){
          if(a[i].value<k){
            ;[a[lt],a[i]]=[a[i],a[lt]]
            lt++;i++
            show(8,'小项送到左侧，lt 与 i 同时前进。',lt,i,gt,String(k))
          }else if(a[i].value>k){
            ;[a[i],a[gt]]=[a[gt],a[i]]
            gt--
            show(9,'大项送到右侧，i 不变。',lt,i,gt,String(k))
          }else{
            i++;show(10,'相等，直接越过。',lt,i,gt,String(k))
          }
        }
        for(let j=lt;j<=gt;j++)done.add(j)
        const ranges:[number,number][]=[[l,lt-1],[gt+1,r]]
        if(lt-l<r-gt)ranges.reverse()
        for(const pair of ranges){
          if(pair[0]<pair[1])st.push(pair)
          if(pair[0]===pair[1])done.add(pair[0])
        }
        show(15,'跳过等值段 ['+lt+', '+gt+']，大段先入栈。')
      }
      show(3,'栈已空，所有记录就位。')
      return frames
    }
  }]
}
