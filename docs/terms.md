# 术语索引

| 常用称谓 | 英文与别名 | 记忆线索 |
| --- | --- | --- |
| [顺序栈与链栈](./stackOps.md) | array stack、linked stack | 数组末端或链表首端作为栈顶 |
| [计数法循环队列](./queueOps.md) | circular buffer、环形缓冲区 | 队首和长度决定下一个写入位置 |
| [块链串](./stringOps.md) | 分块链式存储、block-linked string | 按实占长度定位，必要时分裂和合并 |
| [二叉链表与三叉链表](./binaryOps.md) | binary linked representation、带双亲指针 | 第三个指针指向双亲 |
| [顺序表](./sequence.md) | sequential list | 逻辑相邻，地址连续 |
| [读写双指针](./sequence.md) | 原地压缩、read/write pointers | 写指针只在保留时前进 |
| [双链表](./double.md) | 双向链表、doubly linked list | 修改时同时检查前驱与后继 |
| [约瑟夫问题](./circle.md) | 约瑟夫环、Josephus problem | 从被删结点的后继重新报 1 |
| [首次适应](./applications.md) | first fit | 选择首个足够大的空闲块 |
| [逆波兰式](./expression.md) | 后缀表达式、RPN | 从左向右，先弹右操作数 |
| [链队列](./linkedQueue.md) | linked queue | 空队和单元素之间切换时更新首尾 |
| [先到先服务](./service.md) | FCFS | 开始时刻取到达与空闲的较晚者 |
| [朴素匹配](./strings.md) | 暴力匹配、BF、Brute Force | 失配后将原起点右移一格 |
| [KMP](./strings.md) | Knuth–Morris–Pratt | 主串下标不回退 |
| [前缀函数](./strings.md) | prefix function、LPS、π 数组 | 最长相等真前后缀长度 |
| [哨兵结点](./list.md) | sentinel、虚拟头结点、dummy head | 让表首也有前驱 |
| [三指针法](./list.md) | iterative list reversal | 保存后继，再反转出边 |
| [显式栈](./stack.md) | explicit stack | 自己保存返回所需状态 |
| [环形缓冲区](./queue.md) | circular buffer、循环队列 | 下标取模回绕 |
| [先序、中序、后序](./tree.md) | preorder、inorder、postorder | 根的访问时机 |
| [层序遍历](./tree.md) | level-order traversal | 树上的广度优先 |
| [树高与规模](./metrics.md) | height、size | 左右结果取较大值或相加，再加根 |
| [遍历重建](./rebuild.md) | tree reconstruction | 前序取首，后序取尾，中序切段 |
| [表达式树](./expressionTree.md) | expression tree | 后缀建树先弹右子树 |
| [孩子兄弟表示法](./siblings.md) | 左孩子右兄弟、LCRS | 左边指长子，右边指下一兄弟 |
| [哈夫曼树](./huffman.md) | Huffman tree、赫夫曼树、最优二叉树 | 每轮合并最小的两个根 |
| [带权路径长度](./huffman.md) | WPL、weighted path length | 叶权乘根到叶的边数后求和 |
| [上浮和下沉](./heap.md) | sift up / sift down、swim / sink | 沿一条父子路径恢复堆序 |
| [优先级队列](./priority.md) | priority queue、优先队列 | 由优先级决定下一位出队者 |
| [d 叉堆](./dHeap.md) | d-ary heap、D 堆、多叉堆 | 上浮看一个父亲，下沉筛选至多 d 个孩子 |
| [左偏堆](./meld.md) | leftist heap、左式堆、左倾堆 | 比较左右空路径长再换边 |
| [空路径长](./meld.md) | null path length、NPL | 此处空树为 −1，叶子为 0 |
| [斜堆](./meld.md) | skew heap | 非空合并层返回时交换孩子 |
| [二项队列](./binomial.md) | 二项堆、binomial queue、binomial heap | 每阶至多一棵，冲突向高位进位 |
| [下界与上界](./binary.md) | lower bound / upper bound | 第一个 ≥、第一个 > |
| [基准元素](./quick.md) | pivot、枢轴、主元 | 划分的比较标准 |
| [挖坑法](./quick.md) | 填坑法、挖坑填数法 | 暂存基准，交替覆盖 |
| [对撞指针](./quick.md) | 相向双指针 | 两端向内扫描 |
| [排序稳定性](./sort.md) | stability | 相等记录保留相对顺序 |
| [深搜与广搜](./graph.md) | DFS / BFS | 深入回溯与逐层扩展 |
| [均摊分析](./cost.md) | amortized analysis、摊还分析 | 总成本分摊到一串操作 |

## 查找与集合

