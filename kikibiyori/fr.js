'use strict'
const $=id=>document.getElementById(id)
const voice=$('voice'),player=$('chain'),abc=$('letters')
const glyphs={
 play:'<path d="M6 4a1 1 0 0 1 1.52-.86l13 8a1 1 0 0 1 0 1.72l-13 8A1 1 0 0 1 6 20Z"/>',
 stop:'<rect x="5" y="5" width="14" height="14" rx="2"/>',
 speaker:'<path d="M2 9h4l6-5v16l-6-5H2Z"/><path d="M15.5 8a5.5 5.5 0 0 1 0 8M18 5a9.5 9.5 0 0 1 0 14" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.9"/>',
 repeat:'<path d="m14 2 3 3-3 3M17 5H8a6 6 0 0 0-6 6m8 11-3-3 3-3m-3 3h9a6 6 0 0 0 6-6" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"/>'
}
function icon(k){return '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">'+glyphs[k]+'</svg>'}
function fragment(key){return key.startsWith('-')?'<s>'+key.slice(1)+'</s>':key.length>1&&!key.endsWith('’')?'<b>'+key+'</b>':key}
function clipBtn(id,label,style='word',markup=label){
 return '<button data-slow="1" data-clip="'+id+'" class="'+style+'" aria-label="慢听 '+label+'">'+icon('speaker')+'<span lang="fr">'+markup+'</span></button>'
}
let lines=[],rows=[]
const transcribe=id=>sounds[id].replace(/[ -]/g,'')
const ipa=value=>'<span class="ipa" lang="fr-fonipa">/'+value+'/</span>'
const sentenceSound=p=>p.ipa||p.words.map(([id])=>transcribe(id)).join(' ')
const ordinal=i=>String(i+1).padStart(2,'0')
function wordPanel([id,word,meaning,hints]){
 const phonemes=sounds[id].split(' ').filter(x=>x!=='.')
 const spelling=hints.map(([k])=>k.startsWith('-')?fragment(k):k).join('')
 return '<div class="wordBlock"><div class="wordTitle">'+clipBtn(id,word,'word',spelling)+ipa(transcribe(id))+'<span class="meaning">'+meaning+'</span></div>'+
 '<dl>'+hints.map(([key,txt],i)=>'<div><dt lang="fr">'+(phonemes[i]==='-'?fragment(key)+'<small lang="zh">不读</small>':'<button class="unitSound" data-slow="1" data-clip="'+id+'" aria-label="听 '+word+' 中的 '+key+'">'+fragment(key)+ipa(phonemes[i])+icon('speaker')+'</button>')+'</dt><dd>'+txt+'</dd></div>').join('')+'</dl></div>'
}
function letterButtons(){
 return abcKeys.map((x,i)=>'<button data-abc="'+i+'" lang="fr" aria-label="'+x+' /'+letterIPA[x]+'/"><span>'+x+'</span>'+ipa(letterIPA[x])+'</button>').join('')
}
let lesson=null,activePane='text'
const panes=[['text','课文'],['words','单词'],['sounds','新音标'],['grammar','语法']]
function gallery(){
 return '<h1 class="category">课程模块</h1><div class="gallery">'+courses.map(c=>
  '<a class="course" href="#'+c.id+'" aria-label="'+c.title+'">'+
  '<div class="cover"><span lang="fr" class="edition">'+c.publisher+'</span>'+
  '<div class="sample"><span lang="fr">'+c.cover+'</span>'+ipa(transcribe(c.coverSound))+'</div></div>'+
  '<div class="caption"><h2>'+c.title+'</h2></div></a>').join('')+'</div>'
}
function contents(c){
 return '<div class="shelf">'+c.sections.map((s,i)=>
 '<a href="#'+s.id+'" class="unit"><div class="paper"><span>第 '+ordinal(i)+' 节</span><strong lang="fr">'+s.turns[0][2]+'</strong>'+ipa(s.turns[0][3])+'</div><h2>'+s.title+'</h2></a>').join('')+
 (c.alphabet?'<button class="unit ref" data-open-abc aria-haspopup="dialog"><div class="paper"><span>发音表</span><strong lang="fr">Aa Bb</strong><div>'+ipa('a')+' '+ipa('be')+'</div></div><h2>法语字母</h2></button>':'')+'</div>'
}
function example(id,fr,phon,zh){
 return '<button class="exampleLine" data-clip="'+id+'"><span><strong lang="fr">'+fr+'</strong>'+ipa(phon)+'<span>'+zh+'</span></span>'+icon('speaker')+'</button>'
}
function dialogue(){
 return '<div class="scene">'+lesson.focus+'</div>'+
 '<button class="recording" data-clip="dialogue">'+icon('play')+'听完整对话</button>'+lines.map((p,i)=>
 '<article class="turn role'+p.role+'"><button class="sentence" data-line="'+i+'">'+
 '<span class="speaker" aria-hidden="true">'+p.role+'</span><span class="copy"><span class="person">'+lesson.voices[p.role]+'</span><strong lang="fr">'+p.fr+'</strong>'+ipa(p.ipa)+'<span class="translation">'+p.zh+'</span>'+
 '<span class="disc">'+icon('play')+'</span></span></button></article>').join('')+
 '<p class="small">教材问候语和采访原声按角色编排。想分句模仿，点下方「连续跟读」。</p>'
}
function vocabulary(){
 return '<div class="key"><span><b>ou</b> 合读</span><span><s>t</s> 不发音</span><em>点词慢听</em></div>'+
 '<p class="small">先把短句整块记住，再展开看每个字母。很短的词会读两次。点拆音旁的喇叭，听它在词里的读法。</p>'+
 lesson.lines.map((p,i)=>{
  const parts=p.parts?'<div class="parts">'+p.parts.map(([id,label])=>clipBtn(id,label,'part',label+ipa(transcribe(id)))).join('')+'</div>':''
  return '<div class="vocab">'+example(p.id,p.fr,sentenceSound(p),p.zh)+
  '<div class="quickWords">'+p.words.map(([id,w,m])=>'<button data-slow="1" data-clip="'+id+'">'+icon('speaker')+'<span lang="fr">'+w+'</span>'+ipa(transcribe(id))+'<span>'+m+'</span></button>').join('')+'</div>'+
  '<details '+(i===0?'open':'')+'><summary>逐字拆读</summary><div class="rhythm"><span lang="fr">'+p.beat+'</span>'+parts+'</div>'+
  '<p class="tip">'+p.tip+'</p>'+p.words.map(wordPanel).join('')+'</details></div>'
 }).join('')
}
function pronunciation(){
 return '<p class="scene">斜线里是读音，音标中的小圆点用来分音节。点每行听例词，先模仿，暂时不用背符号。</p>'+
 lesson.contrasts.map(([title,tip,items])=>'<section class="lessonBlock"><h2>'+title+'</h2><p>'+tip+'</p>'+
 items.map(([id,spelling,phon,word,note])=>'<button class="soundLine" data-slow="1" data-clip="'+id+'"><span class="pair">'+ipa(phon)+'<b lang="fr">'+spelling+'</b></span><span><strong lang="fr">'+word+'</strong> '+ipa(transcribe(id))+'<span class="soundTip">'+note+'</span></span>'+icon('speaker')+'</button>').join('')+'</section>').join('')
}
function grammar(){
 return lesson.grammar.map(([title,intro,items,end,recording])=>'<section class="lessonBlock"><h2>'+title+'</h2><p>'+intro+'</p>'+
 items.map(x=>example(...x)).join('')+'<p class="advice">'+end+'</p>'+
 (recording?'<button class="recording" data-clip="'+recording+'">'+icon('play')+'听采访原声</button>':'')+'</section>').join('')
}
function switchPane(pane){
 stop()
 activePane=pane;index=0
 $('notes').hidden=$('bar').hidden=pane!=='text'
 for(const b of $('panes').children)b.setAttribute('aria-pressed',b.dataset.pane===pane)
 $('lessons').innerHTML=({text:dialogue,words:vocabulary,sounds:pronunciation,grammar})[pane]()
 rows=[...$('lessons').querySelectorAll('.turn')]
 const next=panes[(panes.findIndex(p=>p[0]===pane)+1)%panes.length]
 $('related').innerHTML='<a href="#starter">小节目录</a><button data-next="'+next[0]+'">'+(next[0]==='text'?'回到课文':next[1])+'</button>'
 refresh();window.scrollTo(0,0)
}
$('panes').innerHTML=panes.map(([id,label])=>'<button data-pane="'+id+'">'+label+'</button>').join('')
$('panes').onclick=e=>{const b=e.target.closest('button');if(b)switchPane(b.dataset.pane)}
$('related').onclick=e=>{if(e.target.dataset.next)switchPane(e.target.dataset.next)}
$('notes').onclick=()=>{
 const hide=document.body.classList.toggle('noZh')
 $('notes').setAttribute('aria-pressed',hide)
 $('notes').textContent=hide?'显示中文':'隐藏中文'
 if(mode==='chain')showLine(index)
}
function render(){
 stop();if(abc.open)abc.close()
 const hash=location.hash.slice(1)
 const match=s=>s.id===hash||s.aliases?.includes(hash)
 const course=courses.find(c=>c.id===hash||c.sections.some(match))
 lesson=course?.sections.find(match)
 const path=$('path')
 path.hidden=!course
 path.innerHTML=course?'<a href="'+(lesson?'#'+course.id:'#')+'">'+(lesson?'小节目录':'全部模块')+'</a>'+
    '<h1>'+(lesson?ordinal(course.sections.indexOf(lesson))+'　'+lesson.title:course.title)+'</h1>':''
 $('library').hidden=!!lesson
 $('reader').hidden=$('bar').hidden=$('notes').hidden=$('panes').hidden=!lesson
 document.querySelector('.source').hidden=!course
 document.querySelector('.source').open=false
 document.body.classList.toggle('reading',!!lesson)
 document.title=(lesson?.title||course?.title||'法语')+' · 聴日和'
 $('library').innerHTML=lesson?'':course?contents(course):gallery()
 $('lessons').innerHTML=$('related').innerHTML=''
 rows=[];index=0
 lines=lesson?lesson.turns.map(([role,id,fr,ipa,zh])=>({role,id,fr,ipa,zh})):[]
 if(lesson)switchPane('text')
 else window.scrollTo(0,0)
}
$('library').onclick=e=>{if(e.target.closest('[data-open-abc]'))openLetters(letter)}

