# 向唯科技 · 企业软件与 AI 应用案例中心

[![湖南向唯科技有限公司 · 进入演示中心](banner.svg)](https://isbenny.github.io/xiangwei-showcase/)

**[打开演示中心](https://isbenny.github.io/xiangwei-showcase/)　 ·　 [向唯课堂](https://isbenny.github.io/xiangwei-showcase/#education)　 ·　 [演示与需求确认单](MEETING.md)　 ·　 [单文件离线版](https://github.com/isbenny/xiangwei-showcase/releases/latest/download/xiangwei-demo.html)**

17 个可演示场景，包含本站的 10 个交互演示和 7 个已有公开作品入口。全部示例均为虚构数据，场景数量不代表客户或交付项目数量。9 年为开发者软件外包从业经验。

## 向唯课堂 · 一节课的三种用法

| 谁在用 | 现场操作 |
| --- | --- |
| 学员 | 在[示范微课](https://isbenny.github.io/xiangwei-showcase/?v=1.2#learn/0)问「为什么不是 20%」，跳到 00:15 回看。做一道练习，再到[学习记录](https://isbenny.github.io/xiangwei-showcase/?v=1.2#growth/0)看具体建议和已存笔记。 |
| 老师 | 在[直播教室](https://isbenny.github.io/xiangwei-showcase/?v=1.2#live/0)翻页、提问并结束。系统从讲义、提问匹配和测验中整理重点。[审阅总结](https://isbenny.github.io/xiangwei-showcase/?v=1.2#notes/0/teacher)，在本浏览器发放给[学员](https://isbenny.github.io/xiangwei-showcase/?v=1.2#notes/0)。学员可自行整理、保存或下载。 |
| 课程运营 | 在[课堂创作室](https://isbenny.github.io/xiangwei-showcase/?v=1.2#clips/0)按关键词选示范片段，或选本机录制，按事件定位。导出竖屏短片、知识卡，或在[小红书图文工坊](https://isbenny.github.io/xiangwei-showcase/?v=1.2#clips/0/xhs)选择 11 种模板之一，生成 6 张 1080 × 1440 PNG 和一份配文。 |

可直接使用内置示范课。无需先开课，也无需配置模型密钥。推荐桌面版 Chrome，生成短片时保持窗口可见。[体验包和导出样例](https://github.com/isbenny/xiangwei-showcase/releases/tag/v1.2.0)

## 哪个问题最接近你的业务？

| 现场想验证的事 | 打开演示 |
| --- | --- |
| 缺席直播后，能否看回放、交作业、按反馈重交？ | [公开课](https://isbenny.github.io/xiangwei-showcase/#live/0) · [会员课](https://isbenny.github.io/xiangwei-showcase/#live/1) · [录播与作业](https://isbenny.github.io/xiangwei-showcase/#learn/0) · [教师批改](https://isbenny.github.io/xiangwei-showcase/#review) · [学员管理](https://isbenny.github.io/xiangwei-showcase/#people) |
| 课程顾问怎样接住一条有多个问题的咨询？ | [招生咨询助手](https://isbenny.github.io/xiangwei-showcase/#agent) · [招生 CRM](https://isbenny.github.io/xiangwei-showcase/#enroll) · [班级与课时](https://isbenny.github.io/xiangwei-showcase/#school) |
| 总库存充足，为什么还有商品要补？ | [分仓补货](https://isbenny.github.io/xiangwei-showcase/#stock) · [售后工单](https://isbenny.github.io/xiangwei-showcase/#repair) |
| 怎么发现交付延期和未收尾款？ | [交付里程碑](https://isbenny.github.io/xiangwei-showcase/#schedule) · [应收管理](https://isbenny.github.io/xiangwei-showcase/#finance) |
| 哪个单品的退款率异常，哪些投放计划回报偏低？ | [退款分析](https://isbenny.github.io/xiangwei-showcase/#retail) · [投放分析](https://isbenny.github.io/xiangwei-showcase/#ads) |
| 如何搭工作台、核对字段、测算算力成本？ | [AI 作品索引](https://isbenny.github.io/xiangwei-showcase/#agents) · [PoC Studio](https://isbenny.github.io/ai-poc-studio/) |

## 演示边界

- 在同一个浏览器中开两个窗口同步课件、批注、互动与测试画面，也可单页切换角色。只提供一个共享学员席位。未接入跨设备音视频、真实会员鉴权、支付或云录制。
- 可录制最多 5 分钟无声课件，浏览器支持时用 IndexedDB 保存。另附 3 段原创示范微课。学员、作业和反馈存在当前浏览器。课堂过程日志可导出，离开课堂前请先保存。业务台账只在本页暂存。
- 随课答疑基于三门课九个知识点的本地字符 n-gram 检索，低置信度问题不作答。课后总结对翻页、提问和答题事件加权，提取讲义内容。不会转写人声，也不读取任意外部视频。学习建议根据答题、作业与批改状态变化。每人每课留存最近 100 条活动，同一段回看不重复计入覆盖。
- 每课保留最新草稿与最近发放版，同一浏览器可以切换角色。课堂剪辑支持 0.5–30 秒的无声片段，依浏览器导出 MP4 或 WebM。套图使用示范讲义和微课画面，不导入个人笔记、原始讨论或学员成绩。二维码默认指向免费公开课，套图可关闭。分享前须核对权限与文案，系统不自动发帖。
- 关键词检查、练习判定和指标计算在本地运行。AI 助教、陪练与招生助手提供任务指令，需人工检查并自行提交。未连接模型时仍能演示全部规则与人工批改。请勿输入真实学员或客户资料。
- 离线文件通过浏览器打开，使用单页角色切换。7 个公开作品和外部客户端需联网或另行安装。浏览器对本地文件的存储和录制支持有差异。

## 本地开发

已提交打包好的 BoardUI 前端资源，直接运行静态服务即可预览。用 Node.js 20+ 运行测试和打包，Python 3 可启动静态服务。

```sh
npm test
node build.mjs
python3 -m http.server 8080 --bind 127.0.0.1
```

打开 http://127.0.0.1:8080/ 。离线文件写到仓库根目录的 `xiangwei-demo.html`。如需重制微课，用 Pillow、FFmpeg 和可用的中文字体运行 `lessons.py`，通过 `XW_FONT` 指定字体路径。

- `studio.js` 与 `studio.css` 负责案例目录和独立字符画布，支持减少动态效果。主视觉为本项目生成的匿名人物艺术图，未使用客户照片。动效研究参考 [Motion Prompt](https://showheyohtaki.github.io/motion-prompt/) 的胶片颗粒与字符变换分类。
- `classroom.js`、`school.js` 和 `stream.js` 负责课堂事件、录播、学习记录和教师复核。
- `mentor.js`、`journey.js` 和 `recap.js` 负责随课检索、复习建议和课后笔记。`creation.js` 在本地重绘选段。`social.js`、`layouts.js` 和 `pack.js` 负责六页图文、模板和压缩包。
- `operations.js` 提供业务操作视图，`business.js` 计算逐行异常和汇总数。用 `business.test.js` 复现计算边界。

## BoardUI 工作区

使用 [BoardUI 官方 MIT 仓库](https://github.com/BoardUI/boardui/tree/8190cb4318307e7c3ed193e2a6bc6c18fcc73517) 的仪表盘组件。侧栏和指标卡按业务裁剪，计数器、状态点、标签、主题与排版来自免费源码。React 与 Tailwind CSS 在本地构建，静态站和单文件版共用同一份组件。第三方授权见 [NOTICE.txt](NOTICE.txt)。

按 ⌘ K 或 Ctrl K 搜索案例或直达批改、回放和学员名册。教育工作区只显示教学与招生，经营工作区只显示企业和电商业务。小屏请点击左上角菜单。若需修改 UI 源码，先执行 `npm ci`，再运行 `npm run ui` 构建 `board.js`，最后运行 `npm test` 和 `npm run offline`。
