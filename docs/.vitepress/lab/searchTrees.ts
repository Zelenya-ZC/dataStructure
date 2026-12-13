import { simulation } from './rotations'
import type { Lesson } from './model'

export const bst:Lesson={
  name:'二叉搜索树',cases:{'双孩子':'5 2 8 1 3 6 9 7','单孩子':'5 3 2','有序':'1 2 3 4 5','重复':'5 2 5 2','空树':''},param:['目标键',5],
  hint:'插入页按输入顺序逐个建树，忽略重复键。查找和删除对建好的树执行目标操作。',
  variants:[{
    title:'插入',prompt:'按集合语义插入 x，重复键忽略。用指针引用修改子树根。',
    code:`void put(Node*& p, int x) {
  if (!p) { p=new Node{x,nullptr,nullptr}; return; }
  if (x<p->key) put(p->left,x);
  else if (x>p->key) put(p->right,x);
}`,
    tips:[[2,'找到空链接才插入','指针引用使首个结点也能写回调用方。'],[4,'明确等值策略','若保存频次，等值时只增加 count。']],trace:simulation('bst')
  },{
    title:'查找',prompt:'在二叉查找树中迭代寻找 x。',
    code:`Node* find(Node* p,int x) {
  while (p && p->key!=x) p=x<p->key?p->left:p->right;
  return p;
}`,
    tips:[[2,'每次只选一侧','先检查指针非空。左子树中的键都小于根。'],[3,'失败返回空指针','查找代价由实际路径长度决定。']],trace:simulation('bst','find')
  },{
    title:'删除',prompt:'删除一个键，双孩子时用后继代替。Node 无递归析构。',
    code:`void erase(Node*& p,int x) {
  if (!p) return;
  if (x<p->key) erase(p->left,x);
  else if (x>p->key) erase(p->right,x);
  else if (!p->left || !p->right) {
    Node* old=p;
    p=p->left?p->left:p->right; delete old;
  } else {
    Node* q=p->right;
    while (q->left) q=q->left;
    p->key=q->key;
    erase(p->right,q->key);
  }
}`,
    tips:[[7,'零或一个孩子合并处理','先接替，再释放。删根也要写回根指针。'],[10,'后继没有左孩子','它仍可能有右孩子，不能直接把原父亲的左指针置空。'],[11,'有附加数据时复制整条记录','用前驱替代则对称地删除左子树最大项。']],trace:simulation('bst','erase')
  }]
}
export const avl:Lesson={
  name:'AVL 树',cases:{'LR':'30 10 20','RL':'10 30 20','LL':'30 20 10','RR':'10 20 30','删 9 后旋转':'6 3 9 2 4','升序':'1 2 3 4 5 6 7','空树':''},
  hint:'按输入顺序插入，BF 为左高减右高，重复键忽略。删除场景先按 AVL 规则建树。',
  variants:[{
    title:'插入与旋转',prompt:'补全递归插入后返回途中调用的平衡函数。pull 更新高度，旋转返回新根。',
    code:`Node* fix(Node* p) {
  pull(p);
  if (bf(p)>1) {
    if (bf(p->left)<0) p->left=left(p->left);
    return right(p);
  }
  if (bf(p)<-1) {
    if (bf(p->right)>0) p->right=right(p->right);
    return left(p);
  }
  return p;
}`,
    tips:[[2,'先更新再比较','高度等于较高孩子的高度加一。'],[4,'左重且左孩子右重是 LR','先对左孩子左旋，再对根右旋。'],[8,'右重且右孩子左重是 RL','先右旋子树，再左旋根。两次旋转都要接住新根。']],trace:simulation('avl')
  },{
    title:'删除后再平衡',valueLabel:'删除键',prompt:'按 BST 规则删除，返回时对每个非空祖先调用 fix。',
    code:`Node* erase(Node* p, int x) {
  if (!p) return nullptr;
  if (x<p->key) p->left=erase(p->left,x);
  else if (x>p->key) p->right=erase(p->right,x);
  else if (!p->left || !p->right) {
    auto q=p->left?p->left:p->right;
    delete p; return q;
  } else {
    auto q=p->right;
    while (q->left) q=q->left;
    p->key=q->key;
    p->right=erase(p->right,p->key);
  }
  return fix(p);
}`,
    tips:[[7,'单孩子直接接替','无需对已经释放的旧根进行旋转。'],[14,'删除可能引发连续失衡','一路返回到根。较高孩子 BF 为 0 时做外侧单旋即可。']],trace:(a,_,v=9)=>simulation('avl','erase')(a,v,v)
  }]
}
export const balanced:Lesson={
  name:'红黑树与 AA 树',cases:{'连续升序':'1 2 3 4 5 6 7','左右交错':'6 2 8 1 4 3 5','重复值':'5 4 3 5 2','空树':''},
  hint:'演示左倾红黑树与 AA 树的递归插入修复。颜色文字表示结点颜色，AA 的层级由低向高计数。',
  variants:[{
    title:'左倾红黑树',prompt:'完成左倾红黑树递归插入后的局部修复。空指针视为黑色，外层插入后将根置黑。',
    code:`Node* fix(Node* p) {
  // 新插入结点为红色
  if (red(p->right) && !red(p->left)) p=left(p);
  if (red(p->left) && red(p->left->left)) p=right(p);
  if (red(p->left) && red(p->right)) flip(p);
  return p;
}`,
    tips:[[3,'孤立右红边左旋','新根承接原根颜色，原根染红。'],[4,'连续左红边右旋','调整后可能出现两个红孩子。'],[5,'两个红孩子一起翻色','向父层传递冲突。三条判断按顺序独立执行。']],trace:simulation('red')
  },{
    title:'AA 树',prompt:'插入后依次执行 skew 和 split，空层级为 0，新叶层级为 1。',
    code:`Node* fix(Node* p) {
  if (lv(p->left)==p->level) p=right(p);
  if (p->right && lv(p->right->right)==p->level) {
    p=left(p);
    ++p->level;
  }
  return p;
}`,
    tips:[[2,'skew 是一次右旋','左孩子与根同层时使用，旋转本身不改层级。'],[4,'split 是左旋后提层','右孩子的右孩子同层时触发，提升的是新根的层级。']],trace:simulation('aa')
  }]
}
export const splay:Lesson={
  name:'伸展树',cases:{'同向':'9 7 5 3 11','折线':'9 3 5 11','单旋':'9 5 11','未找到':'8 3 7 9','空树':''},
  param:['访问键',5],hint:'先按普通 BST 次序建立初始形状，再伸展命中结点。未命中时伸展最后访问的非空结点。',
  variants:[{
    title:'访问后伸展',prompt:'结点有 parent。lift(x) 把 x 提升一层并维护父子链接与全局根。实现自底向上伸展。',
    code:`void access(int key) {
  Node* x=findOrLast(key);
  while (x && x->parent) {
    Node* p=x->parent; if (!p->parent) { lift(x); break; }
    if (isLeft(x)==isLeft(p)) {
      lift(p);
      lift(x);
    } else {
      lift(x);
      lift(x);
    }
  }
}`,
    tips:[[4,'没有祖父则单旋','一次提升到根。'],[6,'同向先转父亲','Zig-Zig 需要先提升父再提升自己。'],[9,'异向两次转自己','Zig-Zag 先消除折线，再成为子树根。']],trace:simulation('splay','find')
  }]
}
