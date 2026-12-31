# V2.0.1 QA、证据与复现

## 证据分层

1. **dot 原始交付与 QA ZIP：** 来源文件、原根因报告、修改清单、GitHub 指南与原始 838,576 B 候选离线件哈希 `a6d387e1…555c` 原样保留；原始 QA zip 作为 Release 来源证据，不改写其中的 Linux/历史数据与“候选”措辞。
2. **官方正式成品：** 同一 dot 修复源，按用户要求把展示名称改为正式版、`package.json` 改为 `2.0.1`、构建固定 LF 后的官方离线 HTML **838,558 B / `77b56fca…58dd`**。本目录“官方复测”均指该成品或其同一源树，不把 dot 历史测试直接改标为官方哈希。
3. **本次独立复测：** [LOCAL_VALIDATION.md](LOCAL_VALIDATION.md) 与 [脱敏证据目录](../../evidence/V2.0.1/README.md)。下文结果均为本次 Windows 11 主机实际执行，环境与实体边界单列。

## 输入完整性核验

dot 交付目录实际 9 个文件：其中 8 个文件哈希与 `DDL19-V2.0.1-SHA256.txt` 对应行一致；清单自身列出但目录未交付的 `DDL19-V2.0.1-同视口修复对照.jpg` 如实记为缺失，不伪造。`DDL19-V2.0.1-SHA256.txt` 自身无清单自校验行，单独实算 SHA-256 为 `be6c7405…b52a`。

- 源码 ZIP：2,852,673 B / `f7e737eb…8661`，CRC 全部通过，82 文件，单顶层 `DDL19-V2.0.1/`，无穿越/重复条目。
- R2 模型 ZIP：2,005,767 B / `f1971aee…a106`，CRC 通过，仅 `DDL19-Lab.glb`；解压 5,877,384 B / `f4859fbe…1788`。
- QA ZIP：2,908,748 B / `31cb319c…1429`，CRC 通过，87 文件，无穿越/重复条目。
- 原清单、原始指南/报告/修改清单与诊断 HTML 等其余实际文件均通过哈希；完整核对记录：[input-validation.json](../../evidence/V2.0.1/local-rerun/input-validation.json)（仅将绝对来源目录脱敏为标签）与原始 [input-manifest-original.txt](../../evidence/V2.0.1/input-manifest-original.txt)。

## 自动测试与 Geometry Lock

```powershell
# 确保 Node 22 与 npm 在本机 PATH 中
npm ci
npm test
npm run build:offline

# 基线是 main 的 R2 干净 worktree，成品是本分支仓库；路径按实际位置调整
python qa/mobile-geometry-lock.py <R2基线目录> . <QA输出目录>
```

- 环境：Windows 11、Node `v22.24.0`、npm `10.9.9`、Python 3.12.10。
- `npm ci` 退出 0；`npm test` **46 tests / 46 pass / 0 fail**（39 项电路 + 7 项拓展）；原始 TAP 输出：[npm-test.log](../../evidence/V2.0.1/local-rerun/npm-test.log)。
- `qa/mobile-geometry-lock.py` **156/156 PASS，0 FAIL，原测试退出码 0**。检查覆盖：50 个 `terminal:*`、3 个 `button:*`、18 个 `contact:*`、32 个显示夹具状态、七题参考数据、50 端子/R2 几何与拾取保持、3 档画质下端子/按钮/触点可达性、五组世界三角面与导线几何一致、模型/逻辑/导出器/依赖/启动参数保护；原 46 测试实际执行。详见 [geometry-lock.json](../../evidence/V2.0.1/local-rerun/geometry-lock.json) 与 [original-46.log](../../evidence/V2.0.1/local-rerun/original-46.log)。
- 两次官方 `npm run build:offline` 均退出 0，输出 838,558 B 与同一 SHA-256 `77b56fca…58dd`。官方正式包状态与 dot 来源哈希区分见 [LOCAL_VALIDATION.md](LOCAL_VALIDATION.md)。

## 浏览器与移动交互复测

环境：Windows 11 主机，Chrome `159.0.8154.109` 无头，Playwright 1.64 + Python 3.12.10；未列明时使用 ANGLE/SwiftShader 软件 WebGL2 与 Playwright 移动视口/CDP 触控事件。**这不是实体 Redmi/Android/iOS 测试。** 运行脚本会向仓库 `evidence/` 或显式输出目录写入截图/JSON；这些临时输出不应全部提交，精选脱敏副本位于 [local-rerun](../../evidence/V2.0.1/local-rerun/)。