| 常用称谓 | 英文与别名 | 记忆线索 |
| --- | --- | --- |
| [平均查找长度](./search.md) | ASL、average search length | 查找代价按概率加权 |
| [分块查找](./search.md) | 索引顺序查找、block search | 块间有序，块内可无序 |
| [插值查找](./search.md) | interpolation search | 按目标在值域中的比例估计位置 |
| [二叉搜索树](./bst.md) | BST、二叉排序树、二叉查找树 | 中序有序，删除可找前驱或后继 |
| [AVL 树](./avl.md) | 高度平衡树、balance factor（BF） | LL、RR 单旋，LR、RL 双旋 |
| [红黑树](./balanced.md) | red-black tree、左倾变体 LLRB | 黑高相同，红色不连续 |
| [AA 树](./balanced.md) | Andersson tree、skew 与 split | 左水平边右旋，右水平边连续则左旋升层 |
| [伸展树](./splay.md) | 自调整树、splay tree | Zig、Zig-Zig、Zig-Zag |
| [散列](./hash.md) | 哈希、杂凑、hashing | 初址相同产生冲突 |
| [开放定址](./hash.md) | open addressing、闭散列 | 线性探测、平方探测、双重散列 |
| [拉链法](./hash.md) | 链地址法、开散列、separate chaining | 同地址记录进入同一个桶 |
| [墓碑](./hash.md) | tombstone、惰性删除标记 | 查找时跳过，插入时考虑复用 |
| [多路平衡查找树](./multiway.md) | B-tree、B 树、B-树、B+ tree | 分裂、借位、合并 |
| [并查集](./dsu.md) | DSU、Union-Find、不相交集 | 合并根，查找时压缩路径 |
| [最近公共祖先](./dsu.md) | LCA、lowest common ancestor | 离线查询可配合 DFS 和并查集 |

## 排序与外存

| 常用称谓 | 英文与别名 | 记忆线索 |
| --- | --- | --- |
| [折半插入](./advancedSort.md) | binary insertion sort、二分插入 | 在等值区右端插入 |
| [希尔排序](./advancedSort.md) | Shellsort、缩小增量排序 | 同一组的相邻元素相距 g |
| [堆排序](./advancedSort.md) | heapsort | 大根堆换到末端得到升序 |
| [三路划分](./quick.md) | 三向切分、荷兰国旗问题、Dutch national flag | 等值项整段跳过 |
| [双向划分](./quick.md) | Hoare partition | 返回分界点，两段递归都要缩小 |
| [单向划分](./quick.md) | Lomuto partition | 末尾基准交换归位 |
| [二路归并](./mergeSort.md) | merge sort、合并排序 | 等值取左，自顶向下或自底向上 |
| [基数排序](./radix.md) | radix sort、LSD、MSD | 分配与收集 |
| [置换选择](./externalSort.md) | replacement selection、置换选择排序 | 冻结不能加入本段的记录 |
| [败者树](./externalSort.md) | loser tree、输者树 | 冠军输出，原路径重赛 |

## 图与算法设计

| 常用称谓 | 英文与别名 | 记忆线索 |
| --- | --- | --- |
| [邻接表与邻接矩阵](./storage.md) | adjacency list / matrix | 枚举邻居与直接查边 |
| [强连通分量](./connectivity.md) | SCC、Kosaraju 算法 | 完成时间逆序，反图搜索 |
| [欧拉回路](./connectivity.md) | Euler circuit、Hierholzer 算法 | 每条边恰用一次，回退收集 |
| [拓扑排序](./schedule.md) | topological sort、Kahn 算法 | 反复移除零入度点 |
| [关键路径](./schedule.md) | CPM、critical path method | AOV 点为活动，AOE 边为活动 |
| [最小生成树](./mst.md) | MST、Prim、Kruskal | 轻边跨割，避免成环 |
| [松弛](./paths.md) | relaxation、放松操作 | 尝试经当前边改善距离 |
| [单源最短路](./paths.md) | SSSP、Dijkstra、Bellman-Ford | 先查负权和可达负环 |
| [所有点对最短路](./paths.md) | APSP、Floyd-Warshall、多源最短路 | 中间点在最外层 |
| [分治](./closest.md) | divide and conquer、分而治之 | 分开求解，再处理跨界候选 |
| [贪心](./coins.md) | greedy、贪婪法 | 局部决定需要正确性证明 |
| [动态规划](./optimal.md) | DP、区间递推 | 子问题重叠，保存最优值与选择 |
| [回溯](./queens.md) | backtracking、试探法 | 选择、递归、撤销 |
| [剪枝](./partition.md) | pruning | 用上下界排除不可能分支 |
| [跳表](./skip.md) | skip list、跳跃表 | 随机晋升，逐层找前驱 |
| [费马测试](./primality.md) | Fermat test、伪素数 | 找到反例可证合数 |
| [随机算法](./primality.md) | Monte Carlo、Las Vegas | 区分答案出错和时间随机 |
