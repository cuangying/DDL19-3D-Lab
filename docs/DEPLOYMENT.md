# GitHub Pages 免费部署与更新

## 已采用的方案

- 仓库：<https://github.com/cuangying/DDL19-3D-Lab>（公开，`main` 分支）
- 站点：<https://cuangying.github.io/DDL19-3D-Lab/>
- GitHub Pages 配置：**Deploy from a branch → `main` → `/ (root)`**。这是 GitHub 免费账户可用的静态托管方式，不需要购买服务器、域名、数据库或 API；`.nojekyll` 保留原始静态文件，`index.html`、模块、样式、本地 Three.js 放在根/相对路径。

这是纯静态站点，无需 Pages 构建命令或 `dist` 目录；不需要把 `node_modules` 上传到仓库。根目录 `DDL19-Offline.html` 是另附的离线单文件，不是 Pages 入口。

## 自动重新部署

1. 在本地修改源码后运行 `npm ci`、`npm test`、`npm run build:offline`；将需要的变更提交到 `main`。
2. 运行 `git push origin main`。
3. GitHub Pages 会自动从最新 `main` 根目录生成站点；无需再次手工上传。通常几十秒到数分钟，以 GitHub 的 Pages 构建状态为准。
4. 用 `https://cuangying.github.io/DDL19-3D-Lab/` 验证 HTML 状态、相对资源、WebGL 场景与关键交互；不要只凭 push 成功判定部署成功。
5. 若发布新版本附件，先更新版本说明和标签，再把源码归档、离线 HTML、校验和上传到对应 GitHub Release；Release 资产不会自动替代 Pages 当前 `main` 内容。

## GitHub 网页设置（或授权后由维护者执行）

1. 打开仓库 **Settings → Pages**。
2. **Build and deployment → Source** 选择 **Deploy from a branch**。
3. **Branch** 选择 `main`，目录 `/ (root)`，点 **Save**。
4. 在仓库 **Actions** 或 Pages 设置页查看 `pages build and deployment` 运行结果；公开仓库且账号状态正常时，GitHub Pages 可免费启用。
5. 在 **Releases → v1.0.1** 上传发布资产；不要把个人访问令牌、邮箱、系统路径或真实账号凭据放到仓库/Release。

## 可选 API 自动配置

已在本机通过 Git 凭据管理器授权；令牌只在进程内使用，未写入仓库或日志。创建公开仓库、推送、配置 Pages、创建 Release 等正式写操作以用户明确确认为前提。脚本/命令中的仓库名与用户名为：

```powershell
$Owner = "cuangying"
$Repo = "DDL19-3D-Lab"
$Site = "https://$Owner.github.io/$Repo/"
```

若已有 `gh` 登录且具有该仓库管理权限，可在确认公开后设置 Pages（若已通过 API 设置则无需重复）：

```powershell
gh api --method POST "repos/$Owner/$Repo/pages" -f "source[branch]=main" -f "source[path]=/"
gh api "repos/$Owner/$Repo/pages"
Invoke-WebRequest -Uri $Site -Method Head
```

若 Pages 已存在，API 可能返回 409，应先 `GET repos/.../pages` 查看配置，不要盲目重复创建。使用 GitHub 网页设置无需 `gh`。

## 本地模拟 Pages 子路径

从仓库父目录启动静态服务器，访问 `http://127.0.0.1:8190/DDL19-3D-Lab/`，即可同样验证 `/DDL19-3D-Lab/` 子路径下所有相对模块、样式和 `vendor/` 是否加载正确。测试脚本不带 `--url` 时自动以这种方式启动随机本地端口，不会启动额外常驻服务。

## 验证与回滚

- 回归：`python tests/browser_release.py --browser "<Chrome或Edge路径>" --url "https://cuangying.github.io/DDL19-3D-Lab/" --out qa-public`（浏览器依赖由测试者自备）。
- 必须区分 GitHub API 返回、Pages 构建状态、HTTP 响应和浏览器交互四层证据；只有实际拿到 200 且功能、相对资源与截图均成功时，才能写「公网部署验证通过」。
- 如果新提交导致 Pages 异常，可在 GitHub 仓库恢复到上一个已验证提交并推送，或临时在 Pages 设置切换部署分支；回滚后重新做公网验证。本项目发布前保留原始压缩包/解压源作为独立回滚基底，候选仓库单独构建。
