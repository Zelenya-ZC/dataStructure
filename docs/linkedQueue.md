# 链式队列

链队列（linked queue）常用首尾指针维护单链表。头部出队，尾部入队。若反过来从尾部删除，单链表需要先找倒数第二个结点。

## 首尾指针 {#lab}

<Lab topic="linkedQueue" />

## 最容易漏掉的两次转换

用 `4 0 5` 验证实现。第一次入队后，F 和 R 都指向 4。出队后，F 和 R 必须同时为空。第二次入队时，5 再次同时成为队首和队尾。

| 操作 | 无哨兵 | 带头哨兵 H |
| --- | --- | --- |
| 初始化 | `F = R = nullptr` | `F = R = H`，H 后继为空 |
| 判空 | `F == nullptr` | `F == R` |
| 首个数据结点 | F | `F->next` |
| 最后一次出队 | R 置空 | R 回到 H |

**无哨兵时用 F 等于 R 判空会出错。** 两者同时指向唯一的数据结点时队列仍有一个元素。

## 带哨兵的出队

```cpp
bool pop(Node* H, Node*& rear, int& x) {
    Node* q = H->next;
    if (!q) return false;
    x = q->data;
    H->next = q->next;
    if (rear == q) rear = H;
    delete q;
    return true;
}
```

带哨兵时入队只需让原尾结点连接新结点，再更新 rear。两种表示的入队、出队均为 $O(1)$。链队列按结点分配，另需链接域；[循环队列](./queue.md)用连续数组，通过下标回绕复用空位。
