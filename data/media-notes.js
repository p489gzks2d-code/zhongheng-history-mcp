/* 科普小窗 · 视频清单（2026-12-17）
 *
 * 只放“可以合法复用”的片子：NASA 影像与科普视频属美国政府作品，公有领域，
 * 使用时标注出处即可，不构成 NASA 背书。
 * 其余自制视频（造纸、活字印刷、都江堰、青铜……）由即梦等工具生成，
 * 生成后把文件放进 web/media/kelong/ 并在此登记，页面会自动出现。
 *
 * fields: id / title / file / poster / dur（秒）/ desc（一句话）/ narration（配音解说词）/ source / license / url / tags
 *         people（挂到哪些人物页）/ eras（挂到哪些时代页）——两者都为空则不上页
 */
window.HP_MEDIA = window.HP_MEDIA || [
  {
    id: "jupiter",
    narration: "木星是天上最亮的一颗行星。古人看它在星空里的位置，大约十二年绕回原处，就把它叫岁星，用它来纪年。其实木星公转一圈是十一年零十个月，而它自己转一圈只要九个多小时——一天比地球短得多。画面里这个大红斑，是它刮了几百年的风暴。",
    people: ["zhangheng", "guoshoujing", "shenkuo"],
    title: "岁星怎么转：木星自转的九个半小时",
    file: "media/kelong/jupiter-rotation.mp4",
    poster: "media/kelong/poster/jupiter.jpg",
    dur: 52,
    desc: "木星转一圈只要九个多小时，一天就比地球短。古人看的是它在星空里的位置：大约十二年回到原处，于是有“岁星行十二岁”。",
    source: "NASA / JPL",
    license: "公有领域（美国政府作品）",
    url: "https://images.nasa.gov/details/GSFC_20130314_Jupiter_m11204_HotSpots",
    tags: ["sky", "time"],
    eras: ["shanggu", "chunqiu", "zhanguo", "qinhan", "weijin", "suitang", "song", "yuan", "ming", "qing", "jindai", "xiandai"]
  },
  {
    id: "moon",
    narration: "月亮自己不会发光，亮的部分是太阳照出来的。它绕地球一圈大约二十九天半，从新月到满月，再回到新月，就是一个朔望月。古人靠它定月份、定潮汐、定农时——一个周期，就是日历上的一个月。",
    people: ["zhangheng", "zuchongzhi", "guoshoujing"],
    title: "月相：朔望月与一个月的刻度",
    file: "media/kelong/moon-phases.mp4",
    poster: "media/kelong/poster/moon.jpg",
    dur: 54,
    desc: "月亮每二十九天半转一圈，从新月到满月再到残月。古人靠月相定月份、潮汐与农时——一个周期，就是日历上的一个月。",
    source: "NASA / JSC（STEM on Stationations）",
    license: "公有领域（美国政府作品）",
    url: "https://images.nasa.gov/details/jsc2020m000081-STEMonstrations_Moon_Phases",
    tags: ["sky", "time"],
    eras: ["shanggu", "chunqiu", "zhanguo", "qinhan", "weijin", "suitang", "song", "yuan", "ming", "qing", "jindai", "xiandai"]
  },
  {
    id: "earth",
    narration: "这是卫星从天上拍到的地球。雪线、河口、沙漠、还有城市的灯光，都是它一遍一遍扫下来的。同一块地方，隔一阵再拍一次，就看得出它在变：河水改了道，海岸线在退，夜里亮起来的地方越来越多。",
    people: ["guoshoujing", "jiasixie", "xuguangqi", "shenkuo"],
    title: "从卫星看地球：同一片地方，隔一阵就变样",
    file: "media/kelong/earth-orbit.mp4",
    poster: "media/kelong/poster/earth.jpg",
    dur: 43,
    desc: "雪线、河口、沙漠与城市的灯，全是卫星一眼一眼拍下来的。同一块地方，隔一阵再拍一次，就看得出它在变——古人看节气、看河水改道，看的也是这件事。",
    source: "NASA / GSFC",
    license: "公有领域（美国政府作品）",
    url: "https://images.nasa.gov/details/GSFC_20150420_Orbit_m11858_2014",
    tags: ["sky", "farm", "time"],
    eras: ["shanggu", "chunqiu", "zhanguo", "qinhan", "weijin", "suitang", "song", "yuan", "ming", "qing"]
  },
  {
    id: "galaxy",
    narration: "这是红外望远镜看到的银河系中心。太阳只是其中一颗普通的恒星，它绕着银心跑一圈要两亿三千万年。人类有文字的全部历史，还不到这一圈的十万分之一——把尺度放到这么大，一千年也就显得很短了。",
    title: "银河：太阳绕着银心跑一圈要 2.3 亿年",
    file: "media/kelong/galaxy.mp4",
    poster: "media/kelong/poster/galaxy.jpg",
    dur: 52,
    desc: "这是从红外望远镜看到的银河系盘面。人能写下的全部历史，还不到它绕银心一圈的十万分之一——把尺度放到这么大，“千年”反而显得很整、很轻。",
    source: "NASA / SOFIA（异形飞机上的红外望远镜）",
    license: "公有领域（美国政府作品）",
    url: "https://images.nasa.gov/details/ARC-20200103-AAV3244-SOFIA-GalacticCenter-RptrPkg-NASAWeb",
    tags: ["sky", "time"],
    eras: ["shanggu", "chunqiu", "zhanguo", "qinhan", "weijin", "suitang", "song", "yuan", "ming", "qing", "jindai", "xiandai"]
  },
  {
    id: "monsoon",
    narration: "东亚的雨季是季风带来的。夏天，风从海上吹来，带着水汽落进田里；冬天，风从陆地吹出去，天就干了。庄稼的收成跟着季风走——北方一年一熟，南方一年两熟。所谓麦子熟了几茬，就是从这儿算起的时间刻度。",
    people: ["libing", "jiasixie", "wangzhen", "xuguangqi"],
    title: "季风与农时：麦子一年几熟",
    file: "media/kelong/monsoon-farming.mp4",
    poster: "media/kelong/poster/monsoon.jpg",
    dur: 52,
    desc: "东亚的雨季由季风带来，禾稼的收成跟着它走。北方一年一熟、南方一年两熟——所谓“几茬麦”，就是从这里算起的时间刻度。",
    source: "NASA / GPM",
    license: "公有领域（美国政府作品）",
    url: "https://images.nasa.gov/details/GSFC_20160623_GPM_m12254_Monsoon",
    tags: ["farm", "time"],
    eras: ["shanggu", "chunqiu", "zhanguo", "qinhan", "weijin", "suitang", "song", "yuan", "ming", "qing"]
  }
];

