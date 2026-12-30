import {$,esc,btn,brand,icon,avatar,palette,input,passwords,current,date,notify,auth} from './ui.js'
import {api,cached,remember} from './storage.js'
const root=$('#root'), modal=$('#modal'), box=document.body.appendChild(document.createElement('dialog'))
let state, filter='mine', selected=new Set(), search='', list=false, offline=false
let editor, dirty=false, timer, pending, socket, conflict=false
const note=id=>state.notes.find(n=>n.id===id)
const run=fn=>Promise.resolve().then(fn).catch(e=>notify(e.message))
const attr=v=>v?'selected':''
const roleText=r=>r==='read'?'Chỉ xem':'Được sửa'
const roles=r=>`<select aria-label="Quyền" name="role"><option value="read">Chỉ xem</option><option value="edit" ${attr(r==='edit')}>Được sửa</option></select>`
const op=(a,t,id='',cls='')=>`<button type="button" class="${cls}" data-do="${a}" data-id="${id}">${t}</button>`
function pop(title,body,form='',submit='Xác nhận'){
 delete box.dataset.sources
 box.innerHTML=`<div class="row"><h2>${title}</h2>${btn('back','x','Đóng')}</div>`+
 (form?`<form data-form="${form}">${body}<button class="primary">${submit}</button></form>`:body)
 if(!box.open)box.showModal()
}
function reset(){
 box.close();modal.close(); editor=null;dirty=false;conflict=false;clearTimeout(timer)
 selected.clear();search='';filter='mine';document.documentElement.dataset.theme='light'
}
function route(){
 const mode=location.hash.slice(1).split('=')[0]
 auth(['register','forgot','reset'].includes(mode)?mode:'login')
}
window.onhashchange=()=>{if(location.hash.startsWith('#activate='))location.reload();else if(!state?.user)route()}
function connect(){
 if(socket && socket.readyState<2)return
 socket=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/live')
 socket.onmessage=()=>run(refresh)
 socket.onopen=()=>run(refresh)
 socket.onclose=()=>setTimeout(()=>{if(state?.user && navigator.onLine)connect()},3000)
}
// A mutation must see its refreshed state even when a socket event arrives concurrently.
let refreshQueue=Promise.resolve()
function refresh(){
 const result=refreshQueue.then(readState)
 refreshQueue=result.catch(()=>{})
 return result
}
async function readState(){
 let next,local=false
 try{next=await api()}catch(e){
  if(e.status)throw e
  next=await cached();local=true
 }
 if(local&&(dirty||pending))return
 if(!local)await remember(next).catch(()=>notify('Không thể lưu bản đọc ngoại tuyến.'))
 const prev=state?.user?.id,wasOffline=offline
 if(box.dataset.sources && box.open){
  const available=new Set(next?.notes?.filter(n=>!n.locked).map(n=>n.id))
  if(JSON.parse(box.dataset.sources).some(id=>!available.has(id)))box.close()
 }
 if(prev && prev!==next?.user?.id)reset()
 state=next;offline=local
 if(!state?.user){
  socket?.close()
  if(!root.querySelector('.entry')||prev)route()
  return
 }
 if(!offline)connect()
 if(wasOffline!==offline){box.close();if(editor&&!dirty){modal.close();editor=null}}
 const focus=document.activeElement=== $('#search')
 const cursor=focus?$('#search').selectionStart:0
 home()
 if(focus){$('#search').focus();$('#search').setSelectionRange(cursor,cursor)}
 if(editor?.id && !pending){
  const n=note(editor.id)
  if(!n||n.locked||n.role!==editor.role){
   editor=null;modal.close();box.close();dirty=false;notify('Quyền truy cập đã thay đổi.')
  }else{
   if(n.version!==editor.version && !dirty){
    const pos=$('#body').selectionStart
    $('#body').value=n.body;$('#title').value=n.title
    modal.querySelector('[value="'+n.color+'"]').checked=true
    $('#body').setSelectionRange(pos,pos)
    editor=n;status('Đã đồng bộ')
   }
   if(!dirty)editor=n
   extras(n)
  }
 }
}
function home(){
 const {user:u,labels,notes}=state
 document.documentElement.dataset.theme=u.theme
 root.style.setProperty('--size',u.size+'px')
 const shared=notes.filter(n=>n.role!=='owner').length
 const nav=(id,k,t,count)=>`<button data-do="${id}" class="${filter===id?'active':''}">${icon(k)}${t}<small>${count}</small></button>`
 root.innerHTML=`<div class="workspace"><aside><div class="row">${brand}${btn('menu','x','Đóng menu','','mobile')}</div>
 ${offline?'':btn('new','plus','Tạo ghi chú','','primary text')}
 ${nav('mine','paper','Ghi chú của tôi',notes.length-shared)}${nav('shared','share','Được chia sẻ',shared)}
 <div class="row caption">NHÃN ${offline?'':btn('addLabel','plus','Thêm nhãn')}</div>
 <div class="tags">${labels.map(l=>`<div class="row">${op('filter',icon('tag')+esc(l.name),l.id,selected.has(l.id)?'active':'')}${offline?'':btn('editLabel','edit','Sửa nhãn',l.id)}</div>`).join('')||'<p>Chưa có nhãn</p>'}</div>
 <footer>${op('profile',avatar(u)+'<span>'+esc(u.name)+'<small>'+esc(u.email)+'</small></span>')}${btn('logout','out','Đăng xuất')}</footer></aside>
 <section class="desk"><header class="row">${btn('menu','menu','Menu','','mobile')}
 <label class="search">${icon('search')}<input id="search" type="search" aria-label="Tìm ghi chú" placeholder="Tìm trong ghi chú…" value="${esc(search)}"></label>
 ${offline?'':btn('ask','ai','Hỏi AI','','text ai')}</header>
 ${offline?'<p class="banner">Ngoại tuyến · Chỉ xem bản lưu trên thiết bị</p>':u.verified?'':`<div class="banner">Email chưa xác minh. Hãy kiểm tra hộp thư để kích hoạt. ${op('resend','Gửi lại')}</div>`}
 ${shared&&filter==='mine'&&sessionStorage.getItem('seen-'+u.id)!==String(shared)?'<div class="banner">'+op('shared','Có '+shared+' ghi chú được chia sẻ với bạn →')+'</div>':''}
 <div class="row heading"><h1>${filter==='mine'?'Ghi chú của tôi':'Được chia sẻ'}</h1>
 <div class="row switch">${btn('grid','grid','Lưới','',list?'':'active')}${btn('list','list','Danh sách','',list?'active':'')}</div></div>
 <div id="cards"></div>${offline?'':btn('new','plus','Tạo ghi chú','','mobile floating primary')}</section></div>`
 $('#search').oninput=e=>{search=e.target.value;cards()}
 cards()
}
function cards(){
 const rows=state.notes.filter(n=>(n.role==='owner')===(filter==='mine') &&
 (!selected.size||n.tags.some(t=>selected.has(t))) &&
 (n.title+' '+n.body).toLocaleLowerCase().includes(search.toLocaleLowerCase().trim()))
 $('#cards').innerHTML=rows.length?`<div class="cards ${list?'list':''}">${rows.map(n=>{
 const labels=state.labels.filter(l=>n.tags.includes(l.id))
 const img=n.files.find(f=>/^image\/(jpeg|png|gif|webp)$/.test(f.mime))
 return `<article class="${n.color}">
 <button class="card" data-do="open" data-id="${n.id}">
 ${img?'<img loading="lazy" alt="" src="'+fileUrl(n.id,img.id)+'">':''}
 <strong>${esc(n.title)}</strong><span class="preview">${esc(n.body)}</span>
 ${n.since?'<small>'+esc(n.author)+' · '+roleText(n.role)+' · '+date(n.since)+'</small>':''}
 <span class="row wrap">${labels.map(l=>'<small class="chip">'+esc(l.name)+'</small>').join('')}</span>
 <span class="row meta">${date(n.updated)} ${n.shared?icon('share'):''}${n.protected?icon('lock'):''}${n.files.length?icon('clip'):''}</span></button>
 ${n.role==='owner'&&!offline?btn('pin','pin',n.pin?'Bỏ ghim':'Ghim',n.id,'pin '+(n.pin?'pinned':'')):n.pin?icon('pin'):''}</article>`
 }).join('')}</div>`:`<div class="empty"><i>${icon(search?'search':'paper')}</i><h2>${search||selected.size?'Không tìm thấy ghi chú':filter==='mine'?'Bắt đầu với một ý tưởng':'Chưa có ghi chú được chia sẻ'}</h2>
 ${filter==='mine'&&!offline&&!search&&!selected.size?'<p>Ghi lại điều bạn muốn nhớ. Nếp sẽ tự động lưu.</p>'+btn('new','plus','Tạo ghi chú đầu tiên','','primary text'):''}</div>`
}
const fileUrl=(id,file)=>'/api.php?action=file&id='+id+'&file='+file
function status(t){if($('#status'))$('#status').textContent=t}
function openNote(n){
 if(n?.locked)return pop('Mở khóa ghi chú',current+'<input type="hidden" name="id" value="'+n.id+'">','unlock','Mở khóa')
 editor=n||{id:0,title:'',body:'',color:state.user.color,role:'owner',files:[],tags:[]}
 dirty=conflict=false
 const read=offline||editor.role==='read'
 modal.innerHTML=`<div class="row"><small role="status" id="status">${read?'Chỉ xem':'Tự động lưu'}</small>${btn('close','x','Đóng')}</div>
 <input id="title" aria-label="Tiêu đề" maxlength="200" placeholder="Tiêu đề" value="${esc(editor.title)}" ${read?'readonly':''}>
 <textarea id="body" aria-label="Nội dung" maxlength="50000" placeholder="Viết ghi chú…" ${read?'readonly':''}>${esc(editor.body)}</textarea>
 ${read?'':palette(editor.color)}<div id="extras"></div>`
 extras(editor)
 modal.showModal()
}
function extras(n){
 const own=n.role==='owner', edit=n.role!=='read'
 $('#extras').innerHTML=offline?'':`<div class="row wrap">${n.files.map(f=>{
 const url=fileUrl(n.id,f.id)
 return `<div class="attachment">${f.mime.startsWith('video/')?'<video controls src="'+url+'"></video>':''}<a href="${url}" target="_blank" rel="noopener">${esc(f.name)}</a>${edit?btn('removeFile','x','Gỡ tệp',f.id):''}</div>`
 }).join('')}</div><div class="row wrap tools">
 ${edit?'<label class="upload">'+icon('clip')+' Tệp<input type="file" id="upload" multiple></label>':''}
 ${n.id?btn('summary','ai','Tóm tắt','','text')+(own?btn('pin','pin',n.pin?'Bỏ ghim':'Ghim',n.id,n.pin?'pinned':'')+btn('tags','tag','Nhãn')+btn('lock','lock','Mật khẩu')+btn('share','share','Chia sẻ')+btn('delete','trash','Xóa'):''):''}</div>`
}
modal.oninput=e=>{
 if(e.target.id==='upload')return
 dirty=true;status('Đang chỉnh sửa…');clearTimeout(timer)
 timer=setTimeout(()=>run(save),500)
}
async function save(){
 clearTimeout(timer)
 if(pending){await pending;return save()}
 if(!editor||!dirty)return
 if(conflict)throw Error('Chọn phiên bản cần giữ trước khi tiếp tục.')
 const title=$('#title').value,body=$('#body').value
 if(!title.trim()||!body.trim()){status('Cần cả tiêu đề và nội dung');return}
 const n=editor, color=modal.querySelector(':checked').value
 dirty=false;status('Đang lưu…')
 pending=api('save',{title,body,color,id:n.id,version:n.version||0}).then(result=>{
  Object.assign(n,result,{title,body,color})
  if(editor===n){status('Đã lưu');extras(n)}
 }).catch(async e=>{
  dirty=true;status('Chưa lưu')
  if(e.status===409){
   conflict=true
   await refresh()
   const latest=note(n.id)
   if(latest)pop('Có thay đổi đồng thời','<p>Bản trên máy chủ</p><strong>'+esc(latest.title)+'</strong><pre>'+esc(latest.body)+'</pre>'+op('latest','Dùng bản máy chủ')+op('overwrite','Giữ bản đang nhập'))
  }
  throw e
 }).finally(()=>pending=null)
 await pending
 await refresh()
}
async function closeEditor(){
 if(conflict){conflict=false;await save();return}
 await save()
 if(dirty&&!confirm('Ghi chú chưa đủ tiêu đề và nội dung. Bỏ thay đổi?'))return
 const n=editor
 editor=null;dirty=false;modal.close()
 if(n?.protected){await api('close',{id:n.id});await refresh()}
}
modal.oncancel=e=>{e.preventDefault();run(closeEditor)}
modal.onchange=e=>run(async()=>{
 if(e.target.id!=='upload')return
 const files=[...e.target.files]
 await save()
 if(!editor.id||dirty)throw Error('Nhập tiêu đề và nội dung trước khi đính kèm.')
 for(const file of files){
  const data=new FormData();data.append('file',file);data.append('id',editor.id)
  await api('upload',data);await refresh()
 }
})

