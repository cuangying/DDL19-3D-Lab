# V2.0 R2 QA、证据与复现

## 证据分层（避免把草稿或不同环境混为最终）

1. **最终冻结 R2**：离线 HTML `82538d0a23f642c3e09eb42adf3a4634c03a8bbf3c10cdef59dc0a2ed4a88c57`，GLB `f4859fbea894a7b41a4e4d6e3110e07373bd3478a743411f13c10b6f76d91788`。本次Git整理及本报告“本次重跑”均对这两者或同一源树。
2. **用户提供的 R2 验收报告/R2 QA ZIP**：是权威的先前冻结测试证据；其中明确标注旧丝印/机械草稿/初轮的图、日志或哈希只作过程证据，不算最终整版通过。原始文件不改、随Release附件交付。
3. **本次 GitHub 发布的独立复测**：见 [LOCAL_VALIDATION.md](LOCAL_VALIDATION.md) 与 `docs/evidence/V2.0-R2/local-rerun/`。它不重写原报告，不把未跑的检查记通过。

## 自动测试

```powershell
npm ci
npm test
```

原套件共46项：`circuit.test.mjs` 39项电路 + `extension.test.mjs` 7项拓展原理。本次Node v22.24.0重跑46/46，0失败/0跳过。包含对七套参考电路、漏接/错误、点动/自锁停止、互锁、相序、虚拟保护等离散逻辑回归；不是实体高压或全物理求解证明。

## 几何/模型锁定复测

先取原V1.0.1基线（例如tag `v1.0.1` 的detached worktree），在R2分支根目录：

```powershell
node qa/geometry-lock-R2.mjs <V1.0.1基线目录> .
node qa/mechanical/probe-mechanical.mjs
```

本次实际结果：

- 对V1.0.1基线：**144/144 pass，0 fail**。包括50个 `terminal:*` 检查、3个 `button:*`、18个 `contact:*`、10个保护组、七题完整参考数据（131根）、原46项测试、三质量切换保持可访问性、模型/GLB指纹匹配等。
- 机械专项：**4/4**，凹孔/十字槽深度、KM3间隙、低档恢复。
- 随附先前证据对R1冻结基线：**147/147**（原报告，Node24、vendors Three真对象；本次未把该数加进144）。
- 32种触点组合是验证显示夹具，并非电气逻辑允许两线圈同时吸合；Geometry Lock Node中Canvas文字接口使用无像素替身，不能当作真实截图；真实截图见另列视觉证据。

## 真实浏览器/离线复测

本机已有Python Playwright/Chrome，可在仓库根使用随附R2脚本（脚本会写入 `evidence/browser/`，建议在临时工作副本运行并清理）：

```powershell
$env:CHROME = "C:\Program Files\Google\Chrome\Application\chrome.exe"
python qa/r2-browser-ui.py --suite desktop --route offline --run local --version r2
python qa/r2-browser-ui.py --suite lessons --route offline --run local --version r2
python qa/r2-browser-ui.py --suite mobile --route offline --run local --version r2
python tests/browser_release.py --browser $env:CHROME --url "file:///.../DDL19-Offline.html" --offline --out qa-local
```

- 本次 `r2-browser-ui.py` Windows 11 + Chrome 159.0.8154.109 无头、R2原脚本的SwiftShader参数：桌面 **7/7**（初始化、三档状态/空闲绘制、高清真实鼠标50/50逐孔、旋转/滚轮/平移、电机聚焦点线/撤销、电机运行短窗三档、无页面/网络异常）；七题 **7/7**、每课题从空白用真实UI逐线、送电、按键、断电并核对18触点视觉旗标与轴旋转；移动竖/横竖屏仿真 **7/7**，含触控旋转缩放、竖屏15线自锁启停与截图。具体数值在脱敏JSON，别把短窗称作长期FPS。
- `tests/browser_release.py` 为原独立冒烟脚本，已适配R2实际命名/自定义几何的导线网格。初跑因仍用V1的 TubeGeometry 计数且断言提前中断导致后续选择触发确认，有4项不适用；改统计R2命名导线后对冻结离线文件的最终结果为 **13/13**（桌面/竖屏/横屏三组）。这不是掩盖产品故障，日志与修正记录见LOCAL_VALIDATION；原R2专用脚本首跑即全部通过。
- `--suite terminals --quality smooth,high,ultra` 可逐档再查50孔；先前随附证据记载最终冻结件高档50/50，三档各50/50来自更早丝印稿05c94f…，本次桌面测试完成最终高清50/50，七题低栅格流畅，三档画质切换/动作短窗已执行。不要将早期草稿的三档结果改标最终哈希。
- 无WebGL回退：随附最终证据7题、131根线、954次触点状态检查通过，仅证明降级逻辑界面；本次没有重跑fallback，不把其当可见3D证据。

## 视觉、性能与原验收报告怎样读

- 随附最终R2报告：Windows Edge159软件 **9/9** true UI gates、50/50真实鼠标、7/7课题各100分；Chrome软件 **7/8**，极致1秒窗0新增帧是软件性能失败；RTX5060 Laptop GPU/Chrome默认ANGLE三档连续出帧。短窗R1/R2大致相当，不外推长期性能。
- 同机位九图R1/R2均为1024×576、DPR1、固定相机/变换/FOV、真实离线渲染。原报告里的机械宏观图和初轮字体图早于部分最终微调，仅证明相应结构/问题，最终整版验收以SHA82538d…的九图/窗口/浏览器为准。
- 原始R2验收报告承认不是照片级：个别微距曲面离散、某角度总览遮挡、软件高档/极致慢；没有“全部GPU/全部手机都流畅”的断言。
- 本次未进行实体Android、长时温度/内存/显存或实体220/380接线测试；没有AI效果图、付费API、新商用字体或新电气引擎。

原始详细材料在Release附件 `DDL19-V2.0-R2-QA-Performance-and-Test-Evidence.zip`、`DDL19-V2.0-R2-Same-Camera-Evidence-R1.zip`（历史基线）、`DDL19-V2.0-R2-Same-Camera-Evidence-R2-Refined.zip`、`DDL19-V2.0-R2-Initial-Field-Comparison.zip`；它们在用户原交付目录的原中文名及SHA见Release说明/`release-manifest.json`。仓库只保留精选报告、九张R2图与小型本次复跑JSON，避免重复提交大二进制包。
