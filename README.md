# DDL-19 V2.0.1 正式版 — 移动端兼容性修复

**DDL-19 电工虚拟实训平台 · V2.0.1 正式版**。本版只修复移动浏览器在部分竖屏设备上采用宽桌面布局、工作区被裁切的问题，并加固三维容器尺寸与相机响应；**不改变 R2 的模型、材质、50 个端子、3 个按钮、18 个动态触点、七道练习或电气逻辑**。它不是 R3，也不是完整工业级物理仿真。

> **安全声明：本项目仅用于虚拟教学和电工实操考试复习。未经专业教师现场核验，不得作为真实 220V 或 380V 电气接线依据。**
>
> 模型、铭牌、端子和颜色仅作教学示意；照片未核验的内部通断、额定参数、绝缘和安全条件不得依据本软件推定。

[版本说明](docs/releases/V2.0.1/RELEASE_NOTES.md) · [真机验收记录](docs/releases/V2.0.1/REAL_DEVICE_ACCEPTANCE.md) · [最终发布报告](docs/releases/V2.0.1/FINAL_RELEASE_REPORT.md) · [安装与离线运行](docs/releases/V2.0.1/INSTALL_OFFLINE.md) · [根因与兼容边界](docs/releases/V2.0.1/MOBILE_COMPATIBILITY.md) · [QA 与复现](docs/releases/V2.0.1/QA_TESTING.md) · [本地实测](docs/releases/V2.0.1/LOCAL_VALIDATION.md) · [回滚方案](docs/releases/V2.0.1/ROLLBACK.md) · [官方校验清单](releases/V2.0.1/SHA256SUMS.txt)

## 当前发布状态

