NẾP — 503073 / Note Management
==============================

1. Khởi động trên máy cá nhân

Cài Docker Desktop chạy Linux containers và mở terminal tại thư mục có compose.yaml.
Lần đầu cần Internet để tải image. Không cần PHP hoặc Node trên máy để dùng ứng dụng.

Nếu chưa có .env, tạo từ mẫu bằng PowerShell tại thư mục gốc
  if (!(Test-Path .env)) { Copy-Item .env.example .env }

Docker Compose tự đọc .env và chỉ truyền các biến đã khai báo cho từng dịch vụ.
Chỉnh .env để đổi cấu hình, giữ .env.example làm mẫu không chứa bí mật.
Không commit hoặc chia sẻ .env. Biến trong terminal ưu tiên hơn .env.
MAIL_PORT là cổng hộp thư trên máy. MAIL_API_URL là địa chỉ HTTP nội bộ, không phải SMTP.
Giữ DB_PATH trong /var/www/data để dữ liệu tồn tại sau khi tạo lại container.
Đổi DB_PATH sang tên mới sẽ mở cơ sở dữ liệu khác. Sau khi sửa .env, chạy lại

  docker compose config --quiet
  docker compose up --build --wait
  docker compose ps

Mở http://localhost:8080/ và đăng ký. Nếp tự đăng nhập sau đăng ký.
Mở http://localhost:8025/ để xem thư kích hoạt và thư đặt lại mật khẩu của Mailpit.
Mailpit là hộp thư thử nghiệm dùng chung trên máy, không chuyển tiếp email ra Internet.
Dùng cùng hostname localhost khi mở liên kết. Không dùng dữ liệu hoặc mật khẩu thật.
Nếu cổng bận, đặt WEB_PORT và MAIL_PORT trong môi trường trước khi chạy, ví dụ PowerShell
  $env:WEB_PORT='8081'
  $env:MAIL_PORT='8026'
APP_URL mặc định là http://localhost với WEB_PORT tương ứng.

2. AI cục bộ

  docker compose --profile ai up -d --build
  docker compose logs --tail 5 model
  docker compose exec ollama ollama list

Chờ đến khi có qwen2.5:1.5b. Container model kết thúc với mã 0 là bình thường.
Ollama và mô hình cần thêm vài GB trên đĩa. Sau lần tải đầu, dữ liệu mô hình nằm trong volume models.
Có thể thay MODEL trước khi chạy Compose. Không cần API key.
Nếu tải lỗi, chạy lại docker compose --profile ai run --rm model.
Chọn Tóm tắt trong một ghi chú hoặc Hỏi AI trên trang chính. Mô hình nhỏ có thể trả lời sai.
Đối chiếu nội dung với các nguồn mở được. Nếp chọn tối đa 5 ghi chú đang có quyền đọc
theo độ khớp từ, gửi tối đa 1600 ký tự mỗi nguồn cho hỏi đáp và 8000 ký tự cho tóm tắt.
Các liên kết thể hiện ngữ cảnh đã gửi, không đảm bảo tất cả nguồn đều được mô hình trích dẫn.

3. Dùng thử

- Tạo ghi chú, nhập cả tiêu đề và nội dung, đợi trạng thái Đã lưu. Sửa cũng dùng cửa sổ này.
- Nhãn, khóa, tóm tắt và chia sẻ hiện sau khi tạo. Đính kèm nhiều tệp, tối đa 10 MiB mỗi tệp.
  Có thể xem ảnh thông dụng và phát MP4/WebM được trình duyệt hỗ trợ. Ảnh đại diện tối đa 2 MiB.
- Đăng ký tài khoản thứ hai trong cửa sổ riêng tư. Chia sẻ bằng email, chọn chỉ xem hoặc sửa.
  Kiểm tra mục Được chia sẻ. Mở cùng ghi chú ở hai cửa sổ và thử sửa.
  WebSocket phát tín hiệu thay đổi. Trình duyệt lấy lại dữ liệu qua API có kiểm tra quyền.
  Nếu hai người sửa cùng phiên bản, người lưu sau chọn giữ bản đang nhập hoặc lấy bản máy chủ.
  Không hợp nhất từng ký tự. Ghi chú khóa cần mật khẩu riêng, đóng trình sửa để khóa lại.
- Chọn tên tài khoản để chỉnh giao diện, cỡ chữ, màu mặc định, ảnh và mật khẩu.
- Đọc ngoại tuyến sau lần truy cập trực tuyến trên localhost. Service worker lưu giao diện.
  IndexedDB giữ bản đọc gần nhất của ghi chú riêng không khóa, không gồm tệp và ghi chú nhận chia sẻ.
  Kết nối lại để lấy bản mới. Không hỗ trợ tạo/sửa ngoại tuyến. Nếu mất mạng trong lúc gõ,
  giữ cửa sổ mở đến khi lưu thành công. Đăng xuất khi còn kết nối để xóa bộ nhớ ngoại tuyến.
  Không nên dùng trên trình duyệt dùng chung vì dữ liệu ngoại tuyến nằm trên thiết bị.

4. Kiến trúc

frontend/ là gốc web. index.php nạp View, api.php điều phối các yêu cầu JSON và tệp.
backend/controllers/ xử lý tài khoản và AI. backend/models/ quản lý SQLite, quyền và dữ liệu.
backend/views/ chứa mẫu HTML. frontend/css/ và frontend/js/ chứa CSS và JavaScript thuần.
backend/live.php chạy trong container live, Apache chuyển tiếp /live qua WebSocket.
SQLite được tạo tự động tại /var/www/data/notes.db, lưu cả tệp trong volume data.
Chạy lại docker compose up --build --wait khi sửa mã. Nếu dùng AI, thêm --profile ai và dùng -d thay --wait.
Dừng toàn bộ bằng docker compose --profile ai down. Không thêm -v nếu cần giữ dữ liệu.

5. Kiểm thử tách biệt

Cần Node.js 24 và Chrome. Chạy trong cửa sổ PowerShell riêng tại gốc project.
  $env:WEB_PORT='18080'
  $env:MAIL_PORT='18025'
  docker compose -p memocheck up --build --wait
  node tests/api.mjs
  node tests/browser.mjs

Nếu Chrome nằm ngoài đường dẫn mặc định, đặt biến CHROME trỏ tới chrome.exe.
Bài kiểm thử dùng tài khoản ngẫu nhiên, không cần đăng nhập sẵn.
Để kiểm tra AI bằng mô hình của project chính đã chạy ở bước 2, dùng chung mạng tạm thời
  docker network connect --alias ollama memocheck_default notemanagement-ollama-1
  node tests/ai.mjs
  docker network disconnect memocheck_default notemanagement-ollama-1
  docker compose -p memocheck down
Nếu tên dự án Compose khác, thay notemanagement-ollama-1 theo tên container thực tế.

6. Giới hạn triển khai

Cấu hình này chỉ mở cổng loopback phục vụ demo cục bộ. Chưa có URL công khai.
Trước khi triển khai thật cần thay Mailpit bằng dịch vụ email thật, cấu hình HTTPS và WSS,
cookie Secure, giới hạn tần suất, sao lưu volume, kiểm tra quyền và tải đồng thời.
Không công khai hộp thư Mailpit. Mật khẩu được băm bcrypt. Khóa ghi chú kiểm soát truy cập,
không phải mã hóa đầu cuối. Không đưa tài khoản thật vào mã nguồn hay lịch sử Git.
Nhóm tự chuẩn bị minh chứng đóng góp, rubric và video theo mục V–VII của tài liệu môn học.
