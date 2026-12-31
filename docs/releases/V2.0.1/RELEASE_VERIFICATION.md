# V2.0.1 正式发布与公网回验报告

回验日期：2026-12-31（Asia/Taipei）。用户已确认红米真机测试全部通过并批准正式发布；本报告记录实际的 GitHub 合并、正式 Release、Pages 构建、公网文件与功能回归结果。V2.0.1 已冻结为稳定版，等待下一步指令，不启动 R3。

## 1. 真机确认与发布批准

- 用户在红米手机使用 **Google Chrome** 与**系统默认浏览器**完成真机验收。阶段先确认竖屏布局通过；2026-12-31 明确下达“DDL-19 V2.0.1 正式发布指令”，确认用户真机测试全部通过并批准正式发布。
- 实体确认范围与证据边界见 [REAL_DEVICE_ACCEPTANCE.md](REAL_DEVICE_ACCEPTANCE.md)。其他 Android/iOS 机型、微信/QQ/抖音等内置浏览器、其他厂商 WebView、Windows 实体触摸屏、长期性能和真实高压接线不在该确认范围，也不由本轮公网自动化证明。

## 2. Git、PR、标签与 Release 实际状态

| 项目 | 实际值 |
| --- | --- |
| 公开仓库 | <https://github.com/cuangying/DDL19-3D-Lab> |
| Pull Request #2 | <https://github.com/cuangying/DDL19-3D-Lab/pull/2>；按用户指令转为 Ready for review，确认无失败检查、`mergeable_state=clean` 后正常合并 |
| PR #2 合并结果 | `merged=true`、state=`closed`、merged_by=`cuangying`、merged_at `2026-12-31T04:40:00Z`；merge commit **`52249be1d125c35d6ff7f68b78dd88792ed09c0a`** |
| 合并前 main / 本地备份 | `b393451fe1ad7ae80914fcf8fd1679a838e5f3aa`；本地 `backup/main-pre-v201-20261231` 同值 |
| 备份 bundle | `main-before-v201.bundle`，`git bundle verify` 完整历史，8,468,940 B，SHA-256 `247bbe46eb578c704eb1833fbb43cd9a93a6783c4d40e1574e0b7c2fad5d9787` |
| 附注标签 `v2.0.1` | 标签对象 `f8487c7f88706607eb534408b20022b9d28d4611` → 发布提交 `0e4c5163ed2215c543b42d5a0e5dddbd70e88234`；标签未移动 |
| 正式 Release | id **`504906741`**，tag `v2.0.1`，标题 **DDL-19 V2.0.1 正式版 — 移动端兼容性修复**；`draft=false`、`prerelease=false`、`make_latest=true`；<https://github.com/cuangying/DDL19-3D-Lab/releases/tag/v2.0.1> |
| API `/releases/latest` | 返回 **`v2.0.1`**（id `504906741`，prerelease=false），不再是 `v2.0-r2` |
| GitHub Pages | 状态 `built`、HTTPS 启用、source `main /`；合并后首次构建提交 `52249be1d125c35d6ff7f68b78dd88792ed09c0a`，created `2026-12-31T04:40:01Z`、updated `2026-12-31T04:40:24Z`、duration `23122 ms`、error 空 |
| 在线地址 | <https://cuangying.github.io/DDL19-3D-Lab/> |
| 历史 `v2.0-r2` | Release id `504097253`，prerelease=false，13 附件；附注标签对象 `62203bba19c5f61e0a7a15c671e3e9d4295f4b48` → `1a385b5e407695c5a44eb9daf628da388041d485`，保持 |
| 历史 `v1.0.1` | Release id `495663277`，3 附件；附注标签对象 `60c265e3a4325c40c2fa54df47caad29f317a7d3` → `46c3a25e73b680d8282fc2c00f2e04f9cd6b8ae1`，保持 |

**文档提交说明：** 合并提交 `52249be…` 冻结 V2.0.1 运行代码；其后普通文档提交只更新正式发布说明、验收记录、报告、附件校验与 Release 元数据，不改 V2.0.1 运行资源。Pages 会继续从最终 `main` 自动重建；最终文档提交与最终 Pages 构建提交以仓库/最终答复为准，运行文件哈希保持一致。未 force push、未重写历史、未修改任何旧 Release 资产。

## 3. 公网版本标识、资源与离线文件核验

在 Pages 构建完成后，对正式 HTTPS 地址使用随机查询串、`Cache-Control: no-cache`/`Pragma: no-cache` 与 User-Agent `DDL19-v201-public-audit` 下载；每个响应均为 HTTP **200**，`Cache-Control: max-age=600`。15 个文件重算 SHA-256 与本机仓库对应文件逐字节一致（15/15）：

