# V2.0.1 安装、离线运行与排障

## 终端用户：单文件离线 HTML

1. 直接打开 [GitHub Pages 在线地址](https://cuangying.github.io/DDL19-3D-Lab/)，或打开 [v2.0.1 正式 Release](https://github.com/cuangying/DDL19-3D-Lab/releases/tag/v2.0.1) 下载官方离线附件（同名文件为仓库根目录的 `DDL19-Offline.html`）。
2. 在 Windows PowerShell 核对 SHA-256：

   ```powershell
   Get-FileHash -Algorithm SHA256 .\DDL19-Offline.html
   ```

   官方 V2.0.1 成品必须是 **838,558 B**，SHA-256：

   ```text
   77b56fca503a0015c8ab29f7f836269dbea97e532623303e3276c0eeb635c8dd
   ```

3. 双击用当前 Chrome、Edge 或 Android 的系统默认浏览器/Chrome 打开。HTML 内已打包 Three.js、应用、响应式模块与程序化模型，无需联网、Node、Python、模型 ZIP 或源码 ZIP。
4. 验收版本标识应为页眉 **DDL-19 V2.0.1 正式版**；页面默认高清档，应能显示 50 个虚拟端子、三档画质、七道练习与「使用说明 → 视口诊断」。
5. 移动设备可先选“流畅”档减少渲染压力；三档画质仍保留原 R2 几何和材质预算，不保证所有设备固定帧率。

> 仅用于虚拟教学和实操复习。未经专业教师现场核验，不得作为真实 220V/380V 接线依据。

## Release 附件怎样选

- **只需要运行：** 官方离线 HTML 或独立诊断 HTML。两者均为自包含单文件；独立诊断用于手机浏览器异常取证，不是主实训页。
- **需要源码/重新构建：** 官方源码归档；在联网环境下 `npm ci`、`npm test`、`npm run build:offline`。模型已随源码包含，原 `DDL19-R2-Model-Unchanged.zip` 作为“R2 模型未改”的独立来源证据保留。
- **审计与复现：** dot 原始 QA 证据 ZIP、官方 QA 证据 ZIP/说明、最终发布报告、真机验收记录、远程回验与校验清单。原 dot 文件 SHA 见原始清单；正式成品的新 SHA 见 `releases/V2.0.1/SHA256SUMS.txt` 与 Release 说明，不能混用两套值。

## Windows 本地源码运行

需要带 WebGL2 的新版浏览器；开发/构建使用 Node 22 与 Python 3。

```powershell
Set-Location .\DDL19-3D-Lab
npm ci
npm test
npm run build:offline
```

构建脚本使用锁定 esbuild，输出 `DDL19-Offline.html` 并固定 LF；官方成品两次本地重建 SHA-256 一致。若只运行，不必执行上述命令，直接打开离线 HTML。

## 本地 HTTP 源入口（开发/QA）

```powershell
python -m http.server 8190 --bind 127.0.0.1
```

打开 `http://127.0.0.1:8190/index.html`。源入口真实请求 `style.css?v=2.0.1` 与 `app.mjs?v=2.0.1`；不要只缓存旧入口。离线单文件没有外部 HTTP(S) 请求。

## 手机验收与排障

- **当前线上已正式提供 V2.0.1：** [GitHub Pages 地址](https://cuangying.github.io/DDL19-3D-Lab/) 已从正式合并提交构建上线；公网入口与官方离线 HTML SHA-256 均为 V2.0.1，页眉为正式版标识。若看到旧版/双列，先按下一项清理旧缓存并检查版本查询。
- **系统文件预览器禁脚本：** 选择系统浏览器/Chrome 打开本地 HTML；文件管理器内置预览不能运行脚本时改用可信私有局域网（`START_LAN.cmd` 仅作局域网测试，关闭后不要端口转发到公网），或直接使用已上线的 Pages 地址。
- **页面仍是旧版/样式错乱：** 核对 SHA-256 与页眉正式版标识；在源入口/线上刷新站点缓存，必要时用带版本查询的 `http://127.0.0.1:8190/index.html?v=2.0.1`；不要清空全部浏览器数据。手机若仍看到宽双列，确认不是开启了“电脑版网页”，并尝试「帮助 → 手机布局兼容 → 强制手机单列」或 `?layout=phone`。
- **文字过小或缩放：** 本版不禁止浏览器无障碍放大；自动化已覆盖画布外网页双指缩放与画布内三维双指缩放。将网页缩放误当模型缩放时，用帮助内“视口诊断”区分 `visualViewport.scale`、布局宽度、容器尺寸与相机状态。
- **仍有布局异常：** 在 Chrome 与系统默认浏览器分别截图并打开独立诊断页或「帮助 → 视口诊断」，刷新/复制数据。记录页眉版本、布局模式、scale、屏幕/可视/布局宽度、容器和是否触控；这些信息只在本机，不上传。
- **全屏：** 使用页面工具条的全屏按钮或浏览器标准 Fullscreen API；应用专注视图是不同状态。自动化验证了 API 生命周期与退出后布局恢复，用户已确认红米手机 Chrome/系统默认浏览器真机验收项全部通过（见 [REAL_DEVICE_ACCEPTANCE.md](REAL_DEVICE_ACCEPTANCE.md)）。
- **旧内核：** 老 Android WebView 可能缺少原 Three.js 所需 WebGL2/ES2020 等能力，应更新系统浏览器；CSS `zoom` 不支持时仍可单列全宽显示，但不承诺自动字号密度恢复。不能用 UA 仿真替代厂商内置浏览器实测。

## 版本校验与回滚

V2.0.1 已正式发布；若未来发现必须撤回，按 [ROLLBACK.md](ROLLBACK.md) 用普通 revert 恢复 R2，并保留历史标签、Release、提交与资产。离线回滚只需打开此前验证过的 R2 离线 HTML（SHA-256 `82538d0a23f642c3e09eb42adf3a4634c03a8bbf3c10cdef59dc0a2ed4a88c57`），无需格式转换或数据迁移。
