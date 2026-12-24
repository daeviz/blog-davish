---
title: "AI agent đọc server qua Davish (MCP), và chuyện ổ đĩa từ 89% xuống 75%"
description: "Davish 1.18 cho Claude Code, Codex, Cursor xem server của bạn qua MCP, chỉ đọc. Bài này nói cách bật, nó thấy được gì, và một buổi cùng agent tìm ra 8,5 GB build cache Docker bị kẹt."
date: 2026-12-24
author: "Dang Tran"
github: 87340193
draft: false
cover: ./cover.jpg
coverAlt: "AI agent đọc server qua MCP; ổ đĩa của davi-server trước 89%, sau 75%"
---

Davish 1.18 có thêm một mục trong Cài đặt: **AI agent (MCP)**. Bật lên, đánh dấu server, và agent bạn đang dùng (Claude Code, Codex, Cursor…) xem được các server đó qua Davish. Chỉ xem, không sửa được gì.

Đúng hôm phát hành, tôi thêm nó vào Claude Code rồi nhờ agent kiểm tra ổ đĩa một VPS đang đầy 89%. Cuối buổi còn 75%. Bài này kể cả hai: tính năng mới làm gì, và buổi hôm đó diễn ra thế nào.

> Tên máy trong bài và trong ảnh (`davi-server`, `davish-api`, `NAS`) là tên giả. Số liệu là thật.

## MCP trong Davish làm gì

MCP là cách chung để một AI agent gọi công cụ bên ngoài. Ở đây công cụ là Davish đang mở trên máy bạn: agent hỏi, Davish đọc server qua kết nối SSH đã có rồi trả lời.

![Sơ đồ: AI agent gọi Davish qua MCP, Davish đọc davi-server và davish-api đã đánh dấu, không đọc NAS vì không đánh dấu](./how-it-works.svg)

Agent có 11 tool, tất cả chỉ đọc:

- **Máy:** danh sách server, tổng quan (CPU, RAM, swap, tải), tiến trình, ổ đĩa.
- **Dịch vụ:** container và log của nó, dịch vụ systemd và journal.
- **Còn lại:** site nginx, cổng đang mở, cron.

Những giới hạn được đặt sẵn:

- **Tắt mặc định.** Bạn tự bật và tự đánh dấu từng server.
- Server phải **đang kết nối**, và Davish **không bị khóa**.
- Không có tool nào chạy lệnh tùy ý, ghi, đọc file hay dùng sudo.
- Mọi lệnh agent gây ra đều nằm trong **Nhật ký lệnh**.
- Davish không gọi nhà cung cấp AI nào và không mở cổng mạng.

Một điều cần nhớ: những gì tool trả về sẽ tới nhà cung cấp AI mà agent của bạn dùng. Log và dòng lệnh của tiến trình có thể chứa mật khẩu hay token, nên chỉ đánh dấu server bạn thấy ổn.

## Bật trong một phút

1. Mở **Cài đặt → AI agent (MCP)**, bật **Cho phép AI agent trên máy này**.
2. Đánh dấu các server agent được đọc.
3. Chép đoạn cấu hình cho agent của bạn.

![Cài đặt AI agent (MCP) trong Davish, với davi-server và davish-api được đánh dấu, NAS thì không](./settings-mcp.jpg)

Với Claude Code, đó là một dòng bắt đầu bằng `claude mcp add davish`: bấm **Sao chép** rồi dán vào terminal.

Hai chỗ tôi vấp phải:

- Lệnh trên chỉ có hiệu lực trong **thư mục đang đứng**. Muốn dùng ở mọi project thì thêm `-s user` ngay sau `add`.
- Tool chỉ được nạp ở **phiên mới**. Thêm xong thì mở lại Claude Code.

## Buổi dọn ổ đĩa

Nói rõ trước: vì vừa thêm xong và chưa mở phiên mới, buổi đó agent **chưa dùng tool MCP của Davish**, mà chạy lệnh qua SSH có sẵn trên máy tôi. Phần dưới sẽ so xem MCP thay được bước nào.

![Tóm tắt cuộc trò chuyện: hỏi ổ đĩa, nghi ngờ kết quả, tìm ra cache bị kẹt, dọn xong còn 75%](./chat.jpg)

