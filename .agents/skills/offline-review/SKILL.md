---
name: offline-review
description: Đánh giá PWA, đọc ghi chú ngoại tuyến và đồng bộ khi có mạng lại theo tiêu chí 31. Dùng khi người dùng yêu cầu đánh giá hoặc lập checklist cho nội dung này.
---

# Đánh giá PWA, đọc ghi chú ngoại tuyến và đồng bộ khi có mạng lại theo tiêu chí 31

Chỉ đọc tài liệu và mã nguồn liên quan trong project. Không đọc bí mật, sửa file, chạy ứng dụng, cài công cụ hoặc gọi dịch vụ. Hỗ trợ tự học và rà soát theo quy định môn học.

Đối chiếu với `docs/503073-FinalProject-V1.md` từ thư mục gốc project.

1. Theo mục 2.4, phân biệt tài nguyên giao diện được cache với dữ liệu ghi chú trong cơ sở dữ liệu JavaScript cục bộ.
2. Theo dõi lần mở có mạng, mất mạng, tải lại, đọc ghi chú và kết nối lại. Đối chiếu bản trên máy và máy chủ sau đồng bộ. Không coi sửa ngoại tuyến là bắt buộc nếu đề chỉ yêu cầu xem.
3. Kiểm tra tách dữ liệu theo tài khoản, đăng xuất, khóa ghi chú và xử lý quyền bị thu hồi khi có mạng lại. Ghi rõ giới hạn khi chưa thể xác minh quyền.

Trả kết quả theo tiêu chí, kèm vị trí bằng chứng, sai lệch và cách tự kiểm tra. Ghi “chưa xác minh” khi thiếu dữ liệu. Không khẳng định đã chạy thử từ việc đọc mã.
