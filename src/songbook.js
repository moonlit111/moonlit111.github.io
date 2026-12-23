const $=id=>document.getElementById(id)
const version=new URL(import.meta.url).search
const folder=new URL('../assets/midi/',import.meta.url)
const normalize=s=>s.normalize('NFKC').toLowerCase().trim()
export const stamp=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')

let catalog
export function loadSongs(){
  catalog??=fetch(new URL('catalog.json'+version,folder)).then(async response=>{
    if(!response.ok)throw new Error('曲库加载失败')
    return Object.entries(await response.json()).flatMap(([album,tracks])=>
      tracks.map(track=>({...track,album})))
  }).catch(error=>{catalog=null;throw error})
  return catalog
}

export async function fetchScore({album,number,title}){
  const file=encodeURIComponent(number+' '+title+'.mid')
  const response=await fetch(new URL(encodeURIComponent(album)+'/'+file+version,folder))
  if(!response.ok)throw new Error('乐曲加载失败，请重新选曲')
  return response.arrayBuffer()
}

// In shuffle mode, play each item once per pass and let Previous retrace it.
export function adjacent({track,tracks,history=[]},direction,mode,random=Math.random){
  if(mode==='shuffle'){
    if(direction<0 && history.length)return {tracks,track:history.at(-1),history:history.slice(0,-1)}
    if(direction>0){
      const played=history.length>=tracks.length-1?[track]:[...history,track]
      const choices=tracks.filter(t=>!played.includes(t))
      return {tracks,track:choices[Math.floor(random()*choices.length)]??track,history:played}
    }
  }
  const index=(tracks.indexOf(track)+direction+tracks.length)%tracks.length
  return {tracks,track:tracks[index]}
}

// Keep the results of the last selection as the queue. Browsing or cancelling
// another search should not change the order of the current performance.
export function songbook(current,select){
  const dialog=$('songbook'),list=$('song-list'),search=$('song-search'),album=$('song-album')
  let songs,loading=false
  function render(){
    if(!songs)return
    const query=normalize(search.value)
    const tracks=songs.filter(t=>{
      if(album.value && t.album!==album.value)return false
      const escape=t.title.startsWith('グランドエスケープ')||t.recording==='grand-escape'
      const aliases=escape?' Grand Escape GrandEscape グランドエスケープ 逃离地面 天气之子'+(t.recording?' 桐朋祭':''):''
      return normalize(t.title+' '+t.album+aliases).includes(query)
    })
    $('book-count').textContent=tracks.length+' 首'
    list.replaceChildren()
    if(!tracks.length)list.textContent='没有找到匹配的曲目'
    let group
    for(const track of tracks){
      if(track.album!==group){
        const heading=document.createElement('h3')
        heading.textContent=group=track.album
        list.append(heading)
      }
      const row=document.createElement('button')
      if(current()===track)row.setAttribute('aria-current','true')
      const num=document.createElement('small'),duration=document.createElement('small')
      num.textContent=track.number
      duration.textContent=stamp(track.duration)
      row.append(num,track.title,duration)
      row.onclick=()=>{
        dialog.close()
        select({track,tracks})
      }
      const item=document.createElement('div')
      item.className='song-entry'
      const review=document.createElement('details'),label=document.createElement('summary')
      const text=document.createElement('p')
      label.textContent='赏析'
      label.setAttribute('aria-label',track.title+' 赏析')
      text.textContent=track.review
      review.append(label,text)
      item.append(row,review)
      list.append(item)
    }
    list.scrollTop=0
  }
  $('open-scores').onclick=async()=>{
    dialog.showModal()
    if(loading)return
    if(!songs){
      loading=true
      list.textContent='正在读取曲库…'
      try{
        songs=await loadSongs()
        for(const name of new Set(songs.map(t=>t.album))){
          const label=name.startsWith('天気の子 ')?'天气之子 · '+name:name
          album.add(new Option(label,name))
        }
      }catch{
        list.textContent='曲库加载失败，请关闭后重试'
        return
      }finally{loading=false}
    }
    render()
    list.querySelector('[aria-current]')?.scrollIntoView({block:'center'})
  }
  search.oninput=album.onchange=render
  $('book-close').onclick=()=>dialog.close()
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
  dialog.onkeydown=e=>{
    e.stopPropagation()
    if(e.key==='Escape'){
      e.preventDefault()
      dialog.close()
    }
  }
  window.addEventListener('hashchange',()=>dialog.close())
}
