# 第三方组件与素材声明

核查日期：2026-12-24。以下只列本仓库随附或为构建/测试所需的第三方组件；项目自有代码与程序化模型的授权以根目录 `LICENSE` 为准。

| 组件 | 版本/范围 | 用途 | 许可证与保留位置 | 核查结果 |
| --- | --- | --- | --- | --- |
| Three.js | r180 (0.180.0) | 运行时三维渲染、轨道控制、GLB 导出 | MIT；[vendor/LICENSE](vendor/LICENSE)、源文件头部版权标识 | `three.core.js`、`three.module.js`、`OrbitControls.js`、`GLTFExporter.js` 四个文件与 npm `three@0.180.0` 官方包逐字节一致 |
| esbuild | 0.25.10 | 仅开发构建单文件离线 HTML | MIT；npm 包及其 `@esbuild/win32-x64` 可选平台包，版本锁定在 `package-lock.json` | 不进入运行时；MIT 许可允许免费使用与再分发 |
| Python 标准库 | 宿主 Python 3.12 | `BUILD.py`、导出辅助脚本、静态文件服务 | PSF License | 不随项目复制解释器 |
| Playwright | 开发机 1.64.0 | 仅 `tests/browser_release.py` 可选浏览器回归 | Apache-2.0 | 不随运行时或发布包分发依赖包，需开发者自行安装 |

## 素材来源

- 三维模型由 `model.mjs` 的参数化几何与 Canvas 文字/贴图绘制生成，发布包不包含原始上传照片、手机界面或教材扫描页。既有开发记录说明外观依据用户提供的可见照片与课堂图；公开前须由项目发布者确认对该来源与程序化成果具有按 MIT 发布的权利。
- `DDL19-Lab.glb` 由该程序化模型经 Three.js GLTFExporter 导出的静态快照；9 张嵌入 PNG 均为程序绘制纹理，不是外部图片库素材。
- 界面采用系统字体回退，没有下载或分发第三方字体文件；图标为项目内联 SVG 路径。
- DDL-19、DDL-19A、THETDY-6C、WDJ26 等名称用于描述教学对象，不主张对其享有商标权，也不暗示任何权利人的认可。开源许可证不授予商标、专利或真实设备操作许可。

## 运行期网络与隐私

源码仅使用浏览器标准 WebGL2、Canvas、Pointer Events、Dialog 和 `localStorage`。无远程 API、第三方统计、广告、外部字体、CDN 或云端保存。离线单文件包含 Three.js 的现有代码（其中带通用加载器方法），应用没有调用远程加载器，本次离线浏览器上下文中未观察到外部请求。
