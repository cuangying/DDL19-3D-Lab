# V2.0 R2 安装、离线运行与源码启动

## 1. 最省事：直接运行冻结离线 HTML

1. 从 GitHub Release `v2.0-r2` 下载 `DDL19-V2.0-R2-Offline.html`，或使用本仓库根 `DDL19-Offline.html`。
2. 必须先核对 SHA-256 为 `82538d0a23f642c3e09eb42adf3a4634c03a8bbf3c10cdef59dc0a2ed4a88c57`，大小 826,973 字节。
3. Windows 用 Edge/Chrome 双击打开；页面所需 Three.js、模型代码与 CSS 均内嵌，不需要联网、Node 或 Python。
4. 安卓将文件保存到本机后用支持本地脚本/WebGL2 的系统浏览器打开。文件预览器或聊天内置浏览器若禁脚本，不代表 HTML 损坏；使用系统浏览器、可信局域网或维护者合并 main 后的 Pages。实体安卓机性能未验收。
5. 只做虚拟教学复习；**未经教师现场核验不得按虚拟接线操作真实 220V/380V 设备。**

## 2. 下载分件 ZIP 后离线使用

提供的原始交付分别是：

- `DDL19-V2.0-R2-Source.zip`：完整可维护源码，**刻意不含大 GLB**；解压顶层为 `DDL19-V2.0-R2/`，共64文件。
- `DDL19-V2.0-R2-Model.zip`：仅含一只 `DDL19-Lab.glb`；解压后放入源码目录根（与 `package.json` 同级），即可与仓库结构一致。
- 离线 HTML 已单独附上；源码 ZIP 中也带同一冻结 HTML，可直接打开。

校验模型 ZIP 是 `f1971aeee638437978b67843e077ba3dbcc5b730ed300a0f65f950d10469a106`；解压 GLB 是 `f4859fbea894a7b41a4e4d6e3110e07373bd3478a743411f13c10b6f76d91788`，两者不同且均重要。原清单多列了一份未交付 JPG，处理说明见 Release 说明。

## 3. 源码本地查看

在本发布分支或解压目录运行：

```powershell
npm ci
npm test
python -m http.server 8190 --bind 127.0.0.1
```

打开 `http://127.0.0.1:8190/`。默认应载入 `index.html` 的 R2 页面；建议使用支持 WebGL2 的 Edge/Chrome。Windows 也可用 `START_LOCAL_SERVER.cmd`（需要 Python 启动器）；离线单文件用 `START_WINDOWS.cmd` 或直接双击 HTML。

`START_LAN.cmd` 会在可信私有 Wi‑Fi 监听局域网地址，仅作为本地手机验证工具；用完关闭，不配置公网映射/隧道。本任务禁止修改现有线上站或部署 Cloudflare Pages。

## 4. 画质选择与设备建议

| 档位 | 资源取舍 | 建议 |
| --- | --- | --- |
| 流畅 smooth | 低内部渲染预算、紧凑插孔/导线细部；R2高精225网格/122,328面，切流畅为215网格/91,840面 | 手机或软件栅格先试此档 |
| 高清 high | 全精细几何、本地环境反射、768阴影预算 | Windows硬件默认建议 |
| 极致 ultra | 更高像素预算、1536阴影 | 更强 GPU/更大屏近看；软件栅格可能很慢 |

质量档只为画质/负载折中，**不保证真实设备固定 FPS**；从流畅回高清应恢复高精几何。若设备不支持 WebGL，R2原 QA 的无WebGL回退仅证明电路逻辑/真实UI可用，不产生可见三维或轴旋转。

## 5. 开发构建说明

- 锁文件固定 esbuild `0.25.10`。`npm run build:offline`/`BUILD.py` 只供维护者在隔离工作区重建；不要将重打包字节误称为用户冻结件，发布候选仍以SHA `82538d0a…8c57` 为准。
- 导出静态 GLB 的辅助入口为 `EXPORT_MODEL.html` / `export_model.py` / `qa/mechanical/capture-final-serial.py` 路径；静态资产描述见 [MODEL_ASSETS.md](MODEL_ASSETS.md)。
- 原始 V1.0.1 安装教程仍在 `docs/USAGE.md` 等历史文档；R2 当前范围与本版说明优先。

## 6. 排障

| 现象 | 处理 |
| --- | --- |
| 页面旧版/无画质菜单 | 强制刷新在线页或清理旧缓存；当前Pages已部署R2，公网index与离线SHA已回验；本地则确认打开的是 SHA `82538d0a…` R2离线件 |
| 动画卡或1秒窗不出新帧 | 降为流畅/高清，关闭其他占用GPU的程序；软件SwiftShader的极致失败是已知性能边界 |
| 某微型铭牌在整机远景不清晰 | 用整机/器件/插孔微距聚焦放大；R2仍非照片级，任何角度不保证每字可读 |
| 安卓预览只显示源码或脚本被禁 | 用系统支持WebGL2的浏览器打开已下载HTML或使用维护者批准的本地服务 |
| 修改源码后测试接线 | 先 `npm test`；再按 [QA_TESTING.md](QA_TESTING.md) 离线浏览器专项核验 |

不提供任何真实高压接线指导；发现模型与实体照片/老师端子核验不一致时，以现场教师与已核验设备资料为准。
