#!/usr/bin/env python3
from pathlib import Path
import json,hashlib
R=Path(__file__).resolve().parents[2];D=R/'evidence/interactions'
def read(f):return json.loads((D/f).read_text())
before=read('r2-layouts.json');after=read('candidate-layouts.json');b={r['id']:r for r in before['profiles']}
t=['# 移动端独立浏览器操作回归','',f"R2 离线 SHA-256：`{before['sha256']}`  ",f"候选离线 SHA-256：`{after['sha256']}`  ",f"内核：Linux Headless Chromium {after['browserVersion']}。实际 UI 操作、真实页面截图；Android 各浏览器、Android WebView、实体 Windows 不作为此份测试的对象。",'','## 视口与布局矩阵','','列数以三维卡片和工作单的实际 DOM 边界判定，不凭页面文案或 CSS 类名。横溢为根节点 scrollWidth − clientWidth，单位 CSS px。工具裁切检查实际操作条中可见按钮相对工作区卡片左右边界。','', '|配置|布局输入宽 × 高|模拟屏幕|DPR|R2 / 候选列数|候选工作单左 / 宽|候选根溢出 / 裁切按钮|结果|','|---|---|---|---|---|---|---|---|']
for r in after['profiles']:
 o=r.get('observation',{});i=r['metricsIn'];old=b.get(r['id'],{}).get('observation',{});w=o.get('rects',{}).get('.worksheet',{})
 t.append(f"|{r['id']}|{i[0]}×{i[1]}|{i[2]}×{i[3]}|{r['rasterDPR']}|{1 if old.get('stack') else 2} / {1 if o.get('stack') else 2}|{w.get('x',0):.0f} / {w.get('w',0):.0f}|{o.get('overflow','?')} / {', '.join(o.get('clipped',[])) or '无'}|{r['result']}|")
t+=['','说明：保留 viewport meta，仅以 CDP 设置独立的布局宽与屏幕宽；wide 组是可复现的致因条件，不等于读取到了红米默认浏览器的设置。默认浏览器、QQ、微信、抖音 WebView 可能另有内核和缩放策略；UA 替换不是实体 App 测试。','', '## 真实事件回归','','除课程与视角下拉选项的标准选取外，以 CDP 触摸、真实鼠标或键盘事件执行。接线、按钮、线圈保持、撤销等未调用模型修改入口。纯布局矩阵关闭 WebGL；真三维/触控与截图使用软件 WebGL。','']
titles={'native touch rotate/pinch/two-finger pan':'一指旋转、双指缩放、双指同向平移','app focus expand, landscape reflow, exit, portrait restore':'进入专注视图、旋转横屏、退出、恢复竖屏','outside canvas: browser accessibility pinch zoom':'画布外双指放大网页（无障碍缩放）','all three quality tiers through keyboard-bound native select':'通过原生下拉框的键盘事件切换三档画质','3D tap two endpoints to add wire, undo via tap':'触摸两个三维端子接线，再触摸撤销','jog from empty circuit via real touch; hold and release':'点动：从空白真实触屏接线，按住运行、松开停止','self-lock from empty circuit via real touch; start/release/stop':'自锁：从空白真实触屏接线，启动、松手保持、停止','offline operation without external requests or uncaught page errors':'离线运行：无外部网络请求及未捕获的页面异常'}
cn={'delta':'三角形连接','jog':'点动','hold':'自锁','reverse':'换相反转','contactorInterlock':'接触器互锁','buttonInterlock':'按钮互锁','doubleInterlock':'双重互锁'}
for fn,title in [('candidate-touch.json','实际三维 / 触控'),('candidate-courses.json','七课题完整接线（无 WebGL 的 UI 降级路线）')]:
 f=D/fn
 if not f.exists():t.append(f'- {title}：NOT TESTED');continue
 z=read(fn);assert z['sha256']==after['sha256'],fn
 t.append('### '+title);t.append('')
 for r in z['cases']:
  e=r.get('evidence',{}); detail=''
  if isinstance(e,dict):
   if 'wireChecks' in e:detail=f"；{e['wireChecks']['wires']} 根，{e['wireChecks']['score']} 分；各动作均对照18个触点"
   if 'wiring' in e:detail=f"；{e['wiring']['wires']} 根，{e['wiring']['score']} 分"
   if 'total' in e and 'passed' in e:detail=f"；{e['passed']}/{e['total']}"
   if 'appExpanded' in e:detail='；应用专注与浏览器原生全屏状态分别见 JSON（不可混同）。'
  label=titles.get(r['name'],r['name'])
  if 'via UI and all 18' in label:label=cn.get(label.split()[0],label.split()[0])+'：从空白经界面连线并逐状态核对 18 个触点（无 WebGL）'
  t.append(f"- {r['result']} · {label}{detail}"+(f"：{r.get('error','').splitlines()[-1][:200]}" if r['result']=='FAIL' else ''))
 t.append('')
z=read('candidate-accessibility-zoom.json')
assert z['baselineInputSHA256']==after['sha256']
t+=['### 宽布局与网页无障碍缩放（两个独立场景）','']
for rr in z['cases']:
 aa=rr.get('before',{});zz=rr.get('zoomed',{});act=rr.get('actualUIWire',{});succ=act.get('countAfterUndo')==0
 t.append(f"- {rr['result']} · {rr['mode']}：初始页面倍率 {aa['visual'][2]:.3f} → 用户双指操作后 {zz['visual'][2]:.3f}；内容宽 {aa['bodyWidth']:.1f} → {zz['bodyWidth']:.1f}。恢复初始页面倍率后用触摸打开“选插孔”→选择两端→撤销：{'通过' if succ else '未通过 / 未测'}。")
t+=['','这里被测的是浏览器网页缩放，不是摄像机缩放；测试夹具仅在 desktop-fit 环境移除了 viewport 元素，模拟忽略该元素的浏览器。最终交付并未移除 viewport。','', '50 个几何端子拾取的正式证据由独立 Geometry Lock 回归覆盖，不重复计入本报告。','']
t+=['## 同视口截图' ,'', '同一个软件浏览器、同一离线入口模式、相同 CDP 被测参数、相同初始相机，不重新生成图像。`r2-phone.png / candidate-phone.png` 是 393×873 正常手机；`r2-wide-portrait.png / candidate-wide-portrait.png` 是 980×1760 布局截图（上报的物理屏幕 393×873）。宽图右边留白不能冒充实体手机实拍。每对原始 PNG 可直接逐像素对照。','', '手机系统默认浏览器、Chrome Android、系统 WebView、各内置 App 均待有对应设备/内核后复核；此档 Linux Chromium 不用于声明这些软件已通过。']
(D/'QA-移动交互回归.md').write_text('\n'.join(t)+'\n')
