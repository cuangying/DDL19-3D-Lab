# V2.0.1 远程发布回验（预发布验收，未触碰 main/Pages）

回验日期：2026-12-31（Asia/Taipei）。本文件记录实际推送后的 GitHub 只读回查、Release 上传与匿名下载结果；**不是用户批准记录，也不是正式上线声明**。

## 1. Git、PR、标签与 Release 状态

| 项目 | 实际值 |
| --- | --- |
| 公开仓库 | <https://github.com/cuangying/DDL19-3D-Lab> |
| 修复分支 | `fix/mobile-v2.0.1`，已推送并跟踪远端；本阶段提交 `0e4c5163ed2215c543b42d5a0e5dddbd70e88234` |
| Pull Request | Draft **[#2](https://github.com/cuangying/DDL19-3D-Lab/pull/2)**：open、draft=true、merged=false；head `0e4c516…`，base `main`，回查时 mergeable=true |
| 更新前 main / 本地备份 | `b393451fe1ad7ae80914fcf8fd1679a838e5f3aa`；本地 `backup/main-pre-v201-20261231` 同值 |
| 完整备份 bundle | `main-before-v201.bundle`，`git bundle verify` 完整历史，SHA-256 `247bbe46eb578c704eb1833fbb43cd9a93a6783c4d40e1574e0b7c2fad5d9787` |
| 当前 `main` / `origin/main` | 仍为 **`b393451fe1ad7ae80914fcf8fd1679a838e5f3aa`**，本轮未合并 |
| 附注标签 `v2.0.1` | 标签对象 `f8487c7f88706607eb534408b20022b9d28d4611` → 提交 `0e4c5163ed2215c543b42d5a0e5dddbd70e88234` |
| 预发布 Release | id **`504906741`**，tag `v2.0.1`，标题 **DDL-19 V2.0.1 正式版 — 移动端兼容性修复**，`draft=false`、`prerelease=true`、发布目标分支 `fix/mobile-v2.0.1`；<https://github.com/cuangying/DDL19-3D-Lab/releases/tag/v2.0.1> |
| API `/releases/latest` | 仍返回 `v2.0-r2`（id `504097253`，prerelease=false）；V2.0.1 未成为最新正式版 |
| GitHub Pages | 状态 `built`、source `main /`、HTTPS已启用；最新构建仍是 `b393451f…`（2026-12-30T15:26:54 更新），未由 V2.0.1 触发 |
| 历史正式 R2 | 标签对象 `62203bba…` → 提交 `1a385b5e…`；Release id `504097253`，仍为正式最新，13 附件及更新时间保持 |
| 历史 v1.0.1 | 标签对象 `60c265e3a4325c40c2fa54df47caad29f317a7d3`；Release id `495663277` 与三附件保持，未覆盖/删除 |

说明：Release 创建时先记录 `published_at=2026-12-31T04:29:32Z`（API 回传本地化显示为 04:29:32）；分支在标签之后只追加本回验、清单与验收状态文档，不移动标签、不 force push，也不改已上传的离线/源码/模型/QA 字节。

## 2. Release 附件、实际上传与匿名下载

下列 11 个附件在首次上传后逐项通过 GitHub 返回的公开 `browser_download_url` 匿名下载到审查目录，重算 SHA-256 与 API `digest`、本机上传源文件三方一致。备份/匿名下载记录保留在本机审查区；下表为 API 返回值。

| 附件（ASCII 名） | 字节 | GitHub API digest / 匿名下载重算 SHA-256 | asset id |
| --- | ---: | --- | ---: |
| `DDL19-V2.0.1-Offline.html` | 838,558 | `77b56fca503a0015c8ab29f7f836269dbea97e532623303e3276c0eeb635c8dd` | 975943662 |
| `DDL19-V2.0.1-Source.zip` | 10,983,312 | `1c9d859aae87391e8b2e85e3e16b4e4c571d962e3b5c77261ca889bed9043c9f` | 975944473 |
| `DDL19-V2.0.1-Mobile-Viewport-Diagnostic.html` | 5,254 | `ef0675adfde4602dcc9b6b94ace042e438df81ae1a43d940766db79fe3404c34` | 975943151 |
| `DDL19-R2-Model-Unchanged.zip` | 2,005,767 | `f1971aeee638437978b67843e077ba3dbcc5b730ed300a0f65f950d10469a106` | 975941931 |
| `DDL19-V2.0.1-Dot-QA-Evidence.zip` | 2,908,748 | `31cb319c46dac52ed81a51b8fe21432a551d7de2157810b4da842d3b3f731429` | 975942782 |
| `DDL19-V2.0.1-Official-QA-Evidence.zip` | 3,202,541 | `8b96b893f7ea077bcee588c8151ed067f710122b0f499f3bd2a8a578f61cea70` | 975943229 |
| `DDL19-V2.0.1-SHA256SUMS.txt` | 3,587 | `6917c92247937f55f006d26550d848d71e3004d8039566efa5fdf8937007b055` | 975944386 |
| `DDL19-V2.0.1-Release-Notes.md` | 6,647 | `1a1c9a918847f01d076bf88d1599285ee718980c84bdfc57eb30dfc855fd801f` | 975944205 |
| `DDL19-V2.0.1-QA-Testing.md` | 11,887 | `35d3439decb8ba67ea64829bbdf5bdd8971d7615cba6f79a03796d9e3ade4ced` | 975944114 |
| `DDL19-V2.0.1-Local-Validation.md` | 8,568 | `4fa0c40ebc14e29b6cbaa9c796ce28c71264414c41dc701c0f5c9b53c20969af` | 975943077 |
| `DDL19-V2.0.1-Rollback.md` | 4,864 | `16234d19d8efba7d73af32f63a73caba5a9cde05296b474bbcce6b959de300b4` | 975944308 |

**后补辅助附件：** 本报告定稿后上传 `DDL19-V2.0.1-Release-Verification.md` 与 `release-manifest.json`，使最终 Release 共 **13 个附件**。`release-manifest.json` 记录其余 12 个附件的名称、字节、SHA 与来源映射（包括本报告文件，不含清单自身）；本报告不写自身哈希，避免自引用循环。上传/下载核验后的最终清单值以 Release 附件与 `release-manifest.json` 为准；匿名下载的 11 项初核全部为真（11/11，0 mismatch）。后补两附件同样执行匿名下载核对，详见最终清单与答复。

### 附件口径

- 官方离线 HTML 哈希 `77b56fca…58dd` 是本次正式源码与正式名称重建的成品；dot 原交付的 `a6d387e1…555c` 是 838,576 B 的来源冻结件，仅通过 dot QA 附件/清单保留，不替代官方下载。两者差异原因见 [LOCAL_VALIDATION.md](LOCAL_VALIDATION.md)。
- 源码归档从标签 `v2.0.1` 用 `git archive` 生成，顶层 `DDL19-V2.0.1/`；以实际附件 SHA 为准。完整源/模型 ZIP/官方 QA ZIP 不互相冒名；模型未改的来源 ZIP 哈希仍是 `f1971aee…a106`。
- 官方 QA ZIP 内含本次 26 个证据文件（脱敏 JSON/日志/截图）、稳定发布报告与增量 QA 脚本；70 个条目、重复名/CRC 校验通过。dot 原 QA ZIP 原样 87 条目，不重打包以保持原哈希。
- `DDL19-V2.0.1-SHA256SUMS.txt` 含 41 行，覆盖核心运行/保护文件、关键文档与本版来源哈希；实际用 Python 逐项复算 41/41 匹配。该清单不列自身、可变回验或 `release-manifest.json`，避免自引用哈希。
- 本 Release 不含原清单未实际交付的 `DDL19-V2.0.1-同视口修复对照.jpg`；不补造不存在的视觉证据。

## 3. 远程回验的证据边界

- 上传 API 返回的 `digest` 与匿名下载的 `SHA-256`、本机文件哈希一致：上表初核 **11/11 PASS**；没有把上传超时重试误计为额外版本。上传过程中 `Dot-QA-Evidence.zip` 首次 SSL 失败后重试成功，最终条目与摘要均正确。
- GitHub API 回查时：PR draft=true/merged=false，Release prerelease=true/draft=false，latest=`v2.0-r2`，main/Pages 均仍为 `b393451…`。未对 main、PR #2 或 Pages 做合并/部署/状态变更。
- 远端只读/匿名下载验证不能代替用户手机验收，也不能代替批准后的公网 V2.0.1 实际加载检查；这两项分别等待用户确认和批准后执行。
- 当前预发布验收对象只有：用户明确确认的红米手机 + Chrome/系统默认浏览器 **竖屏布局**，以及本报告对应的本地自动/仿真证据。横屏、全屏、真实触控接线、三档画质实机体验、其他真机/厂商内置浏览器、长期性能均未标通过。

## 4. 等待用户决定

本阶段已完成：输入与哈希校验、R2 备份、最小源码更新与正式名称、离线重建、46/46 + 156/156 与浏览器/触控回归、独立分支推送、Draft PR #2、`v2.0.1` 标签/预发布 Release、附件上传/匿名下载核验。

请用户在同一台红米手机的 Google Chrome 与系统默认浏览器继续确认横屏、全屏、触控接线及三档画质等剩余真机功能正常，并明确批准发布。收到确认后才执行：PR 转正/合入 `main` → Release 提升正式最新 → 等待 Pages 自动构建到新 `main` → 下载公网 `index`/`?v=2.0.1` CSS/JS/模块/离线 HTML，核对正式版标识并避免旧缓存混用 → 对公网 V2.0.1 重跑回归并追加本报告。获批前线上地址仍提供 R2；回滚见 [ROLLBACK.md](ROLLBACK.md)。
