# 暮钟余烬 · Windows 版

wares.js 和 wares.css 管理商店、仓库与买卖详情。物品图集说明.md 记录了图集来源。visitors.js 只累计前台城内时间。field-gait.js 在野外为每条腿分开控制髋关节、膝盖和靴子的角度。node field-rules-test.cjs 检查脚掌接地和来访计时。node wares-test.cjs 通过隔离的客户端存档测试交易及设置。

highlands.js 在原有正交相机下绘制雪原地形、障碍、据点及可移动角色。roam.js 用连续坐标处理键盘和点击移动，旧的据点编号继续用于地图索引。mist.js 依据各章存档的 seen 记录绘制迷雾。WebGL 初始化失败时改用 chart.js 的 Canvas 视图。roam-test.cjs 覆盖训练、移动、口粮、重载与再次出发。expedition.js 负责探索日志与据点信息。highlands-test.cjs 检查极寒之地的 42 个地点、战斗与物资链条，通过单独的 QA 存档验证续玩、交易、招募与进入第二章。传入 --resume-session 可跳过标题继续已有进度，普通启动仍显示封面。

职业表沿用 Visual/assets.js 的 DB.soldier，按 soldier.id 读取存档和立绘，按 fore 生成分支，按 quality 显示一至六阶。career-tree.js 计算三组职业树的位置，portraits.js 提供详情、画册和材料来源。仓库按实际转职材料反查相应路线。职业树背景说明.md 记录背景来源。

portraits/units 内含 98 张单独的 PNG。extract-portraits.ps1 可从旧图集重新导出。node gallery.cjs 输出离线画册。node reference.cjs 核验完整原表。node career-rules-test.cjs 验证六阶职业、野外招募、编队和复合治疗技能。用 playwright-core 运行 portraits-test.cjs、wares-test.cjs 和 gallery-test.cjs 可检查独立客户端、仓库和画册。python -X utf8 source.py 打包源码和画册。

演练和远征使用同一份 Frost 动作与技能逻辑。客户端专用视角和图集坐标在 Client/rig.js，渲染器为 Client/batch.js。batch.js 使用 WebGL 2 实例化四边形绘制角色、阴影、雾气和雪，构建时拆出重复的音画资源。desktop.js 控制选项和渲染回退。游戏逻辑来自 Visual 和 Frost，构建时由 build.cjs 合成独立程序。Electron 运行层、协议和存档在 app/main.cjs。

主城和序章通过 Client/citadel.js 引入离线场景图，单独绘制天气、火堆、炼金和建筑交互。Client/citadel.css 负责布局和物品图标。原始图集、场景与提示词保存在 Client 文件夹内。五处经营场景都由 citadel.js 管理。management.js 控制精简菜单和招募，招募使用原民宅编号、成本和工匠上限。realm.css 与 metal.css 为经营、地图、战斗和弹窗提供共用样式。skirmish.js 把普通遭遇接入角色骨骼和敌人图集。运行 node realm-test.cjs 可在隔离目录验证五处场景、仓库、地图和普通战斗。

主城流程由 opening.js 显示短开场，progress.js 生成按进度变化的提示。经济表来自 Visual/assets.js，economy.json 保存同一安装包的 XML 参数。ruleset.cjs 和 economy.js 用于构建桌面版经营逻辑。音乐源文件为 bells.mp3、seed.mp3 和 muster.mp3，创作脚本在提案试听/score.py。

标题画面由 cover.js、cover.css 和 vesper.png、vesper-title.png 组成。vesper-seal.png 用于桌面图标，七档图标尺寸已随源码附带，换图时可运行 ./iconset.ps1 重新生成。新版使用独立的 VesperEmbers/Player 目录，首次启动时从 DungeonCastleDesktop/Player 复制有效的主档或备份。两个版本此后分别保存进度。保留旧客户端时可运行 `node startup-test.cjs` 在临时目录测试两版同时启动和存档迁移。

采集页使用 wilds.png。supplies.js 让木石堆和右侧按钮共用采集事务与存档冷却。progress.js 根据库存、工人和实际解锁规则给出建议。用 node first-build.cjs 测试仅有仓库的开局、前置提示和采集，用 node journey.cjs --build-path 通过采集页和建造列表走到第一次远征。

## 构建

在 Windows x64 上准备 Node.js、Python 3、PowerShell 和 npm，进入 Client 目录。

1. 运行 `./fetch.ps1`，从 Electron 官方发行页下载并用 SHA-256 校验运行库。此次打包使用 45.8.2。
2. 运行 `npm ci --prefix ./tools --ignore-scripts --no-audit --no-fund`，安装 EXE 图标与版本资源工具。
3. 运行 `python -X utf8 deploy.py --zip`，生成同级的暮钟余烬客户端和 Windows 压缩包。增量构建可用 `--assets-only` 保留已有 EXE，更新资源前先关闭游戏。
4. 测试需要 playwright-core。运行 `node title-test.cjs`、`node citadel-test.cjs`、`node verify.cjs`、`node bench.cjs`、`node keys.cjs` 和 `node campaign.cjs` 使用独立的 QA 存档。性能对照测试使用同一个客户端，第二次在测试页触发显卡上下文丢失以验证回退。按固定时刻操作三名角色，统计 5.38 秒内动画帧回调的间隔。请勿最小化测试窗口。

运行 `node economy-test.cjs` 测试成品内的经营和工匠规则。`node journey.cjs --quarry` 用独立 QA 存档从零资源走到出征、占领采石场和自动产石，采用快进时钟和固定遭遇随机输入。`node reference.cjs` 比对成品表和 Visual/assets.js 并生成数值清单。

新素材和提示词见《美术记录.txt》。Electron、Chromium 和 Three.js 许可随成品附带。包含个人提供的 APK 素材，供个人本地使用。
