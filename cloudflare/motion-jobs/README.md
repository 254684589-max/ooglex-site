# Ooglex Motion Studio V3：独立私有视频与任务服务（候选，未部署）

本模块只存储经批准测试者的获授权视频和任务记录，不连接 GPU、不生成动作资产、不扣费、不改变旧采集端或公开中国功夫库。生产客户端默认 `enabled:false`，Worker 模板也默认关闭且不声明任何 route。GitHub CI 只有只读测试，不创建云端资源、不应用迁移、不发布 Worker。

## 数据流及状态

1. 复用 V2 已验证的 Supabase 会话。客户端将 access token 发送到预先配置的专用 HTTPS API，Worker 调用现有项目的 `/auth/v1/user` 验证身份，之后核对服务端 UUID 白名单。CORS 仅是浏览器限制，真正隔离依赖认证与每条 SQL 的 owner 条件。不接受客户端传入 owner。
2. 仅单文件 MP4/MOV/WebM（20 MiB），名称、拟选模式、预估起始/时长（总区间不超过 600 秒）与上传权利确认必须有效。基础容器魔数检查不是视频解码，不能证明视频实际时长、编码或可用于模型处理。真实媒体探测、视频归一化和任务调度属于后续阶段。
3. `POST /v1/jobs` 以原始视频为 body，`X-Motion-Metadata` 为 URL 编码 JSON：requestId (UUID)、name、mode、startSeconds、durationSeconds、sizeBytes、consent (private-upload-v1)。D1 原子保留账号额度；相同请求 ID 不重复写 R2。Worker 读入的字节数须符合申报值，计算 SHA-256 并使用 R2 put 校验，确认返回大小后才标记 stored。原视频使用独立私有桶、服务端随机对象键，响应不返回内部键、哈希、owner_id 或公开链接。
4. `GET /v1/jobs` 每次查询本人记录；状态 uploading → stored（已私有保存，未计算）/ failed；DELETE 将 stored/failed → deleting → deleted（先删 R2，再删除索引中的名称、大小及哈希，保留防重和额度最小墓碑）。正在上传时不得并发删除；删除失败可由本人重试。V3 没有 running/completed 动捕状态、支付或 GPU 队列。
5. 活跃记录最多 5 个 / 人（包括上传中、失败、待删除），滚动 24 小时最多 10 个创建请求；每账号每分钟最多 30 个授权 API 请求。未获得白名单不写任务 DB 或 R2。超时重试使用同一请求 ID；上传中断、换账号或重新加载时刷新历史核对结果。不会承诺进度百分比或跨资源原子事务。

## 独立试点上线门禁（必须经所有者另行批准）

- 明确测试账号数量、具体地域及隐私保留期限（建议 7 天内清理试点原视频），限定测试素材。先核对 Cloudflare 账户套餐、消费告警和支出风险；Cloudflare 不同套餐的限制/计费可能变化。当前项目不执行任何计费或云端配置。
- 新建专用 D1 和专用私有 R2；不得复用公开动作库的桶、D1 或 motion-api.ooglex.com，不开启 public access / r2.dev / S3 公共链接。复制 `wrangler.example.toml` 为本地忽略文件，填入已核实的独立资源和既有 Supabase 项目公开配置。禁止提交真实资源 ID、密钥或账号 UUID。
- 经所有者批准后，只对新 D1 应用 `0001_private_jobs.sql`，再部署默认关闭的独立 Worker；专用域名/route、CORS、白名单 Worker Secret `MOTION_PILOT_ALLOWLIST`（逗号分隔真实测试账户 UUID）应单独审批。 禁止更改现有 DNS、生产数据库、公开动作资产权限。启用上传前在边缘配置总请求/认证滥用限制，核对预算和清理职责；应用限流不能替代边缘防护。
- 先使用获授权的合成小文件验证真实 D1、真实私有 R2 (SHA-256、大小)、匿名/跨用户拒绝、删除及任务状态；确认对象绝不公开。仅在以上条件通过后，将 Worker `MOTION_JOBS_ENABLED` 设为 true，并通过另一个明确审批的前端 PR 更改 `jobs-config.js` 的固定 HTTPS API URL 和开关。不得把测试夹具合成账户或示例域名带入生产。
- 回退先关闭前端和 Worker 开关，再还原前端版本。关闭上传不等于删除测试数据，须由所有者批准私有数据保留/清理；不得删除旧动作库。遇到断电/请求中断的 uploading、D1/R2 写入不一致或删除异常，暂停新增，管理员在隔离的测试桶与 D1 核对该随机键和状态；确认没有活跃上传后删除孤儿对象并标记失败，保留重试记录。当前没有自动清扫策略，不可无人值守生产开放。
- 真实用户上传前，明确隐私政策、用户上传权利、存储保留和撤回流程。此版本不提供云端训练、公开发布、商业使用许可或服务购买。

成本控制：正常活跃记录最多约 100 MiB/测试账户，配额和白名单限制 R2 写入，不等于绝对账单上限。尚未清扫的异常对象、请求/存储等也可能产生成本，需测试预算与边缘防护。无需 GPU。

测试：`node --test cloudflare/motion-jobs/test.mjs` 用实际 SQLite DDL/SQL、合成 Supabase 身份和 R2 内存夹具验证隔离、额度、幂等、异常及删除。浏览器专项测试将实际 Worker 通过临时本地主机适配器连接相同类型的夹具。正式 Cloudflare 绑定、网络和 R2 校验仍需隔离试点验收。

参考：Cloudflare [D1 Workers Binding API](https://developers.cloudflare.com/d1/worker-api/) 与 [R2 Workers API](https://developers.cloudflare.com/r2/api/workers/workers-api-reference/)。

## V3.1 候选：真实账号的临时试点

新增最多两账户白名单、最长 30 分钟时间窗及匿名身份拒绝。时间窗缺失或过期时服务端关闭新请求授权。真实账户和 Cloudflare API 验收运行手册见 [V3.1](./v31/README.md)；既有生产前端保持关闭，不自动部署或启用。
