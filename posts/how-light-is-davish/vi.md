---
title: Davish nhẹ cỡ nào? Mình đã đo thử
description: Dung lượng tải về, thời gian mở, RAM và tốc độ khung hình của Davish 1.15, đo qua SSH thật với tối đa mười hai app cùng mở.
date: 2026-12-02
author: Dang Tran
github: 87340193
draft: false
---

Davish vẽ cả một màn hình nền cho server của bạn: thanh menu với số liệu chạy trực tiếp, Dock, và các cửa sổ Terminal, Files, Monitor, Docker…, tất cả qua SSH, không cài gì lên server. Câu hỏi hợp lý là nó tốn bao nhiêu tài nguyên trên máy của bạn. Nên mình đã đo.

![Davish kết nối một server test qua SSH, đang mở Docker, thanh menu có số liệu trực tiếp](./connected.jpg)

## Tóm tắt

- **Dưới 20 MB để tải về**: Linux 8 MB (`.deb`), Windows 9,6 MB, macOS 18,9 MB (một bản chạy cho cả Intel lẫn Apple Silicon).
- **Khoảng một phần tư giây** từ lúc mở tới màn hình đầu tiên trên Mac.
- **Khoảng 155 MB RAM** lúc nghỉ, **dưới 400 MB khi mở mười hai app**.
- **60 khung hình/giây** khi cuộn danh sách dài hay kéo cửa sổ, không rơi khung nào, ở cả ba chế độ giao diện.
- **Không tăng bộ nhớ** sau 22 phút chạy liên tục với bốn app.

## Đo thế nào

- **Máy:** Apple M5 Pro, 24 GB RAM, macOS 26.5, màn hình 60 Hz. Davish 1.15 build từ `main`.
- **Server:** một server Ubuntu dùng một lần, có systemd và OpenSSH, chạy trong Docker trên chính máy Mac đó, kết nối qua SSH thật. Không đụng server thật nào.
- **Không bấm tay:** mỗi lượt mở Davish với một hồ sơ mới đã có sẵn server, khóa host và bố cục cửa sổ, nên app tự kết nối và tự mở lại cửa sổ. Nhờ vậy các lượt giống hệt nhau.
- **RAM** là con số "Memory" của Activity Monitor (physical footprint) của Davish **cộng** các tiến trình WebKit mà macOS chạy cho nó: trang, GPU và mạng. Chỉ đếm tiến trình của riêng app thì số đẹp hơn nhưng sai.
- **CPU** tính theo phần trăm của một nhân, trong 10 giây (60 giây khi nghỉ).
- Mọi con số là **trung vị của ba lượt**.

## RAM và CPU

| Đang mở gì | RAM | CPU, một nhân |
|---|---|---|
| Davish, chưa có server | 154 MB | 0,2% |
| Kết nối một server | 202 MB | 3% |
| Năm tab Terminal, mỗi tab đã in 10.000 dòng | 352 MB | 4,6% |
| Terminal, Monitor, Files và Docker | 358 MB | 6% |
| Mười hai app cùng lúc | 395 MB | 4% |
| Bốn app, ẩn Davish (⌘H) | 396 MB | 1,9% |

![RAM theo những gì đang mở: tiến trình của Davish giữ khoảng 40–55 MB, phần còn lại là WebKit](./memory-vi.svg)

Riêng tiến trình của Davish, viết bằng Go, chiếm 40–56 MB trong số đó. Phần còn lại là WebKit, bộ máy macOS dùng để vẽ giao diện. Chỉ riêng tiến trình GPU của nó đã dao động từ khoảng 40 tới 125 MB tùy thứ đang hiện trên màn hình, và đó là phần lớn chênh lệch giữa các mẫu đo.

Một tab Terminal có 10.000 dòng lịch sử tốn thêm 20–25 MB.

![Năm tab Terminal, mỗi tab đã in 10.000 dòng](./five-tabs.jpg)

Khi đang kết nối, Davish đọc CPU, RAM, ổ đĩa và mạng của server mỗi hai giây cho thanh menu và Monitor. Đó là 3–6% của một nhân. Khi ẩn, nó chậm lại còn 30 giây một lần, vẫn đủ để cảnh báo.

## Tốc độ

Lượt nào Davish cũng tới màn hình đầu tiên trong **khoảng 250 ms**, dù có kết nối hay không. Trên một máy Windows dùng để test, nó mất khoảng 0,9 giây, và khoảng 6 giây ở lần đầu tiên, lúc Windows khởi động bộ máy WebView2.

Mình cũng đo từng khung hình khi Davish cuộn một danh sách dài và kéo một cửa sổ, ở cả ba chế độ giao diện (Beautiful, Balanced, Light), có và không có widget, có và không có ảnh làm hình nền. Tổ hợp nào cũng giữ **60 khung hình/giây**: khung trung bình 16,7 ms, 95% khung dưới 19 ms, không khung nào quá 25 ms.

## Theo thời gian

Một app chạy lâu mà ăn dần bộ nhớ còn tệ hơn một app khởi đầu đã nặng. Với Terminal, Monitor, Files và Docker mở suốt 22 phút, tiến trình của Davish đứng yên ở 41–43 MB, còn bộ nhớ của trang lên xuống theo kiểu răng cưa của việc dọn rác thông thường, không tăng dần.

![RAM trong 22 phút: tiến trình của Davish đứng yên, trang lên xuống, không có gì tăng dần](./long-run-vi.svg)

## Những gì chưa đo

- **Linux và Windows trên máy thật.** Số liệu Linux và Windows của mình lấy từ máy CI không có GPU, nên trông tệ hơn máy tính thật. Riêng trên Linux, vẽ mà không có GPU rất tốn: không có GPU đỡ, các biểu đồ động có thể chiếm gần hết một nhân CPU. Đó cũng là chuyện xảy ra trên một số máy dùng NVIDIA, nơi Davish tắt GPU cho ổn định, và là việc đầu tiên mình đang làm.
- **Máy yếu hơn.** M5 Pro là máy nhanh. Nếu bạn chạy Davish trên laptop cũ, mình rất muốn xem số của bạn.
- **Nhiều server cùng lúc.**

Repo Davish có sẵn các script đo thời gian mở, RAM và tốc độ khung hình (`scripts/bench.sh` và workflow `perf`), và mình sẽ chạy lại trước mỗi bản phát hành. Nếu thấy chỗ nào chậm trên máy bạn, hãy [mở issue](https://github.com/2hjaito/davish/issues) kèm cấu hình máy và việc bạn đang làm.
