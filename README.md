# DDL19-3D-Lab · V1.0.1

**在线体验（GitHub Pages，免费静态托管）：<https://cuangying.github.io/DDL19-3D-Lab/>**

[GitHub 仓库](https://github.com/cuangying/DDL19-3D-Lab) · [v1.0.1 发布页与下载](https://github.com/cuangying/DDL19-3D-Lab/releases/tag/v1.0.1) · [使用教程](docs/USAGE.md) · [测试报告](docs/TEST_REPORT.md) · [开发与交付流程](docs/DELIVERY.md)

> **安全声明：本项目仅用于虚拟教学和电工实操考试复习。未经专业教师现场核验，不得作为真实 220V 或 380V 电气接线依据。**

DDL19-3D-Lab 是一个可在浏览器直接操作的三维电工虚拟实训台。它保留 DDL-19、DDL-19A 局部、三相电源面板、WDJ26 电动机、50 个虚拟插孔及完整继电控制逻辑，用可旋转缩放的 3D 工作区、可见的真实导线网格和按钮状态演示，帮助复习电动机三角形连接、点动、自锁与互锁。

页面是纯静态 HTML/CSS/JavaScript，不依赖后端、数据库、账号或付费服务；运行资源和 Three.js 全部本地化。它不连接 PLC、串口、USB 或任何实物电气设备，也不计算真实电压、电流、电弧、温升或机械惯性。

## 真实运行截图

以下图片来自本发布候选在 Windows 11、Chrome 159 上的实际无头浏览器渲染，未做修图或拼接。

| Windows 桌面总览 | 接触器自锁：松开 SB1 后仍运行 |
| --- | --- |
| ![桌面端三维虚拟实训台总览](docs/screenshots/desktop-overview.png) | ![完成 15 根导线后自锁保持运行](docs/screenshots/desktop-selflock-running.png) |

| 手机竖屏触控仿真 | 手机竖屏：触控自锁保持 |
| --- | --- |
| ![412×915 触控仿真总览](docs/screenshots/mobile-portrait-overview.png) | ![手机触控仿真中松开启动按钮后电机仍运行](docs/screenshots/mobile-portrait-selflock-running.png) |

手机图片是桌面 Chrome 的移动视口与真实 CDP 触控事件仿真，不是实体安卓手机照片。实际测试边界见 [测试报告](docs/TEST_REPORT.md)。

## 功能

- **完整可编辑程序化三维模型**：`model.mjs` 生成仪表、接触器、热继电器示意外形、按钮、电机、转轴及 50 个虚拟插孔；不加载外部照片贴图，不使用 CDN。
- **3D 操作**：桌面鼠标拖动旋转、滚轮缩放、右键平移；触控单指拖动、双指缩放/平移；可按模块聚焦和复位视角。
- **虚拟接线**：直接点击三维插孔或用「选插孔」列表选择两端，生成跟随插孔的彩色三维导线；支持撤销、移除和确认清空。遮挡深度参与拾取，背面插孔不会被误选。
- **七项练习**：三角形连接、电动机点动、接触器自锁、相序与反转、接触器互锁、按钮互锁、双重互锁；另有点动/自锁/正反转状态模型、评分、独立考试、随机抽题和本机错题本。
- **可观察的软件动作**：18 个虚拟触点示教片、线圈指示灯、按钮位移与电机转轴启停/转向；点动按住运行、松手停止，自锁松手保持、按停止释放，并检验重新上电不自行启动。
- **独立拓展原理**：通电延时继电器和三路三相灯泡，为抽象布尔示教，不代表未核验的 DDL-19A 实物孔位。
- **可离线交付**：仓库根目录的 `DDL19-Offline.html` 为单文件成品（约 792 KiB），用 `file://` 打开即可，不需要网络、Node 或 Python。
- **可导出静态 3D 资源**：`DDL19-Lab.glb` 为 glTF 2.0 二进制模型，可在 Blender 等工具中查看；动态接线和电路逻辑在网页内，不在此 GLB 中。

## 立即体验

### 在线使用

打开 <https://cuangying.github.io/DDL19-3D-Lab/>。电脑端推荐最新版 Chrome 或 Edge；安卓手机推荐在支持 WebGL2 的现代浏览器（例如 Chrome）中打开。页面资源走相对路径，支持 GitHub Pages 项目子路径部署。

### Windows 离线使用

1. 从 [Releases](https://github.com/cuangying/DDL19-3D-Lab/releases/tag/v1.0.1) 下载 `DDL19-Offline.html`，或下载完整工程压缩包后解压到同一文件夹。
2. 双击 `START_WINDOWS.cmd`，或直接双击 `DDL19-Offline.html`，用 Chrome / Edge 打开。
3. 若浏览器策略限制本地脚本，可在解压目录执行 `python -m http.server 8190 --bind 127.0.0.1`，然后访问 `http://127.0.0.1:8190/`。

### 安卓离线或手机访问

- 首选直接打开上面的在线体验地址，不需要下载或安装应用。
- 离线时将 `DDL19-Offline.html` 保存到手机，用支持本地 HTML 脚本与 WebGL2 的浏览器打开。部分聊天软件内置文件预览会禁用脚本，此时改用系统文件管理器选择浏览器打开。
- 没有 WebGL2 时，页面会提示三维不可用，仍可用「选插孔」和电路模拟；实体安卓机的性能与兼容性需在你的设备上确认。

## 怎样练习

1. **看清三维台**：拖动空白处旋转，滚轮或双指缩放；用「聚焦模块」快速看电源、接触器或电机，房屋按钮复位。
2. **接好参考电路**：在「虚拟断电」状态，依次点两个插孔。小屏可用「选插孔」按名称或虚拟编号选择；引导模式显示下一步，点「检查接线」读取得分和缺口提示。
3. **观察点动**：选「电动机点动」，接齐 12 根参考导线，检查后点「模拟送电」，按住 SB1。KM1 吸合、电机转动；松开 SB1 立即释放并停转。
4. **观察自锁启动、保持与停止**：选「接触器自锁」，接齐 15 根参考导线。按住 SB1 启动后松开，观察 KM1 保持吸合、电机继续旋转；按 SB2 后线圈释放、电机停止，松开停止按钮也不会自行重启。断电再重新模拟送电仍保持停止。
5. **考试与拓展**：切到「独立考试」后参考步骤隐藏，随机抽题并提交评分；错题只存当前浏览器 `localStorage`。页面底部可展开时间继电器和三相灯泡原理演示。

详细步骤、界面说明和安全边界见 [使用教程](docs/USAGE.md)。

## 七项训练与参考导线

| 练习 | 参考导线数 | 观察重点 |
| --- | ---: | --- |
| 三角形连接 | 6 | 三组首尾相连、三相均衡与虚拟转向判定 |
| 电动机点动 | 12 | 按住启动、松手立即停止 |
| 接触器自锁 | 15 | 松手保持；停止优先；断电/重新上电不自行重启 |
| 相序与反转 | 12 | 与点动基准比较虚拟相序及转向 |
| 接触器互锁 | 28 | 对方接触器常闭触点切断方向控制 |
| 按钮互锁 | 28 | 对方启动按钮常闭支路切断保持 |
| 双重互锁 | 30 | 按钮与接触器两级约束同时生效 |

接线得分是软件参考拓扑的吻合度，不等同于所有等效设计或实体考试评分。详细规则见 [电路与评分说明](docs/LOGIC_REPORT.md)。

## 模型与素材说明

- `model.mjs` 按现有教材图和用户提供照片中**可见**的标签、配色与布局程序化重建；未提高或降低原模型几何精度。50 个可选插孔 = 电源 4 + 电机 6 + 两个 KM 各 14 + 三个 SB 各 4。`L/R` 是软件左右位置，不是制造厂压线号。
- 未测绘 DDL-19A 的被裁切部分、THETDY-6C 全台尺寸和模块装配距离；未知位置没有编造可接线插孔，仅保留标注与原理级拓展。
- `DDL19-Lab.glb` 保持原交付字节不变，SHA-256 `00e07586fafc42b6c9d9d48e9a8d0a44d4c8f1b345398b2e3ad1945d68987571`。Khronos glTF Validator 检查为 glTF 2.0、0 错误、0 警告、20 条信息提示（复用网格的无用 UV 与非 2 次幂内嵌文字纹理）；含 118 网格、82 材质、9 张内嵌 PNG，无外链 URI。静态 GLB 不包含动态电路与动画，网页运行时使用可编辑的 `model.mjs`。
- 原始照片、手机截图和练习册原页不随仓库或发布包分发；GLB 内嵌的是程序绘制生成的面板/标签纹理。模型仅作教学示意，不替代铭牌、接线图、万用表或老师现场核验。来源和限制见 [模型证据](docs/MODEL_EVIDENCE.md)。

## 本地开发、重建与测试

预构建成品无需安装依赖。需要修改源码时：

```powershell
npm ci
npm test
npm run build:offline
```

- 运行测试使用 Node.js 内置测试运行器；本次在 Node.js 22.24.0 实测 46/46 通过（39 项电路、7 项拓展逻辑）。
- 重建由 Python 3 调用锁定版本 esbuild `0.25.10`，将 Three.js、应用、样式打包为单文件 `DDL19-Offline.html`。构建中间目录放在项目内并自动清理，适配系统临时目录受管或不可写的 Windows 环境。
- 浏览器回归需要另行安装 Python `playwright` 和本机 Chrome/Chromium，详见 [测试报告](docs/TEST_REPORT.md)；普通访问成品不需要这些开发工具。
- 静态站点没有构建步骤，GitHub Pages 直接发布 `main` 分支根目录。修改后推送到 `main` 即自动重新部署，见 [部署说明](docs/DEPLOYMENT.md)。
- 正式源码只在 GitHub 维护，由 DSH 直接操作本地工程、提交并推送；完整版本与大型资产走 GitHub Releases，不依赖聊天附件。详见 [开发与交付流程](docs/DELIVERY.md)。

## 项目结构

```text
DDL19-3D-Lab/
├── index.html / app.mjs / style.css       # 响应式界面、3D 交互、虚拟接线
├── model.mjs                              # 完整可编辑程序化三维模型
├── circuit.mjs / extensions.mjs           # 离散电路状态机、拓展原理
├── extensions.css                         # 拓展模块样式
├── DDL19-Offline.html                     # 重建的单文件离线成品
├── DDL19-Lab.glb                           # 原始静态 glTF 2.0 模型
├── vendor/                                # Three.js r180、OrbitControls、GLTFExporter 及许可证
├── BUILD.py / EXPORT_MODEL.html / export_model.py
├── START_WINDOWS.cmd / START_LOCAL_SERVER.cmd / START_LAN.cmd
├── circuit.test.mjs / extension.test.mjs  # Node 回归测试
├── tests/browser_release.py               # 独立桌面/触控仿真回归与截图
├── docs/                                  # 教程、交付流程、证据、测试报告、截图
├── DOUBAO_DEPLOY.md                       # 豆包工作能力核验与提示词
├── CHANGELOG.md / LICENSE / THIRD_PARTY_NOTICES.md
└── .nojekyll                              # 禁止 Jekyll 改写静态文件
```

## 许可证、第三方组件与隐私

- 本项目原创源代码、程序化模型与中文文档按 [MIT License](LICENSE) 发布；第三方组件保留各自许可证。
- 运行期唯一第三方库是 Three.js r180（MIT）；`vendor/` 内四个文件与 npm 官方包逐字节一致，原许可证保留在 [vendor/LICENSE](vendor/LICENSE)。构建期 esbuild 也是 MIT。详见 [第三方组件声明](THIRD_PARTY_NOTICES.md)。
- 页面没有统计、广告、远程字体、外部 API 或上传功能。独立考试的错题只存储在本机浏览器 `localStorage`，清除站点数据即可删除；页面请求范围为自身 HTML、CSS、JS 与本地图标，不发行业务网络请求。
- 文中出现的 DDL-19、THETDY-6C、WDJ26 等名称仅用于指认教学对象，不表示厂商、品牌方或考试机构对本项目的认可或授权；MIT 不授予商标权。

## 安全与验收边界

**仅用于虚拟教学和电工实操考试复习。未经专业教师现场核验，不得作为真实 220V 或 380V 电气接线依据。**

软件中的按钮颜色、端子排布、吸合、转向、得分及“保护”均为理想化教学模型；真实接线前必须由专业教师确认设备型号、端子定义、断电、验电、绝缘、保护与现场操作条件。完整已通过、已修复和尚未测试的项目见 [V1.0.1 测试报告](docs/TEST_REPORT.md)；特别地，实体安卓机、公网真实强电设备和 Blender 现场导入不由本次软件测试证明。
