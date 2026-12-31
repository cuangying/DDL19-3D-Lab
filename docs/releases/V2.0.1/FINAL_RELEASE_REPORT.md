# DDL-19 V2.0.1 正式版最终发布报告

发布日期：2026-12-31（Asia/Taipei）。状态：**已正式发布，V2.0.1 稳定版冻结**。  
在线地址：<https://cuangying.github.io/DDL19-3D-Lab/>  
正式 Release：<https://github.com/cuangying/DDL19-3D-Lab/releases/tag/v2.0.1>  
合并 PR：<https://github.com/cuangying/DDL19-3D-Lab/pull/2>

> 仅用于虚拟教学和电工实操考试复习。未经专业教师现场核验，不得作为真实 220V 或 380V 电气接线依据。本版是移动端兼容性修复，不是 R3，不是照片级模型或完整工业物理仿真。

## 1. 发布结论

- 用户已在红米手机上用 Google Chrome 与系统默认浏览器完成真机验收；阶段确认竖屏布局，随后明确确认**全部真机测试通过并批准正式发布 V2.0.1**。验收记录见 [REAL_DEVICE_ACCEPTANCE.md](REAL_DEVICE_ACCEPTANCE.md)。
- Pull Request #2 已从 Draft 转为 Ready for review；回查无失败检查、`mergeable_state=clean`，随后正常合入 `main`，合并提交 **`52249be1d125c35d6ff7f68b78dd88792ed09c0a`**（merged_at `2026-12-31T04:40:00Z`）。
- `v2.0.1` Release（id `504906741`）已从预发布提升为**正式最新版**（`prerelease=false`、`draft=false`、API `/releases/latest` 返回 `v2.0.1`）。附注标签 `v2.0.1` 仍指向发布提交 `0e4c5163…`，未移动。
- GitHub Pages 已从合并提交 `52249be…` 构建成功（`built`、HTTPS 启用，构建耗时 23,122 ms）；合并后仅追加发布文档，运行文件未变并继续保持冻结。
- 历史 `v1.0.1`、`v2.0-r2` 标签、Release、资产和发布前备份均保留；未 force push、未删除历史版本。详见 [RELEASE_VERIFICATION.md](RELEASE_VERIFICATION.md) 与 [ROLLBACK.md](ROLLBACK.md)。

## 2. 发布范围与模型保护

- 本版只包含移动浏览器宽布局视口误判修复、相机/容器响应加固、人工手机单列兜底、独立诊断与正式名称/构建确定性；**未启动 R3，未增加无关功能，未降低画质**。
- 保留项：`model.mjs` `7db4399c…a039`、`DDL19-Lab.glb` `f4859fbe…1788`（5,877,384 B）、`circuit.mjs` `448c7015…eb26`、`extensions.mjs` `b768f990…1640`、原测试、扩展 CSS、vendor 与启动脚本；原模型 ZIP 仍为 `f1971aee…a106`（2,005,767 B）。
- **50 个虚拟端子、3 个按钮、18 个动态触点、七道实训练习、32 状态显示夹具及电气逻辑全部保持**。Geometry Lock 对 R2 基线 **156/156 PASS**，原 `npm test` **46/46 PASS**；七题实际 UI/评分与 18 触点状态由浏览器套件复核。
- 完整模型/保护证据见 [MODEL_PROTECTION.md](MODEL_PROTECTION.md)。

## 3. 构建、离线件与 SHA-256

