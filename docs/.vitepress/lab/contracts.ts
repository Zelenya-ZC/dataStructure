export const verbs = {
  新建:'怎样得到一个可用的空结构？',
  状态:'还剩多少？是否为空、已满？',
  移动:'从当前位置，能走到哪里？',
  读取:'怎样取值且保持内容不变？',
  查找:'给值或键，怎样定位？',
  修改:'哪些内容会变，位置是否保留？',
  插入:'允许从哪里加入？',
  删除:'移除谁，谁接替它？',
  遍历:'怎样依次访问？',
  比较:'两个对象是否相等，谁排在前面？',
  复制:'怎样得到互不影响的副本？',
  合并:'怎样将多个对象合为一个？',
  拆分:'怎样从整体分出一部分？',
  重排:'怎样改变次序或表示而保留数据？',
  销毁:'何时结束对象的生命周期？',
  清空:'怎样回到空状态？'
}
export type Verb=keyof typeof verbs
type Spec=Partial<Record<Verb,string>>
type Contract={name:string,topics:string[],rule:string,ops:Spec}
const empty:Spec={销毁:'~T() 结束生命周期，释放所拥有的资源',新建:'create() 新建空结构',状态:'isEmpty() 判空 · size() 计数',清空:'clear() 移除全部内容，保留可复用的对象'}
const list:Spec={...empty,复制:'clone() 独立复制元素及存储',重排:'reverse() 反转逻辑顺序',读取:'visit(i) 按位置取值',查找:'search(x) 返回首次出现的位置，未命中返回 −1',修改:'set(i,x) 原位赋值',插入:'insert(i,x) 插在原第 i 项之前，i 等于长度时追加',删除:'remove(i) 移除第 i 项并返回旧值',遍历:'traverse() 依逻辑次序访问'}
const tree:Spec={...empty,状态:'isEmpty() 判空 · size() 结点数 · height() 高度',读取:'root() 取根 · value(p) 读结点',查找:'find(x) 按约定次序找值，缺失返回空',遍历:'preOrder() 前序 · postOrder() 后序 · levelOrder() 层序'}
const dict:Spec={...empty,查找:'find(k) 按键返回记录或空',读取:'get(k) 读取关联值',修改:'update(k,v) 修改值，改键需先删再插',插入:'insert(k,v) 加入记录，先定重键策略',删除:'erase(k) 删除对应记录并报告成败'}
const priority:Spec={...empty,读取:'getHead() / top() 读最优项',插入:'enQueue(x) / push(x) 按优先级加入',删除:'deQueue() / pop() 移除最优项'}
const ordered:Spec={...dict,移动:'predecessor(p) 前驱 · successor(p) 后继',读取:'min() / max() 最小与最大键 · get(k) 读取值',遍历:'inOrder() 按键递增访问'}
const group=(name:string,topics:string,rule:string,ops:Spec):Contract=>({name,topics:topics.split(' '),rule,ops})
export const contracts:Contract[]=[
 group('顺序表','sequence positional','位置是下标，插删影响其后的记录。',{...list,移动:'first() / last() 两端 · prev(i) / next(i) 下标减一或加一'}),
 group('单链表','list','手里有前驱才能直接改写入边。',{...list,移动:'first() 取表首 · next(p) 到后继 · prev(p) 从头找前驱',插入:'insertAfter(p,x) 在 p 后接入 · insert(i,x) 先找前驱',删除:'eraseAfter(p) 摘后继 · remove(i) 按位删'}),
 group('双链表','double','相邻两项有两条互逆的链接。',{...list,移动:'first() / last() 两端 · prev(p) / next(p) 双向移动',删除:'erase(p) 两侧邻居直接接合',遍历:'traverse() 顺访 · reverseVisit() 逆访'}),
 group('循环链表','ringOps circle','尾的后继回到首，走完一圈必须停。',{...list,移动:'first() 取 tail 的后继 · next(p) 沿环前进',插入:'pushFront(x) / pushBack(x) 改尾到首的链接',删除:'popFront() 摘表首 · eraseAfter(p) 摘后继',遍历:'traverse() 回到起点或访问满 n 项后停止'}),
 group('栈','stackOps stack','只有一个出入口，后进先出。',{...empty,读取:'top() / peek() 看栈顶，栈高不变',插入:'push(x) 压到顶端',删除:'pop() 弹出原栈顶，下一个元素成为新顶'}),
 group('队列','queueOps queue linkedQueue','尾端加入，首端移除，先进先出。',{...empty,读取:'getHead() / front() 看队首 · back() 看队尾',插入:'enQueue(x) 接到队尾',删除:'deQueue() 移除队首，删末项后恢复空队'}),
 group('字符串','stringOps strings','位置、长度和字典序是三条线索。',{...empty,状态:'length() 字符数 · empty() 判空',移动:'next(i) / prev(i) 相邻字符位置',读取:'at(i) 取字符 · subStr(i,n) 取子串',比较:'compare(t) 按字典序比较 · equal(t) 判断相等',查找:'find(t) 首次匹配的起点',复制:'copy(t) 复制内容，改副本不影响原串',修改:'replace(i,n,t) 替换区间',插入:'insert(i,t) 从 i 前插入串',删除:'remove(i,n) 从 i 开始删至多 n 项',遍历:'display() 从头输出',合并:'concat(t) 将 t 拼到末尾'}),
 group('二叉树','binaryOps tree metrics rebuild','以结点为中心，看上、左、右三个方向。',{...tree,新建:'create() 空树 · makeRoot(x) 建根',移动:'parent(p) 双亲 · lchild(p) 左孩子 · rchild(p) 右孩子',修改:'set(p,x) 改值，保留左右链接',插入:'insertLeft(p,x) / insertRight(p,x) 指定空侧接新结点',删除:'delLeft(p) / delRight(p) 删除整棵子树，保留 p',遍历:'preOrder() 前序 · inOrder() 中序 · postOrder() 后序 · levelOrder() 层序',合并:'makeTree(x,L,R) 新根接两棵树',拆分:'detach(p) 摘下并保留子树'}),
 group('一般树与森林','siblings','同辈走兄弟，不限定两个孩子。',{...tree,移动:'parent(p) 双亲 · firstChild(p) 长子 · nextSibling(p) 下一兄弟',插入:'insertChild(p,i,t) 第 i 个位置接入子树',删除:'deleteChild(p,i) 删除第 i 棵子树',重排:'toBinary() 左孩子右兄弟表示 · toForest() 还原'}),
 group('哈夫曼树','huffman','权重决定树形，叶子确定码字。',{新建:'build(weights) 初始化叶子森林',状态:'wpl() 求带权路径长度',移动:'left(p) 读 0 向左 · right(p) 读 1 向右',读取:'weight(p) 读权重 · symbol(p) 读叶子字符',查找:'encode(c) 查码表 · decode(bits) 从根按位走到叶',合并:'merge(a,b) 合并两个最小权子树',遍历:'codes() 按根到叶路径生成码表',清空:'clear() 回收树和码表'}),
 group('表达式树','expressionTree','保留操作数与运算符的相对位置。',{新建:'build(postfix) 将后缀式还原为树',移动:'left(p) 左操作数 · right(p) 右操作数',读取:'token(p) 读取记号 · evaluate() 求值',合并:'combine(op,L,R) 用运算符接两棵子树',遍历:'前序读前缀式 · 带括号中序读中缀式 · 后序读后缀式',清空:'clear() 后序释放'}),
 group('优先级队列','priority','看优先级，等权次序要单独规定。',priority),
 group('二叉堆与 d 叉堆','heap dHeap','用堆序实现优先级队列，根是最优项。',{...priority,新建:'build(a) 从最后一个分支向前下沉',移动:'parent(i) 取双亲 · child(i,j) 第 j 个孩子',修改:'changeKey(i,x) 更新后按方向上浮或下沉'}),
 group('左偏堆、斜堆与二项队列','meld binomial','可合并堆以合并为核心。',{...priority,合并:'meld(a,b) 合并两堆，确认原堆所有权',插入:'push(x) 与单元素堆合并',删除:'pop() 摘最优根，再归并其子堆'}),
 group('静态查找表','search binary','表建好后重点是定位和读取。',{新建:'build(a) 建表，有序查找需预排序',状态:'length() 记录总数',读取:'visit(i) 读记录',移动:'prev(i) / next(i) 访问相邻位置',查找:'find(k) 精确匹配 · lower_bound(k) 第一个 ≥ · upper_bound(k) 第一个 >',遍历:'traverse() 顺序扫描'}),
 group('二叉搜索树','bst','搜索路径由键的大小决定。',ordered),
 group('AVL、红黑树与 AA 树','avl balanced','有序字典的相同接口，区别在插删后的修复。',{...ordered,重排:'rotate(p) 内部旋转保持中序'}),
 group('伸展树','splay','一次访问也可能改变根。',{...ordered,查找:'access(k) 伸展命中或最后访问的结点',拆分:'split(k) 按键分开',合并:'join(L,R) 有序接合'}),
 group('散列表','hashOps hash','先定位槽或桶，再核对键。',{...dict,状态:'size() 活键数 · loadFactor() 装填因子',重排:'rehash(m) 更换表长后重新分布活记录',遍历:'traverse() 跳过空槽与墓碑，不保证有序'}),
 group('B 树与 B+ 树','multiway','在页内定位，再沿分支下降。',{...dict,移动:'child(p,i) 到子页 · nextLeaf(p) B+ 叶链后继',遍历:'range(l,r) 从下界开始顺序读到上界',拆分:'split(p) 分裂',重排:'borrow(p) 从兄弟页借位',合并:'merge(p,q) 合页'}),
 group('并查集','dsu','以集合代表判同组。',{新建:'makeSet(x) 创建单元素集合',状态:'count() 集合数 · size(x) 所在集合大小',移动:'parent(x) 向上一步',查找:'find(x) 查代表',比较:'same(x,y) 是否同组',合并:'unite(x,y) 合并两个不同的根'}),
 group('图','graphOps storage graph','顶点给出位置，边决定可以去哪里。',{新建:'create(V) 建立固定顶点集，初始无边',状态:'numOfVer() 顶点数 · numOfEdge() 边数 · degree(u) 度',移动:'firstNeighbor(u) 第一邻接点 · nextNeighbor(u,v) 继续枚举',读取:'weight(u,v) 读取边权',查找:'exist(u,v) 查边，零权也存在',插入:'insert(u,v,w) 增加一条边',修改:'setWeight(u,v,w) 改权，不改变边数',删除:'remove(u,v) 删除一条已有边',遍历:'DFS(s) 深搜 · BFS(s) 广搜',清空:'clearEdges() 清边，保留顶点'}),
 group('跳表','skip','有序链表增加随机高度的索引层。',{...dict,读取:ordered.读取,移动:'next(p,i) 同层右移 · down(p) 降一层',遍历:'traverse() 沿底层有序链访问'})
]
export const contractFor=(key:string)=>contracts.find(c=>c.topics.includes(key))
export const families:Record<string,Verb[]>={
 '生命周期':['新建','复制','清空','销毁'],
 '观察':['状态','读取','比较'],
 '定位与走访':['移动','查找','遍历'],
 '局部变化':['插入','删除','修改'],
 '整体变化':['合并','拆分','重排']
}
export const order=Object.values(families).flat()
