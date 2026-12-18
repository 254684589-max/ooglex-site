# 听潮录 · P.3 本地试玩
沿用下方 P.2 的路线与按键。Q 可切换轻量画质。git 版本需用 art/assets.py 下载并校验贴图。源码压缩包已含资源，Godot 4.7.2 可直接导入 godot/project.godot。使用 Poly Haven CC0 的 [石板](https://polyhaven.com/a/stone_tiles_03)、[石墙](https://polyhaven.com/a/rock_wall_02)、[木纹](https://polyhaven.com/a/rough_wood) 的 1K 颜色、OpenGL 法线和粗糙度图。art/assets.py 记录下载地址及 SHA-256。
godot 目录下运行 `godot --resolution 960x540 -s benchmark.gd` 采集定点帧间隔，`godot -s review.gd` 在 /tmp 生成画面。分别保存两版截图后使用 `python art/compare.py 旧目录 新目录 对照.html`。网页试玩用 Web 预设导出，play 入口指向 P.3，保留 P.1 资源以便回退。

# 听潮录 · P.2 本地试玩
从观潮崖下山，面朝闸楼，依次探索左侧驿站、右侧茶铺、水神庙与守桥居。横向移动穿过牌匾下的入口，按 E 查看线索。水神庙后门通向检修廊，右键拖动转向，沿廊可回到桥上。战胜贺沉取钥后，先去桥左西库查看名墙，再靠近正门触发原样片结尾。塔楼上层仅供远观。
重建时在原有角色生成流程后增加 `python art/forge.py pavilion`。运行 `python art/assets.py` 更新字体，在 godot 目录执行 `godot --headless --import`、`godot --headless -s test_story.gd`、`godot -s review.gd`。此处为 P.2 历史说明。章节以 STORY.md 为准，以下是旧版说明。

# 听潮录 · 序章《三更水》
P.1 为第三人称单场景试玩，play/ 已更新为 Godot Web 导出。Godot 入口为 godot/project.godot，续作以它为准。
## 试玩
在支持 WebGL 2 和 DecompressionStream 的近期桌面浏览器打开 Tide-P1.html。等加载后点击画面，从观潮崖沿灯笼下山。WASD 移动，按住鼠标右键环视，E 交互，P 暂停，M 静音，Q 或右上角画质文字切换标准与轻量。轻量模式使用 70% 线性渲染分辨率，减少灯光、雨丝并关闭动态主光阴影。手机横屏左侧滑动，右侧按键出招。走近守闸人后点击继续。相距两步左右才打得中。圆环缩到内圈时按金架 K、红闪 L，化解后按 J 连斩，成功两次后按 I 回潮。落败后点击重试。获胜走近守闸人取钥，再靠近桥北闸门。
## 故事设定（后续暂定）
潮城每次合闸，闸工都要敲三声，确认没有人留在闸下。封死十年的断潮闸今夜传出三响。巡堤人沈砚接到的差事只有两件，查明声源，天亮前把铜钥交回水署。
序章里沈砚击败守闸人，取得铜钥，转动锁盘后听见孩子叫他的名字。封闸令上也是他的署名。闸门尚未升起。
第一章《纸上之人》从查验旧印开始。玩家要潜入纸市，找出为何十年前只有九岁的沈砚能签下封闸令。第二章《沉街》沿检修道进入闸下旧城，寻找以三声报平安的幸存者。第三章《逆流》回到上城，查清水署如何把名字当作世袭的工役编号。终章《开闸日》以此前修复的泄洪渠和疏散人数决定可以救下哪些街区。以上均未制作。每章先验收一个闭环再扩展。
## 美术管线
art/forge.py 通过本地 MCP stdio 的 list_tools 和 call_tool 调用限定用途的 forge_sluice，后端以 Blender 4.3.2 后台执行 art/model.py 与 art/rig.py，生成可编辑的斗笠、札甲、铜锁、沈砚、守闸人及五件 GLB。没有安装常驻服务。两名角色各有 23 根骨骼，分别有 9360 与 10152 个加权顶点。动作由 Godot 程序驱动，使用双段腿部解算和衣摆骨骼。建筑、树冠、湿石材质和灯光由 Godot 生成。桥面、墙面、木材取自 Poly Haven 的 CC0 资源 stone_tiles_03、rock_wall_02、rough_wood。字体为 Noto Serif CJK SC 子集（OFL），音频由 assets.py 合成。
## 从仓库重建
源码压缩包已附模型和资产，解压后可用 Godot 4.7.2 直接导入。Git 分支保留脚本，不含生成的二进制。仓库重建需 Blender 4.3.2、Python 3.12 和 mcp、numpy、fonttools、NotoSerifCJK-Regular.ttc（可指定 TIDE_FONT），以及 Godot 对应的 Web 导出模板。在 games/tide 下运行
```
python art/forge.py
python art/assets.py
cd godot
godot --headless --import
godot --headless --script test_story.gd --quit-after 240
godot --script review.gd
mkdir -p ../../../../web
godot --headless --export-release Web ../../../../web/index.html
```
确认测试打印 PASS story，截图脚本需图形显示器，输出到 /tmp。对外发布时应同时提供 Godot 及第三方许可和字体许可。
## 验收
已通过 Godot 剧情自动测试（移动触发、暂停、落败、重试、正确化解、回潮、取钥、抵闸、结尾和重开）。测试在战后设置位置模拟靠近触发区。原生兼容渲染器检查了开场、过桥、对话、决斗、出刀和闸门镜头。Chromium 软件 WebGL 验证单文件加载及进入走动阶段，未在浏览器手动通关。脚本驱动的战斗不代表真人难度。当前无自由地图、全身动捕、逐帧刀刃物理碰撞、存档、配音或实体手机性能记录。软件渲染环境较慢。未做商业级画质承诺。


## 1.2 评审重点
- 动作。三段轻斩和回潮分别在动作进度 37.5% 至 44.5% 预采样五次绑定刀刃，用线段与躯干胶囊的距离判断接触。伤害在动作的 41% 结算，最后 145 毫秒可预输入下一式。这种近似不覆盖所有移动中的衣物和肢体变化。
- 场景。检查风中的树冠、桥栏遮挡、灯笼纸面、闸楼斗拱、湿石涟漪、两种画质。近看仍有风格化几何轮廓，披风、手腕和盔甲可能穿插。未完成实体手机性能验收。
- 预览。以 godot --fixed-fps 24 --script capture.gd 输出 600 张脚本操控的实机帧到 /tmp/tidefilm。视频按游戏事件混合音轨，不用于判断设备帧率。
- 按当前约定保持剧情冻结。下一轮先按试玩反馈处理脚底滑动、挥刀方向、镜头近墙遮挡和设备性能，再决定是否进入后续章节。


## P.1 发布检查
本地游戏中心 → 听潮录 → 点击进入 → W 下山。主界面按住鼠标右键拖动环视。远处城楼是背景，玩家可在崖顶平台、石阶和石桥内自由移动。可用 Q 降低画质。导出时排除 test_story、review 和 capture 脚本，按 PCK 的 SHA-256 前十位命名同组发布文件，更新入口加载配置及两份许可。游戏中心封面取自游戏实机。
