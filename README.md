# DDL-19 V2.0 R2 — High-Fidelity Refinement

**DDL-19 电工虚拟实训平台 · V2.0 R2 视觉精修正式版**。R2 经用户观看并在电脑、手机实际试用后验收发布；它延续 V1.0.1 的虚拟电工实训结构，重点提升模型标识、机械外观、材质光照与近景可读性，**不是电气引擎重构，也不是完整工业级物理仿真**。

> **安全声明：本项目仅用于虚拟教学和电工实操考试复习。未经专业教师现场核验，不得作为真实 220V 或 380V 电气接线依据。**
>
> 模型、铭牌、端子和颜色仅作教学示意；不是照片级、扫描级或实物测绘级数字孪生。照片未核验的内部通断、额定参数、绝缘和安全条件不得依据本软件推定。

[正式版本与下载](https://github.com/cuangying/DDL19-3D-Lab/releases/tag/v2.0-r2) · [R2 版本说明与安装](docs/releases/V2.0-R2/RELEASE_NOTES.md) · [QA 与复现](docs/releases/V2.0-R2/QA_TESTING.md) · [模型资产](docs/releases/V2.0-R2/MODEL_ASSETS.md) · [回滚指南](docs/releases/V2.0-R2/ROLLBACK.md) · [发布回验](docs/releases/V2.0-R2/RELEASE_VERIFICATION.md)

## 发布状态

- 用户确认“电脑手机都试过了，发布最新版”后，Pull Request [#1](https://github.com/cuangying/DDL19-3D-Lab/pull/1) 已合并到 `main`，合并提交 `344b412a5da1e30a0b4d49009c879256da7dc21e`；`v2.0-r2` 已提升为最新正式 Release（不再预发布）。
- [在线体验](https://cuangying.github.io/DDL19-3D-Lab/) 已由 GitHub Pages 从该 `main` 自动构建；公网 `index.html` 与离线 HTML 的 SHA-256 均与 R2 冻结件一致，构建后公网浏览器回归13/13（含移动触控仿真）。实体电脑/手机主观体验由用户实际验收确认。
- `v1.0.1` 标签、Release、历史提交和原始发行资产保持不变。V2.0 R1 是本地冻结的上一轮基线，未作为 GitHub 标签/Release 发布；其离线版本、对照图和说明在本地原件及 v2.0-r2 Release 证据中保留。

## R2 实际画面

以下为本次提供的 R2 同机位真实浏览器截图，1024×576、高清档；镜头位置/四元数/FOV 与 R1 锁定一致，非合成效果图、非 AI 生成替代图。

| 整机外观 | 接触器近景 |
| --- | --- |
| ![R2整机](docs/evidence/V2.0-R2/same-camera-r2/01-overall.png) | ![R2接触器](docs/evidence/V2.0-R2/same-camera-r2/04-contactor.png) |

| 端子盒与电机铭牌 | 插孔近景 |
| --- | --- |
| ![R2电机](docs/evidence/V2.0-R2/same-camera-r2/07-motor.png) | ![R2插孔](docs/evidence/V2.0-R2/same-camera-r2/05-jack.png) |

完整九机位和 R1/R2 对照 ZIP 位于 v2.0-r2 Release 附件与 [R2 证据说明](docs/evidence/V2.0-R2/README.md)。

## R2 精修内容

- **标识与中文印刷**：以整数物理像素绘制细字，高对比红黑标识、经调整的电压表标值/警示、电机端子字母与铭牌数据、清楚区分照片丝印与新增教学行名；未分发商用字体。
- **接触器与紧固件**：KM1/KM2/KM3 局部采用多层挤出壳、真实凹孔与十字槽、橙色滑槽；KM3 在原组内调整相对外观比例，仍仅观察不可接线。
- **插孔与导线**：圆滑绝缘环、深孔、黄铜套筒、独立绝缘插头和应力释放筋；导线中心线、端子和连接关系不变，仅升级实际几何。
- **机械与材质**：圆角面板/把手、凹槽螺钉、低噪丝印、区分塑料/金属/绝缘的本地 PBR；无外部 HDRI 或商用贴图。
- **分档光影与观察**：流畅/高清/极致三档、原整机视角保留，新增 KM1/KM2/KM3、插孔微距及 SB3 避挡聚焦。画质是性能/细节预算，不保证所有设备固定帧率。

### 视觉精修的精确边界

R2 是外观和显示/交互细节精修：`model.mjs` 的局部壳体、插孔、标识、LOD、铭牌和 `app.mjs` 的插头/缓存/光影/特写有改动；**`circuit.mjs`、`extensions.mjs`、两套旧测试和 vendored Three.js 与 V1.0.1 逐字节一致**。受保护的 10 个主体/子组、50 个端子锚点与拾取矩阵、3 按钮、18 触点枢轴/示教片、电机转轴及七道练习参考接线保持。允许的局部可见三角面变化已在 Geometry Lock 中量化，未把“换色”冒充全部几何升级。

## 已验证能力

- **50 个虚拟端子**：原 ID、逻辑顺序、锚点、拾取体/元数据保持；R2 桌面高清档真实鼠标逐孔 50/50；R1 基线和候选的固定旧视角探针均 202/212，剩余10处为已知旧总览遮挡，新聚焦提供可操作视角，不宣称总览无遮挡。
- **18 个动态教学触点**：18 个枢轴/示教片完整保留；R2 几何锁检的 18 项与旧版逐项一致，状态联动、按钮和转轴动作由独立浏览器测试再次覆盖；32 种视觉状态组合是显示夹具，不代表允许两线圈同时吸合的电气逻辑。
- **七道原有练习**：三角形（6线）、点动（12线）、自锁（15线）、相序反转（12线）、接触器互锁（28线）、按钮互锁（28线）、双重互锁（30线）。本次本地 Windows Chrome 159 离线回归从空白逐线完成 **7/7 且各 100 分**，动作/18 触点状态由原测试套件覆盖。
- **点动、自锁、停止、相序及互锁**：原有 `circuit.mjs` 未改；原有 46 项自动测试本次重跑 **46/46**。点动松手停止、自锁松手保持、按停止释放、按钮/接触器互锁等为原有离散图论逻辑。
- **三档画质**：流畅/高清/极致实际切换与画布预算、模型 LOD、回档测试已执行；详见下方性能边界。
- **真实三维端子点击**：Windows 11、Chrome 159 无头软件/图形路径下，对真实画布渲染坐标逐孔鼠标点击并独立核验，最终离线冻结件 **50/50**。

## 尚未实现或尚未验证

本次没有改电气引擎，也没有新增以下能力，不得夸大为完整工业系统：

- 未实现工程级物理电气计算（真实电流、电压场、电磁瞬态、电弧、热网络等）。
- 未实现完整热继电器过载保护、保护曲线或真实整定。
- 未实现完整缺相故障诊断；现有行为仅为 V1.0.1 的离散教学逻辑/虚拟保护。
- **实体 Android 真机性能、触控与兼容性未验收**。已做的是 Chromium 移动视口/CDP 触控仿真，不等同于实体安卓机；`NOT TESTED`。
- **长期温度、内存/显存、持续运行和耐久测试未验收**；短窗 FPS 不是长期稳定性结论。
- DDL-19A、KM3、FR/KT、PE 等照片未核验区域仅供观察，不新增可接线端子或真实厂家内部通断。
- 实物尺寸、铭牌额定参数、机壳内结构、绝缘和教师端子核验仍未完成。R2 不是照片级/扫描级模型；个别微距角度仍可能有印刷遮挡或离散弧面。

## 下载与离线运行

### 最终用户（无需安装）

1. 打开 [v2.0-r2 Release](https://github.com/cuangying/DDL19-3D-Lab/releases/tag/v2.0-r2)，下载 `DDL19-V2.0-R2-Offline.html`，校验 SHA-256 为 `82538d0a23f642c3e09eb42adf3a4634c03a8bbf3c10cdef59dc0a2ed4a88c57`。
2. Windows 双击该 HTML，或用 Edge/Chrome 打开；不需要联网，运行资源均已内嵌。
3. 安卓推荐直接用手机浏览器打开 [R2 Pages 在线体验](https://cuangying.github.io/DDL19-3D-Lab/)，或将同一 HTML 保存到本机用支持本地脚本与 WebGL2 的系统浏览器打开；文件预览器禁脚本时可使用可信局域网。用户已实际试用电脑和手机验收；长期/全机型性能边界仍见后文。
4. 画质建议：移动设备可先用「流畅」；「高清/极致」几何更细，软件栅格可能明显变慢，不保证即时响应或固定帧率。

完整安装、源码/模型 ZIP 的合并使用和排障见 [R2 安装与离线运行](docs/releases/V2.0-R2/INSTALL_OFFLINE.md)。仓库根目录的 [DDL19-Offline.html](DDL19-Offline.html) 已是同一冻结 R2 交付件，[DDL19-Lab.glb](DDL19-Lab.glb) 是独立静态模型。

## 模型资产说明

| 资产 | 大小（字节） | SHA-256 | 用途 |
| --- | ---: | --- | --- |
| `DDL19-V2.0-R2-Offline.html` / 仓库 `DDL19-Offline.html` | 826,973 | `82538d0a23f642c3e09eb42adf3a4634c03a8bbf3c10cdef59dc0a2ed4a88c57` | 独立可运行网页；Three.js、应用与程序化模型在文件内 |
| `DDL19-V2.0-R2-Model.zip`（用户给定“模型 SHA-256”） | 2,005,767 | `f1971aeee638437978b67843e077ba3dbcc5b730ed300a0f65f950d10469a106` | Release 模型 ZIP 校验值 |
| ZIP 内的 `DDL19-Lab.glb` / 仓库 `DDL19-Lab.glb` | 5,877,384 | `f4859fbea894a7b41a4e4d6e3110e07373bd3478a743411f13c10b6f76d91788` | 静态 glTF 2.0 外观资产，可导入查看；不含电气仿真或动态动画 |

**两个模型哈希不要混用**：任务给出的 `f1971…a106` 是 `DDL19-V2.0-R2-Model.zip` 压缩包哈希，与用户清单一致；解压后的 GLB 文件哈希是 `f4859f…1788`，与验收报告、Geometry Lock 和发布清单一致。GLB 经 Khronos glTF Validator 检查为 0 error、0 warning、34 infos；261 节点、207 网格定义、225 可见实例、129 材质、20 内嵌纹理、122,328 可见实例三角面（校验器按共享网格定义统计为122,112），无外链、无动画、无隐藏拾取代理。网页运行时使用 `model.mjs`，不加载该 GLB。详述见 [模型资产说明](docs/releases/V2.0-R2/MODEL_ASSETS.md)。

## 本地重跑与 QA

```powershell
npm ci
npm test                 # 原有46项：39电路 + 7拓展逻辑
python -m http.server 8190 --bind 127.0.0.1
# 打开 http://127.0.0.1:8190/
```

- 本次重跑：`npm test` **46/46**（Node 22.24.0），`qa/geometry-lock-R2.mjs` 对 V1.0.1 基线 **144/144**（0失败；其中含50端子、3按钮、18触点、七题不变、旧46测试），`qa/mechanical/probe-mechanical.mjs` **4/4**；官方 glTF Validator 0错误0警告；R2 离线 HTML 自包含浏览器回归 **13/13**；提供的 R2 QA 脚本在本次环境重跑桌面 7/7、七课题 7/7、移动触控仿真 7/7。详见 [QA 测试说明](docs/releases/V2.0-R2/QA_TESTING.md) 与 [实测报告](docs/releases/V2.0-R2/LOCAL_VALIDATION.md)。
- 性能必须区分档位/环境：随附报告记录软件 SwiftShader 下部分短窗很慢，Chrome 软件极致曾出现1秒窗0新增帧并如实标为软件性能失败；同一报告记录 RTX5060 Laptop GPU/Chrome 默认 ANGLE 对 15 线自锁短窗三档均连续出帧，R1/R2 表现接近。短窗结果不能外推安卓真机、长期温度/内存或实际教学帧率。
- 原有 V1 报告与截图保留在 `docs/` 作为历史；本版当前证据在 `docs/releases/V2.0-R2/`、`docs/evidence/V2.0-R2/`。`tests/browser_release.py` 已适配 R2 导线几何，仍可用于离线/源码冒烟。

## 仓库结构

```text
DDL19-3D-Lab/
├── index.html / app.mjs / style.css        # R2界面、三维交互、材质与画质
├── model.mjs                               # 可维护的R2程序化模型
├── circuit.mjs / extensions.mjs            # 原V1.0.1电气教学逻辑，本次未改
├── DDL19-Offline.html                      # R2冻结离线单文件
├── DDL19-Lab.glb                           # R2静态glTF模型
├── qa/                                     # R2几何锁、浏览器、机械/字体专项脚本与报告
├── tests/browser_release.py                # 独立回归冒烟，适配R2绝缘插头导线网格
├── docs/releases/V2.0-R2/                  # 发布说明、安装、模型、QA、回滚、原验收报告
├── docs/evidence/V2.0-R2/                  # 九机位R2图、专项报告、本次实测摘要与JSON
├── releases/V2.0-R2/                       # 发布清单与校验文件，不重复塞大型证据ZIP
├── vendor/                                 # 原Three.js r180及MIT许可证
├── LICENSE / THIRD_PARTY_NOTICES.md        # 原MIT与第三方说明
└── main历史文档/标签/release              # 保留V1.0.1，未覆盖
```

## 许可证、来源与历史

- 保留原 [MIT License](LICENSE)、原作者署名和 [第三方组件声明](THIRD_PARTY_NOTICES.md)。Three.js r180 及其他 vendor 原许可证未变。
- 当前目录延续原仓库的公开维护结构；V2 精修来源、授权照片依据、字体隔离和草稿/最终件区分见 [原始 R2 验收报告](docs/releases/V2.0-R2/ACCEPTANCE_REPORT.md)。
- 原 V1.0.1 标签 `v1.0.1`、Release 三附件与公开 Pages 未被覆盖；备份与回滚步骤见 [回滚指南](docs/releases/V2.0-R2/ROLLBACK.md) 和 [更新日志](CHANGELOG.md)。