```powershell
$env:CHROME = "C:\Program Files\Google\Chrome\Application\chrome.exe"
$env:PYTHONUTF8 = "1"
$url = ([Uri](Resolve-Path .\DDL19-Offline.html)).AbsoluteUri

python tests\browser_release.py --browser $env:CHROME --url $url --offline --out qa-out\browser --shots qa-out\browser\shots
python qa\hotfix\camera_viewport.py --url $url --out qa-out\camera.json --chrome $env:CHROME

$env:DDL_LAYOUT_OUT = "qa-out\mobile-layout"
python qa\mobile-layout.py after
$env:DDL_LAYOUT_FILE = "DDL19-Offline.html"
$env:DDL_LAYOUT_OUT = "qa-out\mobile-layout-offline"
python qa\mobile-layout.py after
Remove-Item Env:DDL_LAYOUT_FILE

python qa\interactions\test_layout.py after --capture
python qa\interactions\test_touch.py --suite touch
python qa\interactions\test_touch.py --suite ports
python qa\interactions\test_touch.py --suite courses
python qa\interactions\test_zoom.py after
python qa\diagnostic-test.py
python qa\source_entry_test.py
```

### 本次结果

| 检查 | 结果 | 证据 |
| --- | --- | --- |
| `tests/browser_release.py --offline` 官方离线 | **13/13 PASS** | [browser-offline.json](../../evidence/V2.0.1/local-rerun/browser-offline.json)、[8 张真实截图](../../evidence/V2.0.1/local-rerun/screenshots) |
| `camera_viewport.py` 官方离线 `file://` | **11/11 PASS** | [camera-viewport.json](../../evidence/V2.0.1/local-rerun/camera-viewport.json) |
| `mobile-layout.py after` 源码 | **14 配置 / 70 检查全 PASS** | [mobile-layout-source.json](../../evidence/V2.0.1/local-rerun/mobile-layout-source.json) |
| `mobile-layout.py after` 官方离线 | **14 配置 / 70 检查全 PASS** | [mobile-layout-offline.json](../../evidence/V2.0.1/local-rerun/mobile-layout-offline.json) |
| `test_layout.py after --capture`（真实 WebGL） | **2/2 PASS**：393×873 手机、980×1760 宽布局/393×873 屏 | [interaction-render.json](../../evidence/V2.0.1/local-rerun/interaction-render.json)、[2 张截图](../../evidence/V2.0.1/local-rerun/interaction-screenshots) |
| `test_touch.py --suite touch` | **8/8 PASS** | [interaction-touch.json](../../evidence/V2.0.1/local-rerun/interaction-touch.json) |
| `test_touch.py --suite ports` | **2/2 PASS**；50/50 独立触控端子命中，离线无异常 | [interaction-50-ports.json](../../evidence/V2.0.1/local-rerun/interaction-50-ports.json) |
| `test_touch.py --suite courses` | **8/8 PASS**；七题 UI 接线/评分/18 触点/电机逻辑（2D 回退）及无异常 | [interaction-seven-lessons.json](../../evidence/V2.0.1/local-rerun/interaction-seven-lessons.json) |
| `test_zoom.py after` | **2/2 PASS**；桌面适屏、宽布局裁切两种页面缩放后仍单列且 UI 选孔/接线/撤销正常 | [accessibility-zoom.json](../../evidence/V2.0.1/local-rerun/accessibility-zoom.json) |
| `diagnostic-test.py` | **PASS**；独立与内嵌诊断、刷新、手动单列/自动切换，0 页面错误 | [diagnostic.json](../../evidence/V2.0.1/local-rerun/diagnostic.json) |
| `source_entry_test.py` | **PASS**；`style.css?v=2.0.1`/`app.mjs?v=2.0.1` 实际请求，自动/手动布局，离线无 HTTP 请求/无失败 | [source-entry.json](../../evidence/V2.0.1/local-rerun/source-entry.json) |

关键细节：

