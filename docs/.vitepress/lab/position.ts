import type {Frame,Lesson,TextVariant,Dot,Edge} from './model'
const listCode=`Node* before(int i) {
  if (i<0 || i>n) return nullptr;
  Node* p=H;
  while (i--) p=p->next;
  return p;
}
void insert(int i,int x) {
  auto p=before(i);
  if (!p) return;
  p->next=new Node{x,p->next}; ++n;
}
bool remove(int i,int& x) {
  auto p=before(i);
  if (!p || !p->next) return false;
  Node* q=p->next; x=q->data;
  p->next=q->next; delete q; --n; return true;
}
int* visit(int i) {
  auto p=before(i);
  return p && p->next ? &p->next->data : nullptr;
}
int search(int x) {
  int i=0;
  for(auto p=H->next;p;p=p->next,++i)
    if(p->data==x) return i;
  return -1;
}
void clear(){ int x; while(remove(0,x)){} }`
const arrayCode=`int a[16], n=0;
void insert(int i,int x) {
  if(i<0 || i>n || n==16) return;
  for(int j=n;j>i;--j) a[j]=a[j-1];
  a[i]=x; ++n;
}
bool remove(int i,int& x) {
  if(i<0 || i>=n) return false;
  x=a[i];
  for(int j=i+1;j<n;++j) a[j-1]=a[j];
  --n; return true;
}
int* visit(int i) {
  return i<0 || i>=n ? nullptr : &a[i];
}
int search(int x) {
  for (int i=0;i<n;++i)
    if(a[i]==x) return i;
  return -1;
}
void clear(){ n=0; }`
function position(link:boolean):TextVariant{
 return {title:link?'单链表 · 找前驱':'顺序表 · 搬区间',code:link?listCode:arrayCode,
 prompt:'按零基位置插删、访问，按值查找首个下标。visit 返回可读写地址，结构变化后不要继续使用旧地址。'+(link?'H 为哨兵，n 初始为 0。':'容量为 16。'),
 tips:link?[[3,'从哨兵走 i 步','走到第 i 项的前驱。尾插时前驱就是最后一项。'],[10,'先保留后继再改链接','取到前驱以后接链是常数操作。'],[14,'有前驱仍可能没有目标','i=n 可插入，却不能访问或删除。'],[25,'按值扫描只走一遍','反复调用 visit(i) 会把顺序扫描变成平方级。']]:
 [[3,'可插入的缝隙多一个','n 个元素有 n+1 个插入位置。'],[4,'右移从尾部开始','覆盖之前先保住每个记录。'],[10,'左移从空位之后开始','访问和删除都要求 i 严格小于 n。'],[14,'读写共用一次定位','使用返回指针前先判空。']],
 traceText(raw){
  const commands=raw.trim().split(/\s+/).filter(Boolean)
  if(commands.length>16||commands.some(x=>!/^(!|\+\d{1,2}:-?\d{1,2}|[?-]\d{1,2}|=\d{1,2}:-?\d{1,2}|\/-?\d{1,2})$/.test(x)))throw Error('示例 +0:5 +1:7 ?1 =0:4 /7 -0 !，最多 16 步。')
  const a:{id:number,label:string}[]=[],frames:Frame[]=[],out:string[]=[]
  let index=-1
  function show(line:number,message:string,pos=-2,tag='定位',gap=-1){
    const dots:Dot[]=[],edges:Edge[]=[]
    if(link)dots.push({id:-1,label:'H',x:44,y:72,tone:pos===-1?'blue':undefined})
    a.forEach(({id,label},i)=>{
      const col=i+(gap>=0&&i>=gap?1:0)
      dots.push({id,label,x:44+(col+Number(link))*82,y:72,tone:i===pos?'gold':undefined,note:String(col)})
      if(link)edges.push({from:a[i-1]?.id??-1,to:id,arrow:true,hot:i===pos})
    })
    frames.push({line,message,dots,edges:link?edges:undefined,width:Math.max(315,(dots.length+1)*82),height:140,
      action:{commands,index,focus:pos===-1?-1:a[pos]?.id,tag},rows:[['表长',String(a.length)],['返回值',out.join('  ')||'—']]})
  }
  show(1,link?'H 不计入长度。':'初始为空。')
  commands.forEach((op,k)=>{
    index=k
    const [i,x]=op.slice(1).split(':').map(Number)
    if(op==='!'){a.length=0;show(link?28:21,'清空后长度为零。');return}
    if(op[0]==='/'){
      const j=a.findIndex(v=>Number(v.label)===i)
      for(let u=0;u<(j<0?a.length:j);u++)show(link?25:18,'当前值不同，继续检查。',u,'比较')
      out.push(String(j));show(link?j<0?26:25:j<0?19:18,j<0?'未找到，返回 −1。':'首次匹配在下标 '+j+'。',j<0?-2:j,'命中');return
    }
    const insert=op[0]==='+',remove=op[0]==='-'
    if(i>a.length||!insert&&i===a.length){out.push('越界');show(link?2:insert?3:remove?8:14,'位置越界，表不变。');return}
    if(link)for(let j=-1;j<i;j++)show(j<0?3:4,'距目标前驱还剩 '+(i-j-1)+' 步。',j,'前驱')
    if(insert){
      if(!link)for(let j=a.length-1;j>=i;j--)show(4,'右移原下标 '+j+' 的元素，给新记录留空。',j,'向右',j)
      a.splice(i,0,{id:k,label:String(x)});show(link?10:5,'在位置 '+i+' 插入 '+x+'。',i,'插入')
    }else if(remove){
      out.push(a[i].label);show(link?15:9,'先保留待删记录。',i,'待删')
      a.splice(i,1)
      if(!link)for(let j=i;j<a.length;j++)show(10,'原下标 '+(j+1)+' 左移到 '+j+'。',j,'向左',j+1)
      show(link?16:11,'删除结束，长度减一。',link?i-1:-2,'接合')
    }else{
      if(op[0]==='=')a[i].label=String(x)
      else out.push(a[i].label)
      show(link?20:14,op[0]==='='?'改写值，位置不动。':'按位置读出 '+a[i].label+'。',i,op[0]==='='?'改值':'读取')
    }
  })
  return frames
 }}
}
export const positional:Lesson={name:'线性表的按位运算',hint:'从空表开始。+i:x 插入，-i 删除，?i 读取，=i:x 修改，/x 查值，! 清空。下标从 0 开始。',
 cases:{'中间插删':'+0:4 +1:8 +1:6 ?1 -1 /8','改值与重键':'+0:7 +0:3 =1:3 /3 -0 ?0','越界':'+0:5 ?1 +1:9 -2 !','空表':'?0 -0 /2'},variants:[position(false),position(true)]}
