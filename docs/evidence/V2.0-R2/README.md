# V2.0 R2 证据目录

本目录只保存适合Git的可读、小型、脱敏证据；原始大包保留在Release附件，避免把同一大二进制重复塞进历史。

- `same-camera-r2/01-overall.png` … `09-ddl19a-oblique.png`：用户提供的R2同机位真实离线浏览器截图9张，1024×576高清档，未重绘；用于README展示与后续R1/R2对照。
- `reports/geometry-lock-R2-report.md`、`reports/mechanical-R2.md`、`reports/TYPOGRAPHY_R2.md`、`reports/BROWSER_QA_R2.md`：用户QA ZIP中随附的专项报告原样节选。报告记录最终与旧草稿的边界；原始全部JSON/PNG/日志仍在Release QA附件。
- `input-manifest-original.txt`：用户提供原清单原样副本，含未交付的九图JPG行；实际九项均匹配。
- `local-rerun/`：本次Git整理独立复跑的证据（Geometry Lock、机械probe、glTF校验、R2原脚本桌面/七课/移动、离线兼容regression）。仅去本机绝对路径/URL，不改测试数值/结果；详见 [LOCAL_VALIDATION](../../releases/V2.0-R2/LOCAL_VALIDATION.md)。
- 远程发布回验、PR与旧版本保护状态见 [RELEASE_VERIFICATION](../../releases/V2.0-R2/RELEASE_VERIFICATION.md)。

未在本目录复制：QA性能与测试证据ZIP、R1/R2同机位大图ZIP、初轮对照ZIP。原验收报告单独复制在 `docs/releases/V2.0-R2/ACCEPTANCE_REPORT.md`。所有附件可从v2.0-r2 Release下载并核对 `releases/V2.0-R2/DDL19-V2.0-R2-SHA256.txt`。
