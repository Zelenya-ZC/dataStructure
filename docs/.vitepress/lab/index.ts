import { list } from './list'
import { tree } from './tree'
import { quick } from './quick'
import { binary, heap } from './basic'
import { stack, queue } from './linear'
import { sort } from './sort'
import { graph } from './graph'
import { sequence } from './sequence'
import { double } from './double'
import { circle } from './circle'
import { linkedQueue, service } from './linkedQueue'
import { expression, brackets, expressionTree } from './expression'
import { siblings } from './siblings'
import { strings } from './strings'
import { metrics } from './metrics'
import { rebuild } from './rebuild'
import { huffman } from './huffman'
import { priority } from './priority'
import { dHeap } from './heapOps'
import { meld } from './meld'
import { binomial } from './binomial'
import { search, hash } from './search'
import { bst, avl, balanced, splay } from './searchTrees'
import { multiway } from './multiway'
import { dsu } from './dsu'
import { advancedSort, mergeSort, radix } from './sorting'
import { externalSort } from './external'
import { storage, connectivity, mst, schedule, paths } from './graphLessons'
import { closest, coins, optimal } from './design'
import { queens, partition, skip, primality } from './strategies'
import { stackOps,queueOps } from './ends'
import { binaryOps } from './binaryOps'
import { positional,ringOps } from './position'
import { stringOps } from './stringOps'
import { graphOps,hashOps } from './dictionaryOps'
import type { Lesson } from './model'
export const lessons: Record<string, Lesson> = {
  positional, sequence, list, double, ringOps, circle, stackOps, stack, brackets, expression, queueOps, queue, linkedQueue, service, stringOps, strings,
  binaryOps, tree, metrics, rebuild, expressionTree, siblings, huffman,
  priority, heap, dHeap, meld, binomial,
  search, binary, bst, avl, balanced, splay, hash, hashOps, multiway, dsu,
  sort, advancedSort, quick, mergeSort, radix, externalSort,
  graphOps, storage, graph, connectivity, schedule, mst, paths,
  closest, coins, optimal, queens, partition, skip, primality
}
