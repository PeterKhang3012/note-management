# Nếp · Frontend

Chạy lệnh từ thư mục gốc chứa `compose.yaml`. Nếu chưa có `.env`, sao chép
`.env.example` thành `.env`. Giữ nguyên file cấu hình đang dùng nếu đã có.

```sh
docker compose up --build --wait
```

Mở [localhost:8080](http://localhost:8080/) hoặc cổng WEB_PORT đã cấu hình.
Để chạy cả AI, dùng `docker compose --profile ai up -d --build`.
Mã được sao chép vào image, vì vậy hãy build lại sau khi sửa. Xem mục 1–2
trong Readme.txt ở gốc dự án để cấu hình Mailpit và Ollama.

## Cấu trúc và trách nhiệm

```text
frontend/
  index.php, api.php, health.php
  sw.js
  pages/
    auth/auth.js
    dashboard/dashboard.js
  css/
    app.css, responsive.css
    base/         reset.css, variables.css, global.css, layout.css
    components/   buttons.css, forms.css, modal.css, sidebar.css, note-card.css, toast.css
    pages/        auth.css, dashboard.css, editor.css
  js/
    app.js
    config/       constants.js
    core/         state.js, router.js, sync.js
    pages/        auth.js, dashboard.js, actions.js, forms.js
    features/
      auth/       auth.js
      notes/      notes.js, editor.js, autosave.js, attachments.js
      labels/     labels.js
      sharing/    sharing.js
      privacy/    privacy.js
      profile/    profile.js
      ai/         ai.js
    services/     api.js, storage.js, websocket.js
    components/   icons.js, buttons.js, forms.js, modal.js, toast.js, sidebar.js, note-card.js
    utils/        dom.js, format.js
```

PHP nạp trang qua `index.php` và `backend/views/index.php`. View giữ hai đường dẫn
`/css/app.css` và `/js/app.js`. Trình duyệt tải ES Modules trực tiếp từ gốc web.
Dùng Docker để chạy PHP và WebSocket. Mở tệp trực tiếp bằng file:// sẽ không hoạt động.

| Tệp trước đây | Vị trí và trách nhiệm hiện tại |
| --- | --- |
| js/app.js | Khởi động ứng dụng và xử lý sự kiện mạng. core/ điều phối trạng thái, điều hướng và hàng đợi đồng bộ. js/pages/ gắn sự kiện, điều phối các tính năng trong features/. |
| js/ui.js | pages/ dựng chuỗi HTML động. components/ dựng thành phần dùng chung và SVG nội tuyến. utils/ chứa tiện ích DOM, escape HTML, ngày giờ và tên quyền. |
| js/storage.js | services/api.js xử lý HTTP cùng URL tệp đính kèm. services/storage.js quản lý IndexedDB. services/websocket.js quản lý kết nối thời gian thực trước đây trong app.js. |
| css/app.css | Nạp CSS theo thứ tự phân lớp cũ. Giữ responsive.css cuối để các quy tắc màn hình nhỏ có hiệu lực. |
| sw.js | Cache giao diện và các module. Nội dung ghi chú ngoại tuyến do IndexedDB quản lý riêng. |

## Khi sửa mã

- Đặt template HTML động trong `pages/`, truyền dữ liệu qua tham số. Dùng `esc` cho văn bản người dùng nhập. Các sự kiện dùng `data-do` và `data-form` được đăng ký một lần.
- Đặt trạng thái phiên, bộ lọc và bản nháp trong `js/core/state.js`. Gọi `refresh()` để các thay đổi do WebSocket và HTTP được xử lý tuần tự.
- Giữ đường dẫn cùng nguồn trong `js/config/constants.js`. Dữ liệu xác thực và bí mật phải nằm phía server.
- Khi thêm hoặc đổi tên JS/CSS, cập nhật import, danh sách assets và phiên bản cache trong `sw.js`. SVG và font hệ thống hiện không cần thư mục tài nguyên riêng.

## Kiểm thử

Chạy `node tests/frontend.mjs` ở gốc project để kiểm tra đồ thị import tĩnh,
module không sử dụng và danh sách cache. Lệnh này không cần Docker.

Các bài kiểm thử tích hợp dùng dữ liệu riêng ở cổng 18080 và 18025.
Khởi động môi trường memocheck theo mục 5 của Readme.txt trước khi chạy
`node tests/api.mjs`, `node tests/browser.mjs` và `node tests/ai.mjs`.
Để so sánh ảnh đăng nhập, đặt NEP_CAPTURE thành đường dẫn PNG tạm trước khi chạy Chrome.
