# V2.0.1 GitHub 整理阶段的输入核验与本地复测

日期：2026-12-31（Asia/Taipei）。环境：Windows 11、Node `v22.24.0`、npm `10.9.9`、Python `3.12.10`、Chrome `159.0.8154.109` 无头。所有测试为本机/仿真，实体真机确认单独列在末尾。

## 1. dot 交付完整性与原始冻结基线

- 实际交付目录 9 个文件、无嵌套另行交付目录；其中 8 个与 `DDL19-V2.0.1-SHA256.txt` 对应行匹配。清单另列 `DDL19-V2.0.1-同视口修复对照.jpg`（预期 `55e9f515…6e66`），本目录与 ZIP 中没有该 JPG，不补造；清单自身不在清单内，实算 `be6c7405…b52a`。
- dot 候选离线 HTML 原文件 `DDL19-V2.0.1-Mobile-Hotfix-Offline.html`：838,576 B / `a6d387e1196745c2eaf7307e6ad86c0b82a094dd66b3f3fcdf574eb2c6b9555c`；源码 ZIP 82 文件、模型 ZIP 1 文件、QA ZIP 87 文件，`zipfile.testzip()` 全无坏 CRC，无绝对/穿越/重复条目。
- 解压源码 `DDL19-V2.0.1/` 后保护文件与 R2 逐字节比较通过；单独模型 ZIP 解出的 `DDL19-Lab.glb` 为 5,877,384 B / `f4859fbe…1788`，与 R2 仓库 GLB 一致。
- 原始清单、根因报告、修改文件清单、更新指南的候选/历史措辞以来源件保存；官方说明与本报告不回写这些原件。完整机器可读记录：[input-validation.json](../../evidence/V2.0.1/local-rerun/input-validation.json)。

## 2. 实际落入仓库的变更

运行/构建文件来自 dot 源码，仅按需求正式化名称和 LF 构建确定性；未用 R2 文件误覆盖新修复。

| 文件 | 官方 SHA-256（完整值见校验清单） | 与 dot 来源关系 |
| --- | --- | --- |
| `index.html` | `85ded2ec…7067` | 改可见版本为 `V2.0.1 正式版`，资源查询 `v=2.0.1`；功能/入口同 dot |
| `style.css` | `a3ac8926…ca99` | 与 dot 交付逐字节一致 |
| `app.mjs` | `b3bf6094…3b27` | 与 dot 交付逐字节一致 |
| `responsive.mjs` | `6f18eca9…e94e` | 与 dot 交付逐字节一致 |
| `diagnostic.mjs` | `2ecf093f…a7` | build 标识改为 `DDL-19 V2.0.1 正式版` |
| `DDL19-Mobile-Viewport-Diagnostic.html` | `ef0675ad…4c34` | 同上，独立诊断自包含 |
| `BUILD.py` | `d7a01501…418a` | dot 路径匹配基础上显式 LF 写出 |
| `DDL19-Offline.html` | `77b56fca…8dd` | 正式源码重建；与 dot 来源哈希不同的原因仅为名称/标识与 LF |
| `package.json` / `package-lock.json` | `251dd26…ada9` / `1f8f0d2e…f08a` | 版本改为 `2.0.1`，依赖/锁版本未绕开 |
| `tests/browser_release.py` | QA 元数据 | JSON `version` 改 `2.0.1`；用例不变 |
| `qa/` 增量脚本与 `docs/`、`releases/` | 见清单 | dot QA/原始资料 + 正式发布说明/复测证据 |

dot 原清单中的源码候选 ZIP 是 `f7e737eb…8661`，官方发布源归档另由本分支生成，哈希不同是加入了正式名称、QA 适配与发布文档，不能混写。模型 ZIP 原样使用 dot 交付文件（`f1971aee…a106`），不重新打包后仍冒称原 hash。

### 正式构建与 dot 候选的来源核对

- dot 候选源在 Windows 用原 `BUILD.py`（未固定换行）重建得到 842,538 B / `8f94d341…`，包含 CRLF；将产物 LF 归一化后为 838,576 B / `a6d387e1…555c`，与 dot 来源准确逐字节一致；因此差异是换行，不是运行代码不一致。
- 官方 `BUILD.py` 增加 `newline="\n"` 并用正式名称重建，两次均得到 838,558 B / `77b56fca…58dd`。dot 与官方名称长度不同但源码功能与保护文件相同；不把两套 SHA 混标。
- 已核对 protected 文件仍为 R2 字节：`model.mjs`、`circuit.mjs`、`extensions.mjs`、`extensions.css`、`circuit.test.mjs`、`extension.test.mjs`、`DDL19-Lab.glb`、Three.js 四 vendor 文件与三个启动脚本全部匹配原清单/基线。

## 3. 实际测试结果

