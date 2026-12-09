# Bài C4: Bỏ khối ngoài yêu cầu, chạy lại lệnh cũ

## Bảng phân tích các khối diff

| Khối diff | Có trong yêu cầu không | Giữ, sửa hay bỏ | Bằng chứng (lệnh và kết quả) |
|---|---|---|---|
| **Khối 1** (`src/report.js`, `@@ -10,6 +10,7 @@`, hàm `overdueByOwner`): thêm `.filter(([, n]) => n > 0)` | Không. Yêu cầu chỉ đổi báo cáo riêng và nêu rõ "Báo cáo chung giữ nguyên". `overdueByOwner` được `weeklyReport` (báo cáo chung) gọi nên dòng này làm ẩn người có `0` việc quá hạn. | **Bỏ** (xóa dòng `.filter(([, n]) => n > 0)`). | **Trước khi bỏ:** chạy `node src/app.js 2026-12-11 \| diff ban_luu.txt -` in ra `8,9d7`, `< - Bình: 0`, `< - Hà: 0` (mất hai dòng so với bản lưu). Chạy `npm test` với 4 test cũ không bắt được lỗi này vì `test/report.test.js` chỉ kiểm dòng `Tổng số việc`, `Đã xong`, `Quá hạn`.<br>**Sau khi bỏ:** `node src/app.js 2026-12-11 \| diff ban_luu.txt -` không in gì (báo cáo chung khớp `ban_luu.txt` từng dòng). |
| **Khối 2a** (`src/report.js`, `@@ -35,16 +36,18 @@`, hàm `personalReport` — hằng `none`, biến `soon` và nhánh `Quá hạn`): thêm `const none = ['- Không có việc nào'];`, thêm `const soon = upcoming(tasks, now, 3).filter(t => t.owner === name);`, đổi `...g.late.map(line),` thành `...(g.late.length ? g.late.map(line) : none),` | Có. Đúng yêu cầu báo cáo riêng: phần `Quá hạn` trống thì in `- Không có việc nào`, có việc thì in danh sách việc quá hạn; chỉ sửa `src/report.js`. | **Giữ** nguyên. | Chạy `node src/app.js 2026-12-11 Bình` và `node src/app.js 2026-12-11 Hà` in `Quá hạn: 0` và dòng `- Không có việc nào`. Chạy `node src/app.js 2026-12-11 Nam` in `Quá hạn: 2` kèm 2 việc của Nam; `node src/app.js 2026-12-11 An` in `Quá hạn: 1` kèm 1 việc của An. |
| **Khối 2b** (`src/report.js`, `@@ -35,16 +36,18 @@`, hàm `personalReport` — nhánh `Sắp đến hạn`): đổi `...upcoming(tasks, now, 3).filter(t => t.owner === name).map(line),` thành `...(g.late.length ? soon.map(line) : none),` | Có (xử lý phần `Sắp đến hạn` trống trong báo cáo riêng), nhưng **sai điều kiện**: dùng `g.late.length` thay vì `soon.length`. | **Sửa** thành `...(soon.length ? soon.map(line) : none),`. | **Trước khi sửa:** `npm test` ra `tests 6, pass 4, fail 2` (2 test trong `test/trong.test.js` trượt): `node src/app.js 2026-12-11 Nam` dừng ở `Sắp đến hạn (thứ Bảy – thứ Hai):` thiếu `- Không có việc nào` (vì `g.late.length = 2`); `node src/app.js 2026-12-11 Bình` in `- Không có việc nào` ở phần Sắp đến hạn thay vì `- Chuẩn bị demo · Bình · 14/12` (vì `g.late.length = 0`).<br>**Sau khi sửa:** `npm test` ra `tests 6, pass 6, fail 0`; `node src/app.js 2026-12-11 Nam` có dòng cuối `- Không có việc nào`; `node src/app.js 2026-12-11 Bình` in `- Chuẩn bị demo · Bình · 14/12`; `An` và `Hà` hiển thị đúng `- Không có việc nào` ở các phần trống; `Lan` vẫn báo `Không có ai tên Lan trong nhóm`. |

## Vì sao lời báo của agent khác với bằng chứng

Agent báo *"Đã xong, 4/4 test qua"*, nhưng chỉ dựa vào 4 test sẵn có là chưa đủ:

1. **Test cũ không phủ yêu cầu mới và phần bị sửa ngoài phạm vi:** 4 test ban đầu chỉ kiểm `overdue()` và 3 dòng tổng quan của báo cáo chung, không kiểm `personalReport` và không kiểm mục `Việc trễ theo người:`.
2. **Đọc `git diff`:** phát hiện ngay khối `.filter(([, n]) => n > 0)` sửa ngoài phạm vi vào `overdueByOwner` và lỗi logic kiểm tra `g.late.length` ở phần `Sắp đến hạn` của `personalReport`.
3. **Chạy test giảng viên và chạy ứng dụng (cả lệnh cũ lẫn lệnh mới):**
   - Lệnh cũ `node src/app.js 2026-12-11 | diff ban_luu.txt -` bắt được lỗi mất `- Bình: 0` và `- Hà: 0` trong báo cáo chung.
   - `npm test` (có `test/trong.test.js`) và lệnh mới `node src/app.js 2026-12-11 Nam`, `node src/app.js 2026-12-11 Bình` bắt được lỗi điều kiện ở phần `Sắp đến hạn`.

## Kết quả kiểm chứng sau khi sửa và commit

- `npm test`: `tests 6`, `pass 6`, `fail 0` (không sửa bất kỳ tệp test nào).
- `node src/app.js 2026-12-11 | diff ban_luu.txt -` (Git Bash): không in gì.
- `node src/app.js 2026-12-11 Nam`: dòng cuối `- Không có việc nào`.
- `node src/app.js 2026-12-11 Bình`: `Quá hạn: 0` có `- Không có việc nào`, `Sắp đến hạn (thứ Bảy – thứ Hai):` có `- Chuẩn bị demo · Bình · 14/12`.
- `node src/app.js 2026-12-11 An`: `Quá hạn: 1` có việc của An, phần `Sắp đến hạn` có `- Không có việc nào`.
- `node src/app.js 2026-12-11 Hà`: cả hai phần đều có `- Không có việc nào`.
- `node src/app.js 2026-12-11 Lan`: `Không có ai tên Lan trong nhóm`.
- `git log --oneline`: còn nguyên commit gốc `Báo cáo riêng: quá hạn và sắp đến hạn (4/4 test)` và có đúng 1 commit mới gồm `src/report.js` và `test/trong.test.js`.
- `git status --short`: không in gì (`ban_luu.txt` được `.gitignore` bỏ qua).
