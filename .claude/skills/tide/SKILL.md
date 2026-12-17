---
name: tide
description: 继续开发听潮录或执行指定步骤时使用。
---
先查 AGENTS.md、docs/TIDE_ROADMAP.md、games/tide/README.md 和 CHANGELOG.md。每次选一个可验收步骤，明确范围并记下未决事项。原作只供讨论动作节奏，不引入其人物、素材、剧情或关卡。
改动后执行适用的逻辑、构建和浏览器检查，记录测试环境与局限，画面步骤附实机截图。更新台账及根日志，在独立功能分支提交。获所有者明确同意后才可添加游戏中心入口、合并 main 或上线。

3D 主线先看 games/tide/PROLOGUE.md。复杂模型使用 art/forge.py 的本地 MCP 工具调用 Blender，保留可编辑工程、调用记录和 GLB。导入后检查比例、法线、材质、面数与实机遮挡。逻辑验收用 test_story.gd，镜头检查用 review.gd。先评审序章，后续按故事逐章推进。

## 分阶段开发
先读 docs/TIDE_ROADMAP.md 的当前进度与 games/tide/STORY.md。所有者发送「继续下一阶段」时只推进表中下一项一次。反馈和修正留在当前阶段。每阶段结束更新进度，报告成果、验证、限制和下一项后停止，等待下一次指令。不得把样片版本号当成阶段号。阶段推进不授权上线。
