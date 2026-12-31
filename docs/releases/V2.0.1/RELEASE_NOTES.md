# DDL-19 V2.0.1 正式版 — 移动端兼容性修复

**版本名称：** DDL-19 V2.0.1 正式版。版本号 `2.0.1`，标签 `v2.0.1`，整理分支 `fix/mobile-v2.0.1`，日期 2026-12-31。

> **仅用于虚拟教学和电工实操考试复习。未经专业教师现场核验，不得作为真实 220V 或 380V 电气接线依据。** 本版是移动兼容修复，不是照片级/实物测绘级模型或完整工业物理电气仿真。

## 发布状态

- 用户已确认同一台红米手机的 Google Chrome 与系统默认浏览器**竖屏布局**通过真机验收。
- 本版本以 **预发布 Release** 供继续验收，等待用户确认其余真机功能正常并明确批准发布。
- 在获得批准前：不合并 Pull Request 到 `main`、不将 Release 提升为正式最新、不更新 GitHub Pages。现有 [线上地址](https://cuangying.github.io/DDL19-3D-Lab/) 仍由 R2 `main` 提供，不能用它代替 V2.0.1 验片。
- 保留 `v1.0.1`、`v2.0-r2` 标签/Release、历史提交与所有旧资产；未 force push。

## 本版内容

### 1. 移动视口与布局修复

- 新增 `responsive.mjs`：根据布局/可视视口、初始倍率、屏幕与触控信号修复部分手机浏览器“屏窄但布局宽”导致的竖屏双列裁切；保留标准手机单列、普通桌面双列、原 viewport meta 与浏览器缩放。
- `style.css`：加入窄屏可换行/最小宽度约束、宽布局单列与适屏变量、横屏工作单内部滚动；不隐藏控件、不改模型或降低画质。
- 帮助内增加手机布局兼容菜单；`?layout=phone` 强制单列，`?layout=auto` 恢复自动。

### 2. 相机与交互稳健性

- `app.mjs`：按真实容器更新相机纵横比/缓冲；监听 orientation、resize、pageshow、visualViewport、fullscreen 与容器尺寸；保留轨道方向、相对缩放和平移。
- 聚焦提示与拾取环采用局部坐标，适配 CSS zoom 宿主；原有真实三维端子拾取不改。

### 3. 诊断与正式名称

- 新增 `diagnostic.mjs` 与独立 `DDL19-Mobile-Viewport-Diagnostic.html`，帮助内嵌同一视口/布局/容器/相机诊断；数据只在本机，不上传。
- 用户可见版本改为 **DDL-19 V2.0.1 正式版**；诊断 build 标识同步正式名称；`package.json`/锁文件版本改为 `2.0.1`；移除正式成品中的“移动兼容候选”标识。
- `BUILD.py` 固定 LF 写出，官方 `npm run build:offline` 两次运行均得到相同 SHA-256。

### 4. QA 与发布证据

- 引入 dot 的布局/相机/触控/几何锁定 QA，新增正式发布说明、校验清单与脱敏本地复测证据；原始 dot 报告/清单/指南/来源哈希原样保存在 [reference](reference/)。
- QA 仅做 Windows 可复跑适配：可用 `CHROME` 指定浏览器、`PYTHONUTF8=1` 处理 UTF-8 中文、测试报告版本元数据更新为 `2.0.1`。无运行时模型/逻辑变化。

## 冻结成品

| 项目 | 字节 | SHA-256 |
| --- | ---: | --- |
| 官方 `DDL19-Offline.html` / 仓库 `DDL19-Offline.html` | 838,558 | `77b56fca503a0015c8ab29f7f836269dbea97e532623303e3276c0eeb635c8dd` |
| `app.mjs` | 37,733 | `b3bf60941d1bdaca4c745956844d310851f0471563d060177d483206ec843b27` |
| `style.css` | 18,195 | `a3ac8926e2b0cf5670463a538438af90c278f65a449e73bb288b3b10a20fca99` |
| `responsive.mjs` | 5,297 | `6f18eca93a071621e3aa9db2d55d54e8df4e755b3ddf438439c234bad93fe94e` |
| `diagnostic.mjs` | 4,049 | `2ecf093fac1540468b1272a7b71dc6218b0c4222157891475bf3a3d5793c8fa7` |
| `DDL19-Mobile-Viewport-Diagnostic.html` | 5,254 | `ef0675adfde4602dcc9b6b94ace042e438df81ae1a43d940766db79fe3404c34` |
| `DDL19-Lab.glb` | 5,877,384 | `f4859fbea894a7b41a4e4d6e3110e07373bd3478a743411f13c10b6f76d91788` |

官方离线件与 dot 冻结来源件 `a6d387e1…555c` 的哈希不同是名称/诊断标识与 LF 换行的正式化结果；`app.mjs`、`style.css`、`responsive.mjs` 运行核心与 dot 交付对应哈希一致，模型、逻辑、vendor 等保护文件全部与 R2 一致。完整逐文件对照与原因见 [LOCAL_VALIDATION.md](LOCAL_VALIDATION.md) 和 [官方校验清单](../../../releases/V2.0.1/SHA256SUMS.txt)。

## 保留的资产与逻辑

- `model.mjs`：`7db4399c…a039`，R2 原字节。
- `DDL19-Lab.glb`：`f4859fbe…1788`，R2 原字节，5,877,384 B。
- `circuit.mjs`：`448c7015…eb26`；`extensions.mjs`：`b768f990…1640`。
- 50 个虚拟端子、3 个按钮、18 个动态触点、32 种显示夹具状态、七道练习与原 46 项自动测试全部未重构。
- 原测试、`extensions.css`、Three.js vendor、启动脚本不改；模型结构、材质、画质档位、线缆几何与电气逻辑不改。

## 验证摘要

Windows 11、Node v22.24.0、Python 3.12.10、Chrome `159.0.8154.109` 无头、软件 WebGL2 + Playwright 移动仿真：

- `npm ci`、`npm test`：退出 0，**46/46**。
- `qa/mobile-geometry-lock.py` 对 `main` R2 基线：**156/156**，含 50 端子、3 按钮、18 触点、七题、保护资产及导线几何比对。
- `tests/browser_release.py` 对官方离线件：**13/13**。
- 相机/容器/全屏生命周期/缩放置换：**11/11**。
- 布局：源码与离线各 **14/14 配置、70/70 检查**。
- 真实 WebGL 移动渲染 **2/2**；真实 CDP 触控交互 **8/8**（三档画质、旋转缩放/平移、专注、网页无障碍缩放、三维接线/撤销、点动/自锁）；触控端子 **50/50**；七题 UI/逻辑与 18 触点 **8/8**（2D 回退）；网页无障碍缩放 **2/2**；独立诊断与源入口版本查询各 **1/1**。

**边界：** 以上是本地自动化/仿真，不是实体手机其余功能验收。实体设备仅记录用户确认的红米 Chrome 与默认浏览器竖屏布局。横屏、全屏、触控实际接线/手势、三档画质实机体验、长时间性能、其他浏览器/机型、微信/QQ/抖音内置浏览器及真实高压接线均未由本轮自动化证明。

## 下载与复现

Release 页提供官方离线 HTML、完整源码归档、原 R2 模型 ZIP、dot 原始 QA 包、官方 QA/报告与 SHA-256 清单。单文件离线 HTML 可直接用支持本地脚本和 WebGL2 的浏览器打开，不需要 Node/Python/联网。校验、源码构建与浏览器建议见 [INSTALL_OFFLINE.md](INSTALL_OFFLINE.md)；QA 命令和输入校验见 [QA_TESTING.md](QA_TESTING.md) 与 [LOCAL_VALIDATION.md](LOCAL_VALIDATION.md)。

批准后的正式发布、Pages 混合缓存验证与回滚分别见 [RELEASE_VERIFICATION.md](RELEASE_VERIFICATION.md) 与 [ROLLBACK.md](ROLLBACK.md)。

仅限虚拟教学；请勿依据本软件未经教师核验的示意进行真实高压接线。
