---
name: auth-security
description: Rà soát đăng ký, kích hoạt email, phiên đăng nhập, hồ sơ và khôi phục mật khẩu theo tiêu chí 1–8. Dùng khi người dùng yêu cầu đánh giá hoặc lập checklist cho nội dung này.
---

# Rà soát đăng ký, kích hoạt email, phiên đăng nhập, hồ sơ và khôi phục mật khẩu theo tiêu chí 1–8

Chỉ đọc tài liệu và mã nguồn liên quan trong project. Không đọc bí mật, sửa file, chạy ứng dụng, cài công cụ hoặc gọi dịch vụ. Hỗ trợ tự học và rà soát theo quy định môn học.

Đối chiếu với `docs/503073-FinalProject-V1.md` từ thư mục gốc project.

1. Đối chiếu mục 2.1. Khách phải chuyển đến đăng nhập. Đăng ký chỉ hỏi email, tên hiển thị và mật khẩu hai lần. Kiểm tra bcrypt, tự đăng nhập và gửi liên kết kích hoạt.
2. So sánh trước và sau kích hoạt. Tài khoản chưa xác minh vẫn dùng đủ chức năng, cảnh báo biến mất sau xác minh. Kiểm tra avatar mặc định, kiểm tra tệp tải lên, sửa tên và lưu tùy chọn.
3. Phân biệt đổi mật khẩu có xác nhận mật khẩu cũ với đặt lại qua link hoặc OTP rồi đăng nhập thủ công. Rà vòng đời phiên khi đổi mật khẩu và đăng xuất.

Trả kết quả theo tiêu chí, kèm vị trí bằng chứng, sai lệch và cách tự kiểm tra. Ghi “chưa xác minh” khi thiếu dữ liệu. Không khẳng định đã chạy thử từ việc đọc mã.
