import { sidebar } from './catalog'
import { defineConfig } from 'vitepress'

const base = process.env.PAGES_BASE || '/'

export default defineConfig({
  base,
  lang: 'zh-CN',
  title: '结构手记',
  head: [['link', { rel: 'icon', type: 'image/svg+xml', href: base + 'mark.svg' }]],
  description: '数据结构 · 动手推演与 C++ 实现',
  markdown: { math: true },
  lastUpdated: false,
  themeConfig: {
    siteTitle: '结构手记',
    logo: '/mark.svg',
    nav: [
      { text: '知识地图', link: '/' },
      { text: '运算接口', link: '/interfaces' },
      { text: '实现复习', link: '/practice' },
      { text: '性质速查', link: '/facts' },
      { text: '术语索引', link: '/terms' }
    ],
    socialLinks: [{ icon: 'github', link: 'https://github.com/Zelenya-ZC/dataStructure' }],
    sidebar,
    search: { provider: 'local', options: { translations: {
      button: { buttonText: '搜索知识点', buttonAriaLabel: '搜索知识点' },
      modal: { noResultsText: '没有匹配的内容', resetButtonTitle: '清空搜索',
        footer: { selectText: '选择', navigateText: '移动', closeText: '关闭' } }
    } } },
    outline: { label: '本页内容', level: 2 },
    docFooter: { prev: '上一节', next: '下一节' },
    sidebarMenuLabel: '知识目录', returnToTopLabel: '回到顶部',
    darkModeSwitchLabel: '外观', skipToContentLabel: '跳到正文'
  }
})
