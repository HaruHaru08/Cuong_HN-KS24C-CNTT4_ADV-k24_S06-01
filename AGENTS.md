# AGENTS.md — Quyết định nhóm (app-b)

> Nguồn: Tin nhắn nhóm 02–10/12/2026 + code hiện tại + 2 mockup `docs/design/`.  
> Chỉ ghi quyết định **chưa thể hiện rõ trong code** (kiểm tra được trên web).  
> Không ghi: việc chưa làm, việc đã làm, việc không kiểm được.

---

## 1. Màu thương hiệu — `#b3121b`
**Quyết định:** Nút chính (`primary`) và mục đang chọn (`active`) dùng đỏ `#b3121b`.  
**Trạng thái code:** Hiện dùng `#0066cc` (xanh) ở `styles.css:7,28`.  
**Kiểm tra web:** `grep -r "#b3121b" src/` → rỗng.

---

## 2. Hiển thị ngày — DD/MM/YYYY cho người dùng, ISO cho dữ liệu
**Quyết định:** UI hiển thị `14/12/2026`; DB/API vẫn lưu/gửi `2026-12-14`.  
**Trạng thái code:** `input type="date"` sinh ra ISO; chưa có hàm format hiển thị.  
**Kiểm tra web:** `grep -r "toLocaleDateString\|format.*date\|DD.*MM.*YYYY" src/` → rỗng.

---

## 3. Danh sách = thẻ (card), không dùng bảng
**Quyết định:** Mọi màn hình (phòng, lịch) trình bày bằng card; điện thoại không cuộn ngang.  
**Trạng thái code:** `Rooms.jsx:52-81` và `MySchedule.jsx:34-59` dùng `<table className="schedule-table">`.  
**Kiểm tra web:** `grep -r "schedule-table" src/` → 2 file còn dùng bảng.

---

## 4. Hủy lịch = đổi trạng thái `cancelled`, **không xóa** dòng
**Quyết định:** Giữ bản ghi để đếm cuối tháng; thêm cột `status` mặc định `active`.  
**Trạng thái code:** `server/index.js:52-57` chạy `DELETE FROM bookings`.  
**Kiểm tra web:** `grep -r "status\|cancelled" server/ src/` → rỗng.

---

## 5. Xác nhận trước khi hủy (đã có)
**Quyết định:** Hỏi `confirm('Hủy lịch này?')` rồi mới gọi API.  
**Trạng thái code:** `MySchedule.jsx:12-13` đã có.  
→ **Không ghi lại** (đã thể hiện rõ).

---

## 6. Thông báo toàn bộ bằng tiếng Việt (đã có)
**Quyết định:** Toàn bộ message/error trả về client dùng tiếng Việt.  
**Trạng thái code:** `server/index.js:41,46,50` và các file JSX đều dùng tiếng Việt.  
→ **Không ghi lại** (đã thể hiện rõ).

---

## 7. Phòng do hành chính quản lý — app **không** CRUD phòng
**Quyết định:** Chỉ đọc `/api/rooms`; không có UI/API thêm/sửa/xóa phòng.  
**Trạng thái code:** Server chỉ có `GET /api/rooms`; client chỉ `fetch` đọc.  
→ **Ghi để cố định ràng buộc** (tránh ai thêm POST `/api/rooms` sau này).

---

## 8. Chỉ 1 người dùng thử: **Nam** — không auth, không nhúng dữ liệu mockup
**Quyết định:** Chạy đơn user `Nam`; không đăng nhập; không hard-code tên/ảnh/booking giả từ mockup vào code sản xuất.  
**Trạng thái code:** `BookingForm.jsx:3` có `owner: 'Nam'` mặc định; `MySchedule.jsx:5` `owner = 'Nam'`.  
**Kiểm tra web:** `grep -r "owner.*Nam\|'Nam'" src/` → 2 chỗ hard-code. Cần xoá khi chuyển sang môi trường thật.

---

## 9. Lưu ngày trong DB/API ở dạng ISO `YYYY-MM-DD` (đã có)
**Quyết định:** `date` column kiểu `TEXT` lưu `2026-12-14`.  
**Trạng thái code:** `server/db.js:10` và `server/index.js:29-31` dùng ISO.  
→ **Không ghi lại** (đã thể hiện rõ).

---

## 10. Giờ làm việc cố định 08:00–17:00, slot 1 tiếng (có nghỉ trưa)
**Quyết định:** Mảng `timeSlots` trong `src/utils/date.js` là nguồn sự thật duy nhất cho khung giờ; không sinh slot `11:00–13:00` (giờ nghỉ trưa) — chỉ sinh các slot 1 tiếng (`08:00–11:00` và `13:00–17:00`).  
**Trạng thái code:** `getTimeSlotOptions()` trong `src/utils/date.js` bỏ qua cặp `11:00 -> 13:00`.

---

## 11. Trạng thái booking: `active` | `cancelled` (mới)
**Quyết định:** Cột `status TEXT DEFAULT 'active'`; `GET /api/bookings` mặc định lọc `status = 'active'`, và hỗ trợ `?status=all` cho màn "Lịch của tôi" để vẫn hiển thị thẻ `Đã hủy` sau khi hủy hoặc tải lại trang.  
**Trạng thái code:** Đã có trong `server/db.js` và `server/index.js`.

---

## 12. API hủy trả về bản ghi đã cập nhật (cho FE render lại)
**Quyết định:** `PATCH /api/bookings/:id` (hoặc `PUT`) body `{status: 'cancelled'}` → trả row mới.  
**Trạng thái code:** Hiện `DELETE` trả `{ok: true}`.  
**Kiểm tra web:** `grep -r "PATCH\|PUT" server/` → rỗng.

---

## Tóm tắt hành động cần làm (không commit trong file này)
| # | Việc | File liên quan |
|---|------|----------------|
| 1 | Thay màu `#0066cc` → `#b3121b` | `styles.css` |
| 2 | Thêm helper format `DD/MM/YYYY` | `src/utils/date.js` (mới) |
| 3 | Đổi `table` → `card` grid | `Rooms.jsx`, `MySchedule.jsx` |
| 4 | Migration thêm cột `status` + seed | `server/db.js` |
| 5 | API `PATCH /api/bookings/:id` hủy | `server/index.js` |
| 6 | Xoá `owner: 'Nam'` mặc định | `BookingForm.jsx`, `MySchedule.jsx` |
| 7 | `BookingForm` chỉ cho chọn slot từ `timeSlots` | `BookingForm.jsx` |

---

> **Lưu ý:** File này chỉ ghi quyết định. Triển khai chi tiết nằm ở issue/PR tương ứng.