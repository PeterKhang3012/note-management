import assert from 'node:assert/strict'
import {once} from 'node:events'
const url='http://127.0.0.1:18080'
function client(){
 let cookie=''
 return async (action='state',data={},status=200)=>{
  const r=await fetch(url+'/api.php?action='+action,{method:'POST',headers:{cookie,'X-Memo':'1'},body:data instanceof FormData?data:new URLSearchParams(data)})
  cookie=r.headers.getSetCookie().at(-1)?.split(';')[0]||cookie
  const text=await r.text()
  assert.equal(r.status,status,action+' '+r.status+' '+text.slice(0,120))
  return JSON.parse(text)
 }
}
const a=client(), b=client(), c=client()
const name='Memo', password='testing123', cred={name,password,confirm:password}
const email=Date.now()+'@example.org', other='b'+email
await c('save',{},401)
await a('register',{...cred,email})
await b('register',{...cred,email:other})
assert.equal((await a()).user.email,email)
async function token(kind){
 const m=await (await fetch('http://127.0.0.1:18025/api/v1/messages')).json()
 const msg=m.messages.find(x=>x.To[0].Address===email)
 const mail=await (await fetch('http://127.0.0.1:18025/api/v1/message/'+msg.ID)).json()
 return mail.Text.split('#'+kind+'=')[1].trim()
}
await a('activate',{token:await token('activate')})
assert.equal((await a()).user.verified,1)
const ws=new WebSocket(url.replace('http','ws')+'/live')
await once(ws,'open')
const signal=once(ws,'message',{signal:AbortSignal.timeout(4000)})
const d={title:'Demo',body:'test body'}
const {id}=await a('save',d)
await signal
ws.close()
await a('label',{name:'Web'})
const label=(await a()).labels[0].id
await a('tag',{id,label})
await a('pin',{id})
assert.deepEqual((await a()).notes[0].tags,[label])
await a('dropLabel',{id:label})
await a('share',{id,email:other,role:'read'})
assert.equal((await b()).notes[0].role,'read')
await b('save',{id,...d,version:1},403)
await a('share',{id,email:other,role:'edit'})
await b('save',{id,...d,version:1})
await a('save',{id,...d,version:1},409)
const f=new FormData()
f.append('id',id);f.append('file',new Blob(['abc']),'test.txt')
await a('upload',f)
assert.equal((await b()).notes[0].files.length,1)
await a('lock',{...cred,id})
assert.equal((await b()).notes[0].body,'')
await b('unlock',{id,current:'bad'},422)
await b('unlock',{id,current:password})
assert.equal((await b()).notes[0].body,d.body)
await a('unlock',{id,current:password})
await a('disable',{id,current:password})
await a('share',{id,email:other,role:'remove'})
assert.equal((await b()).notes.length,0)
await a('delete',{id},403)
await a('delete',{id,confirmed:'yes'})
await a('forgot',{email})
await a('reset',{...cred,token:await token('reset')})
assert.equal((await a()).user,null)
await a('login',{email,password})
await a('password',{current:'bad',...cred},422)
await a('password',{current:password,password:'replacement',confirm:'replacement'})
await a('logout')
await a('login',{email,password},401)
await a('login',{email,password:'replacement'})
await a('logout')
console.log('PASS accounts, email, notes, labels, files, access, concurrency, WebSocket')

