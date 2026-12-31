# V2.0.1 官方复测证据目录

日期：2026-12-31（Asia/Taipei）。本目录只收录本次对**官方正式构建**（`DDL19-Offline.html` 838,558 B / SHA-256 `77b56fca503a0015c8ab29f7f836269dbea97e532623303e3276c0eeb635c8dd`）或其同一源码树的实际重跑，不把 dot 的 Linux/历史报告改标为本次结果。

## 索引

| 文件 | 实际内容 | 结果 |
| --- | --- | --- |
| [input-manifest-original.txt](input-manifest-original.txt)（原始清单）与 [input-validation.json](local-rerun/input-validation.json)（机器核验） | dot 交付实算哈希、ZIP CRC/条目/名称安全、清单缺失 JPG | 8 项交付哈希匹配清单；JPG 未交付、不伪造；三个 ZIP 无坏 CRC |
| [npm-test.log](local-rerun/npm-test.log) | `npm test` 原始 TAP | 46 tests / 46 pass / 0 fail |
| [geometry-lock.json](local-rerun/geometry-lock.json) | 官方 V2.0.1 对 R2 `main` 基线严格检查 | 156/156，0 fail |
| [original-46.log](local-rerun/original-46.log) | Geometry Lock 内嵌旧测试输出 | 46 pass |
| [browser-offline.json](local-rerun/browser-offline.json) | `tests/browser_release.py` 官方离线 Chrome 159 | 13/13；桌面/竖屏/横屏 |
| [camera-viewport.json](local-rerun/camera-viewport.json) | 官方离线 `file://` 相机/容器/全屏/缩放 11 项 | 11/11；离线 SHA 记录一致 |
| [mobile-layout-source.json](local-rerun/mobile-layout-source.json) / [offline](local-rerun/mobile-layout-offline.json) | 受控 viewport 策略 + 移动仿真的布局矩阵（源码 / 官方离线） | 各 14 配置 × 5 检查通过 |
| [interaction-render.json](local-rerun/interaction-render.json) | 真实 WebGL 的 393×873 手机与 980×1760 宽屏/393×873 屏渲染 | 2/2；无裁切/溢出 |
| [interaction-touch.json](local-rerun/interaction-touch.json) | 官方离线真实 CDP 触控、三档、专注、无障碍缩放、接线/点动/自锁 | 8/8 |
| [interaction-50-ports.json](local-rerun/interaction-50-ports.json) | 50 个独立端子触控射线命中与离线无异常 | 50/50 命中（2 用例） |
| [interaction-seven-lessons.json](local-rerun/interaction-seven-lessons.json) | 七题真实 UI/评分/18 触点/电机逻辑（2D 回退）与无异常 | 8/8 |
| [accessibility-zoom.json](local-rerun/accessibility-zoom.json) | 桌面适屏/宽布局裁切的网页双指放大、真实 UI 接线/撤销 | 2/2 |
| [diagnostic.json](local-rerun/diagnostic.json) | 独立/内嵌视口诊断、刷新、手动强制单列与自动切换 | PASS，0 页面错误 |
| [source-entry.json](local-rerun/source-entry.json) | 源入口实际 `?v=2.0.1` 资源请求、自动/手动布局、离线无外联 | PASS |
| `screenshots/` | 官方离线 8 张真实浏览器截图（桌面/移动竖横） | 与 `browser-offline.json` 对应 |
| `interaction-screenshots/` | 标准手机/宽屏模拟渲染与触控电机画面 | 与渲染/触控 JSON 对应 |
| [public-rerun/browser-public.json](public-rerun/browser-public.json) | 正式 Pages 公网地址的 Chrome 159 基础回归（桌面/竖/横移动仿真） | **13/13 PASS**，无外部请求/错误 |
| [public-rerun/mobile-layout-public.json](public-rerun/mobile-layout-public.json) | 公网 V2.0.1 标准 393、980 适屏、980 裁切、915×412 横屏与 1440 桌面 | **5/5 PASS**，无裁切/溢出 |
| [public-rerun/public-downloads.json](public-rerun/public-downloads.json) | HTTPS 下载入口/CSS/JS/模块/诊断/模型/GLB/离线 HTML，HTTP状态与 SHA-256 | **15/15** HTTP 200 且与仓库一致 |
| `public-rerun/screenshots/` | 公网 Chrome 自动化实际保存的 8 张截图 | 与公网浏览器报告对应 |

原始 dot 清单、根因与验收报告、修改文件清单及更新指南原文位于 [releases/V2.0.1/reference](../../releases/V2.0.1/reference/)；dot QA 原 ZIP 作为 Release 附件保存，其历史上的 Linux Chromium 138、Edge、硬件 GPU 等数据不等于本次 Windows Chrome 159 重跑。

## 口径与脱敏

- 浏览器自动化环境：Windows 11、Chrome `159.0.8154.109` 无头、Playwright 软件 WebGL2 与移动视口/CDP 触控仿真。`courses` 是固定禁用 WebGL 的 2D 回退逻辑路径；其余真实渲染套件使用软件 WebGL。
- 离线对照以 `targetSHA256` / `offlineSha256` 及源树冻结 SHA 关联；`target` 在证据里写作 `file:///.../DDL19-Offline.html`，检查时只把本机路径替换为省略位置，其余结果字段未改。
- 浏览器 JSON 的截图字段由本机绝对路径改为 `screenshots/<名>`；输入核验的绝对目录改为标签；Windows 下个别 QA 输出的中文 JSON 从本地 GBK 解码后转存 UTF-8，字段值/判定未改。原始运行目录保留在本机审计区，不提交个人路径、令牌、`node_modules` 或无关文件。
- 几何 JSON 的 `candidate` 是基线/当前比较角色字段，正式生成器输出标签已为 `V2.0.1`；用户可见页眉、诊断 build、离线包无“移动兼容候选”版本名称。
- **实体真机：** 用户阶段确认红米手机、Google Chrome 与系统默认浏览器竖屏布局，2026-12-31 进一步明确确认全部真机测试通过并批准正式发布；红米两浏览器验收项记为用户确认通过，详见 [REAL_DEVICE_ACCEPTANCE.md](../../releases/V2.0.1/REAL_DEVICE_ACCEPTANCE.md)。其他 Android/iOS、微信/QQ/抖音等内置浏览器、实体 Windows 触摸屏和长期性能不在该确认范围，也不由仿真证明。
- **正式发布状态：** PR #2 已合并、`v2.0.1` 为正式最新 Release、Pages 已部署 V2.0.1；见 [FINAL_RELEASE_REPORT.md](../../releases/V2.0.1/FINAL_RELEASE_REPORT.md) 与 [RELEASE_VERIFICATION.md](../../releases/V2.0.1/RELEASE_VERIFICATION.md)。

复跑命令和脚本调整见 [QA_TESTING.md](../../releases/V2.0.1/QA_TESTING.md)，完整边界见 [LOCAL_VALIDATION.md](../../releases/V2.0.1/LOCAL_VALIDATION.md) 与 [MOBILE_COMPATIBILITY.md](../../releases/V2.0.1/MOBILE_COMPATIBILITY.md)。
