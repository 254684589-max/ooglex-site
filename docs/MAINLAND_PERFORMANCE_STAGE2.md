# 中国大陆弱网性能 · 阶段二：CDN、DNS、跨境链路与缓存

状态：PR #523 已于 2026-12-31 经所有者批准部署 WINDOW Worker（工作流 52904783477，版本 825f2f18-6fe2-4162-baab-e3be45dd48e6）。R2 同步/清理跳过，本次 push 自动触发的 Pages 任务 52904783447 已取消。独立线上核验发现目录命中时浏览器 TTL 被放大，已在独立分支准备修复，待批准部署与复核。

线上证据（LAX，代理网络，不代表大陆无 VPN）：
- 完整目录前后均为 150 条、268825 B，SHA-256 相同（31d156d2725a3e91fd158beeb8d665d0a5be50d9d7307bd13b5bebc1f9e41905）；轻量目录 128011 B，MISS 后连续 HIT，CORS 来源正确，显式刷新 BYPASS；完整和轻量目录匹配 ETag 均 304。
- 360p 试点 1753907 B，SHA-256 与 sidecar 一致；两次缓存 Range HIT/206 的 1024 B 均与完整对象相应切片完全一致；匹配 ETag 304，If-Range 不匹配 200。
- 发现轻量目录 MISS/BYPASS 返回 max-age=60，但 HIT/304 返回 max-age=14400、s-maxage=60。边缘 TTL 仍为 60 秒，浏览器 TTL 不符合契约。本次补丁在返回命中 200/HEAD/304 前恢复 60 秒，412 仍为 no-store，不改 Cloudflare 控制面。已接收旧响应头的浏览器可能需刷新或等待旧 TTL 到期。模拟该实际重写的新增回归通过，真实线上修复待发布复核。

## 1. 现状与证据（2026-12-31，部署前）

- 公共 DNS 多解析器一致返回根域名 GitHub Pages A 记录（185.199.108–111.153），www 是 GitHub Pages CNAME；而 windows-cdn、motion-api 等为 Cloudflare 地址。Cloudflare DNS 托管不等于根域名/www 经过 Cloudflare HTTP 代理。公共解析未发现显著异常，不能据此证明大陆运营商 DNS 正常。
- 17CE 既有 www 首页探测的 88 个点：68 成功、15 失败、5 缺结果；成功点平均约 1.73 秒。缺结果保留为未知，成功率按全部点计为 77.27%。另一次 CDN 轻量目录采样是不同 URL/内容，不得视为首页改造前后对照。来源：<https://www.17ce.com/http?url=https%3A%2F%2Fwww.ooglex.com%2F&task_id=ef83dc16-4448-4d3d-84fa-2c4078184293#home-detection>。
- 代理环境只读 HTTP 检查：主页与主题 CSS ETag 条件请求为 304；完整 WINDOW 目录和试点 360p 视频在 ETag 匹配时却返回 412。目录轻量版 128,301 B，完整版 845,345 B；360p 试点 1,753,907 B，其 1024 B range 返回正确 206。轻量目录有 60 秒缓存头，但没有 Worker 显式缓存命中证据。该检查通过代理，只用于协议和缓存诊断，不冒充大陆无 VPN 延迟。
- V2–V4 弱网、轻量目录、试点衍生视频及 V6 动作资源按需加载不重复开发。大批量视频重编码仍不做。

## 2. 本次修复与边界

| 对象 | 策略 |
| --- | --- |
| /manifest-lite.json | 60 秒边缘 TTL，真实 JSON 字节 SHA-256 弱 ETag，缓存命中无 R2 目录/sidecar 请求；体积上限 1 MiB |
| 带来源及内容哈希的 360p/480p MP4、JPG poster | 仅公共可缓存、类型匹配且完整对象不超过 4 MiB，边缘 3600 秒。缓存保存完整 200；命中时 Cache API 提供分段 206；完整 bytes=0- 可复用同一响应创建完整缓存，短分段冷请求不额外回源、不缓存 206 |
| /manifest.json | 保持 no-cache、max-age=0、must-revalidate，修复 GET/HEAD 匹配 ETag 为 304；不进入边缘缓存 |
| 原始媒体、统计、所有身份认证/会员接口 | 不新增边缘缓存；账号和金融模块不改动 |

