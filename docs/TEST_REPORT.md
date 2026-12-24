# DDL19-3D-Lab V1.0.1 发布审查与测试报告

报告日期：2026-12-24（Asia/Taipei）。本报告记录**本机与公网实际执行**的发布检查；所有三维/按钮测试都是软件行为，不代表实体设备或真实高压接线验证。

> **安全声明：本项目仅用于虚拟教学和电工实操考试复习。未经专业教师现场核验，不得作为真实 220V 或 380V 电气接线依据。**

## 1. 结论

- **代码、依赖、构建、软件回归与公网验证通过**：Node 回归 46/46；Khronos glTF Validator 0 错误、0 警告；最终源码版与离线版在 Windows 11 的 Chrome 159、Edge 159 上各自独立回归 13/13（四组共 52/52）；真实公开 GitHub Pages 在 Chrome 159、Edge 159 再各跑完整回归 13/13（两组合计 26/26）。共 **78/78** 个浏览器检查用例通过。
- **没有伪称实体安卓通过**：Android 结果是同一 Windows 主机上的 Chromium 移动视口 + CDP 真实触控事件仿真；实体安卓机、真实 Windows 触屏、实体电气设备仍为 **NOT TESTED**。
- **已正式开源并免费上线**：加入标准 MIT `LICENSE`，53 个干净的受版本控制文件已提交并推送到 <https://github.com/cuangying/DDL19-3D-Lab>；GitHub API 确认仓库公开、默认分支 `main`、许可证识别为 MIT；Pages 状态 `built`、HTTPS 已启用。Release 真实状态与下载核验见第 8 节。

## 2. 环境与输入

| 项目 | 实测值 |
| --- | --- |
| 主机 | Windows 11，`Windows-11-10.0.26300-SP0` |
| 桌面浏览器 | Google Chrome `159.0.8154.109`；Microsoft Edge `159.0.4402.78`，均 headless、软件 WebGL2 参数（ANGLE/SwiftShader） |
| 移动仿真环境 | 相同桌面 Chrome 引擎，`is_mobile=true`、`has_touch=true`、DPR=2、Android 14 Pixel 8 UA；**非实体设备** |
| Node / npm | Node `v22.24.0`，npm `10.9.9` |
| Python / Playwright / Pillow | Python `3.12.10`；Playwright `1.64.0`；Pillow `12.3.0` |
| 原始输入 | 用户提供的 `DDL19-3D-Lab-V1.0.1 (1).zip`，58 个条目、未压缩约 5.98 MiB；SHA-256 `1fe69ebbb5078a47fd59848d528211013250ca2122c31f2fda56c8921e5f3f3e` |
| 原始审查基线 | 原包解压到独立 `source/`，未改写该基线；候选在独立 `publish/DDL19-3D-Lab/` 中整理 |

### 交付件指纹

| 文件 | 字节 | SHA-256 |
| --- | ---: | --- |
| 原始 `DDL19-Lab.glb` | 1,953,440 | `00e07586fafc42b6c9d9d48e9a8d0a44d4c8f1b345398b2e3ad1945d68987571` |
| 候选 `DDL19-Lab.glb`（字节未改） | 1,953,440 | 同上 |
| 原包预构建离线 HTML | 807,022 | `04d041d34c2b1f4a02199cb1b7351b08c00c17f58fc91bcdfa38f62bd1d490f8` |
| V1.0.1 重建离线 `DDL19-Offline.html` | 811,262 | `5a3197ced910d4ae0074292d7de4fd19d3b35a54fc20a6d3169a6311c4015a0f` |

原始 HTML 与重建版大小不同：发布整理增加了内联 favicon，并由锁定 esbuild `0.25.10` 从源码重新打包；同一候选连续重建两次指纹一致。`model.mjs` 的几何、插孔、材质和电路模块未改。原包预构建也通过原有三视口脚本；最终交付和正式证据采用已通过独立回归的 V1.0.1 重建件。

## 3. 源代码、依赖、素材与敏感信息审查

### 3.1 依赖与素材