/* 自制科普片的挂载位：填了 people（人物 id）或 eras（时代 id）的片子，
   才会出现在那一位人物页 / 那一朝的时代页的「延伸看」小模块里。
   例：造纸 → people: ["caillun"]；活字印刷 → people: ["bisheng"]；都江堰 → people: ["libing"]。 */

/* 自制视频的登记处：把生成好的片子放在 web/media/kelong/ 下，按同样的字段加进上面的数组即可。
   建议第一批做（脚本与提示词见 assets_review/科普短片_提示词包_2026-12-17/）：
     zhiqin 造纸（东汉）  huozi 活字印刷（北宋）  dujiangyan 都江堰（战国秦）
     qingtong 青铜范铸（商周）  dunjiang 浑天仪与授时（东汉）  qianbi 交子（北宋）
     chengyu 城墙与驰道（秦汉）  sichou 丝绸之路（汉唐）  jiaocun 稻作与一年两熟（汉宋） */

/* 每个时代在「延伸看」里先放哪两片——按那一朝最要紧的尺度挑，不是按数组顺序。
   例：上古先看岁星（木星）与农时；宋元先看朔望与季风；明清看卫星里的地球与银河。 */
window.HP_MEDIA_BY_ERA = {
  shanggu: ["jupiter", "monsoon"],
  chunqiu: ["jupiter", "monsoon"],
  zhanguo: ["monsoon", "moon"],
  qinhan:  ["moon", "jupiter"],
  weijin:  ["monsoon", "jupiter"],
  suitang: ["jupiter", "monsoon"],
  song:    ["moon", "monsoon"],
  yuan:    ["jupiter", "galaxy"],
  ming:    ["galaxy", "monsoon"],
  qing:    ["earth", "monsoon"],
  jindai:  ["earth", "galaxy"],
  xandai:  ["earth", "galaxy"]
};
