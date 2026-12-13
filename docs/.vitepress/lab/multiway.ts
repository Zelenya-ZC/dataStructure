import type { Dot, Edge, Frame, Lesson, Variant } from './model'
type Page={id:number,keys:number[],children:Page[]}
function multi(plus:boolean):Variant['trace'] {
  return (a,_,target)=>{
    let serial=0
    function page(keys:number[]=[],children:Page[]=[]):Page{return {id:serial++,keys,children}}
    let root=page()
    const frames:Frame[]=[]
    function min(p:Page):number{return p.children.length?min(p.children[0]):p.keys[0]}
    function refresh(p:Page){
      if(plus&&p.children.length)p.keys=p.children.slice(1).map(min)
    }
    function show(line:number,message:string,focus:Page){
      const dots:Dot[]=[], edges:Edge[]=[],leaves:string[]=[]
      let count=0,height=0
      function walk(p:Page,depth:number):number{
        const y=40+100*depth
        height=Math.max(height,y+60)
        let x=70+count*140
        if(p.children.length){
          const xs=p.children.map(c=>{edges.push({from:p.id,to:c.id});return walk(c,depth+1)})
          x=(xs[0]+xs.at(-1)!)/2
        }else{count++;leaves.push(p.keys.join(' ')||'∅')}
        dots.push({id:p.id,x,y,label:p.keys.join(' | ')||'∅',tone:p===focus?'blue':undefined})
        return x
      }
      walk(root,0)
      frames.push({line,message,dots,edges,wide:true,width:Math.max(140,count*140),height,
        rows:plus?[['叶链',leaves.join(' → ')]]:[]})
    }
    function change(p:Page,x:number,del:boolean):boolean{
      let i=p.keys.filter(k=>k<x).length
      const hit=p.keys[i]===x
      show(2,'处理 '+x+'，定位第一个不小于它的键。',p)
      if(hit&&(!plus||!p.children.length)){
        if(!del){show(3,'重复键忽略。',p);return false}
        if(!p.children.length){
          p.keys.splice(i,1)
          show(3,'从叶页删除 '+x+'。',p)
          return true
        }
        x=min(p.children[i+1])
        p.keys[i]=x
        i++
        show(3,'内部键由后继 '+x+' 接替，再去右子树删除后继。',p)
      }else if(!p.children.length){
        if(del){show(3,'目标不存在，结构不变。',p);return false}
        p.keys.splice(i,0,x)
        show(3,'在叶页内插入 '+x+'。',p)
        return true
      }else if(hit)i++
      if(!change(p.children[i],x,del))return false
      repair(p,i)
      return true
    }
    function repair(p:Page,i:number){
      const c=p.children[i]
      if(c.keys.length>2){
        const copy=plus&&!c.children.length
        const mid=c.keys[1]
        const r=page(c.keys.slice(copy?1:2),c.children.splice(2))
        c.keys.length=1
        p.keys.splice(i,0,mid)
        p.children.splice(i+1,0,r)
        show(4,copy?'叶分裂，复制右页最小键 '+mid+' 到父页。':'分裂，把中键 '+mid+' 提到父页。',p)
      }else if(!c.keys.length){
        const l=p.children[i-1],r=p.children[i+1]
        const leaf=plus&&!c.children.length
        if(l?.keys.length===2||r?.keys.length===2){
          if(l?.keys.length===2){
            c.keys.unshift(leaf?l.keys.at(-1)!:p.keys[i-1])
            p.keys[i-1]=l.keys.pop()!
            if(l.children.length)c.children.unshift(l.children.pop()!)
            refresh(l)
          }else{
            c.keys.push(leaf?r.keys[0]:p.keys[i])
            p.keys[i]=r.keys.shift()!
            if(r.children.length)c.children.push(r.children.shift()!)
            refresh(r)
          }
          refresh(c);refresh(p)
          show(6,'从有余量的相邻兄弟借一项，更新父页分隔键。',p)
        }else{
          const k=i?i-1:0
          const left=p.children[k],right=p.children[k+1]
          if(!leaf)left.keys.push(p.keys[k])
          left.keys.push(...right.keys)
          left.children.push(...right.children)
          p.children.splice(k+1,1);p.keys.splice(k,1)
          refresh(left);refresh(p)
          show(7,'兄弟也处于下限，合并两页，父页减少一个键。',p)
        }
      }
      if(plus){
        refresh(p)
        show(9,'用各右侧子树的最小键更新索引。',p)
      }
    }
    for(const x of a){
      change(root,x,false)
      if(root.keys.length>2){root=page([],[root]);repair(root,0)}
    }
    show(1,'建树完成，尝试删除 '+target+'。',root)
    change(root,target,true)
    if(!root.keys.length&&root.children.length){
      root=root.children[0]
      show(1,'空根只剩一个孩子，树高减一。',root)
    }
    show(9,'修复完成，各叶处于同一深度。',root)
    return frames
  }
}
function exercise(plus:boolean):Variant{
  return {title:plus?'B+ 树':'B 树',valueLabel:'删除键',
    prompt:'三阶树每页最多两个键。填写递归返回后对第 i 个孩子的修复逻辑。页面操作由辅助函数封装。',
    code:`void repair(Page& p,int i) {
  Page& c=*p.child[i];
  int n=c.keys.size();
  if (n>2) split(p,i${plus?', c.leaf()':''});
  else if (n==0) {
    if (canBorrow(p,i)) borrow(p,i);
    else merge(p,i);
  }
  ${plus?'refreshSeparators(p);':'// 根的升降在外层处理'}
}`,
    tips:[[4,plus?'叶分裂复制，内部分裂提升':'分裂时中键离开原页',plus?'索引采用右子树最小值，等值向右走，记录全部留在叶中。':'三个键分成左右各一项，中键进入父页。子指针也要切分。'],
      [6,'只向同一父页下的邻居借','兄弟至少有两键才可借。内部结点还要移动相应孩子。'],
      [7,'合并可能使父页下溢',plus?'合并叶时连接叶链，移除父分隔键，不能把索引再当记录插入。':'合并时把父分隔键拉下来，夹在两兄弟之间。']],trace:multi(plus)}
}
export const multiway:Lesson={name:'B 树与 B+ 树',
  cases:{'逐层分裂':'1 2 3 4 5 6 7 8 9','借位':'7 8 9 6','合并降高':'7 8 9','内部键':'9 5 12 7 11','重复':'9 9 9','空树':''},
  hint:'按顺序插入，再删除指定键。三阶树，重复键忽略。B+ 叶容量也取 2，下限为 1。',variants:[exercise(false),exercise(true)]}
