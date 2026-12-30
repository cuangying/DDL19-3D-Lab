# DDL-19 V2.0 R2 — High-Fidelity Refinement

**版本性质：** V2.0 第二轮视觉精修的 **GitHub 正式最新版**。用户实际在电脑、手机试用并验收后，Pull Request [#1](https://github.com/cuangying/DDL19-3D-Lab/pull/1) 已合并到 `main`（合并提交 `344b412a5da1e30a0b4d49009c879256da7dc21e`），标签 `v2.0-r2` 的 Release 已从预发布提升为正式最新版；GitHub Pages 已自动构建并提供 [R2 在线体验](https://cuangying.github.io/DDL19-3D-Lab/)。发布日期 2026-12-30。本次仍不覆盖 v1.0.1、不开始 R3。

> **仅用于虚拟教学和电工实操考试复习。未经专业教师现场核验，不得作为真实 220V 或 380V 电气接线依据。** 本版是视觉精修，不是照片级/实物测绘级模型，不是完整工业物理电气仿真。

## 本版重点

- **模型可读性**：整数物理像素中文标识、低压/警示红黑印刷、清晰的电机端子 A/B/C/Z/X/Y 和铭牌、区分照片丝印与软件教学行名。
- **机械外观**：接触器分层挤出壳和凹入十字螺钉、滑块槽、分层插孔/黄铜套筒、圆角面板与把手、绝缘导线插头/应力筋。导线中心线与连接端子不变。
- **光照与查看**：三档画质（流畅/高清/极致）、本地柔边反射、768/1536 阴影预算、KM1/KM2/KM3/插孔微距、SB3 避挡聚焦与局部缩放下限。DDL-19A 新外观仍仅观察，不开放新端子。
- **保持原有教学逻辑**：`circuit.mjs`、`extensions.mjs`、旧测试、vendor 字节不变；50端子、3按钮、18触点、七题、点动/自锁/停止/相序/互锁不重构。

## 准确能力与限制

| 已实现/本次验证 | 未实现/未验证 |
| --- | --- |
| 50 个虚拟端子的锚点、拾取体、元数据及 R2 高清档真实鼠标 50/50 | 工程级物理电气计算、真实电流/电压场/电弧/热网络 |
| 18 个动态教学触点及按钮/线圈/转轴视觉联动，32 种视觉夹具状态 | 完整热继电器过载保护/整定曲线 |
| 七道原有练习与点动、自锁、停止、相序及互锁离散逻辑；本地 Chrome 离线七课题 7/7、各100分 | 完整缺相故障诊断；未核验照片区域只观察 |
| 流畅/高清/极致三档切换、LOD/画布预算与回归 | 实体 Android 真机性能/触控验收；长期温度、内存、显存、耐久测试 |
| 真实三维插孔点击、接线/撤销、触控仿真自锁 | 实物尺寸、铭牌耐压/电流/绝缘、真实高压数字孪生或工业认证 |

随附验收记录的窗口性能须按环境解读：软件 SwiftShader 的短窗与失败真实保留（例如 Chrome 软件极致1秒窗0新增帧是软件性能门禁失败）；RTX5060 Laptop GPU 的 Windows Chrome 默认 ANGLE 三档短窗连续出帧，不能外推所有 GPU/安卓或长期稳定。Linux移动仿真不是实体安卓。

## Release 资产

Release 附件直接使用用户交付的九项原文件，不改写其字节。含中文的原名在GitHub上传时会被接口截成点号，故这五项使用语义相同的ASCII附件名，原文件名与字节由 `release-manifest.json` 和原SHA清单共同锁定；另附四个只含核验文本的辅助文件。下表为实际可下载附件与本次重算 SHA-256：

| Release附件名（实际下载） | 原交付文件名（字节相同） | 字节 | SHA-256 |
| --- | --- | ---: | --- |
| `DDL19-V2.0-R2-Offline.html` | 同名 | 826,973 | `82538d0a23f642c3e09eb42adf3a4634c03a8bbf3c10cdef59dc0a2ed4a88c57` |
| `DDL19-V2.0-R2-Source.zip` | 同名 | 2,802,440 | `ab0076dc7c254506e1f670a2d9e82b0cd8624b77d283ae31d1ffbe34707011c4` |
| `DDL19-V2.0-R2-Model.zip` | 同名 | 2,005,767 | `f1971aeee638437978b67843e077ba3dbcc5b730ed300a0f65f950d10469a106` |
| `DDL19-V2.0-R2-SHA256.txt` | 同名 | 917 | `1a53fdea8aa7aae5ab0699a96e5fa2dac75d55fdf9f7fa31235a9ade1d5e728d` |
| `DDL19-V2.0-R2-Acceptance-Report.md` | `DDL19-V2.0-R2-精修验收报告.md` | 11,135 | `4576230740dcda78a0380802125d96ea665f1ebfa76416fabee7c39ce22cc0d1` |
| `DDL19-V2.0-R2-QA-Performance-and-Test-Evidence.zip` | `DDL19-V2.0-R2-QA性能与测试证据.zip` | 1,596,643 | `d881f4105a4d340cdcfc8138a4db34f2c4cceb95e8d242b8287e6ee0d787e368` |
| `DDL19-V2.0-R2-Same-Camera-Evidence-R1.zip` | `DDL19-V2.0-R2-同机位证据-R1原版.zip` | 3,878,139 | `90e50f6911e99c6778aa81a525cfa0dbfcfc5f1145489eace3978f0e0a16af54` |
| `DDL19-V2.0-R2-Same-Camera-Evidence-R2-Refined.zip` | `DDL19-V2.0-R2-同机位证据-R2精修.zip` | 2,855,710 | `337a94789884604381fea1546d7e673c19254964362f196368c24572e5274071` |
| `DDL19-V2.0-R2-Initial-Field-Comparison.zip` | `DDL19-V2.0-R2-初轮专项实拍对照.zip` | 1,450,481 | `a9f120064116a87e171c4794411629b0934bae3d15b9701b5353b2b96f579b2a` |

辅助附件：`SHA256SUMS.verified-nine.txt`（仅九个原文件的实算哈希）、`release-manifest.json`（原名/附件名/大小/SHA映射）、`LOCAL_VALIDATION.md`（本次Git整理复测摘要）、`RELEASE_VERIFICATION.md`（实际推送/附件匿名下载回验）。原清单自身不列入原清单，其哈希在上表。

模型 ZIP 的 `f1971…a106` 与其内 GLB `f4859f…1788` 是两级不同校验。

**原始清单差异说明：** 提供的 `DDL19-V2.0-R2-SHA256.txt` 有十行，多出的 `DDL19-V2.0-R2-同机位九图对照.jpg`（预期哈希 `dd2e7450e89ecb611de53f4f11f52c7836f0e9044236cea2c2df51ca4db2a950`）不在用户本次实际交付的九文件中，也没有在交付目录或嵌套 ZIP 中发现。实际九项哈希与清单对应行全部一致。本 Release 不伪造、不补造该 JPG；原始清单原样保留，仓库 `SHA256SUMS-verified-nine.txt` 只列可核验的九项。清单自身没有自校验行，其 SHA-256 为本报告实算。

## 归档结构

- R2 源码已实际合入分支根目录，可直接维护 `model.mjs/app.mjs` 等，绝非只上传 ZIP。
- 原始 `DDL19-V2.0-R2-Source.zip` 不含大 GLB，按设计由 `Model.zip` 单独提供；本仓库根目录已放置解压后的 R2 GLB，保持运行/导出结构。
- `docs/releases/V2.0-R2/`：安装、模型、QA、本地复测、回滚与原验收报告。
- `docs/evidence/V2.0-R2/`：九张 R2 同机位图、精选专项报告、本次复跑摘要与脱敏 JSON。
- `releases/V2.0-R2/`：版本清单/校验引用；大型 QA 与对照证据留在 Release 附件，不在 Git 重复保存整套二进制。

## 安装、回滚、许可

- 最终用户直接打开离线 HTML；源码维护 `npm ci`、`npm test`、`python -m http.server 8190 --bind 127.0.0.1`。详 [安装说明](INSTALL_OFFLINE.md)。
- 保留原 MIT `LICENSE`、原作者与 vendor 许可；没有新增付费服务或外部素材依赖。
- R2 合并/正式发布只更新当前最新版本；`v1.0.1` 标签/Release资产、历史提交及备份保持，不重写历史。需要撤回时用普通 revert，见 [ROLLBACK.md](ROLLBACK.md)。
