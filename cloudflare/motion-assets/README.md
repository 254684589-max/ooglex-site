# Ooglex 中国功夫动作库（一期）

独立 R2 私有存储 + D1 索引 + 独立 Worker 只读服务。现有六个动作库保留原样，仅增加导航入口。使用网站现有 Three.js 版本；原生 CPU 稀疏网格预览不依赖 GPU morph target 纹理层数量。公开列表仅显示明确标记为 published 且至少有一个授权文件的动作。

## 1. 初始化（Cloudflare 账号所有者操作）

登录正确的 Ooglex Cloudflare 账户后，在本目录执行。**先确认新存储桶、数据库和域名没有与既有业务冲突；不要将 R2 public access 或 r2.dev 打开。不要将任何 API Token 写进 Git。**
需要 Node/npm、Python 3.11+。

```sh
npx wrangler login
npx wrangler r2 bucket create ooglex-motion-assets
npx wrangler d1 create ooglex-motion-catalog
```

复制 wrangler.example.toml 为 wrangler.toml，将 D1 create 输出的 database_id 填进去。若资源已建好，使用正确的既有资源，不重复创建。再次核对 motion-api.ooglex.com 未被其他业务占用，然后运行：

```sh
npx wrangler d1 migrations apply DB --remote
npx wrangler deploy
curl -f https://motion-api.ooglex.com/health
curl -f https://motion-api.ooglex.com/v1/collections/chinese-kung-fu
```

初始化命令可能受账号权限、套餐、域名配置限制，先核对账户费用设置。不要对现有 bucket 或 database 做删除或迁移。此独立 Worker 不提供任何匿名写入路由。未发布对象无法直接通过公共 Worker 或私有 R2 地址访问。

## 2. 私有入库

先本地检查，不调用云端：

```sh
python3 ingest.py --name "中国功夫 001" --file white_mesh=/绝对路径/white_mesh.glb
```

检查通过后，再加 --apply：

```sh
python3 ingest.py --name "中国功夫 001" --file white_mesh=/绝对路径/white_mesh.glb --apply
```

根据实际存在的文件添加 --file skeleton=/path/character.glb --file bvh=/path/motion.bvh --file npz=/path/motion.npz --file report=/path/motion_report.json --file thumbnail=/path/thumbnail.webp。不要凭空填不存在的格式。所有文件使用内容哈希命名；上传后远端读回校验 SHA256，通过才写 D1。默认不会覆盖数据库已有记录，也不自动发布；失败后可用相同参数重试。大于 300 MB 的对象本工具不自动上传，后续可走 R2 S3 multipart。避免在公开 GitHub 仓库提交源视频、原始模型、私有元数据或密钥。

## 3. 独立公开审核

确认视频动作、表演者许可及模型/网格的再分发授权后，才将动作发布。每种文件单独确认权限；原始数据和质量报告默认保持私有。D1 控制台中先核对 private 记录及 SHA256，再执行类似 SQL（将 ID、许可、依据替换为实际值）：

```sql
UPDATE motions SET license='具体许可',publication_note='授权依据' WHERE id='实际动作ID' AND status='private';
UPDATE motion_files SET public_allowed=1 WHERE motion_id='实际动作ID' AND kind='white_mesh';
UPDATE motions SET status='published' WHERE id='实际动作ID' AND status='private';
```

不自动标记 CC0。若需要撤下，设置 motions.status='private' 即可，不删除 R2 对象。API 以 no-store 响应且每次读取都会检查授权状态。已被第三方下载的副本无法远程撤回。

## 4. 验收

在网站导航打开“中国功夫”，确认空库状态、已发布索引及允许的下载格式。页面可用本地 GLB 查看器测试未发布动作，不会上传。长 Fusion 白模使用真实原始稀疏权重，以 CPU 重建每帧；支持进度、播放、暂停、循环、时间轴。骨骼 GLB 支持 Three.js AnimationMixer；BVH 本期仅下载，不声称可自动重定向。D1 索引每次加载 60 条，当前搜索过滤已加载记录。只允许指定网站 Origin 读取跨域资源；对明确公开的资产，不以 CORS 作为访问控制。

本期没有直接修改 Kaggle 程序。后续从单次采集任务调用 ingest.py 或新增经认证的上传接口；不需要再次运行 GPU 推理。

本地测试：node --test test.mjs；Python SQLite 加载 migration；node --check worker.mjs；实际白模解析器可用上传文件测试。

