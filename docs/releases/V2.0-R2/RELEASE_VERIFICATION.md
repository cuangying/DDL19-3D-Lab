# V2.0 R2 正式发布与远程回验报告

最终回验日期：2026-12-30（Asia/Taipei）。用户先用电脑、手机实际试用并回复“我验收了，电脑手机都试过了，发布最新版”，随后完成 PR 合并、正式 Release 提升和 GitHub Pages 公网构建验证。本报告不把自动化模拟说成用户真机验收，也不把视觉精修说成工业物理仿真。

## 1. 用户验收后的正式发布状态

| 项目 | 实际值 |
| --- | --- |
| 公开仓库 | <https://github.com/cuangying/DDL19-3D-Lab> |
| PR #1 | <https://github.com/cuangying/DDL19-3D-Lab/pull/1>，已合并（closed、merged=true），merged_at `2026-12-30T15:19:53Z`，merged_by `cuangying` |
| R2 合并提交（Merged main） | `344b412a5da1e30a0b4d49009c879256da7dc21e`，父提交 `3843173…`（原 main）与 `89a4272…`（R2分支最终提交） |
| 合并前 main / 本地备份 | `3843173f4278a2bfb8d34609aaef7b1b45981837`；`backup/main-pre-v2r2-20261230` 同该值 |
| 备份 bundle | 完整历史验证通过，SHA-256 `23f9941aa653d6ee4af8673e3d0be663b39a744e9631b8786dc5b57986027634` |
| R2 附注标签 `v2.0-r2` | 标签对象 `62203bba19c5f61e0a7a15c671e3e9d4295f4b48` → 提交 `1a385b5e407695c5a44eb9daf628da388041d485` |
| R2 正式 Release | id `504097253`，标题 **DDL-19 V2.0 R2 — High-Fidelity Refinement**，`prerelease=false`、`draft=false`、`make_latest=true`；API `/releases/latest` 返回 `v2.0-r2` |
| 在线体验 | <https://cuangying.github.io/DDL19-3D-Lab/>，GitHub Pages `built`，`source=main /`，HTTPS已启用 |
| 旧 v1.0.1 | 标签仍为附注对象 `60c265e3…7d3` → `46c3a25e…8ae1`；Release id `495663277` 三附件未覆盖/未删除 |

说明：`v2.0-r2` 标签固定在首个 R2 发布提交，后续附件ASCII别名、回验及正式发布文档只追加为普通提交并随 PR 合并/验收状态更新，不 force push、不重写标签或历史。发布资源的离线 HTML/源/模型字节在该标签与最终 main 相同，仅文档状态更新。

## 2. GitHub Pages 已升级为 R2（实际公网证据）

- Pages `builds/latest`：`status=built`、`commit=344b412a5da1e30a0b4d49009c879256da7dc21e`，2026-12-30T15:20:43Z 完成。Pages 由 main 根目录自动构建，没有手动部署 Cloudflare 或改 Pages 设置。
- 公网根页面 `https://cuangying.github.io/DDL19-3D-Lab/` 实际下载：6,790 bytes，SHA-256 `0d9fe1c7dd3ce74a7e2e92fab422be2c358c1ef8a73da944d03c8a196994d3e7`，与仓库 R2 `index.html` 一致（含R2画质选择/新界面；不再是V1源页面）。
- 公网离线交付 `https://cuangying.github.io/DDL19-3D-Lab/DDL19-Offline.html` 匿名下载：826,973 bytes，SHA-256 **`82538d0a23f642c3e09eb42adf3a4634c03a8bbf3c10cdef59dc0a2ed4a88c57`**，与冻结 R2 完全一致。
- 公网真实浏览器回归（Windows 11、Chrome `159.0.8154.109` 无头）：对正式HTTPS地址运行 `tests/browser_release.py` **13/13 PASS**。确认默认 R2 `quality=high`、122,332 绘制三角面、50端子、WebGL2正常；桌面鼠标旋缩、实际3D点线/撤销、点动12线、15线自锁松手保持/停止、竖/横移动触控仿真及无外部请求/错误均通过。脱敏证据：[`browser-public-r2.json`](../../evidence/V2.0-R2/local-rerun/browser-public-r2.json)（仓库路径 `docs/evidence/V2.0-R2/local-rerun/browser-public-r2.json`）。
- 用户已实际使用电脑和手机验收 R2；上述自动化补充的是客观部署哈希/公网交互证据，不将仿真标为新的实体Android测试。

## 3. 正式 Release 附件回验（仍为13项）

Release由预发布提升为正式最新版后，13个附件保持：九个用户原始交付件＋四个小型核验辅助文本。所有附件 `state=uploaded`；正式发布前已逐项用匿名 `browser_download_url` 下载并重算哈希，与本地原件/发布文档匹配 **13/13**。升级正式版不改九项原始附件字节；辅助 `release-manifest.json` 更新为正式 `prerelease=false` 并重新校验。

