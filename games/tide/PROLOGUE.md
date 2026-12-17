# 听潮录 · 序章《三更水》
当前交付是单场景第三人称样片，未部署。0.1 的 play/ 仅保留旧战斗实验。Godot 入口为 godot/project.godot，续作以它为准。
## 试玩
在支持 WebGL 2 和 DecompressionStream 的近期桌面浏览器打开 Tide3D.html。等加载后点击画面，WASD 移动，按住鼠标右键环视，E 交互，P 暂停，M 静音。手机横屏左侧滑动，右侧按键出招。走近守闸人后点击继续。相距两步左右才打得中。圆环缩到内圈时按金架 K、红闪 L，化解后按 J 连斩，成功两次后按 I 回潮。落败后点击重试。获胜走近守闸人取钥，再靠近桥北闸门。
## 故事设定（后续暂定）
潮城每次合闸，闸工都要敲三声，确认没有人留在闸下。封死十年的断潮闸今夜传出三响。巡堤人沈砚接到的差事只有两件，查明声源，天亮前把铜钥交回水署。
序章里沈砚击败守闸人，取得铜钥，转动锁盘后听见孩子叫他的名字。封闸令上也是他的署名。闸门尚未升起。
第一章《纸上之人》从查验旧印开始。玩家要潜入纸市，找出为何十年前只有九岁的沈砚能签下封闸令。第二章《沉街》沿检修道进入闸下旧城，寻找以三声报平安的幸存者。第三章《逆流》回到上城，查清水署如何把名字当作世袭的工役编号。终章《开闸日》以此前修复的泄洪渠和疏散人数决定可以救下哪些街区。以上均未制作。每章先验收一个闭环再扩展。
## 美术管线
art/forge.py 通过本地 MCP stdio 的 list_tools 和 call_tool 调用限定用途的 forge_sluice，后端以 Blender 4.3.2 后台执行 art/model.py，生成可编辑的斗笠、札甲和铜锁以及三件 GLB。没有安装常驻服务。角色躯体、动画、建筑、植被和武器仍由 Godot 程序生成。桥面、墙面、木材取自 Poly Haven 的 CC0 资源 stone_tiles_03、rock_wall_02、rough_wood。字体为 Noto Serif CJK SC 子集（OFL），音频由 assets.py 合成。
## 从仓库重建
源码压缩包已附模型和资产，解压后可用 Godot 4.7.2 直接导入。Git 分支保留脚本，不含生成的二进制。仓库重建需 Blender 4.3.2、Python 3.12 和 mcp、numpy、fonttools、NotoSerifCJK-Regular.ttc（可指定 TIDE_FONT），以及 Godot 对应的 Web 导出模板。在 games/tide 下运行
```
python art/forge.py
python art/assets.py
cd godot
godot --headless --import
godot --headless --script test_story.gd --quit-after 80
godot --script review.gd
mkdir -p ../../../../web
godot --headless --export-release Web ../../../../web/index.html
```
确认测试打印 PASS story，截图脚本需图形显示器，输出到 /tmp。对外发布时应同时提供 Godot 及第三方许可和字体许可。
## 验收
已通过 Godot 剧情自动测试（移动触发、暂停、落败、重试、正确化解、回潮、取钥、抵闸、结尾和重开）。测试在战后设置位置模拟靠近触发区。原生兼容渲染器检查了五个镜头。Chromium 软件 WebGL 验证单文件加载及进入走动阶段，未在浏览器手动通关。脚本驱动的战斗不代表真人难度。当前无自由地图、骨骼蒙皮、刀刃物理碰撞、存档、配音或实体手机性能记录。软件渲染环境较慢。未做商业级画质承诺。