- 基础回归对官方 `file:///.../DDL19-Offline.html` 读取到 `targetSHA256=77b56fca…58dd`、`targetBytes=838558`。桌面：真实鼠标旋转/滚轮、实际点 3D M.A/M.Z 接线/撤销、点动 12 线、15 线自锁松手保持/按 SB2 停止；移动：竖/横仿真无横向溢出、真实 CDP 单指旋转/双指缩放、触控 15 线自锁；全程 0 外部请求、0 JS/控制台/页面/资源错误。
- 相机专项直接打开官方离线 `file://`，报告 `offlineSha256=77b56fca…58dd`，11/11；含标准 Fullscreen API 生命周期、无 ResizeObserver 的容器变更回退、CSS zoom 宿主局部坐标与两个真实触控端子接线。
- 触控 `touch` 套件直接使用官方离线 `file://`，8/8：一指旋转/双指缩放/双指平移；应用专注进入、横屏重排、退出、恢复竖屏；画布外浏览器无障碍缩放；真实原生 select 的三种画质切换；“3D 点两端子成线+触控撤销”；点动与自锁从空白逐根触控接线、按住/松开/停止；最后无异常/无外部请求。三档画质通过的是控件/渲染状态切换与触控可操作性，不构成实体 GPU 帧率或长期性能结论。
- `ports` 是同一 Windows Chrome/模拟触控环境逐个真实画布命中 50 个端子，不是 Redmi 实体逐孔通过；`courses` 固定禁用 WebGL 走独立软件 2D 回退，真实 UI 完成七题及 18 触点状态，不把 2D 逻辑回退写成三维逐题渲染。
- 布局矩阵在每个配置检查 `expectedLayout/noPageOverflow/allControlsReachable/stageAndWorksheetFitVisibleWidth/helpFits`；记录浏览器版本、设备参数与原始 pixel 宽，未改来源文件本体，强制宽视口仅作用于测试响应策略。
- 证据脱敏：浏览器报告的截图绝对路径改为 `screenshots/<名>`、离线目标改为 `file:///.../DDL19-Offline.html`、输入核验目录改为标签；Windows Playwright JSON 由 GBK 解码后以 UTF-8 保存，文本值/结果未改。原始运行目录与报告保留在本机审查区。

### 正式发布后的公网复测

2026-12-31，针对正式 HTTPS 地址 <https://cuangying.github.io/DDL19-3D-Lab/>，在 Pages 已由合并提交 `52249be…` 构建成功后执行：

- `tests/browser_release.py --url https://cuangying.github.io/DDL19-3D-Lab/`：**13/13 PASS**。桌面鼠标旋缩、真实三维点线/撤销、点动 12 线、自锁 15 线；移动竖/横仿真无横向溢出、CDP 触控旋转缩放/自锁；无 JS/控制台/页面/资源错误、无外部请求。报告的 `target=https://cuangying.github.io/DDL19-3D-Lab/`、默认 `quality=high`、50 端子、WebGL 正常；初始页面 12 个自身资源请求。证据：[browser-public.json](../../evidence/V2.0.1/public-rerun/browser-public.json)、[公网 8 张截图](../../evidence/V2.0.1/public-rerun/screenshots)。
- 公网移动布局直测：**5/5 PASS**，`normal-393`（标准竖屏，mode=`phone`，stacked=true）、`wide-fit-393`（测试内响应 viewport=980，mode=`phone`，初始缩放 0.40102，密度补偿 2.49364）、`wide-crop-393`（viewport=980/可视 393，mode=`phone`，无放大）、`wide-landscape-915`（viewport=980/915×412，mode=`landscape` 并排）、`desktop-1440`（mode=`standard` 双列）。各配置页宽无溢出、控件无裁切、stage/worksheet 位于可视宽内、无页面错误、全部请求为本站/数据资源；页眉 `DDL-19 V2.0.1 正式版`，实际请求 `style.css?v=2.0.1` 与 `app.mjs?v=2.0.1`。证据：[mobile-layout-public.json](../../evidence/V2.0.1/public-rerun/mobile-layout-public.json)。
- 公开资源逐项下载：**15/15** 入口/资源/模块/诊断/模型/GLB/离线文件 HTTP 200、哈希与仓库一致；公网 `index.html` `85ded2ec…7067`、`style.css` `a3ac8926…ca99`、`app.mjs` `b3bf6094…3b27`、`responsive.mjs` `6f18eca9…e94e`、`diagnostic.mjs` `2ecf093f…fa7`、模型 `model.mjs`、电路/扩展、vendor、诊断页 `ef0675ad…4c34`、GLB `f4859fbe…1788`、离线 HTML `77b56fca…58dd`。证据：[public-downloads.json](../../evidence/V2.0.1/public-rerun/public-downloads.json)。
- 公网源入口/离线版本标识：`index.html` 与公网离线 HTML 均含 `V2.0.1 正式版`，无“移动兼容候选”；公开 `DDL19-Offline.html` 838,558 B、SHA-256 与官方离线完全一致。服务器仍发送 `Cache-Control: max-age=600`，本次以随机查询串、`Cache-Control: no-cache` 与内容哈希确认实际读到新版本，未混用 R2 旧入口。
- 实体真机由用户确认：红米手机 Chrome/系统默认浏览器全部验收项通过并批准发布，见 [REAL_DEVICE_ACCEPTANCE.md](REAL_DEVICE_ACCEPTANCE.md)；公网自动化不是实体设备测试。

