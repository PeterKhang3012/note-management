export const $=s=>document.querySelector(s)
export const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const paths={
 plus:'M12 5v14M5 12h14', x:'M6 6l12 12M18 6L6 18',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 list:'M4 5h16M4 12h16M4 19h16',menu:'M3 5h18M3 12h18M3 19h18',
 pin:'M14 3l7 7-2 1-5 4v4l-9-9h4l4-5zM10 14l-7 7',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
 share:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0M18 4a4 4 0 0 1 0 8M20 15q3 1 3 5',
 tag:'M3 3h9l9 9-9 9-9-9zM8 8h.1',
 paper:'M5 3h14v13l-5 5H5zM14 21v-5h5M9 8h6M9 12h4',
 ai:'M10 4Q11 13 19 14Q11 15 10 23Q9 15 1 14Q9 13 10 4ZM19 1v8M15 5h8',
 trash:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7',
 edit:'M4 16L16 4l4 4L8 20l-5 1zM14 6l4 4',
 clip:'M8 12l7-7a4 4 0 0 1 6 6L11 21A6 6 0 0 1 3 12l10-10M7 14l8-8',
 out:'M10 4H4v16h6M9 12h12m-5-5 5 5-5 5',arrow:'M3 12h18m-7-7 7 7-7 7'
}
export const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`
export const btn=(a,k,label,id='',cls='')=>`<button type="button" class="${cls}" data-do="${a}" data-id="${id}" aria-label="${label}" title="${label}">${icon(k)}${cls.includes('text')?label:''}</button>`
export const brand='<div class="brand"><i></i>Nếp</div>'
export const colors={white:'Trắng',mint:'Bạc hà',cream:'Vàng kem',rose:'Hồng',lilac:'Tím',sky:'Xanh'}
export const palette=v=>`<div class="row palette">${Object.entries(colors).map(([k,t])=>`<label title="${t}"><input type="radio" name="color" value="${k}" aria-label="${t}" ${v===k?'checked':''}><i class="${k}"></i></label>`).join('')}</div>`
export const input=(key,label,type='text',extra='')=>`<label>${label}<input name="${key}" type="${type}" required ${extra}></label>`
export const passwords=input('password','Mật khẩu mới','password','minlength="8" autocomplete="new-password"')+input('confirm','Xác nhận mật khẩu','password','autocomplete="new-password"')
export const current=input('current','Mật khẩu hiện tại','password')
export const date=t=>new Date(t).toLocaleString('vi-VN',{hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit',year:'numeric'})
export const avatar=u=>u.avatar?`<img class="avatar" alt="" src="${esc(u.avatar)}">`:`<b class="avatar">${esc(u.name[0].toUpperCase())}</b>`
let timer
export function notify(t){
 const box=$('#toast')
 if(!box.matches(':popover-open'))box.showPopover()
 box.textContent=t
 clearTimeout(timer);timer=setTimeout(()=>box.hidePopover(),5500)
}
export function auth(mode){
 const reg=mode==='register', login=mode==='login'
 const heading={login:'Chào bạn trở lại',register:'Tạo tài khoản',forgot:'Quên mật khẩu?',reset:'Đặt lại mật khẩu'}[mode]
 $('#root').innerHTML=`<div class="auth">
 <section class="poster">${brand}<div class="slogan">Một nơi cho<br>mọi <em>ý tưởng.</em></div>
 <div class="art" aria-hidden="true">
 <div class="sheet back"></div><div class="sheet yellow"><b>✳</b></div>
 <div class="sheet front"><div class="tape"></div><strong>Hôm nay</strong>
 <div><span>✓</span> Lên ý tưởng</div><div><span>✓</span> Viết vài dòng</div><div><span></span> Uống cà phê</div></div>
 <svg class="loop" viewBox="0 0 150 100"><path d="M3 10Q58 9 67 52C73 96 24 75 48 45S117 30 137 80l-24-9m24 9 4-27"/></svg>
 <div class="star">✦</div></div><small>Ghi chú gọn gàng. Suy nghĩ thảnh thơi.</small></section>
 <section class="entry"><form data-form="${mode}"><div class="mobile">${brand}</div>
 <h1>${heading}</h1><p>${login?'Đăng nhập để tiếp tục với những ghi chú của bạn.':reg?'Bắt đầu lưu những điều bạn muốn nhớ.':mode==='forgot'?'Nhập email để nhận liên kết đặt lại mật khẩu.':'Chọn mật khẩu mới cho tài khoản.'}</p>
 ${reg?input('name','Tên hiển thị','text','maxlength="100"'):''}
 ${mode==='reset'?'':input('email','Email','email','placeholder="ban@example.com" autocomplete="email"')}
 ${login?input('password','Mật khẩu','password','placeholder="Nhập mật khẩu" autocomplete="current-password"')+'<a href="#forgot">Quên mật khẩu?</a>':mode==='forgot'?'':passwords.replace('Mật khẩu mới',reg?'Mật khẩu (ít nhất 8 ký tự)':'Mật khẩu mới')}
 <button class="primary">${login?'Đăng nhập':reg?'Đăng ký':mode==='forgot'?'Gửi liên kết':'Đặt lại mật khẩu'} ${icon('arrow')}</button>
 <div class="center">${login?'Chưa có tài khoản? <a href="#register">Đăng ký</a>':'<a href="#login">Quay lại đăng nhập</a>'}</div></form></section></div>`
}