- 完整阅读并审查 `index.html`、`app.mjs`、`model.mjs`、`circuit.mjs`、`extensions.mjs`、样式、构建/导出/启动脚本及测试；应用逻辑没有远程 `fetch`/XHR/WebSocket、设备接口、动态执行或远程脚本。`localStorage` 仅保存错题摘要；模型贴图由 Canvas 在运行时绘制。
- `vendor/three.core.js`、`three.module.js`、`OrbitControls.js`、`GLTFExporter.js` 与 npm `three@0.180.0` 官方包**逐字节相同**；`vendor/LICENSE` 与官方 MIT 文本一致（规范化换行后相同），r180 源码头保留版权标识。
- 构建期 esbuild 固定 `0.25.10`，MIT，不进入浏览器运行时；可选浏览器测试 Playwright 为 Apache-2.0。详见 [第三方声明](../THIRD_PARTY_NOTICES.md)。
- 静态 GLB：glTF 2.0，1 场景、163 节点、118 网格、82 材质、9 张贴图、0 外部资源 URI、依赖扩展 `KHR_materials_emissive_strength`、无需扩展。9 张 PNG 全部位于 bufferView，来自程序化 Canvas。
- 原包不含用户原始照片、手机截图、外部字体/图片库或真实设备接线图文件；发布仓库同样不含这些原始照片。模型的出处和待核验端子边界见 [模型证据](MODEL_EVIDENCE.md)。
- **许可已按权利人指示落实**：公开证据确认第三方为 MIT；项目权利人在审阅发布前报告后指示继续完成 GitHub 开源发布专项，按既定方案加入 `Copyright (c) 2026 cuangying` 的标准 MIT `LICENSE`，并保留 Three.js 原 MIT 通知。具体授权记录见第 7 节。

### 3.2 密钥、个人数据、路径与无关文件

- 人工/模式扫描未发现 API Key、访问令牌、私钥块、GitHub/AWS/OpenAI/Slack/Google 形式凭据、个人邮箱或本机实际路径进入候选发布树；最终发布前复跑 `audit_assets.py`，结果 **0 项发现**。第三方库通用字段名（如 `authorization`）不视为凭据。
- 发布树剔除原包的历史代理提示词执行记录、旧环境报告、旧 QA 截图/JSON、旧哈希清单、重复/过时验收和 `node_modules`；保留运行所需全部源码、原 GLB、vendor、构建/导出脚本、启动脚本。历史原始包仍在本机未改。
- Git 提交身份计划使用 GitHub noreply 地址，不把全局配置中的个人邮箱写入提交元数据或 README。登录凭据只从本机凭据管理器读入进程内存，不打印、不写入文件/命令历史/Release。
- `favicon` 为内联 data URI SVG，不请求站点根目录文件；发布资源的相对路径同时适合仓库根与 Pages 项目子路径。

## 4. 构建与单元测试

| 检查 | 实际结果 |
| --- | --- |
| `npm ci`（候选锁定依赖安装，干净安装后再次测试/构建） | **PASS**，退出码 0；随后重新运行测试和构建均成功 |
| `npm test`（最终候选，Node 22.24.0） | **46/46 PASS，0 FAIL**：39 项电路测试 + 7 项独立原理测试；见 [脱敏单元测试记录](evidence/node-tests.json) |
| `npm run build:offline`（最终候选，干净安装后重建） | **PASS**，输出 `DDL19-Offline.html` 811,262 B；重复构建 SHA-256 一致 `5a3197…a0f` |
| Khronos glTF Validator 官方 npm 包 | **PASS**：glTF 2.0，0 errors，0 warnings，20 infos（12 个复用网格的无用 `TEXCOORD_0`、8 个非 2 次幂文字纹理）；54,930 GLB 三角形、118 draw calls，无外部资源；见 [GLB 校验摘要](evidence/glb-validation.json) |
| 原始/候选 GLB 字节 | **PASS**：SHA-256 相同，未重新减面/压缩/替换几何 |

### 失败与修复轨迹