| 公网路径 | 字节 | 公网/仓库 SHA-256 |
| --- | ---: | --- |
| `index.html` | 6,796 | `85ded2ec0ff099f6466aa3059ad4884680cea068b10d11ea4531d33c97179067` |
| `style.css` | 18,195 | `a3ac8926e2b0cf5670463a538438af90c278f65a449e73bb288b3b10a20fca99` |
| `app.mjs` | 37,733 | `b3bf60941d1bdaca4c745956844d310851f0471563d060177d483206ec843b27` |
| `responsive.mjs` | 5,297 | `6f18eca93a071621e3aa9db2d55d54e8df4e755b3ddf438439c234bad93fe94e` |
| `diagnostic.mjs` | 4,049 | `2ecf093fac1540468b1272a7b71dc6218b0c4222157891475bf3a3d5793c8fa7` |
| `DDL19-Mobile-Viewport-Diagnostic.html` | 5,254 | `ef0675adfde4602dcc9b6b94ace042e438df81ae1a43d940766db79fe3404c34` |
| `model.mjs` | 37,582 | `7db4399cd666c33d034703ec4e0d98b30902f9663ab59dac99cfd2733767a039` |
| `circuit.mjs` | 13,076 | `448c701548f0d8c7825b0bf57ed70a9950ef05cec2d3ff7b1ed1d9830fe2eb26` |
| `extensions.mjs` | 11,706 | `b768f9902866606f32227d3f937f91c4010ee194b5663189b7d13703e4051640` |
| `extensions.css` | 2,211 | `bdf2dfb78cb5b7271fcf47b9470a66cde1f919ac877da863351377a5a403c911` |
| `vendor/three.module.js` | 603,113 | `c8211c69345d2e9949dc7a8ac969380497aa0600a5a8ac6a459c8cd02dd9cb8a` |
| `vendor/three.core.js` | 1,403,455 | `eb077d2417f61d3e6d9264c317cabc4ea35769ed6b0ab533067292a550784c20` |
| `vendor/OrbitControls.js` | 38,703 | `b97879c748170baadeb3fb84cea1ffdf4674e283dc06042f34e2acb95a76042c` |
| `DDL19-Offline.html` | 838,558 | `77b56fca503a0015c8ab29f7f836269dbea97e532623303e3276c0eeb635c8dd` |
| `DDL19-Lab.glb` | 5,877,384 | `f4859fbea894a7b41a4e4d6e3110e07373bd3478a743411f13c10b6f76d91788` |

- 公网 `index.html` 与公网离线 HTML 均含 `V2.0.1 正式版`，无 `移动兼容候选`；页眉实际渲染为 `DDL-19 V2.0.1 正式版`。离线 HTML 内已打包应用与模型，自包含。
- 公网源入口加载真实的 `style.css?v=2.0.1` 与 `app.mjs?v=2.0.1`，并加载 `responsive.mjs`、`diagnostic.mjs`、`model.mjs`、`circuit.mjs`、`extensions.mjs` 与 vendored Three.js；每个移动布局/功能 profile 记录 12 个本站资源请求，0 外部请求、0 页面错误。
- 服务器响应仍带 `max-age=600`；随机查询、no-cache 请求头、内容哈希与版本标识共同确认实际返回 V2.0.1，未与 R2 旧入口混配。证据：[public-downloads.json](../../evidence/V2.0.1/public-rerun/public-downloads.json) 与 [mobile-layout-public.json](../../evidence/V2.0.1/public-rerun/mobile-layout-public.json)。

## 4. 公网功能与移动布局回归

### 4.1 Chrome 基础功能回归

对 `https://cuangying.github.io/DDL19-3D-Lab/` 运行 `tests/browser_release.py`（Windows 11、Chrome `159.0.8154.109` 无头、软件 WebGL2/Playwright）：**13/13 PASS，0 FAIL**。

- 桌面：初始化成功且默认 `quality=high`、50 个端子、WebGL2 正常、无溢出/错误/外部请求；真实鼠标拖动旋转、滚轮缩放；真实三维点选 M.A/M.Z 创建导线并撤销；点动 12 根 UI 接线，SB1 按住启动、松开停止；自锁 15 根 UI 接线，SB1 按住启动、松手保持，SB2 停止；整个桌面流程 0 JS/控制台/页面/资源错误。
- 移动竖屏仿真：无横向溢出；CDP 真实单指旋转/双指缩放；触控原生选择器接 15 根线，触控 SB1 按住启动、松手保持，触控 SB2 停止；无错误/外部请求。
- 移动横屏仿真：无横向溢出；触控旋转与双指缩放；无错误/外部请求。
- 初始页面观测：1 次绘制、229 calls、50 端子、122,344 三角形、drawingBuffer 944×540；网络 12 个本站资源、外部 0、console error 0。
- 证据：[browser-public.json](../../evidence/V2.0.1/public-rerun/browser-public.json) 与 [8 张公网实际截图](../../evidence/V2.0.1/public-rerun/screenshots)。

