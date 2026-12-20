# Moonlit111 的月光魔法学院

[打开学院](https://moonlit111.github.io/) · [项目工坊](https://moonlit111.github.io/#projects) · [博客书阁](https://moonlit111.github.io/#blog)

一座可以环绕观察的像素浮岛。WebGL 2 实时绘制学院、街道、商铺、人物、灯笼和瀑布。唯一的背景贴图是由 `studio/sky.py` 绘制的天空和远山。站点不需要后端或构建步骤。

## 操作

| 操作 | 鼠标 | 触屏 | 键盘 |
| --- | --- | --- | --- |
| 旋转与俯仰 | 左键拖动 | 单指拖动 | 方向键 |
| 平移 | 右键拖动或按住 Shift 拖动 | 双指拖动 | Shift + 方向键 |
| 缩放 | 滚轮 | 双指捏合 | + / − |
| 复位 | 右下方回转箭头 | 回转箭头 | Home |
| 关闭内容 | 点击关闭或弹窗外 | 同左 | Esc |

点击「项目工坊」会沿弧线推进到项目街。点击房屋或招牌进入对应的立体小屋，按 Esc 或左上角的返回键回到街上。屋内可拖动观察两面墙之间的物件，眼睛按钮用于隐藏简介。左上角可切换到列表或返回学院。项目街使用 Esc 也能返回学院。眼睛按钮可收起所有招牌。缩放范围为 0.22 到 24 倍。音符按钮控制程序合成的音乐。点击场景空白处施放魔法。四季选择保存在访问者自己的浏览器里。右下角的羽毛是院长出行彩蛋，再点一次或按 Esc 即可结束。

## 画质和人物互动

每次打开主页默认采用高清（HD），以设备原生像素绘制。点击右上角的方格按钮，依次切换至极度高清（UHD）、复古、标准和高清。切换画质会保留镜头位置，提示文字显示实际绘制尺寸。

极度高清会在每条轴上最高取原生的 2 倍分辨率，再缩回屏幕。额外采样以约 829 万像素为上限，并受显卡支持的最大尺寸限制。已经达到上限的屏幕保留原生尺寸。WebGL 2 下阴影贴图最高为 4096 × 4096，材质纹理为 512 × 512。高分辨率对显存和帧率有额外要求。

动画播放时点击街上的学生，他们会转身招手。学生会在街上相遇、绕过喷泉、走上台阶、看书、施法和逛摊位。入夜后会提灯，下雨时会撑伞。冬季水渠、瀑布与喷泉会冻结，桥上的两名学生改在冰面上滑行。八间商铺的门楣都有与项目对应的像素徽章，屋内住户各有动作。

## 学院时间与天气

- 左下角的时钟从 18:40 开始。1 倍速时现实中 12 分钟走完学院的一天，5 倍速需要 144 秒，20 倍速需要 36 秒。选择「本地时间」会跟随设备时钟。
- 拖动时间轴或点选四个时段可以定格光照，水流、炊烟和住户仍会活动。选择倍速可以继续走时。右上角的暂停按钮会同时暂停时间和环境动画。浏览器开启减少动态效果时，学院默认暂停。
- 点击时钟旁的天气图标，选择晴天、多云、下雨、薄雾或下雪。「自动」按学院时刻从晴夜过渡到晨雾、多云、午间雨雪和傍晚放晴。冬季自动降水为雪。这里的天气是场景模拟。
- 日月、钟楼指针、影子、窗灯和室内采光使用同一时刻。水面与雨后石板路使用镜像视角绘制倒影。石材、木纹和瓦片纹理在本地生成。
- 点击右下角羽毛可从学院、项目街或小屋进入彩蛋。最高塔的尖顶掀开，鹈鹕骑车带院长升空，结束后回到原来的位置。

## 维护

在根目录运行 `python -m http.server 8000 --bind 127.0.0.1`，访问 http://127.0.0.1:8000/ 。GitHub Pages 从 `master` 根目录发布。可用 Node.js 22.7 或更高版本运行 `node studio/verify.mjs` 检查昼夜循环、场景网格、住户和塔顶铰链。

- 编辑 `src/pages.js` 中的 `about`、`projects` 和 `posts` 来更新个人介绍、项目与博客。每篇文章使用唯一的英文短名作为 `id`，例如 `#blog/orbit`。正文是本地维护的可信 HTML。
- 项目街的八间商铺按 projects 数组顺序对应，id 是项目详情链接的末尾，short 用在招牌上。调整房屋布局时同步修改 src/model.js 的 shop 调用。每个 id 的室内陈设由 src/rooms.js 定义。公开项目在 `repo` 中填写仓库名，在线演示在 `live` 中填写按钮文字。没有 `repo` 的项目会展示为私有项目。页面源代码公开，请只填写可公开的信息。
- `src/model.js` 生成三维网格，`src/render.js` 负责镜头、动画着色器、阴影与像素渲染。浏览器未启用 WebGL 2 时，`src/software.js` 使用同一网格进行软件绘制，简化阴影与动画。
- `src/app.js` 处理输入、招牌投影与季节切换，`src/effects.js` 处理粒子、魔法和音乐。重新生成天空需要 Python、Pillow、NumPy 和 SciPy。
- `src/street.js` 负责项目街的镜头和招牌，`src/seasons.js` 放置四季景物。鹈鹕、院长和自行车的模型与飞行动画位于 `src/pelican.js`。
- `src/clock.js` 控制时间，`src/weather.js` 控制天气，`src/atmosphere.js` 绘制带深度遮挡的烟雾，`src/textures.js` 生成材质纹理。
- `src/actors.js` 定义室外角色的关节、路线和互动，`src/ice.js` 建造冬季冰体，`src/ornaments.js` 负责店铺徽章、门窗细节与钟面刻度。
- 小屋宽度、进深和层高在 `src/rooms.js` 的 `dimensions` 中定义。住户由 `src/residents.js` 建模。塔盖、出塔路径和镜头在 `src/flight.js` 中控制。
- `src/icons.js` 定义像素图标。站内中文使用本地像素字体。修改文字后，可用 Python 安装 `fonttools[woff]`，下载[方舟像素 12px 比例字体 TTF](https://github.com/TakWolf/ark-pixel-font/releases/tag/2026.11.10)，再执行 `python studio/font.py 路径/ark-pixel-12px-proportional-zh_hans.ttf` 更新 `assets/academy.woff2`。脚本会检查页面用字，缺字时可在 `patterns` 内补充点阵。

## 引用与许可

- [PixelFX](https://github.com/patch-gg/pixelfx/tree/5294518ce7c72e48b6100a744596e0acf57f2826) 的 Portal、Mana Burst、Magic Circle Cast 和核心代码由 esbuild 打包为 `assets/spells.js`。见 [MIT 许可](assets/pixelfx-LICENSE.txt) 和 [来源说明](assets/pixelfx-NOTICE.md)。
- [方舟像素字体](https://github.com/TakWolf/ark-pixel-font) 的 12px 简体中文比例字体子集及本站补绘的点阵字形，采用 [SIL OFL 1.1](assets/ark-LICENSE.txt)。
