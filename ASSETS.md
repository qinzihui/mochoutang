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

## 龙门区域

- 卢舍那主尊、弟子、菩萨、背光、莲座和崖面均由本项目的参数曲面生成。造像代码位于 worlds/tang-luoyang/regions/longmen/carving.js 与 relief.js。造像网格没有照片 UV。表面使用上文石材资源及程序化风化着色。独立 GLB 导出只包含主尊与莲台的网格、法线和纯色材质，无图片。
- 形体参考 [Gary Todd 的龙门照片](https://commons.wikimedia.org/wiki/File:Ancient_Buddhist_Grottoes_at_Longmen-_Fengxian_Temple,_Vairocana_Buddha.jpg) 和 [A1AA1A 拍摄的全景](https://commons.wikimedia.org/wiki/File:龙门-Buddha.jpg)。照片未随项目分发。造像为艺术推演，头部、手部、服饰和细部缺失处均有重构。
- 区位参考 [龙门石窟世界遗产资料](https://whc.unesco.org/document/217568) 和 [奉先寺遗址考古报道](https://hn.cnr.cn/whly/20201021/t20201021_525303966.shtml)。沿用全城统一高程数据，局部塑造了崖面、河床、台地和驿路。寺院上部结构、钟楼、寝具和道路走向属设计推测。
- 星表来自 [d3-celestial 的 stars.6.json](https://github.com/ofrohn/d3-celestial/blob/master/data/stars.6.json)，作者 Olaf Frohn，详见 [许可](engine/astronomy/d3-celestial-LICENSE.txt)。按赤经、赤纬、视星等、色指数压缩排列，角度单位为万分之一度。星名取 [二十八宿距星对照表](https://zh.wikipedia.org/wiki/距星)，采用其中一套代表星。按 J2000 方向变换，未逐星回推自行。银河光带为着色器估计。
- 松树枝干、针叶、山门、佛殿、钟楼、铜钟和合成钟声均由代码生成。

### 西山窟龛、河岸和寺院修订

- 崖面增加 [Rock Face 03](https://polyhaven.com/a/rock_face_03)，Dario Barresi 摄影，Rico Cilliers 处理，遵循 [Poly Haven CC0 许可](https://polyhaven.com/license)。将 1K JPG 的 diff、nor_gl、arm、disp 四个通道放在同一目录，文件名使用原始 rock_face_03_通道_1k.jpg。运行 `node tests/pack-cliff.cjs 素材目录`，打包为 limestone.js。只在西山附近加载。
- 形体与岩面明暗参照 [Gary Todd 拍摄的宾阳中洞外部](https://commons.wikimedia.org/wiki/File:Ancient_Buddhist_Grottoes_at_Longmen-_Middle_Binyang_Cave_Exterior.jpg)。窟龛是西山段示意性重建，分布、尺寸、数量及造像组合未按洞窟编号复测。每个龛的拱顶、龛壁、下沿和岩壁共用连续曲面。
- 木构形制参考 [Patrick20242023 拍摄的佛光寺东大殿](https://commons.wikimedia.org/wiki/File:佛光寺东大殿左侧面.jpg)，取深出檐、斗拱层次及木色的视觉依据。佛光寺位于五台山，奉先寺本身的唐代格局仍按推测表现。两张参考照片均未作为纹理分发。
- 伊河按现有 DEM 低地插值延伸，远离龙门处为示意水系。上下游走向、河床、宽度和水位是便于连续漫游的近似值，不能用于考据唐代河道。水面按地形数据边界分段，水面和地形使用同一组断面，植树时剔除水道、护岸、马道和陡坡。