| 检查 | 实际结果 | 对应证据 |
| --- | --- | --- |
| `npm ci` | 退出 0 | 本机日志；后续测试/构建通过 |
| `npm test` | **46/46 PASS**，0 fail，退出 0 | [npm-test.log](../../evidence/V2.0.1/local-rerun/npm-test.log) |
| `npm run build:offline` | **PASS**，两次同 SHA `77b56fca…58dd`、838,558 B | 本机日志；离线 SHA 已并入多份浏览器报告 |
| Geometry Lock（R2 `main` 基线 vs 官方成品） | **156/156 PASS**，原46测试退出 0；50 端子/3按钮/18触点/七题保护通过 | [geometry-lock.json](../../evidence/V2.0.1/local-rerun/geometry-lock.json) |
| `tests/browser_release.py` 官方离线 | **13/13 PASS**，`targetSHA256=77b56fca…58dd` | [browser-offline.json](../../evidence/V2.0.1/local-rerun/browser-offline.json)、8 张实际截图 |
| `camera_viewport.py` 官方离线 `file://` | **11/11 PASS**，报告离线 SHA 同上 | [camera-viewport.json](../../evidence/V2.0.1/local-rerun/camera-viewport.json) |
| 源码/离线布局矩阵 | 各 **14/14 配置、70/70 检查**，0 error | [source](../../evidence/V2.0.1/local-rerun/mobile-layout-source.json)、[offline](../../evidence/V2.0.1/local-rerun/mobile-layout-offline.json) |
| 真实 WebGL 渲染（手机/宽布局） | **2/2 PASS**，无水平裁切/越界 | [interaction-render.json](../../evidence/V2.0.1/local-rerun/interaction-render.json)、布局截图 |
| 真实触控交互套件 | **8/8 PASS**（旋转/缩放/平移、专注/横屏/恢复、无障碍缩放、三档、3D接线/撤销、点动、自锁、无异常） | [interaction-touch.json](../../evidence/V2.0.1/local-rerun/interaction-touch.json) |
| 50 端子触控命中 | **50/50**（工具计 2/2 用例，另一为离线无异常） | [interaction-50-ports.json](../../evidence/V2.0.1/local-rerun/interaction-50-ports.json) |
| 七题 UI/逻辑/18 触点（2D 回退） | **8/8 PASS**（7 课题 + 离线无异常） | [interaction-seven-lessons.json](../../evidence/V2.0.1/local-rerun/interaction-seven-lessons.json) |
| 桌面适屏/宽布局裁切网页缩放 | **2/2 PASS**，仍单列；实际 UI 选孔/接线/撤销通过 | [accessibility-zoom.json](../../evidence/V2.0.1/local-rerun/accessibility-zoom.json) |
| 内嵌/独立诊断与手动切换 | **PASS**，0 页面错误 | [diagnostic.json](../../evidence/V2.0.1/local-rerun/diagnostic.json) |
| 版本化源入口/离线无外联 | **PASS**，实际请求 `style.css?v=2.0.1`/`app.mjs?v=2.0.1` | [source-entry.json](../../evidence/V2.0.1/local-rerun/source-entry.json) |

浏览器测试所用官方离线件均对应该正式 SHA；Geometry Lock 在 `main` 的独立 R2 worktree 与本分支当前树运行，未改任一模型/电气文件。详细用例、范围与复跑命令见 [QA_TESTING.md](QA_TESTING.md)。

## 4. 工具适配与真实失败轨迹

- `camera_viewport.py` 最初把 Windows `file:///D:/...` 的 URL 路径直接交给 `Path` 而报错；修复 `url2pathname` 后直接打开离线文件通过 11/11。测试口径从本地 HTTP 临时替代改为最终 `file://`。
- `test_zoom.py` 在 Windows 默认 GBK 下读 UTF-8 HTML 报 `UnicodeDecodeError`；未改应用，使用 `PYTHONUTF8=1` 重跑通过 2/2。
- `source_entry_test.py` 适配 `CHROME` 后首次因缺 `import os` 失败；补齐后通过。
- Geometry Lock 更新测试输出标签后首次重跑因 Node 不在子进程 PATH 报 `FileNotFoundError`；将本机 Node 目录加入 PATH 后 156/156。
- dot QA 的个别脚本用“候选/current”字段区别基线与被比对版本；正式生成器标签已改 `V2.0.1`，几何比对 JSON 内的 `candidate` 为基线/当前树角色键，不是用户可见版本名。官方运行时/诊断/页眉中已移除候选措辞。

这些失败均如实保留为工具/环境调整记录，不把它们算作通过，也不等同于产品故障。

## 5. 实体边界、正式发布与未重跑

- **用户明确确认：** 红米手机，Google Chrome 与系统默认浏览器验收项全部通过；阶段先确认竖屏布局，2026-12-31 用户再次明确“确认用户真机测试全部通过”并批准正式发布，横屏、全屏、真实触控接线/手势、三档画质实机体验等红米验收项记为用户确认通过。记录见 [REAL_DEVICE_ACCEPTANCE.md](REAL_DEVICE_ACCEPTANCE.md)。
- **未纳入实体确认：** 其他 Android/iOS、微信/QQ/抖音等内置浏览器、其他厂商 WebView、Windows 实体触摸屏、物理 F11 与长期性能；自动化和仿真不替代这些实体验收。
- dot 原报告记录的 Linux Chromium 138、Edge 159、RTX GPU 硬件数据属于来源证据，本次未重新运行；未重跑 Khronos Validator/Blender 回导，但模型/GLB 字节与 R2 完全一致。
- 正式发布已完成：PR #2 合入 `main`（合并提交 `52249be…`），`v2.0.1` 为正式最新 Release，GitHub Pages 已由该提交构建并上线，公网基础回归 13/13、公网移动布局 5/5、公网 15 个文件哈希匹配，见 [RELEASE_VERIFICATION.md](RELEASE_VERIFICATION.md) 与 [FINAL_RELEASE_REPORT.md](FINAL_RELEASE_REPORT.md)。V2.0.1 已冻结，未开始 R3。

仅限虚拟教学；未经教师核验不得用于真实高压接线。