## 5. 追加 BVH / FBX 独立授权下载

现有公开资产和私有 V2/V3 归档均不改动。新表由迁移
`0002_authorized_exports.sql` 创建；在迁移之前部署新版 Worker 也不会中断旧格式。
只有当动作处于公开状态、源骨骼 GLB 已公开且 SHA256 匹配、对应衍生文件独立授权时，
API 才会列出并提供该 BVH 或 FBX。没有源骨骼的白模动作不自动推导骨骼格式。
旧有已公开 BVH 保留其下载路径；若同时存在，不替换旧版。
R2 桶保持私有，QA 报告、原视频、NPZ、私有清单和授权依据不通过新增接口公布。

先完成真实导出逐帧验收，提供原始骨骼 GLB、验收 JSON 和对应文件（可仅提供一种）。
此工具校验来源、SHA256、大小、骨骼/帧数、报告误差和 BVH 全帧有限值；
它不是 FBX 回读工具，不会取代 Blender 逐帧验收，也不是商业授权证明。

```sh
python3 register_exports.py --motion-id 实际动作ID --source /path/character.glb \
  --report /path/verified.json --bvh /path/motion.bvh --fbx /path/motion.fbx
```

默认离线，无云端写入。云端管理员核对现有 Wrangler 配置及账户、私有 R2 桶后，
先应用新增迁移，再运行相同参数加 `--stage`。工具只追加默认私有的衍生登记，
验证远端原始骨骼和导出对象的读回哈希，拒绝覆盖不同版本记录，不改变原公开许可。
未执行的迁移或上传不应声称完成。未提交授权前，网站仍只显示之前已授权格式。
QA 文件自身私下保管，D1 仅保存其 SHA256。

发布不是部署代码的同义词。获得实际表演动作及模型输出的再分发授权后，
管理员可按**每个格式**单独操作（下面占位符必须全部替换；禁止直接复制执行）：

```sql
UPDATE motion_authorized_exports_v1
SET public_allowed=1, license='实际许可', publication_note='实际授权依据'
WHERE motion_id='实际动作ID' AND kind='fbx' AND sha256='实际FBX SHA256'
  AND source_skeleton_sha256='已验收源骨骼SHA256'
  AND public_allowed=0;
```

BVH 同理，使用实际 BVH 哈希；撤销对应格式只需将该行 public_allowed 设为 0。
主动撤销源骨骼公开资格或撤下动作也会使衍生链接失效；不撤回已被下载的副本。
代码上线后还需以真实对象验证 HEAD、GET、Range、完整下载 SHA256、页面显示以及未授权对象 404。
实际生产迁移、Worker 部署、新格式授权是三项独立操作。

测试（Node.js 24，与现有 Pages CI 一致）：`node --test test.mjs`。
其中 SQLite 测试使用实际 Worker 查询，覆盖迁移前兼容、迁移幂等、授权隔离、
源哈希不一致、源撤销、私有动作、兼容旧 BVH、下载与 Range。

## 6. 技术评分和归档种类公开摘要（候选）

现有 `motion_public_quality_v1` 表、发布/撤销逻辑、独立 BVH/FBX 授权和下载接口不变。
仅在经审批写入的、原有源骨骼 SHA256 绑定的公开摘要中增加两个可选字段：
- `technical_rating_v1`：固定 schema 及11项 PASS/FAIL/REVIEW/NOT_TESTED 状态；
  Worker 重算权重与得分，不接受输入的任意总分。待复核和未检测不参与定分，
  只展示已定分权重和已检测权重，技术一致性不代表真实还原准确率。
- `archive_inventory`：固定 schema、由确切完整归档清单核验的去重文件种类枚举及数量。
  未审批披露的清单必须省略。无历史证据时不生成默认14项。文件种类不等于格式数。

上述字段不包含私有路径、哈希、文件名、原视频或私有报告下载入口。
网页从现有公开 `files` 数组读取实际可下载格式，清单中其它种类只显示存在性。
已有私有资产仍不可从公开 API 获得其摘要。候选报告不得直接替换已发布摘要。
本改动不需要 D1 迁移，也不执行任何云端摘要写入、Worker 部署、新资产发布或下载授权。
真实摘要核对完成并获批准后另行更新对应公开记录；部署/发布仍须各自验收。

运行：`node --test test-public-quality.mjs`（包含真实 SQLite SQL 和 Worker 隔离测试）。
