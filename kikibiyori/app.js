'use strict'
const $=id=>document.getElementById(id),home=$('directory'),reader=$('reader'),sheet=$('sheet'),sound=$('sound')
const escapeText=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const svg={
 spark:'<path d="m12 2 3.1 6.4 7.1 1-5.1 5 1.2 7.1-6.3-3.3-6.3 3.3 1.2-7.1-5.1-5 7.1-1z"/>',
 list:'<path d="M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1"/>',
 right:'<path d="m9 5 7 7-7 7"/>',back:'<path d="m15 5-7 7 7 7"/>',up:'<path d="m5 15 7-7 7 7"/>',
 book:'<path d="M5 21V4q0-1.5 1.5-1.5h11Q19 2.5 19 4v17l-7-4.7Z"/>',
 ear:'<path d="M3 15v-3a9 9 0 1 1 18 0v3M3 14a2 2 0 0 1 2-2h2v8H5a2 2 0 0 1-2-2zM21 14a2 2 0 0 0-2-2h-2v8h2a2 2 0 0 0 2-2z"/>',
 play:'<path fill="currentColor" d="M6 4Q6 2 8 3L21 11Q22.5 12 21 13L8 21Q6 22 6 20Z"/>',
 pause:'<path stroke-width="4.5" d="M7.5 5v14m9-14v14"/>',next:'<path d="M19 5v14"/><path fill="currentColor" d="m5 5 10 7-10 7z"/>',
 prev:'<path d="M5 5v14"/><path fill="currentColor" d="M19 5 9 12l10 7z"/>',
 loop:'<path d="M3 11V9a3 3 0 0 1 3-3h14m-4-4 4 4-4 4m5 3v2a3 3 0 0 1-3 3H4m4 4-4-4 4-4"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',check:'<path d="m4 12 5 5L20 6"/>',
}
const icon=n=>`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${svg[n]}</svg>`
function button(action,label,content,extra=''){return `<button type="button" data-do="${action}" aria-label="${label}" title="${label}" ${extra}>${svg[content]?icon(content):content}</button>`}
const clock=x=>Math.floor(x/60)+':'+String(Math.floor(x%60)).padStart(2,'0')
const state={history:{},books:[],words:[],custom:{},rate:1,kana:true,mark:true,size:20,bilingual:false}
try{Object.assign(state,JSON.parse(localStorage.getItem('kiki-jp')))}catch{}
function save(){try{localStorage.setItem('kiki-jp',JSON.stringify(state))}catch{}}
let toastTimer
function notice(t){$('toast').textContent=t;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').textContent='',2500)}
// Keep older beginner lessons reachable from saved links without including them in the daily selection.
const dailyLevel='N4–N5'
const library=[],previous=[]
for(const d of conversations)library.push({...d,level:dailyLevel,kind:'dialogue'})
for(const [id,title,zh,lv,url,duration,_,cues] of readings){
 const list=+lv<2?previous:library
 list.push({id,title,zh,level:[dailyLevel,dailyLevel,'N3','N2','N2','N1'][lv],kind:'book',url,duration,cues:timings[id],link:id===100113?'https://www.aozora.gr.jp/cards/000879/files/113_15225.html':'https://tadoku.org/japanese/book/'+id+'/'})
}
for(const [ep,title,zh,count] of broadcasts){
 const id=lessons.find(l=>!l.backup&&l.ep===ep)?.id??100+ep
 previous.push({id,title,zh,count,ep,kind:'nhk',level:dailyLevel,link:'https://www3.nhk.or.jp/nhkworld/lesson/zh/lessons/'+String(ep).padStart(2,'0')+'.html'})
}
const historyItems=[...library,...previous]
const archive=lessons.filter(l=>l.backup),byId=new Map([...historyItems,...archive].map(l=>[l.id,l]))
const allWords=Object.fromEntries(lessons.flatMap(l=>l.words.map(w=>[w[0],w])))
Object.assign(allWords,state.custom)
const levels=['N1','N2','N3',dailyLevel]
let activeLevel='N1',undoTimer
state.stars??={}
const stars=id=>state.stars[id]||0
function counter(l){
 const n=stars(l.id)
 return button('practice','练习次数加一，同级向后排',icon('spark')+(n?'<b>'+n+'</b>':''),'class="counter '+(n?'lit':'')+'" data-id="'+l.id+'"')
}
function entry(l){
 let h=state.history[l.id],meta=l.duration?clock(l.duration):l.count+' 句'
 return `<a class="entry" href="#lesson-${l.id}"><div><strong lang="ja">${escapeText(l.title)}</strong><small>${escapeText(l.zh)}</small></div><span class="meta">${icon(h?.done?'check':'ear')}${meta}</span></a>`
}
function levelRows(level){
 return library.filter(l=>l.level===level).sort((a,b)=>stars(a.id)-stars(b.id)).map(l=>'<div class="lesson">'+entry(l)+counter(l)+'</div>').join('')
}
function renderHome(){
 home.innerHTML=`<nav aria-label="语言和难度"><div class="languages" role="group" aria-label="切换语言"><a href="./" aria-current="page">日语</a><a href="fr.html" lang="zh-CN">法语</a></div><div class="jlpt">${levels.map(level=>button('level',level,level,'data-code="'+level+'"')).join('')}</div>${button('mine','我的学习','book')}</nav>`+
 levels.map(level=>`<section id="${level}"><h2>${level}${level===dailyLevel?'<span>日常长句对话</span>':''}<small>${library.filter(l=>l.level===level).length} ${level===dailyLevel?'组':'篇'}</small></h2><div id="list${level}">${levelRows(level)}</div></section>`).join('')+
 '<footer><button data-do="saved">我的收藏</button><button data-do="words">生词本</button><button data-do="archive">听力存档</button></footer>'
 syncLevels()
}
function syncLevels(){
 if(current||!$('N1'))return
 activeLevel=levels.filter(level=>$(level).getBoundingClientRect().top<=home.querySelector('nav').offsetHeight+6).pop()||'N1'
 for(const b of home.querySelectorAll('nav [data-code]'))b.setAttribute('aria-current',b.dataset.code===activeLevel?'true':'false')
}
window.addEventListener('scroll',syncLevels,{passive:true})
function practice(id,delta){
 const l=byId.get(id)
 if(!l)return
 state.stars[id]=Math.max(0,stars(id)+delta);save()
 if(current){const spot=reader.querySelector('.counter');if(spot)spot.outerHTML=counter(l)}
 else $('list'+l.level).innerHTML=levelRows(l.level)
 notice(l.level+' · 已练 '+stars(id)+' 次')
 if(delta>0){
  $('toast').innerHTML+=' <button data-do="undo" data-id="'+id+'">撤销</button>'
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').textContent='',4000)
 }
}
function mine(){
 panel('我的学习',button('saved','我的收藏','我的收藏','class="setting"')+button('words','生词本','生词本','class="setting"')+
 button('recent','最近练习','最近练习','class="setting"')+button('counts','练习次数','练习次数','class="setting"')+
 '<p class="hint">每点一次星星，练习次数加一。同级中，练得越多的课文越靠后。记录保存在当前浏览器。</p>')
}
function counts(){
 const practiced=historyItems.filter(l=>stars(l.id)).sort((a,b)=>stars(b.id)-stars(a.id))
 panel('练习次数',practiced.map(l=>`<div class="setting"><span lang="ja">${l.title}</span><div>${button('decrement','减一次','−','data-id="'+l.id+'"')}<b>${stars(l.id)}</b>${button('increment','加一次','＋','data-id="'+l.id+'"')}</div></div>`).join('')||'<p>每点一次课文旁的星星，就记一次练习。</p>')
}

function unpack(line){
 let text='',index=0,spans=[]
 for(const m of line.matchAll(/\[([^\]|]+)\|([^\]]+)\]/g)){
  text+=line.slice(index,m.index);spans.push([text.length,m[1].length,m[2]]);text+=m[1];index=m.index+m[0].length
 }
 return {text:text+line.slice(index),spans}
}
const cache=new Map()
async function getDialogue(l){
 if(cache.has(l.ep))return cache.get(l.ep)
 const res=await fetch(l.link,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(16000)})
 if(!res.ok)throw Error()
 const body=(await res.text()).split('<section id="skit">')[1].split('</section>')[0].replace(/<img[^>]*>/gi,'')
 const doc=new DOMParser().parseFromString(body,'text/html')
 const rows=[...doc.querySelectorAll('a[data-audio]')].map((el,i)=>{
  const [text,,zh]=[...el.querySelectorAll('p')].map(p=>p.textContent.trim()),clip=el.dataset.audio
  if(!text||!/^ls-\d+_sk-\d+$/.test(clip))throw Error()
  return {text,zh,clip,spans:rubyIndex[l.ep][i]||[]}
 })
 if(rows.length!==l.count)throw Error()
 cache.set(l.ep,rows);return rows
}
let current=null,rows=[],cards=[],idx=0,homeY=0,epoch=0,media=false,playing=false,loop=false
function annotate(row,points,used){
 const {text,spans}=row
 let ranges=[]
 for(const [word,ex,g,example] of points){
  if(used.has(word))continue
  let a=text.indexOf(word),b=a+word.length
  if(a<0||ranges.some(([x,y])=>a<y&&b>x))continue
  if(spans.some(([x,n])=>a>x&&a<x+n||b>x&&b<x+n))continue
  ranges.push([a,b,cards.length]);used.add(word)
  cards.push({word,ex,g,example,kana:read(a,b),row:rows.indexOf(row)})
 }
 function read(a,b){
  let pos=a,s=''
  for(const [x,n,y] of spans)if(x>=a&&x+n<=b){s+=text.slice(pos,x)+y;pos=x+n}
  return s+text.slice(pos,b)
 }
 function mark(a,b){
  let pos=a,s=''
  for(const [x,n,y] of spans)if(x>=a&&x+n<=b){
   s+=escapeText(text.slice(pos,x))+'<ruby>'+escapeText(text.slice(x,x+n))+'<rt>'+escapeText(y)+'</rt></ruby>';pos=x+n
  }
  return s+escapeText(text.slice(pos,b))
 }
 let html='',p=0
 for(const [a,b,c] of ranges.sort((x,y)=>x[0]-y[0])){
  html+=mark(p,a)+`<span role="button" tabindex="0" class="term ${['word','grammar','culture'][cards[c].g]}" data-do="term" data-i="${c}">${mark(a,b)}</span>`;p=b
 }
 row.pronounce=read(0,text.length)
 return html+mark(p,text.length)
}
function references(l){
 if(l.kind==='dialogue')return `<a target="_blank" rel="noreferrer" href="${l.link}">TUFS言語モジュール · 日本語会話 ${l.id-90000}</a><br>東京外国語大学21世紀COEプログラム<br>「言語運用を基盤とする言語情報学拠点」<br>日语原文与原声 © 東京外国語大学`
 if(l.kind==='nhk')return `<a target="_blank" rel="noreferrer" href="${l.link}">NHK WORLD-JAPAN · 简明日语 第 ${l.ep} 课</a>`
 if(l.id===100113)return '芥川龍之介 · <a href="https://www.aozora.gr.jp/cards/000879/files/113_15225.html" target="_blank" rel="noreferrer">青空文庫《沼地》</a><br>真人朗读 · ekzemplaro · <a href="https://librivox.org/multilingual-short-works-collection-009-by-various/" target="_blank" rel="noreferrer">LibriVox</a> · 公有领域'
 if(l.backup)return `<a href="${escapeText(l.link)}" target="_blank" rel="noreferrer">Nihongo Picnic</a> · 播客原声存档`
 return `<a href="${l.link}" target="_blank" rel="noreferrer">にほんごたどく · ${l.title}</a><br>${credits[l.id]}<br>原文及真人朗读 · <a href="https://creativecommons.org/licenses/by-nc-nd/4.0/" target="_blank" rel="noreferrer">CC BY-NC-ND 4.0</a>　本站另加学习标注`
}
function prefs(){
 reader.classList.toggle('noruby',!state.kana)
 reader.classList.toggle('nomark',!state.mark)
 reader.querySelectorAll('.term').forEach(t=>t.tabIndex=state.mark?0:-1)
 reader.classList.toggle('bilingual',state.bilingual)
 reader.style.setProperty('--size',state.size+'px')
}
function bookIcon(){
 const yes=state.books.includes(current.id)
 $('star').setAttribute('aria-pressed',yes);$('star').setAttribute('aria-label',yes?'取消收藏':'收藏课文')
}
async function openReader(l){
 stop();pendingSeek=null;current=l;home.hidden=true;reader.hidden=false;window.scrollTo(0,0)
 const ver=++epoch
 document.title=l.title+' · 聴日和'
 rows=[];cards=[];idx=0;loop=false;media=!!l.cues||!!l.backup
 reader.innerHTML=`<header><div>${button('back','返回目录','back')}<h1 lang="ja">${escapeText(l.title)}</h1><a class="toFrench" href="fr.html" aria-label="切换到法语">法语</a>${l.backup?'':counter(l)}${button('star','收藏课文','book','id="star"')}${button('prefs','阅读设置','<span>Aa</span>')}</div></header><article id="article"><div class="waiting">正在载入原文…</div></article>`
 bookIcon();prefs()
 try{
 const list=l.turns?l.turns.map(([ja,zh,speaker])=>({...unpack(ja),zh,speaker})):l.kind==='nhk'?await getDialogue(l):l.kind==='book'?pages[l.id].map(unpack):[{text:l.original||l.title,spans:[]}]
 if(ver!==epoch)return
 rows=list
 }catch{
 if(ver===epoch)$('article').innerHTML=`<div class="waiting">暂时连不上 NHK。<br><button data-do="retry">重新载入</button></div><aside>${references(l)}</aside>`
 return
 }
 const used=new Set(),points=l.points||(l.backup?[]:notes[l.kind==='nhk'?l.ep:l.id]||[])
 const rendered=rows.map((r,i)=>{
  const s=annotate(r,points,used),h=/^(第一夜|第三夜|マスク|玄関|化粧|北海道の天気|北海道の動物|クラーク博士|北海道弁|北海道の観光地|北海道の食べ物)$/.test(r.text)
  return `<div class="line${r.speaker?' turn':''}${h?' sub':''}" id="p${i}" data-line="${i}">${l.backup?'':button('jump','从第 '+(i+1)+' 段播放','<span>'+String(i+1).padStart(2,'0')+'</span>'+icon('play'),'class="pin" data-i="'+i+'"')}${r.speaker?'<div class="who">'+escapeText(r.speaker)+'</div>':''}<p lang="ja">${s.replaceAll('\n','<br>')}</p>${r.zh?'<div class="zh">'+escapeText(r.zh)+'</div>':''}</div>`
 }).join('')
 const keybar=['重点词','语法','文化'].map((t,i)=>cards.some(c=>c.g===i)?button('index',t,t,'class="'+['word','grammar','culture'][i]+'" data-i="'+i+'"'):'').join('')
 $('article').innerHTML=`${l.backup?'':'<div class="tools"><div class="legend">'+keybar+'</div>'+button('sections','段落定位',icon('list')+'<span id="pos">1 / '+rows.length+'</span>','class="sectionBtn"')+'</div>'}${rendered}<aside>${references(l)}</aside>${button('done','完成本篇',state.history[l.id]?.done?'已读完 · 返回目录':'读完本篇')}`
 prefs()
 reader.insertAdjacentHTML('beforeend',`<div class="player"><div class="dock"><div class="track"><span id="at"></span><input type="range" min="0" value="0" id="seek" aria-label="播放进度"><span id="total"></span></div><div class="controls">${button('rate','播放速度',state.rate+'×','id="rate"')}${button('prev',l.backup?'后退 10 秒':'上一段','prev')}${button('play','播放','play','id="play"')}${button('next',l.backup?'前进 10 秒':'下一段','next')}${button('loop',l.backup?'循环全文':'当前段落循环','loop','aria-pressed="false" id="loop"')}</div></div></div>`)
 const old=state.history[l.id]?.pos||0
 if(media){
  sound.preload='metadata';sound.src=l.url;sound.playbackRate=state.rate
  if(old>0||l.cues)seekTo(old||l.cues[0])
 }else idx=Math.max(0,Math.min(rows.length-1,Math.floor(old)))
 update()
 $('seek').oninput=e=>{if(media){seekTo(+e.target.value);update();remember()}else select(+e.target.value,playing);remember()}
}
function route(){
 if(sheet.open)sheet.close()
 const m=location.hash.match(/^#lesson-(\d+)$/),l=m&&byId.get(+m[1])
 if(l){if(!current)homeY=window.scrollY;openReader(l);return}
 const returningToList=!!current
 ++epoch;stop();current=null;reader.hidden=true;reader.innerHTML='';home.hidden=false;renderHome()
 document.title='聴日和 · 阿秋的日语课文';window.scrollTo(0,homeY);syncLevels()
 if(location.hash==='#daily'&&!returningToList){$(dailyLevel).scrollIntoView({block:'start'});syncLevels()}
 if(['#words','#saved','#archive'].includes(location.hash))collection(location.hash.slice(1))
}
function back(){
 if(history.state?.viaList)history.back()
 else{history.replaceState(null,'',location.pathname+location.search);route()}
}
history.scrollRestoration='manual'
window.addEventListener('popstate',route)
let seq=0,engine=null,watchdog,hlsInit,lastSaved=0,highlight=-1
function remember(done=false){
 if(!current||!rows.length)return
 const pos=media?(pendingSeek??sound.currentTime):idx
 state.history[current.id]={pos:done?0:pos,done,at:Date.now()};save()
}
let turnTimer
function quiet(){
 clearInterval(turnTimer)
 ++seq;clearTimeout(watchdog)
 sound.onended=sound.onerror=sound.onplaying=sound.onloadedmetadata=null
 sound.pause();engine?.destroy();engine=null;sound.removeAttribute('src')
 playing=false
}
function stop(){
 if(playing)remember()
 quiet();highlight=-1
}
function highlightLine(n,follow){
 if(highlight===n&&!follow)return
 $('p'+highlight)?.classList.remove('current')
 const item=$('p'+n);highlight=n
 if(!item)return
 item.classList.add('current')
 const box=item.getBoundingClientRect()
 if(follow&&(box.top<110||box.bottom>innerHeight-122))item.scrollIntoView({block:box.height>innerHeight-200?'start':'center',behavior:'smooth'})
}
function update(){
 if(!current||!$('play'))return
 const t=media?(pendingSeek??sound.currentTime??0):idx,end=media?(Number.isFinite(sound.duration)?sound.duration:current.duration):rows.length-1
 $('at').textContent=media?clock(t):t+1
 $('total').textContent=media?clock(end):rows.length+(current.kind==='nhk'?' 句':' 段')
 $('seek').max=end;$('seek').value=t
 $('seek').style.setProperty('--p',(100*t/(end||1))+'%')
 $('play').innerHTML=icon(playing?'pause':'play');$('play').setAttribute('aria-label',playing?'暂停':'播放')
 $('play').title=playing?'暂停':'播放'
 if(media&&current.cues?.length){
  const n=current.cues.filter(v=>v<=t+.001).length-1
  if(n!==highlight){idx=Math.max(n,0);highlightLine(n,playing)}
 }
 if($('pos'))$('pos').textContent=(idx+1)+' / '+rows.length
}
let pendingSeek=null
function seekTo(t){
 pendingSeek=t
 try{if(sound.readyState>=1){sound.currentTime=t;pendingSeek=null}}catch{}
}
function jump(n,start=true){
 n=Math.min(rows.length-1,Math.max(0,n))
 if(!media){select(n,start);return}
 if(!current.cues?.length)return
 idx=n;seekTo(current.cues[n]);highlightLine(n,true)
 if(start&&!playing)togglePlay()
 update();remember()
}
function sections(){
 panel('跳到段落',rows.map((r,i)=>`<button class="item jump ${i===idx?'selected':''}" data-do="jump" data-i="${i}"><i>${String(i+1).padStart(2,'0')}</i><span lang="ja">${escapeText(r.text.slice(0,28))}${r.text.length>28?'…':''}</span><time>${media?clock(current.cues[i]):icon('play')}</time></button>`).join(''))
 const selected=sheet.querySelector('.selected');if(selected)sheet.scrollTop=Math.max(0,selected.offsetTop-sheet.clientHeight/2)
}
function select(n,go){
 if(!rows.length)return
 quiet();idx=Math.min(rows.length-1,Math.max(0,n));highlightLine(idx,true);remember()
 if(go)playRow();else update()
}
function playRow(){
 const row=rows[idx],token=++seq
 playing=true;update();highlightLine(idx,true)
 function finish(){
  if(seq!==token)return
  clearTimeout(watchdog)
  if(loop||idx+1<rows.length){watchdog=setTimeout(()=>{if(token===seq)select(loop?idx:idx+1,true)},300)}
  else{quiet();remember(true);idx=0;highlightLine(-1);update()}
 }
 function failed(){if(seq!==token)return;quiet();update();notice('NHK 原声未连接，点本句可重试')}
 const url='https://vod-stream.nhk.jp/nhkworld/lesson/assets/data/hls/'+row.clip+'/index.m3u8'
 const start=()=>{if(seq===token){sound.playbackRate=state.rate;sound.play().catch(failed)}}
 sound.onended=finish;sound.onerror=failed;sound.onplaying=()=>clearTimeout(watchdog)
 watchdog=setTimeout(failed,16000)
 if(sound.canPlayType('application/vnd.apple.mpegurl')&&(!window.MediaSource||/iPhone|iPad|Macintosh/.test(navigator.userAgent))){sound.src=url;start();return}
 if(!hlsInit)hlsInit=new Promise((resolve,reject)=>{const js=document.createElement('script');js.src='vendor/hls.js';js.onload=resolve;js.onerror=reject;document.head.append(js)})
 hlsInit.then(()=>{
  if(seq!==token)return
  if(!Hls.isSupported()){if(sound.canPlayType('application/vnd.apple.mpegurl')){sound.src=url;start()}else failed();return}
  engine=new Hls({enableWorker:false})
  engine.on(Hls.Events.ERROR,(_,d)=>{if(d.fatal)failed()})
  engine.on(Hls.Events.MANIFEST_PARSED,start)
  engine.loadSource(url);engine.attachMedia(sound)
 }).catch(failed)
}
function togglePlay(){
 if(!media){if(playing){quiet();update()}else select(idx,true);return}
 if(playing){clearInterval(turnTimer);++seq;sound.pause();playing=false;remember();update();return}
 const token=++seq
 if(sound.error){const prev=pendingSeek??sound.currentTime;sound.src=current.url;seekTo(prev)}
 playing=true
 if(current.cues&&sound.currentTime===0&&pendingSeek==null)seekTo(current.cues[0])
 update()
 sound.onended=()=>{
  if(token!==seq)return
  clearInterval(turnTimer)
  playing=false
  if(!loop)remember(true)
  seekTo(current.cues?.[loop?idx:0]||0)
  update()
  if(loop)togglePlay()
 }
 const onError=()=>{
  if(token!==seq||!playing)return
  if(current.backup&&!sound.src.endsWith(current.backup)){sound.src=current.backup;sound.playbackRate=state.rate;sound.play().catch(onError);return}
  clearInterval(turnTimer);playing=false;update();notice('原声暂时无法连接，点播放重试')
 }
 if(current.turns){
  clearInterval(turnTimer)
  turnTimer=setInterval(()=>{if(token===seq&&playing&&loop&&!sound.seeking&&sound.currentTime>=current.ends[idx]-.018)seekTo(current.cues[idx])},28)
 }
 sound.onerror=onError;sound.playbackRate=state.rate;sound.play().catch(onError)
}
sound.addEventListener('timeupdate',()=>{
 if(!media||!current||!$('seek'))return
 if(playing&&current.id===100113&&sound.currentTime>=371.65&&!sound.seeking){sound.pause();sound.onended?.();return}
 if(playing&&loop&&current.cues&&!sound.seeking&&sound.currentTime>=(current.ends?.[idx]??current.cues[idx+1]??Infinity)-.025)seekTo(current.cues[idx])
 update()
 if(playing&&Date.now()-lastSaved>2500){lastSaved=Date.now();remember()}
})
sound.addEventListener('loadedmetadata',()=>{if(media){if(pendingSeek!==null)seekTo(pendingSeek);sound.playbackRate=state.rate;update()}})
window.addEventListener('pagehide',()=>{if(playing)remember()})

function panel(title,body){
 sheet.innerHTML=`<div><div class="panelhead"><h2 id="sheettitle">${escapeText(title)}</h2>${button('close','关闭','close')}</div>${body}</div>`
 if(!sheet.open)sheet.showModal()
 sheet.scrollTop=0
}
document.addEventListener('keydown',e=>{
 if(e.target.matches('.term')&&state.mark&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.target.click()}
})
function settings(){
 const toggle=(key,name)=>`<button class="setting" data-do="pref" data-key="${key}" aria-pressed="${!!state[key]}">${name}<i></i></button>`
 panel('阅读设置',`${toggle('kana','假名')}${toggle('mark','词汇、语法与文化')}${rows.some(r=>r.zh)?toggle('bilingual','中文对照'):''}<div class="setting">字号<div>${button('minus','缩小字号','−')}<span id="pt">${state.size}</span>${button('plus','放大字号','＋')}</div></div><div class="links">${button('saved','我的收藏','我的收藏')}${button('words','生词本','生词本')}</div>`)
}
let activeTerm
function detail(c){
 activeTerm=c
 const {word,ex,kana,g,example,row}=c
 const ref=lexicon[word]
 const context=Number.isInteger(row)?rows[row]?.text.split(/(?<=[。！？])/).find(t=>t.includes(word)):''
 const dict=ref?`<a target="_blank" rel="noreferrer" href="https://kotobank.jp/word/${encodeURIComponent(ref[1])}">${ref[0]}</a>`:''
 const search=g===1?'':`<a target="_blank" rel="noreferrer" href="https://kotobank.jp/search?q=${encodeURIComponent(word)}">查日语辞典</a>`
 panel(['重点词','重点语法','文化背景'][g||0],`<div class="meaning"><strong lang="ja">${escapeText(word)}</strong>${word!==kana?'<small lang="ja">'+escapeText(kana)+'</small>':''}<p>${escapeText(ex)}</p>${example||context?'<div class="example"><small>'+(example?'例句':'原句')+'</small><div lang="ja">'+escapeText(example||context)+'</div></div>':''}<div class="refs">${dict||search}${context?button('locate','回到原句','回到原句','data-i="'+row+'"'):''}</div>${button('collect','收藏笔记',state.words.includes(word)?'移出我的生词本':'加入我的生词本','class="collect"')}</div>`)
}
function terms(g){
 panel(['重点词','重点语法','文化背景'][g],cards.map((c,i)=>c.g===g?`<button class="item" data-do="term" data-i="${i}"><strong lang="ja">${escapeText(c.word)}</strong><span>${escapeText(c.ex)}</span></button>`:'').join(''))
}
function collection(key){
 if(key==='words'){
  panel('生词本',state.words.map((w,i)=>`<button class="item" data-do="review" data-i="${i}"><strong lang="ja">${escapeText(w)}</strong><span>${escapeText(allWords[w]?.[2]||'')}</span></button>`).join('')||'<p>轻点正文里的彩色标记，即可收藏词语和语法。</p>')
 }else{
  panel(key==='archive'?'听力存档':'我的收藏',(key==='archive'?archive:state.books.map(id=>byId.get(id)).filter(Boolean)).map(entry).join('')||'<p>轻点课文右上角的书签即可收藏。</p>')
 }
}
sheet.addEventListener('click',e=>{if(e.target===sheet)sheet.close()})
document.addEventListener('click',e=>{
 const a=e.target.closest('.entry')
 if(a&&!e.metaKey&&!e.ctrlKey){
  e.preventDefault();if(sheet.open)sheet.close()
  if(current)history.replaceState(history.state,'',a.hash);else history.pushState({viaList:true},'',a.hash)
  route();return
 }
 const b=e.target.closest('[data-do]')
 if(!b){
  const line=e.target.closest('.line')
  if(line&&!getSelection()?.toString()){
   const n=+line.dataset.line
   jump(n)
  }
  return
 }
 const {do:act,i,key,code}=b.dataset
 switch(act){
 case 'level':$(code).scrollIntoView({block:'start'});syncLevels();break
 case 'practice':case 'undo':practice(+b.dataset.id,act==='undo'?-1:1);break
 case 'increment':case 'decrement':practice(+b.dataset.id,act==='increment'?1:-1);counts();break
 case 'mine':mine();break
 case 'recent':panel('最近练习',historyItems.filter(l=>state.history[l.id]).sort((a,b)=>state.history[b.id].at-state.history[a.id].at).map(entry).join('')||'<p>播放后即可在这里找到最近的课文。</p>');break
 case 'counts':counts();break
 case 'sections':sections();break
 case 'jump':if(sheet.open)sheet.close();jump(+i);break
 case 'locate':sheet.close();$('p'+i).scrollIntoView({block:'center'});break
 case 'index':terms(+i);break
 case 'back':back();break
 case 'done':clearInterval(turnTimer);if(playing){sound.pause();playing=false}remember(true);back();break
 case 'retry':openReader(current);break
 case 'star':{
  const id=current.id
  if(state.books.includes(id))state.books=state.books.filter(x=>x!==id);else state.books.unshift(id)
  bookIcon();save();notice(state.books.includes(id)?'已收藏课文':'已取消收藏');break}
 case 'prefs':settings();break
 case 'pref':state[key]=!state[key];save();prefs();b.setAttribute('aria-pressed',state[key]);break
 case 'minus':case 'plus':state.size=Math.max(16,Math.min(30,state.size+(act==='minus'?-1:1)));$('pt').textContent=state.size;prefs();save();break
 case 'close':sheet.close();break
 case 'terms':case 'grammar':terms(act==='grammar'?1:0);break
 case 'term':detail(cards[i]);break
 case 'collect':{
  const {word,kana,ex,g,example}=activeTerm
  if(state.words.includes(word)){state.words=state.words.filter(w=>w!==word);delete state.custom[word];notice('已移出')}
  else{state.words.unshift(word);allWords[word]=state.custom[word]=[word,kana,ex,g,example];notice('已加入生词本')}
  save();sheet.close();break}
 case 'review':{const word=state.words[i],[,kana,ex,g,example]=allWords[word]||[word,word,'',0];detail({word,kana,ex,g,example});break}
 case 'words':case 'saved':case 'archive':collection(act);break
 case 'play':togglePlay();break
 case 'next':case 'prev':{
  const d=act==='next'?1:-1
  if(current.backup){sound.currentTime=Math.max(0,Math.min(sound.currentTime+d*10,sound.duration||current.duration));update();remember();notice(d>0?'前进 10 秒':'后退 10 秒')}
  else jump(idx+d,playing)
  break}
 case 'loop':loop=!loop;b.setAttribute('aria-pressed',loop);notice(loop?(current.backup?'循环全文':current.turns?'循环当前发言':'当前段落循环'):'已关闭循环');break
 case 'rate':panel('播放速度',[0.6,0.75,0.85,1,1.15,1.25,1.5].map(v=>`<button class="setting" data-do="speed" data-i="${v}">${v}× ${v===state.rate?icon('check'):''}</button>`).join(''));break
 case 'speed':state.rate=+i;sound.playbackRate=state.rate;$('rate').textContent=i+'×';save();sheet.close();break
 }
})
route()
