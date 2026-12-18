# 地下城堡初代 · 三维离线版

先在同级 Frost 目录运行 `node build.cjs` 生成战斗演练，再在此目录运行 `node build.cjs`，生成可直接打开的 `地下城堡.html`。构建无需联网。运行方式、存档和还原范围见《三维版说明.txt》。

- `assets.js` 内嵌游戏配置和已整理的音画资源。
- `game.js` 处理资源、地图、战斗和进度。
- `world.js` 管理渲染器、摄像机、场景对象和特效。
- `surface.js` 生成表面纹理、凹凸细节、雾和火焰。
- `models.js` 和 `figures.js` 生成建筑、生物和带关节的人物。
- `land.js` 组装场景，处理行走、工匠和战斗动作。
- `view.js`、`hud.js`、`style.css` 和 `template.html` 实现交互、存档与界面。
- `three.core.js` 和 `three.module.js` 为 Three.js 运行库，许可见 `LICENSE`。

运行 `node rules.cjs` 检查经济、地图、胜负和章节条件。运行 `node flow.cjs` 或 `node visual.cjs` 需要可用的 playwright-core 和本机 Edge。测试使用独立浏览器环境。流程测试模拟已有队伍的存档并固定首次遭遇的随机输入。画面测试在测试页面里设置城镇、队伍和敌人并生成截图。正式游戏不包含这些测试入口。

`cast.js` 将技能绑定到队员。特效定义位于 `../Frost/skillfx.js`。演练以独立文档内嵌，不读写正式进度。`node buttons.cjs` 在独立浏览器内核对演练、战役界面、六名队员命中区域、全部技能特效绘制和附加状态。演练目录下可运行 `node test.cjs` 核对实际按钮、胜负与独立性。图像生成记录见 Frost 目录的《制作记录.txt》和《动作美术记录.txt》。

## 寒霜幼龙 · 斜侧视角

`../Frost/encounter.js` 同时用于独立演练和主游戏。背景为 stairs.png。`../Frost/rig.js` 使用 knightRig.png、partyRig.png、dragonRig.png 按关节组织各个部件。战士踏步使用双段腿部逆运动学，剑身、弓弦、杖、龙头与翅膀按当前时间计算。技能和伤害数字使用姿势计算出的坐标。原始素材及提示词见 Frost 目录的《斜视战斗素材.txt》。渲染层负责动作和可见扣血的时间，游戏逻辑负责判定命中、伤害和冷却。构建主游戏前需要先重新构建演练。演练单文件内嵌于主游戏时共用图集。

进入 Frost 目录运行 `node motion.cjs` 可核对关节连续性、剑刃接触位置、6 组窗口尺寸、命中与落空、连续出手时的血条。运行 `node test.cjs` 检查实机胜负和治疗。`node poses.cjs` 按固定时刻截取动作，`node cadence.cjs` 在独立 Edge 会话中测量帧间隔。可选的 `node record.cjs` 用固定的随机数和点击时间录制预览，需要安装可用的 FFmpeg 或设置 FFMPEG_PATH。录像为 1280×720，每秒 60 帧。该录像逐帧推进游戏时间，实时播放速度取决于浏览器与硬件性能。
