# V2.0.1 模型、端子与电气引擎保护

本版是移动兼容修复，不是 R3。所有受保护文件以 R2 `main`（`b393451f…`）与 dot 清单双重核对，逐字节未改。

## 冻结资产

| 文件 | 字节 | SHA-256 | 说明 |
| --- | ---: | --- | --- |
| `DDL19-R2-Model-Unchanged.zip` | 2,005,767 | `f1971aeee638437978b67843e077ba3dbcc5b730ed300a0f65f950d10469a106` | dot 原样交付；CRC 通过；仅含一只 GLB；不是 GLB 自身哈希 |
| ZIP 内/仓库 `DDL19-Lab.glb` | 5,877,384 | `f4859fbea894a7b41a4e4d6e3110e07373bd3478a743411f13c10b6f76d91788` | R2 静态 glTF 2.0，未改 |
| `model.mjs` | 37,582 | `7db4399cd666c33d034703ec4e0d98b30902f9663ab59dac99cfd2733767a039` | 运行时程序化模型，未改 |
| `circuit.mjs` | 13,076 | `448c701548f0d8c7825b0bf57ed70a9950ef05cec2d3ff7b1ed1d9830fe2eb26` | 电气图论/练习判定，未改 |
| `extensions.mjs` | 11,706 | `b768f9902866606f32227d3f937f91c4010ee194b5663189b7d13703e4051640` | 拓展观察/原理逻辑，未改 |
| `circuit.test.mjs` | 10,183 | `ff9a2e4aec775c4ab4b864f78b5de41c3466e1034ed28384a4a1adbcc074f58c` | 原测试，未改 |
| `extension.test.mjs` | 1,827 | `a591e13eba763ea5dd3c53d8da5c56e1b3b9ff109798dd63be1e4b24c40edbde` | 原测试，未改 |
| `extensions.css` | 2,211 | `bdf2dfb78cb5b7271fcf47b9470a66cde1f919ac877da863351377a5a403c911` | 未改 |

`vendor/three.module.js`、`three.core.js`、`OrbitControls.js`、`GLTFExporter.js` 与三个 `START_*.cmd` 同样与 R2/dot 清单一致；完整值见 [SHA256SUMS.txt](../../../releases/V2.0.1/SHA256SUMS.txt)。

## Geometry Lock 实际结果

本机 Windows 11、Node v22.24.0，对 R2 冻结基线与官方 V2.0.1 树运行 `qa/mobile-geometry-lock.py`：**156/156 PASS，0 FAIL，原 Node 46 项测试退出码 0**。

- **50 个虚拟端子**：原 ID、逻辑顺序、坐标、锚点差异、拾取几何与按钮访问保持；端子/按钮/触点的可达性与 R2 锁定一致。
- **3 个模型按钮**：SB1/SB2/SB3 的模型 ID、拾取与测试保持。
- **18 个动态触点**：枢轴、示教片组、接触状态、转轴与 32 个显示夹具状态保持；这是显示夹具，不表示允许两线圈同时吸合的电气逻辑。
- **七道练习**：全部参考接线/课题逻辑保持；三档画质切换不破坏模型与接线可达性，三档导线实例构建一致。
- **外观资产**：五组世界空间三角面、GLB 头/保护节点/世界三角面/位置摘要匹配，无新增隐藏拾取代理；`model.mjs`、GLB、电路逻辑、原测试、导出器、vendor 与启动参数保护通过。
- **实际浏览器**：官方离线七题按 6/12/15/12/28/28/30 根共 131 根从 UI 完成（2D 回退逻辑路径），18 触点状态与电机逻辑通过；真实 WebGL 触控交互另行验证 50/50 端子命中、三维点线/撤销、点动与 15 线自锁。

逐项证据：[geometry-lock.json](../../evidence/V2.0.1/local-rerun/geometry-lock.json)、[original-46.log](../../evidence/V2.0.1/local-rerun/original-46.log)、[interaction-seven-lessons.json](../../evidence/V2.0.1/local-rerun/interaction-seven-lessons.json)。

## 不改的边界

本版不修改模型结构、材质贴图、几何精度、物理光照预算、端子数量或电气引擎；不增加真实电流/电压场/热网络/电弧/完整缺相或过载保护。三档画质仍为 R2 原档位切换。模型只作教学示意，未核验内部通断不得用于真实高压接线。
