import { records, strip, type Frame, type Lesson, type Variant } from './model'

function linearPriority(ordered: boolean): Variant {
  return {
    title: ordered ? '有序数组' : '无序数组',
    prompt: '在' + (ordered ? '降序' : '无序') + '数组中实现入队和删除最小值。元素越小，优先级越高。',
    code: ordered ? `void push(vector<int>& a, int x) {
  int i = int(a.size());
  a.push_back(x);
  while (i > 0 && a[i-1] <= x) {
    a[i] = a[i-1]; --i;
  }
  a[i] = x;
}
bool pop(vector<int>& a, int& x) {
  if (a.empty()) return false;
  x = a.back(); a.pop_back();
  return true;
}` : `void push(vector<int>& a, int x) {
  a.push_back(x);
}
bool pop(vector<int>& a, int& x) {
  if (a.empty()) return false;
  int best = 0;
  for (int i = 1; i < a.size(); ++i)
    if (a[i] < a[best]) best = i;
  x = a[best];
  a[best] = a.back(); a.pop_back();
  return true;
}`,
    tips: ordered ? [[4, '把最小值留在数组末尾', '从右侧开始移位，保持降序。末尾删除只需要缩短长度。'],
      [5, '同值也向右移', '新来的排在旧记录左边。从右端取出时，同优先级按到达顺序服务。'],
      [11, '只需读取末项', '有序数组把查找最小值的工作提前到了每次插入。']]
      : [[2, '入队直接追加', '无需维护次序。按容量翻倍时，尾插为均摊常数时间。'],
        [8, '扫描所有候选', '保留当前最小记录的下标，便于最后填补空位。'],
        [10, '末项填洞会改变相对顺序', '无序表允许这样删除。若同优先级需先来先服务，还要把到达序号纳入比较。']],
    trace(input) {
      const items = records(input)
      const a: typeof items = []
      const frames: Frame[] = []
      let comparisons = 0
      const output: string[] = []
      function show(line: number, message: string, i = -1, j = -1) {
        const dots = strip(a.map(e => e.label), {}, k => k === i ? 'blue' : k === j ? 'gold' : undefined)
        dots.forEach((d,k) => { d.id = a[k].id })
        frames.push({ line, message, dots, rows: [['出队顺序', output.join('  ') || '—'], ['关键字比较', String(comparisons)]] })
      }
      show(1, '从空队开始，先按给定次序全部入队，再逐个取出最小值。')
      for (const entry of items) {
        let i = a.length
        a.push(entry)
        show(ordered ? 3 : 2, entry.label + ' 追加到末尾。', i)
        if (ordered) {
          while (i > 0) {
            comparisons++
            show(4, '检查前一项是否需要向右移动。', i, i-1)
            if (a[i-1].value > entry.value) break
            a[i] = a[i-1]
            i--
            a[i] = entry
            show(5, '原记录右移，新记录的待写位置左移。', i, i+1)
          }
          show(7, '写入新记录，保持降序。', i)
        }
      }
      while (a.length) {
        let best = ordered ? a.length-1 : 0
        if (!ordered) {
          for (let i = 1; i < a.length; i++) {
            comparisons++
            if (a[i].value < a[best].value) best = i
            show(8, '扫描到下标 ' + i + '，当前最小项是 ' + a[best].label + '。', best, i)
          }
        }
        show(ordered ? 11 : 9, '选中 ' + a[best].label + ' 出队。', best)
        output.push(a[best].label)
        a[best] = a[a.length-1]
        a.pop()
        show(ordered ? 11 : 10, ordered ? '末尾删除，无需搬移。' : '末项填补空位，长度减一。')
      }
      show(ordered ? 10 : 5, '队列为空，继续出队返回 false。')
      return frames
    }
  }
}

function chainPriority(ordered:boolean):Variant {
  return { title:ordered?'有序单链表':'无序单链表',prompt:'以哨兵 H 管理单链表，较小者优先，等值按入队顺序服务。Node 包含 data 与 next。'+(ordered?'保持升序。':'tail 初始为 H。'),
    code:ordered?`void push(int x) {
  Node* p=H;
  while (p->next && p->next->data<=x) p=p->next;
  p->next=new Node{x,p->next};
}
bool pop(int& x) {
  if (!H->next) return false;
  auto q=H->next; x=q->data;
  H->next=q->next; delete q; return true;
}`:`void push(int x) {
  tail->next=new Node{x,nullptr};
  tail=tail->next;
}
bool pop(int& x) {
  if (!H->next) return false;
  auto best=H;
  for(auto p=H->next;p->next;p=p->next)
    if(p->next->data<best->next->data) best=p;
  Node* q=best->next; x=q->data;
  best->next=q->next; if(q==tail) tail=best;
  delete q; return true;
}`,
    tips:ordered?[[3,'越过所有同键记录','新记录放在旧记录之后，最小值留在表首。'],[9,'只删首项','无需扫描整条链。']]:
      [[3,'有尾指针即可常数尾插','尾插保持到达顺序。'],[9,'保存最小项的前驱','严格更小才替换候选，优先保留先到项。'],[11,'若删尾则同步更新 tail','删空后尾回到 H。']],
    trace(input){
      const a:ReturnType<typeof records>=[],out:string[]=[],frames:Frame[]=[]
      let count=0
      function show(line:number,message:string,at=-1){
        const dots=[{id:-1,label:'H'},...a].map((v,i)=>({id:v.id,label:v.label,x:40+90*i,y:65,tone:i===at+1?'blue' as const:undefined}))
        frames.push({line,message,dots,width:Math.max(300,dots.length*90),height:125,
          edges:a.map((v,i)=>({from:dots[i].id,to:v.id,arrow:true,hot:at===i})),
          rows:[['出队顺序',out.join('  ')||'—'],['关键字比较',String(count)]]})
      }
      show(1,'从空表开始。')
      for(const v of records(input)){
        let i=ordered?0:a.length
        if(ordered)while(i<a.length){
          count++;show(3,'与 '+a[i].label+' 比较，确定 '+v.label+' 的插入点。',i)
          if(a[i].value>v.value)break
          i++
        }
        a.splice(i,0,v);show(ordered?4:3,'链接新项 '+v.label+'。',i)
      }
      while(a.length){
        let best=0
        if(!ordered)for(let i=1;i<a.length;i++){
          count++;if(a[i].value<a[best].value)best=i
          show(9,'检查 '+a[i].label+'，当前候选为 '+a[best].label+'。',best)
        }
        show(ordered?8:10,'保存最小项。',best)
        out.push(a.splice(best,1)[0].label)
        show(ordered?9:11,'绕过该项并释放。',best-1)
      }
      show(ordered?7:6,'队列已空。')
      return frames
    }
  }
}
export const priority: Lesson = {
  name: '优先级队列',
  cases: { '同优先级': '1 3 3 3', '一般': '6 2 8 1 4', '已降序': '5 4 3 2 1', '单元素': '7', '空队': '' },
  hint: '数值越小越先出队。字母表示重复记录原来的位置，只比较数字。先完成全部入队，再逐个出队。',
  variants: [linearPriority(false), linearPriority(true),chainPriority(false),chainPriority(true)]
}
