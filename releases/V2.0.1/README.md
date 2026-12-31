# V2.0.1 发布文件与校验

本目录保存 `v2.0.1` 的官方校验清单、dot 原始 SHA 清单（仅作来源）与本分支发布元数据；大型最终附件由 Release 上传，不重复塞入 Git 历史。

- `DDL19-V2.0.1-dot-SHA256.txt`：dot 原始交付清单，原样保留。清单所列 `DDL19-V2.0.1-同视口修复对照.jpg` 未随实际目录交付，不补造；原始候选离线哈希 `a6d387e1…555c` 与官方正式成品 `77b56fca…58dd` 不可混用。
- `SHA256SUMS.txt`：本次官方正式源码/运行文件/原模型与文档的实算 SHA-256（相对仓库根）；dot 来源 ZIP 与官方生成附件见 Release。
- `release-manifest.json`：最终正式 Release 全部附件的名称、字节、SHA 与来源/状态映射；与最终附件匿名下载核验一致。

官方离线 HTML：**DDL19-Offline.html，838,558 B，SHA-256 `77b56fca503a0015c8ab29f7f836269dbea97e532623303e3276c0eeb635c8dd`**。模型未改：`DDL19-Lab.glb` 5,877,384 B / `f4859fbe…1788`；原模型 ZIP 2,005,767 B / `f1971aee…a106`。

`v2.0.1` 已由用户确认红米真机验收全部通过并批准正式发布，现为正式最新稳定版；PR #2 已合入 `main`（合并提交 `52249be1d125c35d6ff7f68b78dd88792ed09c0a`），GitHub Pages 已上线公网回验通过。附件命名、用途与下载后校验见 [INSTALL_OFFLINE.md](../../docs/releases/V2.0.1/INSTALL_OFFLINE.md)、[RELEASE_NOTES.md](../../docs/releases/V2.0.1/RELEASE_NOTES.md)、[FINAL_RELEASE_REPORT.md](../../docs/releases/V2.0.1/FINAL_RELEASE_REPORT.md) 与 Release 页面。
