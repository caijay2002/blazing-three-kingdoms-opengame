# 烈火三国 · Blazing Three Kingdoms

![烈火三国封面](assets/cover.png)

汉末三国题材的 2D 方格战棋 SRPG（OpenGame Studio 工程）。画面采用 GBA 像素风与汉末水墨色调，全部战斗美术由 Canvas 程序化绘制，全部音乐与音效由 WebAudio 合成；游戏运行时不依赖任何外部图片、字体、音频或网络素材。

## 当前内容

- **四章战役**：序章·黄巾讨伐、第一章·汜水关、第二章·虎牢关、终章·洛阳龙醒。
- **七位武将**：刘备、关羽、张飞、黄忠、赵云、诸葛亮、华佗，各自拥有独立造型、配色与程序化头像。
- **双重三角克制**：
  - 武器：剑克戟、戟克枪、枪克剑。
  - 谋略：火计克王道、王道克妖术、妖术克火计。
- **战斗系统**：地形与高地、反击与追击、士气、相邻支援羁绊（桃园兄弟可达 S 级）、治疗、经验升级。
- **单挑决胜**：我方非主公武将体力不低于一半、且与体力不高于一半的敌方主将相邻时，可发起单挑。
- **永久死亡与休养模式**：战败武将可选择永久退场，或启用休养模式。
- **多端输入**：键盘、鼠标、触屏均可操作；支持本地存档与章节选择。

## 快速开始

### 方式一：直接用浏览器运行

仓库本身就是可运行的静态网站，不需要构建或安装 npm 依赖：

```bash
python -m http.server 8080
# 打开 http://localhost:8080/
```

首次点击页面或按键后，WebAudio 音频才会启动（浏览器自动播放限制）。没有 OpenGame 宿主时，游戏会使用本地回退存档。

### 方式二：在 OpenGame Studio 中运行

本仓库就是一个 OpenGame Studio 游戏工程，`game.json` 描述项目元数据、入口与状态。把它克隆到本机 OpenGame 数据目录对应的项目文件夹中：

```text
<OpenGame data dir>/games/9ffcbd34-7129-4f3c-b8d0-8be055f5043f/
```

项目 ID 必须保持为 `9ffcbd34-7129-4f3c-b8d0-8be055f5043f`，与 `game.json` 中的 `id` 一致。本仓库不包含 OpenGame Studio 引擎本身；第二台电脑需要各自准备 Studio 环境。完整的新电脑安装、数据目录、MCP 与账号配置步骤见 [SETUP.md](SETUP.md)。

## 操作

| 输入 | 功能 |
|---|---|
| 鼠标 / 触屏 | 点击单位、棋盘格与按钮 |
| 方向键 / WASD | 移动光标 |
| Enter / 空格 | 确认选择 |
| Tab | 选择下一名可行动武将 |
| E | 结束回合 |
| R | 发起单挑 |
| Esc | 取消当前操作 |
| M | 静音 / 取消静音 |
| H | 查看规则 |

## 目录结构

```text
index.html              入口页面
client.js               游戏流程、输入、HUD、存档、window.__omGame
logic.js                确定性规则模块（标准导出 + referenceRoute / summarize 等辅助）
src/art.js              Canvas 程序化美术：地形、角色、头像、标题与战斗演出
src/audio.js            WebAudio 程序化音乐与音效
style.css               水墨 / 竹简风格响应式界面
SETUP.md                新电脑安装、数据目录、MCP 与账号配置指南
game.json               OpenGame Studio 项目元数据
assets/cover.png        项目封面
design/plan.md          设计范围、运行时架构与验收契约
design/art-style.md     已确认美术风格规范（风格 A：GBA 像素水墨）
design/art/             已确认风格的效果图与角色概念参考
design/zhaoyun-art-brief.md 赵云美术资源需求（Nano Banana 3 用）
design/zhaoyun-reference.png 赵云程序化造型设定参考板
design/source/          原始游戏设计文档、职业/兵种设计与玩法分析（详见 design/source/README.md）
```

## 开发约定

- `logic.js` 是确定性规则层，不依赖 DOM，也不能使用 `Math.random()` 或 `Date.now()`；规则改动后需要重新运行 Studio 的 `validate` / `playtest`，并确保模拟与自测通过。
- 运行时美术和音频保持程序化生成。AI 生成的图片仅用于设计参考；若将来要接入游戏，需先更新设计文档并明确替换范围。
- `game.json` 和 `assets/cover.png` 会被 OpenGame Studio 更新；多人协作时约定由一人负责更新，避免同时修改产生冲突。
- 不要提交本机绝对路径、API Key、`node_modules`、`.diagnostics`、临时截图或其他机器不可用的本地环境文件。
- 两人协作建议使用 `main` + 特性分支 + Pull Request；合并前在 OpenGame Studio 中重新验证。

## 开源许可

当前仓库尚未声明开源许可证，默认保留所有权利。如需对外开源，请选择合适的许可证并添加 `LICENSE` 文件。
