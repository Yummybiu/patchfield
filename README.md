# Patchfield · 图像分块实验室

[**在线体验 →**](https://yummybiu.github.io/patchfield/)　·　[下载离线版源码](https://github.com/Yummybiu/patchfield/archive/refs/heads/main.zip)

点一下灯塔的灯室，再拖动滑块。灯室还在原处，它所在的图块却换了编号。Patchfield 把图像上的位置、单个图块和展开后的序列放在一起，方便对照。

![在海边灯塔的像素画上选择第 43 号图块，查看它在网格和序列中的位置](docs/day.png)

## 从灯塔开始

下载并解压项目，直接用浏览器打开 `index.html`。示例画面由浏览器绘制，也可以拖入自己的图片。切换「白昼」和「入夜」会保留选中的位置。

- **看位置**　示例宽 512 像素、高 320 像素。边长设为 32 像素时，每行有 16 块。行列从 0 开始，灯室所在的第 2 行、第 11 列对应序号 `2 × 16 + 11 = 43`。
- **看边缘**　把边长调到 48 像素，再选右下角。最后一块只有 32 × 32 像素，导出也保留这个大小。
- **看颜色**　切到「均色」，每块用一个颜色表示。颜色来自按透明度加权的 sRGB 通道平均值。放大图和单块下载始终使用原图像素。

聚焦画布后可以用方向键移动，按 Home 或 End 跳到首尾。下方的图块序列按行排列，前后按钮可以跨行。

## 导出

| 选项 | 内容 |
| --- | --- |
| 图块 PNG | 选中区域的原始尺寸，不含网格和选框 |
| 网格图 PNG | 原图叠加分块边界 |
| 坐标表 JSON | 图像尺寸、图块边长、行列数，以及每块的序号、行列、左上角坐标和实际宽高 |

坐标原点在图片左上角，横向向右，纵向向下。图片只在浏览器里处理，不上传，也不写入浏览器存储。支持静态 JPEG、PNG 和 WebP，单个文件最多 32 MiB，最长边不超过 8192 像素，总像素数不超过 1600 万。

## Test the grid

The interface switches between Chinese and English. The app uses the browser’s Canvas API and has no runtime dependencies. To check the grid geometry, index bounds and alpha-weighted colors, run the tests with Node.js.

```sh
node --test test/grid.test.js
```
