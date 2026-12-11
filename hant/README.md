# 室內設計 App · GitHub Pages 靜態版

在線使用（簡體）：<https://2328956238.github.io/interior-app/>
繁體版：<https://2328956238.github.io/interior-app/hant/>

安卓 APK：<https://2328956238.github.io/interior-app/interior-design-v0.3.apk>（46 KB WebView 殼，頁面仍從本站加載；v0.3 支持拍照/相冊）

手機安裝：安卓 Chrome 打開上面的網址 → 菜單 →「安裝應用 / 添加到主屏幕」；或下載 APK 安裝（允許安裝未知應用）。

## 登錄

| 身份 | PIN | 權限 |
|---|---|---|
| 管理員 | `8888` | 全部，含報價、成本、毛利、客戶聯繫方式 |
| 師傅 / 總負責人 | `6666` | 施工、工序、圖紙、驗收；**看不到價格** |

師傅登錄後可選身份：立先生（總負責人）、雄師傅、麥揮濠、陳水電、黃師傅、李師傅。

演示項目：火炭駿景園 2 座 19 樓 E 室，26 張工作卡，6 張已完成，水電進行中，鋁窗逾期。

## 說明

- 這是純靜態版：數據隨網頁下載，修改保存在當前瀏覽器；換設備不同步。
- 價格由前端接口層按角色過濾，屬於演示級隔離；正式版用 Node 服務端脫敏。
- WhatsApp **沒有連接**，只在「通知」裡排隊、預覽、模擬發送；接口 `/api/messages`、`/send`、`/reset` 保留。
- 源碼與 Node 服務版在同一臺電腦的 `interior-app/` 目錄，本倉庫只放構建產物 `dist/`。

## 重新發布

```powershell
cd interior-app
node scripts/build-static.mjs
$env:GITHUB_TOKEN = "<your-token>"
node scripts/deploy-github.mjs --owner 2328956238 --repo interior-app
```