## QA 脚本的最小可移植/元数据调整

下列改动只影响 QA 支持脚本，不是产品运行时或引擎；相对 dot QA 原件的差异均由实际 Windows 复跑需要产生：

- `qa/mobile-geometry-lock.py` 输出标签由候选改为 `V2.0.1`；检查逻辑/阈值/输入不变。
- `qa/diagnostic-test.py`、`qa/source_entry_test.py` 支持 `CHROME` 环境变量（保留原 Linux 默认路径），Windows 写 JSON 明确 UTF-8；`source_entry_test.py` 导入 `os`。
- `qa/hotfix/camera_viewport.py` 用 `urllib.request.url2pathname` 正解 Windows `file:///D:/...`，将 scope 的平台硬编码由 Linux 改为 Chromium/Playwright，仍固定声明不是实体设备测试。
- `tests/browser_release.py` 的 JSON `version` 元数据改为 `2.0.1`，检查/阈值不改。
- `qa/interactions/test_zoom.py` 未改；Windows 下由 `PYTHONUTF8=1` 使 `Path.read_text()` 以 UTF-8 读取中文离线文件。

## 失败与调整轨迹

- dot 来源件在 Windows 重跑 `BUILD.py` 初试因 `write_text` 默认 CRLF 得到 842,538 B / `8f94d341…`，归一化 LF 后与 dot 锁定 `a6d387e1…555c` 逐字节一致；因此正式 `BUILD.py` 明确 `newline="\n"`，官方两次构建均为 `77b56fca…58dd`。未把 CRLF 中间结果当官方哈希。
- 直接给旧版 `camera_viewport.py` 传 Windows `file://` 曾在 URL 到本地路径解析处失败；修复 QA 脚本的 `url2pathname` 后直接打开官方离线通过 11/11，未改应用。
- `test_zoom.py` 在默认 GBK 的 Python 下首次读 UTF-8 离线文件报 `UnicodeDecodeError`；设置 `PYTHONUTF8=1` 后通过 2/2，产品未改。
- `source_entry_test.py` 适配首个重跑因缺少 `os` 导入失败；补齐导入后通过，未把失败当成功。
- 修改 Geometry Lock 脚本标签后的首次重跑未把 Node 放入子进程 PATH，报 `FileNotFoundError`；加入本机 Node PATH 后实际 156/156。以上均为测试/工具调整；官方成品未因这些失败改动运行时。

## 未测试/不可外推

- 实体红米其余功能：横屏旋转、全屏、真实触控手势与接线、三档实机体验、长时间运行；用户目前只确认竖屏布局。其他 Android/iOS、厂商内置浏览器、实体 Windows 触摸屏、物理 F11、真实 220/380V 接线、教师端子认定未由本轮测试。
- 2D 回退测试不证明 WebGL 真实渲染；无头软件 WebGL 不证明硬件 GPU 或手机的持续帧率；UA/视口仿真不证明厂商浏览器实现。
- Khronos glTF Validator、Blender 回导未在本版重跑；模型/GLB 字节与 R2 完全相同，R2 的模型与验证记录见 [V2.0 R2 模型说明](../V2.0-R2/MODEL_ASSETS.md)。
- dot 原始报告记录的 Linux Chromium 138、Edge、RTX GPU 等历史实验由其原始 QA ZIP 保留，本次不把历史数字改标成自己重跑。

仅限虚拟教学；未经教师核验不得作为真实高压接线依据。
