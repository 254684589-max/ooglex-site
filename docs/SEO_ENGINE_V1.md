# Ooglex SEO Engine V1 · 富豪榜试点（待发布）

## 范围与权限
- 现有生产构建先执行 `build_billionaires_pro.py` 生成免费 Top 10 与独立私有完整数据，
  再通过 `apply_billionaires_cutover.py` 替换公开数据。本试点在替换完成且验证后调用生成器。
- 生成器只读取 `.site/apps/billionaires/data.json`，拒绝无预览标记、非 Top 10、演示或异常来源数据。
  不接触完整榜单、不增加公开人物、不修改授权接口、不写数据库。
- 当前首批最多 10 人 × 2 语言 = 20 页；实际数量以当期公开预览和合格记录为准。
  排名变动后不继续公开已退出预览的人物；不将其重定向到受保护数据。
- 不额外下载图片、不新增外部接口或广告脚本；英文页已知国家/行业使用固定映射，
  无映射保留来源值。不得将估算净值或日频快照宣称为实时或可支配现金。

## 每次公开构建生成
- 中文：`/apps/billionaires/profiles/elon-musk/`
- 英文：`/apps/billionaires/profiles/elon-musk/en/`
- 各页生成独立 HTML、title、description、canonical、中英 hreflang、WebPage/Person JSON-LD 和分享元数据。
  公开快照字段、可复算全榜财富占比（仅使用既有公开汇总）及相近公开名次对比；
  不假造历史、主要持股或个人履历。来源、UTC 更新时间、快照日期和日频口径明确。
- 公开榜单原入口追加静态可抓取链接；仅向发布产物的 sitemap.xml 追加本期有效页面；
  不改仓库内原 sitemap，可重复生成，避免残留退出预览的旧页面。
- 超过 72 小时或状态异常的快照：可查看带警示页面，noindex 且不列入 Sitemap。
  生成内容仅在 .site，避免每日生成物进入 Git 历史。

## 验证与发布
- `python -m unittest discover -s tests -p 'test_billionaires_public_seo.py' -v`
- `python -m py_compile scripts/pro/billionaires_public_seo.py scripts/pro/apply_billionaires_cutover.py`
- 现有发布流程运行测试、免费切分与公开构建检查。发布流水线新增严格的真实 Chrome 三档验收：
  `node scripts/smoke_billionaires_seo.mjs .site`，逐个检查生成页面（全部语言、360/768/1280）、
  实际视口/横向溢出、键盘语言切换、canonical/hreflang/JSON-LD、Sitemap 和公开身份集合。
  本地 Chromium 缺少执行文件，须以远端 CI 的真实浏览器结果为准；不得跳过即视为通过。
  上线后再核对公开抓取和访问权限。
- 本试点沿用已有公开 Forbes 快照，并未新增数据授权；在扩大分发或商业使用范围前
  应核实原数据源授权。未新增图片、文章、数据抓取或第三方追踪。
- 未部署。回退：撤销本功能提交并重新走原发布流程；不能直接放开完整数据。

## 下一步（未完成）
上线后在 Search Console 提交既有 sitemap，监测已发现/已收录数量、曝光、点击和页面性能。
仅在得到明确授权且具备真实、独立内容时扩大公开范围；公司、AI、动作资产库另立阶段。
