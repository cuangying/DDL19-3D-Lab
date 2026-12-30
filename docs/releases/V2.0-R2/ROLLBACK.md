# V2.0 R2 发布回滚与历史保护
更新：2026-12-30，用户已验收 R2，PR #1 已合并，R2 已是正式最新版并由 Pages 提供。以下同时保留发布前备份记录与当前回滚方法。

## 当前已发布状态
- R2 合并提交（main）：`344b412a5da1e30a0b4d49009c879256da7dc21e`，由用户验收后的 PR #1 生成；之后仅验收状态文档提交，运行代码/离线哈希未变。
- 确认 R2 验证后再操作：离线文件 SHA-256 `82538d0a23f642c3e09eb42adf3a4634c03a8bbf3c10cdef59dc0a2ed4a88c57`、GLB `f4859fbea894a7b41a4e4d6e3110e07373bd3478a743411f13c10b6f76d91788`。
- `v2.0-r2` Release id `504097253` 已是正式最新（prerelease=false）。原 `v1.0.1`标签/Release/附件保持；不覆盖、不删除旧发行资产。R1仅本地冻结，不伪造其GitHub标签。

## 发布前备份（保留）
- 更新前 `git fetch origin --prune --tags`，本地/远端 main 为 `3843173f4278a2bfb8d34609aaef7b1b45981837`。
- 备份分支 `backup/main-pre-v2r2-20261230` → `3843173…`；Git bundle经 `git bundle verify`完整，SHA-256 `23f9941aa653d6ee4af8673e3d0be663b39a744e9631b8786dc5b57986027634`（本机审查目录，不携带用户凭据/私人路径进仓库）。
- `v1.0.1`附注标签对象 `60c265e3a4325c40c2fa54df47caad29f317a7d3` → `46c3a25e73b680d8282fc2c00f2e04f9cd6b8ae1`；旧三附件与Pages设置均未改。
- R1原件在用户本地交付目录未动：Offline `a1c8d3c2…516a`、Source ZIP `76459254…0ad`；R1同机位九图随R2正式Release附件保存。

## 若已上线版本需要撤回
1. 首先保留证据并确认要撤回的范围；优先在GitHub用 **Revert** 对合并提交 `344b412…` 生成普通回退提交/PR，验证后合并。若只想退回某次文档不影响运行，不改冻结文件；若回退运行时，`git revert -m 1 344b412…` 会恢复合并前main树。保留历史，禁止force push/删旧标签。
2. 回退提交合并到main后，等待 GitHub Pages 自动重建，确认构建提交为新回退提交。不要手工编辑线上网站、不要部署Cloudflare。
3. 回退后检查 `index.html/app.mjs/model.mjs/DDL19-Offline.html` 与v1基线/所需版一致，确保离线SHA恢复为期望值。v1.0.1最终离线原件为 `5a3197ced910d4ae0074292d7de4fd19d3b35a54fc20a6d3169a6311c4015a0f`；R2正式离线为 `82538d0a…8c57`。不要为回滚覆盖原Release附件，GitHub Release可只调整预发布/最新标记或发布撤回说明；v1.0.1资产保持原字节。
4. 最终用户可立即离线回滚：关闭当前页面，打开 v1.0.1 Release 的原离线HTML，或本地保留的R1冻结HTML。错题存储键沿用 `ddl19:mistakes:v1`；无自动数据迁移，`file://`和不同站点来源的本地存储隔离由浏览器决定，清站点数据会丢错题。
5. 回滚后重新验证PC/移动触控、50端子/七题关键流程及Pages读回证据。不要引入R3或修改电气引擎；任何新修复需单独授权。

## 预防检查
- 发布前冻结哈希、CRC、46项Node、144项Geometry Lock与浏览器复测均记录在 `LOCAL_VALIDATION.md` 与 `RELEASE_VERIFICATION.md`。
- Git提交不含令牌/密钥/个人路径/`node_modules`/未交付图片；R2分支合并后远端仍保留供审计。当前正常流程无需回滚，本文件供维护者在用户提出撤回时执行。
