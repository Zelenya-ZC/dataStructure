export interface Chapter {
  title:string
  topics:Record<string,string>
  problems?:Record<string,string>
  section?:string
}
export const chapters:Chapter[]=[
 {title:'线性表',topics:{positional:'线性表 · 按位运算',sequence:'顺序表',list:'单链表',double:'双链表',ringOps:'循环链表'},problems:{circle:'约瑟夫问题',applications:'大整数、多项式与内存分配'}},
 {title:'栈',topics:{stackOps:'顺序栈与链栈'},problems:{stack:'递归消除与逆序输出',brackets:'括号匹配',expression:'表达式转换与求值'}},
 {title:'队列',topics:{queueOps:'顺序队列与链队列',queue:'循环队列 · 留一空位',linkedQueue:'链队列 · 首尾指针'},problems:{service:'单窗口排队模拟'}},
 {title:'字符串',topics:{stringOps:'顺序串与块链串'},problems:{strings:'模式匹配 · BF 与 KMP'}},
 {title:'树与森林',topics:{binaryOps:'二叉树 · 存储与基本运算',tree:'二叉树 · 遍历',metrics:'二叉树 · 高度与规模',siblings:'一般树与森林',huffman:'哈夫曼树'},problems:{rebuild:'由遍历序列重建',expressionTree:'后缀式建表达式树','huffman.html?v=1#lab':'哈夫曼编码'}},
 {title:'优先级队列',topics:{priority:'数组与链表 · 有序与无序',heap:'完全二叉树与堆',dHeap:'d 叉堆',meld:'左偏堆与斜堆',binomial:'二项队列'}},
 {title:'查找表与集合',topics:{search:'静态查找表',binary:'折半查找',bst:'二叉搜索树',avl:'AVL 树',balanced:'红黑树与 AA 树',splay:'伸展树',hash:'散列表 · 冲突处理',hashOps:'散列表 · 插入与删除',multiway:'B 树与 B+ 树',dsu:'并查集',skip:'跳表'},problems:{optimal:'最优二叉搜索树'}},
 {title:'图',topics:{graphOps:'图 · 基本运算',storage:'邻接矩阵与邻接表',graph:'深度与广度优先遍历'},problems:{connectivity:'连通性与欧拉回路',schedule:'拓扑排序与关键路径',mst:'最小生成树',paths:'最短路径'}},
 {title:'排序',section:'算法',topics:{sort:'基础排序对比',advancedSort:'折半插入、希尔与堆排序',quick:'快速排序',mergeSort:'二路归并',radix:'基数排序',externalSort:'外部排序'}},
 {title:'算法设计',section:'方法与例题',topics:{cost:'算法分析',closest:'枚举与分治 · 最近点对',coins:'贪心与动态规划 · 找零',queens:'回溯 · N 皇后',partition:'回溯 · 等和划分',primality:'随机判素'}},
 {title:'复习与工具',section:'专项',topics:{interfaces:'运算接口对照',practice:'实现复习',facts:'性质速查',terms:'术语索引',stl:'STL 速用'}}
]
export function href(key:string){return '/'+key+(key.includes('.html')?'':'.html')}
const links=(obj:Record<string,string>)=>Object.entries(obj).map(([id,text])=>({text,link:'/'+id}))
export const sidebar=[
 {text:'复习导航',items:links(chapters.at(-1)!.topics)},
 ...chapters.slice(0,-1).map(c=>({text:c.title,collapsed:false,items:[
   ...links(c.topics),
   ...(c.problems?[{text:'应用与题型',collapsed:true,items:links(c.problems)}]:[])
 ]}))
]
