# 向唯课堂｜客户演示与需求确认单

湖南向唯科技有限公司　·　[三端总览](https://isbenny.github.io/xiangwei-showcase/classroom.html?v=1.8#education)　·　[系统架构](https://isbenny.github.io/xiangwei-showcase/classroom.html?v=1.8#architecture)　·　[平台框架](https://isbenny.github.io/xiangwei-showcase/classroom.html?v=1.8#platform)

**开场**　你们最常开哪一种课？我们用同一种班型，先看学生能不能跟上、断了怎样接着学，再看运营如何把这节课做成试听入口。

## 从客户最关心的问题开场

| 客户想确认 | 现场演示 | 说明边界 |
| --- | --- | --- |
| 教学是否流畅？ | [直播教学体验](https://isbenny.github.io/xiangwei-showcase/classroom.html?v=1.8#experience)选互动小班，播放、作答、模拟中断、恢复，核对进度和答案。再切换企业培训，演示岗位考核。可用[课前检测](https://isbenny.github.io/xiangwei-showcase/classroom.html?v=1.8#experience/check)导出本机检测记录。 | 指标限当前设备样片。跨网延迟、弱网和峰值并发须另测。[云端体验](https://isbenny.github.io/xiangwei-showcase/classroom.html?v=1.8#experience/cloud)由第三方独立提供。 |
| 讲师和教务要重复录入吗？ | [创建向唯课堂](https://isbenny.github.io/xiangwei-showcase/classroom.html?v=1.8#experience/create)，保留教师窗口。学生在同一浏览器打开[入场页](https://isbenny.github.io/xiangwei-showcase/classroom.html?v=1.8#experience/join)，用九位号候课。开课、签到、答题、结课后去平台端核对。 | 演示一个学生席位。请只复制向唯邀请，勿展示个人云端链接。 |
| 一节课怎样带来试听？ | 在[GEO 招生](https://isbenny.github.io/xiangwei-showcase/classroom.html?v=1.8#geo)选两门示范课、四个平台，额外选择小红书和抖音的第二个账号，生成 12 条分发任务。查看成片，从任意账号进入试听，播放后点「想了解课程」。回到原标签页点「模拟群发」核对来源。 | 仅本浏览器记录，不会外发。跨设备归因、社交账号授权与发布接口待确认。 |
| 机构能管理哪些业务？ | 在[平台框架](https://isbenny.github.io/xiangwei-showcase/classroom.html?v=1.8#platform)切换四个业务领域。只在客户追问时进入具体教务演示。 | 框架展示产品规划，具体实现范围按演示和接入清单区分。 |

短片按实际时长在浏览器制作。请保持标签页可见。时间紧时直接打开[已验证的示范包](https://github.com/isbenny/xiangwei-showcase/releases/download/v1.8.0/xiangwei-materials-sample.zip)，含 14 张图、4 条无声视频、12 份文案和渠道清单。

## 先把同一节课走完

1. 在[排课与出勤演示](https://isbenny.github.io/xiangwei-showcase/classroom.html?v=1.8#platform/0)选「小学数学」，发布课表。更改示范老师的昵称，切到教师端和学生端，确认两边的时间与昵称一致。
2. 在[教师端](https://isbenny.github.io/xiangwei-showcase/classroom.html?v=1.8#teacher)进入直播教室，选一个学生席位，开始上课、发布随堂测验。打开学生端窗口，签到、答题，回教师端公布答案并结课。离线 HTML 用同页角色切换。
3. 点「查看到课与补课」。任选未到课的学生，点「安排补课」和「查看补课任务」。在[学生端](https://isbenny.github.io/xiangwei-showcase/classroom.html?v=1.8#student)点「去补课」，播放示范微课并提交一份演示作业。
4. 教师核对作业并写评语，学生看反馈。平台核对同一行的「未到课」「已完成」和「已批改」。补课只代表观看进度，学习结果请看作业与复练。
5. 点击「制作招生素材」，选择一节课的不同发布渠道。对照导出包与试听页，核对内容、账号、去向和意向记录。

**只想先看教学效果时，打开[花圃互动示范课](https://isbenny.github.io/xiangwei-showcase/classroom.html?v=1.8#tour)。**

1. **看讲解。** 在花圃图上切换「围一圈」与「铺一面」，观察边线和方格。点「做一道随堂题」。
2. **随堂答题。** 长 6 米、宽 4 米的花圃需要多长的围栏？让客户自行选择。10 米只加了一条长和一条宽，24 米混淆了周长与面积，20 米正确。
3. **老师讲评。** 请老师把提示改成自己上课时会说的话，再点「布置复练，切回学员端」。公开版可换用另一条预设讲法，本机版可试用千问改写，老师核对后再发。
4. **换题复练。** 新草坪长 8 米、宽 3 米，正确答案是 22 米。答错时先看提示再试。完成后点「查看学情跟进」，看同一学员的原题和新题。一次答对仅反映这道题的结果。

## 接下来只展开客户最关心的一项

| 如果对方关心 | 现场只做这个动作 |
| --- | --- |
| 直播如何组织 | 打开[直播教室](https://isbenny.github.io/xiangwei-showcase/classroom.html?v=1.8#live/0)，开课、录制课件、发布测验。切换学员视角签到、举手、答题，再回讲师端结束课程。 |
| 会员能否补课 | 先在学生端选择「体验学员 · 普通」，打开[会员录播课](https://isbenny.github.io/xiangwei-showcase/classroom.html?v=1.8#learn/2)，再切换到演示会员。确认课程到期后的观看、补交和重交规则。 |
| 学员遇到难点 | [录播](https://isbenny.github.io/xiangwei-showcase/classroom.html?v=1.8#learn/0/2)里点击「这里没听懂」，从「我的标记」回看同一秒。打开[课堂笔记](https://isbenny.github.io/xiangwei-showcase/classroom.html?v=1.8#notes/0)问「周长和面积有什么区别？」。 |
| 老师备课和批改 | [整理笔记](https://isbenny.github.io/xiangwei-showcase/classroom.html?v=1.8#notes/0/teacher)时对照原文，修改并发放。或在[作业页](https://isbenny.github.io/xiangwei-showcase/classroom.html?v=1.8#learn/0)提交「围栏 13 米，草皮 36 平方米」，让老师指出漏算的两条边并退回。重交时写出周长 26 米、面积 36 平方米及计算过程。 |
| 招生素材 | 在[图文工坊](https://isbenny.github.io/xiangwei-showcase/classroom.html?v=1.8#clips/0/xhs)切换风格，检查六页图文的例题与解析。也可从[创作室](https://isbenny.github.io/xiangwei-showcase/classroom.html?v=1.8#clips/0)选片段制作无声竖屏短片。不自动发布。 |

## 内部资料 · 有明确合作意向后再用

[试点讨论稿](https://isbenny.github.io/xiangwei-showcase/classroom.html?v=1.8#pilot)用来约定双方拿哪节课、在哪些设备上测试，以及谁来验收。首次演示无需打开。可参考[两页样例](https://isbenny.github.io/xiangwei-showcase/pilot-example.html)。

1. **先定范围。** 选一个目标、现有系统和授课形式。若客户最关心流畅度，直接进入[直播体验与断线恢复](https://isbenny.github.io/xiangwei-showcase/classroom.html?v=1.8#pilot/live)。约定设备、网络、首帧和重进计时方式，未确定的指标留空。
2. **再看证据。** 谁提供测试账号和授权材料？谁负责复核？逐项对照清单。未实测时保留「待验证」。遇到中断，记录终端、时间点和复现步骤，留存脱敏记录编号。同一工作量才能比较工时。
3. **交付讨论稿。** 点「客户预览」，第一页确认范围与分工，第二页核对记录与下一步。资料齐备后仍需双方复核。浏览器可打印为 A4 PDF，或下载独立网页和 Markdown。请先检查是否含个人资料或内部链接，再决定是否分享。

草稿仅在当前标签页保留。变更机构、目标、现有系统、授课形式或验收约定会切换记录，切回原配置可继续查看。会议结束前请导出。

## 会前准备

用桌面 Chrome 打开[公开版](https://isbenny.github.io/xiangwei-showcase/classroom.html?v=1.8#education)，或下载[离线单文件](https://github.com/isbenny/xiangwei-showcase/releases/download/v1.8.0/xiangwei-demo.html)。[Mac 演示包](https://github.com/isbenny/xiangwei-showcase/releases/download/v1.8.0/xiangwei-classroom-mac.zip)解压后运行「向唯课堂.command」，需 Node.js 20+。本机生成需要已运行的 Ollama 和已安装的 `qwen3:4b`。可提前用一段脱敏讲义试一次。

同一流程请在同一浏览器、同一站点内演示。页面模拟角色切换，使用虚构学员。公开网页和离线 HTML 使用讲义提取、检索与预设讲评。录制只含课件和批注，示范课无声。真实推流、教师人声转写和跨设备送达仍需接入。

## 先定一期边界

| 待确认 | 答案如何影响方案 |
| --- | --- |
| 主要是大班公开课还是小班互动？同一时段的班级数、每班峰值、连麦人数和单节时长？ | 决定直播分发、互动房间、录制资源和压测方式。 |
| 首发是电脑网页、手机网页、微信小程序还是已有 App？有现成账号和订单吗？ | 决定身份打通、播放器兼容、会员来源和联调范围。 |
| 到期、退费、转班后还能回看或交作业吗？已有录播存量多大？ | 给直播、回放、作业分别定义授权，按保留期核算存储与流量。 |
| 作业有文字、图片、语音还是文件？是否分班助教批改？ | 确定题型、批注、批改队列、复核权限及通知渠道。 |
| 学员是否包含未成年人？哪些材料可用于模型，是否要求私有化？ | 先定数据范围、留存和授权。优先使用脱敏材料，教师决定评分和发布。 |

一期建议先验收一门课、一组师生和一次订正。真实身份与会员校验、跨设备直播和断线重连、云录制回调、签名回放、作业版本与批改审计都需要服务端实现。自动评分、课程商城、营销分销和多端同时上线暂缓。报价、上线日期、并发指标及第三方费用均待确认。

## 什么情况下值得定制

只需要标准开播、卖课或会员回放时，先试现成平台。已经有学员库、复杂课权、补课规则或分班批改流程时，先验证这些具体差异。请客户带一份脱敏课表、一节授权课程和一份当前教务记录，用同一份样例比较现成平台和定制方案。

[三端分工与接入验收](ARCHITECTURE.md) 包含参考产品、服务边界、试点证据与待确认项。
