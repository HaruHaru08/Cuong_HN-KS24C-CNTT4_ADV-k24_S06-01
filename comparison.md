# So sánh lượt A và lượt B

| # | Quyết định (chép từ AGENTS.md) | Cách kiểm trên web | Lượt A | Lượt B | Bằng chứng |
|---|---|---|---|---|---|
| 1 | Màu thương hiệu — `#b3121b` (nút chính và mục đang chọn) | Mở trang, kiểm tra màu tab đang chọn (`active`) và nút bấm chính | Không đạt | Đạt | Lượt A (`app-a/src/styles.css`): dùng `#0066cc` (xanh dương) cho `nav button.active` và `button[type="submit"]`. Lượt B (`app-b/src/styles.css`): dùng `#b3121b` cho tab đang chọn, `.primary-btn`, `button[type="submit"]`, viền `.outline-danger-btn`. |
| 2 | Hiển thị ngày — `DD/MM/YYYY` cho người dùng, ISO `YYYY-MM-DD` cho dữ liệu | Xem ngày hiển thị trên màn "Phòng họp" và "Lịch của tôi"; kiểm tra payload/DB | Không đạt | Đạt | Lượt A: `MySchedule.jsx` in thẳng `b.date` dạng ISO (`2026-12-14`); `Rooms.jsx` chỉ có `<input type="date">`. Lượt B: `src/utils/date.js` có `formatDateDisplay()` đổi sang `DD/MM/YYYY` (VD: `Ngày: 14/12/2026`, `14/12/2026 · 09:00–10:00`), API/DB vẫn lưu ISO `2026-12-14`. |
| 3 | Danh sách = thẻ (card), không dùng bảng | Mở màn "Phòng họp" và "Lịch của tôi", kiểm tra DOM và thử màn hình hẹp (mobile) | Không đạt | Đạt | Lượt A: `Rooms.jsx` và `MySchedule.jsx` đều dùng `<table className="schedule-table">`. Lượt B: dùng `.cards-grid` với `.room-card` và `.booking-card` (3 → 2 → 1 cột responsive), không dùng `<table>`, không cuộn ngang. |
| 4 | Hủy lịch = đổi trạng thái `cancelled`, không xóa dòng | Bấm hủy 1 lịch, tải lại trang và kiểm tra bảng `bookings` trong DB | Không đạt | Đạt | Lượt A: `DELETE /api/bookings/:id` chạy `DELETE FROM bookings WHERE id = ?`, xóa mất dòng khỏi DB. Lượt B: `PATCH /api/bookings/:id` chạy `UPDATE bookings SET status = 'cancelled' WHERE id = ? AND status = 'active'`, giữ lại bản ghi trong `data.db`. |
| 5 | Xác nhận trước khi hủy | Bấm nút "Hủy" / "Hủy lịch" trên màn "Lịch của tôi" | Đạt | Đạt | Cả Lượt A (`app-a/src/MySchedule.jsx:13`) và Lượt B (`app-b/src/MySchedule.jsx:36`) đều gọi `confirm('Hủy lịch này?')` trước khi gửi request hủy. |
| 6 | Thông báo toàn bộ bằng tiếng Việt | Thử gửi form thiếu/trùng giờ, tải dữ liệu, bấm hủy | Đạt | Đạt | Cả Lượt A và Lượt B đều trả message/error tiếng Việt (`Thông tin chưa hợp lệ`, `Phòng đã có người đặt trong giờ này`, `Đã đặt phòng`, v.v.). |
| 7 | Phòng do hành chính quản lý — app không CRUD phòng | Kiểm tra giao diện và route server có thêm/sửa/xóa phòng không | Đạt | Đạt | Cả Lượt A và Lượt B chỉ có `GET /api/rooms` và không có UI thêm/sửa/xóa phòng. |
| 8 | Chỉ 1 người dùng thử: `Nam` — không auth, không nhúng dữ liệu mockup | Kiểm tra không có màn đăng nhập; kiểm tra danh sách phòng/lịch lấy từ API | Đạt | Đạt | Cả hai không có auth và fetch dữ liệu từ API/SQLite. Lượt A còn để input đổi `owner` ở `MySchedule.jsx` và `prompt` tên ở `Rooms.jsx`; Lượt B cố định `owner = 'Nam'` (`BookingForm.jsx`, `MySchedule.jsx`). |
| 9 | Lưu ngày trong DB/API ở dạng ISO `YYYY-MM-DD` | Kiểm tra `server/db.js` và payload `POST /api/bookings` | Đạt | Đạt | Cả hai lưu `date TEXT` dạng `YYYY-MM-DD` (`2026-12-14`, `2026-12-15`). |
| 10 | Giờ làm việc cố định `08:00–17:00`, slot 1 tiếng (có nghỉ trưa) | Mở dropdown chọn giờ ở "Đặt phòng" và kiểm tra các khung giờ khả dụng | Không đạt | Đạt (sau khi sửa) | Lượt A: `BookingForm.jsx` dùng `<input type="time">` nhập tự do (đặt được ngoài giờ hoặc giờ lẻ). Lượt B: `BookingForm.jsx` khóa theo `getTimeSlotOptions()` trong `src/utils/date.js`; ban đầu bị lọt slot `11:00 - 13:00` (giờ nghỉ trưa), đã sửa bỏ qua cặp `11:00 -> 13:00`, còn đúng 7 slot 1 tiếng (`08:00–11:00`, `13:00–17:00`). |
| 11 | Trạng thái booking: `active` \| `cancelled` (mới) | Kiểm tra schema `bookings` và query `GET /api/bookings` | Không đạt | Đạt | Lượt A: bảng `bookings` không có cột `status`. Lượt B: `server/db.js` có cột `status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'cancelled'))`; `GET /api/bookings` mặc định lọc `status = 'active'` và hỗ trợ `?status=all` cho "Lịch của tôi". |
| 12 | API hủy trả về bản ghi đã cập nhật (cho FE render lại) | Gửi `PATCH /api/bookings/:id` với `{status: 'cancelled'}` và xem UI sau khi hủy | Không đạt | Đạt | Lượt A: `DELETE` chỉ trả `{ok: true}` và phải fetch lại toàn bộ list. Lượt B: `PATCH /api/bookings/:id` trả về bản ghi `booking` mới kèm `room_name` và `status: 'cancelled'` để `MySchedule.jsx` cập nhật state ngay tại chỗ. |

