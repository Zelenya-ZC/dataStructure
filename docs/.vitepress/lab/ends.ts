import type {Frame,Dot,Edge,Lesson,TextVariant} from './model'

type Kind='top'|'count'|'stack'|'ring'|'shift'|'queue'
const cases={'交替读写':'8 3 ? - 6 1 ? -','扩容与回绕':'1 2 3 - - 4 5 6 7 ?','最后一个':'7 - ? - 8','重复与零':'0 4 4 - ?','清空复用':'2 5 ! 9 ?','空结构':'? -'}
const hint='数字表示加入，? 仅读取，- 取出，! 清空。用空格分隔，最多 16 步。'
const codes:Record<Kind,string>={
top:`struct Stack {
  vector<int> a = vector<int>(3);
  int t=-1;
  bool empty() const { return t<0; }
  bool top(int& x) const {
    if (empty()) return false;
    x=a[t]; return true;
  }
  void push(int x) {
    if (t+1==a.size()) a.resize(a.size()*2);
    a[++t]=x;
  }
  bool pop(int& x) {
    if (!top(x)) return false;
    --t; return true;
  }
  void clear(){ t=-1; }
};`,
count:`struct Stack {
  vector<int> a = vector<int>(3);
  int n=0;
  bool empty() const { return n==0; }
  bool top(int& x) const {
    if (empty()) return false;
    x=a[n-1]; return true;
  }
  void push(int x) {
    if (n==a.size()) a.resize(a.size()*2);
    a[n++]=x;
  }
  bool pop(int& x) {
    if (!top(x)) return false;
    --n; return true;
  }
  void clear(){ n=0; }
};`,
stack:`struct Stack {
  struct Node { int data; Node* next; };
  Node* head=nullptr;
  bool empty() const { return !head; }
  bool top(int& x) const {
    if (!head) return false;
    x=head->data; return true;
  }
  void push(int x) {
    Node* p=new Node{x,head};
    head=p;
  }
  bool pop(int& x) {
    if (!top(x)) return false;
    Node* old=head;
    head=old->next;
    delete old; return true;
  }
  void clear(){ int x; while(pop(x)){} }
  ~Stack(){ clear(); }
  Stack()=default;
  Stack(const Stack&)=delete;
  Stack& operator=(const Stack&)=delete;
};`,
ring:`struct Queue {
  static constexpr int N=5;
  int a[N],f=0,n=0;
  bool empty() const { return n==0; }
  bool front(int& x) const {
    if (empty()) return false;
    x=a[f]; return true;
  }
  bool push(int x) {
    if (n==N) return false;
    a[(f+n)%N]=x; ++n; return true;
  }
  bool pop(int& x) {
    if (!front(x)) return false;
    f=(f+1)%N; --n; return true;
  }
  void clear(){ n=f=0; }
};`,
shift:`struct Queue {
  static constexpr int N=5;
  int a[N],n=0;
  bool empty() const { return n==0; }
  bool front(int& x) const {
    if (empty()) return false;
    x=a[0]; return true;
  }
  bool push(int x) {
    if (n==N) return false;
    a[n++]=x; return true;
  }
  bool pop(int& x) {
    if (!front(x)) return false;
    for (int i=1;i<n;++i) a[i-1]=a[i];
    --n; return true;
  }
  void clear(){ n=0; }
};`,
queue:`struct Queue {
  struct Node { int data; Node* next; };
  Node *f=nullptr,*r=nullptr;
  bool empty() const { return !f; }
  bool front(int& x) const {
    if (!f) return false;
    x=f->data; return true;
  }
  bool push(int x) {
    Node* p=new Node{x,nullptr};
    if(r) r->next=p; else f=p;
    r=p; return true;
  }
  bool pop(int& x) {
    if(!front(x)) return false;
    Node* old=f;
    f=f->next; if(!f) r=nullptr;
    delete old; return true;
  }
  void clear(){ int x; while(pop(x)){} r=nullptr; }
  ~Queue(){ clear(); }
  Queue()=default;
  Queue(const Queue&)=delete;
  Queue& operator=(const Queue&)=delete;
};`}
const styles:Record<Kind,[string,TextVariant['tips']]> = {
 top:['顺序栈 · 栈顶下标',[[3,'空栈设为 −1','当前位置有效时 t 等于元素数减一。'],[10,'扩容发生在写入之前','增长一倍并保留原下标。'],[11,'先加后写','t 指最后一个有效元素。'],[15,'下移即可弹出','无须擦去数组中原有的整数。']]],
 count:['顺序栈 · 下一个空位',[[3,'n 也是栈中元素数','空栈 n=0，满栈时 n 等于容量。'],[7,'栈顶在 n−1','先判空再减一。'],[11,'先写后加','与 t 从 −1 开始的写法成对记忆。']]],
 stack:['链栈 · 表首作栈顶',[[10,'新结点先接旧顶','旧 head 可能为空，仍可统一处理。'],[11,'再交出入口','若先改 head 再让 p 指向 head，会自环。'],[16,'移顶后才能释放','先保存旧地址，最后一个结点出栈时 head 自然变空。'],[19,'逐个释放','只把 head 置空会丢失整条链，浅复制还会重复释放。']]],
 ring:['循环数组 · 计数法',[[3,'队首加长度','空满由 n 区分，五格都能存。'],[11,'尾部按需计算','入队位置为 (f+n)%N。'],[15,'先取值再移动','用取模在表尾回绕，不移动其余元素。']]],
 shift:['顺序数组 · 固定队首',[[7,'队首恒为零号位','入队可以直接追加。'],[15,'从前到后覆盖','每次出队搬移其余 n−1 项。倒着复制会覆盖待读项。']]],
 queue:['链队列 · 首尾指针',[[11,'空队接到队首','有旧尾时改旧尾的 next。'],[12,'两种情况都更新尾','尾指向真实结点。'],[17,'最后一个出队同步清尾','避免 r 指向已释放的结点。']]]
}
function version(k:Kind):TextVariant{
 const linked=k==='stack'||k==='queue',fifo=k==='queue'||k==='shift'||k==='ring'
 const [title,tips]=styles[k]
 return {title,tips,code:codes[k],prompt:'实现'+title+'的判空、读取、加入、移除和清空。读取失败时保持输出参数不变。',
 traceText(raw){
   const commands=raw.trim().split(/\s+/).filter(Boolean)
   if(commands.length>16||commands.some(s=>!/^(-?\d{1,2}|[?!-])$/.test(s)))throw Error(hint)
   const frames:Frame[]=[],ids:number[]=[],out:string[]=[]
   let f=0,cap=fifo?5:3,index=-1,loose=-1,removing=false
   const top=()=>fifo?ids[0]:ids.at(-1)
   function show(line:number,message:string,focus?:number,tag?:string){
     const dots:Dot[]=[],edges:Edge[]=[]
     const order=fifo?ids.slice():ids.slice().reverse()
     if(linked){
       const layout=order.slice()
       if(loose>=0)layout.unshift(loose)
       layout.forEach((id,i)=>{
         const detached=id===loose
         const note=detached?removing?'old':'p':fifo? [id===ids[0]?'F':'',id===ids.at(-1)?'R':''].filter(Boolean).join(' · '):id===top()?'head':''
         dots.push({id,label:commands[id],x:48+i*90,y:detached?40:125,note,tone:id===focus?'gold':detached?'purple':note?'blue':undefined})
         const j=order.indexOf(id)
         const next=detached?(removing||!fifo?order[0]:undefined):order[j+1]
         if(next!==undefined)edges.push({from:id,to:next,arrow:true,hot:id===focus})
       })
     }else{
       for(let i=0;i<cap;i++){
         const id=ids[(i-f+cap)%cap]
         const pointer=fifo?i===f?'F':'':i===ids.length-(k==='top'?1:0)?k==='top'?'t':'n':''
         dots.push({id:id??-i-1,label:id===undefined?'·':commands[id],x:45+74*(i%7),y:50+Math.floor(i/7)*90,note:pointer||String(i),
           tone:id!==undefined&&id===focus?'gold':pointer?'blue':undefined})
       }
     }
     const state=linked?(fifo?'F · R':'head')+' → '+(ids.length?fifo?commands[ids[0]]+' · '+commands[ids.at(-1)!]:commands[top()!]:'∅'):
       (fifo?'F = '+f+'　n = '+ids.length:k==='top'?'t = '+(ids.length-1):'n = '+ids.length)+'　容量 '+cap
     frames.push({line,message,dots,edges:linked?edges:undefined,width:linked?Math.max(310,dots.length*90):Math.max(300,Math.min(cap,7)*74+16),height:linked?184:Math.ceil(cap/7)*90+18,
       action:{commands,index,focus,tag,result:out.at(-1)},rows:[['存储',state],[fifo?'首 → 尾':'底 → 顶',ids.map(i=>commands[i]).join('  ')||'空'],['读出记录',out.join('  ')||'—']]})
   }
   show(3,'初始为空。先看上方的操作，再预测从哪一端读写。')
   function pop(clear=false){
     const id=top()!,line=k==='queue'?15:14
     if(!clear)out.push(commands[id])
     show(line,clear?'清空前先找到待释放结点。':'保存即将移除的 '+commands[id]+'。',id,'取出')
     if(fifo)ids.shift();else ids.pop()
     if(k==='ring')f=(f+1)%cap
     if(linked){
       loose=id;removing=true
       show(line+2,'入口已移交，旧结点还可通过 old 访问。',id,'已摘下')
       loose=-1;removing=false
       show(line+3,'释放旧结点。',top(),'新入口')
     }else show(15,k==='shift'?'后续元素依次向左补位。':k==='ring'?'队首前进一步，越过末端就回到 0。':'栈顶退一格。',top(),'新入口')
   }
   commands.forEach((op,i)=>{
     index=i
     if(op==='!'){
       if(linked)while(ids.length)pop(true)
       ids.length=f=0
       show(k==='stack'?19:k==='queue'?20:k==='shift'?18:17,'清空完成，结构可以再次使用。')
     }else if(op==='?'||op==='-'){
       if(!ids.length){out.push('空');show(6,'无法读取，空结构保持不变。');return}
       if(op==='-')pop()
       else{out.push(commands[top()!]);show(7,'读出 '+out.at(-1)+'，长度和入口不变。',top(),'只读')}
     }else{
       if(!linked&&ids.length===cap){
         if(fifo){show(10,'容量已满，拒绝写入。');return}
         cap*=2;show(10,'原空间已满，扩容为 '+cap+' 格并保留旧记录。',top(),'扩容')
       }
       if(linked){loose=i;show(10,fifo?'申请新尾结点，后继为空。':'新结点保存旧栈顶作为后继。',i,'新结点');loose=-1}
       ids.push(i)
       show(k==='queue'?12:11,op+(fifo?' 进入队尾。':' 成为新栈顶。'),i,fifo?'入队':'压栈')
     }
   })
   return frames
 }}
}
export const stackOps:Lesson={name:'栈的两种存储',cases,hint,variants:[version('top'),version('count'),version('stack')]}
export const queueOps:Lesson={name:'队列的三种实现',cases,hint:hint+' 两个数组版本均固定为五格。',variants:[version('ring'),version('shift'),version('queue')]}
