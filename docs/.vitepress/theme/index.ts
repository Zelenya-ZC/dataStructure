import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import Home from './Home.vue'
import Lab from './Lab.vue'
import Practice from './Practice.vue'
import Facts from './Facts.vue'
import Compare from './Compare.vue'
import Operations from './Operations.vue'
import './style.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('Operations', Operations)
    app.component('Atlas', Home)
    app.component('Lab', Lab)
    app.component('Practice', Practice)
    app.component('Facts', Facts)
    app.component('Compare', Compare)
  }
} satisfies Theme
