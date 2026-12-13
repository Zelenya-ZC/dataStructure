# 结构手记 · 数据结构可视化笔记

[在线阅读](https://zelenya-zc.github.io/dataStructure/) · [运算接口](https://zelenya-zc.github.io/dataStructure/interfaces.html) · [实现复习](https://zelenya-zc.github.io/dataStructure/practice.html) · [性质速查](https://zelenya-zc.github.io/dataStructure/facts.html)

一份面向数据结构课程复习的中文笔记。先预测下一步会发生什么，再播放动画，最后尝试独立写出 C++17 实现。

## 从一组操作开始

打开[顺序栈与链栈](https://zelenya-zc.github.io/dataStructure/stackOps.html)，输入 `8 3 ? - 6 ?`。数字表示压栈，`?` 读取栈顶，`-` 弹出栈顶。观察读取和弹出时指针的区别，再切换存储方式执行同一组操作。

- [普通二叉树](https://zelenya-zc.github.io/dataStructure/binaryOps.html)支持移动、接入孩子和删除子树。可对照二叉链表、顺序存储与带双亲指针的三叉链表。
- [快速排序](https://zelenya-zc.github.io/dataStructure/quick.html)可以比较挖坑法和三路划分处理重复键的过程。
- [最短路径](https://zelenya-zc.github.io/dataStructure/paths.html)可在同一张图上尝试不同算法，检查负边和负环的影响。

在知识页展开「运算与实现」切换写法，点击关键点定位代码。选择「默写」可先自行作答，再展开核对。示例以算法核心为主，部分片段需要题目给出的类型和辅助函数。

## 在本地运行

使用 Node.js 22 和 npm。在仓库根目录执行以下命令。

```sh
npm ci
npm run dev
```

打开终端显示的本地网址。生成并预览静态站点时使用以下命令。

```sh
npm run build
npm run check
npm run preview
```

## 维护

| 路径 | 内容 |
| --- | --- |
| `docs/*.md` | 课程正文与例题 |
| `docs/.vitepress/catalog.ts` | 知识地图与侧栏 |
| `docs/.vitepress/lab/` | 算法推演、接口定义、C++ 示例与关键点 |
| `docs/.vitepress/theme/` | Vue 组件、SVG 动画和样式 |
| `.github/workflows/pages.yml` | 构建、检查站内链接并部署到 GitHub Pages |

本地默认以根路径运行。向 `main` 推送更新后，GitHub Actions 按项目名设置站点路径，发布 `docs/.vitepress/dist`。欢迎通过 Issue 提供出错的输入、预期结果与实际步骤。

## 许可

本仓库的笔记正文与代码统一采用 [MIT 许可](./LICENSE)。
