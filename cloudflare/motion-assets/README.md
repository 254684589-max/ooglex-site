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
