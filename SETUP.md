# 新电脑安装与同步指南

本指南说明如何在第二台电脑上安装运行环境、拉取《烈火三国》项目，并让 OpenGame Studio、MCP 与现有内容保持一致。

## 先选使用方式

### 只运行 / 查看游戏

只需要 Git（或者直接下载仓库 ZIP），不需要安装 OpenGame 引擎、Node 依赖或 MCP。

```powershell
git clone https://github.com/caijay2002/blazing-three-kingdoms-opengame.git
cd blazing-three-kingdoms-opengame

# 任意静态服务器都可以，例如：
python -m http.server 8080
```

然后打开 `http://localhost:8080/`。不要直接双击 `index.html`：页面使用 ES Module，建议通过本地服务器访问。

### 继续用 OpenGame Studio + AI 工具开发

需要单独安装 OpenGame 引擎、配置数据目录、安装 DSH/MCP（可选），并登录 OpenDesign 账号。按下面顺序操作。

---

## 1. 基础环境

新电脑需要：

- Git 与 Git LFS
- Node.js **22.18+**；官方 CI 使用 **26.11.1**（当前旧电脑使用 24.14.0，也可正常工作）
- npm
- Chrome 或 Edge（用于 Studio 的自动截图和 playtest）
- FFmpeg/ffprobe（只在生成游戏预告片时需要）
- 如果用 DeepSeek Harness 驱动 OpenGame，需要 DSH

检查 Git 与 Node：

```powershell
git --version
node -v
npm -v
```

## 2. 安装 OpenGame Studio 引擎

游戏仓库本身不包含 Studio 引擎，需要单独准备。官方源码安装方式：

```powershell
git -c filter.lfs.process= -c filter.lfs.smudge= -c filter.lfs.required=false clone --depth 1 --single-branch --branch main https://github.com/nexu-io/opengame.git
cd opengame
git lfs install --local --skip-smudge
npm ci --include=optional
npm run build:studio
```