1. 首次隔离重建时子进程找不到 `node`，随后系统临时目录对沙箱子进程不可写（`bundle.js: Access is denied`）。这不是应用或模型错误；最终 `BUILD.py` 改用项目本地中间目录并自动定位项目内 esbuild，`package.json` 固定版本；修复后构建成功且重复一致。此处不把失败构建当通过。
2. 首次独立浏览器回归 12/13，唯一失败为浏览器自动请求 `/favicon.ico` 返回 404 的控制台错误。修复为 HTML 内联 SVG 图标并重建；最终 Chrome 源码/离线及 Edge 源码复跑全部 13/13，无 404、无控制台错误。

## 5. 独立浏览器回归（最终候选）

测试脚本随仓库提供：`tests/browser_release.py`。通过可见界面「选插孔」按钮逐根连接参考导线，不向 `sim.wires` 注入答案；通过鼠标或 CDP 触控真实按下/松开按钮，读取软件状态判定。本地源码服务刻意放在 `/DDL19-3D-Lab/index.html` 子路径模拟 Pages。离线测试在 `offline=True` 浏览器上下文中打开 `file:///…/DDL19-Offline.html`。

| 检查范围 | Chrome 159 源码子路径 | Chrome 159 离线文件 | Edge 159 源码子路径 | Edge 159 离线文件 |
| --- | --- | --- | --- | --- |
| 三维初始化：WebGL2、50 个端子、初始 55,138 三角形/138 calls、无横向溢出 | PASS | PASS | PASS | PASS |
| 桌面实际鼠标拖动改变相机、滚轮缩放、复位 | PASS | PASS | PASS | PASS |
| 电机聚焦后直接鼠标点 3D 插孔 M.A/M.Z 生成 1 根导线及 1 个 TubeGeometry，撤销归零 | PASS | PASS | PASS | PASS |
| 点动：12 根 UI 接线、100 分；SB1 按住 `coils=[true,false], motor=true`，松开 `[false,false], motor=false` | PASS | PASS | PASS | PASS |
| 自锁：15 根 UI 接线、100 分；SB1 按住启动→松开保持运行；SB2 按住/松开均停止；断电重上电不自启 | PASS | PASS | PASS | PASS |
| 竖屏 412×915 触控仿真：无横向溢出；CDP 单指旋转、双指缩放改变相机；页面记录 `pointerType=touch` | PASS | PASS | PASS | PASS |
| 竖屏触控自锁：15 根列表触控接线；触控 SB1 按住/松开后保持运行，触控 SB2 停止 | PASS | PASS | PASS | PASS |
| 横屏 915×412 触控仿真：布局、无横向溢出、单指旋转、双指缩放 | PASS | PASS | PASS | PASS |
| 无外部请求、失败请求、HTTP 错误、JS/console/page error | PASS | PASS | PASS | PASS |
| **合计** | **13/13** | **13/13** | **13/13** | **13/13** |

四份脱敏原始报告保存在 [docs/evidence](evidence/)：`browser-chrome-source.json`、`browser-chrome-offline.json`、`browser-edge-source.json`、`browser-edge-offline.json`；其中 `targetSHA256` 对应实际打开的候选离线文件。本机审查目录另有完整日志和截图，脱敏时仅去掉本机绝对路径/临时端口描述，没有修改结果字段。

关键实测细节：

- 源码桌面加载 10 个自身静态资源请求（文档、CSS、模块及本地 Three.js），0 外部请求；离线版只有 1 个本地单文件文档请求，0 外部 HTTP(S)。离线结果另经最终候选原始报告复核 SHA-256 `5a3197…a0f`。
- 自锁桌面松开 SB1 后：`pressed=[false,false,false]`，`coils=[true,false]`，`motor=true`，状态文字 KM1 吸合、电机运行；按 SB2 后 `coils=[false,false]`、`motor=false`，松开后仍停止并显示 KM1 释放、电机停止。
- 触控仿真返回的指针类型确实为 `touch`，不是把鼠标测试改标签；相机数值变化与状态来自页面实际对象/W3C Pointer Event 路径。该证据仍只覆盖仿真环境。
- 真实截图由脚本直接保存，不修图；8 张分别覆盖桌面总览/接线/自锁运行/自锁停止、竖屏总览/接线/自锁运行、横屏总览。读取 PNG 像素非空且标准差不均匀（如桌面总览 1440×1000，RGB 标准差约 66.8/59.9/60.8），DOM 与运行状态证实非静态占位图。

