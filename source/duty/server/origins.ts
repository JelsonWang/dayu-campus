// 只读接入网络已经给出的粗略地区。忽略访客自报的参数、请求头、街道、经纬度和 IP。
// 城市只按省内白名单整词匹配，查不到时回退到省或空白。城市序号用于日汇总，只能在行末追加。
const list=`
11 BJ beijing 北京市beijing
12 TJ tianjin 天津市tianjin
13 HE hebei 石家庄市shijiazhuang 唐山市tangshan 秦皇岛市qinhuangdao 邯郸市handan 邢台市xingtai 保定市baoding 张家口市zhangjiakou 承德市chengde 沧州市cangzhou 廊坊市langfang 衡水市hengshui
14 SX shanxi 太原市taiyuan 大同市datong 阳泉市yangquan 长治市changzhi 晋城市jincheng 朔州市shuozhou 晋中市jinzhong 运城市yuncheng 忻州市xinzhou 临汾市linfen 吕梁市lvliang/luliang
15 NM innermongolia/neimongol 呼和浩特市hohhot/huhehaote 包头市baotou 乌海市wuhai 赤峰市chifeng 通辽市tongliao 鄂尔多斯市ordos/eerduosi 呼伦贝尔市hulunbuir/hulunbeier 巴彦淖尔市bayannur 乌兰察布市ulanqab
21 LN liaoning 沈阳市shenyang 大连市dalian 鞍山市anshan 抚顺市fushun 本溪市benxi 丹东市dandong 锦州市jinzhou 营口市yingkou 阜新市fuxin 辽阳市liaoyang 盘锦市panjin 铁岭市tieling 朝阳市chaoyang 葫芦岛市huludao
22 JL jilin 长春市changchun 吉林市jilin 四平市siping 辽源市liaoyuan 通化市tonghua 白山市baishan 松原市songyuan 白城市baicheng
23 HL heilongjiang 哈尔滨市harbin/haerbin 齐齐哈尔市qiqihar/qiqihaer 鸡西市jixi 鹤岗市hegang 双鸭山市shuangyashan 大庆市daqing 伊春市yichun 佳木斯市jiamusi 七台河市qitaihe 牡丹江市mudanjiang 黑河市heihe 绥化市suihua
31 SH shanghai 上海市shanghai
32 JS jiangsu 南京市nanjing 无锡市wuxi 徐州市xuzhou 常州市changzhou 苏州市suzhou 南通市nantong 连云港市lianyungang 淮安市huaian 盐城市yancheng 扬州市yangzhou 镇江市zhenjiang 泰州市taizhou 宿迁市suqian
33 ZJ zhejiang 杭州市hangzhou 宁波市ningbo 温州市wenzhou 嘉兴市jiaxing 湖州市huzhou 绍兴市shaoxing 金华市jinhua 衢州市quzhou 舟山市zhoushan 台州市taizhou 丽水市lishui
34 AH anhui 合肥市hefei 芜湖市wuhu 蚌埠市bengbu 淮南市huainan 马鞍山市maanshan 淮北市huaibei 铜陵市tongling 安庆市anqing 黄山市huangshan 滁州市chuzhou 阜阳市fuyang 宿州市suzhou 六安市luan 亳州市bozhou 池州市chizhou 宣城市xuancheng
35 FJ fujian 福州市fuzhou 厦门市xiamen/amoy 莆田市putian 三明市sanming 泉州市quanzhou 漳州市zhangzhou 南平市nanping 龙岩市longyan 宁德市ningde
36 JX jiangxi 南昌市nanchang 景德镇市jingdezhen 萍乡市pingxiang 九江市jiujiang 新余市xinyu 鹰潭市yingtan 赣州市ganzhou 吉安市jian 宜春市yichun 抚州市fuzhou 上饶市shangrao
37 SD shandong 济南市jinan 青岛市qingdao 淄博市zibo 枣庄市zaozhuang 东营市dongying 烟台市yantai 潍坊市weifang 济宁市jining 泰安市taian 威海市weihai 日照市rizhao 临沂市linyi 德州市dezhou 聊城市liaocheng 滨州市binzhou 菏泽市heze
41 HA henan 郑州市zhengzhou 开封市kaifeng 洛阳市luoyang 平顶山市pingdingshan 安阳市anyang 鹤壁市hebi 新乡市xinxiang 焦作市jiaozuo 濮阳市puyang 许昌市xuchang 漯河市luohe 三门峡市sanmenxia 南阳市nanyang 商丘市shangqiu 信阳市xinyang 周口市zhoukou 驻马店市zhumadian
42 HB hubei 武汉市wuhan 黄石市huangshi 十堰市shiyan 宜昌市yichang 襄阳市xiangyang 鄂州市ezhou 荆门市jingmen 孝感市xiaogan 荆州市jingzhou 黄冈市huanggang 咸宁市xianning 随州市suizhou
43 HN hunan 长沙市changsha 株洲市zhuzhou 湘潭市xiangtan 衡阳市hengyang 邵阳市shaoyang 岳阳市yueyang 常德市changde 张家界市zhangjiajie 益阳市yiyang 郴州市chenzhou 永州市yongzhou 怀化市huaihua 娄底市loudi
44 GD guangdong 广州市guangzhou/canton 韶关市shaoguan 深圳市shenzhen 珠海市zhuhai 汕头市shantou 佛山市foshan 江门市jiangmen 湛江市zhanjiang 茂名市maoming 肇庆市zhaoqing 惠州市huizhou 梅州市meizhou 汕尾市shanwei 河源市heyuan 阳江市yangjiang 清远市qingyuan 东莞市dongguan 中山市zhongshan 潮州市chaozhou 揭阳市jieyang 云浮市yunfu
45 GX guangxi 南宁市nanning 柳州市liuzhou 桂林市guilin 梧州市wuzhou 北海市beihai 防城港市fangchenggang 钦州市qinzhou 贵港市guigang 玉林市yulin 百色市baise 贺州市hezhou 河池市hechi 来宾市laibin 崇左市chongzuo
46 HI hainan 海口市haikou 三亚市sanya 三沙市sansha 儋州市danzhou
50 CQ chongqing 重庆市chongqing
51 SC sichuan 成都市chengdu 自贡市zigong 攀枝花市panzhihua 泸州市luzhou 德阳市deyang 绵阳市mianyang 广元市guangyuan 遂宁市suining 内江市neijiang 乐山市leshan 南充市nanchong 眉山市meishan 宜宾市yibin 广安市guangan 达州市dazhou 雅安市yaan 巴中市bazhong 资阳市ziyang
52 GZ guizhou 贵阳市guiyang 六盘水市liupanshui 遵义市zunyi 安顺市anshun 毕节市bijie 铜仁市tongren
53 YN yunnan 昆明市kunming 曲靖市qujing 玉溪市yuxi 保山市baoshan 昭通市zhaotong 丽江市lijiang 普洱市puer 临沧市lincang
54 XZ tibet/xizang 拉萨市lhasa/lasa 日喀则市shigatse/rikaze 昌都市qamdo/changdu 林芝市nyingchi/linzhi 山南市shannan 那曲市nagqu/naqu
61 SN shaanxi 西安市xian 铜川市tongchuan 宝鸡市baoji 咸阳市xianyang 渭南市weinan 延安市yanan 汉中市hanzhong 榆林市yulin 安康市ankang 商洛市shangluo
62 GS gansu 兰州市lanzhou 嘉峪关市jiayuguan 金昌市jinchang 白银市baiyin 天水市tianshui 武威市wuwei 张掖市zhangye 平凉市pingliang 酒泉市jiuquan 庆阳市qingyang 定西市dingxi 陇南市longnan
63 QH qinghai 西宁市xining 海东市haidong
64 NX ningxia 银川市yinchuan 石嘴山市shizuishan 吴忠市wuzhong 固原市guyuan 中卫市zhongwei
65 XJ xinjiang 乌鲁木齐市urumqi/wulumuqi 克拉玛依市karamay/kelamayi 吐鲁番市turpan/tulufan 哈密市hami
71 TW taiwan 台湾省台北市taipei/taibei 台湾省新北市newtaipei/xinbei 台湾省台中市taichung/taizhong 台湾省高雄市kaohsiung/gaoxiong 台湾省台南市tainan 台湾省桃园市taoyuan 台湾省基隆市keelung/jilong 台湾省新竹市hsinchu/xinzhu 台湾省嘉义市chiayi/jiayi
81 HK hongkong 香港特别行政区hongkong
82 MO macao/macau 澳门特别行政区macao/macau
`;
const where=new Map<string,number>(),names=new Map<number,string>(),cities=new Map<string,number>();
for(const row of list.trim().split('\n')){
 const [id,short,en,...places]=row.split(' ');
 for(const s of [id,short.toLowerCase(),...en.split('/')])where.set(s,+id);
 places.forEach((s,i)=>{
  const [,title,alias]=s.match(/^([^a-z]+)(.+)$/)!;
  const code=Number(id)*100+i+1;
  names.set(code,title);
  for(const name of [title,title.replace('台湾省',''),...alias.split('/')])cities.set(id+':'+name,code);
 });
}
export const cityLimit=names.size;
type Geo={country?:string,regionCode?:string|null,region?:string|null,city?:string|null};
const norm=(s?:string|null)=>(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\s.'’\-]/g,'');
export function placeOf(req:Request){
 const cf=(req as Request&{cf?:Geo}).cf;
 if(!cf)return null;
 const country=cf.country;
 const id=country==='CN'?(where.get(norm(cf.regionCode).replace(/^cn/,''))||where.get(norm(cf.region))):
  country==='HK'?81:country==='MO'?82:country==='TW'?71:0;
 if(!id)return null;
 const city=[11,12,31,50,81,82].includes(id)?id*100+1:
  cities.get(id+':'+norm(cf.city).replace(/city$/,''))||0;
 return {province:id,city};
}
