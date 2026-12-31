# R2 线上字节核对与原版断点复现
## 结论
用户提供的同机截图，一张显示工作单在 3D 下方，另一张在 3D 右侧并被可见区域裁切，两张都是极致档。现有证据能验证**项目端触发条件**，不能确认红米浏览器具体为何获得宽布局视口。
## 线上基线
核对时间 UTC：2026-12-31T02:32:48.663292+00:00。只读访问 [GitHub Pages](https://cuangying.github.io/DDL19-3D-Lab/) 与 [GitHub 固定提交](https://github.com/cuangying/DDL19-3D-Lab/commit/b393451fe1ad7ae80914fcf8fd1679a838e5f3aa)，没有推送、部署或覆盖 R2。

比较 R2 文件、Pages GET 解压后的响应体、固定提交 raw 响应体的完整 SHA-256；15/15 三方字节一致，不以文件名/页面标题/ETag 代替比对。仅针对以下文件，不等于核验发布包内所有历史文档。

| 文件 | 字节 | SHA-256 前 16 位 | Pages / GitHub |
|---|---:|---|---|
| `index.html` | 6790 | `0d9fe1c7dd3ce74a` | 一致 / 一致 |
| `style.css` | 15414 | `fb20682380fd3a97` | 一致 / 一致 |
| `extensions.css` | 2211 | `bdf2dfb78cb5b727` | 一致 / 一致 |
| `app.mjs` | 34459 | `db522b23bf1e78f4` | 一致 / 一致 |
| `extensions.mjs` | 11706 | `b768f9902866606f` | 一致 / 一致 |
| `model.mjs` | 37582 | `7db4399cd666c33d` | 一致 / 一致 |
| `circuit.mjs` | 13076 | `448c701548f0d8c7` | 一致 / 一致 |
| `vendor/three.module.js` | 603113 | `c8211c69345d2e99` | 一致 / 一致 |
| `vendor/three.core.js` | 1403455 | `eb077d2417f61d3e` | 一致 / 一致 |
| `vendor/OrbitControls.js` | 38703 | `b97879c748170baa` | 一致 / 一致 |
| `DDL19-Offline.html` | 826973 | `82538d0a23f642c3` | 一致 / 一致 |
| `DDL19-Lab.glb` | 5877384 | `f4859fbea894a7b4` | 一致 / 一致 |
| `circuit.test.mjs` | 10183 | `ff9a2e4aec775c4a` | 一致 / 一致 |
| `extension.test.mjs` | 1827 | `a591e13eba763ea5` | 一致 / 一致 |
| `qa/geometry-lock-R2.mjs` | 40750 | `b86eecc12f8475cf` | 一致 / 一致 |

完整哈希、URL、Content-Type、ETag、HTTP 状态和缓存头见 `public-r2-hashes.json`。本次响应 Cache-Control 为 `max-age=600`，不能据此认定用户手机当时读取的缓存字节。可以排除本次线上页面或关键资源与冻结版本不一致，不排除历史混合缓存。

## 项目端原因
* `index.html` 已有且仅有 `width=device-width,initial-scale=1,viewport-fit=cover`；未限制 maximum-scale，也没有 user-scalable=no。
* `style.css` 默认两列 Grid；窄屏单列规则是 `(max-width:700px) and (orientation:portrait),(max-width:570px)`，其宽度针对 **CSS 布局视口**。即便是竖屏触控手机，若布局宽度为 980，也会走桌面两列；工作单不在下方。并不是没有写 Grid 的 `minmax(0,1fr)`。卡片上的 overflow:hidden 可让已超出卡片的控件不可见。
* R2 没有根据 UA 选择工作单布局。R2 的 `sizeRenderer` 和 `fit` 用 `#viewport.clientWidth/clientHeight`，`fit` 更新相机 aspect 和投影；`ResizeObserver` 监听这个容器。错误的两列布局首先改变的是容器比例，不能把截图中的模型缩小归因于端子、光照、模型质量改变或漏设 camera.aspect。单独的 46 项逻辑测试不能证明布局正确。
* 手机 UA、PC 模式开关、文本模式、浏览器缩放、缓存版本以及内置浏览器内核在用户截图中均无日志。不要写成小米浏览器“默认强制桌面 UA”，也不要为小米 UA 写特例。
## 可重复的浏览器实测
在实际 Linux Chromium 138.0.7204.0 + SwiftShader 运行冻结离线 HTML (file://，断网)。相同触控、相同 Android 模拟 UA、screen 393×850、DPR 1、极致档，均等待 WebGL 出帧后读取 DOM 几何和 MediaQuery，记录截图。

| 配置 | 布局宽 | 可见宽 / 比例 | 工作区 | 3D 容器（CSS px） | 工作单左边界 |
|---|---:|---|---|---|---:|
| portrait-393 | 393 | 393.0 / 1 | flex | 375.0 × 323.0 | 8.0 |
| wide-980 | 980 | 980.0 / 1 | grid | 556.5 × 655.0 | 609.7 |
| wide-980-zoomed | 980 | 393.0 / 2.49 | grid | 556.5 × 655.0 | 609.7 |
| portrait-393-zoomed | 393 | 245.6 / 1.6 | flex | 375.0 × 323.0 | 8.0 |

* 不需要更换 UA 或改动 R2 文件即可重现单列→双列。在宽布局叠加缩放的控制实验中，可视宽为 393，工作单从 x=609.7 开始，检查接线按钮从 x=628.7 开始。它们在默认可视区右边。**此例 scrollWidth=clientWidth=980**，并非 DOM 内容横向撑出 980；只检查这两个数字会漏掉该类裁切。
* 对 393 布局单独执行无障碍放大至 1.6×，工作区仍为单列。放大导致可视区域缩小是正常行为，不应通过强改 scale 或禁用 pinch 修复。
* 缩放实验是 CDP 设置的诊断对照，而非推定用户使用了 2.4936× 缩放。wide-980 的完整窗口仅为重建触发条件，不能把它标作小米实机截图。
* 方法：用 Playwright Chromium 建立 is_mobile=true、has_touch=true 的浏览器上下文，保持 screen 393×850；viewport 分别 393×850 和 980×1650，然后用 CDP Emulation.setPageScaleFactor 进行文内两组缩放。加载不变的 R2 单文件并选“极致”，读取 .workspace、.stage、#viewport、#check、工作单矩形。详尽记录见 `r2-baseline-profiles.json`。真实运行截图（非模型生成）在 `../evidence/r2-public-audit-portrait-393.png`、`r2-public-audit-wide-980.png`、`r2-public-audit-wide-980-zoomed.png`。
## 待真机确认
红米系统浏览器、Chrome 两者在初始缩放/相同设置下分别记录 innerWidth、documentElement.clientWidth/scrollWidth、visualViewport.width/scale、screen 宽高、DPR、pointer/hover/maxTouchPoints、桌面网站开关、浏览器版本和文件版本；再比较横竖屏和退出全屏后的读数。本报告的新浏览器复现不是小米、微信、QQ、抖音、Android WebView 或 Windows 的真机测试。以上环境在本报告中均为 **NOT TESTED**。