| 交付项 | 实际值 |
| --- | --- |
| 官方离线 HTML / 仓库 `DDL19-Offline.html` | 838,558 B；SHA-256 `77b56fca503a0015c8ab29f7f836269dbea97e532623303e3276c0eeb635c8dd` |
| 公网离线 HTML | 同字节、同 SHA-256；由 Pages 从正式 `main` 提供 |
| 公网 `index.html` | 6,796 B；SHA-256 `85ded2ec0ff099f6466aa3059ad4884680cea068b10d11ea4531d33c97179067` |
| 公网 `style.css` | 18,195 B；SHA-256 `a3ac8926e2b0cf5670463a538438af90c278f65a449e73bb288b3b10a20fca99` |
| 公网 `app.mjs` | 37,733 B；SHA-256 `b3bf60941d1bdaca4c745956844d310851f0471563d060177d483206ec843b27` |
| 公网 `responsive.mjs` | 5,297 B；SHA-256 `6f18eca93a071621e3aa9db2d55d54e8df4e755b3ddf438439c234bad93fe94e` |
| 公网诊断页 | 5,254 B；SHA-256 `ef0675adfde4602dcc9b6b94ace042e438df81ae1a43d940766db79fe3404c34` |
| 两次官方 `npm run build:offline` | 均退出 0，输出相同 838,558 B 与相同 SHA-256；`BUILD.py` 固定 LF |

dot 原始离线来源件哈希 `a6d387e1…555c`（838,576 B）为历史冻结来源；正式成品因正式名称/诊断标识与 LF 构建确定性不同而得到上表新哈希。dot 原源码/模型/QA ZIP 与报告/清单原样保留，未混用两套哈希。原始清单缺失的 `DDL19-V2.0.1-同视口修复对照.jpg` 已如实记录为未交付，不伪造。

## 4. 本地与离线 QA 总结

环境：Windows 11、Node v22.24.0、Python 3.12.10、Chrome `159.0.8154.109` 无头、Playwright 软件 WebGL2/移动视口/CDP 触控；下列均非实体设备证据，实体范围另见验收记录。

| 检查 | 实际结果 |
| --- | ---: |
| 输入 SHA-256/清单核对、ZIP CRC/条目安全 | 实际交付 8 项匹配清单；清单自身实算；三个 ZIP 无坏 CRC/穿越/重复；来源 JPG 未交付如实标记 |
| `npm test` | **46/46 PASS** |
| Geometry Lock 对 R2 `main` | **156/156 PASS**，0 fail |
| 官方离线 `tests/browser_release.py` | **13/13 PASS**（桌面/竖屏/横屏） |
| 相机/容器/全屏/网页缩放专项 | **11/11 PASS** |
| 布局矩阵：源码 / 官方离线 | 各 **14/14 配置、70/70 检查** |
| 真实 WebGL 移动渲染 | **2/2 PASS** |
| 真实触控交互套件（旋转缩放/平移、专注、无障碍缩放、三档、三维接线/撤销、点动、自锁） | **8/8 PASS** |
| 独立触控端子命中 | **50/50**（2 用例通过） |
| 七题 UI/评分、18 触点、电机逻辑（2D 回退） | **8/8 PASS** |
| 桌面适屏与宽布局裁切的页面无障碍缩放 | **2/2 PASS** |
| 内嵌/独立诊断；源入口版本查询与离线无外联 | **PASS / PASS** |

命令、脚本适配、失败重试与证据索引见 [QA_TESTING.md](QA_TESTING.md)、[LOCAL_VALIDATION.md](LOCAL_VALIDATION.md) 与 [docs/evidence/V2.0.1/README.md](../../evidence/V2.0.1/README.md)。dot 原报告中的 Linux Chromium 138、Edge、RTX GPU 等历史数据作为来源证据保留，不计入本次重跑。

## 5. 公网正式回验

Pages 构建后，对 <https://cuangying.github.io/DDL19-3D-Lab/> 实际执行：

