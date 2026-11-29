const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://vipqvizivfzkjdqeuyhu.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZpcHF2aXppdmZ6a2pkcWV1eWh1Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc5MTQ2NzEwMSwiZXhwIjoyMTA3MDQzMTAxfQ.o9d6axLEXcs5CwEeHLGQN32N6Dsp0I7W9bcWYCu8X-0';
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const PRODUCTS_TO_PUBLISH = [
  {
    id: 1829,
    name_th: "พระนางพญาเนื้อดิน หลังพุทธสมาคม ธรรมจักร วัดใหญ่ พิษณุโลก พิธีจักรพรรดิ ปี 2515 หลวงพ่อกวย เสก",
    name: "Phra Nang Phaya Chakkraphat Ceremony Wat Yai Phitsanulok B.E. 2515 Luang Pho Kuay",
    name_zh: "彭世洛府瓦帕西拉达纳玛哈泰大皇寺佛历2515年帝王大法会法轮印南帕亚女王佛（龙婆贵联合开光）",
    slug: "phra-nang-phaya-phuttha-samakom-wat-yai-phitsanulok-2515-luang-pho-kuay",
    category: "พระนางพญา",
    short: "Historic Phra Nang Phaya from the B.E. 2515 Chakkraphat Grand Ceremony at Wat Yai, Phitsanulok. Blessed by Luang Pho Kuay, Luang Pu Toh & 108 masters.",
    description_th: `พระนางพญา เนื้อดินเผา ด้านหลังประทับตรายันต์ธรรมจักรและตัวอักษร "พุทธสมาคม" จัดสร้างขึ้นใน "พิธีจักรพรรดิมหาพุทธาภิเษก" ครั้งยิ่งใหญ่ในประวัติศาสตร์ ณ พระวิหารหลวงพ่อพระพุทธชินราช วัดพระศรีรัตนมหาธาตุวรมหาวิหาร (วัดใหญ่) จังหวัดพิษณุโลก เมื่อวันที่ 19-20 มกราคม พ.ศ. 2515

พิธีจักรพรรดิมหาพุทธาภิเษก ปี 2515 นับเป็นพิธีปลุกเสกระดับตำนานที่มีพระเกจิอาจารย์ผู้ทรงอภิญญาทั่วประเทศรวม 108 รูป นั่งปรกปลุกเสกตลอดคืน อาทิ:
• หลวงพ่อกวย ชุตินฺธโร วัดโฆสิตาราม ชัยนาท (ผู้โด่งดังในพิธีนี้)
• หลวงปู่โต๊ะ วัดประดู่ฉิมพลี กทม.
• หลวงพ่อเงิน วัดดอนยายหอม นครปฐม
• หลวงพ่อแดง วัดเขาบันไดอิฐ เพชรบุรี
• หลวงพ่อแพ วัดพิกุลทอง สิงห์บุรี
• หลวงพ่อทบ วัดชนแดน เพชรบูรณ์
• หลวงพ่อมุ่ย วัดดอนไร่ สุพรรณบุรี ฯลฯ

พุทธคุณโดดเด่น:
• อำนาจบารมีและเมตตามหานิยม: เสริมสง่าราศี ความเป็นผู้นำ เจรจาการงานราบรื่น ผู้ใหญ่เอ็นดู
• แคล้วคลาดและคงกระพันชาตรี: พุทธคุณสายหลวงพ่อกวยและพิธีจักรพรรดิ คุ้มครองจากภยันตรายและอุบัติเหตุ
• โชคลาภและความสำเร็จ: หนุนดวงชะตาให้เจริญก้าวหน้าในหน้าที่การงานและการค้าขาย`,
    description: `Historic baked-clay Phra Nang Phaya amulet bearing the sacred Dharmachakra (Wheel of Dharma) and Buddhist Association emblem on the reverse, consecrated during the legendary B.E. 2515 (1972) "Chakkraphat Grand Consecration Ceremony" inside the Phra Buddha Chinnarat sanctuary of Wat Phra Si Rattana Mahathat (Wat Yai), Phitsanulok Province.

Held on January 19–20, B.E. 2515, the Chakkraphat ceremony is celebrated as one of the greatest unified consecrations of modern Thai history, empowered overnight by 108 top enlightened masters including:
- Luang Pho Kuay Chutintharo, Wat Kositaram, Chainat
- Luang Pu Toh, Wat Pradu Chimphli, Bangkok
- Luang Pho Ngern, Wat Don Yai Hom, Nakhon Pathom
- Luang Pho Daeng, Wat Khao Bandai It, Phetchaburi
- Luang Pho Pae, Wat Pikul Thong, Singburi
- Luang Pho Thob, Wat Chon Daen, Phetchabun
- Luang Pho Mui, Wat Don Rai, Suphanburi

Core Spiritual Virtues:
• Royal Charisma & Authority: Elevates leadership presence, smooths negotiations, and wins patronage.
• Chakkraphat Protection: Channels Luang Pho Kuay's renowned safeguarding against accidents and misfortune.
• Career & Business Victory: Propels steady advancement and overcoming of obstacles.`,
    description_zh: `全泰佛历2515年（1972年）最著名的国级大型法会圣物：彭世洛府瓦帕西拉达纳玛哈泰大皇寺（成功佛本寺）“帝王大法会”（Phithi Chakkraphat）古法烧造南帕亚女王佛，背面压印神圣法轮印与泰国佛教协会徽记。

此场佛历2515年1月19–20日举行之帝王大法会享誉全泰，恭请108位当代顶尖宗师通宵加持，包括：
- 瓦库喜达兰寺龙婆贵（此场法会最具传奇加持力之圣僧）
- 瓦巴鲁清批寺龙普多
- 瓦冬亚宏寺龙婆银
- 瓦考班代益寺龙婆登
- 瓦匹坤通寺龙婆培
- 瓦冲丹寺龙婆拓
- 瓦冬莱寺龙婆梅等一代名宿。

核心功效：
• 女王之尊与职场权威：提升个人气场与领导魅力，博得上司与客户信赖。
• 帝王级避险护身：承接龙婆贵神通法力，强力抵御车祸意外与小人暗算。
• 事业顺遂与突破瓶颈：助学业、官运与经商步步高升。`
  },
  {
    id: 1830,
    name_th: "เศียรพ่อแก่ บรมครู หลวงพ่อเปิ่น วัดบางพระ นครปฐม ปี 2540 ทันหลวงพ่อเปิ่น",
    name: "Pho Gae Hermit Ruesi Master Head Luang Pho Pern Wat Bang Phra B.E. 2540",
    name_zh: "佛统府瓦邦帕寺“伏虎罗汉”龙婆本佛历2540年鲁士波契老祖仙师首冠兰",
    slug: "sian-pho-gae-borom-khru-luang-pho-pern-wat-bang-phra-2540",
    category: "เครื่องราง",
    short: "Authentic Pho Gae (Hermit Ruesi) master head talisman B.E. 2540 by Luang Pho Pern, Wat Bang Phra, Nakhon Pathom. Blessed in person by the Tiger Monk.",
    description_th: `เศียรพ่อแก่ (บรมครูพระฤาษี) จัดสร้างและปลุกเสกเมื่อปี พ.ศ. 2540 โดย พระอุดมประชานาถ (หลวงพ่อเปิ่น ฐิตคุโณ) ยอดพระเกจิอาจารย์ผู้ทรงอภิญญาแห่งวัดบางพระ อำเภอนครชัยศรี จังหวัดนครปฐม (ทันยุคหลวงพ่อเปิ่นอธิษฐานจิตปลุกเสกด้วยตนเอง)

หลวงพ่อเปิ่น วัดบางพระ เป็นที่เคารพศรัทธาสูงสุดทั้งในไทยและต่างประเทศในฐานะพระเกจิอาจารย์สายสักยันต์และบรมครูฤาษี พ่อแก่ถือเป็นบรมครูสูงสุดแห่งสรรพวิชา ศิลปวิทยาการ เมตตามหานิยม และพลังตบะบารมี

พุทธคุณโดดเด่น:
• บรมครูคุ้มครองและหนุนดวง: มีครูบาอาจารย์ปกปักรักษา ปัดเป่าสิ่งชั่วร้าย คุณไสย และมนต์ดำ
• สติปัญญาและงานศิลป์: เสริมความสำเร็จแก่นักแสดง ศิลปิน พ่อค้าแม่ค้า และผู้ประกอบวิชาชีพเฉพาะทาง
• มหาอำนาจและเมตตามหานิยม: เสริมบารมีผู้คนเคารพยำเกรง เจรจาการงานราบรื่น`,
    description: `Authentic Sian Pho Gae (Great Hermit Ruesi Master Head) talisman, consecrated in B.E. 2540 (1997) by Phra Udom Prachanath (Luang Pho Pern Thitakuno), the legendary "Tiger Monk" of Wat Bang Phra, Nakhon Chai Si, Nakhon Pathom Province—personally blessed during Luang Pho Pern's lifetime.

Luang Pho Pern of Wat Bang Phra is universally revered across Thailand and Asia as the supreme master of sacred Sak Yant yantra traditions and Ruesi lineage. Pho Gae is honored as the ancestral teacher of wisdom, healing, performing arts, and esoteric guardianship.

Core Spiritual Virtues:
• Ancestral Master Protection: Surrounds the wearer with spiritual guardianship, repelling black magic, hexes, and ill intent.
• Wisdom & Creative Success: Inspires clarity, artistic mastery, and acclaim for performers, designers, and entrepreneurs.
• Authority & Metta: Bestows respectful presence and smooth business dealings.`,
    description_zh: `泰国佛统府瓦邦帕寺（Wat Bang Phra / 著名刺符名刹）“伏虎罗汉”龙婆本大师（Luang Pho Pern）于佛历2540年（1997年）生前亲自督造开光之“鲁士波契老祖仙师首”（Pho Gae）。

龙婆本大师以虎法刺符与鲁士法脉名扬全亚洲，生前亲制圣物极具收藏与灵验价值。在泰国法脉传统中，“波契老祖”乃一百零八法门、医药、演艺与智慧之大宗师。

核心功效：
• 祖师护体与驱邪辟煞：犹如高僧仙师随身庇佑，强力化解降头黑法、邪灵干扰与小人是非。
• 启迪智慧与灵感泉涌：极利演艺明星、设计师、学者及自由职业者提升灵感与口碑。
• 威信慑众与贵人扶助：增强个人威严与亲和力，令事业洽谈无往不利。`
  },
  {
    id: 1831,
    name_th: "เหรียญพระพุทธโสธร ปี 2508 วัดโสธรวราราม ฉะเชิงเทรา เนื้อทองแดง",
    name: "Luang Pho Sothorn Sacred Buddha Copper Coin Wat Sothorn B.E. 2508",
    name_zh: "北柳府瓦索通皇家大佛寺佛历2508年索通佛祖纯铜圣像纪念币",
    slug: "luang-pho-sothorn-copper-coin-wat-sothorn-chachoengsao-2508",
    category: "เหรียญพระ",
    short: "Vintage B.E. 2508 Luang Pho Sothorn copper medallion from Wat Sothorn Wararam, Chachoengsao. Revered nationwide for wealth, health & sincere wish granting.",
    description_th: `เหรียญพระพุทธโสธร (หลวงพ่อโสธร) วัดโสธรวรารามวรวิหาร จังหวัดฉะเชิงเทรา จัดสร้างขึ้นเมื่อปี พ.ศ. 2508 เนื้อทองแดงรมดำเก่าตามอายุกว่า 60 ปี

หลวงพ่อพุทธโสธรเป็นพระพุทธรูปศักดิ์สิทธิ์คู่บ้านคู่เมืองของภาคตะวันออกและแผ่นดินไทย ที่พุทธศาสนิกชนทั่วประเทศและชาวต่างชาติให้ความศรัทธาอย่างสูงสุด ขึ้นชื่อเรื่องความศักดิ์สิทธิ์ในการอธิษฐานขอพรให้สมหวัง ทั้งเรื่องการงาน การเงิน สุขภาพ และความปลอดภัย

เหรียญปี 2508 จัดเป็นเหรียญยุคเก่ามาตรฐานของวัดโสธรวรารามที่มีพุทธศิลป์งดงามคมชัดและทรงคุณค่ายิ่ง

พุทธคุณโดดเด่น:
• โภคทรัพย์และขอพรสมหวัง: บารมีหลวงพ่อโสธรหนุนนำความมั่งคั่ง ค้าขายรุ่งเรือง สมปรารถนาในคำอธิษฐานอันสุจริต
• สุขภาพและร่มเย็นเป็นสุข: ปัดเป่าโรคภัยไข้เจ็บ นำความสงบสุขมาสู่ครอบครัว
• แคล้วคลาดปลอดภัย: คุ้มครองการเดินทางและป้องกันภยันตรายทั้งปวง`,
    description: `Vintage Luang Pho Sothorn copper medallion minted in B.E. 2508 (1965) at Wat Sothorn Wararam Worawihan, Chachoengsao Province, featuring over 60 years of authentic natural patina.

Phra Phuttha Sothorn (Luang Pho Sothorn) is one of Thailand's five most sacred historic Buddha images, deeply venerated by Thai devotees and overseas collectors alike for miraculous wish fulfillment in career, commerce, health, and family safety.

The B.E. 2508 release is a classic vintage temple edition celebrated for crisp portraiture and enduring spiritual merit.

Core Spiritual Virtues:
• Righteous Wish Fulfillment & Wealth: Attracts honest commercial prosperity, steady cash flow, and heartfelt blessings.
• Health & Household Harmony: Comforts the mind, promotes physical well-being, and brings peace to the home.
• Travel & Life Safety: Shields against roadway mishaps and unforeseen misfortune.`,
    description_zh: `泰国五大古佛祖名刹之一——北柳府瓦索通皇家大佛寺（Wat Sothorn）于佛历2508年（1965年）官方督造之纯铜索通佛祖圣像纪念币，历经六十余年岁月沉淀，古铜包浆自然温润。

“索通佛祖”（Luang Pho Sothorn）被全泰与东南亚华人尊为“全泰最灵验的求财求子求健康神佛”，每日朝拜信众络绎不绝。

核心功效：
• 招正财偏财与诚心成愿：助生意兴隆、客源稳定，诚心祈求正业正愿极易灵验。
• 健康平安与合家和睦：驱除病晦之气，护佑家庭和顺、身心安康。
• 出入平安与避险挡灾：保佑旅途行车安全，化解突发危难。`
  },
  {
    id: 1832,
    name_th: "พระขุนแผนแสนสะท้านจิต (นะจับจิตฉับพลันรังสี) เนื้อผงสีเขียว หลวงพ่อชำนาญ วัดบางกุฎีทอง ปทุมธานี ปี 2548",
    name: "Phra Khun Phaen Saen Sathan Jit Green Powder Luang Pho Chamnan B.E. 2548",
    name_zh: "巴吞他尼府瓦邦古迪通寺龙婆禅南佛历2548年“惊心摄魂”绿圣粉坤平佛牌",
    slug: "phra-khun-phaen-saen-sathan-jit-luang-pho-chamnan-wat-bang-kudi-thong-2548",
    category: "พระขุนแผน",
    short: "Phra Khun Phaen Saen Sathan Jit B.E. 2548 in green sacred powder by Luang Pho Chamnan, Wat Bang Kudi Thong. Renowned for extreme Metta charm & success.",
    description_th: `พระขุนแผนแสนสะท้านจิต (ขุนแผนนะจับจิตฉับพลันรังสี) เนื้อผงสีเขียวมงคล จัดสร้างและปลุกเสกเมื่อปี พ.ศ. 2548 โดย พระมงคลวโรปการ (หลวงพ่อชำนาญ อุตฺตมปญฺโญ) แห่งวัดบางกุฎีทอง จังหวัดปทุมธานี

หลวงพ่อชำนาญเป็นพระเกจิอาจารย์สายรามัญผู้เรืองวิทยาคมแห่งเมืองปทุมธานี พระเครื่องและเครื่องรางของท่านได้รับความนิยมอย่างกว้างขวางทั้งในไทย ไต้หวัน ฮ่องกง และสิงคโปร์ ขุนแผนรุ่นนี้ผสมผงพุทธคุณ ผงนะจับจิต ผงว่านมหาเสน่ห์ 108 และมหายันต์ฉับพลันรังสี

พุทธคุณโดดเด่น:
• เมตตามหาเสน่ห์ชั้นสูง: "นะจับจิต" ดึงดูดใจผู้พบเห็น เจรจาค้าขายปิดดีลง่าย เป็นที่รักใคร่เอ็นดู
• โชคลาภและหน้าที่การงาน: หนุนดวงการงาน การเจรจาธุรกิจ และเสริมสิริมงคล
• แคล้วคลาดปลอดภัย: คุ้มครองจากภยันตรายและสิ่งอัปมงคลทั้งปวง`,
    description: `Phra Khun Phaen "Saen Sathan Jit" (Na Jap Jit Chap Phlan Rangsi) in auspicious green sacred powder, consecrated in B.E. 2548 (2005) by Phra Mongkol Waropakan (Luang Pho Chamnan Uttamapanyo) of Wat Bang Kudi Thong, Pathum Thani Province.

Luang Pho Chamnan is a premier Mon-lineage master renowned throughout Thailand, Taiwan, Hong Kong, and Singapore for potent Vedic and Mon-esoteric consecrations. Crafted from 108 attraction herbs, sacred "Na Jap Jit" heart-captivating powders, and empowered with the radiant Six-Color Aura yantra.

Core Spiritual Virtues:
• Captivating Charisma (Na Jap Jit): Radiates irresistible likability, smooths client persuasion, and nurtures romantic and social harmony.
• Commercial Success & Luck: Enhances negotiation outcomes, sales turnover, and career recognition.
• Protective Grace: Shields against malice, envy, and misfortune.`,
    description_zh: `巴吞他尼府瓦邦古迪通寺（Wat Bang Kudi Thong）著名孟族法脉宗师龙婆禅南（Luang Pho Chamnan）于佛历2548年（2005年）亲自主导督造之“惊心摄魂”（Saen Sathan Jit）绿肉圣粉坤平佛牌。

龙婆禅南大师是近代泰中港台新马藏家界公认的修为高深圣僧。本尊采用百种吉祥草药粉与大师独门“摄魂符粉”（Na Jap Jit）精制，呈温润翠绿色泽，并以六色佛光经咒加持。

核心功效：
• 极致摄心人缘与异性缘：散发令人过目不忘的亲和魅力，极利感情和合、公关谈判与客户成交。
• 事业腾飞与招财旺市：助职场得贵人赏识，经商财源广进。
• 护身避险与辟邪消灾：阻挡嫉妒小人与突发意外凶险。`
  },
  {
    id: 1833,
    name_th: "ขุนแผนมหาเสน่ห์เมียมาก หลวงพ่อเปา วัดสวนสำราญ สระบุรี ปี 2512",
    name: "Phra Khun Phaen Maha Saneh Mia Mak Luang Pho Pao Wat Suan Samran B.E. 2512",
    name_zh: "北标府瓦宣三兰寺龙婆保佛历2512年大魅力“妻妾满堂”人缘坤平佛牌",
    slug: "phra-khun-phaen-mia-mak-luang-pho-pao-wat-suan-samran-saraburi-2512",
    category: "พระขุนแผน",
    short: "Vintage B.E. 2512 Phra Khun Phaen Maha Saneh Mia Mak by Luang Pho Pao, Wat Suan Samran, Saraburi. Classic Metta attraction & business charm amulet.",
    description_th: `พระขุนแผนมหาเสน่ห์เมียมาก จัดสร้างและปลุกเสกเมื่อปี พ.ศ. 2512 โดย หลวงพ่อเปา แห่งวัดสวนสำราญ จังหวัดสระบุรี

เป็นพระขุนแผนยุคเก่าปีลึกที่มีชื่อเสียงในพื้นที่จังหวัดสระบุรีและภาคกลางด้านเมตตามหานิยมและมหาเสน่ห์อย่างเข้มขลัง สร้างจากมวลสารผงพุทธคุณ ผงอิทธิเจ และว่านมงคลทางเสน่ห์ 108 ชนิดตามตำรับโบราณ

พุทธคุณโดดเด่น:
• เมตตามหาเสน่ห์และมหานิยม: เสริมเสน่ห์ดึงดูดใจแก่ผู้พบเห็น เป็นที่รักใคร่เอ็นดูของคนรอบข้าง
• ค้าขายและเจรจาธุรกิจ: เรียกลูกค้าเข้าร้าน ปิดการขายง่าย งานบริการและการติดต่อสื่อสารราบรื่น
• แคล้วคลาดปลอดภัย: คุ้มครองจากภยันตรายและอุบัติเหตุทั้งปวง`,
    description: `Vintage Phra Khun Phaen "Maha Saneh Mia Mak" amulet, consecrated in B.E. 2512 (1969) by Luang Pho Pao of Wat Suan Samran, Saraburi Province.

A classic mid-century regional favorite in Central Thailand, crafted from ancient Itthije sacred powders and 108 traditional attraction herbs according to classic Saraburi esoteric lore.

Core Spiritual Virtues:
• Magnetic Metta & Attraction: Enhances personal charm, warmth, and popularity in social and romantic circles.
• Commercial Persuasion: Helps draw loyal customers, smooth service work, and close business deals effortlessly.
• Everyday Protection: Provides reliable safeguarding during travel and daily life.`,
    description_zh: `北标府瓦宣三兰寺（Wat Suan Samran）老一辈名僧龙婆保（Luang Pho Pao）于佛历2512年（1969年）督造之经典“大魅力妻妾满堂”人缘坤平佛牌。

此尊为北标府及泰国中部极具口碑的半世纪老坤平名品，采用古传伊提杰圣粉与108种招人缘吉祥草药压模制成，老料醇厚。

核心功效：
• 超强人缘与异性吸引：极大增强个人魅力与好感度，令周围人心生欢喜。
• 招客成交与商务顺畅：极利零售店铺、服务业与销售谈判，客户络绎不绝。
• 出入平安与避险护身：护佑日常出行顺遂无忧。`
  },
  {
    id: 1834,
    name_th: "พระนาคปรก ชุด ทองคำ 88% เงิน นวะโลหะ หลวงพ่อยิด วัดหนองจอก ประจวบคีรีขันธ์ ปี 2535",
    name: "Phra Nak Prok 3-Piece Set Solid Gold 88% Silver Nawa Loha Luang Pho Yid B.E. 2535",
    name_zh: "巴蜀府瓦农卓寺龙婆易佛历2535年七龙佛三尊珍藏套组（88%纯金、纯银、九宝铜）",
    slug: "phra-nak-prok-3-piece-set-gold-silver-nawa-luang-pho-yid-2535",
    category: "พระนาคปรก",
    short: "Rare B.E. 2535 Phra Nak Prok 3-piece collector set (88% Solid Gold, Solid Silver & Nawa Loha) by Luang Pho Yid, Wat Nong Jok, Prachuap Khiri Khan.",
    description_th: `พระนาคปรก ชุดกรรมการ 3 องค์ ครบชุด ประกอบด้วย เนื้อทองคำ (ทองคำ 88%), เนื้อเงิน, และเนื้อนวะโลหะ จัดสร้างและปลุกเสกเมื่อปี พ.ศ. 2535 โดย พระครูนิยุตธรรมสุนทร (หลวงพ่อยิด จนฺทสุวณฺโณ) แห่งวัดหนองจอก อำเภอกุยบุรี จังหวัดประจวบคีรีขันธ์

หลวงพ่อยิด วัดหนองจอก เป็นสุดยอดพระเกจิอาจารย์ผู้ทรงอภิญญาแห่งภาคตะวันตก เจ้าของตำนานปลัดขิกบินได้และวิชาคงกระพันชาตรีอันลือลั่น ชุดพระนาคปรก 3 เนื้อนี้จัดสร้างในจำนวนจำกัดอย่างยิ่ง โดยเฉพาะองค์เนื้อทองคำ 88% ที่เก็บรักษาครบชุดพร้อมเนื้อเงินและเนื้อนวะโลหะ สภาพสวยสมบูรณ์มาก

พุทธคุณโดดเด่น:
• คุ้มครองป้องกันภัยรอบด้าน (พระนาคปรก): พญานาคแผ่พังพานปกป้องคุ้มครองจากภัยพิบัติ อุบัติเหตุ และศัตรู
• มหาอุดและคงกระพันชาตรี: พุทธคุณสายตรงหลวงพ่อยิด วัดหนองจอก ป้องกันอาวุธและภยันตรายทั้งปวง
• โภคทรัพย์และบารมีครบชุด: เสริมความมั่งคั่ง วาสนา และความเป็นสิริมงคลสูงสุดทั้ง 3 โลหะมงคล`,
    description: `Rare collector 3-piece set of Phra Nak Prok (Seven-Headed Naga Protecting Buddha) amulets—comprising Solid Gold (88% purity), Solid Silver, and Nawa Loha (nine-metal alloy)—consecrated in B.E. 2535 (1992) by Luang Pho Yid Chandasuwanno of Wat Nong Jok, Kui Buri District, Prachuap Khiri Khan Province.

Luang Pho Yid was one of Western Thailand's most celebrated miracle-working masters, famous nationwide for his extraordinary meditation powers and legendary protective talismans. Complete intact 3-metal sets from B.E. 2535 containing the 88% solid gold piece are exceedingly scarce.

Core Spiritual Virtues:
• Seven-Fold Naga Shielding: Symbolizes the Naga King sheltering the Buddha, protecting against disasters, hostility, and misfortune.
• Invulnerability (Kong Grapan): Channels Luang Pho Yid's famous protective empowerment against physical danger.
• Noble Wealth & Prestige: The harmonious triad of Gold, Silver, and Nawa Loha attracts enduring wealth, fortune, and high status.`,
    description_zh: `极罕见全套珍藏三尊装：巴蜀府瓦农卓寺（Wat Nong Jok）“神通飞天巴拉吉宗师”龙婆易大师（Luang Pho Yid）于佛历2535年（1992年）亲自主导督造开光之七龙佛三色尊贵套组，内含：**88%纯金版、纯银版及九宝铜版**各一尊。

龙婆易大师为泰国西部公认修为深湛之神僧，生前以刀枪不入法门与飞天冠兰神迹名震全泰。佛历2535年铸造量极少，能完整集齐88%真金、纯银、九宝铜原套保存者极为稀缺，兼具极高宗教灵力与黄金贵金属收藏价值。

核心功效：
• 七龙护法挡灾避险：七头神龙展开龙盖庇护佛陀，强力抵御一切天灾人祸、小人暗算与意外危难。
• 龙婆易顶级护身法门：稳固气场，防利刃外伤与恶煞侵袭。
• 三宝聚财显赫尊荣：金银九宝铜三合一，催旺事业威望、正偏财运与家族福泽。`
  },
  {
    id: 1835,
    name_th: "พระพิฆเนศ พิธีบวงสรวง เวิลด์เทรดเซ็นเตอร์ รุ่นแรก ปี 2537 เนื้อทองแดง พิธีใหญ่",
    name: "Ganesha World Trade Center Inaugural Ceremony 1st Edition B.E. 2537 Copper",
    name_zh: "曼谷世贸中心（CentralWorld）佛历2537年第一期盛大祭祀开光铜质象神佛牌",
    slug: "ganesha-world-trade-center-1st-edition-bangkok-2537-copper",
    category: "พระพิฆเนศ",
    short: "Historic 1st Edition Ganesha minted for the B.E. 2537 World Trade Center (CentralWorld) Bangkok grand ceremony. Struck in copper for wisdom, success & commerce.",
    description_th: `เหรียญ/รูปหล่อพระพิฆเนศ รุ่นแรก พิธีบวงสรวงใหญ่ ณ ศูนย์การค้าเวิลด์เทรดเซ็นเตอร์ (เซ็นทรัลเวิลด์ ราชประสงค์ ในปัจจุบัน) กรุงเทพมหานคร เมื่อปี พ.ศ. 2537 เนื้อทองแดง

นับเป็นวัตถุมงคลรุ่นแรกอันเป็นประวัติศาสตร์ของการบวงสรวงเทวสถานย่านราชประสงค์ ซึ่งต่อมากลายเป็นจุดศูนย์รวมศรัทธาพระพิฆเนศและองค์เทพที่มีชื่อเสียงที่สุดแห่งหนึ่งของโลก พิธีบวงสรวงและพุทธาภิเษก-เทวาภิเษกจัดขึ้นอย่างยิ่งใหญ่ตามแบบแผนพราหมณ์หลวงและพระเกจิอาจารย์ชั้นนำในยุคนั้น

พุทธคุณโดดเด่น:
• ขจัดอุปสรรคและความสำเร็จ: พระพิฆเนศเป็นมหาเทพแห่งความสำเร็จ ช่วยคลี่คลายปัญหาและเปิดทางสู่ความก้าวหน้า
• สติปัญญาและงานสร้างสรรค์: ส่งเสริมการเรียน การสอบ ศิลปะวิทยาการ และธุรกิจการค้า
• โชคลาภและความเจริญรุ่งเรือง: หนุนดวงการเงิน การค้าขาย และความมั่งคั่งยั่งยืน`,
    description: `Historic 1st Edition Ganesha talisman struck in copper for the monumental B.E. 2537 (1994) inaugural shrine consecration ceremony at the World Trade Center (now CentralWorld) at Ratchaprasong Intersection, Bangkok.

This inaugural edition marks the historic spiritual foundation of one of Asia's most famous Ganesha shrines in central Bangkok. Consecrated through an elaborate grand ceremony uniting royal Brahmin Vedic rituals with esteemed Buddhist masters of the era.

Core Spiritual Virtues:
• Remover of Obstacles & Victory: Lord Ganesha clears stubborn career, business, and creative roadblocks to ensure smooth breakthroughs.
• Wisdom & Artistic Acclaim: Supports students, executives, creators, and professionals seeking sharp intellect and inspiration.
• Commercial Prosperity: Fosters thriving business trade and abundant financial growth.`,
    description_zh: `极具历史意义之第一期圣物：曼谷市中心拉差帕颂（Ratchaprasong）世贸中心广场（即现今著名的CentralWorld中央世界商业中心象神庙）于佛历2537年（1994年）首次举行盛大祭祀奠基大典时督造的第一期铜质象神（Ganesha）圣物。

拉差帕颂象神庙如今已成全亚洲乃至全球信众祈愿事业与智慧的最著名圣地，而佛历2537年第一期正是其建庙之初由皇家婆罗门祭司与当代高僧联合开光的首批历史遗珍，极具纪念与灵验价值。

核心功效：
• 扫除万难与成就事业：象神乃印度教与东南亚公认的“障碍破除之神”，助学业、职场与经商突破重重阻碍。
• 启迪智慧与艺术才华：极利设计创意、演艺公关、学者与考运祈福。
• 招财纳福与生意兴隆：汲取曼谷黄金商圈福地灵气，催旺商业客源与财富进益。`
  },
  {
    id: 1836,
    name_th: "พระสมเด็จ 118 ปี วัดระฆังโฆสิตาราม พิมพ์ใหญ่ ปี 2533",
    name: "Phra Somdej 118 Years Wat Rakang Phim Yai B.E. 2533",
    name_zh: "曼谷瓦拉康皇家佛寺佛历2533年阿赞多圆寂118周年纪念大模崇迪佛牌",
    slug: "phra-somdej-118-years-wat-rakang-phim-yai-2533",
    category: "พระสมเด็จ",
    short: "Authentic Phra Somdej 118th Anniversary of Somdej Toh, Wat Rakang, B.E. 2533. Classic Phim Yai mold made with sacred Wat Rakang powders (no box).",
    description_th: `พระสมเด็จวัดระฆังโฆสิตาราม รุ่นอนุสรณ์ 118 ปี แห่งการมรณภาพของเจ้าประคุณสมเด็จพระพุฒาจารย์ (โต พรหมรังสี) จัดสร้างและประกอบพิธีมหาพุทธาภิเษก ณ พระอุโบสถวัดระฆังโฆสิตาราม กรุงเทพมหานคร เมื่อปี พ.ศ. 2533

องค์นี้เป็น "พิมพ์ใหญ่" มาตรฐานนิยมของรุ่น 118 ปี เนื้อผงพุทธคุณสีขาวนวลผสมผงเก่าพระสมเด็จวัดระฆังและผงวิเศษรุ่น 100 ปี / 108 ปี (ไม่มีกล่อง) ถือเป็นพระตระกูลสมเด็จวัดระฆังสายตรงที่มีประวัติการจัดสร้างชัดเจนและได้รับความนิยมสูง

พุทธคุณโดดเด่น:
• เมตตามหานิยมและบารมี: สืบสานบารมีสมเด็จพระพุฒาจารย์ (โต) เสริมสง่าราศีและเป็นที่เมตตาของคนรอบข้าง
• หน้าที่การงานและโชคลาภ: หนุนดวงชะตาให้เจริญก้าวหน้า การค้าขายและการเงินมั่นคง
• แคล้วคลาดปลอดภัย: คุ้มครองป้องกันภยันตราย อุบัติเหตุ และสิ่งอัปมงคลทั้งปวง`,
    description: `Authentic Phra Somdej Wat Rakang amulet from the "118th Memorial Anniversary" (118 Pi) of Somdej Phra Phutthachan (Toh Phromrangsi), consecrated in B.E. 2533 (1990) inside the historic main ordination hall of Wat Rakang Kositaram, Bangkok.

This piece is the classic Large Mold (Phim Yai), crafted from sacred white Buddhist powders blended with preserved ancient Wat Rakang powder remnants from the revered B.E. 2515 (100 Pi) and B.E. 2523 (108 Pi) batches (offered without original box).

Core Spiritual Virtues:
• Imperial Compassion & Dignity: Carries the timeless Wat Rakang blessing of Somdej Toh for harmonious relationships and noble reputation.
• Career & Financial Stability: Supports steady upward progression, reliable trade, and enduring prosperity.
• All-Around Protection: Shields against travel perils, sudden crises, and negative energies.`,
    description_zh: `全泰崇迪佛牌发源祖庭——曼谷瓦拉康皇家佛寺（Wat Rakang）于佛历2533年（1990年）为纪念亚赞多大师圆寂118周年而隆重督造之“118周年经典大模（Phim Yai）”崇迪佛牌（无原盒）。

此期圣粉掺入了瓦拉康寺历代珍藏之100周年（佛历2515年）与108周年（佛历2523年）老崇迪圣粉残料压模，于瓦拉康大雄宝殿由全国百余位高僧联合盛大开光，血脉正统，品相庄严。

核心功效：
• 瓦拉康至尊人缘与威望：承接崇迪鼻祖亚赞多大师福泽，提升个人声望与贵人运。
• 事业稳固与财源绵长：助职场晋升、商业谈判顺利及正财稳健增长。
• 佛王全方庇佑：护佑日常出入平安，化解凶险灾煞。`
  },
  {
    id: 1837,
    name_th: "พระปิดตา ซุ้มกอ รัศมียาว เนื้อว่านชานหมาก หลวงปู่คำพันธ์ โฆษปัญโญ วัดธาตุมหาชัย ปี 2518 (ชำรุดเล็กน้อย)",
    name: "Phra Pidta Sum Kor Long Rays Wahn Chan Mak Luang Pu Khamphan B.E. 2518",
    name_zh: "那空拍侬府瓦塔玛哈猜寺龙普康潘佛历2518年长光环槟榔渣圣粉掩面必打佛",
    slug: "phra-pidta-sum-kor-ratsami-yao-luang-pu-khamphan-wat-that-mahachai-2518",
    category: "พระปิดตา",
    short: "Rare early B.E. 2518 Phra Pidta Sum Kor in sacred herbal & betel powder by Luang Pu Khamphan, Wat That Mahachai, Nakhon Phanom (minor wear).",
    description_th: `พระปิดตา พิมพ์ซุ้มกอ รัศมียาว เนื้อว่านผสมชานหมาก จัดสร้างและปลุกเสกเมื่อปี พ.ศ. 2518 โดย พระสุนทรธรรมากร (หลวงปู่คำพันธ์ โฆสปัญโญ) อริยสงฆ์ผู้ทรงอภิญญาแห่งวัดธาตุมหาชัย อำเภอปลาปาก จังหวัดนครพนม

เป็นพระปิดตายุดแรกๆ ที่หายากยิ่งของหลวงปู่คำพันธ์ สร้างจากเนื้อว่านยา 108 ชนิดผสมชานหมากเสกของหลวงปู่ มีพุทธศิลป์ซุ้มกอและเส้นรัศมีโดยรอบอันเป็นเอกลักษณ์ (องค์นี้มีร่องรอยชำรุดเล็กน้อยตามอายุพระเกือบ 50 ปี แต่ยังคงความเข้มขลังสมบูรณ์)

พุทธคุณโดดเด่น:
• โภคทรัพย์และเมตตามหานิยม: พุทธคุณสายหลวงปู่คำพันธ์เด่นด้านโชคลาภ ค้าขาย และเมตตาเป็นที่รักใคร่
• แคล้วคลาดและคุ้มครองภัย: ป้องกันภยันตราย อุบัติเหตุ และคุณไสยมนต์ดำ
• ความสงบและสติปัญญา: เสริมสมาธิและพลังใจในการฝ่าฟันอุปสรรคชีวิต`,
    description: `Rare early-era Phra Pidta "Sum Kor Long Rays" (Ratsami Yao) amulet, molded from sacred 108 herbs and consecrated betel quid (Wahn Chan Mak), blessed in B.E. 2518 (1975) by Luang Pu Khamphan Kosapanyo of Wat That Mahachai, Nakhon Phanom Province.

Luang Pu Khamphan was one of Northeastern Thailand's most revered meditation saints, famous for auspicious earthen and herbal creations along the Mekong valley. This scarce B.E. 2518 piece displays the distinctive Sum Kor arch and radiating aura lines (exhibits minor natural edge wear consistent with nearly 50 years of age).

Core Spiritual Virtues:
• Wealth & Commercial Goodwill: Channels Luang Pu Khamphan's renowned grace for steady fortune, smooth commerce, and loyal supporters.
• Spiritual & Physical Protection: Shields against accidents, dark magic, and malicious interference.
• Inner Calm & Clarity: Inspires mindfulness and resilience through challenging decisions.`,
    description_zh: `泰东北一代禅修圣僧：那空拍侬府瓦塔玛哈猜寺（Wat That Mahachai）龙普康潘大师（Luang Pu Khamphan）于佛历2518年（1975年）早期亲手督造之“松哥长光环”草药槟榔渣圣粉掩面必打佛。

龙普康潘大师为泰东北极具传奇色彩的高僧，其早期佛历2518年手工圣粉作品存世极其稀少。本尊融合108种深山圣草药与大师亲嚼加持之神圣槟榔渣压制，法相外围饰有标志性放射状佛光纹路（因近五十年岁月留有轻微天然边缘磕痕，原汁原味）。

核心功效：
• 招财聚宝与人缘顺遂：承接龙普康潘大师福泽，旺生意买卖、守财防漏及贵人相助。
• 避险护身与辟邪消煞：强力阻挡意外灾厄、黑法邪术与负能量干扰。
• 定心增智与稳健前行：安定心神，助在复杂商业环境中做出明智抉择。`
  },
  {
    id: 1838,
    name_th: "พระสมเด็จ หินพระธาตุเขาสามร้อยยอด ประจวบคีรีขันธ์ เจ้าคุณธงชัย วัดไตรมิตร เสก",
    name: "Phra Somdej Sacred Relic Stone Khao Sam Roi Yot Chao Khun Thongchai",
    name_zh: "巴蜀府三百峰圣舍利石崇迪佛牌（曼谷金佛寺昭坤通猜大师加持）",
    slug: "phra-somdej-hin-phra-that-sam-roi-yot-chao-khun-thongchai",
    category: "พระสมเด็จ",
    short: "Phra Somdej carved from sacred Khao Sam Roi Yot relic stone, Prachuap Khiri Khan, consecrated by Somdej Phra Maharatchamongkhonmuni (Chao Khun Thongchai).",
    description_th: `พระสมเด็จ แกะสลักจาก "หินพระธาตุเขาสามร้อยยอด" จังหวัดประจวบคีรีขันธ์ อธิษฐานจิตปลุกเสกโดย สมเด็จพระมหารัชมงคลมุนี (ท่านเจ้าคุณธงชัย ธมฺมธโช) วัดไตรมิตรวิทยารามวรวิหาร กรุงเทพมหานคร

"หินพระธาตุเขาสามร้อยยอด" เป็นหินกายสิทธิ์ธรรมชาติที่พบในถ้ำศักดิ์สิทธิ์บนเทือกเขาสามร้อยยอด มีพลังธาตุบริสุทธิ์และความศักดิ์สิทธิ์ในตัวเองตามธรรมชาติ เชื่อกันว่าเกิดจากพลังบารมีแห่งพระอริยสงฆ์ในอดีตกาล เมื่อนำมาแกะเป็นองค์พระสมเด็จและผ่านการปลุกเสกจากเจ้าคุณธงชัย จึงเปี่ยมด้วยพุทธคุณอันยิ่งใหญ่

พุทธคุณโดดเด่น:
• ปรับสมดุลพลังชีวิตและสุขภาพ: หินพระธาตุช่วยดูดซับพลังงานลบ เสริมพลังบวกและสุขภาพร่างกายให้แข็งแรง
• โชคลาภและความสำเร็จ: บารมีเจ้าคุณธงชัยช่วยหนุนดวงชะตา การงานรุ่งเรือง ชนะอุปสรรคดั่งผ้ายันต์เลสเตอร์
• แคล้วคลาดและคุ้มครองภัย: ป้องกันภูติผีปีศาจ อาถรรพ์ และภัยอันตรายทั้งปวง`,
    description: `Phra Somdej amulet carved from authentic "Hin Phra That Khao Sam Roi Yot" (Sacred Relic Stone of Mount Sam Roi Yot) from Prachuap Khiri Khan Province, consecrated by Somdej Phra Maharatchamongkhonmuni (Chao Khun Thongchai) of Wat Traimit Witthayaram, Bangkok.

"Hin Phra That Khao Sam Roi Yot" is a revered natural mineral formed in sacred mountain caverns, prized across Thailand and Southeast Asia for its natural purifying energy and relic-like mineral patterns. Combined with the world-famous victory and fortune blessings of Chao Khun Thongchai, it forms an extraordinary talisman of vitality and triumph.

Core Spiritual Virtues:
• Elemental Vitality & Cleansing: Absorbs negative energy, relieves stress, and supports physical wellness.
• Victory & Fortune Blessing: Channels Chao Khun Thongchai's celebrated grace for career breakthroughs, business luck, and championship success.
• Natural Sanctuary Shield: Guards against malevolent influences and travel hazards.`,
    description_zh: `巴蜀府三百峰国家圣山出土天然“舍利圣石”（Hin Phra That Khao Sam Roi Yot）雕刻崇迪佛牌，并恭请曼谷金佛寺（Wat Traimit）世界闻名之胜战高僧——昭坤通猜（Chao Khun Thongchai / 颂德帕玛哈拉查蒙坤穆尼）大师亲自开光加持。

“三百峰舍利圣石”乃形成于古老修行山洞中的天然奇石，本身蕴含纯净矿石磁场与历代修行者灵气，素以调理气场、净化负能与招福闻名。经昭坤通猜大师加持后，更添“胜战必赢、鸿运当头”之无上威德。

核心功效：
• 净化负能与身心康泰：天然舍利石吸纳晦气、舒缓压力，助气血调和与精力充沛。
• 胜战鸿运与事业飞跃：承接昭坤通猜大师闻名全球的胜利福报，助商战凯旋、财运亨通。
• 辟邪镇宅与出入平安：天然石灵与佛力双重护持，阻隔一切凶险煞气。`
  },
  {
    id: 1839,
    name_th: "พระสมเด็จหลังเสือ วัดศีลขันธาราม อ่างทอง ปี 2513 ท่านเจ้าคุณนรฯ เสก",
    name: "Phra Somdej Lang Suea Tiger Seal Wat Silakhantharam B.E. 2513 Chao Khun Nor",
    name_zh: "红统府瓦西拉坎塔兰寺佛历2513年背面虎印崇迪佛牌（周冠罗亲尊加持）",
    slug: "phra-somdej-lang-suea-wat-silakhantharam-ang-thong-2513-chao-khun-nor",
    category: "พระสมเด็จ",
    short: "Authentic B.E. 2513 Phra Somdej Lang Suea (Tiger Seal Reverse), Wat Silakhantharam, Ang Thong. Consecrated by enlightened Arahant monk Chao Khun Nor.",
    description_th: `พระสมเด็จหลังรูปเสือ (พระสมเด็จหลังเสือ) วัดศีลขันธาราม จังหวัดอ่างทอง จัดสร้างเมื่อปี พ.ศ. 2513

ความสำคัญระดับตำนานของพระชุดนี้คือ ได้รับเมตตาจาก พระธัมมวิตักโกภิกขุ (ท่านเจ้าคุณนรฯ / พระยานรรัตนราชมานิต) อริยสงฆ์ผู้บริสุทธิ์แห่งวัดเทพศิรินทราวาส กรุงเทพมหานคร อธิษฐานจิตปลุกเสกให้เป็นกรณีพิเศษเมื่อปี พ.ศ. 2513 (ซึ่งเป็นปีสุดท้ายก่อนท่านเจ้าคุณนรฯ มรณภาพในปี 2514)

ด้านหน้าเป็นพิมพ์พระสมเด็จมาตรฐานสวยงาม ด้านหลังประทับตรา "รูปเสือ" อันทรงพลัง ซึ่งเป็นสัญลักษณ์ของมหาอำนาจบารมีและสายตรงวัดศีลขันธาราม จัดเป็นพระสายเจ้าคุณนรฯ ยอดนิยมที่มีความเข้มขลังและราคาย่อมเยา

พุทธคุณโดดเด่น:
• มหาอำนาจและบารมี (หลังเสือ): เสริมตบะเดชะ ความน่าเกรงขาม เหมาะสำหรับผู้นำ ผู้บริหาร และผู้ปกครองคน
• แคล้วคลาดและนิรันตราย: บารมีท่านเจ้าคุณนรฯ คุ้มครองให้ปลอดภัยจากอุบัติเหตุและภยันตรายทั้งปวง
• เมตตามหานิยมและโชคลาภ: จิตบริสุทธิ์แห่งพระอริยสงฆ์หนุนนำความเจริญรุ่งเรืองและความสงบสุขในชีวิต`,
    description: `Authentic Phra Somdej "Lang Suea" (Tiger Emblem Reverse) amulet from Wat Silakhantharam, Ang Thong Province, created in B.E. 2513 (1970).

This classic release holds immense historical prestige as it was personally consecrated by the pure enlightened Arahant monk Chao Khun Nor (Phra Dhamma Vitakko / Phraya Norarat Ratchamanit) of Wat Thepsirintrawat, Bangkok, in B.E. 2513—the final blessed year before his passing.

The obverse portrays a refined classic Phra Somdej silhouette, while the reverse features the commanding embossed Tiger emblem, unifying Phra Somdej grace with fierce executive authority.

Core Spiritual Virtues:
• Tiger Authority & Leadership: Strengthens command presence, institutional respect, and deterrence against rivals.
• Chao Khun Nor Protection: Channels the pure enlightened shield of Chao Khun Nor against accidents and peril.
• Serenity & Prosperity: Fosters karmic stability, trustworthy relationships, and steady good fortune.`,
    description_zh: `红统府瓦西拉坎塔兰寺（Wat Silakhantharam）于佛历2513年（1970年）督造之著名“背面虎印崇迪佛牌”（Phra Somdej Lang Suea）。

此期圣物在泰国藏家界享有崇高地位，原因在于它获得了公认证得大阿罗汉圣果的曼谷瓦贴素林佛寺传奇圣僧——周冠罗大师（Chao Khun Nor / 帕昙玛维塔果）于佛历2513年（大师圆寂前最后一年）亲身入定开光加持！

正面为经典庄严崇迪法相，背面压印威猛“老虎法印”，将崇迪的慈悲圆满与百兽之王的权威震慑力完美融合，是周冠罗大师法脉中极具性价比的传世名品。

核心功效：
• 虎威震慑与权威统御：增强领袖气场与威严，令竞争对手与宵小退避，极利管理者与创业者。
• 周冠罗纯净护身避险：承接大阿罗汉至清定力，强力抵御车祸意外与突发灾煞。
• 福慧双增与事业顺遂：净除业障霉运，助事业稳健腾飞、合家安康。`
  }
];

