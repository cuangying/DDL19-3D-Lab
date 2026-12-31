# V2.0.1 正式发布保护、回滚与历史保留
更新：2026-12-31。V2.0.1 已由用户确认红米真机验收全部通过并批准正式发布；本文件保留发布前备份记录，并给出当前稳定版的撤回路径。未 force push、未重写历史、未启动 R3。

## 1. 当前已发布状态与备份
- **V2.0.1 合并提交（main）**：**`52249be1d125c35d6ff7f68b78dd88792ed09c0a`**，由 Ready-for-review 的 Pull Request #2 正常合并生成；后续只追加发布文档，不改运行文件。
- **正式 Release**：`v2.0.1`，id `504906741`，`prerelease=false`、`draft=false`、最新正式版；标签仍为附注对象 `f8487c7f88706607eb534408b20022b9d28d4611` → 发布提交 `0e4c5163ed2215c543b42d5a0e5dddbd70e88234`。后续文档提交不移动标签。
- **GitHub Pages**：已从 `main` 合并提交 `52249be…` 自动构建成功，HTTPS 启用；在线地址 <https://cuangying.github.io/DDL19-3D-Lab/>。
- **发布前备份**：更新前 `main`/`origin/main` 为 `b393451fe1ad7ae80914fcf8fd1679a838e5f3aa`（R2 正式记录）；本地备份分支 `backup/main-pre-v201-20261231` 同值。完整 `git bundle` 为 `main-before-v201.bundle`（本机审查区，不提交仓库），`git bundle verify` 通过，8,468,940 B，SHA-256 `247bbe46eb578c704eb1833fbb43cd9a93a6783c4d40e1574e0b7c2fad5d9787`。
- **历史 v1.0.1**：附注标签对象 `60c265e3a4325c40c2fa54df47caad29f317a7d3` → `46c3a25e73b680d8282fc2c00f2e04f9cd6b8ae1`；Release id `495663277` 与三附件保持，未覆盖/删除。
- **历史 v2.0-r2**：附注标签对象 `62203bba19c5f61e0a7a15c671e3e9d4295f4b48` → `1a385b5e407695c5a44eb9daf628da388041d485`；Release id `504097253`、13 个附件与 R2 正式记录保持。R2 离线 SHA-256 `82538d0a23f642c3e09eb42adf3a4634c03a8bbf3c10cdef59dc0a2ed4a88c57`。

## 2. 立即离线回滚（推荐先做）
- 关闭 V2.0.1，打开此前验证过的 [R2 正式 Release](https://github.com/cuangying/DDL19-3D-Lab/releases/tag/v2.0-r2) 的 `DDL19-V2.0-R2-Offline.html`，或本机保留的 R2 冻结离线 HTML；核对 SHA-256 为 `82538d0a…8c57`。
- R2 不需要数据转换；V2.0.1 未迁移或改写原电气/错题格式。错题键沿用 `ddl19:mistakes:v1`，新增布局偏好键 `ddl19.layoutPreference.v201`，R2 不读取该布局键，因此直接回滚不会损坏错题。`file://` 与不同站点/路径的存储隔离由浏览器决定；清理站点数据会丢失错题。
- 本地模型与原 R2 源档仍在历史提交 `b393451…` 与备份中，不需要重新下载或重建模型。

## 3. 正式上线后的撤回流程（需后续明确指示）
1. **保留证据**：记录问题、范围、线上版本与需要撤回的运行文件；不删除标签、旧 Release、历史提交或备份。
2. **优先普通 revert / 新 PR**：实际合并提交为 `52249be1d125c35d6ff7f68b78dd88792ed09c0a`。可在 GitHub 对 PR #2 的合并提交创建普通 Revert PR，审查后正常合并；命令行等价形式为 `git revert -m 1 52249be1d125c35d6ff7f68b78dd88792ed09c0a`。若该提交之后的发布文档修改导致文档冲突，按当时文档保留或合并，运行时文件必须恢复 R2；禁止 reset --hard、force push 或改写原合并提交。
3. **运行时回退校验**：回退提交的 `index.html`、`style.css`、`app.mjs`、`BUILD.py`、`package.json`、`package-lock.json`、`DDL19-Offline.html` 及新增模块应与 R2 `b393451…` 生效版本对应；R2 模型 `DDL19-Lab.glb` `f4859fbe…1788`、`model.mjs` `7db4399c…a039`、`circuit.mjs` 与 `extensions.mjs` 始终未改，应继续一致。清理仅属于 V2.0.1 且不再被引用的新模块/诊断入口后确认离线 SHA 回到 `82538d0a…8c57`。
4. **等待 Pages 重新构建**：合并回退 PR 后确认 GitHub Pages 最新构建提交为新回退提交；不要手工修改线上目录、部署 Cloudflare 或回写 Pages 配置。
5. **Release 处置**：保留 `v2.0.1` 标签/资产作为历史，不改写已发布离线/源码/模型字节；可将 `v2.0.1` 标注为撤回/问题说明。若需切换最新版，重新将 `v2.0-r2`（id `504097253`、现仍是正式 Release）设为最新并核对 API `/releases/latest`；不要删除 `v1.0.1`/`v2.0-r2`。
6. **公网回验**：GET 公网 `index.html`、带版本查询的 CSS/JS/模块与离线 HTML，确认加载 R2 冻结哈希/版本，避免 `max-age=600` 旧缓存混用；重跑公开基础回归。
7. **冻结后续**：撤回操作单独记录；不借回滚启动 R3、不修改模型结构或电气引擎，任何后续修复另开版本与审查。

## 4. 数据与辅助重置
- 布局偏好存储在本机 `localStorage`（键 `ddl19.layoutPreference.v201`）；需要恢复自动布局可在帮助中选择自动，或使用 `?layout=auto`。该操作与回滚 V2 工程独立。
- 错题记录键 `ddl19:mistakes:v1` 未改；清理站点数据会清空错题，回滚前如需保留请按浏览器实际来源分别备份（`file://` 与 Pages 不保证共享存储）。

## 5. 正式发布保护检查
- PR #2 正常合并前已确认无失败检查、`mergeable_state=clean`；合并提交 `52249be…` 与 Release 正式提升、Pages 构建均记录于 [RELEASE_VERIFICATION.md](RELEASE_VERIFICATION.md) 与 [FINAL_RELEASE_REPORT.md](FINAL_RELEASE_REPORT.md)。
- V2.0.1 已冻结为稳定版；模型/GLB/50 端子/18 触点/七题/电气逻辑未改（Geometry Lock 156/156）。公开回验 13/13 功能、5/5 布局、15/15 文件哈希均通过。
- 用户真机确认范围为红米手机 Chrome 与系统默认浏览器验收项；其他机型/内置浏览器/实体 Windows 触摸屏/长期性能未纳入，见 [REAL_DEVICE_ACCEPTANCE.md](REAL_DEVICE_ACCEPTANCE.md)。

仅限虚拟教学；未经专业教师现场核验，不得用于真实 220V/380V 电气接线。
