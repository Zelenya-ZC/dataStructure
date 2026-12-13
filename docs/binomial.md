# 二项队列

二项队列（binomial queue，也称二项堆、binomial heap）是一片满足堆序的二项树森林。对每个阶数，队列中至多有一棵树。合并两队时，按阶从低到高处理，和二进制加法一样。

## 按阶进位 {#lab}

<Lab topic="binomial" />

## 从元素数还原森林

$B_0$ 只有一个结点。两棵 $B_k$ 比较根，把较大根挂到较小根的孩子序列末尾，就得到一棵 $B_{k+1}$。因此 $B_k$ 有 $2^k$ 个结点，按边计高为 k。根恰有 k 个孩子，分别是 $B_0$ 到 $B_{k-1}$ 的根。

$13=(1101)_2=8+4+1$，所以含 13 个元素的队列一定有 $B_3,B_2,B_0$，没有 $B_1$。元素总数能确定有哪些阶数，具体关键字分布还与操作次序有关。

## 三棵同阶树怎么处理

选择“三树同阶”，两边各有 3 个元素。两个 $B_0$ 合成进位 $B_1$，加上原有的两棵 $B_1$，第 1 阶就同时出现三棵树。演示保留进位树，把另外两棵合成 $B_2$，最终得到 $6=(110)_2$。

| 当前阶的树数 | 本阶留下 | 送往高一阶 |
| --- | --- | --- |
| 0 | 空 | 无 |
| 1 | 原树 | 无 |
| 2 | 空 | 合并结果 |
| 3 | 任选一棵 | 另两棵的合并结果 |

## 同阶链接与根表

下面用一个按阶递增排列的孩子链表。已知链表尾部时，连接一对同阶树只需常数时间。`take` 把根从原数组取走，并将原位置置空。示例中标准库名称使用 `std` 命名空间。

```cpp
struct Node {
    int key;
    std::list<Node*> children;
};
using Q = std::vector<Node*>;

Node* take(Q& a, int i) {
    if (i >= a.size()) return nullptr;
    return std::exchange(a[i], nullptr);
}
Node* link(Node* a, Node* b) {
    if (a->key > b->key) std::swap(a, b);
    a->children.push_back(b);
    return a;
}
```

## 插入和删除最小值

**插入**相当于加一棵 $B_0$。低位连续有几棵树就发生几次进位。7 个元素再插入 1 个，二进制从 111 变为 1000，连续链接三次。专用插入实现一遇空位就停，最坏 $O(\log n)$，均摊 $O(1)$。若直接调用上面逐阶扫描整个根表的通用合并函数，则仍会扫描高位。

**删除最小值**只需扫描非空树根。若最小根属于 $B_k$，拆下它的 k 棵子树，按阶放入新队列，再与剩余队列合并。若孩子按降阶保存，先反转链或按正确的阶数回填。

```cpp
bool popMin(Q& roots, int& x) {
    int best = -1;
    for (int i = 0; i < roots.size(); ++i)
        if (roots[i] && (best < 0 || roots[i]->key < roots[best]->key))
            best = i;
    if (best < 0) return false;
    Node* p = take(roots, best);
    x = p->key;
    Q children(p->children.begin(), p->children.end());
    delete p;
    roots = meld(roots, children);
    while (!roots.empty() && !roots.back()) roots.pop_back();
    return true;
}
```

令 n 为两队总规模。根表只保留到最高非空阶，长度为 $O(\log(n+1))$。按阶归并和删除最小值最坏均为对数时间。若没有额外缓存最小根，查看最小值也要扫描根表。