### 4.2 公网移动布局专项

用公网实际 DOM 对 5 个配置检查（受控宽视口仅修改 Playwright 内存中的文档 viewport 策略，**不改部署文件**）：**5/5 PASS**。

| 配置 | 公网观测模式 | 结果与关键数值 |
| --- | --- | --- |
| `normal-393` 标准竖屏 | `phone` | visual 393×852、scale 1、stacked=true、body zoom 1、无裁切/溢出 |
| `wide-fit-393` 980 布局自动适屏 | `phone` | visual 宽 980、初始 scale≈0.40102、内容密度补偿 2.49364、stacked=true、无裁切/溢出 |
| `wide-crop-393` 980 布局按 1 倍裁切 | `phone` | 可视 393×852、body zoom 1、stacked=true、无裁切/溢出 |
| `wide-landscape-915` 980 布局/915×412 横持 | `landscape` | 并排（stacked=false）、stage/worksheet 位于可视宽、无裁切/溢出 |
| `desktop-1440` 桌面 | `standard` | 双列（stacked=false）、无裁切/溢出 |

每个配置均检查：正式版标识、预期模式、预期堆叠、页面无水平溢出、所有控件可达、stage/worksheet 位于可视宽、无页面错误、请求仅本站/数据资源。证据：[mobile-layout-public.json](../../evidence/V2.0.1/public-rerun/mobile-layout-public.json)。

## 5. 模型、教学逻辑与历史保护

- 受保护文件与 R2/dot 清单逐字节一致：`model.mjs` `7db4399c…a039`、`DDL19-Lab.glb` `f4859fbe…1788`、`circuit.mjs` `448c7015…eb26`、`extensions.mjs` `b768f990…1640`、原测试、扩展 CSS、vendor、启动脚本；公网下载的模型/逻辑/GLB 哈希也一致。
- Geometry Lock 对 R2 基线 **156/156 PASS**（50 端子、3 按钮、18 动态触点、七题参考、32 状态夹具、导线/模型/电气保护等）；`npm test` **46/46 PASS**。
- 模型结构、材质、画质档位、50 端子、18 触点、七道练习与电气逻辑未改，未降低画质、未增加无关功能、未启动 R3。
- `v1.0.1`/`v2.0-r2` 的历史标签、Release、附件与统计保持；备份分支/bundle 保留；未 force push、未删除旧版本。回滚方法见 [ROLLBACK.md](ROLLBACK.md)。

## 6. Release 附件最终口径

- 正式 Release 的最终附件为 **15 个**：官方离线 HTML、官方源码归档、独立诊断 HTML、原 R2 未改模型 ZIP、dot 原 QA ZIP、官方 QA/证据 ZIP、校验清单、Release Notes、QA 测试报告、本地验证、回滚、远程回验、最终发布报告、真机验收记录与 `release-manifest.json`。
- 核心运行/模型/离线附件与预发布阶段字节相同：官方离线 SHA-256 `77b56fca…58dd`（838,558 B）、GLB `f4859fbe…1788`（5,877,384 B）、原模型 ZIP `f1971aee…a106`（2,005,767 B）、dot 原 QA `31cb319c…1429`（2,908,748 B）。正式发布更新的是说明/报告/清单与基于最终冻结树的归档，不修改模型/离线二进制。
- 全部 15 个附件均通过 GitHub asset API 上传，并用匿名公开 `browser_download_url` 实际下载、重算 SHA-256 与 `release-manifest.json` 对应值一致；最终清单列出全部 15 个附件，清单自身不记录自身哈希以避免自引用循环。最终 manifest 的 SHA-256 与最终 `main` 头在最终答复中给出/以 Release 附件为准。

## 7. 冻结结论

V2.0.1 正式版已完成正式合并、正式 Release、Pages 部署、公网版本/资源/离线 SHA 核验和公网功能/移动布局回归，用户也已确认真机测试全部通过，**V2.0.1 稳定版冻结**。当前线上地址 <https://cuangying.github.io/DDL19-3D-Lab/> 提供 V2.0.1。后续仅等待下一步指令，不启动 R3，不修改模型、画质、端子/触点/课题或电气逻辑。