- **正式稳定版：** DDL-19 V2.0.1 正式版已于 2026-12-31 正式发布并冻结；[v2.0.1 Release](https://github.com/cuangying/DDL19-3D-Lab/releases/tag/v2.0.1)（id `504906741`）为最新正式版，不是预发布，不再开展 R3。
- **真机验收：** 用户在红米手机上使用 Google Chrome 与系统默认浏览器完成验收；阶段确认竖屏布局通过，随后明确确认**全部真机测试通过并批准正式发布**。仅将用户确认的该红米手机两浏览器验收项记为实体通过；其他机型、微信/QQ/抖音内置浏览器、实体 Windows 触摸屏及长期性能未纳入确认。详 [REAL_DEVICE_ACCEPTANCE.md](docs/releases/V2.0.1/REAL_DEVICE_ACCEPTANCE.md)。
- **合并与上线：** Draft [Pull Request #2](https://github.com/cuangying/DDL19-3D-Lab/pull/2) 已转 Ready for review，确认无失败检查且 `mergeable_state=clean` 后正常合入 `main`，合并提交 `52249be1d125c35d6ff7f68b78dd88792ed09c0a`。GitHub Pages 已从该提交构建，[在线地址](https://cuangying.github.io/DDL19-3D-Lab/) 现提供 V2.0.1；文档更新后仍只追加不改变运行文件的记录，最终远端 HEAD 以仓库为准。
- **公网回验：** 15 个入口/资源/诊断/模型/离线文件从 HTTPS 下载并逐字节匹配仓库，公网源入口实际请求 `style.css?v=2.0.1`、`app.mjs?v=2.0.1`；公网浏览器功能回归 **13/13**，公网移动布局 **5/5**，公网离线 HTML SHA-256 为 `77b56fca…58dd`。见 [FINAL_RELEASE_REPORT.md](docs/releases/V2.0.1/FINAL_RELEASE_REPORT.md)。
- **历史保留：** `v1.0.1`、`v2.0-r2` 的标签、Release 与资产均保留；发布前已备份 `main` 与完整 Git bundle。未 force push、未重写历史，未启动 R3。

## 本版修复

- **宽视口误判：** 原 R2 的响应式 CSS 只看布局宽度与方向。当竖屏浏览器报告接近桌面的布局宽度时，会选用双列，右侧工作单落在可视区域之外。V2.0.1 的 `responsive.mjs` 综合布局视口、`visualViewport` 及倍率、屏幕尺寸与触控能力识别“窄手机却给出宽桌面视口”，对这类情况使用单列与适屏补偿；标准窄屏继续使用原有单列，普通桌面继续双列。
- **不靠改模型或禁用缩放解决：** 保留原 viewport meta 与用户缩放；不通过 `overflow-x:hidden` 隐藏被裁控件。已自动缩小的宽视口按初始倍率校准内容密度；已按 1 倍裁切的宽视口按实际屏宽排版，不强行放大。
- **相机与容器：** `app.mjs` 保留轨道方向、相对缩放与平移，监听容器、屏幕方向、窗口、页面恢复、可视视口及全屏变化，并按实际容器更新相机纵横比与缓冲区；聚焦提示和拾取环使用局部坐标，解除 CSS zoom 下的点击错位。
- **手动兜底：** 「使用说明 → 手机布局兼容」可强制手机单列，也可在地址后加 `?layout=phone`；`?layout=auto` 恢复自动。支持时保存本页同源偏好，禁本地存储时仅本次生效。
- **诊断：** 新增独立 `DDL19-Mobile-Viewport-Diagnostic.html` 及内嵌「帮助 → 视口诊断」，便于遇到厂商浏览器差异时取证。

完整根因、复现与未外推边界见 [MOBILE_COMPATIBILITY.md](docs/releases/V2.0.1/MOBILE_COMPATIBILITY.md)；dot 原始交付报告原文保留在 [reference](docs/releases/V2.0.1/reference/DOT_ROOT_CAUSE_AND_ACCEPTANCE_REPORT.md)，其中“候选”措辞属于历史来源件。

## 保留的模型与教学逻辑

| 资产/逻辑 | 成品 SHA-256 | 本版状态 |
| --- | --- | --- |
| `model.mjs` | `7db4399cd666c33d034703ec4e0d98b30902f9663ab59dac99cfd2733767a039` | 未改，R2 原字节 |
| `DDL19-Lab.glb` | `f4859fbea894a7b41a4e4d6e3110e07373bd3478a743411f13c10b6f76d91788` | 未改，5,877,384 B；解压自原始模型 ZIP，ZIP 哈希另见校验清单 |
| `circuit.mjs` | `448c701548f0d8c7825b0bf57ed70a9950ef05cec2d3ff7b1ed1d9830fe2eb26` | 未改，原电气/练习判定 |
| `extensions.mjs` | `b768f9902866606f32227d3f937f91c4010ee194b5663189b7d13703e4051640` | 未改，原拓展逻辑 |
| 原测试、扩展 CSS、vendor、启动脚本 | 见清单 | 全部与 R2 字节一致 |

- **50 个虚拟端子、3 个按钮、18 个动态触点、32 种显示夹具状态**：Geometry Lock 逐项与 R2 对比通过。
- **七道练习**：三角形、点动、自锁、相序反转、接触器互锁、按钮互锁、双重互锁的参考接线、评分和离散电气逻辑未改；本次浏览器实测七任务依次 100 分。
- **三档画质**：流畅/高清/极致仍为原几何与渲染预算的切换，没有用降低档位冒充修复；浏览器触控实测实际切换三档并保持接线可操作性。
- **静态 GLB 不含电路逻辑**；网页运行时使用 `model.mjs`，不加载该 GLB。模型资产说明沿用 [V2.0 R2 模型说明](docs/releases/V2.0-R2/MODEL_ASSETS.md)，本版未改模型结构或材质。

## 已验证与未验证

**已实际执行（本机 Windows 11 + Chrome 159 无头、Playwright 移动视口/CDP 触控，除非另注）：**

- `npm ci`、`npm test` 退出 0，原 46 项测试 **46/46**（39 项电路 + 7 项拓展原理）。
- `qa/mobile-geometry-lock.py` 对 `main` 的 R2 基线：**156/156 PASS**，含 50 端子、3 按钮、18 触点、七题与冻结资产校验。
- 官方离线 HTML 的独立基础回归 **13/13**：桌面鼠标旋缩/真实三维点线/撤销、点动 12 线、自锁 15 线；移动竖/横仿真无横向溢出、CDP 真实触控旋转缩放与触控自锁。
- 相机/视口专项 **11/11**：纵横比与缓冲、旋缩保持、旋转窗口、应用专注、浏览器无障碍缩放、平移、标准全屏生命周期、容器改变无 `window.resize` 的回退路径、缩放宿主内提示环与真实触控接线。
- 布局矩阵：源码与官方离线件各 **14 个视口配置、每配置 5 项检查全部通过**；宽视口单列、适屏与裁切补偿、横屏并排、无控件裁切。
- 交互复测：真实 WebGL 移动渲染 **2/2**；真实触控交互 **8/8**（横竖/专注/无障碍缩放/三档/三维接线/点动/自锁/离线无异常）；50/50 独立触控端子命中；七道练习 UI 与 18 触点状态夹具 **8/8**（2D 回退路径）；无障碍缩放 **2/2**；独立诊断与源入口版本查询各 **1/1**。
- 官方离线文件 `DDL19-Offline.html` **838,558 B**，SHA-256 `77b56fca503a0015c8ab29f7f836269dbea97e532623303e3276c0eeb635c8dd`，由正式源码重复构建校验一致。

**实体真机状态：**

- **已由用户确认：** 红米手机，Google Chrome + 系统默认浏览器验收项全部通过（阶段先确认竖屏布局，最终明确确认全部真机测试通过并批准发布），包括此前待确认的横屏旋转、全屏、触控实际接线/手势、三档画质实机体验等红米验收项。记录见 [REAL_DEVICE_ACCEPTANCE.md](docs/releases/V2.0.1/REAL_DEVICE_ACCEPTANCE.md)。
- **未纳入该实体确认：** 其他 Android/iOS 机型、微信/QQ/抖音等内置浏览器、其他厂商 WebView、Windows 实体触摸屏及长期性能；这些项目未由本轮自动化证明。实体验收也不等于真实高压设备或教师端子认定通过。
- 自动化中的“Android 仿真”“Redmi UA”只是 Playwright 模拟，不是实体设备；短时无错误不推出长期温度/内存/显存或全机型兼容。

## 下载与运行

[v2.0.1 Release](https://github.com/cuangying/DDL19-3D-Lab/releases/tag/v2.0.1) 已为**正式最新版**，可直接使用 [GitHub Pages 在线地址](https://cuangying.github.io/DDL19-3D-Lab/)，或下载附件中的官方离线 HTML、直接打开本仓库根目录的 [DDL19-Offline.html](DDL19-Offline.html)。单文件不需要安装 Python、Node 或联网，无需把源码与模型 ZIP 同时解开才能运行。

- 官方离线 HTML：838,558 B，SHA-256 `77b56fca503a0015c8ab29f7f836269dbea97e532623303e3276c0eeb635c8dd`。
- dot 原始交付的格式冻结来源件 SHA-256 为 `a6d387e1196745c2eaf7307e6ad86c0b82a094dd66b3f3fcdf574eb2c6b9555c`；两者只差正式版名称/诊断标识与 LF 构建确定性，来源件保留在 QA 证据和原始清单中，不混作官方成品哈希。
- 详细安装、验证、排障与浏览器建议见 [INSTALL_OFFLINE.md](docs/releases/V2.0.1/INSTALL_OFFLINE.md)。

## 本地构建与 QA

```powershell
npm ci
npm test
npm run build:offline
python qa/mobile-geometry-lock.py <R2基线目录> . qa-out/geometry-lock
python tests/browser_release.py --browser "C:\Program Files\Google\Chrome\Application\chrome.exe" --url "file:///.../DDL19-Offline.html" --offline --out qa-out/browser
```

Geometry Lock 需要 R2 冻结基线与候选两个独立目录。浏览器 QA 会写 `evidence/` 或自定义输出目录，运行后按需清理其未跟踪文件；Windows 下个别原 Linux QA 脚本用 `CHROME` 环境变量选择浏览器，并以 `PYTHONUTF8=1` 保证中文路径/JSON 编解码。完整命令、改动说明与数字见 [QA_TESTING.md](docs/releases/V2.0.1/QA_TESTING.md)、[LOCAL_VALIDATION.md](docs/releases/V2.0.1/LOCAL_VALIDATION.md) 和 [本次脱敏证据](docs/evidence/V2.0.1/README.md)。

## 正式发布与公网回验（已完成）

1. 用户确认红米真机测试全部通过并下达正式发布指令；记录见 [REAL_DEVICE_ACCEPTANCE.md](docs/releases/V2.0.1/REAL_DEVICE_ACCEPTANCE.md)。
2. PR #2 转 Ready for review，检查无失败检查、可正常合并后以合并提交 `52249be…` 合入 `main`；`v2.0.1` Release 已提升为正式最新，历史标签/Release/附件保留。
3. GitHub Pages 已从合并提交 `52249be…` 构建成功（`built`、HTTPS 启用）。下载公网 `index.html`、`style.css`、`app.mjs`、`responsive.mjs`、`diagnostic.mjs`、独立诊断页、模型、逻辑、vendor、离线 HTML 与 GLB，共 **15/15** 与仓库哈希一致；页眉为 `DDL-19 V2.0.1 正式版`，无“候选”标识，未混用旧入口（实际请求 `style.css?v=2.0.1`、`app.mjs?v=2.0.1`）。
4. 对 `https://cuangying.github.io/DDL19-3D-Lab/` 重跑 `tests/browser_release.py`：**13/13 PASS**（桌面鼠标旋缩、三维端子接线/撤销、点动 12 线、自锁 15 线、移动竖/横仿真无横向溢出与 CDP 触控、无外部请求/错误）。公网移动布局专项 **5/5 PASS**：标准 393 竖屏单列、980 宽布局自动适屏单列（密度补偿 2.49364）、980 宽布局裁切单列、980 布局/915×412 横屏并排、1440 桌面双列；所有配置无控件裁切或溢出。
5. 公网离线 HTML：838,558 B，SHA-256 `77b56fca503a0015c8ab29f7f836269dbea97e532623303e3276c0eeb635c8dd`。完整记录与证据索引见 [FINAL_RELEASE_REPORT.md](docs/releases/V2.0.1/FINAL_RELEASE_REPORT.md)、[RELEASE_VERIFICATION.md](docs/releases/V2.0.1/RELEASE_VERIFICATION.md) 与 [公网复测证据](docs/evidence/V2.0.1/README.md)。

后续撤回使用普通 revert，见 [ROLLBACK.md](docs/releases/V2.0.1/ROLLBACK.md)。保留原 [MIT 许可证](LICENSE) 与 [第三方声明](THIRD_PARTY_NOTICES.md)；V2.0 R2 发布说明见 [docs/V20-R2-README.md](docs/V20-R2-README.md) 与 GitHub `v2.0-r2` 历史 Release。V2.0.1 稳定版已冻结，等待下一步指令，不启动 R3。
