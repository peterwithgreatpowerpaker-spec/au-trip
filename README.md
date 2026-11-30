# 澳洲行程 PWA 部署说明

## 上线（任选一种，整个文件夹原样上传，不要只传 index.html）
- Cloudflare Pages：Workers & Pages → Create → Pages → Upload assets → 把整个文件夹拖进去 → 得到 xxx.pages.dev
- GitHub Pages：新建仓库 → 上传全部文件 → Settings → Pages → Branch: main / root
  ⚠ 免费版 GitHub Pages 要求仓库公开 = 任何人能看到你们的酒店、日期、预订人姓名

## 装到 iPhone
Safari 打开链接 → 分享 → 添加到主屏幕（必须用 Safari，微信内置浏览器不行）

## 出发前必做（离线准备）
在酒店/家里 WiFi 下打开 App，点「全部」再逐个点 D1–D9、四个区域按钮，每个区域放大浏览一遍。
看过的地图瓦片会被缓存，到大洋路没信号时也能显示。没看过的区域离线是空白。

## 改行程后更新
1. 改 index.html 里的 TRIP_DATA
2. 把 sw.js 第一行 VERSION 改个数字（如 v5.3-2）
3. 重新上传整个文件夹；手机端联网打开 App 两次即生效（或点 ↻）