## 6. 已失败、部分通过或尚未测试

| 项目 | 状态与说明 |
| --- | --- |
| 默认整台视角逐孔直接 3D 点击（原有 `qa_ports.py` 对原包预构建复跑） | **48/50 直接可达；2/50 未在该固定视角命中**：SB3 两个右列插孔被前排电机遮挡，一次点击实际落到了电机 Z。此限制不是最终接线功能失败：候选 13/13 回归通过「选插孔」全部参考连接，聚焦/旋转后可改角度拾取，软件未虚称任一机位均可直接点。 |
| 实体 Android 手机/平板真机 | **NOT TESTED**：本机无 adb/实体设备；仅移动仿真。流畅度、真实触控手感、各安卓浏览器本地 HTML 策略需设备实测。 |
| 实体 Windows 触摸屏 | **NOT TESTED**：已在真实 Windows 主机安装的 Chrome/Edge 引擎自动化验证，非人工触屏。 |
| 公网 GitHub Pages | **PASS**：Chrome 159 与 Edge 159 对正式 HTTPS 地址各 13/13，共 26/26；每个页面 10 个自身资源请求、0 外部请求、0 失败、0 控制台/脚本错误。详见第 8 节及 `evidence/browser-*-public.json`。 |
| 豆包工作 IGA Pages 实机部署 | **NOT TESTED**：只核验官方/公开资料并写提示词，未登录豆包、未产生 IGA Pages 地址，不将其实例计为部署成功。 |
| Blender 现场重新导入 GLB | 本次 **NOT RERUN**；原工程有旧历史记录，不作为本次证据。本次以官方 glTF Validator 实测为准。 |
| 真实 220V/380V 接线、教师端子认定、电流/温升/电弧/机械惯性 | **NOT TESTED / 非软件范围**；理想图论模型不计算物理电气量，不能作为实体接线或考试合格证明。 |

## 7. 权利人审阅与授权记录

1. 发布前已向项目权利人展示完整审查结果、待授予的 MIT 许可证版权行及拟执行的公开操作。
2. 项目权利人在审阅后回复“继续完成 GitHub 开源发布专项，不要因为聊天附件限制而中断开发”，并要求继续保持现有 V1.0.1 功能、模型精度与视频画质不变，正式采用 GitHub 仓库、Releases、Pages 与本地 Git 更新流程。
3. 据此将审查方案落实为标准 MIT `LICENSE`（`Copyright (c) 2026 cuangying`），保留第三方通知；原始上传照片和练习册原页不重新分发。
4. 本记录描述的是权利人在上下文中的继续执行指示，不虚构额外的书面授权文件；Git 历史、公开发布时间和 Release 作为执行记录。

## 8. 公开发布后验证记录

### 8.1 真实地址

- 公开仓库：<https://github.com/cuangying/DDL19-3D-Lab>
- 在线体验：<https://cuangying.github.io/DDL19-3D-Lab/>
- 版本发布页：<https://github.com/cuangying/DDL19-3D-Lab/releases/tag/v1.0.1>
- Release 附件下载基址：`https://github.com/cuangying/DDL19-3D-Lab/releases/download/v1.0.1/`。GitHub API 确认 Release id `495663277`、标签 `v1.0.1`、`draft=false`、`prerelease=false`、发布时间 `2026-12-24T05:23:42Z`；三个附件均为 `uploaded`。

