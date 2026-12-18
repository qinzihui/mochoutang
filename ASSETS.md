# 洛阳共享场景素材

以下六项来自 [Poly Haven](https://polyhaven.com/license)，各素材页均明确标为 CC0。仅取贴图及几何，没有使用站点预览图或标志。

| 素材 | 作者 | 用途 |
| --- | --- | --- |
| [Stony Dirt Path](https://polyhaven.com/a/stony_dirt_path) | eye-candy.xyz | 堤路、潮湿泥土、浅水底 |
| [Bark Brown 02](https://polyhaven.com/a/bark_brown_02) | Rob Tuytel | 树干和枝杈 |
| [Rock Face](https://polyhaven.com/a/rock_face) | Greg Zaal、Dario Barresi | 石桥、台基与岸石 |
| [Weathered Brown Planks](https://polyhaven.com/a/weathered_brown_planks) | Dimitrios Savva、Rico Cilliers | 木构表面 |
| [Rock 07](https://polyhaven.com/a/rock_07) | Jenelle van Heerden | 岸石，原始网格 14,844 三角形 |
| [Rock 09](https://polyhaven.com/a/rock_09) | Jenelle van Heerden | 卵石，原始网格 12,416 三角形 |

## 重建资源

无需构建即可运行。若需重打包，在独立目录准备上述四类纹理的 1K JPG 文件，文件名采用原始的“素材名_通道_1k.jpg”。需要 diff、nor_gl、arm、disp 四个通道。用 Node 和 sharp 执行 `node tests/pack-surfaces.cjs 素材目录`。颜色与高度、切线法线 XY 与粗糙度和 AO 分别合成两张 WebP。颜色纹理 RGB 为 sRGB，其他通道均按线性数据读取。WebP 用于传输压缩，显存中解码为普通纹理。为兼容 file 协议，压缩资源随脚本内嵌。

下载两款石块的 glTF 及对应外部二进制数据，存为 rock_07.gltf、rock_07.bin、rock_09.gltf、rock_09.bin。执行 `node tests/pack-rocks.cjs 素材目录` 生成自包含 GLB，嵌入 engine/rocks.js。仅保留位置和索引，运行时重算法线、简化远景并实例化。解码器只读本项目已知布局，不用于任意或不受信任的模型。

柳树、桥梁和楼阁继续沿用项目坐标及程序化几何。建筑构件是美术推演。地理数据和字体授权见 [项目说明](魏王堤验收.md) 与 [字体许可](OFL.txt)。
