# 室内设计 App · GitHub Pages 静态版

在线使用（简体）：<https://2328956238.github.io/interior-app/>
繁體版：<https://2328956238.github.io/interior-app/hant/>

安卓 APK：<https://2328956238.github.io/interior-app/interior-design-v0.3.apk>（46 KB WebView 壳，页面仍从本站加载；v0.3 支持拍照/相册）

手机安装：安卓 Chrome 打开上面的网址 → 菜单 →「安装应用 / 添加到主屏幕」；或下载 APK 安装（允许安装未知应用）。

## 登录

| 身份 | PIN | 权限 |
|---|---|---|
| 管理员 | `8888` | 全部，含报价、成本、毛利、客户联系方式 |
| 师傅 / 总负责人 | `6666` | 施工、工序、图纸、验收；**看不到价格** |

师傅登录后可选身份：立先生（总负责人）、雄师傅、麦挥濠、陈水电、黄师傅、李师傅。

演示项目：火炭骏景园 2 座 19 楼 E 室，26 张工作卡，6 张已完成，水电进行中，铝窗逾期。

## 说明

- 这是纯静态版：数据随网页下载，修改保存在当前浏览器；换设备不同步。
- 价格由前端接口层按角色过滤，属于演示级隔离；正式版用 Node 服务端脱敏。
- WhatsApp **没有连接**，只在「通知」里排队、预览、模拟发送；接口 `/api/messages`、`/send`、`/reset` 保留。
- 源码与 Node 服务版在同一台电脑的 `interior-app/` 目录，本仓库只放构建产物 `dist/`。

## 重新发布

```powershell
cd interior-app
node scripts/build-static.mjs
$env:GITHUB_TOKEN = "<your-token>"
node scripts/deploy-github.mjs --owner 2328956238 --repo interior-app
```
