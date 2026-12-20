# 向唯课堂｜先上一节课，再谈试点

湖南向唯科技有限公司　·　[课堂体验](https://isbenny.github.io/xiangwei-showcase/?v=1.4#education)　·　[教学工作台](https://isbenny.github.io/xiangwei-showcase/?v=1.4#courses)　·　[试点方案](https://isbenny.github.io/xiangwei-showcase/?v=1.4#pilot)

**开场**　学生听完一节直播，老师怎么判断他卡在哪一步？请您试着上一节课，看看这条流程能不能用到你们的班级里。

## 先让对方做一道题

1. **看讲解。** 在花圃图上切换「围一圈」与「铺一面」，观察边线和方格。点「做一道随堂题」。
2. **随堂答题。** 长 6 米、宽 4 米的花圃需要多长的围栏？让客户自行选择。10 米只加了一条长和一条宽，24 米混淆了周长与面积，20 米正确。
3. **老师讲评。** 请老师把提示改成自己上课时会说的话，再点「布置复练，切回学员端」。公开版可换用另一条预设讲法，本机版可试用千问改写，老师核对后再发。
4. **换题复练。** 新草坪长 8 米、宽 3 米，正确答案是 22 米。答错时先看提示再试。完成后点「查看学情跟进」，看同一学员的原题和新题。一次答对仅反映这道题的结果。

## 接下来只展开客户最关心的一项

| 如果对方关心 | 现场只做这个动作 |
| --- | --- |
| 直播如何组织 | 打开[直播教室](https://isbenny.github.io/xiangwei-showcase/?v=1.4#live/0)，开课、录制课件、发布测验。切换学员视角签到、举手、答题，再回讲师端结束课程。 |
| 会员能否补课 | 先用普通学员打开[会员录播课](https://isbenny.github.io/xiangwei-showcase/?v=1.4#learn/2)，再切换到演示会员。确认课程到期后的观看、补交和重交规则。 |
| 学员遇到难点 | [录播](https://isbenny.github.io/xiangwei-showcase/?v=1.4#learn/0/2)里点击「这里没听懂」，从「我的标记」回看同一秒。打开[课堂笔记](https://isbenny.github.io/xiangwei-showcase/?v=1.4#notes/0)问「周长和面积有什么区别？」。 |
| 老师备课和批改 | [整理笔记](https://isbenny.github.io/xiangwei-showcase/?v=1.4#notes/0/teacher)时对照原文，修改并发放。或在[作业页](https://isbenny.github.io/xiangwei-showcase/?v=1.4#learn/0)提交「围栏 13 米，草皮 36 平方米」，让老师指出漏算的两条边并退回。重交时写出周长 26 米、面积 36 平方米及计算过程。 |
| 招生素材 | 在[图文工坊](https://isbenny.github.io/xiangwei-showcase/?v=1.4#clips/0/xhs)切换风格，检查六页图文的例题与解析。也可从[创作室](https://isbenny.github.io/xiangwei-showcase/?v=1.4#clips/0)选片段制作无声竖屏短片。不自动发布。 |

**收尾**　你们想先用哪一门课验证？在「试点方案」选择一个目标、已有平台和授课形式，核对验收动作。工时未实测时请留空。只带走一页双方认可的试点讨论稿。

## 会前准备

用桌面 Chrome 打开[公开版](https://isbenny.github.io/xiangwei-showcase/?v=1.4#education)，或下载[离线单文件](https://github.com/isbenny/xiangwei-showcase/releases/download/v1.4.0/xiangwei-demo.html)。[Mac 演示包](https://github.com/isbenny/xiangwei-showcase/releases/download/v1.4.0/xiangwei-classroom-mac.zip)解压后运行「向唯课堂.command」，需 Node.js 20+。本机生成需要已运行的 Ollama 和已安装的 `qwen3:4b`。可提前用一段脱敏讲义试一次。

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

## 正式系统如何选型

- 以班课和教学管理为核心，先用 [Moodle 作业模块](https://docs.moodle.org/en/Assignment_activity) 和 [BigBlueButton 课堂](https://docs.moodle.org/en/BigBlueButton) 做验证。用同一位学员跑通开课、回放权限、作业重交和教师反馈。验证在目标网络下的音视频质量与录制可用性。
- 以品牌体验、定制排课和连麦为核心，验证 [LiveKit](https://github.com/livekit/livekit) 与 [Egress 录制](https://docs.livekit.io/transport/media/ingress-egress/egress/)，业务服务管理会员、课次、授权和作业。若以大班观看为主，另评估推流与 CDN 分发。
- 上述为备选，演示页未内置这些服务。定案前按客户部署方式核对许可证、第三方条款和运维责任。
