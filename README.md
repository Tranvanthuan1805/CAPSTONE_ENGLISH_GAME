# Phòng game IELTS

Sáu game ôn IELTS chạy trên trình duyệt, dùng chung một ngân hàng câu hỏi. HTML, CSS và JavaScript thuần, không cần cài đặt hay build.

| Game | File |
|---|---|
| Ca thu ngân | `game-cashier.js` |
| Giữ vườn | `game-garden.js` |
| Đại chiến ném đá | `game-rocks.js` |
| Lửa và Nước | `game-cave.js` |
| 15 bậc tới Band 9 | `game-ladder.js` |
| Đua xe công thức (3D) | `game-racing.js`, `racing-models.js` |

- `index.html`: giao diện
- `app.js`: trang chủ, hộp thiết lập
- `bank.js`: trang Ngân hàng câu hỏi (nhập file, xem trước, tìm, lọc)
- `sheet-reader.js`: đọc .xlsx, .csv, .tsv và nhận diện cột ngay trên trình duyệt
- `core.js`: khung chung (hỏi đáp, âm thanh, điểm, kết quả)
- `sprites.js`: nhân vật và con vật
- `img/`: ảnh khách mua hàng (Ca thu ngân), cậu học sinh (15 bậc tới Band 9), ảnh bìa đua xe
- `questions.js`: ngân hàng câu hỏi
- `three.min.js`: thư viện 3D three.js r149 (giấy phép MIT), chỉ tải khi mở game đua xe

## Chạy trên máy

Mở `index.html`, hoặc chạy `npx serve .`

## Thêm câu hỏi cho mọi người chơi

Thêm dòng vào `questions.js`, đáp án đúng luôn viết đầu tiên, câu có 2 hoặc 3 lựa chọn thì để trống cột sai còn thừa:

```
V2|Câu hỏi|Đáp án đúng|Sai 1|Sai 2|Sai 3|Vì sao đúng|Vì sao sai 1|Vì sao sai 2|Vì sao sai 3
```

Chữ đầu: V từ vựng, G ngữ pháp, P paraphrase, R reading. Số: 1 band 4–5, 2 band 5.5–6.5, 3 band 7+.

## Triển khai lên Vercel

Import repo, Framework Preset chọn **Other**, để trống Build Command và Output Directory.

## Hiển thị trên các thiết bị

Khung chơi luôn vừa một màn hình, có ba bố cục: xếp dọc (điện thoại dọc, máy tính bảng dọc), hai cột (máy tính, máy tính bảng ngang) và ngang thấp (điện thoại xoay ngang). Máy cảm ứng có nút lái trên màn hình; máy tính dùng bàn phím. Cỡ đã thử: từ 280x653 tới 1920x1080.
