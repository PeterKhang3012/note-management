import assert from 'node:assert/strict'
const root='http://127.0.0.1:18080/api.php?action='
let cookie=''
async function api(action,data){
 const r=await fetch(root+action,{method:'POST',headers:{'X-Memo':'1',cookie},body:new URLSearchParams(data)})
 cookie=r.headers.getSetCookie().at(-1)?.split(';')[0]||cookie
 const result=await r.json()
 assert.equal(r.status,200,result.error)
 return result
}
const credentials={email:Date.now()+'@example.net',name:'AI test',password:'testmemo1',confirm:'testmemo1'}
await api('register',credentials)
const a=await api('save',{title:'Lịch dự án',body:'Nhóm Nếp họp lúc 9 giờ sáng thứ Hai tại phòng B302 để chuẩn bị báo cáo.'})
const b=await api('save',{title:'Phân công',body:'Minh trình bày phần giao diện trong buổi họp nhóm Nếp.'})
const locked=await api('save',{title:'Ghi chú riêng',body:'Mã nội bộ 778811.'})
await api('lock',{id:locked.id,...credentials})
const summary=await api('ai',{id:a.id})
console.log('Summary',summary.answer)
assert.match(summary.answer,/B302/i)
assert.deepEqual(summary.sources,[a.id])
const answer=await api('ai',{question:'Nhóm Nếp họp ở phòng nào và ai trình bày phần giao diện?'})
console.log('Q&A',answer.answer)
assert.deepEqual(answer.sources.sort(),[a.id,b.id].sort())
assert.match(answer.answer,/B302/i)
assert.match(answer.answer,/Minh/i)
assert.doesNotMatch(answer.answer,/778811/)
console.log('PASS local AI')
