# V2.0 R2 发布回滚与历史保护

## 发布前备份（已完成）

- 开始前 `git fetch origin --prune --tags`，本地 `main` 与远端均为 `3843173f4278a2bfb8d34609aaef7b1b45981837`（`docs: attach final public regression evidence`），工作区干净。
- 创建本地备份分支 `backup/main-pre-v2r2-20261230` 指向同一提交。
- 生成并验证 `v2r2-audit/main-before-v2r2.bundle`，包含当时全部 refs/历史（bundle verify完整）；SHA-256 `23f9941aa653d6ee4af8673e3d0be663b39a744e9631b8786dc5b57986027634`，3,331,603 B（本机备份，不提交用户目录/凭据）。
- 原标签 `v1.0.1` 仍是附注标签对象 `60c265e3a4325c40c2fa54df47caad29f317a7d3` → 发布提交 `46c3a25e73b680d8282fc2c00f2e04f9cd6b8ae1`；原Release id495663277、附件与Pages配置均不改。
- R1本地原文件在用户交付目录未写入或覆盖；原R1同机位图随R2 Release附件作为历史基线保存。R1原本未发布GitHub，本次不伪造其历史标签。

## PR未合并前

- 新版本只在 `release/ddl19-v2.0-r2` 与预发布 `v2.0-r2`。关闭PR或删除该远端分支不会改变 `main`、v1.0.1标签/Release或Pages。不要使用force push、强推标签或删除旧Release。
- 本分支未修改Pages设置/未部署Cloudflare/未改线上网站；正常打开Pages仍是V1。维护者验收前不得合并main。

## 已合并后需撤回（由维护者决定）

1. 优先使用普通 `git revert <合并提交或R2发布提交>` 并在新PR验证后合并，保留历史；禁止rewrite历史/force push。
2. 若尚未接受 `v2.0-r2` Release，可将其标记/保持预发布或由维护者在验收后处理；不要覆盖或篡改 `v1.0.1` Release资产。GitHub Release资产可被替换时应优先发布撤回说明/新补丁而非改写旧资产。
3. `main`恢复V1运行时的代码即回到旧SHA/tag `v1.0.1` 内容；docs历史新增可保留。确认 `DDL19-Offline.html` 恢复为V1 SHA `5a3197…a0f` 或直接checkout v1.0.1运行资源，等待Pages自身从main重建。
4. 最终用户离线回滚：关闭R2，打开原版V1.0.1 Release离线HTML或R1本地冻结HTML（`a1c8d3c2…516a`）；没有本地数据迁移。错题键沿用 `ddl19:mistakes:v1`；`file://`/站点存储隔离由浏览器决定，不承诺跨路径自动共享。清站点数据会删错题。
5. 回滚后核对SHA、线上仅读HTTP/浏览器响应与Pages构建；本次授权不包含擅改线上，因此不在本次执行任何回滚/合并/发布Pages操作。

## 验收检查

- PR diff只含R2运行时/模型/QA/文档与校验，不含密钥、令牌、个人路径、node_modules或未交付图片。
- 预发布附件匿名下载核验SHA与清单、v1.0.1 Release附件及tags再读确认未变。
- 如发现R2不合适，停止在预发布等待，不开R3、不改电气引擎。
