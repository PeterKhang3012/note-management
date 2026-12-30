import {spawn} from 'node:child_process'
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {setTimeout as wait} from 'node:timers/promises'
import assert from 'node:assert/strict'
const profile=mkdtempSync(join(tmpdir(),'nep-test-'))
const chrome=spawn(process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',
 ['--headless','--no-first-run','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+profile,'about:blank'],
 {stdio:['ignore','ignore','ignore','pipe','pipe'],windowsHide:true})
let serial=0,buffer='',sid
const calls=new Map()
chrome.stdio[4].setEncoding('utf8').on('data',chunk=>{
 buffer+=chunk
 while(buffer.includes('\0')){
  const i=buffer.indexOf('\0'),r=JSON.parse(buffer.slice(0,i));buffer=buffer.slice(i+1)
  if(r.id){calls.get(r.id)?.(r);calls.delete(r.id)}
  if(r.method==='Runtime.exceptionThrown')console.error(r.params.exceptionDetails.exception?.description)
 }
})
function send(method,params={}){
 const id=++serial
 return new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(Error(method+' timeout')),8000)
  calls.set(id,r=>{clearTimeout(timer);r.error?reject(Error(r.error.message)):resolve(r.result)})
  chrome.stdio[3].write(JSON.stringify({id,method,params,sessionId:sid})+'\0')
 })
}
async function js(expression){
 const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})
 if(r.exceptionDetails)throw Error(r.exceptionDetails.exception.description)
 return r.result.value
}
async function until(test){
 for(let i=0;i<80;i++){if(await js(test))return;await wait(100)}
 throw Error(test+' failed '+await js('document.body.innerText.slice(0,350)'))
}
const click=s=>js('document.querySelector('+JSON.stringify(s)+').click()')
const width=width=>send('Emulation.setDeviceMetricsOverride',{width,height:850,deviceScaleFactor:1,mobile:width<600})
try{
 const {targetId}=await send('Target.createTarget',{url:'about:blank'})
 sid=(await send('Target.attachToTarget',{targetId,flatten:true})).sessionId
 await send('Runtime.enable')
 await width(1366)
 await send('Page.navigate',{url:'http://127.0.0.1:18080/#register'})
 await until("document.querySelector('[name=confirm]')")
 if(process.env.NEP_CAPTURE){
  await click('a[href="#login"]')
  await until("document.querySelector('[data-form=login]')")
  const shot=await send('Page.captureScreenshot',{format:'png',clip:{x:0,y:0,width:1366,height:850,scale:.5}})
  writeFileSync(process.env.NEP_CAPTURE,Buffer.from(shot.data,'base64'))
  await click('a[href="#register"]')
  await until("document.querySelector('[name=confirm]')")
 }
 const email=Date.now()+'@example.net'
 await js(`for(const e of document.querySelectorAll('input'))e.value=e.name==='email'?'${email}':'example123';document.querySelector('form').requestSubmit()`)
 await until("document.querySelector('.workspace')")
 await click('[data-do=new]')
 await js("document.querySelector('#title').value='Hello';document.querySelector('#body').value='Browser test';document.querySelector('#body').dispatchEvent(new Event('input',{bubbles:true}))")
 await until("document.querySelector('#status')?.textContent==='Đã lưu'")
 await click('[data-do=close]')
 await until("document.querySelector('.card')?.textContent.includes('Browser test')")
 // A separate HTTP client edits the same note. Chrome must receive it without a reload.
 const user=await fetch('http://127.0.0.1:18080/api.php?action=login',{
  method:'POST',headers:{'X-Memo':'1'},body:new URLSearchParams({email,password:'example123'})
 })
 const headers={'X-Memo':'1',cookie:user.headers.getSetCookie().at(-1).split(';')[0]}
 const {notes}=await (await fetch('http://127.0.0.1:18080/api.php',{headers})).json()
 await click('.card')
 const update=await fetch('http://127.0.0.1:18080/api.php?action=save',{
  method:'POST',headers,body:new URLSearchParams({id:notes[0].id,title:'Hello',body:'Browser test from another session',version:notes[0].version})
 })
 assert.equal(update.status,200)
 await until("document.querySelector('#body').value.includes('another session')")
 await click('[data-do=close]')
 await click('[data-do=addLabel]')
 await js("document.querySelector('dialog[open] input').value='Web';document.querySelector('dialog[open] form').requestSubmit()")
 await until("document.querySelector('[data-do=filter]')")
 await click('.card')
 await click('[data-do=tags]')
 await click('[data-do=tag]')
 await until("document.querySelector('[data-do=tag].active')")
 await click('[data-do=back]')
 await click('[data-do=close]')
 await click('[data-do=list]')
 await until("document.querySelector('.list .chip')")
 await click('[data-do=profile]')
 await js("document.querySelector('select[name=theme]').value='dark';document.querySelector('dialog[open] form').requestSubmit()")
 await until("document.documentElement.dataset.theme==='dark'")
 for(const w of [1366,768,375,320]){
  await width(w)
  assert.ok(await js('document.documentElement.scrollWidth<=innerWidth'),'overflow '+w)
 }
 await js('navigator.serviceWorker.ready.then(()=>true)')
 await send('Network.enable')
 await send('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0})
 await send('Page.reload')
 await wait(700)
 await until("document.body.innerText.includes('Ngoại tuyến') && document.body.innerText.includes('Browser test')")
 console.log('PASS Chrome registration, autosave, live update, labels, theme, layout, offline reload')
}finally{
 await send('Browser.close').catch(()=>{})
 await wait(600)
 if(chrome.exitCode!==null)rmSync(profile,{recursive:true,force:true,maxRetries:3})
}
