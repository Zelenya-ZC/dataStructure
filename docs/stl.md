# STL 速用

先根据所需操作选择容器。以下示例使用 C++17，容器头文件通常与容器同名，算法用 `<algorithm>`。

| 工具 | 常用操作 | 代价与注意点 |
| --- | --- | --- |
| `std::vector<int>` | `push_back(x)`、`a[i]` | 尾插均摊常数，扩容可能使原指针失效 |
| `std::list<int>` | `push_front(x)`、`erase(it)` | 给定迭代器删除为常数，无随机下标 |
| `std::stack<int>` | `push`、`top`、`pop` | 先取栈顶再弹出 |
| `std::queue<int>` | `front`、`back`、`push`、`pop` | 队尾进、队首出 |
| `std::priority_queue<int>` | `top`、`push`、`pop` | 默认最大值优先，堆顶读取常数，调整对数 |
| `std::set<int>` | `insert`、`find` | 关键字唯一，查找对数 |
| `std::multiset<int>` | `count(x)`、`erase(it)` | 保留重复项，`erase(x)` 删除全部等值项 |
| `std::unordered_map<int,int>` | `find`、`emplace` | 散列表，查找平均常数，最坏线性 |
| `std::deque<int>` | `push_front`、`pop_back`、`a[i]` | 双端操作和按下标读取均为常数，不保证整段连续 |
| `std::map<int,int>` | `find(k)`、`m[k]` | 下标访问缺失键时会插入默认值 |
| `std::string` | `size`、`find`、`substr` | 查找失败返回 `std::string::npos` |

## 排序与二分

```cpp
#include <algorithm>
#include <vector>

std::vector<int> a{4, 1, 4, 2};
std::sort(a.begin(), a.end());
auto l = std::lower_bound(a.begin(), a.end(), 4);
auto r = std::upper_bound(a.begin(), a.end(), 4);
auto count = r - l;  // 2
```

标准算法通常使用左闭右开区间。`end()` 指向最后一个元素之后，不能解引用。`sort` 不保证稳定，要求保留相等记录顺序时用 `stable_sort`。自定义升序比较器使用严格小于，不能写成小于等于。

## 查找并只删除一个重复项

```cpp
#include <set>
std::multiset<int> s{2, 2, 5};
auto it = s.find(2);
if (it != s.end()) s.erase(it);
```

有序关联容器优先用成员函数 `s.lower_bound(x)`。通用算法 `std::lower_bound` 在双向迭代器上虽然只需对数次比较，移动迭代器的次数却可能是线性的。

## 优先队列的比较方向

```cpp
#include <queue>
#include <functional>
#include <vector>

std::priority_queue<int> big;
std::priority_queue<int, std::vector<int>, std::greater<int>> small;
```

默认 `big.top()` 读最大值，`small.top()` 读最小值。两者都要先判空，先读 `top()` 再 `pop()`。同值时若需要固定顺序，可将优先数值与到达序号组成一对，参见[优先级队列](./priority.md)。
