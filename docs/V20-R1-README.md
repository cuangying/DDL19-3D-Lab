# DDL-19 Virtual Electrical Training Lab V2.0 Refinement（候选）

**保留原版，精致化原版。** 从 V1.0.1 独立副本迭代，未推送 GitHub、未部署 Pages。原布局及电路逻辑不被重新设计。原 GitHub 在线版仍是 V1.0.1，不能用于验收本候选。

## 使用
- Windows：双击 `DDL19-Offline.html` 或 `START_WINDOWS.cmd`；建议 Edge、Chrome。无需联网，Three.js 已内置。
- 安卓：下载单文件 HTML，用支持本地 HTML/JavaScript/WebGL2 的系统浏览器打开。若文件预览器阻拦脚本，可用 Windows 解压目录内 `START_LAN.cmd` 在可信局域网访问。实体安卓性能需真机验证。
- 「画质」：流畅降低分辨率、线段与非必要细节；高清使用环境反射及阴影；极致提高采样与阴影精度。不是保证设备固定帧率。
- 拖动旋转，滚轮或双指缩放，右键或双指平移。菜单新增整块设备近景；SB3 使用避挡聚焦视角。
- DDL-19A 新增外形仅供观察：未接入仿真，不新增虚拟端子。旧 50 端子、18 示教触点、3 按钮、7 道练习继续使用。
- `DDL19-Lab.glb` 是静态模型，网页运行时使用 `model.mjs` 生成几何；GLB 不包含电气逻辑。

## 运行和测试
- 本地 `python -m http.server 8190` 访问 `index.html`；`npm test` 运行原 46 项测试。使用 `BUILD.py --esbuild <本地 esbuild>` 可重建离线 HTML。`export_model.py --chromium <路径>` 输出 GLB。
- 新验收记录见 `qa/`、`evidence/`。`docs/` 内原版报告及图片为历史证据，不属于 V2 验收。
- 回滚：关闭 V2 文件，重新打开此前独立保留的 V1.0.1 离线 HTML 或原 ZIP 解压目录。没有数据迁移或仓库覆盖。原错题本使用同一 localStorage 键，系统浏览器是否共享 file:// 存储取决于浏览器行为；未改存档格式。

> 仅虚拟教学。照片未测量实际尺寸、内部通断或真实接线安全；未核验端子不得用于真实高压接线。当前仿真／考试引擎是 V1.0.1（原审计局限仍存在），此次不做重构。真实设备必须由老师现场核验指导。
