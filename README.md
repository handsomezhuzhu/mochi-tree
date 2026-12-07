# 罗曼城的圣诞树

一张来自素龙的冬日明信片。玫粉色的树冠沿十二层枝条展开，香槟色灯串盘旋到树顶。素龙在树上抱星星、捧礼物、踮脚挂彩球。树下那只正坐着读书。

![罗曼城的粉色圣诞树与素龙](docs/preview.jpg)

[打开罗曼城的圣诞树](https://handsomezhuzhu.github.io/mochi-tree/)

## 本地预览

在仓库根目录运行以下命令，然后打开 <http://localhost:8123>。

```sh
python -m http.server 8123
```

网页使用仓库内置的 Three.js 和图片，可直接部署到 GitHub Pages 或其他静态服务器。进入页面即开始展示。系统开启「减少动态效果」时，树会静止；浏览器无法使用 WebGL 时，会显示同一棵树的静态图。

## 自动发布

推送到 `main` 后，GitHub Actions 会把页面和本地素材打包并部署到 GitHub Pages。也可以在 Actions 的 **Deploy Roman City to Pages** 页面手动运行。首次配置时，在仓库 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。

## 调整画面

| 文件 | 用途 |
| --- | --- |
| `style.css` | 明信片排版、莓紫夜色和手机竖屏布局 |
| `tree.js` | 分层树冠、螺旋灯串、星星、公仔位置和缓慢转动 |
| `assets/sulong-*.webp` | 抱星、捧礼物、挂彩球和看书的四张透明插画 |
| `assets/tree-still.webp` | 从场景渲染的静态图；调整树饰后需一起更新 |

## 创作说明

这是汪苏泷「罗曼城」与素龙主题的非官方歌迷作品。页面的玫粉、深莓紫和香槟金是为冬夜展示搭配的色彩。素龙插画使用 AI 生成。

圣诞树沿用 [MochiTree](https://github.com/xjsbx8/mochi-tree) 的分层锥形树冠与螺旋曲线。原项目的 MIT 许可证和版权声明见 [LICENSE](LICENSE)。
