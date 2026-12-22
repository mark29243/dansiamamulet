import { CAT_SLUG } from './i18n';

/**
 * Text for each /shop/<category> page. Shown under the H1 and used as the meta description.
 * House rules: no health claims, no "direct from the temple" claims, no certificate claims
 * (the shop itself guarantees authenticity), and blessings are worded as belief.
 */
export interface CategoryMeta {
  th: string;
  en: string;
  zh: string;
  desc_th: string;
  desc_en: string;
  desc_zh: string;
  keywords: string[];
}

export const CAT_META: Record<string, CategoryMeta> = {
  'phra-somdej': {
    th: 'พระสมเด็จ', en: 'Phra Somdej', zh: '颂德佛牌',
    desc_en: 'Phra Somdej powder amulets, the best-known Thai amulet type, traditionally believed to bring kindness and protection. Authenticity guaranteed by our shop.',
    desc_th: 'พระสมเด็จ พระเครื่องที่คนไทยรู้จักมากที่สุด ตามความเชื่อเด่นด้านเมตตามหานิยมและแคล้วคลาด ทางร้านรับประกันความแท้ทุกองค์',
    desc_zh: '颂德佛牌是泰国最知名的佛牌类型，信众相信其带来人缘与平安。每件均由本店保证正品。',
    keywords: ['Phra Somdej amulet', 'พระสมเด็จแท้', 'Somdej authentic', 'buy Phra Somdej', '颂德佛牌真品', 'Thai Buddhist amulet', 'Somdej Wat Rakhang'],
  },
  'luang-pu-tuad': {
    th: 'หลวงพ่อทวด', en: 'Luang Pu Tuad', zh: '龙普托',
    desc_en: 'Luang Pu Tuad amulets of the revered southern Thai monk who, by legend, turned seawater fresh. Believed to protect travellers. Authenticity guaranteed.',
    desc_th: 'พระหลวงพ่อทวด พระเกจิแห่งภาคใต้ ตามตำนานเหยียบน้ำทะเลจืด ตามความเชื่อเด่นด้านแคล้วคลาดและคุ้มครองการเดินทาง ทางร้านรับประกันความแท้ทุกองค์',
    desc_zh: '龙普托佛牌，泰南高僧，传说曾使海水变淡。信众相信其护佑出行平安。每件均由本店保证正品。',
    keywords: ['Luang Pu Tuad amulet', 'หลวงพ่อทวดแท้', 'Luang Pho Tuad', 'Wat Chang Hai', '龙普托佛牌', 'LP Tuad amulet'],
  },
  'rian': {
    th: 'เหรียญ', en: 'Coin Amulets', zh: '圣币',
    desc_en: 'Thai coin amulets (Rian) showing revered monks and Buddha images, a favourite with collectors for their dated editions. Authenticity guaranteed by our shop.',
    desc_th: 'เหรียญพระเครื่อง ทั้งเหรียญเกจิและเหรียญพระพุทธ นิยมสะสมเพราะระบุรุ่นและปีสร้างได้ชัด ทางร้านรับประกันความแท้ทุกองค์',
    desc_zh: '泰国圣币，刻有高僧与佛像，因年份与版次清晰而深受藏家喜爱。每件均由本店保证正品。',
    keywords: ['Thai coin amulet', 'Rian amulet', 'เหรียญพระแท้', 'Buddhist coin', '泰国圣币', 'monk coin Thailand', 'rare amulet coin'],
  },
  'phra-pidta': {
    th: 'พระปิดตา', en: 'Phra Pidta', zh: '闭眼佛',
    desc_en: 'Phra Pidta, the Buddhist figure with hands covering the eyes. Traditionally believed to attract wealth and guard against harm. Authenticity guaranteed.',
    desc_th: 'พระปิดตา พระเครื่องปางยกพระหัตถ์ปิดพระพักตร์ ตามความเชื่อเด่นด้านโชคลาภและแคล้วคลาด ทางร้านรับประกันความแท้ทุกองค์',
    desc_zh: '闭眼佛（必打），双手掩面的造型，信众相信其招财并挡灾。每件均由本店保证正品。',
    keywords: ['Phra Pidta amulet', 'พระปิดตาแท้', 'closed eye Buddha amulet', '必打佛牌', '闭眼佛真品', 'Pidta amulet'],
  },
  'rup-lor': {
    th: 'รูปหล่อ', en: 'Cast Metal Images', zh: '铸造佛像',
    desc_en: 'Small cast metal images (Rup Lor) of revered Thai monks and the Buddha, made to carry or place on an altar. Authenticity guaranteed by our shop.',
    desc_th: 'รูปหล่อโลหะขนาดเล็ก ทั้งรูปเหมือนพระเกจิและพระพุทธ ใช้พกติดตัวหรือตั้งบูชา ทางร้านรับประกันความแท้ทุกองค์',
    desc_zh: '小型金属铸像，包括泰国高僧像与佛像，可随身携带或供奉。每件均由本店保证正品。',
    keywords: ['Thai cast amulet', 'Rup Lor', 'รูปหล่อพระเกจิ', 'bronze monk amulet', '铸造佛牌', 'Thai monk statue amulet'],
  },
  'phra-kring': {
    th: 'พระกริ่ง', en: 'Phra Kring', zh: '铃铛佛牌',
    desc_en: 'Phra Kring, cast metal Buddha images with a small bead inside that rings when shaken. Traditionally believed to protect. Authenticity guaranteed.',
    desc_th: 'พระกริ่ง พระพุทธรูปหล่อขนาดเล็ก ภายในบรรจุเม็ดกริ่ง เขย่าแล้วมีเสียง ตามความเชื่อเด่นด้านคุ้มครองและเมตตามหานิยม ทางร้านรับประกันความแท้ทุกองค์',
    desc_zh: '铃铛佛牌（帕 Kring），内藏小珠、摇动有声的铸造佛像，信众相信其护佑平安。每件均由本店保证正品。',
    keywords: ['Phra Kring amulet', 'พระกริ่งแท้', 'bell amulet Thailand', 'Kring Buddha', '铃铛佛牌真品'],
  },
  'khruang-rang': {
    th: 'เครื่องราง', en: 'Talismans & Charms', zh: '护身符',
    desc_en: 'Thai talismans and charms: takrut scrolls, carved figures, Kumarn Thong and more, traditionally carried for luck and protection. Authenticity guaranteed.',
    desc_th: 'เครื่องรางของขลังไทย ทั้งตะกรุด งานแกะ กุมารทอง และอื่นๆ ตามความเชื่อพกเพื่อโชคลาภและแคล้วคลาด ทางร้านรับประกันความแท้ทุกชิ้น',
    desc_zh: '泰国护身符：符管（Takrut）、雕刻圣物、古曼童等，信众随身佩戴以求好运与平安。每件均由本店保证正品。',
    keywords: ['Thai talisman', 'Takrut', 'เครื่องรางของขลัง', 'Thai charm', '泰国护身符', '符管', 'Khruang Rang'],
  },
  'phra-phong': {
    th: 'พระผง', en: 'Powder Amulets', zh: '粉末佛牌',
    desc_en: 'Phra Phong, Thai amulets pressed from sacred powder, herbs and other blessed materials. Many temples, editions and years. Authenticity guaranteed.',
    desc_th: 'พระผง พระเครื่องกดพิมพ์จากผงพุทธคุณ ว่าน และมวลสารต่างๆ มีหลายวัด หลายรุ่น หลายปี ทางร้านรับประกันความแท้ทุกองค์',
    desc_zh: '粉末佛牌，以经粉、草药及圣料压制而成，涵盖多座寺庙与多个年份版次。每件均由本店保证正品。',
    keywords: ['Thai powder amulet', 'Phra Phong', 'พระผงแท้', 'sacred powder amulet', '粉末佛牌'],
  },
  'nang-phaya': {
    th: 'พระนางพญา', en: 'Nang Phaya', zh: '南帕雅',
    desc_en: 'Phra Nang Phaya, a triangular amulet and one of the five Benjapakee, traditionally believed to bring charm and kindness. Authenticity guaranteed.',
    desc_th: 'พระนางพญา พระเครื่องทรงสามเหลี่ยม หนึ่งในชุดเบญจภาคี ตามความเชื่อเด่นด้านเมตตามหานิยมและเสน่ห์ ทางร้านรับประกันความแท้ทุกองค์',
    desc_zh: '南帕雅，三角形佛牌，泰国五大名牌（Benjapakee）之一，信众相信其增进人缘与魅力。每件均由本店保证正品。',
    keywords: ['Nang Phaya amulet', 'พระนางพญาแท้', 'Benjapakee', 'Phra Nang Phaya', '南帕雅佛牌'],
  },
  'phrakejiaachan': {
    th: 'พระเกจิอาจารย์', en: 'Monk Amulets', zh: '高僧佛牌',
    desc_en: 'Amulets of respected Thai masters (Phra Keji Ajarn) from many provinces and periods, listed with monk, temple and year where known. Authenticity guaranteed.',
    desc_th: 'พระเครื่องของพระเกจิอาจารย์จากหลายจังหวัดหลายยุค ระบุชื่อเกจิ วัด และปีตามข้อมูลที่มี ทางร้านรับประกันความแท้ทุกองค์',
    desc_zh: '泰国各地历代高僧佛牌，按已知资料标明高僧、寺庙与年份。每件均由本店保证正品。',
    keywords: ['Thai monk amulet', 'พระเกจิอาจารย์', 'Luang Pho amulet', '高僧佛牌', 'Thai master monk amulet'],
  },
  'naga-prok': {
    th: 'พระนาคปรก', en: 'Naga Prok', zh: '那伽佛牌',
    desc_en: 'Naga Prok amulets, the Buddha seated beneath the hood of the Naga serpent. Traditionally believed to shelter and protect. Authenticity guaranteed.',
    desc_th: 'พระนาคปรก พระพุทธรูปปางประทับบนขนดนาคแผ่พังพาน ตามความเชื่อเด่นด้านคุ้มครองและเสริมบารมี ทางร้านรับประกันความแท้ทุกองค์',
    desc_zh: '那伽佛牌，佛陀端坐于那伽蛇王护持之下，信众相信其庇佑平安。每件均由本店保证正品。',
    keywords: ['Naga Prok amulet', 'พระนาคปรกแท้', 'Naga Buddha amulet', '那伽佛牌', 'Buddha naga Thailand'],
  },
  'phra-rod': {
    th: 'พระรอด', en: 'Phra Rod', zh: '帕罗德',
    desc_en: 'Phra Rod amulets, one of the five Benjapakee, a type first found at Wat Mahawan, Lamphun. Traditionally believed to keep one safe. Authenticity guaranteed.',
    desc_th: 'พระรอด หนึ่งในชุดเบญจภาคี ต้นแบบพบที่วัดมหาวัน จังหวัดลำพูน ตามความเชื่อเด่นด้านแคล้วคลาดปลอดภัย ทางร้านรับประกันความแท้ทุกองค์',
    desc_zh: '帕罗德，泰国五大名牌之一，此类型最早见于南奔府玛哈宛寺，信众相信其护佑平安。每件均由本店保证正品。',
    keywords: ['Phra Rod amulet', 'พระรอดแท้', 'Wat Mahawan Lamphun', 'Benjapakee', '帕罗德佛牌'],
  },
  'ganesha': {
    th: 'พระพิฆเนศ', en: 'Ganesha', zh: '象头神',
    desc_en: 'Thai Ganesha (Phra Phikanet) amulets and figures, the elephant-headed deity believed to clear obstacles and bless new ventures. Authenticity guaranteed.',
    desc_th: 'พระพิฆเนศ เทพแห่งศิลปวิทยาและความสำเร็จ ตามความเชื่อช่วยขจัดอุปสรรคและเสริมการเริ่มต้นสิ่งใหม่ ทางร้านรับประกันความแท้ทุกองค์',
    desc_zh: '泰国象头神圣物，信众相信其扫除障碍、护佑新事业。每件均由本店保证正品。',
    keywords: ['Ganesha amulet Thailand', 'พระพิฆเนศ', 'Phra Phikanet', '象头神佛牌', 'Thai Ganesha'],
  },
  'somdej-toh': {
    th: 'หลวงปู่โต พรหมรังสี', en: 'Somdej Toh', zh: '颂德多',
    desc_en: 'Amulets dedicated to Somdej Toh (Phra Phutthachan Toh Phromrangsi) of Wat Rakhang, the monk behind the Phra Somdej tradition. Authenticity guaranteed.',
    desc_th: 'วัตถุมงคลสมเด็จพระพุฒาจารย์ (โต พรหมรังสี) วัดระฆังโฆสิตาราม ผู้เป็นต้นแบบการสร้างพระสมเด็จ ทางร้านรับประกันความแท้ทุกองค์',
    desc_zh: '与瓦拉康寺颂德多大师相关的圣物，颂德佛牌传统即源于此僧。每件均由本店保证正品。',
    keywords: ['Somdej Toh amulet', 'สมเด็จโต พรหมรังสี', 'Wat Rakhang', 'Somdej Toh Phromrangsi', '颂德多佛牌'],
  },
  'luang-pu-khun': {
    th: 'หลวงพ่อคูณ', en: 'Luang Pho Koon', zh: '龙普坤',
    desc_en: 'Luang Pho Koon amulets, the much-loved monk of Wat Ban Rai, Nakhon Ratchasima. Traditionally believed to bring good fortune. Authenticity guaranteed.',
    desc_th: 'พระหลวงพ่อคูณ วัดบ้านไร่ จังหวัดนครราชสีมา พระเกจิที่มีผู้ศรัทธาทั่วประเทศ ตามความเชื่อเด่นด้านโชคลาภ ทางร้านรับประกันความแท้ทุกองค์',
    desc_zh: '龙婆坤佛牌，呵叻府瓦班莱寺深受爱戴的高僧，信众相信其带来好运。每件均由本店保证正品。',
    keywords: ['Luang Pho Koon amulet', 'หลวงพ่อคูณแท้', 'Wat Ban Rai', 'LP Koon', '龙婆坤佛牌'],
  },
  'luang-pu-ngern': {
    th: 'หลวงพ่อเงิน', en: 'Luang Pho Ngern', zh: '龙普银',
    desc_en: 'Luang Pho Ngern amulets, the revered monk of Wat Bang Khlan, Phichit. Traditionally believed to attract wealth. Authenticity guaranteed by our shop.',
    desc_th: 'พระหลวงพ่อเงิน วัดบางคลาน จังหวัดพิจิตร พระเกจิที่นักสะสมนิยม ตามความเชื่อเด่นด้านโชคลาภ ทางร้านรับประกันความแท้ทุกองค์',
    desc_zh: '龙婆银佛牌，披集府瓦邦坎寺高僧，信众相信其招财。每件均由本店保证正品。',
    keywords: ['Luang Pho Ngern amulet', 'หลวงพ่อเงินแท้', 'Wat Bang Khlan', 'LP Ngern', '龙婆银佛牌'],
  },
  'phra-sangkachai': {
    th: 'พระสังกัจจายน์', en: 'Phra Sangkachai', zh: '圣迦旃延',
    desc_en: 'Phra Sangkachai, the round-bodied disciple of the Buddha, traditionally believed to bring wealth and abundance. Authenticity guaranteed by our shop.',
    desc_th: 'พระสังกัจจายน์ พระอรหันตสาวกรูปร่างอวบอ้วน ตามความเชื่อเด่นด้านโชคลาภและความอุดมสมบูรณ์ ทางร้านรับประกันความแท้ทุกองค์',
    desc_zh: '圣迦旃延尊者，体态圆润的佛陀弟子，信众相信其带来财富与丰足。每件均由本店保证正品。',
    keywords: ['Phra Sangkachai amulet', 'พระสังกัจจายน์แท้', 'fat Buddha amulet Thailand', '善加财佛牌', '圣迦旃延'],
  },
  'phra-khun-phaen': {
    th: 'พระขุนแผน', en: 'Phra Khun Phaen', zh: '坤平佛牌',
    desc_en: 'Phra Khun Phaen amulets, named after the hero of a classic Thai epic. Traditionally believed to bring charm and kindness. Authenticity guaranteed.',
    desc_th: 'พระขุนแผน พระเครื่องที่เรียกชื่อตามตัวละครในวรรณคดีไทย ตามความเชื่อเด่นด้านเมตตามหานิยมและเสน่ห์ ทางร้านรับประกันความแท้ทุกองค์',
    desc_zh: '坤平佛牌，得名于泰国古典史诗的主人公，信众相信其增进魅力与人缘。每件均由本店保证正品。',
    keywords: ['Khun Phaen amulet', 'พระขุนแผนแท้', 'Phra Khun Phaen', '坤平佛牌', 'Khun Paen amulet'],
  },
  'rian-kejii': {
    th: 'เหรียญเกจิ', en: 'Monk Coin Amulets', zh: '高僧圣币',
    desc_en: 'Coin amulets portraying revered Thai monks, listed with temple, year and metal where known, from first editions to later issues. Authenticity guaranteed.',
    desc_th: 'เหรียญรูปเหมือนพระเกจิอาจารย์ ระบุวัด ปี และเนื้อโลหะตามข้อมูลที่มี มีทั้งรุ่นแรกและรุ่นหลัง ทางร้านรับประกันความแท้ทุกองค์',
    desc_zh: '泰国高僧肖像圣币，按已知资料标明寺庙、年份与材质，涵盖首版与后续版次。每件均由本店保证正品。',
    keywords: ['Thai monk coin', 'เหรียญเกจิ', 'Rian amulet', '高僧圣币', 'Luang Pho coin amulet'],
  },
  'rian-phra': {
    th: 'เหรียญพระ', en: 'Sacred Coin Amulets', zh: '佛圣币',
    desc_en: 'Thai temple coins showing Buddha images and revered figures, made for temple events and anniversaries. Authenticity guaranteed by our shop.',
    desc_th: 'เหรียญพระที่จัดสร้างในงานและวาระสำคัญของวัด มีทั้งพระพุทธและบุคคลที่เคารพนับถือ ทางร้านรับประกันความแท้ทุกองค์',
    desc_zh: '泰国寺庙为庆典与纪念而制的圣币，刻有佛像与受敬仰的人物。每件均由本店保证正品。',
    keywords: ['Thai sacred coin', 'เหรียญพระแท้', 'temple coin Thailand', '泰国佛币', 'Rian Phra'],
  },
  'rian-phra-phut': {
    th: 'เหรียญพระพุทธ', en: 'Buddha Coin Amulets', zh: '佛陀圣币',
    desc_en: 'Thai coin amulets showing well-known Buddha images such as Luang Pho Sothorn and Phra Phuttha Chinnarat. Authenticity guaranteed by our shop.',
    desc_th: 'เหรียญพระพุทธรูปสำคัญของไทย เช่น หลวงพ่อโสธร และพระพุทธชินราช ทางร้านรับประกันความแท้ทุกองค์',
    desc_zh: '刻有泰国著名佛像（如索通佛祖、清纳叻佛）的圣币。每件均由本店保证正品。',
    keywords: ['Buddha coin amulet', 'เหรียญพระพุทธ', 'Thai Buddha coin', '佛陀圣币', 'Phra Phuttha coin'],
  },
  'rup-lor-phra-phut': {
    th: 'รูปหล่อพระพุทธ', en: 'Buddha Cast Images', zh: '铸造佛陀像',
    desc_en: 'Small cast metal Buddha images from Thailand, in bronze, brass and mixed alloys, to carry or place on an altar. Authenticity guaranteed by our shop.',
    desc_th: 'รูปหล่อพระพุทธขนาดเล็ก เนื้อโลหะต่างๆ เช่น ทองเหลืองและโลหะผสม ใช้พกติดตัวหรือตั้งบูชา ทางร้านรับประกันความแท้ทุกองค์',
    desc_zh: '泰国小型金属佛像，青铜、黄铜及合金材质，可随身携带或供奉。每件均由本店保证正品。',
    keywords: ['Thai Buddha statue amulet', 'รูปหล่อพระพุทธ', 'bronze Buddha amulet', '铸造佛像', 'cast Buddha Thailand'],
  },
  'rup-lor-kejii': {
    th: 'รูปหล่อเกจิ', en: 'Monk Cast Images', zh: '铸造高僧像',
    desc_en: 'Small cast metal portraits of revered Thai monks, listed with temple, year and metal where known. Authenticity guaranteed by our shop.',
    desc_th: 'รูปหล่อเหมือนพระเกจิอาจารย์ขนาดเล็ก ระบุวัด ปี และเนื้อโลหะตามข้อมูลที่มี ทางร้านรับประกันความแท้ทุกองค์',
    desc_zh: '泰国高僧小型金属铸像，按已知资料标明寺庙、年份与材质。每件均由本店保证正品。',
    keywords: ['Thai monk statue amulet', 'รูปหล่อเกจิ', 'cast monk amulet', '铸造高僧像', 'Rup Lor'],
  },
};

/** /shop/<slug> → Thai category name stored in the DB. */
export const SLUG_TO_CAT: Record<string, string> = Object.fromEntries(
  Object.entries(CAT_SLUG).map(([th, slug]) => [slug, th])
);
