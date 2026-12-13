(()=>{
 const form=document.querySelector('form'),input=document.querySelector('input'),msg=document.querySelector('#msg')
 let busy=false
 function message(t,problem=false){msg.textContent=t;msg.classList.toggle('error',problem)}
 async function enter(raw){
  if(busy)return
  const code=raw.trim().split('#').pop()
  const invalid='試玩碼不正確，請重新複製完整的邀請連結。'
  if(!/^[A-Za-z0-9_-]{43}$/.test(code)){message(invalid,true);return}
  if(!window.crypto?.subtle||!window.DecompressionStream){message('請用新版 Chrome、Edge 或 Safari 開啟完整連結。',true);return}
  busy=true;form.hidden=true;input.value=''
  message('正在載入小鎮…')
  let error='連線中斷，請重新整理或再開一次完整連結。'
  try{
   const keyBytes=Uint8Array.from(atob(code.replaceAll('-','+').replaceAll('_','/')+'='),c=>c.charCodeAt(0))
   const key=await crypto.subtle.importKey('raw',keyBytes,'AES-GCM',false,['decrypt'])
   async function unpack(name){
    const response=await fetch(name+'.bin'+(name==='town-voice'?'?v=3':''),{credentials:'omit',referrerPolicy:'no-referrer'})
    if(!response.ok)throw Error()
    const bytes=new Uint8Array(await response.arrayBuffer())
    if(bytes.length<28)throw Error()
    if(name==='town-voice')error=invalid
    const additionalData=new TextEncoder().encode(name)
    return crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12),additionalData},key,bytes.subarray(12))
   }
   const compressed=await unpack('town-voice')
   error='載入失敗，請用新版瀏覽器重新開啟。'
   const stream=new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'))
   const game=await new Response(stream).text()
   document.open()
   window.loadTrialVoice=async id=>{
    if(!/^[a-f0-9]{16}$/.test(id))throw Error()
    return new Uint8Array(await unpack('voice/'+id))
   }
   document.write(game)
   document.close()
  }catch{
   busy=false;form.hidden=false;message(error,true)
  }
 }
 form.addEventListener('submit',e=>{e.preventDefault();enter(input.value)})
 function openInvite(){if(location.hash.length>1)enter(location.hash)}
 window.addEventListener('hashchange',openInvite)
 openInvite()
})()
