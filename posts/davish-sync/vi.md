---
title: "Đồng bộ trong Davish: tùy chọn, mã hóa đầu cuối, và davish.app giờ đã có máy chủ riêng"
description: "Đồng bộ giúp các máy của bạn có cùng danh sách server, cài đặt và lệnh đã lưu. Nó hoàn toàn tùy chọn, máy chủ không đọc được dữ liệu, và đây là cách nó được giữ an toàn."
date: 2026-12-16
author: "Dang Tran"
github: 87340193
draft: false
cover: ./cover.jpg
coverAlt: "Hai máy tính nối với nhau qua một ổ khóa: đồng bộ giữa các máy, mã hóa đầu cuối"
---

Davish từ đầu đã là app **local-first**: mọi server, cài đặt và lệnh đã lưu nằm trên máy của bạn, và app chạy đầy đủ mà không cần tài khoản nào. Điều đó không đổi.

Cái mới là: nếu bạn dùng Davish trên nhiều máy, giờ có một cách để các máy đó giữ **cùng một danh sách server, cùng cài đặt và cùng các lệnh đã lưu**, mà không phải xuất file rồi chép qua lại. Đó là đồng bộ (sync). Bài này nói nó làm gì, không làm gì, và vì sao máy chủ của Davish không đọc được dữ liệu của bạn.

## Đồng bộ là tùy chọn, không bắt buộc

Nói rõ trước:

- **Không cần tài khoản để dùng Davish.** Không đăng nhập thì không có gì thay đổi: app không gửi một request nào tới máy chủ đồng bộ, không đọc gì trong keychain cho việc đồng bộ.
- **Tài khoản chỉ để giữ các máy giống nhau.** Nó không mở khóa tính năng nào, không phải điều kiện để kết nối server.
- **Có công tắc để tắt hẳn** mọi tính năng tài khoản trong app.
- Muốn mang cấu hình sang máy khác mà không dùng tài khoản thì vẫn có **File → Xuất cấu hình ra file mã hóa…** (file `.davish`), như trước.

![Trang đăng nhập davish.app, ghi rõ tài khoản là tùy chọn](./sign-in.jpg)

## Cái gì được đồng bộ, cái gì không bao giờ

**Được đồng bộ**, từng mục một chứ không phải cả file:

- **Server**: tên, địa chỉ, người dùng, nhóm, thẻ, máy nhảy, lệnh proxy.
- **Một số cài đặt giao diện**, theo danh sách cho phép. Cài đặt nào chưa được xếp loại là "được đồng bộ" thì không đi đâu cả.
- **Lệnh đã lưu.**

**Không bao giờ rời khỏi máy của bạn:**

- Mật khẩu, passphrase của khóa SSH, khóa riêng. Server dùng mật khẩu sẽ hỏi lại mật khẩu trên máy mới.
- Fingerprint của host key. Host key đổi luôn là cảnh báo đỏ, dữ liệu đồng bộ không bao giờ được coi là bằng chứng key đúng.
- Những cài đặt bảo vệ app: khóa app, hỏi mật khẩu sudo, cập nhật.

Và những gì đến từ máy khác cũng không được tin mù quáng:

- **Lệnh đã lưu đến qua đồng bộ không bao giờ tự chạy**, chỉ chạy khi bạn bấm.
- **Lệnh proxy đến qua đồng bộ phải được bạn xác nhận** ở lần kết nối đầu, như khi nhập từ file.
- **Xóa có giới hạn**: một lần đồng bộ không thể xóa hàng loạt, bản bị thay được giữ lại và có Undo.
- App cho xem trước **chính xác những gì sẽ được gửi đi**.

## Bảo mật: máy chủ chỉ giữ những khối dữ liệu nó không đọc được

Đồng bộ được mã hóa **đầu cuối**: dữ liệu được khóa trên máy bạn trước khi gửi, và chỉ mở được trên máy của bạn.

