// One catalogue for the desk and the permanent shortcut. The world owns the text and URLs.
const manuscript=(()=>{
 const $=id=>document.getElementById(id)
 const dialog=$('sheet'),folio=$('folio'),search=$('poemSearch'),index=$('titles')
 const narrow=matchMedia('(max-width: 740px)')
 // Only optional artwork and display order live here. New presets work without these.
 const prints=new Map(Object.entries({
  meng:'songshan',bai:'weiwang',wei:'ducks',libai:'flute',
  'dufu-longmen':'longmen',yong:'tianjin',zhang:'letter','bai-shangyang':'white-hair'
 }))
 const poems=Object.values(presets)
 const order=[...prints.keys()]
 const rank=p=>prints.has(p.id)?order.indexOf(p.id):order.length
 poems.sort((a,b)=>rank(a)-rank(b))
 const all=new Map(poems.map(p=>[p.id,p]))
 const later=planned.filter(p=>!all.has(p.id))
 const pad=n=>String(n).padStart(2,'0')
 const tidy=text=>text.toLowerCase().replace(/[\s，。？！、·《》,.:：!?'“”]/gu,'')
 const content=p=>tidy([p.title,p.author,...(p.lines||[])].join(''))
 const catalogue=poems.concat(later).map(p=>[p,content(p)])
 let selected=poems[0],matches=poems
 $('volume').textContent='收录 '+poems.length+' 首'
 const element=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;return el}
 function row(p,number){
  const live=all.has(p.id),el=document.createElement(live?'button':'div')
  if(live){
   el.dataset.poem=p.id
   el.setAttribute('aria-current',String(p===selected))
  }
  el.className='entry'
  const title=element('span','')
  // Keep the ci tune and its subtitle together when the spine narrows.
  const [tune,...rest]=p.title.split(/\s*·\s*/)
  title.append(tune)
  if(rest.length)title.append(' · ',element('span',rest.join('·')))
  el.append(element('small',live?pad(number):'续'),title,element('em',p.author))
  return el
 }
 function render(){
  const q=tidy(search.value)
  matches=[];const pending=[]
  for(const [p,text] of catalogue){
   if(text.includes(q))(all.has(p.id)?matches:pending).push(p)
  }
  index.replaceChildren(...matches.map((p,i)=>row(p,i+1)))
  $('plannedList').replaceChildren(...pending.map(p=>row(p)))
  $('continuation').hidden=!pending.length
  $('continuation').open=!!q
  $('drafts').textContent='待续篇目　'+pending.length+' 首'
  $('noPoem').hidden=!!(matches.length+pending.length)
  index.parentElement.scrollTop=0
  select(matches.includes(selected)?selected:matches[0])
 }
 let landscapeURL
 function windowArt(){
  // The existing moon window is the default for new poems without a dedicated cover.
  return landscapeURL??=scene.toDataURL('image/jpeg',.84)
 }
 function select(poem){
  folio.classList.toggle('empty',!poem)
  if(!poem){
   $('enterWorld').removeAttribute('href')
   return
  }
  selected=poem
  for(const b of index.children)b.setAttribute('aria-current',String(b.dataset.poem===poem.id))
  const num=matches.indexOf(poem)
  $('folioNumber').textContent=pad(num+1)+' / '+pad(matches.length)
  $('previous').disabled=$('following').disabled=matches.length<2
  $('poemTitle').textContent=poem.title
  $('credit').textContent='唐　·　'+poem.author
  const verse=document.createDocumentFragment()
  for(let i=0;i<poem.lines.length;i+=2){
   const line=document.createElement('p')
   for(const [j,text] of poem.lines.slice(i,i+2).entries()){
    const stop=/[，。！？、；]$/.test(text)?'':(j||i===poem.lines.length-1?'。':'，')
    line.append(element('span',text+stop))
   }
   verse.append(line)
  }
  $('stanzas').replaceChildren(verse)
  $('enterWorld').href='luoqiao.html?preset='+encodeURIComponent(poem.id)
  $('enterWorld').setAttribute('aria-label','进入诗境 · '+poem.title)
  const art=$('illustration'),file=prints.get(poem.id)
  art.hidden=true
  if(!narrow.matches||folio.classList.contains('expanded')){
   art.onload=()=>{art.hidden=false}
   art.src=poem.cover||(file?'docs/guide/'+file+'.jpg':windowArt())
   if(art.complete&&art.naturalWidth)art.hidden=false
  }else art.removeAttribute('src')
  folio.querySelector('.paper').scrollTop=0
 }
 function read(poem){
  folio.classList.add('expanded')
  select(poem)
  if(narrow.matches)$('toIndex').focus({preventScroll:true})
 }
 function back(){
  folio.classList.remove('expanded')
  index.querySelector('[aria-current=true]')?.focus()
 }
 function turn(delta){
  if(matches.length<2)return
  select(matches[(matches.indexOf(selected)+delta+matches.length)%matches.length])
  if(!narrow.matches)index.querySelector('[aria-current=true]').scrollIntoView({block:'nearest'})
 }
 index.onclick=e=>{
  const b=e.target.closest('[data-poem]')
  if(b)read(all.get(b.dataset.poem))
 }
 $('continuation').ontoggle=()=>{
  if($('continuation').open&&!search.value)$('continuation').scrollIntoView({block:'nearest'})
 }
 $('clearSearch').onclick=()=>{search.value='';render();search.focus()}
 search.oninput=render
 $('previous').onclick=()=>turn(-1)
 $('following').onclick=()=>turn(1)
 $('toIndex').onclick=back
 dialog.oncancel=e=>{
  if(!folio.hidden&&narrow.matches&&folio.classList.contains('expanded')){e.preventDefault();back()}
 }
 dialog.onkeydown=e=>{
  if(folio.hidden||e.isComposing)return
  if(e.target===search){
   if(e.key==='Enter'&&matches.length){read(selected);if(!narrow.matches)$('enterWorld').focus()}
   return
  }
  if(!narrow.matches||folio.classList.contains('expanded')){
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(e.key==='ArrowRight'?1:-1)}
  }
 }
 narrow.onchange=()=>{if(dialog.open&&!folio.hidden&&matches.length)select(selected)}
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
 return {open(book){
  $('page').hidden=book
  folio.hidden=!book
  dialog.classList.toggle('book',book)
  dialog.setAttribute('aria-labelledby',book?'folioTitle':'aboutTitle')
  folio.classList.remove('expanded')
  if(book){
   search.value=''
   render()
  }
  if(!dialog.open)dialog.showModal()
  if(book)index.querySelector('[aria-current=true]')?.scrollIntoView({block:'nearest'})
 }}
})()

// Link directly to the catalogue without loading a 3D scene.
if(location.hash==='#poems')manuscript.open(true)
