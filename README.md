# 罗曼城的圣诞树

转动圣诞树，可以从四周看到 64 个素龙挂件。抱星星、捧礼物、踮脚挂彩球、坐着看书的素龙分布在七层树架上。三股螺旋灯带穿过粉色粒子树冠，在星环树顶汇合。

![罗曼城的粉色圣诞树与素龙](docs/preview.jpg)

[打开罗曼城的圣诞树](https://handsomezhuzhu.github.io/mochi-tree/)

## 操作

| 想做什么 | 怎么操作 |
| --- | --- |
| 绕树看一圈、抬高或降低视角 | 在挂件之间左右或上下拖动；手机用单指 |
| 看清挂件细节 | 鼠标滚轮或双指捏合 |
| 轻推、拉动素龙 | 点一下挂件，或按住拖动后松手，挂件会弹回原位 |
| 让整树的素龙依次跳动 | 点击树顶的星星 |
| 回到初始视角 | 点「复位」 |

键盘可用 Tab 聚焦树景。方向键旋转，`+` 或 `-` 缩放，空格或回车触发树顶星光，Home 复位。

## 本地预览

在仓库根目录运行以下命令，然后打开 <http://localhost:8123>。

```sh
python -m http.server 8123
```

网页使用仓库内置的 Three.js 和图片，可直接部署到 GitHub Pages 或其他静态服务器。进入页面即开始展示。系统开启「减少动态效果」时，自动旋转停止，仍可手动操作。Three.js 计算三维相机和拖动平面，Canvas 2D 绘制粒子与挂件，关闭 WebGL 也可以交互。脚本或挂件图片无法加载时显示静态图。

## 自动发布

推送到 `main` 后，GitHub Actions 会把页面和本地素材打包并部署到 GitHub Pages。也可以在 Actions 的 **Deploy Roman City to Pages** 页面手动运行。首次配置时，在仓库 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。

## 调整画面

| 文件 | 用途 |
| --- | --- |
| `style.css` | 全屏树景、莓紫夜色和触屏操作提示 |
| `tree.js` | 分层树冠、三维投影、挂件回弹和指针交互 |
| `assets/sulong-*.webp` | 抱星、捧礼物、挂彩球和看书的四张透明插画 |
| `assets/tree-still.webp` | 从场景渲染的静态图；调整树饰后需一起更新 |

## 创作说明

这是汪苏泷「罗曼城」与素龙主题的非官方歌迷作品。页面的玫粉、深莓紫和香槟金是为冬夜展示搭配的色彩。素龙插画使用 AI 生成。

圣诞树沿用 [MochiTree](https://github.com/xjsbx8/mochi-tree) 的锥形粒子分布、七层挂位、三股螺旋曲线与星环造型。原项目的 MIT 许可证和版权声明见 [LICENSE](LICENSE)。
