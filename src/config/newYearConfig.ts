export interface OmikujiFortune {
  id: string;
  rank: string;
  title: string;
  gintamaVerdict: string;
  rilakkumaAdvice: string;
  luckyItem: string;
}

export interface NewYearConfig {
  /**
   * 女生朋友专属称呼（留空时信笺与纪念卡自动显示为「致 屏幕前特别的你」）
   * 示例：填写 '小樱' 后会自动显示为「致 小樱：」
   */
  recipientName: string;

  /**
   * 仅用于第三幕（烟花星空页）的展示称呼（留空时回退至 recipientName）
   */
  fireworksRecipientName?: string;

  /**
   * 你的落款署名（留空时自动显示为「江户暖桌待机室 · 敬呈」）
   * 示例：填写 '阿银' 后会显示为「阿银 · 敬呈」
   */
  senderName: string;

  /**
   * 跨年目标时间（显式锁定东八区 +08:00，兼容 iOS 微信 WebView）
   */
  targetNewYearIso: string;

  /**
   * 背景音乐路径（当前使用 public/bgm-yuki.mp3，通过 ./bgm-yuki.mp3 流式循环播放）
   */
  customBgmUrl?: string;

  /**
   * 背景音乐默认音量（0~1，建议 0.35 左右以免手机外放过响或盖过读信体验）
   */
  bgmVolume?: number;

  /** 项目标题与漫画角标 */
  mangaTitle: string;
  mangaBadge: string;
  mangaSubtitle: string;

  /** 角色互动台词库 */
  katsuraLines: string[];
  katsuraSignText: string;
  katsuraSignLine: string;
  katsuraRilakkumaComboLine: string;

  rilakkumaLines: string[];
  rilakkumaMochiStretchLine: string;
  rilakkumaZipperLine: string;

  kiiroitoriLines: string[];

  /** 窗台伊丽莎白举牌专属小夸奖 */
  elizabethSigns: string[];

  /** 橘子筐 Justaway 微爆提示 */
  justawayPopLine: string;

  /** 2027《银魂 × 轻松熊》限定御神签库（至少 8 支） */
  omikujiList: OmikujiFortune[];

  /** 幕四与纪念卡专属跨年信笺 */
  letter: {
    headline: string;
    defaultSalutation: string;
    paragraphs: string[];
    dateNote: string;
    defaultSignature: string;
    stampTop: string;
    stampBottom: string;
  };
}