显式 no-cache/no-store/max-age=0、查询参数、Cookie 和 Authorization 请求直接绕过 Worker 共享缓存，不建立其他缓存键。缓存副本不存储请求相关 CORS 头；返回时重新应用原有允许来源，缓存故障回退 R2；可选 sidecar 读取异常仍返回原目录能力但不写缓存。媒体条件请求直接以 R2 元数据校验 If-Match / If-None-Match / 日期 / If-Range；缓存不替代权限判断。X-Ooglex-Cache 表示 Worker 自身 HIT/MISS/BYPASS，而不是 Cf-Cache-Status 或全网命中证明。

Cloudflare Workers Cache API 按数据中心本地存储，不支持 Tiered Cache；命中收益受边缘节点位置及对象访问热度限制。参考：
- <https://developers.cloudflare.com/workers/runtime-apis/cache/>
- <https://developers.cloudflare.com/workers/reference/how-the-cache-works/>

## 3. 发布与验证（需项目所有者批准）

仅 Worker 部署；合并提交必须包含 `[WINDOW-WORKER-ONLY]`，走现有 Deploy Global WINDOW R2 CDN 的 worker-only job，禁止默认同步/清理 R2 job。若无法确保合并触发此标记，先停止；可在 main 的 Worker 代码已合并且确认不会启动默认同步后，人工运行 input worker_only=true。保留合并前 Worker 版本用于回退，不改 DNS、路由、密钥、账单和资产。

现有 worker-only 工作流会验证生产完整目录原始字节不变、轻量目录与原目录的有效身份一致、视频 Range。部署后另外只读核查：

1. 同一节点、同一 URL 无 query 的轻量目录连续 GET：首个可能 MISS，后续期待 HIT；读 ETag 并发 If-None-Match，期待 304、空正文；HEAD 验证长度。
2. 查询参数或 Cache-Control:no-cache 返回 BYPASS 和当前数据；不同允许 Origin 仍各自返回正确的 CORS。
3. 试点 MP4 用完整 GET（或 bytes=0- 且完整 206）热身；同一节点随后短 Range 期待 HIT、206、正确 Content-Range 和字节。冷短 Range 不强制 HIT；对象大于 4 MiB 不强制 HIT。原始视频不缓存。
4. 完整目录、试点视频匹配原 ETag 返回 304；If-Match 不匹配返回 412；If-Range 不匹配返回完整 200。原目录 SHA256、媒体摘要与权限接口 401/403 不回退。未实际验证时不标记线上通过。
5. 同一中国大陆探测服务、同一 URL、同一时段、同一省份和三运营商做至少两轮重复，记录 DNS/TCP/TLS/TTFB/总时间/成功率；真实手机访问和视频首帧另验。不要从美国或台湾环境推断大陆链路。

## 4. 主站跨境路由下一步（待批准的独立试验）

根域名/www 目前不应直接切换到 Cloudflare。先用单独、可随时停用的测试主机名，承载与生产相同的公开静态测试文件，验证 HTTPS、重定向、MIME、压缩、Range 和原始内容一致。禁止将会员、Cookie、授权响应、动态金融数据放入公共测试缓存；保持生产 DNS 记录不变，避免触发保护版 Pages、PRO Worker 和其他生产变更。

在大陆电信/联通/移动多个地区，以相同内容、冷/热缓存、相同采样时段分别测试原路径与候选路径，按三网分别报告成功率、P50/P90 TTFB、总时间和失败分类。若只改善热缓存但跨境连接仍失败，继续核查网络链路，不盲目调整 DNS。仅当候选方案在各网络有稳定收益、证书/权限/回滚和费用风险均确认后另行申请真实 DNS 变更。Cloudflare 普通 CDN 并不保证中国大陆境内节点或线路加速。

## 5. 本地检查

- `node --check workers/global-windows-cdn/worker.js`
- `node --test tests/global-cams-v3.test.mjs tests/media-weak-network.test.mjs`：28/28 PASS（原有 17 项与新增 11 项；模拟 R2/Cache API，非实际 Cloudflare 节点）
- `node scripts/validate_global_cams.mjs`：PASS；首轮 CI 的旧版静态守卫要求显式 `caches.default`，已在 Worker 中使用等价的安全存在性检查（未修改守卫或测试阈值）。
- `git diff --check`：PASS
- 未安装新依赖；无前端变更，静态站点构建/浏览器全站检查由现有 PR CI 负责。真实 Cloudflare 命中率、跨境链路改善、三网体验留待批准发布后的线上检查。