首次发布提交为 `7df7ecfb3a00f88fd9e02d082515492d91527490`（`release: DDL19-3D-Lab v1.0.1`），随后 `46c3a25e73b680d8282fc2c00f2e04f9cd6b8ae1` 记录本地/离线回归和首次公网回归。附注标签 `v1.0.1` 的标签对象为 `60c265e3a4325c40c2fa54df47caad29f317a7d3`，解引用到发布提交 `46c3a25…`。推送前在候选目录发现 4 个与本项目无关的 `.blend` 文件，已在本地修正提交并从受版本控制文件与 Git 对象清理；公开版本没有这些文件。

### 8.2 Release 附件公开下载回验

从 GitHub API 返回的 `browser_download_url` 匿名下载到审查目录并计算 SHA-256，与上传前本地资产及附件内 `SHA256SUMS.txt` 对照：

| Release 资产 | 字节 | 实测 SHA-256 | 公开下载结果 |
| --- | ---: | --- | --- |
| `DDL19-3D-Lab-v1.0.1-full.zip` | 3,345,098 | `466812d8a7df7c5b0744be41ee86c945dd56bfcf1c60a1218b4a38c290787bd0` | 下载成功，哈希一致；ZIP 可读，含标签导出源码、原 GLB、离线 HTML、文档、截图和证据，无 `.git`/`node_modules` |
| `DDL19-Offline.html` | 811,262 | `5a3197ced910d4ae0074292d7de4fd19d3b35a54fc20a6d3169a6311c4015a0f` | 下载成功，与本地重建件及归档内离线件哈希一致 |
| `SHA256SUMS.txt` | 180 | `1a41cf88c55051a63ff53b3daa4f8bd87db8f0badd15f2de48eac30482258410` | 下载成功；两行哈希与实际两个文件一致 |

### 8.3 公网软件回归

- 两层平台证据：GitHub REST 返回 `private=false`、`license.spdx_id=MIT`、`pages.status=built`、`source.branch=main`、`source.path=/`、`https_enforced=true`；随后用真实浏览器打开正式 HTTPS 地址。
- **Chrome 159.0.8154.109**：公网完整回归 13/13 PASS，包括点动 12 线、自锁 15 线保持/停止、触控仿真，以及 10 个自身资源请求、0 外部请求、无错误。脱敏原始报告：[browser-chrome-public.json](evidence/browser-chrome-public.json)。
- **Edge 159.0.4402.78**：公网完整回归 13/13 PASS，点动、自锁、触控仿真和网络/错误检查同套用例全部通过。脱敏原始报告：[browser-edge-public.json](evidence/browser-edge-public.json)。
- **失败尝试如实保留**：首次 Chrome 与 Edge 并行访问时，Chrome 已完成 13/13；Edge 在首次导航返回 `net::ERR_CONNECTION_CLOSED`，没有产出有效报告。随后单独重跑 Edge，13/13 完整通过；没有把失败的初跑当作通过，也没有修改应用绕过网络。
- 公开验证只证明该时刻 Windows 主机上的 Chrome/Edge 和触控仿真实际可用，不将实体 Android、Windows 触摸硬件、豆包 IGA Pages 或真实电气设备写成已通过。

### 8.4 大文件通道与宣传视频核对

- 用户更新：ChatGPT 网页端已成功上传 13.40 MB ZIP，之前 5 MB 推测并非全局限制，因此不强制做 4.5 MB 分卷。DSH 为本项目正式开发与交付通道，源码由本地 Git 提交/推送，不依赖聊天附件。
- 本机实际见到 `publish/DDL19-3D-Lab.zip`：13,396,136 字节，SHA-256 `feacfa1f0f27f4a61d58f4ec54b179f6daf6ef2b60467e8527c2588f4bc633af`，127 条目，包含 `.git`/`node_modules`，文件名清单无视频。它是聊天打包上下文副本，不是正式 Release 资产。
- 原始输入 ZIP、工作树及本机聊天打包副本均未含宣传视频；因此本轮没有对任何视频做画质改动，亦不能虚构已交付不存在的视频。后续提供原视频路径时，应保持原始媒体字节不变并通过 Release 交付；若某附件通道实际拒收再按 [开发与交付流程](DELIVERY.md) 按需无损分卷。
