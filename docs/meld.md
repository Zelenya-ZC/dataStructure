# 左偏堆与斜堆

左偏堆（leftist heap，也叫左式堆、左倾堆）和斜堆（skew heap）都以**合并**（meld / merge）为基本运算。下文采用小根堆。先让较小根留下来，再合并它的右子树与另一堆，最后处理左右方向。

## 沿右侧合并 {#lab}

<Lab topic="meld" />

紫色根表示尚未返回的递归调用。图中把原右子树暂时画成独立的一棵树，方便辨认下一次调用的两个参数。返回时再把新根接到右边。左偏堆的 NPL 在每层完成调整后更新。

## 同一条递归路径，两种换边规则

把“两堆归并”推到最后两步。递归路径上的根依次为 2、3、4，返回顺序是 4、3、2。前两次两种实现都交换，到根 2 时左右 NPL 都是 1。左偏堆已经满足约束，斜堆仍然换边。

<Compare topic="meld" />

| 问题 | 左偏堆 | 斜堆 |
| --- | --- | --- |
| 结点另存什么 | 空路径长 NPL | 只需键和左右指针 |
| 哪些层交换 | 左 NPL 小于右 NPL 的层 | 合并中两侧均非空的每个递归层 |
| 合并代价 | 最坏 $O(\log n)$ | 单次最坏 $O(n)$，均摊 $O(\log n)$ |
| 检查结果 | 堆序、左偏性质、NPL | 堆序、结点无丢失 |

## NPL 的两套约定

空路径长（null path length，NPL）取结点到最近的、孩子不足两个的结点的边数，包括自身。规定空指针为 −1，叶子或只有一个孩子的结点均为 0。

$$
NPL(x)=1+\min\{NPL(x_L), NPL(x_R)\}
$$

左偏性质要求每个结点满足 $NPL(x_L)\ge NPL(x_R)$。维护好这个不等式后，取右孩子的值加一即可。有些写法规定空树为 0、叶子为 1，所有 NPL 整体加一，比较结果相同。一条很长的左单支链，每个结点的 NPL 都是 0。

```cpp
struct Node {
    int key;
    Node *left = nullptr, *right = nullptr;
    int npl = 0;
};
int rankOf(Node* p) { return p ? p->npl : -1; }
```

若根的 NPL 为 r，左右子树根的 NPL 都至少为 $r-1$。这样的树至少有 $2^{r+1}-1$ 个结点。沿右链每步 NPL 减一，所以右链只有 $r+1$ 个结点。两堆合并只沿这两条右链递归，左链即使很长也不影响该上界。

## 插入与删除都能化成合并

```cpp
void push(Node*& root, int x) {
    root = meld(root, new Node{x});
}
bool popMin(Node*& root, int& x) {
    if (!root) return false;
    Node* old = root;
    x = old->key;
    root = meld(old->left, old->right);
    delete old;
    return true;
}
```

只有一个结点时，两个孩子都是空指针，合并结果自然为空。两棵待合并的堆必须互不共享结点。合并后的结构复用了原结点，调用方应让新根统一管理这些结点，避免再通过旧根释放同一批内存。
