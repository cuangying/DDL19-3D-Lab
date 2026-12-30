# GitHub 整理阶段的本地复测记录

日期：2026-12-30（Asia/Taipei）。环境：Windows 11，主机名/个人路径不公开；Node v22.24.0；Python 3.12 + Playwright 1.64；Google Chrome `159.0.8154.109` 无头。原验收记录使用Node24、Linux Chromium/Edge等历史环境另列，不混写。

## 冻结件与完整性

- 9项交付文件存在于用户提供的本地交付目录（路径不复制到仓库）；实际SHA-256与用户原清单对应行全部一致。
- ZIP CRC：源码64文件、模型1文件、QA证据73文件、R1证据13文件、R2证据13文件、初轮对照9文件；Python `zipfile.testzip()`全部 `None`（无坏CRC），无绝对/穿越/重复名称。目录结构、扩展名统计详见脱敏 `input-validation.json`（发布时加入本目录）。
- 原始清单列10项，其中 `DDL19-V2.0-R2-同机位九图对照.jpg` 未在用户交付的九文件或交付目录存在；九项实际交付的文件哈希全中，缺失JPG不编造。
- 原目录外另有一只同名 `DDL19-V2.0-R2-Offline.html`，与交付目录同名件哈希一致，仅作旁证，不当作额外版本。
- 离线 HTML =826,973 B，SHA `82538d0a…8c57`；Model ZIP=2,005,767 B，SHA `f1971a…a106`；解压 GLB=5,877,384 B，SHA `f4859f…1788`；源码 `app.mjs`=`db522b23…b0b4`、`model.mjs`=`7db4399c…a039`。

## 实际执行结果

| 检查 | 本次结果 | 证据 |
| --- | --- | --- |
| `npm test` | 46 tests / 46 pass / 0 fail | 见 `npm-test.log`摘要 |
| `qa/geometry-lock-R2.mjs` 对原V1.0.1代码基线 | 144/144 pass，0 fail；50 terminal checks、3 button、18 contacts、七题不变 | `local-rerun/geometry-lock-r2-vs-v101.json` |
| `qa/mechanical/probe-mechanical.mjs` | 4/4；高精122,328面、低精91,840恢复等 | `local-rerun/mechanical-probe.json` |
| Khronos glTF Validator | 0 error、0 warning、34 infos；261节点/207定义/129材质/20图/225可见实例 | `local-rerun/glb-validation-r2.json` |
| R2专用 `r2-browser-ui.py --suite desktop --route offline` | 7/7 PASS；高清真实鼠标50/50逐孔、3档切换/短窗、旋转/缩放/平移、实际点线/撤销 | `local-rerun/browser-desktop.json` |
| R2专用 `--suite lessons --route offline` | 7/7 PASS；逐题真实UI接线、送电/按键/断电、18旗标与转轴 | `local-rerun/browser-lessons.json` |
| R2专用 `--suite mobile --route offline` | 7/7 PASS；竖/横仿真，触控旋缩、15线触控自锁/停止；非实体手机 | `local-rerun/browser-mobile.json` |
| 适配后的 `tests/browser_release.py` 对冻结离线 | 13/13 PASS；桌面真实鼠标/点动12线/自锁15线、移动仿真触控自锁、无外部请求/错误 | `local-rerun/browser-offline-compat.json` |

浏览器JSON中所有运行均核对 `offlineSHA256=82538d…8c57`；这是Git整理阶段独立重跑，并非修改原验收报告。

## 保留的真实失败/调整

1. 本版原独立回归初跑9/13失败4项：断言仍数V1 `TubeGeometry`，而R2使用命名为“仿真导线｜…”的自定义 BufferGeometry，导致第一测试提前退出并留线；后续切换课题因此弹确认框超时，另两项同样由旧几何计数断言。未改产品代码，只把测试的网格统计更新为同时识别V1 TubeGeometry或R2命名导线；重跑13/13。该兼容调整已写入 `tests/browser_release.py`。
2. 随附原证据里面的软件SwiftShader短窗失败、Chrome软件7/8、旧机械/字体草稿和早期性能样本不删除、不改写为最终通过；详见原始验收报告/QA ZIP。
3. 本次没有重跑 Blender真实导入、Linux触摸、GPU硬件短窗或实体Android；只复跑上表列出的项目，不把随附旧记录冒充本次重跑。