官方文档：[OpenGame 源码安装指南](https://github.com/nexu-io/opengame/blob/main/docs/opengame-setup.md)

### 如果 npm 安装报私有包错误

旧电脑上的引擎是本地源码快照，并且依赖 `@powerformer-internal` 私有包；如果新电脑的 `npm ci` 对这些包报 401/404，可以使用稳定回退方案：

- 把旧电脑的整个 OpenGame 引擎目录（例如 `D:\Learning\opengame-main`，**包括 `node_modules` 与构建产物**）复制到新电脑相同或对应的路径；
- 新电脑使用相同或兼容的 Node.js 版本；
- 只复制引擎，不要复制 `opengame-data` 里的登录状态、密钥和缓存；
- 不要把引擎目录或 `node_modules` 放进本游戏仓库。

如果新电脑网络正常、私有包可以安装，则优先使用官方安装方式。

## 3. 配置数据目录并拉取游戏

Studio 与 MCP **必须使用同一个绝对路径的 `APP_DATA_DIR`**。游戏仓库要放在：

```text
<APP_DATA_DIR>\games\9ffcbd34-7129-4f3c-b8d0-8be055f5043f\
```

PowerShell 示例：

```powershell
$env:APP_DATA_DIR = 'D:\Learning\opengame-data'

New-Item -ItemType Directory -Force "$env:APP_DATA_DIR\games" | Out-Null
git clone https://github.com/caijay2002/blazing-three-kingdoms-opengame.git `
  "$env:APP_DATA_DIR\games\9ffcbd34-7129-4f3c-b8d0-8be055f5043f"
```

如果新电脑已经通过备份保留了数据目录，请不要在已有目录上重复 clone，改用 `git status` / `git pull` 检查同步状态。

- 项目文件夹名必须是 `9ffcbd34-7129-4f3c-b8d0-8be055f5043f`，与 `game.json` 的 `id` 一致。
- `APP_DATA_DIR` 可以换成别的盘符或路径，但 Studio、MCP、DSH 必须一致。
- 一次 PowerShell 会话中设置的 `$env:APP_DATA_DIR` 不会自动留给其他终端；长期使用时把它写入用户环境变量，或在每个启动 Studio/MCP 的终端中设置同一个值。

## 4. 启动 Studio 并登录账号

在引擎目录中使用同一个数据目录启动：

```powershell
$env:APP_DATA_DIR = 'D:\Learning\opengame-data'
npm run prepare:account
npm start
```

打开启动输出中显示的 Studio / preview 地址。端口不一定是 4173，以启动结果为准。

然后：

- 登录**同一个 OpenDesign 账号**，并选择已升级 **Go Plus** 的工作区；
- Windows 上账号登录按 Windows 用户保存在本机，不会随游戏仓库或数据目录复制，因此新电脑需要重新登录；
- Go Plus 权益跟随账号/订阅，不需要在新电脑重复购买；
- 如果 Studio 仍显示 free 或媒体不可用，重新登录并刷新模型提供商状态。

## 5. 可选配置：DSH + OpenGame MCP

旧电脑通过本地 DSH 插件 `D:\Learning\dsh-openmotion-mcp` 连接 OpenGame MCP。这个插件是配置，不在游戏仓库里。新电脑如果也要用 DSH，可以复制该插件并在 DSH 中安装同样的本地 bundle，然后把 `cordis.patch.yml` 中的路径改成新电脑实际路径：

```yaml
command: 'D:\Program Files\nodejs\node.exe'
args:
  - '--experimental-strip-types'
  - 'D:\Learning\opengame-main\mcp.ts'
cwd: 'D:\Learning\opengame-main'
env:
  APP_DATA_DIR: 'D:\Learning\opengame-data'
  OPENDESIGN_MCP_KERNEL: v2
```

需要替换的路径：

1. `command`：新电脑的 Node 可执行文件；
2. `args` / `cwd`：OpenGame 引擎的 `mcp.ts` 与引擎目录；
3. `env.APP_DATA_DIR`：与 Studio 相同的数据目录。

如果新电脑的盘符和目录与旧电脑完全一致，可以直接复用配置。刷新 DSH 会话后，确认工具可以读取同一个工作区和游戏项目。

也可以按官方指南手动配置 MCP：

```json
{
  "mcpServers": {
    "opengame": {
      "command": "C:/Program Files/nodejs/node.exe",
      "args": [
        "--experimental-strip-types",
        "D:/Learning/opengame-main/mcp.ts"
      ],
      "env": {
        "APP_DATA_DIR": "D:/Learning/opengame-data",
        "OPENDESIGN_MCP_KERNEL": "v2"
      }
    }
  }
}
```

## 6. 检查安装是否成功

```powershell
cd "$env:APP_DATA_DIR\games\9ffcbd34-7129-4f3c-b8d0-8be055f5043f"
git status
git log -3 --oneline
```

正常状态应该是：

- 分支为 `main`，与 `origin/main` 同步或仅领先本地新提交；
- 最新提交包含设计文档、美术风格规范等内容；
- 能打开 `index.html` 的静态页面，或能在 Studio 中看到《烈火三国》项目；
- DSH 中执行 OpenGame 的 workspace 发现工具时，`APP_DATA_DIR` 与 Studio 一致。

## 7. 两台电脑的日常同步

两台电脑都以 `main` 为基准：

```powershell
# 每次开始工作前
git pull

# 修改并验证后
git add -A
git commit -m "描述本次改动"
git push
```

建议：

- 开始前 `git pull`，结束前 `git push`；
- 使用特性分支处理较大改动；
- 不要同时修改 `game.json` 与 `assets/cover.png`，它们由 Studio 生成，容易冲突；
- 逻辑或画面改动后，在 Studio 中重新运行 validate / playtest；
- `node_modules`、`opengame-data`、`.diagnostics`、API Key、DSH 插件配置和登录凭证都不要提交到 Git。

## 8. 未进入 Git 的 Studio 内容（可选）

Git 仓库已经包含：

- 游戏源码；
- 设计文档（`design/`）；
- 已确认的风格 A 参考图（`design/art/style-a/`）；
- 封面（`assets/cover.png`）。

但以下内容是 Studio 工作区数据，不在 Git 中：

- 生成的 Workspace Assets（包括未入选的风格测试图、生成历史等）；
- 本地 diagnostics、缓存和日志；
- OpenDesign 登录状态与本地模型密钥；
- DSH 插件及其本机路径配置。

如果你需要新电脑上的 Studio 资产库与旧电脑完全一致，可以在离线状态下复制旧电脑的：

```text
<APP_DATA_DIR>\asset-library\
```

其他工作区文件按需复制。不要把这些工作区数据提交到 Git 或公开分享。

如果只需要游戏源码和已选定的美术风格参考，直接 clone 仓库即可，不需要复制工作区数据。

## 9. 只运行游戏时的最短步骤

```powershell
git clone https://github.com/caijay2002/blazing-three-kingdoms-opengame.git
cd blazing-three-kingdoms-opengame
python -m http.server 8080
```

打开 `http://localhost:8080/` 即可。此方式不需要 OpenGame Studio、Node 依赖、Go Plus 或 DSH 配置。
