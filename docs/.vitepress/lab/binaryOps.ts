import type {Frame,Lesson,TextVariant} from './model'
import {drawForest,type Branch} from './forest'

const linkedCode=`struct Node { int x; Node *l,*r; };
Node* root=nullptr;
bool attach(Node*& slot,int x) {
  if (slot) return false;
  slot=new Node{x,nullptr,nullptr}; return true;
}
Node* parent(Node* t,Node* p) {
  if (!t || !p || t==p) return nullptr;
  if (t->l==p || t->r==p) return t;
  if (auto q=parent(t->l,p)) return q;
  return parent(t->r,p);
}
void clear(Node*& slot) {
  if (!slot) return;
  clear(slot->l); clear(slot->r);
  delete slot; slot=nullptr;
}
bool insert(Node* p,bool left,int x) {
  return p && attach(left?p->l:p->r,x);
}
void removeSide(Node* p,bool left) {
  if (p) clear(left?p->l:p->r);
}
Node* child(Node* p,bool left) {
  return !p?nullptr:(left?p->l:p->r);
}`
const arrayCode=`optional<int> a[64]; // 1 到 63
bool has(int i){ return i>0 && i<64 && a[i].has_value(); }
bool attach(int i,int x) {
  if (i<1 || i>=64 || has(i) || (i>1 && !has(i/2))) return false;
  a[i]=x; return true;
}
int parent(int i) {
  return has(i) && i>1 ? i/2 : 0;
}
int child(int i,bool left) {
  if (!has(i)) return 0;
  int j=2*i+!left;
  return has(j)?j:0;
}
void clear(int i) {
  if (!has(i)) return;
  clear(2*i); clear(2*i+1);
  a[i].reset();
}
bool insert(int i,bool left,int x) {
  return has(i) && attach(2*i+!left,x);
}
void removeSide(int i,bool left) {
  if (has(i)) clear(2*i+!left);
}`
const parentCode=`struct Node { int x; Node *l,*r,*up; };
Node* root=nullptr;
bool attach(Node*& slot,int x,Node* up=nullptr) {
  if (slot) return false;
  slot=new Node{x,nullptr,nullptr,up}; return true;
}
Node* parent(Node* p) {
  if (!p) return nullptr;
  return p->up;
}
// 根由 attach(root,x) 创建，up 为空。
// clear 仅沿孩子指针回收。
void clear(Node*& slot) {
  if (!slot) return;
  clear(slot->l); clear(slot->r);
  delete slot; slot=nullptr;
}
bool insert(Node* p,bool left,int x) {
  return p && attach(left?p->l:p->r,x,p);
}
void removeSide(Node* p,bool left) {
  if (p) clear(left?p->l:p->r);
}
Node* child(Node* p,bool left) {
  return !p?nullptr:(left?p->l:p->r);
}`
function ops(linked:boolean,parents=false):TextVariant{
 return {
  title:parents?'三叉链表 · 双亲指针':linked?'二叉链表 · 改链接':'顺序存储 · 改槽位',
  prompt:linked?'实现建根、找双亲、取孩子、指定侧插入和删除。根和孩子共用 attach，删除整棵树调用 clear(root)。':'根在 1，0 表示没找到。用 optional 区分空槽与数据 0。实现双亲、孩子、指定侧插入与删除。',
  code:parents?parentCode:linked?linkedCode:arrayCode,
  tips:parents?[[5,'新结点同时记录双亲','建根时 up 为空，插入孩子时把 p 作为 up。'],[9,'双亲一步可达','多存一个指针，换来常数时间回到上层。'],[15,'释放时只沿左右孩子','不可沿 up 递归，否则会返回父亲造成循环。若只摘下保留子树，需把摘下的根的 up 置空。']]:linked?[[5,'接到实际链接上','根用 attach(root,x)，左右孩子用对应指针引用。已有孩子时拒绝覆盖。'],[9,'找双亲比较地址','从根寻找哪一个结点直接指向 p。相等的值不能代替结点身份。'],[15,'先左右，再释放根','删除指定侧时保留当前结点，按后序释放整棵孩子子树。'],[16,'把入口置空','引用使父亲的链接也被清空，之后可以在原位重新插入。']]:
  [[4,'检查容量和位置','空树只能先建根，不能隔着空父亲写入孩子。'],[8,'整数除二找双亲','根和空槽没有双亲，返回 0。'],[12,'孩子位置由方向决定','左为 2i，右为 2i+1。计算出下标后还要验证是否有值。'],[17,'清除所有后代','只清第一格会让旧后代在同位置重建时重新出现。']],
  traceText(raw){
    const commands=raw.trim().toUpperCase().split(/\s+/).filter(Boolean)
    if(commands.length>28||commands.some(c=>!/^([LRU@?!]|\+[LR]?-?\d{1,2}|-[LR]|=-?\d{1,2})$/.test(c)))throw Error('请用空格分隔至多 28 条指令，例如 +8 +L3 +R6 L U -L。')
    const slots=new Map<number,{id:number,label:string}>(),frames:Frame[]=[],output:string[]=[]
    let cur=0,index=-1
    const at=(i:number)=>slots.get(i)
    function show(line:number,message:string,i=cur,tag='当前位置'){
      const branch=(k:number):Branch|undefined=>at(k)?{...at(k)!,left:branch(k*2),right:branch(k*2+1)}:undefined
      const root=branch(1)
      const scene=drawForest(root?[root]:[],n=>{
        const slot=Array.from(slots).find(([,v])=>v.id===n.id)![0]
        return {tone:slot===i?'gold':slot===cur?'blue':undefined,note:(slot===cur?'p ':'')+(linked?'':'#'+slot)}
      })
      const entries=Array.from(slots).sort((a,b)=>a[0]-b[0])
      const cells=entries.map(([k,v])=>linked?v.label+' → '+(at(k*2)?.label??'·')+' / '+(at(k*2+1)?.label??'·')+(parents?' / '+(at(k>>1)?.label??'·'):''):k+' : '+v.label)
      frames.push({...scene,width:Math.max(90,scene.width),line,message,action:{commands,index,focus:at(i)?.id,tag},
        panel:{label:parents?'结点 → 左 / 右 / 双亲':linked?'结点 → 左 / 右':'下标 : 值　仅列非空槽',cells,active:entries.findIndex(([k])=>k===i)},
        rows:[['当前位置',cur?at(cur)!.label+(linked?'':'　下标 '+cur):'∅'],['读出',output.join('  ')||'—']]})
    }
    function clear(i:number){
      if(!at(i))return
      show(linked?15:17,'保留 '+at(i)!.label+'，先处理它的左右子树。',i,'等待返回')
      clear(2*i);clear(2*i+1)
      const v=at(i)!.label
      show(linked?16:18,'两个孩子均已空，移除 '+v+'。',i,'可删除')
      slots.delete(i)
      if(cur===i)cur=0
      show(linked?16:18,linked?'释放 '+v+'，相应入口置空。':'清除原下标 '+i+'，其他记录保持原位。',i>>1,'返回')
    }
    function seek(t:number):boolean{
      if(!at(t)||t===cur)return false
      show(9,'检查 '+at(t)!.label+' 的两条孩子链接。',t,'检查双亲')
      if(t*2===cur||t*2+1===cur)return true
      return seek(t*2)||seek(2*t+1)
    }
    show(2,'从空树开始，先建立根。')
    commands.forEach((op,k)=>{
      index=k
      if(op==='!'){cur=0;clear(1);show(linked?13:15,'树已清空。');return}
      if(op==='@'){cur=at(1)?1:0;show(2,cur?'回到根。':'根为空。');return}
      if(/^\+-?\d/.test(op)){
        if(at(1)){show(4,'已有根，拒绝覆盖。',1,'占用');return}
        slots.set(1,{id:k,label:op.slice(1)});cur=1;show(5,'建根，p 指向根。');return
      }
      if(!cur){show(2,'没有当前结点，先建根。');return}
      if(op==='?'){output.push(at(cur)!.label);show(linked?1:2,'读取当前值，位置不变。',cur,'读取');return}
      if(op[0]==='='){at(cur)!.label=op.slice(1);show(1,'只改当前值，两侧子树保持原样。',cur,'改值');return}
      if(op==='U'){
        if(cur===1){show(8,'根没有双亲，p 留在根。');return}
        if(linked&&!parents)seek(1)
        cur>>=1;show(linked?9:8,parents?'沿 up 指针直接回到双亲。':linked?'找到直接指向原结点的双亲。':'原下标整除 2，移动到双亲。',cur,'双亲');return
      }
      const left=op.endsWith('L')||op[1]==='L',side=left?'左':'右',j=2*cur+Number(!left)
      if(op[0]==='+'){
        show(linked?19:21,'检查当前结点的'+side+'侧。',cur,'检查'+side+'侧')
        if(at(j)){show(4,'该侧已有孩子，拒绝覆盖原子树。',j,'已占用');return}
        if(!linked&&j>=64){show(4,'目标超过 63，固定数组无法写入。');return}
        slots.set(j,{id:k,label:op.slice(2)})
        show(5,'新结点接到'+side+'侧，p 留在原处。',j,'接入')
      }else if(op[0]==='-'){
        if(!at(j)){show(linked?14:16,'该侧本来就为空。');return}
        show(linked?22:24,'只删除'+side+'子树，保留当前结点。',j,'待删子树')
        clear(j)
      }else if(at(j)){cur=j;show(linked?25:13,'移到'+side+'孩子。',j,side+'孩子')}
      else show(linked?25:13,'没有'+side+'孩子，p 保持原位。')
    })
    return frames
  }
 }
}
export const binaryOps:Lesson={name:'普通二叉树的基本运算',
  cases:{'删左子树再插入':'+8 +L3 +R6 L +L1 +R4 U -L +L9','上下移动':'+8 +L3 +R6 L ? U R ? @','重复值':'+4 +L4 +R4 R +L2 U -R','拒绝覆盖':'+5 +R3 +R7 -L L','右斜树':'+1 +R2 R +R3 R +R4 R +R5 R +R6 R +R7','清空重建':'+0 +L2 L =7 ? ! +9','空树':'? -L !'},
  hint:'+8 建根，+L3 / +R6 接孩子，L / R / U 移到左、右、双亲，@ 回根，? 读，=7 改值，-L / -R 删子树，! 清空。',
  variants:[ops(true),ops(false),ops(true,true)]}
