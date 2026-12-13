# 双链表

双向链表（doubly linked list）给每个结点增加一条指向前驱的边。这里用 H、T 两个哨兵夹住数据区。空表满足 `H->next == T` 和 `T->prev == H`。

## 双向改链 {#lab}

<Lab topic="double" />

## 用两个等式检查插入

令原来的相邻结点为 L、R，新结点为 s。插入后沿任一方向走一步、再沿反方向回来，都应该回到原结点。

| 检查位置 | 从左向右 | 从右向左 |
| --- | --- | --- |
| L 与 s 之间 | `L->next == s` | `s->prev == L` |
| s 与 R 之间 | `s->next == R` | `R->prev == s` |

若要在 p **之后**插入，可直接调用 `insertBefore(p->next, x)`，前提是 p 有后继。带尾哨兵时，最后一个数据结点也符合该条件。

## 无哨兵时怎么删除

```cpp
struct Node {
    int data;
    Node *prev, *next;
};

void unlink(Node*& head, Node*& tail, Node* p) {
    if (p->prev) p->prev->next = p->next;
    else head = p->next;
    if (p->next) p->next->prev = p->prev;
    else tail = p->prev;
    delete p;
}
```

p 必须是表中有效结点。删除唯一结点时，两个 `else` 都要执行，首尾同时变空。若误写成互斥分支，会留下一个悬空指针。

## 定位与修改

已知目标地址时，双链表可以在 $O(1)$ 时间删除该结点。[单链表](./list.md)通常还要寻找前驱。若已知长度和首尾指针，从较近的一端定位下标 i，需走 $\min(i,n-1-i)$ 步，最坏仍为线性时间。

**循环双链表**常用单个哨兵 H 同时表示两端。空表时 `H->next == H->prev` 且两者都指向 H。尾插就是在 H 前插入。
