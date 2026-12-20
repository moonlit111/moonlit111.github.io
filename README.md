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

点击「项目工坊」会沿弧线推进到项目街。点击房屋或招牌进入对应的立体小屋，按 Esc 或左上角的返回键回到街上。屋内可拖动观察两面墙之间的物件，眼睛按钮用于隐藏简介。左上角可切换到列表或返回学院。项目街使用 Esc 也能返回学院。眼睛按钮可收起所有招牌。默认按设备原生分辨率绘制，缩放范围为 0.22 到 24 倍。右上角方格按钮切换复古、标准和原生高清三档，音符按钮控制程序合成的音乐。点击场景空白处施放魔法。四季选择保存在访问者自己的浏览器里。右下角的羽毛是院长出行彩蛋，再点一次或按 Esc 即可结束。

## 维护

在根目录运行 `python -m http.server 8000 --bind 127.0.0.1`，访问 http://127.0.0.1:8000/ 。GitHub Pages 从 `master` 根目录发布。

- 编辑 `src/pages.js` 中的 `about`、`projects` 和 `posts` 来更新个人介绍、项目与博客。每篇文章使用唯一的英文短名作为 `id`，例如 `#blog/orbit`。正文是本地维护的可信 HTML。
- 项目街的八间商铺按 projects 数组顺序对应，id 是项目详情链接的末尾，short 用在招牌上。调整房屋布局时同步修改 src/model.js 的 shop 调用。每个 id 的室内陈设由 src/rooms.js 定义。公开项目在 `repo` 中填写仓库名，在线演示在 `live` 中填写按钮文字。没有 `repo` 的项目会展示为私有项目。页面源代码公开，请只填写可公开的信息。
- `src/model.js` 生成三维网格，`src/render.js` 负责镜头、动画着色器、阴影与像素渲染。浏览器未启用 WebGL 2 时，`src/software.js` 使用同一网格进行软件绘制，简化阴影与动画。
- `src/app.js` 处理输入、招牌投影与季节切换，`src/effects.js` 处理粒子、魔法和音乐。重新生成天空需要 Python、Pillow、NumPy 和 SciPy。
- `src/street.js` 负责项目街的镜头和招牌，`src/seasons.js` 放置四季景物。鹈鹕、院长和自行车的模型与飞行动画位于 `src/pelican.js`。
- `src/icons.js` 定义像素图标。导航文字使用本地字体子集，正文使用系统字体。

## 引用与许可

- [PixelFX](https://github.com/patch-gg/pixelfx/tree/5294518ce7c72e48b6100a744596e0acf57f2826) 的 Portal、Mana Burst、Magic Circle Cast 和核心代码由 esbuild 打包为 `assets/spells.js`。见 [MIT 许可](assets/pixelfx-LICENSE.txt) 和 [来源说明](assets/pixelfx-NOTICE.md)。
- [方舟像素字体](https://github.com/TakWolf/ark-pixel-font) 的 12px 简体中文比例字体子集，采用 [SIL OFL 1.1](assets/ark-LICENSE.txt)。
