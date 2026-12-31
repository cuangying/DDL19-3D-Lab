# DDL-19 V2.0.1 更新指南（DSH使用，必须先由用户确认）
## 先验收，不授权现在更新
- 目标仓库 `cuangying/DDL19-3D-Lab`，线上 Pages https://cuangying.github.io/DDL19-3D-Lab/。
- 2026-12-31 只读核对：main 固定提交 `b393451fe1ad7ae80914fcf8fd1679a838e5f3aa` 与公开 Pages 的15个关键响应和R2冻结文件逐字节一致。部署时需再次读取当前 main；不要假设仍是该提交。
- 不推送 GitHub、不改 Pages，直至用户在同一台红米手机默认浏览器与 Chrome 真机确认竖屏、横屏、接线、缩放都正常。
- 最终候选离线 HTML SHA256 `a6d387e1196745c2eaf7307e6ad86c0b82a094dd66b3f3fcdf574eb2c6b9555c`（838,576 bytes）。下载独立候选 HTML（直接用浏览器运行），如果系统文件预览不支持脚本，在可信私有局域网使用源码目录中的 START_LAN.cmd 验收；不要进行端口转发或开放公网。不久后关闭测试服务。
- 若仍异常：帮助→手机布局→强制手机单列；使用独立诊断 HTML 或「帮助→视口诊断」复制参数和两张截图。确认浏览器是否开启电脑版网页。不要禁用正常无障碍缩放。

## DSH在用户明确批准后的步骤
1. 在干净本地副本中查看 `git status --short` 和 `git rev-parse HEAD`；如存在其他未提交工作，保留，不覆盖。执行只读 `git fetch origin` 后比对当前仓库及R2；若当前存在其他功能更新，暂停并向用户报告冲突。不执行 reset --hard 或 force push。
2. 解压候选完整源 ZIP 与单独模型 ZIP，将 DDL19-Lab.glb 置于项目根目录。验证交付 SHA256 文件；保护如下R2：
   - model.mjs: `7db4399cd666c33d034703ec4e0d98b30902f9663ab59dac99cfd2733767a039`
   - circuit.mjs: `448c701548f0d8c7825b0bf57ed70a9950ef05cec2d3ff7b1ed1d9830fe2eb26`
   - extensions.mjs: `b768f9902866606f32227d3f937f91c4010ee194b5663189b7d13703e4051640`
   - DDL19-Lab.glb: `f4859fbea894a7b41a4e4d6e3110e07373bd3478a743411f13c10b6f76d91788`
   - 不修改原46项测试、vendor、扩展CSS、启动脚本及历史发布。
3. 只把本轮兼容性相关文件 overlay 到本地副本：`index.html, style.css, app.mjs, responsive.mjs, diagnostic.mjs, DDL19-Mobile-Viewport-Diagnostic.html, BUILD.py, DDL19-Offline.html, README.md, CHANGELOG.md, package.json, package-lock.json, docs/GITHUB_UPDATE_V201.md`。按需添加本轮QA脚本/报告，排除绝对工作路径、node_modules、私人日志与大型原始截图。不要覆盖 R2 模型、引擎或其他文件。
4. `npm test` 应46/46；用本机 esbuild（0.25.10）运行 `python BUILD.py` 或 `npm run build:offline`。精确源码差异重新审查。候选 HTML 经过真机验证后，优先直接使用校验通过的冻结构建；若 Windows 构建产生 CRLF 换行或其他字节差异，不把它假称同一 SHA，重跑验证。确认源码入口版本查询 `style.css?v=2.0.1`、`app.mjs?v=2.0.1`，离线 HTML 无外部脚本/资源请求。
5. 新建本地分支，例如 `fix/mobile-v2.0.1`；git diff --stat、git diff 和锁定文件 SHA 复核。按清单 stage，使用明确提交消息，如 `fix: preserve responsive mobile layout on wide viewports`。**只有用户确认实际发布后**才允许按仓库现有流程正常 push/PR/合并；不要 force push、删除 tag、改 GitHub Pages 配置或凭据。保留 V1.0.1、V2.0 R2 及历史 release。
6. Pages 传播后从公开URL重新 GET 确认 index、app、CSS 和所有新模块实际返回新版本（原响应 max-age=600秒）；在默认浏览器与 Chrome 刷新/重新进入版本标识 V2.0.1。必要时清除此站点缓存而非所有浏览器数据，或使用一次版本查询 `?v=2.0.1`。发布确认后再报告链接和实测。
7. 回滚：本地直接打开之前验证过的 R2 HTML，不需转换存档。若已部署且必须回滚，经过用户批准，用 `git revert <实际热修提交SHA>` 正常新提交恢复前版并等 Pages 重新发布；不用 reset/force push。保留旧提交与版本。

仅限虚拟教学，未经老师核验不得作为真实高压电气接线依据。
