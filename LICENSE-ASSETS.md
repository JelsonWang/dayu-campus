# 模型和图像许可

JelsonWang 以 [知识共享署名 4.0 国际许可协议（CC BY 4.0）](https://creativecommons.org/licenses/by/4.0/deed.zh-hans)授权本项目中由项目作者原创的校园模型、美术素材、编号简图、渲染图和渲染影片。使用时请标注作者、项目链接和许可，改编时请注明改动。详见[许可全文](https://creativecommons.org/licenses/by/4.0/legalcode.zh-hans)。

老校区增补包含 [HankQuan669](https://github.com/HankQuan669/dayu-campus) 的程序和建模贡献，详见[合入记录](HANK-REVIEW.md)。

校服角色的步行、跑步、跳跃等动作由 [Simuluv](https://github.com/DayuCampus/dayu-campus/pull/2) 根据 Quaternius 的 [Universal Animation Library](https://quaternius.com/packs/universalanimationlibrary.html) 适配。原动作库采用 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)。

建议署名为“大余中学 · 双校区漫游，JelsonWang、HankQuan669、Simuluv 及项目贡献者，https://github.com/DayuCampus/dayu-campus ，CC BY 4.0”。

程序源代码采用 [MIT](LICENSE)。第三方软件各自遵循原许可。外部地图、影像、资料链接对应的内容及原作者权利不在本授权范围内。校徽、校名、楼匾与石刻题字依据校友提供的实物图样还原，仅用于本项目中的学校辨识。入口校名图 `source/art/school-name.png` 与两座校门共用“江西省大余中学”的题字轮廓，可用 `node art/wordmark.cjs` 在 `source/` 重新排印。上述标识、图样和对应轮廓文件不在 MIT 或 CC BY 4.0 授权范围内。本项目与学校无隶属关系。

漫游开场的信封、通知书与信纸参考校友提供的样张重新绘制。通知书是互动纪念品。样张中的题字、校徽、邮政标识、贺词和原版图案仍归各权利人所有，未作为开放素材另行授权。样张原件不随仓库分发。

萤竹楼的角色参考校友提供的「小熊虫」（© ACHI）图样和学士帽表情图建模。原角色形象、帽徽和参考图不在本项目的开放素材许可范围内。校服仅按照片中的服装特征建模，原照片不随仓库分发。

公告栏和更新记录中的历史画面来自各版漫游。两幅洲洲海报由维护者提供，用于本项目的更新展示和纪念图。原始人像、海报及其中的第三方标识不随校园开放素材另行授权。

5.2.0「味大烩面」的五张联机画面由主创提供，用于本项目的公告、版本展示和留念。照片中的人物、昵称与图像不作为校园开放素材另行授权。

校园开放素材包中的原创地图、三维网格、纹理和公共场景数据编排采用 CC BY 4.0。教材、教辅和藏品的图案由程序重新绘制。书名、出版社、第三方商标、参考作品原有的形象和图案不在本授权范围内。原书内容、封面扫描件和参考截图未作为素材分发。

[余中画笺](https://dayucampus.github.io/dayu-campus/postcards/)中的 256 幅取景画、28 幅插页及 4 幅封面与信笺画稿借助图像生成工具绘制。项目可授权的原创插画、明信片、托架、夹绳相纸及排版设计按 CC BY 4.0 开放。画稿是校园漫游插画，取景依据和版本见[图录](docs/postcards/catalog.json)。校名、校徽、照实物描摹的题字和第三方标识保留原有权利。校友原始照片、个人书信和使用者在本机换入的画不在此授权内。

星空使用 [Astronomy Engine](https://github.com/cosinekitty/astronomy) 计算天体方向，恒星数据改编自 [D3-Celestial](https://github.com/ofrohn/d3-celestial) 的 XHIP 星表，银河亮度纹理由 José R. Vieira 的银河轮廓数据生成。第三方程序和数据保留[各自的许可与署名](licenses/sky.txt)。

[《回家》采影纪念册](docs/field/)、手机查点和等候页缩略图沿用相应原画与校园模型的许可。项目原创的采影说明、版式、A4 标尺和空白登记表按 CC BY 4.0 开放。校名题字、校徽、第三方标识和外链内容不在授权范围内。自行填写的登记记录、留言及拍摄的原片由各自作者保留权利。

作文格使用的 DayuGrid 取自 DejaVu Serif 的基本拉丁字符，调整为一格等宽并更名。字体保留原许可，见 [DejaVu 字体许可](licenses/dejavu.txt)。

作文纸上的中文字体 Dayu Fang 改编自 [朱雀仿宋 v0.212](https://github.com/TrionesType/zhuque/releases/tag/v0.212)，版权所有 © 2023 Zhejiang JadeFoci Techonology Co. LTD。按 [SIL 开源字体许可 1.1](licenses/zhuque.txt) 分发。内嵌和按需加载的两个 WOFF2 子集均已更名，调整了非等宽标点的字宽与居中位置，并在字体中保留许可。未覆盖的字使用设备字体。

等候小笺中的校友摘录保留出处和原作者权利。白色小笺使用 [ChatGPT 标识](https://openai.com/brand/)标明文字来源。标识归 OpenAI 所有，排除在本项目的素材许可之外。中宋调用阅读设备已有的字体。

联机用到的 PeerJS、jsQR、qrcode-generator 和相关依赖的许可随网页分发，由 [联机许可清单](source/meet/licenses.cjs) 汇集。Windows 局域网包另附 Go 和 coder/websocket 许可。图文教程中的昵称仅作演示。

同学保存在浏览器里的文字、照片、人物资料及个人形象不属于公共资产。本项目的开放许可不自动适用于这些材料。校友向留言板授权公开的文字仍由原作者保留其权利。请勿把私人资料作为公开议题或代码提交上传。