function sharing(){
 pop('Chia sẻ ghi chú',input('email','Email, cách nhau bằng dấu phẩy')+roles()+
 editor.shares.map(s=>`<div class="row wrap">${esc(s.email)}
 ${op('permission',s.role==='read'?'Cho sửa':'Chỉ xem',esc(s.email))}
 ${op('revoke','Thu hồi',esc(s.email))}</div>`).join(''),'share','Chia sẻ')
}
function tags(){
 pop('Nhãn của ghi chú',state.labels.map(l=>op('tag',esc(l.name),l.id,editor.tags.includes(l.id)?'active':'')).join('')+op('addLabel','+ Tạo nhãn'))
}
async function ask(id,question=''){
 const owner=state.user.id
 pop('Nếp AI','<p>Đang xử lý trên máy…</p>')
 try{
  const r=await api('ai',{id,question})
  if(!box.open||state.user?.id!==owner||r.sources.some(k=>!note(k)||note(k).locked))return
  pop(id?'Tóm tắt':'Câu trả lời','<pre>'+esc(r.answer)+'</pre>'+(id?op('summary','Tóm tắt lại'):
   '<h3>Ghi chú tham khảo</h3>'+r.sources.map(k=>op('source',esc(note(k)?.title),k)).join('')))
  box.dataset.sources=JSON.stringify(r.sources)
 }catch(e){box.close();throw e}
}
document.addEventListener('click',event=>run(async()=>{
 const b=event.target.closest('[data-do]')
 if(!b)return
 const a=b.dataset.do, id=Number(b.dataset.id), u=state.user
 if(a==='menu')return $('aside').classList.toggle('visible')
 if(a==='open')return openNote(note(id))
 if(a==='close')return closeEditor()
 if(a==='back'){box.close();return}
 if(a==='source'){box.close();return openNote(note(id))}
 if(a==='list'||a==='grid'){list=a==='list';return home()}
 if(a==='mine'||a==='shared'){
  if(a==='shared')sessionStorage.setItem('seen-'+u.id,String(state.notes.filter(n=>n.role!=='owner').length))
  filter=a;search='';selected.clear();return home()
 }
 if(a==='filter'){
  filter='mine';selected.has(id)?selected.delete(id):selected.add(id);return home()
 }
 if(offline)throw Error('Cần kết nối mạng để tiếp tục.')
 if(a==='new'){$('aside').classList.remove('visible');return openNote()}
 if(a==='latest'||a==='overwrite'){
  const n=note(editor.id);conflict=false;box.close()
  if(a==='latest')return openNote(n)
  editor.version=n.version;return save()
 }
 if(a==='logout'){
  await api('logout');await remember(null);reset();location.hash='login';return refresh()
 }
 if(a==='resend'){await api(a);notify('Đã gửi lại thư kích hoạt.');return}
 if(a==='profile')return pop('Tài khoản',avatar(u)+'<p>'+esc(u.email)+'</p>'+
  input('name','Tên hiển thị','text','value="'+esc(u.name)+'"')+
  '<label>Ảnh đại diện<input type="file" name="file" accept="image/png,image/jpeg,image/webp"></label>'+
  '<label>Giao diện<select name="theme"><option value="light">Sáng</option><option value="dark" '+attr(u.theme==='dark')+'>Tối</option></select></label>'+
  '<label>Cỡ chữ<select name="size">'+[15,17,20].map(s=>'<option '+attr(s===u.size)+'>'+s+'</option>').join('')+'</select></label>Màu mặc định'+palette(u.color)+op('password','Đổi mật khẩu'),'profile','Lưu cài đặt')
 if(a==='password')return pop('Đổi mật khẩu',current+passwords,'password')
 if(a==='addLabel'||a==='editLabel')return pop(id?'Sửa nhãn':'Tạo nhãn',
  input('name','Tên nhãn','text','maxlength="50" value="'+esc(state.labels.find(l=>l.id===id)?.name)+'"')+
  '<input type="hidden" name="id" value="'+id+'">'+(id?op('dropLabel','Xóa nhãn',id):''),'label')
 if(a==='dropLabel'){
  if(!confirm('Xóa nhãn này? Ghi chú sẽ được giữ lại.'))return
  await api(a,{id});selected.delete(id);box.close();return refresh()
 }
 if(a==='pin'){
  if(note(id).locked)return openNote(note(id))
  await api(a,{id});return refresh()
 }
 if(a==='ask')return pop('Hỏi về ghi chú',input('question','Bạn muốn tìm hiểu điều gì?'),'ask','Hỏi AI')
 await save()
 if(!editor)return
 const key=editor.id
 switch(a){
  case 'summary':return ask(key)
  case 'tags':return tags()
  case 'tag':await api('tag',{id:key,label:id});await refresh();return tags()
  case 'removeFile':await api(a,{id:key,file:id});return refresh()
  case 'share':return sharing()
  case 'permission':case 'revoke':{
   const email=b.dataset.id
   const old=editor.shares.find(s=>s.email===email)
   await api('share',{id:key,email,role:a==='revoke'?'remove':old.role==='read'?'edit':'read'})
   await refresh();return sharing()
  }
  case 'lock':return pop('Mật khẩu ghi chú',(editor.protected?current+op('disable','Tắt bảo vệ'):'')+passwords,'lock')
  case 'disable':await api(a,{id:key,current:box.querySelector('[name=current]').value});box.close();return refresh()
  case 'delete':
   if(!confirm('Xóa vĩnh viễn ghi chú này cùng tệp đính kèm?'))return
   await api(a,{id:key,confirmed:'yes'});editor=null;dirty=false;modal.close();return refresh()
 }
}))
document.addEventListener('submit',e=>{
 e.preventDefault()
 const form=e.target,button=e.submitter
 if(button)button.disabled=true
 run(async()=>{
  const action=form.dataset.form,data=new FormData(form)
  if(action==='ask')return ask(0,data.get('question'))
  if(action==='reset')data.set('token',location.hash.split('=')[1])
  if(['share','lock'].includes(action))data.set('id',editor.id)
  await api(action,data)
  box.close()
  if(action==='forgot'||action==='reset'){
   notify(action==='forgot'?'Nếu email đã đăng ký, bạn sẽ nhận được thư.':'Đã đặt lại mật khẩu. Hãy đăng nhập.')
   location.hash='login'
  }
  if(action==='register'||action==='login')history.replaceState(null,'','/')
  if(action==='lock'){editor=null;modal.close()}
  await refresh()
  if(action==='unlock')openNote(note(+data.get('id')))
  if(action==='share')sharing()
  if(action==='label'&&editor)tags()
 }).finally(()=>{if(button)button.disabled=false})
})
window.onbeforeunload=e=>{if(dirty||pending){e.preventDefault();e.returnValue=''}}
window.ononline=()=>run(async()=>{await refresh();if(dirty&&!conflict)await save()})
window.onoffline=()=>{if(dirty||pending)notify('Mất mạng. Giữ cửa sổ này để lưu lại khi có mạng.');else run(refresh)}
window.onfocus=()=>{if(state?.user&&navigator.onLine)run(refresh)}
run(async()=>{
 if(location.hash.startsWith('#activate=')){
  try{await api('activate',{token:location.hash.split('=')[1]});notify('Đã kích hoạt tài khoản.')}
  catch(e){notify(e.message)}
  history.replaceState(null,'','/')
 }
 if(location.hash.startsWith('#reset=')){route();return}
 await refresh()
})
if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>notify('Chưa bật được chế độ ngoại tuyến.'))

