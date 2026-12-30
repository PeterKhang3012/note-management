# Note Management

- Frontend dùng HTML, CSS và JavaScript.
- Server dùng PHP.
- Áp dụng lựa chọn này khi thiết kế, triển khai và rà soát mã nguồn.

## Tổ chức mã nguồn

- Backend PHP ưu tiên MVC. Nếu dùng cấu trúc khác, phải tách thư mục rõ ràng theo trách nhiệm xử lý yêu cầu, nghiệp vụ, truy cập dữ liệu và hiển thị.
- Frontend tách trang hoặc mẫu HTML, CSS, JavaScript và tài nguyên tĩnh vào các thư mục riêng. Tổ chức các mô-đun theo chức năng, tách phần dùng chung để tái sử dụng.
- Nếu PHP dùng View để dựng HTML, dùng thư mục View làm nơi chứa mẫu giao diện, tránh tạo bản sao ở frontend.

## Kiểm thử và Docker

- Sau mỗi lần thay đổi mã, chạy kiểm thử liên quan ngay, kể cả sau khi sửa lỗi. Bổ sung ca kiểm thử cho hành vi mới và lỗi đã sửa. Kiểm tra cú pháp PHP, JavaScript và kiểm tra giao diện khi phần tương ứng thay đổi.
- Báo lệnh đã chạy, kết quả và phần chưa kiểm chứng. Khi kiểm thử lỗi, tìm nguyên nhân, sửa và chạy lại. Dùng dữ liệu thử riêng, không xóa dữ liệu người dùng.
- Duy trì Dockerfile, .dockerignore và Docker Compose song song với mã nguồn. Đóng gói đầy đủ frontend, PHP, extension và các dịch vụ mà ứng dụng thực sự dùng. Khi có cơ sở dữ liệu, cấu hình volume và khởi tạo dữ liệu. Không đóng gói bí mật.
- Kiểm tra cấu hình Compose, build, khởi động và thử HTTP cùng các dịch vụ liên quan sau mỗi thay đổi ảnh hưởng đến môi trường. Trước khi bàn giao, chạy toàn bộ kiểm thử từ môi trường Docker sạch và cập nhật Readme.txt với cách cấu hình, chạy, kiểm thử và dừng.