- **Passphrase đồng bộ khác mật khẩu đăng nhập.** Mật khẩu đăng nhập để vào tài khoản, quên thì đặt lại qua e-mail. Passphrase để mở dữ liệu, và **không bao giờ được gửi lên máy chủ**.
- **Secret Key**: lần đầu bật đồng bộ, app tạo một khóa ngẫu nhiên 128 bit, cất trong keychain của từng máy, cũng không bao giờ gửi lên máy chủ. Khóa dùng để mở dữ liệu cần **cả passphrase lẫn Secret Key** (Argon2id, rồi HKDF). Nhờ vậy, kể cả khi ai đó lấy được bản sao cơ sở dữ liệu của máy chủ, họ cũng không thể ngồi đoán passphrase: họ còn phải đoán thêm 128 bit ngẫu nhiên.
- **Từng mục được mã hóa riêng** bằng XChaCha20-Poly1305. Loại mục, tên host và mọi trường đều nằm bên trong phần đã mã hóa. Máy chủ chỉ thấy một id ngẫu nhiên, kích thước (đã được làm tròn lên theo bậc để không lộ nhiều), số phiên bản và thời điểm.
- **Không sửa lén được.** Một mục bị sửa, bị chuyển sang id khác, phiên bản khác hay tài khoản khác sẽ không mở được, và app bỏ qua nó thay vì ghi đè dữ liệu của bạn.
- **Không tráo khóa được.** Mỗi máy ghi nhớ khóa nó đã kiểm tra. Nếu máy chủ, hay ai đó chiếm được tài khoản, đưa ra một khóa khác mà không có bằng chứng ký bằng khóa cũ, mọi máy đang liên kết sẽ dừng đồng bộ, không ghi và không gửi gì.

Hai thứ bạn cần giữ cẩn thận, in ra hoặc cất offline, nằm trong **Emergency Kit** hiện ra một lần khi bật đồng bộ: **Secret Key** và **recovery key**.

> Nếu mất cả passphrase lẫn recovery key, Davish **không thể khôi phục** dữ liệu đồng bộ. Đó là cái giá của việc máy chủ không đọc được gì. Dữ liệu gốc vẫn nằm nguyên trên các máy của bạn.

Thêm vài lớp nữa ở phía tài khoản:

- **Máy mới đăng nhập thì các máy khác được báo**, và hiện trong danh sách thiết bị. Thiết bị lạ thì đăng xuất nó từ một máy khác, rồi đổi khóa để những gì ghi sau đó nó không đọc được nữa.
- **Xác minh hai bước** bằng app xác thực (Google Authenticator, 1Password, Authy…) cho đăng nhập trên web. Không có SMS, không gửi mã qua e-mail. Có 10 mã khôi phục, mỗi mã dùng một lần.
- Một máy đã bị lấy cắp thì vẫn giữ những gì nó đã tải về. Đổi khóa chỉ bảo vệ những gì ghi **sau** đó. App nói rõ điều này, không hứa hơn.

## davish.app giờ đã có máy chủ riêng

Để làm được đồng bộ, davish.app không còn chỉ là một trang tĩnh. Phía sau là `api.davish.app`, một máy chủ riêng chạy PostgreSQL, có sao lưu mỗi ngày. Những gì đang chạy trên đó:

- **Tài khoản**: đăng ký bằng e-mail, hoặc tiếp tục với GitHub. Mật khẩu được băm bằng Argon2id. Có xác minh hai bước, danh sách thiết bị, tải dữ liệu tài khoản về, và xóa tài khoản.
- **Trang cá nhân công khai**, nếu bạn muốn: `davish.app/u/<tên>`, với ảnh, vài dòng giới thiệu và các liên kết. Mặc định là riêng tư. Trang công khai không bao giờ hiện e-mail, thiết bị hay bất cứ thứ gì được đồng bộ.

![Một trang cá nhân công khai trên davish.app](./profile.jpg)

- **Bình luận** dưới mỗi bài blog, mỗi phiên bản trong changelog và mỗi trang tài liệu: trả lời một cấp, sửa, xóa, báo cáo. Bình luận bị ba tài khoản báo cáo sẽ tự ẩn chờ xem lại.

![Phần bình luận dưới một bài blog](./comments.jpg)

- **Blog viết bằng GitHub**: ai cũng có thể viết bài cho blog này, ngay trong một issue của [daeviz/blog-davish](https://github.com/daeviz/blog-davish), kéo ảnh vào như bình thường. Bài được duyệt rồi mới đăng, và hiện trên trang cá nhân của người viết.

Máy chủ biết những gì về bạn: e-mail, số thiết bị và tên của chúng, có bao nhiêu mục đồng bộ và lúc nào bạn đồng bộ. Không biết nội dung bất kỳ server, cài đặt hay lệnh nào. Log không giữ nội dung request, token, mật khẩu, cũng không giữ đầy đủ địa chỉ IP.

## Khi nào dùng được

Phần lõi của đồng bộ đã xong và đang được thử trước khi mở. Nó sẽ có trong bản beta sắp tới, ở **Cài đặt → Tài khoản**: đăng nhập, xác nhận trên trình duyệt nơi bạn đã đăng nhập davish.app, đặt passphrase, cất Emergency Kit, xong. Bạn không cần xuất, xóa hay "bắt đầu lại" gì cả, dữ liệu hiện có trên máy được giữ nguyên.

Có câu hỏi hoặc thấy chỗ nào chưa ổn trong cách làm trên, cứ bình luận ngay bên dưới.
