# V2.0 R2 远程发布回验报告

回验日期：2026-12-30（Asia/Taipei）。本文件记录实际上传后的 GitHub 只读回查与匿名下载结果；不代替用户验收，不表示 PR 已合并或 Pages 已更新。

## Git/PR 保护状态

| 项目 | 实际值 |
| --- | --- |
| 公开仓库 | <https://github.com/cuangying/DDL19-3D-Lab> |
| 当前 main（未改动） | `3843173f4278a2bfb8d34609aaef7b1b45981837` |
| 本地备份分支 | `backup/main-pre-v2r2-20261230` → 同一`3843173…` |
| 备份 bundle | 完整历史验证通过，SHA-256 `23f9941aa653d6ee4af8673e3d0be663b39a744e9631b8786dc5b57986027634` |
| 独立发布分支 | `release/ddl19-v2.0-r2`，已push并跟踪远端 |
| Pull Request | Draft **#1**：<https://github.com/cuangying/DDL19-3D-Lab/pull/1>，open、draft=true、merged=false；创建时head `f31d02d…`，文档跟进后远端head `07c6ccd…` |
| 附注标签 `v2.0-r2` | 标签对象 `62203bba19c5f61e0a7a15c671e3e9d4295f4b48` → 提交 `1a385b5e407695c5a44eb9daf628da388041d485` |
| 旧标签 `v1.0.1` | 仍为标签对象 `60c265e3a4325c40c2fa54df47caad29f317a7d3` → `46c3a25e73b680d8282fc2c00f2e04f9cd6b8ae1` |

标签 `v2.0-r2` 在发布附件命名发现需要ASCII别名之前创建；之后仅在发布分支追加文档说明（附件原名映射、本报告），不移动标签/不force push。PR最新head包含完整最终文档；标签源码/模型/离线件字节与PR完全一致，只有说明文字更新。`main`与旧标签均未重写。

## 预发布 Release 回验

- Release id `504097253`，标签 `v2.0-r2`，标题 **DDL-19 V2.0 R2 — High-Fidelity Refinement**，`draft=false`、`prerelease=true`，URL <https://github.com/cuangying/DDL19-3D-Lab/releases/tag/v2.0-r2>。
- 所有附件为 `uploaded`；通过每个API返回的匿名 `browser_download_url` 实际下载到审查目录、重算SHA-256，与本机对应源文件完全一致。本报告追加为附件后共 **13/13** 个附件下载核验通过（九项用户原件+四项小型辅助文本：九项校验、附件名映射、本地复测、本报告）。
- GitHub上传接口把中文名截断为点号；为保证各客户端可正确下载，五个含中文名附件使用语义相同的ASCII别名，原文件字节未改。原名/新名映射保存在 `release-manifest.json`；首次中文名残片仅属本次刚创建的预发布附件，已删除并用ASCII重新上传，未触碰任何旧版Release资产。

| GitHub 实际附件（匿名回验） | 原交付名 | 字节 | 下载SHA匹配 |
| --- | --- | ---: | --- |
| `DDL19-V2.0-R2-Offline.html` | 同名 | 826,973 | YES；`82538d0a…8c57` |
| `DDL19-V2.0-R2-Source.zip` | 同名 | 2,802,440 | YES；`ab0076dc…11c4` |
| `DDL19-V2.0-R2-Model.zip` | 同名 | 2,005,767 | YES；`f1971aee…a106` |
| `DDL19-V2.0-R2-SHA256.txt` | 同名 | 917 | YES；`1a53fdea…728d` |
| `DDL19-V2.0-R2-Acceptance-Report.md` | `DDL19-V2.0-R2-精修验收报告.md` | 11,135 | YES；`45762307…0d1` |
| `DDL19-V2.0-R2-QA-Performance-and-Test-Evidence.zip` | `DDL19-V2.0-R2-QA性能与测试证据.zip` | 1,596,643 | YES；`d881f410…e368` |
| `DDL19-V2.0-R2-Same-Camera-Evidence-R1.zip` | `DDL19-V2.0-R2-同机位证据-R1原版.zip` | 3,878,139 | YES；`90e50f69…af54` |
| `DDL19-V2.0-R2-Same-Camera-Evidence-R2-Refined.zip` | `DDL19-V2.0-R2-同机位证据-R2精修.zip` | 2,855,710 | YES；`337a9478…4071` |
| `DDL19-V2.0-R2-Initial-Field-Comparison.zip` | `DDL19-V2.0-R2-初轮专项实拍对照.zip` | 1,450,481 | YES；`a9f12006…9b2a` |
| `SHA256SUMS.verified-nine.txt` | 仓库实算九项校验 | 902 | YES |
| `release-manifest.json` | 仓库附件名/原名映射清单 | 2,733 | YES |
| `LOCAL_VALIDATION.md` | 本地复测摘要 | 3,711 | YES |

完整SHA与校验细节在 [原始验收报告](ACCEPTANCE_REPORT.md)、[本地验证](LOCAL_VALIDATION.md) 与仓库 `releases/V2.0-R2/`。清单额外JPG未交付，仍如实缺项，不伪造。

## 旧版与线上站没有被本次更新

- 旧 Release id `495663277`（v1.0.1，非预发布）及三附件仍存在；各附件id/大小/更新时间仍为原值（`DDL19-3D-Lab-v1.0.1-full.zip` id932533720、`DDL19-Offline.html` id932533616、`SHA256SUMS.txt` id932533846；更新时间2026-12-24）。
- GitHub Pages状态仍 `built`，构建提交仍 `main` 的 `3843173…`，页面由原V1.0.1提供；未部署Cloudflare，未改Pages设置。
- 本地R1冻结原件哈希核验：Offline `a1c8d3c2151dd643c149f61b36618229bfc7d85d44619f8292adc464ccba516a`、Source ZIP `76459254cffec6f84bd7c3406edd28bf50c88602b101bcc98dfb88d3851ed0ad`，未覆盖。R1原同机位图在R2预发布附件保存。

## 等待用户

PR #1保持Draft/open，验收清单最后一项“用户/维护者检查并确认合并 main”未勾选。本次任务到此等待；不自动合并、不部署 Pages、不开始 R3。
