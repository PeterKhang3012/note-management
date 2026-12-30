import { brand, input, passwords } from '/js/components/forms.js'
import { icon } from '/js/components/icons.js'

export function authTemplate(mode) {
  const reg = mode === 'register',
    login = mode === 'login'
  const heading = {
    login: 'Chào bạn trở lại',
    register: 'Tạo tài khoản',
    forgot: 'Quên mật khẩu?',
    reset: 'Đặt lại mật khẩu',
  }[mode]
  return `<div class="auth">
 <section class="poster">${brand}<div class="slogan">Một nơi cho<br>mọi <em>ý tưởng.</em></div>
 <div class="art" aria-hidden="true">
 <div class="sheet back"></div><div class="sheet yellow"><b>✳</b></div>
 <div class="sheet front"><div class="tape"></div><strong>Hôm nay</strong>
 <div><span>✓</span> Lên ý tưởng</div><div><span>✓</span> Viết vài dòng</div><div><span></span> Uống cà phê</div></div>
 <svg class="loop" viewBox="0 0 150 100"><path d="M3 10Q58 9 67 52C73 96 24 75 48 45S117 30 137 80l-24-9m24 9 4-27"/></svg>
 <div class="star">✦</div></div><small>Ghi chú gọn gàng. Suy nghĩ thảnh thơi.</small></section>
 <section class="entry"><form data-form="${mode}"><div class="mobile">${brand}</div>
 <h1>${heading}</h1><p>${login ? 'Đăng nhập để tiếp tục với những ghi chú của bạn.' : reg ? 'Bắt đầu lưu những điều bạn muốn nhớ.' : mode === 'forgot' ? 'Nhập email để nhận liên kết đặt lại mật khẩu.' : 'Chọn mật khẩu mới cho tài khoản.'}</p>
 ${reg ? input('name', 'Tên hiển thị', 'text', 'maxlength="100"') : ''}
 ${mode === 'reset' ? '' : input('email', 'Email', 'email', 'placeholder="ban@example.com" autocomplete="email"')}
 ${login ? input('password', 'Mật khẩu', 'password', 'placeholder="Nhập mật khẩu" autocomplete="current-password"') + '<a href="#forgot">Quên mật khẩu?</a>' : mode === 'forgot' ? '' : passwords.replace('Mật khẩu mới', reg ? 'Mật khẩu (ít nhất 8 ký tự)' : 'Mật khẩu mới')}
 <button class="primary">${login ? 'Đăng nhập' : reg ? 'Đăng ký' : mode === 'forgot' ? 'Gửi liên kết' : 'Đặt lại mật khẩu'} ${icon('arrow')}</button>
 <div class="center">${login ? 'Chưa có tài khoản? <a href="#register">Đăng ký</a>' : '<a href="#login">Quay lại đăng nhập</a>'}</div></form></section></div>`
}