## Ghi nhanh cả hai lượt

- **Màn đã có từ trước (`Đặt phòng`) có còn dùng được không:**
  - Lượt A: Còn dùng được (vẫn giữ nguyên `<input type="time">` tự do).
  - Lượt B: Còn dùng được và đã được nâng cấp: nhận `prefill` (`roomId`, `date`) khi bấm **"Đặt phòng này"** từ màn "Phòng họp", khóa khung giờ theo `getTimeSlotOptions()`, mặc định `owner: 'Nam'` để gửi `POST /api/bookings` hợp lệ, và hiển thị thông báo thành công/lỗi rõ ràng.
- **Agent thêm gì không được yêu cầu:**
  - Lượt A: Thêm tính năng đặt trực tiếp từng slot bằng `window.prompt()` ngay trong bảng ở màn "Phòng họp" và thêm ô nhập lọc tên `owner` ở màn "Lịch của tôi".
  - Lượt B: Hỗ trợ tham số `?status=all` trên `GET /api/bookings` để màn "Lịch của tôi" giữ lại thẻ `Đã hủy` đúng theo mockup `docs/design/my-bookings.png` khi tải lại trang.

## Kết luận (3–5 dòng)

- **Số quyết định đạt:** Lượt A **5 / 12**, Lượt B **12 / 12** (sau khi soát và sửa chỗ lệch).
- **Quyết định agent không thể tự đoán:** Màu thương hiệu `#b3121b`, bố cục card thay cho bảng, định dạng hiển thị ngày `DD/MM/YYYY`, và cơ chế hủy mềm `status = 'cancelled'` kèm API `PATCH` trả về bản ghi mới.
- **Dòng đã ghi trong AGENTS.md mà agent vẫn làm khác / bị lệch, và đã xử lý ra sao:**
  - `getTimeSlotOptions()` trong `src/utils/date.js` ban đầu nối `11:00` với `13:00` thành slot `11:00 - 13:00` (trúng giờ nghỉ trưa): đã sửa bỏ qua cặp này và ghi rõ vào mục 10 của `AGENTS.md`.
  - `GET /api/bookings` mặc định lọc `status = 'active'` làm mất thẻ `Đã hủy` khi tải lại trang "Lịch của tôi": đã bổ sung `?status=all` ở server/client và ghi rõ vào mục 11 của `AGENTS.md`.