let index=0,cycle=false,speed=1,mode='',timer,watchdog,job=0,letter=0,letterAuto=false,selected=null
let lastFailure=null,stage=''
const abcKeys=Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ')
$('grid').innerHTML=letterButtons()
$('loop').innerHTML=icon('repeat')+'单句循环'
function refresh(){
 const streaming=mode==='chain'
 player.innerHTML=icon(streaming?'stop':'play')+(streaming?stage:cycle?'循环跟读':'连续跟读')
 $('loop').setAttribute('aria-pressed',cycle)
 $('allLetters').innerHTML=icon(letterAuto?'stop':'play')+(letterAuto?'停止连播':'从 A 听到 Z')
 for(const [i,r] of rows.entries()){
  const playing=(mode==='once'||streaming)&&index===i
  r.classList.toggle('current',index===i)
  r.classList.toggle('active',playing)
  const b=r.querySelector('.sentence')
  b.querySelector('.disc').innerHTML=icon(playing?'stop':'play')
  b.setAttribute('aria-label',(playing?'停止 ':'听原声 ')+lesson.voices[lines[i].role]+' '+lines[i].fr)
 }
}
function halt(){
 job++;clearTimeout(timer);clearTimeout(watchdog)
 voice.onended=voice.onplaying=voice.onerror=null;voice.pause()
}
function stop(){
 halt()
 if(selected){
  selected.classList.remove('sounding')
  if(selected.dataset.label)selected.innerHTML=icon('play')+selected.dataset.label
 }
 selected=null;mode='';letterAuto=false
 $('error').hidden=true
 refresh()
}
function playFile(file,rate,onEnd,word=false){
 halt()
 const ticket=job
 $('error').hidden=true
 const data=window.frVoice||{}
 const key=word&&data[file+'-pair']?file+'-pair':rate<1&&data[file+'-slow']?file+'-slow':file
 let attempt=0,done=false
 function finish(){
  if(ticket!==job||done)return
  done=true;clearTimeout(watchdog);onEnd(ticket)
 }
 function failed(){
  if(ticket!==job||done)return
  clearTimeout(watchdog)
  if(attempt===1){start(false);return}
  const target=selected,oldMode=mode,auto=letterAuto,n=index
  stop()
  lastFailure=()=>{
   if(oldMode==='abc')readLetter(letter,auto)
   else if(target)playPart(target)
   else say(n,oldMode==='chain',true)
  }
  const err=$('error')
  if(abc.open)abc.append(err);else document.body.append(err)
  err.hidden=false
 }
 function start(useBank){
  const part=++attempt
  const fail=()=>{if(part===attempt)failed()}
  voice.onended=voice.onplaying=voice.onerror=null
  voice.pause()
  voice.src=useBank&&data[key]?'data:audio/mpeg;base64,'+data[key]:'fr/'+file+'.mp3'
  const factor=useBank&&data[key]&&key!==file?1:rate
  voice.defaultPlaybackRate=factor;voice.playbackRate=factor;voice.preservesPitch=true
  voice.onended=finish
  voice.onerror=fail
  voice.onplaying=()=>{if(ticket===job)clearTimeout(watchdog)}
  watchdog=setTimeout(fail,4800)
  voice.play().catch(fail)
 }
 start(true)
}
$('retry').onclick=()=>lastFailure?.()
function topOffset(){return $('top').offsetHeight+10}
function showLine(n){
 const rect=rows[n].getBoundingClientRect()
 if(rect.top<topOffset()-4||rect.bottom>innerHeight-$('bar').offsetHeight-6)
  window.scrollBy(0,rect.top-topOffset())
}
function say(n,chain=false,scroll=false){
 stop();index=n
 mode=chain?'chain':'once'
 if(scroll)showLine(n)
 stage='听原声';refresh()
 playFile(lines[n].id,speed,ticket=>{
  if(!chain){stop();return}
  stage='轮到你读';refresh()
  timer=setTimeout(()=>{
   if(ticket!==job)return
   if(!cycle&&n===lines.length-1){index=0;stop();return}
   say(cycle?n:n+1,true,true)
  },(lines[n].fr.length>15?3950:2550)/speed)
 })
}
function playPart(b){
 const long=b.classList.contains('recording')
 if(long&&selected===b){stop();return}
 stop()
 if(long){b.dataset.label=b.textContent;b.innerHTML=icon('stop')+'停止播放'}
 selected=b;mode='part';b.classList.add('sounding')
 playFile(b.dataset.clip,b.dataset.slow==='1' ? .75 : speed,stop,b.dataset.slow==='1')
}
$('reader').addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.dataset.clip){playPart(b);return}
 if(b.dataset.line===undefined)return
 const n=Number(b.dataset.line)
 if(index===n&&(mode==='chain'||mode==='once')&&e.target.closest('.disc')){stop();return}
 say(n,mode==='chain'||cycle)
})
player.onclick=()=>{
 if(mode==='chain'){stop();return}
 if(index===lines.length-1&&rows[0].getBoundingClientRect().top>=topOffset()-20)index=0
 say(index,true,true)
}
$('speed').onclick=()=>{
 speed=speed===1 ? .75 : 1
 $('speed').textContent=speed+'×'
 $('speed').setAttribute('aria-label','切换语速，当前 '+speed+' 倍')
 if(mode==='chain'||mode==='once')say(index,mode==='chain')
 else if(selected?.classList.contains('recording')){const b=selected;stop();playPart(b)}
}
$('loop').onclick=()=>{
 cycle=!cycle
 if(mode==='chain')refresh()
 else if(cycle)say(index,true,true)
 else refresh()
}
let scheduled=false
window.addEventListener('scroll',()=>{
 if(scheduled)return
 scheduled=true
 requestAnimationFrame(()=>{
  scheduled=false
  if(!rows.length||mode||activePane!=='text')return
  const n=rows.findIndex(el=>el.getBoundingClientRect().bottom>topOffset()+40)
  if(n!==-1&&index!==n){index=n;refresh()}
 })
},{passive:true})
function note(i){
 letter=i
 for(const b of $('grid').children)b.setAttribute('aria-pressed',Number(b.dataset.abc)===i)
 const key=abcKeys[i]
 $('letterNote').innerHTML='<div class="letterName" lang="fr"><strong>'+key+' '+key.toLowerCase()+'</strong><span class="ipa" lang="fr-fonipa">/'+letterIPA[key]+'/</span></div><span>'+alphabetNotes[i]+'</span>'
}
function readLetter(i,all=false){
 stop();mode='abc';letterAuto=all;note(i);refresh()
 $('grid').children[i].scrollIntoView({block:'nearest'})
 playFile('abc-'+abcKeys[i].toLowerCase(),1,ticket=>{
  if(!all||i===25){stop();return}
  timer=setTimeout(()=>{if(job===ticket)readLetter(i+1,true)},650)
 })
}
function openLetters(n){
 stop();note(n);abc.showModal()
 $('grid').children[n].scrollIntoView({block:'nearest'})
}
$('alphabet').onclick=()=>openLetters(letter)
$('close').onclick=()=>abc.close()
abc.addEventListener('close',stop)
abc.addEventListener('click',e=>{
 const b=e.target.closest('button[data-abc]')
 if(b)readLetter(Number(b.dataset.abc))
 else if(e.target===abc){
  const r=abc.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)abc.close()
 }
})
$('allLetters').onclick=()=>{if(letterAuto)stop();else readLetter(0,true)}
window.addEventListener('pagehide',stop)
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
history.scrollRestoration='manual'
window.addEventListener('hashchange',render)
render()