async function run() {
  const existingSlugs = new Set(JSON.parse(fs.readFileSync('existing_slugs.json', 'utf8')));
  const batchSlugs = new Set();

  for (const item of PRODUCTS_TO_PUBLISH) {
    if (!item.slug || !/^[a-z0-9-]+$/.test(item.slug)) {
      throw new Error(`Invalid slug for ID ${item.id}: "${item.slug}"`);
    }
    if (existingSlugs.has(item.slug) || batchSlugs.has(item.slug)) {
      throw new Error(`Duplicate slug detected for ID ${item.id}: "${item.slug}"`);
    }
    batchSlugs.add(item.slug);

    const thaiRegex = /[\u0E00-\u0E7F]/;
    if (thaiRegex.test(item.name) || thaiRegex.test(item.short) || thaiRegex.test(item.description)) {
      throw new Error(`Thai characters found in English fields for ID ${item.id}`);
    }
    if (item.short.length > 160) {
      throw new Error(`Short summary > 160 chars (${item.short.length}) for ID ${item.id}`);
    }
  }

  console.log(`Validation passed! Publishing ${PRODUCTS_TO_PUBLISH.length} products...`);
  const now = new Date().toISOString();
  let successCount = 0;

  for (const item of PRODUCTS_TO_PUBLISH) {
    const { error } = await supabase
      .from('products')
      .update({
        name_th: item.name_th,
        name: item.name,
        name_zh: item.name_zh,
        slug: item.slug,
        category: item.category,
        short: item.short,
        description_th: item.description_th,
        description: item.description,
        description_zh: item.description_zh,
        published: true,
        updated_at: now
      })
      .eq('id', item.id);

    if (error) {
      console.error(`[ERROR] ID ${item.id} (${item.slug}) failed:`, error.message);
    } else {
      console.log(`[SUCCESS] ✓ ID ${item.id} published: "${item.slug}"`);
      successCount++;
    }
  }

  console.log(`\nDone! Published ${successCount}/${PRODUCTS_TO_PUBLISH.length} products.`);
}

run();
