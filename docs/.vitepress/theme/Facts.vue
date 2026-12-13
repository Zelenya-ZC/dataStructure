<script setup lang="ts">
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'
const stable = ref(false), linear = ref(false), constant = ref(false)
const rows = [
  ['直接插入','n','n²','n²','1','稳定','sort',1],
  ['直接选择','n²','n²','n²','1','不稳定','sort',0],
  ['冒泡（提前退出）','n','n²','n²','1','稳定','sort',2],
  ['快速排序','n log n','n log n','n²','最坏 n','不稳定','quick',0],
  ['折半插入','n log n','n²','n²','1','稳定','advancedSort',0],
  ['希尔（折半增量）','n log n','依输入分布','n²','1','不稳定','advancedSort',1],
  ['二路归并','n log n','n log n','n log n','n','稳定','mergeSort',0],
  ['堆排序','n','n log n','n log n','1','不稳定','advancedSort',2],
  ['基数（LSD）','d(n+r)','d(n+r)','d(n+r)','n+r','稳定','radix',0]
] as const
const filtered = computed(()=>rows.filter(row=>(!stable.value||row[5]==='稳定')&&(!linear.value||row[1]==='n'||row[6]==='radix')&&(!constant.value||row[4]==='1')))
</script>
<template>
  <div class="checks">
    <label><input type="checkbox" v-model="stable"> 稳定</label>
    <label><input type="checkbox" v-model="linear"> 最好线性</label>
    <label><input type="checkbox" v-model="constant"> 常数辅助空间</label>
  </div>
  <table><thead><tr><th v-for="k in ['算法','最好','平均','最坏','辅助空间','稳定性']" :key="k">{{k}}</th></tr></thead>
    <tbody><tr v-for="row in filtered" :key="row[0]"><td><a v-if="row[6]" :href="withBase('/'+row[6]+'.html?v='+row[7]+'#lab')">{{row[0]}}</a><span v-else>{{row[0]}}</span></td>
      <td v-for="(v,i) in row.slice(1,6)" :key="i">{{v}}</td></tr></tbody></table>
  <p v-if="!filtered.length">没有同时符合这些条件的算法。</p>
</template>