| GitHub 实际附件（ASCII可稳定下载） | 原交付名 | 字节 | SHA-256 |
| --- | --- | ---: | --- |
| `DDL19-V2.0-R2-Offline.html` | 同名 | 826,973 | `82538d0a23f642c3e09eb42adf3a4634c03a8bbf3c10cdef59dc0a2ed4a88c57` |
| `DDL19-V2.0-R2-Source.zip` | 同名 | 2,802,440 | `ab0076dc7c254506e1f670a2d9e82b0cd8624b77d283ae31d1ffbe34707011c4` |
| `DDL19-V2.0-R2-Model.zip` | 同名 | 2,005,767 | `f1971aeee638437978b67843e077ba3dbcc5b730ed300a0f65f950d10469a106` |
| `DDL19-V2.0-R2-SHA256.txt` | 同名 | 917 | `1a53fdea8aa7aae5ab0699a96e5fa2dac75d55fdf9f7fa31235a9ade1d5e728d` |
| `DDL19-V2.0-R2-Acceptance-Report.md` | `DDL19-V2.0-R2-精修验收报告.md` | 11,135 | `4576230740dcda78a0380802125d96ea665f1ebfa76416fabee7c39ce22cc0d1` |
| `DDL19-V2.0-R2-QA-Performance-and-Test-Evidence.zip` | `DDL19-V2.0-R2-QA性能与测试证据.zip` | 1,596,643 | `d881f4105a4d340cdcfc8138a4db34f2c4cceb95e8d242b8287e6ee0d787e368` |
| `DDL19-V2.0-R2-Same-Camera-Evidence-R1.zip` | `DDL19-V2.0-R2-同机位证据-R1原版.zip` | 3,878,139 | `90e50f6911e99c6778aa81a525cfa0dbfcfc5f1145489eace3978f0e0a16af54` |
| `DDL19-V2.0-R2-Same-Camera-Evidence-R2-Refined.zip` | `DDL19-V2.0-R2-同机位证据-R2精修.zip` | 2,855,710 | `337a94789884604381fea1546d7e673c19254964362f196368c24572e5274071` |
| `DDL19-V2.0-R2-Initial-Field-Comparison.zip` | `DDL19-V2.0-R2-初轮专项实拍对照.zip` | 1,450,481 | `a9f120064116a87e171c4794411629b0934bae3d15b9701b5353b2b96f579b2a` |
| `SHA256SUMS.verified-nine.txt` | 九项原件实算校验（不含辅助文本） | 902 | `73efacf1a7c7b651379866317e8c77f1ef33ae59a39739db58635cebacce57d5` |
| `release-manifest.json` | 原名/附件名/大小/SHA/正式状态 | 见附件API | 正式版重上传后以Release资产API/SHA文件为准 |
| `LOCAL_VALIDATION.md` | 本次整理本地复测摘要 | 3,711 | `996038795aa23c227ce0355c686f63b388f52eb27926528dd5364674df277132` |
| `RELEASE_VERIFICATION.md` | 本报告（正式发布后更新重传） | 见附件API | 以GitHub资产API `digest`/实下载为准 |

- 5个含中文名附件采用ASCII别名，原始字节不变；原名、新名映射在 `release-manifest.json` 与 `releases/V2.0-R2/`。模型ZIP `f1971…a106` 与其内GLB `f4859f…1788` 是两级哈希。
- 原SHA清单多列的 `DDL19-V2.0-R2-同机位九图对照.jpg` 不在实际交付九文件，未伪造；其余九项原SHA全部一致，六ZIP CRC无坏项。
- 正式发布后对更新过的辅助附件及九项原件均重下载验真；九项原件与旧v1.0.1附件从未被替换/覆盖。

## 4. 旧版、R1与安全边界

- 旧Release id `495663277`（v1.0.1正式）及三附件id/大小/更新时间仍是2026-12-24原值，标签对象不变。
- R1本地冻结原件未写入/覆盖：Offline `a1c8d3c2151dd643c149f61b36618229bfc7d85d44619f8292adc464ccba516a`、Source ZIP `76459254cffec6f84bd7c3406edd28bf50c88602b101bcc98dfb88d3851ed0ad`；R1同机位九图保存在R2 Release附件。
- 正式发布不改变能力声明：视觉精修，50虚拟端子/18动态触点/七题及原逻辑/三档画质已验证；无工程级物理电气计算、无完整热过载/缺相诊断，长期温度内存、实体Android全机型性能未验收，不得用于真实高压接线。
- 如需撤回已合并版本，优先普通 `git revert 344b412…`/新PR并等待Pages重建；绝不force push、不删旧标签/Release。详 [ROLLBACK.md](ROLLBACK.md)。