export const ringOps:Lesson={name:'单循环链表',cases:{'头尾插删':'4 7 ^2 ? - - -','单结点':'5 - 0','空环':'? -','轮转':'1 2 3 > > ? -'},
 hint:'数字尾插，^x 头插，? 读首项，- 删首项，> 尾指针前进一步。',variants:[{
  title:'尾指针表示',prompt:'无哨兵的单循环链表。实现头插、尾插、读取、移除首项和轮转，tail 初始为空。',
  code:`void push(int x,bool back) {
  auto s=new Node{x,nullptr};
  if(!tail) { tail=s; s->next=s; return; }
  s->next=tail->next;
  tail->next=s;
  if(back) tail=s;
}
bool front(int& x) {
  if(!tail) return false;
  x=tail->next->data; return true;
}
bool pop(int& x) {
  if(!front(x)) return false;
  auto p=tail->next;
  if(p==tail) tail=nullptr;
  else tail->next=p->next;
  delete p; return true;
}
void rotate(){ if(tail) tail=tail->next; }`,
  tips:[[3,'首个结点自环','tail 与表首是同一个结点。'],[6,'头插与尾插只差一步','若更新 tail，新结点成为尾。否则它位于首部。'],[15,'只有一个结点时清尾','不能留下指向释放区的 tail。'],[19,'轮转不需要改链接','只改变圈上哪一项被视为尾。']],
  traceText(raw){
    const commands=raw.trim().split(/\s+/).filter(Boolean)
    if(commands.length>10||commands.some(x=>!/^([?>-]|\^?-?\d{1,2})$/.test(x)))throw Error('最多 10 步，例如 4 7 ^2 > ? -。')
    const ids:number[]=[],frames:Frame[]=[],out:string[]=[]
    let index=-1
    const label=(id:number)=>commands[id].replace('^','')
    function show(line:number,message:string,focus?:number){
      const dots:Dot[]=ids.map((id,i)=>{
        const t=2*Math.PI*i/ids.length
        return {id,label:label(id),x:205+146*Math.sin(t),y:182-111*Math.cos(t),note:ids.length===1?'首 · 尾':!i?'首':i===ids.length-1?'尾':'',tone:id===focus?'gold':undefined}
      })
      const edges:Edge[]=ids.map((id,i)=>({from:id,to:ids[(i+1)%ids.length],lane:'ring',hot:id===focus,arrow:true}))
      frames.push({line,message,dots,edges,width:410,height:345,round:true,action:{commands,index,focus,tag:'当前'},rows:[['从首到尾',ids.map(label).join(' ')||'空'],['读出',out.join(' ')||'—']]})
    }
    show(1,'空环的尾指针为空。')
    commands.forEach((op,i)=>{
      index=i
      if(['?','-','>'].includes(op)){
        if(!ids.length){show(9,'空环无法执行该操作。');return}
        if(op==='>'){ids.push(ids.shift()!);show(19,'尾前进一步，逻辑表首也随之改变。',ids.at(-1));return}
        out.push(label(ids[0]));show(10,'读出尾结点的后继。',ids[0])
        if(op==='-'){ids.shift();show(ids.length?16:15,ids.length?'尾改接新的表首。':'最后一项离开，尾置空。',ids.at(-1))}
      }else{
        const head=op.startsWith('^')
        if(ids.length)show(4,'新结点要先接住原表首。',ids[0])
        if(head)ids.unshift(i);else ids.push(i)
        show(ids.length===1?3:head?5:6,ids.length===1?'首项形成自环。':head?'尾指针不变，新项成为表首。':'尾指针移到新项。',i)
      }
    })
    return frames
  }
}]}
