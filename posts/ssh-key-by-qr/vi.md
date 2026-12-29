---
title: "Gửi khóa SSH từ máy tính sang điện thoại, bằng mã QR và 6 con số"
description: "Davish trên điện thoại cần một khóa mới đăng nhập được. Giờ bạn gửi khóa từ máy tính sang: quét mã, gõ 6 số của điện thoại vào máy tính, xong. Bài này kể cách nó bảo đảm khóa tới đúng điện thoại của bạn, không phải của ai khác."
date: 2026-12-29
author: "Dang Tran"
github: 87340193
draft: false
---

Từ bản 1.19, Davish chạy trên Android và iOS: cùng app với bản desktop, sắp xếp lại cho màn hình nhỏ. Chuyển server sang chỉ cần một mã QR (**Tất cả server → Gửi sang điện thoại**). Nhưng mã đó cố ý không mang mật khẩu hay khóa nào, nên trên điện thoại mới, việc đầu tiên bạn vướng là: *điện thoại này đăng nhập bằng gì?*

Trước giờ có hai cách: tạo khóa trên điện thoại rồi đưa lên từng server, hoặc tự chép file khóa sang. Cả hai đều chạy được, nhưng chẳng ai muốn làm việc đó trên điện thoại, và lần chạy đầu tiên trên iPhone thật cho thấy đúng như vậy. Nên giờ có thêm cách thứ ba.

## Gửi khóa trong bốn bước

1. Trên máy tính, mở **Khóa SSH → Trên máy này**, chọn khóa rồi chọn **Gửi sang điện thoại**. Một mã QR hiện ra trong 3 phút.
2. Trên điện thoại, mở **Khóa SSH → Trên máy này**, chạm nút máy ảnh rồi quét. Điện thoại hiện 6 số.
3. Máy tính cho biết điện thoại nào đang xin nhận. Gõ 6 số của nó rồi bấm **Gửi khóa**.
4. Khóa hiện trên điện thoại. Dùng cho server như mọi khóa khác.

![Mã trên máy tính: không chứa khóa](./1-qr.jpg)

![Máy tính gọi tên điện thoại và chờ 6 số của nó](./2-confirm.jpg)

![Đã gửi](./3-sent.jpg)

## Vì sao khóa không thể tới nhầm điện thoại

Khóa SSH riêng là thứ bạn ít muốn gửi nhầm chỗ nhất, nên thiết kế bắt đầu từ đó. Không có bí mật nào giấu trong Davish mà chỉ "app thật" biết: mã nguồn công khai, thứ gì giấu trong app thì ai cũng đọc được. An toàn đến từ các khóa sinh riêng cho từng lần gửi, và từ chính bạn.

- **Mã QR không chứa khóa.** Nó chỉ chứa mã một ô dùng một lần, một bí mật ngẫu nhiên, và một khóa công khai máy tính sinh riêng cho lần gửi này.
- **Điện thoại phải chứng minh đã quét mã.** Nó trả lời bằng khóa dùng một lần của nó, kèm một dấu tính từ bí mật trong mã. Trả lời không có dấu đó thì bị từ chối.
- **Bạn gõ 6 số, không bấm Duyệt.** Hai bên tính ra cùng 6 số từ hai khóa dùng một lần. Một điện thoại không phải cái trên tay bạn, hay bất cứ thứ gì chen vào giữa, sẽ hiện số khác. Sai 3 lần thì dừng.
- **Có thiết bị thứ hai là dừng.** Nếu ai khác quét cùng mã (mã hiện trên màn hình, ai đó chụp lại), máy tính dừng, không gửi gì và báo mã có thể đã bị nhìn thấy.
- **Chỉ khi đó khóa mới được mã hóa**, bằng XChaCha20-Poly1305, cho đúng khóa dùng một lần của điện thoại đó. Nó đi qua davish.app, nơi chỉ thấy một ô, hai khóa công khai và bản mã, giữ trong bộ nhớ tối đa 3 phút, và không đọc được khóa. Việc này không cần tài khoản.
- Khóa có passphrase thì vẫn giữ passphrase; điện thoại hỏi khi dùng khóa.

## Có phải cách an toàn nhất?

Không, và app nói rõ điều đó. Khóa tạo ngay trên điện thoại thì không bao giờ rời máy: chỉ nửa công khai của nó lên server. Gửi khóa là đường tắt khi khóa mà server đã tin đang nằm trên máy tính của bạn. Cả hai cách đều có, chọn theo từng khóa.

## Ở đâu

Từ bản 1.20.0, trong Khóa SSH ở cả hai phía. Hướng dẫn từng bước có ảnh ở trang docs: [Kết nối từ điện thoại](https://davish.app/vi/docs/start/phone/). Thiết kế ghi trong ADR 0053 của repo Davish, code ở `internal/keyx`.
