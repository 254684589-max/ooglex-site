# 更新日志

本文件记录Ooglex网站和“Ooglex AI金融终端”的重要变化。

记录规则：

- 使用 `YYYY-MM-DD` 日期。
- 按“新增、修改、修复、数据、文档、安全、移除”分类。
- 只记录已经完成的工作，不把路线图计划写成完成项。
- 每个开发任务注明是否已经部署；默认不得部署。

## 2027-01-01 · 安全：Ooglex Motion Studio V3.1 真实账号隔离试点（未部署）

- 继 V3 独立 Cloudflare 试点之后，候选 Worker 新增服务器端最长 30 分钟试点时间窗、最多两位真实账户 UUID 严格白名单，匿名身份及无效、缺失、未来、过期配置均拒绝新授权；认证网络返回后再次检查窗口。保持原前端默认关闭、独立试点无公开路由、原视频私有、无 GPU 和收费功能。
- 新增本机专用远程 service binding 验收桥和真实双账户 API 验收程序：验证实际 Supabase 用户、白名单、本人查询、越权删除拒绝、D1 状态、R2 合成文件 SHA-256 回读、幂等及删除回读；不提交真实账号、密钥、Token，不使用真实用户素材。账号、测试区域和期限尚需所有者确认，远程绑定可用性及真实账号云端/浏览器测试未完成。
- V1/V2/V3/V3.1 本地 20/20 回归通过（真实 SQLite + 模拟认证/R2），新增脚本语法通过；未修改现有采集引擎、生产配置、账户数据、Secrets 或云资源。未合并、未部署。

## 2027-01-01 · 新增：Ooglex Motion Studio V3 私有视频与任务管理（未部署）

- 保留 V2 临时草稿和现有账户、资产库、采集引擎。新增独立 `cloudflare/motion-jobs/` Worker、D1 迁移、私有 R2 接口和用户任务面板；真实媒体上传、列表、删除的代码均已实现，前端/后端默认关闭，无生产路由、资源创建、迁移或 GPU 连接。
- 仅授权白名单、现有 Supabase 服务端校验与逐条 owner 隔离；严格 CORS、请求速率限制、单文件 20 MiB/每人 5 个活跃任务/滚动 24 小时 10 次创建；支持 MP4/MOV/WebM 基础容器校验与 SHA-256，数据库原子额度保留及幂等上传；状态只代表私有存储，不代表动作采集结果。失败和删除待重试均如实显示；无公开原视频链接。
- 本地 V1/V2 静态及 V3 实际 SQLite + 模拟认证/R2 回归 **16/16**；JS 语法检查通过；只读 Actions 添加真实浏览器到实际 Worker 的隔离夹具验收及移动端截图。当前环境 Chromium 启动器缺少可执行文件，浏览器验收以远端结果为准。未启用真实服务，尚无真实云端验证；保留期限和异常清扫须在隔离试点上线前确认，详见 README。未部署。

## 2027-01-01 · 新增：Ooglex Motion Studio V2 用户个人工作台（未部署）

- 在 `/motion-capture/workspace/` 新增独立个人工作台，产品页接入入口；保留既有授权采集工作台、动作库 URL 与功能，未改账户系统、采集引擎或 GPU 调度。
- 复用现有账户配置与同源固定版 Supabase SDK，以服务端 getUser 验证身份后才渲染个人内容；支持登录返回、注册、会话失效、网络故障重试及跨账号切换时清理草稿、阻止过期校验结果。页面不进入 sitemap，禁止索引；不新增密钥或生产数据库变更。
- 提供当前页面内的采集草稿新增、编辑、删除及参数校验；刷新、关闭、退出或验证失败后清除，不上传视频、不持久化云端任务。资产、任务、额度及动捕会员模块如实标明未接入，暂不收费、不授权商业使用。
- 验证：本地 V1+V2 Node 契约 7/7，JS 语法检查通过；扩展独立只读 CI，使用仅在本地测试服务器存在的合成账户夹具验证访客、网络异常、过期、验证、草稿隔离及三档响应式截图。当前本地 Chromium 启动器缺少实际可执行文件，真实浏览器验收待 GitHub Actions；真实账号联网验证待获准部署后进行。纯静态无独立构建步骤；未合并、未部署。

## 2027-01-01 · 新增：Ooglex Motion Studio AI 动作采集产品专栏（未部署）

- 新增独立 `/motion-capture/` 产品介绍页，保留 `/motion-studio/` 动作库及 `capture.html` 授权工作台原有 URL、功能和权限。首页中英导航与动作库增加入口，sitemap 添加自 canonical 的产品页。
- 使用既有中国功夫公开白模静帧，不加载 3D 模型或外部资源；介绍标准身体采集、高精度研发、质量检查、导出和使用流程；明确高精度尚无公众服务、现有单人采集工作台需授权的独立 GPU、公开中国功夫资产暂不授权商用。
- 展示免费体验、创作者月度订阅、工作室按量/企业拟议商业模式；不承诺额度或具体价格，不接入支付、扣费、自动派单或商业许可证，不修改登录、生产数据、Worker、R2、DNS、账单或已有采集算法。
- 验证：`node --test scripts/test_motion_capture.mjs` 4/4，浏览器脚本 Node 语法、HTML 结构、XML sitemap、YAML 解析通过。本地 Chromium 启动器缺少实际可执行文件；独立 PR Actions 53031543585 通过（360/768/1280 三档实际浏览器无水平溢出、图片加载、FAQ、套餐导航、授权工作台跳转及零第三方资源依赖）。修正早期 CDP 视口连接与滚动条检查后通过；截图机缺少中文字体，新增仅 CI 临时环境字体检查/安装以及全页截图。Actions 53031787704 中文三档页面检查与工作台跳转均通过并输出真实截图；作业结束清理临时 Chrome 目录时 ENOTEMPTY，已添加清理重试，并根据截图微调手机首屏白模与说明文字间距，待最终 CI 复跑；纯静态无构建步骤，本地未运行完整保护版 Pages 构建。未合并、未部署；回退仅撤销本任务提交。

## 2026-12-31 · 修复：首页 AdSense 标准异步加载恢复（未部署）

- 对比 V2 首页优化前后确认，唯一与广告加载直接相关的变动是在原官方异步脚本上新增 `fetchpriority="low"`，可能使弱网请求排队更久。仅移除此提示，恢复原来的标准异步加载；广告账号、脚本 URL、跨域属性、广告位与 ads.txt 均不变。不增加预加载、重复请求、自动刷新、代理或广告 DOM 干预。
- 保留已上线的单一 GitHub Actions 保护版发布源、首页内嵌快照、数据权限和原有业务模块，不修改生产 DNS、Cloudflare、AdSense 后台设置。
- 验证：新增回归用例在旧版失败、修复后通过；`node --test scripts/test_home_snapshot.mjs` 5/5，`python -m unittest discover -s scripts -p test_home_snapshot.py` 7/7，实际公开数据抽样快照构建及一致性校验、`git diff --check` 通过。本地 Chromium 启动器缺可执行文件，真实浏览器测试未完成；第三方大陆 HTTP 探针暂时不可用，不能判定 Google 广告服务器直连情况。修复不保证广告填充或消除跨境网络限制；待 CI、所有者批准部署及无 VPN 验收。回退仅撤销本变更。

## 2026-12-31 · 部署与修复：WINDOW 阶段二线上验收 / 目录浏览器 TTL（修复待部署）

- 已批准部署 PR #523：Worker-only Actions 52904783477 成功，Cloudflare 版本 825f2f18-6fe2-4162-baab-e3be45dd48e6；R2 同步、清理和本次自动触发的 Pages 部署均未执行。线上 150 条原始目录前后 SHA-256 完全相同，轻量目录 HIT、匹配 ETag 304、360p 视频 SHA-256 与 sidecar 一致，Range HIT/206 字节精确一致。
- 独立 LAX 节点验证发现缓存命中目录的浏览器 max-age 被扩大至 14400 秒而边缘 s-maxage 仍为 60 秒。补丁只在 Worker 返回轻量目录 HIT 的 200/HEAD/304 恢复 public, max-age=60, s-maxage=60；412 继续 no-store。新增模拟线上头重写的回归，29/29 Node 测试、原静态守卫及差异检查通过。补丁未部署；此修复不涉及 DNS、Cloudflare 控制面、R2 资产、会员或金融模块，真实节点及大陆三网效果待验收。

## 2026-12-31 · 修复：中国大陆弱网阶段二 · WINDOW 边缘缓存（未部署）

- 环球实景轻量目录新增 60 秒 Worker 边缘缓存与按实际 JSON 字节计算的 ETag；显式刷新、查询参数、Cookie、Authorization 直接绕过共享缓存。CORS 逐请求重新应用，缓存故障直接回 R2；可选 sidecar 读取失败不写缓存。
- 仅对已存在的公开哈希命名、小于等于 4 MiB 且 MIME 匹配的 360p/480p MP4/JPG 衍生文件建立一小时边缘缓存；完整 GET 或覆盖整个对象的 206 才可存为完整 200，短分段冷请求不增加回源读取。原始视频、完整目录、统计和会员接口不增加缓存；未修改任何资产或路由。
- 修复此前 ETag 相符却返回 412 的问题：GET/HEAD 按 HTTP 条件请求返回 304、正确 412 或正常 200/206，If-Range 失配返回完整文件。X-Ooglex-Cache 为 Worker 级 HIT/MISS/BYPASS 诊断。主域名当前仍直连 GitHub Pages；DNS 与大陆多运营商跨境路径的独立对照试验及上线验收见 `docs/MAINLAND_PERFORMANCE_STAGE2.md`。
- 验证：Node 语法、`node --test tests/global-cams-v3.test.mjs tests/media-weak-network.test.mjs` 28/28 通过（模拟 R2/Cache API），`git diff --check` 通过。 首轮 CI 的旧版静态守卫要求显式 `caches.default`；改用等价存在性检测、保留原守卫，`node scripts/validate_global_cams.mjs` 通过。真实 Cloudflare 节点/大陆无 VPN 访问效果待批准发布后验证。未部署；后续只允许带 `[WINDOW-WORKER-ONLY]` 的合并触发 Worker-only 发布，回退到原 Worker 版本，禁止 R2 同步/清理或生产 DNS 变更；不涉及金融、会员和 3D 资产。

## 2026-12-31 · 修复：中国大陆资源加载阶段一（未部署）

- 账户页和想法流现有 Supabase JS SDK 由 esm.sh 的浮动 @2 远程模块链改为官方同版本 2.121.0 的单一同源 UMD 文件（223,499 B）；核验 npm tarball SHA-512、固定 SDK SHA-256/SRI 并保留 MIT 许可。仅两个页面加载，首页及环球实景、3D 栏目不追加依赖。不修改 Supabase 域名、密钥、登录协议、RLS 或会员授权；无第三方 CDN 回退。
- SDK 初始化下载 8 秒超时；账号和想法流 Supabase 客户端请求 8 秒（含响应体）及启动/只读查询 12 秒有界等待，超时明确显示失败；账户资料无法确认时不显示虚假会员等级或 ACTIVE 状态，想法流登录状态不明时只尝试公开浏览、不开放发布。原有登录、重置、注册和数据库权限保持；不重试写操作。
- 共用会员请求原有 7 秒限时由仅响应头扩展到会话获取、响应体与 JSON 解析，超时阻止迟到请求，保留 Authorization、no-store、HTTP 错误与服务端授权判断。未更改现有 Cloudflare、DNS、广告、字体、视频或模型资产。
- 验证：`node --test tests/supabase-resource.test.mjs` 14/14 通过（含真实官方 SDK 在 Node VM 中的模拟 API 往返、超时、取消、授权和页面状态回归）；JS 语法及手写文件差异检查通过；官方 SDK 原样文件保留上游尾随空白并用完整 SHA-256 校验。保护版 Pages 工作流新增测试及构建产物完整性闸门；本地为精确抽取的变更范围，无法构建完整生产产物，Chromium 可执行文件缺失，真实浏览器/大陆三网及完整账户功能验收待 PR CI 和后续批准部署。未部署，回退为还原本阶段提交。

## 2026-12-31 · 修复：WINDOW V3 单视频试点执行机缺少 FFmpeg（发布待重新验收）

- 首次人工触发 Actions 52853503335 在 `command -v ffmpeg` 前置检查退出 1，R2 上传和目录发布步骤均未运行。
- 仅在已有 FFmpeg/FFprobe 不齐全时，从 Ubuntu 官方软件仓库安装已在转码脚本中使用的 FFmpeg，并打印版本。一次性人工授权、main 分支、并发锁、8 MiB 上限、内容哈希、原始目录保护均不变；不新增生产服务或修改密钥、域名、权限、账单。
- 回退方式：撤销此工作流小范围修复提交；不触及既有视频或目录。新试点结果以重新触发工作流和独立线上验收为准。

## 2026-12-31 · 部署：中国大陆弱网 V2—V4 发布证据及 Pages 重建

- PR #519 已合并，生产代码提交 `979f7c510142eb14fdd61824875fbd8a587b9b76`。Cloudflare Worker 发布成功（Actions 52848229755；版本 4a3d5b14-ebf6-479b-9e02-a263877ebb48），仅 Worker 作业运行，原 R2 同步/删除作业跳过。线上全量目录 845,345 B、轻量目录 127,696 B，均 HTTP 200、150 条原始身份一致；完整目录 SHA256 `5f081bbaf984c2e538a84799943a183811af6fc3d591c8c667c09913884f3058` 与发布前一致。原视频 1024 B Range 校验通过。
- 集成 PR 的保护版 Pages 构建、V4 回归通过；同一环境基线与候选各运行 616 项金融测试，原有 11 项失败一致、无新增失败。第三方素材质量工作流的官方转码下载返回 404，本次不替换任何原始媒体。
- 首次保护版 Pages 生产构建通过，但期间 main 自动更新行情数据至 `edde2e336ea0fbb7bc8fcfcbf955074c2c9ceded`，既有 V57 防回滚检查拒绝旧产物部署（Actions 52848229495）。本记录基于更新后的数据提交，触发正常生产 Pages 构建；不修改安全闸门、不覆盖行情。最终 Pages 状态以新的 Actions 和线上回读为准。
- 低清晰度单影片试点仍未发布，需独立手动运行已获授权的工作流；V4 为批量准备，不宣称批量视频已发布。大陆三网效果仍待真实复测。无 DNS、凭据、权限、账单或原 R2 数据变更。

## 2026-12-30 · 部署：中国大陆弱网优化 V2—V4 集成发布（所有者已批准；正式结果以 Actions 与线上复测为准）

- 以 V4 的完整 V3/V4 提交为基底，整合经审查的 V2 首页快照与构建闸门，保留 main 已有数据更新。三个阶段通过一个集成 PR 发布，避免中间版本覆盖。原 V2/V3/V4 历史和未发布时的验证记录保留。
- Worker 发布支持显式 `[WINDOW-WORKER-ONLY]` 合并提交标记及手动 worker_only 选项；仅此模式部署 Worker，再校验原目录字节、轻量目录身份及原视频字节范围，不写 R2、不刷新目录、不删除原视频。既有定时/普通同步流程保持原样。V3 公有领域视频单一试点仍通过独立人工触发程序。
- 宏观及资产罗盘历史 CI 失败，通过同一执行环境对照当前 main 与候选集成版本，不削弱原有验证。发布前仍必须通过保护版 Pages 构建、V4 只读回归及新增基线比较。
- 生产回退锚点：发布前 main `64f0b6410c46cfb4607f269b0c23a282213eb61c`、V1 Worker；不修改 DNS、域名、密钥、权限、账单；不推送历史文件覆盖。

## 2026-12-30 · 修改：中国大陆弱网优化 V2 · 首页轻量化（未部署）

- 首页仅在既有保护版 Pages 数据裁切完成、公开权限校验通过后，构建并验证一个不超过 16 KiB 的内嵌公开金融快照。实际生产公开数据抽样：5 份 JSON 共 98,070 B，内嵌快照 7,487 B；正常首页金融数据异步请求由 6 次调用（5 个不同 URL）降至 0。并非总页面体积或大陆实测速度降幅。
- 保留公开行情带、宏观雷达、历史曲线和富豪榜；继续执行宏观 10% 与富豪榜 Top 10 预览，不读取完整私有数据。原始模板或非法快照使用 5 个既有同源公开 URL，单请求 8 秒超时及字节上限；显示失败状态。日期、来源、日频属性及榜单范围明确。保留导航、登录、广告和各栏目原有数据。
- 7 项 Python 测试、4 项 Node 测试、实际公开产物抽样快照构建及一致性校验均通过；加入原发布工作流构建闸门。当地 Chromium 二进制缺失，完整手机/桌面真实浏览器验收及大陆网络复测待执行。仅开发分支，未部署；未修改 Cloudflare、域名、授权、R2 或其他栏目。


## 2026-12-30 · 修改：中国大陆弱网优化 V1（已部署，PR #514）

- 环球实景：3D 地球库异步加载，地球未就绪或失败时可先浏览 WINDOW 列表；CDN 清单 10 秒超时，1.5 秒后并行请求既有站内备用清单，正版主清单成功后自动恢复，保留来源提示；热门统计按需请求。切换视频停止旧下载，缓冲过久或失败提供重试，不改变已有播放/署名许可、不伪造清晰度档位或修改 R2 原始视频。PWA 外壳与备用清单采用有界的网络优先回退并同步缓存版本。
- Quaternius 与 KayKit 动作库：目录/搜索先于 Three.js 及模型加载；首屏自动请求默认动作的一个 GLB 包（分别由 2 包、14 包降至 1 包），其他包仅在选择动作或显式完整时长排序时读取，重复请求合并、最多 2 包并发、无数据 30 秒超时；未成功下载的包可单独重试，既有动画索引、许可、质量及原始资产导出逻辑不变。缩略图仅为已选择资源包后台生成；未读取时长显式标记。
- 验证：`node --test tests/media-weak-network.test.mjs` 7/7、`node scripts/validate_global_cams.mjs` 通过；相关 JS/MJS/HTML 内联模块语法与 `git diff --check` 通过；实际 KayKit 默认 GLB（828240 字节、15 条源动画）索引全匹配。纯静态无构建步骤；原有浏览器冒烟测试因本地 Chromium 二进制缺失无法运行，大陆节点效果待部署后复测。
- 仅开发分支；不修改域名、Cloudflare Worker/R2、登录授权、原始模型/视频，不合并、不部署。

## 2026-12-30 · 修改：中国大陆弱网优化 V3 · 环球实景传输（未部署）

- 保留既有完整 CDN 清单与 R2 原画，新增短缓存的公开轻量清单，仅传页面实际使用的字段、原始分辨率和完整署名/来源/许可；正式清单 150 条原始 JSON 抽样 845,345 B → 127,696 B（gzip 43,180 → 24,589 B；非中国大陆实际测速）。清理日常复用时重复累积的审核理由（保留不同理由）。前端轻量端点不可用时回退完整清单，同时保留 V1 同源备用清单。
- 播放器只识别实际公开、与当前 R2 原画匹配的 360P/480P 派生文件；依据 Save-Data、连接提示与缓冲状态自动择档、缓冲 12 秒后降档，保留手动选择与原画、自动播放、声轨、原有署名。实际公开派生文件对应的预览图只在选中窗口时加载。没有派生资产的窗口仍播放原画。
- 首个公有领域大峡谷雨景（34.74 秒、720P）：原件 5,974,822 B；本地实测 360P 1,749,177 B、480P 3,042,274 B、预览图 21,778 B。保留音频，两档 H.264/AAC MP4 fast-start 全片解码通过。派生对象采用内容哈希命名，最多 3 对象/8 MiB；提供仅 main 上显式手动触发的独立试点工作流，上传且验 SHA256/Range 后才公开 sidecar。不默认上传，不覆盖/删除原视频；其余 149 条尚未转码。
- 验证：V1/V3 Node 测试共 15/15、环球实景校验、JS/Python 语法、实际数据清单投影、差异检查通过；本地 Chromium 二进制缺失，真实浏览器及中国大陆节点效果待线上验收。本分支未合并、未部署，不修改域名、Secrets、账单、权限配置或生产数据。

## 2026-12-30 · 新增：中国大陆弱网优化 V4 · 批量视频转码准备（未部署）

- 在 V3 单窗口原画保留/分档协议上，新增每批最多 15 条、256 MiB 单批及 2 GiB 派生库硬上限的 R2 原画批量离线转码、真实双档 + 小图校验、失败隔离、哈希缓存复用、可迁移上传计划与二次发布前校验。默认公共领域/CC0；其他既有 CC BY/SA 素材仅在人工确认源及音轨许可后显式纳入。记录保留已发布与轮换移出的素材，超限拒绝，不删除旧原画或派生文件。
- CDN 轻量目录支持最多 200 条 sidecar 记录（含轮换历史），匹配当前原画 ID、key、字节数；无有效两档时保持原画。无 Range 的 GET 统一返回 HTTP 200，Range 请求仍返回 206。新手动准备工作流仅在现有 V3 试点已发布并显式确认后读取 canonical sidecar、准备短期 GitHub artifact；不上传/删除 R2、不修改生产目录。计划模式不读 Secrets，也不转码。发布需另一步授权验收。
- 实际 150 条清单首批 15 条估算 131,211,600 B；两个公有领域大峡谷样本 2/2：V3 雨景缓存复用、日落全新转码，两条共 6 对象 16,540,915 B。再次离线运行 2/2 原画与派生缓存复用，无重复下载/转码；候选 sidecar 原始清单 SHA、文件 SHA、计划一致性及 150 条/两条合法匹配验证通过。独立 Python 单元 9/9、Node V1/V3/V4 17/17、环球实景校验通过。
- 依赖未部署的 V3 PR #516，开发分支仅修改本模块。V3 内容质量 CI 的目录和硬门槛通过，但一个 Wikimedia 上游转码下载 HTTP 404 导致该工作流失败；未放宽旧门槛。本阶段未在生产上传任何派生视频，全部 150 条批量处理、发布、真实大陆节点测量仍待授权验收。

## 2026-12-18 · 修改《听潮录》序章 P.3
- 试玩入口整合 P.2 断潮桥、五处室内调查、双向检修廊及 P.3 雨夜环境。游戏中心同步更新下载量。保留 P.1 静态资源。
- 开发顺序调整为场景、剧情、任务优先，人物和正式战斗后置。
- Godot 主线、支路、画质切换与屋顶材质测试通过。提交时未部署，合并后由网站发布流程部署。

## 2026-12-17 · 新增《听潮录》P.1

- 游戏中心新增第三人称武侠序章《三更水》。从观潮崖下山至断潮桥，支持标准和轻量画质。随 main 合并发布，实际部署结果见 Deploy Protected Ooglex Pages。

## [未发布]

### 2026-12-31 · 新增 Ooglex SEO Engine V1 富豪榜试点和浏览器验收（未部署）

- 基于最新 main 保留既有首页优化及全站发布链；在富豪榜 FREE/PRO 切分后，仅从当期已验证 Top 10 公开预览生成最多 20 个中英静态页面、canonical、hreflang、结构化数据、内部链接、产物 Sitemap 和过期 noindex。无新增外部 API、数据、广告、权限、生产配置。
- 新增严格 Chrome 验收门禁，逐页核对 360/768/1280 真视口、横向溢出、中英键盘导航、公开身份集合与 SEO 元数据，不跳过浏览器缺失或失败。使用 2026-12-31 快照的等价公开预览切分集成生成 20 页，7/7 单元测试及 Python/Node/YAML 检查通过；本地 Chromium 二进制缺失，远端浏览器和全站构建门禁待验收。未部署。

### 2026-12-27 · 修复中国功夫白模 GLB 兼容性（未部署）

- 原生 CPU 网格播放器同时支持严格校验的一热普通权重（dense）与稀疏权重（sparse），复用原有逐帧插值，保留稀疏权重检查；不改变 GLB、动作库记录、授权、下载或 R2/D1。
- CPU 实测新 4 秒、120 帧/120 关键帧与旧 46 秒、1380 帧/1326 关键帧资产的全部关键帧有限且逐帧重建正确，旧版抽样与原播放器完全一致。两种合成夹具插值一致，异常普通权重被拒绝；JS 语法与 parser-only 回归通过。扩展浏览器冒烟覆盖两种格式，当前执行环境 Chromium 二进制缺失，完整浏览器验收待运行。静态构建不适用；未部署。

### 2026-12-17 · 听潮录第 0 阶段（未部署）

- 记录世界观、序章五幕、主线章纲和美术方向，约定每次指令只推进一个阶段。仅文档，构建不适用。

### 2026-12-17 · 听潮录 1.2（未部署）

- 断潮桥两名角色换用 Blender 蒙皮骨骼，加入刀刃采样、连招预输入与命中反馈，更新闸楼、雨夜光照和轻量画质。剧情与游戏中心入口未变。

### 2026-12-17 · 听潮录 3D 序章（未部署）

- 新增 Godot 断潮桥剧情样片、Blender 本地 MCP 建模脚本与流程测试，未变更线上入口。

### 2026-12-17 · 新增（未部署）

- 《听潮录》0.1 断潮桥独立战斗实验、开发流程和四尺寸浏览器测试。未加入游戏中心。

### 修复

- 2026-11-12：《铁冠之争》第四章主线「双钥港的账」走到「上冠城」时，人已经站在木栈码头的路牌（「往钥楼街 · 鱼市 · 冠城」）前，打开旅行地图选冠城，仍写「要先回到地图上的地方才能出发」，「出发去冠城」走不了。双钥港本地地图的分块只有地名、没有旅行地点：码头路牌不在钥楼街、鱼市、沙嘴里，只落在没有地点的「双钥港」兜底。现在钥楼街对应钥楼街，木栈码头、鱼市和城里其余地方对应木栈码头；沙嘴仍不是旅行地点（灯塔坐小船过去）。站在码头路牌上、冠的事已经定了，可以出发去冠城。旧存档不用改。未部署。

- 2026-11-12：《铁冠之争》从主菜单点「继续游戏」（或「读取存档」）以后，画面是一片灰，只剩上下黑边和右上角「空格 跳过」，存档里的场景没有画出来。主菜单为了不画背后的游戏世界，把根视口的 3D 关掉了；这个开关不跟着场景重新载入走，继续游戏读档时没有再打开。新游戏本来就会打开，不受影响。现在只要这次载入不是主菜单，就重新打开。旧存档不用改：硬刷新页面后再点「继续游戏」。未部署。

### 数据

- 2026-11-04：早更双模式终稿上站。市场要闻（`/apps/news-brief/`）整文件换为 Brief-11（自然日 2026-11-04，8 条：通过 6、有条件通过 2、硬伤 0）。投资雷达（`/apps/news-radar/`）整文件换为 Day-13（`asOf` 2026-11-04，正式入选 N=0 合格空报，二级存档 4 条，不计入 N）。仅替换这两处 `data.json`，sitemap 中两栏 lastmod 改为 2026-11-04。未改 whats-latest 自动管道、投研汇总、其他应用、Secrets、域名或生产配置。**经所有者要求 squash 合入 main，由既有「Deploy Protected Ooglex Pages」发布**。

- 2026-11-02：早更上站。市场要闻（`/apps/news-brief/`）整文件换为 Brief-10（自然日 2026-11-02，8 条：通过 7、有条件通过 1、硬伤 0）。投资雷达（`/apps/news-radar/`）整文件换为 Day-12（`asOf` 2026-11-02，正式入选 N=0 合格空报，二级存档 4 条，不计入 N）。`sitemap.xml` 这两条 `lastmod` 改为 2026-11-02。未改投研汇总、whats-latest 自动管道、利率页与其它 App。**经所有者要求 squash 合入 main，由既有「Deploy Protected Ooglex Pages」发布**（未改 Secrets、域名或生产配置）。

### 修复

- 2026-11-01：环球实景三档浏览器冒烟（`scripts/smoke_global_cams.mjs`）在部署时卡死：电脑 1280 那一档连续三次「Chrome 1280 timed out」，整个网站的发布被拦下（当天《铁冠之争》的上线因此没发出去）。原因：脚本靠 `--virtual-time-budget` + `--dump-dom` 等 Chrome 自己退出，页面上的测试视频一直在播时虚拟时间不往前走，Chrome 不退出。改成用 Chrome 调试协议按真实时间轮询探针写好的结果、取到就关掉 Chrome；检查项一项没变（没有放宽任何标准、没有加自动播放开关）。本地用开源 Chromium 验证三档都能在约 9 秒内跑完并给出结果（开源 Chromium 不能解码测试视频的 H.264，本地「视频停着」那几项按预期不过；部署用的 Google Chrome 能解码）。随修复一起合并到 main。

### 数据

- 2026-10-30：早更上站。市场要闻（`/apps/news-brief/`）整文件换为 Brief-09（自然日 2026-10-30，7 条：通过 6、有条件通过 1、硬伤 0）。投资雷达（`/apps/news-radar/`）整文件换为 Day-11（`asOf` 2026-10-30，正式入选 N=0 合格空报，二级存档 4 条，不计入 N）。投研汇总（`apps/research-board/data.json`）的期号、日期、简报标题与雷达存档同步到 Brief-09／Day-11，S2 表追加 Day-11（仍待用户确认）。WSJ 仍为 CIO 收盘 2026-10-23，未改。未改利率页、播放器与 App。**经所有者要求 squash 合入 main，由既有「Deploy Protected Ooglex Pages」发布**（未改 Secrets、域名或生产配置）。

### 修复

- 2026-10-30：环球实景冒烟不再用 `--virtual-time-budget` 配合 `--dump-dom`。视频循环播放时，CI 上的 Chrome 会把虚拟时间停住，页面结果还没写出来进程就被 30 秒上限杀掉，`Deploy Protected Ooglex Pages` 因此失败、部署被跳过。现在按真实时间等结果出现，每档最多 45 秒，断言不变。未改播放器页面。未部署。

- 2026-10-30：环球实景竖滑和播放时，画面正中不再出现大号播放标（椭圆描边、黑三角、白圆暂停）。#393 已把 `video.controls` 设为 false，但这张图不是控件栏本身：安卓 WebView 在没有 `poster` 时会铺系统默认播放海报，播起来也不撤；`x5-playsinline` 又会压过同层播放，把原生播放器（正中大三角、白圆暂停、底栏那一套）再盖上来。现改为在设置地址前放一张 1×1 透明海报，去掉 `x5-playsinline`，只保留页内同层播放。观察器只盯 `controls`，播放开始后不再改 `poster`，避免重新加载后又停回大播放层。没有手势时先静音开播，有手势才开声。视频本身不接点击。底栏改成一条不挡手势的细进度，顶栏小控件仍在，点一下仍可唤出轻量播控。`app.js?v=18`，Service Worker `gc-v5`（注册 `sw.js?v=4`）。未改流光播放器、环球电波、其它 App 和 APK。未部署。

- 2026-10-30：环球实景竖滑切换 WINDOW 时不再出现浏览器 / WebView 原生大播放叠加（灰底大三角和白圆暂停）。原因是播放器把 `video.controls` 设成了 true，和已有的自定义播控叠在一起。现改为关闭原生控件，触控落在透明遮罩上，避免 WebView 接管手势；手机竖滑态下 WINDOW 标和「随机窗口」默认让出画面，点一下才在底部短暂露出轻量播控。`app.js?v=17`，Service Worker `gc-v4`（注册 `sw.js?v=3`）。地球点选、列表、音频解锁、全屏和自动播放仍走原来的路径。未改流光播放器、环球电波和其它 App。未部署。

### 修改

- 2026-10-30：环球实景 Android 调试包换为棕榈日落标 1.0.1（versionCode 2）。`apps/global-cams/download/ooglex-cams.apk` 为 4972270 字节，约 4.7 MB；sha256 `8d8eb577cb44c28a11ea494a4bde114939987d5529c4eaedbbb916fc69758b1a`；包名 `com.ooglex.cams001`；`minSdk` 22；Android 调试证书，`debuggable=true`。下载页和专区说明页由版本 1.0、约 3.9 MB 改为 1.0.1、约 4.7 MB。图标替换 `icons/icon.svg`、`icon-192.png`、`icon-512.png`、`icon-512-maskable.png` 和 `apple-touch-icon.png`。登记表只改了环球实景图标地址（加 `?v=20261030b`），首页与专区缓存指纹改为 `registry.js?v=20261030b`。未上架应用商店，没有付费签名，也没有 IPA。未部署。

### 修复

- 2026-10-30：误把环球实景的椰子／棕榈日落标用到了流光播放器。已恢复蓝色音符桌面图标、开屏和下载页。Android 调试包更新为 1.0.14（versionCode 14）。`apps/music-player/download/ooglex-music.apk` 与 `apps/downloads/app-debug.apk` 是同一份安装包（4324755 字节，约 4.1 MB；sha256 `4633f46a957c90e2c255ba1233a7702b09d8f155a1f9b0337d803a6681b4aca6`；包名 `com.ooglex.music001`；Android 调试证书，`debuggable=true`）。网页图标改回 `apps/music-player/icons/icon.svg`；`icons/icon.png` 换成同一枚蓝色音符，旧地址不再是棕榈图。系统返回键仍保留 1.0.12：WebView 还可以后退时调用 `goBack`，根页再退出。两条下载页读不到 `ooglex-music.json` 时仍显示 1.0.14、4324755 字节和这份校验值。下载地址不变。Pages 仍以仓库提交的安装包为准，不用 GitHub Release 覆盖。未改播放器脚本。未部署。

- 2026-10-29：流光播放器在 Android 应用（Capacitor / 系统 WebView）里点「保存图片」会打开系统分享，可选保存到相册或发到聊天。原先只点一个 `blob:` 下载链接，WebView 会直接忽略。不能分享文件时改试 `data:` 下载，仍不行就提示长按海报。微信等内置浏览器的长按提示保留。电脑和手机 Chrome 仍用原来的文件下载。未改 Jamendo、媒体会话和安装包。未部署。

- 2026-10-29：流光播放器 Android 调试包更新为 1.0.13（versionCode 13）。桌面图标和开屏改为黑底棕榈日落，下载页和网页图标改为同一枚 `apps/music-player/icons/icon.png`。`apps/music-player/download/ooglex-music.apk` 与 `apps/downloads/app-debug.apk` 是同一份安装包（5710190 字节，约 5.4 MB；sha256 `adbc7e6ece8901ea0a0de955d810514507647f36b84987c50f2ac8118252b462`；包名 `com.ooglex.music001`；Android 调试证书，主体 CN=Android Debug，`debuggable=true`）。系统返回键仍在 WebView 还可以后退时调用 `goBack`，根页再退出。两条下载页读不到 `ooglex-music.json` 时仍显示 1.0.13、5710190 字节和这份校验值。下载地址不变。Pages 仍以仓库提交的安装包为准，不用 GitHub Release 覆盖。未改播放器脚本、Jamendo、媒体会话和返回键处理。未部署。

- 2026-10-29：流光播放器 Android 调试包更新为 1.0.12（versionCode 12）。系统返回键在 WebView 还可以后退时调用 `goBack`，根页再退出。`apps/music-player/download/ooglex-music.apk` 与 `apps/downloads/app-debug.apk` 是同一份安装包（4324772 字节，约 4.1 MB；sha256 `b836bd392eb44cf63ef2634557ef29ae3723347053651f6ad8a4283c753a383b`；包名 `com.ooglex.music001`；Android 调试证书，`debuggable=true`）。品牌开屏和媒体会话保持不变。两条下载页读不到 `ooglex-music.json` 时仍显示 1.0.12、4324772 字节和这份校验值。下载地址不变。Pages 仍以仓库提交的安装包为准，不用 GitHub Release 覆盖。未改播放器脚本、图标和开屏图。**经所有者要求 squash 合入 main，由既有「Deploy Protected Ooglex Pages」发布**（未改 Secrets、域名或生产配置）。

- 2026-10-29：流光播放器「全球曲库」少把 Jamendo 慢响应当成超时。播放器对每个查询地址从 8 秒改为最多等 20 秒；`workers/jamendo-proxy` 向上游从 8 秒改为 15 秒，页面不会在 Worker 还在等时先断开。超时后自动再查一次，期间显示「Jamendo 响应较慢，正在再试一次…」，仍失败才出现「Jamendo 响应超时，请稍后重试。」和重试按钮。主地址连不上才换备用地址，接口返回的错误不换地址。没有编造曲目。未改本站专辑、媒体会话、安装包和下载页。未部署（Worker 超时要等「Deploy Jamendo proxy」跑过才在线上生效；播放器脚本随 Pages 发布生效）。

- 2026-10-29：流光播放器 Android 调试包更新为 1.0.11（versionCode 11）。开屏改为品牌音符，底色 `#1A1442`，与桌面图标一致。`apps/music-player/download/ooglex-music.apk` 与 `apps/downloads/app-debug.apk` 是同一份安装包（4324316 字节，约 4.1 MB；sha256 `9b2ee7d7b2a1a59d23f1d106fdd72f9cbd12cacab0a5d576eee84606eb340057`；包名 `com.ooglex.music001`；Android 调试证书，`debuggable=true`）。两条下载页读不到 `ooglex-music.json` 时仍显示 1.0.11、4324316 字节和这份校验值；读到 JSON 时版本、大小和校验以该文件为准。下载地址不变。Pages 仍以仓库提交的安装包为准，不用 GitHub Release 覆盖。未改播放器脚本和媒体会话。未部署。

- 2026-10-29：流光播放器的系统返回键按页面层级后退，而不是一步退出到手机桌面。进入专辑、全球曲库、收藏、单曲页，以及打开全屏播放和分享面板时，会写入一条浏览器历史（地址上多一个 `mpstep`，原来的 `#/album/…` 等 hash 不变）。安卓 WebView 的 `canGoBack()` 不把「只改 hash」或「URL 完全不变的 pushState」算进后退栈，Capacitor 外壳因此会直接结束 Activity；全屏播放原先的 `pushState` 没有改 URL，专辑页只靠 hash。现在返回键先关分享，再收起全屏，再回到上一页。本次打开的根页面（一般是专辑列表；直接打开某张专辑链接时，那一页就是根）不再压入记录，返回键仍退出应用。未改曲库、媒体会话和安装包。未部署。

- 2026-10-29：流光播放器 Android 调试包更新为 1.0.10（versionCode 10）。桌面图标为品牌音符，与 `apps/music-player/icons/icon.svg` 一致。`apps/music-player/download/ooglex-music.apk` 与 `apps/downloads/app-debug.apk` 是同一份安装包（3968272 字节，约 3.8 MB；sha256 `19104a8e43b6e021e538e85220c76d30eec62ff63d5555c5f5ee0e6119addec5`；包名 `com.ooglex.music001`；Android 调试证书，主体 CN=Android Debug，`debuggable=true`）。`/apps/downloads/` 与 `/apps/music-player/download/` 在读不到 `ooglex-music.json` 时显示 1.0.10、3968272 字节和这份校验值；读到 JSON 时版本以该文件为准。下载地址不变。Pages 仍以仓库提交的安装包为准。未改播放器脚本和媒体会话。未部署。

- 2026-10-29：流光播放器下载地址在 Pages 上仍是 1.0.4，不是 main 里的 1.0.9。`deploy_protected_pages.yml` 在拷贝公开站之后，用 GitHub Release `music-player-android` 覆盖 `.site/apps/music-player/download/ooglex-music.apk` 和 `ooglex-music.json`。该 Release 停在 2026-10-28 的 1.0.4（172571 字节，sha256 `d6038744e78de37cb606525113a44b5ee4495677f328de68fd5b99201e42c8ec`）。同一次部署里 `/apps/downloads/app-debug.apk` 不在覆盖名单里，所以它已是 3880780 字节的 1.0.9。现改为公开下载以仓库提交的安装包为准，部署前核对 `.site` 里的 apk 与 json 和仓库字节一致。未部署。

- 2026-10-29：流光播放器 Android 调试包 1.0.9（versionCode 9）用原生媒体会话接蓝牙耳机、线控和通知栏的上一曲／下一曲，再点网页上的对应按钮。`apps/music-player/download/ooglex-music.apk` 与 `apps/downloads/app-debug.apk` 是同一份安装包（3880780 字节；sha256 `9238ff690edda91a260a270a042c9d77c0bccf5a84234db6bcbbd3eac9c2ebae`；包名 `com.ooglex.music001`；Android 调试证书）。下载页读不到 `ooglex-music.json` 时仍显示 1.0.9 与这份大小、校验值。`/apps/downloads/` 不再写成 1.0.8。未部署。

- 2026-10-29：流光播放器补上系统媒体会话，蓝牙耳机、车机方向盘、锁屏和通知栏的上一曲／下一曲与页面按钮走同一条切歌路径。原先只在页面加载时注册了一次 `previoustrack`／`nexttrack`，没有上报有限时长和播放状态。Chrome 在换歌或 mp3 时长连着变化时会把会话暂时当成直播，车机和耳机因此停用切歌；iOS 若同时声明快进／快退，锁屏侧键会变成 ±15 秒而不是换歌。现在每次换歌和开始播放都重新登记动作（各动作单独登记，一个不支持不影响其余），显式关闭快进／快退，保留拖动进度（`seekto`），并用曲目时长维持进度。换地址时的短暂暂停不再把会话标成已暂停。普通音频在同一次调用里 `play()`，避免耳机按键的播放许可在等待之后失效。单曲专辑仍按页面按钮在专辑内循环。说明文字补了一句：耳机、车机和锁屏的切歌与页面按钮相同。未部署。

### 新增

- 2026-10-29：流光播放器新增郑翊原创完整曲 14 张专辑，曲名均为英文：Joy Among Mortals、Silence、Night Too Beautiful、Bassline Love、The Midnight Streets、Velvet Moonlight、Tell Me、Night Blue、Xiao Fang、Old Town Rain、It's You、Full House Theme、Full Bars Love、Blue。音频与封面在 `apps/music-player/media/<id>/`，目录插在既有非演示专辑（流光）之后、Kevin MacLeod 演示专辑之前。`catalog.json` 的 `updatedAt` 为 `2026-10-29T06:19:00Z`，`asOf` 为 2026-10-29。时长取自交付清单，与音频实测相差不到 1 秒。未改 news-brief、投资雷达、利率页、研究板。**经所有者要求 squash 合入 main，由既有「Deploy Protected Ooglex Pages」发布**（未改 Secrets、域名或生产配置）。

- 2026-10-29：新增 Android 测试包公开下载页 `/apps/downloads/`。安装包为 `apps/downloads/app-debug.apk`（180323 字节，约 180 KB；sha256 `5b4d7e51e4a4e35b6475df8a2d1950596f4171f25516a91e727d9780050f4eba`；包名 `com.ooglex.music001`；`versionName` 1.0.8）。证书主体为 O=Ooglex、CN=Ooglex Tech Leaders，不是应用商店上架签名。页面写明这是 debug 构建，安装前需允许未知来源。页面不加载全站脚本，避免未登录时被 10% 预览挡住下载链接。仓库 `.gitignore` 与 Git LFS 没有拦截 `.apk`，公开站构建也不排除该后缀。未改 news-brief、投资雷达、利率页、最新消息。**经所有者要求 squash 合入 main，由既有「Deploy Protected Ooglex Pages」发布**（未改 Secrets、域名或生产配置）。

### 修改

- 2026-10-29：流光播放器公开曲库只保留六张原创专辑：Hometown Roads、Black Gold Night、Soul After Midnight、Soft Heart、Streets & Rain、Familiar Voices。专辑和每一首的艺人都是流光（原先标郑翊的曲目已改）。六张封面各用一张新图，互不重复：`media/hometown-roads/cover.jpg`、`media/heijinye/album-cover.jpg`、`media/soul-after-midnight/cover.jpg`、`media/soft-heart/cover.jpg`、`media/streets-and-rain/cover.jpg`、`media/familiar-voices/cover.jpg`。曲目音频路径和 `durationSec` 未改，mp3 未移动。清单 `demo` 为 false，`asOf` 为 2026-10-29，`updatedAt` 为 `2026-10-29T07:21:09Z`，`source` 改为流光。播放器页、下载页和 App 专区说明不再把预置曲目写成免版税演示样例。未改 news-brief、投资雷达、利率页、最新消息。**经所有者要求 squash 合入 main，由既有「Deploy Protected Ooglex Pages」发布**（未改 Secrets、域名或生产配置）。

- 2026-10-29：流光播放器把 20 张单曲原创专辑收成 6 张多曲目专辑，专辑名用英文：Hometown Roads（5 首，艺人流光）、Black Gold Night（1 首，专辑编号仍是 `heijinye`）、Soul After Midnight（5 首，艺人郑翊）、Soft Heart（4 首）、Streets & Rain（3 首）、Familiar Voices（2 首）。每首的曲目编号、音频路径和时长都沿用原文件，封面和 mp3 没有移动或改名。Kevin MacLeod 的 Liuguang Sketches 与 Morning Pieces 演示专辑仍排在末尾。清单 `demo` 仍为 false，`asOf` 为 2026-10-29。旧的单曲专辑链接（`#/album/<原专辑编号>`）不再对应公开专辑。未改 news-brief、投资雷达、利率页、最新消息。**经所有者要求 squash 合入 main，由既有「Deploy Protected Ooglex Pages」发布**（未改 Secrets、域名或生产配置）。

### 移除

- 2026-10-29：从 `apps/music-player/data/catalog.json` 去掉 Kevin MacLeod 演示专辑 Liuguang Sketches 与 Morning Pieces。`media/aurora-sketches/` 与 `media/morning-pieces/` 的文件仍留在仓库，播放器不再列出。

### 修复

- 2026-10-28：流光播放器不再误报「浏览器还没允许播放。请再点一次播放。」。原因是连续快速切歌（尤其全屏上下滑）时，上一首的播放请求被下一首打断，浏览器报 AbortError，页面把它当成被拦截。现在每次换歌编号，只认最新一次的结果；AbortError 不提示；只有真被拦下且确实没在播放时才提示，文字改为「点一下播放键即可开始播放。」，开始播放后自动消失。安卓 App（`android/music-player`）把 `setMediaPlaybackRequiresUserGesture` 改为 `false`：一首播完自动接下一首、息屏连播不再被 WebView 拦下。首次出声仍由页面上的播放键触发，页面从不自动播放。App 需随本次合并重新打包；签名与上一版相同，可直接覆盖安装。

### 新增

- 2026-10-28：流光播放器新增全屏播放。手机上点底部迷你播放条（封面和歌名处），播放器铺满整屏，背景用当前封面的模糊色调；上滑下一首、下滑上一首（拖动时唱片和歌名跟手移动），从进度条、按钮、链接上开始的滑动不算切歌，太短、太慢或偏横向的滑动也不算。左上角 ⌄ 收起；手机返回键或返回手势先收起全屏，不离开页面。键盘 ↓/↑ 切歌、Esc 收起（分享面板开着时 Esc 先关面板）。底部有「上滑下一首 · 下滑上一首」提示。全屏时隐藏迷你条和署名说明，提示信息照常显示；关闭动效时不做滑动动画。复用原播放区，收藏、分享、进度、播控与平时一致。已检查 390×844、360×600 两种尺寸与深色、亮白主题。

### 新增

- 2026-10-27：流光播放器新增分享。正在播放的歌名左侧有分享按钮（右侧是收藏 ♡），打开分享面板：「分享到…」调用系统分享面板（发送到手机上的其他应用，浏览器不支持时自动隐藏）；「复制链接」；「生成海报」在本机画一张 1080×1440 的图（封面、歌名、艺人、扫码打开播放器的二维码、来源与许可），可保存或直接分享图片。在聊天、社交类应用的内置浏览器里，提示「点右上角 ··· 菜单即可分享」，并先把地址栏换成这首歌的链接。按所有者要求，页面文字不点名任何具体应用或平台。每首歌一条固定链接：本站专辑 `#/album/<专辑>/<曲目>`，全球曲库 `#/track/<Jamendo 编号>`。打开链接时把这首歌摆到播放器上，点播放即可（浏览器不允许自动出声）；全球曲库单曲由 `workers/jamendo-proxy` 新增的 `id` 参数查询，找不到时提示可能已下架。二维码 `apps/music-player/icons/qr-player.svg` 指向播放器首页，由 segno 1.6.6 一次性生成后提交，网站本身不新增依赖。外站封面画不进图片时退回默认图案。下载的海报文件名只用英文和数字。限制：网页无法不经平台官方 SDK（需认证账号与备案）直接调起应用内分享；安卓 App 内没有系统分享面板，可用复制链接与海报预览。

- 2026-10-27：首页「工具与游戏」新增「音乐专区 · Music Zone」入口（🎵，标「新」），指向流光播放器 `/apps/music-player/`，排在电台入口之后，中英文切换已补齐。同时按所有者要求，首页电台入口「环球Music · Global Music」改名为「环球电波 · Global Radio」，与 `/apps/radio/` 页面自身名称一致；万象智聊推荐站内应用时的名称同步改为「环球电波」。链接不变。`home-redesign/` 下的首页设计草稿未改。

- 2026-10-27：流光播放器新增歌曲收藏。本站专辑与全球曲库的每首歌右侧有 ♡，正在播放的歌名旁也有 ♡；专辑页「全球曲库」头图下新增「我的收藏 · N 首」入口，`#/favorites` 页可播放全部、逐首播放、取消收藏，全球曲库的歌保留 CC 许可与 Jamendo 链接。收藏保存在这台设备的浏览器（localStorage，最多 500 首），不需要登录，也不跨设备同步，页面上写明了这一点。收藏时记下歌名、封面、播放地址与署名，之后不用重新查询全球曲库。读回时逐条校验：只认本站媒体路径和 Jamendo、Creative Commons 的 https 地址，坏数据跳过。浏览器不允许保存时（如无痕模式）给出提示。播放收藏用当时的快照，播放中取消收藏不会打断当前这首。

### 修改

- 2026-10-27：流光播放器去掉页内音量条。它和播放进度条长得太像，而手机和电脑都能用系统音量键调节。按所有者要求，播控下方的静音与歌单两个按钮也一并去掉（歌单弹层随之移除），播放键下面只剩演示样例的署名说明；循环、上一首、播放、下一首、随机五键不变。以前存在本机的页内音量设置作废，避免调低过的人调不回来。

### 新增

- 2026-10-27：流光播放器安卓 App 有了源码工程 `android/music-player`，构建流程 `.github/workflows/android-music-player.yml` 与 `android/tech-leaders` 同一套。原安装包是 Capacitor 打包，桌面图标是 Capacitor 默认的蓝色「✕」占位图标；仓库里没有它的源码。新工程用系统 WebView 打开 `https://www.ooglex.com/apps/music-player/`，包名沿用 `com.ooglex.music001`，支持 Android 5.1+。桌面图标换成下载页上的音符图标：由 `android/music-player/tools/make_icons.mjs` 从 `apps/music-player/icons/icon.svg` 生成传统、圆形、自适应三种 PNG。切到后台不暂停 WebView，息屏后音乐继续播放。main 上构建后发布到 GitHub Release `music-player-android`，网站部署时覆盖 `apps/music-player/download/ooglex-music.apk`（下载地址不变）；Release 取不到时保留仓库里的旧安装包。下载页的版本、大小、签名改为读取随包发布的 `ooglex-music.json`，并提示装过旧版的要先卸载（签名不同）。签名沿用仓库的 `ANDROID_KEYSTORE_*` Secrets；未配置时为调试签名。

### 修复

- 2026-10-27：全球曲库在中国大陆不开 VPN 时显示「Jamendo 响应超时」，原因是查询接口的 `workers.dev` 域名在大陆打不开。所有者在大陆实测 Jamendo 的音频（`prod-1.storage.jamendo.com`）和封面（`usercontent.jamendo.com`）都能直接访问，所以只需更换查询接口的地址，不做音频中转。经所有者同意，`workers/jamendo-proxy` 绑定自定义域名 `music-api.ooglex.com`（`[[routes]] custom_domain`，与 `sec-facts.ooglex.com` 同一做法，部署时由 wrangler 在现有 Cloudflare 区内创建）。`global.json` 的 `api` 改为该域名，新增 `apiFallback`（原 workers.dev 地址）。播放器先试主地址，连不上或 8 秒超时再试备用地址，之后本页优先用成功过的那个；接口给出的 HTTP 错误照常显示，不换地址。部署工作流同时检查自定义域名，最多等约 3 分钟证书生效。未改 www 解析或其他生产配置。

### 修改

- 2026-10-27：流光播放器（`/apps/music-player/`）视觉改版。960px 及以上改为左右两栏：左侧播放器卡片随页面固定，右侧是专辑与全球曲库，不再是窄卡片居中、两侧大片留白。页面背景加当前封面的模糊光晕。专辑页顶部的全球曲库入口改成渐变头图，带 8 个曲风快捷入口，点击直接进入对应曲风。本站专辑改为大封面网格，悬停浮起并显示播放钮。专辑详情页改为大封面头部并新增「播放全部」。全球曲库曲目行加封面缩略图；许可与 Jamendo 链接改成同一行的小标签（窄屏放在曲名下方）；正在播放的整行高亮，序号换成电平条（关闭动效时为静止图形，另有「正在播放」文字与 `aria-current`）。窄屏下滚过播放器后，底部出现迷你播放条（封面、曲名、播放/暂停、下一首，点击回到播放器）。颜色统一改用 `--mp-*` 变量，深色、FT 纸色、亮白三套主题共用一套规则。播控改为对称的五键（循环、上一首｜播放｜下一首、随机），播放键在正中；「歌单」按钮移到音量行右端。音量条改细并用中性色，不再和金色播放进度条混淆；未播放时进度条不显示圆点。功能、链接、数据、许可署名都没变。已检查 360／390／768／1280／1440px 和三套主题。

### 修复

- 2026-10-27：全球曲库首次部署后，试查「流行」得到 0 首。在 GitHub Actions 上直接探测 Jamendo 发现，`tags` 与 `fuzzytags` 两种曲风参数会各自间歇性返回 0 条，同一查询隔一分钟结果就不同；而且 Worker 原先会把空结果缓存 30 分钟。`workers/jamendo-proxy` 改为：曲风查询返回空时换另一种参数重问一次；空结果不进边缘缓存；返回 `received`（Jamendo 实际给出的条数）以便区分上游空和被过滤。播放器空结果不再留在本页缓存，并提供「再试一次」按钮。部署工作流增加「只探测、不部署」模式和探测步骤（只打印条数与域名，不打印 client_id），健康检查最多等约 90 秒，等新的 workers.dev 地址生效。`apps/music-player/data/global.json` 填入接口地址 `https://ooglex-jamendo-proxy.zlq6600e.workers.dev`，合并后全球曲库开通。

### 新增

- 2026-10-27：流光播放器（`/apps/music-player/`）增加「全球曲库」（`#/global`）。按 20 种曲风（流行、摇滚、电子、嘻哈、爵士、古典、拉丁、世界音乐等）、排序（近一月热门／本周热门／最新发布）或关键词，点播 Jamendo 上独立音乐人以 Creative Commons 许可发布的作品，每页 20 首，可加载更多。本站不存音频，浏览器直接从 Jamendo 播放；逐首显示许可（如 CC BY-NC-SA 3.0）并链接到许可文本与 Jamendo 曲目页；页面写明这里没有主流唱片公司的热门歌。新增 `workers/jamendo-proxy/`（只读查询 `/tracks`，client_id 走 Cloudflare Secret，来源白名单、每 IP 限频、8 秒超时、30 分钟边缘缓存、只放行 jamendo.com 与 creativecommons.org 的 https 地址），附 `node --test` 测试。新增 `.github/workflows/deploy-jamendo-proxy.yml`：合并到 main 或手动运行时先测试再部署，从仓库 Secret `JAMENDO_CLIENT_ID` 写入 Worker Secret，并试查一次。配置 `apps/music-player/data/global.json` 的 `api` 暂为空，页面显示「尚未开通」且不发请求；站长部署 Worker 后填入地址即开通。本站原创专辑、站长发行流程、APK 未改。**经所有者同意 squash 合入 main：页面由既有「Deploy Protected Ooglex Pages」发布；Worker 由新增「Deploy Jamendo proxy」部署（client_id 来自所有者添加的仓库 Secret `JAMENDO_CLIENT_ID`）。合并时 `global.json` 的 `api` 仍为空，全球曲库要等填入接口地址后才开通。** 未改域名、Worker 路由或其他生产配置。

### 安全

- 2026-10-27：Jamendo API 条款规定非商业免费、商业使用（含广告收入）需另购授权。主站部分页面投放 AdSense，播放器页没有广告。站长已确认按非商业用途使用；播放器页与 APK 不加广告、不收费，日后若改变须先购买 Jamendo 商业授权。记录在 `workers/jamendo-proxy/README.md`。

### 修改

- 2026-10-27：首页下半部分（「数据」「工具与游戏」「App 专区」）按确认的效果图重新排版，上半部分（行情带、导航、首屏、富豪榜）没改。「数据」与「工具与游戏」改用同一套双栏行：左边图标，中间是名称、英文名和单行简介（超出用省略号），右边是标签。去掉 01–26 编号，不分类，顺序、链接和简介文字不变。数据行原来的「● LIVE」换成实际更新频率标签：日更、周更、日内多次（最新消息，每 6 小时）、年度（大学排名、专业与就业榜）、静态（金融知识架构）、持续更新（科技领袖动态流，按需抓取官方原文）。频率依据各工作流的调度和数据文件说明，不再把日频数据标成 LIVE。工具行的「直播」「第三方」「新」改成黑底小标签，有标签的行不再显示箭头。App 专区只保留 6 个图标，配色不变；桌面一行均匀铺满，手机三列。960px 及以下改成单栏，520px 及以下隐藏英文副名。中英文切换已补齐频率与标签文案。已检查 360／768／1280px，FT 纸色、深色、亮白三种主题，以及中英文；无横向溢出、无脚本报错。**经所有者要求 squash 合入 main，由既有「Deploy Protected Ooglex Pages」发布**（未改 Secrets、域名或生产配置）。

- 2026-10-27：数据中心（`/apps/data-hub/`）恐慌与贪婪头条压缩成一行三栏：读数、档位与五档色带｜近一年走势｜七项分项条形图。头条高度从约一整屏降到约三分之一屏，首屏可同时看到风险四联和第一组数字墙。内容、数据、来源说明与链接不变；平板上读数单独一行，手机上下堆叠。**经所有者要求 squash 合入 main，由既有「Deploy Protected Ooglex Pages」发布**（未改 Secrets、域名或生产配置）。

- 2026-10-27：数据中心（`/apps/data-hub/`）改版为「情绪色带」版面，恐慌与贪婪指数成为首屏主角。头条大卡显示当前读数（超大数字）与档位、较前收变化、一周／一月／一年前读数、0–100 五档色带与「今日」标记、近一年走势（极度恐惧／极度贪婪区间阴影）、七项分项指标条形图，并标明来源 CNN、日频非实时、数据日期与更新时间；卡片底色随档位变化。头条下方是「风险四联」：宏观风险监测、美国金融压力（OFR）、AAII 散户情绪、本周经济日历。其余应用按「指数与市场」「资产与回报」「人物与公司」排成数字墙，每项附频率与更新时间；超级投资者持仓在数字墙里显示 13F 持仓第一，AAII 留在四联。16 个入口与链接不变，读数仍取自各应用现有 `data.json`（标普500热力图读 `companies/sp500.json`）。头条与四联的描边和阴影加深。标题、SEO、canonical、分享信息和「关于本页数据」保留（说明文字随版面更新）。改版过程中的设计稿目录 `apps/data-hub/proposals/` 未合入 main。已检查 360／768／1280px，FT 纸色、深色、亮白三种主题，以及恐慌贪婪与标普成分股数据请求失败时的提示。**经所有者要求 squash 合入 main，由既有「Deploy Protected Ooglex Pages」发布**（未改 Secrets、域名或生产配置）。

- 2026-10-26：数据中心（`/apps/data-hub/`）在四张分类卡里补回全部应用的可读预览。情绪与风险、指数与热力图、资产与回报、人物与公司仍是四张圆角卡片。每张卡片内部列出该类的原有模块（恐慌贪婪、宏观风险、美国金融风险、经济日历、标普500热力图、全球市场行情、全球经济图谱、资产市值榜、大类资产收益率、全球房价、富豪榜、公司市值、超级投资者、大模型评测、大学排名、专业与就业），各有预览数字、说明和更新时间，点进去仍是原来的页面。不再只留一行淡字链接。宽屏两列，759px 及更窄一列。FT 纸色、亮白和深色切换保留。标题「今日市场，一页读尽」和「15 个自动更新的实时数据应用」保留。**经所有者要求 squash 合入 main，由既有「Deploy Protected Ooglex Pages」发布**（未改 Secrets、域名或生产配置）。

- 2026-10-26：数据中心（`/apps/data-hub/`）按附图改成疏朗大数字卡片。标题为「今日市场，一页读尽」，副文仍是「15 个自动更新的实时数据应用 · 日期」。四张卡片（情绪与风险、指数与热力图、资产与回报、人物与公司）以大号读数为中心：恐慌贪婪与宏观风险、标普成分股家数与跨资产项数、资产市值榜第一名、全球首富身价与资产市值合计。数字仍取自各应用现有 `data.json`，不新造读数。附图里没有单独画出的入口留在卡片底部一行淡字链接，16 个应用都可点。桌面两列，759px 及更窄一列。FT 纸色、亮白和深色切换保留。**经所有者要求 squash 合入 main，由既有「Deploy Protected Ooglex Pages」发布**（未改 Secrets、域名或生产配置）。

- 2026-10-26：数据中心（`/apps/data-hub/`）改成方案 B「轻盈卡片」。标题「数据中心 · The Data Center／今日市场，一页读尽」和「15 个自动更新的实时数据应用」保留。16 个现有入口按四类装进圆角浮起卡片：情绪与风险（恐慌贪婪、宏观风险、美国金融风险、经济日历）、指数与热力图（标普500热力图、全球市场行情、全球经济图谱）、资产与回报（全球资产市值榜、大类资产收益率、全球房价）、人物与公司（富豪榜、公司市值、超级投资者、大模型评测、大学排名、专业与就业）。每张卡片有胶囊分类名，点进各应用的链接不变。原先通栏头版里的数字仍在对应应用预览里，不再单独占一条。宽屏两列，759px 及更窄一列。FT 纸色、亮白和深色切换保留。**经所有者要求 squash 合入 main，由既有「Deploy Protected Ooglex Pages」发布**（未改 Secrets、域名或生产配置）。

- 2026-10-26：游戏中心卡片同一行对齐。封面改成统一的 2:3 槽位，同一行海报的顶边和底边对齐。标题占两行高，介绍最多四行，多出来的用省略号。按钮单独放在卡片底边，不再被长短不一的介绍顶开。七个入口、标题、按钮文案和链接没改。宽屏仍是一行四张、第二行三张靠左；640px 起两列，更窄一列。**经所有者要求 squash 合入 main，由既有「Deploy Protected Ooglex Pages」发布**（未改 Secrets、域名或生产配置）。

- 2026-10-26：游戏中心（`/games/hub/`）七张卡片改成同一套竖版海报网格。宽屏（1100px 及以上）一行四张，第二行剩下三张靠左，宽度与第一行相同，不拉成通栏。中等宽度（640–1099px）一行两张，更窄时一张。页面内容最宽从 1000px 放到 1320px。海报按图片自身比例铺在卡片顶部，整张都显示；同一行卡片等高，按钮对齐。标题、介绍、按钮、链接和图片都没改。**经所有者要求 squash 合入 main，由既有「Deploy Protected Ooglex Pages」发布**（未改 Secrets、域名或生产配置）。

- 2026-10-26：投资雷达（`/apps/news-radar/`）在漏斗概览下增加「本轮扫描条目（全量可核对）」。正式入选仍只数 `items`（Day-07 为 0）。清单按二级存档、一级（例行／无增量）、否决／未发布／去重／禁源分组，共 13 条已点名主题；Tesla 按 Brief-05 候选 C02 列入，处置为「L1 候选／未入二级」，因为二级索引和一级摘要都没有给它定级。每条标明非正式入选、不计入正式入选、不计入终极结果。页上写明 L0「约 48」是公开源检索与页面核验次数，不是 48 条标题；去重 16 也只汇总已点名旧主题。四条二级存档并入这份清单，避免同一标题出现两遍。`archive` 仍留在 `data.json`。漏斗卡片数字未改。顶栏未改。**经所有者要求 squash 合入 main，由既有「Deploy Protected Ooglex Pages」发布**（未改 Secrets、域名或生产配置）。

- 2026-10-26：投资雷达（`/apps/news-radar/`）把本轮扫描列在页上。正式入选仍只数 `items`（Day-07 为 0），二级存档不并入、不计入该数字。新增始终展开的「本轮扫描／漏斗概览」（观察窗、L0 至四级漏斗数字、五个已扫描领域、路径 A／B／C 未达标与禁止凑条）。四条二级存档改为默认列出，并标明非正式入选、不计入正式入选、不计入终极结果；每条附一行未升级原因。`data.json` 增加 `scanOverview` 与存档 `whyNot`。顶栏标签未改。**经所有者要求 squash 合入 main，由既有「Deploy Protected Ooglex Pages」发布**（未改 Secrets、域名或生产配置）。

- 2026-10-26：新闻栏目五栏顶栏三个标签改名，链接不变。「全球要闻」改为「市场要闻」，「每日投研」改为「投研汇总」，「全球利率」改为「数据监测」。「简报」「投资雷达」未改。改动在仍使用这段顶栏的四个页面：`/apps/whats-latest/`、`/apps/news-brief/`、`/apps/news-radar/`、`/apps/research-board/`。各页标题、正文和 `data.json` 未改。`/apps/research-board/rates/` 自 2026-10-21 晨报整页替换后不再包含这五栏顶栏，本次没有改该页。**经所有者要求 squash 合入 main，由既有「Deploy Protected Ooglex Pages」发布**（未改 Secrets、域名或生产配置）。

- 2026-10-26：每日投研（`/apps/research-board/`）页顶改为「投研汇总 · Brief／雷达／WSJ／S2 已同步」。整包 `demo` 为 false 时不再显示「演示数据」，状态芯片改为「Brief／雷达／WSJ／S2 已同步」，也不再提示「数据文件未标记为演示数据」。`demo: true` 且仅 Brief／雷达对齐时，仍保留「WSJ/S2 仍为演示」。未改 `apps/research-board/rates/`，也未改 news-brief、news-radar、whats-latest 的 `data.json`。**经所有者要求 squash 合入 main，由既有「Deploy Protected Ooglex Pages」发布**（未改 Secrets、域名或生产配置）。

- 2026-10-26：每日投研（`/apps/research-board/`）与当日早更对齐。页顶改为「投研汇总 · Brief/雷达已同步当日 · WSJ/S2 仍为演示 · 非正式产品」。Brief 芯片从 `brief.header` 开头读取期号（本期 Brief-05），不再写死 Brief-03。雷达芯片在 `radar.selected` 为数字时用该值（本期 0），二级存档仍不计入 N。编号芯片改为「投研汇总」；Brief 与雷达已和数据日期对齐时，状态芯片显示「Brief/雷达已同步」，不再把整页说成停在 10-15 的 dig-001 静态包。WSJ／S2 仍是演示样例。首屏仍标「演示数据」（整包 `demo: true`）。未改 `apps/research-board/rates/`，也未改 news-brief、news-radar、whats-latest 的 `data.json`。**随本次合并进入 main，由既有「Deploy Protected Ooglex Pages」发布**（未改 Secrets、域名或生产配置）。

### 数据

- 2026-10-26：`apps/research-board/data.json` 整份替换为 WSJ／S2 已同步包。`demo` 为 false，`asOf` 与 `updatedAt` 均为 `2026-10-26`。WSJ 为 CIO 收盘会话 2026-10-23（周五；DJIA −1.23% 等），不再使用 10-14 演示模板。S2 表为 Day-02 至 Day-07，状态均为「待用户确认」。Brief-05 与雷达 Day-07（正式入选 N=0）保留。研究用，非投资建议。

- 2026-10-26：`apps/research-board/data.json` 换为与当日 Brief-05／Day-07 同源的看板包。`asOf` 与 `updatedAt` 均为 `2026-10-26`（CST）。Brief 8 条，雷达正式入选 `selected` 为 0，二级存档 4 条。WSJ／S2 仍为 dig-001 演示样例，文件内已注明。研究用，非投资建议。

### 新增

- 2026-10-25：流光播放器增加五张已发行原创专辑（艺人：流光）：《哦，桂林》《家乡东平》《徐庄》《大宋不夜城》《泰安，泰安 (Power Rap版)》。音频与封面在 `apps/music-player/media/<专辑编号>/`（`<编号>.mp3` 与 `cover.jpg`），时长分别为 267、273、218、250、175 秒。`data/catalog.json` 把这五张列在《黑金夜》之后、两张演示专辑之前，`released: true`、`demo: false`，不附 Kevin MacLeod 许可字段。《黑金夜》《流光速写》《晨间小品》保留。App 专区登记表与 APK 未改。未部署。

- 2026-10-25：流光播放器增加已发行原创专辑《黑金夜》（艺人：流光）。音频与封面在 `apps/music-player/media/heijinye/`（`heijinye.mp3` 约 152 秒，`cover.jpg`），`data/catalog.json` 将该专辑列在最前，`released: true`、`demo: false`，不附 Kevin MacLeod 许可字段。《流光速写》《晨间小品》演示样例保留。整份清单的 `demo` 改为 `false`（不再是全部演示）。App 专区登记表与缓存指纹未改。未部署。

### 修改

- 2026-10-25：游戏中心（`/games/hub/`）底部三张卡片换成竖版海报，版式与上方海报卡相同（`.cover.cv-poster` 加真实图片，不再用渐变和表情图标）。GTA Vice City 为 `games/hub/img/gta-vice-city-poster.webp`（800×1200）。原图是 1200×630 横图，取中间两名角色，并向上延续夕阳天空，收成与《都会人生》相同的 2:3。红色警戒 2 为 `games/hub/img/red-alert-poster.webp`（800×1200，由 600×900 放大）。暗黑破坏神卡片用所有者提供的《暗黑破坏神 III》封面 `games/hub/img/diablo-poster.webp`（748×1068）；卡片标题和链接仍是暗黑破坏神 IV 官方入口。三张卡片的标题、介绍、按钮和链接未改。未部署。

- 2026-10-25：流光播放器八张专辑的名称改为英文。单曲专辑的曲名与专辑名相同：Black Gold Night、Guilin Drift、Dongping Homecoming、Xuzhuang Lane、Song City After Dark、Taian Power。演示专辑改为 Liuguang Sketches、Morning Pieces，里面的曲名仍是 Kevin MacLeod 原题。艺人「流光」和 Kevin MacLeod、音频路径、时长、演示标记都没改。《Taian Power》封面由泰安站照片换成深色青紫霓虹曲线，文件仍是 `apps/music-player/media/taian-power-rap/cover.jpg`。`catalog.json` 的 `updatedAt` 改为 `2026-10-25T16:24:34Z`。登记表和 APK 未改。未部署。

- 2026-10-25：流光播放器（`/apps/music-player/`）改成播放页。去掉页顶「首页」「App 专区」「安装说明」。主画面是圆形唱片封面、曲名、艺人、进度（已播放 / 剩余）和播控（播放、上一首、下一首、循环、随机、音量、歌单）；专辑仍在下方点选。演示与 CC BY 4.0 署名收成一行可展开说明。不自动播放，曲目、清单和站长发行流程不变。未部署。

- 2026-10-25：环球实景换上正式圆形日落棕榈剪影 logo（任务 cams-001）。原样替换 `apps/global-cams/icons/` 下的 `icon.svg`、`icon-192.png`、`icon-512.png`、`icon-512-maskable.png`，以及 `apps/global-cams/apple-touch-icon.png`。登记表图标路径仍是 `/apps/global-cams/icons/icon.svg`（只换文件）。首页与 App 专区的缓存指纹改为 `registry.js?v=20261025a`。调试版 APK 已用同一套 Android 启动图标重打，原样替换 `apps/global-cams/download/ooglex-cams.apk`（4057429 字节；sha256 `efdb5dc25b95401661513c110c8c06c5f574a90dfdfbfb3137e35b5d4ef686a6`；包名仍为 `com.ooglex.cams001`；`versionName` 1.0，`versionCode` 1；`minSdk` 22；仍是 Android 调试证书签名，`debuggable=true`）。下载页与专区说明页的大小说明改为约 3.9 MB。下载页大图仍指向 `../icons/icon-512.png`，专区说明页大图仍指向 `/apps/global-cams/icons/icon.svg`。未上架应用商店，没有付费签名，也没有 IPA。Service Worker 升到 `gc-v3`，已安装的网页版不再继续用外壳缓存里的旧图标。A3/A4 真机仍待 Luqin。未部署。

### 新增

- 2026-10-25：流光播放器增加可下载的 Android 调试版 APK。安装包为 `apps/music-player/download/ooglex-music.apk`（3747877 字节，约 3.6 MB；sha256 `3036f25c2bbfb01583eb950349a34f134429921962971c629e09b1ce8b43e093`；包名 `com.ooglex.music001`；`versionName` 1.0，`versionCode` 1；`minSdk` 22；Android 调试证书签名，`debuggable=true`）。Capacitor 6 外壳，`server.url` 指向 `https://www.ooglex.com/apps/music-player/`。未上架应用商店，没有付费签名，也没有 IPA。新增下载页 `/apps/music-player/download/`：主按钮下载 `ooglex-music.apk`，写明约 3.6 MB、调试签名、包名和未知来源安装步骤，可回网页版 `/apps/music-player/`，并可打开专区说明页。`apps/app-zone/registry.js` 中 `music-player` 改为 `platform: "android"`、`href` 指向下载页；图标仍是 `/apps/music-player/icons/icon.svg`。首页与专区页缓存指纹改为 `registry.js?v=20261025c`。`/apps/app-zone/music-player/` 主按钮改为下载同一 APK，类型改为安卓可下载，仍保留打开网页版和 iPhone 用 Safari 添加到主屏幕的说明。sitemap 增加下载页。下载页标了 `data-ooglex-native-preview`，安装步骤和 iPhone 说明不会被未登录的 10% 预览挡住。播放器本身没有 Service Worker，下载页和 APK 不另做缓存。未部署。

- 2026-10-25：App 专区增加网页「流光播放器」（`/apps/music-player/`）。可以播放、暂停、上一首、下一首、拖动进度和调节音量；主路径是专辑列表和专辑曲目，不自动播放。预置《流光速写》《晨间小品》共 5 首，是 Kevin MacLeod（incompetech.com）CC BY 4.0 原曲裁成的约 28 秒短样，页内标明演示 / 免版税样例和署名。站长页在 `/apps/music-player/admin/`，用单独的轻量口令门；草稿留在本机 localStorage 与 IndexedDB，可用会话里的 GitHub 细粒度令牌提交到指定分支，或导出待发布 zip。令牌不进仓库。`apps/app-zone/registry.js` 登记 `music-player`（`platform: "web"`）。首页与专区页缓存指纹改为 `registry.js?v=20261025b`。sitemap 增加播放器与说明页，管理页不进 sitemap。未部署。

- 2026-10-24：环球实景增加可下载的 Android 调试版 APK（任务 cams-001）。安装包为 `apps/global-cams/download/ooglex-cams.apk`（约 3.6 MB；包名 `com.ooglex.cams001`；`versionName` 1.0，`versionCode` 1；`minSdk` 22；Android 调试证书签名，`debuggable=true`）。未上架应用商店，没有付费签名，也没有 IPA。新增下载页 `/apps/global-cams/download/`：主按钮「下载 Android APK」，写明未知来源安装步骤，保留打开网页版 `/apps/global-cams/`，并保留 iPhone / iPad 用 Safari 添加到主屏幕的说明。`apps/app-zone/registry.js` 中 `global-cams` 改为 `platform: "android"`、`href` 指向下载页；首页与专区页缓存指纹改为 `registry.js?v=20261024b`。`/apps/app-zone/global-cams/` 主按钮改为下载同一 APK，类型改为安卓可下载，仍保留打开网页版和 iOS 说明。sitemap 增加下载页。下载页标了 `data-ooglex-native-preview`，安装步骤和 iPhone 说明不会被未登录的 10% 预览挡住（与 App 专区说明页相同）。Service Worker 升到 `gc-v2`，下载页和 APK 不进缓存，避免把下载页写进应用外壳。网页版「安装 App」在浏览器不能一键安装时改去下载页。未部署。

- 2026-10-24：环球实景做成可安装的网页 App（PWA，与环球TV同一做法），并放进 App 专区。`/apps/global-cams/` 新增 `manifest.webmanifest`、`sw.js`（只缓存本应用外壳与共用的地球纹理 / globe.gl；视频库清单和视频等跨域请求一律直连不缓存；备用清单网络优先）、新图标（地球 + 视频窗口 + 金色选中圈，含 192 / 512 / maskable / apple-touch 四种 PNG）；页面左上角加「📲 安装 App」：支持一键安装的浏览器直接弹安装框，其他浏览器（如 iPhone Safari）跳到安装说明页，已安装后以独立窗口打开时不显示。新增安装说明页 `/apps/app-zone/global-cams/`（写明视频为预录的公开许可素材、不是实时直播，每天自动轮换约 150 个窗口）；`apps/app-zone/registry.js` 登记 `global-cams`，首页与专区页的 `registry.js?v=20261024`；sitemap 加一条；`docs/APP_ZONE.md` 表格同步。删除方法：删掉上述新文件、registry 中这一项和 sitemap 中这一行即可，原页面功能不受影响。**已上线**（所有者说「上线」；合并提交 `4ab2dc1`，Deploy Protected Ooglex Pages 运行 40104236042 成功，含上线后环球实景核验）。

- 2026-10-21：新增「财务桑基」试点，公开路径 `/apps/financial-sankey/`。输入美股代码后画最新年报的利润表、资产负债表、现金流量表，并可切换最近一季。科目来自 SEC EDGAR 公开 companyfacts（US-GAAP），不使用付费终端，也不需要密钥。浏览器不能给 `data.sec.gov` 发带 User-Agent 的跨域请求（响应没有 CORS），因此页面会先尝试直连，失败后对 NVDA、MSFT 使用 2026-10-21 从 companyfacts 截取的真实摘录，并标明摘录时间；其他代码可在本地打开 SEC JSON，仍走同一套绘图。轧差、缺失科目和季报现金流量的年初至今口径会写在图下。未放入「最新消息」顶栏：那一排是五个新闻栏目，按 360px 不横向溢出排过，财务桑基不是新闻栏目。未部署。

- 2026-10-21：新增财务桑基 SEC companyfacts 代理 Worker（`workers/sec-companyfacts/`）及部署工作流。只转发 10 位 CIK 的 companyfacts，带 User-Agent、频率限制和 6 小时缓存。未部署。

### 修改

- 2026-10-23：标普500热力图（`/apps/heatmap/`）顶栏在「财务桑基」之后增加「SEC 申报」，链到 SEC EDGAR 全文检索（https://www.sec.gov/edgar/search/），在新标签页打开。样式与现有顶栏按钮相同。英文界面译为 SEC Filings。这条译文写在共享词条文件里，因此引用该文件的页面只更新了缓存指纹，功能不变。不改热力图数据、主题切换和其他应用。未部署。

- 2026-10-21：财务桑基的利润表可以画银行和保险结构。花旗、美国银行、摩根大通这类公司按利息收入、利息支出、净利息收入、非利息收支、信贷拨备、税前利润、所得税和净利润作图；保险按已赚保费、净投资收益和给付费用作图。苹果、英伟达、微软仍走原来的毛利结构。对不上这些结构时，明细表展开已识别科目，并写明数据已经取到、是结构还不能画，而不是没取到数。页脚的限制说明已改。未部署。

- 2026-10-21：标普500热力图（`/apps/heatmap/`）顶栏在现有「全球市场行情」「全球公司榜」「金融终端」之后增加「财务桑基」，链到已上线的 `/apps/financial-sankey/`。英文界面沿用同一套顶栏词条，译为 Financial Sankey。只加这一处入口，不改热力图数据、财务桑基取数，也不改「最新消息」自动列表。未部署。

- 2026-10-21：财务桑基一次「生成」同时展示利润表、资产负债表、现金流量表三张图，并在页上写明 SEC companyfacts 来源和报告期。空代码、查无此代码（如 ZZZZZ）、以及 SEC 或网络失败都给出中文提示；后一种可以点「重试」，不会把英文异常原文显示出来。打开页面不再自动拉取 NVDA，除非地址里带了 `ticker`。未部署。

- 2026-10-21：财务桑基改为经本站代理读取 SEC companyfacts。页面先请求同源路径 `/apps/financial-sankey/companyfacts/CIK##########.json`，再请求 `https://sec-facts.ooglex.com/companyfacts/CIK##########.json`，最后才尝试浏览器直连。代理只转发 `data.sec.gov` 上 10 位 CIK 的 companyfacts，User-Agent 声明本站身份（联系方式来自仓库变量 `SEC_CONTACT`，没有则用站点 URL，不把邮箱写入 Git），并按 IP / 上游频率限制；成功响应缓存 6 小时，不标成实时行情。NVDA、MSFT 摘录只在代理和直连都失败时使用，本地 JSON 仍可打开。主站 `www` 仍是 GitHub Pages 灰云，这次没有改 DNS，也没有改「最新消息」管道。Worker 要等合并到 `main` 后由工作流部署。未部署。

### 修复

- 2026-10-26：登录后部分板块仍显示 10% 预览，墙上写「当前网络连不上会员服务」（所有者手机截图：宏观风险监测）。**排查结论**：受影响的是走会员接口的 5 个板块 8 个页面（宏观风险监测、全球产业链两页、富豪榜、金融专栏三页、最新消息）；其余 35 个 `/apps/` 页面走通用 10% 门，另有 13 个页面（如新闻简报、新闻雷达、研究看板、App 专区与下载页）标记为原生页面、对所有人完整公开，不受影响。**原因**：登录 token 约 1 小时过期，打开页面时要先续期；上一版续期直连 `supabase.co`，在大陆移动网络下常常很慢，续期 + 会员校验超过 4 秒的等待上限，页面就按「连不上」退回预览。用修改前的构建复现：登录已过期且 `supabase.co` 挂住时，宏观风险页出现与截图完全相同的提示。**修复**：会员 Worker 新增 `POST /v1/auth/refresh`，在服务端转发 Supabase 续期（只转发不存储；请求体 ≤ 4KB、令牌 ≤ 512 字符；Supabase 拒绝 → 401、限流 → 429、连不上 → 503）；`auth-session.js`（v2）先经 `pro-api.ooglex.com` 续期，连不上才直连 Supabase，续期被明确拒绝时不换路重试；通用门（`access-gate.js` V15）同时向会员接口和 Supabase 校验登录，谁先给出明确答案用谁；会员板块已登录用户的等待上限由 4 秒放宽到 8 秒，超时先显示预览，后台再试两次，拿到完整权限后自动重新加载一次（同页 10 分钟内最多一次）；预览墙按原因区分：连不上时按钮为「重新加载」，登录真失效时提示「登录状态已失效」并给「重新登录」；墙底说明由「不会发送给 FREE 浏览器」改为「不会发送给未登录浏览器」。脚本版本：`auth-session.js?v=2`、`pro-rich-data.js?v=5`、`pro-finance-column.js?v=3`、`pro-billionaires.js?v=3`，`theme.js` 内加载器 `20261026-proapi`；大陆网络校验 `verify-cn.mjs` 的闸门预算同步为 8 秒。**实测**：Worker 续期接口单元测试 11 项通过（含发现并修正新路由被全局「只允许 GET」拦截的问题）；浏览器模拟（登录已过期 + `supabase.co` 挂住 + 会员接口可达）下，修改后宏观风险、产业链、富豪榜、金融专栏均显示「已登录 · FULL」、最新消息取到完整数据、数据中心解锁；会员接口首次响应慢 10 秒时先预览、随后自动重新加载一次并显示完整数据；续期被拒时提示重新登录；未登录访客仍为 10% 且不请求会员接口；PRO 防泄露校验与大陆网络 5 个场景通过。限制：如果手机连 `pro-api.ooglex.com` 本身也连不上，完整数据仍拿不到（完整数据只存在会员服务里），页面会如实显示「重新加载」。**已上线**（所有者说「上线」；合并提交 `28ecd8c`，Deploy Protected Ooglex Pages 运行 40338935450 与 Deploy PRO API 运行 40338935387 均成功）。

- 2026-10-24：环球实景改用环球TV的「中央照准圈」操作（所有者反馈上一版「还是不行」，要求和环球TV一样）。上一版让黄色小圈跟着选中的点走；环球TV的做法是**圆圈固定在地球正中**，拖动地球把蓝点转进圈内，拖动中提示「松手观看：窗口名」，松手后吸附到圈中心最近的窗口（900 公里内，与环球TV相同）并播放，圈内没有窗口时松手不切换。点蓝点、点列表、上一个 / 下一个、随机仍可用，并会把该窗口转到圈中；滚轮缩放或单击不会触发吸附。去掉上一版的跟随小圈；选中的点放大、加高并显示为金色。`app.js?v=16`，Service Worker 版本 `gc-v2`；校验脚本与上线后核验改查中央照准圈与松手吸附。实测（无头 Chromium，150 个测试窗口，360 / 768 / 1280 三种宽度）：圆圈位于地球正中（偏差 < 0.01 像素）；每种宽度各拖动若干次，圈内有窗口时拖动中都有提示、松手都吸附并播放该窗口且落在圈中心 5 公里内，圈内无窗口时松手均不切换；点列表、滚轮缩放、横向溢出、脚本错误检查全部通过。**已上线**（所有者说「上线」；合并提交 `c63cd21`，Deploy Protected Ooglex Pages 运行 40107031545 成功，含上线后环球实景核验）。

- 2026-10-24：环球实景（`/apps/global-cams/`）转动不顺、黄色选中圈框不住点位。原因：选中圈是叠在地球上方的普通网页元素，只在拖动事件里按坐标挪一次；点列表或「上一个 / 下一个」触发的 0.65 秒飞行动画不发拖动事件，圈停在原地直到动画结束才跳过去；拖动又带惯性滑行，圈也会慢半拍。修复：选中圈改为 globe.gl 的 HTML 图层元素，由地球每一帧渲染时同步定位，转到背面自动隐藏；与环球TV一致关掉松手后的惯性滑行；点位网格改用 6 边（与环球TV相同）；视图中心坐标每帧最多刷新一次。实测（无头 Chromium，每帧对比选中圈中心与点位真实投影）：飞行动画中偏差由最大 463 像素（1280 宽）/ 183 像素（390 宽）降为 0，拖动中由最大 3.5 像素降为 0。`app.js?v=15`；校验脚本与上线后核验改为检查新的同步方式。**已上线**（所有者说「上线」；合并提交 `4ab2dc1`，Deploy Protected Ooglex Pages 运行 40104236042 成功，含上线后环球实景核验）。

- 2026-10-24：已登录用户有时仍只看到 10% 预览（数据中心等应用页）。原因有两个：① Supabase 登录 token 约 1 小时过期，只有账户页加载的 supabase-js 会自动续期；登录一小时后只浏览应用页时，权限校验拿着过期 token 被拒，已登录用户被当成访客。② 产业链、宏观风险、富豪榜、金融专栏四个板块的 Worker 只给 PRO 方案完整数据，FREE 账户登录后仍是预览，与「未登录 10%、登录 100%」的规则不符。修复：新增 `assets/auth-session.js`，token 临近过期时用 refresh_token 向 Supabase 换新 token 并写回同一存储键（只用公开 publishable key）；`access-gate.js`（通用应用页，V14）与 `pro-access.js`（会员 API，v=7）都先续期再校验；通用页在 Supabase 暂时连不上、但本地 token 仍在有效期内时按已登录处理，token 已过期则仍按预览；在另一标签页登录后本页自动解除预览。Worker 五个产品全部改为只校验登录会话（`signedInFull`），不看订阅方案；角标显示「已登录 · FULL」；付费墙文案去掉「升级 PRO」。`account/schema.sql` 与新迁移 `20261024_signed_in_full_all_products.sql` 同步把 free 档记为 `full`（执行与否不影响 Worker 生效）。构建与校验脚本加入 `auth-session.js` 并要求它先于 `pro-access.js` 加载。**已上线**（所有者说「上线」；合并提交 `494c0eb`，Deploy Protected Ooglex Pages #1791 与 Deploy PRO API #402 均成功）。科技领袖、环球TV 等密码板块未改动；PRO / PRO+ 等级保留，暂与 FREE 相同，以后启用收费时再恢复门槛。

### 修改

- 2026-10-17：「App 专区」改版为图标墙。首页 `#app-zone` 去掉文字说明行，只显示 App 图标（圆角方形，渐变细边的面板，标题样式与上方「工具与游戏」一致以便衔接），右上角「全部 App →」进入新增的专区页 `/apps/app-zone/`（同样只显示图标，网格自适应，手机每行 4 个，为将来上百个 App 预留）；点图标进入各 App 的单独下载/安装页。检查全站后收录现有全部 4 个可安装 App：OOGLE X · 科技领袖（安卓，`/apps/tech-leaders/app/`）、环球电波（安卓，`/apps/radio/download/`）、环球TV 与万象智聊（网页 App，新增安装说明页 `/apps/app-zone/tv/`、`/apps/app-zone/ai-chat/`）。图标列表统一由 `apps/app-zone/registry.js` 登记渲染；App 名称作为无障碍名称与悬停提示。新增 OOGLE X 方形图标 `apps/app-zone/icons/oogle-x.svg`；sitemap 增加 3 个新页面；`docs/APP_ZONE.md` 更新新增 App 的步骤。经所有者要求上线。

### 新增

- 2026-10-17：首页新增「App 专区」（`#app-zone`，导航新增「App」），作为以后新创意点子做成 App 的固定位置；首个条目为「OOGLE X · 科技领袖」安卓应用（链接到现有下载页 `/apps/tech-leaders/app/`），带中英文文案。新增 `docs/APP_ZONE.md` 说明如何往专区里加新 App 与回退方法。经所有者要求上线。

### 修改

- 2026-10-16：科技领袖推文历史上限按账号区分。高频账号最多保留 300 条，其他账号 100 条。马斯克固定按高频处理，其余账号最新 100 条覆盖不到 7 天的也自动按高频处理。规则不变：新帖与历史按 id 合并、按时间从新到旧排序，超出上限就从最旧的一端删掉同样条数；不足上限的继续累积。服务器、每日 GitHub 回填和页面使用同一规则。free-feed 新增返回 `history_cap`，`limit` 上限提到 300；深取过 100 条的缓存可直接满足 300 条的请求（更多历史靠累积）。页面「加载更多」最多到 300 条，并按 `history_cap` 判断是否到底；服务器已给出全部历史时，直接显示「已显示全部 N 条公开动态」，不再多余重试。未部署。

### 修复

- 2026-10-16：科技领袖历史回填首次运行失败：脚本要求 `CLOUDFLARE_ACCOUNT_ID`，但仓库里这个 Secret 为空（部署流程也不依赖它，wrangler 会按令牌自动识别账号），巡检跑完约 12 分钟后才报错，没有写入任何数据。现在回填只要求 `CLOUDFLARE_API_TOKEN`，并在启动时就检查。未部署。

### 修复

- 2026-10-16：科技领袖很多人物只显示十几到几十条推文（如库克 10 条、黄仁勋 15 条、马斯克 31 条），没有保留更早的历史。实测（GitHub Actions 对全部 601 个本人账号各深取 100 条）：上游公开源可取到的条数中位数为 63，574 个可取到（≥50 条的 371 个；库克 96、苏姿丰 90、奥尔特曼 74）；但线上 Worker 从 Cloudflare 机房向上游翻页常被限流，只拿到十几条；服务器缓存还只保留当次返回的帖子，更早的会被覆盖。现在：① 历史帖子长期保留，新帖子与历史按 id 合并（新数据优先，最多 100 条）；② 记住每个账号曾经深取过的条数，首屏的浅刷新不会把它降回去，「加载更多」直接用缓存立即返回；③ 每天的公开动态巡检在 GitHub Actions 中对全部账号深取最多 100 条，并用现有 Cloudflare 部署凭据经 `wrangler r2 object get/put` 合并写回线上 R2（只增不删，只在 main 上写）；④ 新增 Worker 定时任务（Cron Trigger，每 10 分钟刷新 8 个账号的最新帖子并合并历史，约半天轮完全部账号），打开任何人物时服务器都有较新的缓存可立即返回。部署流程从名录生成账号列表 `tech-leaders/free-feed/refresh-handles.json` 上传到 R2；轮换进度写在 `tech-leaders/free-feed/refresh-cursor.json`。费用：Cron Trigger 不另收费，每次运行约 10–20 个上游请求；删除方法：去掉 `wrangler.toml` 的 `[triggers]` 段并重新部署，巡检去掉 `--backfill-r2`。限制：上游给不出的更早历史无法补全，例如黄仁勋上游只有 15 条，马斯克发帖极多，100 条也只覆盖约 2 天；27 个账号上游暂时取不到。未部署。

### 新增

- 2026-10-16：公开动态巡检支持 `--posts`（每日默认 100，同时检查历史深度）和 `--backfill-r2`；报告上传为运行产物，并在日志中输出每个账号的条数、最早和最新日期。巡检超时放宽到 75 分钟。

### 修复

- 2026-10-16：马斯克等人物页面只显示几条推文，「加载更多」显示「暂时没有更早的动态」，取不到更早的帖子（以前可看到约 100 条）。原因：① 服务器向上游公开源逐页取更早帖子时，第 2 页以后任一页超时都会让整次请求失败，第一页已取到的 20 条也一起丢掉，只能退回很小的旧缓存（本地复现：只返回 10 条）；遇到一次限流就停在 20 条；② 页面后台预取人物栏可见头像时会触发上游请求，打开页面就对上游发出一串请求，更容易被限流。现在：逐页取时，失败的页隔 0.6 秒重试一次（翻页超时 5 秒），仍失败就保留已取到的页；预取改为只读服务器缓存（新增 `cached_only=1`，不访问上游，没有缓存返回 404），并按数据实际抓取时间记入本机缓存；「加载更多」第一次没取到更早内容时，2.5 秒后自动再取一次，期间显示「正在加载更早的动态…」。模拟测试：第 2 页一次限流时由 20 条变为 100 条；后续页一直失败时由 10 条变为 20 条。未部署。

### 修复

- 2026-10-16：科技领袖「加载更多 10 条」连续点两下后，下面就没有推文了，按钮也消失。旧版本地已复现。原因：① 服务器每次例行刷新只取最新 10–20 条，会覆盖已缓存的更早历史，「加载更多」只能再去上游逐页翻，常常取不到新内容；② 页面在后台加载没有带回新推文时，按钮仍显示「加载更多 10 条」，第二次仍没有新内容就直接把按钮移除，看起来像推文消失了。现在：服务器把新取到的帖子与 12 小时内的缓存历史按 id 合并（新数据优先，最多 100 条），例行刷新不再丢掉更早的帖子，「加载更多」多数可直接从缓存返回；页面在没有更早内容时显示「暂时没有更早的动态，点此再试一次」，确实到底时显示「已显示全部 N 条公开动态」或「已显示最近 100 条公开动态」，不再让按钮消失。未部署。

### 修改

- 2026-10-16：在 OOGLE X 安卓应用内打开科技领袖页面时，隐藏左上角的「← Ooglex」返回链接；顶部的「PUBLIC COMPANY LEADERS」标签移到左侧，不再和右上角的主题按钮重叠。页面通过 User-Agent 中的 `OoglexApp/` 识别应用内打开，在首屏渲染前就加上标记，不会先闪一下再消失。在网页中打开时，返回链接保持不变。App 不用重新安装。未部署。

### 修改

- 2026-10-16：科技领袖安卓应用改名为「OOGLE X」，换用新图标：黑色背景、白色光晕圆环，中间是白色「OX」字母组合。所有者提供的参考图是 X（原推特）的商标标志，经所有者确认，改用同风格的原创图标，不使用 X 商标图形。下载页的标题、图标和安装说明，以及 Release 标题同步更新。包名和签名不变，已安装的旧版可直接覆盖升级。未部署。

### 修复

- 2026-10-16：科技领袖随机点头像时，有时卡在「正在通过 X 官方组件加载 @xxx 的时间线…」或「暂时无法获取」（如苏姿丰，实际该账号动态可正常获取）。原因：① 点了 A 又很快点 B 时，A 较慢的请求随后失败，会把 B 已在加载或已显示的动态换成 X 官方组件——旧版本地已复现；② 动态请求偶发失败一次就直接退回 X 官方组件，国内网络下 X 组件只会一直挂起；③ 点开新人物都要现场请求。现在：已切换到别的人物时，旧请求的结果和失败一律不再改动页面；动态请求失败隔 0.6 秒自动重试一次；X 组件脚本 5 秒未加载完即给出「暂时无法获取」与重新加载按钮；人物栏中看得到的头像在后台预取动态（首屏显示后 1.5 秒开始，每页最多 24 位、同时 2 个请求），点开时直接显示；本机动态缓存最多保留 40 位人物。测试：快速切换后正确显示后点的人物；预取后点开 83ms 出现推文（原约 0.6 秒以上）；偶发一次 502 后正常显示；动态源故障且 X 不通时约 7 秒给出提示（原约 11 秒）。未部署。

### 修复

- 2026-10-16：科技领袖页面（含安卓 App）打开慢、长时间显示「加载中」或「正在通过 X 官方组件加载…」。原因：① 打开时按「核对密码会话 → 下载并解析约 1.8MB 名录 → 请求动态」逐个等待；② 服务器动态缓存超过 10 分钟就要当场向上游公开源取数，常需 1–4 秒，上游偶发失败时直接报错；③ 动态取不到时退回 X 官方组件，在无法连接 X 的网络里要等满 25 秒才提示。现在：名录与动态请求和会话核对同时发出（记住最近看过人物的账号，不必等名录）；名录在本页只解析一次；服务器对 12 小时内的缓存先立即返回、后台再刷新（马斯克为 10 分钟内），同一账号同一时间只刷新一次；上游两路都失败时隔 0.4 秒重试一次；X 官方组件最多等 10 秒。本地模拟网络延迟测试（会话 0.4 秒、名录 0.7 秒、动态 0.9 秒）：重新打开 App 到出现推文由约 2.4 秒降到约 1.1–1.4 秒，首次打开由约 2.5 秒降到约 1.8 秒；动态源故障且无法连接 X 时，由约 27 秒降到约 12 秒给出明确提示。未部署。

### 修复

- 2026-10-15：「Tech Leaders Page Gate」自动检查在每次上线后都报失败（#312–#314）。原因：科技领袖名单 `leaders.json` 加访问密码后不再公开发布，页面也改为经密码门 API 读取名单，而检查仍去网站读公开的 `leaders.json`、找旧的 `./leaders.json` 读取代码。现在改为：线上页面的「N 公开账号」与本次提交仓库里的名单核对；线上 `leaders.json` 必须返回 404（若能公开访问则立即判失败，防止名单泄露）；读取代码标记更新为密码门 API；等待部署改为最多 60 次 × 10 秒。只改检查流程，不影响网站。未部署（检查流程随合并生效）。

### 修复

- 2026-10-15：科技领袖推文中文翻译有延迟、点「加载更多 10 条」后要等很久才变中文。原因：服务器把一批 8 条逐条（长推文逐段）翻译，一批耗时是各条相加；页面同一时间只发一个请求，且只翻译滚动到附近的推文。现在：服务器一批内并行翻译（耗时约等于最慢的一条，每日上限的计数在并行时仍准确）；页面每批 6 条、最多同时 3 个请求，已显示的推文全部从上到下排队；中文模式下提前在后台翻译下一批「加载更多」会显示的推文，点开时直接是中文；译文在本机浏览器保存最近 400 条，刷新或再次打开直接显示，不再请求。翻译失败或今日额度用完时停止后台预取。未部署。

### 新增

- 2026-10-15：科技领袖推文「原文 / 中文」切换。页面搜索框下方新增切换按钮（选择会记住）；选「中文」后，推文和引用帖正文显示中文机器翻译，并带「机器翻译」标签与「中文为机器翻译，仅供参考，以原文为准」提示；只翻译滚动到附近的推文（每批最多 8 条），中文推文不翻译，链接保持原文；翻译失败时显示「暂时无法翻译，显示原文。」，再次切换会重试。后端新增 `POST /v1/tech-leaders/translate`（需科技领袖访问密码会话；每次最多 8 段、每段最多 2400 字），使用 Cloudflare Workers AI `@cf/meta/m2m100-1.2b`（与「最新消息」翻译同一模型），结果按原文 SHA-256 缓存在 R2 `tech-leaders/translate/v1/`，同一条推文只翻译一次。每日上限：每天（UTC，即北京时间 8:00 重置）最多新翻译 1000 条推文，命中缓存不计数，计数存 R2 `tech-leaders/translate/usage/日期.json`，可用 `TECH_TRANSLATE_DAILY_LIMIT` 变量调整；达到上限后新推文显示「今日翻译额度已用完，显示原文；明天（北京时间 8:00）恢复。」，已翻译过的照常显示中文；计数为读-加-写，并发时可能略超几条。`wrangler.toml` 新增 `[ai]` 绑定 `AI`。费用风险：Workers AI 按调用量计费（免费额度内为 0），有缓存与条数上限；删除方法：移除 `[ai]` 绑定与该路由，页面会显示翻译不可用并回退原文。未部署。

### 修复

- 2026-10-15：科技领袖「加载更多 10 条」卡顿：首屏后约 0.65 秒会在后台请求最多 100 条动态（可能需要数秒），期间按钮被锁成「正在准备更多…」，即使本地已有可显示的帖子；数据到达后还要再点一次；一次失败或超时会让按钮永久消失。现在本地有帖子就立即显示；本地看完时自动等待并在数据到达后直接接上；失败显示「加载失败，点此重试」，连续两次失败才停止；已显示的帖子按 id 去重，合并后台结果时不会重复或跳过；每批帖子一次性插入页面。媒体：有封面的视频不再预加载数据，GIF 只在进入屏幕时播放、离开时暂停，减少一批多条时的卡顿。未部署。

### 修复

- 2026-10-15：科技领袖密码门的卡片在手机上向右偏、右边被裁掉：遮罩用 grid 居中、卡片宽度按百分比计算，窄屏上卡片撑到 430px 超出右边界。改为 flex 居中、卡片最大 400px、左右各留 16px（含刘海安全区），并重新排版：顶部 Ooglex 圆点标识、标题与说明居中、输入框与「进入」按钮上下排列、均为 48px 高；输入框字号 16px，避免手机聚焦时自动放大页面；按钮与输入框随深色/浅色主题切换配色；「返回首页」为 44px 可点区域。未部署。

### 修复

- 2026-10-15：科技领袖安卓应用下载页把 14 KB 的安装包显示成「0.0 MB」；小于 1 MB 时改为按 KB 显示。另：首个正式签名版本 1.0.2（证书 CN=Ooglex Tech Leaders）已发布到 Release 并复制到 `/apps/tech-leaders/app/`。

### 新增

- 2026-10-15：「科技领袖实时动态流」安卓应用。`android/tech-leaders/` 为原生 WebView 外壳（无第三方依赖，Android 7.0+，仅联网权限），打开 `https://www.ooglex.com/apps/tech-leaders/`，站内链接留在应用内、外部链接交给系统浏览器，显式允许 `pro-api.ooglex.com` 的密码门会话 Cookie。GitHub Actions（`android-tech-leaders.yml`）构建 APK，main 分支发布到 GitHub Release；网站部署时把安装包复制到 `/apps/tech-leaders/app/`，新增中文下载页（版本、大小、SHA-256、安装步骤、iPhone 与应用内提示），科技领袖页新增「安卓 App 下载」入口（应用内自动隐藏）。未配置签名 Secrets 时使用调试签名，正式签名需所有者按 `docs/ANDROID_TECH_LEADERS.md` 配置。公开站构建排除 `android/` 源码目录。

### 修改

- 2026-10-15：科技领袖分享面板不再出现「微信」字样：「微信卡片分享」改为「网页卡片分享」，副标题与提示文字同步改为「网页卡片」（主页与单帖页）；功能不变。未部署。

### 新增

- 2026-10-15：科技领袖公开动态日检（`.github/workflows/tech-leaders-free-feed-audit.yml` + `scripts/tech-leaders/audit_free_feed.mjs`）。每天 01:43 UTC 对名录中全部本人公开 X 账号逐个检查能否取到公开动态，结果写入 `data/tech-leaders/free_feed_health.json`（总数、成功/失败数、失败原因统计、逐账号明细、最新一条距今天数），并在运行摘要里列出取不到动态的账号。检查直接在 Actions 中运行线上同一份 `worker.js` 的 free-feed 逻辑（内存存储、一次性本地密钥），不调用线上 Worker、不需要新增任何 Secret、不改动线上缓存或用户会话。GitHub 机房与 Cloudflare 边缘的网络可能略有差异，结果作为排查依据。经所有者批准上线。
- 2026-10-15：日检改进：请求走 Worker 完整取数路径（`limit=21`），失败时记录 X 官方源与 fxtwitter 各自的状态；首轮失败的账号间隔后单路重试一次，报告新增 `recovered_on_retry`，摘要表格显示两个源各自的失败原因。首份报告为 601 个账号中 447 个可取到、154 个取不到（快速路径未给出原因）。

### 修复

- 2026-10-15：科技领袖页（`/apps/tech-leaders/`）打开任何人物都先闪一下马斯克：页面写死了马斯克的资料作为占位，且每次点人物都整页刷新。现改为中性的「加载中…」占位；点人物改为页面内切换（更新资料、高亮卡片、加载该人动态，用 history 记录地址，浏览器后退可回到上一位），不再整页刷新。
- 2026-10-15：科技领袖页很多人物只显示「Posts by @xxx」：页面向 Ooglex 后端请求公开动态时只等 4 秒，未缓存的人物需后端去公开源现取，常超过 4 秒，于是回退到 X 官方组件；X 组件加载不了时只剩裸链接文字。现首次请求等待放宽到 12 秒；X 组件加载期间显示加载提示与骨架、隐藏裸链接；都失败时显示「暂时无法获取 @xxx 的公开动态」，附重试（页面内重试，不刷新）与打开 X 主页；诊断行只在 `?debug=1` 时显示。切走的人物不再在后台继续拉取更多动态。经所有者批准已上线。

### 修复

- 2026-10-15：「科技领袖实时动态流」（`/apps/tech-leaders/`）页面顶部显示多余的「\n」。原因是 `<head>` 中两个 `<script>` 标签之间误写了字面量 `\n`，浏览器把它当作正文文字显示。已删除，并在 `scripts/tech-leaders/validate_page_js.mjs` 增加检查：`<script>`/`<style>` 以外出现字面量 `\n` 即失败。

### 修改

- 2026-10-15：科技领袖页打开速度优化（仅前端，不改接口与数据）：密码门会话校验在脚本加载时立即发出，不再等页面解析完；中文名字典与名录改为并行请求；名录（约 1.8 MB）在本次浏览器会话内缓存于 `sessionStorage`（与密码门「本次会话内保持解锁」同一范围，关闭浏览器即清除），同一会话再次打开时直接渲染，后台再取最新名录。
- 2026-10-15：科技领袖名录接口（Worker `/v1/tech-leaders/catalog`）支持 ETag 协商缓存：响应带 R2 对象的 `ETag`，缓存头由 `private, no-store` 改为 `private, no-cache`；浏览器再次请求时带 `If-None-Match`，名录未变化则只返回 304，不再重传约 1.8 MB。鉴权仍先于缓存判断，未登录请求照旧返回 401。页面端名录请求改为 `cache:"no-cache"`。经所有者批准，连同本页修复一并上线。

### 修改

- 2026-10-15：新闻栏目五页统一页面宽度与边距：主体统一为最宽 1180px、左右 24px（手机 ≤760px 时 15px），此前分别为 1180 / 980 / 980 / 860 / 960px。宽屏下五页导航与内容左边缘对齐，切换栏目不再横向跳动。「最新消息」的「← Ooglex」按钮统一为 44px 高，与其它四页一致（原手机端仅 28px）。经所有者批准上线。

### 修改

- 2026-10-15：新闻栏目五个页面（最新消息、全球要闻、投资雷达、每日投研、全球利率）统一导航。新增共享样式 `assets/desk-nav.css`，五页使用同一段导航（同顺序、同文字、站内绝对路径），统一放在「← Ooglex」返回按钮下方，当前页以红色下划线和 `aria-current="page"` 标记。去掉各页原有的不一致入口：「最新消息（自动抓取）」重复按钮、投资雷达的胶囊式兄弟导航、每日投研里指向 `https://www.ooglex.com/...` 的跨域绝对链接、全球利率页的临时导航。各页标题与 `<title>` 改为与导航一致的名字（原名保留在副标题或标题后缀中），canonical 不变；每日投研的演示标识移到导航下方，仍在首屏。手机 360px 下五个标签完整显示、无横向溢出。经所有者批准上线。

### 修改

- 2026-10-15：「最新消息」顶部导航改名：全球新闻扫描简报概览→全球要闻、雷达专区→投资雷达、投研日看板→每日投研、宏观利率→全球利率；链接目标不变。经所有者批准上线。

### 修改

- 2026-10-15：「最新消息」顶部导航去掉与页面内容重复的四个页内跳转：实时数据、新闻简报、来源、封面。对应版块仍保留在页面上，只是不再出现在导航里。未部署。

### 修复

- 2026-10-15：Deploy PRO API 工作流中产业链、宏观雷达、富豪榜、金融专栏的 R2 上传补上 `--remote`。wrangler 4 的 `r2 object put` 默认写入本地模拟存储，此前这四个产品每次部署日志都显示上传完成，但线上 R2 的完整/预览数据并未更新；本次起会用当前仓库构建结果覆盖线上对象。经所有者批准合并并上线。

### 修复

- 2026-10-15：「最新消息」（`/apps/whats-latest/`）登录后仍只显示公开10%预览。原因是公开 Pages 只发布约10%新闻，而该页没有任何向 PRO API 请求完整数据的通道。现新增 `whats_latest` 产品：完整数据与预览同步到私有 R2（`whats-latest/full.json`、`whats-latest/preview.json`），由独立的 `whats_latest_pro_sync.yml` 在每次新闻更新成功后同步（数据任务本身仍不读 Secret、不发布），页面在检测到登录会话时经 `pro-api.ooglex.com/v1/data/whats_latest?mode=full` 读取完整数据；无权限（403）、登录失效（401）或接口失败时回退公开预览，并在预览墙上分别说明原因，不再一律提示“登录 / 注册”。只要登录即可查看全部新闻：Worker 对 `whats_latest` 只校验 Supabase 登录会话，不看订阅方案（FREE / PRO / PRO+ / OWNER 都给完整数据）；`account/migrations/20261015_add_whats_latest_product.sql` 同步记录三档均为 `full`，执行与否不影响生效。预览切分逻辑抽成 `build_whats_latest_preview()`，公开页与 R2 预览共用同一份实现。经所有者批准合并到 `main` 并由 Deploy PRO API 工作流发布 Worker 与 R2 数据。首次发布时 Worker 已上线，但 R2 上传在 wrangler 4 下默认写入本地模拟存储（日志显示 `Resource location: local`），线上返回 503；whats-latest 的两条上传已补 `--remote`。

### 修改

- 2026-10-15，**投研日看板改从「最新消息」顶栏进入**。正式页改为 `/apps/research-board/`（「投研日看板」），链在 `apps/whats-latest/index.html` 顶栏「雷达专区」正右侧；只加了这一条导航，未改 `apps/whats-latest/app.js`、预览墙或自动抓取。四块内容仍是 dig-001 演示包原文。`/apps/digest-board/` 不再作为正式入口：该页改为与站内其他退役地址相同的即时跳转（`meta refresh` + `location.replace`）到 `/apps/research-board/`，并标 `noindex`；`sitemap.xml` 改为只收录新地址。GitHub Pages 不能由这个静态页发出 HTTP 301。首页「数据」列表未改。雷达专区页面与顶栏原链接未改。**随合并进入 main，由既有「Deploy Protected Ooglex Pages」发布**（未改 Secrets、域名或生产配置）。
- 2026-10-15，**首页「数据」列表不再展示「全球新闻扫描简报概览」和「雷达专区」**。两项入口从 `index.html` 去掉；其后编号按站内惯例前移两位（原 12–28 改为 10–26），「最新消息」仍为 09，列表保持连贯。`apps/whats-latest/` 顶栏的「全球新闻扫描简报概览」与「雷达专区」未改，`/apps/news-brief/`、`/apps/news-radar/` 页面与数据未删。`sitemap.xml` 仍收录这两个地址（页面仍公开，站点地图记的是页面而不是首页列表）。README 把雷达专区的入口说明改为只从「最新消息是什么？」顶栏进入。**已上线**（2026-10-15，所有者说「合并上线」；合并到 `main` 后由「Deploy Protected Ooglex Pages」发布。未改生产配置、域名或 Secrets）。

### 新增

- 2026-10-15，**宏观利率监视汇总页**（`apps/research-board/rates/`，公开路径 `/apps/research-board/rates/`）。静态全表：按分类 `<details>` 折叠，分类默认收起，「今日标红」默认展开；红 / 绿 / 灰同时用文字标注。数值来自 2026-10-15 上站包中的 2026-10-14 测试快照（对照六张截图基线），页顶标明非正式实时行情、研究用／非投资建议，并链回投研日看板。同目录附数据说明副本 `20261015-rates-table.md`。投研日看板页头增加「宏观利率监视」入口；`apps/whats-latest/index.html` 顶栏在「投研日看板」右侧增加短链「宏观利率」。未改 `apps/whats-latest/app.js`、数据文件或自动抓取脚本，也未改新闻简报与雷达专区。`sitemap.xml` 收录本路径。**未部署**（待 PR 合并；未合并 `main`，未改生产配置、域名或 Secrets）。
- 2026-10-15，**投研日看板临时演示**（`apps/digest-board/`，公开路径 `/apps/digest-board/`，dig-001）。一页静态中文看板，非正式产品：Brief-03 八条标题、Day-05 合格空报（正式入选 N=0，二级三条折叠且不计入 N）、WSJ 日更一页演示模板（摘自 CIO 10-14 收盘简报）、S2 待办表 Day-02～05。页顶醒目「临时演示 · dig-001 · 非正式产品」，并标明演示数据；来源、数据日期、更新时间、日频与状态写在页上。数字与标题只来自该演示包，不自动刷新，不标成实时。链到现有 `/apps/news-brief/` 与 `/apps/news-radar/`。首页「数据」列表与「最新消息」顶栏都不加入口。`sitemap.xml` 收录该地址。页脚为研究用／非投资建议。外部文字用 `textContent` 渲染。**随合并进入 main，由既有「Deploy Protected Ooglex Pages」发布**（未改 whats-latest 自动管道、Secrets、域名或生产配置）。
- 2026-10-15，**「雷达专区」栏目**（`apps/news-radar/`，公开路径 `/apps/news-radar/`，英文 Investment Radar Desk / Global Investment Radar）。人工编辑的全球投资情报雷达，与 `/apps/whats-latest/` 自动抓取并存，未改其 `data.json` 或更新工作流，也未改 `apps/news-brief/`。首页「数据」列表在「全球新闻扫描简报概览」后增加「雷达专区」，副标「人工编辑｜全球投资情报雷达」，其后编号顺延。`apps/whats-latest/` 顶部主导航在「全球新闻扫描简报概览」右侧（最右）增加「雷达专区」；原有「简报｜实时数据｜新闻简报｜来源｜封面｜全球新闻扫描简报概览」文案与锚点未改。首期手动写入 Day-05（2026-10-15 CST，跨日试运行，`screening-v2.1`）：正式入选 N=0（合格空报），主列表显示 0 条，并说明本轮无三级/四级入选；S1=0，S2 待用户确认，硬伤 0。二级存档（BLS 9月CPI、摩根士丹利2026Q3、Fed Beige Book）只在折叠的「存档索引／非正式入选」中出现，不写成正式雷达条，也不补写未提供的事实或数字。来源「环球新闻情报中心／全球投资情报雷达」；页脚声明内部研究用、非正式自动外发，不做交易或投资建议。外部文字用 `textContent` 渲染。**未部署**（待 PR 合并；未合并 `main`，未改生产配置、域名或 Secrets）。
- 2026-10-14，**「全球新闻扫描简报概览」栏目**（`apps/news-brief/`，公开路径 `/apps/news-brief/`）。与现有 `/apps/whats-latest/`（自动抓取）并存，未改其 `data.json` 或更新工作流。首页应用列表在「最新消息」后保留入口，中文名与「最新消息」顶栏新导航同为「全球新闻扫描简报概览」，副标「人工编辑｜环球新闻情报中心」。`apps/whats-latest/` 顶部主导航在原有「简报｜实时数据｜新闻简报｜来源｜封面」之后增加该项，链到人工简报；原五项文案与锚点未改。首期为人工编辑 Brief-03（版本 `brief-03.1-format-preview`，事实同 brief-03.0-final）共 8 条：目录可按分类筛选，逐条展开；有量化的条目用表格列出本期与对比列（原文没有的对比格为「—」）；重要性下方展示「对市场可能产生的影响」。来源标注「环球新闻情报中心」，并逐条链回可核查出处；页脚声明不做交易或投资建议。**未部署**（待 PR 合并；未合并 `main`，未改生产配置、域名或 Secrets）。
- 2026-11-08，**《铁冠之争》无尽荒野**（`games/ironcrown/`）。地图边上的空气墙去掉了：余火高地、金穗平原、双钥港、霜渡镇、镇外桦林、渡口走出地图边，外面是边走边生成、可以一直走下去的荒野（高地的雪山山谷和冰原、平原的雪田和树篱、港口北边西边的低岸、序章外面的白桦林；海和河照样走不进去）；鹭沼从营地往西一道土堤通出去，外面是芦苇荡。荒野里有小发现（塌了的烽燧、石堆、冻僵的旅人、冷火堆、猎人窝棚、翻倒的大车，能翻到一点东西）；越往外走越冷；走出地图 220 米以外会碰到一队队往北走的长眠者，越远人越多；小地图画出附近的小发现和指回地图的箭头。冠城、黑鹭堡、墓园有城墙，照旧。
- 2026-11-08，**《铁冠之争》开始主菜单、制作人员、中英文切换（第一步：界面）**（`games/ironcrown/`）。打开网页先到主菜单：背后是一幅会动的 3D 画面（雪夜山岩上一张断了的石王座，座上放着铁冠，一道冷光从云缝里落下来，两只铁火盆烧着，一队光着脚的长眠者排成一线往北走向地平线上冬井的冷光，天上有星和极光）；左上是「铁冠之争 THE IRON CROWN」标题，右边一块铁框金边的菜单：继续游戏（写着最近那份存档）、新游戏（有存档时先问一句）、读取存档（只读）、设置、制作人员、中文 / English、返回游戏中心。手机竖屏标题在上、菜单在下。制作人员名单从下往上滚：出品人 · 制作人 · 总策划 郑翊，以及用到的引擎、人物模型、贴图、字体的作者与许可。语言切到 English 以后，菜单、设置、存档、暂停菜单、右上角按钮、提示等界面文字都是英文；剧情的对话、任务、物品还是中文，之后按章节翻译。游戏里的暂停菜单多了「回到主菜单」（点两下，没存的进度会丢）和语言切换。
- 2026-11-08，**《铁冠之争》修：打输以后卡住**（`games/ironcrown/`）。磨坊、堤道守输了以后要是接着砍收了手的兵，他会喊起一片人，这些人没有对手却一直算「在和你打」：天亮换不了场景，门也开不了，提示「附近有敌人在和你打，走不开」，任务进行不下去。现在仗打完以后收手的兵被砍了也不再喊人、不再回到战斗，也不算「在和你打」；天亮那一下一时走不了（比如还倒着）就每秒再试。
- 2026-11-08，**《铁冠之争》战役拉长**（`games/ironcrown/`）。四场仗都打得更久：堤道守村第二、三波推迟到 50 / 105 秒，130 秒堡里再赶出四个守军，150 秒对面后队八个人压上来；磨坊夜战三波改到 22 / 42 / 85 秒，125 秒南门外来四个援手，145 秒塞弗林的十人后队冲上来；押车遇伏大潮推迟到 55 秒，85 秒洛蒙德家来六个接应，100 秒马提亚斯再派三个人；押车的大车走慢（1.05→0.8 米/秒）。同时在场的人数上限不变。
- 2026-11-07，**《铁冠之争》长眠者更恐怖、冬井、马、两处修正**（`games/ironcrown/`）。长眠者：灰白的脏麻衣、失温发青的皮肤、深陷的眼窝、头发结霜、光脚，头垂到胸前、歪向一边；走近听得见一片低低的、整齐的呼吸和同一节拍的踩雪声；人群脚下贴地一股寒雾，插在地上的火把被压暗；走到跟前，附近的长眠者会一起把脸转向你，停一会儿再转回去；远处的人形改圆滑。冬井：石阶台、三层井栏和盖石、看得见往下越来越暗的井壁和一点冷光、六块立石、吊架和铁链。马：营地和渡口的马换成更像马的样子。修正：第三章「先开仓」护院头目说不动以后任务指引改指粮仓的门、老贝恩带佃农等在磨坊南门外；塞弗林营地帐门口的兵原来是占位胶囊。
- 2026-11-07，**《铁冠之争》过场按空格跳过**（`games/ironcrown/`）。过场里按空格就跳过（Esc、E、点「跳过」照旧），电脑上右上角写「空格 跳过」。
- 2026-11-07，**《铁冠之争》C.5 过场电影**（`games/ironcrown/`）。剧情转折、大场面和结局插了 24 段过场：运镜、上下黑边、字幕、配乐，随时可跳过（Esc / E / 「跳过」按钮），每段只演一次。新游戏一开始有开场影片；序章有渡口对峙、王室印鉴；第一章有初见黑鹭堡、堤道夜战开场、家主临终、第一个长眠者；第二章有烽燧线全景、劫粮伏击开场、长眠者的潮水、冬井那一圈；第三章有金穗平原、磨坊之战开场、守灵夜的真相（褪色回忆）、晨钟；第四章有双钥港、金库之夜（铁冠第一次露面）、冬议开场、黄昏钟；第五章有残卷、塔顶交瓶、下到井底、封誓（封上了 / 断了），以及三种结局各一段结局影片（新王：议事厅；无冠之春：金穗平原；长冬：冬井边）。全部原创，只借鉴表现手法。C.4 小地图此前的部署因 Pages 超时没有生效，这次一并上线。
- 2026-11-07，**《铁冠之争》C.4 右上角圆形小地图**（`games/ironcrown/`）。右上角按钮下面一个圆形小地图：以你为中心、上北下南，画着这一带的路、房子、水和出口，你的箭头跟着你转；任务目标是一个金色菱形，在圈外就贴在圈边指方向。大小两档（小 / 大）和隐藏，暂停菜单里选或者按 N 键轮换，记在浏览器里；点一下小地图打开大地图。2026-11-07 上线。
- 2026-11-07，**《铁冠之争》C.3 主角的剑**（`games/ironcrown/`）。主角手里的剑有四种样式可选：武装剑（开局）、手半剑、法尔钦弯刀、北境长刀，都是代码建模的原创形制（剑身有血槽和刃口、缠绳握柄、各自的护手和剑首），替换原来几块方块拼的剑。在「角色」面板的「剑的样式」里点一下就换，第一人称和第三人称一起换，存档里记着；只换外观，伤害照旧。2026-11-07 上线。
- 2026-11-07，**《铁冠之争》C.2 体验修正**（`games/ironcrown/`，所有者试玩反馈的四处）。左上角常驻任务追踪：任务名、做完的步骤打 ✓、现在这一步「▶ 进行中」和说明；当前目标头顶显示「◆ 诺伯特 · 200 米」，走近了距离跟着变小，在画面外就贴在屏幕边上用箭头指过去，目标在别的地方就写「目标在××（打开地图出发）」。第三到第五章补上背景音乐：新作三首原创曲（金穗平原、双钥港与冠城、钟楼底下和冬井），代码作曲。塞弗林营地的指挥帐放大（原来帐墙只有 1.7 米、比人矮），帐门口加一个指路的兵。2026-11-07 上线。
- 2026-11-07，**《铁冠之争》C.1 战斗特效与音效**（`games/ironcrown/`，所有者说「做战斗特效和音效」）。挥剑时眼前划过一道冷白的刀光（第一段右上往左下、第二段反过来、重击从头顶劈下，钝器淡一点，拳头没有），敌人出招也有；格挡迸出橙色火星和一下闪光，完美格挡更亮，破防带碎屑；砍中溅几滴暗红，拳头和钝器扬一点灰，木桩崩木屑。13 声音效（挥砍的「呼」、砍中的闷响、拳头、木头、格挡的「铛」、完美格挡、破防、挨打）都在代码里合成，不用外部素材；按离你多远减音量，「声音」关了就不放。低画质粒子减半，同时最多 14 个特效。2026-11-07 上线。
- 2026-11-07，**《铁冠之争》第三到第五章对玩家开放**（`games/ironcrown/`，所有者选了「第三到第五章对玩家开放」）。`Chapters.PLAYABLE` 2 → 5：第二章章末出「继续：第三章 · 粮与铁」，第三、第四章章末也各有「继续」，一路能玩到第五章的结局；三章都不再标「制作中」（章末按钮、进场提示、章末画面的「开发中」字样都去掉了；下一章还没开放时仍写「开发中」）。第一、二章章末任务目标里过时的「还在开发中」改成从章末画面「继续」进下一章。2026-11-07 上线。
- 2026-11-06，**《铁冠之争》8.5 结局——第五章做完了**（`games/ironcrown/`）。封誓的事一定（封上了、断了，或者不封了），过一会儿就是结局画面「第五章「冬井」完 / 新王｜无冠之春｜长冬 / 终」：新王——冰壁上浮出继承人的名字，开春加冕，可每年入冬新王都要一个人回到井边守一夜，一百一十七张借据还在钥楼里（「春天回来了，账也回来了」）；无冠之春——你留名（没有人知道是你做的，铁冠熔在冰里，王国改由议事厅里那五张椅子治理，每年入冬你一个人往北走），或者诺伯特、大主祭留名各一种；长冬——火盆暗了、或者你转身走了，到第四个没有春天的年份，烽燧线上最后一座火熄灭了。上面一段一路走来的回顾（序章的埃德里克、黑鹭堡的印戒、第十九烽的火、金穗平原的罪证、冬议上铁冠给了谁、妮尔、第二十一烽的人）。《铁冠之争》五章的主线到这儿全部做完。2026-11-06 上线。
- 2026-11-06，**《铁冠之争》8.4 封誓**（`games/ironcrown/`）。冬井底的石台前定下谁来留名：同行的继承人（小贝尔特兰「每个冬天都要回来？……好」、伊莎贝拉「洛蒙德家替王国还的账，我亲手还完」、伊薇特「每个冬天，我回来」、阿尔里克闭着眼划破了手掌），大主祭（冠交给了教会的），你自己，诺伯特（听过守灵夜的：「三十五年前就该是我」），或者不封了。定了以后血一滴一滴落进誓瓶，井口上那一圈人顺着石阶一个一个往下走：四角的铁火盆点着了就烧十几秒，长眠者碰到火就往回退，你得来回添柴；撑满四十五秒就封上了，让三个够着了石台就断了。两条支线：冰壁前睁着眼的妮尔（叫她的名字），和马蒂亚斯举着火把把第二十一烽的人从井口引开（往下涌的少一半）。结局画面是下一步。2026-11-06 上线。
- 2026-11-06，**《铁冠之争》8.3 冬井底**（`games/ironcrown/`）。掀开井口的石盖，顺着井壁上凿出来的石阶下到冬井底：一间冰做的厅，东、西、北三面冰壁里一排一排刻着名字——最上头一行是开国者哈尔文，往下有王，也有守塔人、渡工的女儿、「无名」，最后一个名字刻在约四百年前（「奥斯温，冠历三百九十七年」），再往下是一大片空着的冰；当中一块比人还高的星铁半埋在冰里，星铁前一张矮石台，台面上一个冠形的凹槽（和议事厅王座椅背上那个一样）、一个誓瓶大小的凹槽；四角四个四百年没点过的铁火盆。同行的人捧着冠站在石台边；第二章随父亲走了的妮尔站在冰壁前，眼睛是睁着的。封誓是下一步。2026-11-06 上线。
- 2026-11-06，**《铁冠之争》8.2 北上**（`games/ironcrown/`）。读过残卷以后，冠城河西岸码头边的路牌能坐行会的船北上（第五章的旅行地图翻到北境北部，冠城画在南边），三天后的黄昏回到余火高地。第十九烽的火亮着的，诺伯特坐在塔顶火盆边等你，把三十五年前加冕那一夜捧出去的空誓瓶交给你（「它一直是空的……这一回，别让它空着回来」）；火灭了的，他一个人先去了井边，瓶埋在塔上他那间小屋的炉灰里。山脊背后的冬井边，第二章那一圈长眠的人外面又站了一圈；跟你北上的人（冠在谁手里，谁就派谁来：塞弗林家十四岁的小贝尔特兰、伊莎贝拉、瓦伦家那一位，或者大主祭自己）先到了井边；冠回了钥楼的，科尔温的人在码头上把冠借给你（「利息另算」）。誓瓶和冠都在，就能掀开井口那半块石盖——井壁上一道石阶往下（井底是下一步）。2026-11-06 上线。
- 2026-11-06，**《铁冠之争》第五章「冬井」8.0–8.1**（`games/ironcrown/`）。8.0 写好了第五章的细化（`STORY.md` 第八节：封誓残卷、北上、冬井底、谁去封誓与三种结局）。8.1 钟楼底下：冬议散了，大主祭卢西安在钟楼门口等你（冬议前一夜他去摄政宅子做什么，能当面问）；他打开钟楼那道锁着的门，石阶底下是教会的档案馆——拱顶、两排卷宗架、抄经桌、北墙一道带冠形凹槽的铁栅门；守卷的修士西缪就是斜街上蒙着脸堵你的人（打过他的、冠又不在教会手里的，他拦着不让你看：说开或者打）；大主祭打开那只烧黑的铁箱，半张没烧完的残卷：「持冠者以血封瓶，瓶置冬井，留名于冰。留名者，每冬还井。」第五章登记进了章节表（还没开放，`?preview=5` 能从第四章章末进）。2026-11-06 上线。
- 2026-11-06，**《铁冠之争》7.8 冬议与章末**（`games/ironcrown/`）。第四章做到章末了：主线到「上议事厅」以后走进议事厅，五张高背椅前站着塞弗林、洛蒙德、瓦伦（阿尔里克或伊薇特）、厄尔德、卡斯韦尔五家的人，大主祭卢西安站在空王座旁边，塞拉斯靠在科尔温身后，旁听席上是放出来的约斯特、序章放走的埃德里克；走到栏杆跟前冬议就开始——一段对话里几个人轮流开口：科尔温念数（「本利合计——一顶冠」），戈兰按第十九烽的火替你说话或者骂所有人，伊莎贝拉按磨坊那一夜，瓦伦家按继承人是谁。手里的摄政的信、粮仓账本能当众拿出来，让那一家闭嘴；冠交到谁手里：赎的由科尔温按账交（拿出那一家的罪证，他会把冠收回钥楼），换的、偷的在你手里——塞弗林家、瓦伦家、大主祭（「冠该回到坠星的地方」）、还给钥楼，或者自己留着。散会前序章那张借据被当众念出来（谁念看序章：埃德里克、塞拉斯、瓦伦家的人，或者你自己），背面那枚星铁冠印和铁匣上的一模一样；约斯特在旁听席上喊「那是北边的粮！」。钟楼的黄昏钟响过，画面出「第四章「双钥港的账」完 / 第五章 · 冬井　开发中」，回顾按这一章的抉择写。2026-11-06 上线。
- 2026-11-06，**《铁冠之争》7.7 第四章支线**（`games/ironcrown/`）。三条支线：**灯塔的火**——木栈码头上有摆渡的船去灯塔那块礁石，老蒂博守着一盆冷炭（「船沉了，账就清了」）；替他向科尔温要油钱、自己出二十枚买两桶、或者从城西盐仓边上「借」两桶（被看见了钥楼会记一笔），灯亮了以后黄昏、夜里行会的船肯撑进北潮沟送你到钥楼的水门（偷冠多一条路）；没亮就上了冠城，码头外又多一条沉船。**债牢里的人**——约斯特欠四十二枚船钱，担保人是老王：替他还钱、拿老王的担保压科尔温、或者夜里撬开牢门；放出来了他说冬至那天要去议事厅（冬议上见，7.8）。**玛蒂尔达的人**——她的眼线、送面包的孩子米洛昨天没回来：问面包师、去小巷里找，他只跟玛蒂尔达说——昨夜大主祭卢西安的车停在摄政宅子的后门。顺手修了灯塔那块礁石：原先被河道刻进了水里，现在露在河口外、绕着一圈矮石栏。斜街上的小打斗在 7.6 里已经做了。2026-11-06 上线。
- 2026-11-06，**《铁冠之争》7.6 冠城一角**（`games/ironcrown/`）。冠的事定了以后，在双钥港木栈码头的路牌坐渡工行会的船逆流上冠城（冠没定之前船不开），夜里在船上过，天亮在冠城河西岸行会的小码头靠岸。一道五个桥墩的石桥过灰鲸河西边那股，进两座方塔夹着的桥门；桥门里是贫民区的斜街，一百来栋灰泥木构的窄房子挤在斜街和三条小巷两边，街上空挂着晾衣绳和冻硬的床单，面包坊门口排着七个人，好些烟囱不冒烟；斜街往上爬九米多到议事厅广场：北边一栋高大的石头议事厅，门上挂着五家的旗、王室那根旗杆空着，东北角一座钟楼，钟楼脚下贴着冬议的告示；王宫和岛东头越来越高的城只在远处。议事厅里一张空王座（椅背顶上一个冠形的凹槽）、五张高背椅围成半圈；斜街北边是玛蒂尔达新盘下的小酒馆，墙上钉着霜渡镇「倒钩鱼」那块旧招牌——她告诉你冬议上谁坐哪张椅子、昨夜谁跟谁喝过酒。冠在你手里（换、偷）的，走到斜街第二条小巷口会有三个蒙着脸的人出来堵你（序章收编过无旗者的少一个），说走他们或者打一场。2026-11-06 上线。
- 2026-11-06，**《铁冠之争》7.5 把冠弄出来**（`games/ironcrown/`）。三家都开过价以后回钥楼，科尔温问你替谁开口：**赎**——替塞弗林家拿砧山的铁把账结了（他收），替洛蒙德家拿两年的粮（得说动他），替北境（得说得更动，给他看过序章那张借据就容易得多），冠由他冬至那天带上冠城；**换**——拿摄政的信或粮仓账本跟他换，冠交到你手里（一张借据换不来）；**偷**——夜里退潮以后，知道沟底哪段能落脚的（渡工行会的河道图上那条红线，或者你是渡工之子），从西边那座桥翻下北潮沟，用埃德里克从行会柜子里拿的钥匙或者撬锁，开钥楼背后的铁栅水门进金库：进去时没惊动人，金库管事莫德靠在椅子上睡着了，拿她的钥匙开铁笼；她醒着的，听过守灵夜就跟她说伊格纳兹还活着——她自己打开铁笼，把铁匣放在你手里；不然就和三个雇佣兵打一场。序章勒索过塞拉斯的，他的三个人会在码头街上堵你。2026-11-06 上线。
- 2026-11-06，**《铁冠之争》7.4 双钥港的人与开场白**（`games/ironcrown/`）。双钥港有人了：钥楼大厅里，卡斯韦尔家的家主科尔温坐在柜台后面最里头那张账桌边——「不是偷的，是押的」：老王用王室的印替北境、替烽燧线担保了一张又一张借据，最后押的是那顶冠；冬至那天冠城清账，谁替王国把账还清，冠就跟谁走。塞拉斯照你在序章怎么待他开口；金库管事莫德守着铁门；北境的人在长凳上等了三天（阿尔里克当家派军士赫尔曼，伊薇特当家派罗薇娜）。渡工行会会馆里是港口头领科妮莉亚和洛蒙德家的管家塞缪尔，序章放走的埃德里克在这儿记账；「咸潮」酒馆的火塘边，塞弗林家的奥迪隆在喝酒。三家各开一个价。码头、鱼市、钥楼街上二十来个人各说一句这几天城里的事。前三章留下的东西都有回应：借据、罪证、第十九烽的火、磨坊那一夜、渡工之子。主线做到「怎么把冠弄出来」（下一步）。2026-11-06 上线。
- 2026-11-06，**《铁冠之争》7.3 双钥港的室内**（`games/ironcrown/`）。钥楼、渡工行会会馆、债牢和码头街上新开的「咸潮」酒馆都进得去了：钥楼大厅里一道带铁栅的长柜台、账桌、黄铜天平和一墙账册，北墙上「冬至清账」的黑板；大厅西北角一道铁门下去是金库——一格格贴着签的抵押匣（有一格空着：「埃德里克·瓦伦（未赎）」），北墙石台上铁笼里锁着一只星铁包角、封蜡压着星铁冠印的铁匣，东墙一道铁栅水门通北潮沟（金库的门和水门都锁着，金库之夜在 7.5）；会馆墙上的潮汐表和船期板；酒馆的火塘和柜台上刻的「灰鲸河的水往南流，账往北走」；债牢三间牢房、看门的账。人从 7.4 起放。2026-11-06 上线。
- 2026-11-06，**《铁冠之争》7.2 双钥港的城**（`games/ironcrown/`）。双钥港有了房子：沿街七十来栋山墙朝街的窄房子，钥楼街上一排全石砌的商行；卡斯韦尔家的钥楼最高，四层灰方石、底层窗上装着铁栏，门口挂着两面蓝底双钥交叉的旗，背墙直接立在北潮沟上，墙脚一道铁栅水门；渡工行会的会馆、城西北角的债牢、沙嘴尽头没了灯油的灯塔。码头上五座栈桥伸进河里，街跨潮沟的地方是石桥，潮沟口有木闸，码头边和潮沟边一圈栏石，城南边两道石阶下到泥滩；鱼市的晒鱼架、盐仓，河口停着两条随潮起落的船，沙嘴外歪着昨夜搁浅的运粮船。钥楼门口贴着清账的告示：「冬至日，冠城摄政会议清账……」。夜里窗子亮着灯。人和故事从 7.3、7.4 起做；第四章还没对玩家打开（`?preview=4` 或 `?area=harbor` 能看）。2026-11-06 上线。
- 2026-11-06，**《铁冠之争》7.1 双钥港地图底座**（`games/ironcrown/`）。第四章的第一张地图：灰鲸河在这里散开流进海——西岸是城的台地和码头的石岸，两条石砌的潮沟从城里通到河里，城南边是大片泥滩，再往南是海；东岸是低低的盐沼，一道沙嘴伸进海里，尽头一块礁石留给灯塔。潮水按时段涨落：白天涨潮，泥滩盖在水下，蹚着走很慢；夜里退潮，泥滩和潮沟底露出来（泥里走得慢）；河道和外海的深水走不进去。天空是一张压得很低的海上阴云照片，地面五种写实贴图（Poly Haven CC0），放在第四章章节包里。旅行地图第四章翻到新的一页「河口」。城、人和故事从 7.2 起做；第四章还没对玩家打开（`?preview=4` 或 `?area=harbor` 能看）。新测试组 `harbor`。2026-11-06 上线。
- 2026-11-06，**《铁冠之争》7.0 细化第四章「双钥港的账」**（`games/ironcrown/design/STORY.md` 第七节、`docs/IRONCROWN_ROADMAP.md` 阶段 7）。只改文档：铁冠是老王押在卡斯韦尔家钥楼金库里的抵押，冬至那天冠城的摄政会议清账；双钥港（河口、泥滩、潮沟、钥楼街、灯塔、债牢）与冠城一角（桥门、贫民区斜街、议事厅）；赎 / 换 / 偷三条路、金库之夜、铁冠交给谁五个去处、序章借据在冬议上被当众念出来；三处小打斗、三条支线、新人物。所有者决定 6.M 贴图多样化挪到五章做完以后、扩展到每一章，6.9 最后统一验收（阶段 Z）。2026-11-06 上线。
- 2026-11-06，**《铁冠之争》6.8b 守灵夜与第三章章末**（`games/ironcrown/`）。天亮以后回坠星院，院长按你交出的东西给抄经室的钥匙：交了账本或信的直接给，替伊莎贝拉守住了磨坊的有她一早送来的信，替门房要过粥的门房替你说话，不然靠口才——说不动就在门洞外等一个上午，他把钥匙扔在你脚下的雪里。灰袍修士伊格纳兹先问北边的火还亮不亮，再问你这个冬天替挨饿的人做过什么，然后说出守灵夜：老王咽气前把铁冠亲手交给一个从双钥港来的人，那人戴着双钥交叉的戒指；封誓的誓瓶是空的——「我看见诺伯特捧着它走出去」。钟楼上敲三下晨钟，第三章完：「第四章 · 双钥港的账　开发中」，回顾按这一章的抉择写。新测试组 `ch3vigil`。2026-11-06 上线。
- 2026-11-06，**《铁冠之争》6.8a 第三章的罪证**（`games/ironcrown/`）。磨坊那一仗打完、天亮以后，两样东西可能落到你手里：塞缪尔的粮仓账本（守住了、抢到了、开过仓的，去磨坊账房的铁皮箱里拿；渡工之子还能从船夫那儿拿到夜船上捞起来的那一本）、摄政的信（打倒了奥迪隆，从他怀里搜出来；学徒告诉过你、或者跟塞弗林家走的，去指挥帐床边那口箱子里拿——信尾一行小字：「老王最后一个冬天的药，照旧由砧山送去」）。交给谁：坠星院的院长（账本送进教会的档案馆，信他让你永远别再提）、当着麦渡全村念出来（伊达会站出来作证），还是跟院长说你什么都不交、自己留着。跟塞弗林家抢磨坊时，老贝恩的人挡在粮仓前——十秒内让小队坚守就是让开，他们只护自己那一座仓。新测试组 `ch3evidence`。2026-11-06 上线。
- 2026-11-06，**《铁冠之争》6.7c 水渠绕后与远处的大军**（`games/ironcrown/`）。小队多了一个命令「去那儿」（按 4，触屏「令」里多一个按钮）：准星指着哪儿，他们就跑过去排开守着。磨坊之战第二拨来以前会提示一句——顺着西边的水渠能绕到北墙缺口外头，小队在那儿等着，奥迪隆的第二拨一进缺口就挨了背后一刀，士气大掉。北边的麦茬地上远远列着几大块塞弗林家的兵，一串火把、几面红旗，开打以后慢慢往前压（只是背景）。新的测试都在 `millbattle` 组里。2026-11-06 上线。
- 2026-11-06，**《铁冠之争》6.7b 磨坊之战**（`games/ironcrown/`）。抉择以后，天黑以前走到磨坊（跟塞弗林家的走到营地口）就入夜，几秒后开打（先自动存档）。守磨坊：你和六个跟着你的护院站在东门里，护院头目带人守东门、两个人守北墙那道缺口；开过仓的，老贝恩和麦渡的佃农拿着棍棒守着粮仓——没说动护院头目的，就只有佃农。塞弗林家的第一拨二十个人分两股从东门压进来，一分钟以后奥迪隆带第二拨从缺口进来。他们六个人摸到粮仓门口就算失守；打倒奥迪隆，他的人士气大掉。跟塞弗林家的那一边反过来：你带着第一拨从东门打进去，护院守着，半路老贝恩带着佃农冲进来护自己的口粮。打完写下守住 / 失守 / 抢到了 / 打不进去，洛蒙德、塞弗林两家的声望跟着变，天亮回到磨坊。水渠绕后、远处的大军还没做。新测试组 `millbattle`。2026-11-06 上线。
- 2026-11-05，**《铁冠之争》6.7a 金穗平原的性能优化**（`games/ironcrown/`）。磨坊之战要在这张图上同屏 60 人，先把平原本身画得省一点：人身上的衣服、头、头发合成一块（所有地方的人都画得更省）；平原上远了的人、门、名字不画；远处的房子、围墙、帐篷换成一份单色的简单版本；远了的小东西（水井、旗、桶）不画。电脑中画质最重的机位从 586 次绘制降到 360（预算 400），手机最重 215。新测试组 `plainperf`。2026-11-06 上线。
- 2026-11-05，**《铁冠之争》6.6 第三章的抉择**（`games/ironcrown/`）。两边都见过以后，天黑以前定下今夜站哪边：替伊莎贝拉守磨坊（跟她说，或者跟磨坊南门那个横着长枪的护院头目说——她给你一枚麦束铜戒）；跟奥迪隆的兵下去「征粮」（他把杯子倒扣在地图上的磨坊那儿，让你带第一拨从南门进）；或者跟老贝恩先开仓——佃农拿着撬棍等在南门外，说动护院头目让开，他的人就跟你一起守，说不动也能硬撬，可护院会撤回庄园。仓门一开，麦子淌了一地，洛蒙德家的声望大降，伊莎贝拉不会原谅你。选定以后自动存档。磨坊之战还没做。新测试组 `ch3choice`。2026-11-06 上线。
- 2026-11-05，**《铁冠之争》6.5 第三章的三条支线**（`games/ironcrown/`）。「账本上的名字」：寡妇伊达想知道洛蒙德家的账上有没有记下她饿死的男人——往年的账锁在磨坊账房的铁皮箱里，钥匙在管家塞缪尔身上（说动他，或者拿他记过的那几笔压他），也可以自己撬；翻到「腊月廿三，麦渡西头，鲁本，欠租两袋半。殁。账转其妻伊达，开春补」，回去念给她听，她答应站出来作证。「修道院的粥」：坠星院的粥锅见底，替门房去庄园要两袋麦子（说动女家主，或者自己出钱买）。「熔炉车上的学徒」：营地熔炉车后头躲着一个砧山矿上逃出来的少年，帮他沿河溜走，他告诉你征粮官每夜把一封盖着摄政戒指印的信锁进床边的箱子；也可以把他交给征粮官。新测试组 `ch3side`。2026-11-06 上线。
- 2026-11-05，**《铁冠之争》6.4 第三章的人物与对话**（`games/ironcrown/`）。第三章的人记得你前两章做过的事：第二章劫了洛蒙德家粮车的，一进大厅伊莎贝拉就让卫兵把门带上，要说动她、赔钱或者答应守磨坊才放人；护过粮的，她请你吃东西、问一句厄尔德家；落魄骑士之后能行一个老礼；伊薇特当家的，她想通过你搭上北境的皮毛生意。管家塞缪尔认得你手里那本皮毛税账册上洛蒙德家的几笔。征粮官奥迪隆对阿尔里克的人张开双手、对伊薇特的人按着地图不倒酒，在芦栈村听说过信使的能当面认出他。求援谈不成两手空空的，门房的修士说「北边又来一个讨粮的」；劫过粮的，老贝恩高看你一眼。新人：麦渡的寡妇伊达白天在坠星院门口排队、夜里守在她男人的坟边；渡口的船夫只对渡工之子说出磨坊的船夜里不点灯往下游运粮，今夜就有一趟；抄经室门缝里能听见关在里头的那个修士在念什么——按你北边的火、名册和出身不一样。新测试组 `ch3people`。2026-11-06 上线。
- 2026-11-05，**《铁冠之争》6.3d 第三章主线第 3–4 步**（`games/ironcrown/`）。洛蒙德庄园的大厅里，女家主伊莎贝拉站在高桌后头写信：今晚塞弗林家的兵要来「征」磨坊的粮，你替她守住到天亮，她就写信给院长放人；管家塞缪尔送你出门时欲言又止——磨坊账房那把锁的钥匙在他那儿。麦渡村西头那栋空屋旁边，佃农头老贝恩说天一黑要带村里人去扛粮，带你看伊达男人的坟（去年腊月饿死的，庄园的账上还记着他欠租）；塞弗林营地的指挥帐里，征粮官奥迪隆给你倒了一杯砧山的烈酒，要你站到他那边，摊开摄政的征粮令给你看。两边都见过（顺序随意），主线就到「天黑以前决定站哪边」（抉择和磨坊之战还没做）。营地口多了两个哨兵、熔炉车旁一个跟车的铁匠。新测试组 `ch3sides`。2026-11-06 上线。
- 2026-11-05，**《铁冠之争》6.3c 塞弗林营地**（`games/ironcrown/`）。金穗平原东北角、上砧山的路口：摄政的征粮官奥迪隆的营地才扎下两三天——圆顶红白相间的指挥帐（走得进去：桌上摊着地图、一壶酒两只杯子，床边一口箱子）、六顶帆布帐篷、整天烧着的熔炉车（铁皮烟囱冒烟、车旁树墩上的铁砧和打了一半的枪头）、火上一锅稀得见底的汤、四辆空着等装粮的大车、拴马桩上四匹披红马衣的马，朝庄园那边插了两排削尖的木桩，两面红底铁砧托冠的旗。旅行地图上营地能去了。顺手修了一个 6.3b 的问题：站在磨坊南门的路牌前没法打开旅行出发。帐篷帆布用 Poly Haven 的粗麻布照片（CC0）。新测试组 `camp`。2026-11-06 上线。
- 2026-11-01，**《铁冠之争》6.3b 水磨坊与粮仓**（`games/ironcrown/`）。麦河东岸洛蒙德家的磨坊院子：三面矮石墙、西边就是河，北墙去年冬天冻塌了一段没人修，石头还散在雪里；水轮冻着慢慢转，引水的木槽上挂满冰溜子；三座高高的粮仓都锁着，门缝底下漏出几粒麦子。磨坊里面是新的区域：两副磨盘、转着的大木齿轮、码到梁下的面粉袋，角落里隔出一个账房小间，桌上摊着账本。旅行地图上磨坊能去了。新测试组 `mill`。2026-11-01 上线。
- 2026-11-01，**《铁冠之争》6.3a 洛蒙德庄园**（`games/ironcrown/`）。金穗平原东岸坡上的石砌庄园：带垛口的围墙，门楼上挂着两面绿底金麦束的旗、门边两个火盆；院子里停着装满麻袋的车，柴垛码得比人高，每个烟囱都在冒烟——和对岸的麦渡是两个世界。主楼里是新的大厅：壁炉烧得正旺，长桌上摆满了面包、奶酪、苹果、酒和整只烤的，东头木台上是女家主的高桌。仓房锁着，门缝里一股麦子的味道。旅行地图上庄园能去了。新测试组 `manor`。2026-11-01 上线。
- 2026-11-01，**《铁冠之争》6.2c 第三章主线前两步**（`games/ironcrown/`）。第二章章末可以「继续：第三章」（还在制作中，只有预览地址能点），从麦渡的渡口上岸，主线「粮与铁」开始；坠星院门房外八个佃农排队领粥，粥稀得照得见天；院长格雷戈尔挡在门洞里：「修道院里没有你要找的人。」问过院长，门房的修士才压低声音说，东边抄经室里关着一个灰袍修士，夜里一个人对着墙说话——要见他，得院长点头，或者洛蒙德家点头。新测试组 `ch3open`。2026-11-01 上线。
- 2026-11-01，**《铁冠之争》6.2b 坠星院与抄经室**（`games/ironcrown/`）。金穗平原南边矮丘顶上的修道院：一圈石墙，门房外一口熬粥的大锅、施粥的窗口上摆着空碗；石砌的教堂和高高的钟楼（石板瓦顶、钟、尖上一颗铁星），回廊围着一块雪地，菜园冻死了一半；修道院吃的是洛蒙德家的粮，和对岸茅草塌了的长屋是两个世界。东边抄经室的门从外面锁着；里面（新区域）是抄经桌、书架、北窗透进来的冷光，角落一张草铺，东墙从地面到齐肩刻满了一道道划痕。旅行地图上坠星院能去了。新测试组 `abbey`。2026-11-01 上线。
- 2026-10-31，**《铁冠之争》6.2a 麦渡村**（`games/ironcrown/`）。金穗平原西岸的佃农村：六栋土坯墙、茅草顶的长屋，只有两栋冒烟，两栋屋顶塌了一块，村西头一栋没人住了、门洞里灌满了雪；谷仓大门敞着，里面只剩三袋；村口的水井、过麦河的木桥（走得过去）、渡口的栈桥和一条拴着的平底渡船。旅行地图第三章用新的一页「南部」。平原的光改成阴天（墙的背阳面不再发黑）。茅草和土坯墙贴图来自 Poly Haven（CC0）。新测试组 `maidu`。2026-11-01 上线。
- 2026-10-31，**《铁冠之争》6.1b 金穗平原的树、麦垛、篱笆、远景**（`games/ironcrown/`）。麦河两岸一棵接一棵的截头柳，冬天的枝条金黄带红；田边光秃秃的篱笆，隔一段一棵老橡树；洛蒙德家的田里堆着十几个又大又圆的麦垛，两处麦垛场围着木栅；佃农村边上只有三个小垛，还被扯掉了一角；地平线上一排排光秃的树。树和篱笆的枝条贴图是代码画的（原创）。新测试组 `plainflora`。2026-11-01 上线。
- 2026-10-31，**《铁冠之争》6.1a 金穗平原地图底座**（`games/ironcrown/`）。第三章的户外地图（还没对玩家打开）：300 × 260 米的冬天平原，麦河从北往南流过（水面、岸边薄冰、泥岸），收割后的麦茬地一垄一垄露在雪外，踩出来的路连着村子、磨坊、庄园和南边矮丘上的坠星院，地平线上是砧山的黑影；雾蒙蒙的冬天天空，白天、黄昏、夜里、天亮各有样子。贴图和天空照片来自 Poly Haven（CC0），放在第三章章节包里（11.1 MB，进第三章才下载）。新测试组 `plain`。2026-11-01 上线。
- 2026-10-31，**《铁冠之争》6.0 细化第三章「粮与铁」**（`games/ironcrown/design/STORY.md` 第六节、`docs/IRONCROWN_ROADMAP.md` 阶段 6）。只改文档：场景、人物、主线九步、磨坊之战、支线、旗标与原创自查。2026-11-01 随网页包一起上线（只改文档）。
- 2026-10-31，**《铁冠之争》O.3 支线「名册上的名字」**（`games/ironcrown/`）。只对出身烽誓团逃兵：马蒂亚斯翻开名册，你的名字后面写着「逃」——认下来补守（劫粮时多两个人）、说动他抹掉，或者否认。新测试组 `origin3`。2026-11-01 上线。
- 2026-10-31，**《铁冠之争》O.2 对话随出身变**（`games/ironcrown/`）。渡工之子、落魄骑士之后、烽誓团逃兵在序章、第一章、第二章各有两三处不一样的台词和路（灰手奥弗、芦栈村的渡工、赫尔曼、阿尔里克、安塞尔姆、马蒂亚斯、卡斯滕）。新测试组 `origin2`。2026-10-31 上线。
- 2026-10-31，**《铁冠之争》O.1 出身三选一**（`games/ironcrown/`）。新游戏开场的标题卡上先选出身：落魄骑士之后、烽誓团逃兵、渡工之子，开局的技能、属性、声望各不相同；旧存档读进来时问一次；角色面板写着出身。新测试组 `origin`。2026-10-31 上线。
- 2026-10-31，**《铁冠之争》5.9 第二章全流程测试与评审**（`games/ironcrown/`）。新测试组 `ch2flow`：第二章九条完整路线（两种继承人 × 堤道守住 / 失守 × 劫粮 / 求援，外加两手空空）从第一章章末一路走到第二章章末；余火高地、驿站、烽燧塔逐机位性能复测（`tools/bench_areas.js` 等章节包到了再测）；评审单 `games/ironcrown/CH2_REVIEW.md`。修复：新的一局没清掉上一局对话里没换完的时段（全流程测试查出）。2026-10-31 上线。
- 2026-10-30，**《铁冠之争》5.8b 白寂边缘与第二章章末**（`games/ironcrown/`）。诺伯特领你翻过山脊，冰原上的冬井边站着一圈长眠的人，脸都朝着井；圈里有你认得的脸（看你这一章做过什么）。章末画面「第二章「熄灭的烽燧」完 · 第三章 · 粮与铁　开发中」和按旗标写的回顾；第二章做到章末，不再标「制作中」。新测试组 `well`。2026-10-31 上线。
- 2026-10-30，**《铁冠之争》5.8a 天亮**（`games/ironcrown/`）。第二夜过去：粮上了山，第十九烽的火还亮着；没上来，火盆里只剩冷灰。诺伯特回到塔顶说完剩下的话，要带你翻过山脊去看冬井；马蒂亚斯按结果说一句；两手空空的那条路这一夜自己熬过去。新测试组 `dawn2`。2026-10-31 上线。
- 2026-10-30，**《铁冠之争》5.7b 护粮**（`games/ironcrown/`）。谈成了的那条路：第二夜护着三辆粮车上盘山路，两边举火把的烽誓团兵给车在第二次潮水里开道；风会吹灭火把，你帮他们点上（车上有油罐续火），车夫慌了要去稳住他，不然他扔下车跑。至少两车上山 / 只剩一车 / 一车也没上来。新测试组 `escort`。2026-10-31 上线。
- 2026-10-30，**《铁冠之争》5.7a 劫粮**（`games/ironcrown/`）。第二夜在盘山路上伏击洛蒙德家的粮车：你和烽誓团十个人对押车队长和十四个押车兵（先断车头或车尾，开打前自动存档）；打到一半第二次潮水横穿山路，两边挡路的兵都被推倒踩过，火把能把潮水引向押车兵，但火把离粮车太近会把麻袋点着。结果：劫下、烧了一部分、被打退。新测试组 `ambush`。2026-10-31 上线。
- 2026-10-30，**《铁冠之争》5.6 抉择**（`games/ironcrown/`）。洛蒙德家的五辆粮车停在羊脊村驿站门口；马蒂亚斯给你十个人去劫（先断车头还是车尾），或者去找押粮官安塞尔姆谈——罗薇娜的空白征粮令（写三车还是五车）、皮毛税账册、伊薇特的名头、口才、三十银币；谈成了分三车粮要你护车上山，谈不成就劫或者两手空空。新测试组 `convoy`。2026-10-31 上线。
- 2026-10-30，**《铁冠之争》5.5b 妮尔与第十年**（`games/ironcrown/`）。第一夜潮水里能认出妮尔的父亲；第二天她要往北去：告诉她、劝、拉住或者随她去。劈柴的老兵卡斯滕守满十年：替他说动团长、帮他溜走或者劝他再守一年（烽誓团声望）。新测试组 `sidequests2`。2026-10-31 上线。
- 2026-10-26，**《铁冠之争》高地白天、清晨、黄昏的雾往远推**（`games/ironcrown/`）。所有者截图「白天为什么灰蒙蒙的」：雾从 12–20 米就开始、谷底的高度雾很浓，二十几米外的驿站就褪成一片灰。雾往远推、谷底高度雾减淡，村子里看得清楚，远山照样一层层被雾吞掉。2026-10-26 上线。
- 2026-10-26，**《铁冠之争》5.5a 第二天**（`games/ironcrown/`）。诺伯特在小屋讲加冕礼「封誓少做了一步」、断角的来历、去了金穗平原修道院的侍从（第三章入口）；支线「熄掉的第十八烽」（柴、火油、塔外木梯、三个长眠的守塔人、点火）；石圈的刻字（带着奥尔本的旧书对得上）。新测试组 `day2`。2026-10-26 上线。
- 2026-10-26，**《铁冠之争》5.4c 第一夜潮水**（`games/ironcrown/`）。马蒂亚斯给四支火把，到栅外那排木桩插满；三十六个长眠者上来，碰到火的从营地西边绕过去，火断了口子就从营地中间走过去——漫进来五个以上，天亮少一个人。潮水里能认出第一章芦栈村长眠的那个人。新测试组 `firsttide`。2026-10-26 上线。
- 2026-10-26，**《铁冠之争》5.4b 火把**（`games/ironcrown/`）。T（触屏「火」）点着火把、再按插在地上；举着时不能格挡；风会吹灭、被推倒会摔灭，拿点着的去点灭了的，插着的能拔起来；长眠者绕开火。第十九烽塔里那捆备用火把能拿（3 支）。新测试组 `torch`。2026-10-26 上线。
- 2026-10-25，**《铁冠之争》5.4a 长眠者群**（`games/ironcrown/`）。一群光着脚的长眠者顺着路线往北走：互相让开、绕开火和塔、人越多走得越快；挡在路上会被推倒、踩过（掉血、更冷）。近处 8 个画真人模型，其余用多实例。还没进剧情（5.4c 第一夜用）。新测试组 `sleepercrowd`。2026-10-26 上线。
- 2026-10-25，**《铁冠之争》5.3c 第十九烽的人**（`games/ironcrown/`）。黄昏到烽燧；团长马蒂亚斯（粮和柴只够三夜、明天的粮车「我什么都没说」）、烽长诺伯特（塔顶火盆边，「先过了今夜」）、营里四个兵；堤道失守的那条线要先扛一捆柴上塔顶。主线推进到「第一夜」。新测试组 `beaconpeople`。2026-10-26 上线。
- 2026-10-25，**《铁冠之争》高地夜里谷底的雾减淡**（`games/ironcrown/`）。羊脊村在谷底，夜里被暗的高度雾盖得发灰发糊；雾减淡、颜色亮一档，村子和山脊上一样清楚。2026-10-25 上线。
- 2026-10-24，**《铁冠之争》高地的夜调亮**（`games/ironcrown/`）。余火高地夜里月光、环境光调亮（雪地在月光下看得清），直接进第二章时从白天开始。2026-10-24 上线。
- 2026-10-24，**《铁冠之争》第二章对玩家打开（制作中）**（`games/ironcrown/`）。第一章章末出现「继续：第二章 · 熄灭的烽燧（制作中，可以先逛）」，进第二章时提示一次还没做完的部分；不再需要 `?preview=2`。2026-10-24 上线。
- 2026-10-24，**《铁冠之争》5.3b 第十九烽**（`games/ironcrown/`）。山脊上的「断角烽」：东北角塌了的方石塔，塔顶铁火盆的火是全图最亮的光（新的火苗着色器），一圈削尖的木栅（门楣挂着断了的号角）、只亮一扇窗的营房、快空了的柴棚和粮棚；新区域「第十九烽 · 塔里」：存柴的底层、贴墙的石梯、诺伯特的小屋、通塔顶的木梯。新测试组 `beacon19`。2026-10-24 上线。
- 2026-10-24，**《铁冠之争》5.3a 盘山路**（`games/ironcrown/`）。余火高地的盘山路：路边的雪檐和背风的雪窝是深雪（走得慢、不能跑、HUD 一行字和教学提示），四棵倒伏的松树（根盘翻起、树干积雪），半山一座顶塌了一半的废羊棚（棚里一堆冷灰），路边一排杆头涂沥青的雪杆，雪地上走留下脚印；岩坎脚下岩石贴图拉丝的问题一并修了。新测试组 `mountainroad`。2026-10-24 上线。
- 2026-10-24，**《铁冠之争》5.2c 寒冷与冻伤**（`games/ironcrown/`）。第二章高地户外的寒冷值：白天约 7 分钟涨满，夜里、风口更快，「生存」高的慢；火边、驿站里、烈酒降下来；涨满了冻伤（体力上限少三成，到火边歇 8 秒才好）。HUD 不加新条，冷的时候左下角一行字，第一次冷弹教学提示；跟着存档走，第一章不冷。新测试组 `cold`，全量 1842 项通过。2026-10-24 上线。
- 2026-10-24，**《铁冠之争》5.2b 羊脊村的人**（`games/ironcrown/`）。第二章开场主线「熄灭的烽燧」；驿站里的罗薇娜按第一章的选择换开场白、收伊薇特的信、说出第十九烽的烽长诺伯特并指路，烽誓团的征粮人讲缺粮和长眠者；村外牧羊女妮尔守着父亲往北去的脚印（支线「妮尔的父亲」开头），铁匠卖火把，老牧羊人和闩着门的女人各说几句。第二章仍未对玩家开放（`?preview=2`）。**2026-10-24 上线**。
- 2026-10-24，**《铁冠之争》5.2a 羊脊村（村子）**（`games/ironcrown/`）。余火高地山谷里的牧羊村：6 栋代码搭的矮石屋（干砌石墙、厚草皮屋顶压满雪、屋檐吊着压顶的石头、窗按时段亮灭）、厄尔德家的驿站（门通往新区域「驿站大堂」：大壁炉、长桌、罗薇娜的桌子、烽燧线图、空了的粮架）、铁匠棚、羊圈和羊、田间石墙、冻住的溪、石圈、往北去的光脚脚印；旅行地图第二章翻到「北境北部」（羊脊村、第十九烽）。字体子集重做。第二章仍未对玩家开放（`?preview=2`）。**2026-10-24 上线**。
- 2026-10-24，**《铁冠之争》5.1b 高地的树、石头、远处的烽燧塔**（`games/ironcrown/`）。代码搭的冷杉、云杉（枝叶用 Poly Haven fir_tree_01 的小枝照片拼成，CC0；枝上积雪、风吹枝梢）、半埋的灰岩、地图外的远景针叶林、山脊上一串烽燧塔（大半熄了，亮着的三座火光穿透雾）；树干和大石头挡人。第二章章节包 7.7 MB，主包不变；第二章仍未对玩家开放（`?preview=2`）。全量测试 1807 项通过。**2026-10-24 上线**。
- 2026-10-23，**《铁冠之争》5.1a 余火高地地图底座**（`games/ironcrown/`）。第二章第一张有起伏的连片地图：山谷、之字形盘山路（伏击段一侧岩坎）、山脊、白寂边缘的冰原，地图外层叠的远山；地面混四种写实贴图（Poly Haven CC0：积雪、带脚印的路、碎石、长地衣的灰岩），阴云照片天空按时段染色，风吹斜雪和贴地吹雪（D12 场景要更逼真美观的第一块）。贴图、天空和预先算好的高度场放在第二章章节包（7.3 MB，进第二章才下载，主包不变）；第二章还没对玩家开放，`?preview=2` 能从第一章章末进。全量测试 1797 项通过。**2026-10-24 上线**。
- 2026-10-23，**《铁冠之争》5.0 细化第二章「熄灭的烽燧」**（`games/ironcrown/design/`、`docs/IRONCROWN_ROADMAP.md`）。只改文档：`STORY.md` 第五节写到任务步骤与分支（场景、新人物、第一章带过来的旗标、两天的主线、劫粮 / 护粮、长眠者群、寒冷与冻伤、支线、新旗标、原创自查），路线图拆成 5.1–5.9；所有者定 D12「以后所有地图场景在贴合故事的前提下做得更逼真美观」，写成 `ART.md` 第十节的规则与每步验收。构建：不适用。2026-10-24 上线。
- 2026-10-23，**《铁冠之争》B.6b 士兵换装（二）**（`games/ironcrown/`）。**已上线**（2026-10-23，所有者说「全部上线」；重新构建 `play/`，`ic-8c528406`，71.2 MB，第一章章节包 `packs/ic-ch1-dd1e8293.pck`；同一份代码的构建里全量测试 1779 项通过、电脑 / 平板 / 手机冒烟通过；本地对 `play/` 打开霜渡镇、断口开打、家主走后的芦栈村、军阵试验场 0 报错）。
  - 修改：每个兵的模型合成一块，画得更省，近处换上真人外观的兵从 8 个加到 16 个；弓手左手拿弓，拉弓时举弓拉弦。
  - 新增：桦林哨卡、营地、渡口的无旗者和失守后庭院里巡逻的人也换上真人外观；对峙说崩了变成敌人时，还是原来那个人的样子。
- 2026-10-23，**《铁冠之争》B.6a 士兵换装**（`games/ironcrown/`）。**已上线**（2026-10-23，所有者说「全部上线」；重新构建 `play/`，`ic-8c528406`，71.2 MB，第一章章节包 `packs/ic-ch1-dd1e8293.pck`；同一份代码的构建里全量测试 1779 项通过、电脑 / 平板 / 手机冒烟通过；本地对 `play/` 打开霜渡镇、断口开打、家主走后的芦栈村、军阵试验场 0 报错）。
  - 修改：军阵和堤道夜战里离你最近的兵换上真人外观——按兵种穿衣服、外衣按阵营染色、胸前阵营布带、有的戴铁盔，手里拿剑、棍、长枪、弓或圆盾，出招、挨打、倒下、求饶都有动作。远一点的兵还是原来的占位外观（控制网页的绘制量）。
- 2026-10-23，**《铁冠之争》4.10b 长眠者、第一章完**（`games/ironcrown/`）。**已上线**（2026-10-23，所有者说「全部上线」；重新构建 `play/`，`ic-8c528406`，71.2 MB，第一章章节包 `packs/ic-ch1-dd1e8293.pck`；同一份代码的构建里全量测试 1779 项通过、电脑 / 平板 / 手机冒烟通过；本地对 `play/` 打开霜渡镇、断口开打、家主走后的芦栈村、军阵试验场 0 报错）。
  - 新增：家主走了以后回到芦栈村，一个跟你说过话的村民夜里没醒，闭着眼睛从你身边走过、往北走进芦苇，叫不醒——长眠者第一次露面。随后是第一章的章末画面「第二章 · 熄灭的烽燧　开发中」，按你这一章的选择写回顾。
- 2026-10-23，**《铁冠之争》4.10a 天亮 · 家主临终**（`games/ironcrown/`）。**已上线**（2026-10-23，所有者说「全部上线」；重新构建 `play/`，`ic-8c528406`，71.2 MB，第一章章节包 `packs/ic-ch1-dd1e8293.pck`；同一份代码的构建里全量测试 1779 项通过、电脑 / 平板 / 手机冒烟通过；本地对 `play/` 打开霜渡镇、断口开打、家主走后的芦栈村、军阵试验场 0 报错）。
  - 新增：堤道打完以后天亮。守住了从堡门回庭院，拿戒指的继承人守在家主床尾；失守了在芦苇里醒来，从水门钻进去，躲开庭院里巡逻的人摸进病房（被看见就被押进去，新家主从此不信你）。家主临终说出铁冠的秘密，让你去北边的烽燧线找当年另一个侍从。
- 2026-10-23，**《铁冠之争》4.9b 堤道夜战：变数与地形**（`games/ironcrown/`）。**已上线**（2026-10-23，所有者说「全部上线」；重新构建 `play/`，`ic-8c528406`，71.2 MB，第一章章节包 `packs/ic-ch1-dd1e8293.pck`；同一份代码的构建里全量测试 1779 项通过、电脑 / 平板 / 手机冒烟通过；本地对 `play/` 打开霜渡镇、断口开打、家主走后的芦栈村、军阵试验场 0 报错）。
  - 新增：收编了奥弗的，主力上来时他带人从芦苇里杀出来；没守住水门的，有 4 个人从水门摸到堡门背后；泥炭工站在伊薇特这边又守断口的，泥炭垛点着、一道火墙拦住堤道；开打前远处沼地上攻方的火把连成一条线。
  - 修改：堤道外面的芦苇挡视线、泥里走得慢；小队在堤道上两人一排地坚守和跟随。
- 2026-10-23，**《铁冠之争》4.9a 堤道夜战（核心）**（`games/ironcrown/`）。**已上线**（2026-10-23，所有者说「全部上线」；重新构建 `play/`，`ic-8c528406`，71.2 MB，第一章章节包 `packs/ic-ch1-dd1e8293.pck`；同一份代码的构建里全量测试 1779 项通过、电脑 / 平板 / 手机冒烟通过；本地对 `play/` 打开霜渡镇、断口开打、家主走后的芦栈村、军阵试验场 0 报错）。
  - 新增：入夜后出堡门，小队跟着你上堤道；走到和赫尔曼定下的断口或石拱就开打（先自动存档）。攻方分三波压上来（先头 8 人、主力 14 人、「芦刀」加斯帕和 6 名精兵），赫尔曼带 6 个人守石拱。攻方倒下或溃逃过半算守住；你这边溃逃过半、或者攻方 6 个人冲过石拱算失守。兵还是占位外观。
- 2026-10-23，**《铁冠之争》4.8b 入夜备战**（`games/ironcrown/`）。**已上线**（2026-10-23，所有者说「全部上线」；重新构建 `play/`，`ic-8c528406`，71.2 MB，第一章章节包 `packs/ic-ch1-dd1e8293.pck`；同一份代码的构建里全量测试 1779 项通过、电脑 / 平板 / 手机冒烟通过；本地对 `play/` 打开霜渡镇、断口开打、家主走后的芦栈村、军阵试验场 0 报错）。
  - 新增：交出印戒以后找堡守赫尔曼商量今晚怎么守——守堤道中段的断口还是靠堡门的石拱；他给你六个卫兵，说定后天黑透，卫兵在堡门里头列队，自动存档。埃德里克提醒过水门的，可以分两个人先去守水门；埃德里克要偷开水门的，入夜后再找他一次，口才说得动他就交出钥匙。
- 2026-10-23，**《铁冠之争》场景美化（五）：芦栈村的杂物**（`games/ironcrown/`）。**已上线**（2026-10-23，所有者说「之前做的全部上线」；重新构建 `play/`，`ic-bbdf970d`，71.1 MB，第一章章节包 `packs/ic-ch1-bd416b8c.pck`；同一份代码的构建里全量测试 1668 项通过、电脑 / 平板 / 手机冒烟通过；本地对 `play/` 打开霜渡镇、庭院、大厅、酒馆、鹭沼 0 报错）。
  - 新增：村口干岸停一辆装麻袋的手推车，堆着木桶、箱子、柴垛；客栈和各家门前摆酒桶、麻袋、捕鳗的柳条笼；码头上放桶、箱子和两根拴船桩；泥炭场里添一辆装泥炭的车、托宾小屋边一垛柴。都挡人、不压栈道和台阶。
- 2026-10-23，**《铁冠之争》场景美化（四）：写实贴图**（`games/ironcrown/`，所有者同意网页包涨到约 70 MB）。**已上线**（2026-10-23，所有者说「之前做的全部上线」；重新构建 `play/`，`ic-bbdf970d`，71.1 MB，第一章章节包 `packs/ic-ch1-bd416b8c.pck`；同一份代码的构建里全量测试 1668 项通过、电脑 / 平板 / 手机冒烟通过；本地对 `play/` 打开霜渡镇、庭院、大厅、酒馆、鹭沼 0 报错）。
  - 修改：黑鹭堡的城墙、主楼、塔楼和室内换成灰色不规则方石，和镇上的房子区分开；鹭沼的泥滩、干岸从代码画的图换成写实贴图（湿泥、压暗的草皮地）。
  - 素材：Poly Haven 三套（CC0），记在 `assets/SOURCES.md`。网页包 65.7 → 71.1 MB。
- 2026-10-23，**《铁冠之争》场景美化（三）：调色**（`games/ironcrown/`）。**已上线**（2026-10-23，所有者说「之前做的全部上线」；重新构建 `play/`，`ic-bbdf970d`，71.1 MB，第一章章节包 `packs/ic-ch1-bd416b8c.pck`；同一份代码的构建里全量测试 1668 项通过、电脑 / 平板 / 手机冒烟通过；本地对 `play/` 打开霜渡镇、庭院、大厅、酒馆、鹭沼 0 报错）。
  - 修改：整体加一道很轻的调色——暗部偏冷、亮部偏暖，画面更干净、更有电影感。
- 2026-10-23，**《铁冠之争》场景美化（二）：户外杂物、炊烟、落雪**（`games/ironcrown/`）。**已上线**（2026-10-23，所有者说「之前做的全部上线」；重新构建 `play/`，`ic-bbdf970d`，71.1 MB，第一章章节包 `packs/ic-ch1-bd416b8c.pck`；同一份代码的构建里全量测试 1668 项通过、电脑 / 平板 / 手机冒烟通过；本地对 `play/` 打开霜渡镇、庭院、大厅、酒馆、鹭沼 0 报错）。
  - 新增：所有有烟囱的房子冒炊烟；户外飘雪（低画质减半）；霜渡镇街边摆上柴堆、手推车、草垛、木桶、板条箱、麻袋；黑鹭堡庭院堡门两边挂黑鹭大旗和火把，院里添兵器架、草垛、柴堆、木桶。
  - 都是代码做的，不用外部素材，网页包大小不变。
- 2026-10-23，**《铁冠之争》场景美化（一）：室内陈设与灯光**（`games/ironcrown/`，所有者「在所有关卡建筑等场景的基础上美化，更漂亮美观逼真」）。**已上线**（2026-10-23，所有者说「之前做的全部上线」；重新构建 `play/`，`ic-bbdf970d`，71.1 MB，第一章章节包 `packs/ic-ch1-bd416b8c.pck`；同一份代码的构建里全量测试 1668 项通过、电脑 / 平板 / 手机冒烟通过；本地对 `play/` 打开霜渡镇、庭院、大厅、酒馆、鹭沼 0 报错）。
  - 新增：黑鹭堡大厅、兵营、病房、账房，酒馆、客栈、小教堂摆上陈设：白底黑鹭的纹章旗、挂毯、墙上的盾、兵器架、地毯、蜡烛和落地烛台、墙上的火把、箱子、木桶、板条箱、麻袋；小教堂挂深蓝底金星的教会旗。
  - 修改：室内亮一点（大厅、兵营的墙不再一片黑），几支火把带光、吊灯更亮。
  - 陈设都是代码搭的，不用外部素材，网页包大小不变。
- 2026-10-23，**《铁冠之争》修复：人物衣服下面的皮肤从肩膀、袖子、领口戳出来**（`games/ironcrown/`，所有者截图「衣服没包好，胳膊、颈部裸露、破损」，说「全部修复一下，然后上线」）。**已上线**（2026-10-23；重新构建 `play/`，`ic-5e86f48a`，65.7 MB，第一章章节包 `packs/ic-ch1-93eb75b6.pck`；同一份代码的构建里全量测试 1663 项通过、电脑 / 平板 / 手机冒烟通过；本地对 `play/` 打开霜渡镇、大厅、酒馆 0 报错；合并提交 `7988e677`，「Deploy Protected Ooglex Pages」运行 #1774 成功）。
  - 修复：人物的头是从整身底模里切出来的，原来只按高度切，把两肩和整条胳膊也留下了，藏在衣服下面一动就戳出来；改成只留脖子以上（重新导入两个头）。衣服往外撑一点、胳膊皮肤往里收一点。主角露出的胳膊改成深色（看起来是袖子和皮手套）。所有穿真人模型的 NPC 和主角都受益。
- 2026-10-22，**《铁冠之争》主角重新设计（猎魔人式）**（`games/ironcrown/`，所有者说「把披风去掉，重新设计服装，更霸气帅气，类似《巫师》主角，从服饰到发型」）。**已上线**（2026-10-22，所有者说「测试完上线」；重新构建 `play/`，`ic-8886afe0`，65.7 MB，第一章章节包 `packs/ic-ch1-3c62543a.pck`；同一份代码的构建里全量测试 1660 项通过、电脑 / 平板 / 手机冒烟通过；本地对 `play/` 打开测试场、霜渡镇、鹭沼 0 报错；合并提交 `d7aa27f9`，「Deploy Protected Ooglex Pages」运行 #1771 成功）。
  - 修改：第三人称的主角换成深色皮甲、银灰长发和胡子；去掉披风。
  - 新增：背上斜挎一把剑（剑鞘从左腰斜到右肩后，剑柄露在肩后），胸前交叉两条皮带；拔剑以后背上只剩空鞘，收剑时剑柄回到肩后。剑鞘和皮带是代码搭的（`actors/gear.gd`），不用外部素材；网页包大小不变。
  - 原创：只取「饱经风霜的猎人剑客」的气质，不用原作的狼头徽章、猫眼、背两把剑。
- 2026-10-22，**《铁冠之争》步骤 A.2b（主角部分）：主角换装与披风**（`games/ironcrown/`，所有者问「衣服怎么没有，能不能给主角找合适的衣服，最好带上披风」）。**已上线**（2026-10-22，所有者说「上线」；重新构建 `play/`，`ic-9238fc88`，65.7 MB，第一章章节包 `packs/ic-ch1-d04cf755.pck`；同一份代码的构建里全量测试 1656 项通过、电脑 / 平板 / 手机冒烟通过；本地对 `play/` 打开测试场、霜渡镇、鹭沼 0 报错；合并提交 `60aa4a9c`，「Deploy Protected Ooglex Pages」运行 #1769 成功）。
  - 新增：第三人称的主角穿上游侠那套衣服（护肩、护腕、皮带、长靴，颜色压暗一点、摘下兜帽），有发型和胡子；背上一件深红披风，跟着身体摆动，跑起来往后飘、停下慢慢垂回去，不穿进后背和腿。
  - 素材：衣服用已有的 Quaternius 服装包（CC0）；免费版没有披风，披风是代码搭的布（`actors/cape.gd`），不用外部素材。网页包大小不变。第一人称照旧只显示手里的剑。
  - 修复：A.1b 写技术文档时误删了 `TECH.md` 的「五、画质分档」标题，补回。
- 2026-10-22，**《铁冠之争》步骤 A.1b：主角战斗动作扩充**（`games/ironcrown/`，所有者问「之前上传的动作包够不够用」、说「先做这个」）。**已上线**（2026-10-22，所有者说「上线」；重新构建 `play/`，`ic-f1adf92d`，65.7 MB，第一章章节包 `packs/ic-ch1-388354bc.pck`；同一份代码的构建里全量测试 1648 项通过；本地对 `play/` 打开测试场、霜渡镇、桦林、鹭沼 0 报错；合并提交 `643284ac`，「Deploy Protected Ooglex Pages」运行 #1767 成功）。
  - 新增：轻击第三段（剑术 25「连环」后，跃起从头顶劈下）；冲刺突刺（跑着出剑，往前冲一步刺出去，伤害介于轻击和重击之间，能破防）；闪避（拔剑时按着 A / D / S 再按空格，手机推着摇杆点「跳」：往那边闪开约 2 米，开头一小段刀砍不着，耗体力；往前跳照旧是跳）。
  - 修改：第三人称轻击收招接收势动作；格挡被打破时换踉跄动作；受击胸口、头部轮换；从高处落下屈膝；空手重拳换成勾拳（原来借用的是抛掷动作）。第一人称加了第三段劈砍、突刺、剑被磕开的姿势。暂停菜单的操作说明写了闪避与突刺。
  - 素材：只用已有的 Quaternius 动作库免费版（CC0），不新下载；动作库 31 → 39 个，网页包 65.3 → 65.7 MB。
- 2026-10-18，**《铁冠之争》设计决定 D11：长眠者与远景大场面**（`games/ironcrown/design/`、`docs/IRONCROWN_ROADMAP.md`，只改文档）。所有者问「为什么没有龙、野火、大战」后同意建议：不加龙、流亡王族、野火，真打仍不超过 60 人；长眠者做得更可怕（第一章天亮第一次露面、第二章成群漫过山路、以后身边的人也可能长眠）；第三章磨坊之战远处加几百个背景兵，第一章堤道夜战先做远处的火把线。随 A.1b 一起合并上线（2026-10-22）。
- 2026-10-17，**《铁冠之争》步骤 A.2a+：人物动作**（`games/ironcrown/`，所有者说「人物站姿统一僵硬」「先做人物动作」）。**已上线**（2026-10-17，所有者说「上线」；重新构建 `play/`，`ic-bec25daf`，65.3 MB，第一章章节包 `packs/ic-ch1-05652956.pck`；本地对 `play/` 打开病房、酒馆、鹭沼、兵营 0 报错；合并提交 `5907d3a1`，「Deploy Protected Ooglex Pages」运行 #1722 成功）。
  - 新增：NPC 不再一起做同一个待机动作。按身份和场景配动作：更夫、修士、守墓人提灯，玛蒂尔达和客栈老板靠着柜台，伐木工、喝酒的泥炭工端杯子喝，泥炭工劈砍、码草皮的跪着干活，补网的女人、磨刀的兵跪着做活，烤火的人蹲着，卫兵拄剑，管家、伊薇特等人抱着胳膊，货郎、塞拉斯、阿尔里克边说边比划；每个人快慢、起点错开。手里的提灯、火把、斧头、杯子、剑用代码搭（不加外部素材），提灯、火把、杯子一直保持竖直。
  - 新增：和人说话时，说话的人换成说话的动作（坐着的坐着说；提灯、举火把的不换）。
  - 修改：病床上的家主奥斯瑞克换上真人模型，平躺在床上，醒来后用胳膊肘撑起身子。
  - 网页包仍约 65.3 MB（动作库从 19 个片段加到 31 个，+1.3 MB 左右）。
- 2026-10-17，**《铁冠之争》步骤 A.2a：NPC 换上真人模型**（`games/ironcrown/`）。**已上线**（2026-10-17，所有者选「接受」并说「上线」；重新构建 `play/`，`ic-e821bdb6`，64.0 MB，第一章章节包 `packs/ic-ch1-914324c1.pck`；本地对 `play/` 打开大厅、兵营、酒馆 0 报错；合并提交 `b6477676`，「Deploy Protected Ooglex Pages」运行 #1720 成功）。
  - 新增：34 个有身份的 NPC 从占位胶囊换成真人模型，按身份穿平民或游侠的衣服（换颜色区分贵族、修士、卫兵），配发型、胡子、发色；远处 32 米以外换回胶囊。素材是 Quaternius 的两个免费 CC0 包（所有者下载提供），来源记在 `assets/SOURCES.md`。
  - 修改：网页首次加载的目标由 60 MB 改为约 65 MB（所有者决定；网页包 58.6 → 64.0 MB）。
  - 验证：构建里全量测试 1607 项通过（新增 `looks` 组）；网页冒烟电脑 1280、平板 768、手机 360 全部通过，0 报错、0 横向溢出。
- 2026-10-17，**《铁冠之争》步骤 4.8a：黄昏 · 家主交出印戒**（`games/ironcrown/`）。**已上线**（2026-10-17，所有者说「上线」，4.7c、4.8a 一起；重新构建 `play/`，`ic-b4cbdf97`，58.6 MB，第一章章节包 `packs/ic-ch1-f2f3a9b2.pck`；本地对 `play/` 量扬声器输出：营地开打 marsh→battle、病房 night、黑鹭堡 keep，均有声；合并提交 `78afb3d2`，「Deploy Protected Ooglex Pages」运行 #1719 成功）。
  - 新增：在病房陪玛尔塔等到黄昏（时段按剧情推到黄昏），家主醒来。给他看修士的旧书，他认出星铁教会的书和修士的笔迹；借据可以交给他；问到继承人，他把家主印戒交给你：「交给该拿的人。」
  - 新增：把印戒交给阿尔里克（大厅）或伊薇特（兵营），借据也可以一起交出；另一位当场带着自己的人离堡，入夜前会回来夺门。声望随选择变化；水门按婚事支线的结果算好；走了的那位托你的支线、埃德里克的婚事到此为止。
  - 修改：还没交白芦根就等到黄昏的，白芦根支线结束（来不及熬了）。
  - 修改：第一章的时段只往前走——黄昏以后走旅行地图不会再回到白天。印戒交出后，赫尔曼、守门的卫兵、大厅的卫兵按交给了谁换说法。
  - 验证：构建里全量测试 1599 项通过（新增 `heir` 组 33 项）；网页冒烟三个宽度都通过（平板第一次在军阵一步超时，重跑一次通过）；独立审查无阻断，4 条要改的都改了。
- 2026-10-17，**《铁冠之争》步骤 4.7c：支线「沼地里的无旗者」**（`games/ironcrown/`）。**已上线**（2026-10-17，所有者说「上线」，4.7c、4.8a 一起；重新构建 `play/`，`ic-b4cbdf97`，58.6 MB，第一章章节包 `packs/ic-ch1-f2f3a9b2.pck`；本地对 `play/` 量扬声器输出：营地开打 marsh→battle、病房 night、黑鹭堡 keep，均有声；合并提交 `78afb3d2`，「Deploy Protected Ooglex Pages」运行 #1719 成功）。
  - 新增：伊薇特托你收编或赶走鹭沼深处那伙无旗者。去营地和奥弗（奥弗死在渡口的，是他手下的头目）谈：给伊薇特的粮单（营地的人说「谁给的粮实在就跟谁」以后，她写一张：粮仓三车燕麦）、给 50 枚银币，或者口才说动——收编；威吓——赶走，他们当场走进芦苇；或者拔剑真打，营地的四个人一起上，打完死的躺在原地。了结以后回去告诉伊薇特，瓦伦家声望 +5。收编无旗者声望 +10，赶走、打都会下降。
  - 新增：芦栈村的泥炭工——托宾要先结清堡里欠的三十枚泥炭钱（替伊薇特付，或者口才担保），说定了，到堤道夜战时他们会看着断口边上的泥炭垛。
  - 修改：奥弗死在渡口的，伊薇特和兵营的军士说的是「灰手剩下的那伙人」，不再把他当活人说。
  - 内部：对话条件「某人死了」、动手效果带打赢时旗标的值、任务阶段按旗标自动推进；鹭沼平时不烘焙导航，营地开打时只烘焙营地那块（无头测试 14 毫秒）。
  - 验证：构建里全量测试 1566 项通过（新增 `outlaws` 组 45 项）；网页冒烟电脑 1280、平板 768、手机 360 都通过（新增营地开打一步，浏览器里烘焙营地导航 23–46 毫秒），0 报错、0 横向溢出；独立审查无阻断，5 条要改的都改了。
- 2026-10-17，**《铁冠之争》配乐与剧本核对**（`games/ironcrown/`）。**已上线**（2026-10-17，所有者说「上线」；重新构建 `play/`，`ic-3e1c564b`，58.6 MB，第一章章节包 `packs/ic-ch1-5a502930.pck`；本地对 `play/` 量扬声器输出：酒馆打架 town→battle、病房 night、黑鹭堡 keep，均有声；合并提交 `2d3ed7ee`，「Deploy Protected Ooglex Pages」运行 #1713 成功）。
  - 新增：打起来（酒馆打架、桦林伏击、渡口对峙、奥弗营地）自动换战斗配乐，安静 4 秒后换回场景的曲子。
  - 修改：病房（家主昏睡）改放安静的夜曲，不再放带鼓点的黑鹭堡曲；五首曲子按人耳听感统一响度并软限幅，手机、笔记本小喇叭上夜曲、鹭沼不再明显偏轻（小喇叭响度差从 13 dB 缩到 3 dB）。
  - 验证：构建里全量测试 1521 项通过；浏览器里逐场景量扬声器输出，酒馆打架 town→battle、病房 night，各场景 -19～-29 dBFS。
- 2026-10-17，**《铁冠之争》修复：网页版没有声音**（`games/ironcrown/`）。**已上线**（2026-10-17，所有者确认从序章起全程有背景音乐后说上线；重新构建 `play/`，`ic-0b08bcc6`，58.5 MB，第一章章节包 `packs/ic-ch1-d229c967.pck`；本地对 `play/` 量扬声器输出：黑鹭堡 -21～-29 dBFS、鹭沼 -23～-27 dBFS；合并提交 `ea262a96`，「Deploy Protected Ooglex Pages」运行 #1711 成功）。
  - 所有者反馈上线后听不到音乐。原因：M.1 在运行时新建了「Music」音频总线，网页版（声音按样本交给浏览器放）因此把主总线的输出改接到了新总线上，主总线不再接扬声器——不光音乐，开场的钟声也没了。改成不新建总线、音乐走主总线、音量在播放器上算；网页上的样本不循环时放完从头再放。
  - 验证：在浏览器里接分析器量扬声器输出：修复前黑鹭堡、开场都是 -180 dBFS（完全无声），修复后黑鹭堡的音乐 -20～-36 dBFS、过了 60 秒照样在放，开场的钟声也有了；自动化测试 1516 项通过。
- 2026-10-17，**《铁冠之争》步骤 M.1：背景音乐**（`games/ironcrown/`）。**已上线**（2026-10-17，所有者说「上线」；重新构建 `play/`，`ic-b0b7627b`，58.5 MB，第一章章节包 `packs/ic-ch1-c39a6b3e.pck`；合并提交 `75691653`，「Deploy Protected Ooglex Pages」运行 #1710 成功）。
  - 五首原创配乐（代码作曲合成，`tools/compose_music.py`）：霜渡镇白天、序章的夜、鹭沼、黑鹭堡、军阵；按区域和时段自动换曲、交叉淡入淡出；开场先听钟声；暂停菜单加「背景音乐」开关和「音乐音量」。所有者给的 YouTube 曲子打不开、许可不清楚，没用。
  - 验证：自动化测试 1514 项通过（新增 `music` 组）；网页冒烟三个宽度都通过；独立审查 2 条要改的都改了。详见 `games/ironcrown/TEST_REPORT.md`。
- 2026-10-17，**《铁冠之争》步骤 4.7b：支线「白芦根」「埃德里克的婚事」**（`games/ironcrown/`）。**已上线**（2026-10-17，所有者说「上线」，4.5c–4.7b 一起；重新构建 `play/`，`ic-cfec88d8`，57.0 MB，第一章章节包 `packs/ic-ch1-da1584f0.pck`；合并提交 `4aeed463`，「Deploy Protected Ooglex Pages」运行 #1709 成功）。
  - 白芦根：玛尔塔托你以后，鹭沼深处的泥滩上能采到，三株交给她。埃德里克的婚事（序章交出他时）：找伊薇特帮他退亲、劝他留下，或者告诉阿尔里克；水门在 4.8 按婚事结果和继承人一起算。
  - 验证：自动化测试 1498 项通过（新增 `errands` 组）；网页冒烟三个宽度都通过；独立审查 4 条要改的都改了。详见 `games/ironcrown/TEST_REPORT.md`。
- 2026-10-17，**《铁冠之争》步骤 4.7a：支线「皮毛税账册」**（`games/ironcrown/`）。**已上线**（2026-10-17，所有者说「上线」，4.5c–4.7b 一起；重新构建 `play/`，`ic-cfec88d8`，57.0 MB，第一章章节包 `packs/ic-ch1-da1584f0.pck`；合并提交 `4aeed463`，「Deploy Protected Ooglex Pages」运行 #1709 成功）。
  - 新区域：黑鹭堡的账房。进去的两条路：赫尔曼的钥匙（口才，或瓦伦家信得过你）、撬窄巷里那扇小窗（潜行；被抓则支线到此为止、瓦伦家声望 -10）。账册交给阿尔里克或伊薇特，各有声望变化；自己留着到 4.8 再算。
  - 验证：自动化测试 1478 项通过（新增 `ledger` 组）；网页冒烟三个宽度都通过；独立审查 4 条要改的都改了。详见 `games/ironcrown/TEST_REPORT.md`。
- 2026-10-17，**《铁冠之争》步骤 4.6：NPC 作息**（`games/ironcrown/`）。**已上线**（2026-10-17，所有者说「上线」，4.5c–4.7b 一起；重新构建 `play/`，`ic-cfec88d8`，57.0 MB，第一章章节包 `packs/ic-ch1-da1584f0.pck`；合并提交 `4aeed463`，「Deploy Protected Ooglex Pages」运行 #1709 成功）。
  - 同一个人按时段换地方、换开场白：伊薇特黄昏、夜里在兵营；赫尔曼黄昏在大厅门口、夜里守堡门；托宾黄昏、夜里在客栈火塘边；阿尔里克、玛尔塔、守门的卫兵、守水门的老头按时段换开场白。剧情改时段时人当场换地方。剧情推到黄昏在 4.8，现在用 `?daypart=dusk` 看。
  - 验证：自动化测试 1451 项通过（新增 `schedule` 组）；网页冒烟三个宽度都通过；独立审查 5 条要改的都改了。详见 `games/ironcrown/TEST_REPORT.md`。
- 2026-10-16，**《铁冠之争》步骤 4.5c：病房、兵营、水门、账房**（`games/ironcrown/`）。**已上线**（2026-10-17，所有者说「上线」，4.5c–4.7b 一起；重新构建 `play/`，`ic-cfec88d8`，57.0 MB，第一章章节包 `packs/ic-ch1-da1584f0.pck`；合并提交 `4aeed463`，「Deploy Protected Ooglex Pages」运行 #1709 成功）。
  - 新区域：黑鹭堡的病房（医师玛尔塔、床上昏睡的家主奥斯瑞克）和兵营（伊薇特的军士和三个兵）；两位继承人都托过你后病房推得开，伊薇特见过你（或从侧门进来）后兵营推得开。看过家主，主线推进到「等黄昏」；玛尔塔托你采白芦根（支线开始）。守水门的老头能让你坐泥炭船回芦栈村；账房还锁着。没做完的两个目标写着「开发中」。
  - 验证：自动化测试 1429 项通过（新增 `keep` 组）；网页冒烟病房与兵营一步三宽度都过（电脑整体差一项鹭沼搭块等超时，同路单独复测 61 秒搭完）；中画质病房、兵营 49–56 次绘制；独立审查 1 条阻断（4.5b 旧存档进不了病房）和 5 条要改的都改了。详见 `games/ironcrown/TEST_REPORT.md`。
- 2026-10-16，**《铁冠之争》步骤 4.5b：大厅与两位继承人**（`games/ironcrown/`）。**已上线**（2026-10-16，所有者说「上线」，4.4b–4.5b 一起；重新构建 `play/`，`ic-6ba38af4`，56.9 MB，第一章章节包 `packs/ic-ch1-6fbe4995.pck` 36 KB；合并提交 `207f9f88`，「Deploy Protected Ooglex Pages」运行 #1698 成功）。
  - 新区域：黑鹭堡大厅（庭院主楼的门进）；阿尔里克（托你拿皮毛税的账）、伊薇特（托你收编无旗者），顺序任意，都听完主线推进到「去看家主」；两条支线接下（做完在 4.7）；交出埃德里克的，他在窗边；塞弗林家的信使。
  - 验证：自动化测试 1399 项通过（新增 `hall` 组）；网页冒烟大厅一步三宽度都过（电脑整体差一项鹭沼搭块等超时，单独复测正常）；中画质大厅 52–57 次绘制；独立审查 3 条要改的都改了。详见 `games/ironcrown/TEST_REPORT.md`。
- 2026-10-16，**《铁冠之争》步骤 4.5a：进黑鹭堡**（`games/ironcrown/`）。**已上线**（2026-10-16，所有者说「上线」，4.4b–4.5b 一起；重新构建 `play/`，`ic-6ba38af4`，56.9 MB，第一章章节包 `packs/ic-ch1-6fbe4995.pck` 36 KB；合并提交 `207f9f88`，「Deploy Protected Ooglex Pages」运行 #1698 成功）。
  - 堡门前的卫兵看引荐信放人；没有引荐信的三种办法：托宾的泥炭船（水门）、伊薇特的老兵（兵营侧门）、奥弗的船（水门，20 枚银币）。
  - 新区域：黑鹭堡的庭院（主楼、兵营、病房塔楼、账房、井、水门）；堡守赫尔曼按你从哪进来的说话，主线推进到「去大厅」；见过他以后堡门推得开。大厅等的门还关着（4.5b、4.5c）。
  - 验证：自动化测试 1380 项通过（新增 `castle` 组）；网页冒烟黑鹭堡一步三宽度都过（手机整体差一项军阵等超时，单独复测正常）；中画质庭院 134–148 次绘制（预算 400）；独立审查 4 条要改的都改了。详见 `games/ironcrown/TEST_REPORT.md`。
- 2026-10-16，**《铁冠之争》步骤 4.4c：鹭沼深处与营地**（`games/ironcrown/`）。**已上线**（2026-10-16，所有者说「上线」，4.4b–4.5b 一起；重新构建 `play/`，`ic-6ba38af4`，56.9 MB，第一章章节包 `packs/ic-ch1-6fbe4995.pck` 36 KB；合并提交 `207f9f88`，「Deploy Protected Ooglex Pages」运行 #1698 成功）。
  - 芦栈村栈道西头的木板路通进芦苇荡：泥滩、长枯树的土墩，最西边土墩上是无旗者的营地（营火、窝棚），托宾会指路。
  - 营地按序章怎么了结「灰手」奥弗：友善的直接聊；打过一仗的要口才、威吓或给 40 枚银币才肯说话，没说动就让你滚；奥弗死在渡口的，由手下的头目接话。这一步只谈不打（真打和鹭沼的按块导航在 4.7）。
  - 第一章起渡口不再跪着认输的奥弗（他去了营地）。
  - 验证：自动化测试 1353 项通过（新增 `deepmarsh` 组）；网页冒烟三宽度通过（新加营地一步）；中画质鹭沼 82–221 次绘制（预算 400）、手机低画质 59–112 次；独立审查 3 条要改的都改了。详见 `games/ironcrown/TEST_REPORT.md`。
- 2026-10-16，**《铁冠之争》步骤 4.4b：芦栈村的人与三条消息**（`games/ironcrown/`）。**已上线**（2026-10-16，所有者说「上线」，4.4b–4.5b 一起；重新构建 `play/`，`ic-6ba38af4`，56.9 MB，第一章章节包 `packs/ic-ch1-6fbe4995.pck` 36 KB；合并提交 `207f9f88`，「Deploy Protected Ooglex Pages」运行 #1698 成功）。
  - 到了芦栈村，主线「黑鹭之争」从「去芦栈村」换成「在芦栈村打听」；三条消息顺序任意，拿到两条换成「去黑鹭堡」（堡门仍锁着，4.5 开门）。
  - 村里有人了：泥炭场的工头托宾（堤道的断口、堡背面的水门）、小码头的渡工（口才检定或给 3 枚银币才说塞弗林家的信使）、两个泥炭工、补网的女人。
  - 「歪桩客栈」能进了（新的室内区域）：老板、两拨招兵的人（阿尔里克的军士、伊薇特的老兵，说法相反）、两个只说一句的客人；吧台边一根歪了的老木桩、泥炭火塘、吊灯，窗外颜色跟着时段；能买面包、烈酒。
  - 序章选「勒索」的：卡斯韦尔家的收账人吉尔伯特在客栈等你，想买回借据——150 枚银币（口才说动了 200），卡斯韦尔家声望上升；也可以不卖。
  - 地图册多了「鹭沼一带」（在客栈里按 M 先看它）。读 4.4a 时在鹭沼存的档，主线也会接上；没和维克托说话就出发的也接上。
  - 人仍是占位胶囊（A.2 换装）；两拨招兵的人和几个路人是新加的，吉尔伯特的价钱是暂定，请所有者确认。
  - 验证：自动化测试 1323 项通过（新增 `reedwharf` 组）；网页导出（临时目录）；网页冒烟三宽度（新加芦栈村一步）；中画质鹭沼 82–200 次绘制（预算 400）、客栈 54–65 次，手机低画质鹭沼 59–112 次；独立审查 4 条要改的都改了。详见 `games/ironcrown/TEST_REPORT.md`。
- 2026-10-10，**《铁冠之争》步骤 4.4a：鹭沼连片地图底座与芦栈村地形**（`games/ironcrown/`）。**已上线**（2026-10-15，所有者说「上线4.4a」；重新构建 `play/`，`ic-deaa908c`，56.8 MB，第一章章节包 `packs/ic-ch1-08fd59f6.pck` 32 KB；合并提交 `8a30e5e0`，「Deploy Protected Ooglex Pages」运行 #1679 成功）。
  - 第一章从霜渡镇路牌出发去芦栈村，现在真能到了：芦栈村、堤道、黑鹭堡门前是一张连续的户外地图（不再一处一处走门），旅行地图上的芦栈村、黑鹭堡是这张图上的两个出生点（到黑鹭堡是站在堡门前）；村口路牌、东头路口、堡门前路牌三处能出发。
  - 芦栈村：泥滩上的高脚屋、木栈道、最大的「歪桩客栈」、泥炭场、小码头和平底船、芦苇；石砌堤道 82 米（中段断口搭着木板、靠堡门一座石拱）；黑鹭堡在雾里慢慢显出来，堡门锁着、写明还在开发中。村里的人（客栈老板、托宾、渡工、吉尔伯特）、客栈里面、三条消息在 4.4b。
  - 泥滩走进去变慢、不能跑，屏幕上写着「泥潭：走得慢，不能跑」，第一次踩进去有教学提示；深水边挡人走（不挡视线），掉出地图会放回刚才站稳的地方。地图册「本地」页是整张鹭沼，写你在芦栈村、堤道还是黑鹭堡外；存档栏位也写上。
  - 不下载新贴图（泥滩、干岸、茅草是代码画的），首次加载 56.8 MB（原 56.7 MB）。远处的部分进场以后分几帧搭完、按距离显示（网页上单件最慢 20–35 毫秒，可能偶尔顿一下）；真机还没测。
  - 修复：房子窗外的光晕原来是一格一格的光斑（霜渡镇夜里也有，只是淡），现在每扇亮窗外是一团光。
  - 已知限制：到了芦栈村以后，主线「黑鹭之争」还写着「去芦栈村」，下一段目标在 4.4b 接上；村里还没有人、客栈进不去。
  - 验证：自动化测试 1266 项通过（新增 `marsh` 组 33 项：布局、出生点、深水边都有墙、分帧搭建、按距离显示、泥潭、掉出地图、地图分块和出发地点、读档）；网页导出（临时目录，没动仓库里的 `play/`）；网页冒烟电脑、平板、手机三宽度通过（新加鹭沼一步：从路牌出发到芦栈村、村口出发、泥里不能跑、鹭沼地图）；中画质鹭沼 82–179 次绘制（预算 400，霜渡镇 366）、手机低画质 59–102 次；两路独立审查共 13 条，都改了。上线前在仓库里重新构建 `play/`（构建时自动化测试 1266 项再跑一遍），网页冒烟三宽度复测通过。详见 `games/ironcrown/TEST_REPORT.md`。
- 2026-10-09，**《铁冠之争》步骤 3.11：区域地图与总图（地图册）**（`games/ironcrown/`）。**已上线**（2026-10-09，所有者说「上线」；重新构建 `play/`，`ic-125239f0`，56.7 MB，第一章章节包 `packs/ic-ch1-3350f548.pck` 32 KB；合并提交 `1fd216c0`，「Deploy Protected Ooglex Pages」运行 #1590 成功）。
  - 所有者说地图界面「加上」：按 M 或点右上角新加的「地图」打开地图册。「本地」是你所在区域的平面图——街、房子、水、树林、墓地，你在哪、面朝哪，出口带编号，选一个出口写它通往哪里、在你哪边多远；「一带」是霜渡镇、酒馆、墓园、小教堂、桦林、渡口怎么连的示意图；第一章起还有「北境西部」（旅行地图）。
  - 只用来看：不画人、不画东西、不标任务，出发仍然只能在路牌旁。序章按 M 现在打开地图（原来只提示「序章没有旅行地图」）；第一章离路牌远按 M 先看「本地」，旅行地图在「北境西部」页签里。屋子里的「本地」页不说东南西北，只说离你多远。
  - 右上角按钮改成五个（菜单、地图、任务、背包、角色），都加大到 44 × 44，手机上好点；手机竖屏标题字小一号。
  - 修正：小教堂的祭坛台往北偏了 0.6 米（烛台底座悬空），现在落在地上。
  - 验证：自动化测试 1233 项通过（新增 `areamap` 组 68 项，拿地图和搭出来的场景逐个对照）；网页冒烟电脑、平板、手机三宽度；多角度对抗审查后又修 3 处。详见 `games/ironcrown/TEST_REPORT.md`。
- 2026-10-09，**《铁冠之争》步骤 3.10：区域出口与边界做实**（`games/ironcrown/`）。**已上线**（2026-10-09，所有者说「下一步上线」；重新构建 `play/`，`ic-d5da3d08`，56.8 MB，第一章章节包 `packs/ic-ch1-856d5eaa.pck` 32 KB；合并提交 `c127dd76`，「Deploy Protected Ooglex Pages」运行 #1588 成功）。
  - 起因：所有者截图里渡口北头「回桦林的路」只是空雪地上一块黑门板。现在霜渡镇、墓园、桦林、渡口走得到的范围外面都是白桦林，地面一直铺进雾里，出口外的路伸进林子；路口两边有木栅栏（挡人），霜渡镇南门、渡口北头挂着夜里亮的灯笼，渡口北头新做了写着「桦林」的门柱。
  - 区域之间仍然走门（所有者定的「A + B」里的 A）；B——第一章的鹭沼做成一张连续的户外地图——从 4.4 开始，已写进路线图。区域地图 / 总图界面暂不加。
  - 性能：中画质每个户外区域多 4–40 次绘制调用（霜渡镇最多 368 次，预算 400）、三角面多几万；手机默认的低画质远处那圈树不画、近处只画六成。真机还没测。
  - 验证：自动化测试 1163 项通过（新增 29 项）；网页导出（临时目录）；网页冒烟三宽度；多角度对抗审查后又修 10 处（最重要的：渡口北头的栅栏能被穿过去）。详见 `games/ironcrown/TEST_REPORT.md`。
- 2026-10-09，**《铁冠之争》步骤 4.3：霜渡镇清晨（第一章开场）**（`games/ironcrown/`）。**已上线**（2026-10-09，所有者说「下一步上线」；重新构建 `play/`，`ic-d5da3d08`，56.8 MB，第一章章节包 `packs/ic-ch1-856d5eaa.pck` 32 KB；合并提交 `c127dd76`，「Deploy Protected Ooglex Pages」运行 #1588 成功）。
  - 第一章开放：序章结束画面出「继续：第一章 · 黑鹭堡」，进去是霜渡镇的清晨，领主维克托在宅邸门口等你。
  - 按序章的选择有三套开场：交出——拿到引荐信，借据要亲手交给家主；放走——向维克托撒谎（口才检定）或说实话，撒谎被识破、说实话都没有引荐信；勒索——先让埃德里克闭嘴（口才或 40 枚银币），否则他当面说出来，瓦伦家声望大降。
  - 新主线「黑鹭之争」：从路牌出发去芦栈村。芦栈村还在开发中，第一章目前到这里为止，地图上写明。
  - 序章的人到了清晨换了说法，不再重开序章的事；点了「在雾里再走走」的，之后去小教堂找修士还能进第一章。
  - 验证：自动化测试 1134 项通过（新增 51 项）；网页导出（临时目录）；网页冒烟电脑、手机通过，平板有一项军阵等待超时（单独复测正常，和本步骤无关）；多角度对抗审查后又修 9 处。详见 `games/ironcrown/TEST_REPORT.md`。
- 2026-10-08，**《铁冠之争》步骤 4.2：时段与旅行地图**（`games/ironcrown/`）。**已上线**（2026-10-09，所有者说「下一步上线」；重新构建 `play/`，`ic-d5da3d08`，56.8 MB，第一章章节包 `packs/ic-ch1-856d5eaa.pck` 32 KB；合并提交 `c127dd76`，「Deploy Protected Ooglex Pages」运行 #1588 成功）。
  - 时段：清晨、白天、黄昏、夜四套光照（天色、远雾、日光方位、窗户亮不亮、街灯灭不灭），按剧情切换，跟着存档走。序章仍是夜、和以前一样；第一章从霜渡镇的清晨开始（现在玩家还进不了第一章，4.3 做好开场后开放）。室内不受影响。
  - 敌人在暗处能看多远跟着时段变（夜 8 米、黄昏 12、清晨 14、白天 20），灭掉的灯不再照亮你。
  - 旅行地图：手绘风格的北境西部（霜渡镇、芦栈村、黑鹭堡），第一章对着宅邸门口的路牌「查看地图」或按 M 打开；出发前自动存档，走大半天到了是白天。芦栈村、黑鹭堡还没做好，地图上写明「还没做好」，现在哪儿都去不了。
  - 修复：刚进新区域马上打开地图或暂停菜单时，黑屏淡入停在半路盖住界面；打架输了的「眼前一黑」同样修好。
  - 验证：自动化测试 1083 项通过（新增 63 项）；网页导出（临时目录）；网页冒烟 1280 / 768 / 360 三宽度通过；多角度对抗审查后又修 6 处。详见 `games/ironcrown/TEST_REPORT.md`。
- 2026-10-05，**《铁冠之争》步骤 4.1：章节衔接与章节包**（`games/ironcrown/`）。**已上线**（2026-10-08，所有者说「先上线 4.0 和 4.1」；重新构建 `play/`，`ic-10de6ba9`，56.7 MB，第一章章节包 `packs/ic-ch1-f0bb8056.pck` 32 KB；合并提交 `1dac509c`，「Deploy Protected Ooglex Pages」运行 #1584 成功）。
  - 第一章起，每章的内容做成单独的「章节包」，进那一章时才下载，第一次打开游戏不会变慢（仍是 56.7 MB）；下载过的章节包留在浏览器里，下次直接用。下载时有进度条，失败会写明原因，可以重试或返回。
  - 序章结束画面准备好了「继续：第一章 · 黑鹭堡」：下载第一章 → 回到霜渡镇宅邸门口，门口立着一块「往鹭沼 · 黑鹭堡」的路牌。存档会记下是第几章，以前的存档照常能读。
  - 这个按钮要等第一章的开场（4.3）做好才对玩家显示，现在正常玩看不到变化（测试可以用网页 `?preview=1` 预览）。
  - 上线前复测（2026-10-08）：自动化测试 1020 项通过；网页冒烟平板、手机通过，电脑宽度在本环境软件渲染下有等待超时（每遍不同的一项，线上旧版同样慢），详见 `games/ironcrown/TEST_REPORT.md`；冒烟脚本 `tools/smoke_web.js` 修正两处等待时间（参数是次数不是秒）。
  - 验证：自动化测试 1020 项通过（新增 25 项）；网页导出（临时目录），章节包在浏览器里下载、挂载、复用都实测过；网页冒烟 1280 / 768 / 360 三宽度通过。详见 `games/ironcrown/TEST_REPORT.md`。
- 2026-10-05，**《铁冠之争》步骤 B.5：60 人性能**（`games/ironcrown/`）。**已上线**（2026-10-05，所有者要求「全部上线」；重新构建 `play/`，`ic-23794505`，56.7 MB；合并提交 `a0d880b`，「Deploy Protected Ooglex Pages」运行 #1568 成功）。
  - 军阵里 60 个兵同屏时，画面要画的东西少了一大半：绘制调用低 / 中 / 高画质从 447 / 656 / 658 次降到 202 / 281 / 283 次，进了 400 次的预算（每个占位兵从六七次合并成两次）。外观不变，被打中时整个人一起闪红。
  - 站着不动的兵、跪地求饶的兵不再每帧算碰撞和动作；以后换成人物模型（B.6），离镜头 15 米以外的兵动作每两帧算一次。
  - 新增给真机用的军阵基准：网页 `?test=3&n=30&perf=1`，60 人开打后在观战台和两军之间各测几秒，帧率、最慢一帧、绘制调用、逻辑耗时显示在画面上，截图发回来就行（测的时候你不参战、不会自动存档）。**要等上线以后才能在手机上打开。**
  - 基准测试结果表（包括原来霜渡镇那一份）的最后一行在手机竖屏上放不下，改成两行。
  - 验证：自动化测试 995 项通过（新增 `armyperf` 组 14 项）；网页导出（临时目录）；网页冒烟 1280 / 768 / 360 三宽度通过。详见 `games/ironcrown/TEST_REPORT.md`。
- 2026-10-05，**《铁冠之争》步骤 B.4：兵种**（`games/ironcrown/`）。**已上线**（2026-10-05，所有者要求「全部上线」；重新构建 `play/`，`ic-23794505`，56.7 MB；合并提交 `a0d880b`，「Deploy Protected Ooglex Pages」运行 #1568 成功）。
  - 军阵里多了三种兵：**剑盾兵**（左手一面涂成阵营颜色的盾，正面的轻击多半挡得住、正面射来的箭全挡，重击能破防，绕到背后就挡不住）、**长枪兵**（够得比剑兵远将近 1 米，往前刺）、**弓手**（站在 5–16 米外放箭，越远越不准；你冲到跟前他会往后退，血少、容易求饶）。
  - 箭会穿过射手的自己人；射向你的箭，正对着举剑能挡住（耗体力）。
  - 军阵试验场（网页 `?test=3`）每边 10 人改成：剑盾 2、剑兵 2、长枪 2、民兵 2、弓手 1、队长 1；黑带援军是剑盾、剑兵、弓手、民兵各一个。
  - 兵仍是占位胶囊，长枪和弓的动作是代码摆的简化版；正式动作和外观在 B.6 再定，这一步没有用到新素材。
  - 验证：自动化测试 981 项通过（新增 17 项）；网页导出（临时目录）；网页冒烟 1280 / 768 / 360 三宽度通过；网页 60 人每帧逻辑 8.2 毫秒（预算 10 毫秒）。详见 `games/ironcrown/TEST_REPORT.md`。
- 2026-10-05，**《铁冠之争》步骤 B.3：士气、溃逃与胜负**（`games/ironcrown/`）。**已上线**（2026-10-05，所有者要求「全部上线」；重新构建 `play/`，`ic-23794505`，56.7 MB；合并提交 `a0d880b`，「Deploy Protected Ooglex Pages」运行 #1568 成功）。
  - 军阵里的兵有了士气：身边的同伴倒下、被两个人同时打、敌多我少会慌，己方队长被打倒全队大慌；占优、你站在身边会稳住。士气太低就逃跑或跪地求饶。
  - 一方倒下、求饶、逃跑的人超过一半，剩下的全体溃逃，这一方就输了；打倒对面的队长是扭转战局的好办法。
  - 军阵试验场（网页 `?test=3`）：每边多了一个背上插旗的队长，黑带开打 12 秒后来 4 个援军；右上角写战况（两边人数、援军、士气是「稳 / 动摇 / 快崩了」），打完写谁赢了。开打前自动存档。
  - 验证：自动化测试 964 项通过（新增 22 项）；网页导出（临时目录）；网页冒烟 1280 / 768 / 360 三宽度通过。详见 `games/ironcrown/TEST_REPORT.md`。
- 2026-10-04，**《铁冠之争》步骤 B.2：友军小队与指令**（`games/ironcrown/`）。**已上线**（2026-10-05，所有者要求「全部上线」；重新构建 `play/`，`ic-23794505`，56.7 MB；合并提交 `a0d880b`，「Deploy Protected Ooglex Pages」运行 #1568 成功）。
  - 军阵试验场（网页 `?test=3`）里，白带前排 6 个人是你的小队，头顶有金色 ◆，右上角写「◆ 小队 6 人：冲锋」。
  - 三个命令：跟随我（电脑按 1：在你身后排队跟着走，只打你身边的敌人）、原地坚守（2：在你面前排成一线守住，只打靠近的敌人）、冲锋（3，默认：自己找敌人打）。手机 / 平板点「视角」上方的「令」，再选「跟随」「坚守」「冲锋」。
  - 修复：小队走向队形时撞上你或别的兵会卡住不动，现在会侧身绕开。
  - 验证：自动化测试 942 项通过（新增 24 项）；网页导出（临时目录）；网页冒烟 1280 / 768 / 360 三宽度通过（电脑按键、触屏「令」都能下命令）。详见 `games/ironcrown/TEST_REPORT.md`。
- 2026-10-04，**《铁冠之争》步骤 3.9：条件不够的对话选项显示成灰色**（`games/ironcrown/`）。**已上线**（2026-10-05，所有者要求「全部上线」；重新构建 `play/`，`ic-23794505`，56.7 MB；合并提交 `a0d880b`，「Deploy Protected Ooglex Pages」运行 #1568 成功）。
  - 只差银币或物品的选项不再藏起来，而是灰色显示在原来的位置，后面写明还差什么，例如「（需要：30 枚银币（身上 12 枚））」「（需要：雇佣信）」；灰色的选项不编号、点不了，能选的照旧按 1、2、3 编号。
  - 和剧情进度有关的条件不满足时照旧隐藏；会提前透露剧情的 5 个选项（例如还没找到墓室里的信时「把信递给他」）也照旧隐藏。
  - 验证：自动化测试 918 项通过（新增 13 项）；网页导出（临时目录）；网页冒烟 1280 / 768 / 360 三宽度通过。详见 `games/ironcrown/TEST_REPORT.md`。
- 2026-10-04，**《铁冠之争》步骤 B.1：阵营与士兵对打**（`games/ironcrown/`）。**已上线**（2026-10-05，所有者要求「全部上线」；重新构建 `play/`，`ic-23794505`，56.7 MB；合并提交 `a0d880b`，「Deploy Protected Ooglex Pages」运行 #1568 成功）。
  - 新增军阵试验场（网页 `?test=3`）：一片围起来的雪地，白带（你这边）对黑带各 10 人，加 `&n=30` 每边 30 人（最多 60）。开局 3 秒后开打，你可以冲上去帮忙，也可以走上身后的观战台看。
  - 兵会自己挑对手：最近的敌方，被别人盯得多的就让给别人，所以打成一对一、二对一，不会全挤成一团；每个人同时最多被 2 个人砍（你也一样）。黑带的人也会来砍你，你的剑砍不到白带的人。一方全倒下、求饶或逃跑就结束，屏幕提示谁赢了。
  - 只有你打倒的人才影响声望；军阵里的普通兵倒下、求饶不写进存档，也不留搜刮点。序章原有的敌人行为不变。
  - 兵仍是占位胶囊（罩袍按阵营上色，胸前一道白 / 黑布带）；指挥、士气与溃逃、兵种在 B.2–B.4，正式外观在 B.6。
  - 性能（网页、云端测试机）：60 个带人物模型的兵对打，每帧逻辑约 7.3 毫秒，达到 10 毫秒以内的目标；占位胶囊 60 人在中画质下绘制调用超预算，默认 10 对 10 在预算内。
  - 验证：自动化测试 905 项通过（新增 38 项）；网页导出 56.6 MB（临时目录）；网页冒烟 1280 / 768 / 360 三宽度通过（三个宽度都看到开打和有人倒下或求饶）。详见 `games/ironcrown/TEST_REPORT.md`。
- 2026-10-04，**账户页：提醒验证 / 重置邮件可能在垃圾邮件文件夹**（`account/`）。登录 / 注册卡片底部加一段常驻说明（两个标签页都能看到）：验证邮件和重置邮件有时会被归进「垃圾邮件 / 垃圾箱」「广告 / 推广」「订阅」等文件夹，去那里找一找、把发件人标记为「不是垃圾邮件」，几分钟仍没收到可以稍后再发；重置链接失效那一屏也加一句。注册成功、发送重置邮件后的提示补上同样的提醒。中英文都有（`auth.js` 的对照表），`auth.js` 版本号改为内容哈希，回访用户不会用到旧脚本。**已上线**（所有者要求「上线」；合并提交 `8deec70`，部署运行 #1559 成功）。
- 2026-10-04，**游戏中心：《余烬陷落》EMBERFALL 卡片换成整张海报**（所有者提供，AI 生成，`games/hub/img/emberfall-poster.webp`，约 205 KB，懒加载）。和其余三张海报卡同样版式；原来的烛光 CSS 封面删除。四张海报卡各占一行，后面 GTA、红色警戒、暗黑破坏神排成一行，各宽度下顺序与原来一致。来源记入 `games/emberfall3d/assets/SOURCES.md`。**已上线**（所有者要求「完成后上线」；合并提交 `d962d77`，部署运行 #1558 成功）。
- 2026-10-04，**游戏中心：BRICK BY BRICK（工地搬砖）卡片换成整张海报**（所有者提供，AI 生成，`games/hub/img/brick-poster.webp`，约 125 KB，懒加载）。和《都会人生》《铁冠之争》一样占满一行：手机上整张海报在上，宽屏上海报在左、文字在右；原来的黄黑警示条 CSS 封面删除。网格自动补位，宽屏上 EMBERFALL、GTA、红色警戒排成一行，《铁冠之争》在它们之后。**已上线**（所有者要求「完成后上线」；合并提交 `5c9e24b`，部署运行 #1557 成功）。
- 2026-10-04，**《打工》HUSTLE CITY 改名为《都会人生》LIFE SIMULATOR（1.12.2），游戏中心卡片换成整张海报**（`games/working-life/`、`games/hub/`）。**已上线**（所有者要求「上线」；合并提交 `f58245e`，部署运行 #1555 成功）。
  - 按所有者要求，游戏名以海报上的「都会人生 LIFE SIMULATOR」为准：游戏中心卡片、介绍页、加载画面、主菜单、制作人员页、工程名都改了；网址、文件夹名和存档不变。
  - 游戏中心卡片换成所有者提供的整张海报（AI 生成，`games/hub/img/hustle-poster.webp`，约 190 KB），和《铁冠之争》一样占满一行：手机上整张海报在上，宽屏上海报在左、文字在右；原来的霓虹 CSS 封面删除，两张海报卡共用一套样式。
  - 网格保留自动补位（所有者让我自行决定）：宽屏上两张海报卡各占一行时，后面的普通卡往前补，不留空格，所以 GTA 卡会排到《铁冠之争》前面。
  - 验证：游戏自动化测试 458 项通过，重新导出 `play/`（44.4 MB）；无头 Chromium 桌面与手机竖屏加载到主菜单，0 报错、0 失败请求；游戏中心与介绍页三种宽度无横向溢出。
- 2026-10-03，**游戏中心：《铁冠之争》卡片显示整张海报、文字缩短**（所有者要求「不要那么多文字介绍，把图片整个都显示出来」）。卡片占满一行：手机上整张竖版海报在上，宽屏上海报在左、文字在右；介绍缩成两句。海报里几面旗上的狮子纹样柔化成素色旗面（本作原创规则不复刻原作家族徽记），其余不动。网格改成自动补位，两列宽度下不留空格。**已上线**（所有者要求「上线」；合并提交 `b73eac8`，部署运行 #1551 成功）。
- 2026-10-03，**游戏中心：《铁冠之争》卡片换上封面图**（所有者提供的海报，`games/hub/img/ironcrown-cover.webp`，约 58 KB，懒加载）。代替原来的皇冠图标。只裁出标题和骑士一段：原海报里的红底金狮旗与本作原创规则（不复刻原作家族徽记）冲突，留在画外；城墙上一面小旗的纹样做了柔化。所有者说明海报是 AI 生成的，来源记入 `games/ironcrown/assets/SOURCES.md`。**已上线**（所有者要求「上线」；合并提交 `0800b23`，部署运行 #1550 成功）。
- 2026-10-03，**《铁冠之争》3.8 上线**（所有者要求「上线 3.8」；合并提交 `44f4c43`，部署运行 #1549 成功）：重新构建 `games/ironcrown/play/`（自动化测试 854 项通过，网页冒烟 1280 / 768 / 360 三宽度通过）；游戏中心卡片加上开场与新手提示，加载页提示语加上「开场有钟声，菜单里可以关掉声音」。
- 2026-10-03，**《铁冠之争》步骤 3.8：开场、教学与评审**（`games/ironcrown/`）。**已上线**（2026-10-03，所有者要求「上线 3.8」）。
  - 新游戏有了开场：标题卡「序章 · 霜渡镇之夜」，点一下开始；镇上的钟敲三下（钟声在代码里合成，不用外部素材，配字幕），站在领主宅邸门口的你被身后的管家喊住。
  - 教学提示：走动与视角、转身说话、任务日志、检定、线索、声望、背包、搜刮、自动存档，各在第一次用到时出现一次；看过的记在存档里。暂停菜单新增「声音」「教学提示」两个开关；菜单里的操作说明只写当前设备的。
  - 修复：序章结束后回镇上找管家，他会把主线重新派一遍；现在他会说少爷回来了，或者问你有没有消息。
  - 修复：手机和平板上，底部的提示和字幕会被右下角的「挡」「攻」「视角」按钮压住；现在竖屏挪到上半屏，横屏收窄到摇杆和按钮之间。
  - 新增三条路线的全流程自动化测试：从开场一路玩到结束画面，交出 / 放走 / 勒索各走一遍（付钱、打架、说服、亮信、墓室、搜身都走到）。
  - 新增逐区域性能复测脚本，结果写进测试报告；新增切片评审单 `games/ironcrown/SLICE_REVIEW.md`，请所有者评审整个序章。
  - 卡斯韦尔家按所有者决定不改名（记入路线图 D7 与世界观自查表）。
  - 验证：自动化测试 854 项通过（新增 90 项）；网页冒烟 1280 / 768 / 360 三宽度通过。详见 `games/ironcrown/TEST_REPORT.md`。
- 2026-10-03，**《铁冠之争》3.7 上线**（所有者要求「上线 3.7」；合并提交 `65bd2cc`，部署运行 #1547 成功）：重新构建 `games/ironcrown/play/`（自动化测试 764 项通过，网页冒烟 1280 / 768 / 360 三宽度通过）；游戏中心卡片和加载页提示语加上「序章能玩到结尾」。
- 2026-10-03，**《铁冠之争》步骤 3.7：抉择与尾声**（`games/ironcrown/`）。**已上线**（2026-10-03，所有者要求「上线 3.7」）。
  - 在渡口和少爷埃德里克谈借据时，他把借据翻过来：背面压着王室的星铁冠印。接着三选一：带他回去交给父亲、放他坐船南下、或者扣下借据向塞拉斯要钱。每个选择都会改变家族声望、银币和以后章节会读到的记录。
  - 做完选择，少爷和塞拉斯离开，奥尔本修士提着风灯来到渡口，认出那枚印，交给你一本烧焦的旧书，主线「雾里的少爷」完成。
  - 新增结束画面「序章完 · 第一章 · 黑鹭堡　开发中」，按你的选择写这一夜的回顾；可以关掉画面接着走，也可以从头再来（存档不动）。
  - 修复：字符串类型的记录（例如这次的选择）以前会被判成出错。
  - 字体子集重新生成，补上新台词用到的字；没有新增外部素材，人物仍是占位。
  - 验证：自动化测试 764 项通过（新增 48 项，三个分支各走一遍）；网页冒烟 1280 / 768 / 360 三宽度通过。详见 `games/ironcrown/TEST_REPORT.md`。
- 2026-10-03，**《铁冠之争》3.6 上线**（所有者要求「上线 3.6」；合并提交 `68f0c5a`，部署运行 #1546 成功）：重新构建 `games/ironcrown/play/`（自动化测试 716 项通过，网页冒烟 1280 / 768 / 360 三宽度通过）；游戏中心卡片补上渡口与「灰手」奥弗，加载页提示语加上渡口。
- 2026-10-03，**《铁冠之争》步骤 3.6：渡口**（`games/ironcrown/`）。**已上线**（2026-10-03，所有者要求「上线 3.6」）。
  - 桦林南头的路通到了灰鲸河边的渡口：雾里的木码头、平底渡船、渡工的小屋、拴着马的棚子。
  - 少爷埃德里克和南方人塞拉斯在码头上，强盗头子「灰手」奥弗带人堵着路。可以付钱、讲道理、拿出桦林搜到的雇佣信戳穿他、或者吓唬他，让他带人离开；谈崩了就开打——奥弗会踢（举着格挡也挡不住），打到一半会喊手下包抄。
  - 解决奥弗以后，塞拉斯和少爷说出借据的事：瓦伦家欠卡斯韦尔家的债，担保是渡口的税权。主线推进到「决定怎么处置少爷和借据」，抉择在下一步。
  - 人物和马仍是占位；没有新增外部素材。
  - 验证：自动化测试 716 项通过（新增 46 项）；网页冒烟 1280 / 768 / 360 三宽度通过。详见 `games/ironcrown/TEST_REPORT.md`。
- 2026-10-03，**《铁冠之争》3.1–3.5 上线**（所有者要求「把之前做的全部上线」；合并提交 `a2a066d`，部署运行 #1544 成功）：重新构建 `games/ironcrown/play/`（自动化测试 670 项通过，网页冒烟 1280 / 768 / 360 三宽度通过）；游戏中心卡片补上酒馆、教堂墓园、桦林哨卡与徒手近战，加载页的大小改成约 57 MB、提示语改成能去的地方。
- 2026-10-03，**《铁冠之争》步骤 3.5：镇外桦林**（`games/ironcrown/`）。**已上线**（2026-10-03，所有者要求「把之前做的全部上线」，3.1–3.5 一并合并到 `main`）。
  - 霜渡镇主街南头多了一道南门，出去是雾夜里的白桦林：一条往南的林间小路，路中间偏南是无旗者的哨卡（营火、拒马、窝棚）。
  - 三个无旗者守着哨卡：沿路走过去会被发现，他们会一起围上来；站在火光里更容易被看见，蹲着从林子里走更隐蔽。进桦林时会提示出剑、重击、格挡、完美格挡和体力的用法。
  - 哨卡头目身上有一封盖着双钥蜡印的雇佣信：有人出钱要他们在渡口劫下一个年轻人。拿到它，主线推进到「赶在他们前头去渡口」。
  - 求饶的敌人现在也能搜身，读档后还跪在原地（以前读档后会站起来）。
  - 去渡口的路要等下一步（3.6）才开放；白桦和敌人仍是占位水平；没有新增外部素材。
  - 验证：自动化测试 670 项通过（新增 31 项）；网页冒烟 1280 / 768 / 360 三宽度通过。详见 `games/ironcrown/TEST_REPORT.md`。
- 2026-10-03，**《铁冠之争》步骤 3.4：导航网格与敌人寻路**（`games/ironcrown/`）。**已上线**（2026-10-03，所有者要求「把之前做的全部上线」，3.1–3.5 一并合并到 `main`）。
  - 敌人不再只会直线冲：隔着房子看不见你时会沿路绕过来追，起疑时会去你最后出现的地方找，巡逻时绕开井和木箱，逃跑时往能走到的地方跑。酒馆打架时大桶会绕过长桌走过来。
  - 霜渡镇主街、酒馆、训练场在载入时自动生成「哪里能走」的导航网格（主街约 10 毫秒）；之后的桦林、渡口搭好时同样生成。
  - 按故事设定，霜渡镇街上平时没有敌人，所以这一步在主街上看不到追逐；寻路已经用自动化测试在主街上验证过，正式的追逐在下一步的桦林伏击里出现。
  - 验证：自动化测试 639 项通过（新增 12 项）；网页冒烟 1280 / 768 / 360 三宽度通过。详见 `games/ironcrown/TEST_REPORT.md`。
- 2026-10-03，**《铁冠之争》步骤 3.3：徒手格斗**（`games/ironcrown/`）。**已上线**（2026-10-03，所有者要求「把之前做的全部上线」，3.1–3.5 一并合并到 `main`）。
  - 没拿武器时可以用拳头打：举拳、出拳（两下连击）、按住打重拳、举手格挡；拳头够得着的距离比剑短，但更省体力。第三人称里主角会摆出护脸的架势，出拳、重拳、格挡各有动作。
  - 「格斗」技能有了三个专长：连拳（轻拳三连）、重拳（重拳打中让对方失衡）、硬骨头（空手格挡体力减半）。
  - 「倒钩鱼」酒馆多了一个赖账的醉汉「大桶」。玛蒂尔达说，只要你让他把酒钱结了（不许动刀），她就告诉你少爷的事。找大桶要账就会和他徒手打一架：把他打到认输就赢，他结账，玛蒂尔达说出线索；被他打倒也不会死，可以再来一场。
  - 打架的时候不能存档、不能出门；打完自动存档。动作来自已经在用的 CC0 动作库，没有新增外部素材；第一人称的拳头和 NPC 仍是占位。
  - 验证：自动化测试 627 项通过（新增 56 项）；网页冒烟 1280 / 768 / 360 三宽度通过（含在浏览器里出拳打中大桶，0 报错、0 溢出）。详见 `games/ironcrown/TEST_REPORT.md`。
- 2026-10-03，**《铁冠之争》步骤 3.2：星铁小教堂与墓园**（`games/ironcrown/`）。**已上线**（2026-10-03，所有者要求「把之前做的全部上线」，3.1–3.5 一并合并到 `main`）。
  - 霜渡镇主街右手边的窄巷口多了一扇木门（门边挂「星铁小教堂」木牌），走进去是雾夜里的墓园：石板路、几排墓碑、瓦伦家的石砌墓室、守墓人的小屋，北头是小教堂；小教堂里有长椅、祭坛、烛台和旧书架。
  - 守墓人说少爷昨天一个人在家族墓室里待了好一阵，钥匙在修士那儿；小教堂的奥尔本修士说少爷借过墓园钥匙。想借钥匙要捐 3 枚银币，或者用口才说服他（选项上显示把握，没说动就不能再试）；还能问他星铁教会和加冕的旧事。
  - 拿着钥匙能打开墓室的铁门，里面是少爷的包袱：一点银币、面包、绷带，和一封没写完的信。拿到信自动记下线索；修士的线索加上这封信，同样能把主线推进到「去渡口找少爷」。
  - 新区域同样会自动存档，在墓园或小教堂里存档、读档都回到原处。全部是代码搭的场景和已有贴图，没有新增外部素材；人物仍是占位胶囊。
  - 验证：自动化测试 571 项通过（新增 49 项）；网页冒烟 1280 / 768 / 360 三宽度通过（含在浏览器里和修士说话、墓室铁门锁着，0 报错、0 溢出）。详见 `games/ironcrown/TEST_REPORT.md`。
- 2026-10-02，**《铁冠之争》步骤 3.1：能走进「倒钩鱼」酒馆（垂直切片开始）**（`games/ironcrown/`）。**已上线**（2026-10-03，所有者要求「把之前做的全部上线」，3.1–3.5 一并合并到 `main`）。
  - 霜渡镇主街的「倒钩鱼」酒馆现在能进去：对准门按 E（手机点交互按钮），画面淡黑后站进酒馆；在门内再按一次回到街上。
  - 酒馆里有烧着的壁炉（火光会轻微闪动）、吧台和酒架、长桌、通往楼上客房的木梯（锁着）；室内换成温暖昏暗的光线。
  - 老板娘玛蒂尔达知道少爷的事：塞她 5 枚银币，或者用口才说服她（选项上直接显示把握，没说动就不能再试），她会告诉你少爷常和一个穿好靴子的南方人喝酒；还能花 2 枚银币买面包。喝醉的伐木工说桦林边上有不明的营火。
  - 进出酒馆时会自动存档；在酒馆里存档、读档会回到酒馆里；和敌人打的时候走不开。
  - 人物仍是占位胶囊；没有新增外部素材。
  - 验证：自动化测试 522 项通过（新增 47 项）；网页冒烟 1280 / 768 / 360 三宽度通过（含在浏览器里进酒馆、说话、走出来，0 报错、0 溢出）。详见 `games/ironcrown/TEST_REPORT.md`。
- 2026-10-02，**《铁冠之争》阶段 A.1：人物（一）——主角换上 CC0 人物模型与动作**（`games/ironcrown/`）。**已上线**（2026-10-02，所有者要求「合并上线」，合并提交 `12650cb`，部署运行 #1539 成功）。
  - 第三人称里的主角不再是占位胶囊：换成 Quaternius 的 Universal Base Characters 男性人物模型（CC0，1.8 米、约 1.4 万三角面），握着剑；动作来自 Universal Animation Library 1 / 2（CC0）。
  - 站、走、跑、蹲、蹲走、跳；拔剑后持剑待机；轻击两段连击、按住蓄力的重击（剑抬到最高处停住，松手劈下）、格挡举剑；挨打、被击退、倒下；斜着走、侧着走时身体转向移动方向，倒着走时动作倒放。
  - 出招动作的命中那一刻对齐近战判定（测试实测：轻击 0.22 / 0.23 秒、重击 0.39 秒，目标 0.23 / 0.40）。倒下时人物继续播完倒地动作（测试抓到过它会停在挨打的一帧）。
  - 人物在第一次切到第三人称时才加载，不开第三人称的人不付加载和显存的钱；网页包 52.3 → 56.2 MB。界面标题改为「NPC 与敌人为占位」；游戏中心卡片与加载页同步改成「约 56 MB、NPC 与敌人仍是占位」。
  - 如实说明的限制：免费版底模只有「Superhero」体型男性（偏健壮），没有头发、只穿内裤（服装与头发在后面的 A.2）；免费动画没有侧走、倒走、拔剑、收剑；NPC 与敌人仍是占位胶囊；第三人称下的帧率还没测。
  - 验证：自动化测试 475 项通过（新增 54 项）；网页冒烟 1280 / 768 / 360 三宽度通过（0 报错、0 溢出，含真实键盘拔剑 / 蓄力 / 格挡）。详见 `games/ironcrown/TEST_REPORT.md`。
- 2026-10-02，**《铁冠之争》第三人称越肩视角（步骤 2.9，所有者决定 D6 方案 2）**（`games/ironcrown/`）。**已上线**（2026-10-02，所有者要求「合并上线」，1.5 与 2.1–2.9 一并合并到 main，合并提交 `78118ca`，部署运行 #1538 成功）。
  - 电脑按 V、手机点右下角「视角」、或在暂停菜单里勾选，就能在第一人称和第三人称越肩视角之间切换，游戏会记住你的选择。
  - 第三人称时相机在主角右肩后方，身后有墙会自动拉近、不穿墙；交互和出剑的距离与第一人称一样。
  - 主角暂时是占位人形（能看到拔剑、劈砍、格挡、蹲下），正式人物模型与动作要等人物方案（D4）定了再做。
  - 验证：自动化测试 421 项通过；网页冒烟 1280 / 768 / 360 三宽度通过。详见 `games/ironcrown/TEST_REPORT.md`。
- 2026-10-02，**《铁冠之争》阶段 2.8：存档（阶段 2 完成）**（`games/ironcrown/`）。**已上线**（2026-10-02，所有者要求「合并上线」，1.5 与 2.1–2.9 一并合并到 main，合并提交 `78118ca`，部署运行 #1538 成功）。
  - 存档保存在这台设备的浏览器里：三个手动栏位、一个自动存档、一个快速存档。暂停菜单里点「存档 / 读档」；电脑上 F8 快速存档、F9 快速读档。
  - 接任务、任务更新、任务完成时自动存档；和敌人打的时候不能存档。
  - 读档后回到存档时的位置，背包、任务、技能、声望都在；捡走的东西、搜过的箱子、倒下的敌人都保持原样。
  - 存档坏了会自动退回上一份；倒下后可以直接「读取最近的存档」。
  - 视野角、灵敏度、画质等设置也会记住，下次打开页面不用重调。
  - 验证：自动化测试 403 项通过；网页冒烟 1280 / 768 / 360 三宽度通过。详见 `games/ironcrown/TEST_REPORT.md`。
- 2026-10-02，**《铁冠之争》阶段 2.7：属性、技能、声望**（`games/ironcrown/`）。**已上线**（2026-10-02，所有者要求「合并上线」，1.5 与 2.1–2.9 一并合并到 main，合并提交 `78118ca`，部署运行 #1538 成功）。
  - 按 K（手机点右上角「角色」）打开角色面板：等级、四项属性（力量、敏捷、体魄、机敏）、八项技能和它们的进度、专长、八个势力的声望。
  - 技能用什么涨什么：用剑砍中、格挡、对话检定、搜刮、蹲着悄悄接近敌人都会让对应技能变强；技能累计提升 10 次升一级，得 1 个属性点自己分配。
  - 技能到 25 / 50 / 75 解锁专长，例如剑术 25「连环」让轻击能连三段、剑术 50「反击」让完美格挡后的下一击必定是重击。
  - 声望：五大家族、烽誓团、渡工行会、无旗者各有声望，分敌视 / 冷淡 / 中立 / 友善 / 信任五档；接下管家的委托、得罪更夫、杀死无旗者都会改变声望，屏幕上方有「↑ / ↓」提示。
  - 验证：自动化测试 360 项通过；网页冒烟 1280 / 768 / 360 三宽度通过。详见 `games/ironcrown/TEST_REPORT.md`。
- 2026-10-02，**《铁冠之争》阶段 2.6：背包、装备、搜刮**（`games/ironcrown/`）。**已上线**（2026-10-02，所有者要求「合并上线」，1.5 与 2.1–2.9 一并合并到 main，合并提交 `78118ca`，部署运行 #1538 成功）。
  - 按 I（手机点右上角「背包」）打开背包：护甲、负重、银币一目了然；武器和头、身、手、腿四个护甲部位；选中物品看说明，可以装备、卸下、使用（面包、绷带、烈酒）。
  - 开局带短剑、棉甲外衣和 12 枚银币。换武器后手里的样子跟着变；穿得越好挨打越轻，但锁甲走路更吵、更容易被敌人听见；背得太重就跑不动。
  - 可以搜刮：霜渡镇小广场的破木箱、训练场的补给箱，以及倒下的敌人身上的兵器、护具和银币。
  - 给更夫塞钱打听消息现在真的要花 5 枚银币。
  - 验证：自动化测试 316 项通过；网页冒烟 1280 / 768 / 360 三宽度通过。详见 `games/ironcrown/TEST_REPORT.md`。
- 2026-10-02，**《铁冠之争》阶段 2.5：近战（二）与敌人 AI**（`games/ironcrown/`）。**已上线**（2026-10-02，所有者要求「合并上线」，1.5 与 2.1–2.9 一并合并到 main，合并提交 `78118ca`，部署运行 #1538 成功）。
  - 新的训练场（游戏地址加 `?test=2`）：两个棍手、一个剑手在火把下巡逻。
  - 格挡：电脑右键或 Q 按住，手机按住「挡」；挡住时伤害变成体力消耗。在对方劈下前一瞬间举剑是完美格挡，让对方失衡；体力不够时格挡会被打破。失衡时挨打伤害加倍、不能出招。
  - 有了生命条；生命归零出现「你倒下了」画面，可以「重来」。
  - 敌人会巡逻、起疑（头顶「？ 起疑」）、警觉（「！ 警觉」并叫上同伙）、进入战斗；站在火光里更容易被看见，蹲下、躲在墙后不容易被发现，走动和挥剑会被听见。
  - 同时最多两个敌人上前出招，其余绕圈等待；剑手会挡你的轻击，重击能破防；受重伤的敌人会求饶或逃跑。
  - 验证：自动化测试 275 项通过；网页冒烟 1280 / 768 / 360 三宽度通过。详见 `games/ironcrown/TEST_REPORT.md`。
- 2026-10-02，**《铁冠之争》阶段 2.4：近战（一）**（`games/ironcrown/`）。**已上线**（2026-10-02，所有者要求「合并上线」，1.5 与 2.1–2.9 一并合并到 main，合并提交 `78118ca`，部署运行 #1538 成功）。
  - 第一人称手里有了一把短剑（占位模型）：电脑左键或 F 出剑，点一下轻击、可连两段，按住 0.35 秒松开是重击；R 收剑。手机右下角多了「攻」按钮（点按轻击、长按重击）。
  - 体力条：出剑和跑步消耗体力，停手后恢复；体力见底时出招变慢、跑不起来，并写明「喘息中」。
  - 打中有反馈：短暂停顿、准星变成 ×、目标晃动并冒出伤害数字；隔着墙或离得太远打不到。伤害按设计文档的公式计算（轻击 12、重击 22）。
  - 霜渡镇更夫岗哨对面和灰盒测试场各放了一个木桩假人，记录命中次数和最高一击。暂时没有音效。
  - 修复：对话检定结果和任务列表里的全角空格在内置字体里没有字形，改为普通空格。
  - 验证：自动化测试 224 项通过；网页冒烟 1280 / 768 / 360 三宽度通过。详见 `games/ironcrown/TEST_REPORT.md`。
- 2026-10-02，**《铁冠之争》阶段 2.3：任务日志**（`games/ironcrown/`）。**已上线**（2026-10-02，所有者要求「合并上线」，1.5 与 2.1–2.9 一并合并到 main，合并提交 `78118ca`，部署运行 #1538 成功）。
  - 按 J（手机点右上角「任务」）打开任务日志：主线 / 支线两页，显示任务简介、当前目标和已经打听到的线索；接任务、得线索、任务更新与完成时屏幕上方有提示。
  - 主线「雾里的少爷」：领主宅邸门口的管家托你找回失踪的埃德里克少爷；打听到两条线索后任务自动更新为「去渡口找少爷」（渡口在后续版本开放）。
  - 支线「醉汉的赌债」：「倒钩鱼」酒馆门口的醉汉老霍布饿坏了，把街上木箱里的面包给他，能换来一条关键线索。
  - 验证：自动化测试 181 项通过；网页冒烟 1280 / 768 / 360 三宽度通过。详见 `games/ironcrown/TEST_REPORT.md`。
- 2026-10-02，**《铁冠之争》阶段 2.2：对话检定与旗标**（`games/ironcrown/`）。**已上线**（2026-10-02，所有者要求「合并上线」，1.5 与 2.1–2.9 一并合并到 main，合并提交 `78118ca`，部署运行 #1538 成功）。
  - 对话里出现口才 / 威吓 / 洞察检定，选项前直接标出把握（如「[洞察 · 把握较大]」），检定后显示「√ 洞察检定成功」或「× ……失败」；结果由存档种子决定，重开对话、换说法都刷不出别的结果。
  - 你的选择会被记住（旗标）：问过的线索会解锁新选项，威吓更夫失败后他只会冷冷打发你。旗标统一登记在 `data/flags.json`。
  - 更夫的对话扩到 15 段：看穿他隐瞒的「斗篷人」、塞银币换消息、威吓他说出酒馆老板娘收了南方人的钱袋。
  - 验证：自动化测试 160 项通过；网页冒烟 1280 / 768 / 360 三宽度通过。详见 `games/ironcrown/TEST_REPORT.md`。
- 2026-10-02，**《铁冠之争》阶段 2.1：对话树**（`games/ironcrown/`）。**已上线**（2026-10-02，所有者要求「合并上线」，1.5 与 2.1–2.9 一并合并到 main，合并提交 `78118ca`，部署运行 #1538 成功）。
  - 对准更夫按 E（手机点交互按钮）进入对话：镜头转向更夫、游戏暂停、屏幕下方显示说话人、台词与选项；选项可以点、按数字键或方向键 + 回车，Esc 结束对话。
  - 更夫有 8 段对话：镇上的近况、关门的酒馆、埃德里克少爷的去向、戴双钥印戒的南方人、熄灭的烽燧与「长眠者」。
  - 对话内容写在 `data/dialogue/frostford.json`，自动校验节点都走得到、选项都指向存在的节点、能结束。
  - 验证：自动化测试 138 项通过（退出时资源泄漏也会判失败）；网页冒烟 1280 / 768 / 360 三宽度通过（真实键盘与触屏选项）。详见 `games/ironcrown/TEST_REPORT.md`。
- 2026-10-02，**《铁冠之争》阶段 1.5：性能浮层与基准测试**（`games/ironcrown/`）。**已上线**（2026-10-02，所有者要求「合并上线」，1.5 与 2.1–2.9 一并合并到 main，合并提交 `78118ca`，部署运行 #1538 成功）。
  - 按 F3 或在暂停菜单勾「显示性能数据」，左上角显示帧率、最慢一帧、绘制调用、画质档、分辨率、显卡。
  - 打开 `play/?perf=1` 自动在 3 个固定机位各测 3 秒，结果表显示在画面上，截图即可反馈；暂停菜单新增低 / 中 / 高画质按钮。
  - 修复：字体子集缺「宅邸」的「邸」字，领主宅邸大门的提示会显示方块（1.4 线上存在）；字体检查扩到霜渡镇场景。
  - 验证：自动化测试 122 项通过；网页冒烟三宽度、网页基准 4 种组合通过（软件渲染基线见 `games/ironcrown/TEST_REPORT.md`）。
- 2026-10-02，**《铁冠之争》阶段 1.4：霜渡镇主街**（`games/ironcrown/`）。**已上线**（2026-10-02，所有者要求「合并上线」，合并提交 `1580720`，部署运行 #1512 成功）。
  - 打开游戏默认来到雾夜里的霜渡镇主街（原创布局）：湿石板街、两侧 11 栋半木结构房屋（亮窗与关着百叶的暗窗、积雪的石板瓦屋顶、烟囱）、「倒钩鱼」酒馆招牌、种着枯树的小广场与水井、街尽头的领主宅邸、4 盏街灯。
  - 雾夜氛围：深度雾、贴地雾带、冷色月光与阴影、暖色窗光与街灯光晕、暗角；系统「减少动态效果」时街灯不闪、雾带不飘。
  - 写实贴图来自 Poly Haven（CC0，7 套，来源见 `games/ironcrown/assets/SOURCES.md`）；人物仍是占位胶囊。
  - 画质三档（手机默认低档）；首次加载约 52 MB（原约 40 MB，加载页与游戏中心卡片说明同步更新）。
  - 更夫、锁着的门、面包从旧灰盒街道搬到主街；灰盒测试场仍在 `play/?test=1`。
  - 验证：自动化测试 111 项通过；网页冒烟 1280 / 768 / 360 三宽度通过（0 报错、0 横向溢出）；中画质绘制调用 186–262、低画质 56–139。详见 `games/ironcrown/TEST_REPORT.md`。

- 2026-10-01，**环球实景 WINDOW V1.0 质量门禁（未部署）**：把视频入库从“数量优先”升级为统一技术与沉浸质量标准。
  - 硬门槛：30–300 秒、至少 1280×720、必须横屏、单条最多 80 MB；推荐 60–180 秒和 1080p，并继续执行版权、场景语义、地理、重复与内容排除门禁。
  - 新增 100 分质量评分：画质 25 + 时长 20 + 场景 25 + 稳定性 15 + 沉浸感 15，生产最低 60 分；active catalog 总预算不超过 8 GiB。
  - 页面标题改用中文展示名，并显示地点、场景、720p/1080p/4K 与时长；manifest 同时保留 `original_title`、作者、许可证和 Wikimedia 来源页。
  - 现网只读审计：约 100 条旧目录中 **22 条**直接通过 V1.0；75 条因时长/分辨率/横屏等技术门槛失败，2 条因场景语义失败。审计不上传、不删除生产对象。
  - 旧 R2 对象迁移改为持久清理队列：新合格 manifest 验证成功后，退出目录的对象进入队列，每次最多删除 20 个，避免首次升级大批量不可逆删除。
  - 本地备用清单已替换为 5 条 ≥30 秒、≥720p 的合规 Wikimedia 视频；新增 `docs/GLOBAL_WINDOW_QUALITY_V1.md`。Draft PR #279；当前仅在 `window-v1.0-quality-gates` 分支，未合并、未部署。

- 2026-10-01，**环球实景 V0.9 动态 WINDOW（未部署）**：在 WINDOW-only V0.8 基础上加入动态目录、最新/热门排序和低成本自动轮换。
  - 前端新增“精选 / 最新 / 热门”三种排序；“热门”按近 7 天 Ooglex 合格播放统计，“最新”按目录新增时间和 Wikimedia 来源时间排序；随机窗口继续保留。
  - 视频实际播放约 8 秒后才上报一次；同一浏览器同一视频同一天只上报一次。Cloudflare Worker 新增 SQLite-backed Durable Object `WindowStats`，仅持久化 WINDOW ID、每日/累计播放计数和最近播放时间，不持久化 IP、User-Agent、账号或设备 ID。
  - 目录目标提高到 150、生产安全底线保持 100；每次最多保留 140 条现有目录，为新素材预留轮换位。新素材继续经过版权、景观语义、地理位置、重复、文件大小和质量门禁。
  - 生产工作流计划每天 19:25 UTC 自动刷新；新清单通过验证后才清除退出目录的旧 R2 对象，且单次删除硬上限为 20 个，避免误清空存储。
  - 新增 `docs/GLOBAL_WINDOW_DYNAMIC.md` 记录统计口径、隐私边界、成本风险、故障降级和回退方法。Draft PR #278；分支干跑确认 Wrangler 能识别 `WINDOW_STATS`，现网 100 条可全部复用且新增下载为 0。当前未合并 `main`、未部署生产。

- 2026-10-01，**环球实景 V0.8 WINDOW-only（未部署）**：按所有者要求取消摄像头功能，只保留 WINDOW 沉浸窗口。
  - 删除 LIVE / 24H / 抓拍模式切换、摄像头列表、当前区域加载、累计区域、摄像头搜索与 Windy 摄像头 API 前端调用；删除本地 `cameras.json` 演示数据。
  - 页面改为单一 WINDOW 工作流：3D 地球蓝色窗口点、WINDOW 播放列表、搜索、随机窗口、视频播放器、素材来源/许可证、地球缩放/重置与全屏。
  - `config.js` 仅保留 WINDOW R2/CDN 地址；浏览器只读取 `windows-cdn.ooglex.com/manifest.json`，CDN 不可用时回退到 `windows.json`。
  - 验证与 360 / 768 / 1280 响应式冒烟同步改为 WINDOW-only。Draft PR #277；当前仅在分支 `global-window-only-v0.8`，未合并 `main`、未部署生产。

- 2026-10-01，**环球实景 V0.4（已上线）**：修正“可播放 ≠ 实时直播”的语义。Windy 返回的媒体严格分为 **LIVE 实时直播 / 24H 延时摄影 / 最新抓拍 / 仅来源页**；只有上游明确提供 `player.live` 时才显示 LIVE，`player.day` 只标记为 24H 延时摄影，不再降级后冒充实时直播。
  - Worker 新增 `stream_type`、`is_live`、`live_url`、`timelapse_url` 字段，并保留 `preview_url`；兼容旧数据时，未标注的 embed 最多视为 24H，不会提升为 LIVE。
  - 前端新增“全部 / LIVE / 24H / 抓拍”筛选，地球点位、播放列表、播放器标签和状态统计同步区分类型：红色=LIVE、绿色=24H、白色=抓拍；播放器标题明确显示媒体类型。
  - 新增合成夹具验证 live/day/snapshot/source 四种分类，并把类型筛选纳入 360 / 768 / 1280 三档浏览器冒烟。PR #255 已合并 `main`（`d201b7fa`）；正式 Worker 部署 #3 与 GitHub Pages #1404 均成功。

- 2026-10-01，**环球实景 V0.3（已上线）**：按环球TV的交互结构重做摄像头页面。桌面端改为“左侧固定播放器/播放列表 + 右侧 3D 地球”，移动端改为“上方地球 + 下方播放列表”；地球默认停止自转，首次进入定位东京并自动加载当前区域。
  - 当前区域使用 Windy V3 `offset` 分页，每页最多 50 个，前端自动连续加载，免费档单区域最多展示 1000 个；东京 121 个可一次完整载入，不再只显示前 50 个。Worker 仅新增受限 `offset=0..1000` 透传，API Key 继续只保存在 Cloudflare Secret。
  - 新增播放列表、搜索、点位/列表双向联动、选中高亮、官方来源、画面放大、地球 +/- 缩放、重置视角、整页全屏、中心准星与查询中心坐标；可选“累计区域”把多次加载的点位合并，默认关闭以控制点位密度。
  - 数据源仍为 Windy Webcams API；生产模式不加载 Demo；空数据、分页部分失败、免费档截断与接口错误分别显示不同状态。PR #253 已合并 `main`（`6deabdf7`）；正式 Worker 部署 #2 与 GitHub Pages #1399 均成功。

- 2026-10-01，**环球实景 V0.2（已上线）**：在独立分支新增 `/apps/global-cams/` 全球公开摄像头地球原型；复用环球电波的自托管 Globe.GL 与地球纹理，支持旋转地球、点位、搜索、摄像头预览/嵌入与来源跳转。演示点位已显著标记为演示数据。
  - 新增 `workers/global-cams-api/`：预留 Windy Webcams API V3 服务端代理，API Key 仅允许放 Cloudflare Secret；按当前视角查询，半径最多 250 km、每次最多 50 个，不批量复制上游数据库。
  - 前端加入 Windy attribution、错误/空数据/未配置状态与“加载当前区域”按钮；正式 API 已配置时不展示演示点位，仅在无 API 的开发环境保留 Demo。
  - 正式 Cloudflare Worker `ooglex-global-cams-api` 已部署并通过 `/health`；东京 50 km 正式接口实测返回 `status=ok`、`demo=false`、121 个公开摄像头。PR #251 已合并 `main`，GitHub Pages 运行 #1389 与 Worker 部署运行 #1 均成功。首页新增“环球实景”入口并纳入 `sitemap.xml`。

- 2026-09-27，**《铁冠之争》阶段 1.3：交互**（`games/ironcrown/`）。**已上线**（2026-09-27，所有者要求「合并上线」，合并提交 `074c5c0`，部署运行 #1361 成功）。
  - 屏幕中心对准 2.5 米内的东西时，准星下方提示「[E] 交谈 · 更夫」；隔着墙或其他东西不能交互。电脑按 E，手机 / 平板点右下角的交互按钮（按钮上写动作：交谈 / 打开 / 拾取）。
  - 门：朝远离玩家的一侧打开，再按关上；锁着的门提示「门锁着。」。可拾取物：捡起后放进背包、从场景里消失（背包界面以后做）。灰盒 NPC：转身面向玩家，底部字幕轮流说台词。
  - 测试场加了灰盒路人、桌上的面包和铁钥匙、一扇木门和一扇锁着的门；街道加了更夫、闩着的民居门、木箱上的面包。全部是占位几何体。
  - 内置中文字体改为按本工程字符集重做的子集（新增 `tools/build_font.py`），补上缺的「燧」字。
  - 验证：自动化测试 93 项通过；网页冒烟 1280 / 768 / 360 三宽度通过（真实键盘与触屏交互，0 报错、0 横向溢出）。详见 `games/ironcrown/TEST_REPORT.md`。
- 2026-09-27，**游戏中心加入《铁冠之争》入口**（所有者要求「加入口」）。`/games/hub/` 新增「铁冠之争 · 原创第一人称 RPG」卡片（开发中预览，写明技术原型、占位几何体、约 40 MB），点进去直接进 `/games/ironcrown/play/`；页面描述加上《铁冠之争》。还没有介绍页。验证：360 / 768 / 1280 三宽度卡片不溢出、点卡片后游戏启动；`scripts/validate_asset_versions.py` 通过。**已上线**（2026-09-27，合并提交 `ddb794d`，部署运行 #1359 成功）。
- 2026-09-27，**《铁冠之争》阶段 1.2：第一人称控制器**（`games/ironcrown/`）。**已上线**（2026-09-27，所有者要求「部署上线」，部署运行 #1357）：网址 `/games/ironcrown/play/`，游戏中心暂无入口（D5）。
  - 电脑：点击画面锁定鼠标，WASD 移动、鼠标转视角、Shift 跑、C 蹲下 / 站起、空格跳；Esc 或浏览器释放锁定时打开暂停菜单。
  - 手机 / 平板：左半屏浮动摇杆（推到底是跑）、右半屏拖动转视角、「跳」「蹲」按钮、右上角「菜单」。
  - 能跨上 0.3 米以内的台阶、走上 46° 以内的坡；矮处不能站起，出来后自动站起。
  - 暂停菜单：视野角、转视角灵敏度、反转上下视角、镜头摆动（系统「减少动态效果」时默认关闭）；设置暂不保存。
  - 灰盒测试场（`play/?test=1`）：台阶、斜坡、陡坡、窄门、矮洞；灰盒街道加上碰撞。画面仍全部是占位几何体。
  - 验证：自动化测试 68 项通过；网页冒烟 1280 / 768 / 360 三宽度通过（真实键盘与触屏输入，0 报错、0 横向溢出）。鼠标锁定需在真实浏览器上确认。详见 `games/ironcrown/TEST_REPORT.md`。
- 2026-09-27，**《铁冠之争》阶段 1.1：Godot 工程与网页导出跑通**（`games/ironcrown/`）。**已上线**（随 1.2 一起，2026-09-27）。
  - Godot 4.7.2 工程（兼容渲染器、无线程网页导出）；场景是一段静止的灰盒雾夜街道（夜雾、街灯、亮窗），界面标注「占位几何体」。
  - 构建与测试脚本复制自《余烬陷落》大作版（只改路径与文件名前缀 `ic-`），新增三宽度网页冒烟测试 `tools/smoke_web.js`；网页加载外壳换成本作配色。
  - 验证：自动化测试 14 项通过；网页导出 39.0 MB；网页冒烟 1280 / 768 / 360 三宽度通过（0 报错、0 横向溢出）；`scripts/validate_asset_versions.py` 通过。详见 `games/ironcrown/TEST_REPORT.md`。

### 文档

- 2026-10-05，**《铁冠之争》第一章「黑鹭堡」细化（路线图 4.0）**（`games/ironcrown/design/STORY.md` 第四节、`design/GDD.md` 第九节、`docs/IRONCROWN_ROADMAP.md`）。**已随 4.1 合并到 `main`（2026-10-08）**（只改文档，没有改游戏代码，`play/` 没动）。
  - 剧情：瓦伦家主弥留，长子阿尔里克（和王都谈条件）与次女伊薇特（扣税养兵、重建烽燧）争继承；家主把印戒交给你，你交给谁，另一位当晚从堤道带兵杀回来（堤道夜战，守住或失守都往下走）；天亮家主说出「铁冠没有被偷，是老王自己交出去的」。
  - 序章三种结果（交出 / 放走 / 勒索）在第一章各有不同的开场、进堡方式和后果；和「灰手」奥弗的结局决定他能不能在堤道上帮你。
  - 新场景（霜渡镇清晨、芦栈村、鹭沼深处、黑鹭堡、堤道）、新系统（按剧情推进的时段、NPC 作息、旅行地图、章节资源包、潜行、军阵据点规则与窄路队形）；路线图拆成 4.1–4.11。
  - 原创自查：新发现「埃德里克」与原作小说两个次要人物同名，记为待定 D9（建议不改名）。

- 2026-10-04，**《铁冠之争》军阵战斗：规模评估与设计（所有者定 D8「中型战斗」）**（`games/ironcrown/design/`、`docs/IRONCROWN_ROADMAP.md`、`games/ironcrown/TEST_REPORT.md`）。**2026-11-06 上线**（没有改游戏代码，`play/` 没动）。
  - 实测：在训练场里放 N 个现有敌人（完整 AI）一起冲向玩家，网页版每个兵每帧约 0.12–0.15 毫秒；60 人（带人物模型和动作）约 9 毫秒，100 人约 15 毫秒，200 人约 27 毫秒。人物模型每人约 3 次（低画质）/ 6 次（中画质）绘制调用。数字是云端测试机上的，真机要所有者实测。
  - 所有者据此选了「中型战斗」：同时在打的士兵双方合计不超过 60 人。三场战斗写进主线：第一章「堤道夜战」、第二章「劫粮」（选劫粮时才有）、第三章「磨坊之战」；第四、五章不安排。不做百人以上的会战、攻城和骑兵。
  - 玩法规则（阵营、士兵互相找对手、小队指挥、士气与溃逃、胜负后果）、技术预算与实现思路、士兵外观方案写进设计文档；路线图新开「阶段 B · 军阵战斗」（B.1–B.6，还没开始做）。
  - 士兵不用逐个准备皮肤和服装：共用 A.2 那一次服装包下载，阵营颜色、臂带、盾徽和个体差异在代码里搭配。核对免费动画库：没有长枪、弓箭动作，长枪兵和弓手以后再定。
  - 世界观自查表加一条：不复刻原作的标志性战役。
  - 新增压力测试场景 `godot/tests/army_bench.tscn` 与网页版脚本 `tools/army_bench_web.sh`（临时导出，不动 `play/`），供以后复测。
  - 验证：自动化测试 867 项通过（语法检查含新脚本）；压力测试原生与网页版都跑通；`git diff --check` 通过。
  - 所有者随后说「自行决定吧，下一步给出执行建议」：三场战斗的位置与人数不改；下一步定为 B.1「阵营与士兵对打」，改动清单、验收标准与风险写进路线图；条件不够的对话选项改成灰色显示「需要……」，记为 3.9，排在 B.1 之后（都还没做）。

- 2026-10-04，**《铁冠之争》第一台手机的真机性能数字与截图检查**（`games/ironcrown/TEST_REPORT.md`、`docs/IRONCROWN_ROADMAP.md`）。**2026-11-06 上线**（只改文档）。
  - 所有者用手机打开线上 `?perf=1`：低画质下三个机位平均 88–116 帧，第三人称 60–76 帧，绘制调用都低于预算；记为 1.5 的第一组真机数字。
  - 截图里查出 4 个待修问题：主角小腿被贴地雾片盖成灰白色（不是贴图问题）、竖屏第三人称对话时主角挡住说话人、手机上的测试结束语写成「按 Esc」、对话时触屏按钮仍显示在对话框底下。都还没修。
  - 验证：构建不适用（只改文档）；`git diff --check` 通过。

- 2026-10-02，《铁冠之争》阶段 3（垂直切片「霜渡镇之夜」）细化成 3.1–3.8 八个步骤（`docs/IRONCROWN_ROADMAP.md`）；`design/TECH.md` 新增 4.7b「区域与切换」（含 `godot -s` 工具脚本不能引用依赖自动加载的类、对话用字超出字体子集两个坑）。**2026-11-06 上线。**
- 2026-10-02，《铁冠之争》素材台账与设计文档更新（`games/ironcrown/assets/SOURCES.md`、`design/ART.md`、`design/TECH.md` 4.4b、`docs/IRONCROWN_ROADMAP.md`）：记录 Quaternius 三个包的来源、许可（CC0 1.0）、下载日期与处理方式；**更正**了之前按页面介绍写的说法（免费版底模只有 Superhero 男女各一个、动画库各 43 个动作、底模没有头发、Dark / Ligh 贴图只差内裤颜色）。新增 `tools/build_character_anims.gd`、`tools/patch_character_gltf.py`、`tools/character_sheet.gd`（见上一条）。**已上线**（同上，合并提交 `12650cb`，部署运行 #1539 成功）。
- 2026-10-02，**《铁冠之争》阶段 A：人物（D4 = B）素材调研与拆分**（`docs/IRONCROWN_ROADMAP.md`、`games/ironcrown/assets/SOURCES.md`、`games/ironcrown/design/ART.md`）。**2026-11-06 上线**（只改文档，不涉及游戏代码与 `play/`）。
  - 选定 Quaternius 的 Universal 系列作为 CC0 人物素材：Universal Base Characters（人物底模）、Modular Character Outfits – Fantasy（服装）、Universal Animation Library 1 / 2（动作，含近战连击）；许可（页面标注 CC0）、格式、来源链接记入素材台账的「候选」表，尚未下载、尚未入库。
  - 实测 quaternius.com 已能访问，但新包的下载入口只有 itch.io，本环境打不开，所以「人物（一）」还没有开始导入；台账里写明了需要所有者放行的域名，或改为所有者上传文件。
  - 路线图新增「阶段 A」步骤表：A.1 人物（一）（主角与动作）、A.2 人物（二）（NPC 与敌人换装）、A.3 第一人称武器与手臂、声音。
  - 验证：构建不适用（只改文档）；`git diff --check` 通过。

- 2026-09-27，**新游戏《铁冠之争》THE IRON CROWN 立项（阶段 0 设计文档）**。所有者要求以《权力的游戏》为题做第一人称角色扮演游戏，定名《铁冠之争》，优先于《余烬陷落》开发。**已合并**（纯文档，随 1.2 一起合并到 main）。
  - 设计文档 `games/ironcrown/design/`：世界观 `WORLD.md`（原创的诺德瑞王国、铁冠与「长眠」、五大家族，附原创性自查表：不用原作任何专有名词、不复刻标志性情节与徽记）、主线 `STORY.md`（序章 + 五章 + 三结局；序章「霜渡镇之夜」写到任务步骤，作为垂直切片）、玩法 `GDD.md`、美术 `ART.md`（所有者参考截图只用于理解氛围）、技术 `TECH.md`（复用《余烬陷落》的 Godot 4.7 网页管线）。
  - 路线图与台账 `docs/IRONCROWN_ROADMAP.md`（待确认的决定 D1–D5）、开发 skill `.claude/skills/ironcrown/SKILL.md`、`games/ironcrown/README.md`。
  - 《余烬陷落》路线图「当前状态」记下暂缓。

- 2026-09-26，**《余烬陷落》大作版阶段 2.1：素材候选台账**（`games/emberfall3d/assets/CANDIDATES.md`）。实测素材站仍被拦截，只有 GitHub 上的 KayKit（CC0）能下载；其 Q 版卡通风与美术方向冲突，未导入任何素材。列出各来源的许可、可访问性与风格贴合度，以及需要所有者决定的事项。**已上线**（纯文档，随阶段 2.5 一起合并）。

### 移除

- 2026-09-27，**《余烬陷落》2D 版（V0.1，`/games/emberfall/`）下线**（所有者要求「把 2D 游戏取消」）。**已上线**（2026-09-27，所有者同意「合并上线」，部署运行 #1354）。
  - `/games/emberfall/` 与 `/games/emberfall/play/` 改为自动跳转到 3D 版 `/games/emberfall3d/`，旧书签和外部链接不会失效（跳转页 noindex，canonical 指向 3D 版）。
  - 删除 V0.1 的程序（`game.js`、`game.css`）与三张截图；最后一版保留在 git 提交 `43194b57`，可随时恢复。
  - 游戏中心的「余烬陷落」卡片只剩 3D 版一个入口；「暗黑破坏神 IV」入口页的试玩链接改指 3D 版；站点地图去掉 `/games/emberfall/`。
  - 3D 介绍页去掉「玩 V0.1 完整版」按钮（换成「操作说明」）和相关文字。
  - 浏览器里的 V0.1 存档不受影响：第一次打开 3D 版仍可以把 2D 版的角色带过来。

### 修改

- 2026-10-09，**《铁冠之争》重做内置中文字体子集**（`games/ironcrown/godot/assets/fonts/NotoSansSC-IC.ttf`、`tools/build_font.py`）。**已上线**（2026-10-09，所有者说「上线」；重新构建 `play/`，`ic-125239f0`，56.7 MB，第一章章节包 `packs/ic-ch1-3350f548.pck` 32 KB；合并提交 `1fd216c0`，「Deploy Protected Ooglex Pages」运行 #1590 成功）。
  - 所有者说字体的事「自行决定」：本环境临时装 `fonttools`（只在临时目录，不进仓库依赖），从 Google Fonts 下载 Noto Sans SC 500 字重（SIL OFL 1.1，和原来同一字体、同一字重；4562 个原有字的字形逐一比对完全一致）重做子集。
  - 收字范围多了设计文档（剧本里的人名、地名）：第一章「伊薇特」的「薇」、还有「蜷」「鼾」「噜」等 15 个字现在都有了，后面按剧本写台词不用再重做字体。
  - 字体文件从 1.39 MB 变成 1.28 MB：Google 下发的静态字体没有全角 / 半角 / 比例宽度替换字形这些默认不开的排版特性，游戏里显示的字一样。
  - 验证：自动化测试通过（新增 1 项：字体里有剧本里的人名和二级字库的字；拿旧字体跑这一项会失败）。

- 2026-09-27，**《余烬陷落》3D 版：游戏里的说明文字默认折叠**（所有者：「把文字折叠一下」）。**已上线**（2026-09-27，部署运行 #1354）。
  - 左上角那一大段说明（模型进度、玩法提示、操作说明）默认只剩一行「说明 ▼」+「余烬陷落 · 灰盒原型（部分占位）」；点按钮或按 H 展开、再点「收起 ▲」折回去。
  - 底部那行调试状态（章节包、导航烘焙、渲染器、画质）跟着一起折叠；手机上原来占三行。
  - 左上角那一列不再伸到右上角的小地图底下（手机上原来叠在一起）。
  - 验证：见 `games/emberfall3d/TEST_REPORT.md`。

### 新增

- 2026-09-27，**《余烬陷落》大作版 2.6 画质样板间（七）：楼梯与火把**（纯代码，没有外部素材）。**已上线**（2026-09-27，所有者要求「做完合并上线」，部署运行 #1352）。
  - 墙上的火把：铁托架钉在墙上，箍着一支略向外倾的木柄，顶上是缠着浸油布条的火把头；火苗换成一条主火舌和两条小火舌，会伸缩、摇曳、慢慢打转。
  - 下楼梯：三面石砌的井栏和四根角柱围着井口，里面四级台阶一级比一级暗、没入黑暗；上楼梯：四级带扶墙的石阶通到一座门洞漆黑的石拱门。石头用所在楼层墙的写实贴图（墓穴、熔渊、深渊、镇上废墟各不相同）。
  - 烬原镇的篝火只留火苗和火光，火苗也换成火舌。
  - 游戏里的说明文字改为「角色、道具、房屋、树木、楼梯与火把已换成代码搭的精细模型；地上的掉落物仍是占位几何体」。
  - 验证：见 `games/emberfall3d/TEST_REPORT.md`。

- 2026-09-27，**《余烬陷落》大作版 2.6 画质样板间（六）：树林、地面装饰与训练木桩**（纯代码，没有外部素材）。**已上线**（2026-09-27，所有者同意「合并上线」，部署运行 #1348）。
  - 烬原镇外圈的树林：原来的圆柱加圆锥换成三种树——分三层的暗色针叶树、四团枝叶（夹着一团锈红）的阔叶树、被烧焦的弯曲枯树；按块绘制，镜头外的整块不画。
  - 地下城地面：白骨换成散落的腿骨和头骨（有的侧躺），碎石换成叠在一起的石块，熔岩缝换成暗红边、亮橙缝芯、带岔口的折线裂缝。
  - 训练木桩：圆木底座、捆着绳子的麻袋身子、两头露出稻草的横杆手臂、缝着眼睛和嘴的麻袋头；受击照样闪白。
  - 游戏里的说明文字改为「角色、道具、房屋、树木与训练木桩已换成代码搭的精细模型；楼梯、火把与地上的掉落物仍是占位几何体」。
  - 验证：见 `games/emberfall3d/TEST_REPORT.md`。

- 2026-09-27，**《余烬陷落》大作版 2.6 画质样板间（五）：道具与房屋细节**（纯代码，没有外部素材）。**已上线**（2026-09-27，所有者同意「合并上线」，部署运行 #1348）。
  - 地下城：木桶有了鼓肚木板和铁箍；宝箱是包铁的木箱，打开时盖子照旧绕后边翻开；神殿是三层台阶上的刻纹石柱，四只石爪托着一块慢慢旋转的晶石，用过后熄灭。
  - 烬原镇：带木架、小顶棚、辘轳和水桶的石砌水井；树桩上的铁砧；刻着发光符文的方尖传送石；石头围起来的篝火。
  - 房屋：四面加了木构架（立柱、横梁、斜撑），朝石板路的一面开了门，窗户透出暖光、百叶打开，屋顶有烟囱、屋脊梁和封檐板。
  - 验证：见 `games/emberfall3d/TEST_REPORT.md`。

- 2026-09-27，**《余烬陷落》大作版 2.6 画质样板间（四）：各层与镇上的写实贴图**。**已上线**（2026-09-27，所有者同意「合并上线」，部署运行 #1348）。
  - 白骨墓穴：方石板铺地、长满青苔的乱石墙；熔渊：开裂的暗色岩层、带金色矿脉的黑岩墙；深渊：暗色板岩铺地、偏紫的叠砌板岩墙。之前这几层只是把地窖的石头换个颜色。
  - 烬原镇：修道院废墟换成粗石墙，房屋换成抹灰泥的石墙，房顶换成灰色石板瓦。
  - 素材：Poly Haven 九套 CC0 贴图，作者与链接记入 `games/emberfall3d/assets/SOURCES.md`；导入时缩到 512 像素，网页包约多 8 MB。
  - 验证：见 `games/emberfall3d/TEST_REPORT.md`。

- 2026-09-27，**《余烬陷落》大作版 2.6 画质样板间（三）：代码搭的骨骼角色（第四批：首领与镇民）**（纯代码，没有外部素材）。**已上线**（2026-09-27，所有者同意「合并上线」，部署运行 #1345）。
  - 腐肉监工莫格：佝偻的巨汉，铁栅面罩下透出余烬眼；背上的铁笼里能看到缩成一团、抓着栏杆的托比；拖着铁链，挥舞铁链连枷；冲锋前低头弓背，暴怒时全身涨红。（去掉了旧占位模型上的屠刀。）
  - 堕落院长摩登：深红长袍、金披肩、高冠、金环法杖，胸口的余烬之心发光；放邪术弹时举杖、放火环和召唤时双手高举。半血变身「灰烬之王的容器」时外观整个换掉：长袍裂开透出余烬、高冠碎裂长出灰烬之角、眼睛燃烧。
  - 镇上：老祭司伊莲、铁匠格伦、药剂师玛拉、学徒托比换成有骨骼的角色，站着呼吸、时不时左右张望。
  - 至此所有角色都换完；训练木桩、道具与房屋仍是占位几何体，画面说明文字已相应更新。
  - 验证：见 `games/emberfall3d/TEST_REPORT.md`。

- 2026-09-27，**《余烬陷落》大作版 2.6 画质样板间（三）：代码搭的骨骼角色（第三批：火坑小鬼、熔渊猎犬）**（纯代码，没有外部素材）。**已上线**（2026-09-27，所有者同意「三批合并上线」，部署运行 #1343）。
  - 火坑小鬼：一米多高的小恶魔，大脑袋、弯角、尖耳，圆肚子里烧着余烬，拖着箭头尾巴，扑上来抓挠。
  - 熔渊猎犬：第一种四足角色。暗红褐的瘦长猎犬，背上一道熔火裂纹和黑曜石骨刺；小跑时对角的腿同时迈步，站着时喘气摇尾巴；扑咬时先后坐张嘴，再整个身子窜出去合嘴；倒下时侧翻。
  - 至此普通怪物全部换成会动的角色；两个首领和镇上三位 NPC 仍是占位几何体。
  - 验证：见 `games/emberfall3d/TEST_REPORT.md`。

- 2026-09-27，**《余烬陷落》大作版 2.6 画质样板间（三）：代码搭的骨骼角色（第二批：人形怪物）**（纯代码，没有外部素材）。**已上线**（2026-09-27，所有者同意「三批合并上线」，部署运行 #1343）。
  - 腐尸：焦黑干裂、裂缝里透出余烬光，双臂前伸蹒跚走，扑上来双手抓挠。
  - 食尸鬼：灰绿色、严重佝偻，长臂长爪，背上一排骨刺，绿眼獠牙。
  - 堕落骑士：全身板甲、大肩甲、头盔眼缝透红光、破旧暗红罩袍，手持双手大剑。
  - 邪教术士（紫袍兜帽）与灰誓祭司（灰袍、骨白面具）：拿着杖头发紫光的法杖；放邪术弹时举杖前指，召唤时双手高举。
  - 焦骨蛮兵：高大的焦黑壮汉，头上一对弯角，冲锋前低头弓背、一路冲过去。
  - 仍是占位几何体：火坑小鬼、熔渊猎犬、两个首领、镇上三位 NPC。
  - 验证：见 `games/emberfall3d/TEST_REPORT.md`。

- 2026-09-27，**《余烬陷落》大作版 2.6 画质样板间（三）：代码搭的骨骼角色（第一批）**（纯代码，没有外部素材）。**已上线**（2026-09-27，所有者同意「三批合并上线」，部署运行 #1343）。
  - 主角换成「流浪者」：深红褐长外套、皮胸甲、左肩铁肩甲、余烬色围巾、右手长剑，左前臂有发光的灼痕。
  - 骸骨战士（锈剑、破圆盾、冰蓝眼窝）和骸骨弓手（长弓、箭袋、兜帽）换成骨骼角色。
  - 会动了：走跑时迈腿摆臂、站着呼吸；挥砍举剑过头再斩下、施法抬手、寂霜环双手举起再压下、烬环斩张开双臂旋转；弓手拉弓瞄准；被打中后仰；倒下时手脚发软，再烧尽消散。
  - 其余怪物、首领和镇上 NPC 仍是占位几何体，下一批再换。
  - 验证：见 `games/emberfall3d/TEST_REPORT.md`。

- 2026-09-26，**《余烬陷落》大作版 2.6 画质样板间（二）：写实贴图**。**已上线**（2026-09-26，所有者同意「合并上线」，部署运行 #1339）。
  - 地窖的地面换成不规则石板、墙换成风化石块，烬原镇换成碎石泥地，镇上石板路也换了：都是照片扫描的写实材质（颜色、凹凸、粗糙度、缝隙阴影），火把照过来有真实的起伏。
  - 素材：Poly Haven 三套 CC0 贴图（Monastery Stone Floor、Rock Wall 08、Forest Ground 04），作者与链接记入 `games/emberfall3d/assets/SOURCES.md`；原图未修改。
  - 楼层色调（地窖 / 墓穴 / 熔渊 / 深渊）照旧；网页地址加 `?tex=proc` 可切回原来的程序化贴图对比；贴图文件缺失时也自动退回。
  - 验证：自动化测试 464 项通过（新增 photo 组 9 项）；网页冒烟三宽度通过、零报错；介绍页三宽度无溢出。代价：网页包 39.3 → 49.7 MB。未测：真实设备（尤其手机）帧率（本机软件渲染下压缩贴图明显变慢，已查明是软件解码所致，详见 `games/emberfall3d/TEST_REPORT.md`）。

- 2026-09-26，**《余烬陷落》大作版 2.6 画质样板间（一）：程序化模块化地牢件**（纯代码，没有外部素材）。**已上线**（2026-09-26，所有者同意「合并上线」，部署运行 #1339）。
  - 墙脚石基（带倒角）、墙顶压檐；墙角、门洞两侧和长墙每 6 米一根壁柱。
  - 石板地面与砖墙有了法线贴图，火把照过来能看出石块凹凸与灰缝。
  - 贴墙的地面和墙脚更暗（假环境光遮蔽），房间不再像平铺的贴图。
  - 修复：高画质时火把在墙上照出一块硬边的亮斑（火把点光源阴影在兼容渲染器里出错，现三档都不开火把阴影，月光阴影保留）。
  - 验证：自动化测试 455 项通过（新增 kit 组 10 项）；网页冒烟三宽度通过。代价：换层时网格搭建多约 50 毫秒。未测：真实设备帧率。

- 2026-09-26，**《余烬陷落》大作版阶段 2.5：特效**（纯代码与着色器，没有外部素材）。**已上线**（2026-09-26，所有者同意）。
  - 火球：一路拖火星；爆炸有火焰、烟雾、一闪照亮周围、地上留下焦痕与发红的余烬。
  - 烬环斩火星、寂霜环冰晶与结霜地面、暗影闪现起落两团暗影、升级金光。
  - 命中火花：按伤害类型（物理 / 火焰 / 冰霜）和目标（骨头 / 血肉）区分颜色，暴击更多。
  - 怪物死亡从「沉进地里」改为倒下后从身上烧穿、边缘发余烬光、整个消散（溶解着色器）。
  - 低画质粒子减半；系统开启「减少动态效果」时粒子再减到三分之一、闪光减弱。
  - 验证：自动化测试 445 项通过（新增 fx 组 13 项）；网页冒烟三宽度通过。未测：真实设备帧率。

- 2026-09-26，**《余烬陷落》大作版步骤 P12：对齐验收**。**已上线**（2026-09-26，所有者同意，随阶段 2.5 一起）。
  - 对照清单 `games/emberfall3d/design/PARITY_V01.md`：V0.1 每个功能在 3D 版的实现位置、是否一致、验证用的测试。
  - 补齐：Shift + 左键原地攻击、B 键打开背包、没有药水时提示、菜单里的「操作说明」、系统开启「减少动态效果」时不震屏、同一局里回到楼层时打死的怪不再刷新且地上的东西还在原处。
  - 新增：没有 3D 存档但玩过经典版时，开局可把 V0.1 的角色、装备、背包与任务进度带过来（经典版存档不改动）。
  - 介绍页功能卡片与操作说明更新。
  - 验证：自动化测试 432 项通过（新增 parity 组 15 项）；网页冒烟（gzip 传输）三宽度通过，零报错、无溢出。未测：减少动态效果的实际系统设置；真实设备帧率。
  - 未做：3D 版接管 `/games/emberfall/`（需所有者决定）。

### 修复

- 2026-10-04，**《铁冠之争》手机实测问题修正**（`games/ironcrown/`）。**已上线**（2026-10-04，所有者要求「上线」；重新构建 `play/`，`ic-2b51db87`，56.6 MB；合并提交 `04a6f4e`，「Deploy Protected Ooglex Pages」运行 #1561 成功）。
  - 第三人称时主角的小腿不再被地上的雾盖成一截灰白（像穿了白袜子）。
  - 竖屏第三人称和人说话时，镜头临时换回第一人称，说话人不再被主角挡住；对话时右下角的触屏按钮先收起来。
  - 打开性能数据时不再压住左上角的生命条和体力条；手机上的测试结束语改成「点右上角『菜单』」。
  - 对话检定直接写成功率，例如「[口才检定 · 约 50%]」；角色面板的技能进度条后面写「已攒/需要」，技能和声望两段各加一行说明方框的意思。
  - 验证：自动化测试 867 项通过；网页冒烟平板、手机宽度通过，电脑宽度只有「钟声后管家喊人」等待超时（本机软件渲染太慢，线上旧版在这台机器上同样超时，已对照实测）；改前 / 改后手机尺寸截图对比。详见 `games/ironcrown/TEST_REPORT.md`。

- 2026-09-26，**《余烬陷落》大作版：浏览器没有 WebGL 2 时给出可操作的提示**。所有者在 Mac Chrome 上看到「WebGL2 - Check web browser configuration」加载失败；排查确认游戏页面没有任何脚本影响 WebGL（引擎只是新建画布调用 `getContext('webgl2')`，浏览器返回空），属于浏览器本身停用了 WebGL 2（常见于显卡加速关闭、显卡进程崩溃后本次运行停用 WebGL）。加载页的报错改为中文步骤：完全退出浏览器重开、打开「使用图形加速功能」、查看 chrome://gpu、换浏览器；并区分「只有 WebGL 1」与「完全没有 WebGL」。加载页的提示语同步为当前进度。本地用关闭显卡的 Chromium 复现并截图验证（1280 / 360 宽，无溢出）；正常加载的网页冒烟三宽度通过。所有者按提示打开 Chrome 图形加速后确认可玩。**已上线**（随 P11）。

### 新增

- 2026-09-26，**《余烬陷落》大作版步骤 P11：存档、音效与无尽深渊**。**已上线**（2026-09-26，所有者要求「p11上线」）。
  - 存档（`rules/save_game.gd`）：自动保存到当前浏览器（localStorage 键 `ooglex.emberfall3d.v1`，与 V0.1 分开），每 30 秒、换层、交接任务时存；格式带版本号，读档逐项校验，坏存档当作没有。有存档时开局可「继续旅程」或「新的旅程」（需确认，会覆盖）。
  - 菜单：Esc 或右上角「菜单」——继续、保存、音效开关（M）、返回介绍页、删除存档。
  - 音效（`core/sfx.gd`）：照搬 V0.1 的 25 种程序合成音效配方，游戏内合成，不用外部音频素材；接到攻击、技能、受伤、拾取、升级、喝药、传送、宝箱木桶神殿、敌人射击、首领喊话、对话等事件上。
  - 无尽深渊：第 7 层起没有尽头、每 5 层一个深渊化身（P2 / P9 已具备），补上测试。
  - 修改：手机右上角改为「菜单 / 地图 / 任务 / 背包 / 属性」五个按钮。
  - 介绍页功能卡片与操作说明更新。
  - 验证：自动化测试 417 项通过（新增 save 组 30 项）；网页冒烟（gzip 传输）三宽度通过（含存档写入浏览器、刷新后继续），零报错、无溢出。未测：真实设备帧率与声音。

### 修复

- 2026-09-26，**部署检查与金融专栏新文案对齐**：`scripts/validate_pro_public_cutover.py` 要求的金融专栏访问文案从旧的「继续查看完整金融知识架构」改为所有者已统一的「继续查看完整数据」（提交 96487c36 改了页面，检查没跟着改，导致 10:02 UTC 之后整站部署全部失败）。其余三项检查不变。本地完整跑通部署流水线（含大陆网络验证）。所有者同意（「修」）。**已部署**（运行 #1333 成功）。

### 新增

- 2026-09-26，**《余烬陷落》大作版步骤 P10：地牢互动与战争迷雾**。**已上线**（2026-09-26，所有者要求「全部上线」；部署运行 #1333 成功，之前被一道与游戏无关的金融专栏检查卡住，见同日「修复」）。
  - 地下城房间里的木桶、宝箱、神殿（`DungeonGen._room_props`，规则同 V0.1）：点它走过去使用；宝箱掉金币与装备，木桶可能掉东西或窜出火坑小鬼，神殿给 90 秒祝福（力量、守护、迅捷、秘法）并回满生命法力，左上角显示倒计时。同一局里用过的回来还是用过的。
  - 战争迷雾：没看见过的区块（地面、墙、装饰、火把）先藏着，走近看见才显示（`DungeonBuilder.reveal_chunk`）；视野外的怪物、物品与道具不显示，怪物点不中也不被自动瞄准。
  - 照明范围：「明亮的」等词缀会让身上的光照得更远、看见的范围更大。
  - 修改：点选顺序改为 V0.1 的「地上物品名字 > 怪物 > 人物与道具」。
  - 首领名与护卫改为读取 `act1_rules.json`（P9 写在代码里）。
  - 介绍页功能卡片与操作说明更新。
  - 验证：自动化测试 387 项通过（新增 props 组 21 项）；网页冒烟（gzip 传输）三宽度通过，零报错、无溢出。未测：真实设备帧率。

### 新增

- 2026-09-26，**《余烬陷落》大作版步骤 P9：首领**。**已上线**（2026-09-26，所有者要求「全部上线」；部署运行 #1333 成功，之前被一道与游戏无关的金融专栏检查卡住，见同日「修复」）。
  - 第 3 层「腐肉监工 · 莫格」（`actors/enemies/enemy_boss_mog.gd`）：近战重击、带红色长条预警的冲锋、半血暴怒；占位造型背着铁笼、拖着铁链。
  - 第 6 层「堕落院长 · 摩登」（`actors/enemies/enemy_boss_abbot.gd`）：扇形邪术弹、扩散火环（`combat/nova_ring.gd`）、召唤骷髅、被贴近瞬移；半血进入二阶段「灰烬之王的容器 · 摩登」。
  - 首领房刷首领与 4 只护卫（`DungeonGen._boss_pack`）；发现主角时喊话；屏幕下方首领血条；首领掉落按 V0.1（金币、至少一件稀有、可能是传奇）。
  - 首领层击败首领后才出现下楼梯（之前是直接开着），并推进「铁匠的学徒」「余烬之心」、播放结局文字；同一局里回到该层首领不再出现。深渊首领层的首领改名「深渊化身」。
  - 修复：怪物换算后丢了「首领」标记，首领掉落走了普通怪的规则。
  - 介绍页功能卡片与截图（新增 `img/boss.jpg`）更新；网页冒烟新增首领层检查。
  - 验证：自动化测试 366 项通过（新增 bosses 组 25 项）；网页冒烟（gzip 传输）三宽度通过，零报错、无溢出。未测：真实设备帧率；首领战的实际难度。

### 新增

- 2026-09-26，**《余烬陷落》大作版步骤 P8：任务与传送**。**已上线**（2026-09-26，所有者要求「全部上线」；部署运行 #1333 成功，之前被一道与游戏无关的金融专栏检查卡住，见同日「修复」）。
  - 任务（`rules/quests.gd`，台词在 `data/act1_dialogs.json`）：第一幕三条任务「地窖里的钟声」「铁匠的学徒」「余烬之心」，接取条件、交付条件与奖励照搬 V0.1；人物头顶「!」「?」；交了「铁匠的学徒」后学徒托比回到镇上；击败摩登后的结局文字。莫格与摩登两个首领在 P9 接入，届时后两条任务才能完整完成。
  - 任务日志面板（`ui/quest_panel.gd`，J 键或右上角「任务」）。
  - 回城卷轴（T 键 / 手机「城」）：在身边打开蓝色传送门，镇上传送点出现另一头；穿过去回镇，再从镇上的门回到原处，门随之关闭（`world/interact_spot.gd`）。
  - 传送石：点它列出到过的楼层并传送（首领层标「（首领）」）；水井回满生命。
  - 右上角小地图与全屏自动地图（`ui/minimap.gd`，Tab 或「地图」）；视野按 V0.1 computeVis 记录看得见的格子（`rules/fog.gd`）。
  - 修改：右上角改为「地图 / 任务 / 背包 / 属性」四个按钮，左上角说明文字从按钮下方开始；金币与消息行自动换行。
  - 字体子集重新生成（补「篝」等字）。
  - 介绍页功能卡片、截图（新增 `img/portal.jpg`）与操作说明更新。
  - 验证：自动化测试 341 项通过（新增 quests 组 49 项）；网页冒烟（gzip 传输）三宽度通过（含按 T 开传送门、自动地图与任务日志截图），零报错、无溢出。未测：真实设备帧率；首领接入后的完整任务流程。

### 新增

- 2026-09-26，**《余烬陷落》大作版步骤 P7：烬原镇**。**已上线**（2026-09-26，所有者要求「全部上线」；部署运行 #1333 成功，之前被一道与游戏无关的金融专栏检查卡住，见同日「修复」）。
  - 第 0 层改为 V0.1 的烬原镇（`rules/town_gen.gd` + `world/town_builder.gd`，布局参数由 `tools/port_v01.js` 从 V0.1 genTown 写入 `act1_rules.json`）：外圈树林、石板路、修道院废墟与地窖入口、房屋、篝火、水井、铁砧、传送石；程序化占位外观。
  - NPC（`actors/npc.gd`）：老祭司伊莲、铁匠格伦、药剂师玛拉，点击走过去对话（`ui/dialog_panel.gd`，台词在 `data/act1_dialogs.json`）；伊莲免费回满生命法力。
  - 商店（`ui/shop_panel.gd`）：格伦卖武器护甲，玛拉卖药水、回城卷轴与首饰；购买 / 出售两页，价格同 V0.1（卖价 1/4），每次进镇重新进货。
  - 倒下后在镇上篝火旁复活；镇上不能施法。灰盒测试区保留为网页 `?test=1` 与自动化测试用。
  - 修复：手机竖屏左上角说明文字被「背包」「属性」按钮挡住。
  - 介绍页功能卡片、截图（新增 `img/town.jpg`）与操作说明更新。
  - 验证：自动化测试 292 项通过（新增 town 组 30 项）；网页冒烟（gzip 传输）三宽度通过（真实点击伊莲弹出对话 + 原有测试区流程），零报错、无溢出。未测：真实设备帧率。

### 新增

- 2026-09-26，**《余烬陷落》大作版步骤 P6：背包与装备**。**已上线**（2026-09-26，所有者要求「全部上线」；部署运行 #1333 成功，之前被一道与游戏无关的金融专栏检查卡住，见同日「修复」）。
  - 背包面板（`ui/inv_panel.gd`，I 键或右上角「背包」，打开时暂停）：8 个装备部位 + 40 格背包；选中物品显示说明与和身上同部位装备的比较；装备（原装备放回同一格）、卸下、丢在地上（可再捡回）；属性立即生效；等级不够的格子标红、不能装备。与角色面板同时只开一个。规则在 `rules/inventory.gd`（移植 V0.1 equip / unequip / itemHtml / delta；比较里的百分比词缀改写为「暴击几率（%）」这样的名称）。
  - 介绍页功能卡片与操作说明更新。
  - 验证：自动化测试 262 项通过（新增 inventory 组 23 项）；网页冒烟（gzip 传输）三宽度通过（含背包截图），零报错、无溢出。未测：真实设备帧率。

### 新增

- 2026-09-26，**《余烬陷落》大作版步骤 P5：怪物全表、精英与掉落**。**已上线**（2026-09-26，所有者要求「全部上线」；部署运行 #1333 成功，之前被一道与游戏无关的金融专栏检查卡住，见同日「修复」）。
  - 怪物：V0.1 第一幕 8 种怪物有了 3D 定义与占位造型（`data/monsters.json`，速度、距离、攻击节奏按 V0.1 换算）；邪教术士放邪术弹、被贴近时闪走。地下城房间按 V0.1 规则刷怪群（`DungeonGen._room_packs`），同一局里回到楼层时怪物位置不变。
  - 精英：五种特性照搬 V0.1（迅捷、石肤、狂怒、嗜血、焚烧），生命 ×2.6、伤害 ×1.35、经验 ×3；蓝色名字 + 特性颜色光环；焚烧精英死亡时爆火环。
  - 掉落：怪物死亡按 V0.1 dropLoot 掉金币、药水、回城卷轴与随机词缀装备（`world/ground_item.gd`，名字按品质着色，稀有与传奇带光柱）；点击名字或物品走过去拾取，装备进背包（40 件上限，满了留在地上），左侧显示拾取消息与背包件数。
  - 修复：主角点地移动会被挡路的怪物顶住（主角不再与怪物碰撞，改由怪物被挤开）。
  - 字体：`tools/build_font.py`（复用 working-life 的脚本）按本工程字符集重新生成中文字体子集，补上物品名里的「匕、睿、鸢」；来源记入 `assets/SOURCES.md`。
  - 介绍页功能卡片与截图更新（新增 `img/fight.jpg`，删除不再使用的 `img/floor8.jpg`）。
  - 验证：自动化测试 239 项通过（新增 loot 组 21 项）；网页冒烟（gzip 传输）三宽度通过，第 1 层刷怪 20–29 只，零报错、无溢出。未测：真实设备帧率。

### 新增

- 2026-09-26，**《余烬陷落》大作版步骤 P4：四个技能**。**已上线**（2026-09-26，所有者要求「全部上线」；部署运行 #1333 成功，之前被一道与游戏无关的金融专栏检查卡住，见同日「修复」）。
  - 主角改为 V0.1 的「流浪者」（所有者决定 D10 A）：火球术（1 级）、烬环斩（3 级）、寂霜环（6 级）、暗影闪现（10 级），法力、冷却、解锁等级与伤害公式照搬 V0.1；3D 距离按 1 格 ≈ 1.5 米换算。火球直线飞行，碰到敌人、撞墙或飞满时间爆炸（直接命中 100%、溅射 50%，浮动 ±15%）；烬环斩打身边一圈；寂霜环伤害并减速 3 秒（敌人变蓝）；闪现最远 10.5 米、不穿墙，没有落脚点时不扣法力。
  - 操作：电脑右键 / 1–4 键朝鼠标所指的地面释放，屏幕下方技能栏显示法力、冷却与解锁等级，也可点击；手机攻击键旁四个圆按钮（火 / 环 / 霜 / 闪），自动瞄准最近的敌人，未解锁显示等级。
  - 停用：「誓火」资源与焚地践踏（代码保留，阶段 4 做三职业时复用）。
  - 介绍页的功能卡片与操作说明同步更新。
  - 验证：自动化测试 217 项通过（新增 skills 组 28 项）；网页冒烟（gzip 传输）三宽度通过，电脑实测按 1 放火球命中；零报错、无溢出。已知：主角点击移动不会绕开挡路的敌人（P5 处理）。未测：真实设备帧率。

### 新增

- 2026-09-26，**《余烬陷落》大作版步骤 P3：角色成长**。**已上线**（2026-09-26，所有者要求「全部上线」；部署运行 #1333 成功，之前被一道与游戏无关的金融专栏检查卡住，见同日「修复」）。
  - 主角改用 V0.1 的角色存档与属性规则（`actors/player/hero_progress.gd`，公式来自 P1 的 `HeroStats`）：开局与 V0.1 相同（1 级、三项属性各 15、短剑 + 亚麻布衣，生命 64、法力 34、伤害 2–7）；击杀按等级差衰减给经验，升级每级 5 点属性点并回满生命法力；生命法力每秒回复；Q / E（手机「血」「蓝」按钮）喝生命 / 法力药水；倒下掉 10% 金币，在本层入口复活；装备词缀的攻速、移动速度、生命偷取已生效。
  - 灰盒 4 种怪物的生命、伤害、经验、等级改为按 V0.1 对应怪物（腐尸、食尸鬼、骸骨弓手、邪教术士）与所在楼层换算，护甲为 0，行为不变（`data/monsters.json` 的 `v01` 字段，`Monsters.scaled_def`）。
  - 角色面板（`ui/char_panel.gd`）：右上角「属性」按钮或 C 键打开，打开时暂停；显示等级、经验、属性点与全部计算属性，点「+」分配；C / Esc / × 关闭，可用键盘操作。界面左上角加等级与经验条、法力条、金币与药水数量；升级时屏幕提示。
  - 介绍页「现在能体验什么」加角色成长，操作说明加 Q / E / C 与手机按钮。
  - 验证：自动化测试 204 项通过（新增 growth 组 28 项）；网页冒烟（gzip 传输）1280 / 768 / 360 通过，零报错、无溢出，手机竖屏面板完整居中。已知：法力要到 P4 的技能才有用处；字体子集缺 3 个物品名用字（P6 处理）。未测：真实设备帧率。

### 新增

- 2026-09-26，**《余烬陷落》大作版步骤 P2：随机地下城**。**已部署**（所有者同意上线；随 main 上的 Deploy Protected Ooglex Pages 第 870 次运行发布，提交 `2d0717d1` 包含本次合并）。
  - `rules/dungeon_gen.gd`：移植 V0.1 `genDungeon / corridor / finishWalls / bfs / nearFree`，58 × 58 格、首领层 13 × 13 首领房、走廊保证全部连通并加环路、上下楼梯、火把与装饰；同一局里回到去过的楼层布局不变。生成参数写入 `act1_rules.json`（`floors.generator`），四种主题的颜色取自 V0.1 `THEMES`（`tools/port_v01.js` 重新生成，其他数据文件不变）。
  - `world/dungeon_builder.gd`：1 格 = 2 米、墙高 3.2 米；地面与墙按 4 × 4 格分块合并成网格，每块墙单独材质（相机遮挡淡化只影响一块）；碰撞按行合并；导航由格子直接生成烘焙源几何；白骨、碎石、熔岩裂缝用多实例网格；火把带距离淡出。`world/stairs.gd`：下楼黑洞 + 石框 + 台阶、上楼石阶，头顶标注通往哪一层；踩上即换层，刚到新楼层有 0.8 秒冷却。`world/look.gd`：地窖冷紫、墓穴阴绿、熔渊暗红、深渊幽紫四套环境光与雾。
  - `scenes/main.gd`：玩家与相机常驻，楼层内容挂在 `Stage` 下整体替换；第 0 层为原灰盒测试区（烬原镇在 P7 接入前代替地面），房间东北角新增通往地窖第 1 层的楼梯；换层时屏幕显示楼层名；网页 `?floor=N` 直接从第 N 层开始。首领层的楼梯在首领（P9）接入前先开着。
  - 介绍页：「现在能体验什么」加 V0.1 数据移植与随机地下城，换两张地下城实机截图（删掉不再使用的 `img/room-medium.jpg`、`img/hall.jpg`）。
  - 修复（开发中发现）：零厚度地面烘焙出的导航面高出地面 0.5 米，主角卡在第一个路径点（改为 0.2 米薄板，并不再用会回读显卡的 `add_mesh`）；装饰多实例网格面数过高且投影，一层 13.5 万图元降到约 0.7 万；站在楼梯上等冷却结束也能换层；手机竖屏楼层名与说明文字重叠。
  - 验证：自动化测试 176 项通过（新增 dungeon 组 22 项）；网页冒烟（gzip 传输）1280 / 768 / 360 真实点击 / 触屏楼梯下到第 1 层，零报错、无溢出；网页上一层搭建 125–170 毫秒；中画质绘制调用 87–97、图元 0.6–0.8 万；介绍页三宽度无溢出、无坏图。未测：真实设备帧率；地下城里还没有怪物（P5）。

### 新增

- 2026-09-26，**《余烬陷落》大作版步骤 P1：V0.1 数据移植到 3D 版**。**已部署**（随 P2 一起合并上线；P1 本身玩家无可见变化）。
  - `tools/port_v01.js`：从 V0.1 `game.js` 按括号配对截取数据常量与纯函数，在 node 沙箱执行，生成 `godot/data/act1_items.json`（25 种底材、8 个部位、16 种词缀、11 件传奇、稀有名、品质）、`act1_monsters.json`（10 种怪物、5 种精英特性、各层怪物池）、`act1_rules.json`（成长、减伤、击杀经验、药水、神殿、技能公式、物品成长与估价、怪物楼层成长、精英效果、掉落 / 宝箱 / 木桶、商店，每条注明 V0.1 出处），以及测试用对照答案 `godot/tests/fixtures/v01_reference.json`。移植后以 3D 版的 JSON 为准，V0.1 冻结。
  - GDScript 规则层 `godot/rules/`：`Act1Data`（读取与缓存）、`ItemGen`（词缀、品质、底材成长、物品生成、买卖价）、`HeroStats`（新角色、经验曲线、属性计算、神殿、减伤、升级、击杀经验、药水、死亡掉金）、`FloorRules`（楼层主题 / 名称 / 首领层、怪物池、怪物成长、掉落、宝箱、木桶、商店）。随机数都从传入的种子生成器取，可复现。
  - 验证：新增测试组 port 30 项，用 V0.1 原函数算出的答案逐项比对（经验 50 级、词缀范围 80 组、品质阈值 70 组、底材成长 100 组、售价、7 种配装属性与减伤、怪物成长 250 组、楼层 0–20），另有 4000 件随机物品规则检查、掉率分布、掉落 / 商店 / 宝箱；故意改错 3 个常量时 3 项都报错。全部自动化测试 154 项通过；确认新数据打进网页导出包、对照答案不打进去。

### 文档

- 2026-09-26，**《余烬陷落》开发顺序调整（所有者决定 D9）**：先把 V0.1 的全部玩法与内容移植到 3D 版，之后的新内容只做在 3D 版上，最后再逐步提升画质。`docs/EMBERFALL_ROADMAP.md` 新增「阶段 P · 移植 V0.1」（P1 数据 → P12 对齐验收，每步列出对应的 V0.1 代码），美术管线与画质切片顺延；新增待定 D10（移植后的可玩角色）。`/emberfall` 技能同步。仅文档，**未部署**（`docs/` 不发布到网站）。

### 修改

- 2026-09-26，**游戏中心：《余烬陷落》两张卡片合并为一张**（所有者要求「合并 上线」）。**已部署**。
  - 删掉单独的「EMBERFALL 大作版 · 3D 开发中预览」卡片；原 V0.1 卡片内并排两个按钮「开始游戏」（`/games/emberfall/`）与「3D 预览（开发中）」（`/games/emberfall3d/`），简介补一句 3D 版为灰盒预览、约 40 MB。
  - 该卡片由整卡链接改为卡内分别放链接（HTML 不允许链接嵌套），封面与标题仍链到 V0.1；两个按钮可用键盘访问并有焦点框。`/games/emberfall3d/` 的地址、介绍页与 V0.1 介绍页里的链接不变。
  - 验证：深色与纸色主题下 360 / 768 / 1280 三宽度无横向溢出、零脚本报错，焦点框可见。

### 修复

- 2026-09-26，**《余烬陷落》大作版线上章节包下载失败**（所有者实机截图：「章节包 ch_test：加载失败（下载失败：result=8 HTTP 200）」）。**已部署**（属于本次「3D 版全部上线」的修复）。
  - 原因：线上 CDN 用 gzip 压缩传输 `.pck`，浏览器已自动解压，但响应头仍带 `Content-Encoding: gzip`，Godot 的 HTTPRequest 又解压一次，报 `RESULT_BODY_DECOMPRESS_FAILED`。本地测试用的 `python -m http.server` 不压缩，所以上线前没测出来。游戏本身不受影响，只是章节包这项技术测试失败。
  - 修复：`core/pack_loader.gd` 在网页上关闭引擎的 gzip 处理（`accept_gzip = false`，交给浏览器）。重新导出 `play/`（`ef-8d48d18e.*`）。
  - 测试补漏：新增 `tools/serve_gzip.py`（gzip 传输的静态服务器，模拟线上 CDN），冒烟测试说明与 `/emberfall` 技能改为用它。已先用它复现原故障（三宽度均 `EF_PACK_FAIL result=8`），修复后 gzip 与普通服务器下三宽度冒烟均通过、零报错。

### 新增

- 2026-09-26，**《余烬陷落》大作版 3D 开发中预览上线**：新增 `/games/emberfall3d/` 介绍页与 `play/` 网页导出（步骤 2.3 光照氛围版本）。**已部署**（所有者要求「3d版 全部上线」并同意合并 `main`）。
  - 介绍页首屏显著标注「开发中预览 · 灰盒原型」，写明模型为占位几何体、无存档，只标「已完成」的功能为已完成，后续步骤标「待开始 / 规划中」；实机截图 3 张（高 / 中画质墓室、大厅战斗）。
  - 入口：游戏中心新增「EMBERFALL 大作版 · 3D 开发中预览」卡片；V0.1 介绍页「后续计划」加预览链接；`sitemap.xml` 与 README 目录说明加 `games/emberfall3d/`。
  - 游戏页（`play/`）保持 `noindex`，canonical 改指 `/games/emberfall3d/`，加载页返回链接改回介绍页。网页导出文件名带内容哈希（`ef-ab6463cb.*`，约 39 MB）；引擎 wasm 与 `games/working-life/` 的完全相同，Git 只存一份。
  - 截图工具 `tests/vis_shots.gd` 改为每帧回满血，不再把最大生命改成 10 亿（旧截图 HUD 上显示的是测试数值）。
  - 验证：构建前自动化测试全部通过；网页冒烟 1280 / 768 / 360 通过、零报错、零横向溢出；介绍页、游戏中心、V0.1 介绍页三宽度无溢出、无坏图、无 4xx；`scripts/validate_asset_versions.py` 通过；`sitemap.xml` 解析通过。真实设备帧率未测。

- 2026-09-26，**《余烬陷落》大作版步骤 2.3：光照与氛围（不依赖外部素材）**。**已部署**（随「3D 开发中预览」上线，见上一条）。
  - 程序生成的石板地面与砖墙贴图（手绘感倒角与灰缝、每块石头颜色略有不同，按世界坐标投影），替换纯灰占位；冷紫阴影 + 暖色火光、雾、泛光、对比度微调、画面暗角。
  - 火把：闪烁点光源 + 发光火苗 + 光晕；主角与怪物加轮廓光和圆形假阴影，暗处也看得清。
  - 三档画质（低 / 中 / 高，F7 切换，网页 `?q=`）：低档 0.75 倍分辨率、无实时阴影与泛光（手机默认）；中档加月光阴影与泛光（电脑默认）；高档再加抗锯齿与火把阴影。
  - 新增固定机位截图工具 `tests/vis_shots.tscn`（前后对比用）。
  - 烘焙光照：本环境没有 Vulkan，无法测试；结论与替代方案写入 TECH.md。
  - 验证：自动化测试 124 项全部通过（新增 12 项）；网页冒烟 1280 / 768 / 360 通过、零报错；大厅战斗镜头绘制调用 169–182、图元约 8–9 千（优于 1.5 的基线）。真实设备帧率未测。

### 修改

- 2026-09-26，**《余烬陷落》V0.1（已上线的 `/games/emberfall/`）去掉三处与《暗黑破坏神》系列过于接近的设计**。**已部署**（所有者同意合并上线）。同一次合并把 `games/emberfall3d/` 的开发源码也带进了 `main`：网站上没有入口、网页导出产物不入库，玩家访问不到；下方「大作版」各条目仍记为未部署。
  - 首领「腐肉监工 莫格」：由拿屠刀、系围裙的「屠夫」形象改为背负囚笼、挥铁链连枷的监工；相关台词中的「屠夫 / 屠宰间 / 剁肉」改为「狱卒 / 囚笼 / 铁链」；无尽深渊的同类首领「屠戮者」改名「缚链者」。
  - 技能改名：「旋风斩」→「烬环斩」、「冰霜新星」→「寂霜环」（效果不变，按键不变）。
  - 界面：红色生命球与蓝色法力球改为左下「火盆」（火焰高度表示生命，低血量时火焰变小、泛红光脉动，尊重减少动态效果设置）与右下「油灯」（灯油高度表示法力）。
  - 介绍页同步更新文案与三张实机截图；`game.css` / `game.js` 的版本号改为内容哈希（`scripts/validate_asset_versions.py` 通过）。存档格式不变，旧存档照常读取。
  - 验证：V0.1 浏览器自动化测试 20 项全部通过（新游戏、战斗、第 3 层莫格与第 6 层摩登、结局、死亡复活、存读档、三种宽度无横向溢出）、控制台零报错；介绍页 360 / 768 / 1280 无横向溢出。

### 新增

- 2026-09-26，**《余烬陷落》大作版步骤 1.5：灰盒大厅、3 种怪物 AI 与性能基准（阶段 1 技术原型完成）**。**未部署**。
  - 灰盒大厅与 4 种怪物（数值在 `data/monsters.json`）：焦骨蛮兵（地面红色长条预警后冲锋，躲开会撞墙自晕）、骸骨弓手（保持距离放可躲的箭、被贴近会后退）、灰誓祭司（两个红圈预警后召唤腐尸，同时最多 4 只）、腐尸（近战）。怪物会发现玩家、惊动附近同伴、绕路追击、玩家死亡或跑远后回家回血。
  - 玩家有了生命值：受击红闪、伤害数字、击退；倒下 3 秒后在房间复活。左上角占位生命条。
  - 性能基准写入新的 `games/emberfall3d/TEST_REPORT.md`：60 只怪同时追击每帧 2.3–2.5 毫秒（本机）；大厅战斗镜头绘制调用 233–254、图元约 1.4 万（占位模型改用低分段基本体后，原为 25.3 万）。新增 `tests/perf_stats.tscn`（xvfb 原生渲染统计）与 `tools/perf_web.js`（网页 `?perf=1`）。
  - 修复：冲锋与召唤的「当前蓄力招式」标记误放进每帧递减的冷却表，导致这两种招式永远不会触发；远处敌人在两次思考之间的移动被清零。
  - 验证：自动化测试 112 项全部通过（新增怪物 26 项、性能 2 项），连续 2 次稳定；网页导出 1280 / 768 / 360 冒烟通过、零报错。真实设备帧率未测（本环境只有软件渲染）。

- 2026-09-26，**《余烬陷落》大作版步骤 1.4：战斗手感（灰盒）**。**未部署**。
  - 烬卫基础攻击「断誓斩」（点敌人自动靠近，120° 扇形，按住连打）与技能「焚地践踏」（消耗 30 誓火：范围伤害、眩晕 1.2 秒、留下 3 秒燃烧地面、冷却 4 秒）；职业资源「誓火」命中获得、脱战衰减。
  - 命中反馈：局部命中停顿（普通 40 毫秒 / 暴击 80 毫秒，只冻结命中双方）、受击闪白 0.1 秒、击退约 0.4 米、伤害数字（暴击金色放大，可关闭）、镜头震动（可关闭）。
  - 伤害按 GDD 公式计算（武器 × 系数 × 主属性 × 暴击，护甲 / 抗性减伤与上限），全部系数在 `data/balance.json`。
  - 占位敌人「训练木桩」；手机端新增「攻击」「践踏」按钮；左上角占位的誓火条。
  - 修复：`tools/run_tests.sh` 的语法检查在 pipefail 下判断反了，语法错误会被误判为通过（已用故意写错的脚本验证修复）。
  - 验证：自动化测试 84 项全部通过（新增公式 10 项、战斗 30 项），连续 2 次稳定；网页导出 1280 / 768 / 360 冒烟通过，含真实点击 / 触屏打木桩命中与点地面移动，零报错。未在真实手机上测试手感。

- 2026-09-26，**《余烬陷落》大作版步骤 1.3：点击移动、虚拟摇杆与导航网格**。**未部署**。
  - 玩家：左键点地面寻路移动、按住持续移动；手机左下浮动摇杆，也可以点地面；可选 WASD。摇杆 / 键盘按屏幕方向移动，贴墙滑动不穿墙。
  - 导航网格运行时烘焙；**实测整层地下城（V0.1 同规模）在网页上烘焙 39–42 毫秒**，TECH.md 的相应技术风险解除。
  - 修复：导航参数对齐体素网格（消除烘焙警告）；到达判定改为水平距离（`is_navigation_finished()` 实测不可靠）；触屏模拟鼠标事件不再误触发移动。
  - 验证：自动化测试 45 项全部通过（新增移动 16 项），连续 3 次稳定；网页导出 1280 / 768 / 360 冒烟通过，含真实鼠标点击与触屏点击后到达目标，零报错、无横向溢出。未在真实手机上测试。

- 2026-09-26，**《余烬陷落》大作版步骤 1.2：斜俯视相机**。**未部署**。
  - `games/emberfall3d/godot/camera/iso_camera.gd`：固定俯角 55°、平滑跟随、滚轮 / 捏合缩放（11–19 米）、横竖屏自适应视角、挡住主角的墙体与柱子自动半透明、可关闭的屏幕震动。
  - `core/ui_scale.gd`：按窗口大小缩放界面，修复 1.1 发现的手机竖屏文字过小（360×740 下缩放 0.75，原约 0.28）。
  - 灰盒场景：墙体加碰撞（世界层 + 遮挡层），墙高 3.2 米；主角沿固定路线演示走动（点击移动在 1.3）。
  - 验证：自动化测试 29 项全部通过（新增相机 19 项：跟随、固定偏航、遮挡半透明与恢复、缩放范围、竖屏视野宽度、界面缩放、震动衰减与关闭）；网页导出在 1280 / 768 / 360 冒烟通过、零报错。未在真实手机上测试。

- 2026-09-26，**《余烬陷落》大作版步骤 1.1：Godot 工程与网页导出管线（灰盒）**。**未部署**，网站上没有入口，导出产物 `play/` 不入库。
  - 新建 `games/emberfall3d/godot/`（Godot 4.7.2、兼容渲染器）：灰盒场景（占位几何体，画面明确标注）、斜俯视相机、火把点光源、中文字体（复用仓库内 Noto Sans SC 子集，OFL，已记入 `assets/SOURCES.md`）、章节包加载器 `core/pack_loader.gd`。
  - `games/emberfall3d/tools/`：`run_tests.sh`、`build_web.sh`、`stamp_web_build.py` 改自 working-life；新增 `fetch_godot.py`（按字节范围只下载网页导出模板，约 10 MB）与 `smoke_web.js`（三宽度网页冒烟）。
  - 实测：章节资源包在网页上下载并挂载成功（0.4–1.7 秒，6 KB 测试包）；定下「章节包只放资源、脚本留在主包」的约定。
  - 验证：语法检查通过；自动化测试 10 项全部通过；网页导出（约 39 MB）在无头 Chromium（SwiftShader 软件渲染）1280 / 768 / 360 下启动成功、章节包加载成功、控制台零报错、无横向溢出。未在真实手机和 GPU 上测帧率。构建：Godot 网页导出。

### 文档

- 2026-09-26，**《余烬陷落》大作版步骤 0.5：技术方案**：新增 `games/emberfall3d/design/TECH.md`（引擎与导出、工程结构、各系统实现、画质分档与预算、分包加载、测试、素材导入规范、技术风险）。阶段 0 立项文档全部完成。只有文档。**未部署**。
- 2026-09-25，**《余烬陷落》大作版步骤 0.4：美术方向**：新增 `games/emberfall3d/design/ART.md` 与色板图 `design/art/palette.png`（风格规则、色板、角色 / 敌人 / 界面 / 特效方向、兼容渲染器光照方案、素材来源与 AI 生成规范、性能预算、垂直切片选区建议）。路线图补充 V0.1 界面改动待办。只有文档。**未部署**。
- 2026-09-25，**《余烬陷落》大作版步骤 0.3：游戏设计文档**：新增 `games/emberfall3d/design/GDD.md`（核心循环、操作、公式、三职业共 36 个技能、心火觉醒、装备与词缀、敌人、难度、信任度、无尽深渊、经济、存档、无障碍）。路线图补充 V0.1 技能改名待办。只有文档。**未部署**。
- 2026-09-25，**《余烬陷落》大作版步骤 0.2：主线大纲**：新增 `games/emberfall3d/design/STORY.md`（序章 + 6 章、三结局、主要人物、首领总表、结构原创性自查）；`WORLD.md` 主反派改名阿尔德温并记录已确认的决定。只有文档。**未部署**。
- 2026-09-25，**《余烬陷落》大作版步骤 0.1：世界观圣经**：新增 `games/emberfall3d/design/WORLD.md`（宇宙观、力量规则、年表、8 个区域、势力、隐藏真相、职业来历、敌人谱系、专有名词原创性自查），与已上线 V0.1 的序章设定一致。路线图记录所有者决定 D1 / D2 / D3 / D5。只有文档。**未部署**。
- 2026-09-25，**《余烬陷落》大作版路线图立项**：新增 `docs/EMBERFALL_ROADMAP.md`（目标与现实差距、原创红线、待所有者决定的 D1–D6、阶段 0–8 与逐步拆分）和 `.claude/skills/emberfall/SKILL.md`（`/emberfall` 接手流程）。只有文档，没有代码改动。**未部署**。

### 新增

- 2026-09-25，**原创暗黑风动作角色扮演网页游戏《余烬陷落》EMBERFALL V0.1**（`/games/emberfall/`）。**已部署**（所有者同意合并上线）。
  - 2.5D 斜视角、点击移动与攻击、光照半径与视野遮挡、随机生成的地牢（房间 + 走廊、火把、宝箱、木桶、神殿）、自动地图。
  - 第一幕完整剧情：烬原镇（伊莲、格伦、玛拉三名 NPC，商店、治疗、传送石）→ 6 层地下 → 第 3 层首领「腐肉监工 莫格」、第 6 层首领「堕落院长 摩登」（两阶段）→ 结局后开放无尽深渊（每 5 层一个首领）。3 条任务线。
  - 8 种普通怪 + 5 种精英特性；四个技能（火球术、旋风斩、冰霜新星、暗影闪现）；普通 / 魔法 / 稀有 / 传奇四档装备、16 种随机词缀、11 件传奇；升级加点、药水、回城卷轴传送门、死亡复活。
  - 纯 Canvas 2D + 原生 JavaScript，画面与音效全部由代码生成，无外部素材、无新依赖；存档保存在浏览器本地（localStorage，读写失败时游戏照常进行）。人物、地名、剧情均为原创，页面注明与暴雪及《暗黑破坏神》系列无关联。
  - 游戏中心新增卡片；`/games/diablo/` 官方入口页新增一个「试玩原创暗黑风网页游戏」链接（原有内容与官方链接不变）；`sitemap.xml`、`README.md` 增加条目。
  - 验证：`node --check`；Playwright 自动化冒烟测试 20 项全部通过（新游戏、背包 / 角色面板、第 1 层战斗、技能、第 3 层与第 6 层首领及任务推进、结局、第 1–25 层生成、2000 件随机物品、死亡与复活、存档与读档；1280 / 768 / 360px 无横向溢出、手机触屏点地移动与技能按钮），控制台无报错。构建：不适用（纯静态）。

### 修复

- 2026-09-25，**终端基本面缺失、目录留白与数据健康状态**。**未部署**，修复分支与 PR #242 待所有者验收。
  - 用已修正同期权益口径的 SEC 管道重新生成 `fundamentals.json`（Actions 36034381505），恢复 SCRN / RV / FA 的数据依赖：450 家记录，393 家至少一项比率可用，其余 57 家保留缺失原因；未恢复旧版跨期 ROE 数据。
  - ROE 校验改为精确核对同期公式，修复两期权益接近时的误报，并加入回归用例。基本面文件缺失现在会阻断发布，构建后还核对公开产物包含原文件。
  - 功能目录与数据来源铺满整行；三列、五列布局中的尾部跨品类面板铺满，修复整列留白。目录统计改为「功能入口」，单独显示三项基本面功能的实际覆盖；清除「所有财务报表字段都不可用」的过时说明。
  - 来源表不再把缺失状态当作正常；匹配时间戳的健康报告补充状态，区分空数据、过期、模拟、读取失败及未核验，显示更新时间、覆盖数与可展开异常明细。刷新相关共享资源的缓存指纹。
  - 验证：终端契约 678 项、基本面契约 84 项、健康回归 28 项通过；302 处资源版本引用通过；受保护公开构建及 PRO 数据隔离检查通过。浏览器禁止访问本地预览，360 / 768 / 1280px 实机布局验收尚未完成；没有把静态检查当作浏览器通过。

  - 全量旧终端质量任务仍有既有失败：新闻市场分类、新闻健康夹具、新闻工作流 Secret 规则，以及 legacy.html 的 360px supportingHealthResources / focusOrder 检查；本次未改这些模块或放宽其校验。基本面工作流治理专项通过。

### 修改

- 2026-09-25，**两款游戏的显示名称改为英文名**。`/games/working-life/` 的「打工」改为 HUSTLE CITY，`/games/construction-worker/` 的「工地搬砖」改为 BRICK BY BRICK，
  与游戏中心卡片一致：介绍页大标题、游戏内主菜单、加载画面、制作人员页都已改；副标题只保留版本号。两款游戏重新导出网页版（wl-dd6f1cc9、cw-9476002c）。
  页面标题、分享信息、网址与存档不变。验证：介绍页 360 / 768 / 1280px 截图无横向溢出；HUSTLE CITY 自动化测试 458 项、BRICK BY BRICK 74 项全部通过；
  两款游戏电脑与手机竖屏浏览器冒烟测试无报错。**已部署**（所有者同意合并上线）。
- 2026-09-25，**《打工》HUSTLE CITY 1.12.1：剧情与玩法排查修复**。修复工地按时到了按 E 却变成和工头老马聊天、开始不了上班而记旷工
  （同时排查全城 51 个交互点与 NPC 站位，修正健身房、合租房前台、旧街区小吃摊的同类遮挡）；开场行李箱可以按 F 放下 / 拿起、拖着也能跑；
  入职当天不再显示或记录旷工；睡觉菜单新增「睡到上班前 1 小时」；生病耽误上班自动按病假处理；两个包裹任务同时进行不再卡住；
  任务物品被用掉时提示再买；字体缺字的全角空格改为普通空格。网址与旧存档不变。
  验证：自动化测试 458 项全部通过（新增剧情排查测试 31 项）、网页版浏览器冒烟测试（电脑 + 手机竖屏）。**已部署**（所有者同意合并上线）。
- 2026-09-25，**《打工》HUSTLE CITY 1.12.0：零工与三条剧情线**（玩法内容 5d）。手机新增「零工」APP：外卖骑手（限时取餐送达、按时评分）、
  网约车司机（开自己的车接送乘客）、主播（在家开播涨粉、带货），有评分与等级，上班之外也能接；新增大刘「骑手江湖」、陈默「新澜出行」、
  苏晴 / 陈叔「直播间」三条剧情任务线（9 个任务）。仍由代码生成，无外部素材、无新依赖；网址与旧存档不变。
  验证：自动化测试 427 项全部通过（新增零工测试 23 项）、网页版浏览器冒烟测试（电脑 + 手机竖屏）。**已部署**（所有者同意合并上线）。
- 2026-09-25，**《打工》HUSTLE CITY 1.11.0：约会与恋爱**（玩法内容 5c）。新增 NPC 苏晴、陈默；小美、许医生、苏晴、陈默可以约会：七种约会地点
  （含在自己家里）、两人一起到场、三轮聊天影响好感；好感够了可以表白成为恋人，恋爱中每天加心情，冷落会分手；可以求婚结婚。手机新增「约会」APP。
  仍由代码生成，无外部素材、无新依赖；网址与旧存档不变。
  验证：自动化测试 404 项全部通过（新增约会测试 26 项）、网页版浏览器冒烟测试（电脑 + 手机竖屏）。**已部署**（所有者同意合并上线）。
- 2026-09-25，**《打工》HUSTLE CITY 1.10.0：买房与装修**（玩法内容 5b）。手机新增「房产」APP：三档房子可全款或贷款购买（首付三成、120 期等额本息），
  自住免房租、可出租收租、房价按月波动、提前还款、卖房、断供 30 天银行收房，房产净值计入净资产；自己的房子九个位置可装修（每位三档），
  家具出现在房间里，加成心情、睡眠、体面度，沙发、电视、书架、跑步机可以使用。仍由代码生成，无外部素材、无新依赖；网址与旧存档不变。
  验证：自动化测试 376 项全部通过（新增房产测试 32 项）、网页版浏览器冒烟测试（电脑 + 手机竖屏）。**已部署**（所有者同意合并上线）。
- 2026-09-25，**《打工》HUSTLE CITY 1.9.0：买车、自己开车**（玩法内容 5a）。手机新增「汽车」APP，四款私家车全款购买、送到附近路边；
  可以自己开车穿城（键盘 W/S/A/D + 空格手刹，手机摇杆 +「手刹」「下车」按钮），车轮转向、刹车灯、夜间大灯、发动机声，
  会被楼和路边停车挡住，车流让行、行人让开；油费按里程、每月保险停车保养、代驾送车、转卖，车的体面度计入面试，转卖价计入净资产；
  存档保存车辆与位置。仍由代码生成，无外部素材、无新依赖；网址与旧存档不变。
  验证：自动化测试 344 项全部通过（新增开车测试 28 项）、网页版浏览器冒烟测试（电脑 + 手机竖屏）。**已部署**（所有者同意合并上线）。
- 2026-09-24，**《打工》HUSTLE CITY 1.8.0：人物升级**。玩家、NPC、路人从几何体拼接的人偶改为 17 根骨头的蒙皮人体
  （真人比例，膝、肘可弯，重做头部与五官、衣服细节），动作改为程序化步态（屈膝摆腿、脚跟着地到脚尖蹬地、骨盆起伏与扭转、
  对侧摆臂、奔跑前倾、转弯内倾、待机呼吸与换脚）。每人绘制调用从约 10 次降到 1 次。仍由代码生成，无外部素材、无新依赖；
  网址与存档不变。验证：自动化测试 316 项全部通过（新增人物测试 13 项）、网页版浏览器冒烟测试（电脑 + 手机竖屏）。**已部署**（所有者同意合并上线）。
- 2026-09-24，**游戏中心卡片标题只显示英文名**：按所有者要求，「打工 HUSTLE CITY · 原创 3D 游戏」改为「HUSTLE CITY · 原创 3D 游戏」，「工地搬砖 BRICK BY BRICK · 原创 3D 游戏」改为「BRICK BY BRICK · 原创 3D 游戏」。只改 `games/hub/index.html` 两处标题，其它页面和游戏内不动。**已部署**（所有者要求修改线上页面）。
- 2026-09-24，**两款原创游戏定英文名：《打工》HUSTLE CITY、《工地搬砖》BRICK BY BRICK**。**已部署**（所有者确定名字并同意上线）。
  - 改名范围：游戏中心卡片、两款游戏的介绍页（标题、描述、分享信息、页脚）、游戏页标题与加载画面、游戏内标题画面 / 主菜单与制作人员名单、Godot 工程名与桌面版显示名、根 `README.md` 与各自文档。
  - 不变：网址 `/games/working-life/`、`/games/construction-worker/`，存档里的游戏标识（旧存档照常读取），导出文件名与包标识。
  - 《工地搬砖》的「开始游戏」链接也改为带构建号（`play/?v=<构建号>`，`tools/stamp_web_build.py` 自动更新），避免浏览器缓存旧版。
  - **验证**：《打工》303 / 303、《工地搬砖》74 / 74 自动化测试通过；两款游戏网页版在无头 Chromium 中加载 0 错误。

- 2026-09-24，**《打工》WORKING LIFE 1.7.0：网页「超高」画质（方案 A）**。**已部署**（所有者要求「做方案 A，做完合并上线」）。
  - **背景**：Godot 4.7 网页导出只支持 WebGL 2，电脑版渲染器的体积雾、全局光照等用不了；改用自定义着色器在网页里模拟。
  - **画面**：新增「超高」画质档（电脑浏览器默认）——屏幕空间环境光遮蔽、迎着夕阳的光柱、雨天路面屏幕空间反射、夜间路灯光锥、地面反弹补光、4096 四级柔和阴影；网页版持续低于 28 帧自动降到「高」。手机默认画质不变。
  - **验证**：303 / 303 通过；桌面与手机竖屏浏览器加载 0 错误；「超高」绘制调用 462～731。详见 `games/working-life/TEST_REPORT.md`「1.7.0」。

- 2026-09-24，**《打工》WORKING LIFE 1.6.0：主角新形象**。**已部署**（所有者同意合并上线）。
  - 按所有者照片的整体造型重做主角：黑色平檐棒球帽（红色通用徽标，不使用真实品牌）、花白头发、黑色夹克 + 连帽衫、耳钉、黑裤与白底运动鞋（按所有者要求去掉胡子与项链）。低多边形风格，不做照片级面部相似；照片本身没有进入仓库。
  - **验证**：303 / 303 通过；桌面浏览器完整流程 0 错误。详见 `games/working-life/TEST_REPORT.md`「1.6.0」。

- 2026-09-24，**《打工》WORKING LIFE 1.5.1：手机实测问题修复**。**已部署**（所有者同意「合并上线」）。
  - **修复**：触屏竖屏时右上按钮压住任务面板、摇杆压住属性条（改为按屏幕方向重新排版）；逆光时树叶发白（叶片材质去掉反光、加背光）。
  - **验证**：303 / 303 通过；触屏竖屏 / 横屏截图检查不重叠；手机竖屏浏览器加载 0 错误。详见 `games/working-life/TEST_REPORT.md`「1.5.1」。

- 2026-09-24，**《打工》WORKING LIFE 1.5.0：画质工程阶段 2b（真实照片材质）**。**已部署**（所有者要求「2b 想其它办法，做完上线」）。
  - **做法**：开发环境的网络策略拦截了 Poly Haven / ambientCG 等素材站，所有者不在电脑旁无法放行；改从 GitHub 上转载这些素材的开源仓库（playcanvas/engine 示例资源中的 Poly Haven、ambientCG CC0 原图，Godot 官方示例项目的 MIT 贴图）取得照片，用 `games/working-life/tools/bake_photo_textures.gd`（只用 Godot 自带 Image 类，不新增依赖）加工成 11 张贴图。来源与许可逐条记录在 `games/working-life/godot/assets/textures/photo/SOURCES.md`，游戏内制作人员名单也写明来源与 MIT 声明。
  - **画面**：沥青路面、人行道混凝土方砖、混凝土（桥墩、护栏、路缘、台阶、仓库）、店铺底层石材外墙（带法线）、屋顶、草坪、城外泥土换成照片材质；办公楼与住宅外墙叠加真实抹灰质感；汽车按轿车侧面轮廓重做；阔叶树改为树枝加叶簇。
  - **验证**：303 / 303 通过；下载 44.2 MB（原 40.6 MB）；典型视角绘制调用 359～533；详见 `games/working-life/TEST_REPORT.md`「1.5.0」。

- 2026-09-24，**《打工》WORKING LIFE 1.4.0：画质工程阶段 3（城市规模与天际线）**。**已部署**（所有者同意「合并上线」，与阶段 1、2a 一起合并到 `main`）。
  - **画面**：城外远景重做——北边商务区高楼群与五处地标（圆柱玻璃冠摩天楼、尖塔超高层、斜切顶深色塔、双子塔、在建高楼与塔吊）；四周约 600 米半径的低层城区（双坡屋顶住宅、商铺、仓库、路网、约 3000 盏路灯、棕榈大道）；两条高架快速路与车流；南边铁路货场；远山改为连绵山脊。下载体积不变（40.6 MB）。
  - **验证**：303 / 303 通过；典型视角绘制调用 334～491；详见 `games/working-life/TEST_REPORT.md`「1.4.0」。

- 2026-09-24，**《打工》WORKING LIFE 1.3.0：画质工程阶段 2a（街道设施与植被）**。**已部署**（随 1.4.0 一起合并上线）。
  - **画面**：华盛顿扇叶棕榈（枯叶裙 + 扇形叶）；每个路口四角的红绿灯与路名牌；城市外缘的电线杆与电线；路边大型广告牌（夜间照亮）；屋顶沥青卷材材质。全部程序生成，下载体积不变（40.6 MB）。
  - **受阻**：阶段 2b（真实照片材质与现成模型）需要从 Poly Haven / ambientCG / Kenney / Quaternius 等站下载，本开发环境的网络策略拦截了这些域名，需在环境设置里放行（清单见 `games/working-life/GRAPHICS_ROADMAP.md`）。
  - **验证**：303 / 303 通过；典型视角绘制调用 328～483；详见 `games/working-life/TEST_REPORT.md`「1.3.0」。

- 2026-09-24，**《打工》WORKING LIFE 1.2.0：画质工程阶段 1（光照与氛围）**。**已部署**（随 1.4.0 一起合并上线）。所有者确定方向：写实、可引入免费开源素材、网页首次加载可接受 120 MB 以上；路线图见 `games/working-life/GRAPHICS_ROADMAP.md`。
  - **画面**：三段渐变天空（黄昏粉紫中空 + 桃橙地平线）；黄昏雾与高度雾、背光压暗，远楼呈蓝紫剪影；整体调色；窗户与路灯黄昏起陆续点亮；路灯重做（钠灯暖黄 / 主干道 LED 冷白，灯罩发光 + 地面光斑 + 相机附近 6 盏真实光源）；贴地环境光遮蔽烘焙进顶点色；去掉路缘与远景楼顶霓虹。不引入新素材，下载体积不变（40.6 MB）。
  - **修复**：远景天际线误被切成几百个网格，城市网格节点 560 → 375，典型视角绘制调用 314～446（1.1.0 为 338～510）。
  - **验证**：见 `games/working-life/TEST_REPORT.md`「1.2.0」一节。构建：Godot Web 导出（`games/working-life/tools/build_web.sh`）。

- 2026-09-24，**《打工》WORKING LIFE 画质升级到 1.1.0**（所有者要求「尽最大努力提升画质到 GTA V 截图水平，完成后合并上线」）。**已部署**（经项目所有者明确同意，合并到 `main` 并随 GitHub Pages 发布）。
  - **画面**：建筑改为程序贴图立面（玻璃幕墙 / 办公石材 / 住宅 / 赛博四种，夜间窗户按贴图一格格亮起），高楼退台与屋顶设备；自定义天空着色器（渐变、日轮、云、星空）；AgX 色调映射 + 太阳散射 / 大气透视雾；两圈远景高楼 + 城郊 + 远山；沥青与地砖贴图、路缘石；棕榈树、圆冠行道树、路边停车；地面车流（右侧通行、跟车、玩家挡路会刹车）；人物改为胶囊形身体与更完整的五官。
  - **性能**：人物零件按关节合并网格（每人绘制调用约 27 → 10），典型视角绘制调用 338～510（1.0.0 为 326～474）。
  - **介绍页**：新增「黄昏航拍」「夜景」两张实机截图，其余截图按新画面重拍；`games/working-life/` 的 `CHANGELOG.md`、`ARCHITECTURE.md`、`README.md`、`TEST_REPORT.md`、`version.txt` 同步更新。
  - **验证**：见 `games/working-life/TEST_REPORT.md`「1.1.0」一节。构建：Godot Web 导出（`games/working-life/tools/build_web.sh`）。
  - **缓存问题修复（所有者实测仍看到旧画面）**：部署本身已完成（`main` 与 Pages 产物都是新构建 `wl-0b5ea7e4`），原因是 `play/` 地址不变，浏览器 / CDN 会把旧的 `index.html` 缓存约 10 分钟，旧页面继续加载旧游戏包。介绍页的「开始游戏」链接改为 `play/?v=<构建号>`，`tools/stamp_web_build.py` 每次构建自动更新该构建号。
  - **已知限制**：浏览器 WebGL 2 兼容渲染器没有屏幕空间反射、环境光遮蔽、体积雾和全局光照，画面全部程序生成、无手工美术资产——整体观感向参考截图靠拢，但**达不到 GTA V 的 3A 画质**；真实手机 GPU 帧率未实测。

### 新增

- 2026-09-24，**游戏中心新增原创 3D 游戏《打工》WORKING LIFE 1.0（Godot 4 网页版，赛博朋克都市人生模拟）**。**已部署**（经项目所有者明确同意「合并 上线」，合并到 `main` 并随 GitHub Pages 发布）。
  - **入口**：`/games/working-life/`（介绍页）→ `/games/working-life/play/`（游戏本体）；游戏中心 `/games/hub/` 第一张卡片；`sitemap.xml`、根 `README.md` 目录树各加一行。
  - **玩法**：带着 ¥2000 走出火车站 → 7 章主线（活下来 → 第一份工作 → 真正的职业 → 选择方向 → 职业发展 → 财富积累 → 人生选择）→ 五种结局（普通人生 / 职业经理人 / 技术专家 / 创业成功 / 财务自由）→ 无限人生。8 条职业各有小游戏，6 项技能，17 位有日程的 NPC，52 个任务，36 种随机事件，5 级住房，银行、投资（游戏内虚构资产，非真实行情）、创业，公交 / 地铁 / 出租车，手机 13 个 APP，3 个存档位。
  - **工程**：`games/working-life/godot/`，14 个指定管理器 + 设置 / 天气 / 交通 / 数据自动加载，内容全部在 `data/*.json`；城市、建筑、人物全部程序化生成，音乐与音效由 `tools/gen_audio.py` 合成，中文字体为思源黑体子集（OFL）。文档：`README.md`、`ARCHITECTURE.md`、`GAME_DESIGN.md`、`TEST_REPORT.md`、`CHANGELOG.md`、`version.txt`。
  - **网页导出**：无线程 Web 模板；文件名加内容哈希 `wl-<哈希>.*`；引擎 wasm 与《工地搬砖》逐字节相同，仓库只存一份。
  - **站点改动**：`games/hub/index.html` 加卡片与 `.cv-wl` 封面样式；`scripts/theme/light_overrides.py` 把 Godot 源码目录加入跳过列表、介绍页与 `play/` 加入锁深色名单。
  - **验证**：`tools/run_tests.sh` 语法检查 + **303 项自动化测试全部通过**（含从主菜单到结局再到无限模式的完整流程、存读档、各系统单测）；Xvfb 实跑截图无脚本错误；无头 Chromium 实际加载并操作网页版，控制台 0 错误、0 失败请求；介绍页 360 / 768 / 1280 无横向溢出；`validate_asset_versions.py` 通过；`build_public_site.py` 产物包含新页面（该脚本在未改动的 HEAD 上同样因缺少 CI 产物 `.pro-build/rich-preview` 以退出码 1 结束，与本次无关）。macOS Universal `.app` 导出成功（未入库、未在 Mac 真机运行）。构建：Godot Web 导出（`games/working-life/tools/build_web.sh`）。
  - **已知限制**：低多边形程序化画面、无骨骼动画；未在真实 GPU / 手机 / Mac 上测帧率；首次加载约 42 MB；只有中文界面。

- 2026-09-23，**游戏中心新增原创 3D 游戏《工地搬砖》ConstructionWorker V0.1（Godot 4 网页版）**。**已部署**（经项目所有者明确同意「合并。上线」，合并到 `main` 并随 GitHub Pages 发布）。
  - **入口**：`/games/construction-worker/`（介绍页）→ `/games/construction-worker/play/`（游戏本体）；游戏中心 `/games/hub/` 第一张卡片；`sitemap.xml` 新增一条。
  - **玩法闭环**：标题画面 → 开场字幕 → 工地门口「你刚来到这座城市，身上只剩下 300 元。」→ 找工头老王（「一天 280，管一顿饭，干不干？」）→ 接搬砖任务 → 在砖堆按 F 拿砖、送进黄框卸货区才计进度 → 搬够 20 块 ¥280 到账 → 食堂用饭票换盒饭 → 回宿舍睡觉 → 第二天。另有搬水泥、搬钢筋两个任务；体力 / 饥饿 / 水分、搬运熟练度（一次 1→2→4→6 块）、昼夜、食堂 / 小卖部 / 凉茶桶、JSON 存档（浏览器 IndexedDB）、Tab 任务面板、M 工地图、手机触屏操作。
  - **工程**：Godot 4.7 + GDScript，源码在 `games/construction-worker/godot/`，按 Player / NPC / Interaction / Inventory / TaskSystem / EconomySystem / TimeSystem / SaveSystem / UI 分模块；任务系统是通用的（任务 = 数据 + 目标事件）。地图全部用几何体灰盒生成，无外部美术素材；中文字体为思源黑体子集（OFL，1.4 MB），音效由脚本合成。
  - **网页导出**：用 Godot 的无线程 Web 模板，GitHub Pages 不需要跨源隔离响应头。引擎 wasm 39.5 MB + 游戏包 1.3 MB（gzip 后约 11 MB）；`tools/stamp_web_build.py` 把文件名改成内容哈希 `cw-<哈希>.*`，与站点「资源版本号必须与内容一致」规则一致。
  - **站点改动**：`games/hub/index.html` 加卡片与 `.cv-cw` 封面样式、描述里加上游戏名；`sitemap.xml`、根 `README.md` 目录树各加一行；`scripts/theme/light_overrides.py` 把 Godot 源码目录加入跳过列表、把介绍页与 `play/` 加入锁深色名单——否则下次运行会往 Godot 的 HTML 导出模板里注入浅色主题 CSS。
  - **验证**：`godot --headless res://tests/test_game_loop.tscn` 自动化验收 **74 项全部通过**（从新游戏一路走到第二天、存读档、熬夜累倒）；网页版在无头 Chromium（SwiftShader 软件 WebGL 2）里实际加载并操作：电脑键鼠（1280×720）与手机横屏触屏（844×390，摇杆移动、拖动转视角）均可玩，控制台无报错；介绍页 360 / 768 / 1280 三档宽度无横向溢出、无失败请求；`validate_asset_versions.py` 通过（299 处引用）；`build_public_site.py` 确认新文件进入发布产物、`.md/.py/.sh` 被排除。构建：Godot Web 导出（见 `games/construction-worker/tools/build_web.sh`）。
  - **已知限制**：灰盒画面、无骨骼动画；砌墙等施工玩法、天气与随机事件、班组 / 包工头阶段未做（见 `games/construction-worker/README.md`「尚未完成的功能」）；只有中文界面，未接入站点 i18n；在真实手机 GPU 上的帧率未实测（本环境只有软件渲染）。首次加载体积较大（约 40 MB，压缩传输约 11 MB）。

- 2026-09-23，**收益率曲线三视图恢复可用；并把全站 40 处「改了文件没更新版本号」一次校正**。**已部署。**
  - **问题一（所有者实测）：曲线面板的「随时间 / 期限价差历史」点了没反应。** 是我上一轮留下的：当时只公开当期期限结构、不公开历史，这两个视图没有数据可画，代码把按钮置成 `disabled`——但 `.t-subtabs button` **根本没有 `[disabled]` 样式**，按钮看上去和能点的一模一样。留一个看得见、点不动、也不说为什么的按钮，比没有这个功能更糟。
  - **改法：整份公开 `curve.json` 与 `curve-monthly.json`，三个视图全部恢复。** 理由有三条：① 这两个视图要逐日历史才画得出，只给当期读数等于永远点不动；② 10 年期那条日线**本来就已经随 `series.json` 公开了**，把其余 10 个期限的同一段窗口留在墙内保护不了什么；③ PRO 的价值在宏观风险模型本身（regime / signals / 危机复盘 / `history.json` 的 1038 个周频观测），不在美国财政部 H.15 这份公开收益率。**本条取代上一条里「逐日历史仍只在受保护文件里」的说法。**
  - **实测三视图**：当前形态照常；「随时间」画出 5 条不同日期的曲线形态（线尾直接标日期，不靠颜色区分）；「期限价差历史」画出两条利差的 260 天序列并给出「10Y-2Y 倒挂 0/260 天、10Y-3M 倒挂 7/260 天」。11 个期限的详情页也全部恢复：当期读数 + 基点涨跌（−5 bp）+ 八档区间全部可点（1 年档 260 个观测）。
  - **禁用态样式仍然补上**：`.t-subtabs button[disabled]` 现在半透明 + 删除线 + `cursor: not-allowed`。这次已经没有禁用项了，留着是安全网——下次真有哪个视图没数据，读者一眼能看出是不可用，而不是页面坏了。
  - **问题二：全站 40 处静态资源版本号与文件内容对不上。** 仓库里本来就有 `scripts/validate_asset_versions.py` 守这条线（它是 2026-09-03 一次真实事故之后写的：浏览器缓存了旧 `company.js` + 新 `nodes.json`，结果对苹果的公司页说「本页已收录 20245 条关系」，真实是 0）。这次跑出来 **40 处失配**：36 处来自 9-18 的 i18n 上线，**4 处是我自己上一轮**——改了 `assets/terminal/core.js` 却没重新打戳，等于回访用户仍在跑旧代码配新数据。已用它自带的 `--stamp` 一次校正 45 处引用，复查「全部带版本号；哈希版本号与文件内容一致」。
  - **关于所有者截图里「数据来源表 AS OF 整列空白」**：我在本地把公开产物按 1280 / 1100 / 960 三档宽度逐格量过，`AS OF` 单元格都有日期、宽度 180–232px、没有裁切；也就是说**新构建产物本身是对的**。最可能的原因正是上面那条——回访浏览器拿着旧的 i18n / `core.js` 配今天的新数据。版本号校正后每个访客都会强制取新文件。**这一条我没能直接在线上复核**：本会话的容器网络策略拒绝 `ooglex.com`，我只能验证部署所发布的那份构建产物，不能打开线上域名。
  - **两条既有红灯，与本轮无关、本轮也没动**：① `validate_market_workflow_governance.py --dataset all` 在 `origin/main` 上失败——`whats-latest` 治理任务现在读取了 Secret，而治理契约禁止市场数据任务读 Secret；② `validate_finance_terminal.py` 在 `origin/main` 上失败——「财经新闻必须且只能包含一个市场板块」。两条都在我改动之前就红着（逐条用 `git stash` 在原始 `origin/main` 上复现过），且 `Finance Terminal Quality` 自 8-29 起再没跑过，所以一直没被发现。
  - **验证**：公开站点构建通过；`validate_pro_public_cutover.py` 通过（契约同步反转——从「曲线不得带历史」改成「曲线必须与源文件逐条等长」，公开页与 PRO 页不允许是两条不同的曲线）；`validate_asset_versions.py` 由红转绿；行情板契约、加载器契约通过；无头浏览器逐页复测（三视图逐个点开、10 年期详情页八档、终端首页与 `/apps/markets/` 零网络失败）。构建：不适用（纯静态）。

- 2026-09-23，**公开宏观参考序列，补回公开终端的两条 Z-Score**。**已部署。**
  - 接上一条：曲线修好后，公开页仍有一个 `apps/macro-radar/series.json` 的 404。这份文件是 10 年期美债（DGS10）、美联储广义美元指数（DTWEXBGS）、WTI 现货（RWTC）三条 FRED 公开序列的**滚动一年**窗口，各 260 个交易日，10.9KB；公开终端的宏观面板拿它算两条 Z-Score。
  - **为什么没做成「裁一段的预览」**：`zscore(values, win)` 的窗口是 `min(504, 序列长度)`，这三条只有 260 个点，**窗口就是整段序列**。按 10% 裁一份会把 Z 值改成另一个数——公开页与 PRO 页看同一个指标却得出不同读数，那是造数不是预览。所以只有两个诚实选项：整份公开，或者公开页干脆不给这两行。**所有者选了公开。**
  - 深度研究用的长历史不受影响：`history.json`（1038 个周频观测、十段历史情景）仍然只给 10% 预览，完整版走 PRO。
  - **契约**：新增 `check_public_reference_series()`——公开产物里这份文件必须存在、三条序列一条不少、**逐条与源文件等长**（少一个点就判失败），并保留 source 与 updatedAt。
  - **实测**：公开构建后终端首页两条 Z-Score 行回来了（`US10Y 4.9600 Z +2.50 STRESS`、`DXY-FED 119.51 Z −0.14 NORMAL`）；WTI 那条仍不显示——它只有 8 个观测，低于 30 个点的下限，本来就不该给 Z 值，页面照旧不画。终端首页与 `/apps/markets/` 现在**零网络失败**。

- 2026-09-23，**修复线上金融终端「美债曲线 FAIL」：PRO 切分把公开页还在读的曲线数据一并删掉了**。**尚未部署。**
  - **现象**（所有者截图报出）：公开金融终端的 US RATES 面板整块空、红字「曲线数据读取失败」，脚注写着 `HTTP 404 macro-radar/curve.json`；收益率曲线面板三个标签页都没内容；数据来源表里「美债曲线」一行是 **FAIL** 且来源名为空。
  - **根因**：9-17 起公开站点改由 `scripts/build_public_site.py --pro-cutover` 生成 FREE/PRO 切分产物。`apps/macro-radar/` 有 5 个文件列进 `PRO_PRIVATE_PATHS`，其中 `data.json` / `history.json` 有 10% 预览替身，而 **`curve.json` / `curve-monthly.json` / `series.json` 没有任何替身，直接从公开产物里删掉**，浏览器只能拿到 404。`validate_pro_public_cutover.py` 的 `FULL_ONLY_FORBIDDEN` 还明令这三个文件不得出现在公开站点——切分是有意的，漏掉的是「公开金融终端一直在读它们」这件事。
  - **影响面（本地把公开产物构建出来、用无头浏览器逐页实测）**：① 终端首页 US RATES；② 终端首页收益率曲线；③ 数据来源表该行 FAIL；④ `/apps/markets/` 顶部黄字「部分来源不可用：美债收益率曲线：HTTP 404」，债券品类少掉 11 个期限（46 而不是 57）；⑤ 11 个期限的详情页整页报「暂时读不到这个标的：HTTP 404。」；⑥ `series.json` 的 3 条参考序列静默 404，页面毫无提示。
  - **改法：不再删除，改成给 `curve.json` 一个「当期齐全、历史全无」的公开替身**（与 `data.json`/`history.json` 已有的预览机制同一套，路径不变）。当期 11 个期限与 2 条利差是 FRED / 美国财政部 H.15 的公开读数，照常公开；**11 期限 × 260 天的逐日历史与利差历史仍然只在受保护的完整文件里**，走 PRO 通道。公开替身 2.4KB，原件 28KB。
  - **前端按「没有历史」如实降级，不留空白也不推断**：收益率曲线面板的「随时间 / 期限价差历史」两个标签页明确置灰并写明原因；债券品类 11 行照常显示当期收益率，涨跌与迷你走势如实留空；期限详情页照常给当期读数、来源与口径，八档区间全部置灰，并把措辞与「站内没有」分开——写的是「本页读的这份公开数据只含当期读数，不含历史序列……不是没取到」。详情页也不再发那个注定 404 的月线请求。
  - **修掉所有者 9-21 那版修复里的一个 bug**：那版（01:39 推、01:47 全部回滚）思路正确，但新增代码里写成 `$("[data-cv]").forEach(...)`——`$` 是 `querySelector`（单个元素），`$$` 才是数组，这一句抛 TypeError，**把它之后的整段首页装配打断了**：数据来源表 12 行全部消失，下方汇总与地缘风险也不再渲染。实测复现（回滚前 12 行 → 打上那版补丁后 0 行 → 改成 `$$` 后恢复 12 行）。本轮保留那版的面板高度与置灰逻辑，改掉这个选择器。
  - **顺带修一处「状态 OK 却不显示更新时间」**：数据来源表的「行情（盘中快照）」一行 AS OF 一直是「—」。`intraday.json` 逐标的各有时点，只有 `asOfLatest`/`asOfEarliest` 而没有单一 `asOf`，而 `core.js` 的 `meta()` 只读 `asOf`。现在退到 `asOfLatest` 并压成 `2026-09-21 00:28Z` 的窄格式。
  - **契约同步收紧**：`validate_pro_public_cutover.py` 把 `curve.json` 从「必须不存在」改成 `check_public_curve()`——公开产物里必须有它、必须标 preview、期限一个不少（与源文件逐 id 比对）、**不得带 history / values / dates**、必须保留 source 与 asOf、必须自报 `historyIncluded: false`。两头都守：少了它公开页 404，多带了历史就是把受保护数据发出去。
  - **核实后确认不是缺陷的两项**：「行情（收盘）部分缺失」是 133 个标的里 1 个（`^TASI.SR` 沙特）本轮未取到、沿用上次，标注正确；主权利差数据日停在 2026-08-01 是 OECD 月频序列本身滞后，页面已写明数据日与被摘出的 4 条。
  - **已知遗留**：① `apps/macro-radar/series.json` —— **已按所有者决定在同日一并公开，见下一条**；② `validate_finance_terminal.py` 在 `origin/main` 上**本来就是红的**（「法律页面必须保持移动端可读且不得新增追踪脚本」）：9-18 的 i18n 上线给 `terms.html` / `privacy.html` 加了同源的 `assets/i18n.js` 与 `i18n-wave5.js`，而这条断言禁止法律页出现任何 `<script>`。这不是本轮引入的，`Finance Terminal Quality` 自 8-29 起就没再跑过，因此一直没被发现；是放宽为「禁第三方脚本、允许同源 i18n」还是把脚本从法律页移走，同样等所有者定。
  - **验证**：公开站点构建 + `validate_pro_public_cutover.py` 通过；品类行情板契约、加载器契约、工作流治理（全数据集）全绿；`validate_finance_terminal.py` 只剩上面那条既有的法律页断言；无头浏览器对公开产物逐页复测——终端首页 12 行来源表齐全且「美债曲线 … 2026-09-17 OK」、`/apps/markets/` 债券 57 项（11+35+11）、10 年期详情页正常渲染且**零网络失败**。构建：不适用（纯静态）。

- 2026-09-19，**合并上游 47 个提交后的英文界面修复：把「把当日数值写死成词条」这个系统性隐患改掉，并上线**。**已部署。**
  - **背景：`origin/main` 在本轮工作期间被定时取数任务推进了 47 个提交**，其中既有每日数据刷新，也上线了 **Tech Leaders V4.2**（重写了我翻译过的那个页面）。先把上游合进功能分支（无冲突，55 文件 +21864 −16371），再按合并后的实际渲染重新审计，而不是拿合并前的结论交差。
  - **合并后重测 40 个公开页，7 个页面的残留数变了**：资产市值榜 0→4、富豪榜 0→2、金融终端 15→26、热力图 0→1、行情板 24→25、电影榜 35→38、最新消息 58→53。**逐条查完发现根因只有一个**：早先有一批词条把**当日的数值直接写进了 key**（`其中 2883 人有中文名对照`、`OFR FSI -2.24，处于站内 261 个观测的第 65 百分位`、`来源 … · AS OF 2026-09-17 · …`），数据一刷新整条就失配，页面一夜之间又冒出中文。这不是漏翻，是**保质期只有一天的词条**。
  - **改法：凡是带数值的长句一律换成两端锚定的规则**，数字、日期、代码原样带回，语义词查表，**任何一段查不到就返回 null、整句保留中文**，绝不交出半中半英的句子。这次改掉 16 条：富豪榜方法学、热力图两条方法学长句、主权债基准说明、油价/金股价差/波动率信号/OFR 分位四条口径提示、广度代理、信用比价、收益率曲线，以及 6 条出处行。
  - **出处行改成逐段翻译。** `assets/terminal/core.js` 的 `srcLine()` 现拼出 `来源 X · AS OF 日期 · 频率 · 状态 Y · 附注`，而源名、频率、附注本身还可能再带 ` · `，按固定段数写正则必然漏。改成按 ` · ` 拆段、逐段查表（词表取自 `fmt.statusZh()` 的 7 个状态词、`overview.js` 的 12 条频率标注、`index.html` 的 `srcLine(extra)` 附注），**全部翻得出来才交出整行**。这样上游改日期、换状态、加一条附注都不会让整行变回中文。
  - **宏观风险监测补上新上线的波动率期限结构**：`VIX 9 日`/`VIX 3 月`/`VIX 6 月`/`VIX/VIX3M 期限结构` 与 `倒挂`/`正向`。另修一处**真 bug**：等权/市值加权广度那条规则把句尾的中文（`走扩`/`更集中`）原样拼进了英文句子，现在查不到就整句不翻。
  - **Tech Leaders 又跳了两版。** 收尾期间上游再推 5 个提交，上线 **V4.3 / V5**（X 原版头像核对与自动同步），统计条、两个筛选按钮、版本行与详情卡说明全部换了措辞（`自托管头像`→`X原版头像`、新增 `待核验 N` / `核验中`），旧规则整片失配。新旧写法都留着——上游还在迭代，回滚时不至于又变回中文。另补上 109 位领袖的 19 条备注与 4 条「Intel 官方账号」这类角色分段，全部逐条取自新的 `leaders.json`。
  - **修掉一个真 bug：头像首字母只在首屏生效。** `leaderInitials()` 原本只挂在 `walk()` 末尾，而详情卡换人时 `textContent` 被整体替换，到达观察器的是一个**纯文本节点**，`walk()` 对文本节点会提前 `return`，那次调用根本不会执行——所以点开任何一位领袖，圆圈里都还是中文首字。改为在观察器每批处理完之后再跑一次（它要读同一个 shell 里已经翻好的 `img[alt]`，那条属性也在这一批里）。实测点开黄仁勋：首字 `J`、`alt` 为 `Jensen Huang avatar`、备注全英文；切回中文还原为 `黄仁` 与 `黄仁勋 头像`。
  - **Tech Leaders 的领袖词条全部从 `apps/tech-leaders/leaders.json` 生成**，不手译。头像圆圈里的中文首字改取同一个 `avatar-shell` 里已翻好的 `img[alt]` 首字母；**详情卡用的是 `.profile-avatar-shell`，选择器漏了它**，所以首选那张卡一直停在「马斯」——补上就归零。
  - **富豪榜的「今日领涨」换了取值方式。** 领涨/领跌按当日变动排，榜单行按身价排，**这个人常常根本不在当前这一页**，借页面自身中英对照的老办法必然取不到。改为在 `apps/billionaires/app.js` 里把数据中现成的 `nameEn` 以 `data-en` 带到 DOM 上（中文渲染不读这个属性，行为完全不变），英文层优先读它、取不到再退回原办法、再取不到就保留中文名——**不音译、不臆造**。
  - **顺手补了 `validate_asset_versions.py` 的一个扫描盲区。** 该脚本只扫 `apps/`、`games/` 与站点根目录顶层，**`account/` 与 `privacy/` 两页引用 `/assets/` 下的公共脚本却不在范围内**，它们的 `?v=` 一直停在旧哈希——回头客拿到的是浏览器缓存里的旧脚本配上每次都拉新的数据，正是这道闸门设立时要防的那种事故（见 2026-09-03）。把这两个目录纳入扫描，296 处引用现已全部一致。
  - **实测**：40 个公开页英文审计 **29 个为 0**，其余 11 个剩下的**全部是数据或刻意保留的双语字面**——新闻标题与中文媒体名（最新消息 53、金融终端 12）、资产追踪 271 条标的名与代理方法学备注（数据里没有 `nameEn`）、行情板 25 条标的中文名、电影榜 38 部原名本身是中日韩文的片名、数据枢纽 14 条预览卡引用的人名/公司名/标的名、电台 1 条台名，以及首页 3 条、态势地球 2 条、房值罗盘与知命阁 3 条双语切换按钮字面与中文地址示例。**合并后新增的界面残留已清零。**
  - **闸门**：产业链四道校验全过（解析 414 项、发布契约、浏览器渲染契约、资源版本号 296 处一致）；`validate_terminal.py` 新终端契约 676 条全过；`validate_sp500_heatmap.mjs` 全过；12 个页面 × 三视口 × 中/英 + 往返无损还原冒烟；`git diff --check` 无空白错误；6 个 i18n JS 文件语法全过。`validate_finance_terminal.py` 的法律页断言**在 `origin/main` 上本来就失败**（已用 `origin/main` 的独立工作树复现同一行断言），非本次引入，未夹带修改。
  - **部署**：经项目所有者明确同意（「部署 合并上线」），合并到 `main` 并触发 GitHub Pages 发布。前四批 i18n 工作（2026-09-17 ~ 09-19，此前均标注「未部署」）随本次一并上线。
  - **本次仍未覆盖，明确留作下一个模块**：金融终端的 8 个子页（`compare` 608、`legacy` 286、`security` 222、`trends` 130、`screen` 12、`quote` 3、`privacy` 9、`terms` 9）、金融专栏的 2 个子页（`diagrams` 1830、`layer` 173）、态势地球内嵌应用 `/apps/globe/app/` 362（尚未接 i18n 层）、`/pro/` 14（同上），以及 `home-redesign/`、`terminal-redesign/` 两组内部设计稿。这些**从一开始就不在那 40 个公开页的口径里**，合起来约 3800 条，页面多以方法学长句为主，单独一轮更稳妥。

- 2026-09-19，**英文界面补完（收尾）：全球产业链与金融终端残留清零，四十个公开页里 30 个为 0**。**未部署。**
  - **全球产业链 968→0，金融终端 450→15**（剩的 15 条全是新闻标题与中文媒体名，按既有口径不翻）。加上前三批，四十个公开页的残留分布是：**30 个为 0**，其余 10 个剩下的要么是数据（人名、公司名、标的名、新闻标题），要么是刻意保留的双语按钮字面与中文地址示例。
  - **产业链动之前先按 AGENTS.md 读了板块规则。** 本次只改词典（`assets/i18n.js` 的 `SUPPLY`）与页面一条**只在英文下生效**的 CSS，不碰 `edges/`、不碰取数、不碰图。**四道校验改动前后都跑：** 解析规则断言 414 项全过、发布契约「无证据不上图」全过、浏览器渲染契约三档视口全过、资源版本号从 24 项降到 13 项。
  - **语义红线逐条守住。** 板块第二条规则写着冶炼厂关系「不得写成供应商」。英文一律写 `appears in the filer's supply chain`，全文没有一处把冶炼厂称作 supplier/supplies；`只是共同列入，不表示它们与这家冶炼厂之间有采购关系` 译为 `That is co-listing only: it does not imply a purchasing relationship...`；`「出现在名单里」不等于采购关系` 译为 `Appearing in a list does not mean a purchasing relationship.`。
  - **词条仍是生成的：** 价值链环节、27 条产业链、66 个 SIC 行业大类、板块与公司名共 644 条，全部逐条取自 `apps/supply-chain/*.json` 里成对的 `label`/`labelEn`、`sicMajorLabel`/`sicMajorLabelEn` 等字段。页面上按模板拼的长句（覆盖构成、矿种结构、国别暴露、历年变动）改用两端锚定的规则，数字与日期原样带回，**任何一段翻不出来就整串放弃、保留中文**，绝不交出半中半英的句子。
  - **又踩了一次「词条 key 不能从 EN 态渲染结果里抄」。** 金融终端的 `i18n-wave5.js` 对该页做**子串**替换（`年初至今`→`Year to Date`、`页`→`Page`、`条件选股`→`Equity Screener`），所以 EN 态导出的 `133 个标的的日/周/月/Year to Date收益` 根本不是页面源文案，12 条功能目录词条因此全部匹配不上。改成按 **zh 态**实测导出取 key 后全部命中。这是本次第二次栽在同一个坑上，已在两处注释里写明。
  - **修了一处本次翻译引入的窄屏溢出。** 英文比中文宽，产业链页的「国别暴露」行在 768px 以下会把整行顶出视口（`scrollWidth` 817 vs 768）。先把几条分节导航词条压短（`覆盖缺口`→`Gaps`、`名单变动`→`Changes`、`国别暴露`→`By country`、`受涵盖国家`→`§1502 states`），再加一条**只在 `html[data-lang="en"]` 下生效**的换行规则——中文渲染与页面契约（跑的是中文）完全不受影响。改完实测：1280px 中英均 0；768px 中英 `scrollWidth` 同为 768；360px 英文 360、**比中文的 361 还窄一点**（那 1px 是改动前就有的）。
  - **实测**：12 个页面 × 三视口 × 中/英 + 往返无损还原共 **84 项冒烟，失败 4 项，四项全部在上一提交上一模一样**：产业链 360px **中文**也溢出 1px（改动前既有）、公司榜 360px 中英双向溢出（改动前既有）、金融终端往返差异是页首那个**每秒在走的 UTC 时钟**（差 2 秒，1 行）。另单测两个终端子页 768px 英文溢出，`git stash` 对照确认与上一提交数值完全相同（810 / 779），非本次引入。`validate_terminal.py` 新终端契约 676 条全过；`validate_finance_terminal.py` 的法律页断言在 `main` 上本来就失败，本次未夹带修改。
  - **仍然刻意不翻的，逐项写明**：新闻标题与中文媒体名（最新消息 58、金融终端 15）、资产追踪的标的名与每条标的的代理方法学备注（数据里只有中文、无 `nameEn`，硬造等于编数据）、行情板的标的中文名（同源同口径）、数据枢纽预览卡引用的人名/公司名/标的名、电影榜 36 部原名本身是中日韩文的片名。首页那 3 条、态势地球那 2 条、房值罗盘与知命阁那 3 条是双语切换按钮的字面与「输入框要中文」的示例，属刻意保留。

- 2026-09-18，**英文界面补完（第三批）：7 个数据量最大的页面残留清零，词条一律从各页 `data.json` 的英文字段生成**。**未部署。**
  - **7 个页面**：富豪榜 177→0、全球公司榜 827→0、资产市值榜 649→0、标普500热力图 **1321→0**、超级投资者 **1238→0**、电影榜 504→**35**、资产追踪 275→**271**。四十个公开页里现在有 **28 个残留为 0**。
  - **不手译：所有名字都从数据里的英文字段逐条生成。** 热力图的 495 家成分股用 `apps/companies/sp500.json` 的 `nameEn`/`sectorEn`；资产市值榜 218 个资产用 `nameEn`；公司榜与富豪榜的国名/板块对着各自 `data.json` 的实际取值补齐（脚本断言过「无遗漏」）；超级投资者的 623 条投资人/机构/持仓对照是深挖 `data.json` 里所有 `zh`/`en`、`firmZh`/`firm` 配对生成的。这样词表不会和数据源分叉，也不存在「猜一个英文名」。
  - **热力图的板块名有个数据坑。** `sector` 与 `sectorEn` 在少数行里对不上（上游分类漂移，如个别「科技」行的 `sectorEn` 写着 `Communication Services`）。按行取最后一个值会得到错的映射，改成**多数票**，结果正好是 GICS 十一大板块。
  - **瓦片名被截断时不猜。** 热力图格子放不下会把名字截成「摩根士…」，字面进不了字典。先按前缀在字典里找**唯一**匹配；前缀撞车的（「菲利…」同时命中两家）改为借该瓦片自己的 `aria-label` 定位到具体公司；两条路都不通就留着中文——**宁可留中文，也不把一家公司显示成另一家**。
  - **超级投资者的持仓行本来就中英并排**（`<span class="tk">SPY</span>标普500 ETF（看涨期权） <small class="enm">State Str Spdr…</small>`），英文下去掉中间那个中文文本节点、只留 `.enm` 即可，不必翻译。为此给 `i18n-wave3.js` 补上了它原先没有的 `innerHTML` 记账与 `specialEnglish` 机制（与其他层同构，同样放在逐节点翻译之前）。头像圆圈里的中文首字（「肯」「沃」）改取同卡片已翻好的英文名首字母，取不到就不动。
  - **富豪榜与公司榜的头像/图标 `alt` 存的是中文名**，读屏用户此前一直读到中文。英文名在同一行的 `.en` 里现成有，一并换掉并走 `attrOrig` 记账；同时把 `alt` 加进四个层的 `ATTRS`（此前只管 `placeholder`/`aria-label`/`title`）。资产市值榜 186 条、公司榜 326 条、热力图 601 条 `alt` 因此归零。
  - **又一处「翻两次」的连锁 bug。** `i18n-pages.js` 把「实时数据 · 更新于 12 小时前」只翻前半截、把「12 小时前」原样带回；下一层 `wave3` 再翻这个半成品，并把**半成品**记成它的「原文」。切回中文时 `i18n-pages` 先还原成中文、`wave3` 后还原又改回英文。根治办法是让第一层就把尾巴一起翻完，wave3 那三条针对半成品的规则随之删掉。超级投资者的往返差异 1→0 行。
  - **`i18n-pages.js` 也犯了「specialEnglish 备份的原文已经是英文」那个错**（第二批已在 `i18n.js` 修过）：公司榜的「未上市」徽标就在 `.nm` 里，先翻后备份，切回中文时它停在 `Private`。同样把 `specialEnglish` 提到文本遍历之前，公司榜往返差异 18→0 行。
  - **两处刻意不翻，理由记下来**：① **资产追踪**的标的名在 `data.json` 里**只有中文、没有 `nameEn`**（与行情板同源同口径），硬造英文名等于编数据，因此只翻包住它的固定部分（`· 现价 X`、两段说明），标的名与每条标的的代理方法学备注保持原文；② **电影榜**换的是 TMDB 的原名（`orig`），但有 36 部原名本身是中日韩文（《千与千寻》的原名是「千と千尋の神隠し」），换过去对英文读者没有帮助，那些保留中文片名。**真正的修法是在取数脚本里补一个英文标题字段**，属数据管道的事，不在本次范围。
  - **实测**：12 个页面 × 三视口 × 中/英 + 往返无损还原共 **84 项冒烟，失败 3 项**，**三项在上一提交上一模一样**（公司榜 360px 中英双向都溢出，是页面布局问题；电影榜往返差异是页面自身在重排榜单——实测该差异还从 1118 行降到了 744 行）。`git diff --check` 无空白错误；7 个 JS 文件语法全过；`validate_asset_versions.py` 24 项，与上一提交持平。
  - **仍未覆盖，留作下一个模块**：**全球产业链**（968）与**金融终端**（450）。这两个板块各有自己的治理流程（`docs/SUPPLY_CHAIN_BACKLOG.md` + `.claude/skills/supply-chain/SKILL.md` 的四道校验、金融终端的发布闸门与专属校验器），页面里又以方法学长句为主，混进这种通用清扫容易碰它们的闸门，单独一轮更稳妥。另：最新消息剩的 58 条是新闻标题与媒体名、数据枢纽剩的 14 条是预览卡引用的人名/公司名/标的名、行情板剩的 24 条是标的中文名，都属数据不翻。

- 2026-09-18，**英文界面补完（第二批）：9 个数据页残留清零，另修掉 i18n 层里三个会「永远翻不到」和「切不回去」的真 bug**。**未部署。**
  - **9 个页面的界面残留**：大模型评测榜 36→0、大学排名 52→0、数据枢纽 64→**14**、宏观风险监测 84→0、行情板 62→**24**、全球房价 138→0、专业与就业前景榜 137→0、世界经济图谱 81→0、最新消息 87→**58**。**三个没归零的，剩下的全是数据不是界面**：数据枢纽剩的是预览卡引用的人名/公司名/标的名，行情板剩的是标的中文名（`NYMEX WTI原油` 这类），最新消息剩的是新闻标题与媒体名 —— 按 `assets/i18n.js` 开头写死的口径不翻。
  - **bug 一：MutationObserver 每帧只处理第一批记录，其余整批丢弃。** 原写法是「本帧已排过队就 `return`」，被 return 掉的那批 records **再也没人处理**。数据枢纽这种一屏拉十几个 `data.json`、逐卡渲染的页面，一帧里能来好几批 mutation，于是「领涨」「今日上涨」这些**字典里明明有的词条永远翻不到**。改成先把 records 攒进队列、rAF 里统一消费：保留按帧合并的原意，一条不丢。**光这一项就让数据枢纽 64→48、宏观风险监测 84→70**（其余靠补词条）。五个 i18n 层（`i18n.js` / `i18n-pages.js` / `wave3` / `wave4` / `wave6`）同一处写法，一并改掉。
  - **bug 二：observer 没有盯属性变更。** `observe()` 只开了 `childList`/`characterData`，所以**「就地改写已有元素的 `aria-label`/`title`」这类更新永远翻不到** —— 行情板那句「当前显示 73 项：上涨 25 项，下跌 47 项…」是给读屏用户的，一直是中文。加上 `attributes: true` + `attributeFilter: ATTRS`（改写属性会再触发一次 mutation，但英文串查不到词条，第二轮空转，不会循环）。行情板属性残留 31→16，剩下 16 条全是嵌在英文句子里的标的中文名。
  - **bug 三：切回中文后，排队中的 rAF 又把界面改回英文态。** rAF 回调里无条件调用 `specialEnglish()`，而它不看当前语言。用户 en→zh 之后若还有一帧没跑完，`restore()` 刚还原的东西会被立刻改回去 —— **宏观风险监测的中文大标题「宏观风险监测」就是这么丢的**（往返差异 291 行）。rAF 体加语言守卫后降到 17 行。
  - **bug 四（同一现象的后半段）：`specialEnglish` 备份的「原文」本身已经是英文。** 它跑在逐节点翻译**之后**，对 `.sig h3`、富豪榜 `.nm` 做 `innerHTML` 整块备份时，里面的文字早被 `translateText` 翻过了，于是切回中文时信号卡标题停在 `Liquidity` 而不是「流动性」。把 `specialEnglish` 提到文本遍历**之前**（它接管的那几块本来就由它整体改写，提前跑不漏翻）。**宏观风险监测与富豪榜的往返差异双双降到 0 行。**
  - **bug 五：大学排名的子串替换被短键截胡。** `specialEnglish` 里对国名做子串替换时按插入序遍历，「中国」先命中「中国香港」，替出 **`China香港`** 这种半中半英的地名（`🇭🇰 China香港`、`🇹🇼 China台湾`，改动前就在线上）。改成长键优先。
  - **专业名不是手译的。** 专业与就业前景榜 91 个专业名直接从 `apps/major-rankings/data.json` 的 `en` 字段逐条生成（数据里本来就中英双写），不会和数据源分叉；同时给该页加了 `html[data-lang="en"] .rowcard .meta { display:none }` —— `.meta` 就是专业英文名，`.nm` 翻成英文后再显示一遍是重复。
  - **宏观风险监测的判语是脚本拼出来的，改用两端锚定的规则翻。** `scripts/macro-radar/build_radar.py` 里每条 `*_desc` 都是模板（如 `净流动性 %.2fT，近 13 周 %+.0fB（%s）`），整串不可能进字典。按模板逐条写锚定正则，数字与单位原样带回，拼进去的判断词走 `SIGNAL`/`TONE` 两张小表，**查不到就回退原文，绝不臆造**。另补了 35 个 FRED 指标名与 10 个危机事件标签。
  - **修了一处本次翻译引入的窄屏溢出**：专业榜的 KPI 药丸原本 `white-space:nowrap`，英文「Top AI-era outlook Artificial Intelligence & Machine Learning」比中文长一倍多，360px 下把整行顶出视口 13px。加了 `@media (max-width:560px)` 放开换行；中文条目短，这条规则对中文无可见变化。实测 360px 中英双向溢出均为 0。
  - **实测**：27 个页面 × 三视口 × 中/英 + 往返无损还原共 **189 项冒烟，失败 1 项**（后已修掉，即上面那条专业榜溢出）；另对 13 个数据量最大的页面单跑 91 项，**失败 10 项全部在 `main` 与上一提交上一模一样**（`supply-chain`/`companies`/`ai-chat` 的 360px 布局溢出，`companies`/`finance-terminal`/`movies`/`radio`/`tv` 的往返差异 —— 前者是页面布局问题、后者是页面自身在持续刷新内容，都不是本次引入，也都没顺手改）。`git diff --check` 无空白错误；7 个 i18n/theme JS 文件语法全过；`validate_asset_versions.py` 仍为 24 项（与上一提交持平，均为改动前既有）。
  - **仍未覆盖、留作下一个模块**：富豪榜、全球公司榜、资产市值榜、资产追踪、标普500热力图、电影榜、超级投资者、全球产业链、金融终端。这些页面的残留以数据为主（人名、公司名、影片名、标的名），但也确实还夹着少量界面文案（如富豪榜的「🇺🇸美国 · Tesla, SpaceX · 科技 · 55岁」里的国名、行业与年龄单位），需要按页写国名/行业词表与锚定规则，不适合和本批混在一起。

- 2026-09-18，**把英文界面补完：第六波 i18n 覆盖 5 个从未接入的页面，另修掉一批「字典写了但永远匹配不到」的漏翻**。**未部署。**
  - **先查清「哪些做完了」再动手。** 写了一个可重跑的审计脚本（Chromium 实渲染，把每页在 EN 模式下仍是中文的可见文本节点与 `placeholder`/`aria-label`/`title`/`alt` 全部列出来），对 46 个公开页跑了一遍基线，改完再跑一遍对照。**本次涉及的 22 个页面里，18 个残留降到 0**，其余 4 个剩下的全是刻意保留的（见下）。
  - **`/apps/globe/` 的字典早就写好了，只是页面从来没引过。** `assets/i18n-wave4.js` 里躺着 42 条 `GLOBE` 词条，连「点顶栏语言按钮后重新翻译」的钩子都写了，但 `apps/globe/index.html` 从头到尾只引了 `theme.js` —— 整块是死代码。接上 `i18n.js` + `i18n-wave4.js` 后又按实测补了 49 条（原字典是对着旧版页面写的，一半已经对不上现在的文案）。**该页残留 71 → 2**，两条都是故意的：双语切换按钮的字面「EN / 中」，和正文里引用这个按钮字面的那句话。
  - **六项许可署名逐条实测保住原文**：`Made with Natural Earth`、`© OpenStreetMap contributors`、`Powered by Esri — Source: Esri, Maxar, Earthstar Geographics`、`CelesTrak (celestrak.org), Dr. T.S. Kelso`、`Launch Library 2 — The Space Devs`、`© TeleGeography — submarinecablemap.com`。翻译署名等于违反许可，这条在冒烟脚本里是硬断言。
  - **删掉一条会说谎的旧规则。** 原 `GLOBE` 字典把按钮文案 `中 / EN` 映射成 `EN / 中`，而这两个字面表示的是**相反的状态**（应用当前是中文 / 当前是英文），翻译等于把状态说反；`specialEnglish()` 里还硬写 `b.textContent = "EN / 中"` 并置 `aria-pressed="true"`，切回中文时不还原。两处都已撤掉，按钮交还给页面自己的 `paintLang()`。
  - **英文访客不该开出一个中文界面的地球。** `readLang()` 改为：本页显式选过就尊重该选择，没选过则跟随站内语言；并监听 `ooglex:languagechange`，未显式选择时跟着站内切换重载 iframe。
  - **新增 `assets/i18n-wave6.js`（前五波从未覆盖的 5 个页面）**：`/apps/tech-leaders/`（科技领袖 X 动态，已进 sitemap 与首页入口却零翻译）、`/apps/telescope/`、`/apps/home-value/`、`/apps/fish-lab/`、`/apps/mosquito-lab/`。沿用既有结构（原始 DOM 保留、可无损切回、MutationObserver 跟运行时渲染），比前几波多管一个 `alt` 属性。**五页残留全部为 0**（房值罗盘剩的 2 条是英文句子里的中文地址示例——输入框要的就是中文地址）。
  - **修掉一个所有页面通用的判定 bug。** `assets/theme.js` 的 `isEnglish()` 只认 `window.OoglexI18n`，而没引入 `/assets/i18n.js` 的页面根本没有这个对象 —— 于是 theme.js 自己明明备齐了全套英文文案、也照样把 `data-lang` 打成 `en`，主题控件却始终显示「深色 / FT 纸色 / 亮白」。改成三级回退（i18n 层 → 全站语言桥 → `<html data-lang>`）后，态势地球、科技领袖、望远镜等页的主题控件一并变英文。
  - **一类反复出现的漏翻：整段入了典，但 DOM 里被 `<b>`/`<strong>`/`<a>`/`<kbd>` 拆成了好几个文本节点，整段那条永远匹配不到。** 字典按整串精确匹配，拆开后就全落空。按拆开后的节点逐条补齐，涉及：隐私政策（19 条，一个英文访客读不了的法律页面）、金融知识架构（14 条导语与八层标签）、万象智聊（23 条使用提示）、美国金融风险监测（34 条，含五个子指标与 8 家 G-SIB 行名）、环球电波 / 环球TV（安装引导与操作提示）、红警 2 与 GTA 引导页、万象算集面包屑、账户中心昵称编辑区（2026-09-18 刚加的功能当时没跟着补英文）、想法流页脚。
  - **组合串继续用两端锚定的正则，只翻固定部分。** 新增：态势地球的数据快照状态行（`更新时间：{时间} · 每日刷新 · {状态}`，时间戳原样带回）、恐慌贪婪的「分数 · 评级」、来源行被拆开的 `· 数据日期` 与 `· 更新于 {时间}`、OFR 的频率角标与「较前值」、电台/电视台的「松手收听：{台名}」与「{国名} · N 台」。
  - **踩到并记下一个坑：词条 key 不能从「已经被翻译层改过一半」的渲染结果里抄。** 万象智聊那几条最初是照着 EN 模式的导出写的，而 `i18n-wave5.js` 对该页做**子串**替换（`自定义` → `Custom`），导出的 `「Custom接口」` 根本不是页面源文案。结果是 wave4 匹配不上、要等 wave5 改完再由 observer 二次触发才生效，切回中文时页面还会残留 `Custom接口`。改成按 **zh 态**实测导出取 key 后，往返差异从 1 行降到 0 行。
  - **实测**：22 个页面 × 三视口（1280/768/360）× 中/英 共 140 项冒烟检查，**失败 1 项**；`git diff --check` 无空白错误；7 个 i18n/theme JS 文件语法全过；`scripts/validate_asset_versions.py` 失败数由 **main 上的 142 项降到 24 项**（本次改动的 5 个 assets 文件的 137 处引用全部对上哈希，顺带修好了 `theme.js`/`i18n.js` 在几十个页面上早就失配的版本号；剩余 24 项是 wave5、终端代码层、globe app 的 cesium 与 macro-radar 的 `app.js`，均为改动前就存在，本次未夹带修改）。
  - **唯一那项冒烟失败是改动前就存在的，不是本次引入：** `/apps/ai-chat/` 在 360px + 英文下横向溢出 12px（主题控件被顶栏挤出视口）。在 `main` 上实测一模一样（`scrollWidth` 同为 372、同样三个元素越界）。成因是该页顶栏的 flex 子元素在英文下不肯收缩，属页面布局问题而非词条问题，改它要动 ai-chat 的顶栏 CSS —— 按仓库规则 9 不在本次夹带，单独记一笔。
  - **刻意没做的：数据内容不翻。** 富豪姓名、公司名、新闻标题、影片名、资产名这类仍保留原文（`assets/i18n.js` 开头写死的口径：只翻经过审阅的界面文案，数据源名称、许可署名与未映射的研究性正文保持原语言）。因此 `/apps/heatmap/`、`/apps/superinvestors/`、`/apps/companies/` 等页的统计数字仍然很大，那是数据不是界面。**另有 9 个页面（数据枢纽、宏观风险监测、行情板、最新消息、世界经济、大学/专业/大模型排名、全球房价）仍有同类「被标签拆开」的界面残留未补，属下一个可独立验收的模块。**

- 2026-09-18，**想法流：生成头像 + 昵称可改，且改昵称会回填历史帖子**。**已部署**（提交 `7ccc5e3` 经 `Deploy Protected Ooglex Pages` run #41 于 2026-09-18 06:33 UTC 发布至 https://www.ooglex.com/ ），迁移 `20260918_sync_thoughts_author_name.sql` 已由所有者在 Supabase 控制台执行完成，**功能已完整启用**。
  - **头像是生成的，不是上传的。** 首字取自 `author_name`，配色按昵称做稳定哈希后从 10 色调色盘取 —— 纯前端推导，**不读数据库、不存任何文件、零新增授权**（`author_name` 本来就是未登录访客可读的列）。因此没有头像审核、没有存储额度消耗。
  - **首字用 `Intl.Segmenter` 按「字」切，不按码点切。** 按码点切会把 emoji 昵称切成乱码；实测 `🦊 狐狸` 显示为完整的 🦊。老浏览器回落 `Array.from`。
  - **10 个配色全部通过白字 AA 对比度，最低 5.47:1**（脚本计算反解，非目测）。颜色只是辅助识别，**昵称文字始终同时显示**，不把颜色当唯一信息源（规则）；头像挂 `aria-hidden`，读屏不必把首字再念一遍。
  - **账户页新增昵称编辑。** 之前昵称**只能注册时填**，账户中心那一行是只读展示 —— 而头像是从昵称推出来的，不给修改入口头像功能等于半残。列权限本来就只开放了 `display_name`（`plan`/`status`/`role` 仍由服务端管理，客户端改不动 —— 有用例）。
  - **新迁移 `20260918_sync_thoughts_author_name.sql`：改昵称回填历史帖子。** 之前 `author_name` 是发布时的快照，改名后旧帖挂着老名字；头像又从名字推导，所以名字不回溯头像也不回溯。
  - **否决了另一个方案，理由记下来：** 曾打算加一张公开可读的 profiles 投影表让信息流 join。不做的原因：join 需要给 `anon` 开 `author_id` 的读权限（白扩大暂露面），改用视图则会在 Supabase Advisor 里留一条 `security_definer_view` 告警（`account/README.md` 记着「Advisor 当前无告警」，不想破坏）。改成同步触发器后：**不加新表、不加新授权、不扩大任何隐私面**，公开读依旧不碰 `profiles`。
  - **放宽了 `thoughts_before_update` 对 `author_name` 的守卫，正文/作者/时间照旧钉死。** `author_name` 的不可变本来就由列级 grant 保证（客户端根本没这一列的 update 权限），所以放开它不丢任何防护 —— 有两条回归用例钉住「正文仍不可改」与「发布时间仍不可改」。
  - **修了一个缓存陷阱。** `account/index.html` 引用 `./auth.js` 本来**没有版本号**，那会造成「新 HTML 配旧 JS」—— 表单出现了但没有处理逻辑，正是 `scripts/validate_asset_versions.py` 文档里记录的那类事故。已加哈希版本号。**順手查到一个更大的问题（本次未改）**：该校验器只扫 `apps`、`games` 与站点根目录，`account/`、`pro/`、`privacy/`、`home-redesign/`、`terminal-redesign/` 都不在覆盖内，`account/recovery/` 里还有两个无版本号引用。
  - **帖子插图刻意没做。** 图片审核比文字难得多，手机照片带 GPS（EXIF 要剥离），公开图床很吃免费档额度，而且注册一个号就能当免费图床用。
  - **实测**：权限闸门从 45 条扩到 **58 条全过**，新增 13 条盖住回填行为（含昵称清空回落「匿名用户」、超长昵称截 40 字与发帖归一化一致、**以 authenticated 身份走真实客户端路径**、改不动别人昵称、改不动自己 plan/role）；页面在 1280/768/360 三视口 × 未登录/站主 两身份共 6 种组合下，5 条帖均正确渲出头像、横向溢出 0、JS 报错 0；XSS 两种载荷依旧都没执行；账户页昵称编辑实测预填、保存、回显、提示全对。

- 2026-09-18，**「你的想法」从占位变成真功能：站内公开想法流（`/apps/ideas/`）**。**页面已部署**（提交 `be96d58` 经 `Deploy Protected Ooglex Pages` run #39 于 2026-09-18 05:45 UTC 发布至 https://www.ooglex.com/ ），**但功能尚未启用：还差在 Supabase 控制台跑一次迁移，必须由所有者操作**（见下）。
  - **口径：任何注册用户可发，发出即公开，未登录访客只读。** 首页第 23 行原本是个不可点的 `<span class="row plain">` 占位，现在指向 `/apps/ideas/`。
  - **没新增任何服务。** 站里已经有 Supabase Auth 与 Postgres（`account/`），这次只加两张表和一组 RLS 策略，没动 Cloudflare、没加依赖、没加构建步骤（仓库规则 4）。
  - **前端一行校验都不算防线。** 这是站内第一处 UGC，跟其他板块的根本区别是「别人能往你的数据库里写东西」。所以作者身份、正文长度（1–500 字）、发布频率（每分钟 2 / 每小时 20 / 每天 100）、十分钟内禁复读、初始可见性、谁能隐藏、谁能删，**全部写在触发器与 RLS 策略里**。客户端只被授予 `insert (body)` 这一列权限，`apps/ideas/app.js` 整个被换掉也拿不到多一分权限。
  - **未登录访客连 `author_id` 那一列都读不到**（列级 grant），公开信息流也完全不 join `public.profiles` —— 昵称在发布时落库成快照。代价是改昵称不回溯旧帖，换来的是邮箱这类字段没有任何泄露路径。
  - **新增可重跑的权限闸门 `scripts/validate_thoughts_rls.py`（45 个用例）。** 它自己起一个临时 PostgreSQL、打桩 `auth` schema、按序应用 `account/schema.sql` 与 `account/migrations/*.sql`，跑完销毁实例；纯离线，不碰线上库，找不到 PostgreSQL 时退码 2（跳过）。**写这套用例时它真实挡下了两个问题**：① insert 策略最初写成 `author_id = auth.uid() or auth.uid() is not null`，后半句让前半句形同虚设；② 测试桩里的 `auth.uid()` 比 Supabase 线上实现严格，暴露出公开读策略实际上依赖 `or` 的短路求值——公开帖走第一个分支就不会去算 `auth.uid()`，**策略写错了不会报错，只会等到第一条帖被隐藏才暴露**。
  - **自查时又找出一个真漏洞并修掉：限流能被删帖绕过。** 限流最初数的是 `public.thoughts` 的当前行数，而作者有权删自己的帖——「发满 → 删掉 → 再发」可以把每小时 20 条、每天 100 条的上限**无限循环绕开**，每次只留一两条可见，数据库照样被无限写；复读检测同理。修法是加一张只增不删的 `public.thought_post_log`（只存 `author_id`、正文 md5 和时间，**不存正文**；客户端零权限），限流改数它。已加 7 个回归用例钉住。
  - **XSS 实测。** 用户正文与昵称一律走 `textContent`，永不进 `innerHTML`（仓库规则）。页面测试用 Playwright 拦截路由伪造 Supabase 模块，直接喂进 `<img src=x onerror=...>` 与 `<script>...</script>` 两种载荷：**两路都没执行**，恶意标签作为字面文本显示，`.body` 里没有生成任何 `b`/`script`/`img` 元素。
  - **举报与站主工具不是可选项。** 公开可发即公开可见，就必须有上报通道：`public.thought_reports`（同一人对同一条只能报一次，举报本身也限流），加 `reported_thoughts()` 给站主列待办。举报内容只有站主可读，**举报人自己也读不回**，避免「谁报了谁」被推断出来。
  - **发布后正文与时间不可改**，只能改可见性。这条由 `thoughts_before_update` 触发器钉死，**连表属主绕过 RLS 和列权限来改也拦得住**（有用例）—— 是为了防将来从后台或别的角色改历史内容。
  - **还差一步，必须由所有者操作：在 Supabase 控制台跑一次 `account/migrations/20260918_add_thoughts.sql`。** 本会话没有也不应该有写库凭据（规则 5/12），所以迁移没法代跑。跑之前页面**不会白屏也不会报通用错误**，而是识别 PostgREST 的 `PGRST205`/`42P01` 后明确显示「想法流的数据表还没建好，功能尚未启用」。另需确认自己的 `profiles.role = 'owner'`（隐藏违规内容要用），步骤写在 `apps/ideas/README.md`。
  - **刻意没做自动内容审核。** 违规内容靠访客举报 + 站主手动隐藏。公开 UGC 在中文站点有实际的内容合规责任，量大起来后建议再评估关键词过滤或先审后发（`status` 已预留，改成先审后发只需改策略，不用动表结构）。也没做图片、回复、点赞和邮件通知。
  - **首页角标用 `demodot`（琥珀色）而不是 `livedot`**：红点在站内的语义是「LIVE 实时数据」，想法流不是行情，沿用红点会误导（规则 7）。
  - **实测**：权限闸门 38/38；页面在 1280/768/360 三视口 × 未登录/站主 两种身份共 6 种组合下，横向溢出均为 0、JS 报错均为 0、三种身份的按钮组合与发布框显隐均正确；首页第 23 行实测可点并落到新页；部署构建链五步全过（新页已进 `.site` 产物，README 未被发布），PRO 泄露闸门 PASS，大陆网络 5 场景闸门全过；sitemap XML 合法。

- 2026-09-18，**首页工具栏新增「世界监测 World Monitor」外链入口**。**已部署**（提交 `e805977` 经 `Deploy Protected Ooglex Pages` run #37 于 2026-09-18 04:53 UTC 发布至 https://www.ooglex.com/ ；build 与 deploy 两个 job 均成功，含 PRO 泄露闸门与大陆网络 5 场景闸门）。
  - **只加一行入口，不引入任何第三方脚本、iframe 或依赖。** 位置在 `#tools`「工具与游戏」区块，序号 22，指向 `https://www.worldmonitor.app/`（`target="_blank" rel="noopener"`，沿用页内联系区与页脚既有外链写法）；原「你的想法」顺延为 23。
  - **明确标成第三方，不冒充站内数据。** 新增 `.row .extdot` 角标（`● 第三方` / `● EXTERNAL`，复用 `.livedot`/`.demodot` 的排版，配色取 `var(--faint)`，三套主题通用），箭头用 `↗` 区别于内链的 `→`，描述里写明「由第三方开源项目 koala73/worldmonitor 开发并托管（AGPL-3.0），非 Ooglex 站内数据」。**刻意不给 `● LIVE`**：上游免费嵌入档是每小时刷新，按规则 7 不能标实时。
  - **为什么不下载 GitHub Release 的安装包。** 那些是 Tauri 打的桌面安装包（`.dmg`/`.msi`/`-setup.exe`/`.AppImage`，以及自动更新用的 `.app.tar.gz`），网站用不到；单个最大 212MB，超过 GitHub 单文件 100MB 上限，本仓库根本提交不进去。
  - **为什么不自托管。** 实测上游 `SELF_HOSTING.md`：需要 Docker/Podman + Redis + relay 容器 + Node 22，且必须先生成 `RELAY_SHARED_SECRET`、`REDIS_PASSWORD`、`REDIS_TOKEN`、`WM_SESSION_SECRET` 四个密钥才能启动，还要跑 seeder 灌数据 —— GitHub Pages 是纯静态，跑不了；也撞规则 4（不无明确需求就增服务）与规则 5（密钥不进前端）。另：上游 `vercel.json` 给 `/dashboard` 设了 `X-Frame-Options: SAMEORIGIN` 与 `frame-ancestors 'self' https://*.worldmonitor.app`，完整看板**不能**被 ooglex.com iframe；官方只在 `/embed`、`/embed.html`、`/embed.js` 上放开 `frame-ancestors *`（免费档 3 图层、每小时刷新、须保留回链）。站内嵌入页作为独立模块留待后续。
  - **实测**：`index.html` 标签配平无误；83 个 `data-i18n` key 中本次新增的 3 条（`item.worldMonitor.name`、`item.worldMonitor.desc`、`badge.external`）均有英文词条（`item.heatmap.*`、`item.supply.*` 共 4 条缺口是改动前就存在，本次未夹带修改）；Chromium 实渲染 1280/768/360 三视口横向溢出均为 0、无 JS 报错，`↗` 与相邻内链行箭头同在 x=1189；中英切换两个方向均正常。

### 修复

- 2026-09-17，**修复「不开 VPN 时宏观风险监测只剩空壳」**。**未部署**（合并到 `main` 后由 `Deploy Protected Ooglex Pages` 上线）。
  - **症状**：不开 VPN 打开 `/apps/macro-radar/`，标题、区块标题、页脚都在，但机制总览、8 张制度信号卡、市场异动全空，页脚永远是「数据更新 · —」；开 VPN 后一切正常。
  - **根因是把同源静态数据排在了跨域权限校验的后面。** 构建时注入的 `assets/pro-rich-data.js` 改写了 `window.fetch`：凡是 `data.json`、`history.json` 这些受保护路径，都要先 `await` 一次 `getAccess()`，而 `getAccess()` 打的是 `ooglex-pro-api.zlq6600e.workers.dev`。`*.workers.dev` 在大陆直连时**挂住而不是快速失败**（`workers/tv-proxy/README.md` 里早写过这条），加上 `assets/pro-access.js` 当时没有任何超时，那个 Promise 永远不会 settle —— `data.json` 于是一次都没发出去。**连「数据加载中或暂不可用」都显示不出来**，因为 `app.js` 的 `catch` 等的正是同一个 Promise。页面看起来像坏了，其实是在无限等权限。
  - **做了一组对照实验把真凶钉死**：同样是旧代码，把外域请求改成**快速失败**而不是挂住，页面 104 毫秒就正常出数据。所以问题不是「连不上会员服务」，是「连不上而且不肯放弃」。
  - **三处改动**：① **访客不再发这次跨域请求** —— 没有登录态就不可能拿到 `full`（Worker 对无 token 的请求同样只返回 `preview`），直接按预览渲染，等于把整条阻塞链从访客身上摘掉；② **已登录用户保留校验，但加 4 秒闸门**，超时按预览降级，付费墙文案如实写「当前网络连不上会员服务」，不假装成正常的 FREE 预览；③ **`pro-access.js` 给每次会员 API 请求加 7 秒 `AbortController` 超时**，产业链那条 `raw.githubusercontent.com` 兜底源也补了 8 秒超时 —— 同一类挂死风险，不能只堵一处。
  - **权限一点没放松。** 完整数据仍然只在 Worker 返回 `full` 时经拦截通道注入，公开构建里依旧只有 10% 预览数据；闸门降级的方向永远是「更少」，不是「更多」。
  - **新增 CI 闸门 `scripts/macro-radar/verify-cn.mjs`（4 个场景）**，接进 `Deploy Protected Ooglex Pages`。沿用仓库既有做法：**直连 Chrome DevTools 协议，不引入 puppeteer/playwright 依赖**；拦截外域请求时刻意**挂住**而不是拒绝，因为挂住才是最伤页面的那种。场景分别是：访客+外域挂住、已登录+会员 API 挂住、PRO+会员 API 可达、产业链页+外域挂住。
  - **实测**：修复前 8 条失败（访客场景 20 秒内 0 张卡、页脚 `—`、付费墙不出现）；修复后 4 个场景全过 —— 访客 **177ms** 出 8 张卡且**一次都没请求会员 API**，已登录用户 **4161ms** 降级出数据，PRO 仍是 `PRO · FULL`、无付费墙、完整数据哨兵值正常渲染，产业链页 324ms 出状态行。
  - **顺带把注入的脚本版本号推进一格**（`pro-access.js?v=4→5`、`pro-rich-data.js?v=3→4`），否则手机浏览器会继续用缓存里的旧适配器，改了也白改。
  - **还差一步，需要所有者操作**：把这个 Worker 绑到 `pro-api.ooglex.com` 这类自有域名（`docs/OOGLEX_PRO_V01.md` 本来就是这么写的）。本次只保证「会员服务连不上时页面照常出数据」，**大陆用户的登录/会员态本身仍然需要可达的域名**。
  - **已知遗留、与本次无关**：`scripts/validate_asset_versions.py` 在 `main` 上本来就失败 125 项（`theme.js`、`i18n.js` 等哈希版本号没跟着更新），本次没有顺手改，以免夹带无关改动。
  - **合并前发现富豪榜页有同一处病**：`main` 上新增的 `assets/pro-billionaires.js` 用了同样的写法（`data.json` 要先 await 一次 `getAccess()`）。同一条规矩补上：访客不发跨域请求、已登录 4 秒闸门、付费墙如实说明。**实测**：只加通用超时时该页要等 **7050ms** 才出数据（在此之前是无限等），补完是 **138ms**。CI 闸门加到 5 个场景。

- 2026-09-17，**修复手机端界面**：窄屏自动切精简 HUD，去掉重复标题块，补齐残留英文。**已部署。**
  - **先澄清一件事**：用户手机截图里那条「正在连接高清影像 / 全球视角 / 切换高清影像」状态栏，**线上代码里已经是 0 处引用**（`git show origin/main:apps/globe/index.html` 核对过），看到的是**微信内置浏览器缓存的旧版**。判断方法写进文档了：旧版顶栏下面多一条状态栏，新版只有一条顶栏。
  - **手机端真正的问题是 HUD 用了桌面布局。** 上游自己有移动布局（`max-width: 720px` 下切 `layoutMode='mobile'`），但 HUD 仍是桌面的 `tactical`。实测 390px 下有 **4 处文字冲出视口**：`TOP SECRET // SI-TK // NOFORN`、`KH11-… OPS-…`、`常规 GLOBAL SECTOR …` 都延伸到 x=459，超出 69px。换成上游自带的 `minimal` 后只剩署名链接超 4px。现在窄屏启动时自动切 `minimal`，用的是应用自己的 `#hud-layout-select`（tactical / operator / minimal），**不改上游 CSS**；阈值 720px 与上游判定移动布局的断点一致，避免两套标准打架；只在启动时设一次，用户之后自己改不再干预。
  - **另两处窄屏破相也修了，都只在 `≤720px` 覆盖、不动桌面**：① 应用的 `#title-bar`（「全球态势 / 地球 / 无处不可见」）与包装页顶栏标题重复，且横向压住旁边的圆形按钮 —— 窄屏隐藏它，标题由包装页负责；② 指令栏两个折叠面板是 `flex: 0 0 52px` 固定宽，「视觉预设」被截成「觉预设」—— 放宽到 72px，**并把标签缩短为「预设」**（内层还有自己的宽度限制，只放宽面板不够，实测 72px 仍被截）。
  - **包装页顶栏在 ≤420px 收紧间距与字号**：那里一共要放五个控件（返回 / 标题 / 中EN / 数据来源 / 主题），不收紧主题按钮会被挤到贴边。**不隐藏任何功能。**
  - **补齐残留英文**：`VOICE CONTROL`、`Hold Space to speak · tap Space to activate focused controls`（原文用间隔号 `·` 不是逗号，第一版写成逗号所以没生效）、`HUD`/`LAYOUT`/`DENSITY`、`Tactical`/`Operator`/`Minimal`、`DENSE`/`SPARSE`/`BALANCED`、`OVERPASS TEMPORARILY UNAVAILABLE`/`RETRYING`。手机端残留英文降到 **0**。
  - **新增 CI 闸门**「窄屏不得有文字冲出视口」（共 10 个用例）：390px 下断言 HUD 已切 `minimal`，且除署名链接外没有任何可见文字越界。
  - **最终实测**：`verify-network.mjs` **10/10**；`verify-cn.mjs` **8/8**（模拟大陆首屏 1427ms、就绪 1715ms）；`verify.mjs` 三视口 **0 失败**。390px 与 360px 下均 0 残留英文、0 文字越界；桌面 1280px 仍是 `tactical` 且品牌块正常显示，两侧互不影响。

- 2026-09-17，**修复「打开后是一颗没有纹理的纯绿色球」**。**已部署。**
  - **根因是底图分辨率与相机高度不匹配，不是渲染坏了。** 本地基础底图是 Cesium 自带的 NaturalEarthII，`maximumLevel` 只有 **2**。实测画面中心 200×200 的唯一颜色数：1344 km → 180 色、668 km → 80 色、263 km → 20 色、32 km → 2 色、**468 m → 1 色**（整屏纯色）。用户截图的 HUD 正是 `ALT: 626M`、旧金山金门大桥街道高度 —— 应用自带的场景把相机飞到了那里，而本地底图在那个高度什么都画不出来。
  - **缩放下限改成跟着底图走：本地底图 500 公里，换上真实影像立刻放开。** 这样街景、驾驶舱、CCTV 地面投影在有影像时照旧可用。**刻意不做全局硬夹** —— 上一轮撤掉的 `minimumZoomDistance = 1200` 就是那种做法，它把有影像时的近景一起废掉了。
  - **两个入口都要堵。** `minimumZoomDistance` 在 Cesium 里只约束**用户输入**，**不约束** `flyTo` / `setView`。所以相机守卫里补了一道：本地底图下若相机落到下限以下，抬回下限（保留经纬度）、给出中文说明，并**自动试一次高清影像**（能连上高清的网络不该被限制）。实测把相机程序化放到 626 m：立刻抬到 500,032 m，画面颜色数从 1 恢复到 196，提示条显示「基础底图在更低的高度没有细节…正在尝试切换高清影像」。大陆网络下高清会失败，提示变成「高清影像当前无法访问，已停在基础底图能显示的最低高度」—— 如实告知，不装作没事。
  - **这不是「弹回太空」的回归。** 区别是只抬到当前底图能显示的**最低有效高度**（500 km），不是无条件拉回 22000 公里；且只在画面真的无法显示时才动。`sourceState` 里原先「回退到本地底图就拉回全球视角」也一并改成只抬到下限 —— 否则「自动试高清、失败后退回」会表现成相机被凭空甩走（实测确实出现过一次 22000 km 的跳变，已修）。
  - **新增两条 CI 闸门**（共 9 个用例）：`基础底图下永不留下纯色画面`（一路滚到底，高度不得低于 450 km，且画面颜色数不得低于 20）、`场景飞到下限以下必须被抬回并给出说明`（用 `setView` 钩子模拟场景飞到 626 m，断言被抬回 + 有中文提示 + 画面有内容）。上一轮那条`滚轮必须能前进后退`保留。
  - **为此给 `OoglexGlobeNetwork` 加了 `setView(lon, lat, height)` 测试钩子**，与已有的 `viewState` 同性质：程序化飞行这条路必须能被闸门覆盖，否则改坏了没人知道。
  - **顺带补齐场景面板的中文**：全球航班雷达 / 在轨监视 / 热源态势板 / 城市细节 / 全景拉远，以及新建、删除、载入、记录镜头、更新镜头、回溯。界面中文字符从 626 增至 681。
  - **最终实测**：`verify-network.mjs` **9/9**；`verify-cn.mjs` **8/8**（模拟大陆首屏 1762ms、就绪 2085ms）；`verify.mjs` 三视口 **0 失败**；启动零外部请求。

- 2026-09-17，**回退到单栏单层结构，并修复被相机守卫打残的滚轮导航**。**已部署。**
  - **按要求去掉那条多出来的工具栏。** 此前的结构是：包装页 → `apps/globe/lite/`（轻量地球）→ 内层 iframe 才是完整应用，顶栏下面还多一条「全球视角 / 返回基础地球 / 切换高清影像」状态栏。现在回到我原先的单栏 + 单层 iframe：一条 44px 顶栏（返回 / 标题 / 中 EN / 数据来源），一个同源 iframe 直接指向应用。`apps/globe/lite/` 已删除。代价说清楚：首屏从约 60 毫秒变回约 1.6 秒（应用完全可用约 2 秒）—— 底图仍是随 Cesium 自带的 Natural Earth 本地瓦片，不请求外网，所以不开 VPN 依然能直接显示。切换高清影像改走应用**自身**的底图菜单。
  - **滚轮导航的真凶是相机守卫，不是浏览器。** `installCameraGuard` 里三样设置把导航打残：`maximumMovementRatio = 0.12`（Cesium 默认 1.0，每次滚轮只走到地表距离的 12%，手感近乎死掉）、`minimumZoomDistance = 1200`（最近只能到 1200 米，永远贴不到地面 —— 而街景、驾驶舱、CCTV 地面投影正是这个应用的看点）、以及 `height < 250` 就弹回 22000 公里全球视角（任何一次接近地面都被甩回太空）。三样全部撤掉，守卫只保留它唯一合理的职责：把 NaN/Infinity 的相机状态救回来。
  - **这三样是为了掩盖「基础地球放大后发糊」而加的，本末倒置。** 发糊是数据本身的性质：本地底图 NaturalEarthII 的 `maximumLevel` 只有 2。**糊是诚实的，弹回不是。** 需要细节就在底图菜单切高清影像 —— 这一点已写进数据来源面板，用户看得到。
  - **实测**：持续前滚 22000 km → **165 km**，再向后滚能拉远到 291 km，全程不弹回。修复前同样的操作**高度一动不动**。
  - **诊断方法本身值得记下来，避免下次找错方向。** 判断滚轮坏没坏必须在**应用 frame 内**往画布派发 `wheel`：`page.mouse.wheel()` 的 CDP 合成滚轮虽然**能到达画布**（我在画布上埋计数器，确认 `wheel` 事件收到了），却驱动不了 Cesium 的相机控制器，照着它测会得出「滚轮完全无效」的假结论，把人引向「事件没送到」的错误方向。
  - **把滚轮做成了 CI 闸门。** `verify-network.mjs` 里原先针对包装页「切换高清影像」的超时/重试用例已随该功能一起撤掉，换成滚轮导航用例：持续前滚必须把高度压下 4 倍以上、必须能向后拉远、必须不被弹回。阈值按判别力定 —— 0.12 限速下 220 格总幅度约 1.3 倍，恢复默认后实测约 6.7 倍，取 4 倍两端都留足余量。
  - **三个验证脚本的「就绪判断」第三次被架构变动弄坏，这次统一按 URL 解析应用 frame**（`/apps/globe/app/`），不再依赖 iframe 层级 —— 层级从「一层」变「两层」又变回「一层」，每次都把全部断言变成假失败。另把包装页交互断言改回 `hidden` 属性（我这套用 `hidden`，不是 `.open` 类），并加一条断言：`#hd` / `#overview` 必须保持不存在，防止第二条工具栏悄悄回来。
  - **最终实测**：`verify-network.mjs` **7/7**；`verify-cn.mjs` **8/8**（模拟大陆首屏 1648ms、应用就绪 1966ms）；`verify.mjs` 三视口 **0 失败**；启动时零外部请求；界面中文 626 字符、图标连字生效。

- 2026-09-17，**修复「切换高清影像」点了之后永远停在「正在连接高清影像…」**，并补回三处会静默回归的缺口。**已部署。**
  - **根因是一个消息转发缺口，不是网络慢。** lite 轻量地球页收到包装页的 `ooglex:set-map` 后只把 `pendingMap` 存下来，而**转发只写在「完整应用上报 ready」那个分支里**。于是「加载完之后再点切换高清影像」——也就是用户手动点击的**唯一**路径——消息只被存下、永不转发：既不发起请求，也不触发任何超时，状态永远卡在「正在连接高清影像…」。修法是 `ooglex:set-map` 分支里若 `fullReady` 已为真就立即转发并清空 `pendingMap`。修复后实测：1511ms 发出外部请求、6036ms 明确回退到「影像不可用 · 保持基础地球」。
  - **判据是「外部请求数为 0」。** 两次探针一次通过一次卡死，差别只在点击时机（`!hd.disabled` 之后 vs `globeState==='ready'` 之后）。既然连请求都没发出，就不可能是网络慢 —— 这一条写进了文档，免得下次又往限速方向找。
  - **救回 121 行只活在构建产物里的修复。** `scripts/globe/network-policy.js`（源）209 行，`apps/globe/app/network-policy.js`（产物）264 行 —— 那次 119 行的 no-VPN 启动修复（mainland fast path、fetch 拦截、远端主机白名单）**只写进了产物、没回写源文件**。任何人跑一次 `build.sh` 都会把它静默还原掉。已把产物内容回写为源文件，并给 `build.sh` 加了防漂移闸门：构建前比对 `network-policy.js`/`network.css`/`fonts`/`icons` 的源与产物，不一致即中止并说明该怎么办；确认源文件才是最新的可用 `GLOBE_ACCEPT_DRIFT=1` 放行。
  - **修好了 main 上一直红着的 CI 闸门。** `Globe Network Quality` 跑的 `verify-network.mjs` 在干净的 `origin/main` 上 **7 个用例全部失败**（用 stash 对照确认，不是我的改动引入的）：包装页在 `be94c5b` 被重写后，脚本里的 `#gate`/`#btn-*` 元素和「只穿一层 iframe」的就绪判断全部失效。逐条修正后 **7/7 通过** —— 也就是说此前大陆修复**没有可用的回归闸门**。
    - 就绪标记 `globeState` 设在**完整应用**（第二层 iframe）的根元素上，脚本却在读第一层 lite 页 → 改为按 URL 解析应用 frame。
    - 数据来源面板改用 `.open` 类 + `aria-hidden`，不再是 `hidden` 属性。
    - 点 `#hd` 前必须先等它可用，否则点击落空、后面 18s 等待必然超时。
    - 「入口脚本缺失应显示重试」这条已随设计过时：轻量地球本身就是可用首屏，入口失败时用户手里仍有一个能用的基础地球，包装页也不再有重试按钮。改为断言新的预期行为（基础地球仍可用、状态不停在「正在连接」）。
  - **图标字体 OTF → WOFF2，省 55%。** 同一份字体 OTF 331KB、WOFF2 152KB。OTF 没有内建压缩、gzip 帮助有限；WOFF2 是 Brotli 压缩的，且 2016 年以后的浏览器全部支持（本应用本来就需要 WebGL）。另把 `MaterialIconsRound-Regular.otf`（391KB）连同它的 CSS 规则一起删除 —— 全产物 0 处使用。`font-display: block` 刻意保留：图标字体未就绪时宁可先空着，也不要把 `layers_clear` 这类连字名当文字显示出来。
  - **补齐用户第一眼看到的中文。** 首次启动对话框四个入口此前仍是英文（LIVE CONTACTS / SPACE MISSIONS / ENVIRONMENTAL / EXPLORE MANUALLY），已全部汉化；另补周边情况面板的组合长句（被 `<br>` 拆成两个文本节点，整串不在字典里就会留英文）与轻量地球页的角标（`BASIC EARTH · LOCAL` → `基础地球 · 本地数据`）。实测应用内英文残留为 0，中文字符 626。
  - **另修两个验证脚本的同类缺陷**：`verify.mjs` 与 `verify-cn.mjs` 同样只穿一层 iframe、且沿用了旧包装页的元素 id。三个脚本现在分工明确：`verify-network.mjs` 管功能闸门（7 用例，CI 在跑）、`verify-cn.mjs` 管时延（首屏/就绪毫秒数）、`verify.mjs` 管中文化与响应式（三视口）。
  - **最终实测**：`verify-network.mjs` 7/7；`verify-cn.mjs` 8/8（模拟大陆网络首屏 **57ms**、应用就绪 **2173ms**）；`verify.mjs` 三视口 0 失败；启动时**零外部请求**。

### 修复

- 2026-09-15，修复基础地球开场相机飞至 600 米导致整屏绿色的问题；默认从全球视角显示完整地球，高清影像失败回退时自动拉远，并新增“全球视角”按钮。已通过断网启动、真实截图、重建产物和中文无障碍回归；本次授权后部署。\n\n- 2026-09-14，全球态势地球直连启动：去除 Google Fonts 阻塞依赖，改用站内图标字体；默认加载已有 Natural Earth 基础瓦片与椭球表面。高清影像保留为可选项，元数据与瓦片请求超时后返回基础地图。首屏等待真实渲染确认，失败提供重试。新增第三方请求悬挂的浏览器回归与只读 CI；验证结果见本次 PR。**未部署**，大陆运营商线路尚未实测。

### 新增

- 2026-09-14，**全球态势地球：界面中文化 + 卫星与航天任务图层真正修好**。**已部署。**
  - **中文化用运行时 DOM 文案映射，不分叉源码。** 上游没有国际化层，文案散落在 `src/ui/templates/*.html` 与 JS 里；逐处改源码会让每次同步上游都要重做。改为一层注入式 DOM 映射（`scripts/globe/i18n-zh.js`，构建时写进产物 `index.html`）。实测 1400/768/360 三视口下中文字符 497/497/345，图层面板 9/9 全中文，**无残留英文图层名**。
  - **三条安全约束是这件事的关键，不是顺带。** ① **白名单，绝不做自由子串替换**——界面拿 Material Icons 的**连字名**当图标内容（`arrow_forward`、`chevron_left`、`public`、`radar`），翻译了图标就变乱码文字；MGRS、经纬度、呼号、机型等读数同理。实测四个连字全部完好。② **跳过署名子树**（`#cesium-credits`、`.cesium-credit-lightbox`）——那里的英文是 Esri/Google/OSM/TeleGeography/OpenSky 的许可署名，**翻译即违反许可**；实测署名行保持英文原文。③ **数据源专名不翻**——OpenSky、adsb.lol、USGS、CelesTrak、Launch Library 2、OpenStreetMap 六项实测全部保留原文。
  - **组合状态串另用锚定正则。** 图层副标题是 `${来源} · ${详情}` 拼的（上游 `_statusLine`/`_timeAgo`），整串不可能进字典。加了一组**两端锚定**的正则只翻尾部时间/状态词（`never`→`从未更新`、`Nm ago`→`N 分钟前` 等），捕获组原样保留来源名。实测无英文 `· never` 残留。
  - **顶栏加「中 / EN」可切回英文原版**，实现是给 iframe 带 `?lang=en` 重载、中文化层自行短路。**刻意不做「撤销翻译」的簿记** —— 重载可靠得多。实测来回切换均正常。
  - **卫星与航天任务改用本仓库既有的「Actions 定时生成静态数据」架构修好，不引入任何新服务。** 关键依据：上游 `/api/celestrak/<group>` 与 `/api/launches` 都是**透传**（TLE 纯文本 / LL2 的 JSON 原样），所以把文件**直接写到客户端已经在请求的那些路径上**，一行客户端代码都不用改。新增 `.github/workflows/globe_space_data.yml`（每日 05:20 UTC）+ `scripts/globe/fetch_space_data.py`。
  - **为什么非得静态快照**：CelesTrak **不发 CORS 头**，浏览器无法直连——这是上游 `server/providers/space/celestrak.js` 注释里写明的。**而卫星位置由前端 satellite.js 按 SGP4 实时推算**，所以 TLE 每日刷新一次，星点在图上依然是实时移动的，这正是真实卫星跟踪的做法。
  - **刻意只取六个精选分组（约 840 颗，约 180KB），不取 `active` 全集**（约 1.2 万颗、数 MB）：后者只是航天任务层的**可选**在轨匹配增强（上游注释 "optional active-orbit catalog"，失败仅记警告，已逐行确认 `.catch` 分支只打警告并返回 null），不值得每天往仓库塞几 MB。
  - **失败必须保留上一份，并有专门自测。** 规则第 13 条这条路径单独写了 14 项无网络依赖自测（`scripts/globe/test_fetch_space_data.py`，已接进工作流在抓取前跑）：HTML 错误页 / 空响应 / 行数非 3 倍数 / 行首标记错乱全部被拒，且**已有快照逐字节未被覆盖**，被拒写时不创建空文件，此前无数据时如实说明「此前也无数据」。
  - **更新时间上页面。** 新增 `apps/globe/status.json` 台账，包装页「数据来源」面板显示来源、更新时间、每日刷新、以及「部分失败时显示的是上一份有效数据」（规则第 6 条）。首次工作流跑之前状态为 `pending`，页面如实显示「快照尚未生成，此前这两个图层没有数据」，**不是笼统的「读取失败」**。
  - **顺带确认一个此前说错的点：地震图层本来就能用。** `src/layers/earthquakes/source.js` 里是浏览器直接 `fetch` USGS，USGS 发 CORS 头，不需要任何后端 —— 只是默认关闭需手动开启。上一条日志把它和需要代理的图层混在一起说了。
  - **仍然不可用的，逐条给了原因而不是一句「暂未开放」**：实时航班与船舶是秒级位置、无法用定时快照替代（船舶还需常驻 WebSocket + 私钥）；火点需 NASA 密钥；CCTV 是数十个源包 + 实时图片代理；交通流需计费密钥。**军事设施（Overpass）上游实测标注 `CORS *` 理论上可直连，但上游代理还做了几何简化、客户端解析的是简化后的结构，未验证故未接入** —— 没验过的不上。
  - **构建流程相应加固**：`apps/globe/app/api/` 不是构建产物，`build.sh` 重建时先暂存再恢复它（否则每次重建会删掉定时任务生成的数据）；自检新增「中文化层已注入」一条。
  - **测试自身的两个缺陷也修了，并把教训写进文档。** ① 上一轮那个 `hidden` 失效的 bug 是**看截图**发现的，程序化断言只读了 `element.hidden`（返回 true 看着是对的），已改为断言计算样式。② 本轮又踩一次同类问题：窄屏断言全落空，原因是**固定 sleep 等待不足**（软件 WebGL 下启动更慢）加上**用 `innerText` 断言**（对折叠元素返回空串）。改为轮询等待稳定状态 + 用 `textContent`，并按视口区分断言（窄屏下上游只渲染部分图层行，「9/9」这类计数只对宽屏成立）。验证脚本已入库为 `scripts/globe/verify.mjs`，三个坑写在文件头和文档里。
  - **卫星与航天任务已在真实网络上跑通并实测点亮。** 手动触发工作流后 7 个数据文件全部生成（提交 `38671c6`）：六个分组共 **833 颗**（去重后）—— `stations` 20、`gps-ops` 32、`glo-ops` 28、`galileo` 32、`geo` 567、`visual` 154，TLE 合计约 140KB；航天任务 **25 条**。浏览器实测两个图层点开后分别显示「卫星 833 · 刚刚」「航天任务 25 · 刚刚」，数字与文件逐一对应。`/api/celestrak/active` 的 404 是刻意跳过的那份全集，上游只记警告。
  - **发现并修掉一个真实的存储代价问题。** LL2 的 detailed 响应是紧凑**单行** JSON（1,002,517 字节）。单行文件每天换一次，**git 做不了行级 delta**，每次都得存一个全新的 1MB blob —— 而本仓库其他数据提交多是「1 insertion, 1 deletion」级别，这个比基线重得多。改为落盘前展开成多行（1.31MB / 34762 行），每天真正变化的只有少数记录对应的行。客户端走 `response.json()`，空白与它无关；HTTP 有 gzip，传输上基本抵消。**刻意不改用 `mode=normal` 省空间** —— 那会丢掉载荷与箭体回收细节，是拿功能换空间。重排放在校验**之后**，且重排抛异常时退回写原始字节，不因格式问题丢数据；自测因此从 14 项扩到 **20 项**。
  - **又修掉一个「规则只接进一半」的 bug。** 锚定正则第一版只接进了文本节点路径，**属性路径仍只查字典** —— 结果界面看着全中文，但图层开关的 `aria-label` 还是 `Satellites: ON`，屏幕阅读器读到的是英文。抽出共用的 `translate()` 让文本与属性走同一条路径后，16 项开关标签全部变成「卫星：开」这类，英文残留 0。验证脚本已专门加这条断言。aria-label 覆盖主要交互控件与常用独立标签，**不是全量**（上游有几十条长尾），文档里如实写明了这个边界与优先级理由。
  - **`api/` 保留逻辑实测生效**：重建时日志显示「已暂存现有静态数据 api/（7 个文件）→ 已恢复」，产物文件数 417 + 7 = 425。
  - **三视口最终实测 0 失败项**（1400 / 768 / 360），含 aria-label 断言。

- 2026-09-14，**全球态势地球上线（`/apps/globe/`，首页第 21 条）**，把开源项目 God's Eye View 的三维地球集成进站内，纯静态、无服务端、无密钥。**已部署。**
  - **定性先钉住：个人学习、非商业使用。** 上游代码是 MIT，但**MIT 不覆盖数据** —— 内置的 TeleGeography 海底电缆（712 条 + 1917 个登陆点）是 **CC BY-NC-SA 3.0**，商业不可用。因此包装页与应用子树**都不加载广告脚本**（仓库根有 `ads.txt`、首页含 AdSense），`robots.txt` 另加 `Disallow: /apps/globe/app/`。商业化红线共 5 条逐条写进 `docs/GLOBE_INTEGRATION.md`，并做成构建开关：`GLOBE_COMMERCIAL=1` 一键删除非商业数据集。
  - **不标 `LIVE`。** 本站启用的是 Esri 卫星底图、OSM 降级底图、USGS 地震、约 4300 处数据中心、704 座大坝、Natural Earth 命名区域（1046 陆地 + 292 海域）、海底电缆 —— 除地震外都是随包内置的静态数据，**标成实时就是假的**。
  - **不追求全功能，且把不可用的部分明确摆在页面上。** 上游有约 20 个服务端代理（`server/providers/local.js`），客户端写死同源 `/api/*` 调用**共 84 处、跨 31 个文件**；纯静态托管没有服务端，所以航班、船舶、卫星、火箭发射、火点、交通流、公共自行车、交通摄像头、电台、区域新闻、Google 真实感三维瓦片与语音控制**全部不可用**。包装页的「数据来源」面板分「本站可用 / 本站不可用（需服务端代理）」两栏列出，逐条给原因，不含糊成一句「暂未开放」。
  - **这些 404 是上游设计的生产路径，所以刻意不加静态 JSON 桩。** 依据是上游 `src/keySetup.js` 的注释：取不到 `/api/setup/status` 时密钥设置入口会自我移除（"a prod build (no endpoint) ... both the chip and the dialog are removed outright"）。加桩会把一个**写不了任何东西**的设置面板复活，比 404 更糟。
  - **构建不注入任何密钥。** 上游是 by design 把 `GOOGLE_MAPS_API_KEY` 与 `CESIUM_ION_TOKEN` 打进浏览器包的（`build/vite.js` 的 `define`，README 明说 devtools 可见）。构建脚本把两者置空，应用按无密钥模式启动（Esri World Imagery，失败自动降级 OSM），满足仓库规则第 5 条；自检另有一条正则扫描产物、检出疑似密钥就中止输出。
  - **上游假定自己在站点根目录，所以必须打子路径补丁。** 三类写死 `/` 开头的路径：`public/` 根级文件（`/logo.svg`、`/pin.svg`）、飞机模型 `/models/*.glb`、接口前缀 `/api/`。其中**模型路径同时用作查表键**（`src/data/modelVisualAnchor.js`），必须全局一致替换否则锚点匹配不上。`scripts/globe/patch-base.mjs` 从 `public/` 实际内容推导资产清单（上游新增文件不会漏），本次改写 **40 个文件（JS 37、HTML 3）**，并自检源码内再无残留。**刻意不碰上游入口 `index.html`** —— 其中 `/src/main.js` 与 `/style.css` 由 Vite 按 `base` 自行重写，手工替换会破坏构建。
  - **第一版补丁漏了 HTML 模板，是产物自检抓出来的。** 只扫了 `*.js`，而 `src/ui/templates/scene-chrome.html`、`hud-loading.html` 里还有 `/logo.svg` ×4 与 `/pin.svg` ×2。补丁范围扩到 `*.html` 后重跑通过。另外原先的 bash + sed 嵌套引号方案太脆，改写成独立 Node 脚本。
  - **`vite-plugin-cesium` 有个目录行为要修正**：它把 Cesium 静态资源拷到 `<outDir>/<base>/cesium`，而 `index.html` 引用的是 `<base>cesium/`。构建后须把该目录上移到产物根，脚本已处理并加断言（`dist/cesium/Cesium.js` 不存在即中止）。
  - **修掉一个 `hidden` 失效的真 bug，是截图看出来的，程序化断言没查出来。** 「进入地球」卡加载后仍浮在应用上面 —— `.gate` 自带 `display:flex`，**覆盖了 UA 样式表里 `[hidden]` 的 `display:none`**。补 `.gate[hidden]{display:none}`。测试当时只读了 `element.hidden` 属性（返回 `true`，看着是对的），**改成断言计算样式** `getComputedStyle(g).display === 'none'` 才真正覆盖住，验证口径已写进文档。
  - **「打开就能使用」分设备处理。** 桌面与平板（≥768px）自动加载，零点击；窄屏或浏览器报告省流量/慢速网络（`navigator.connection.saveData`、`effectiveType` 为 2g/3g）时先显示说明卡，**把 2.2 MB 首屏体积写在卡上**由用户决定 —— 不在移动数据上静默下载三维引擎。另有 WebGL 预探测，不支持时给中文说明而不是黑屏。
  - **三视口浏览器实测通过**（360 / 768 / 1280）：iframe 内 Cesium 初始化成功、canvas 分别 300×150 → 768×980 → 1280×756、进入卡计算样式为 `display:none`、无横向溢出、无 JS 异常、站内除预期的 `/api/*` 外无 404。数据来源面板 9 条来源、键盘可达、Esc 可关、`prefers-reduced-motion` 下不做过渡。
  - **体积与代价说清楚**：产物 **28MB / 417 个文件**（Cesium 14MB、内置数据与分包 12MB、飞机模型 3.2MB），首屏阻塞下载约 **2.2MB gzip**（Cesium.js 1.65MB + 主包 496KB + CSS 39KB）。产物入库使仓库从约 27.8MB 增至约 56MB；**升级上游会再加一份**，所以上游版本固定在 `844c252` 并要求升级时重跑四项验证。
  - **首页只动了必要的一处**：新条目插在「知命阁」之后，「你的想法」编号由 21 顺延为 22，其余 20 条未改；同步补了 `item.globe.*` 英文词条与 `sitemap.xml`。（另注意到首页原本就有两条都编号 `02`（标普500热力图、宏观雷达），**属既有问题，本次未夹带修改**。）
  - **有一项没能实测**：开发容器的出网策略禁止访问 `services.arcgisonline.com`、`earthquake.usgs.gov`、`api.adsb.lol` 等数据源域名（代理返回 `connect_rejected`），因此**底图瓦片与地震数据在容器内无法验证**，只验证到「应用正常启动、图层按失败路径优雅降级」。需在真实浏览器打开线上页面确认。
  - **第二阶段（活数据）已留好口径未实施**：需与应用同源的后端；主站 `www.ooglex.com` 与 apex 当前是 Cloudflare **灰云（仅 DNS）**、解析到 GitHub Pages 的 `185.199.108-111.153`，流量不过 Cloudflare，**所以 Worker Routes 挂 `www.ooglex.com/api/*` 不会触发**。可行路径与移植成本最低的五个图层（adsb.lol 航班 / Overpass 军事设施 / CelesTrak 卫星 / Launch Library 2 发射 / NASA FIRMS 火点，合计约 920 行上游参考代码，许可均可商用）记在 `docs/GLOBE_INTEGRATION.md`。**航班明确用 adsb.lol（ODbL）而非 OpenSky** —— 后者非商业授权，且上游注明在 live product 中调用其 REST API 可能需要事先书面协议。

- 2026-09-14，**B 档前端上线：SCRN 条件选股 / RV 相对估值 / FA 财务分析**，六项比率从真实的 SEC 报表项现算，436 家可筛可排可比。
  - **两个入口共用一张表，不重复造**：`screen.html` 同时是 `SCRN`（筛选=加阈值）与 `RV`（相对估值=和同业中位比）。四个分页：条件选股 / 同业对比 / 板块分布 / 覆盖面与口径。实测 436 家；PE 10–25 且净利率≥15 筛出 **54 家**，再加板块=金融剩 **21 家**，抽查各行都满足阈值。
  - **证券页那一格本来就留着**：菜单里 `15) 财务报表` 一直是置灰的「无来源」，数据到了就**点亮它，而不是另加第 20 页**。含报表原始项（营收/净利/EPS/权益两行/资产/负债）、六项比率与板块中位对比、两个日期。`16) 信用评级`、`17) 现金流表`、`18) 期权链` 仍无来源，**继续置灰** —— 接了基本面不等于都有了。
  - **数据核过才敢建页**：抽查手算全部吻合 —— AAPL PE `332.27/6.08 = 54.65`、PB `4880.2e9/88.19e9 = 55.34`；MSFT PB 9.42、净利率 36.0%；NVDA 净利率 55.85%。板块中位差异也合常识：金融 PE **18.04** vs 科技 **50.50**。
  - **但先修了一个跨期 ROE**：利润表挑到 `CY2024`（净利覆盖 366 家最好），资产负债表挑到 `CY2025Q4I`（资产覆盖 391 家）—— ROE 会是「2024 年净利 ÷ 2025 年末权益」，**混了两个时点**。净利率没问题（同为期间类同一期），PB 用最新账面价值也对。所以另取一次「与利润表同财年」的权益专供 ROE 当分母，多一次请求换一个口径自洽的 ROE；取不到就让 ROE 为 `null`，**不拿跨期的数凑一个**。契约两个方向都钉住：复算必须用同期权益，且**用最新一期权益算出来的 ROE 直接报错**。
  - **因此删掉了线上那份数据**（ROE 是跨期算的）。还没有页面读它，没人看到错数字；留着更糟 —— 将来某次坏运行被闸门拒绝会走「保留上一份」，保留的就是这份。**宁可没有，不要有一份错的当基线。** 本地留了副本（ROE 置空）用来验页面，没进仓库。
  - **页面上必须看得见的事，逐条摆出来**：两个日期（报表期末 + 价格日期，命中这批有 17 个不同报表期末，`2025-03-31` 至 `2026-02-01`，因为各公司财年不同）；**PB 与 ROE 的分母不是同一个数**；分母非正不给比率（18 家 EPS 非正、24 家权益非正）；缺值是 `null` 不是 0，给了阈值的项算不出来就直接落选而不是当 0 混进来；排序里 — 一律排最后（它不是「很小的值」）；池子是站内 436 家**不是全市场**；板块中位用中位数而非平均、样本不足 5 家不给、**不是行业标准值**；现金流/评级/股息/前瞻仍无来源。
  - **一个区别单独说清**：**有 CIK 但 us-gaap 下一项数据都没有**（外国私人发行人按 IFRS 递交 20-F），与「SEC 无此申报人」不是一回事 —— 实测台积电就是这一类，页面分开写，不含糊成一句「没数据」。
  - **修掉一个真的响应式 bug**：360px 下整页横向溢出 3px。原因是 `grid-template-columns:1fr` 等于 `minmax(auto,1fr)`，轨道会被内容的 min-content 宽度顶开。改成 `minmax(0,1fr)`，阈值条的列下限改成 `min(186px,100%)`，筛选条允许换行。
  - **契约扩到 668 条全部通过**（新增基本面前端专项：两个日期必须在页面上、PB 与 ROE 分母必须分别写明、缺值 null、分母非正、不是全市场、中位数理由、不是行业标准值、仍无来源的四项必须继续标 `na:1`、16-18 必须保持置灰、20-F 与「无此申报人」必须分开说、建表段不得手拼 `<a>`、基本面段必须显式收口否则是静默的 unhandledrejection、同业下限必须在模型层声明并导出）。
  - **新加断言逐条负向验过会触发共 18 项**。其中 **4 条第一版太松**、都是同一种毛病「子串在别处也出现」—— 今天第四次犯了，这次按「限定到代码块」和「查声明处而不是查名字」系统性收紧。另有 1 条断言画得太宽（禁掉了所有手拼 `<a>`，误伤了每个终端页都有的导航快捷链接），**改断言不改代码**。
  - **校验**：21 个 Python 校验器全绿；7 个浏览器套件全过；契约 668 条；响应式 10 档宽度 × 双像素密度 20 档全过；标准／专业双密度 × 三档宽度全过（对比度 16.7:1）；主题审计 0 页待处理；失败态两处（选股页与证券页 15）都正确说「未加载」且不影响其余窗口。构建：不适用（纯静态）。
- 2026-09-14，**主权利差上线（SOVR），顺带改掉注册表里一句写错的卡点**：监控页新增面板，两个视图 —— 相对任选基准国的横截面利差、当前利差最宽四国的月频利差历史。
  - **先说改掉的那句话，因为它比新功能重要**：注册表里 `BOND` 标的是「规划中」，卡点写着「`apps/bonds/` 只有数据文件，没有 index.html —— **数据在、页面没建**」。我本来打算照这句去建 `/apps/bonds/`，**先用浏览器核了一遍，发现那句话是错的**：35 条主权收益率早就在 `/apps/markets/` 的债券品类里按地区列全了（美洲4/欧洲25/亚洲3/大洋洲2/非洲1，实测点开欧洲组 26 行逐行有收益率、bp 涨跌、「月度收益率」标注与自己的数据日），每行还能点进自己的历史图（实测 `quote.html?kind=bond&symbol=IRLTLT01DEM156N` 八档区间画得出来）。**数据不是没展示，是那句卡点过时了。** 所以我改的是那句话，没有再建一张重复的水平表 —— 建了就是同一份数据在站内摆两遍。
  - **真正缺的是利差，这才是新做的东西**：站内此前没有任何国与国之间的利差（`CURVE` 面板那两条是**美债期限**价差，不是国别利差，两回事）。现在 `SOVR` 面板补上：基准国可从 35 条里任选（默认德国 —— 欧元区定价基准，且月频历史 398 期无内部空洞），实测以德国为基准南非 +573bp、瑞士 −266bp；换成美国为基准南非 +423bp、瑞士 −416bp（8.70−4.47=4.23pp ✓，0.31−4.47=−4.16pp ✓）。
  - **三条口径，都是「收益率不是价格」这一个坑的不同侧面**：
    1. **差值只报基点，不报百分比。** 收益率 2% → 3% 是「上行 100bp」；当成价格重基到 100 再报变动率会写成「+50%」—— 一个看着像真数、会被读成「价格涨了一半」的值。页面写明 `1bp = 0.01 个百分点`。
    2. **两个不同数据日的观测相减不是利差，是两个时点的混合。** 站内实测 31 国止于 6 月、欧元区与罗马尼亚止于 8 月、墨西哥止于 5 月、欧元区 AAA 曲线是日频 9 月 10 日。所以横截面**只在与基准同一个数据日的国家之间算**，其余 4 条逐条摘出、带上各自的日期写在页面上，不悄悄算进去。
    3. **虚线基线画在 0，不是 100。** 这是 `multiLine` 的一处真 bug：基线写死在 100（重基指数的起点），画利差时那条线毫无含义。改成按 `legendMode` 选 —— 重基指数画 100，绝对值序列画 0（**利差为负就是收益率低于基准、期限价差为负就是倒挂**）。两个方向都验过会各画一条。
  - **本轮取数失败的 9 行在表里逐行带「沿用上次」标记**（上游 `stale`），不和刚取到的混在一起看。契约特意钉住的是**表里那枚标记**而不是脚注里提一句 —— 第一版断言只查了「沿用上次」这四个字，我把标记删掉、留着脚注，它没拦住，于是收紧。
  - **上游一处元数据错标，如实指出而不是跟着错标**：`bonds/history.json` 的月频桶把 `frequency` 写成了 `"daily"`，而它的日期轴实测是逐月的 1993-05 → 2026-08（400 期，无非相邻月断点）。模型层按**日期轴本身**判定频率，并把这处不一致写在页面上。
  - **缺口真的断开，用真实数据验的**：墨西哥有 65 个内部空洞（234 个观测散在 2001-07→2026-05），画出来的 path 是 **60 个 `M` 段 + 174 个 `L` 段 = 234 个点**，正好等于有效配对数（连续空洞合成一段，所以是 60 不是 65）。不插值、不前向填充、不用邻月顶替。
  - **被我自己的契约拦了一次，改的是代码不是断言**：我在页面里手拼了 `<a href=C.detailHref(...)>`，契约报「链接标记只许由 render.nameCell 产出」。改用 `R.nameCell`。另外我又一次在 `textContent` 文案里写了 markdown 星号 —— 这次是自己加的扫描器先抓到的。
  - **校验**：契约扩到 **616 条全部通过**（新增主权利差专项 35 条：口径必须在 core 且必须导出、页面不得手搓相减 ×100、同期才能相减、跨期须摘出、只报基点、基点定义、表里须有 stale 标记、缺一边留空、选国规则须说明、摘出的国在历史里也排不进来、两处 abs 图例、基线按口径选、上游频率错标须指出、不重复已有水平表、BOND 那句过时卡点不得再出现）。**新加断言逐条负向验过会触发共 17 项**，其中 3 项第一版太松（子串在别处也出现）已收紧后重验。21 个 Python 校验器全绿；7 个浏览器套件全过；响应式 10 档宽度 × 双像素密度 20 档全过（30 行、无横向溢出）；标准／专业双密度 × 三档宽度全过（对比度 7.47:1）；主题锁验过三次都锁住深色；失败态三种（两份都挂／只挂 data／只挂 history）全部正确隔离 —— data 挂了表里 0 行并如实说读取失败，只挂 history 则横截面照常 30 行、只有历史视图说读取失败，其余 15 个面板与曲线均不受影响。构建：不适用（纯静态）。
- 2026-09-14，**基本面数据源定了：SEC EDGAR XBRL，管道 / 契约 / 工作流已上线（B 档闸门）**：你把选择权交给我，我选了美国政府的公开披露系统，而不是任何行情站或第三方的基本面端点。
  - **为什么是它** —— 四条理由里最重要的一条是：**它存在的目的就是向公众分发这些数字**，所以我不必去解释某家私营公司的当前条款，而条款解释正是这个无外网环境里我最不该代你做的判断。另三条：数字是公司自己递交的一手报表，不是厂商加工过的编纂成果，不涉及再分发别人的产品；比率全部由本站按写明的公式现算，口径是自己的、可复算（比抄一个别人算好的 PE 干净，因为别人的口径你未必知道）；SEC 的访问要求是**工程约束**（声明 User-Agent、限速）而不是需要解释的法律条款，两条都实现了。
  - **否决了什么、为什么**（一并记在册）：行情站的基本面端点 —— 「价格能用」不自动等于「基本面也能用、还能落盘再分发」，要断定这一点必须读它当前条款，而我核实不了，**不拿未核实的条款当依据**；第三方免费基本面 API —— 同样无法核实，且它们提供的是自己加工过的编纂成果。
  - **交付**：`scripts/fundamentals/adapter_sec.py`（唯一与源耦合的文件，换源只换它）+ `build_fundamentals.py`（算 PE/PB/PS/ROE/净利率/负债率）+ `scripts/validate_fundamentals.py` + `.github/workflows/fundamentals.yml` + `apps/companies/fundamentals-source.json`（选源与许可记录）。取数用 `frames` 而不是 `companyfacts`：后者一家一次调用、450 家就是 450 次每次几 MB，前者一个标签一个期间返回全部申报人，**七个标签 × 最多三个期间 ≈ 几十次调用**，CI 里跑得动。
  - **收进和其余行情管道同一套治理，而不是另开一条自由通道**。我第一版工作流是自己写的 `git add` + `git push`，跑完校验发现 `validate_market_workflow_governance.py` 全绿 —— 因为它的清单里根本没有这条管道。**这正是我这次会话里已经栽过一次的坑：一条可能匹配零个对象的检查不算检查。** 于是把它登记进治理：独立并发锁、只接受分支引用、生成前用远端 `FETCH_HEAD` 快进、路径守卫暂存、无变化不提交、推送被拒时 rebase 重试、诊断留 14 天。
  - **同目录、不同所有权，这是守卫真正要拦的情形**：`fundamentals` 与 `companies` 共用 `apps/companies/` 目录，但基本面只能动 `fundamentals.json`，公司榜的 `data.json` / `sp500.json` / 历史分片 / 标志图一个都动不了；**反过来公司榜也动不了 `fundamentals.json`**。用真实 git 仓库把两个方向都验过：越权时整体拒绝且暂存区留空，还原后只暂存自己那一个文件，无变化时返回空集。原有的越权测试用的是同目录下的 `index.html`（不同后缀），这里两个都是 `.json` 数据文件 —— 形状不同，所以单独钉住。
  - **新加的七条治理断言逐条负向验过**会触发：去掉生成前同步、绕过守卫直接 `git add`、去掉 rebase 重试、把 `vars` 改成 `secrets`、基本面越权拿公司榜的 `data.json`、公司榜反向拿 `fundamentals.json`、去掉 14 天诊断 artifact。另外 `SEC_CONTACT` 用的是**仓库变量而不是 Secret** —— 那个值本身要写进 User-Agent 发给 SEC，不是密钥；契约仍然禁止这条管道读取任何 Secret。
  - **三道保护闸，每道都单独验过**：① CIK 命中率低于 35%（实测喂 2.2% → 触发）；② 取数抛异常（模拟 429 → 触发）；③ 能算出比率的公司少于 50 家（**第一版测试其实先撞上了第一道闸**，我发现自己把覆盖率说高了，另写了一个隔离测试才真正证到这道：88.9% 命中但 0 个比率 → 有上一份则保留并退 0、没有则不写任何文件并退 1）。三道都是**保留上一份 JSON 不覆盖**，宁可数据旧，不可用半份数据洗掉好数据。
  - **分母非正时不给比率** —— 负权益的 PB、负 EPS 的 PE 不是「便宜」，摆出去是误导。实测负权益 → PB 为 `null`，负 EPS → PE 为 `null`；缺的字段一律 `null` **从不写 0**（0 是一个有意义的值）；`available=false` 的行必须带原因（非美申报人或只发 ADR）。
  - **逐条带两个日期**：`statementEnd`（报表期末）与 `priceAsOf`（价格日期）。这些比率是「今天的价格 ÷ 上一期报表」，报表季/年频、最长滞后数月 —— 只标一个日期会让人读成当前值。
  - **联系邮箱不写进仓库**。SEC 要求 User-Agent 带联系方式，那是你的个人信息：改为从仓库变量 `SEC_CONTACT` 读，没设就直接失败并给出设置方法，**不偷偷用默认值去撞 SEC 的限流策略**。契约里有一条扫描：`fundamentals-source.json` / adapter / 工作流里一旦出现具体邮箱，校验失败。
  - **「未核实」这件事写进了数据本身**：`verification.status` 如实写成 **`reasoned-not-fetched`** —— 上面的条款判断是依据「这是政府公开披露系统」这一性质**推定**的，不是逐条读过当前条款页（这个容器没有外网，SEC / FRED / Yahoo / stockanalysis 实测全部返回 000）。契约专门盯着这个字段：**谁把它改成 `verified`，校验就失败**，除非真去核过并同步更新记录。已验证该断言会触发。
  - **需要你做三件事**：① 设仓库变量 `SEC_CONTACT`（Settings → Secrets and variables → Actions → Variables）；② **手动跑一次 Fundamentals 工作流**看日志与产出 —— 工作流**刻意只有 `workflow_dispatch`、没有加进 `scheduler.yml` 的每日轮转**，因为这条管道的第一次真实运行谁都没看过；③ 核一下 `verification.ownerShouldConfirm` 那两条。
  - **前端刻意还没接**：`fundamentals.json` 还不存在（管道没跑过），所以 FA / RV / EQS 那几页一个都没建。仓库规矩是「缺数据源就写缺哪一条，不先画空壳」—— 数据跑出来是真的，页面我再建，那时列里是真数字而不是一片「无来源」。
  - **校验**：`validate_fundamentals.py` 分两段 —— 选源记录 16 条（数据文件不存在时**跳过而不失败**，因为管道是手动触发的，owner 还没跑第一次时它不该把 CI 弄红）、数据 33 条（喂桩数据全过）。逐条验过它会触发：把缺值填成 0、给负权益一个 PB、把 `verification.status` 改成 `verified`。**21 个 Python 校验器全绿**（含 `validate_market_workflow_governance.py` 收入新工作流后仍绿）；`validate_terminal.py` 571 条全部通过。构建：不适用（纯静态）。

- 2026-09-14，**自定义篮子指数上线，A 档七个包全部做完（A 档第 7 包）**：比较页 18) 分页，用已选标的组一只加权篮子，和成分画在同一张图上比。
  - **两条口径必须先说清，否则这条线会被当成指数读**：
    1. **固定权重、不再平衡** —— 权重在基期一次性施加，之后各成分自行涨跌，等于「基期按这些权重买入后一直持有」，与每日或每月再平衡的结果不同。
    2. **只在全部成分当天都有值时才给点** —— 少一个成分就留空、折线断开。缺成分时按剩下的权重重新归一化会**悄悄换成另一只篮子**，所以不做；本窗口内因此跳过了多少天写在页面上。
  - 权重自动归一化（相对值即可），有「等权」与「清空重置」两个按钮。实测等权 NVDA +14.8% / MSFT −2.9% / ^GSPC +13.7% → 篮子 **+8.5%**（(14.8−2.9+13.7)/3 = 8.53 ✓）；改成 8:1:1 后归一化为 80/10/10 → **+12.9%**（0.8×14.8 − 0.1×2.9 + 0.1×13.7 = 12.92 ✓）。篮子与成分的回报、年化、波动、最大回撤同表并列，篮子那行琥珀描边。
  - **权重存 localStorage，只存这台浏览器、不上传**，页面写明。读写一律 try/catch；实测把 `localStorage` 改成抛异常后，篮子照常画出四条线、不抛未捕获异常，并在页面上说明「改动只在本次会话有效」。另写明篮子不含交易成本、税费与分红再投资，且**不是任何指数或产品**。
  - **修掉一条会假失败的测试**：交叉汇率那条我把「推导与直盘差 +0.50%」写死进了断言，数据一刷新就变成 +0.09%，测试立刻红。改成只断言机制（有对账、有带符号的百分差）。**顺带这个变动本身印证了页面上的说法** —— 那个差就是两条腿快照时点造成的，会随时点浮动，不是哪一边算错了。
  - **校验**：契约扩到 **571 条全部通过**（新增篮子专项：不再平衡声明、缺成分不重新归一化的理由、只存本机、不含成本、非指数或产品、localStorage 必须 try/catch、存储不可用时的说明）。20 个 Python 校验器全绿；13 个浏览器套件全过；响应式四页 × 双密度 × 九档；失败态与主题三套全过。构建：不适用（纯静态）。

- 2026-09-14，**横截面汇总与交叉汇率上线（A 档第 4 包）**：监控页两个面板各加视图切换，都加宽到双列。
  - **交叉汇率矩阵（外汇面板 → 交叉汇率）**：8×8（USD/EUR/JPY/GBP/CHF/CAD/AUD/CNY）。站内 22 条外汇里只有 **EURJPY、EURGBP 两条真直盘**，其余格子都是由两条美元腿推导的 —— 矩阵里 42 格标为推导并弱化显示，悬停写明「由两条美元腿推导，非可成交报价」。
  - **顺手把一个真实误差摆出来，而不是藏起来**：凡站内另有直盘的格子带 `*`，把推导值与直盘对账。实测 **EURJPY 推导 178.14 / 直盘 177.25，差 +0.50%**；EURGBP 推导 0.8574 / 直盘 0.8579，差 −0.06%。页面写明「这个差是两条腿快照时点不同造成的，不是哪一边算错了」。
  - **指数贡献（横截面汇总 → 指数贡献）**：TOP 8 与 BOTTOM 8，贡献 = 市值权重 × 当日涨跌（百分点）。实测推动最大 AMD +0.163pp、META +0.149pp，拖累最大 NVDA −0.347pp、MSFT −0.154pp，这 383 家加权合计 −0.936pp。每行可点进走势详情。
  - **口径写死三条**：站内有 sp500 标记且市值与涨跌齐全的只有 **383 家，而标普 500 实际 500 家**；权重是在这 383 家内部算的（合计 100%）；站内**没有官方指数除数**，也未做自由流通股本调整。所以它是「站内这批的市值加权近似」，**不是官方指数贡献** —— 契约逐条拦。
  - **国别与板块（横截面汇总 → 国别与板块）**：按每行自带的 country / sector 汇总只数、市值、市值占比、涨跌家数与中位当日。实测美国 373 家占池内市值 80.8%、英国 16 家 2.8%、台湾 1 家 2.7%。写明池子是站内 450 家（今天市值前列的上市公司）**不是全市场**，占比在池子内部算，中位当日用**中位数而不是平均**（一家极端波动不该带偏整组），未标注的归入「未标注」不猜。
  - **校验**：契约扩到 **555 条全部通过**（新增横截面与交叉汇率专项：近似口径四条、非全市场、中位数理由、推导与直盘必须区分、非可成交报价、对账差值与「不是算错」的说明）。20 个 Python 校验器全绿；14 个浏览器套件全过；两个面板加宽后响应式四页 × 双密度 × 九档重跑全过；失败态与主题三套全过。构建：不适用（纯静态）。

- 2026-09-13，**收益率曲线三视图上线（A 档第 5 包）**：监控页的 CURVE 面板从「只有当前形态」扩成三个视图 —— **当前形态 / 随时间 / 期限价差历史**，面板改成双高给图留出地方。
  - **数据本来就在，是模型层把它丢了**：`macro-radar/curve.json` 里有 11 个期限 × 260 天的逐日序列，还有两条利差各自的 260 天序列和 `inverted` 标记。`overview.js` 原先只取了当前值与利差现值，历史整段扔掉。现在带上来。
  - **随时间**：把最新 / 1 月前 / 3 月前 / 6 月前 / 一年前五个日期上的曲线形态画在同一张图上（回看点按交易日近似取，标签写实际日期）。身份靠**线尾直接标日期**、最新那条抬到琥珀，其余灰 —— 与叠加图同一条规矩，不用颜色编码「这是哪一天」。某期限当日无观测就在那一点断开，不插值、不用相邻期限顶替。页面写明**横轴是期限不是时间**，这是最容易误读的地方。
  - **期限价差历史**：两条利差的 260 天序列，单位百分点，并给出**具体倒挂天数** —— 本窗口内 10Y-2Y 倒挂 0/260 天、10Y-3M 倒挂 9/260 天。「低于 0 即倒挂」写成文字，不只靠颜色。同时写明这只是 260 个交易日的窗口，**不是历史全区间**。
  - **修掉一个会显示出无意义数字的 bug**：`multiLine` 的图例原本假设序列是「重基到 100 的指数」，所以变动 = 末值 − 100。拿它画利差（百分点，0.39）就算成 **−99.6%** —— 一个毫无意义却看着像真数的值。新增 `legendMode:"abs"`：直接报首值→末值与绝对变动并带单位，现在图例读作「10Y-2Y 0.65 → 0.39pp −0.26pp」。契约加了断言拦这条。
  - **校验**：契约扩到 **535 条全部通过**（新增曲线专项：模型必须带历史、三视图与 aria-pressed、随时间只用两色且不得用涨跌色、线尾必须标日期、横轴说明、倒挂文字说明、非全区间说明、绝对值序列必须走 abs 图例口径）。20 个 Python 校验器全绿；14 个浏览器套件全过；面板改双高后响应式四页 × 双密度 × 九档重跑全过；主题三套全过。构建：不适用（纯静态）。

- 2026-09-13，**13F 持股结构反查上线（A 档第 6 包）**：证券描述页 19) 分页（菜单里原本置灰的「持股结构」），回答「站内收录的机构里谁持有这只票」。
  - **覆盖面先算清楚再上**：站内每家只收录**前 10 大持仓**。实测 66 家（59 家机构 + 7 家主权基金）共 **629 条仓位，其中只有 343 条能解析出代码**（另 286 条是 Chubb、Western Digital、ETF 看跌期权这类，数据源没给代码，按代码反查覆盖不到）。而这些机构自己申报的总仓位是 **47,832 条** —— 站内这点只占 **0.72%**。
  - **所以页面顶上第一句就是**：「这里没出现，不等于该机构没持有。」COHR 就是这种情形 —— 它不在任何一家的前 10 大里，页面写的是「不在站内收录的这 66 家的前 10 大持仓里。这不代表没有机构持有它」，**不是**「没有机构持有」。
  - **13F 本身的口径照搬数据源的 note**：季度披露、最长滞后 45 天、**只含美股多头** —— 不含空头、债券与海外持仓，所以它看不出这家机构的真实净敞口。另外澄清一处最容易误读的：「占其组合」是该仓位在这家机构申报组合里的权重，**不是它占本公司股本的比例**。
  - AAPL 实测列出 12 家：伯克希尔 22.04%、韩国投资公司 5.69%、挪威主权基金 5.50%…… 本季加/减/新建按数据源标记显示，未标注的留空不猜。
  - **修掉一个会静默失败的 bug，并补上测试的盲区**：我在证券描述页用了 `set(...)`，但那个别名只在比较页里有 —— 于是 promise 里抛 `set is not defined`，变成 **unhandledrejection**，`pageerror` 监听抓不到，页面只是空着、测试全绿。两头都补：页面上给那段加了显式 `.catch` 把错误摆出来；**22 个测试脚本统一加上 console 错误捕获**，这类静默失败以后会被抓到。契约也加了一条要求那段必须有 `.catch`。
  - **校验**：契约扩到 **516 条全部通过**（新增持股结构专项：覆盖面百分比、「没出现 ≠ 没持有」、前 10 大限制、无代码仓位计入覆盖面、13F 三条口径、占比澄清、免责、必须有 `.catch`）。20 个 Python 校验器全绿；12 个浏览器套件全过（含 13F 源阻断：持股结构如实报失败、本页报价与走势照常）；响应式四页 × 双密度 × 九档；主题三套全过。构建：不适用（纯静态）。

- 2026-09-13，**季节性上线，并查清了月线数据的一个大坑（A 档第 3 包）**：比较页 17) 分页，按日历月汇总月线环比。
  - **先纠正我自己的一个说法**：之前把这 5 片月线记成「站内一直没用过」，不对 —— `quote.html` 早就在用它们画 5 年 / 10 年 / 25 年 / 全区间走势（`finance-terminal-quote.mjs` 的 `monthlyPoints`）。没用过的是新终端这几页。
  - **月线比想的厚得多**：449 条公司序列，中位 **399 个月（33 年）**，最长 **777 个月**（MMM / IBM / HON / GE 都从 1962-01 起，64 年）。跨资产另有 136 条。形状与日线不同 —— 是 `{start:"1999-02", closes:[…]}` 而不是共享日期轴。
  - **但这里有个会算出假数的坑。** 月线文件自己的 note 写着「数据源对超长区间会自行降采样，部分公司的早年只有季度末观测」。实测 MMM：从 1962-01 起共 **339 个观测**，其中 **219 个间隔是 3 个月**，真正相邻月只有 **119 对、起于 2016-10**。连 **^GSPC 也一样** —— 跨 1984-12 起、248 个观测，但相邻月只有 120 对、起于 2016-09，另有 127 个非相邻间隔。**跨着季度算出来的不是月环比，是季环比。** 所以 `core.monthOverMonth()` 只在日历上真正相邻的两个月都有收盘时才给数，其余一律不计；契约里锁死这条。
  - **所以页面把「跨了多久」和「月度样本有多少」分开讲**：季节性网格旁边配一张逐条覆盖面表 —— 序列区间 / 观测数 / 相邻月对（折成年）/ 逐月观测起于 / 非相邻间隔。MMM 那行写的就是「1962-01 → 2026-09、339 个观测、相邻月 119 对≈9.9 年、逐月起于 2016-10、非相邻 219」。**NVDA 是例外**：331 对相邻月、27.6 年、0 个非相邻间隔 —— 它的季节性才是真有样本的那种。
  - **格里印中位数不印平均**：十来个观测里一次极端月能把平均拉得面目全非。悬停给平均、正收益占比与样本年数。每月样本不足 **8 年**（`MIN_SEASON_YEARS`）只写 `n=`，不给数。染色按 ±5% 归一、透明度上限同为 0.60，数字一律印在格子里。
  - **另外两句必须写的**：这是**描述过去，不是对未来的预测**；可选池是今天按市值排前列的公司，长期统计天然带着**「活到今天」这个条件**。两句都在页面上，契约也拦。
  - **校验**：契约扩到 **502 条全部通过**（新增季节性专项：`monthOverMonth` 必须有相邻月判断、样本下限、格里必须是中位数、覆盖面表必须存在、降采样与生存者偏差的说明、月线 5 片＋跨资产月线齐备）。20 个 Python 校验器全绿；响应式四页 × 双密度 × 九档；失败态四页＋单源三例；主题三套全过。构建：不适用（纯静态）。
  - **同一个错犯了第二次，所以做成了检查**：口径说明里又写了 markdown 星号（`textContent` 会把 `**…**` 原样显示成字面量）。契约新增一条扫页面字符串里的 `**`，并**验证过它真的会响** —— 把星号放回去，断言立刻报出那一行。

- 2026-09-13，**相关性矩阵与贝塔回归上线（A 档第 2 包）**：接在比较页的 15) 与 16) 两个编号分页上（菜单里原本置灰的那两项），复用同一组已选标的 —— 选完直接看相关性和 beta，不用再选一遍。
  - **统计口径三条，都落在 `core.js`**：`dailyReturns()` 只在「相邻两个交易日都有收盘」时才算日收益（跨着缺口算出来的不是「日」收益，所以缺口前后那两个都不算）；`pairCorr()` 皮尔逊，只取两边同一天都有收益的样本；`regress()` 对基准的最小二乘。**逐个对过已知答案**：自身相关 1.000000、完全反向 −1.000000、自身回归 beta=1 R²=1、2 倍波动 beta=2.0000、30 天样本被拒。
  - **短样本一律不给系数**：`MIN_PAIRS = 60`。重叠不足就在格子里写 `n=实际天数`，不给数 —— 三十天的相关系数是噪声。契约里锁死这个下限不得低于 60。
  - **矩阵染色用涨绿/跌红双极，零点不染色**：相关系数的正负本身就是「同向/反向」这个方向，正好落在终端既有的涨跌语义上，没有引入新的颜色含义。**数字一律印在格子里**，颜色只是辅助。染色透明度上限 **0.60** —— 实测 α=0.65 时绿底上的白字只剩 4.6:1，0.60 留余量（绿 5.8:1 / 红 6.8:1）。契约会拦过高的透明度。表头带 `scope`。
  - **Alpha 的口径写死了**：站内没有日频无风险利率序列，所以它是「相对 beta×基准的超额」，**不是 Jensen alpha** —— 页面与口径表都这么写，契约也拦。同时给 R²：低 R² 意味着那个 beta 参考价值有限。各标的按本币计价，与基准币种不同的那些，beta 里混了汇率变动，也写明了。
  - **抽查了一个可疑的圆整数**：MSFT 对标普的 beta 显示 1.00，看着像 bug。用 Python 从原始文件独立复算 —— NVDA 1.8858（页面 1.89）、MSFT 0.9976（页面 1.00），是真巧合不是缺陷；而 MSFT 的 R² 只有 0.138，这正是把 R² 摆进表里的理由。
  - **校验**：契约扩到 **478 条全部通过**（新增相关/回归专项：口径函数必须来自 core、页面不得手写皮尔逊或最小二乘、最小样本下限、每格必须印数字、表头 scope、染色透明度上限、Alpha 与 R² 与汇率口径、相关不等于因果）。20 个 Python 校验器全绿；响应式四页 × 双密度 × 九档；失败态四页＋单源三例；对比度、逐链接落地、分片、主题三套全过。构建：不适用（纯静态）。
  - 过程中修掉两处自己的问题：口径说明里混进了 markdown 星号（`textContent` 会原样显示成 `**…**`）；以及我先写错了一条断言 —— 要求「比较页里必须出现 `pairCorr`」，但它是在 `render.corrMatrix` 里调的，那才是对的位置。**改断言去查真正要拦的东西**（页面里不得出现手写的皮尔逊/最小二乘），不是改代码去迁就错断言。

- 2026-09-13，**COMP 多标的比较页上线（A 档第 1 包）**：`/apps/finance-terminal/compare.html`，四个编号分页 —— 11) 归一化叠加比较（＋小倍数带）、12) 价差与比值、13) 回撤、14) 区间总回报。可选 **450 家公司 + 133 个跨资产标的**，最多同时比 6 条，地址 `?syms=NVDA,MSFT,^GSPC` 可分享可回退。
  - **必须按日期对齐，不能按下标** —— 这是开工前查出来的硬事实：公司榜的轴是 2025-11-11→2026-09-11，跨资产是 2025-11-14→2026-09-12，**交集只有 257 天**。按下标叠出来的线整体错位几天，图是假的。`core.js` 新增纯函数 `alignSeries()` 按日期字符串对齐到并集轴，某天无观测就留 null。
  - **共同窗口**：起点取各条「首个有效点」里最晚的，终点取各条「最后有效点」里最早的；窗口不足 6 个交易日就不比较。再把每条按自己在窗口内的第一个有效收盘重基到 100（`rebase()`）。各条实际基期可能差几天（休市日不同），逐条在页面上写出来。
  - **查出一处会让图看起来坏掉的数据形状**：公司榜的 260 天轴里**含 41 个周日**，股票那天不开盘、值全是 null，于是每条股票线每周断一次、看上去像虚线（有效点只有 206/259）。`alignSeries` 改为把「这几条都没有观测」的整列去掉 —— **去空列不是补数据**：某天只有部分标的有值时，没值的那条依然留空、折线依然断开。去掉了几列写在页头（本例 263 天去掉 54 天）。线现在是连续的，有效点 206/206。
  - **身份靠标签，不靠颜色**：本终端数据区的颜色只承载涨跌方向与风险档位。按 dataviz 的调色板跑过验证 —— 避开绿/红/琥珀/黄四族后只剩两格能用，而**蓝与紫在色盲模拟下 ΔE 只有 1.9**（正常视觉 9.8，硬门槛 15），六条线根本不可能靠颜色分开。所以：上下文线一律 `--t-dim`（5.63:1），聚焦那条抬到 `--t-cmd-line`（13.48:1）并画在最上层，**每条线尾直接标代码**并做避让；点小牌子切换聚焦哪一条。旁边再配一条**小倍数带**（共用纵轴、一图一线、身份靠标题）—— 这是「序列多到颜色分不开」时的正解。契约里加了断言：叠加图里出现 `--t-up`/`--t-dn`/涨跌色即判失败。
  - **单源隔离**：某一条取不到序列，不该把整次比较拖死。改为把它摘出来、在图下写明原因（`XXX 已从本次比较摘出（…）`），剩下的照比。标的表取不到时那一整类会从选择器里消失，所以页脚逐次写明「可选 N 家公司 + M 个跨资产标的」以及是哪一类整类不可选。实测阻断跨资产历史：3 个牌子、2 条线、页脚写明「状态 部分缺失；读取失败」。
  - **逐项写明口径**：各标的按本币计价、未做汇率换算（比的是本币回报）；跨资产里的加密标的是 24 小时口径，与股票当日收盘不同；序列是收盘价、未做分红再投资调整；回撤是**本共同窗口内**的口径、不是标的历史最大回撤；窗口不足一季不给年化；日波动率需要 20 个以上相邻交易日对，不足不给。成交量站内无来源、不显示。
  - **校验**：新契约扩到 **458 条全部通过**（新增第 14 节「多标的比较的对齐与归一化」：三个口径函数必须来自 core、两条管道日期轴仍不相同（相同了就得改口径说明）、不插值与去空列的说明、本币/加密/分红/回撤口径、叠加图不得用涨跌色编码身份、线尾标签必须避让、单源隔离与失败措辞一致）。20 个 Python 校验器全绿；响应式**四页** × 双密度 × 九档全过；失败态四页全过＋单源阻断三例全过；对比度、逐链接落地、分片、主题三套全过。构建：不适用（纯静态）。
  - 过程中修掉自己写的三处：一个拼错的选择器 `[data-src="ret""]`（会抛异常）、`#q-meta` 一直停在「读取中…」、以及失败措辞用了「没取到」而站内其余页都是「读取失败」—— 后者是失败态检查抓出来的，**改页面用回站内措辞，没有放宽检查**。

### 修改

- 2026-09-14，**把 registry 里其余「规划中」条目的卡点逐条对着数据核了一遍，并把核法写进文档**：`BOND` 那句被发现写错之后，我没假设只有它一条错。逐条核的结果是其余五条当时都还成立 —— `PORT` 全站搜 `positions`/`avgCost`/`qty` 只命中 `asset-ranking` 的 `qty`，而那是**资产类别的全球存量**（黄金吨数一类）不是持仓；`QUOT` 搜 `bid`/`ask`/`volume` 一个没有；`OPTN` 搜 `strike`/`impliedVol` 一个没有；`SWAP` 看 `bonds/data.json` 的 12 个逐条字段里确实没有票息、付息频率、到期日；`FLOW` 无相关目录。核法做成一张表写进 `docs/TERMINAL.md`，下次直接重跑。
  - **写下来的理由**：卡点是「当时的事实」，数据一变就可能过时，而**过时的卡点比没有卡点更坏** —— 它会让人照着一句错话去建一张重复的页，我这次就差点照着建。所以动手前先核，别照着表干活。
- 2026-09-13，**把旧终端上新终端还没有的两块补齐：地缘风险定价迁入，品类分布以汇总面板接入**：
  - **地缘风险定价（真的缺，已迁入）**：复用 `finance-terminal-geo-risk.mjs` 的 `buildGeoRisk()` —— 那是个干净的纯函数模块，有自己的契约（`validate_finance_terminal_geo_risk.mjs`：打分边界、区间中点落 50 分、超界取端点、**缺值不得被当作 0**、观测窗口过短不得给百分位）。**只复用模型，不复制打分逻辑**；契约里加了断言，监控页出现 `energyAxis`/`linearScore`/`percentileScore` 任一实现即判失败。
  - 渲染换成新终端的表格与四档信号，**不搬旧模块自带的圆形表盘** —— 规格书要求用表格替代仪表盘。五档等级（低／偏低／中性／偏高／高）中文标签照原样显示，颜色只做辅助，不是唯一编码。
  - 四条轴各 25% 等权：能源溢价（布伦特近一月，±15% 线性映射）、避险需求（黄金减标普 500 的近一月差）、波动率制度（宏观雷达信号取反）、金融压力（OFR FSI 的站内百分位）。**任一条缺失即不给等级** —— 实测分别阻断 OFR / 宏观雷达 / 跨资产三个源，三次都如实显示「不给等级」并写出缺的是哪条轴、为什么缺，没有降级成一个凑出来的分数。页面上写明它「不统计、不解读地缘政治事件本身，也不使用任何 AI 生成的文本作为数据来源」。
  - 数据源新终端本来就在加载，只在 `overview.js` 的 `raw` 里补了 `macro`（模型要的是原始形态：`signals` 数组与 `fsi.spark`，不是归一化后的）。
  - **品类看板（其实不缺）**：核对下来 `apps/markets/` 那一页有与 legacy **完全相同的 8 个 board id**，它就是看板本体，新终端早已通过 `GMKT` 链向它。再在终端里嵌一份等于造第二套事实来源（仓库规则明确禁止）。改为在监控页加一个**品类分布汇总面板**：133 个标的按股票 64 / 商品 36 / 外汇 22 / 债券 11 汇总只数、涨跌宽度、无值数与中位当日涨跌，从终端已加载的跨资产管道现算，不另取数，并链向完整看板。契约里加了断言：监控页出现 `board-tabs`/`board-panel`/`board-live` 任一 id 即判失败。
  - **关于退役 legacy**：不做。`validate_finance_terminal.py` 除了那 129 条页面断言，还覆盖**数据管道与适配器**（asset-tracker / macro-radar / econ-calendar / fear-greed / ofr-monitor / whats-latest / companies 的取数、健康度、失败保留、单源隔离），而这些正是新终端读的数据。删掉它等于连新终端的数据覆盖一起删。legacy 页已 noindex、不在导航、不在 sitemap，留着成本是零，而它的契约在替新终端看着数据管道。
  - **校验**：新契约扩到 **255 条全部通过**（新增迁入两块的专项断言）；旧契约 5 个校验器全绿；响应式三页 × 双密度 × 九档宽度全过；失败态全源与四源单独阻断全过，**另加缺轴专项：三条轴分别缺失时都不给等级**；功能校验三页全绿。构建：不适用（纯静态）。
  - 过程中修掉一处：监控页装配漏了 `fmt` 别名，品类分布一渲染就抛 `fmt is not defined`（被失败态断言抓到，因为它把整个 `.then` 拖进了 catch）。

- 2026-09-13，**新版金融终端取代现有终端上线**：外壳与数据系统合并为一套 `assets/terminal/`，三个页型接到 `/apps/finance-terminal/`，改版前那一页移为 `legacy.html` 并保留可用：
  - **合并后的代码层 `assets/terminal/`（三页共用）**：`core.js`（公共口径：取数与单源失败隔离、格式化、出处行、Z 值与分位阈值、真实交易时段、转义）、`overview.js`（横向模型：12 个站内 JSON → 跨品类总览）、`security.js`（纵向模型：单标的收盘历史／盘中／采集健康 + 榜单）、`render.js`、`registry.js`、`chrome.js`、`behavior.js`、`terminal.css`。
  - **口径从两份变一份**：合并前 `ds/feed.js` 与 `chrome/data.js` 各写了一遍 `soft` / `fmt` / `isNum` / `statusZh` / `UNAVAILABLE`。两份当时输出恰好一致（实测 8 个数逐字相同），但那是巧合不是设计。**合并前后逐字段比对：横向模型除新增 `note`/`count`/`realtime`/`win` 四个出处字段外零差异，纵向模型 `loadSecurity`（98KB）与 `loadTrends`（465KB）逐字节一致。**
  - **顺手修掉一个真 bug**：美国夏令时结束边界原写成 11 月第一个周日 07:00 UTC，正确是 02:00 EDT = 06:00 UTC。一年 8760 个采样点逐点比对只差这一个小时，NY 时钟原本会多显示一小时。
  - **三个页型**：`index.html` 终端监控（13 个功能面板等尺寸墙，外壳的彩色功能键条顶替了左栏，省 216px）、`security.html` 证券描述（报价头 + 四个编号分页 + 编号菜单 + Quick Links）、`trends.html` 榜单与趋势（子标签 + 橙色筛选条 + 编号行 + 相对强弱 + 60 日迷你走势）。
  - **命名与组件去重**：全部 `.t-` 前缀一套。合并时撞名的三处**显式改名而非靠后者覆盖** —— 外壳的命令行容器改 `.t-cmdbar`（`.t-cmd` 仍是输入框）、建议功能条改 `.t-sugg`（`.t-foot` 仍是页脚）、横滚容器改 `.t-scroll-x`（`.t-scroll` 仍是窗口修饰符）；两套表格组件删掉外壳那套，只留带双密度与四级字号的 `.t-tbl`。合并过程中抓到并修掉：外壳的 `button` reset 随 `:root` 一起被剥掉，导致外壳按钮露出浏览器默认浅灰底；编号行的单元格类与数据区既有的数字工具类 `.t-num` 撞名。
  - **入口与收录**：首页两处入口、markets 页、sitemap 全部指向新终端（sitemap 新增三条）；中英文描述同步更新。`quote.html` 行情详情、`terms.html`、`privacy.html`、33 个 `.mjs`、`app.js`、`data.json` / `readiness.json` 数据管道**一律未动**；`apps/markets/` 与 `quote.html` 的既有契约保持成立。
  - **主题**：终端四页锁深色（专业终端本身是深色语言），页面上主题选择器仍在并显示锁定说明；给它留了正式插槽，不再浮在标签条上。

### 修复

- 2026-09-14，**管道跑通了，但产出的数据是坏的 —— 三个 bug 加一层缺失的闸门**：第四次运行成功、自动提交了 `fundamentals.json`（249 KB，436 家有数据）。**但我核了一遍数字，发现基本不能用**，而我的闸门把它放过去了。
  - **PB 中位数 4.6e-09** —— 单位不匹配。站内 `marketCap` 写的是**十亿美元**（`build_companies.py` 里是 `round(cap_usd / 1e9, 1)`），SEC 的权益是原始美元，**而这件事没有在任何 JSON 里声明**。AAPL 算出 `5.5e-08`，正确值是 `4880.2e9 / 88.19e9 = 55.3`。现在显式换算，并且在闸门里**断言这个假设本身仍然成立** —— 哪天上游改成原始美元，断言先炸，而不是静默产出错 9 个数量级的比率。
  - **PE 一家都没有** —— URL 的单位串写错。frames 把 `/` 写成 `-per-`，每股收益该是 `USD-per-shares`；我写了 `USD/shares`，那个斜杠把路径切断，每个期间都 404，这个标签压根没进 `periodsUsed`。
  - **PS / ROE / 净利率只有 13–17 家** —— 期间被少数早报公司劫持。现在是 9 月，只有非日历财年的公司报了 2026 年报；我的循环是「撞上第一个有任何覆盖的期间就停」，于是选中只覆盖 12 家的 `CY2026`，把能覆盖几百家的 `CY2025` 整整跳过。改成**按覆盖面挑最好的一期**，并加了 25% 的覆盖下限；**同类标签强制共用一期** —— 否则营收来自一个年度、净利来自另一个年度，拼出来的利润率是假的（契约现在也逐条拦这个）。
  - **顺手补一个还没发作的坑**：非美元公司的 `price` 记的是**上市地本币**（`data.json` 的 note 自己写明了），与美元 EPS 相除得到的不是 PE。当前 498 家美元 + 沙特阿美(SAR) + 三星(KRW)，后两家没有 SEC 数据所以还没被污染 —— 逐行按 `priceCur` 挡住。
  - **真正该反省的是闸门**：三道闸只问「取到没有」「覆盖率塌没塌」「至少有一个比率」，**不问「这些数字像不像真的」**。`withRatio=372` 达标，靠的是 `debtToAssets`（284 家，唯一算对的）和一堆量级错到 1e-9 的 PB 凑数。所以加了第四层：**逐项覆盖下限** + **中位数合理区间**（区间给得很宽，拦的是整体性的单位/口径错误，不替读者判断某家公司贵不贵）+ **PE 全空单独点名**。契约直接复用 build 里的同一套常量与函数，**不抄第二份** —— 抄一份迟早对不上，对不上时没人知道该信哪个。
  - **拿真实跑出来的那份坏数据喂新闸门，6 条问题全部命中并拒绝落盘**。又做了个反证：只把单位改对（PB/PS ×1e9），中位数那两条消失、覆盖面与 PE 那四条仍在 —— 说明它分得清是哪一种错，不是一竿子全否。
  - **删掉了那份已知错误的 `fundamentals.json`。** 还没有页面读它，所以没有人看到错数字；但留着更糟 —— 将来某次坏运行被闸门拒绝时会走「保留上一份」，保留的就是这份错数据。宁可没有，不要有一份错的当基线。
  - **离线端到端模拟过才敢让 owner 再跑**：用桩复现「CY2026 只覆盖 12 家、CY2025 覆盖 400 家」这个真实情形，验证期间选 CY2025 不被劫持、同类共用一期、EPS 单位串正确、11 次请求、六项比率全部回到正常量级（PE 中位 22.3）、闸门通过。另三条负向测试：覆盖全都低于下限时该类整体不取且**不拖累另一类**、覆盖刚过下限时采用。
  - **校验**：基本面契约 36 条全部通过（对着坏数据是 82 条里 7 条不过）；21 个 Python 校验器全绿；终端契约 616 条全部通过。构建：不适用（纯静态）。
- 2026-09-14，**修掉基本面管道第一次真实运行暴露的两个问题：gzip 没解压，以及未预期异常绕过了保护闸**：owner 设好 `SEC_CONTACT` 后跑第三次，`SEC_CONTACT` 检查过了，但取数当场崩在 `UnicodeDecodeError: 'utf-8' codec can't decode byte 0x8b in position 1`。
  - **`0x8b` 在第 1 位就是 gzip 的魔数 `\x1f\x8b`。** 我在请求头里发了 `Accept-Encoding: gzip, deflate`，却没写解压 —— **`urllib` 不像 `requests` 那样自动解压**。SEC 照着这个头返回了 gzip 字节流，`json.loads` 拿到压缩流当场炸。**发了一个自己没实现的头，就是在要求对方给你处理不了的东西。**
  - **这次失败反而证明了最关键的一环是通的**：SEC 真的返回了 200 和真实数据 —— User-Agent 格式被接受、没被限流、没有 403、端点存在。唯一卡的是我这边解码。这是全程唯一在开发容器里验不了的一段（无外网，`sec.gov` 实测返回 000）。
  - **修法两条，都选了「不猜」的那个**：① 只声明 `gzip`，去掉 `deflate` —— deflate 有 zlib 包装与裸流两种封装，服务器给哪种要猜，而 gzip 只有一种，没有歧义；② 除了读 `Content-Encoding`，**再嗅一次魔数** —— 过代理或某些网关时头可能被剥掉而正文仍是压缩的，两条任一命中就解压。
  - **顺带暴露出一个更该修的设计漏洞**：`UnicodeDecodeError` 不是我定义的 `AdapterError`，所以它**绕过了「保留上一份 JSON 不覆盖」那条保护路径**，直接抛成未捕获异常、带 traceback 崩掉。这次恰好安全（本来就没文件可覆盖），但不是设计的走法。现在 `_get()` 把请求与解析两个阶段的**任何**异常都收敛成 `AdapterError`（连 `Request()` 构造在内），`build_fundamentals.py` 也加了兜底，三处闸门统一走一个 `bail()` 出口。
  - **闸门原因现在会进 GitHub 运行摘要**。之前原因只写在 stderr，运行摘要里只剩一句「Process completed with exit code 1」—— 等于把真正的原因藏起来了。现在 `bail()` 用 `::error::` 打出来，摘要里直接能读到卡在哪。
  - **这类 bug 对既有的 21 个校验器全都是隐形的**（本地没有外网，根本发不出请求）。所以加了**用桩替换 `urlopen` 的离线契约**：gzip 正文 + gzip 头（SEC 实际情形）、gzip 正文但头被剥掉（靠魔数救回）、未压缩正文不得被误判、声明 gzip 但正文坏掉、非 UTF-8 垃圾、**解析阶段抛未预期异常型（专打兜底分支）**、`Accept-Encoding` 只能是 `gzip`、User-Agent 必须带联系方式、没设 `SEC_CONTACT` 就不许发请求。契约从 16 条扩到 **36 条**。
  - **七条负向测试逐条验过会触发**：头里又声明 deflate、不再嗅魔数、干脆不解压（复现原 bug）、兜底换成窄异常类型、只删掉报原因那一处注解、闸门不走统一出口。其中**两条第一版没拦住**：兜底那条我的两个探针都命中了显式 handler、根本打不到兜底（是契约真漏洞，补了专打兜底的探针）；`::error::` 那条又是「子串在别处也出现」——**今天第三次犯同一种松断言**，改成逐条钉住 `print(f"::error::{reason}")` 并要求总数≥3。另有一条静态断言误伤了自己解释「为什么去掉 deflate」的注释，改成只看请求头的值。
  - **校验**：基本面契约 36 条全部通过；21 个 Python 校验器全绿；终端契约 616 条全部通过。构建：不适用（纯静态）。
- 2026-09-13，**修复标的代码在琥珀色块上只有 1.79:1 的对比度，顺带补上全站缓存指纹**。
  - **根因是类名撞名，而且是我上一版引进的**：行内详情链接用的 `.t-go`，与命令行 GO 键那条 `.t-go{background:var(--t-amber);color:#000;font-size:9.5px}` 撞名。链接继承到琥珀块底后，`.t-tk` 自己的 `color:var(--t-ink)`（#f0f0f0）落在 #ffa028 上**只有 1.79:1**（门槛 4.5），字号还被从 13.5px 压到 9.5px —— 又小又看不清。改版前 ticker 本来就是深底白字、没有色块。
  - **改法**：那条 GO 键规则在生产页根本没有消费者（命令行 GO 键用的是 `.t-entry .go`，只有 `terminal-redesign/` 的草案页用 `.t-go`，而它们引的是 `ds/ds.css`），**直接删掉**。链接改回深底白字 **17.05:1**，并显式写 `background:none/padding:0/border:0` —— 撞过一次名之后，显式归零比指望别处不定义同名规则可靠。
  - **可点提示不再只靠悬停和颜色**：代码下面一条常态可见的虚线（有 `.t-tk` 的压在代码下，没有的压在整个链接下，用 `:has()` 区分，不支持时多一条线不会漏）；悬停／键盘焦点转琥珀 **12.07:1** 并变实线。展开中的合成信号给琥珀块＋深字 **9.48:1**，一眼看出图画的是哪一行 —— 这是选中态，与模式键 `aria-pressed` 的表达一致。
  - **分位轴不再垫到域外**：0–100 的分位序列按 8% 留白会把轴垫到 −8 / 108，看着像分位能超界。`priceLine` 加 `clamp`，轴现在正好 0 / 25 / 50 / 75 / 100。
  - **契约加第 13 节「类名不得撞名」**：剥掉 `@media`／`@supports` 块后，同一个裸单类不得在顶层定义两次；`.t-go` 必须显式归零背景与内边距；常态必须有虚线提示；常态不得用琥珀色块底。**验证过它真的会响**：把那条撞名规则原样放回去，四条断言同时失败。这是本项目第四次类名撞名（合并时三处靠改名解决），所以这次做成检查而不是只改一处。
  - **全站缓存指纹（110 处）**：`scripts/validate_asset_versions.py` 的文档里记着一次真实事故 —— 缓存的旧 `company.js` 配上每次拉新的 `nodes.json`，让苹果的公司页显示「已收录 20245 条关系」而真实是 0。规则写的是「必须有版本号，全站硬性」，但它只扫 `apps/` 下同目录引用，`/assets/` 跨目录的和站点根目录的页面都在覆盖范围外。**而 `/assets/theme.js`、`theme.css`（各 44 个页面）与终端代码层 7 个文件（21 处）全都没有版本号 —— 都是我这几轮加进去的，正是同一个结构。** 把校验器扩到跨目录引用与根目录页面（同时挡掉 `node_modules`），`--stamp` 打上 110 处内容哈希，退出码从 1 回到 0。逐页扫过 45 个页面：**资源 4xx 0 处、JS 报错 0 处**。另修好 3 处我在主题那一轮改了 `finance-column/styles.css` 却忘记重打的哈希。
  - **发现自己契约里一处静默失效**：`validate_terminal.py` 查孤儿引用用的是 `(?:src|href)="(/assets/[^"?]+)"`，资源加上 `?v=` 指纹后**一条都匹配不到，27 条断言就这么静默消失了**。改成连查询串一起吃进来再剥掉，并加一条「至少要解析到 2 条引用」的哨兵 —— 能静默匹配到零条的检查不算检查，正则失效时要响不要静。
  - **顺带修好一个长期假失败的校验器**：`validate_market_workflow_governance.py` 要求调度器里出现字面 `workflows/asset_ranking.yml/dispatches`，但调度器早已改成循环派发 `workflows/$wf/dispatches`，所以这条一直失败 —— **行为是对的，断言找的是重构前的写法**。读过调度逻辑确认闸门比断言预期的还严（要求公司榜本窗口内存在运行、且结论为 success）。改成核对机制本身：按行扫出每个 `for wf in … do … done` 块（第一梯队的清单是反斜杠续行的，单行正则匹配不到，这正是原来跑偏的地方），按「块里有没有 dispatches」分出真正派发的循环，再断言资产总榜不在无闸循环里、在受闸清单里。**四种违规逐一验证都会失败**（挪进无闸循环／从受闸清单删除／去掉 success 条件／受闸循环改名），基线通过。**`scheduler.yml` 一个字没改** —— 只修检查，不动生产调度。
  - **校验**：新契约 **367 条全部通过**；全部 20 个 Python 校验器绿（原先 `validate_asset_versions.py` 与 `validate_market_workflow_governance.py` 两个是红的）；8 个 .mjs 校验器 7 绿，`validate_finance_terminal_browser.mjs` 在本容器里跑到中途丢 DevTools 连接（沙箱限制，文档里本就写明「CI 里跑」，**未通过也未跳过，如实记为未跑完**）。对比度、逐链接落地、分片、失败态、响应式九档、主题三套全过。构建：不适用（纯静态）。

- 2026-09-13，**修复「点标的没有折线图」：351 家公司一直读错分片，另修三处同类的死点击**。
  - **根因**：公司完整收盘历史按市值名次每 100 家分成 5 片（`companies/history.json` 与 `history-2…5.json`），每行的 `historyShard` 指明在第几片。行情页 `quote.html` 一直是按片取的，但 `assets/terminal/security.js` **只读第 1 片**，所以只有市值前 100 名画得出图，**第 101～450 名（351 家）全部落到「站内没有该标的的收盘历史序列」**——页面没说谎，但那句话本身是错的：序列在站内，只是在另一片里。用户截图里的 COHR（第 291 名，第 3 片）就是这种。
  - **改法**：`core.js` 新增纯函数 `shardPath()`（与 `finance-terminal-quote.mjs` 里那份同语义，10 组输入逐一对照过）；`security.js` 首屏仍只取第 1 片（约 170KB），选到别片的标的时**按需补那一片并缓存**，不为了每个标的都有图而把 450 家的整份历史拉下来。实测：首屏只有 4 个请求，5 片各取一次、无重复下载。
  - **并片前先核对日期轴**：五片共用同一条 260 日轴（校验器逐片核对），对不上的整片不收 —— 错轴画出来的线是假的，宁可这一片没有图。
  - **全量核对**：把 `core.js` + `security.js` 装进 Node、用文件系统当 `fetch`，对**全部 450 个标的**逐个跑取数并与站内五片逐点比对：**449 个序列点数、日期轴长度、片号标注全部一致**；余下 1 个（SATS，第 370 名）是站内第 4 片里**确实没有**这条序列，页面如实说明、不画插值线。
  - **顺带修掉的三处同类问题（都是「点了没反应」）**：
    - **无序列时主图框一片空白**：`paint()` 在 `h` 为空时根本不调渲染器，于是图框既没有线也没有说明。改为无论有无序列都调一次，**两个图框加页脚都写明原因**。
    - **「没取到」不能说成「站内没有」**：分片请求失败时原会显示「站内没有该标的的收盘历史序列」—— 站内有没有，这次根本没看到。新增 `histErr`，两种情形分开说：取数失败写「这一片收盘历史没取回，暂时画不出（原因）」，来源表同步标出「收盘历史（第 N 片）读取失败」。
    - **要闻条目的 `href="#"`**：无原文地址时原会渲染成指向 `#` 的链接，点了原地不动。改为**没有地址就不做成链接**，且只接受 `http(s)`（地址来自外部源）。
  - **宏观监测表 19 行现在逐行有着落**：US10Y / DXY-FED 两条逐日序列照旧点进独立行情页；**8 条合成信号原本不可点，现在点名称就地展开历史分位折线**（`macro-radar/history.json` 里本来就有）—— 它们是合成分数、站内没有单指标行情页，所以在面板里画，不造一个假详情页。这条序列是**周频、按当前方法学回溯**算出来的，不是当年逐周发布的原始读数，图上与页脚都写明，并标「仅供研究，非投资建议」；非价格序列不再沿用「有效收盘」字样与价格格式。剩下 9 行站内只有现值、无序列，**保持不可点** —— 点了没反应比不可点更糟。序列取不到时按钮不出现。
  - **顺带修掉的渲染问题**：折线图首末两个日期标签原为居中，贴着绘图区边缘时有一半悬在框外，360 宽下越出视口 1px。两头改成内对齐，全站折线图一并受益。
  - **顺带收拢的第四处**：`trends.html` 与 `security.html` 的三张表各自手写了一遍 `a.t-go` 标记，`crossBars` 也是。按「单一真源」导出 `render.nameCell` 并全部改调它，另加断言：**页面里不得出现自己拼的 `a.t-go`，也不得直接调 `detailHref`**（唯一例外是证券描述页那个静态的「全区间走势」按钮）。
  - **分位轴不再垫到域外**：0–100 的分位序列原会按 8% 留白把坐标轴垫到 −8 / 108，看着像分位能超界。`priceLine` 新增 `clamp`，轴现在正好是 0 / 25 / 50 / 75 / 100。
  - **校验**：新契约扩到 **306 条全部通过**（新增第 12 节「标的详情链路与历史分片」：分片文件齐备、五片共轴、公司榜逐行标注分片且指向存在的片、两处 `shardPath` 同语义、无序列必须写明、名称列统一走 `core.detailHref` + `render.nameCell`、合成信号按钮与周频回溯声明、信号序列长度与日期轴一致）。旧契约 4000 行全绿。**逐链接落地**：三页 73 条唯一详情链接按 5 种 kind 全部打开，都画出折线。**失败态**：阻断第 3 片时报价头／同业表照常、不画线、图框与来源表都写明读取失败；阻断信号历史时按钮不出现。响应式三页 × 双密度 × 九档宽度全过，含 360 宽展开信号图。
  - 过程中修掉两处自己的工具缺陷：`validate_terminal.py` 的 `section()` 看的是全局失败列表，**第一处失败之后每节都报 FAIL**，定位不了问题，改为只看本节新增；`crossBars` 的行内链接是手写的 `a.t-go` 而没走共用的 `nameCell`，按「单一真源」的本意把代码改了，没有放宽断言。

- 2026-09-13，**`validate_finance_terminal.py` 自 `3523bf0` 起一直是失败的，现在恢复全绿（85 段 PASS，退出码 0）**。这份 4000 行契约只在 `agent/finance-terminal-*` 分支触发，所以没人看见。三个独立失败逐一定位：
  - **`terminal-vision.css` 超出 28KB 预算（本次会话早前的主题改动造成）**：主题生成器往 11 个终端样式表追加了浅色兜底，vision.css 从 27,618B 涨到 36,359B。终端现已锁深色，这些兜底是死代码 —— 整块移除，**11 个文件共省 43.7KB**，vision.css 精确回到 27,618B。生成器的 `LOCKED` / `LOCKED_CSS` 同步加入终端四页与 11 个样式表，不会再写回去。
  - **`terminal-board.css` 超出 14KB 预算**：它与 `apps/markets/` 共用，而那一页不锁主题，兜底不能删。**挪到 `assets/theme.css` 手工维护**（选择器带 `html[data-theme=...]`，特指度 0,1,1 压得住 board.css 的裸类选择器，与加载顺序无关），board.css 回到 13,809B。
  - **法律两页被注入了脚本（本次会话早前的主题改动造成）**：契约要求 `terms.html` / `privacy.html` 不得新增脚本。**移除这两页的主题注入，恢复零脚本**——纯静态条文页本来不需要主题切换，`legal.css` 自带全套令牌不依赖 `theme.css`。
  - **缓存指纹导致的字面匹配失败（`3523bf0` 引入，非本次造成）**：17 条断言在找裸的 `href="xxx.css"` / `src="app.js"`，而页面上这些引用都带 `?v=` 指纹 —— 指纹与断言是同一个提交一起进来的，所以这条从来没通过。新增 `_refs_asset()` / `_links_css()` 两个判据，**只放宽「字面」这一点，断言意图一字未改，一条未删**。
- 2026-09-13，`scripts/theme/audit_theme.js` 遇到刻意不接主题系统的页面（法律两页）会崩在 `padEnd(null)`，改为如实报「不接」。

### 新增

- 2026-09-13，**`scripts/validate_terminal.py`：新终端自己的契约，230 条断言**。新终端现在是生产页，必须有自动化契约，而不是靠 legacy 那份 4000 行的。管的是数据诚实与结构不腐，不管像素：三页与代码层齐备且互链且被 sitemap 收录且锁深色；金融数据出处位（来源／数据日期／频率／状态）齐全；**不得把日频或快照标成实时**（逐句扫描，未加限定的「实时」直接判失败）；站内没有的字段必须显式声明（BID / ASK / VOL / ISIN / 评级 / 持仓）且写明不用占位数字冒充；**没有买卖下单键**；功能注册表完整性（助记符唯一、已接入项地址与锚点真实存在、规划中项无地址且写清 need / blocked）；**代码层单一真源**（`fmt` / `soft` 只允许在 `core.js` 出现一次，样式表不得再出现第二套表格组件，令牌不得引用未定义）；无孤儿引用、无外部脚本、无 iframe、无装饰阴影渐变动画；无障碍（风险档位带文字标签、可见焦点）。
  - **这份契约当场跑出三个真问题**：注册表把 `/apps/commodities/` 和 `/apps/bonds/` 标成已接入，而这两个目录**只有数据文件没有 index.html** —— 功能键条上有两个键会 404。CMDT 改指全球市场行情页（商品是它六大品类之一，品类切换是页内筛选没有独立锚点）；**BOND 降级为规划中并写明「数据已就绪、页面没建」**，成了下一步最便宜的一项。第三个是我自己的判据写粗了：`box-shadow:none` 是重置不是装饰。
- 2026-09-13，`docs/TERMINAL.md` 重写为合并后的真实结构：三层结构与每个文件的职责、为什么是两个数据模型而不是一个、配色语义分工、命名去重的四处对照表、主题决策、加一个功能改哪一处、规划中功能的卡点与优先级、已完成与还剩什么、完整校验清单。

### 移除

- 2026-09-13，从 11 个仅 `legacy.html` 引用的终端样式表里移除自动生成的浅色主题兜底，**共 43.7KB**（终端已锁深色，这些是死代码）。`terminal-board.css` 的兜底未删除，只是挪到 `assets/theme.css`（markets 页不锁主题，仍然需要）。

- 2026-09-13，**金融终端第三轮：补上终端外壳（彩色功能键条、助记符标签、琥珀命令行、编号菜单），并把功能做成一张可增长的注册表**：
  - **这一轮做的是外壳，不是又一版排版**。第二轮定的是数字怎么算、口径怎么标；这一轮参照专业金融终端的外壳惯例，把导航语言补齐：助记符标签条（`GMKT 全球市场行情`｜`MACR 宏观雷达`…）、**最上端那条一格一功能的彩色功能键条**、面包屑（历史箭头／标的／功能／相关功能菜单）、报价头、琥珀键 + 暗红 Actions/Settings + 页码的命令行、编号菜单（`11)` `12)` `13)`…）、编号动作键（`94)` `95)` `96)`）、底部建议功能条。
  - **新增 `terminal-redesign/chrome/`（三版共用）**：`chrome.css`（24KB，外壳组件与四档断点）、`registry.js`（12KB，功能注册表）、`chrome.js`（17KB，标签与功能键渲染、命令行、编号跳转、弹层、分页、排序、迷你走势）、`data.js`（8KB，单证券与榜单的最小数据层，口径规则与 `ds/feed.js` 一致）。
  - **加一个金融功能 = 加一条记录**：彩色功能键条、功能目录（`FDIR`）、命令行助记符解析、相关功能菜单、底部建议功能条、方案I 的注册表面板，全部由 `chrome/registry.js` 一张表生成，**HTML 里没有写死任何功能名**。现有 26 项已接入（映射到站内真实页面）+ 8 项规划中。
  - **规划中的功能不做成可点按钮**：只在功能目录里列出，并逐条写「需要什么」与「卡在哪」——`PORT` 组合缺账户数据、`QUOT` 逐笔报价缺付费行情源、`SCRN` 选股缺财务报表字段、`SWAP` 缺券级现金流、`ALRT` 缺可写存储与定时评估。点了没反应比诚实地标「规划中」更糟。
  - **方案G「证券描述」**：单证券页，报价头 + 四个编号分页（基本信息／收益与同业／价格走势／标识与口径）+ 左侧编号菜单 + Quick Links。读站内公司榜与 260 个交易日收盘序列；**走势折线在序列空值处断开、页脚写「有效收盘 49 / 60」**，不插值也不前向填充；波动率由相邻交易日收益现算，跨缺口的日对不计入，样本不足 20 个就不给数。
  - **方案H「榜单与趋势」**：蓝色子标签（公司／大类资产／要闻主题）+ 橙色筛选条 + 编号行 + 相对强弱条 + 60 日迷你走势 + 站内要闻匹配，六个维度可切。**参考图里那五个维度（阅读热度、新闻情绪、社交情绪／量／速度）与 AVAT 成交量比，站内一条数据都没有，所以这一版不做那几个标签**，并在侧栏逐条写明原因（不采集用户行为、无社交数据授权、无成交量来源）。要闻列是标题文本匹配（中文名去通用后缀取前 4 字 + 英文名 + 交易所代码），会漏配也会误配，表头与脚注都写明「不做情绪判断」。
  - **方案I「多功能监控」**：一屏 13 个功能面板，标题带分类色助记符；**外壳（`chrome/`）与第二轮设计系统（`ds/`）叠用，数据与渲染器一行没重写**，直接沿用第二轮口径。其中一个面板画出功能注册表本身：已接入可点、规划中划掉。
  - **配色语义的分工写进了设计系统注释**：外壳的颜色承载「功能属于哪一类」（8 种分类色），数据区的颜色只承载涨跌与风险档位（且都有文字标签并行）。彩色功能键条是导航不是数据，所以不受数据区严格控色那条约束 —— 但也不许越界表达涨跌。
  - **参照外壳惯例，不照搬产品**：参考图里 `CANCEL` `MSG` `GLMY` `DRQS` `HKSIG` 是该产品自己的功能助记符（商标性内容），**一个都没有用**；这里的 `GMKT` `MACR` `CRVE` `SCHN` `FDIR` 全是 OOGLEX 自己的助记符，指向站内真实页面。品牌字标一律 OOGLEX，无任何第三方标识、截图或配色标识。
  - **刻意没有的东西**（写进 `docs/TERMINAL.md` 作为往后加功能的约束）：没有买卖下单键（站内没有任何经纪或订单通道，画一个就是假的，编号动作键只放口径说明／导出 CSV／加入自选）；不写「实时」；BID / ASK / VOL / 日内高低不显示；不假装有财务报表与信用评级。
  - **新增 `docs/TERMINAL.md`**：三层结构（外壳 / 数据系统 / 页面装配）、加一个功能要改哪一处与字段约定、8 项规划功能各自的卡点与优先级建议（`SCRN` → `ALRT` → `PORT`）、刻意没有的东西、往下走的六步、每次改完要跑的校验清单。
  - **校验**：构建不适用（纯静态）。七个页面 HTML 标签闭合 0 错误、无重复 `id`、锚点与站内链接与资源路径逐条核对、无表情残留、`chrome.css` 括号配平、四个 JS `node --check` 通过、`git diff --check` 干净。**响应式：三版 × 双密度 × 九档宽度（2560 → 360）全部通过**，无页面横滚、无元素越出视口、无 JS 报错；对照页 1280 / 600 / 360 三档同样通过。**外壳功能实测 18 项／版全绿**：功能键条 26 键 8 色、**8 种分类色的文字对比度最低 4.64 全部过 AA**、每个功能键都指向真实地址（无 `#` 占位）、命令行四类输入（助记符解析到注册表地址、不存在的如实报未匹配、`HELP` 开弹层、规划中的报「规划中」）、代码定位命中、编号跳转、`/` 聚焦、`Esc` 关弹层、没有买卖键、未把快照标为实时、不可得字段显式声明、无 `undefined` / `NaN` 泄漏。**失败态**：全源阻断后外壳与时钟照常、失败提示 4–18 处、无未捕获异常、不以 0.00% 静默覆盖；四个源分别单独阻断，其余区块仍渲染 21–62 行（方案G 阻断公司榜后渲染 0 行是正确结果——单证券页的主题本身来自那个源，页面明确显示「公司榜读取失败，本页无可显示证券」而不是空白或零值）。第二轮 D／E／F 回归通过。
  - **过程中修掉的真实问题**：注册表里 `PLANNED` 记录漏了 `status` 字段，命令行输入 `PORT` 会走到 `location.href = undefined` 真的跳转（改为在注册表里统一打标 `status/href`，并在命令行加一道 `!f.href` 兜底）；Quick Links 用 `display:contents` 把链接拆散成一串没有分隔的文字；时钟与市场状态的 `span` 之间没有空白文本节点，行内排版没有断行机会，窄屏顶出视口 141px（改为可换行的 inline-flex）；方案I 的跨行面板在网格里留洞（`grid-auto-flow: dense` 回填）；对照页窄屏下长代码串（`positions[] = {...}`）不能断行。
  - **未部署**：本轮无上线指令，仅推到开发分支 `claude/vibrant-heisenberg-zbcuc5` 供评审。均带 `noindex, nofollow`，不进 `sitemap.xml`，站内无链接入口。

- 2026-09-13，**金融终端第二轮改版：按机构终端规格书重做三份草案（指挥台／监控墙／研究台），新增共用设计系统 `/terminal-redesign/ds/`，现有终端仍一行未改**：
  - **一套设计系统、三种版式**：`ds/ds.css`（18KB）定下配色与栅格，三版共用；`ds/feed.js`（18KB）统一数据口径；`ds/render.js`（23KB）统一渲染器；`ds/terminal.js`（9KB）统一终端行为。页面里只剩「哪个窗口用哪个渲染器」的装配代码（D 78 行／E 69 行／F 99 行），**三版的数字口径因此必然一致，改一处口径三版同时生效**。
  - **方案D「指挥台」**：顶部功能栏 + 命令行 + F1–F9 + 状态条，12 栏四行监控网格、13 个等规格窗口（每行栏宽恰好 12）：股指｜利率｜外汇｜商品 / 宏观风险｜收益率曲线｜跨资产 / 日历｜要闻｜信用与加密 / 个股｜自选与组合｜风险提示｜数据来源。
  - **方案E「监控墙」**：左栏 216px 常驻 12 个功能入口与自选，主区等尺寸窗口平铺（1920 三列 / ≥2200 四列 / ≤1200 两列 / ≤860 单列），底部静态可滚行情带（**不做跑马灯动画**），默认专业模式。
  - **方案F「研究台」**：四联读数条（宏观机制 / 恐慌贪婪 / 美债 10Y / 金融压力，数字 23px，**不用圆形仪表盘也不用巨型数字**）+ 8/4 两列，左列宏观风险监测、美债曲线、跨资产、利率流动性信用波动，右列行情汇总、日历、要闻、风险提示、数据来源、组合。默认标准模式，**唯一把分位与 Z 值的计算方法写在页面上的一版**。
  - **配色与装饰按规格书执行**：底色 `#050505 / #080808 / #0b0b0b`、次级 `#101010 / #151515`，功能色 7 条（琥珀 `#ffa028` 菜单与标题、黄 `#ffd24a` 重点数据、绿涨红跌、橙 RISK 档、蓝中性、灰四级）。全仓 `grep` 核对：三版与 `ds.css` 里 `box-shadow` / `backdrop-filter` / `linear-gradient` / `blur()` / `border-radius` / `transition` / `animation` / `@keyframes` / `canvas` / `<iframe>` 数量**全为 0**，唯一的「动」是时钟每秒的文本更新；另留一条 `prefers-reduced-motion` 兜底约束，防止后续加入装饰动效。
  - **风险监测用表格替代仪表盘**：规格书点名的 11 项（VIX MOVE HY OAS IG OAS DXY US10Y 2s10s SOFR TGA RRP NFCI）全在表内，共 19 行——10 行给判定（8 项滚动 2 年分位 + US10Y / DXY 的真实 Z 值），**9 行只有现值与日变动，单列一块并写明「站内无历史序列，不给分位与判定」**。四档信号 NORMAL / WATCH / RISK / STRESS 带文字标签，颜色不是唯一编码；阈值写在页面上（分位 <35 STRESS / <48 RISK / <58 WATCH；|z|≥2 STRESS / ≥1.5 RISK / ≥1 WATCH）。
  - **新增个股模块**：从站内公司榜取市值前 24 家（含 NVDA），LAST / %CHG / 1M / YTD / 市值。**它是收盘口径而股指是盘中快照，两种口径分开成块、分开标注，不混排**；非美元报价在价格后标出币种（2222.SR 标 SAR、005930.KS 标 KRW），市值统一折美元（十亿）。命令行因此能直接检索个股代码。
  - **标准／专业双密度**：行高 26px ↔ 19px、字号两档，专业模式另出一组次要列，选择存 `localStorage` 并在 `aria-pressed` 上同步。窗口工具 MAX（跨满 12 栏）/ SET（折叠次要列）/ EXP（导出该窗口**全部表格**为 CSV，表头带导出时间与该窗口脚注的来源、数据日期、频率、状态——**导出件自带出处**）。
  - **市场状态按真实规则计算**：美东与伦敦各自的夏令时规则、东京与上海的午休时段、周末，算出 NYSE / NASDAQ / LSE / TSE / SSE 的 OPEN / CLOSED，不写死；四地时钟每秒走。
  - **站内没有的字段明确声明不显示**：BID / ASK / VOL / 日内高低无免费公开来源，`feed.js` 里统一声明，页面脚注与来源表逐条写明「不显示，也不用占位数字冒充」。组合／持仓同理——三版都只写接入所需的最小契约，**不显示任何数字**。
  - **未做的两项如实写在对照页上**：窗口拖拽与自由缩放（静态站无布局持久化后端）、BID/ASK/VOL（需付费行情源）。
  - **对照页 `/terminal-redesign/index.html` 重写**：并列两轮六个方案，含 16 条规格逐条核对（含两条「部分完成」）、完整目录结构与 12 个数据源的读取路径。
  - **校验**：构建不适用（纯静态）。四个页面 HTML 标签闭合 0 错误、无重复 `id`、锚点与站内链接逐条核对、无表情符号残留、`ds.css` 括号配平、三个 JS `node --check` 通过、`git diff --check` 干净。**响应式：三版 × 双密度 × 九档宽度（2560 / 2200 / 1920 / 1600 / 1440 / 1280 / 1100 / 768 / 360）全部通过**——无页面横滚、无元素越出视口、无 JS 报错。**功能实测 22 项／版全绿**：命令行六个示例代码（NVDA / US10Y / DXY / WTI / VIX / MOVE）全部命中、密度切换真实改变行高与列数并正确持久化、MAX / SET / EXP 逐个验证（EXP 的 CSV 已核对含出处表头）、四地时钟每秒推进、市场状态按真实时段给出。**失败态**：拦掉全部数据请求，三版终端框架与时钟照常、可见失败提示 10–18 处、无未捕获异常、无 `undefined` / `NaN` 泄漏、**不以 0.00% 静默覆盖**；**单源隔离实测**（分别拦 asset-tracker / macro-radar 曲线 / companies / whats-latest 四个源）其余窗口仍渲染 71–115 行并给出对应失败提示。
  - **过程中修掉的真实问题**：个股表的列参数误按可变参数传入（`cols.map is not a function`，E／F 整页渲染中断）；个股表把方案D 第一行的窗口高度撑破（改为个股独立成窗、组合并入自选窗口，四行节奏与每行 12 栏都保住）；方案E 的 `tall` 窗口无高度上限导致等尺寸墙不等尺寸（钉在两格高度、超出窗口内滚）；韩元与里亚尔报价与美元混排无标注（加币种标记）；`sources[9]` 这样的脆弱下标改为按标签查找。
  - **未部署**：本轮无上线指令，仅推到开发分支 `claude/vibrant-heisenberg-zbcuc5` 供评审。均带 `noindex, nofollow`，不进 `sitemap.xml`，站内无链接入口。

- 2026-09-12，**金融终端改版：三份彭博风格草案上线评审目录 `/terminal-redesign/`，现有终端一行未改**：
  - **三版同源不同调**：方案A「经典彭博」（纯黑底、琥珀键色、顶部命令行与 F1–F6 功能键行、实色标题条、全等宽 11px 密排，1440px 一屏放下 7 个面板）、方案B「工作台」（Refinitiv Eikon 路子：左侧功能栏 + 一张可点击表头排序的全量报价表，133 个标的可按品类筛选与检索 + 右侧分析列，**唯一带真交互的一版**）、方案C「研究台」（顶部六联读数条 + 跨资产强弱排行横向条 + 逐模块标注来源与数据日期，字号最大、混排字体、最耐读）。
  - **数据全部取站内既有 9 个 JSON**：大类资产（133 标的）、公司（500 家，取领涨领跌）、商品现货（FRED 官方序列）、宏观雷达（机制 + 七类信号带迷你走势）、美债曲线（11 个期限 + 期限差倒挂判定）、恐慌贪婪（含 4 个参考时点）、OFR 金融压力、经济日历、要闻。无新增依赖、无后端、无第三方脚本。
  - **相对现有终端的口径改动**：首屏主体由 3D 地球（占掉约一屏、不承载数据）换成报价表；青蓝霓虹与多重发光换成单一强调色，颜色只用于涨跌与分档；渐变环、光晕、毛玻璃、圆角一律去掉；数字统一等宽 + `tabular-nums` 右对齐；**每个面板各自标注来源、数据日期、频率、状态**，代理关系（债券以 ETF 代理、商品以期货代理）逐条上标。现有终端 12 个样式表同时加载约 260KB，草案每份单文件 24–28KB。
  - **草案不加载 TradingView 组件**：现有终端的 DIA / GLD 两项报价走第三方组件，草案改为留位说明，选定后再决定是否保留。
  - **经济日历的一个真实问题顺手解决了**：周历到周末时未来事件只剩一两条，只显示未来等于面板空着。三版都改成「最近已公布 + 即将公布」的时间窗，并逐条标注是否已回填实际值（灰色待公布 / 白色已公布）。
  - **校验**：构建不适用（纯静态）。四个页面 HTML 标签闭合 0 错误、无重复 `id`、站内链接与 9 个数据路径逐条存在性核对通过、无表情符号残留；360 / 768 / 1280 / 1440px 四档**均无横向溢出**（首轮抓到方案C 品类表在 360px 溢出，改为独立横向滚动容器）；拦截全部数据请求模拟失败态，三版均给出可见提示、无 JS 报错、**不以零值静默覆盖**；**单源失败隔离实测**：只拦 companies 时仅异动面板报错，报价板 24 行与机制读数 52 照常。
  - **草案仅深色**——专业终端本身是深色语言，已把 `terminal-redesign/` 加入主题工具的跳过名单；选定后再决定是否接站内三套主题。均加 `noindex, nofollow`，不进 `sitemap.xml`，站内无链接入口。**已部署**（2026-09-12），线上可在 `/terminal-redesign/` 评审。

- 2026-09-12，**首页站标去掉深色方块底板，改为可随主题上色的内联标记**：
  - `assets/favicon.svg` 带一层满幅深色底板（`<rect>` + 深蓝径向渐变），它同时担着两个角色——浏览器标签页图标（方形不透明底板是对的）和首页导航里的站标。纸色与亮白主题下，导航里就多出一块突兀的深色方块。
  - 拆开两个角色：**`favicon.svg` 一字未动**（78 处 `<link>` 引用、标签页与添加到主屏的图标都不受影响）；首页导航改为内联同一枚行星标记、去掉底板，并挂上类名让 CSS 能按主题上色。
  - 深色主题下保持原有品牌配色（渐变行星 + 彩虹星环），只是不再有方块底；**浅色主题下转单色**——行星填 `var(--ink)`、星环用 `var(--accent)`（FT 青 / 亮白蓝），与旁边同样已回落为墨色的 OOGLEX 字标统一。顺带去掉 24px 下没有意义的高斯模糊光晕与三颗亚像素星点，小尺寸更利。
  - **校验**：三套主题 × 43 页审计 0 问题；首页 360 / 768 / 1280px 无横向溢出、站标三档均可见；HTML 标签闭合 0 错误；无 JS 报错。**已部署**（2026-09-12）。

### 新增

- 2026-09-12，**首页新增「全球富豪榜」模块；主题选择器在深色下看不清的问题修掉**：
  - **首页富豪榜模块**放在首屏与数据目录之间：左侧是在榜总身价（$20.5 万亿）、在榜人数（3,391 位）与今日领涨／领跌，右侧是前 8 位的名次、姓名、国别、主要来源、身价与当日涨跌幅。数据取 `apps/billionaires/data.json`（Forbes 富豪榜，每日更新），**逐项与源文件核对一致**；导航栏加「富豪榜」锚点入口，模块底部链到完整榜单。
  - **不载入第三方头像**：源数据带 `forbesimg.com` 的头像链接，首页不用——省掉 8 个跨域请求，也不把访客 IP 交给第三方。
  - **口径按规范写**：来源、数据日期、频率、状态逐项列出；写「每日更新」而不是「实时」（源产品名含 Real-Time，但站内快照是日频），并说明身价单位为十亿美元、当日变动为估算。涨跌**同时**用 ▲▼ 与颜色标注。读取失败时给可见提示，不以零值静默覆盖。
  - **中英双语**：标题、KPI 标签、领涨领跌、CTA、来源行与人名（`name` / `nameEn`）全部跟随站内语言切换；总身价在中文下显示「$20.5 万亿」、英文下显示「$20.5T」。
  - **主题选择器可见性**：深色色板圆点原本填的就是页面底色 `#0b0e13`（与底色对比度 1.00，看起来像个空洞），改为**描边按自身填充取反**——深色圆点配亮描边、浅色圆点配暗描边，两种底色下都看得见。
  - **控件不再继承各页调色板**：原先按钮的描边与文字用 `var(--line)` / `var(--dim)`，而这两个变量在 43 个页面里深浅差异很大，同一个控件观感不一、深色下尤其弱。改为一套自有令牌（`--ogx-chip-*` / `--ogx-menu-*`），深浅两套各自定义，全站一致；描边与标签亮度同时提高。
  - **校验**：构建不适用（纯静态）。三套主题 × 43 页审计 0 问题；首页在 360 / 768 / 1280px 三档无横向溢出（首轮抓到榜单行在 360px 溢出 232px，改为两行网格；同时修掉总身价换算写错一位的问题——`totalWorth` 单位是十亿美元，误除成 2.05 万亿）；四个内联脚本块语法检查通过；拦掉富豪榜请求模拟失败态，提示可见、无 JS 报错。`theme.css` 改动范围已核对为仅限控件与新令牌，页面内容配色未动。**已部署**（2026-09-12）。

- 2026-09-12，**全站主题配色：深色（默认）／FT 纸色／亮白三选一，选择在所有子页面通用**：
  - **控件在每页右上角**，选择写进 `localStorage["ooglex.theme"]`，同源下 43 个页面自动沿用；支持跨标签页同步、键盘操作（方向键选、Esc 关）、`meta[theme-color]` 跟随。`<head>` 里有一段同步内联脚本先把 `data-theme` 打到 `<html>` 上，**首屏不闪**。
  - **FT 纸色**取 Financial Times 的米粉色纸底 `#fff1e5` + 青绿 `#0d7680` / 酒红 `#990f3d`；**亮白**是中性纸白 + 深蓝。
  - **难点不在调色板，在于站内每页各自内联一套 CSS**：配色变量命名不统一（`--bg`/`--text`/`--ink`/`--card`/`--panel` 混用），另有约 900 处写死的色值散在 43 个页面与 15 个独立样式表里。`assets/theme.css` 接管 80 个常见变量名，写死的部分由 `scripts/theme/light_overrides.py` 逐页生成覆盖规则（本轮 1111 条声明，页面体积共 +102KB），规则块带注释横幅、可重复运行、先删旧再重写。
  - **压暗只改亮度、保留色相**，所以涨绿跌红、机制分档、各榜单分色在浅色主题下依然成立；**饱和色一律不翻转**（热力图瓦片、涨跌徽标属于数据编码，翻转等于篡改数据）。渐变文字（27 处 `background-clip:text`）在浅色下统一回落为纯墨色；彩虹 OOGLEX 字标（22 页）统一为单色墨字。
  - **页面脚本写进 inline style 的颜色 CSS 覆盖不到**（机制分档色、恐慌贪婪读数、迷你走势线 `stroke`、逐项强调色 `--mc`），`assets/theme.js` 在浅色主题下按同一套规则运行时压暗，用 `WeakMap` 记原值、切回深色时还原。**运行时只动文字与 SVG 图形色，不碰 inline 背景色**。
  - **画面由整屏 canvas / iframe 主导的 5 个页面固定深色**（望远镜、鱼缸、蚊子实验室、GTA、红警），`<html data-theme-lock="dark">`；主题选择仍全站记住，控件菜单里说明原因。
  - **踩到一个真回归并修掉**：给深色主题加 `color-scheme: dark` 后，Chromium 会给色彩方案不匹配的**跨域 iframe 铺一层不透明白底**——GTA 页整屏游戏画面被刷白。站点原本没有这个声明，去掉即恢复。另修：近白色值的 HLS 饱和度虚高，`#f4f7fb` 压暗后会变成蓝紫色（改用绝对彩度约束）；半透明柔光色压暗时丢了 alpha 变成实色（`rgba(242,189,92,.12)` 的标签底变成不透明深琥珀）。
  - **校验**：构建不适用（纯静态）。`scripts/theme/audit_theme.js` 逐页在浏览器里量对比度、残留深色块与控件可见性——**三套主题 × 43 页全部 0 问题**（首轮 37 页有问题，逐轮收敛）；`--faint` 在两套浅色主题下都压到 AA 4.6:1。**深色回归**：与改动前的提交起并行 worktree 逐像素比对，排除动画 canvas 与新增控件后 **40/43 页完全一致**；余下三页已逐一定位为非样式原因（3D 地球每帧不同、异步数据时序、一条分数像素细线取整差 1px，元素几何完全相同）。功能实测：默认深色、切换生效、跨 5 个子页面沿用、锁定页按预期固定深色、切回深色还原 JS 写入的颜色、键盘可达、跨标签同步、360px 控件不溢出、无 JS 报错。
  - 新增 `docs/THEME.md`（判定规则、新增页面接入方式、校验口径）。**已部署**（2026-09-12 合并 `main`，GitHub Pages 自动发布）。

- 2026-09-12，**首页改版草案：三个版式方案上线评审目录 `/home-redesign/`，现有首页一行未改**：
  - **三版同源不同调**：方案A「研究通讯」（浅纸底、宋体报头、两栏编号目录，头条位置放当日机制读数与七类信号明细表）、方案B「专业终端」（保留深色，顶部数据状态栏 + 四类分组报价板 + 等宽表格化数字，单一琥珀强调色）、方案C「栅格档案」（近单色瑞士栅格、四联读数、全宽机制读数周频长序列 2006→今、纯排版编号档案）。三版都吃站内既有 `data.json`（宏观雷达、大类资产、恐慌贪婪、经济日历、要闻聚合），**无新增依赖、无后端、无第三方脚本**。
  - **「去 AI 化」是逐项可核对的改动，不是风格形容词**：移除四色渐变标题字（`.grad-text`）、移除目录 21 个表情符号、移除发光投影与悬停上浮、移除 Web Audio 合成背景音乐；数字统一 `tabular-nums` 右对齐，涨跌**同时**用 ▲▼ 与颜色标注（颜色不作唯一表达手段）；首屏营销排比「更简单、更快、更智能」改为事实陈述（来源、更新方式、不提供什么）。
  - **顺手修掉一条踩线**：现有首页把日频数据标成 `● LIVE` 并配闪烁圆点，与仓库规则第 7 条「不得把日频、延迟或静态数据标成实时」相冲。三份草案改为列真实频率（日频／周频／年度／按申报更新）并给出数据日期；另建独立「数据来源与状态」表，逐数据集列来源、频率、数据日期、更新时间、状态。
  - **目录编号也是正规化的一部分**：原 01–21 中 02 重复、金融终端无序号，草案改为 01–22 连续编号（数据应用 16 项 + 工具 6 项），栏目构成与全部应用 URL 保持不变。
  - **校验**：构建不适用（纯静态）。四个页面 HTML 标签闭合 0 错误、无重复 `id`、站内链接与 `data.json` 路径逐条存在性核对通过；Chromium 实测 360 / 768 / 1280px 三档**均无横向溢出**（首轮抓到方案B 来源表在 360px 溢出 24px，已改为独立横向滚动容器；抓到方案C 四联读数的 `span` 未设块级导致标签与数值挤成一行，已修）；拦截全部数据请求模拟失败态，三版均给出可见「读取失败」提示、无 JS 报错、**不以零值静默覆盖**；`git diff --check` 通过。
  - **草案均加 `noindex, nofollow`**，不进 `sitemap.xml`，不参与搜索收录；数据路径前缀为 `"../"`，选定一版落到站点根目录时改为 `""`。中英切换字典待定版后再接。**已随主题配色一并部署**（2026-09-12），线上可在 `/home-redesign/` 评审；站内无链接入口，不影响现有首页。

- 2026-09-02，**Form SD 抽取器落地：85 家公司、20,245 条带出处的冶炼厂关系边上线**：
  - **规模**：扫 495 家 → 85 家有冶炼厂名单、149 家有申报但正文未列名单、256 家从未申报、5 家取数失败。产出 20,245 条边，边文件与登记表合计 6.2 MB。条数最多的是多佛 782、安费诺 698、罗克韦尔 691、美敦力 599、泰科电子 472。
  - **边的语义是「该冶炼厂出现在申报人的供应链中」**——间接、不含份额、不含层级，**不是直接供货关系**。浏览器契约里有一条断言专门守这个：页面不得出现把冶炼厂说成该公司供应商的措辞。
  - **两次判错，都是看原始数据才纠正的**。① 第一版规则「只认 RMI 编号」把英伟达整份 238 家的真名单丢掉——它那份申报一个编号都没有，全是 `矿种 | 厂名 | 国别` 的形状；② 第一版「漏收行」启发式又把微软的三列国名附录（274 行）与英特尔的国别×矿种矩阵（243 行）数成漏收的冶炼厂，**方向正好是自我夸大**。两次都是先把被丢弃行原样打出来看才发现的。
  - **还揪出一个我自己解析引入的错误**：英特尔名单里每个厂名后面跟一个 `*`，不剥掉就会与别家名单里的同一家算成两家——正是「按名字合并会把一家拆成几家」那个已知风险，只不过来源是解析器而不是数据。
  - **「1713 家冶炼厂」是条目数不是实体数**：其中 681 条无编号条目与某条带编号条目**名字完全一致**（78% 的无编号条目）。处理办法是记录事实、不做合并——同名条目挂 `sameNameAs`，coverage 同时给出条目数 1713、同名数 681、扣掉后的下限 1032。真实数目在下限与条目数之间。
  - **契约 v2：出处提到文件级**。同一份申报里每条边的出处完全相同，逐边重复是几百字节纯浪费；更重要的是提到文件级之后**结构上不可能出现某条边指向别的出处或没有出处**。每条边改为必须带 `row`（原始文档里的行号），核验落到具体一行。写盘侧与发布侧两道校验同步改，另加：同一对手方在一个文件里不得重复、标 `rmi-cid` 的必须真有编号、标 `name-only` 的必须真没有。
  - **不拿坏结果覆盖好数据**：本轮拿到的公司数低于磁盘已有的 60% → 整轮判定异常一个字不写；单家失败保留其已有边文件；内容未变（只有时间戳不同）不重写（Form SD 一年一报）；边文件总体积超 30 MB 中止。
  - **页面**：公司页外环换成真实冶炼厂并画点，冶炼厂清单进主栏多列排布、厂名即链接点开就是原始申报；地理视图启用但**不画地图**——名单只给国别不给坐标，画地图等于把「这个国家有 N 家」伪装成「这些点在这些位置」，改为按国别的条形汇总。总览表加「冶炼厂」列，覆盖率连「查过但没有」一起说。
  - **窄屏断言第一次跑就抓到真 bug**：清单搬进主栏后 360px 溢出 93px。两处原因——网格子项默认 `min-width:auto` 被 auto-fill 轨道撑到 441px；图注 chip 装着一整句话却带 `white-space:nowrap`。后者是逐个元素量 `getBoundingClientRect` 才定位到的。
  - 离线断言 47 → 77 项（新增 Form SD 解析夹具 5 条实测形状、写盘阶段 12 项、窄屏清单 6 项）。**未部署。**

- 2026-09-02，**Form SD 抽取器落地：第一批有出处的企业间关系边**：
  - **抽取器 `extract_form_sd.py`** 从冲突矿产申报里抽冶炼厂名单，按公司写到 `apps/supply-chain/edges/<代码>.json`，由 `nodes.json` 的 `edgeIndex` 索引。边不内联在 `nodes.json` 里——一家公司的名单动辄两三百条，内联会让总览页为了看六个环节下载几 MB。
  - **边的语义写死在数据里**：「该冶炼厂出现在申报人的供应链中」——间接、不含份额、不含层级，**不是直接供货关系**。浏览器契约里有一条断言专门守这个：页面不得出现把冶炼厂说成该公司供应商的措辞。
  - **两类条目分开统计**：带 RMI 全球编号的（跨申报人合并可靠）与只有厂名的（只能按名字归并，写法不同就会重复）。名字归一只处理大小写与标点，**不做同义合并**——`Aurubis AG` 与 `Aurubis AG, Hamburg` 保持两条，宁可一家重复出现，不可两家被错并成一家。
  - **我先判错了两次，都是看原始数据才纠正的**：① 第一版规则「只认 RMI 编号」把**英伟达整份 238 家的真名单丢掉**——它那份申报一个编号都没有；② 第一版「漏收行」启发式又把微软的国名附录（274 行三列全是国名）和英特尔的国别×矿种矩阵（243 行）数成漏收的冶炼厂，**方向正好是自我夸大**。两次都是先把被丢弃行的原始内容打出来看才发现的。
  - **五种形状固化成离线夹具**：标准四列带编号、无编号但三要素齐全、纯国名附录、国别×矿种矩阵、厂名带脚注星号、排版用嵌套表。断言 47 → 65 项。其中脚注星号那条是我自己的解析引入的错误——英特尔全表厂名后跟 `*`，不剥掉就会和别家名单里的同一家算成两家。
  - **不拿坏结果覆盖好数据**：本轮拿到的公司数低于磁盘已有的 60% 判定整轮异常一个字都不写；单家取数失败保留它已有的边文件；内容没变只有时间戳不同就不重写（Form SD 一年一报，天天刷时间戳会让「今年名单变了没有」在历史里查不出来）。
  - **契约跟着数据走**：边挪到独立文件不等于挪出校验范围。发布侧校验器改为逐文件逐条查——索引与文件一一对应、每条边的 `to` 必须是这个文件的公司、**目录里不得有索引外的孤儿文件**。
  - **公司页**：外环换成真实冶炼厂（**有数据才画实线**，「有申报无名单」仍是虚线——线型跟着数据走，不按写死的配置画）；冶炼厂清单进主栏三列排布，厂名即链接、点开就是原始申报；**地理视图启用但不画地图**——名单只给国别不给坐标，画地图等于把「这个国家有 N 家」伪装成「这些点在这些位置」，改为按国别的条形汇总。
  - **覆盖率永远到不了 100%，这是披露制度的上限不是抓取缺陷**：Form SD 强制申报、不强制列名单。有名单 / 有申报无名单 / 无申报三种状态分开计数，**不把「有申报无名单」并进「无申报」**。**未部署。**
  - **一个自己挖的坑**：给 `workflow_dispatch` 传空字符串 tickers 以为是「扫全表」，GitHub 会用 input 默认值替换空输入，实际只跑了默认那 10 家。51 秒跑完 495 家本该是明显破绽。改成显式的 `ALL`。

- 2026-09-02，**单家公司供应链视图上线：点公司名进入，今天没有关系边，所以重点是把「为什么没有」说清楚**：
  - **新增 `/apps/supply-chain/company.html`**，从产业链页面的公司表点公司名进入。今天能填的真数据：身份与市值、环节判定与依据（附 SEC 申报链接）、**同行业公司**（苹果 → 戴尔、Supermicro，同为 SIC 3571 电子计算机整机）、同环节公司数。**供应链关系边 0 条。**
  - **空的时候怎么说才不含糊**：顶部直接写「本页尚未收录任何供应链关系」；层级卡逐层标 `无数据源` / `来源可得`；点开任一层，右栏给出**这一层为什么空**的具体原因（ASC 280 要求披露占比但不要求写客户名；全文反查按词频排序，提及某公司最多的是起诉它的人）。**地理分布视图不画空地图**，改为说明需要关系数据、目前 0 条可定位，并指出 Form SD 带国别字段、抽取器落地后即可启用。
  - **修掉两个断言测不出、看截图才发现的问题**：① 图注用绝对定位钉在右下角，**压在第三张层级卡上**——改为正常流放在卡片下方；② 点击层级卡会整块重建 DOM，**被聚焦的元素被销毁，键盘用户按回车后焦点就丢了**——改为只更新 `aria-pressed`，不重建按钮。
  - **视觉语言与主页面统一并固化成断言**：虚线 = 待接入，实线 = 已核验，**选中只改颜色深浅、绝不改线型**。选中若把虚线变实线，等于用户点一下占位项它就「看起来被验证了」。
  - **浏览器契约扩到公司页**：三档宽度各 14 项断言，含身份为真实数据、明说 0 条关系、空缺给出原因、同行链接指向公司视图、附可核验 SEC 链接、待接入项选中仍是虚线、焦点不丢、图注不与卡片重叠、未知代码有明确说明。
  - **手机按项目所有者取舍降级**：窄屏不给辐射图（360px 下信息密度过低），只保留层级卡与出处栏。桌面优先。
  - `company.html` 设 `noindex` 且不入 sitemap——它是带查询参数的详情页，靠站内链接进入。**未部署。**

- 2026-09-02，**Form SD 覆盖率实测：申报强制，但名单不强制——3/6 家有冶炼厂清单，519 个 RMI 编号**：
  - **修掉两轮文档筛选缺陷才拿到真实结论**。第一轮只看文档清单前 6 个，被 EDGAR 系统文件遮住；第二轮改用黑名单过滤，仍漏——因为从索引页 HTML 刮 href 会抓到 EDGAR **站点导航链接**（`privacy.htm`、`search.htm`、`oacq.htm`、`howinvestigationswork.html` 等九个），它们不在申报目录下、请求一律 404，按字母序还排在真实文档前面。**特斯拉的冲突矿产报告排第 9 位，探测名额被这些垃圾用光，一次都没探到。**
  - **黑名单治标不治本，改用权威清单**：EDGAR 每个申报都提供 `index.json`，不含站点导航且带文件大小。冶炼厂名单动辄几百行，报告一定是最大的那份，按体积倒序探测最省请求也最不会漏。修复后特斯拉的文档从 11 个降到 2 个真实文档，报告排第一位被正确探测。
  - **修完才看到的真实结论**：应用材料 510KB / 366 行 / **325 个 RMI 编号**；Skyworks 264KB / 239 行 / **194 个**；英伟达 278KB / 407 行；**特斯拉只有 42KB / 13 行 / 0 个**——它的报告命中了 `smelter or refiner`、`SOR`、`Responsible Minerals Initiative` 等线索，但描述的是尽职调查流程，**没有实际名单**。
  - **这不是探针筛错，是申报实践的真实差异**：Form SD 强制申报，但不强制在申报里列出完整冶炼厂名单。约半数公司会附名单，另一半只写流程。因此第 3 层的覆盖率注定不是全量，建边时必须如实披露，**不得把「有名单的公司」的覆盖率说成全体标普成分股的覆盖率**。
  - 样本 4 → 6 家，覆盖终端品牌、芯片设计与半导体设备三类。**未部署。**

- 2026-09-02，**上线前检查抓到环节公司数错报：卡片与面板口径不一致，降级时更会显示成「0 家」**：
  - **问题**：环节卡片的「N 家」取自 `stagePerformance.companies`——那是**有有效报价的公司数**，剔除了过期与无报价的；而点开面板的列表数的是节点数。两处口径不一致。更严重的是 `stagePerformance` 缺失时（SEC 取数失败、构建退回板块级口径）卡片会显示「支持性行业 0 家」，而数据里有 136 家——**这是对事实的错误陈述**，不是"暂无数据"。
  - **怎么发现的**：拿 `main` 上由每日任务生成的板块级数据（313 家未判定、无 `stagePerformance`）真实渲染了一遍。六个环节全显示「0 家」。原有 16 项断言全过——**它们检查了结构、溢出、触控与可访问性，但没人检查过卡片上的数字对不对**。
  - **修复**：卡片公司数改为直接数节点，与面板同口径；表现数据缺失时显示「本次未生成环节表现数据」而不是 `— — —`（没算出来不等于没变化）；参与统计的公司少于该环节公司数时点明差额，避免读者以为涨跌覆盖全部。
  - **补上拦这类问题的断言**：「卡片计数与面板行数同口径」。写断言时又踩了一个坑——正则里的 `\d` `\s` 写在 JS 模板字面量里会被转义吃掉（现有的 SIC 检查用 `[0-9]` 正是为此），改用字符类后通过。
  - **顺带确认一个刻意行为**：降级数据下页面契约会失败（缺 SIC 与可核验链接），这意味着 SEC 取数挂掉时整条管道不提交、保留上一份好数据。宁可不更新，也不发布看起来完整却没有依据的页面。已写进契约注释。
  - **合并 `main` 的数据冲突**：`main` 上每日任务已生成过一份板块级 `nodes.json`/`health.json`，与分支冲突。按规矩不手工改生成文件，用 `build_chain_nodes.py` 重新生成解决，重新生成后三道校验全过。

- 2026-09-02，**「全球产业链」页面上线：495 家标普成分股按价值链环节分层，逐家可查判定依据**：
  - **新增 `/apps/supply-chain/`**：实物价值链四环节（上游资源 22 家 · 中间制造 142 家 · 品牌整合 57 家 · 分销服务 75 家）与链外两环节（平台服务 60 家 · 支持性行业 139 家）。点击环节展开该环节公司，按市值排序，逐家显示 SIC 码、判定依据与**可点开的原始申报链接**。
  - **覆盖率声明放在首屏，不藏页脚**：「本板块只收录有公开出处的信息，**不是完整供应链**」，并明说当前关系边为 0 条及原因——每条关系都必须挂可核验的原始申报文件，没有出处的不会发布；本页展示的是各公司在价值链中的位置，不是公司之间的连线。
  - **各环节今日涨跌等权与市值加权并列**，不用其一冒充「该环节表现」；剔除口径（阶段未判定/报价过期/无报价）在方法说明里逐项列出。
  - **新增 `scripts/validate_supply_chain_page.mjs`**：真实 Chrome 浏览器契约，360/768/1280 三档各 16 项断言。守的是「看起来对、其实在骗人」——覆盖率声明必须真的渲染出来（写在 HTML 里不算，被样式藏起来等同于没写）、逐家必须显示 SIC 与可核验链接、页面无横向溢出（宽表只在自身容器内滚）、触控区域不小于 44×44、环节卡片键盘可达。已接入生成工作流，提交前必跑。
  - **截图人工核对后修掉三处真问题**（断言测不出来的）：① 表头写「市值(亿美元)」而单元格输出「682 十亿」，单位自相矛盾——改为按「亿/万亿」显示，苹果 4.78 万亿、埃克森 6820 亿；② 中文名缺失时上游回退成英文名，导致两行显示同样的字（`EQT Corporation` / `EQT Corporation`），改为同名不重复；③ 覆盖率声明里硬编码文案与数据里的 `coverage.note` 说的是同一件事，拼在一起变成「不是完整供应链…不是完整供应链」。
  - **首页与站点地图入口**：卡片放在数据区末尾（编号 14）。原先插在 12 与 13 之间且编号 15，既撞车又错位——已移到正确位置，工具区编号 14–20 顺移为 15–21，使全站编号重新自洽。首页原有的 `02` 重复（热力图与宏观雷达）是既有情况，不在本次范围内，未改动。
  - **未部署。**

- 2026-09-02，**按 A+B 方案推进：SIC 升级让阶段判定达到 100%，Form SD 找到第一批具名上游实体**：
  - **SIC 升级实测跑通**：已判定阶段 **182/495（36.8%）→ 495/495（100%）**，全部 313 个原本只能给候选集的节点被解决。逐条与 GICS 分不开的情况对照：苹果 3571→品牌整合、英伟达 3674→中间制造、微软 7372→平台服务、特斯拉 3711→品牌整合、沃尔玛 5331→分销服务、埃克森 2911→上游资源。各环节公司数：中间制造 142、支持性行业 139、分销服务 75、平台服务 60、品牌整合 57、上游资源 22。
  - **B 方案落地**：`nodes.json` 新增 `stagePerformance`，按价值链环节汇总当日涨跌，**等权与市值加权并列给出不互相冒充**；阶段未判定的不摊入任何环节、过期报价不计入均值，两者单独计数；行情值沿用站内 `sp500.json`，未重算。
  - **Form SD 是唯一实测产出具名实体的来源**：应用材料的冲突矿产报告 510KB、366 表格行、**325 个 RMI 冶炼厂编号**（样例 `CID000004`…）；英伟达 278KB、407 表格行。2/4 家检出——苹果与博通漏检是探针只取前 2 个候选文档、CMR 附件排在后面，不是数据没有。
  - **为什么这条路和前两条不同**：客户集中度只需披露占比不需具名（78 处披露 → 1 条边）；全文反查按词频排序把诉讼方推到最前（77 处提及 → 0 条）；**Form SD 强制列出冶炼厂，且有 RMI CID 全球统一编号**。CID 让实体按编号规范化而不必靠名字匹配——正好避开本项目踩过两次的「同一实体多种名称写法」问题。
  - **边的语义已写进规范**：Form SD 名单表示「该冶炼厂出现在申报人供应链中」，是间接的、不含份额、不含层级的关系，**不得表述为「X 是 Y 的供应商」**。
  - **修掉实测中发现的两个真错**：① 33xx 整段归为冶炼会把康宁（SIC 3357 有色线材拉制）误判成上游资源，改为 3300-3349 冶炼精炼、3350-3399 轧制拉制铸造；② `coverage.stageByBasis` 把 495 个 `sic-refined` 节点全报成 `sector-initial`，等于把 SIC 升级的功劳记在板块级口径头上、低报了数据质量来源。后者能漏网是因为校验器只核对 `sector-ambiguous` 一项——已改为逐项核对，修好后立刻抓到旧文件里的错报。
  - **取数与构建分离**：`fetch_company_identity.py` 联网取 CIK+SIC 写缓存，构建脚本仍是纯离线可复算；缓存缺失自动退回板块级口径，单家失败沿用上一份有效值，整体 SIC 覆盖率低于 80% 判定失败并保留旧缓存，不用空值覆盖。
  - 校验器断言 22 → 47（新增 13 条 SIC 用例 + 无法解析必须返回 None + 逐项口径核对）。**未部署。**

- 2026-09-02，**反查实测同样否决：两条免费路线都走不通，「完整产业链」目标需要收缩**：
  - **反查干净结果**：排除目标自身申报（92/100 条）后，7 份原文共 77 处提及——**客户语境 0 处（0.0%）**、诉讼 18 处、其他 59 处。
  - **分析到的公司比数字更说明问题**：VirnetX Holding（3 年，各 6 处诉讼语境）、Voip-pal.com（2 年）——**全是专利诉讼方**。根因是全文检索按相关性排序而相关性≈词频：**提「Apple Inc.」最多的是起诉苹果的人，不是供应苹果的人**。真实供应商只会在客户集中度附注里提一两次，专利诉讼方会提二十次，排序天然把噪声推到最前。
  - **两条路都实测否决**：正查（逐家解析 10-K 找客户名）78 处披露 → 1 条真实边；反查（按名搜谁提到）77 处提及 → 0 条客户语境。**SEC 申报文件不系统性地编码供应商关系**——这不是方法问题，商业产品年费以万美元计正是因为它们建立在人工策展、进口提单和专有数据源上。
  - **修掉连续两轮的同类取样错误，都是我自己的**：首轮没排除目标自身申报，8 份全是苹果自己的文件；次轮按名字字符串排除，漏掉大写变体（EDGAR 同一 CIK 有 `Apple Inc.` 58 份与 `APPLE INC` 101 份两种历史写法），5/8 仍是苹果自己的。身份判定必须用标识符不能用名字。另修掉样例显示宽窗口、分类却用窄句子导致人工核对失效的问题。
  - **有效且可复用的产出**：`efts.sec.gov` 语法完整可用——表单过滤使总数由 `10000 (gte)` 落到精确的 `1796 (eq)`，日期切片可用（126 / 77 均为 eq），**上限不构成障碍**；返回 `entity_filter`、`form_filter`、`sic_filter`、`biz_states_filter` 四维聚合，`entity_filter` 能直接列出谁提到了目标，比逐份抓原文便宜得多。
  - **仍可做的**：第 0 层已交付的 495 节点可用 SIC 升级 313 个待细化节点；Form SD 冲突矿产每家 5～13 份且含冶炼厂名单，是结构化真实的上游来源（格式待探）；少数公司自披露的供应商名单；小规模人工策展逐条挂出处。
  - **明确不可做**：用模型记忆补全关系、把「提到」当成「供应关系」、把覆盖率不足说成完整。
  - **未部署。** 第 0 层的 495 个节点不受影响。

- 2026-09-02，**EDGAR 实测：基础设施全通，但客户集中度抽取被否决——探针在写抽取器之前拦下了会产出错误关系的方案**：
  - **基础设施全部可用**：ticker→CIK 解析 **495/495 = 100%**；SIC 行业码可得且能区分 GICS 板块区分不了的公司（AAPL 3571 电子计算机 / NVDA 3674 半导体 / QCOM 3663 通信设备 / LRCX 3559 专用机械）；Form SD 每家 5～13 份，第 3 层可行；10-K 取回 1.5～3.4MB、100～421ms，全量 495 家约 **9.6 分钟**；`efts.sec.gov` 全文检索可用。
  - **抽取不可行，且原因不是正则写得差**。10 家样本共定位到 **78 处**客户集中度披露段落，其中 6 处含公司名（7.7%）；逐条核对后**真正可用的只有 1 条**——`QUALCOMM Incorporated.` 是申报人自己，`Net The Company` 与 `Major Customers The Company` 是表格标题噪声，只有 LRCX 的 `Samsung Electronics Company` 是真实客户名（且被截断）。**8/10 家公司一处都没点名**：AAPL、NVDA、AVGO、SWKS、JBL、GLW、MU、AMAT。
  - **根因是披露制度**：ASC 280 要求披露重大客户的存在与占比，**不要求披露身份**。美光原文即标准写法——`Revenue from one customer was 17%`，有金额有占比、没有名字。这类段落是线索不是边。
  - **真正的风险是误报**：抽出的 6 条里 3 条是噪声。照此建边会产出**指向错误公司的关系**，正是规范里定义的唯一不可挽回的错误。探针的自动结论行写的是「可进入抽取器开发」，但人工核对抽出的名字后判定为否——**不以自动结论代替核对**。
  - **改道方向**：不再逐家解析 10-K 指望里面有名字，改为按已知大公司名在全体 10-K 里**反查谁提到它**（`efts.sec.gov` 已实测可用）。精度高得多，但其查询语法、结果上限与误报率**未探测前不得推进**。
  - **同轮修掉探针自身三处缺陷**：① 点名率算了却没打印，导致首轮只看到「命中 1/7、3/7、5/7」而不知道真实产出为零——判定门槛已由「命中」改为「点名」；② 样本只有 3 家且选型偏向终端品牌，扩到 10 家并按客户集中度分层；③ 苹果供应商名单地址靠猜且猜错，改为多页面 + 全文发现（三个候选页面仍未找到名单，页面里唯一的 PDF 是《供应商行为准则》，第 1 层入口需另找）。
  - **未部署。** 第 0 层的 495 个节点不受影响，仍正常发布。

- 2026-09-02，**产业链图谱第 0 层落地：495 个标普成分股节点上线，关系边仍为 0**：
  - **新增 `scripts/supply-chain/build_chain_nodes.py`**，生成 `apps/supply-chain/nodes.json` 与 `health.json`。只读站内 `apps/companies/sp500.json`，**不联网、不新增任何数据源**，节点骨架直接复用站内每日更新的成分股清单，不另建第二套事实来源。
  - **实测输出后推翻了首版设计**。首版给每个节点一个单一阶段并附 `stageAmbiguous` 歧义标记，跑出来一看：**苹果、英伟达、微软全被标成「中间制造」**——对微软和苹果都是错的。加歧义标记也救不回来，页面上出现「微软 = 中间制造」就是对一家真实公司的错误断言，与仓库「不用默认值静默覆盖有效数据」直接冲突。
  - **改为：歧义板块不给结论，只给候选集**。板块与阶段一一对应时才给 `stage`；横跨多段时 `stage` 为 `null`，改给 `stageCandidates`。于是「微软 = 中间制造」变成「微软 = 待细化（可能：中间制造／品牌整合／平台服务）」——后者才是这份数据实际支持的说法。
  - **代价是首版只有 182/495（36.8%）节点有确定阶段**，其余 313 个只给候选集。这个数字本身就是有用的信息：它精确量化了「GICS 一级板块不足以定位产业链位置」，并会随 SIC 行业码与真实边落地而上升。`health.json` 的 `stageResolvedPct` 跟踪这条曲线。歧义**不算故障**（`status` 仍为 `healthy`），只有板块对不上映射表才算。
  - **「无证据不上图」现在有两道防线，不靠自觉**：生成脚本的 `assert_edge_contract()` 在写盘前拦一道，新增的 `scripts/validate_supply_chain_graph.py` 在发布侧再拦一道。第 0 层没有任何证据来源，因此 `edges` 恒为空数组——这不是待办，是契约生效的结果。
  - **校验器用注入违规的方式实测过拦截能力**，不是写完就算：无证据的边、证据缺 URL、非 https 出处、`confidence` 越界、板块级推断冒充公司级结论、宣称完整（`claimComplete: true`）、空文件覆盖有效数据——**7 项全部拦下，未改动的真实文件无误报**。一个不会失败的校验器等于没有校验。
  - **新增 `.github/workflows/supply_chain.yml`** 并接入 `scheduler.yml` 第二梯队。它读 `companies` 生成的成分股清单，因此与 `asset_ranking` 同样须等 `companies` 本窗口成功后再触发。调度器第二梯队由写死单个工作流改为可扩展的待触发列表，**语义保持不变并用桩函数实测四个分支**：companies 成功且两个都没跑→都派发；companies 失败→都不派发、留待下个 tick；asset_ranking 已跑→只派发 supply_chain、不重复；两个都跑过→都跳过且省掉一次 companies 状态查询。
  - **提交前跑两道校验，任一失败即不提交**：抽取规则断言（22 项）与图谱契约校验。工作流只暂存自己拥有的两个路径，无差异时跳过提交，推送遇冲突按仓库既有约定 rebase 重试。
  - **未部署，未合并。** 下一步：在 Actions 跑 EDGAR 探针，据实测结果决定抽取器怎么写。

- 2026-09-02，**供应链板块主线改为「全球产业链图谱」：先建证据规范与 EDGAR 可行性探针，一条边都还没落地**：
  - **方向调整**：板块重心由物流通道（港口·咽喉要道）转为**公司级产业链关系**——以标普 500 为骨架，呈现每家公司在产业链中的位置，可下钻查看单家公司的上下游关系网。先前推的物流层来源探针与许可规范未废弃，降为同一板块的宏观背景层，两者在 `Supply Chain Source Probe` 里以互不依赖的两个 job 并存。
  - **先说清楚做不到什么**：完整准确的公司级供应链关系数据**没有免费版本**，做这门生意的 Bloomberg SPLC、FactSet、S&P Capital IQ / Panjiva、LSEG、Sayari 年费以万美元计。因此本板块交付的是**可证据化的产业链子集**，页面必须显示覆盖率，**永远不宣称完整**。一张 500 条有出处的边，价值高于 5000 条来路不明的边——后者在金融语境下是负资产。
  - **确立最高优先级规则：无证据不上图**。模型「知道」台积电给英伟达代工，但**没有出处的行业知识不是数据来源**，写进 `data.json` 就是对真实企业断言未经证实的商业关系。规则落到架构上：每条边必须携带非空 `evidence[]`（原始文件 URL、文件日期、文中定位、原文引用），由生成脚本硬校验而非靠自觉；`confidence` 只有 `disclosed` 与 `inferred` 两档且不得混用；**模型生成的文本不得作为任何一条边的 evidence**，只能描述已有的边，不能创造边。
  - **新增 `scripts/supply-chain/probe_edgar_relationships.py`**：实测 SEC EDGAR 能否规模化抽出带出处的关系——CIK 解析率（用站内 `apps/companies/sp500.json` 的 495 个真实代码，不另建清单）、SIC 行业码可得性、真 10-K 的规则命中率、全量运行耗时估算。合规按 SEC 要求办：声明身份的 User-Agent、间隔 0.35s 远低于每秒 10 次上限、联系方式从 `SEC_CONTACT` 环境变量读取，**不硬编码任何个人邮箱**。
  - **探针把「定位」和「点名」分开报告**，因为这是两件事：大量公司只写「一家客户占营收 22%」而不写是谁——这类段落是线索不是边。只有点名了对方的披露才可能成为一条边，所以后者才是真实产出量。
  - **新增 `scripts/validate_supply_chain_extraction.py`：22 项离线断言，先于抽取器存在**。抽取规则退化的后果不是「少几条边」，而是「边指向错的公司」——对真实企业断言假关系，比没有数据严重得多。用例全部来自开发中的真实失败，不是补写的：① 限定词只写单层时 `accounted for 20% of our net revenue` 命中不了，而这恰恰是**唯一会点名客户的那类句式**，规则「能跑」却抽不到任何有用的边；② 裸 `Co` 后缀把小标题 `Customer Concentration` 误抽成公司名 `Customer Co`；③ 后缀不按长度排序时 `Corp` 把 `Microsoft Corporation` 截成 `Microsoft Corp`。修复后定位 9/9、点名判定 9/9、误报 0/4。
  - **修掉一个冒烟测试抓出的真 bug**：全文检索候选 URL 带未编码空格，`urllib` 直接以 `InvalidURL` 拒绝——不是网络问题，是代码问题。改为预先百分号编码。
  - **新增 `docs/SUPPLY_CHAIN_GRAPH.md`**：固化数据模型（节点／边／证据／覆盖率）、无证据不上图的硬规则、免费一手证据源（EDGAR 客户集中度、企业自披露供应商名单、Form SD 冲突矿产冶炼厂、Exhibit 21 子公司）、价值链六阶段与 `stageBasis` 口径自报机制、可复用资产清单与六层路线。
  - **价值链阶段按方案 C 定案**：先用板块级初步口径上线并逐节点标注 `stageBasis`（`sector-initial` / `sic-refined` / `edge-derived`），第 2 层真实关系边完成后校正。当前只有 GICS 一级板块（11 类）可用，粒度明显偏粗——同属「科技」的英伟达与微软产业链位置完全不同，因此页面必须显示口径级别，**不得把板块级推断显示成公司级结论**。
  - **本次仍未取得任何真实数据**：开发会话出网策略拦掉 `sec.gov`、`apple.com` 等全部目标域名（403 且明确要求不得绕行），探测必须在 Actions 机房运行。**没有一条关系边被写入仓库。** 离线可做的验证已全部做完：22 项抽取规则断言、`py_compile`、YAML 结构、全网络不可达时的失败路径冒烟。
  - **未部署，未合并。**

- 2026-09-02，**新开「全球供应链」板块：第一步只做来源探针与许可规范，不落地任何页面代码**：
  - **补的是站内唯一缺失的一层**。33 个应用全在「价格侧」——宏观雷达看利率与信用，商品看价格，公司看市值；没有一个覆盖「实物流动」：船在不在走、港口堵不堵、咽喉通道通不通。新板块补这一层，不与既有栏目重叠、不替代、不迁移。
  - **先探后建，第一步刻意不写页面**。新增 `scripts/supply-chain/probe_supply_chain_sources.py` 与 `Supply Chain Source Probe` 工作流：只读探测候选来源在 Actions 机房取不取得到、还更不更新、许可能不能用。只读、不写仓库任何数据文件、不改任何清单、密钥只从环境变量读取且绝不打印、逐候选独立 `try/except`、请求间留间隔、全局请求上限 90。报告以 7 天构建产物留存，不进 Git 历史。
  - **本领域的坑是许可，不是技术**。BDI、Drewry WCI、Freightos FBX、Xeneta、ISM 供应商交付分项全是商业授权，与仓库已因许可放弃的 `SPX`／`NDX`／`DJIA`／ICE 美元指数／LBMA 定盘价同类。探针因此把「许可」与「可取」列为**同等准入条件**，逐条标 `GOV`／`IGO`／`PRIV`。ATA 卡车吨位 `TRUCKD11` 与 Cass 货运 `FRGSHPUSM649NCIS` **故意留在候选清单里**——它们在 FRED 上确实取得到，探针会以 `[!!]` 标出「取得到但不许登记」，留证以防日后被误加回来。
  - **PortWatch 采用「先发现、后探测」，不写死服务 ID**。先读站点 DCAT 开放数据目录列出真实存在的数据集，再探测相关图层的字段与日期字段。凭印象写死接口正是 `scripts/probe_commodity_sources.py` 顶部记录的 `B0=F` 教训——那次一行 unavailable 把整条日更管道标成 degraded。
  - **GSCPI 顺带回答依赖问题**：探针会判断数据文件是不是标准 zip 容器。是则可用标准库 `zipfile`＋`ElementTree` 解析，不必新增依赖（仓库规则不自动装依赖）。
  - **本次未取得任何真实数据，这一点不含糊**。开发会话的出网策略拦掉了全部四个目标域名（`fred.stlouisfed.org`、`api.worldbank.org`、`portwatch.imf.org`、`www.newyorkfed.org`，代理返回 403 且明确要求不得绕行），因此探测**必须在 Actions 机房运行**——本仓库的探针本来就是这么用的。文档里所有来源均标注「待实测」，**没有一条序列被登记**。
  - **本地只做了失败路径冒烟测试**：全网络不可达时 36 个候选逐条独立失败、不中断、报告结构完整、结论正确降级为「PortWatch 未探到可用图层，通道层需降级为月频/年频口径」。这验证的是错误处理，不是数据可用性。
  - **新增 `docs/SUPPLY_CHAIN_SOURCES.md`**：固化许可红线表、四层结构、可复用的既有资产、探针要回答的 5 个问题、PortWatch 不通过时的降级方案，以及两条本板块专属的真实性要求——① 数量口径（到港艘次、吞吐量）不得与价格混排或换算成指数后隐去原始口径，卫星 AIS 推断值必须标明为推断；② 事件解读只能是可复算的规则摘要，不得用 AI 生成叙述充当事实来源。
  - **可复用清单已核实到文件级**：投入层直接读站内 `apps/commodities/data.json`（铁矿石、澳洲动力煤、日本 LNG、镍锌铅锡、天然橡胶、棕榈油、原木锯材本就是供应链投入端，零新增数据源）；FRED 双路径取数复用 `scripts/commodities/build_commodities.py`；世界银行免密钥调用复用 `scripts/world-economy/build_economy.py`；地球与航线渲染复用 `apps/finance-terminal/finance-terminal-globe.mjs` 已导出的 `projectPoint()`／`greatCirclePoint()`／`drawRouteLayer`／`drawHubs`。
  - **未部署，未合并**。下一步是在 Actions 运行探针，据报告决定登记清单；若日频通道层不可得，按降级方案改道——此时尚未花费任何前端工作量。

- 2026-08-30，**热力图与气泡图补上按住左键拖动平移；品类行情页删去那段长说明**：
  - **拖动平移原来是缺的，不是要改**：两张图的视口 CSS 早就写了 `cursor: grab / grabbing`，`aria-label` 也写着「放大后可拖动查看」，但 JS 里从来没有实现——光标在骗人。现在补上：按住左键拖，画布跟着手走，松手即停。
  - **视口吃不下的位移交给页面**：热力图视口没有高度约束，纵向本来就没有可滚动的余量（实测 scrollHeight 1875 ≈ clientHeight 1875），所以纵向拖动会接力成页面滚动。手感上就是「抓住图往任意方向拖」，而不是只有左右能动。
  - **三个坑都躲开了，每一个都有断言守着**：① 瓦片是 `<a>` 链接、气泡可点击，拖完不能顺手把链接点开——超过 5px 位移才算拖动，并在捕获阶段吞掉浏览器补发的那次 click（原地点击仍正常跳转，实测拖过瓦片不跳转、单击 NVDA 正常进详情页）；② 触摸屏原生就能滑动，再接一套指针拖动会打架，所以只接鼠标/触控笔，触摸指针直接放行；③ 拖动中禁掉文字选中与原生链接拖拽，否则一拖就是一片蓝或拖出个链接影子。
  - **拖动态改用 `.is-panning` 类而不是 `:active`**：点一下瓦片链接也会触发 `:active`，那时并没有在拖，光标不该变成抓手。拖动开始时顺手收掉已经弹出的悬浮提示。
  - **两处 `zoomhint` 补上「按住左键拖动平移」**，让这个能力看得见。
  - **品类行情页删掉 `#board-intro` 那段 1364 字的说明**（`apps/markets/index.html`）。删的只是这一段：板块标题、搜索、分类页签与表格都在；来源披露也没被削掉——顶部「数据日 / 数据源 9 家」统计块、页首简介与每行的来源、口径列都保留（实测页面仍显示「数据源 9 家，数据日 2026-05-01 ~ 2026-08-30」）。`apps/finance-terminal/index.html` 上还有一段同名但内容不同的说明（它含指向本页与热力图的导航链接），未在本次要求范围内，保持原样。
  - **验证**：Playwright 18 项全过——横向拖动双向跟手、纵向接力页面滚动、拖过链接不跳转、原地点击仍跳转、气泡图同一套交互、松手后 `is-panning` 已移除、提示框收起、触摸与右键都不被接管、无 JS 报错，以及品类行情页段落确已移除且来源披露仍在。
  - **过程中修了一次自己的测试**：首轮 4 项平移断言全红，但排查后是测试把鼠标落点算到了窗口外（缩放按钮的自动滚动把页面推到 scrollY=1448，`boundingBox()` 是文档坐标而 Playwright 鼠标用的是可视区坐标）。改成取「元素与可视区的交集中心」后全绿，被测代码未改。
  - **已部署**（2026-08-30，经所有者确认后合并 `main`）。

- 2026-08-30，**富豪榜修掉 4 位数排名被头像遮挡、改成分页、中文名覆盖率 7%→85%**：
  - **修回归：4 位数排名被切掉**。上一轮扩到全榜后榜尾排到 #3408，3417 人里 **2418 人（71%）是 4 位数排名**，而排名列宽还是按 3 位数定的 30px（手机 24px）。实测 4 位数在 1.05rem 下要占 **37.4px**，缩字号救不回来（0.8rem 仍需 28.5px），只能加宽列：桌面 40px/1rem、手机 36px/0.9rem。360/390/768/1280 四档实测排名完整显示、与头像有清晰间距。这是我上一轮扩容时没检查排名位数带出来的，页面上表现为「1042」显示成「104」。
  - **无限滚动改分页**。3400 余人时滚动加载的硬伤是尾部不可达——要看第 3000 名得先滚过 2900 张卡片。改成**每页 100 条**＋页码条＋跳页框后，「第 3000 名」就是第 30 页，一步到位。搜索与排序作用于**全榜**而不是当前页；页码写进 URL hash（`#p=30`），刷新、收藏、分享都停在同一页；每页 DOM 恒定约 1250 节点，不再越滚越重。
  - **中文名 250 → 2919 人（7.3% → 85.4%）**。新建 `scripts/billionaires/names_zh.json`（2927 条），取数脚本改为加载该文件——2900 条内联进 `.py` 会让文件彻底无法审阅，顺带把脚本从 500 行压回 281 行。
  - **收录口径写死在文件和注释里**：非汉字圈姓名按《世界人名翻译大辞典》惯例音译——音译是同一个名字的另一种书写，不是编造；**中国大陆/港澳台/日/韩/越等汉字圈人物的罗马化姓名，只在能确指其人时才写汉字**。"Wang Wei" 可能是王伟/王卫/王薇，猜错就是对一个真人断言假事实，所以宁可留空、回退英文原名。同一英文名在榜上对应不同人物的（榜上有两个 Zhang Jian）一并剔除，否则会张冠李戴。整理过程中撤回了 6 条已经写出来的猜测汉字（马来西亚郑氏四姐弟、一个日文汉字、一个粤语姓氏）。
  - **剩下的 498 人不是漏网，是口径本身**：其中 467 人来自中国大陆(344)、台湾(33)、新加坡(23)、韩国(22)、香港(18)、日本(14)、马来西亚(13)——正是上面那条规则划出来的边界。要继续提高覆盖率只能逐人查证，不能靠规则。
  - **验证**：Playwright 22 项全过（4 位数排名不溢出 × 4 档宽度、分页/跳页/末页置灰/URL hash/搜索跨全榜/排序重置/空状态、无 JS 报错），360/768/1280 三档页面、卡片、页码条均无横向溢出；`py_compile` 与 JSON 解析通过；取数脚本在分支上手动跑通两轮真实抓取。
  - **已部署**（2026-08-30，经所有者确认后合并 `main`）。

- 2026-08-30，**富豪榜从前 250 扩到全部亿万富豪（约 3400 人），前端改分批渲染才扛得住**：
  - **榜单范围**：`TOP_N` 250 → 3428（福布斯 2026 年度榜的亿万富豪总数，门槛净值 ≥ 10 亿美元），接口 `limit` 320 → 4500 留取数余量。这是数据源的物理上限——排到这里之后没有人可排了。**实测实时榜当日返回 3422 人，过滤后上线 3417 人**，总财富 $20.46T（与福布斯公布的 $20.1T 同量级）。
  - **前端不改就没法扩**：先实测了旧版全量渲染的代价（Chromium，屏蔽头像请求）。3428 人时 DOM 到 4.1 万节点，**手机（390px + CPU 4× 降速）上搜索框每敲一个字要 1044ms 重建整张表，切一次排序要 2489ms**——等于打不了字。250 人时这两个数还只是 82ms / 229ms，所以问题是扩容带出来的，不是原来就有的。
  - **改成分批渲染**：首屏只建 60 条，滚到底再追加（`IntersectionObserver`，距底 600px 预加载）；过滤/排序结果缓存在 `state.view`，追加批次时不重算；搜索加 180ms 防抖。实测同一台「手机」上 **DOM 40984 → 783 节点，切排序 2489ms → 49ms，按键处理 1044ms → 0ms**（真正的重建被防抖收敛成一次 49ms）。
  - **踩到的两个坑，都是测出来的**：① 自动加载和「加载更多」按钮不能并存——按钮一进视口就触发追加，新卡片把它往下推，用户永远点不中（Playwright 连点 22 次全落在卡片上）。现在按钮只在没有 `IntersectionObserver` 时作为兜底露出。② `.more` 用了 `display:flex`，会盖掉 `[hidden]` 的 `display:none`，搜索无结果时那一块根本没藏住，补了显式规则。
  - **并列排名不再被切开**：福布斯用竞赛式排名，越往榜尾并列组越大（现在前 250 里 rank 194 就并列 7 人，$1B 门槛附近可达数十人）。原来按人数硬切会把同一名次的人切掉一半，页面上表现为「并列第 N 名」只显示了其中几个。改成边界落在并列组中间时补齐整组再截断。
  - **体积**：输出改成「人物数组每人一行」的紧凑 JSON。全榜约 **1.17MB**，比 `indent=2` 的 1.50MB 省 22%（按天提交一年差 100MB 以上），同时每人单独一行，`git diff` 仍能逐人比对——纯紧凑写法会把全文压成一行，数据写坏时在 diff 里看不出来。
  - **中文名如实回退**：`NAME_ZH` 词典 258 条，覆盖的是榜单头部（前 250 命中 93%）。扩到全榜后**尾部绝大多数人显示福布斯英文原名**，不做音译臆造。页面说明与 `note` 字段都写明了这一点，命中人数每次取数时算出来写进 `note`。
  - **顺带补上的规范项**（都在本次改到的文件里）：`data.json` 补 `frequency`/`status` 元数据；页面补 `prefers-reduced-motion` 降级、排序按钮 `aria-pressed`、控件 `:focus-visible` 焦点圈。
  - **验证**：Playwright 21 项全过（自动加载 / 按钮兜底 / 键盘 Enter / 搜索 / 空状态 / 排序 / 并列组 / 无 JS 报错），360、768、1280 三档宽度无横向溢出；`py_compile` 通过；`cut_at_top_n` 与 `dump_rowwise` 各有单元断言（含往返一致性）。
  - **真实取数暴露了两个只有跑通才看得见的问题，都已修**：
    - **榜尾混进了已经不是亿万富豪的人**。首次取数返回 3422 人，末 5 条是 Kanye West $0.40B 与 Elizabeth Holmes / Gary Wang / Rene Benko / Sam Bankman-Fried 四个 $0.00B——福布斯实时榜会继续跟踪已跌出门槛的前富豪。页面写的是「净值 ≥ 10 亿美元」，挂 $0.0B 的行出去自相矛盾。加 `MIN_WORTH_B = 1.0` 过滤，日志报出滤除人数，**上线人数 3417**。
    - **国家词典不够用了**。全榜覆盖 82 个国家/地区，原词典 68 条，35 人回退成「🌐 + 英文原名」。补上实测出现的 16 个（含 Forbes 写作 `Czech Republic` 而非已收录的 `Czechia`、`Eswatini (Swaziland)` 而非 `Eswatini` 这两处写法差异）。补录后只剩 2 条国籍字段本身为空的条目仍是 🌐，属数据源缺失，不臆造。
  - **本地无法验证取数的说明**：开发环境出网策略拦截 `forbes.com`（代理 403），脚本改动是在分支上手动触发 `billionaires.yml` 跑通并验证的（run 33286910425 / 33287031882 / 33287118447）。全部前端验证最后又对着**真实全榜数据**重跑了一遍，22 项全过。
  - **已部署**（2026-08-30，经所有者确认后合并 `main`）。

- 2026-08-29，**气泡图加缩放、股价统一带 $，并修好「每周/月度/年初至今」画出空白图的问题**：
  - **修 bug（我自己上一轮漏的）**：三档区间的气泡图是空白的。原因是 `sp500.json` 里还没有 `returns` 字段——上一轮我给 `attach_returns` 加了回写 sp500 的代码，但**公司榜日更管道自那以后没跑过**，所以字段一直是空的，而我把切换按钮先上线了。这次跑了一轮日更把数据补上。
  - **更要紧的是空白本身没有交代**：整批缺这一档时页面画一张空图、什么都不说，读者只会以为页面坏了。现在如实写明「站内暂时没有这一档的区间涨跌，由日更管道回写，下一轮跑完即会出现」，并且不拿别的档位顶替。契约补上这一条——原来的断言只管住了「缺的那几家不画」，没管住「全都缺时要说出来」，这正是它漏出去的原因。
  - **气泡图加缩放**：与热力图完全同一套交互（滚轮 / 按钮 / + − 0 键、锚定光标、到极限档放开滚动）。放大同样是**在更大画布上重排一次**而不是糊着放大——实测 1×→3×，写得出公司名的气泡由 26 增至 236、写得出股价的由 13 增至 164。
  - **股价统一带 $**：热力图瓦片、气泡图标签、数据表与无障碍读数一律 `$319.70`。这一页上同时有百分数、市值（亿/万亿美元）与股价三种数字，光一个「319.70」读不出它是价格。
  - **色阶边界随区间缩放**：修完空白之后才看出来的第二个问题——色阶的 ±0.1/±1/±3 是给**当日**定的，拿去看年初至今几乎每一家都越过 +3%，整张图全绿，颜色不再区分任何东西。现在每一档区间自带倍数（周×2、月×4、年初至今×10），图例按放大后的真实边界重写（年初至今是「跌超30% … 涨超30%」），并且钉住「标签写的边界必须与实际着色一致」。
  - **已部署**（2026-08-29，经所有者确认后合并 `main`；数据 `2d35166`、前端 `4e333c4`；`Finance Terminal Quality` run 33262001256 全绿，31 步全过含五档 Chrome 回归；GitHub Pages 已在 `4e333c4` 上构建部署成功）。

- 2026-08-29，**标普500热力图新增气泡图，两张图在美股开盘后跟着动，并加上滚轮缩放与股价标注**：
  - **气泡图**：同一批成分股换一种看法——横向按行业分列，纵向是这一档的涨跌（当日／每周／月度／年初至今可切），气泡面积正比于市值。颜色沿用热力图那套已校验的发散色阶：两张图摆在一页上，不该为了看第二张重新学一遍颜色。行业身份由列的位置与列标题承担，**不另派十一种颜色**——气泡这类任意两点都可能相邻的图形，分类色最多撑得住三种，十一种在色觉差异下必然有几对分不开。
  - **纵轴按第2–98百分位取范围，不按极值**：实测这天 495 家里 96% 落在 −6.6%~+6.5%，但有一家 +22.4%；按极值定范围会被这一家撑开整根轴，其余四百多家挤成一条线。越界的少数几家贴边显示并描虚线圈，说明里点出有几家，真实值见悬浮读数与数据表。
  - **气泡半径按「总墨迹占画布多少」定，不钉死最大那颗**：市值最大与最小差 823 倍，开方后半径仍差 29 倍；把最大那颗钉在列宽上，中位数那家就只剩 3px，一个字也写不下。改成按总墨迹定后，筛到前 60/150 家时气泡自然变大、名字与股价就写得下了，而看全部 495 家时又不会糊成一团——面积与市值的比值始终恒定，契约里钉住了这一点。
  - **滚轮缩放热力图**：放大不是把同一张图糊着放大，而是在更大的画布上**重新排一次版**——实测 1280px 下从 1× 到 3×，写得出名字的格子由 41 个增至 284 个、写得出股价的由 15 个增至 198 个，小市值公司这才真的看得见。缩放锚定在光标处；到了最大/最小档还继续滚，页面照常滚动，不会把读者困在图里；按钮与 + − 0 键同样能缩放。
  - **股价标注**：热力图的大格补第四行股价，气泡图在放得下的气泡上写公司名与股价，数据表也补一列。标签**宁可不写也不截断**——中文名放不下就退回交易代码，两个都放不下就交给悬浮层与数据表；「美…」这种一个字加省略号既认不出公司又占地方。字画在独立一层并做碰撞避让，不会两行叠在一起。
  - **开盘后跟着动**：新增 `apps/companies/intraday.json` 盘中层，美股交易时段每约30分钟重取全部成分股，页面每20秒重读这份站内静态文件（不在浏览器里调用任何外部行情接口）。热力图重排颜色与数字，气泡图**只移动纵向位置**（横向位置是确定性的，因此看上去是上下浮动而不是整列重新洗牌）。**没有把任何东西说成实时**：批量接口实测全不通（详见管道那条），只能逐标的取，周期再短会打到限流。
  - **已部署**（2026-08-29，经所有者确认后合并 `main`；管道先行 `3a68e13`、首轮取数 `e4d87a5`、前端 `64f572a`；`Finance Terminal Quality` run 33260659877 全绿，31 步全过含五档 Chrome 回归；GitHub Pages 已在 `64f572a` 上构建部署成功）。

### 修改

- 2026-08-29，**债券品类接进各国十年期国债收益率，并在品类下按地区再分一层**（22 → 57 项，全站 665 → 685 项）：
  - **先探测、再登记。** 99 个候选在 Actions 机房实测（`Commodity Source Probe` run 33248459642）。这一轮问的不只是「取不取得到」，还有**是否还在更新**——OECD 2024 年改了数据投送方式，只看「取到了」会把一条 2018 年就停的序列当成今天的行情。实测拦下 13 个根本不存在的（中国、印度、印尼、巴西、土耳其、爱沙尼亚、拉脱维亚、立陶宛、保加利亚、克罗地亚、哥伦比亚等，HTTP 400），拦下 8 条取得到但早已停更的（冰岛停在 2022-08、俄罗斯停在 2018-06；IMF IFS 那一族美国停在 2021、日本/德国/法国/加拿大/印度停在 2017，整族弃用），并发现 FRED 上的欧元区 OECD 序列滞后半年，改用 ECB 同口径序列。
  - **最终登记 35 条**，逐条末次观测都是近月：FRED 转发的 OECD 长期国债收益率 32 国（美洲4、欧洲22、亚洲3、大洋洲2、非洲1），加 ECB 数据门户（免密钥）3 条——罗马尼亚、欧元区月度，以及欧元区 AAA 曲线十年点（本类里唯一一条日频的非美主权收益率）。
  - **分组不是纯地区，因为这一类里摆着三种量纲**：美债曲线的 11 个期限（同一个国家沿到期日展开，不是国别比较）、各国十年期收益率（按美洲/欧洲/亚洲/大洋洲/非洲分五组）、11 只债券基金的份额价格（美元价格不是收益率）。基金单列一组——把 21 美元的份额价和德国的 2.97% 并排摆，会被当成同一种数去比。
  - **频率如实标注**：除欧元区 AAA 曲线一条为日频外全部月频，涨跌是相对该序列自己上一观测（多数是上个月）的变化，不与美债曲线的日频当日变动混用；月频序列不给「每周」列，也不画日线、不出现 4 小时切换，页面上逐条写明原因。
  - **顺带修好一处既有的误导**：四个区间涨跌列（每周/月度/年初至今/同比）此前对收益率行也按相对涨跌幅显示——美债曲线那 11 行一直如此。3.05%→2.97% 是「下行 8 个基点」，写成 −2.62% 会被读成价格跌了 2.6%。现在收益率行的这四列与当期涨跌同为基点，并加了契约钉住。
  - 行情详情页新增这一类的读取器，各国十年期都能单独打开自己的走势页（德国那条可回溯到 1993-04，399 个月度观测）；页面上的频率也从机器可读的 `monthly` 改成中文「月频」，商品现货等既有品类一并受益。
  - 治理、数据质量、源健康三处契约同步登记；数据质量另加四条这条管道专属的断言。另把两处「同一个常量抄在多处」的老毛病改成按登记表现算：行情板「哪些品类分了组」不再手抄名单，加载器的上游/本地资源计数与逐档累计请求数不再手写魔数——这已经是本仓库同一类错误的第四次。
  - **已部署**（2026-08-29，经所有者确认后合并 `main`；管道先行 `c7edde6`、首轮取数 `0df22a3`、前端 `3c9b014`；`Finance Terminal Quality` run 33258482696 全绿，31 步全过含五档 Chrome 回归；GitHub Pages 已在 `3c9b014` 上构建部署成功）。

- 2026-08-29，**行情板品类「股票」改名为「公司」**（只改名，行数、口径、分组、数据与所有 `stock` 键名/锚点都没动）：
  - 这一类读的本来就是站内的全球公司榜，一行一家公司——点开是公司的走势页，右边挂的是标普500热力图，附加列是市值，二级分组是行业。叫「股票」时读者会以为里面有股票代码级的品种（同一家公司的不同上市地、ETF、优先股），实际一家公司只有一行；叫「公司」才对得上这一行真正代表的东西。
  - 改到的地方：行情板品类标签与英文名（`股票`/`Stocks` → `公司`/`Companies`）、行情页的品类标注、首页与数据枢纽的六类简介、行情板导语里的管道说明与涨跌口径句、`docs/MARKET_DATA_SOURCES.md` 第12.1节，以及契约里钉住六个标签的那条断言。
  - **没改**：风险地图那句「区域代表性股票指数的当日价格跌幅作为市场压力代理」——那是七组指数不是这一类；超级投资者页的「政治人物股票交易」、金融专栏正文与「黄金跑赢股票」同理。带日期的历史条目也保留原称呼。
  - 顺带把第12.1节表里的条数改成当前已发布的真实条数（商品73、指数64、公司449、外汇22、加密20、债券22）——原表写的是扩容前的目标值（16/24/40/12/20/14），跟页面对不上。
  - **已部署**（2026-08-29，经所有者确认后合并 `main`；`Finance Terminal Quality` run 33248158553 全绿，含五档 Chrome 回归；GitHub Pages 已在同一提交 `e575b6b` 上构建部署成功）。

- 2026-08-29，**终端两个分区改名**（只改名，内容、口径、数据与契约都没动）：
  - 「专业终端」→ **品类行情**。这一处其实是修不一致：该分区自己的 `<h2>` 一直写着「品类行情」，只有导航条与入口卡叫「专业终端」；而整个页面本来就叫「金融终端」，里面再有个「专业终端」也读不出区别。
  - 「核心资产」→ **市场基准**。这一块是道指、黄金、美债10年、美元指数、原油、比特币六项，是「扫一眼的跨资产基准」；叫「核心资产」会和 650 项的品类行情抢定位，读者会以为那才是主资产列表。六项一项没动。
  - 带日期的历史条目（本文件与 `docs/ROADMAP.md`）保留原称呼——它们记录的是当时的事实，不该被改写；`docs/MARKET_DATA_SOURCES.md` 里加了一句改名说明，免得有人对着旧名字找不到。

### 新增

- 2026-08-29，**金融终端参考稿第七轮修复：完整球体升级为行星指挥台，三工作区补齐各自的专业仪器语言**。
  - **完整球体**：桌面地球由36vw封顶650px、横向1.11倍拉伸收回到26vw封顶445px，并取消横向变形；球体直径按Canvas真实半径限制在约20vw，1041 / 1672 / 2048三档均能把上下边缘完整放进首屏英雄区。
  - **真实夜景与大气**：继续使用站内本地 `earth-night.jpg` 做正射纹理，增强纹理中的暖色城市灯局部峰值，不绘制虚构灯带；经线由45度间隔降到60度、网格透明度减半。球面外增加硬质青色电离层与蓝紫外逸层，极区增加青紫光柱与柔光冠。
  - **空间纵深**：Canvas原有大圆连接之外，HTML/SVG装饰层新增前景和后景轨道、三颗数据卫星、四组脉冲信标、雷达扫描扇区、标定环和稀疏星团；全部 `aria-hidden`，不显示模拟读数，现有图注明继续声明连线只是时区连接示意、不是资金流向。
  - **工作区专属元素**：品类行情叠加盘口深度、价格阶梯与趋势轨迹；宏观研究叠加收益率曲线扇面与流动性扫描镜；实时事件叠加事件雷达、脉冲波与影响信标。底层图形只作视觉仪器，前景表格、曲线和事件仍全部读取已有已校验快照。
  - **性能与降级**：新增视觉集中在本地CSS与内联SVG，不增加常规加载JavaScript；桌面规则以1041px为边界，移动端仍使用既有独立纵向信息层级；所有旋转、扫描、漂浮和脉冲均响应 `prefers-reduced-motion`。**已部署**（2026-08-29，经所有者确认后由 PR #77 合并 `main`；`Finance Terminal Quality` run 33260324303 全绿，含 360 / 768 / 1280 / 1672 / 2048 五档Chrome实拍；GitHub Pages 由 `main` 直接提供服务）。

- 2026-08-29，**金融终端参考稿第六轮修复：地球由放大平面贴图升级为多层全息空间主体，三工作区补齐各自的仪表纹理**。
  - **球体比例**：桌面地球从40vw、横向1.22倍拉伸改为36vw封顶650px、横向1.11倍，并把球心下移，让完整上缘与极光冠进入首屏；1800px以上再独立封顶，避免宽屏重新放大。
  - **夜景质感**：正射夜景渲染上限由520px提到700px、源纹理采样由1024px提到1536px，增强原图真实城市灯的局部对比；经纬网减少为三条纬线与45度经线并压低亮度，陆地点阵只作纹理补充，不再盖过夜景。
  - **空间层**：同一Canvas内新增蓝紫极光帘、双层大气边缘、前后景卫星环、星点与移动粒子；七条连接按纽约、伦敦、法兰克福、迪拜、孟买、新加坡、上海、东京的真实坐标走球面大圆，仍由原图注明确声明为时区连接示意、非资金流向。
  - **版面元素**：品类行情（原专业终端）补市场矩阵分隔与扫描层，宏观研究补曲线/流动性扫描环，实时事件补时间线脉冲纹理；标题增加各工作流的短功能码，入口按钮增加聚焦光，不新增任何行情、事件或判断值。
  - 新增大圆端点与弓高纯函数契约，保留减少动态效果、页面不可见暂停、单一动画帧与纹理缓存；完整离线数据、来源、加载、代理许可和五档响应式契约均通过。**已部署**（2026-08-29，经所有者确认后合并 `main`；`Finance Terminal Quality` run 33243334886 五档Chrome回归全绿；GitHub Pages 由 `main` 直接提供服务）。

- 2026-08-29，**金融终端参考稿丰富度第五轮修复：三工作区由线框占位升级为真实数据预览，并封住宽屏横向裁切**。
  - **专业终端**：保留已校验的全球指数表，新增同一跨资产快照的六项当日强弱队列；代理、过期、降级和缺涨跌条目仍不进入预览。K线、成交量、时间轴和强弱条的对比度同步提高。
  - **宏观研究**：从宏观快照读取2Y / 10Y / 30Y美债收益率，按明确的基点变化复算上一观测并绘制两条曲线；底部补上SOFR、10年美债与联储资产三项真实读数，缺任一期限即不宣称曲线完整。
  - **实时事件**：经济日历随首屏双帧绘制后的risk延迟组加载，显示Forex Factory真实事件、本地时间与高/中/低影响等级；右栏改为同一跨资产快照的资产异动方向与强度，并明确标注「非因果」，不把同日涨跌冒充事件影响。
  - **视觉密度**：背景补回星点、微网格、地平轨道、HUD刻度、行情带双弧边、工作区四角光标、扫描线与分段强度条；元素均为本地HTML/CSS/SVG，不新增第三方脚本或伪造数值。
  - **宽屏裁切**：终端页根节点禁止横向滚动，外壳和三工作区全部允许网格子项收缩；1800px以上单独收回地球尺度，避免装饰变换扩展文档宽度后把LOGO、左侧判断区和第一张工作台平移出截图。
  - 新增并扩展入口卡纯函数契约（指数、异动、宏观曲线、经济事件），并把用户实图尺寸2048×1219纳入Chrome截图、溢出和证据回归；代理历史按周期保留旧四档证据的原始分母，同时接受当前五档证据，不因测试矩阵扩展清空既有周期。加载器、视觉数据与金融终端完整离线门禁均通过。**已部署**（2026-08-29，经所有者确认后合并 `main`；`Finance Terminal Quality` run 33239792988 五档Chrome回归全绿；GitHub Pages 由 `main` 直接提供服务）。

- 2026-08-29，**行情板股票扩到全部 500 家，并在品类下按行业再分一层**（科技 / 金融 / 工业 / 医疗健康 / 可选消费 / 必需消费 / 通信服务 / 能源 / 公用事业 / 原材料 / 房地产）。分组条末尾挂「标普500热力图」入口——同一批公司换成按行业分块、按市值定面积的方块图。
  - 每一家都能打开自己的完整走势页，八档区间（1个月至全部）都可用，不再只有前 100 家有。
  - **热力图改以中文公司名标注**：英伟达 / 苹果 / 伯克希尔 / 摩根大通 / 埃克森美孚……放得下的大格再补一行交易代码，放不下中文名的小格退回显示代码。

### 修改

- 2026-08-29，**公司历史改为「按名次分片 + 迷你走势窄文件」两路存放**，这是把股票扩到 500 家的前提。
  - 直接把 500 家的完整历史放一份文件，打开股票品类要下 830KB、打开任一行情页要下近 2MB。实测分片前后：**打开股票品类 1244KB / 1980ms → 543KB / 710ms**；**打开第三片公司的行情页 约2.3MB → 654KB**。
  - `spark.json`：只留最近 60 个交易日（行情板迷你走势正好只用这么多），一份约 217KB，打开股票品类时读它。
  - `history-N.json` / `history-monthly-N.json`：完整 260 个交易日与全部月线，按市值名次每 100 家一片；逐行的 `historyShard` 写在 data.json 里，行情页据此只取自己那一片。
  - 公司名次天天在变，跨片移动的公司若只拿本片的上一份做沿用就会丢历史。因此每轮先把各片合回一份、再按新名次重新分片。缩编时多余的旧片由管道自己删掉。

### 修复

- 2026-08-29，**行情板股票的「年初至今」在改用窄文件后会全部变成「—」**：60 个交易日算不出年初至今与同比。改由管道在有完整历史时算好四档区间涨跌、写回 data.json 逐行（口径与跨资产管道一致：最近观测对锚点日或之前的最后一个观测，锚点比序列起点还早就留空，不拿最早的点冒充）。页面因此不必为两列数字去下载 500 家的完整历史。

- 2026-08-29，**标普500热力图**（新页面 `/apps/heatmap/`）：按行业分块、按市值定面积、按当日涨跌上色。
  - **先确认名单拿得到再做**：站内的公司榜是「全球市值前 500」，不是标普500——里面有台积电、沙特阿美、三星、阿斯麦，还有 50 家未上市公司。探测四个公开来源后，datahub 的成分股 CSV 可用（503 个代码，与标普500的份额类数量一致）；Wikipedia 与 iShares 两路取不到。
  - **覆盖度先量后做**：把名单与站内清单对了一遍，`universe.json` 盖住 493/503。缺的多数是同一家公司的写法差异（`BRK.B` vs 站内 `BRK-B`、`GOOG` vs `GOOGL`），管道里做了分隔符归一化；真正没有的约 5 家逐个列在文件的 `missing` 里，页面上照实写出「未覆盖 N 家：…」。
  - **面积严格正比于市值**，这是方块图唯一的量化承诺。用 squarified 算法排布，逐条离线校验过面积成比例、不重叠、不越界、行业标题条不占公司面积。
  - **颜色不是唯一编码**：发散色阶两条分支各自由站内既有涨跌色出发、按 OKLCH 保持同一色相且亮度单调，逐档跑过校验；每块瓦片同时写出带 ▲▼ 的涨跌数字（字号随瓦片大小走），另有图例与完整数据表。每档自带 ink，瓦片上的字最差一档也有 4.45:1 对比度。
  - **「没取到」和「没变化」是两种颜色**：缺当日涨跌的单独着色，不涂成「基本持平」——没取到不等于没变化。这条由契约钉住。
  - **行业涨跌按市值加权**，不是等权平均：等权会让一家小公司的暴涨看起来像整个行业在涨。
  - 窄屏默认只画市值前 60/150/300 家并在标题上写明「显示市值前 N 家（共 M 家）」，可切到全部；不是悄悄少画几百家。
  - 数据由公司管道同一次取数产出（`apps/companies/sp500.json`），不另开一条管道重复取五百只股票。

### 修改

- 2026-08-29，**行情板股票行数 40 → 100**，公司管道的日线历史覆盖同步 40 → 100 家，每一行仍都画得出迷你走势。
  - 这两个数分别写在 JS 与 Python 里，此前还有第三处写在校验脚本中。新增跨语言校验强制两者相等——只改一处，页面上后面几十行会显示「无序列」，不报错、也没人会立刻发现。同类的「常量抄了两份」在本仓库已经出过三次。

### 修复

- 2026-08-29，**热力图上线了却找不到入口**：新页面只在首页与数据中心登记了，而「全球市场行情」「金融终端」「全球公司榜」这三个页面的导航里没有它——从这几页进来的人根本看不到。三处一并补上，并逐页验证链接可达、顶栏在四档宽度下不溢出。
- 2026-08-29，探测工具在上游把 `currency`/`type` 显式返回成 `null` 时会崩掉整轮探测：`dict.get(k, "")` 的默认值对「键存在但值为 None」不生效，直接拿去格式化抛 `TypeError`。三处一并兜住。

- 2026-08-29，**指数扩到 64 条，并在品类之下按地区再分一层**（美洲 / 欧洲 / 亚洲 / 大洋洲 / 非洲）。已部署。
  - **先探测再登记**：参考站 Indexes 分区列了一百多条，逐条向数据源探测 55 个候选，只登记确实取得到、且 `instrumentType=INDEX` 的 26 条。探测同时校验返回的名称与计价币种，防的是「取得到但不是这个东西」（见 `QA=F`：真实存在，返回的却是汇率）。
  - **取不到的一条都不登记，也不拿别的顶替**：俄罗斯MOEX、捷克PX、匈牙利BUX、保加利亚SOFIX、罗马尼亚BET、克罗地亚CROBEX、冰岛全指、巴基斯坦KSE100、越南VN、迪拜DFM、阿布扎比ADX、埃及EGX30、尼日利亚全股、哥伦比亚COLCAP、上证50、创业板指——在免费公开源上要么 404、要么一年只有一个观测点。
  - **南非 Top40 美元计（`^JN0U.JO`）探测可用但没有登记**：它是净总回报指数（含股息再投），与本清单其余的价格指数不是同一种口径，摆在一起比涨跌会误导。
  - 地区划分沿用参考站自己的分区：沙特等海湾市场归在亚洲，不另立「中东」——自己再划一条线只会和参考站对不上。
  - 分组是静态归类，只决定怎么摆，不参与计算，也不改动逐行的价格、涨跌、数据日与来源；某个地区当天一条数据都没有就不摆这个标签。

### 修复

- 2026-08-29，**三条指数的「地区」列一直是空的**：波兰WIG20、智利IPSA、恒生科技。
  - **原因**：这三条的主代码在数据源上取不到，落进快照的是回退的 ETF 代理代码（`EPOL` / `ECH` / `3033.HK`），而地区登记表里只登记了主代码。
  - **修法**：代理代码一并登记；并新增契约——清单里每一个**可能落地**的代码（主代码、回退、代理）都必须登记地区与分组，漏一个就在加代码的那一次提交让 CI 变红，而不是等它在页面上显示成空白。契约在登记表被改名或重构时会直接失败，而不是当作空表静默放行。
- 2026-08-29，行情页统计格「商品分组」改名为「二级分组」：指数也分组之后，这一格统计的是所有分了组的品类（商品 7 组 + 指数 5 组 = 12 组），继续叫「商品分组」是错的。

- 2026-08-28，**行情详情页加 4 小时线，区间条上方多一层「日线 / 4小时」粒度切换**。已部署。
  - **数据**：新管道 `scripts/asset-tracker/build_hourly.py` 取 Yahoo 的 1 小时行情，按 UTC 对齐聚合成 4 小时桶（每桶取桶内最后一个收盘），写 `apps/asset-tracker/hourly.json`，每 4 小时跑一轮。覆盖跨资产 107 项 + 公司榜前 40 + 加密 20，共约 167 个标的。
  - **这不是交易所原生的 4 小时 K 线**。Yahoo 对外只有 1 小时粒度，4 小时桶由本站聚合，与交易所自己划分的 4 小时周期不一定对齐。聚合是确定性运算，拿同一份小时线可复算出同一条曲线；文件里逐条标 `aggregated: true`，页面上也照实写出来。
  - **没有小时观测的标的不显示这个切换**，而不是显示一个空图：FRED 的商品现货与官方指数（36 条）、美债收益率曲线（11 条）在源头就没有小时数据，这些标的连 `hourly.json` 都不去请求，「逐项来源」里写明「该标的在源头没有小时级观测，站内不提供 4 小时线」。给它们画 4 小时线只能靠插值，那是伪造。
  - **区间按天数而不是按点数裁剪**（3天 / 1周 / 2周 / 1个月）：各市场每天成桶数不同（加密全天候 6 个、美股约 2 个），按点数裁会让「1周」在不同市场对应完全不同的真实跨度。
  - **来源不同就明说**：加密的报价在站内来自 CoinGecko，而这条 4 小时线来自 Yahoo——同一标的两个来源，切到 4 小时时页面会写出来。序列本轮沿用上一份时也会标出来。
  - 休市缺口如实留空，不插值、不前向填充；图上时间标签为 UTC（桶本来就是按 UTC 切的，换成本地时区会让同一根柱子在不同时区显示成不同整点）。
  - **文件用「共享时间轴 + 逐标的列」压缩**，与站内日线历史同一套格式：逐标的各存一份时间戳会把文件推到兆级，而页面每次只读其中一条序列。保留窗口 35 天。
  - **治理**：新数据集 `asset-tracker-hourly`，可写路径只有 `hourly.json` 一个文件；日更的 `data.json`、盘中的 `intraday.json`、公司榜与加密的任何文件都不在可写范围内，并在路径契约里逐条钉死。
  - **契约**：`scripts/validate_asset_tracker_hourly.py` 守四件事——不越界（只出现已发布快照里的标的）、不冒充（自报 `realtime=false` 与聚合来源）、不造数（桶必须对齐、不越到未来、不越出保留窗口）、不留空壳（写进文件的序列至少两个真实观测）。20 条违规逐条验证会被拦下。前端侧另有一节钉住缺观测丢弃、UTC 标注、按天裁剪与两套区间键不重名。
  - 四档宽度（360/768/1280/1672）实测：切换出现与否、区间换套、UTC 轴标签、44px 触控目标、无横向溢出、无脚本错误全部通过；`hourly.json` 尚未生成时详情页照常工作、不显示切换。

- 2026-08-28，**日频商品现货补上 5年 / 10年 / 25年 / 全部四档长区间**。
  - **问题**：布伦特现货、亨利港天然气、丙烷、航空煤油、汽油零售这 5 条日频序列，管道只滚动保留 400 个日观测（约一年半），详情页的长端四档一直是禁用状态——看上去就是「这个品类没有历史数据」。
  - **修法**：向 FRED 额外要一份同一条序列的**官方月末聚合**（`frequency=m, aggregation_method=eop`），存进月频桶。这是数据源自己做的降采样，不是本地把日线折成月线——两者口径不同，混用会让长区间的收盘对不上。取不到就只是没有长区间，近端不受影响。
  - 详情页的长端一律读月频桶：月频序列本来就在那里，日频序列另有这份官方月末聚合；桶里没有就自然禁用，不拿日线冒充月线。


- 2026-08-28，**行情板逐行补上「变 / 每周 / 月度 / 年初至今 / 同比 / 数据日」六列**，一屏能读到的信息量翻了一倍。
  - **绝对变化（变）**：由已发布的最新价与涨跌幅现场复算（价 − 价 ÷ (1+涨跌%)），不引入第二个事实来源；涨跌缺失就留「—」，不推算。
  - **四档区间涨跌**：跨资产管道（106 行）直接沿用上游已经算好的 `w1/m1/ytd/y1`；其余 109 行（股票、加密、商品现货、美债曲线）由站内历史现场算——**复用迷你走势那一次历史读取，一个品类仍然最多触发一次历史文件请求，不新增任何请求**。
  - **口径与上游一致**：都以「最近观测」对「锚点日或之前的最后一个观测」比较，锚点当天没有观测就顺延到更早的一个，绝不前向填充。锚点比序列起点还早就留空——序列不够长就如实说没有，不拿最早那个点冒充一年前。
  - **月频序列不给「每周」**：往回推 7 天落到的还是上一个月度观测，算出来的数字其实是月度变化。与其给一个会被当成周度读的值，不如留空。这条由契约钉住。
  - **响应式逐档收起**：1400px 起收「数据日」，1200px 起收「变」与「月度」，1040px 再收「每周」，620px 只留「标的 · 最新价 · 涨跌」三列。四档（360/768/1280/1672）实测均无横向溢出。
  - 契约新增：绝对变化可反推前值、非数字上游值必须落成 null 而不是 0、锚点顺延与越界留空、月频不得给周度、跨资产行必须沿用上游而不是退回现场计算。


- 2026-08-28，**修复：分阶段加载的资源计数在三处各写一份，扩容必漏**。
  - **症状**：行情板新增第七份数据源后，浏览器回归探针的 `stagedDataLoading` 在 360 / 768 / 1280 / 1672 四档全部失败。取数、渲染、分区状态全部正常，纯粹是探针里写死的 `sourceRequestCount === 20`、`requestCount === 21`、`networkRequestCount === 21`、`requestStates.length === 21` 没跟着改。
  - **这是同一类错误的第三次**（前两次：`app.js` 的记录数白名单、健康契约的按数据集写死分支）。资源清单每扩容一次，就要在离线加载器契约、浏览器探针、以及探针内部四处计数里同步改数字，漏一处就红。
  - **修法**：加载器的快照多带一个 `registeredSourceCount`——由它自己的资源登记表去重后自算；探针改为断言 `sourceRequestCount === registeredSourceCount`、`requestCount === registeredSourceCount + 1`，不再抄硬编码数字。「不该多取」仍由 `duplicateNetworkRequestCount === 0` 与「配置只有一份」守住，检出能力没有削弱。
  - 四档探针本地实测由全红转为全绿；离线全套通过。


- 2026-08-28，**商品现货与官方指数接入行情板（第二步：前端）**，商品品类从 33 行扩到约 69 行。
  - **两条管道并成一类**：交易所期货来自跨资产管道（Yahoo，日频），现货与官方指数来自新的商品管道（FRED：EIA 日/周频现货 + IMF 月频初级商品价）。行情板把两边并进「商品」这一个品类，按已有的七个二级分组摆开。
  - **频率绝不混用**：期货那半边的涨跌是当日变动，现货与指数那半边一律是「相对该序列自己的上一观测」，多数为月度。「口径」列现在有六种取值——期货 / 现货 / 月度现货 / 周度均价 / 月度指数 / ETF代理。迷你走势的无障碍说明也按各行自己的频率措辞（「个月度观测」而不是「个交易日」）。
  - **摘要改为给数据日区间**：一类里混着日频与月频后，只写最新那天会把整类说得比实际更新。数据日不一致即写 `2026-07-01 ~ 2026-08-28`，一致才写单日。
  - **新增 4 个日频期货**（跨资产管道，商品 32 → 36，全站 103 → 107）：`TTF=F` 荷兰TTF天然气（**欧元计价**，价格格里跟着写出币种）、`HRC=F` 热轧卷板钢、`DC=F` 三类牛奶、`CSC=F` 奶酪。四个都先在机房实测过才登记。
  - **详情页支持新品类**：`kind=commodity` 读商品管道自己的数据与历史；月频序列只进长端区间，不塞进「1个月/3个月」那几档——把 400 个月度观测按日线档位切会把月频说成日频。
  - **降级边界**：商品管道是可选来源。文件缺失或读取失败时，期货那半边照常显示、不算管线故障，也不摆空占位。
  - 契约用合成载荷把解析逻辑测透（频率标注、涨跌基准、日频/月频分桶、未登记组名落进「其他」、本轮未取到的序列不得以空行进板、管道整份缺失时期货那半边照常显示）。360 / 768 / 1280 三档以真实数值夹具实测：69 行 / 七组 / 六种口径 / 每行都有走势 / 无横向溢出 / 无页面报错。
- 2026-08-28，**修复：新数据集只登记一处会在运行时炸掉整轮取数**（商品管道首轮实测暴露）。
  - **症状**：商品管道首轮 36/36 全部取到、`data.json` 与 `history.json` 都已写出，却在最后一步生成健康文件时抛 `ValueError: 未知数据集：commodities`，整轮失败、什么都没提交。
  - **根因**：`DATASET_SPECS` 登记了新数据集，但 `_dynamic_records` 与 `_row_is_dynamic` 各自硬编码了「按数据集写死的分支」，未知数据集直接抛异常。**登记一个数据集要同时改三处，漏一处就在运行时炸**——这与同日 `app.js` 前端记录数白名单漏改是同一类错误。
  - **修法不是补分支，是让它不可能再漏**：两个函数改为由登记项的 `staticRowFlags` 驱动，默认「全部行都是动态行情」，只有确实含慢变量估值的数据集（公司榜的未上市估值、资产榜的静态存量）在自己的登记里声明哪些字段代表静态行。三个既有数据集的动态行计数逐条复核与改造前完全一致（103 / 450 / 235）。
  - **补一条挡住这整类错误的回归**：离线校验现在遍历 `DATASET_SPECS` 里的每一个数据集，用最小合成行确认它能生成健康快照、动态行计数可复算。以后再登记新数据集，漏改别处会在离线校验里失败，而不是等到线上取数跑完才炸。


- 2026-08-28，**新增第二条商品管道「商品现货与官方指数」（第一步：管道本身）**（`scripts/commodities/`、`apps/commodities/`）。
  - **为什么要第二条管道**：站内商品行情原本全部来自 Yahoo 的交易所期货（日频）。参考站上大量品种——铀、铁矿石、锌、镍、铅、锡、动力煤、棕榈油、天然橡胶、羊毛、牛肉、三文鱼——在免费日频源上**根本没有代码**。它们有官方序列，只是频率更低：EIA 现货是日频/周频，IMF 初级商品价格是月频。与其说"取不到"，不如按真实频率如实接进来。
  - **36 条 FRED 官方序列**：能源 8（布伦特现货、亨利港天然气现货、丙烷现货、航空煤油、汽油零售均价、动力煤、日本LNG、铀）、工业金属 5（铁矿石、镍、锌、铅、锡）、农产品 5（棕榈油、葵花籽油、菜籽油、橄榄油、大麦）、软商品 7（天然橡胶、茶叶、香蕉、粗/细羊毛、原木、锯材）、畜牧与水产 6（牛肉、猪肉、禽肉、三文鱼、虾、鱼粉）、商品指数 5（IMF 全部初级商品／能源／金属／食品／工业原料）。
  - **频率逐条如实标注**：月频就是月频，涨跌一律是「相对该序列自己的上一观测」，不是当日涨跌。日频与月频的历史分桶存放——压进同一条日期轴会让月频序列几乎全是空位。
  - **先探测、再登记**：新增 `scripts/probe_commodity_sources.py` 与 `Commodity Source Probe` 只读工作流（不写仓库、不提交任何外部内容），91 个候选在 Actions 机房逐个实测（FRED 54/59、Yahoo 29/32）。**它拦下了两类错误**：`B0=F` 确认在数据源上没有可用日线；`QA=F` 虽然取得到，返回的却是 GBP/AUD 汇率而不是原油——凭印象登记就会是第二个 `B0=F`，而且更隐蔽。探测因此**保留为常备工具**：往任何行情清单加代码之前先跑一次。
  - 独立工作流 `commodities.yml`（独立并发组，可写路径只有自己那三个文件，动不了期货管道任何文件）并入每日调度；`FRED_API_KEY` 为可选加速，缺失时退到免密钥的 `fredgraph.csv` 公开导出。治理、逐条数据质量、源健康三处契约同步登记；新管道首轮生成前，两处校验如实报 SKIP 而不是失败，源健康诊断报告单列 `skippedDatasets`，不把「还没生成」算成健康或失败。
  - **本步不动任何前端**：读取这份数据的行情板改动放在第二步，等这条管道真的生成出数据之后再上——先上前端会让每个访客的行情板都打一个 404。


- 2026-08-28，**商品品类在品类之下再分一层（能源 / 贵金属 / 工业金属 / 农产品 / 软商品 / 畜牧 / 商品指数），并按组扩容 6 个新标的**。
  - **先说扩容的边界**：参考站把商品排到近百项，本站在「免费 + 不写死密钥 + 不在浏览器里调外部接口」这三条同时成立时拿不到那么多——LME 锌镍锡、铀、钢坯、欧洲与英国天然气、各国电价这些在免费日线源上没有可用代码。因此本轮只加了**确实取得到**的 6 项，宁可某一组只有两三行，也不登记取不到的代码：取不到的行会让整条日更管道长期标成 degraded，而页面上仍旧一行都不会多。
  - **新增 6 个标的**（跨资产日更管道，商品 27 → 33 项，全站 98 → 104 项）：`B0=F` 蒙贝尔维尤LDH丙烷、`KE=F` KCBT硬红冬小麦两项是交易所期货；`DBB` 工业金属篮子（铝锌铜）、`DBC` 综合商品指数、`GSG` 标普GSCI商品指数、`KRBN` 全球碳排放权四项是**基金份额价格**，逐条在数据里写明「是基金价格而不是任一金属现货价／指数点位／配额价」，详情页的「口径说明」原样显示这句话。锌与碳配额是站内此前完全没有覆盖的东西。
  - **二级分组**：商品这一类现在按七组摆开。分组是静态归类，只决定怎么摆——不参与任何计算，不改动任何一行的价格、涨跌、数据日与来源。列表里每组前有一条小标题（组名 + 本组项数），品类标签下多一排筛选芯片（`aria-pressed` 的按钮，不是第二组标签页——面板仍是同一个品类的 tabpanel）。选中某一组时该组全部摆开、不再折叠；「全部」视图仍按折叠阈值收起（商品的阈值由 6 提到 8，让首屏至少完整放下一组）。搜索词也能命中组名。
  - **某组当天一条数据都没有就不摆这个标签**，也不留空位：`商品指数` 那一组要等日更管道下一轮取到那四项才会出现，在此之前页面上只有六组——这是如实反映当前数据，不是占位。
  - **「口径」列不再一律写「期货」**：现在按工具本身取值——交易所期货写「期货」、EIA 官方现货序列写「现货」、基金写「ETF代理」。这三者不是同一种东西，此前混成一个词是把基金价格说成了期货价。
  - **契约测试**：分组的离线契约拦下四件事——某个商品代码没登记分组（会落进「其他」并让校验失败，逼着扩容时同步登记）、同组的行被别的组打断、分组计数与逐行复算对不上、以及分组过程改动了任何一行的数值。`口径` 列逐行必须能由代码本身复算。
  - 校验：`validate_finance_terminal.py`、`validate_finance_terminal_board.mjs`（新增一组分组契约）、加载器、地缘风险、逐条数据质量、四份源健康、治理、发布门禁、许可与盘中契约全部通过；`py_compile` 通过；360 / 768 / 1280 三档实测两页均无横向溢出、无页面报错、分组芯片触控目标 44px、筛选后行数与组内条数一致。**已部署**（2026-08-28，经所有者确认后合并 `main`，`Finance Terminal Quality` #164 全绿；GitHub Pages 由 `main` 直接提供服务）。
  - **上线当天按首轮真实取数撤下 1 项**：`Asset Tracker` 首轮实测 103/104 成功——`KE=F`、`DBB`、`DBC`、`GSG`、`KRBN` 五项全部取到（`GSG` 年初至今 44.88% 对 `CL=F` 的 44.83%，GSCI 能源权重高，量级与方向互洽）；`B0=F`（NYMEX丙烷）返回「行情数据点不足」，该代码在数据源上没有可用的免费日线。它只会把整条日更管道长期标成 `degraded`，而页面上一行都不会多，因此当天即从清单撤下，商品定为 32 项、全站 103 项。撤下后重跑日更管道，覆盖率回到 100%、管道回到 `healthy`。
  - **同时修掉扩容漏掉的一处镜像**：`app.js` 里另有一份前端侧的「已登记期望条数」白名单（`asset-tracker: [56, 98]`），扩容时只改了 Python 侧的健康契约、漏了它，导致数据刷新落地后终端的源健康适配器抛出「健康覆盖数量无效」。已同步为 `[56, 98, 103]`，并把健康契约的历史值集合收回单值。
  - 已知限制：本轮只改脚本与前端，`apps/asset-tracker/data.json` 仍是上一轮日更的 98 项，新增的 6 项要等 `Asset Tracker` 工作流下一轮跑完才会出现在页面上（届时会先由 CI 证实这 6 个代码确实可取；若某一项取不到，它不会以空行进入行情板）。本环境的出网策略挡住了 Yahoo 与 TradingView，因此新代码未能在此处联网实测，仓库自带的浏览器回归脚本也因此在本环境无法跑完（已确认在未改动的基线上同样失败，与本次改动无关）；该脚本已在 CI 的 360 / 768 / 1280 三档跑通。

- 2026-08-28，**价格从「收盘日更」提到「盘中约30分钟」，并加上只由真实变化触发的数字闪动与走势线末端光点**。
  - **先说做不到的那部分**：秒级实时对股票、商品、指数、外汇，在「免费 + 纯静态站 + 不在浏览器里调用外部行情接口」这三条同时成立的前提下拿不到——免费且允许浏览器直连的行情源只有加密类，其余都要么要密钥、要么不给跨域。所以本轮没有把任何东西说成实时，做的是把刷新周期从「一天一次」压到「约30分钟一次」，并把这个周期在页面上写清楚。
  - **新增盘中快照管道**：跨资产管道分成两层。`data.json` 仍是收盘口径的当日快照，历史、排行与所有既有契约仍然只读它；新增的 `apps/asset-tracker/intraday.json` 只带最新价、相对前收的涨跌与各标的自己的报价时点，由新工作流每约30分钟跑一轮。文件自报 `realtime: false` 与刷新周期，说明里写明各交易所自身还有延迟、本站不保证也不声称实时。
  - **取数走的是日更同一套接口**：批量 spark 接口实测对这批参数返回 400，改用日更管道一直在用的 v8 图表接口逐标的取（因此周期定在30分钟而不是更短——与其把取数源打到限流、连带拖垮日更那条主管道，不如把「盘中」这两个字说得准一点）。
  - **前端活更新**：页面每20秒重读这份站内静态文件（仍然不在浏览器里调用任何外部行情接口），只有当某标的的盘中报价确实比页面上显示的数据日更新时才覆盖。标题旁写明「盘中快照 N 项 · 本屏覆盖 M 行 · 更新于 X 前 · 约30分钟一刷，非实时」；文件不存在写「暂无盘中快照」，超过90分钟未更新写「已过期」，读取失败写「读取失败」，三种状态措辞不同——它们对读者的含义本来就不同。
  - **数字闪动只由真实变化触发**：新取到的数值与当前显示相同就什么都不做。没有任何定时抖动——那等于伪造实时。
  - **走势线末端光点**：迷你走势与详情页大图的末端各加一个光点（大图另有一圈呼吸光晕），标的是「这条线画到哪一个真实观测为止」。系统开启「减少动态效果」时全部停下。
  - 新增离线契约 `scripts/validate_asset_tracker_intraday.py`：拦下日更清单以外的标的、无法由 `price/previousClose` 复算的涨跌、以及自称实时的文件；治理校验把盘中层登记为独立数据集，它只能动 `intraday.json` 一个文件。360/768/1280 三档浏览器回归通过，离线校验、质量、健康、治理与发布门禁全绿。
  - **首轮真实数据实测**：98/98 项全部取到，逐标的报价时点从 10 秒前（外汇 24 小时交易）到前一交易日收盘（美股休市）都有——页面对每一项显示的就是它自己的那个时点，不拿最新的一项代表全部。
  - **已部署**（2026-08-28，经所有者确认后合并 `main`；`Asset Tracker Intraday` #1 与 `Finance Terminal Quality` #163 全绿；GitHub Pages 由 `main` 直接提供服务）。

- 2026-08-28，**品类行情独立成应用：「全球市场行情 / Global Markets」**（`apps/markets/`），并进首页与数据中心。
  - **名字**：中文「全球市场行情」，英文 `GLOBAL MARKETS`。它与「大类资产收益率」不是一回事——后者比的是各品类的收益率排名，这一页是逐个标的的报价与走势，口径不同、互不替代，因此各自成页。
  - **一份代码两页共用**：新页直接复用金融终端那份数据层与视图（`finance-terminal-board-data.mjs` / `-board-view.mjs`），六份数据文件的相对深度相同，不需要第二套取数逻辑，也不会出现两套口径。行情板样式抽成共享的 `terminal-board.css`，金融终端「专业模式」与本页长得完全一样。
  - **逐行链接跨目录可用**：`quoteHref` 增加 base 参数，由页面用 `data-quote-base` 声明详情页位置，两页的行都能正确指向同一个 `quote.html`。
  - **页面自己的统计条**：标的总数、品类数、数据日区间、今日涨跌家数与数据源家数，全部由本页已经画出来的行汇总，不引入第二套口径；数据日不一致时给区间而不是只写最新那天。
  - **首页**：数据列表新增 `01 全球市场行情`（原 01–19 顺延为 02–20），首页应用计数 16+ → 17+，中英文案同步。**数据中心**：新增同名卡片，预览读它体量最大的那条管道（跨资产），并写明「另有公司榜、加密与美债曲线」，卡片链接指向新页面——数据中心的卡片首次支持「链接目录」与「预览数据目录」分开。站点地图同步收录。
  - **入口互链**：金融终端的品类行情说明里给出新页面入口；行情详情页顶部同时保留「全球市场行情」与「金融终端」两个返回入口。
  - 360 / 768 / 1280 三档实测新页与详情页均无横向溢出；金融终端三档浏览器回归通过，离线校验、质量、健康、治理与发布门禁全绿。
  - **已部署**（2026-08-28，经所有者确认后合并 `main`，`Finance Terminal Quality` #162 全绿；GitHub Pages 由 `main` 直接提供服务）。

- 2026-08-27，**「专业终端」入口卡预览接入真实全球指数涨跌**。逐块审查效果图后确认：底部三张卡的预览是最后一处大差距——效果图是真实数据表，我们是空条。
  - **先纠正一个此前的错判**：我之前说这三张预览「只能是装饰底图，因为品类行情与经济日历属于延迟加载分区」。实测首屏其实已经取了 11 份 JSON，其中就有跨资产管道 `asset-tracker`（56 个标的、含当日涨跌），地缘风险定价一直在用它。所以指数预览完全可以上真值，**不新增任何请求**——加载器按资源键去重。
  - **新增 `finance-terminal-gateway-preview.mjs`**：按需导入，只镜像已校验的当日涨跌，与品类行情板同源、不另算口径。逐行只收 `dataMeta.mode=market` 且 `status=ok`、未过期、当日涨跌可用的标的；任一条件不满足就不进表，宁可少几行也不推算补齐。
  - **代理标的不进这张表**：如以 ETF 代理原指数的沪深300，这里没有位置写清代理关系，未加说明地展示会把代理当成原标的。它们在品类行情板里有完整披露。
  - **数据日给区间不给最新值**：各行数据日不一致时表头写 `08-26~08-27`，只写最新的一天会把整张表说得比实际更新。
  - **涨跌不只靠颜色**：正负号与颜色同时给出；逐行 `title` 带该行自己的来源与数据日。
  - **无障碍随之修正**：预览容器原本整块 `aria-hidden`（纯装饰）。显示真值后，数据表改为对辅助技术可见并带标签，同卡里的走势图与强弱条仍保持 `aria-hidden`。
  - **状态齐全**：跨资产管道失败时表头写「跨资产管道不可用」、各行留空，不装作有数据（已实测 `asset-tracker` 返回 500 的情况）。
  - 新增离线契约测试（代理/过期/降级/缺涨跌条目一律不进表、数据日区间、正负号格式）；离线校验 81 项全绿；360 / 768 / 1280 / 1440 / 1672 五档实测通过，另跑了复刻 CI 断言的可读性探针；CI 浏览器回归在 360 / 768 / 1280 三档通过。**已部署**（2026-08-27，经所有者确认后合并 `main`，`Finance Terminal Quality` run 33111775914 全绿；GitHub Pages 由 `main` 直接提供服务）。

- 2026-08-27，**首页与参考效果图第三轮对齐：字体与读数措辞**。这轮按要求把效果图的元素逐块过了一遍，抓到的主因是排版而不是布局。
  - **读数改用比例无衬线体**：效果图里 `5.4` / `4.2` / `5,321.41` / `-0.32%` 全是比例字体，我们一律用等宽体，字距被拉宽，整体气质偏「终端」而不是「仪表盘」——这是看上去差距大的主因。总览首屏的 HUD 读数、证据条与行情带的名称和数字改为 `var(--sans)` 并开 `tabular-nums` 保持列对齐；`RECENT OBSERVATIONS` 一类微型技术标签仍是等宽。品牌字距同步收紧一档。
  - **风险雷达等级改中文优先**：`LOW RISK / MODERATE / HIGH RISK` 此前只有英文，既不符合「中文界面优先」，也与效果图的「中等」对不上。改为「低风险 · LOW RISK」等中英并列，并给出短态 `data-short-state`。
  - **首屏 HUD 只取短标签**：极光首页同步模块新增短态优先取值——优先用来源节点声明的短态，其次取「中文 · ENGLISH」的中文段。首屏现在读作「中性 / 中等 / 偏低」，与效果图一致；完整判语（如「低于历史平均压力」）在「市场状态」卡片里原样保留。OFR 金融压力的短态由同一个正负比较派生，不引入新的判断口径。
  - **行情带走势图加高**：走势图从约 22px 提到 38–48px（按宽度），压紧上方留白，观测窗口标注再压暗，与效果图里走势占格高约三分之一一致。
  - **未采纳的一项**：效果图页脚把来源做成一排芯片，实测拆分后我们的真实来源名（`FRED H.10（DTWEXBGS自动更新）` 等）每个只剩 7 个字符可见，比原来的整行文本更难读——芯片形态只在效果图那种 8 字符占位厂商名下成立。已回退，改为再放宽来源格宽度。
  - **修复本轮引入的一处回归**：第一次提交给行情带读数钉了 `line-height: 1.16`，行盒被固定后不再随字体度量伸缩；本地是文泉驿、CI 是 Noto CJK，在 CI 上字形盒更高就出现 `scrollHeight > clientHeight`，踩中浏览器探针的 `overviewCardLegibility`（1280px 失败）。已移除该行高覆盖并在原处留下注释说明不可再钉死；走势图改为靠上方腾出的留白长高，`min-height` 回到原值，空间紧张时不再顶破卡片。另经对照测量确认：首屏本来就会滚动（main 基线同为 928px / 视口 925px），滚动条不是本轮引入的。
  - 离线校验全绿（80 项）；360 / 768 / 1280 / 1440 / 1672 五档实测无横向溢出、无页面报错、无文本截断；CI 浏览器回归在 360 / 768 / 1280 三档通过。**已部署**（2026-08-27，经所有者确认后合并 `main`，`Finance Terminal Quality` run 33109809534 全绿；GitHub Pages 由 `main` 直接提供服务）。

- 2026-08-27，**首页与参考效果图第二轮逐块对齐**。上线后所有者仍反馈「差距很大」，本轮把上一轮没抓住的四个形态差异补上，仍然只改呈现，不动行情、来源、时效、代理披露与降级契约。
  - **行情带改成参考稿的弧带**：之前是平直矩形条，效果图是一条两端收窄、上下缘为椭圆弧的发光带。改法是把水平圆角半径取满宽的一半、纵向上缘 42px 下缘 20px，让上下边框各自连成一整段椭圆弧；格子背景改透明由弧形透出，六格不再靠纵向位移假装曲线（参考稿里读数是平齐的）。同时解开分区通用样式的 `overflow: hidden` 与矩形描边——那两条会把弧带裁回矩形。
  - **图标换成图形徽章**：证据条三项改为圆形描边内嵌 SVG（地球 / 盾牌 / 水滴）；行情带六格改为实心彩色徽章，按品类取色（红 / 蓝 / 灰 / 金 / 白 / 橙），替掉此前的细描边等宽字形。
  - **地球**：边缘光改为方向性渐变，左上缘最亮、绕到右下熄灭，与参考稿一致；极光帘幕加强并偏洋红；城市连线弓高加深并提到地球画布之上——此前连线被画布盖住，只有球体外的一小段可见，现在是横跨球面的长弧。
  - **工作流预览补密度**：收益率曲线补节点与「当前 / 历史对比」图例；事件时间线补高 / 中 / 低影响等级色签；资产影响强度条由单条渐变改为三段式。预览仍是 `aria-hidden` 装饰底图，不含任何数值。
  - **页脚状态条**：每组标签前补参考稿的小图标块，来源与状态两格再放宽，减少省略号；来源名保持站内真实管道（FRED / EIA / CoinGecko / TradingView），未改成效果图上的示意机构名。
  - 离线校验全绿（80 项）；360 / 768 / 1280 / 1440 / 1672 五档实测无横向溢出、无页面报错、无文本截断；CI 浏览器回归在 360 / 768 / 1280 三档通过。**已部署**（2026-08-27，经所有者确认后合并 `main`，`Finance Terminal Quality` run 33081429029 全绿；GitHub Pages 由 `main` 直接提供服务）。

- 2026-08-27，**首页与参考效果图逐块对齐（参考首页精修第三版）**。所有者反馈“实际落地图与效果图差别太大”，本次只改呈现，不动任何行情、来源、时效与降级契约。
  - **地球回到正圆**：撤掉把画布横向拉伸 1.22 倍的变换，按参考稿把球心摆在总览区 45% / 63% 处，直径约等于参考稿的比例；同时撤掉画布上三条装饰性卫星椭圆与背景网格线，纬经线、陆地点阵与边缘辉光整体压暗，读起来是夜地球而不是线框球。
  - **市场连线改为屏幕空间绘制**：新增 `finance-terminal-orbit-links.mjs`，按四个城市标记的实测位置算出弧线并随尺寸重算，连线永远落在标记点上，不会因为地球自转而漂走。连线与图注一致，仍是时区连接示意，不表示资金流向。
  - **极光帘幕**：地球上缘补上参考稿里的紫青色极光（`screen` 混合），窄屏与减少动画偏好下不受影响。
  - **四个状态表盘重画**：环形从放射状齿纹改为参考稿的 3/4 弧环（用边框拼弧，不依赖 `mask`），环内换成内联 SVG 图标（地球 / 盾牌 / 波形 / 数据库），环径与读数字号按参考稿收窄。
  - **证据条改为判语在前**：三块证据由“标签在上、读数在下”改为参考稿的“判语在上、证据标签在下”，并按内容自适应宽度，`中性 · NEUTRAL` 这类读数不再被截断；≤620px 单独排一行。
  - **行情带按参考稿重排**：读数与涨跌同排，走势图吃满每格剩余高度并补上面积填充；观测窗口标注（`RECENT OBSERVATIONS · n / 8`）改为浮在右上角的小字，既保留口径又不再压掉走势；图标只占名称那一行，不再与数字叠字；免费代理格的组件区同步撑满。来源、数据日、代理说明与状态在“核心资产”视图与页脚状态条里保持完整。
  - **三个工作流入口预览补密度**：品类行情加表头与分隔、跨资产趋势补 K 线与量能底图和时间轴、收益率曲线补 3M–30Y 期限轴、流动性监测补三格指标位、事件时间线与资产影响预览补表头与行结构。预览为 `aria-hidden` 装饰底图，不含任何数值。
  - **顶栏与页脚**：主导航与模式切换补上参考稿的 `·` 与 `/` 分隔，模式切换收成一颗胶囊；页脚状态条放宽来源与状态两格、字号提到可读区间。
  - 新增受预算约束的 `terminal-reference-home-v3.css`，离线校验补上新样式层与连线模块的契约（实测坐标、随尺寸重算、禁用 `innerHTML`）。360 / 768 / 1280 / 1440 / 1672 五档实测无横向溢出、无页面报错、无文本截断；CI 浏览器回归在 360 / 768 / 1280 三档全绿，免费代理组件 2/2 挂载、0 次官方链接降级。**已部署**（2026-08-27，经所有者确认后合并 `main`，`Finance Terminal Quality` run 33078391505 全绿；GitHub Pages 由 `main` 直接提供服务）。

- 2026-08-27，**金融终端默认首页落地为「极光全息指挥台」**（所有者确认参考方案后执行）。
  - **首屏层级收敛**：桌面默认页只保留“今日首先看什么”的规则摘要、全息地球、四项已校验状态、六资产弧形行情带，以及「专业终端 / 宏观研究 / 实时事件」三个工作流入口；原资产、品类、风险、研究、资讯和运行证据视图均保留，不删除既有功能。
  - **不使用示意行情**：首页HUD只镜像既有风险雷达、宏观状态、OFR金融压力和核心资产卡的已校验读数；核心覆盖同时计入免费组件运行时不可用状态，缺数据时显示空态，不另算或补造指标。全息地球仍明确是时区连接示意，不表示资金流向。
  - **两种信息密度**：顶部新增「标准模式 / 专业模式」切换；标准模式回到全球总览，专业模式进入六大品类行情板。主导航重组为「全球总览 / 专业终端 / 宏观 / 实时事件」，其余研究与工程入口继续保留在完整导航和终端侧栏。
  - **移动端独立编排**：≤1040px 改为纵向任务流，四项HUD变为2列或1列，三个工作流入口在手机上单列展示；所有新按钮保持44px触控目标，支持键盘焦点、强制颜色和减少动画。
  - **时效表述与可见口径同步修正**：页眉和底部状态栏明确使用「实时 / 准实时 / 日更 · 逐项标示」，不再把混合频率统称实时；同时把旧的「8项资产 / 4项免费代理」可见残留修正为当前真实的「6项资产 / 2项免费代理」，根首页中英文入口也同步。
  - 新增受预算约束的 `terminal-aurora-home.css` 与 `finance-terminal-aurora-home.mjs`，同步扩展离线校验和浏览器回归契约；本地离线数据、加载器、品类行情与地缘风险契约均通过。**未部署**。

- 2026-08-26，**品类行情再扩容到170项，并给每个标的一个真实网址的完整行情页**（所有者按 TradingEconomics 的覆盖面提出）。
  - **扩容**：跨资产清单 56→98 项，品类行情合计 128→170 项。商品加取暖油、RBOB汽油、可可、橙汁、燕麦、糙米、豆油、豆粕、活牛、饲牛、瘦肉猪、木材（16→28）；指数加荷兰、比利时、瑞典、奥地利、土耳其、波兰、泰国、马来西亚、菲律宾、智利、阿根廷、罗素2000、恒生科技与VIX（24→38）；外汇加港元、墨西哥比索、南非兰特、土耳其里拉、泰铢、瑞典克朗、挪威克朗与两组欧系交叉盘（13→22）；债券加TIP、AGG、LQD、HYG、MUB、EMB、BWX（15→22）。五个指数在数据源上取不到，改用对应国家ETF回退并逐条写明「美元计价、含汇率影响」；波动率指数VIX单独注明不是可交易标的。
  - **点开是一个真实网页，不是弹层**：逐行改成 `<a href="quote.html?kind=…&symbol=…">`，可新标签页打开、可复制分享、可被浏览器前进后退。详情页按类别只读对应管道的快照。
  - **走势区间到 5年 / 10年 / 25年 / 全部**：新增 `scripts/market_history_long.py` 与三份月线长历史（跨资产、公司榜、美债曲线）。美债各期限可回看到 1962 年，公司榜最早的到 1962 年，跨资产多数到 1984 年或该标的上市月。加密目前只有一年日线，对应的长区间标签显示为不可用而不是拿短区间顶替。
  - **走势图重画**：渐变面积、发光折线、按标签长度自适应的纵轴刻度与网格、起止日期轴、区间极值标注，以及鼠标或方向键都能读数的十字游标；下方给区间变化、最高、最低、观测点数与起止日期，收益率类按基点、其余按百分比。
  - **一个诚实性修正**：数据源对超长区间会自行降采样（部分标的早年只有季度末观测）。若按数组下标等距作图，稀疏时段会被拉成和密集时段一样宽——形状是假的。现在图按真实时间轴摆点，长区间按「月数」而不是「点数」裁剪，并额外取一次近十年月线把近端补稠密。
  - 上游明确 `unavailable` 且无价格的标的不再进入列表（那种行只有一串「—」）。
  - **与 main 上的极光首页改版合并**：品类行情落在「专业模式」，两条线互不打扰；合并时保留 main 更新的数据快照，随后在 main 上重跑跨资产、公司榜与宏观雷达三条管道，扩容后的 98 项标的（品类行情 170 项）与三份月线长历史一并生效，98 项当轮全部取到真实行情、无 `unavailable`。
  - **已部署**（2026-08-28，经所有者确认后合并 `main`；`Asset Tracker` #113、`Companies Tracker` #112、`Macro Radar` #112 与 `Finance Terminal Quality` #161 全绿；GitHub Pages 由 `main` 直接提供服务）。

- 2026-08-26，**地缘风险定价改为独立分区、移到原ETF代理那一格，并重画成半圆表盘**（所有者指定位置与风格）。
  - **位置**：桌面一屏总览第三行右侧那一格（即标普500/纳斯达克100 ETF代理卡撤下后腾出的位置）现在放地缘风险定价；核心资产整块上移到第二行、与品类行情并排。核心资产是移位不是隐藏——免费ETF代理组件必须有真实布局才挂得上，代理挂载证据依赖这一点。品类行情相应从13列收到9列，六大类标签、迷你走势与全部列都保留。
  - **不再寄居在「市场聚合指标」里**：它现在是自己的分区 `#geo-risk-section`，长页与窄屏里排在三张官方信号卡之后；那三张卡「口径不同、不合成为新的总分」的角标也随之改回 `NO SYNTHETIC DATA`。
  - **重画为半圆表盘**：五档弧段（当前档亮起并带辉光）、弧上游标标出读数、中心是分数与量纲；读数用游标而不是指针，指针会横穿分数反而更难读。四条轴的读数条按各自所处档位着色，与表盘同一套配色。
  - **总览里也是展开的**：表盘 + 四条轴的名称、精简原值（如「布油 -9.97%」「金减股 +12.09pp」「FSI -2.67 · 第15百分位」）与分数条都在；逐轴完整原值、映射口径、来源、数据日与更新时间在「市场状态」视图里展开。
  - 360/430/768/1280 四档实测通过，浏览器探针的 `geoRiskModel`（四条轴、五档、只亮一档）继续生效。
  - **已部署**（2026-08-26，经所有者确认后合并 `main`，`Finance Terminal Quality` #121 全绿）。合并前已并入 `main` 上的13次日更数据并重跑全部校验：换数据后模型读数由 37 变为 32/100「偏低」。

- 2026-08-26，**新增「地缘风险定价」四轴模型**，落在首页「市场聚合指标」分区（原标普500/纳指ETF代理撤下后腾出的位置）。
  - **名字按它真正能读的东西起**：它读的是市场为地缘风险付出的价格，不统计也不解读地缘政治事件本身。事件型的地缘风险指数（如 Caldara–Iacoviello GPR）只提供 `.xls/.dta`，站内也没有足够密度的新闻语料，做不到就不冒充——页面与方法说明都写明了这一点。
  - **四条轴，全部来自站内已在日更的公开管道**：能源溢价（布伦特近一月涨幅，按 ±15% 线性映射；同时显示 WTI 作旁证）、避险需求（黄金减标普500近一月涨幅差，按 ±15 个百分点线性映射）、波动率制度（宏观雷达波动率信号，风险方向取 100 减信号分，与首屏风险雷达同一取向）、金融压力（OFR 金融压力指数在该文件自身观测窗口内的百分位）。四轴等权合成 0–100，落到低/偏低/中性/偏高/高五档。
  - **逐轴都摊开**：原值、映射口径、来源、数据日与上游更新时间逐条显示；映射用的区间写在卡面上，读者可以自己复算。**任一轴缺失即不给等级**，只写明缺哪一条，不用其余轴的平均顶替；上游过期会在整体上标注出来。
  - **与同分区那三张官方信号卡刻意分开**：三张卡「口径不同、不合成为新的总分」这条规矩没有变，模型单独占一块、单独描边，也不参与那三张卡的 ACTIVE/STALE 计数；总览角标同步从 `NO SYNTHETIC DATA` 改为 `3 VERIFIED SIGNALS · 1 PRICED MODEL`。
  - **不新增任何外部依赖与请求**：跨资产快照这一份资源键在品类行情与市场研究两组里已经在取，加载器按键去重，总览里请求数不变（探针实测仍是 5 → 9 → 14、重复 0）。
  - **可视化**：五档等级梯（当前档高亮并带辉光）、四条轴各一根按自身等级着色的读数条；总览一屏里只留名称、等级与等级梯，逐轴明细在「市场状态」视图里完整展示。
  - 新增离线契约 `scripts/validate_finance_terminal_geo_risk.mjs`（映射端点、百分位、等级边界、权重合计、缺轴/窗口过短/上游失败一律不出等级、过期传导、原值与分数同时给出）并接入 `Finance Terminal Quality`；浏览器探针新增 `geoRiskModel` 检查（四条轴、五档梯、只亮一档；缺轴时改判「不可用」态）。360/768/1280 三档全绿。**已部署**（2026-08-26）。

- 2026-08-25，**品类行情：逐行迷你走势 + 六品类强调色 + 涨跌分布脉冲条**（所有者要求「不要太单调」）。
  - **每行一根60交易日走势**：数据全部取站内已经发布的历史序列（跨资产 `history.json`、公司榜 `history.json`、加密 `crypto.json`、FRED 收益率曲线 `curve.json`），不新增任何外部来源与请求路径；同一品类最多触发一次历史文件读取，读取本身沿用抽屉那份带缓存的实现。
  - **走势的颜色按它自己的窗口首尾算**，与当日涨跌分开：白银可以「今日涨、60日跌」，两者互不改写。站内还没有序列的标的显示「无序列」并给出原因，不画任何推断曲线，也不借用相邻标的。
  - **六个品类各有一条强调色**（商品琥珀、指数青、股票紫、外汇碧、加密橙、债券蓝）：标签圆点、选中态、列表描边与顶部渐变都跟着当前品类走。颜色只做品类标识；涨跌仍由箭头、正负号与文字承担，不靠颜色单独编码。
  - **脉冲条**：标题右侧一条上涨/持平/下跌占比条，配 `▲x ▼y ▬z` 计数，只统计当前显示（含搜索与自选筛选后）的行；债券的方向词按该品类自己的口径读作「上行/下行」。计数与该品类摘要同源，离线契约里逐条对齐。
  - **窄屏让位**：≤620px 隐去迷你走势与口径列，优先保证名称、价格、涨跌不被挤扁；两者在走势抽屉里都有完整版本。总览一屏里走势列压到62px、脉冲条压到54×4px。
  - 360/430/768/1280 四档实测：探针 `categoryBoard` 增加「每行都有走势位、脉冲条已渲染」两项断言；离线契约新增迷你走势取窗、方向判定与分布计数三组纯函数测试。**已部署**（2026-08-26）。

### 修改

- 2026-08-25，**一屏总览重排 + 撤下标普500与纳斯达克100两张ETF代理卡**（所有者决定）。
  - **主行让给品类行情**：原来放8张核心资产卡（含4张ETF代理）的那一行改成「品类行情」，六大类在总览里直接可读、可切换；行宽变满后把口径/市值那一列也放了回来，行数由4行增到5行。
  - **核心资产退到第三行**与「市场强弱与领袖」「市场聚合指标」并排。它没有被整块藏起来是有原因的：免费嵌入组件必须有真实布局才挂得上，代理挂载证据依赖这一点——藏起来会让总览里的代理运行时校验直接判失败，且卡片会退化成官方链接。退到窄格后卡片改两列纵向铺开，并在总览里隐去★与「详情」入口（「资产」视图里原样保留，元素仍在DOM中）。
  - **底部恢复「市场强弱与领袖」**：全球股指当日表现地图与三张研究卡回到一屏总览；「稳定V1运行证据」仍是独立视图。窄屏两块的明细继续默认折叠。
  - **撤下 `sp500`(SPY) 与 `nasdaq100`(QQQ)**：核心资产由8项收敛为6项——2项免费嵌入代理（DIA、GLD）+ 4项站内官方管道（DGS10、DTWEXBGS、RWTC、BTC/USD）。同步收窄的不只是 `data.json`：免费代理许可契约 `market-source-readiness.json`、许可门禁、发布门禁、浏览器代理证据工具与回归探针全部改为按已登记的代理清单计数，不再写死4项；页面横幅、许可提示、方法说明与朗读文案同步改口。
  - **纳斯达克改由综合指数进入品类行情**：所有者当日确认把纳斯达克综合 `^IXIC` 加入跨资产清单的指数类（清单 55→56，指数类 23→24）。它不是 `QQQ` 原本跟踪的纳斯达克100（`NDX`），成分与数值都不同，`data.json` 的 `note`、文档与校验断言都写明这一点，页面不用前者顶替后者；`NDX` 与 `^DJI` 仍不进入清单（道指继续由 `DIA` 免费组件展示）。标普500的点位同样看指数类（`^GSPC`，不是ETF代理）。
  - **顺手改掉的写死值**：行情带原本要求「恰好8项资产」否则整条显示不可用，改为只要求有资产可播（条数由 data.json 契约校验负责）；探针里的卡片数、代理数、可读性元素数与汇总输出改为按常量或实测值推导。
  - 360/768/1280 三档浏览器回归全部通过；离线校验、许可门禁、发布门禁、代理证据契约全绿。
  - **已部署**（2026-08-25，经所有者确认后合并 `main`）：线上核心资产已是6项，跨资产清单已按56项发布（56/56全部为当轮真实行情，含纳斯达克综合 `^IXIC` 26,102.18、标普500 `^GSPC` 7,666.49），品类行情六大类合计128项标的。
  - **合并后被CI抓到一处遗漏**：代理运行趋势脚本把「3档视口 × 4项代理 = 12个宿主观测」写死在契约里，代理收敛为两项后当轮的6个观测被判覆盖无效，`Finance Terminal Quality` #119 卡在最后的「Build bounded proxy runtime history」（前22步含真实Chrome三档回归全过）。按符号搜 SPY/QQQ 搜不到该文件——那里只有数字。已改为当轮按「视口数 × 已登记代理项数」复算、历史周期读各自当时声明的观测总数（旧周期不被现在的项数改写，也不因缺少 `proxyCountPerViewport` 字段被判无效），夹具同步按项数推导；#120 全绿。

### 新增

- 2026-08-25，**品类行情板扩容四步全部完成**：股票与加密补上日线、跨资产清单扩到55项、行情板加入搜索与自选、页面按「一屏看行情」重排。
  - **股票与加密可以画走势了**：新增 `scripts/market_history.py`，跨资产、公司榜、加密快照三条管道共用同一份滚动历史规则；公司榜为市值前40支各存一年日线（`apps/companies/history.json`），资产榜复用同一次 CoinGecko 取数输出前20币的行情与日线（`apps/asset-ranking/crypto.json`）。两份都是主快照之后的附加步骤，失败只跳过自己。
  - **清单28→55**：商品加天然气、铂、钯、小麦、玉米、大豆、咖啡、白糖、棉花；外汇加加元、瑞郎、纽元、韩元、印度卢比、新加坡元、巴西雷亚尔；指数加台湾加权、加拿大S&P/TSX、瑞士SMI、西班牙IBEX35、意大利富时MIB、墨西哥IPC、印尼雅加达综合、以色列TA-125；债券加美债长/中/短三段ETF代理。**不新增美国基准指数点位**，`SPX`/`NDX`/`DJIA` 与 ICE `DXY` 继续按既有许可决定处理，并加断言防止日后被顺手加进来。
  - **条数不再写死**：跨资产卡与运行证据卡的条数跟随健康文件与快照实际发布的条数；健康契约在扩容期同时接受已登记的28与55，覆盖率仍必须按文件自己声明的期望值复算。
  - **搜索与自选**：按中文名/英文名/代码字面搜索，搜索时每个品类标签显示「命中数/总数」；每行行首★/☆，自选置顶且与核心资产卡共用同一份本地清单，任一处切换两边同步重画。
  - **页面瘦身**：窄屏把「市场强弱与领袖」「稳定V1运行证据」的明细收进默认折叠的 `<details>`（标题与摘要仍可见）；桌面一屏总览把这两块移出栅格（各自仍是独立视图，左栏与分区导航可进），第三行改成「市场聚合指标 + 品类行情」，行情板在总览里直接可读、可切换品类。
  - **回归探针同步**：折叠壳默认状态按断点断言；没有渲染出来的栅格不参与列数断言（改由桌面分区切换逐个核对）；分区跳转的「掠过不加载」不变式改盯页面中段的品类行情板。360/768/1280 三档浏览器回归全部通过。
  - 免费数据源调研与扩容执行情况记录在 `docs/MARKET_DATA_SOURCES.md` 第12节。
  - **已部署**（2026-08-25，经所有者确认后合并 `main`）：跨资产已按新清单发布55项（55/55全部为当轮真实行情，0项回退、0项缺失），公司榜已发布40支的260个交易日日线，资产榜已发布20个加密行情。合并后手动触发的 `Finance Terminal Quality` 全绿，含 GitHub 机房里真实 Chrome 的 360/768/1280 三档回归。上线后行情板六大类合计127项标的。
  - 首轮实测发现 **CoinGecko 免费档对日线请求限速比预想更紧**：按2秒间隔连发时第5个请求起就被拒，20个币里只取到4个的日线，文件按契约如实标为 `partial`。已把日线间隔放宽到10秒、失败再等30秒重试一次、连续4次被拒即本轮提前收工；已取到的照常写入，其余沿用上次序列，历史在若干轮里补齐，不靠一次跑满、也不补造点位。改动上线后重跑一轮：20个币的行情全部就位，日线覆盖 **4 → 17**，文件状态回到 `ok`，剩余3个在后续轮次继续累积。

### 新增

- 2026-08-25，金融终端新增**「品类行情」分区**：商品、指数、股票、外汇、加密、债券六大类共 **105 项标的**，此前首页只有 8 张核心资产卡。
  - **零新增数据源、零新增密钥、零浏览器直连行情API**：六类全部读取站内已在日更的公开管道——商品/指数/外汇/中国国债来自跨资产管道（Yahoo Finance），商品另含宏观雷达的 EIA 库欣WTI现货，股票来自全球公司榜，加密来自全球资产榜（CoinGecko），美债11个期限来自宏观雷达的 FRED 官方收益率曲线。分区加载器只多请求一份 `macro-radar/curve.json`，其余资源与研究、运行证据分区共用，重复网络请求仍为 0。
  - **列表可折叠**：每类默认只画首屏行数（股票 8 行、其余 6 行），其余收在「展开全部 N 项」后面；只渲染当前品类，切换标签才重画，不一次插入上百行。
  - **逐标的走势抽屉**：点任意一行打开来源与口径（最新价、涨跌与其口径、数据日、更新时间、频率、来源、状态、代理原标的、计价货币）加站内历史走势，支持 1个月/3个月/6个月/1年区间，显示区间高低、覆盖日期、观测点数与区间变化。抽屉复用资产详情抽屉的外壳与折线映射，焦点、Esc、遮罩关闭只有一份实现。
  - **口径不混用**：股票为当日价格变动、加密为过去24小时、债券为相对上一观测的基点（bp）变化，逐行标注；债券行的主数值是年化收益率而非债券价格；基点变化由曲线历史最后两个观测按 `(今日 − 上一观测) × 100` 复算，离线断言核对。
  - **没有序列就说没有**：股票与加密目前只有站内最新报价，抽屉如实说明站内暂无历史序列并给出官方来源，不用相邻标的或推断值顶替；共享日期轴上缺观测的交易日直接跳过，不做前向填充。
  - **按许可决定排除 DXY**：跨资产管道里的 ICE 美元指数 `DX-Y.NYB` 不进入本页，外汇类只展示美联储广义美元指数 `DTWEXBGS`，与既有免费优先许可结论一致；跨资产强弱卡只比较各标的自身收益率，不受影响。
  - **失败只降级一类**：任一上游管线读取失败时只让对应品类为空并在分区内写明是哪条管线失败，其余品类照常显示，整体状态显示为部分可用；上游标记过期的标的逐行显示「过期」并计入该类汇总。
  - **可访问性与响应式**：标签为 `role="tab"` 并支持左右方向键，行本身是按钮且触控目标不低于 44px，涨跌同时用箭头、正负号与文字表达（颜色只是第三重编码），360/768/1280 三档实测无横向溢出；非美元计价的股票在价格旁显示货币代码。
  - **桌面单屏不受影响**：单屏指挥中心的总览栅格保持原样，品类行情在桌面是自己的一个视图（左栏 `03 品类`、分区导航「品类行情」），1040px 及以下仍按长页顺序排在核心资产之后。
  - 新增 `finance-terminal-board-data.mjs`（数据层，17KB 预算）与 `finance-terminal-board-view.mjs`（视图，15KB 预算），两者均为按需导入、不在首屏预加载；`app.js` 159,361 字节、常规加载合计 200,401 字节，仍低于 220KB 与 230KB 预算。分区加载器预算 15,000 → 15,600、回归探针 19,000 → 21,000，均在文件内注明原因。
  - 新增 `scripts/validate_finance_terminal_board.mjs` 离线契约：六类顺序与折叠阈值、逐行来源/数据日/频率/口径、只收上市公司真实行情、基点变化可复算、单管线失败隔离、过期传递、区间裁剪不前向填充；已接入 `validate_finance_terminal.py` 与只读质量工作流。浏览器回归探针新增品类行情板检查，并把键盘与标签语义改为逐「标签组」校验（页面现有跨资产周期与品类行情板两组）。
  - **已部署**（2026-08-25，经所有者确认后合并 `main`）。


### 修改

- 2026-08-23，**风险雷达六个轴改为各读一项真实制度信号**，不再由单一分数加权重组。
  - **数据一直都在，只是终端没读**：宏观管线本就抓 VIX、VIX3M、HYG/LQD 等序列并算出 8 个制度信号（波动率来自 VIX 水平与期限结构、信用来自高收益债 OAS 275bp、流动性来自净流动性 5.79T 与 SOFR−IORB）。此前终端只读聚合后的一个分数，把分项全丢了——雷达才不得不用那一个数字重组出六个轴，名义上叫波动率、信用、流动性，实际并无对应测量。`signals` 此前在 `app.js` 里一次都没出现。
  - **映射**（信号口径「越高越宽松」，风险 = 100 − 分数）：实际利率 ← `realrate`、期限溢价 ← `term`、美元汇率 ← `usd`、波动率 ← `volatility`、信用利差 ← `credit`、流动性 ← `liquidity`。轴名同步更名，去掉没有对应测量的「通胀风险」。
  - **形状变了，这才是重点**：综合分 4.7 → 4.6 几乎不变，但六轴离散度由约 1.9 增至 **7.6**。真实数据显示实际利率（8.9）与流动性（6.9）才是压力点，波动率（1.3）与信用（2.6）宽松；旧版把六个轴全挤在 3.5–5.4，等于把风险抹平了。
  - **缺任一信号即整体空态**，六边形少一个顶点无法成形，不用其他轴的值顶替。六个信号各缺一次的隔离情形均有断言覆盖。
  - 抽屉重写为逐轴列出来源信号、原始分数、状态与其依据原文（如「VIX 水平与期限结构」「高收益债 OAS 275bp」），并注明分数是近两年窗口分位、不是对后市的预测。抽屉与雷达共用同一份信号键，任一方改动映射即被断言抓住。
  - **零新增数据源、零新增请求、零新增密钥。**
  - `finance-terminal-risk-radar.mjs` 预算由 3,000 上调至 3,400：原值是按旧版那行加权重组设定的，六个具名信号的查表不可压缩地更大。该模块不计入 230KB 常规加载合计，增量约占首屏 JS 的 0.2%。

### 修改

- 2026-08-24，**app.js 瘦身**：把只服务单个分区的适配代码搬进按需加载模块，首屏 JS 合计由 227,145 降到 **198,214** 字节（预算 230,000），余量从 2,855 变为 **31,786**。
  - **搬走了什么**：事件资讯分区的经济日历与财经新闻适配（12.4KB → `finance-terminal-information-data.mjs`）；运行证据分区的宏观逐源健康校验、稳定V1资格快照与七条管线运行卡片（19.1KB → `finance-terminal-operations-data.mjs`）。这两块只有各自的分区用得上，此前每个访客在首屏都要下载。
  - **纯搬运**：19 个函数体全部**逐字照搬**，已用脚本比对确认与 main 上的文本完全一致；只把 app.js 里仍要共用的助手与常量改为注入（沿用视图模块既有的依赖注入写法）。
  - **实测行为不变**：360 / 768 / 1280 三档回归全部 `pass`，且与 main 上跑同一份探针的结果逐字相同——事件资讯 2 张卡、运行证据 4 张卡、稳定V1 证据面板 4 个、风险 3 张、研究 3 张，四个分区模块状态均为 ready。
  - **离线测试改为走真实接线**：适配函数不再从 app.js 直接取，而是像运行时一样 `createInformationData(adapter.sectionDataHelpers())` 之后再调用——测试因此覆盖了注入这一层。
  - **契约同步**：新增两条断言锁定「适配函数不得留在首屏脚本里」，两个新模块各有独立字节预算（15KB / 23KB）。

- 2026-08-23，收益率曲线在「市场状态」页标题栏**补一个入口**。此前只放在总览的遥测卡里——那是当时恰好有空位，不是因为那里合理。收益率曲线属于市场状态，访客会本能地去那一页找它。两个入口共用同一个懒加载模块，那一页原本只有三张聚合指标卡（宏观状态、恐慌贪婪、OFR压力），加上曲线才凑成一组完整的市场状态面板。

### 修复

- 2026-08-24，修复**单屏总览把分区内容横向裁在边界外**——「OFR金融压力」那张卡整个不见了。
  - **现象**：总览里风险区那一格宽 354px，里面的内容宽 490px。三张聚合指标卡各 163px，第三张（OFR金融压力）从 846px 起、到 1009px 止，而分区在 872px 处 `overflow: hidden`——**只剩 26px 露在外面**，看上去就像被右边的「稳定V1运行证据」面板盖住了。运行证据面板自己同样被裁掉 201px。
  - **根因**：`#main-content > section` 已经写了 `min-width: 0`，但分区**里面那一层**（`.risk-grid`、`.board-heading`、`.pipeline-command`）是分区的网格项，`min-width` 默认 `auto`，不肯缩到 min-content 以下，于是整块溢出、被 `overflow: hidden` 齐刷刷切掉。没有报错，没有横向滚动条，内容只是从边界起消失。
  - **修法**：给分区的直接子元素补 `min-width: 0`。三张卡改为各 117px（1512px 下）/ 98px（1280px 下），全部完整显示。
  - **顺带修好收益率曲线入口**：遥测面板里是三个可见块（状态、口径、收益率曲线）却只排了两行，曲线那块落进隐式轨道分不到高度，「1M 至 30Y 曲线 →」按钮 24px 里有 6px 被裁在面板外。第三行改按内容取高，并把卡片与口径格的内边距各收紧 3px，三块才装得下。
  - **补上本该拦住它的断言**：CI 浏览器校验里新增一条——总览分区内**纵向可见**的元素，右边界不得越过分区。撤掉修复后它立刻报出 8 处越界（`div.board-heading` 越界 195px、`div.risk-grid` 195px…）。
  - **预算**：`terminal-command-center.css` 由 20,000 上调到 20,700 字节。

- 2026-08-23，修复**分区导航一跳，整页数据被一并拉起**——延迟加载在窄屏上等于没做。
  - **现象**：360px 下点导航栏的「资讯」或「运行证据」，浏览器会平滑滚动上万像素过去。沿途每一个分区都在视野里掠过约两百毫秒，`IntersectionObserver` 照单全收，于是风险区、研究区的请求全部被拉起。原本按需加载的 13 个数据源，一次跳转就取回大半。
  - **为什么一直没被发现**：CI 里那三段「分区请求复用边界」断言，快照都取在「该分区刚就绪」那一刻，而滚动动画此时还没走完——它们是抢在动画前面取样才通过的。取样早一点就绿、晚一点就红，`风险区在 operations 阶段被拉起` 因此反复偶发。这次是在未改动的 `origin/main` 上本地复现出与 CI 完全一致的报错，才确认它与雷达那个改动无关。
  - **修法**：视野触发改为「停留才算数」——分区进入视野后需持续停留 600 毫秒才加载，中途划走即取消。掠过不再触发，导航点击仍然立即加载目标分区，正常滚动阅读的体验不变。
  - **顺带合并了一处各行其是的实现**：`app.js` 里为首屏风险雷达单独写的那个观察器已删除，改为把雷达面板登记成 risk 分区的第二个触发元素（一个分区现在可以有多个触发元素）。两处触发逻辑合成一处，`app.js` 反而小了 817 字节，常规加载合计从 228,499 降到 227,145 字节。
  - **补上正反两条断言**：滚动停稳后再看一次，跳去别的分区不得把风险区拉起来；反过来，停在首屏雷达前，风险数据必须自己取回来（窄屏下 `#risk-section` 在四千像素之下，雷达曾因此长期空着）。离线契约测试另加一条：掠过不加载、停留才加载、同一分区的第二个触发元素不重复加载。
  - **预算**：`finance-terminal-loader.mjs` 由 14,000 上调到 15,000 字节。

- 2026-08-23，修复 **DTWEXBGS 每周有一半时间被误报为「数据已过期」**。页面顶部那条黄色告警不是抓取故障，而是阈值用错了假设。
  - **诊断**：站内抓取一直成功（`status: healthy`、连续失败 0 次）；FRED 确实返回了数据，只是最新观测停在 08-14。翻 git 历史发现关键证据——**一周前的同一天（08-16）滞后天数一模一样是 5 个工作日**，且 08-16 到 08-21 之间它一次性从 08-07 跳到 08-14，正好一周的数据。
  - **根因**：DTWEXBGS 的观测是日度的，但美联储 H.10 **按周成批发布**，每周一次性补齐上一周。滞后天数每周在 1 到 5 个工作日之间循环。原阈值 `DTWEXBGS_MAX_BUSINESS_DAYS = 3` 是按日频假设定的，导致它从每周三四起一直误报到周日。
  - **修法**：阈值改为 8 个工作日——正常周期内不再误报，而一旦某周批次真的缺失，两三天内仍会触发（实测：数据停在 08-14 时，08-28 周五滞后 10 天正确报警）。频率标签由「日频 · 自动更新」改为「日度观测 · 每周成批发布」，过期说明也改为按周批次口径表述。
  - **顺带修好两处脆弱测试**：一条断言 `success.status === "stale"` 此前之所以恒真，正是靠这个误报——它并非在测汇总逻辑，而是在断言当天真实数据碰巧是什么；已改为锁不变式（有任一卡过期则页面过期，否则正常）。另一条把阈值 `3` 写死在测试里，与源码是两处独立数字；已改为读取被测代码导出的同一个常量。刻意构造的过期夹具同步推到 10 个工作日前，确保它仍落在过期区间内。

### 新增

- 2026-08-24，新增**资产相关性矩阵**（「市场强弱与领袖」页标题栏 → 抽屉）。用站内已发布的 `asset-tracker/history.json` 现算，零新增数据源、零新增请求、零新增密钥；只有点开才下载这段代码与那份历史。
  - **用收益率，不用价位**：格子里是两个标的**日对数收益率**的皮尔逊相关系数。价位序列本身带趋势，两条各自上涨的价位曲线相关系数天然接近 1，那个数字不描述「一起动」。
  - **不跨休市日拼接**：只用两个标的都有相邻两日报价的交易日；缺报价处不前向填充，也不把隔着休市日的两点之差当作当日收益率。重叠交易日少于 60 天的格子以斜纹留空，不给出不稳定的系数。
  - **交易日历错位的标的整列剔除**：站内历史里若某标的的观测落在周六周日，说明其日线时间戳未按交易所当地日期归档，与其余标的错位；这种样本算出的系数是错的（实测欧元兑美元与美元指数应当接近 −0.95，错位样本只给出 −0.39）。抽屉里逐个点名被剔除的标的与其周末观测数，并说明原因，而不是悄悄少显示几行。本轮 28 个标的中 8 个因此未纳入，矩阵为 20×20、190 组配对、最少重叠 121 天。
  - **明写不是预测**：相关系数是所选窗口内的历史统计，不表示其中一个标的的变动导致了另一个。
  - 抽屉复用资产详情抽屉外壳，13,323/15,000 字节按需加载，不计入 230KB 常规加载合计。新增 21 条离线断言覆盖收益率口径、日历错位判定、样本不足留空与常数序列。

- 2026-08-23，新增**美债完整收益率曲线**（1M / 3M / 6M / 1Y / 2Y / 3Y / 5Y / 7Y / 10Y / 20Y / 30Y）。此前站内只有 DGS10 一个点，现在是整条期限结构。数据来自 FRED 官方序列，滚动保留约一年历史，落盘为 `apps/macro-radar/curve.json`。
  - **不插值、不顶替**：某期限当日无观测就在图上断开折线并留空，绝不用相邻期限的值补齐；缺档会在抽屉里逐个点名。孤立的单点不连线——两侧都缺时无法确定走向，宁可只画一个点。
  - **非当日观测单独标注**：读数存在但不是最新数据日的期限，图上以空心点显示，并列出其实际数据日。
  - **利差只在两端同日都有观测时计算**：跟踪 10Y-2Y 与 10Y-3M，倒挂是该口径下的事实陈述，抽屉里明写「不构成对后市的预测」。
  - **零新增密钥**：复用既有的 `FRED_API_KEY`；DGS10 本轮已在别处取过，直接命中进程内缓存。
  - 曲线抽屉 7,964 字节按需加载，复用资产详情抽屉的外壳（焦点、Esc、点遮罩关闭），不计入常规加载预算。入口在「市场状态」区，首屏即绑定。
  - 新增 18 条离线断言：缺档必须断线不得插值跨过、两侧各剩一点不画线、对数横轴短端不被压缩、零跨度不产生 `NaN`、少于三个可用读数不给形态结论、缺读数档位不计入形态判断。生成端另有四组情形测试：全部正常、缺两个期限、某档滞后一日、FRED 全失败保留上次文件。

### 修复

- 2026-08-23，修复**点阵世界地图完全没有渲染**。上一次改动删除了旧的 `ANCHORS` 常量，却漏掉了辉光那段仍在引用它——`paint()` 一进入就抛 `ReferenceError`，而它跑在 `image.onload` 回调里，异常被吞掉：页面不报任何错，只是静默回落到被拉伸的降级贴图，看起来"有点糊"而已，三档浏览器检查依然全绿。改动前 95,053 个着色像素，改动后 0 个。
  - 辉光改用边界框中心定位后**索性去掉**：它会把 −0.3% 这种寻常波动放大成一片燃烧的橙色，与刚更名的「当日表现」定位不符。涨跌由点本身的颜色如实表达。
  - **补上本该拦住它的断言**：区域明细已渲染出行时，点阵画布必须真的画出内容（就绪且着色像素 ≥1000）。该断言放在 CI 专用的浏览器校验脚本里，而不是有 19KB 预算的回归探针内——探针只在 `?regression=1` 时加载，且已无余量。

### 修改

- 2026-08-23，点阵世界地图**清晰度修正**。画布背衬此前固定 900×430，却被 CSS 拉成约 3:1 显示：点阵被竖向压扁、纵横比失真，且只用到 1600×800 遮罩的一小部分。改为按画布实际显示尺寸乘设备像素比设定背衬，并由同一尺寸推导采样格数，使点阵在任何宽高比下都是方格。
  - 实测：1512px 下纵横比由 `2.09 vs 1.36`（失真）变为完全一致；设备像素比 2 时背衬像素数为显示的 4 倍。768px 与 360px 滚动到地图后同样一致。
  - 因 canvas 在拿到 `risk-map-canvas-ready` 前是 `display:none`、量不到尺寸，绘制流程改为先加该类再测量，绘制失败则撤回并回落到降级贴图。

### 修复

- 2026-08-23，跨资产收益率页把日频数据标成「**实时行情**」，已改为「日频行情」。该页数据 `frequency: daily`、每天更新一次，原措辞既与数据本身矛盾，也和同一句里的「每日自动更新」自相冲突，违反项目「不得把日频、延迟或静态数据标成实时」的规则。同页「实时数据上线后可用」一并改为「该周期暂无足够数据」——它描述的本就是周期数据不足，与实时无关。

- 2026-08-23，修复**世界地图给没有代表指数的地区上色**。此前用「单一锚点 + 46 度圆半径」就近取色，欧洲的圆一直盖到尼日利亚与埃及，印度的圆盖到沙特：站内七个区域代表指数里没有任何非洲、中东或俄罗斯标的，地图却替这些地区断言了市场状态。改为按各区域实际经纬度边界框判定，框外一律按无数据着色，重叠处取面积更小者。新增 22 条地理断言：11 个必须覆盖的城市（含乌鲁木齐、里斯本、新德里等边界情形）与 11 个必须留白的城市（拉各斯、开罗、利雅得、莫斯科、首尔、雅加达、曼谷等）。

- 2026-08-23，热力图入口此前指向跨资产收益率页，但那里没有「区域」这个维度、默认显示年初至今，与地图上的当日涨跌对不上（同一个日经，地图 −0.30%，点进去 +31.1%）。改为指向站内「强弱与领袖」页——真正的七区明细本就在那里完整显示。

### 修改

- 2026-08-23，热力图更名为**「全球股指当日表现」**（原「全球风险热力图」）。它显示的是七个区域代表指数的当日涨跌，不是风险度量；原标题与其副标题 `REGIONAL EQUITY PRESSURE PROXY` 本身就自相矛盾。副标题同步改为 `REGIONAL EQUITY DAILY RETURN · 7 代表指数`，图例由 `LOW / HIGH PRESSURE` 改为「当日上涨 / 当日下跌」，导航 aria-label 同步。

### 新增

- 2026-08-23，风险雷达新增**「六轴如何算出」构成抽屉**，把六个轴的来历原样摊开。此前图上六个数字凭空出现，唯一的交代是底部一行小字。
  - **摊开的是一个此前不显眼的事实**：这六个轴不是六项独立测量。站内只有三项已校验信号（宏观状态、恐慌与贪婪、OFR金融压力），六个轴由它们按固定权重线性重组而来。抽屉逐条列出每个轴的算式，例如「利率风险 · 宏观状态 100%」「通胀风险 · 宏观状态 70% + OFR金融压力 30%」。
  - **明写名称与数据的落差**：抽屉注明「利率风险」「通胀风险」等名称描述的是该权重组合意在近似的风险类型，不代表站内存在对应的利率、通胀或信用专项数据——「利率风险」就是宏观状态本身，「通胀风险」不含任何通胀输入。
  - **输入不全时不推算**：三项输入缺任一项时，雷达保持空态，抽屉也只说明输入不可用，不显示由不完整输入算出的轴值。
  - **加了漂移守卫**：抽屉的权重表与 `deriveRiskRadar` 是两份独立实现，校验脚本在 5 组输入下逐轴比对二者输出，任何一方改动而另一方未同步，测试立即失败。
  - 抽屉外壳（焦点归还、Esc 关闭、点遮罩关闭）从资产详情抽屉中抽出共用，避免两份可访问性逻辑各自走样；资产抽屉行为经实测未变。
  - 模块 4,709 字节，按需加载不计入常规加载预算。入口在首屏即绑定，不等风险区渲染完——窄屏下风险区可能一直没加载，若把绑定挂在渲染回调里，按钮在那些尺寸下会是点了没反应的死键。

### 修复

- 2026-08-23，修复**窄屏下风险雷达长时间停在 `LOADING`**。
  - **根因**：雷达画在首屏所在的 `#overview-section` 里，它的数据却属于 `risk` 延迟分区，而分区的加载触发点观察的是 `#risk-section`。桌面一屏装得下两者，同时可见所以从未暴露；窄屏下 `#risk-section` 位于四千多像素之下，雷达便一直空着，**滚到雷达跟前也不会加载**——必须一路滚到那个不相干的分区才行。
  - **修法**：为雷达面板本身补一个加载触发点。窄屏下滚到雷达即加载；768px 下雷达落在预载范围内，页面打开即有数据。桌面行为不变。
  - 实测对照（干净 `main` vs 修复后，滚到雷达面板时）：360px `LOADING`／0 张卡 → `MODERATE`／3 张卡；768px 同样由空态变为有数据。
  - 更正：此前把该现象记为「窄屏下根本不加载」，措辞不准确——它会加载，只是要滚到数千像素之下的另一个分区才触发。

### 新增

- 2026-08-23，总览各面板补上**通向对应数据页的入口**，并把「这里能点」做得看得见。此前站内已有 29 个独立应用页，其中 8 个正好是这些面板的数据源头，但总览上几乎没有连过去。
  - 新增四个入口：全球风险热力图 →「跨资产追踪」；市场洞察与动态 →「市场状态」页；稳定V1运行证据 →「V1运行证据」页；全球市场总览（地球）→「数据说明」页。
  - **修好了一个更隐蔽的问题**：聚合指标三张卡（宏观状态、恐慌与贪婪、OFR金融压力）**本来就能点进各自的数据页**，但承载入口的 `.risk-footer` 在桌面总览被整块隐藏，入口跟着一起消失——站主看着截图都没发现它们可点。卡内尚有约 100px 空余，现在只把入口露出来，来源与时间仍留给完整视图。
  - **补上缺失的 `hashchange` 监听**：视图切换此前只监听 `popstate`，而点击 hash 链接只触发 `hashchange`。少了这一条，导航栏以外的入口点下去地址变了、视图却不动。
  - 全站可点入口统一为带边框的胶囊样式，悬停高亮、具备可见焦点环；触控目标沿用既有口径（桌面 ≥24px，窄屏 ≥44px）。1512/768/360 三档共 16 个入口全部可见且达标，无横向溢出。
  - 顺带删掉一条已被新规则覆盖的重复声明，腾出的字节用于本次改动，未上调任何预算。

### 修复

- 2026-08-23，修复**总览卡片的主数字被裁掉大半截**。DGS10、美元指数、WTI、比特币四张卡最显眼的数字，装它的盒子只有 **9px 高，字号却是 22px**，加上 `overflow:hidden`，页面上只看得到下半截；来源署名页脚同样被裁。
  - **根因**：总览要把整页压进一屏，每张卡只分到 125px，卡里却塞了八个区块（标题、主数字、涨跌、走势小图、口径说明、更新链健康、数据日、来源页脚）。弹性挤压时，主数字与页脚是会被压缩的那两个，于是最该看清的东西最先糊掉。
  - **修法**：总览里让主数字与来源页脚保持自身高度，并把走势小图、口径说明、更新链健康、数据日移出总览——后四者原本就已被压成 0 高度、根本看不见，且在「核心资产」页与详情抽屉里都有完整版本。四项元素仍留在 DOM 中，逐源健康与观测走势的既有契约不受影响。
  - **加了断言防复发**：新增 `overviewCardLegibility` 回归契约，锁定总览的 4 个主数字与 8 个来源页脚都不得被裁。已验证撤掉修复后该契约立即失败。360/768/1280 三档均通过。

### 修改

- 2026-08-23，门禁校验**不再在第一处失败就停下**。此前 `validate` 作业的 17 个校验步骤逐个串行，任一失败后面全部不跑；每日资格作业则是一整块 `bash -e` 脚本，同样停在第一条。结果是缺陷会一层挡一层——2026-08-23 修掉的三处缺陷正是如此，其中浏览器检查已很久没有真正跑到，两处线上回归因此长期未被发现。
  - `validate` 作业：17 个校验步骤加 `if: ${{ !cancelled() }}`，彼此不再阻断。
  - 每日资格作业：改为逐项记录成败，最后按累计状态退出；每个失败项以 `::error::` 单独标注，日志按 `::group::` 分组。
  - **门禁强度不变**：只要有任一检查失败，作业仍然失败。改变的只是「一次运行能看见多少问题」。
  - 依赖前序产物的步骤（如构建代理运行时历史）仍保持默认的 `success()` 条件，不会在前面失败后跑出误导性的二次错误。

### 修复

- 2026-08-23，修复经济日历**每逢周六即自判过期**的缺陷，该缺陷会让终端在每个周末把一份完好的周历标为「过期」，并使门禁校验在周末必红。
  - **根因**：`weekOf` 此前取「恰好有事件的那几天」的首尾。周六周日没有经济数据发布，区间因此总在周五结束；而周六跑出的文件 `asOf` 是周六，落在自己声明的周范围之外，下游 `outsideWeek` 判定随即触发。
  - **生成端**：`weekOf` 改为表示这批事件**所属的完整一周**（周日~周六，与 Forex Factory 周历同一口径），而不是碰巧有事件的那几天。这让该字段的含义与其名字一致。
  - **消费端**：`adaptEconomicCalendar` 的周范围判定同样按整周对齐，使既有文件无需等下一次日更即可恢复正常。
  - **没有放宽陈旧判定**：36 小时未更新仍判过期；文件进入下一周仍判过期。两条都已加断言锁定，与「周六不得误判」一并构成三条回归测试——去掉修复后测试即失败。

- 2026-08-23，修复**事件资讯分区的两块更新链健康面板长期显示 UNKNOWN**。辅助来源健康适配层此前只在「市场状态」分区加载时安装，而「事件资讯」分区同样要渲染这两块面板，于是它先渲染、面板显示「辅助来源健康适配层尚未加载」。改为两个分区都等适配层装好再解析视图。该缺陷由 2026-08-22 的 `app.js` 瘦身引入：离线测试显式安装了适配层，浏览器路径没有，因此未被测出。

- 2026-08-23，修复**城市时钟的 `<time>` 元素混入时区缩写**导致其内容不可被程序解析（如 `23:32 EDT`）。时区缩写移入相邻元素，`<time>` 只保留机器可读的 `HH:MM`，页面上的可见效果不变（仍显示 `23:32 EDT`）。

### 新增

- 2026-08-23，核心资产卡片新增**数据详情抽屉**：每张卡右上角「详情」按钮打开一个只读面板，集中展示该标的的完整来源口径、站内可得的官方长序列、同币种高影响事件与标题命中的最新条目。这是终端第一次让访客能追问一张卡「这个数字从哪来、以前长什么样」。
  - **不生成任何新的行情事实**：抽屉只重排已有数据，不做插值、不用相邻标的顶替、不推断缺失值。
  - **没有序列时如实说明为什么没有**，分两种情况分别措辞：四张 TradingView 免费组件代理卡写明「按其使用条款不得抓取、保存或再分发组件行情，因此站内没有可绘制的历史序列」，并给出官方来源链接；站内序列尚未攒够点位的标的写明「日更任务累积后此处会显示完整曲线，在此之前不显示推断值」。
  - **相关性措辞刻意保守**：同币种高影响事件按事件自身的币种与影响级别筛选，标注「不代表其与本标的存在因果关系」；新闻仅按标题字面命中，标注「未做语义判断，命中不等于与本标的相关」，并显示实际命中的关键词，让访客能自行判断匹配是否成立。
  - **按需加载，抽屉自身的样式也按需注入**：不打开详情的访客既不下载模块，也不为这段 CSS 付出首屏成本；模块 11,704 字节，不计入常规加载预算。但**触发按钮的样式留在首屏 CSS**——验证时发现放进懒加载模块会让按钮在模块到达前只有 42px 高，正好是访客要点它的那一刻低于 44px 触控目标。
  - 可访问性：`role="dialog"` + `aria-modal`，打开即把焦点移到关闭键，Esc 与点击遮罩均可关闭，关闭后焦点归还原按钮；折线图带 `role="img"` 与写明起止日期和观测点数的 `aria-label`。360/768/1280 三档均无横向溢出，触发按钮 36×44、关闭键 44×44。
  - 折线几何为纯函数 `seriesPath`，与标题命中判定 `matchedKeyword` 一并纳入离线断言（12 条）：不足两点不画线、非有限值整点剔除、全平序列不产生 `NaN` 坐标、极值贴合内边距、未命中返回 `null`。

### 修改

- 2026-08-22，`app.js` 瘦身：把仅服务「市场状态」延迟分区的辅助来源健康适配逻辑（`adaptSupportingSourceHealth` 与其独占的 `supportingComponentPresent`、`SUPPORTING_HEALTH_SPECS`）移入按需加载的 `finance-terminal-health-adapters.mjs`。
  - **真实减负而非挪账**：该分区本就延迟加载，不打开「市场状态」的访客不再下载这段代码。常规加载合计 **229,893 → 221,108 字节**，余量由 107 涨到 8,892。
  - **函数体逐字未改**：共享辅助（`isNumber`／`hoursSince`／`sameStringArray`／`sourceHealthPercent`）与历史状态常量由调用方注入，因此迁移前后逻辑完全相同。已用 main 上的旧实现与新实现做对拍：4 个数据集 × 5 个时间点共 20 组输入（覆盖正常、过期与抛错三类路径）输出**逐字节一致**。
  - 新增显式安装点 `installSupportingHealthAdapter`，浏览器分区加载与离线测试走同一条路；**未安装时明确返回「适配层尚未加载」，不臆造健康状态**。
  - 校验脚本同步改为从新模块构造适配层，原有 10 条辅助健康断言全部保留。

- 2026-08-22，宏观三条官方序列开始沉淀**滚动一年长历史** `apps/macro-radar/series.json`：DGS10、DTWEXBGS（FRED）与 RWTC（EIA）各保留最近 260 个交易日。
  - **零额外请求**：`fred_api` 本就为 2 年分位打分抓取 520 个观测点并进程内缓存，此前展示时被截断到 8 个即丢弃，现直接复用同一份缓存；RWTC 把单次 EIA 请求的 `length` 由 8 调大，仍是同一次请求，结果在轮内缓存供两处使用。
  - **不动受契约约束的 8 点窗口**：`data.json` 中三项官方行情的「最近 8 个观测点」是上线门禁明文核对的口径，本次新增的是独立文件，两者互不影响；校验中已加断言锁定这一点。
  - 本轮取不到的序列沿用上次，不为新日期补造点位；三条全失败时返回空，保留上次文件不覆盖；非法日期与非正值一律剔除。

- 2026-08-22，核心资产新增**自选清单**：每张卡片右上角 ☆ 收藏开关，自选项在**资产网格与顶部行情条同步前置**，市场区标题出现「只看自选 N」筛选入口（无自选时自动隐藏）。这是终端第一次记住访客的偏好。
  - **只存本机**：仅保存标的代码到 `localStorage`，不上传、不随任何请求外发；模块与筛选入口提示均写明此点。
  - **存储不可用时如实降级**：隐私模式或站点数据被拦时读写会抛异常，此时降级为本次会话内存态，功能仍可用但不跨会话保留，提示改为「浏览器未允许本地存储，自选仅在本次会话有效」——不假装已保存。
  - **输入清洗**：只接受形似标的代码的短字符串（长度与字符集受限），拒绝任意内容写入本地存储；自选上限 40 条并去重。
  - **不改任何数值口径**：前置只影响呈现顺序。跨资产「领涨/领跌」排行榜**刻意不做重排**——在排行榜里把自选置顶会让「领涨」名不副实。
  - 状态由 ★/☆ 符号本身表达，颜色不作为唯一信号；收藏按钮 360/768/1280 三档触控目标均为 44px，具备可见焦点环。

- 2026-08-22，跨资产管道开始沉淀**滚动一年日线历史** `apps/asset-tracker/history.json`：28 个标的的收盘价序列，滚动保留最近 260 个交易日。这是后续卡片详情图、相关性矩阵与阈值提醒的共同前提。
  - **零新增网络请求、零新数据源**：`fetch_series` 本就为计算涨跌幅抓取整年日线，此前算完即丢弃；现改为一并落盘，与 `data.json` 同一次取数、同一来源与时点。
  - 采用与 `macro-radar/history.json` 一致的紧凑格式：共享日期轴 + 逐标的数值数组，独立文件可懒加载，不拖慢首屏。
  - **不做前向填充**：共享日期轴上该标的当日无报价即为 `null`，如实反映各市场交易日历差异（如日股休市而美股开市）。
  - 本轮取数失败的标的**沿用上次序列**，既不丢历史也不为新日期补造点位；全部标的均无有效序列时返回空，调用方保留上次文件不覆盖；`NaN` 与缺失值一律剔除。
  - 仓库膨胀已实测而非估算：单份文件 68.6 KB，经 git 增量压缩后**每日提交净增约 2.1 KB，一年约 0.5 MB**；滚动截断使文件大小恒定，不随时间增长。

### 修改

- 2026-08-22，`market_workflow_governance.stage_owned` 改为只暂存磁盘已存在或 git 已跟踪的授权路径。此前对已登记但尚未生成的产物（如首次运行前的 `history.json`）会因 pathspec 不匹配导致整个 `git add` 失败；已跟踪但已删除的路径仍保留，删除动作照常可被暂存。

- 2026-08-22，全息地球四个城市牌从纯装饰变为**交易时段盘**：新增 `finance-terminal-sessions.mjs`（独立3.5KB预算），按各所常规交易时段与周末纯日历推导状态——`常规时段` / `午间休市` / `待开盘` / `已收盘` / `周末休市`，并给出距下一次状态变化的时长。含上海与东京的午间休市：上半场剩余时间指向「午休」而非「收盘」。
  - **刻意不计入交易所假日**。假日表需逐年维护且会临时调整，一旦过期就会在圣诞节这类日子谎报「开盘中」；因此对外措辞统一为「常规时段」（字面永远为真），并在地球说明行明确披露「按各所常规交易时段与周末计算，未计入交易所假日」。
  - 不读取任何行情数据、不新增外部请求；时区解析失败时返回「时段未知」，不猜测开盘。
  - 状态除颜色外同时用符号（●／◐／○）与文字区分，颜色不作为唯一信号。

- 2026-08-22，金融终端新增点阵世界地图模块 `finance-terminal-worldmap.mjs`（受5KB独立预算约束）：用站内 `earth-water.jpg` 海陆遮罩在画布上生成大陆点阵，按七组区域代表指数的**既有当日回报**着色（跌幅越深由琥珀转橙红、上涨为冷青、无代表指数为暗蓝并单独可辨），压力区叠加辉光扩散。地图只把已有回报值映射为颜色，不新增数据源、不产生新的行情事实；画布不可用时保留原SVG色块层作为降级。未合并、未部署。

### 修复

- 2026-08-22，修复聚合指标读数被圆环截断：`宏观状态`与`恐慌与贪婪`的 `54 / 100`、`52 / 100` 因超出圆环宽度被省略号截成 `54 / …`。量纲后缀改为独立成行，读数完整可见；状态徽标移到圆环下方，卡片内容纵向居中以消除底部约100px空档。OFR金融压力为原始指数（非0–100分），改用**未填充的中性轨道环**替代原星芒底纹：与百分制表盘视觉统一，同时如实表明其没有可归一化的量纲，不伪装成进度条。
- 2026-08-22，修复桌面单屏标题换行溢出：`市场聚合指标`等看板标题在窄栏内逐字换行，撑破28像素标题行并与下方网格重叠；标题改为不换行，右侧状态计数在空间不足时先省略。
- 2026-08-22，修复地球画布就绪后旧SVG连线弧仍然叠加显示的问题，避免两套轨迹并存。
- 2026-08-22，修正风险雷达评分标签错字（`风险合评分` → `风险综合评分`）。

### 修改

- 2026-08-22，地球动画由夜景纹理贴图改为全息线框球：以同源海陆遮罩采样生成点阵大陆，配倾斜正交投影的经纬网、限边辉光与前后分层轨道环（后半段先于球体绘制、前半段在其后，形成真实环绕关系）。保留 `textureCoordinate` 纹理换算契约、自转、`prefers-reduced-motion` 与页面隐藏时暂停；遮罩不可用时回退 `earth-night.jpg`，再失败则回退原SVG球。模块仍在8KB预算内。
- 2026-08-22，城市时钟补充时区缩写：按时区选择locale以取得正确缩写（伦敦 `BST` 需 `en-GB`、纽约 `EDT` 需 `en-US`），其余时区显示准确的GMT偏移，不硬编码会随夏令时改变的缩写。
- 2026-08-22，风险雷达评分区按参考构图重排：标签、读数与 `/10` 居左，新增右下角风险判语（低/中等/高三档，各含一句处置提示），判语与既有 `MODERATE` 状态徽标同源于同一档位，不另造评分口径。

### 文档

- 2026-08-22，`finance_terminal_v1_qualification.yml` 的推送触发路径补齐四个 `terminal-*.css` 样式表与地球、雷达、视觉、世界地图四个模块。此前纯CSS改动不触发资格工作流，导致分支上停留在过期的失败结论；补齐后样式修复也会重新验证。
- 2026-08-22，`validate_finance_terminal.py` 新增点阵世界地图模块的5KB预算与契约断言（同源遮罩、既有回报着色、禁止 `innerHTML`、保留SVG降级），与风险雷达模块采用同一治理方式。

### 状态

- 本批只改呈现层与其校验：未改动任何行情数值、来源、数据日、更新时间、过期判定、失败回退或稳定V1资格记录，未新增外部请求与密钥。
- 参考样板中的付费实时数据源、Bloomberg / CME / Refinitiv 数据源行、管线吞吐量与延迟指标、以及 `Ooglex GPT-Market` 模型署名**未予复制**：本站无这些来源与能力，照搬会构成 `AGENTS.md` 禁止的伪造数据与来源。样板把上海标注为 `GST`（海湾时间UTC+4）亦为错误，本站按实际显示UTC+8。
- 本地检查：`validate_finance_terminal.py`、`validate_finance_terminal_visuals.mjs`、`validate_finance_terminal_loader.mjs`、`validate_finance_terminal_market_licenses.py`、`validate_market_data_quality.py`、三份来源健康校验、工作流治理与门禁契约共14项全部通过；360/768/1280像素分别复算 `noHorizontalOverflow`（文档不横向滚动且20张卡片均在边界内）与卡片数量契约，三档均通过。
- 未执行项：`validate_finance_terminal_browser.mjs` 完整回归在本沙箱无法跑完——全页截图（360px下页面高16911像素）超过Node内置WebSocket解压上限导致连接中断，属环境限制而非页面缺陷；该脚本在GitHub Actions中正常运行，已用等价探针逐档复算其溢出与卡片断言。
- 未合并 `main`、未部署。

- 2026-08-22，金融终端按定稿样板完成高保真视觉精修：全息地球新增深海明暗、大气辉光、夜景大陆、城市灯光、经纬网与尊重减少动画偏好的独立动态；桌面首屏新增由宏观状态、恐慌贪婪和OFR压力三项既有信号归一化映射的六维风险雷达，并明确标注为结构可视化代理；三项聚合指标HUD与全球风险热力图同步强化环形刻度、蓝色海岸辉光和琥珀压力色阶。所有新增脚本和样式采用独立性能预算，不改行情、来源、更新时间、过期、失败回退或稳定V1资格。未合并、未部署。
- 2026-08-21，金融终端新增与科幻样板一致的桌面单屏指挥中心：16列桌面网格同屏编排全息地球、8项核心资产、全球风险热力图、3项风险HUD、事件资讯与四管线`STABLE V1 5/7`证据；顶部行情带、左侧快捷栏和分区导航同步收紧。导航点击可切换至原有完整详情，1040px及以下继续顺序阅读，不复制行情、不生成AI事实、不改来源、更新时间、过期、失败回退或已有资格记录。未合并、未部署。
- 2026-08-21，金融终端新增真实数据驱动的科幻分析层：区域热力图以Yahoo Finance七组代表性股票指数的当日价格回报计算市场压力代理并逐区披露标的、代理、数据日和更新时间；三张市场状态卡改为圆形HUD但不混合不同指标口径；四管线HUD从既有资格快照动态读取最小连续周期，保留`5/7`及证据过期状态，不清空、不补造、不重复累计。未合并、未部署。
- 2026-08-21，金融终端新增机构级科幻视觉外壳：左侧快捷导航、核心资产状态行情带和全息地球时区面板均使用本地HTML/CSS/SVG实现；纽约、伦敦、上海与东京时间由浏览器实时换算，连接轨迹明确标为示意且不表示资金流，原有价格、来源、更新时间、过期和回退语义保持不变。未合并、未部署。
- 2026-08-21，金融终端分区加载新增机器可复算证据：记录首屏关键请求集合、绘制/调度顺序、分区启动顺序、逐请求状态、重复网络请求计数及四分区状态转换；离线测试与三档Chrome回归共同阻止提前加载、重复请求和静默失败，证据不含行情值。未合并、未部署。
- 2026-08-14，金融终端补齐CoinGecko公开产品页面契约：新增产品使用条款与隐私政策，覆盖CoinGecko所有权、禁止转售/再分发和绕过限制、责任排除、加密资产波动、静态页面数据处理、TradingView组件与外部链接；页脚提供常驻入口，“Powered by CoinGecko”使用独立11px归属样式。验证器检查内容、移动端可读性、外链隔离和零新增追踪脚本。未合并、未部署。
- 2026-08-13，CNN、OFR、经济日历与财经资讯辅助资格工作流接入同一免费代理7周期趋势和运维评估：四源刷新后的最终页面证据、趋势、Markdown摘要和截图统一保留；辅助资格自身不进入趋势历史，也不扩大核心管道资格门槛。未合并、未部署。
- 2026-08-13，稳定V1四管道资格工作流接入免费代理7周期趋势和运维评估：最终检出最新开发分支、完成三档Chrome后生成JSON/Markdown、写入Actions摘要并随代理证据保留14天；资格运行自身不进入历史源，也不改变核心3/7与7/7计数。未合并、未部署。
- 2026-08-13，免费代理7周期趋势新增可复算运维评估：连续两周期三档脚本加载且12个宿主观测全挂载才为`HEALTHY`；单周期、部分挂载或首次恢复为`WATCH`；连续两周期脚本失败或12/12全回退为`WARN`；收集不完整为`UNKNOWN`。评估不读取行情、不替代核心3/7与7/7资格门槛。未合并、未部署。
- 2026-08-13，金融终端质量工作流新增免费代理7周期运行趋势Artifact：从目标开发分支最近14天证据按21:00 UTC边界去重，同周期仅取最新、最多保留7周期，并汇总脚本失败分类、宿主挂载、官方链接回退与关联诊断；历史API失败诚实标记`partial`并只保留本次真实证据，不读取行情、不虚增核心资格周期。未合并、未部署。
- 2026-08-13，SPY、QQQ、DIA与GLD三档浏览器证据新增精确TradingView官方回退URL与实际可见性；契约要求组件不可用时链接可见、宿主挂载时链接隐藏，且不主动请求外链、不读取组件报价。未合并、未部署。
- 2026-08-13，三档Chrome运行证据将TradingView白名单脚本传输失败归类为DNS、TLS、连接、超时、阻断或其他受控类型，并在汇总与Markdown中复算；证据拒绝原始浏览器错误文本、响应正文及任意网络日志，不读取组件行情。未合并、未部署。
- 2026-08-13，四项TradingView免费代理卡新增分层失败说明：加载超时、组件注册失败、浏览器验证不可用与宿主挂载异常分别显示，所有状态继续保留官方标的链接且不回填缓存值、演示值或组件报价。未合并、未部署。
- 2026-08-13，三档Chrome运行证据新增TradingView白名单脚本传输状态：记录固定脚本是否请求、HTTP成功/失败、缓存、浏览器阻断或响应等待，只保留受控枚举、状态码和缓存布尔值；不保存响应正文、任意日志、其他网络请求或组件行情。未合并、未部署。
- 2026-08-13，代理运行证据新增传输到宿主的可复算关联诊断，并生成同Artifact的人类可读Markdown摘要；运维人员可区分脚本传输失败、组件注册超时、浏览器运行时限制、部分挂载与宿主验证失败，诊断仍不宣称报价渲染、新鲜度或开市状态。未合并、未部署。
- 2026-08-13，金融终端三档Chrome检查新增`finance-terminal-browser-evidence.json`：分别记录360/768/1280像素下SPY、QQQ、DIA与GLD的宿主挂载或官方链接回退状态，只允许代理代码、状态和受控原因，拒绝价格字段及伪造报价渲染/新鲜度结论。质量、稳定V1与辅助资格工作流均校验并以14天Artifact保留该证据，不写入Git、不虚增日更周期，未合并、未部署。
- 2026-08-13，SPY、QQQ、DIA与GLD四项免费代理从“全局组件已注册”提升为逐卡宿主挂载验证：每个`tv-mini-chart`必须已连接、已定义并具有非空布局才显示，否则该卡保留TradingView官方标的链接；挂载证据仍明确不代表报价已渲染、行情新鲜或市场开市。离线契约、异常夹具和三档浏览器探针同步覆盖，未合并、未部署。
- 2026-08-13，SPY、QQQ、DIA与GLD四项TradingView免费代理新增统一组件运行时状态：页面显示加载中、已注册或未加载，8秒超时后只保留官方标的链接，脚本晚到注册时自动恢复；“已注册”明确不代表报价已渲染、行情新鲜或市场开市。机器契约、离线单测和三档浏览器探针同步覆盖，不新增依赖、密钥、本地行情或收费源。未合并、未部署。
- 2026-08-13，项目所有者将三大指数与黄金改为免费优先方案：金融终端以TradingView官方Web Component展示`SPY`、`QQQ`、`DIA`与`GLD`，逐卡明确披露其分别代理`SPX`、`NDX`、`DJIA`与`LBMA Gold Price PM`且不是同一原标的；不需要行情API密钥，不抓取、导出或保存组件原始行情，组件失败时只显示官方标的链接。四项本地演示值已全部移除，精确原标的询价方案暂停并保留为未来付费升级预案；同日更早的“精确原标的锁定/询价准备”记录为被本决定取代的历史过程。未合并、未部署。
- 2026-08-13，金融终端首屏新增精确原标的授权进度条：读取同源机器契约并显示`INQUIRY READY / INQUIRY SENT / QUOTE RECEIVED / LICENSED`，当前准确显示SPX、NDX、DJIA与LBMA Gold Price PM询价材料已准备但未提交、未授权，四项继续`DEMO`。契约加载或复算失败时显示`LICENSE UNKNOWN`且不放开真实数据；三档浏览器回归同步覆盖。未合并、未部署。
- 2026-08-13，稳定V1开发分支新增跨日观察标记与契约：按21:00 UTC边界识别新周期，同周期重复执行不改文件，标记推送只触发四管道资格验收；成功周期仍由远端工作流记录复算，标记不能虚增1/7进度，且硬声明不合并、不发布、不部署。未合并、未部署。
- 2026-08-13，三大股指与黄金新增机器可读公开展示授权契约：逐项登记精确原标的、官方条款依据、许可权利人、当前阻塞状态、允许生产动作及SPY/QQQ/DIA/GLD显式代理候选；上线门禁拒绝无授权编号的伪批准、阻塞状态发布和ETF静默冒充原指数。行情数值与生产数据未修改，未合并、未部署。
- 2026-08-13，全球资产榜卡片接入`asset_ranking.yml`稳定V1周期证据，四张生产管道卡现均展示各自1/7进度、最近周期与运行链接；三档浏览器回归新增四证据面板、进度语义、链接安全与移动端触控检查。未合并、未部署。
- 2026-08-13，全球公司榜卡片新增`companies.yml`稳定V1周期证据，500家公司数据健康、慢频估值覆盖与1/7远端资格分层展示；证据异常不会改写公司榜生产快照。未合并、未部署。
- 2026-08-13，跨资产强弱卡片接入同一稳定V1静态证据契约，独立显示`asset_tracker.yml`连续成功1/7、最近周期和可复核运行链接；证据加载或校验失败只降级本卡证据，不覆盖28项资产数据与健康状态。未合并、未部署。
- 2026-08-13，宏观官方序列卡片新增稳定V1远端证据：显示连续成功周期、最近周期、7周期进度及对应Actions运行；资格流程从只读门禁报告生成受结构校验的静态快照，只精确提交该文件，同周期结论不变时跳过提交，不调用行情API、不合并、不部署。
- 2026-08-12，Google News五板块与同份快照中的Yahoo市场行情纳入开发分支辅助来源资格验收；四条辅助任务先全部启动再独立等待，一条失败不会取消其他真实刷新。未改写生产数据，未部署。
- 2026-08-12，Forex Factory经济日历纳入开发分支辅助来源资格验收；与CNN、OFR先同时启动再独立等待，失败只阻断本次资格结论且不取消其他来源。复用既有真实取数与快照回退，未改写生产数据，未部署。
- 2026-08-12，跨资产管道新增ETF、期货与替代指数的结构化代理契约，记录目标代码、实际工具、币种、价格/总回报口径和误差说明；金融终端与资产详情页显式显示`PROXY`，无效或静默替代会被数据和前端校验拒绝。本批仅提交开发分支，未部署。
- 2026-08-12，BTC/USD卡片新增资产榜逐源`UPDATE HEALTH`：CoinGecko、Yahoo降级或历史回退必须分别对齐来源计数、同批成功时间与健康状态；价格可读但更新链证据缺失、过期或错配时不再显示为健康，上线门禁同步阻断不一致证据。本批仅提交开发分支，未部署。
- 2026-08-12，EIA RWTC成功刷新会把实际访问路径（API v2或官方公开历史页）同时写入行情与逐源健康证据；WTI卡片的`UPDATE HEALTH`直接显示访问路径，旧快照缺失时明确为“待记录”，未登记路径会被校验和上线门禁拒绝。本批仅提交开发分支，未部署。
- 2026-08-12，金融终端BTC/USD卡片复用全球资产榜中唯一的Bitcoin/BTC逐条行情：CoinGecko日度快照显示“Powered by CoinGecko”和24小时涨跌；Yahoo `BTC-USD`降级显示`PARTIAL`及“较前收盘”；两源失败才保留同标的旧快照并标记`STALE`。
- BTC/USD加入稳定V1只读门禁，校验来源、唯一性、正数价格、涨跌范围、逐条时点、36小时时效和快照对齐；估值、未知、不可用或未来记录不能冒充真实行情。核心真实数据覆盖由3/8提升至4/8，剩余4项演示资产仍逐卡标注。
- 2026-08-12，新增CNN Fear & Greed与OFR两条辅助来源的开发分支资格验收：两源先同时启动、单源失败不取消另一源，并以触发前运行ID基线排除旧记录；完成后从最新分支验证四源健康、失败保留、路径治理和360/768/1280像素页面。
- 辅助资格报告、四源健康诊断和响应式截图仅作为7至14天Actions Artifact保留；流程不会扩大或替代核心四管道的Beta 3周期与稳定V1 7周期门槛。
- 2026-08-09，新增稳定V1四管道开发分支资格验收：先并行启动宏观雷达、跨资产与公司榜，公司榜成功后再运行全球资产榜；单源失败不会取消其他独立管道。
- 资格运行完成后会重新读取开发分支最新提交，执行完整数据、来源健康、失败回退、工作流治理、Beta/稳定V1门禁和360/768/1280像素真实浏览器检查，并将报告、健康诊断与截图保留为7至14天Artifact。

### 安全

- 辅助来源资格流程硬限制为`agent/finance-terminal-*`开发分支，只拥有Actions调度和仓库内容只读权限；不写入`main`、不创建发布、不部署网站。
- 资格验收硬限制为`agent/finance-terminal-*`开发分支并拒绝默认生产分支；令牌只进入GitHub API请求头，报告不保存凭据，流程不合并`main`、不创建发布、不部署网站。

### 修复

- 2026-08-22，金融终端按定稿参考图完成第二轮细节校正：桌面右栏由四列收窄为三列，将地球、核心资产与三项独立风险指标恢复到更接近样板的首屏比例；地球由SVG呼吸效果升级为站内夜间地球纹理的真实经度自转，增加球面投影、明暗边缘、经纬网、大气辉光与本地纹理失败回退，并在页面隐藏或系统减少动画时暂停。六维风险雷达新增五层刻度和逐轴真实映射值，全球风险热力图新增本地世界夜景纹理与七区域数据驱动光斑，市场洞察仅以三项已验证信号生成明确标注的规则摘要。行情、来源、时点、频率、过期、失败回退及稳定V1 `5/7`证据均未改动；未合并、未部署。
- 2026-08-21，桌面顶部行情带将四项TradingView代理的重复长句收敛为“组件报价”，在不读取、不保存组件价格的前提下让SPY、QQQ、DIA、GLD与四项站内真实资产在样板宽屏中完整露出；资产卡与完整详情继续保留代理、时效及失败回退说明。未合并、未部署。
- 2026-08-21，桌面单屏指挥中心首轮真实Chrome回归修复隐藏研究标签页的键盘探针误聚焦，并恢复右栏详情入口至少24px桌面目标高度；质量截图默认高度由旧长页1400px改为与最终样板一致的925px，移动端仍截取完整文档。未合并、未部署。
- 2026-08-21，修复风险、研究、资讯或运行证据任一延迟分区失败时整页完成链被拒绝的问题；失败分区现独立显示错误，其他三个分区继续请求和渲染，页面汇总状态为`partial`且保留成功内容。未改动真实数据，未合并、未部署。
- 2026-08-14，修复金融终端真实Chrome测试服务器未为新增`.mjs`原生模块返回JavaScript MIME、导致浏览器按`application/octet-stream`拒绝动态导入的问题；服务器现统一以`text/javascript`提供`.js/.mjs`，分区探针遇到首屏启动错误会立即输出可见原因，不再等待40秒后只报告笼统超时。未合并、未部署。
- 2026-08-14，修复首轮页面热修复后360px Chrome回归发现“总览”“使用条款”“隐私政策”链接高度达到44px但宽度不足的问题；移动端分区导航与法律入口现显式满足至少44×44px触控区域，并由静态和真实浏览器契约共同守卫。未合并、未部署。
- 2026-08-14，修复DGS10观测窗口异常夹具写死`4.68`、真实日更值恰好推进到同一数值后不再形成篡改而误报资格失败的问题；夹具现相对当前快照动态偏移1bp，仍严格验证窗口末值必须与当前收益率一致，不修改真实数据、阈值或适配逻辑。未合并、未部署。
- 2026-08-14，修复每日调度器查询最近一次`workflow_dispatch`时未按分支过滤、开发分支资格运行可能让`main`误判本窗口已触发的问题；宏观雷达、跨资产、公司榜、资产榜及公司榜到资产榜的依赖判断现统一限定`GITHUB_REF_NAME`，静态治理契约同时阻止该过滤回退。未合并、未部署。
- 2026-08-13，紧急修复TradingView Mini Chart脚本误用`www.tradingview-widget.com`导致SPY、QQQ、DIA与GLD四张免费代理卡全部超时的问题：页面、许可白名单、运行证据和测试契约统一改用官方`widgets.tradingview-widget.com`主机，并显式拒绝旧主机回归；不改变ETF代理披露、8秒宿主验证、官方链接回退或零行情存储边界。随本次热修复部署。
- 2026-08-13，修复免费组件公开说明升级为逐卡宿主验证后，发布门禁仍匹配旧句式而误报来源说明缺失的问题；门禁现验证页面实际公开的逐卡失败回退承诺，并纳入稳定V1资格流程的路径触发，不放宽代理披露、来源链接、零缓存值或零演示值要求。未合并、未部署。
- 2026-08-13，修复三档Chrome机器证据沿用150毫秒快速回归超时、只能证明官方链接降级却不能观察生产8秒窗口的问题；证据模式现显式使用与真实页面相同的完整8秒注册窗口，普通快速回归仍可使用短超时但不得写入稳定V1运行证据。未合并、未部署。
- 2026-08-13，修复跨日观察自动推进周期后，离线验证器仍以首次标记时间和周期做固定断言的问题；测试现按仓库当前`requestedAt`复算同周期去重、下一周期推进与伪造日期，不改动周期标记、成功计数或21:00 UTC边界。未合并、未部署。
- 2026-08-13，修复四管道刷新接近UTC日期边界时，DGS10“独立新鲜”JavaScript夹具仍写死8月7日，导致页面正确复算为`STALE`而测试错误期待`ok`的问题；夹具现使用同批动态尝试日期与时间，不修改真实观测、过期阈值或页面逻辑。未合并、未部署。
- 2026-08-12，修复四条真实管道刷新为健康快照后，金融终端JavaScript适配测试仍写死旧`partial/degraded`状态的问题；生产快照基线现按实际文件断言，回退、错配和单源失败由独立夹具注入，避免真实数据恢复反而使最终readiness误报失败。本批仅提交开发分支，未部署。
- 2026-08-12，修复RWTC生产快照首次记录实际访问路径并恢复健康后，JavaScript夹具仍缺少路径、写死旧降级状态造成的误报；测试现在沿用同一最后已知路径并按实际健康快照断言，继续校验行情、健康和卡片三方一致。本批仅提交开发分支，未部署。
- 2026-08-12，修复远端`EIA_API_KEY`为空时RWTC只能持续保留旧值的问题：宏观雷达现在优先使用EIA API v2，密钥缺失或API失败时读取同一`RWTC`标的的EIA官方日频历史页；两条路径都失败才保留旧快照。
- EIA历史页回退使用标准库解析标题、美元/桶单位、跨年周日期、空值和最多8个递增观测点，不新增依赖，不把`CL=F`或其他标的当作备源，也不在公开页面请求或记录密钥。
- 2026-08-12，修复辅助来源首次真实刷新后验证器仍把8月8日固定时间和CNN/OFR迁移`UNKNOWN`写死的问题；现在按四份实际数据/健康快照选择验收时点，并同时覆盖迁移、已跟踪、过期、回退和失败状态。
- 官方序列、跨资产、资产榜、公司榜与经济日历的回归夹具改为由当前快照复算时间、价格、bp变化和预期状态，日更数据推进后不再因旧日期、旧价格或旧`STALE`状态误报。
- 2026-08-09，修复首轮远端刷新后金融终端验证器仍把官方历史窗口写死为旧迁移数量的问题：DGS10、DTWEXBGS与RWTC现统一验证1至8项严格递增、正数、有限且与当前值/前值一致的观测，并覆盖1点迁移、8点完整窗口与异常样例。
- JavaScript适配、来源健康、公司榜与资产榜测试改为按当前真实快照及`health.json`契约复算，不再把首次迁移的`UNKNOWN`、零行情覆盖或空领涨/领跌误当作永久条件。

### 状态

- 2026-08-21，本批远端Quality与稳定V1资格流程全部成功：四条核心真实管道完成新周期刷新，完整数据、来源健康、失败保留、工作流治理、360/768/1280像素Chrome和readiness回写通过；四条工作流均由3/7推进至4/7，剩余3个不同UTC日成功周期。最终门禁为`PASS 12 / WARN 1 / BLOCKED 0`，唯一警告是FRED `DTWEXBGS`观测超过3个美国工作日；稳定V1仍为`BLOCKED`，未合并`main`、未发布、未部署。
- 2026-08-14，本批分区加载远端验证全部通过：Quality #43、稳定V1资格 #29及辅助资格 #7（仅重跑首次失败的最终校验任务）均为成功；真实Chrome确认首屏只读取5份核心资源，点击资讯分区后按需增至9份，并在360/768/1280像素下完成全页卡片、代理宿主、官方趋势、来源健康和稳定V1证据回归。同一UTC日重复资格运行仍保持四管道各3/7，不虚增周期；未合并`main`，未部署。
- 2026-08-14，本批远端Quality #41与稳定V1资格 #27全部通过：四条核心真实管道、完整数据与来源健康、失败保留、工作流治理、360/768/1280像素真实Chrome、响应式截图、代理运行历史及最终证据提交均成功；四条工作流已各累计3/7个不同UTC日成功周期，距离稳定V1各剩4周期。当前仍为`Public Beta`，未宣称稳定V1，未合并`main`，未部署。
- 2026-08-12，本批辅助来源远端资格验收`4/4 success`：CNN 1/1、OFR 5/5、Forex Factory经济日历1/1、Google News/Yahoo资讯快照6/6组件全部为`tracked/healthy`，连续失败均为0。刷新后完整数据、失败保留、工作流治理与360/768/1280像素Chrome检查全部通过；未合并`main`，未部署。
- 2026-08-12，本批最终远端稳定V1资格验收全部成功：四条核心真实管道、完整数据与健康检查、失败保留、工作流治理、readiness生成、360/768/1280像素Chrome及诊断/截图Artifact均通过。门禁为`PASS 7 / WARN 2 / BLOCKED 4`；四条工作流各有1个不同UTC日成功周期，剩余阻塞为3/7周期证据、4项明确演示资产及EIA RWTC观测过期。未标记`READY FOR RELEASE`，未合并、未部署。
- 2026-08-12，本批代理契约、中证500回退、沪深300预防性回退及生产健康夹具修复均已独立提交；本地数据/适配器、来源健康、失败保留、工作流治理、Beta/稳定V1契约、资格编排及360/768/1280像素真实浏览器回归全部通过。无远端周期证据的本地门禁为`PASS 6 / WARN 3 / BLOCKED 0`；4项演示核心资产、RWTC观测过期和当前生产中证500旧回退仍为准确警告。当前环境没有已认证`gh`，因此尚未推送、未执行远端数据刷新和远端门禁，未合并、未部署。
- 2026-08-12，本批开发分支远端质量检查在提交`62786e5`通过；数据与适配器、逐条质量、四类来源健康、失败保留、工作流治理、两套资格编排及360/768/1280像素真实Chrome检查全部成功。基于公开Actions证据复核后的上线准备报告为`PASS 5 / WARN 4 / BLOCKED 4`；四条核心日更仍各为1/3个Beta周期、1/7个稳定V1周期，未标记`READY FOR RELEASE`，未合并、未部署。
- 2026-08-12，CNN与OFR首次远端辅助资格及修复后完整复核通过：CNN 1/1组件、OFR 5/5组件均为100%刷新覆盖并转为`tracked/healthy`；360/768/1280像素最终页面验收通过。
- 上一批完整开发分支的上线准备报告为`PASS 2 / WARN 6 / BLOCKED 4`；DGS10与DTWEXBGS通过，RWTC仍回退/过期，四条核心工作流在本分支均为1/3个Beta周期、1/7个稳定V1周期，因此继续标记`BLOCKED`，未合并、未部署。
- 首轮资格验收已在完整开发分支上成功运行宏观雷达、跨资产、公司榜与全球资产榜四条核心管道；四份健康历史已由迁移`unknown`转为真实`tracked`，同一UTC日只计1个成功周期。页面结构和数据口径未修改，尚未合并、尚未部署；稳定V1仍需累计7个不同日更周期并消除5项演示行情。

### 发布

- 2026-08-21，项目所有者批准将最新完整开发分支统一合并`main`并由GitHub Pages部署为`Public Beta`：上线版本保留4项站内真实数据、4项明确披露的TradingView免费ETF代理、0项演示数据及四管道5/7稳定V1证据。生产冒烟发现首页仍沿用旧“演示”口径后，已同步修正中英文入口并新增防回退契约；本次不宣称稳定V1，剩余2个不同UTC日周期继续累计。
- 2026-08-14，项目所有者批准将最新完整开发分支的累计成果统一合并`main`并由GitHub Pages部署为`Public Beta`：包括8张核心资产卡的4项官方/本地真实数据与4项显式TradingView ETF代理、来源健康和3/7稳定周期证据、分区导航与可读性热修复、使用条款/隐私政策、首屏分区加载及完整响应式回归。本次不宣称稳定V1，继续公开显示代理、过期、降级和剩余4个稳定周期；生产资讯快照保留`main`较新版本。
- 2026-08-12，项目所有者批准将当前完整成果作为`Beta Preview`部署到生产站点；本次不声明稳定V1，首屏继续显示`4 REAL · 4 DEMO`，三大股指与黄金仍逐卡标记`DEMO`，运行周期与数据回退警告继续公开披露。
- 2026-08-08，项目所有者明确批准将Ooglex金融终端以“抢先体验版”公开上线；页面继续醒目标注3项官方数据、5项演示数据，以及`STALE`、`UNKNOWN`和失败回退状态。
- 本次授权不代表Beta上线门禁已经通过，也不构成稳定V1声明；四条核心数据管道仍需完成至少3个连续日更周期的远端验收，后续再逐步补齐真实行情许可与稳定性证据。

### 数据

- 2026-08-13，同步线上`main`更新较新的电视频道及Google News/Yahoo资讯生产快照与健康证据；宏观雷达、跨资产、公司榜和资产榜继续保留开发分支同日稍晚的真实刷新，未回退任何核心行情、健康状态或稳定V1周期证据。未合并、未部署。
- 2026-08-12，远端Asset Tracker真实刷新确认中证500原指数`000905.SS`数据点不足时安全发布`510500.SS`人民币ETF代理，28/28项均为本轮Yahoo行情、100%新鲜且100%可验证；沪深300原指数`000300.SS`同批正常，未触发`510300.SS`预防性回退。未合并、未部署。
- 2026-08-12，沪深300跨资产记录继续优先使用Yahoo `000300.SS`原指数，并新增人民币`510300.SS`沪深300ETF价格收益率作为预防性回退；仅在原指数失败或异常时启用，代理误差、分红和费用差异保持显式披露。未改写当前生产快照，未部署。
- 2026-08-12，中证500跨资产记录保留Yahoo `000905.SS`原指数为首选；当其历史数据点不足或越过护栏时，按序回退至人民币`510500.SS`中证500ETF价格收益率，并结构化披露跟踪误差、分红和费用差异。未使用中证指数官网历史接口，未改写当前生产快照，未部署。
- 2026-08-12，比较线上`main`与完整开发分支后，仅同步`main`更新较新的AI排名、富豪、全球房价、影视、世界经济、广播和电视生产快照；宏观雷达、跨资产、公司榜、资产榜及金融终端保留开发分支更新版本，没有回退生产数据。
- 2026-08-12，同步`main`更新至8月11日的经济日历及8月12日的Google News生产快照与健康报告；开发分支其余六条数据管道仍比`main`更新，没有回退任何生产数据。
- CNN刷新为61（贪婪），OFR FSI刷新为-2.76（数据日2026-08-07）；两源均使用公开上游本轮真实结果，不补造数值。
- 同步`main`在首轮开发后产生的Google News与经济日历生产快照及对应健康报告；两条辅助来源现已由迁移`unknown`转为真实`tracked/healthy`，开发分支没有用旧文件覆盖线上新数据。
- 首轮开发分支资格运行从FRED重建DGS10与DTWEXBGS各8项官方观测；EIA RWTC本轮失败时如实保留原2项官方窗口并标记回退。三项当前可追溯窗口合计18/24，不补造缺失值。
- DGS10、DTWEXBGS与RWTC记录新增最多8项的`observations`官方观测窗口；当前旧快照只迁移可证明的1项、2项和2项观测，不补造DGS10缺失的前值日期。
- 三项生成器成功时从同一FRED/EIA响应重建最近窗口，失败时完整保留上次有效窗口；空值、倒序、重复日期、非正数或末值错配不会覆盖有效历史。
- 公开预览集成分支同步生产`main`自2026-08-02以来的89个自动数据提交；跨资产、公司榜、资产榜与宏观雷达保留8月7日至8日线上新值，不用开发分支旧快照覆盖生产数据。
- 旧版生产任务未保存逐条成功/回退路径的记录以`unknown`迁移；旧脚本明确标记为过期的记录继续保留`fallback`，静态和未上市估值保持`estimate`，等待新版远端任务建立真实运行历史。
- CNN恐慌与贪婪、OFR、Forex Factory经济日历和Google News资讯新增独立`health.json`，分别记录组件刷新、回退、不可用、最后尝试与成功、连续失败和旧快照保留；首次迁移历史明确为`unknown`，不把现有文件倒推为成功运行。
- CNN与经济日历整源失败时只更新健康证据，不覆盖旧数据；OFR全部动态来源失败时不再以新`updatedAt`重写纯旧值；Google News单板块失败时沿用同板块旧内容，五板块全失败时保留整份快照。
- 宏观雷达新增独立`health.json`，分别跟踪FRED `DGS10`、FRED `DTWEXBGS`与EIA `RWTC`的本轮成功、回退、不可用、最后尝试与成功时间、连续失败和旧值保留；首次迁移无法追溯的历史明确为`unknown`，不伪造成功次数。
- DGS10补齐与DTWEXBGS/RWTC一致的逐源更新时间和失败回退语义；Yahoo宏观面板整体不足时，三项官方序列仍可各自更新，终端优先读取DGS10逐条成功时间并继续兼容旧快照。

- `asset-tracker`、`companies`与`asset-ranking`新增独立`health.json`，机器可读地区分最近尝试、最近成功、连续整批失败、保留快照与发布覆盖；健康文件更新不再要求覆盖最后有效行情快照，不存在旧快照时也不会声称已经保留。
- 三条管道登记实际恢复顺序与来源角色；Yahoo备用域名明确为同提供方镜像而非独立供应商，CoinGecko、公司榜上游、静态汇率、代理代码和公开估值保持原有降级口径。
- 首次健康迁移无法追溯此前连续失败次数时保存为`null`，下一次成功归零、整批失败从1开始累计，不以文件更新时间倒推历史运行结果。
- 跨资产28项记录新增逐条 `dataMeta`：区分Yahoo本轮行情、历史回退、异常值与不可用状态，并保留逐条来源、数据日、更新时间和日频口径；文件级 `dataQuality` 可由逐条状态复算。
- 旧跨资产快照中已知的1项历史回退不再沿用文件日期冒充逐条数据日，精确日期无法追溯时明确留空并标记 `PARTIAL`。
- 公司榜500项新增相同逐条契约：上市公司区分Yahoo本轮行情与历史回退，50家未上市公司标为不定期公开融资估值；KRW换汇使用静态兜底时整条记录降级为回退状态。
- 现有450家上市公司旧快照无法逐只证明本轮成功或回退，迁移后统一标记“待确认”，金融终端暂停使用它们生成“今日领涨/领跌”；下一次自动任务成功后会写入精确状态。
- 全球资产榜250项接入同一逐条契约，并透传公司榜状态：当前旧快照中16项可确认是静态估值，234项因无法证明本轮Yahoo、CoinGecko或历史回退路径而标记“待确认”。
- 房地产、政府债券、黄金等已有来源名称被结构化；原报告日期未被旧脚本保存的项目不再以每日文件时间冒充估值日期。资产排行每日任务会在提交前校验逐条来源、频率、时间和文件级汇总。
- 金融终端的美国10年期国债收益率卡片现复用宏观雷达中的FRED `DGS10` 日频数据，不建立第二套取数管道。
- 收益率以百分比显示，相对上一观测值的变化以基点（bp）显示；同时展示FRED来源、数据日期和文件更新时间。
- 超过3个美国工作日未更新时保留最后观测值并标记为过期；加载失败、字段缺失或格式无效时隐藏数值并显示错误状态。
- 金融终端的美元卡片使用美联储广义美元指数 `DTWEXBGS`，不再把该口径显示为ICE DXY。
- `DTWEXBGS`现复用宏观雷达每日运行的FRED官方API流程，通过 `referenceSeries.DTWEXBGS` 自动更新当前值、前值、涨跌幅、数据日期和成功更新时间。
- FRED更新失败时保留上一份有效美元指数数据，单独记录失败尝试时间并标记为过期；没有历史有效值时隐藏数值并标记错误。
- 金融终端的原油卡片改为EIA“Cushing, OK WTI Spot Price FOB”日频现货序列 `RWTC`，不再使用演示值，也不以 `CL=F` 近月期货冒充现货。
- `RWTC`通过宏观雷达任务的EIA API v2流程读取最近两个有效观测值，按前值计算涨跌幅；超过4个美国工作日未发布新观测值时标记为过期。
- EIA更新失败时保留上一份有效WTI现货数据与成功更新时间，单独记录失败尝试；没有历史有效值时隐藏数值并标记错误。

### 修改

- 2026-08-21，稳定V1证据快照支持“最新完整开发分支”迁移：四管线已验证UTC日与新分支成功日取去重并集，同一UTC日重跑保持`5/7`，只有新的独立UTC日才能推进到`6/7`；当前运行结论仍来自新分支，失败不会被历史成功证据掩盖。仓库契约同时禁止低于已发布`5/7`，不改生产、不部署。
- 2026-08-21，金融终端质量工作流在Chrome三档截图前检查中文字体，仅在Runner缺失时安装Noto CJK；字体只服务CI验收图，不加入生产资源、不改变页面外部依赖，避免360/768/1280真实截图因测试机缺字显示方框。未合并、未部署。
- 2026-08-21，金融终端360px遥测区将单列轨道由`1fr`收紧为`minmax(0, 1fr)`，并为来源/更新时间子项设置`min-width: 0`；长来源串继续保留在DOM与标题语义中，但不再把文档从360px撑宽到852px。未合并、未部署。
- 2026-08-21，金融终端科幻视觉层修复360px回归发现的移动端边界：恢复分区导航44×44px触控目标，并让终端主层、全息轨道、风险地图和管线HUD的网格子项允许安全收缩；Chrome失败仍保留当档截图，并输出视口、文档宽度和前20个越界元素，避免用裁切掩盖横向溢出。未合并、未部署。
- 2026-08-21，金融终端回归契约新增科幻视觉数据校验：离线复算七区域日回报压力代理、代理标的透传、缺失隔离、四管线最小连续周期、`5/7→7/7`动态推进与过期证据保留；三档Chrome探针同步检查8项行情带、4个市场时钟、3个风险HUD、7行区域明细和动态稳定V1环。视觉模块纳入16KB、样式纳入28KB、常规JavaScript继续受230KB总预算限制。未合并、未部署。
- 2026-08-21，金融终端将宏观雷达、跨资产、公司榜和资产榜共用的“稳定V1运行证据”视图拆为第四个原生按需模块；首屏和只打开其他分区时保持`idle`，滚动接近或点击该分区后才导入并渲染四张卡。生产入口`app.js`由195,262字节降至188,846字节，常规入口加加载器由209,069字节降至202,653字节；9KB模块预算、离线空态、资讯→运行证据5→9→14份资源复用、四模块三档Chrome和资格工作流触发契约同步守卫。未改行情、健康或readiness JSON，未合并、未部署。
- 2026-08-21，金融终端将市场状态、市场研究与事件资讯三组屏下视图分别拆为原生按需模块；首屏和未打开分区不请求对应代码，模块失败继续只降级自身分区。生产入口`app.js`由215,878字节降至195,262字节，常规入口加加载器合计209,069字节；离线契约验证异步渲染屏障与三模块空态，Chrome契约验证首屏零模块请求、单分区隔离和三档完整加载。未改行情或健康JSON，未合并、未部署。
- 2026-08-21，金融终端先完成关键市场卡片渲染并跨越双动画帧绘制边界，再启动13份延迟来源的分区调度；第三方组件宿主监控保持并行，首屏仍只读取1份配置与5份关键来源，不新增依赖、数据源或固定毫秒性能结论。未合并、未部署。
- 2026-08-14，金融终端完成首轮原生模块与分区加载优化：生产入口`app.js`从229,081字节降至215,878字节，并以220KB单文件、230KB常规加载总量作为机器性能预算；请求缓存和加载调度拆至独立ES模块，首屏从一次并发18份资源改为先读取5份核心资源，另外13份按视口或分区导航延迟加载且跨分区不重复请求。12.9KB浏览器回归探针只在`regression=1`时加载，真实回归仍强制渲染全页。新增成功、HTTP失败、请求复用、导航/视口触发与5→18资源阶段契约；未合并、未部署。
- 2026-08-14，金融终端完成首轮可读性与长页热修复：密集辅助信息计算字号统一不低于11px；顶部由笼统`STALE DATA`改为动态“正常／降级／过期／不可用／提供方代理”数量；新增7项粘性分区导航；完整数据方法说明改为摘要加原生可展开详情；页脚版本名统一为`Public Beta`。三档响应式、键盘焦点与触控目标契约同步覆盖。未合并、未部署。
- 2026-08-13，项目所有者将四项待授权行情正式锁定为精确原标的：`SPX`、`NDX`、`DJIA`与`LBMA Gold Price PM (USD/oz)`；使用范围限定为个人爱好者、无广告/订阅/其他收入、日频或延迟公开网页展示，SPY/QQQ/DIA/GLD均明确为未选择。机器门禁新增询价准备、提交编号、报价与授权状态交叉校验；当前4项继续`blocked / keep-demo`，未合并、未部署。
- 2026-08-12，稳定V1资格工作流新增资产取数、逐条质量、来源健康、资产工作流和金融终端适配契约触发路径；核心数据链或适配测试变化会自动执行四管道真实刷新与最终readiness，不再只在编排脚本变化时运行。未合并、未部署。
- 2026-08-12，聚合来源健康与稳定V1门禁把动态行情、已登记市值代理和慢频估值分层：公司榜50项融资估值、资产榜15项公开估值单独显示慢频覆盖，不再因合法`estimate/irregular`记录误报行情失败；动态回退、未知、不可用和未登记`partial`路径仍保持降级。未部署。
- 三张官方行情卡片新增`RECENT OBSERVATIONS`区域，显示最近观测点数、起止日期和区间变化；DGS10使用bp，DTWEXBGS与RWTC使用百分比，历史不足时明确提示等待官方刷新补足。
- 官方观测趋势适配器交叉校验最多8项递增日期、正数值及窗口末项与当前记录的一致性；三源错误互相隔离，不使用演示走势填充官方卡片。
- 金融终端回归验证改为按当前`dataQuality`动态校验逐条计数、来源标签和覆盖率，同时覆盖“接下来事件”与“最近事件”的不同排序；日更数据变化不再因旧快照硬编码造成误报。
- 全球资产方法说明不再写死旧快照的16/234计数，改由当前`data.json`动态汇总行情、回退、估值和待确认覆盖。
- DGS10、DTWEXBGS与RWTC三张官方行情卡片新增逐源`UPDATE HEALTH`，分别显示本轮刷新或回退、连续失败、最近尝试和最后成功；行情观测过期与自动更新链健康保持独立，不再只能从页面底部的聚合状态判断单项来源。
- 官方逐源健康适配会交叉校验来源、序列ID、观测日和发布成功时间；单项健康错配只把对应健康栏降为`UNKNOWN`，不隐藏仍可验证的行情，也不拖累另外两项。健康证据超过72小时显示`STALE`，迁移历史继续标为待建立。
- 金融终端在CNN、OFR、经济日历和财经新闻现有卡片中新增`UPDATE HEALTH`，分别显示可展示覆盖、本轮刷新、连续失败和最近尝试；更新链失败或超时不会被卡片描述为正常运行，页面卡片数量与布局不变。
- 四条辅助任务接入独立并发锁、生成前分支同步、精确`data.json`/`health.json`路径守卫、无变化退出和安全推送重试；失败健康证据提交后任务再以失败结论结束，诊断只保留14天Artifact。
- 金融终端新增四管道运行状态适配与渲染：同时交叉校验`macro-radar`、`asset-tracker`、`companies`和`asset-ranking`的数据/健康快照，分开展示可用、本轮新鲜、已验证覆盖、最近尝试与成功、连续失败及旧快照保留；单源文件失败不会拖累其他管道。
- 响应式回归扩展为8/3/3/2/4张卡片，四管道状态在360、768、1280像素分别使用1、2、4列；Beta门禁与反馈入口纳入键盘、外链安全和手机44像素触控检查。
- `macro-radar`日更任务接入独立并发锁、生成前分支同步、精确输出路径守卫、无变化退出和安全推送重试；只允许提交`data.json`、`health.json`与`history.json`，逐次诊断仅保留14天Artifact。
- Beta门禁新增宏观逐源健康检查，区分“最后观测仍可展示”和“最近更新任务失败”；三源全失败、健康错配或报告超过72小时直接`BLOCKED`，部分回退与迁移历史未知为`WARN`。

- 金融终端只读质量CI新增上线门禁契约测试；门禁脚本、验证器和工作流变化均会触发开发分支质量检查，生产页面、行情JSON和既有数据计算不变。
- `asset-tracker`日更任务新增单管道并发锁、生成前分支同步和精确输出路径守卫；同一任务不会重叠运行，越权修改会在提交前失败，无文件变化时跳过提交与推送。
- `companies`日更任务接入同一治理链；原先对整个应用目录的宽范围暂存已收紧为`data.json`、`health.json`及`logos/`根目录PNG，新Logo仍可自动加入，页面与非图片文件不会被数据任务带入提交。
- `asset-ranking`日更任务接入同一治理链，并在生成前同步公司榜最新成功提交；资产总榜只拥有自身`data.json`与`health.json`，不会反向提交公司榜上游文件。

- 跨资产五周期选择器改为标准ARIA标签页，支持左右/上下方向键循环、Home/End跳转及自动激活，并保持鼠标和触屏点击方式不变。
- 金融终端将低对比辅助文字提升至WCAG AA对比度，手机端主要控件提供至少44像素触控高度，并补齐长文本换行、减少动画、高对比与系统强制颜色规则。

- 全球市场总览采用逐资产状态：`DGS10`与`DTWEXBGS`读取FRED数据，`RWTC`读取EIA现货数据，其余5项继续逐卡标注为`DEMO`。
- 页面首屏、数据说明、SEO描述和无障碍文本同步改为“3项官方数据 + 5项演示数据”的准确口径。
- 金融终端校验脚本覆盖DGS10、DTWEXBGS与RWTC的正常、自动更新失败回退、过期、缺失、无效、错误来源和数据文件请求失败状态。

### 安全

- 宏观时光机的FRED历史请求改为参数对象传递密钥，异常日志只输出错误类型和HTTP状态，不再把密钥拼入请求URL或异常文本。

- Beta门禁工作流权限限制为`actions: read`与`contents: read`，不读取FRED/EIA等行情Secrets；GitHub临时令牌只经请求头使用，不进入参数、报告或日志，工作流不提交数据、不推送代码且不触发部署。
- FRED请求密钥改为通过请求参数对象传递；异常日志只记录错误类型和HTTP状态，不输出可能包含密钥的完整请求URL。
- EIA API密钥只从GitHub Actions的 `EIA_API_KEY` Secret注入并通过请求参数对象传递；代码、前端、数据文件和错误日志均不保存或输出密钥。

### 文档

- 2026-08-13，新增精确原标的授权询价包，按S&P DJI（SPX/DJIA）、Nasdaq（NDX）与ICE IBA（LBMA Gold Price PM）分别登记官方入口、联系地址、非商业延迟展示范围、英文询价文本、提交审计字段和授权后工程验收；材料明确为“已准备、未提交”，不在公开仓库保存姓名、邮箱、电话、合同或付款资料。未合并、未部署。
- 更新宏观官方序列规范与路线图，记录最近观测窗口、单位复算、失败保留、旧快照迁移和页面提示；本批仅提交开发分支，未合并、未部署。
- 更新宏观逐源健康规范与路线图，说明三张官方行情卡片的独立更新链展示、72小时时效和单源故障隔离；未修改任何行情或健康快照，未部署。
- 新增`docs/SUPPORTING_SOURCE_HEALTH.md`，说明四个辅助来源的组件、12/36/72小时任务阈值、逐源回退、路径所有权、14天诊断和不扩大Beta门禁的边界。
- 更新路线图，要求四个辅助来源至少完成一次远端真实运行以消除迁移`UNKNOWN`，同时继续等待四条核心管道连续3个日更周期。
- 新增`docs/FINANCE_TERMINAL_OPERATIONS_RUNBOOK.md`，统一四条生产管道的日常验收、远端运行顺序、状态分诊、逐管道恢复、14天证据、可审阅回退和3/7周期关闭标准。
- 更新路线图与上线门禁规范，明确页面健康快照不包含远端Actions历史，不能替代Beta连续周期证据。
- 新增`docs/MACRO_SOURCE_HEALTH.md`，说明三项官方序列的独立状态、3/3/4工作日阈值、恢复顺序、路径所有权与门禁语义。

- 新增`docs/FINANCE_TERMINAL_RELEASE_GATE.md`，定义四条生产数据管道、3/7个日更周期、72小时健康时效、演示/许可边界及Beta与稳定V1的不同放行标准。
- 新增`docs/AGGREGATE_SOURCE_HEALTH.md`，说明三条聚合管道的来源、频率、条款核查状态、发布门槛、恢复顺序和健康字段语义。
- 新增 `docs/MARKET_DATA_SOURCES.md`，为全球市场总览的8项资产明确目标标的、候选真实来源、更新频率、变化口径、过期阈值、许可门槛和故障回退流程。
- 明确三大美国股票指数、ICE DXY和LBMA黄金不能因“技术上能取到”就直接公开展示；许可未确认前继续保留演示数据。
- 明确美国10年期国债收益率使用bp显示变化，且现货、期货、指数和ETF不得静默互相替代。

### 新增

- 新增辅助来源健康契约、跨文件验证器和离线生成器测试，覆盖全成功、部分回退、整源失败、连续失败、时间错配、覆盖率篡改及旧快照不被重写。
- 金融终端新增“Beta数据运行状态”区域，四张卡分别展示宏观官方序列、跨资产强弱、全球公司榜和全球资产榜的最近健康快照；超过72小时统一显示`STALE`，契约或快照错配显示`UNKNOWN`。
- 新增结构化金融终端数据问题Issue表单和页面反馈入口，固定选择四条生产管道、问题类型、页面、发现时间、实际结果与公开核对依据，并禁止提交密钥、令牌、账号或持仓信息。
- 新增金融终端Beta上线门禁：只读核对DGS10、DTWEXBGS、RWTC的来源/单位/涨跌/时效，三条聚合快照与健康契约，以及四条GitHub Actions在目标分支上的远端日更证据；同时输出机器可读JSON与人工可读Markdown。
- 新增Beta与稳定V1双目标结论：Beta在无`BLOCKED`时可带明确演示数据`WARN`上线，稳定V1要求零演示数据、全部本地检查`PASS`及四条工作流连续成功7个周期。
- 新增只读`Finance Terminal Beta Gate`工作流，每日及手动生成上线准备报告并保留14天Artifact；同一调度周期的重跑按最终结果去重，不以重复触发虚增成功周期。
- 新增聚合数据工作流治理脚本与契约测试，统一检查路径所有权、越权阻断、空差异退出、分支引用、并发锁和安全推送重试；`asset-tracker`运行诊断以14天Artifact保留，不新增诊断历史文件到Git。
- 三条聚合管道的来源健康与路径诊断统一保留为14天GitHub Actions Artifact；仓库继续只保存页面所需的最新数据和健康快照，未新增逐次诊断历史。

- 金融终端三张“市场强弱与领袖”卡片新增来源健康栏，显示管道状态、本轮行情覆盖、最近尝试、连续失败和最后成功时间；健康报告超过日频管道72小时时明确标记`STALE`，健康文件缺失或错配只降级健康栏，不隐藏仍可验证的行情快照。
- 金融终端只读质量工作流新增三源健康汇总JSON并保留14天，诊断产物不进入网站、不读取Secrets且不触发部署。
- 金融终端新增“跳到主要内容”入口与集中式读屏状态播报；四组异步卡片使用列表语义，加载完成后一次性说明异常数量。
- 新增无第三方前端依赖的金融终端Chrome回归脚本与只读GitHub Actions：在360、768、1280像素检查真实数据加载、卡片数量、响应式列数、横向溢出、Tab顺序、周期方向键、触控目标、外链安全和截图。

- 新增 `/apps/finance-terminal/` 全球市场总览MVP，以明确标注的演示数据展示标普500、纳斯达克100、道琼斯指数、美国10年期国债收益率、美元指数、黄金、原油和比特币。
- 新增金融终端首页入口，并保留宏观雷达和全部现有栏目入口。
- 新增无第三方依赖的金融终端数据与页面校验脚本。
- 金融终端新增“市场状态”模块，首项复用宏观雷达已有的0–100制度信号分数、状态说明、来源、数据日期、更新时间与失败状态，不另造综合风险算法。
- “市场状态”模块新增CNN恐慌与贪婪指数，展示0–100读数、中文评级、相对上一收盘变化、数据日期、更新时间与独立过期/错误状态。
- “市场状态”模块新增OFR金融压力指数，展示当前读数、较前日变化及相对历史平均压力的解释；缺少变化值、过期和加载失败分别显示`PARTIAL`、`STALE`和`ERROR`。
- 金融终端新增“跨资产强弱”卡片，复用全球资产表现的28项日更数据，支持今日、近一周、近一月、年初至今和近一年领涨/领跌切换；过期、可疑和缺失值不参与排行，单源失败不影响其他模块。
- 金融终端新增“全球资产市值”卡片，复用250项跨品类市值榜并展示前五名与样本合计；页面区分慢变量公开估算和随行情更新项目，不把混合频率数据标成实时。
- 金融终端新增“全球公司领袖”卡片，复用500家公司市值数据，展示上市公司市值前三及当日领涨、领跌；50家未上市公司估值不参与涨跌排序，逐公司回退状态缺失时明确显示`PARTIAL`。
- 金融终端新增“重要经济事件”卡片，复用Forex Factory公开周历，展示接下来最多4项高、中影响事件以及实际、预测和前值；时间按设备时区显示。
- 经济日历独立校验来源、事件数量、影响级别、周范围和更新时间；超过36小时未更新或离开当前周时显示`STALE`，单源失败时不影响行情、风险和排行模块。
- 金融终端新增“最新财经新闻”卡片，只读取现有新闻聚合中的市场板块，按发布时间展示最新5条标题、原媒体和本地时间；每条链接经Google News跳转原媒体。
- 财经新闻独立校验来源、板块、标题、发布时间和安全链接；文件超过12小时未更新或最新文章超过36小时时显示`STALE`，单源失败不影响经济日历及其他模块。

### 状态

- 本批三项官方趋势模块仅在开发分支实现；除新增可追溯观测窗口外，未改动现有价格、涨跌、来源、更新时间或健康状态，未合并`main`、未部署。
- 本批仅复用现有宏观`data.json`与`health.json`；DGS10、DTWEXBGS和RWTC卡片当前均如实显示过期健康证据及迁移历史待建立，未接入新API、未修改数值、未部署。
- 本批四个辅助来源均为迁移`UNKNOWN`：现有内容可展示，但尚无本分支远端真实运行证据；未修改任何既有行情、风险、日历或新闻数值，未扩大公开Beta门禁，未部署。
- 本批仅在开发分支实现并验证，未合并`main`、未部署；当前页面四条管道均因健康报告超过72小时显示`STALE`，Beta门禁仍应为`BLOCKED`。
- 当前宏观逐源健康为迁移`unknown`且已超过72小时，三条聚合健康报告也已过期；在远端完成真实更新并建立连续3个成功日更周期前，Beta门禁继续为`BLOCKED`。

- 当前本地门禁结论为`BLOCKED`：三条聚合健康报告已超过72小时，三项官方行情观测过期，且开发分支尚未建立四条工作流连续3个远端日更周期；5项演示资产单独记录为Beta `WARN`而非伪装成真实行情。
- 当前页面不在浏览器中直连外部API；DGS10、DTWEXBGS与RWTC读取仓库内宏观雷达已生成的数据文件，其余5项仍为合成演示数据。
- 已扩展宏观雷达取数脚本与数据文件，但不改变宏观雷达页面现有模块；现有GitHub Actions继续负责每日行情更新，无新增行情取数工作流或依赖。本批新增的门禁工作流只读检查运行证据。
- 经济日历卡片只读取现有 `apps/econ-calendar/data.json`，未修改其取数脚本、数据文件或工作流。
- 财经新闻卡片只读取现有 `apps/whats-latest/data.json` 的 `markets` 板块；同文件中的Yahoo行情快照不参与终端行情，未修改上游取数、数据或工作流。
- 本地未配置 `EIA_API_KEY`，因此提交中的RWTC初始保留值来自EIA官方历史页并显示为 `STALE`；自动刷新需在合并后由已有工作流读取仓库Secret。
- 未部署生产环境。

## [2026-08-03]

### 文档

- 新增 `docs/PROJECT_BRIEF.md`，明确Ooglex AI金融终端的定位、用户、功能范围和数据可信标准。
- 新增 `docs/ROADMAP.md`，将项目拆分为MVP、数据质量、Cloudflare、AI研究、自选股与运营阶段。
- 新增根目录 `AGENTS.md`，固化数据真实性、密钥安全、移动端、测试和生产部署规则。
- 新增本更新日志，作为以后每日开发记录的统一入口。

### 状态

- 未开发具体业务功能。
- 未修改现有页面、数据脚本和GitHub Actions。
- 未部署生产环境。
