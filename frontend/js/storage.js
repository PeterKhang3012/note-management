export async function api(action='state',data={}){
 const response=await fetch('/api.php?action='+action,{
  method:'POST',headers:{'X-Memo':'1'},body:data instanceof FormData?data:new URLSearchParams(data)
 })
 const result=await response.json()
 if(!response.ok)throw Object.assign(new Error(result.error),{status:response.status})
 return result
}
function storage(value){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('nep',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('state')
  req.onerror=()=>reject(req.error)
  req.onsuccess=()=>{
   const db=req.result,tx=db.transaction('state',value===undefined?'readonly':'readwrite')
   const store=tx.objectStore('state')
   const op=value===undefined?store.get('current'):value?store.put(value,'current'):store.clear()
   tx.oncomplete=()=>{db.close();resolve(op.result)}
   tx.onabort=()=>reject(tx.error)
  }
 })
}
export const cached=()=>storage()
export function remember(state){
 if(!state?.user)return storage(null)
 const notes=state.notes.filter(n=>!n.protected && n.role==='owner').map(n=>({...n,files:[],shares:[]}))
 return storage({...state,notes})
}
