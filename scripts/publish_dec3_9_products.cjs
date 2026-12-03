const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://vipqvizivfzkjdqeuyhu.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZpcHF2aXppdmZ6a2pkcWV1eWh1Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc5MTQ2NzEwMSwiZXhwIjoyMTA3MDQzMTAxfQ.o9d6axLEXcs5CwEeHLGQN32N6Dsp0I7W9bcWYCu8X-0';
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const PRODUCTS_TO_PUBLISH = [
  {
    id: 1840,
    name_th: "เหรียญหล่อฉลุ หลวงพ่อแพ รุ่นเสาร์ 5 เนื้อทองแดงรมดำ วัดพิกุลทอง สิงห์บุรี ปี 2523",
    name: "Luang Pho Pae Openwork Cast Medallion Sao 5 Wat Pikul Thong B.E. 2523",
    name_zh: "信武里府瓦匹坤通寺龙婆培佛历2523年“周六吉祥五”镂空浇铸圣像铜牌",
    slug: "luang-pho-pae-chalu-sao-5-coin-wat-pikul-thong-2523-copper",
    category: "เหรียญเกจิ",
    short: "Vintage openwork cast medallion of Luang Pho Pae, Wat Pikul Thong, Singburi, consecrated on Sao 5 auspicious day B.E. 2523 in darkened copper.",
    description_th: `เหรียญหล่อฉลุลาย หลวงพ่อแพ เขมังกโร (พระธรรมมุนี) รุ่นเสาร์ 5 เนื้อทองแดงรมดำ จัดสร้างและปลุกเสกเมื่อปี พ.ศ. 2523 ณ วัดพิกุลทอง อำเภอท่าช้าง จังหวัดสิงห์บุรี

หลวงพ่อแพ วัดพิกุลทอง เป็นหนึ่งในสุดยอดพระเกจิอาจารย์ระดับแนวหน้าของเมืองไทยที่ได้รับความศรัทธาอย่างสูงจากทั้งชาวไทยและชาวจีน-สิงคโปร์-มาเลเซีย รุ่นนี้จัดสร้างในฤกษ์มหามงคล "เสาร์ 5" (วันเสาร์ ขึ้น 5 ค่ำ เดือน 5) ซึ่งเป็นฤกษ์ที่แข็งแกร่งที่สุดในทางพุทธาคม

พุทธศิลป์หล่อฉลุลายกนกโปร่งงดงามคลาสสิก ผิวทองแดงรมดำเดิมตามอายุกว่า 45 ปี

พุทธคุณโดดเด่น:
• แคล้วคลาดและคงกระพันชาตรี: ฤกษ์เสาร์ 5 คุ้มครองป้องกันภยันตราย อุบัติเหตุ และอาวุธทั้งปวง
• เมตตามหานิยมและโชคลาภ: พุทธคุณสายหลวงพ่อแพเด่นด้านการค้าขาย การเงิน และผู้ใหญ่เมตตาอุปถัมภ์
• อำนาจบารมีและความเจริญรุ่งเรือง: หนุนดวงชะตาให้มั่นคงและก้าวหน้าในหน้าที่การงาน`,
    description: `Vintage openwork cast medallion (Rian Lor Chalu) of Luang Pho Pae Khemanakaro, "Sao 5" Edition, consecrated in B.E. 2523 (1980) at Wat Pikul Thong, Singburi Province.

Luang Pho Pae of Wat Pikul Thong is one of Thailand's most globally revered 20th-century masters, widely venerated across Thailand, Singapore, Malaysia, and Hong Kong. Cast in darkened copper and consecrated on the rare, ultra-potent "Sao 5" lunar alignment (5th waxing moon on a Saturday in the 5th lunar month), famed for peak spiritual potency.

The intricate openwork filigree framing the master's portrait displays classic mid-era craftsmanship with over 45 years of natural aged patina.

Core Spiritual Virtues:
• Sao 5 Shielding & Protection: Guards against road accidents, physical dangers, and negative energies.
• Commercial Fortune & Metta: Channels Luang Pho Pae's renowned blessings for steady business growth and loyal patronage.
• Career Stability & Prestige: Supports leadership respect and steady progress.`,
    description_zh: `全泰闻名之顶级高僧：信武里府瓦匹坤通寺（Wat Pikul Thong）龙婆培大师（Luang Pho Pae）于佛历2523年（1980年）“吉祥周六五”（Sao 5）绝佳吉日亲自主导开光之镂空浇铸法相铜牌。

龙婆培大师在泰国、新加坡、马来西亚与中港台藏家界享有至高声誉。泰国法脉传统中，“周六五”（泰历五月上弦初五逢星期六）乃最适合加持护身与招财圣物之超强吉祥星象。本尊采用精致镂空花纹铸造，古铜黑皮包浆醇厚自然。

核心功效：
• 周六五超强避险护身：强力抵御意外事故、凶险与突发危难。
• 龙婆培招牌招财与人缘：助生意兴隆、财运稳固及贵人提携。
• 事业威望与顺遂腾飞：稳固职场地位，化解工作阻碍。`
  },
  {
    id: 1841,
    name_th: "พระผงของขวัญ รุ่นแรก หลวงปู่เย็น วัดสระเปรียญ ชัยนาท ปี 2534",
    name: "Phra Phong Khong Khwan 1st Edition Luang Pu Yen Wat Sa Prian B.E. 2534",
    name_zh: "猜纳府瓦萨比安寺龙普彦佛历2534年第一期“赐福礼物”圣粉佛牌",
    slug: "phra-phong-khong-khwan-1st-edition-luang-pu-yen-wat-sa-prian-2534",
    category: "พระผง",
    short: "1st Edition Phra Phong Khong Khwan (Gift Amulet) B.E. 2534 by Luang Pu Yen, Wat Sa Prian, Chainat. Infused with sacred P-shaped (Toh Por) lore.",
    description_th: `พระผงของขวัญ รุ่นแรก จัดสร้างและปลุกเสกเมื่อปี พ.ศ. 2534 โดย หลวงปู่เย็น ทานรโต แห่งวัดสระเปรียญ อำเภอสรรคบุรี จังหวัดชัยนาท

หลวงปู่เย็น วัดสระเปรียญ เป็นยอดพระเกจิอาจารย์ผู้ทรงอภิญญาแห่งเมืองชัยนาท ผู้สืบทอดสายวิชาจากหลวงพ่อกวยและเจ้าของตำนาน "ตัว พ. พาน มหัศจรรย์" อันลือลั่น พระผงของขวัญรุ่นแรกนี้สร้างตามแบบฉบับพระผงของขวัญวัดปากน้ำ โดยผสมผงพุทธคุณศักดิ์สิทธิ์ ผงวิเศษ และมวลสารมงคลของหลวงปู่เย็น

พุทธคุณโดดเด่น:
• โภคทรัพย์และค้าขายคล่องตัว: เด่นด้านการค้าขาย เรียกลูกค้า และความเจริญรุ่งเรืองด้านการเงิน
• เมตตามหานิยมและอุปถัมภ์: เป็นที่รักใคร่เอ็นดูของคนรอบข้างและผู้บังคับบัญชา
• แคล้วคลาดปลอดภัย: คุ้มครองป้องกันภยันตราย อุบัติเหตุ และสิ่งชั่วร้าย`,
    description: `1st Edition Phra Phong Khong Khwan (Sacred Gift Powder Amulet), consecrated in B.E. 2534 (1991) by Luang Pu Yen Thanarato of Wat Sa Prian, Sankhaburi District, Chainat Province.

Luang Pu Yen was one of Chainat's most respected miracle-working masters, widely celebrated for his sacred "P" (Por Phan) blessings and close spiritual lineage connections in Chainat. Modeled after the classic Wat Paknam Gift Buddha iconography, this 1st edition batch was pressed from Luang Pu Yen's own consecrated holy powders.

Core Spiritual Virtues:
• Commercial Fortune & Prosperity: Attracts loyal customers, steady business revenue, and unexpected financial opportunities.
• Gentle Metta & Patronage: Cultivates warm goodwill and supportive relationships in work and daily life.
• All-Around Protection: Shields against travel hazards and unforeseen misfortune.`,
    description_zh: `猜纳府瓦萨比安寺（Wat Sa Prian）传奇神僧龙普彦大师（Luang Pu Yen）于佛历2534年（1991年）亲手督造之第一期“赐福礼物”（Phra Phong Khong Khwan）圣粉佛牌。

龙普彦大师为猜纳府公认修为深湛之高僧，与当地法脉名宿龙婆贵同享盛名，并以神奇“พ字神符”闻名全泰。本尊依循经典白榄礼物佛法相，采用大师亲制神圣经粉压模开光，品相端庄。

核心功效：
• 招财旺市与生意顺遂：助店铺招揽客源、财源滚滚、事业稳步发展。
• 慈爱人缘与贵人相助：增进亲和力，易得长辈上司赏识与扶助。
• 避险护身保平安：庇佑出行安全，化解日常灾厄。`
  },
  {
    id: 1842,
    name_th: "พระปิดตา ท้องอุ เนื้อชินตะกั่ว หลังจาร เจ้าคุณผล วัดหนัง กทม. ปี 2509",
    name: "Phra Pidta Thong U Lead Alloy Hand-Inscribed Chao Khun Phon Wat Nang B.E. 2509",
    name_zh: "曼谷瓦囊皇家佛寺昭坤蓬佛历2509年肚刻“乌”字锡铅合金掩面必打佛（背有手刻符）",
    slug: "phra-pidta-thong-u-chin-takuah-chao-khun-phon-wat-nang-2509",
    category: "พระปิดตา",
    short: "Classic B.E. 2509 Phra Pidta 'Thong U' cast in lead alloy with hand-inscribed yantra on reverse by Chao Khun Phon, Wat Nang, Bangkok.",
    description_th: `พระปิดตา พิมพ์ท้องอุ (มีอักขระยันต์ตัวอุที่หน้าท้อง) เนื้อชินตะกั่ว ด้านหลังมีรอยจารอักขระยันต์ด้วยลายมือ จัดสร้างและปลุกเสกเมื่อปี พ.ศ. 2509 โดย พระสุนทรศีลสมาจาร (เจ้าคุณผล คังคโชโต) อดีตเจ้าอาวาสวัดหนังราชวรวิหาร กรุงเทพมหานคร

เจ้าคุณผล เป็นศิษย์เอกสายตรงของ หลวงปู่เอี่ยม วัดหนัง ปรมาจารย์พระปิดตาเบญจภาคีอันดับ 1 ของเมืองไทย พระปิดตาเนื้อชินตะกั่วรุ่นนี้หล่อผสมชนวนตะกั่วเก่าของหลวงปู่เอี่ยม พร้อมจารมือด้านหลังอย่างเข้มขลัง ผิวมีคราบไขตะกั่วธรรมชาติสวยงาม

พุทธคุณโดดเด่น:
• มหาอุดและคงกระพันชาตรี: สืบสานสายวิชาหลวงปู่เอี่ยม วัดหนัง ป้องกันอาวุธ ของมีคม และอุบัติเหตุร้ายแรง
• มหาลาภและรักษทรัพย์: ปิดทวารทั้งเก้า กักเก็บทรัพย์สินเงินทองไม่ให้รั่วไหล
• กันคุณไสยและสิ่งอัปมงคล: ปัดเป่าภูติผีปีศาจและมนต์ดำทั้งปวง`,
    description: `Classic Phra Pidta "Thong U" (featuring the sacred "U" yantra embossed on the abdomen), cast in sacred Chin Takuah lead alloy with authentic hand-inscribed yantra etchings on the reverse, consecrated in B.E. 2509 (1966) by Chao Khun Phon (Phra Sunthorn Sila Samachar) of Wat Nang Ratchaworawihan, Bangkok.

Chao Khun Phon was the foremost direct disciple of the legendary Luang Pu Iam of Wat Nang—creator of Thailand's #1 antique lead Phra Pidta. Cast with consecrated lead alloy blended with antique remnants from Luang Pu Iam's era and finished with natural aged lead bloom.

Core Spiritual Virtues:
• Maha-Ud & Invulnerability: Preserves the legendary Wat Nang defense shield against weapons, physical harm, and road accidents.
• Wealth Retention & Fortune: Seals away financial leaks while supporting steady commercial earnings.
• Evil Repulsion: Wards off dark witchcraft, jealousy, and negative entities.`,
    description_zh: `曼谷吞武里著名皇家名刹瓦囊佛寺（Wat Nang）昭坤蓬（Chao Khun Phon）于佛历2509年（1966年）亲手铸造之“肚脐乌字印”（Thong U）锡铅合金掩面必打佛，背面带有大师亲手刻符。

昭坤蓬大师乃全泰五大古老必打佛之首——瓦囊寺龙普严大师的唯一正统亲传大弟子。此尊融合龙普严遗留之古老符片铅料熔铸，表面自然泛出近六十年历史铅霜包浆。

核心功效：
• 顶级避险与刀枪不入：承袭瓦囊寺数百年护身绝学，强力阻挡利刃伤害与重大意外。
• 守财聚宝与防漏财：封闭九窍守住财库，避免破财损耗。
• 辟邪消煞降魔：彻底隔绝降头黑法与阴邪干扰。`
  },
  {
    id: 1843,
    name_th: "พระขุนแผน ไม้กาฝากรัก แก้วสารพัดนึก ผงเก่าวัดบ้านกร่าง ปี 2558 มหาสุรศักดิ์ หลวงพ่อฟู ปลุกเสก",
    name: "Phra Khun Phaen Kafak Rak Ban Krang Powder B.E. 2558 Maha Surasak Luang Pho Foo",
    name_zh: "素攀武里府瓦班康古佛粉混合爱木寄生粉佛历2558年“如意宝珠”坤平佛牌（马哈苏拉萨、龙婆福联合开光）",
    slug: "phra-khun-phaen-kafak-rak-ban-krang-powder-2558-maha-surasak",
    category: "พระขุนแผน",
    short: "Phra Khun Phaen B.E. 2558 made from sacred Kafak Rak mistletoe & ancient Wat Ban Krang powder. Blessed by Phra Maha Surasak, Luang Pho Foo & Phra Palat Wichai.",
    description_th: `พระขุนแผน ไม้กาฝากรัก แก้วสารพัดนึก เนื้อผงเก่าวัดบ้านกร่าง จัดสร้างขึ้นเมื่อปี พ.ศ. 2558

รวมสุดยอดมวลสารอาถรรพ์ด้านเมตตามหาเสน่ห์และโภคทรัพย์ ได้แก่ ผงไม้กาฝากรัก (กาฝากที่ขึ้นบนต้นรัก ซึ่งหายากและเชื่อว่ามีฤทธิ์ทางเมตตาความรักเป็นเลิศ), ผงแก้วสารพัดนึก, และผงแตกหักของพระขุนแผนกรุวัดบ้านกร่าง จังหวัดสุพรรณบุรี

ผ่านพิธีพุทธาภิเษกโดยพระเกจิอาจารย์ชื่อดังแห่งยุค ได้แก่ พระมหาสุรศักดิ์ วัดประดู่พระอารามหลวง, หลวงพ่อฟู วัดบางสมัคร, และพระปลัดวิชัย วัดสันติวิหาร

พุทธคุณโดดเด่น:
• เมตตามหาเสน่ห์และแก้วสารพัดนึก: เสริมเสน่ห์ดึงดูดใจแก่ผู้พบเห็น อธิษฐานขอพรเรื่องงานและความรักได้ดั่งใจ
• โชคลาภและค้าขาย: ผงเก่าวัดบ้านกร่างและกาฝากรักหนุนดวงการค้าขาย เจรจาปิดดีลสำเร็จ
• แคล้วคลาดปลอดภัย: คุ้มครองจากภยันตรายและอุบัติเหตุ`,
    description: `Phra Khun Phaen "Kafak Rak Kaew Saraphat Nuek" consecrated in B.E. 2558 (2015), crafted from rare sacred Kafak Rak (mistletoe parasitic wood grown on a Love Tree), wish-granting mineral powder, and authentic pulverized fragments of antique Wat Ban Krang Phra Khun Phaen from Suphanburi.

Blessed in a grand consecration ceremony by three celebrated contemporary masters: Phra Maha Surasak (Wat Pradu), Luang Pho Foo (Wat Bang Samak), and Phra Palat Wichai (Wat Santiwihan).

Core Spiritual Virtues:
• Magnetic Charm & Wish Fulfillment: Kafak Rak wood is prized in Thai lore for natural attraction, romantic harmony, and winning affection.
• Commercial Persuasion: Supports smooth negotiations, retail sales, and client trust.
• Protective Heritage: Infused with ancient Wat Ban Krang powder for everyday safety.`,
    description_zh: `佛历2558年（2015年）集合多种顶级圣料督造之“如意宝珠”坤平佛牌。

核心圣料汇聚素攀武里府百年古塔名宝——**瓦班康古塔坤平老碎粉**、极难寻觅之天然招情缘神木“爱树寄生木粉”（Kafak Rak）以及如意宝珠矿粉。并恭请当代三大名僧：瓦巴鲁寺马哈苏拉萨、瓦邦沙玛寺龙婆福、瓦桑提威汉寺帕巴拉威猜联合开光加持。

核心功效：
• 超强人缘与有求必应：爱树寄生木在泰国法脉中极具催旺桃花与人缘魅力之效，助心愿顺遂。
• 商务顺畅与招财旺市：增进说服力与客户缘，促成合作签约。
• 古塔圣粉护佑平安：承接瓦班康古佛避险底蕴，保佑出行安康。`
  },
  {
    id: 1844,
    name_th: "หุ่นพยนต์ ก้านลาน หลวงปู่ชัชวาลย์ วัดบ้านปูน อยุธยา ปี 2562 สร้าง 199 ตน",
    name: "Hun Payon Kan Lan Woven Palm Rib Luang Pu Chatchawan Wat Ban Pun B.E. 2562",
    name_zh: "大城府瓦班奔寺龙普差差万佛历2562年古法编织贝叶梗魂魄勇护法灵偶（限量仅199尊）",
    slug: "hun-payon-kan-lan-luang-pu-chatchawan-wat-ban-pun-2562-199-pcs",
    category: "เครื่องราง",
    short: "Rare hand-woven Kan Lan (palm-leaf rib) Hun Payon B.E. 2562 by Luang Pu Chatchawan, Wat Ban Pun, Ayutthaya. Strictly limited to 199 pieces.",
    description_th: `หุ่นพยนต์สานจาก "ก้านใบลาน" (ก้านลาน) จัดสร้างและปลุกเสกเดี่ยวอย่างเข้มขลังเมื่อปี พ.ศ. 2562 โดย หลวงปู่ชัชวาลย์ (หลวงปู่ชัช) แห่งวัดบ้านปูน อำเภอพระนครศรีอยุธยา จังหวัดพระนครศรีอยุธยา สร้างจำนวนจำกัดเพียง 199 ตนเท่านั้น

หลวงปู่ชัชวาลย์ เป็นพระเกจิอาจารย์สายกรุงเก่าผู้สืบสานตำรับวิชาการผูกหุ่นพยนต์สายอยุธยาโบราณ โดยนำก้านลานศักดิ์สิทธิ์มาสานถักขึ้นรูปเป็นหุ่นพยนต์ทีละตน พันด้วยด้ายสายสิญจน์มงคลและผงพุทธคุณ แล้วปลุกเสกเรียกอาการ 32 ให้ทำหน้าที่เสมือนองครักษ์พิทักษ์รักษาผู้บูชา

พุทธคุณโดดเด่น:
• องครักษ์พิทักษ์กายและเฝ้าบ้าน: คุ้มครองป้องกันภัยอันตราย อุบัติเหตุ โจรผู้ร้าย และคอยเฝ้าทรัพย์สิน
• กันคุณไสยและภูติผีปีศาจ: สยบมนต์ดำ อาถรรพ์ และพลังงานลบไม่ให้เข้าใกล้
• เมตตาค้าขายและเตือนภัย: ช่วยเรียกลูกค้าเข้าร้านและช่วยเตือนภัยล่วงหน้าในยามคับขัน`,
    description: `Rare hand-woven Hun Payon guardian effigy crafted from sacred Kan Lan (palm-leaf manuscript ribs) and consecrated in B.E. 2562 (2019) by Luang Pu Chatchawan of Wat Ban Pun, Ayutthaya Province—strictly limited to only 199 hand-crafted pieces.

Following the authentic ancient Ayutthaya esoteric tradition, each effigy is individually hand-braided from palm ribs, bound with consecrated white sacred thread (Sai Sin), and empowered to act as a vigilant spiritual bodyguard for its keeper and household.

Core Spiritual Virtues:
• Vigilant Spiritual Bodyguard: Protects against physical danger, theft, accidents, and guards home or shop assets.
• Anti-Witchcraft Shield: Repels black magic, ill wishes, and malevolent spirits.
• Business Protection: Helps attract trustworthy patrons while warning of hidden dangers.`,
    description_zh: `极罕见手工限量圣物：大城府瓦班奔寺（Wat Ban Pun）古法传承名僧龙普差差万大师（Luang Pu Chatchawan）于佛历2562年（2019年）亲手编织开光之“贝叶梗魂魄勇”（Hun Payon），全泰严格限量仅督造199尊。

严格遵循大城王朝古老秘法，每一尊皆以抄写佛经之神圣贝叶梗手工逐一编结成人形，缠绕开光圣线并入灵性护法经咒，如同忠心耿耿的隐形保镖。

核心功效：
• 贴身护法与看家守财：忠心守护主人，防范盗贼、小人暗害与突发意外。
• 破除降头与阻绝阴邪：强力反弹黑法巫术与不洁煞气。
• 护佑商铺与招引善客：守护营业场所平安，助客源稳健增长。`
  },
  {
    id: 1845,
    name_th: "ชูชกเรียกทรัพย์ หลวงปู่แผ้ว ปวโร วัดรางหมัน นครปฐม ปี 2553 เนื้อทองแดง",
    name: "Chu Chok Wealth Talisman Luang Pu Phaeo Wat Rang Man B.E. 2553 Copper",
    name_zh: "佛统府瓦朗曼寺龙普飘（帕瓦罗）佛历2553年纯铜招财“徐祝老人”冠兰",
    slug: "chu-chok-wealth-talisman-luang-pu-phaeo-wat-rang-man-2553-copper",
    category: "เครื่องราง",
    short: "Authentic Chu Chok wealth & debt-collection talisman B.E. 2553 by Luang Pu Phaeo Pawaro, Wat Rang Man, Nakhon Pathom. Struck in copper.",
    description_th: `ชูชกเรียกทรัพย์ เนื้อทองแดง จัดสร้างและปลุกเสกเมื่อปี พ.ศ. 2553 โดย พระราชมงคลวชิราคม (หลวงปู่แผ้ว ปวโร) ยอดพระอริยสงฆ์แห่งวัดประชาราษฎร์บำรุง (วัดรางหมัน) อำเภอกำแพงแสน จังหวัดนครปฐม

หลวงปู่แผ้ว ปวโร ได้รับการยกย่องว่าเป็น "เทพเจ้าแห่งเมืองกำแพงแสน" ผู้มีพลังจิตอันบริสุทธิ์และเข้มขลัง เครื่องราง "ชูชก" ถือเป็นยอดแห่งเครื่องรางด้านการขอ การทวงหนี้ และการเรียกทรัพย์สินเงินทอง

พุทธคุณโดดเด่น:
• เรียกทรัพย์และทวงหนี้: เด่นด้านการขอความช่วยเหลือ การกู้ยืมสินเชื่อ การเจรจาขอรับเงิน และการทวงหนี้สินได้สำเร็จ
• ค้าขายและโชคลาภ: มีกินมีใช้ไม่ขาดสาย ดึงดูดเงินทองและลูกค้าเข้าร้าน
• แคล้วคลาดปลอดภัย: พุทธคุณสายตรงหลวงปู่แผ้ว วัดรางหมัน คุ้มครองป้องกันภยันตรายทั้งปวง`,
    description: `Authentic Chu Chok wealth-attracting talisman cast in copper, consecrated in B.E. 2553 (2010) by Luang Pu Phaeo Pawaro of Wat Pracharat Bamrung (Wat Rang Man), Kamphaeng Saen, Nakhon Pathom Province.

Venerated as the "Deity of Kamphaeng Saen," Luang Pu Phaeo is celebrated nationwide for miraculous protective and auspicious blessings. In Thai amulet tradition, Chu Chok is the premier talisman for successful requests, debt recovery, loan approvals, and steady financial inflow.

Core Spiritual Virtues:
• Wealth Attraction & Debt Recovery: Helps collect overdue debts, secure bank loans, and gain favorable approvals.
• Unceasing Abundance: Ensures continuous sustenance, brisk sales, and steady income.
• Luang Pu Phaeo Protection: Carries the master's famed safeguarding against accidents and misfortune.`,
    description_zh: `佛统府甘烹碧“活财神圣僧”瓦朗曼寺（Wat Rang Man）龙普飘大师（Luang Pu Phaeo）于佛历2553年（2010年）亲自主导开光之纯铜“徐祝老人”（Chu Chok）招财冠兰。

龙普飘大师修为高洁，被泰国民众尊为近代避险与招财宗师。在泰国冠兰传统中，“徐祝老人”以极强的“讨债、求助、守财与不愁吃穿”灵验度著称。

核心功效：
• 强力招财与追回欠款：极利商业追款、银行贷款审批、商务谈判求助与争取预算。
• 丰衣足食与财源不断：寓意财富只进不出，店铺生意兴隆。
• 龙普飘正统避险护航：抵御意外凶险，保佑出行平安。`
  },
  {
    id: 1846,
    name_th: "เหรียญหล่อฉีด เจ้าสัว หลวงปู่ทิม วัดพระขาว อยุธยา ปี 2537 เนื้อโลหะกะหลั่ยเงิน",
    name: "Chao Sua Cast Medallion Luang Pu Tim Wat Phra Khao B.E. 2537 Silver Plated",
    name_zh: "大城府瓦帕考寺“肥添”龙普添佛历2537年镀银浇铸版“周索”富豪靠山佛牌",
    slug: "chao-sua-cast-medallion-luang-pu-tim-wat-phra-khao-2537-silver-plated",
    category: "เหรียญพระ",
    short: "Classic B.E. 2537 Chao Sua (Tycoon) cast medallion in silver-plated alloy by Luang Pu Tim, Wat Phra Khao, Ayutthaya. Famous for wealth & Metta.",
    description_th: `เหรียญหล่อฉีดพิมพ์เจ้าสัว เนื้อโลหะกะหลั่ยเงิน จัดสร้างและปลุกเสกเมื่อปี พ.ศ. 2537 โดย พระครูสังวรสมณกิจ (หลวงปู่ทิม อตฺตสนฺโต) อดีตเจ้าอาวาสวัดพระขาว อำเภอบางบาล จังหวัดพระนครศรีอยุธยา

หลวงปู่ทิม วัดพระขาว เป็นพระอริยสงฆ์ผู้เปี่ยมด้วยเมตตาบารมีแห่งกรุงศรีอยุธยา เจ้าของตำนานชานหมากเสกและพระเครื่องสายเมตตามหาลาภ เหรียญหล่อพิมพ์ "เจ้าสัว" รุ่นนี้จำลองพุทธศิลป์จากเหรียญเจ้าสัววัดกลางบางแก้วอันเลื่องชื่อ สื่อถึงความมั่งคั่งร่ำรวยระดับมหาเศรษฐี

พุทธคุณโดดเด่น:
• เจ้าสัวมหาเศรษฐี: หนุนดวงการเงิน การลงทุน และการค้าขายให้ร่ำรวยมั่งคั่ง
• เมตตามหานิยมชั้นสูง: พุทธคุณสายตรงหลวงปู่ทิม วัดพระขาว ผู้คนรักใคร่เมตตา มีผู้ใหญ่คอยอุปถัมภ์
• แคล้วคลาดปลอดภัย: คุ้มครองป้องกันภยันตราย อุบัติเหตุ และสิ่งอัปมงคลทั้งปวง`,
    description: `Classic Chao Sua (Tycoon of Siam) cast medallion in silver-plated alloy, consecrated in B.E. 2537 (1994) by Phra Khru Sangwon Samanakit (Luang Pu Tim Attasanto) of Wat Phra Khao, Bang Ban District, Ayutthaya Province.

Luang Pu Tim of Wat Phra Khao was one of Ayutthaya's most beloved compassionate saints, celebrated across Thailand for wealth and Metta blessings. Modeled after the iconic Chao Sua (Millionaire) Buddha silhouette, this B.E. 2537 edition channels prosperity, honorable patronage, and steady fortune.

Core Spiritual Virtues:
• Tycoon Prosperity (Chao Sua): Supports booming business returns, wise investments, and financial security.
• Gentle Compassion (Metta): Channels Luang Pu Tim's signature warmth to attract loyal clients and supportive mentors.
• Protective Grace: Shields the wearer from travel hazards and misfortune.`,
    description_zh: `大城府著名慈悲圣僧——瓦帕考寺（Wat Phra Khao）“肥添”龙普添大师（Luang Pu Tim Attasanto）于佛历2537年（1994年）亲自主导督造之镀银浇铸版“周索”富豪靠山佛牌。

龙普添大师是大城府德高望重的圣僧，一生慈悲济世，以招财法门与加持圣物极度灵验著称。“周索”（Chao Sua）在泰语中意为“巨商大贾 / 富豪靠山”，法相庄严富贵。

核心功效：
• 富豪靠山强力招财：助正财偏财稳步增长、投资获利与生意做大做强。
• 至尊慈爱与贵人靠山：承接大师慈悲磁场，易获长辈、大客户与贵人全力相助。
• 出入平安与逢凶化吉：护佑日常生活与商务出行顺遂安康。`
  },
  {
    id: 1847,
    name_th: "พระขุนแผน หลังลายผ้า หลวงพ่อชำนาญ วัดบางกุฎีทอง ปทุมธานี ปี 2552 เนื้อดิน",
    name: "Phra Khun Phaen Cloth-Texture Back Luang Pho Chamnan B.E. 2552 Baked Clay",
    name_zh: "巴吞他尼府瓦邦古迪通寺龙婆禅南佛历2552年古法陶土布纹背坤平佛牌",
    slug: "phra-khun-phaen-cloth-back-luang-pho-chamnan-wat-bang-kudi-thong-2552",
    category: "พระขุนแผน",
    short: "Phra Khun Phaen in sacred baked clay with classic cloth-weave back (Lang Lai Pha) B.E. 2552 by Luang Pho Chamnan, Wat Bang Kudi Thong, Pathum Thani.",
    description_th: `พระขุนแผน เนื้อดินเผา หลังลายผ้า จัดสร้างและปลุกเสกเมื่อปี พ.ศ. 2552 โดย พระมงคลวโรปการ (หลวงพ่อชำนาญ อุตฺตมปญฺโญ) วัดบางกุฎีทอง จังหวัดปทุมธานี

องค์พระจัดสร้างตามตำรับพระกรุโบราณ เนื้อดินเผาผสมผงพุทธคุณและดินศักดิ์สิทธิ์ ด้านหลังกดพิมพ์ด้วยลายผ้าดิบโบราณ (หลังลายผ้า) อันเป็นเอกลักษณ์คลาสสิกของพระขุนแผนเมืองสุพรรณและกรุงเก่า ปลุกเสกด้วยวิชามหาเสน่ห์เมตตาและแคล้วคลาดสายรามัญของหลวงพ่อชำนาญ

พุทธคุณโดดเด่น:
• เมตตามหานิยมและมหาเสน่ห์: เสริมเสน่ห์ความนิยมชมชอบ เจรจาการงานราบรื่น ผู้คนรักใคร่เอ็นดู
• โชคลาภและค้าขาย: เรียกลูกค้า ส่งเสริมความก้าวหน้าในหน้าที่การงานและธุรกิจ
• แคล้วคลาดและคงกระพัน: คุ้มครองจากอุบัติเหตุ ภยันตราย และสิ่งอัปมงคล`,
    description: `Phra Khun Phaen molded in sacred baked clay featuring the classic antique cloth-weave impression on the reverse (Lang Lai Pha), consecrated in B.E. 2552 (2009) by Luang Pho Chamnan Uttamapanyo of Wat Bang Kudi Thong, Pathum Thani Province.

Crafted in the classic antique crypt tradition from baked sacred clay blended with temple powders, pressed onto coarse woven cloth on the reverse to evoke ancient Suphanburi and Ayutthaya heritage amulets. Empowered with Luang Pho Chamnan's renowned Mon-lineage Metta and protective chants.

Core Spiritual Virtues:
• Classic Metta & Attraction: Enhances interpersonal charm, romantic harmony, and warm public reception.
• Trade & Career Momentum: Draws steady customers and favors professional advancement.
• Protective Shielding: Safeguards against accidents and negative energies.`,
    description_zh: `巴吞他尼府瓦邦古迪通寺名僧龙婆禅南（Luang Pho Chamnan）于佛历2552年（2009年）亲自主导督造之古法陶土“布纹背”（Lang Lai Pha）坤平佛牌。

本尊仿效素攀武里与大城古塔老坤平制法，采用天然圣土混合寺院经粉烧造，背面压印经典古布纹理，古朴典雅，并由龙婆禅南大师以孟族秘传人缘与护身法门开光。

核心功效：
• 经典人缘与魅力提升：增强亲和力与异性好感，人际沟通顺畅融洽。
• 招客旺市与事业进展：助零售生意兴旺、谈单顺利与职场晋升。
• 避险护身保平安：抵御突发意外与小人是非。`
  },
  {
    id: 1848,
    name_th: "กระต่ายมงคล หลวงพ่อศิระ วัดพระธาตุแช่แห้ง น่าน ปี 2554",
    name: "Auspicious Rabbit Talisman Luang Pho Sira Wat Phra That Chae Haeng B.E. 2554",
    name_zh: "难府瓦帕塔柴亨皇家古寺（兔年本命圣刹）龙婆西拉佛历2554年吉祥玉兔冠兰",
    slug: "auspicious-rabbit-talisman-wat-phra-that-chae-haeng-nan-2554",
    category: "เครื่องราง",
    short: "Auspicious Rabbit (Year of the Rabbit) talisman B.E. 2554 consecrated by Luang Pho Sira at Wat Phra That Chae Haeng, Nan—Thailand's sacred Rabbit Zodiac temple.",
    description_th: `เครื่องราง "กระต่ายมงคล" (นักษัตรประจำปีเถาะ) จัดสร้างและปลุกเสกเมื่อปี พ.ศ. 2554 (ปีเถาะ) ณ วัดพระธาตุแช่แห้ง พระอารามหลวง จังหวัดน่าน โดย หลวงพ่อศิระ และคณะสงฆ์สายล้านนา

"วัดพระธาตุแช่แห้ง" เป็นพระธาตุประจำปีเกิดของคนเกิด "ปีเถาะ" (ปีกระต่าย) ที่ศักดิ์สิทธิ์และมีชื่อเสียงที่สุดในประเทศไทย การบูชากระต่ายมงคลจากวัดพระธาตุแช่แห้งถือเป็นสิริมงคลสูงสุดทั้งสำหรับผู้ที่เกิดปีเถาะเพื่อหนุนดวงชะตาแก้ปีชง และสำหรับบุคคลทั่วไปเพื่อเสริมเมตตาโชคลาภ

พุทธคุณโดดเด่น:
• หนุนดวงชะตาและแก้ปีชง (ปีเถาะ): บารมีพระธาตุแช่แห้งช่วยปัดเป่าเคราะห์กรรม เสริมดวงชะตาให้ราบรื่นตลอดปี
• เมตตามหานิยมและเสน่ห์: กระต่ายเป็นสัญลักษณ์แห่งความอ่อนโยน เป็นที่รักใคร่เอ็นดูของผู้คนและผู้ใหญ่
• โชคลาภและความร่มเย็นเป็นสุข: นำความสงบสุข ความอุดมสมบูรณ์ และโชคลาภมาสู่ผู้บูชา`,
    description: `Auspicious Rabbit Zodiac talisman consecrated in B.E. 2554 (2011, the Year of the Rabbit) by Luang Pho Sira at Wat Phra That Chae Haeng Royal Monastery, Nan Province.

Wat Phra That Chae Haeng is universally revered in Thai and Lanna Buddhist tradition as the sacred pilgrimage pagoda for those born in the Year of the Rabbit. Bearing this consecrated rabbit talisman brings auspicious alignment, smooths karmic obstacles, and invokes gentle Lanna blessings for both Rabbit-year natives and all devotees.

Core Spiritual Virtues:
• Zodiac Alignment & Fortune Boost: Harmonizes life luck, dispels bad-year obstacles, and invites steady progress.
• Gentle Metta & Likability: Symbolizes grace and kindness, fostering harmonious family life and friendly business dealings.
• Abundance & Peace: Attracts calm prosperity and daily safety.`,
    description_zh: `泰北难府第一皇家名刹——瓦帕塔柴亨佛寺（Wat Phra That Chae Haeng，全泰公认之“生肖属兔本命圣塔古刹”）龙婆西拉（Luang Pho Sira）于佛历2554年（2011年辛卯兔年）亲自主导督造开光之“吉祥玉兔”冠兰圣物。

在泰国兰纳佛教传统中，瓦帕塔柴亨佛塔乃十二生肖中“属兔者”一生必朝拜之本命圣寺。佩戴此尊圣塔玉兔，不仅能为属兔人士化太岁、补运势，更能为所有信众带来温润柔和的好人缘与顺遂福报。

核心功效：
• 属兔转运与化解太岁冲煞：承接圣塔佛光庇佑，破除流年不顺与事业阻碍。
• 温润人缘与贵人喜爱：玉兔象征祥和敏锐，助家庭和睦、人际融洽。
• 招财纳福与平安顺遂：引动稳定财源，护佑四季安康。`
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