*Đoạn chat được rút gọn, tên máy đã đổi.*

### Lần đầu, agent trả lời chưa đúng

`davi-server` có ổ 58 GB, đã dùng 89%, còn 6,5 GB. Agent tìm được vài file cũ, xóa hết cũng chỉ bớt vài phần trăm, và kết luận Docker gần như không dọn được: lệnh `docker system df` báo build cache 8 GB nhưng thu hồi được 0 B.

Tôi thấy không ổn, vì trước đó máy chỉ dùng khoảng 70%. Database không thể tăng nhanh vậy, còn backup thì đẩy hết sang NAS. Tôi nói lại đúng như thế.

### Lần hai, tìm ra thủ phạm

Máy có sẵn một script ghi dung lượng ổ đĩa 5 tiếng một lần. Agent lấy log đó dựng lại lịch sử:

![Biểu đồ ổ đĩa từ 25/11 đến 24/12: 73% lên 81% đầu tháng 12, có lúc 94% ngày 17/12, 90% ngày 24/12, còn 75% sau khi dọn](./disk-timeline.svg)

Rồi nó đối chiếu từng layer của Docker với image và container đang có. **31 thư mục, 8,5 GB, không thuộc về cái nào cả.** Đó là build cache của các lần `npm ci` và `apt-get install`, tạo từ 27/11 đến 23/12, khớp với những lần ổ đĩa nhảy lên.

![Trong 21,6 GB layer của Docker: image 12,1 GB, build cache kẹt 8,5 GB, container 1,0 GB](./docker-layers.svg)

Docker vẫn đánh dấu số cache này là "đang dùng", nên script dọn tự động chạy `prune` đều đặn mà giải phóng được 0%. Vì sao bị kẹt thì chúng tôi chưa chứng minh được. Khả năng cao là do các lần build lỗi hoặc bị hủy giữa chừng.

### Xử lý

Agent nêu cách làm và rủi ro, chờ tôi đồng ý rồi mới chạy:

1. `systemctl restart docker`
2. `docker builder prune -af`

Kết quả: **89% xuống 75%, trống 16 GB.** Cả 18 container chạy xuyên suốt, vì máy đã bật `live-restore` của Docker từ trước. Nếu máy bạn chưa bật, restart Docker sẽ dừng các container, nên kiểm tra trước:

`docker info -f '{{.LiveRestoreEnabled}}'`

Sau đó agent sửa luôn script theo dõi: dọn xong mà build cache vẫn trên 1 GB thì gửi cảnh báo, thay vì im lặng báo "đã dọn 0%".

## MCP thay được bước nào

Xong việc, tôi cho gọi thử tool MCP của Davish trên chính máy đó, rồi so lại:

| Bước | Qua MCP của Davish |
|---|---|
| Ổ đĩa đầy bao nhiêu | Được |
| Container nào đang chạy | Được |
| Script nào chạy định kỳ | Được, từ cron |
| Docker đã chạy bao lâu | Được, từ dịch vụ |
| Thư mục nào nặng, cache Docker bao nhiêu | Chưa, cần SSH |
| Đọc file log riêng của script | Không, MCP không đọc file |
| Restart Docker, dọn cache, sửa script | Không, và đó là chủ ý |

Tôi thấy ranh giới này hợp lý. Câu hỏi "máy có ổn không" là câu hỏi hằng ngày, và giờ agent trả lời được mà không cần cầm quyền chạy lệnh trên server. Còn việc xóa hay restart thì vẫn nên đi một đường riêng, có người đồng ý.

## Rút ra

- **Đừng dừng ở câu trả lời đầu tiên.** Agent đọc số liệu rất nhanh, nhưng người biết "trước đây chỉ có 70%" là bạn.
- **Prune báo 0 B không có nghĩa là không còn gì để dọn.** Nếu build cache lớn mà không thu hồi được, hãy nghĩ tới cache bị kẹt.
- **Ghi lại dung lượng theo thời gian.** Không có file log đó thì khó biết ổ đĩa tăng từ ngày nào.

Bạn cần Davish 1.18 trở lên, tải ở [davish.app](https://davish.app/). Nếu muốn MCP đọc thêm gì, ví dụ dung lượng Docker, cứ bình luận bên dưới.
