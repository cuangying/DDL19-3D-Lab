# DDL-19 V2.0 第二轮视觉精修 · 浏览器QA
截点：2026-12-30T14:26:36+00:00；最终HTML SHA256 82538d0a23f642c3e09eb42adf3a4634c03a8bbf3c10cdef59dc0a2ed4a88c57。R1冻结 a1c8d3c2151dd643c149f61b36618229bfc7d85d44619f8292adc464ccba516a。Linux Chromium/SwiftShader 软件渲染；不等价于实体Android、Windows或真实电气实训。仅测试文件和证据，无产品代码改动。
## 1 同镜头截图
- 01-overall：PASS；fixed 1024×576，DPR1；镜头参数，实际变换，非空像素和PNG SHA核对；draw calls 222→225；triangles 98820→122328
- 02-ddl19：PASS；fixed 1024×576，DPR1；镜头参数，实际变换，非空像素和PNG SHA核对；draw calls 204→207；triangles 97642→121150
- 03-ddl19a：PASS；fixed 1024×576，DPR1；镜头参数，实际变换，非空像素和PNG SHA核对；draw calls 166→169；triangles 86770→108230
- 04-contactor：PASS；fixed 1024×576，DPR1；镜头参数，实际变换，非空像素和PNG SHA核对；draw calls 63→64；triangles 46890→56990
- 05-jack：PASS；fixed 1024×576，DPR1；镜头参数，实际变换，非空像素和PNG SHA核对；draw calls 44→44；triangles 45134→51534
- 06-button：PASS；fixed 1024×576，DPR1；镜头参数，实际变换，非空像素和PNG SHA核对；draw calls 47→46；triangles 42080→47464
- 07-motor：PASS；fixed 1024×576，DPR1；镜头参数，实际变换，非空像素和PNG SHA核对；draw calls 124→124；triangles 81492→93900
- 08-power：PASS；fixed 1024×576，DPR1；镜头参数，实际变换，非空像素和PNG SHA核对；draw calls 93→93；triangles 54346→61002
- 09-ddl19a-oblique：PASS；fixed 1024×576，DPR1；镜头参数，实际变换，非空像素和PNG SHA核对；draw calls 222→225；triangles 98820→122328
9/9 同机位镜头通过。R1/R2 均从冻结独立离线HTML真实实际运行，非合成渲染，高清档，CDP compositor 截图。R2 采集文件SHA：82538d0a23f642c3e09eb42adf3a4634c03a8bbf3c10cdef59dc0a2ed4a88c57。用于浏览的R1-R2-comparison-9x2.jpg仅以原PNG缩放并列。
观察：丝印文字、KM1/KM2接触器局部机械构件和紧固螺丝、黄色插孔导电铜套、DDL01电源按钮/警示、DDL19A KM3/FR/KT及近景、电机端子旁A/B/C/Z/X/Y和铭牌更清楚。保留原整体构图。所有照片证据与内部电路核验边界不变；DDL19A仅外观展示。
## 2 实际交互结果
### r2qa-r2-fallback-offline-frozen · 最终SHA
7 PASS、0 FAIL；SHA 82538d0a23f642c3e09eb42adf3a4634c03a8bbf3c10cdef59dc0a2ed4a88c57。
- PASS delta 从空白接线/送电/按键/断电及18旗标逐状态
- PASS jog 从空白接线/送电/按键/断电及18旗标逐状态
- PASS hold 从空白接线/送电/按键/断电及18旗标逐状态
- PASS reverse 从空白接线/送电/按键/断电及18旗标逐状态
- PASS contactorInterlock 从空白接线/送电/按键/断电及18旗标逐状态
- PASS buttonInterlock 从空白接线/送电/按键/断电及18旗标逐状态
- PASS doubleInterlock 从空白接线/送电/按键/断电及18旗标逐状态
- 实际范围：Linux Chromium, explicit WebGL disable fallback. Real UI and model state only; no visible 3D or shaft rotation claim.
### r2qa-r2-fallback-offline-seven · 旧丝印稿或其他SHA
7 PASS、0 FAIL；SHA 05c94f81adfc23ef17f9fa57cf9822a332163d7136659b18a029727cb284aa81。
- PASS delta 从空白接线/送电/按键/断电及18旗标逐状态
- PASS jog 从空白接线/送电/按键/断电及18旗标逐状态
- PASS hold 从空白接线/送电/按键/断电及18旗标逐状态
- PASS reverse 从空白接线/送电/按键/断电及18旗标逐状态
- PASS contactorInterlock 从空白接线/送电/按键/断电及18旗标逐状态
- PASS buttonInterlock 从空白接线/送电/按键/断电及18旗标逐状态
- PASS doubleInterlock 从空白接线/送电/按键/断电及18旗标逐状态
- 实际范围：Linux Chromium, explicit WebGL disable fallback. Real UI and model state only; no visible 3D or shaft rotation claim.
### r2qa-r2-lessons-offline-frozen-contactorInterlock_buttonInterlock_doubleInterlock_hold_delta · 最终SHA
2 PASS、0 FAIL；SHA 82538d0a23f642c3e09eb42adf3a4634c03a8bbf3c10cdef59dc0a2ed4a88c57。
- PASS contactorInterlock 从空白接线/送电/按键/断电及18旗标逐状态
- PASS buttonInterlock 从空白接线/送电/按键/断电及18旗标逐状态
- 实际范围：Linux Chromium, SwiftShader software WebGL. Mouse/keyboard/touch CDP input only. No direct simulator or scene model mutation. Physical devices NOT TESTED.
### r2qa-r2-mobile-offline-frozen · 最终SHA
7 PASS、0 FAIL；SHA 82538d0a23f642c3e09eb42adf3a4634c03a8bbf3c10cdef59dc0a2ed4a88c57。
- PASS portrait 视口及真实触控旋转缩放
- PASS portrait screenshot
- PASS portrait 15次接线对触屏自锁启动/停止
- PASS portrait 网络与页面异常
- PASS landscape 视口及真实触控旋转缩放
- PASS landscape screenshot
- PASS landscape 网络与页面异常
- 实际范围：Linux Chromium, SwiftShader software WebGL. Mouse/keyboard/touch CDP input only. No direct simulator or scene model mutation. Physical devices NOT TESTED.
### r2qa-r2-terminals-offline-alltiers · 旧丝印稿或其他SHA
3 PASS、0 FAIL；SHA 05c94f81adfc23ef17f9fa57cf9822a332163d7136659b18a029727cb284aa81。
- PASS high 50实际拾取/校对
- PASS smooth 50实际拾取/校对
- PASS ultra 50实际拾取/校对
- 实际范围：Linux Chromium, SwiftShader software WebGL. Mouse/keyboard/touch CDP input only. No direct simulator or scene model mutation. Physical devices NOT TESTED.
### r2qa-r2-terminals-offline-frozen · 最终SHA
1 PASS、0 FAIL；SHA 82538d0a23f642c3e09eb42adf3a4634c03a8bbf3c10cdef59dc0a2ed4a88c57。
- PASS high 50实际拾取/校对
- 实际范围：Linux Chromium, SwiftShader software WebGL. Mouse/keyboard/touch CDP input only. No direct simulator or scene model mutation. Physical devices NOT TESTED.
- r2qa-r2-terminals-offline-alltiers-ports-high-offline.json：50/50已执行实际中心点拾取匹配，计划50；未执行 0。按器件焦点测试，不宣称总览无遮挡。
- r2qa-r2-terminals-offline-alltiers-ports-smooth-offline.json：50/50已执行实际中心点拾取匹配，计划50；未执行 0。按器件焦点测试，不宣称总览无遮挡。
- r2qa-r2-terminals-offline-alltiers-ports-ultra-offline.json：50/50已执行实际中心点拾取匹配，计划50；未执行 0。按器件焦点测试，不宣称总览无遮挡。
- r2qa-r2-terminals-offline-frozen-ports-high-offline.json：50/50已执行实际中心点拾取匹配，计划50；未执行 0。按器件焦点测试，不宣称总览无遮挡。
最终版无WebGL回退：7/7课程通过，131根真实UI逐线核验，954次触点模型属性核验。此测试明确无可见3D/轴旋转证据，证明常规浏览器三维不可用时仍有电路实训逻辑。
旧05c94f先行稿仅位于最终丝印修订之前；它的七题/三档结果单独保留，不伪装成最终SHA。最终版高档50/50实点完成；其他质量档未完成由对应JSON标明。
## 3 性能及设备限制
### r2qa-r1-perf-offline-matched SHA a1c8d3c2151dd643c149f61b36618229bfc7d85d44619f8292adc464ccba516a
- desktop 顺序单浏览器画质短窗 smooth: 画布 [835, 468]；电机运行 5038.5ms / 6 帧 = 1.19 软件 FPS；idle 0帧；triangles 97738
- desktop 顺序单浏览器画质短窗 high: 画布 [835, 468]；电机运行 5030.4ms / 3 帧 = 0.6 软件 FPS；idle 0帧；triangles 102564
- desktop 顺序单浏览器画质短窗 ultra: 画布 [1336, 748]；电机运行 5029.1ms / 7 帧 = 1.39 软件 FPS；idle 0帧；triangles 103760
### r2qa-r1-perf-offline-mobile-matched SHA a1c8d3c2151dd643c149f61b36618229bfc7d85d44619f8292adc464ccba516a
- 未形成完整采样结论。保留测试日志及UI接线事件。
SwiftShader 是CPU软件图形，短窗帧率波动和耗时很大；独立顺序采样也不能作为Windows硬件/实体Android的流畅度证据。本轮只比较实际质量档绘制缓冲、模型几何、负载变化和短窗。0帧/超时不可计为性能通过。真机及耐久内存请看总报告的独立证据。
## 4 验收边界
最终普通WebGL用户操作，本轮独立计划五课题（上轮遗漏三高级优先）：contactorInterlock=PASS, buttonInterlock=PASS, doubleInterlock=NOT TESTED, hold=NOT TESTED, delta=NOT TESTED。Windows独立普通WebGL七课题详见主报告。
手机用412×915、915×412 Chromium移动触摸仿真；CDP触摸按下、双指捏合、状态测试均为真实输入（并非实体Android测试）。实体设备、长期性能和现场电压/端子编号真实性不在本专项可证明范围。
附加线缆插头微距复测在浏览器软件渲染资源下未形成最终两图，停于并行复测阶段，不算通过；根代理的独立线缆宏观/微距证据按其具体SHA和环境单列。R2匹配软件性能样本未启动，以优先完成最终实操和9镜头；不得据R1短窗推导R2速度变化。
原始日志、分课JSON、每线JSONL、逐孔JSON和截图全部保存。qa/r2-browser-captures.py、qa/r2-browser-ui.py 为复测入口；README中的虚拟安全边界持续有效。
