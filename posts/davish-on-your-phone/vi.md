---
title: "Davish đã có trên điện thoại: Android và iOS"
description: "Từ bản 1.19, Davish chạy trên Android và iOS. Bài này chỉ cách cài, chuyển danh sách server từ máy tính sang bằng mã QR, rồi cho điện thoại một khóa SSH để đăng nhập."
date: 2026-12-28
author: "Dang Tran"
github: 87340193
draft: false
cover: ./cover.jpg
coverAlt: "Davish trên điện thoại: màn hình chào, quét mã QR từ máy tính, và màn hình chính của một server"
---

Từ bản 1.19, Davish có thêm app cho **Android và iOS**. Vẫn là những app bạn quen trên máy tính (Terminal, Files, Monitor, Docker, log, Database…), sắp xếp lại cho màn hình nhỏ. Vẫn chỉ cần SSH, và vẫn không cài gì lên server.

Đây là bản xem trước. Bài này đi từ lúc cài app tới lúc điện thoại đăng nhập được server bằng khóa của riêng nó.

## Tải và cài

### Android

Cần Android 8 trở lên, máy 64-bit. Mở bài này trên điện thoại rồi bấm:

**[Tải Davish 1.20.0 cho Android (APK, 43 MB)](https://github.com/2hjaito/davish/releases/download/v1.20.0/Davish-v1.20.0-android.apk)**

Tải xong thì mở file. Android hỏi một lần để cho phép cài app từ trình duyệt. Davish chưa có trên Google Play; những bản sau, app tự báo và cài đè lên khi bạn đồng ý. Bản mới hơn 1.20.0, nếu có, nằm ở [trang phát hành](https://github.com/2hjaito/davish/releases/latest).

**Dùng F-Droid?** Trên điện thoại đã cài [F-Droid](https://f-droid.org), bấm **[Thêm repo Davish](https://fdroid.link/#https://daeviz.github.io/fdroid-davish/repo?fingerprint=5670731583454E2C5FCC6BA112C8C4BA4F00680D8162C080A2ABCD3FEE8E64D8)** rồi tìm "Davish" để cài. Từ đó F-Droid báo khi có bản mới. Đây là repo riêng của Davish, không phải kho chính của F-Droid; APK trong đó giống hệt file ở trên, nên đã cài từ file thì vẫn cập nhật được qua F-Droid.

Muốn chắc file là của dự án, chạy `apksigner verify --print-certs` với file APK trên máy tính. SHA-256 của chứng chỉ phải là:

```text
9fe61a364198d7d2fe7898475c25462d33450f3019b7c725e55cfca2a6d363b3
```

### iOS

Bạn cần iOS 16 trở lên. Davish chưa có trên App Store, nên bạn phải tự ký app bằng một Apple ID:

1. Trên máy tính, tải [Davish 1.20.0 cho iOS (IPA, 12 MB)](https://github.com/2hjaito/davish/releases/download/v1.20.0/Davish-v1.20.0-ios-unsigned.ipa) và cài [Sideloadly](https://sideloadly.io/).
2. Cắm iPhone, kéo file IPA vào Sideloadly, nhập Apple ID rồi bấm **Start**. Nên dùng một Apple ID phụ.
3. Trên iPhone, vào **Cài đặt → Cài đặt chung → Quản lý VPN & thiết bị** và tin cậy Apple ID đó. Nếu iOS đòi **Chế độ nhà phát triển**, bật nó trong **Cài đặt → Quyền riêng tư & Bảo mật**.

Với Apple ID miễn phí, chữ ký có hạn 7 ngày. Hết hạn thì bấm Start lần nữa với cùng file; server và khóa trong app vẫn còn.

Nếu iPhone của bạn đang cài bản 1.19.0, hãy thay bản mới: bản đó mở lên chỉ có màn hình đen. Từ 1.19.1 đã hết lỗi này.

## Chuyển server sang bằng mã QR

Máy tính cũng cần Davish 1.19 trở lên. Ảnh máy tính trong bài chụp trên bản 1.20.0.

1. Trên máy tính, mở **Tất cả server** và chọn **Gửi sang điện thoại**, nút mũi tên hướng lên ở góc trên bên phải cửa sổ. Một mã QR hiện ra.
2. Trên điện thoại, chọn **Quét từ máy tính** ở màn hình chào rồi đưa camera vào mã. Nếu đã có server trong app, mở **Tất cả server** và chạm biểu tượng máy ảnh.

![Trên máy tính: cửa sổ Tất cả server, nút Gửi sang điện thoại nằm trong hàng nút ở góc trên bên phải](./1-desk-servers.jpg)

![Trên máy tính: mã QR chứa danh sách server](./1-desk-servers-qr.jpg)

![Trên điện thoại: màn hình chào, quét mã, rồi server hiện ở màn hình chính](./2-phone-servers.jpg)

Mã chứa tên, địa chỉ và user của các server, kèm các máy nhảy chúng cần. Nó **không chứa** mật khẩu, passphrase hay khóa. Dù vậy, đừng chụp màn hình mã rồi đăng lên đâu: ai quét được cũng biết địa chỉ server của bạn.

**Muốn mang cả cài đặt và lệnh đã lưu?** Mã QR chỉ chuyển server. Phần còn lại đi qua đồng bộ (beta, tùy chọn): đăng nhập cùng một tài khoản davish.app trên hai máy và bật đồng bộ trong **Cài đặt → Tài khoản**. Dữ liệu được mã hóa trước khi rời máy; mật khẩu và khóa riêng không bao giờ được đồng bộ.

## Cho điện thoại một khóa SSH

Server đã có trên điện thoại, nhưng điện thoại chưa có gì để đăng nhập. Cách nên dùng là tạo một khóa ngay trên điện thoại, vì khóa riêng đó không bao giờ rời máy.

**Bước 1: đăng nhập một lần bằng mật khẩu.** Mở server và nhập mật khẩu khi được hỏi. Nếu trên máy tính server này dùng khóa, hãy chạm và giữ nó trong **Tất cả server**, chọn **Sửa**, rồi tạm chuyển sang **Mật khẩu**.

**Bước 2: tạo khóa.** Mở **Khóa SSH → Trên máy này**, bấm **+** rồi chọn **Tạo key trên máy này**. Giữ loại Ed25519, đặt tên, thêm passphrase nếu muốn.

![Tạo khóa trên điện thoại](./3-phone-key-make.jpg)

**Bước 3: đưa khóa lên server.** Chạm vào khóa vừa tạo và chọn **Đưa lên server**. Davish cho xem lệnh trước, bạn xác nhận thì mới chạy. Sau đó bấm **Dùng để đăng nhập server này**.

![Xem lệnh trước khi thêm khóa, rồi dùng khóa để đăng nhập](./4-phone-key-server.jpg)

Xong. Từ giờ điện thoại vào server bằng khóa của nó. Mất điện thoại thì xóa đúng khóa đó trong **Khóa SSH → Đăng nhập server** từ máy tính, các máy khác không bị ảnh hưởng.

### Server không cho đăng nhập bằng mật khẩu

1. Trên điện thoại, tạo khóa như bước 2, chạm vào nó và chọn **Copy public key**. Gửi dòng đó sang máy tính bằng cách nào cũng được, vì public key không phải bí mật.
2. Trên máy tính, kết nối server, mở **Khóa SSH → Đăng nhập server**, bấm **+** và dán vào.
3. Trên điện thoại, chạm vào khóa và chọn **Dùng để đăng nhập server này**.

## Gửi khóa từ máy tính sang bằng mã QR

Nếu máy tính đã có khóa mà server nhận, bạn gửi thẳng được khóa đó sang điện thoại. Tính năng này mới có từ bản **1.20.0**, và cả máy tính lẫn điện thoại đều cần bản này. Không cần tài khoản davish.app.

**Bước 1: chọn khóa trên máy tính.** Mở **Khóa SSH → Trên máy này**, chọn khóa rồi chọn **Gửi sang điện thoại**.

![Trên máy tính: chọn một khóa trong Khóa SSH, có nút Gửi sang điện thoại](./6-desk-key-pick.jpg)

Một mã QR hiện ra trong 3 phút.

![Trên máy tính: mã QR để gửi khóa, trong mã không có khóa](./7-desk-key-qr.jpg)

**Bước 2: quét trên điện thoại.** Mở **Khóa SSH → Trên máy này**, chạm nút máy ảnh và quét mã. Điện thoại hiện 6 số.

![Điện thoại quét mã rồi hiện 6 số](./5-phone-key-receive.jpg)

**Bước 3: gõ 6 số trên máy tính.** Máy tính cho biết điện thoại nào đang xin nhận. Gõ 6 số của nó rồi bấm **Gửi khóa**.

![Trên máy tính: gõ 6 số đang hiện trên điện thoại](./6-desk-key-confirm.jpg)

![Trên máy tính: đã gửi khóa tới điện thoại](./8-desk-key-sent.jpg)

Khóa hiện trên điện thoại và dùng được cho server như mọi khóa khác.

### Vì sao khóa không thể tới nhầm điện thoại

Khóa SSH riêng là thứ bạn ít muốn gửi nhầm chỗ nhất, nên thiết kế bắt đầu từ đó. Không có bí mật nào giấu trong Davish mà chỉ "app thật" biết: mã nguồn công khai, thứ gì giấu trong app thì ai cũng đọc được. An toàn đến từ các khóa sinh riêng cho từng lần gửi, và từ chính bạn.

- **Mã QR không chứa khóa.** Nó chỉ chứa mã một ô dùng một lần, một bí mật ngẫu nhiên, và một khóa công khai máy tính sinh riêng cho lần gửi này.
- **Điện thoại phải chứng minh đã quét mã.** Nó trả lời bằng khóa dùng một lần của nó, kèm một dấu tính từ bí mật trong mã. Trả lời không có dấu đó thì bị từ chối.
- **Bạn gõ 6 số, không bấm Duyệt.** Hai bên tính ra cùng 6 số từ hai khóa dùng một lần. Một điện thoại không phải cái trên tay bạn, hay bất cứ thứ gì chen vào giữa, sẽ hiện số khác. Sai 3 lần thì dừng.
- **Có thiết bị thứ hai là dừng.** Nếu ai khác quét cùng mã (mã hiện trên màn hình, ai đó chụp lại), máy tính dừng, không gửi gì và báo mã có thể đã bị nhìn thấy.
- **Chỉ khi đó khóa mới được mã hóa**, bằng XChaCha20-Poly1305, cho đúng khóa dùng một lần của điện thoại đó. Nó đi qua davish.app, nơi chỉ thấy một ô, hai khóa công khai và bản mã, giữ trong bộ nhớ tối đa 3 phút, và không đọc được khóa. Việc này không cần tài khoản.
- Khóa có passphrase thì vẫn giữ passphrase; điện thoại hỏi khi dùng khóa.

### Có phải cách an toàn nhất?

Không, và app nói rõ điều đó. Khóa tạo ngay trên điện thoại thì không bao giờ rời máy: chỉ nửa công khai của nó lên server. Gửi khóa là đường tắt khi khóa mà server đã tin đang nằm trên máy tính của bạn. Cả hai cách đều có, chọn theo từng khóa.

## Gặp lỗi hay cần thêm chi tiết?

Hướng dẫn đầy đủ nằm ở trang [Kết nối từ điện thoại](https://davish.app/vi/docs/start/phone/). Vì đây là bản xem trước, rất mong bạn [mở issue](https://github.com/2hjaito/davish/issues) khi thấy chỗ nào chưa ổn, kèm tên máy và phiên bản Android hoặc iOS.

Thiết kế của phần gửi khóa ghi trong ADR 0053 của repo Davish, code ở `internal/keyx`.
