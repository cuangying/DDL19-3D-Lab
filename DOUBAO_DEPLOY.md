# 豆包部署提示词与真实能力核验

核验日期：**2026-12-24**。本项目仓库：<https://github.com/cuangying/DDL19-3D-Lab>。GitHub Pages 在线地址：<https://cuangying.github.io/DDL19-3D-Lab/>。

> **先给结论：**截至核验日，公开的[火山引擎 IGA Pages Plugin 文档](https://docs.volcengine.com/docs/station-wide-acceleration/use-iga-pages-plugin?lang=zh)、[IGA Pages MCP 文档](https://docs.volcengine.com/docs/station-wide-acceleration/use-iga-pages-mcp?lang=zh)及 [InfoQ 2026-10-22 产品报道](https://www.infoq.cn/article/w065UmVL9EsVI6IVbBd7)表明：**「豆包工作 + IGA Pages」支持自然语言一键部署到火山引擎 IGA Pages**；它**不是**把站点部署到 GitHub Pages。普通豆包对话页是否显示工作模式、插件与本地电脑能力会随客户端、版本、订阅套餐和企业策略变化；本次未登录你的豆包账号，也没有声称已在豆包中实际部署成功。完全免费、无需额外授权且已实际用于本项目的路径仍是 GitHub Pages。

## 1. 已核验的能力边界

| 路径 | 公开资料可确认的实际能力 | 本项目是否采用/实测 | 关键限制 |
| --- | --- | --- | --- |
| 豆包聊天生成代码/建议 | 可讨论代码、生成部署说明；不能据此推定它已获得 GitHub 写权限或已经上线 | 本次发布由本机 Git/API 实际完成，不用聊天生成结果冒充部署 | 聊天里“已部署”的文字不是线上证据 |
| 豆包工作 + **IGA Pages 插件** | 豆包工作是生产力 Agent，在授权范围内可操作网页/部分电脑界面，通过插件/技能接外部系统；公开报道和火山引擎文档确认 IGA Pages 插件可按自然语言打包上传并返回公网预览链接 | **未在豆包账号试用**；本项目主站已用 GitHub Pages，IGA Pages 只是可选第二托管 | 目标是**火山引擎 IGA Pages**，不是 GitHub Pages；首次需浏览器登录/OAuth 授权；实际插件入口、账户权限、配额与价格以客户端/控制台为准 |
| 豆包工作 + **IGA Pages MCP** | 官方文档列出豆包工作为受支持客户端之一；可查询/修改 Pages 项目、管理环境变量、创建部署、取得预览地址和查看日志；支持从 GitHub 仓库或本地源码 ZIP 建项目（不通过模板） | 未配置/未实测；不需要为免费 GitHub Pages 额外安装 | 需要可登录 IGA Pages、有项目/部署权限的账号与远程 MCP/OAuth；MCP 是扩展接入，不是豆包默认内置 GitHub 写权限 |
| **GitHub Pages** | GitHub 免费静态托管，本项目用 `main` 根目录发布纯静态资源 | **本项目采用**；公开与在线验证状态见 [测试报告](docs/TEST_REPORT.md) | 不依赖豆包运行；推 `main` 自动更新；公网实际可达性还受访问者网络环境影响 |

### 费用与安全约束

- 火山引擎官方《什么是 IGA Pages》写明，**截至 2026-11-16 文档更新时，IGA Pages 公测期间产品自身、DCDN 流量/请求、Functions 调用/CPU 等列项为免费**；这是有时点的公测策略，不应当表述成永久免费或 GitHub Pages 的价格。大模型 Token、其他火山引擎资源及未来正式计费规则以控制台为准。
- 本项目零预算的确定性方案是 GitHub Pages：不购买域名、服务器、套餐或付费 API，不订阅任何豆包付费档来执行部署。若选择试验 IGA Pages，先确认当前控制台明确免费且不要求付费；出现付费、自动续费、超额计费提示就停止，不输入支付信息。
- 不要把 GitHub Personal Access Token、Cookie、OAuth code、火山引擎密钥发到聊天或写进仓库/截图。涉及登录时由账号所有者在浏览器里手动授权。
- 页面上的“部署成功”必须同时具备：平台返回成功状态或部署日志、返回的 HTTPS 地址可打开、页面标题/资源正确、关键交互通过；缺一项就写“未完成/待验证”。

## 2. 可直接粘贴给豆包工作的部署提示词

**适用：** 豆包工作（Doubao Work）的「工作模式」，优先选择「本地电脑」；已启用可用的 IGA Pages 插件（在「插件 · 豆包推荐」中查找 `IGA Pages`，以实际页面显示为准）。这是部署到火山引擎 IGA Pages 的提示词，不是 GitHub Pages。

```text
你是零预算静态站点发布工程师。请先识别你当前的运行模式、操作系统、可用插件/技能和是否能访问互联网；如果不在工作模式、没有 IGA Pages 插件或不能读写本项目，请直接如实说明缺哪项并给我当前界面可见的手动操作入口，不要假装已经部署。

【项目】DDL19-3D-Lab V1.0.1，纯静态 Three.js 电工虚拟实训台。
【公开仓库】https://github.com/cuangying/DDL19-3D-Lab
【发布分支】main，根目录就是站点入口 index.html；已提交单文件离线版 DDL19-Offline.html 和静态模型 DDL19-Lab.glb。
【部署目标】仅用当前明确免费的 IGA Pages 公测额度和豆包工作里已安装的 IGA Pages 插件，把仓库根目录发布成可公开访问的 HTTPS 预览站点。不要购买域名/服务器/套餐，不要开通付费或自动续费资源，不要索要 API Key 或让用户把登录令牌发到聊天里。
【硬性边界】不得修改 3D 模型、几何精度、50 个插孔、虚拟接线或电路逻辑；不得把真实 220V/380V 接线作为用途。若插件要求登录或 OAuth，请暂停并让我在浏览器手动完成，然后继续。若页面提示收费、要求支付、插件不可用或权限不足，立即停止并报告实际提示。

执行步骤：
1. 读取仓库 README、package.json、index.html、tests/browser_release.py，确认是纯静态根目录项目，不需要后端或付费服务。
2. 检查 GitHub 仓库可访问、main 最新提交正常；不要改写历史或强制推送。
3. 在豆包工作当前任务中启用/调用 IGA Pages 插件，按当前插件真实流程从 GitHub 仓库关联本项目；若当前版本只支持上传本地源码 ZIP，则用仓库 main 的 Git 归档或已下载的 Release 完整工程 ZIP，不能上传 node_modules、.git、令牌、环境变量、私钥或个人路径。
4. 静态站点配置：根目录/仓库根，输出目录保持仓库根，不添加后端，不运行不必要的构建；直接保留 .nojekyll 也无害。若平台自动检测失败，记录它的实际日志再按纯静态 HTML 站点修正，不虚构配置选项。
5. 需要我确认登录、实名、条款或权限时，暂停并告诉我当前准确界面与原因；不要自行开通任何付费服务。
6. 部署完成后，把平台实际返回的公网 HTTPS 地址原样发给我，区分“预览地址/生产地址/部署日志”。用你能实际使用的浏览器打开并验证：HTTP 成功、标题含“DDL-19”、页面出现三维实训台、从下拉切换“接触器自锁”无报错。不能只引用构建日志声称成功。
7. 输出简短报告：豆包客户端/模式、是否使用 IGA Pages 插件、来源仓库与 commit、实际部署命令或页面步骤、部署日志中的成功/失败、真实公网地址、你亲自观察到的验证结果、未验证事项（尤其是实体安卓、计费长期性和电气安全）。若中途停止，明确报告第几步失败及页面原文，不生成假地址。

请现在开始；若某项能力在你的环境并不存在，就改走你能实际执行的界面引导，并如实标注不是自动部署。
```

**这条提示词没有被本仓库发布流程代执行。** 如果你在豆包侧实际运行，得到的 IGA Pages 地址是独立于本项目 GitHub Pages 的另一个托管地址，须单独记录和验证；不要把两个地址混写。

## 3. 给豆包工作的 GitHub Pages 更新/核验提示词

**适用：** 本项目的正式在线入口已经使用 GitHub Pages。此提示词用于后续有授权的浏览器/本机终端操作，不要求普通豆包聊天具备 GitHub API 权限。

```text
你是 DDL19-3D-Lab 的发布核对助手。当前公开仓库是 https://github.com/cuangying/DDL19-3D-Lab ，正式在线站点是 https://cuangying.github.io/DDL19-3D-Lab/ 。请优先使用你实际可用的浏览器/本地终端能力完成，不要假装成功。不要购买任何服务，不索取或写入访问令牌；需要 GitHub 登录时停下来让我手动登录。

任务：更新并验证 GitHub Pages（静态 main 根目录）。
1. 先报告你的实际模式、能否操作浏览器/本地终端；不能执行时，只输出当前界面可核对的步骤和待验证项，不声称已操作。
2. 打开或检查仓库，确认默认分支 main，根目录有 index.html、vendor/three.module.js、app.mjs、model.mjs、circuit.mjs、extensions.mjs、.nojekyll；确认没有需要付费的后端、数据库或外部 CDN。
3. 若我明确要求发布更新且你有写权限：先从 main 创建或以 main 最新版本工作，本地完整验证，再正常提交并推送，禁止 force push、禁止把令牌/私钥/个人邮箱或 node_modules 写进仓库。
4. 在 GitHub 仓库 Settings → Pages 检查 Build and deployment：Source 应为 Deploy from a branch，Branch 为 main，目录为 / (root)。如果尚未开启，让我确认后保存或按授权操作；不要反复 POST 已存在的配置。
5. 推送到 main 后，GitHub Pages 应自动重新部署。到仓库 Actions/Pages 或 API 读取实际构建状态；等待它完成，不要仅凭 push 成功判断上线。
6. 用实际浏览器访问 https://cuangying.github.io/DDL19-3D-Lab/ ，确认最终 HTTPS 200、页面不是 404/账号登录页，标题包含 DDL-19；打开开发者工具 Network，确认自身 HTML/CSS/模块及 vendor/three.module.js 全部成功，无 favicon 404、无脚本错误、无外部业务请求。
7. 做关键功能验收：选“电动机点动”，用“选插孔”完成 12 根参考导线并检查 100 分；按住 SB1 电机转动，松开停止。切“接触器自锁”，接 15 根并检查 100 分；按住 SB1 再松开，KM1 和电机应保持；按 SB2 停止后松开仍停止。若可操作触控仿真，验证旋转、双指缩放和自锁。无法执行的项目如实写 NOT TESTED，不代替实体安卓测试。
8. 若要发版，确认 v1.0.1 标签/Release 与 main 验证一致，检查 Release 附件 DDL19-Offline.html、完整工程 ZIP、校验和；不存在的地址不要编造。
9. 返回表格：仓库真实地址、Pages 真实 URL、最后成功 commit、Pages/部署状态、HTTP 状态、每项检查 PASS/FAIL/NOT TESTED、时间与截图/日志证据、未解决问题。不要虚构一键部署功能。
```

## 4. 不依赖豆包的自动部署步骤（本项目实际路径）

1. 由维护者在确认 MIT 与公开发布后，将验证过的候选提交到 `main`，创建公开仓库 `cuangying/DDL19-3D-Lab`。
2. 在 GitHub Pages 选择 `Deploy from a branch → main → / (root)`；公开仓库的静态 Pages 不收费。这是平台自动部署，不是豆包代操作。
3. 以后更新只需提交到 `main` 并 `git push origin main`，Pages 自动重建；或经授权使用 `gh api`/REST 重新触发部署并读取状态。
4. 每次上线后运行本仓库的独立浏览器回归（会生成 JSON 证据）：

```powershell
python tests/browser_release.py `
  --browser "C:\Program Files\Google\Chrome\Application\chrome.exe" `
  --url "https://cuangying.github.io/DDL19-3D-Lab/" `
  --out qa-public
```

5. 更新 `docs/TEST_REPORT.md` 的真实运行结果；如果 Pages 仍排队、404 或浏览器失败，保留 FAIL/未完成，不把计划写成已通过。豆包插件部署如另行成功，应单独列 IGA Pages 地址与当时计费状态，不能替换或混淆本项目 GitHub Pages 地址。

## 5. 官方与公开资料索引

- [豆包工作介绍｜豆包帮助中心](https://www.doubao.com/work/docs/zh-cn)：工作模式、在授权范围内操作网页/部分电脑界面、插件/技能、结果受权限与任务复杂度影响；文档提醒能力随客户端、版本、订阅套餐和管理员设置不同。
- [IGA Pages Plugin｜火山引擎文档](https://docs.volcengine.com/docs/station-wide-acceleration/use-iga-pages-plugin?lang=zh)、[IGA Pages Skill](https://docs.volcengine.com/docs/station-wide-acceleration/iga-pages-skill?lang=zh)、[IGA Pages MCP](https://docs.volcengine.com/docs/station-wide-acceleration/use-iga-pages-mcp?lang=zh)：官方扩展接入与自然语言部署/管理能力。
- [什么是 IGA Pages｜火山引擎文档](https://docs.volcengine.com/docs/station-wide-acceleration/what-is-iga-pages?lang=zh)：静态/全栈托管、GitHub 仓库或上传源码、公测计费说明（页面标注更新于 2026-11-16）。
- [豆包工作上线 IGA Pages 插件｜InfoQ](https://www.infoq.cn/article/w065UmVL9EsVI6IVbBd7)（2026-10-22）：公开报道称该插件为豆包工作内置推荐插件，登录 OAuth 后可用一句“帮我部署上线”打包上传到火山引擎并返回预览链接；这是媒体对产品的描述，不等同于本次账号实测或 GitHub Pages 能力证明。

公开资料会变化；实际使用时以你当前客户端/控制台的页面、权限、价格为准。本文件不宣称普通豆包聊天可以无条件一键部署 GitHub Pages。