export const NEW_YEAR_CONFIG: NewYearConfig = {
  recipientName: '刘妍芯',
  fireworksRecipientName: '刘岩心',
  senderName: '方康铖',
  targetNewYearIso: '2027-01-01T00:00:00+08:00',
  customBgmUrl: './bgm-yuki.mp3',
  bgmVolume: 0.35,

  mangaTitle: '桂与熊的江户暖桌夜',
  mangaBadge: '2027 新年特别篇',
  mangaSubtitle: '除夕待机中 · 冬夜彩漫小剧场',

  katsuraLines: [
    '为了迎接 2027 年，我从去年就已经在暖桌旁待机了。',
    '跨年荞麦面要趁热吃，把旧年的烦恼统统咬断。',
    '新的一年，也要记得好好吃饭、早点休息啊。',
    '窗外的雪很安静……有人一起等零点，待机也不算漫长。',
    '待机守则第一条：绝不能被暖桌封印意志……唔，好暖和。',
  ],
  katsuraSignText: '不是假发，是桂！',
  katsuraSignLine: '跨年之前必须严肃重申——不是假发，是桂！！',
  katsuraRilakkumaComboLine: '这软乎乎的肉球和圆耳朵……太犯规了吧！',

  rilakkumaLines: [
    '一旦钻进暖桌里，今年剩下的时间就不想出来了呐……',
    '2027 年的第一要务：吃刚烤好的年糕，晒暖洋洋的太阳。',
    '不用总是赶路也没关系，累了就一起瘫一会儿吧～',
    '配着热绿茶吃三色团子，就是最圆满的冬夜呀。',
  ],
  rilakkumaMochiStretchLine: '哇～拉丝的烤年糕最香啦，最甜的第一口分给你！',
  rilakkumaZipperLine: '呀……背后的波点小拉链被发现了，害羞地拉回去～',

  kiiroitoriLines: [
    '喂！那边的长发帅哥和棕熊，零点倒计时马上就要开始啦！',
    '橘子皮不许乱丢！我刚用小扫把打扫干净的暖桌屋！',
    '2027 年也要顺顺利利、荷包鼓鼓、天天开心呀！',
    '哼，虽然嫌你们太悠闲，新一年的好运我都帮你们扫进门啦！',
  ],

  elizabethSigns: [
    '2026 辛苦啦，你已经做得超棒了',
    '今晚的雪与烟花，都偏爱你',
    '2027 允许随时像轻松熊一样偷个懒',
    '爱笑的人，新一年的运气一定不会差',
    '愿你每天都有热茶、好梦与好心情',
  ],

  justawayPopLine: '杰士塔威温顺地炸出了一小朵迎春梅花雨！',

  omikujiList: [
    {
      id: 'omikuji-1',
      rank: '特上大吉',
      title: '万事胜意 · 软糯生花',
      gintamaVerdict: '桂表示就算在路边待机一整年，好运也会主动排队来敲你的纸拉门。',
      rilakkumaAdvice: '宜把节奏调慢半拍，吃甜点不长胖，想做的事都会水到渠成。',
      luckyItem: '刚烤好的拉丝年糕 & 零点第一朵烟花',
    },
    {
      id: 'omikuji-2',
      rank: '暖桌大吉',
      title: '星河入梦 · 岁岁常安',
      gintamaVerdict: '旧岁的小褶皱已被跨年荞麦面一刀两断，前方全是坦途与晴空。',
      rilakkumaAdvice: '宜在冷天喝热茶、早睡早起（或者理直气壮地多赖床十分钟）。',
      luckyItem: '白瓷绿茶杯 & 暖融融的阳光午后',
    },
    {
      id: 'omikuji-3',
      rank: '樱花大吉',
      title: '春山可望 · 浪漫满格',
      gintamaVerdict: '连伊丽莎白都悄悄举牌认证：今年你走过的路都会自带温柔BGM。',
      rilakkumaAdvice: '宜买一束喜欢的小花，拍好看的照片，把平凡日子过成彩漫封面。',
      luckyItem: '淡粉冬梅花瓣 & 喜欢的新衣服',
    },
    {
      id: 'omikuji-4',
      rank: '团子大吉',
      title: '口福满满 · 快乐翻倍',
      gintamaVerdict: '烦恼就像杰士塔威手里的迷你礼花，「砰」地一下就变成糖果和花瓣了。',
      rilakkumaAdvice: '宜和合得来的人分享美食，所有纠结在吃饱之后都会迎刃而解。',
      luckyItem: '花见三色团子 & 街角偶遇的好店',
    },
    {
      id: 'omikuji-5',
      rank: '晴空上吉',
      title: '自在如风 · 心想事成',
      gintamaVerdict: '不是假发，是好运本运！今年每一次出发都会遇上刚刚好的顺风。',
      rilakkumaAdvice: '宜来一场说走就走的小散步，去见想见的风景，收集四季的好天气。',
      luckyItem: '窗边飘雪夜景 & 耳机里的治愈歌单',
    },
    {
      id: 'omikuji-6',
      rank: '招财大吉',
      title: '荷包鼓鼓 · 闪闪发光',
      gintamaVerdict: '鼻孔鸡拿着小扫把亲自坐镇记账：今年小金库只进不出、稳步暴涨！',
      rilakkumaAdvice: '宜犒劳努力了一整年的自己，买到心仪好物的开心会持续很久。',
      luckyItem: '金色小风铃 & 新年的第一杯热饮',
    },
    {
      id: 'omikuji-7',
      rank: '蜜柑上吉',
      title: '温柔被爱 · 顺遂无忧',
      gintamaVerdict: '江户夜空最亮的那颗星已经收到委托，负责照亮你 2027 的全部夜路。',
      rilakkumaAdvice: '宜对镜子里的自己多夸两句，你的温柔与认真一直都很珍贵。',
      luckyItem: '暖桌上的甜蜜柑 & 软乎乎的抱枕',
    },
    {
      id: 'omikuji-8',
      rank: '元气大吉',
      title: '灵感迸发 · 皆得所愿',
      gintamaVerdict: '待机蓄力已达 100%，新一年无论做什么都能打出漂亮的漫画高光分镜！',
      rilakkumaAdvice: '宜保持好奇心与好胃口，累了随时回暖桌充电，好运永远为你留座。',
      luckyItem: '手写许愿签 & 清晨第一缕微风',
    },
    {
      id: 'omikuji-9',
      rank: '星夜大吉',
      title: '清欢常伴 · 好景长留',
      gintamaVerdict: '就算偶尔发呆走神，也会误打误撞走进装满惊喜的隐藏彩蛋章节。',
      rilakkumaAdvice: '宜放下没必要的内耗，像轻松熊一样舒展四肢，好消息正在路上。',
      luckyItem: '和纸小提灯 & 冬夜热呼呼的甜汤',
    },
  ],

  letter: {
    headline: '2027 新年快乐',
    defaultSalutation: '致 屏幕前特别的你：',
    paragraphs: [
      'hello 617，新年快乐，这里是淓炕乘。emm虽然才认识了2个多月，但也挺长了吧，已经有五分熟了吧笑死了。给你做了个轻松熊和桂的小程序，祝你新年快乐吧。',
      '617特懒一个人，其实一直在偷偷努力学习吧，我都已经猜到期末考试要考100分了，特牛逼吧。那祝你2027和轻松熊一样轻松吧，虽然这是不可能的，我吹牛逼呢。',
      '2027年等会和你混到八分熟就可以展现我小学生本色了，可以可以。然后别懒了吧，今年还有体育期末考试和校园跑吧，那我看心情可以给你跑几个吧。',
    ],
    dateNote: '2027.1.1',
    defaultSignature: '江户暖桌待机室 · 敬呈',
    stampTop: '新年快乐',
    stampBottom: '岁岁平安',
  },
};

export function getLetterSalutation(config: NewYearConfig = NEW_YEAR_CONFIG): string {
  const name = config.recipientName.trim();
  return name ? `致 ${name}` : config.letter.defaultSalutation;
}

export function getLetterSignature(config: NewYearConfig = NEW_YEAR_CONFIG): string {
  const sender = config.senderName.trim();
  return sender ? sender : config.letter.defaultSignature;
}
