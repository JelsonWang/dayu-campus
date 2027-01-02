# 大余中学 · 校园开放素材

[进入校园](https://dayucampus.github.io/dayu-campus/)　[在线浏览和下载](https://dayucampus.github.io/dayu-campus/resources/)　[生成程序](https://github.com/DayuCampus/dayu-campus/tree/main/source/resources)

解压后打开 index.html 即可离线选图、找模型。想改地图的配色和标注，可以直接编辑 SVG。想复原整座学校，可另取[两座校区的静态 GLB](https://github.com/DayuCampus/dayu-campus/releases/latest/download/dayu-models.zip)。

## 八张图

| 文件名前缀 | 用途 |
| --- | --- |
| old-guide、new-guide | 老、新校区的导览图，地点编号对应图底索引 |
| old-survey、new-survey | 现场记录用的黑白图，网格间隔 50 个模型米，可以手写补拍站位和镜头方向 |
| old-stars、new-stars | 漫游观星图，用四种颜色表示周围的灯光强弱，星芒指向适合看星的地方 |
| old-dusk、new-dusk | 暮色插画，保留少量地标，适合班级纪念册或海报 |

SVG 画布 1120 × 1584，文字可编辑。PNG 为 1680 × 2376 像素，已排好中文，可直接按 A4 纵向打印。老校区在建桂街，新校区在庾岭大道。地图来自漫游模型，按照片和校友记忆复原。场地距离、树冠、室内布局都含估算，房号也会随年份改变。

## 场景和取景数据

两校区各用一套局部坐标。单位为米，Y 向上，俯视图右方是 +X，下方是 +Z。正北从图上方顺时针转 northDegrees，老校区 16.69°，新校区 31°。图上向北行走一米，X 加 sin(偏角)，Z 减 cos(偏角)。角度代入三角函数前先换算为弧度。数据没有地理定位。

- old.json、new.json 使用 dayu.campus.1。bounds 为 [最小 X, 最小 Z, 最大 X, 最大 Z]。edge 是图上的校界，walkBoundary 是漫游外边界，各由 [X,Z] 组成。tour 是导览顺序中的地点编号。
- places 和 places.csv 包含两校区 43 个常用地点。x、z 标示地点中心，vx、vz 是站位，tx、tz 是看向的位置。pitch 是俯仰角，单位为弧度。地图上的两位数只对应当张图的索引。跨文件关联使用校区和地点 id。
- buildings、levels、rooms 与 rooms.csv 包含 13 栋楼的 292 条房间记录。floor、index 从 1 起算，unit 为模型房号，kind 为房间类型码，open 表示模型是否开放，cx、cz 为中心，width 为开间，boardX 为黑板所在的 X 坐标。具体年份的班级分布可参考[房间标注](https://dayucampus.github.io/dayu-campus/rooms.html)。
- plan 按 layer 从小到大绘制。带 pts 的记录若有 w，就按宽度 w 画折线，否则画多边形。矩形用中心 x=[X,Z]、宽 w、深 d、圆角 round 绘制，在屏幕坐标中旋转 −r 弧度。paint 为原始颜色。trees 中每项为 [X,Z,树冠尺寸参数]。covers 是井盖中心和铺装顶高，物品每次进入页面时另行分配。
- viewpoints 对应 160 处取景。walk 或竖屏 portrait 为 [X,Z,水平转角,俯仰角,视场角]。level 为站位地面高度，常规眼高 1.685 米。air 为 [相机 X,相机 Z,水平转角,俯仰角,眼高基准面的高度,视场角]，pivot 为环绕中心高度。wall 为真时改用 [目标 X,目标 Z,水平转角,俯视角,距离,视场角]，窄屏适配见 rampartGuide.js。转角和俯仰角用弧度，视场角用度。room 为 [楼栋,楼层,房间序号,走廊 X,朝向]，尾项可省。poi 引用地点。party、night、dusk 分别标记活动、夜间和黄昏取景。
- daylight.json 采用 dayu.light.1。keys 为分时配色，samples 包含每座校园一年中第 80、172、266、355 日每个整点的光影。minute、rise、set 以当日零点起的分钟数表示。sun 是太阳方向，direction 是主光源方向。颜色为十六进制 RGB。漫游以设备当地钟表时间驱动校园的季节光照，日照时长按大余纬度近似计算。
- daylight.json 的 palettes 列出八种霞光的高空、地平线、受光云边与阳光色值，seasons 保存四个代表日的叶色系数。zones 按校区给出 23 处灯光分区的中心、半径及 0 到 1 之间的相对亮度。图面颜色与漫游共用 nightZones.js 的预设，数值仅描述游戏里的灯光。
- 两份 CSV 采用 UTF-8，带字节顺序标记。用表格软件打开时，房号列可以按文本读入。

## 可拆分的模型

在 Blender 里选择「文件 → 导入 → glTF 2.0」。模型采用米制，纹理已内嵌。books.glb 里的书各自命名，可按需单独使用。books.png 为展开图集，books.json 列出书名、分册、色值和长宽厚度。九科教材中物理参考[教育科学出版社](https://www.esph.com.cn/tszy/jcjy/439650037b234639b3a206de9835586e.htm)，其余参考[人民教育出版社](https://www.pep.com.cn/xw/zt/hd/sktbjc/zcjd/201908/t20190828_1944667.html)。另有六种教辅和一叠周练卷。

cover.glb 中「铸铁盖板」可单独移动。roe.glb 为乌鱼子酱，heart.glb 为欧洲之心，tear.glb 为沙漠之泪。搜索、揭晓和左手展示的动作由漫游程序控制。

### 观测设备与日常物件

`station-old.glb` 和 `station-new.glb` 各含一套百叶箱、仪器架、屏幕与测风设备。两个转动节点分别叫「风速杯」「风向标」，绕各自的 Y 轴旋转。表盘是一帧示例，漫游中的时间与天气由场景生成。两处位置和尺寸按参考影像及路缘估算，适合搭景。
`class-bin.glb` 以桶底为原点，左右提环各自保留转轴。`students.glb` 有三款校服的无名示例。发型、眼镜和五官的编号对应 `source/people/profile.js`，可用 `figure(look, true)` 重新组合。
`cats.glb` 里八只猫各为独立节点。调用 `source/art/feline.js` 导出的 `feline(id, pose)` 选择毛色与姿势，取 `.root` 加入场景。姿势可用 walk、curl、loaf、crouch 或 arch。GLB 保留静态姿势，步态、眨眼和摆尾由源码里的 `frame` 控制。
`campus-kit.json` 提供两站的摆放参数、人物选项、校服和猫的节点名与配色。人物和猫的位置仅用于导出文件中的陈列。
### 三龙头饮水机

`water-pair.glb` 内含两台并排的机柜，`water-single.glb` 是单台。尺寸按外形比例估算，每台宽 1.08 米、深 0.458 米、高 1.204 米。原点在整组底面的中心，Y 轴朝上，正面朝 +Z。面板和接水盘与机柜一起移动，每个「出水口」节点的原点在龙头下端，可接水流、音效或交互。两台之间默认留 0.024 米。

`water.json` 列出占地、机柜中心和各出水点在组内的坐标。校园内的位置尚未确定，`placements` 为空。可在项目中这样复用，楼层高度和朝向由调用处给出。

```js
import {waterStation, waterLayout} from './art/waterStation.js'

const group = waterStation()
group.position.set(x, floorY, z)
group.rotation.y = yaw
scene.add(group)
const {footprint} = waterLayout()
```

单台可向两个函数传入 `{count:1}`。放置时用同一组参数读取占地，再随整组朝向旋转。

## 信箱与明信片

[《回家》画笺](https://dayucampus.github.io/dayu-campus/postcards/)按拍摄指南的 O、N 编号整理漫游插画。它们帮助辨认取景主题。真实房间、方向和校园细节以补拍资料为准。

- postcard.glb 是 140 × 96 毫米的卡纸，画心 130 × 81 毫米。photopair.glb、photoline.glb 分别挂两张和四张相纸。
- rack-old.glb 和 rack-new.glb 各装三张画。postcards.json 中的 locations 给出三个信箱上的托架原点，直接使用 x、y、z 和绕 Y 轴的 yaw 即可。校区完整模型已经装好托架。
- 每幅画有独立的网格和材质。按节点 extras.slot 从 0 起查找，替换该材质上的颜色贴图。网格正面朝 +Z，纸背、夹具和其他画心原样保留。画笺网页也可选图并导出模型。

## 重新生成

从[项目仓库](https://github.com/DayuCampus/dayu-campus)进入 source 目录，按仓库说明安装 Node.js、依赖和 Chrome。运行 `npm run resources` 生成 docs/resources，再运行 `npm run test:resources` 检查文件和索引。改地图样式看 resources/maps.cjs，改导出字段看 resources/catalog.js，改模型看 resources/models.js。

## 复用与署名

建议署名「大余中学 · 双校区漫游，JelsonWang、HankQuan669、Simuluv 及项目贡献者，https://github.com/DayuCampus/dayu-campus ，CC BY 4.0」。改编请注明改动。原创地图、模型、图案和数据编排按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.zh-hans) 授权，程序采用 MIT。校徽、实物题字、第三方品牌和参考作品的原有权利不在开放许可范围内。详见[项目许可说明](https://github.com/DayuCampus/dayu-campus/blob/main/LICENSE-ASSETS.md)。
