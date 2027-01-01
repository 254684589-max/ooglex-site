# V3.1 真实账户与端到端验收（候选，未部署）

范围：沿用 V3 独立试点 Worker、R2、D1 以及现有 Supabase 项目，不改采集引擎、网站前端、公开资产或收费机制。只使用已明确批准的两个专用测试账户（A/B）和合成 1606 字节黑屏 MP4；不使用用户真实媒体。无新增生产路由。真实服务验收尚未执行。

## 操作门禁

- 所有者确认测试账号、账号创建或使用权限，以及试点地域、测试原视频立即删除（最迟 7 天）及测试墓碑保留期限。独立 Worker 部署、凭证输入、启用白名单及测试后撤销均须显式批准。不得使用真实注册用户、service_role、公开链接或生产账户密码。
- V3.1 Worker 安全默认值：关闭，缺失或无效时间边界关闭，最多 2 个 UUID 且不得重复/混入无效值，匿名身份拒绝。时间窗最多 30 分钟，使用 Unix 毫秒时间（UTC）；鉴权前及外部认证返回后重复检查。过期阻止新的授权操作，不会中止已经在执行的上传或删除。保留既有每人 20 MiB/文件、5 个活跃记录、10 次创建/日、30 次请求/分钟限制。
- 部署新 Worker 时先保持 false、时间窗空、无白名单，无 public route、workers.dev、preview URL；仅部署独立 Worker，不修改主站 DNS、前端配置或共享资源。
- 只在经批准的短窗口将启用值设为 true，设置真实起止时间、Secret 白名单（先 A、再 A/B），不得把 ID/凭证/配置快照写入 Git、日志、截图或构建产物。重启窗口必须再次得到批准。试点结束主动关闭、清除白名单，即使中断也会自动停止新授权。
- 仅使用本机 Wrangler 远程 service binding 验证无公网路由的独立 Worker。复制 `wrangler.e2e.example.toml` 为本目录忽略文件 `wrangler.toml`，使用已授权 Cloudflare 环境在本目录运行 `wrangler dev --config wrangler.toml --ip 127.0.0.1 --port 8787`。不要运行 wrangler deploy 或任何公网上传、预览、隧道。远程绑定到已部署私有 Worker 的实际可用性需验证；若不可用，停止并另行审批专用受控访问方式，不得临时开启公共路由。
- 在隔离终端以安全输入获得 A/B 实际用户登录会话 access token，临时注入 `MOTION_TEST_TOKEN_A`、`MOTION_TEST_TOKEN_B`、既有项目的公开 `SUPABASE_PUBLISHABLE_KEY`，另为隔离测试注入已授权 `CLOUDFLARE_ACCOUNT_ID`、`CLOUDFLARE_API_TOKEN`（只读 R2 校验所需）。不在命令行、聊天或日志粘贴长效密钥/密码。测试后清除终端环境并撤销会话；已有测试账号不可擅自删除。
- 先阶段 `node e2e.mjs closed` 证明关闭；仅 A 白名单：`node e2e.mjs deny`；A/B 白名单：`node e2e.mjs isolated`，验证真正 Supabase getUser、两账户不同、未登录拒绝、B 白名单拒绝、真实 D1 任务、实际 R2 回读及 SHA-256、B 看不到或删不掉 A、幂等、防越权、私有桶无公网域名、A 删除及 R2 404。最后关闭、撤销白名单，重新运行 closed，核对试点 D1/R2 并记录实际证据。账号、API、云端浏览器测试均未使用假数据充当真实结果。
- 若上传响应丢失，程序仅尝试查找本次随机名称和已知大小的记录并清理；若时间窗已关、状态仍 uploading、查询结果不确定或删除失败，停止试点，管理员仅核对本次隔离任务与对应 R2 对象，确认无活跃上传后清理，禁止清空整个桶/表。保留既有 D1 最小删除墓碑/限流记录；清理需按批准的保留期限和精确测试记录实施。
- 真实官网个人工作台浏览器端到端属于后续受控验收：需要独立 HTTPS 接入审批，以及单独的前端开关；本候选只验证真实账号至 Worker/D1/R2 的 API 链路，不能声称生产浏览器闭环或实际动作捕捉已经验收。

本地自动化：`node --test cloudflare/motion-jobs/test.mjs`（真实 SQLite、模拟 Supabase 与内存 R2，仅本地）；`node --check cloudflare/motion-jobs/v31/e2e.mjs`。测试脚本若缺实际凭证应立即停止。

参考：[Cloudflare Remote Bindings](https://developers.cloudflare.com/workers/development-testing/#remote-bindings)、[Service Bindings](https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/)、[Supabase getUser](https://supabase.com/docs/reference/javascript/auth-getuser)。