1. **资源与版本核验 15/15：** 下载 `index.html`、`style.css`、`app.mjs`、`responsive.mjs`、`diagnostic.mjs`、独立诊断页、`model.mjs`、`circuit.mjs`、`extensions.mjs`、`extensions.css`、Three.js 三 vendor 文件、`DDL19-Offline.html` 与 `DDL19-Lab.glb`；全部 HTTP 200、字节/SHA-256 与仓库对应文件一致。公网源入口实际请求 `style.css?v=2.0.1` 与 `app.mjs?v=2.0.1`，页眉/离线 HTML 含 `V2.0.1 正式版`，无候选标识。使用随机查询与 `no-cache` 请求头避免 `max-age=600` 旧缓存混用。
2. **公网功能回归 13/13 PASS：** `tests/browser_release.py` 对正式 HTTPS 地址运行。桌面真实鼠标旋缩、真实三维端子接线/撤销、点动 12 线、自锁 15 线；移动竖/横仿真无横向溢出、CDP 触控旋转缩放、触控 15 线自锁；全部无外部请求、无 JS/控制台/页面/资源错误。默认高清档、50 端子、WebGL2 正常；初始 12 个本站资源请求。
3. **公网移动布局 5/5 PASS：** 标准 393 竖屏（`phone` 单列）、980 布局自动适屏（`phone`，初始缩放≈0.40102，密度补偿 2.49364）、980 布局 1 倍裁切（`phone`）、980 布局/915×412 横屏（`landscape` 并排）、1440 桌面（`standard` 双列）。各配置无页面水平溢出、无控件裁切、stage/worksheet 位于可视宽内、0 页面错误、请求仅本站/数据资源。
4. **离线件 SHA：** 公网 `DDL19-Offline.html` 838,558 B / `77b56fca…58dd`，与仓库及 Release 官方附件一致。

公网证据：[browser-public.json](../../evidence/V2.0.1/public-rerun/browser-public.json)、[mobile-layout-public.json](../../evidence/V2.0.1/public-rerun/mobile-layout-public.json)、[public-downloads.json](../../evidence/V2.0.1/public-rerun/public-downloads.json)、[公网截图](../../evidence/V2.0.1/public-rerun/screenshots)。详细状态/哈希见 [RELEASE_VERIFICATION.md](RELEASE_VERIFICATION.md)。

## 6. Release 资产与历史

- 最终正式 Release 共 **15 个附件**：官方离线 HTML、最终冻结源码归档、独立诊断 HTML、R2 未改模型 ZIP、dot 原 QA ZIP、官方 QA/证据 ZIP、校验清单、Release Notes、QA 测试报告、本地验证、回滚、远程回验、最终发布报告、真机验收记录与 `release-manifest.json`。
- 15 个附件均上传至正式 Release，并通过匿名公开下载重算字节/SHA-256 与 `release-manifest.json` 一致；最终清单逐个记录资产名称、字节、SHA 与来源映射，自身不记录自身哈希。核心附件（官方离线、模型 ZIP、GLB、dot 原 QA）与预发布阶段字节保持；报告/清单/官方 QA 包随正式记录更新。
- `v1.0.1` Release id `495663277` 三附件、`v2.0-r2` Release id `504097253` 13 附件及其标签保持不变。发布前 `main` `b393451…` 的备份分支 `backup/main-pre-v201-20261231` 与完整 bundle（SHA `247bbe46…d9787`）保留。
- 文档更新只追加说明与报告，不移动 `v2.0.1` 标签、不修改已发布模型/电气/离线二进制。最终 `main` 头与 `release-manifest.json` 哈希由最终答复/Release 回查给出。

## 7. 回滚与后续

- 立即离线回滚：打开 R2 正式 Release 离线 HTML（SHA `82538d0a23f642c3e09eb42adf3a4634c03a8bbf3c10cdef59dc0a2ed4a88c57`）；错题键未改，无需数据迁移。
- 如需撤回线上版本：对合并提交 `52249be…` 使用普通 revert/新 PR（禁止 force push/reset --hard），等待 Pages 自动重建并核对运行时回到 R2；保留 `v2.0.1` 标签与资产作为历史，必要时重新将 `v2.0-r2` 设为最新 Release。完整步骤见 [ROLLBACK.md](ROLLBACK.md)。
- **V2.0.1 已正式发布并冻结，等待用户下一步指令；不启动 R3，不修改模型、降低画质、增减端子/触点/课题或重构电气逻辑。**

仅限虚拟教学；请勿依据本软件未经教师核验的示意进行真实高压接线。
