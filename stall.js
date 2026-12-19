/* ================= v24 巷尾的小攤（2026-12-19）=================
   長篇新模式：阿姨去德國看兒子，你幫她顧八個晚上的關東煮。
   聽客人說話 → 從話裡聽出他今晚想吃什麼 → 夾料、舀湯、加佐料 → 客人之間的事會慢慢連起來。
   畫面：像素場景＋高解析光影（景深、燈暈、雨），鏡頭從客人的臉俯仰到鍋子。
   入口 window.Stall.open()；存檔 cityGlimmer.stall.v1 */
(() => {
'use strict';
const KEY = 'cityGlimmer.stall.v1', CG = () => window.__cg || {};
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
const load = () => { try { return Object.assign({ n: 0, v: 0, tr: {}, keep: [], gr: 0, tot: 0, done: 0, best: 0 }, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { return { n: 0, v: 0, tr: {}, keep: [], gr: 0, tot: 0, done: 0, best: 0 }; } };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { } };
let D = load();

/* ================= 料 ================= */
const IT = {
  radish: ['白蘿蔔', '鍋裡煮最久的。筷子一碰就斷，不用咬。'], egg: ['滷蛋', '滷了兩天，一顆就很有飽足感。'], tofu: ['油豆腐', '吸滿了湯，軟的，一口一個。'],
  tenp: ['甜不辣', '甜甜的，小孩都先夾這個。'], mixue: ['米血', '糯米和豬血蒸的，很有嚼勁。'], cab: ['高麗菜捲', '全是菜，很清爽，也好咬。'],
  corn: ['玉米', '本身就甜，要用手拿著啃。'], mush: ['香菇', '曬過太陽的。厚厚一朵，越嚼越香。'], pouch: ['福袋', '豆皮包著冬粉和豬絞肉，很頂飽。'] };
const IDS = ['radish', 'egg', 'tofu', 'tenp', 'mixue', 'cab', 'corn', 'mush', 'pouch'];
const CO = { none: '不加', sauce: '甜辣醬', cel: '芹菜末', pep: '白胡椒' };

/* ================= 客人 ================= */
const WHO = {
  jie: { n: '小傑', r: '外送員' }, lin: { n: '林小姐', r: '護理師' }, man: { n: '小曼', r: '國三生' }, xu: { n: '許老師', r: '退休' },
  guo: { n: '阿國', r: '計程車司機' }, chen: { n: '陳先生', r: '上班族' }, di: { n: '阿蒂', r: '看護' }, aunt: { n: '阿姨', r: '攤子的主人' } };
/* 一句前面加 * 是旁白；[表情]放在最前面：n 平常 s 難過 h 笑 d 低頭 t 累 w 驚訝。
   w:{it 想吃的, no 不能吃的, br 湯量[低,高], co 佐料} */
const FULL = [.78, 1], MID = [.42, .86], LOW = [0, .48], ANY = [.08, 1];
const V = {
  jie1: { who: 'jie', in: ['*機車停在騎樓外，引擎沒熄。他整個人都在滴水。', '[t]老闆……咦，換人喔？阿姨呢？', '[n]去德國看兒子？哇，那很遠耶。'],
    ch: [['先擦一下吧，毛巾給你', '[h]謝謝。哇，乾的。我今天第一次碰到乾的東西。', 1], ['要吃什麼？', '[n]喔，對，我看一下。', 0]],
    ask: ['[t]我八分鐘後要去取下一單。', '[n]給我不用嚼的，我用吞的就好。湯少一點，喝不完。'], w: { it: ['radish', 'tofu', 'cab'], br: LOW },
    great: ['[w]欸，三口就沒了。', '[h]這個蘿蔔根本是用喝的。我還剩五分鐘可以坐著。'], ok: ['[n]嗯，好吃。這個要嚼一下，沒關係，我快一點。'], off: ['[t]呃……我可能要打包一半，來不及。'],
    out: ['*他把零錢排成一排放在檯面上，安全帽一扣，又衝進雨裡。'] },
  lin1: { who: 'lin', in: ['*她的口罩拉到下巴，臉頰兩邊各有一道壓痕。', '[t]還有在賣嗎？……太好了。', '[t]我剛剛才想到，我從早上七點到現在，只喝過兩口水。'],
    ch: [['先喝杯溫水', '*她一口氣喝完，把杯子推回來。你又倒了一杯。', 1], ['醫院很忙？', '[t]嗯。忙到我剛剛刷悠遊卡，刷的是識別證。', 0]],
    ask: ['[t]湯可以多一點嗎？滿到會灑出來也沒關係。', '[n]料隨便……軟一點、香一點的。我沒力氣咬。'], w: { it: ['radish', 'mush', 'tofu', 'cab'], no: ['mixue'], br: FULL },
    great: ['*她兩隻手捧著碗，喝了很久都沒有放下來。', '[h]我都忘記肚子裡有東西是什麼感覺了。'], ok: ['[n]好喝。……可以再加一點湯嗎？謝謝。'], off: ['[t]嗯……我先喝湯就好，料我慢慢來。'],
    out: ['[n]我姓林，在轉角那間醫院。', '*她走的時候在招牌前站了一下，拍了張照片。'] },
  man1: { who: 'man', in: ['*國中生，書包比人還寬。她先看價目表，再看自己手上的銅板。', '[n]我可以坐這裡等人嗎？我爸加班，會晚一點。', '*她攤開講義，沒有寫，在旁邊畫你的鍋子。'],
    ch: [['假裝沒看到她在畫', '*過了一會兒，她把講義轉過來一點，剛好讓你看得到。', 1], ['畫得很像耶', '[w]啊！沒有啦，我在算數學。', 1]],
    ask: ['[n]我有四十五塊。', '[h]想吃甜的。可以用手拿的最好，這樣左手還能畫。'], w: { it: ['corn', 'tenp'], br: ANY, co: 'sauce', coSoft: 1 },
    great: ['[h]玉米！我可以啃一排一排的，很整齊。', '*講義邊邊多了一根玉米，顆粒一顆一顆都有畫。'], ok: ['[n]好吃。嗯，這個要用筷子，我等一下再畫。'], off: ['[n]謝謝……這個我留給我爸好了。'],
    out: ['*十點二十，一個穿西裝的人在對街招手。她把講義塞進書包跑過去。', '*他們走得很慢，兩個人撐一把傘。'] },
  xu1: { who: 'xu', in: ['*老先生把傘收好，水甩乾，扣上扣子，才坐下。', '[n]你這張價目表，「高麗菜捲」的「捲」寫成「卷」了。', '[h]教了三十八年國文，改不掉。不好意思。'],
    ch: [['遞給他一枝筆', '*他從胸前口袋拿出自己的紅筆，端端正正補了一個提手旁。', 1], ['這是阿姨寫的', '[h]我知道。她寫了十年，我忍了十年。', 1]],
    ask: ['[n]兩碗，一碗外帶。給我太太的。', '[d]她住安養中心，牙齒不好。要軟的，不要太燙，湯平平的就好。'], w: { it: ['radish', 'cab', 'tofu'], no: ['mixue', 'corn'], br: MID },
    great: ['[h]筷子一碰就開了。好，這個她可以。', '*他把兩碗的份量看了又看，把蘿蔔大的那塊撥到外帶那碗。'], ok: ['[n]可以，我回去幫她切小塊一點。'], off: ['[d]這個她大概咬不動……沒關係，我吃。'],
    out: ['[n]謝謝。找零不用急，慢慢數。'], keep: ['menu', '改過錯字的價目表'] },
  guo1: { who: 'guo', in: ['*計程車停在對面，車窗沒關，廣播的聲音跟著他一起過來。', '[n]老范的節目，103.7。我開夜車都靠他。', '[t]我戒菸第三天。三天！我現在看到路燈都想抽。'],
    ch: [['第三天最難，過了就好', '[h]你也戒過？沒有？那你講得跟真的一樣。', 1], ['那坐離菸灰缸遠一點', '*你把菸灰缸收到檯面下。他對你比了個讚。', 1]],
    ask: ['[n]嘴巴閒不下來。給我嚼的，越難嚼越好。', '[n]再撒點會嗆的，提個神，我開到四點。'], w: { it: ['mixue', 'mush', 'corn'], br: ANY, co: 'pep' },
    great: ['*他嚼了很久，眉頭慢慢鬆開。', '[h]這個米血可以，我嚼一塊，撐過一個紅燈。'], ok: ['[n]不錯，可惜三口就吞下去了。嘴巴又閒了。'], off: ['[t]欸，這個好軟……我還是想抽菸。'],
    out: ['*他外帶了一塊米血，像夾菸一樣夾在手上走回車裡。'], keep: ['radio', '103.7 的貼紙'] },
  chen1: { who: 'chen', in: ['*西裝很挺，皮鞋擦過。只是鞋底已經磨得很薄。', '[n]一個人。……坐邊邊就好。', '*他把報紙折成小小一塊，折在外面的那面是徵人啟事。'],
    ch: [['當作沒看到報紙', '*他看了你一眼，把報紙收進公事包，肩膀放下來一點。', 1], ['剛下班？', '[w]啊，對。加班。最近……案子比較多。', 0]],
    ask: ['[n]最近胃口還好。', '[d]就……飽一點的。最好能撐到明天中午。'], w: { it: ['egg', 'pouch', 'mixue'], br: ANY },
    great: ['*他吃得很慢，一口咬二十下。', '[n]很紮實。……謝謝，真的很飽。'], ok: ['[n]好吃。清爽。……應該可以撐到早上。'], off: ['[n]嗯，很清淡。也好，也好。'],
    out: ['[n]幾點了？十點十五……那我該去接我女兒了。', '*他站起來，把領帶拉緊。'] },
  di1: { who: 'di', in: ['*她在招牌前面看了很久，指著鍋子，又把手收回去。', '[n]老闆，請問……這個裡面，有豬嗎？', '[n]我不可以吃豬。湯呢？湯是什麼？'],
    ch: [['湯是昆布和柴魚，我一樣一樣跟你說', '*你把九格料一格一格指給她看。她聽得很認真，拿手機記下來。', 1], ['湯沒有，料有兩種有', '[n]兩種。好。哪兩種，你知道就好，我相信你。', 1]],
    ask: ['[h]那其他的，你幫我選。', '[n]我上大夜，要到早上七點。謝謝老闆。'], w: { it: ['egg', 'tofu', 'corn', 'radish', 'cab', 'mush', 'tenp'], no: ['mixue', 'pouch'], br: MID },
    great: ['*她先小聲念了一句什麼，才開始吃。', '[h]好吃！台灣的湯都很溫柔，沒有辣。'], ok: ['[h]好吃。謝謝你幫我問清楚。'], off: ['[w]這個……是米血嗎？', '*她把碗輕輕推回來，沒有生氣。你趕快換了一碗。', '[n]沒關係。下次你就記得了。'],
    out: ['[n]我叫阿蒂，在那邊的安養中心。', '[h]我們那邊有一個阿嬤，好喜歡吃蘿蔔。每天都有人帶給她。'] },
  jie2: { who: 'jie', in: ['[n]老闆，今天我可以坐十五分鐘。奢侈吧。', '[n]我有個客人，三樓，每個禮拜三訂兩碗粥。備註寫「請按電鈴」。', '[d]大家都寫放門口就好，只有他要我按。我按了，他就開門說「辛苦了」，然後站著跟我聊兩分鐘。'],
    ch: [['兩分鐘夠你少跑一單了', '[h]對啊，我算過。可是你叫我不按，我又怪怪的。', 1], ['他可能只是想有人按電鈴', '*他沒說話，把安全帽轉了一圈。', 1]],
    ask: ['[n]今天冷死了，手都是僵的。', '[h]給我可以捧著的，滿滿一碗湯。料要一咬會噴湯的那種。'], w: { it: ['tofu', 'radish', 'pouch'], br: FULL },
    great: ['[w]燙燙燙！……對，就是要這樣。', '*他把碗貼在手心，貼完左手換右手。'], ok: ['[n]嗯，暖了。手有感覺了。'], off: ['[n]好像……沒什麼湯？沒事，我手插口袋就好。'],
    out: ['[n]對了，那個三樓的，講話很像老師。我少寫一個字他都要講。'] },
  lin2: { who: 'lin', in: ['*她今天沒有拿出手機，坐下來，看著鍋子的煙。', '[d]……', '[d]十二床今天空了。'],
    ch: [['把火轉小一點，陪她看鍋子', '*過了很久，她說：「他昨天還在跟我殺價，說點滴可不可以少打一瓶。」', 1], ['辛苦你了', '[d]不會。我下班了。……我下班了，對吧。', 0]],
    ask: ['[d]今天不想喝湯，喝了會想哭。', '[d]給我要用力咬的東西。讓我嘴巴有事做。'], w: { it: ['mixue', 'mush', 'corn'], br: LOW },
    great: ['*她很用力地嚼，嚼到眼睛紅紅的。', '[s]這個米血……好難咬喔。', '*她笑出來，用袖子擦了一下臉。'], ok: ['*她安靜地吃完了。一點都沒有剩。'], off: ['*熱氣一撲上來，她就把臉別開了。', '[s]沒事。煙跑進眼睛。'],
    out: ['[n]明天會有新的人住十二床。', '[n]我會記得他昨天殺價的事。總要有人記得。'] },
  man2: { who: 'man', in: ['*她今天沒有畫畫，講義是空的。', '[d]老闆，你會保密嗎？', '[d]我今天打電話去我爸公司，想跟他說我模擬考進步了。他們說……沒有這個人，四月就沒有了。'],
    ch: [['現在是十二月', '[d]對啊。我數過了，八個月。他每天都穿西裝出門。', 1], ['你跟他說了嗎？', '[d]沒有。他今天早上還問我，領帶有沒有歪。我說沒有。', 1]],
    ask: ['[d]我不餓。', '[n]……可是我爸說，吃飯的時候要吃飯。給我熱的，軟軟的，甜的不要，今天不想吃甜的。'], w: { it: ['radish', 'tofu', 'cab', 'egg'], no: ['tenp', 'corn'], br: MID },
    great: ['*她一小口一小口吃完了。', '[n]老闆，你覺得他中午都在哪裡吃飯？'], ok: ['[n]好吃。我吃得下了。'], off: ['[d]這個甜的……我先放著，好不好。'],
    out: ['*對街有人招手。她用力揉了揉臉，換了一個表情，才跑過去。'] },
  chen2: { who: 'chen', in: ['*他今天的襯衫熨過兩次，摺線很深。', '[n]明天有個……會議。很重要的會議。', '[d]對方在電話裡問我，四十七歲了，能不能接受主管比我小十五歲。'],
    ch: [['你怎麼回答？', '[n]我說，我女兒也常常教我用手機，我學得很快。……這樣回答好嗎？', 1], ['那間公司不錯嗎？', '[n]倉管。離家近。……能準時下班，就很好。', 1]],
    ask: ['[n]所以今晚不能吃太撐，也不能弄髒衣服。', '[n]清淡的，湯一點點就好。醬那些……都先不要。'], w: { it: ['cab', 'mush', 'radish', 'tofu'], no: ['mixue'], br: LOW, co: 'none' },
    great: ['*他把餐巾紙塞在領口，吃完，襯衫一點都沒有髒。', '[h]吃完覺得人清爽多了。'], ok: ['[n]不錯。……差一點點滴到，好險。'], off: ['*一滴湯落在袖口上。他愣了一下，把袖子往裡面折了一折。', '[n]沒事。折起來就看不到了。'],
    out: ['*他對著你的不鏽鋼鍋蓋，把領帶又打了一次。'] },
  xu2: { who: 'xu', in: ['[n]今天一碗就好。', '[d]我太太今天叫我「老師」。', '[d]我想她大概是認不得我了。可是她站起來，跟我說：「老師好，我昨天的作業忘了帶。」'],
    ch: [['那您怎麼說？', '[h]我說，沒關係，明天補交。', 1], ['（把他的碗先熱起來）', '*他看著你的手，慢慢說下去：「我跟她說，沒關係，明天補交。」', 1]],
    ask: ['[n]我們第一次出去，是在淡水。她把東西拿在手上啃，啃得滿臉都是，我才敢跟她講話。', '[h]那天的風很大，她還加了很多醬。'], w: { it: ['corn'], br: ANY, co: 'sauce', one: 1 },
    great: ['[w]……你怎麼知道是玉米？', '*他拿起來啃，啃得很不像一個老師。', '[h]對。就是沾得到處都是。'], ok: ['[n]味道對了。……就是這個味道。'], off: ['[h]不是這個，不過也好吃。那時候要是賣這個，我可能就不敢跟她講話了。'],
    out: ['[n]我明天會帶紅筆去。作業補交，總要有人改。'] },
  guo2: { who: 'guo', in: ['*他提著一個蛋糕盒進來，放得很小心。', '[n]客人忘在車上的。我繞回去兩趟，人都找不到。', '[d]上面寫「爸爸生日快樂」。你說，這個人現在在哪裡發現蛋糕不見的？'],
    ch: [['打給車行，讓他們廣播', '[w]對厚！我怎麼沒想到。我只想到一條街一條街找。', 1], ['你今天為了它少載多少？', '[n]沒算。……我兒子三年沒跟我講話了，所以這種蛋糕，我看到會怕。', 1]],
    ask: ['[d]我媽以前煮關東煮，鍋子裡只有兩樣東西。', '[n]一個煮到透明，一個滷到黑。上面撒一把綠的。我都笑她寒酸。'], w: { it: ['radish', 'egg'], br: ANY, co: 'cel' },
    great: ['*他看著碗，筷子停在半空中。', '[s]……就是這樣擺的。綠的也是這樣亂撒。'], ok: ['[n]有像。有一半像。'], off: ['[n]好吃。你這個比我媽的豐盛多了。'],
    out: ['*車行的無線電響了。蛋糕的主人在捷運站出口等，等了一個小時。', '[h]走了！蛋糕不能等！'] },
  di2: { who: 'di', in: ['*她把手機靠在醬油瓶上，螢幕裡是一個綁辮子的小女生。', '[h]這是我女兒，七歲。跟老闆說哈囉。', '*小女生說了一串話。阿蒂笑著回她，掛掉以後，笑容還停了一下子。'],
    ch: [['她剛剛說什麼？', '[d]她問，為什麼媽媽那邊永遠都是晚上。', 1], ['她跟你長得好像', '[h]真的嗎？大家都說像爸爸。你說像我，我今天很開心。', 1]],
    ask: ['[n]今天有點想家。我們家吃什麼都要沾醬，甜的、辣的。', '[h]還有，不可以的那兩個，你記得吧？'], w: { it: ['egg', 'tofu', 'corn', 'radish', 'cab', 'mush', 'tenp'], no: ['mixue', 'pouch'], br: ANY, co: 'sauce' },
    great: ['[w]哇。有一點點像！', '[h]再多十倍辣椒，就是我媽媽煮的。'], ok: ['[h]好吃。你記得，我很高興。'], off: ['[n]老闆……這個裡面有。', '*她幫你把它夾回鍋裡，還拍拍你的手臂。', '[n]你也很累，對不對。'],
    out: ['[h]我們阿嬤現在每天都寫作業喔。有一個老先生，帶紅筆來幫她改。', '[n]她昨天得了一百分，把紙放在枕頭下面。'], keep: ['cloth', '阿蒂給的杯墊'] },
  jie3: { who: 'jie', in: ['[n]老闆，禮拜三了。三樓那個，沒有訂粥。', '[d]我本來要去接別的單……後來還是騎過去按了電鈴。', '[d]按了三次都沒有人。我心臟快停了。'],
    ch: [['然後呢？', '[h]他從樓梯走上來，提著一袋作業本，問我：「同學，你怎麼沒帶粥？」', 1], ['（停下手上的事）', '[h]結果他在樓下，跟管理員借釘書機。我差點坐在地上。', 1]],
    ask: ['[h]我今天不接單了，整個晚上都請假。', '[n]我要慢慢吃。要嚼很久的、要用手啃的、要吃很飽的，各來一個。'], w: { it: ['mixue', 'mush', 'corn', 'egg', 'pouch'], br: ANY, need: 3 },
    great: ['*他把安全帽放在隔壁的椅子上，像放一個朋友。', '[h]原來你們這邊的招牌燈會閃。我來這麼多次，都沒抬頭看過。'], ok: ['[h]好吃。我有時間，我再坐一下。'], off: ['[h]三口就沒了。職業病，沒救了。'],
    out: ['[n]他說，以後禮拜三換他請我吃粥。我還在想要不要按電鈴。'], keep: ['tag', '一張反光貼紙'] },
  lin3: { who: 'lin', in: ['*她從口袋拿出一個信封，放在檯面上，用手壓著。', '[n]離職單。寫三個月了，一直沒有交。', '[t]今天十二床的阿伯要出院，他送我這個。'],
    ch: [['他送什麼？', '*她攤開手。一顆用藥單摺的星星，摺得很醜。「他說他摺了一整個下午。」', 1], ['你要交嗎？', '[t]不知道。我現在累到，連要不要辭職都想不動。', 1]],
    ask: ['[n]所以我決定了，今天先不決定。', '[h]我要吃很飽，然後去睡覺。湯也要。全部都要滿的。'], w: { it: ['egg', 'pouch', 'mixue'], br: FULL },
    great: ['*她吃完，把碗翻過來給你看，一滴都沒有。', '[h]好了。我現在只剩下一個問題：我家鑰匙在哪裡。'], ok: ['[h]飽了八分。剩下兩分，我留給枕頭。'], off: ['[n]還有一點點空空的……沒關係，我回家煎個蛋。'],
    out: ['*信封她帶走了。星星留給你，「你這裡比較常有人看到。」'], keep: ['star', '用藥單摺的星星'] },
  xu3: { who: 'xu', in: ['*他今天提了一個保溫罐，罐子上貼著姓名貼紙，寫「秀枝」。', '[h]她笑了。今天笑了三次。', '[n]有一位小姐教她唱歌，印尼的歌。她跟著唱，唱得比我的名字還熟。'],
    ch: [['她有叫您嗎？', '[h]有。她說：「老師，你頭髮怎麼白了？」我說改作業改的。', 1], ['您也學了嗎？', '*他左右看了看，小聲哼了兩句，很不準。', 1]],
    ask: ['[n]今天帶回去，我們三個人一起吃。我、她、教她唱歌的那位小姐。', '[n]一個牙不好，一個不吃豬。湯裝滿，路上會涼。'], w: { it: ['radish', 'tofu', 'cab', 'egg'], no: ['mixue', 'pouch', 'corn'], br: FULL },
    great: ['[h]三個人都能吃。你這題，滿分。', '*他真的拿出紅筆，在你的圍裙收據上打了一個勾。'], ok: ['[n]好。湯有點少，我走快一點。'], off: ['[n]這個……有人不能吃。我再跟你換一樣，好不好？'],
    out: ['[h]對了，禮拜三有個年輕人會按我家電鈴。他少寫字，我會改他。'], keep: ['tick', '打了紅勾的收據'] },
  man3: { who: 'man', in: ['*她把一張圖畫紙從資料夾裡抽出來，正面朝下。', '[n]我知道我爸白天在哪裡了。圖書館，三樓，靠窗。', '[d]他把便當放在膝蓋上吃，怕被人看到。我在書架後面，畫了一個下午。'],
    ch: [['我可以看嗎？', '*她翻過來。畫裡的人背很直，窗外很亮，桌上的報紙折得整整齊齊。', 1], ['你沒有叫他？', '[d]我怕他要趕快把便當藏起來。', 1]],
    ask: ['[n]這張，你幫我拿給他，好不好。我不敢。', '[h]我今天想吃第一次來的那個。甜的，可以用手拿。'], w: { it: ['corn', 'tenp'], br: ANY },
    great: ['[h]你記得！', '*她啃完一整排，把玉米轉了半圈，繼續。'], ok: ['[h]對，有這個。我第一次來，就是吃這個。'], off: ['[n]不是這個啦……你今天很忙喔？'],
    out: ['[n]明天他會來。你不用講什麼，拿給他就好。'], keep: ['draw', '小曼的畫'] },
  chen3: { who: 'chen', in: ['[n]老闆，我今天……上班第一天。五金行的倉庫。', '[h]主管比我小十五歲，叫我大哥。', '*你把那張畫放到他面前。他看了很久，手指停在畫裡的便當上。'],
    ch: [['她畫了一個下午', '[s]……她都知道。', 1], ['（什麼都不說，把火轉小）', '[s]背畫得太直了。我哪有這麼直。', 1]],
    ask: ['*對街，小曼撐著傘站在那裡，沒有招手。他先舉起了手。', '[s]老闆，給她。她喜歡吃的那幾樣，給她就好。'], w: { it: ['corn', 'tenp'], br: ANY },
    great: ['*小曼坐下來，看了碗一眼，把玉米折成兩半，大的那半給他。', '[s]我四月就……', '*「我知道。」她說，「領帶今天有歪。」'], ok: ['*小曼坐下來，把碗推到兩個人中間。', '*「爸，」她說，「你領帶歪了。」'], off: ['*小曼坐下來，看了一眼：「爸，這是你愛吃的吧。」她把碗推到他面前。'],
    out: ['*他們坐到很晚。後來他把領帶拿下來，捲好，放進口袋。'] },
  guo3: { who: 'guo', in: ['[h]第二十一天！一根都沒有！', '[n]我昨天打電話進老范的節目，點了一首我兒子小時候愛聽的。', '[d]老范問我要跟他說什麼，我腦袋空白，就說：「爸戒菸了。」'],
    ch: [['然後呢？', '*他把手機推過來。凌晨三點十二分，一則訊息：「吃飽沒」。', 1], ['老范有放嗎？', '[h]放了兩遍。然後手機就響了。你看。', 1]],
    ask: ['[w]三個字，連問號都沒有。我該回什麼？', '[h]不管，先吃。我要拍一碗最豐盛的傳給他。要頂飽的，要亮晶晶的，撒綠的好看。'], w: { it: ['egg', 'pouch', 'corn', 'radish'], br: MID, co: 'cel' },
    great: ['*他拍了十一張，最後傳了第一張。', '[w]已讀了！他已讀了！', '*過了一分鐘：「看起來不錯」。'], ok: ['*他拍了照傳出去，把手機螢幕朝上放著，邊吃邊看。'], off: ['[h]這碗有點素。沒關係，我加我的臉進去。'],
    out: ['*他沒有開廣播。他說今天想聽雨。'] },
  di3: { who: 'di', in: ['[n]老闆，我的合約到下個月。我要回家了。', '[h]我想在家門口擺一個小攤子。跟你這個一樣，有燈，有椅子。', '[n]我看了你七個晚上。我發現，你都先聽，才動手。'],
    ch: [['我也是跟阿姨學的', '[h]那我跟你學，我女兒再跟我學。好長喔。', 1], ['開幕那天要告訴我', '[h]我拍影片給你。你那邊晚上，我那邊也是晚上。只差一個小時。', 1]],
    ask: ['[h]今天可以教我嗎？那個捲起來的，綠綠的。', '[n]再一個湯會變香的。我想記住這個湯，要多一點。'], w: { it: ['cab', 'mush'], no: ['mixue', 'pouch'], br: FULL },
    great: ['*她把菜捲拆開，看了葉子的折法，再一步一步捲回去，捲得比你好。', '[h]會了。'], ok: ['[h]我記在手機裡了。味道也想辦法記著。'], off: ['[h]不是這個啦，老闆。捲起來的那個。', '*你們兩個都笑了。'],
    out: ['*她走之前，把你檯面上的醬油瓶一個一個排整齊。'] },
};
const NIGHT = [['jie1', 'lin1', 'man1'], ['xu1', 'guo1', 'chen1'], ['di1', 'jie2', 'lin2'], ['man2', 'chen2', 'xu2'], ['guo2', 'di2', 'jie3'], ['lin3', 'xu3', 'man3'], ['chen3', 'guo3', 'di3'], ['end']];
const NT = ['第一夜　大雨', '第二夜　小雨', '第三夜　雨沒有停', '第四夜　大雨', '第五夜　毛毛雨', '第六夜　有霧', '第七夜　雨變小了', '第八夜　放晴'], RAIN = [1, .5, .75, 1, .3, .35, .25, 0];
const NOTE = ['鑰匙在花盆下面。湯不要滾，會苦。客人講話，你就聽。——阿姨', '昨天的湯還可以嗎？蘿蔔要先放。——阿姨（從機場）', '這邊才下午，好冷。他來接我，長高了，怎麼可能，都三十歲了。', '他煮咖哩給我吃，好難吃，我吃了兩碗。', '他帶我去看他做的車。我說很漂亮。我看不懂。', '今天走路走好多。他走前面，會一直回頭。', '明天的飛機。他說下次換他回來。我說好，我留蘿蔔給你。', ''];
/* 最後一夜：每個人一句，交情夠（≥2）換成第二句 */
const LAST = [
  ['jie', '[h]我帶一位客人來。他走得很慢，所以我也走得很慢。', '[h]我現在每個電鈴都按。有人開，我就說辛苦了。換我說。'],
  ['xu', '[h]各位同學晚安。……改不掉，不好意思。', '[h]秀枝今天問我叫什麼名字。我說了。她說：「這名字好聽，我嫁給他好了。」'],
  ['di', '[h]我帶了我們家的辣椒醬。老闆，你的少一點，我怕你哭。', '[h]我女兒說，媽媽，你那邊今天好亮喔。我說對，今天是晚上，可是很亮。'],
  ['lin', '[n]我還在上班。信封還在抽屜。不過我買了一個很貴的枕頭。', '[h]我調到白天班了。原來傍晚的天空，是有顏色的。'],
  ['chen', '[h]我六點就下班了。六點！我在路上走，都不知道要去哪裡，就過來了。', '[h]今天中午，我在員工休息室吃便當。放在桌上吃。'],
  ['man', '[h]老闆，我爸今天請客。他說可以點三樣。', '[h]我把這裡畫下來了。每個人都有。你在中間，因為你的鍋子最好畫。'],
  ['guo', '[h]四十天。我兒子說，過年可能會回來。他說「可能」，我就當他說會。', '[h]來，跟大家介紹，我兒子。……在電話裡啦，開擴音。講話啊，大家在聽。']];
/* 隨便開張：一句話點菜 */
const RID = [
  ['剛拔完牙。醫生說三天不能咬東西。', { it: ['radish', 'tofu'], no: ['mixue', 'corn', 'mush'], br: MID }], ['我吃素，麻煩你了。', { it: ['radish', 'tofu', 'cab', 'corn', 'mush'], no: ['egg', 'mixue', 'pouch', 'tenp'], br: MID }],
  ['我等一下要趕末班車，還有六分鐘。', { it: ['radish', 'tofu', 'cab'], no: ['corn'], br: LOW }], ['從早上到現在還沒吃。真的，一口都沒有。', { it: ['egg', 'pouch', 'mixue'], br: ANY }],
  ['我感冒，鼻子塞住，什麼味道都沒有。幫我嗆一下。', { it: IDS, br: FULL, co: 'pep' }], ['小朋友在車上睡著了，我帶兩樣回去，等他醒來吃。', { it: ['tenp', 'corn'], br: ANY }],
  ['剛跟人吵架，想咬東西。', { it: ['mixue', 'mush', 'corn'], br: ANY }], ['我在減肥……可是好香。給我最沒有罪惡感的。', { it: ['cab', 'mush', 'radish'], no: ['pouch', 'tenp', 'egg'], br: ANY, co: 'none' }],
  ['手好冰，腳也冰，鼻子也冰。', { it: IDS, br: FULL }], ['今天考一百分，我媽說可以吃甜的，還可以加醬。', { it: ['tenp', 'corn'], br: ANY, co: 'sauce' }],
  ['我穿白襯衫，等一下要去相親。', { it: ['cab', 'radish', 'mush', 'egg'], no: ['mixue'], br: LOW, co: 'none' }], ['我奶奶以前都撒一大把綠的，怎麼撥都撥不掉。', { it: IDS, br: ANY, co: 'cel' }],
  ['搬了一整天家，我現在可以吃下一張桌子。', { it: ['egg', 'pouch', 'mixue'], br: MID }], ['只想喝湯。料你幫我選會讓湯變香的。', { it: ['mush', 'radish'], br: FULL }]];

/* ================= 畫面 ================= */
const BOX = document.createElement('div'); BOX.id = 'stall'; BOX.hidden = true;
const css = document.createElement('style'); css.textContent = `
#stall{position:fixed;inset:0;z-index:70;background:#0d0a16;color:#f8eee2;font-family:var(--hand);overflow:hidden;touch-action:none}#stall[hidden]{display:none}
#stall canvas{position:absolute;inset:0;width:100%;height:100%}
#stall .bar{position:absolute;left:0;right:0;top:max(8px,env(safe-area-inset-top));display:flex;gap:8px;padding:0 12px;align-items:center;font-size:15px;pointer-events:none;text-shadow:0 1px 4px #000}
#stall .bar b{flex:1;font-weight:400;letter-spacing:.12em}#stall .bar button,#stall .ck button{pointer-events:auto;font:inherit;color:#fff3e0;background:rgba(24,14,20,.72);border:1px solid rgba(255,210,160,.35);border-radius:8px;padding:6px 12px;cursor:pointer;min-height:38px}
#stall .dl{position:absolute;left:50%;bottom:max(16px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(720px,94vw);transition:opacity .25s,translate .3s}#stall .dl.off{opacity:0;pointer-events:none;translate:0 20px}
#stall .tx{position:relative;background:rgba(20,12,20,.86);border:1px solid rgba(255,205,150,.4);border-radius:12px;padding:20px 24px 18px;font-size:20px;line-height:1.8;min-height:96px;cursor:pointer;box-shadow:0 12px 40px rgba(0,0,0,.5)}
#stall .tx.nar{color:#cfc0d4;font-size:18px;background:rgba(14,10,20,.8)}#stall .nm{position:absolute;left:18px;top:-15px;background:#d8733f;color:#fff8ee;border-radius:6px;padding:1px 14px;font-size:16px;letter-spacing:.1em}#stall .nm small{opacity:.8;font-size:12px;margin-left:6px}
#stall .tx i{position:absolute;right:16px;bottom:10px;font-style:normal;font-size:14px;color:#ffb48a;animation:stn 1s infinite alternate}@keyframes stn{to{transform:translateY(4px);opacity:.4}}
#stall .chs{display:grid;gap:8px;margin-bottom:10px}#stall .chs button{font:inherit;font-size:18px;text-align:left;padding:12px 18px;border-radius:10px;border:1px solid rgba(255,205,150,.55);background:rgba(52,28,30,.92);color:#fff3e0;cursor:pointer;animation:stu .35s both;min-height:48px}#stall .chs button:hover,#stall .chs button:focus-visible{background:#d8733f;outline:none}@keyframes stu{from{opacity:0;transform:translateY(12px)}}
#stall .ck{position:absolute;left:50%;transform:translateX(-50%);bottom:max(12px,env(safe-area-inset-bottom));width:min(760px,96vw);display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;transition:.3s}#stall .ck.off{opacity:0;pointer-events:none;translate:0 30px}
#stall .ck .g{display:flex;gap:5px}#stall .ck .g button.on{background:#d8733f;border-color:#ffd9a8}#stall .ck .go{background:#b8432f;font-size:18px;padding:8px 24px}#stall .ck button:disabled{opacity:.35}#stall .ck .ld{background:#31506b;touch-action:none;user-select:none;-webkit-user-select:none}
#stall .ask{position:absolute;left:50%;top:58px;transform:translateX(-50%);width:min(620px,90vw);background:rgba(255,248,234,.94);color:#3a2420;padding:9px 18px;border-radius:10px;font-size:16px;line-height:1.6;transition:.3s;text-align:center}#stall .ask.off{opacity:0;pointer-events:none}
#stall .tip{position:absolute;transform:translate(-50%,-100%);background:rgba(20,12,20,.92);border:1px solid rgba(255,205,150,.5);border-radius:8px;padding:5px 12px;font-size:14.5px;pointer-events:none;width:max-content;max-width:240px;line-height:1.5;opacity:0;transition:opacity .15s}#stall .tip.on{opacity:1}#stall .tip b{color:#ffc48f}
#stall .pg{position:absolute;inset:0;display:grid;place-items:center;background:rgba(9,6,14,.78);overflow:auto;padding:20px;animation:sti .6s both}@keyframes sti{from{opacity:0}}
#stall .pg>div{width:min(560px,100%);text-align:center}#stall .pg h2{font-size:32px;letter-spacing:.16em;margin:0 0 12px;font-weight:400}#stall .pg p{font-size:18px;line-height:2;margin:8px 0}#stall .pg .nt{background:#fbf3df;color:#4a3328;padding:18px 24px;text-align:left;transform:rotate(-1deg);box-shadow:0 10px 30px rgba(0,0,0,.5);font-size:19px;line-height:1.9}
#stall .pg .bt{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:22px}#stall .pg .bt button{font:inherit;font-size:18px;padding:11px 26px;border-radius:10px;border:1px solid #ffcf9d;background:rgba(60,30,30,.8);color:#fff3e0;cursor:pointer}#stall .pg .bt .pri{background:#d8733f}
#stall .kp{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}#stall .kp span{border:1px solid rgba(255,210,160,.35);border-radius:8px;padding:8px 14px;font-size:15px;background:rgba(40,24,30,.7)}
#stallCard{display:flex;gap:18px;align-items:center;width:100%;text-align:left;margin:18px 0;padding:0;border-radius:14px;overflow:hidden;border:1px solid rgba(255,190,130,.5);background:#241521;color:#fff0e0;cursor:pointer;font:inherit;transition:.2s}#stallCard:hover{transform:translateY(-2px);box-shadow:0 10px 30px rgba(255,140,80,.25)}#stallCard canvas{width:210px;height:132px;flex:none;image-rendering:pixelated}#stallCard div{padding:12px 16px 12px 0}#stallCard b{display:block;font:400 24px var(--hand);letter-spacing:.1em;color:#ffcb98}#stallCard span{font-size:14.5px;line-height:1.7;display:block;color:#e2cfd2}
@media(max-width:560px){#stall .tx{font-size:18px;padding:18px 18px 16px}#stall .ck button{padding:6px 9px;font-size:15px}#stallCard canvas{width:120px;height:120px}#stallCard{gap:12px}#stallCard b{font-size:20px}}
@media(max-height:480px){#stall .tx{font-size:16px;min-height:70px;padding:14px 20px 10px;line-height:1.6}#stall .chs button{padding:6px 14px;font-size:16px;min-height:40px}#stall .chs{grid-template-columns:1fr 1fr}#stall .ask{top:8px;font-size:14px;width:56vw;padding:5px 12px}}`;
document.head.appendChild(css);
BOX.innerHTML = `<canvas></canvas><div class="bar"><b></b><button data-a="snd" aria-label="雨聲">雨聲</button><button data-a="out">收攤離開</button></div><div class="ask off"></div><div class="tip"></div><div class="ck off"><div class="g co"></div><button class="ld" type="button">按住舀湯</button><button class="go" type="button">端給客人</button></div><div class="dl off"><div class="chs"></div><div class="tx"><span class="nm"></span><span class="t"></span><i>▼</i></div></div>`;
document.body.appendChild(BOX);
const q = s => BOX.querySelector(s), cv = q('canvas'), X = cv.getContext('2d'), L = document.createElement('canvas'), G = L.getContext('2d');
const mkc = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
let W = 1, H = 1, VW = 480, VH = 280, SC = 1, nar = false, bg, bgS, on = false, gen = 0, raf = 0, T0 = 0;
const R = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, E = (g, c, x, y, a, b, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fill(); },
  P = (g, c, p) => { g.fillStyle = c; g.beginPath(); p.forEach((v, i) => i ? (v.length === 4 ? g.quadraticCurveTo(...v) : g.lineTo(...v)) : g.moveTo(...v)); g.closePath(); g.fill(); },
  Q = (g, c, w, p) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); p.forEach((v, i) => i ? (v.length === 4 ? g.quadraticCurveTo(...v) : g.lineTo(...v)) : g.moveTo(...v)); g.stroke(); };
const dpr = () => Math.min(devicePixelRatio || 1, 2);
function size() {
  W = innerWidth; H = innerHeight; const d = dpr(); cv.width = W * d; cv.height = H * d; nar = W / H < 1.15;
  if (nar) { VW = 232; VH = Math.min(520, Math.round(VW * H / W)); VW = Math.round(VH * W / H); } else { VH = 290; VW = Math.min(720, Math.round(VH * W / H)); }
  SC = W * d / VW; L.width = VW; L.height = VH; makeBg();
}
/* 街景：預先畫好一張，另存一張縮小的當失焦 */
const BW = 900, BH = 420, BY = 180;   // 世界座標 x -450..450，y -180..240
function makeBg() {
  const clear = N === 7; bg = mkc(BW, BH); const g = bg.getContext('2d'); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const sk = g.createLinearGradient(0, 0, 0, 300); (clear ? ['#141a3c', '#2c2d5c', '#6a4a6c'] : ['#16132a', '#251d3c', '#47304e']).forEach((c, i) => sk.addColorStop(i / 2, c)); g.fillStyle = sk; g.fillRect(0, 0, BW, BH);
  if (clear) { for (let i = 0; i < 90; i++) R(g, `rgba(255,245,220,${.3 + r() * .7})`, r() * BW | 0, r() * 190 | 0, 1, 1); E(g, '#fff3cf', 640, 60, 15, 15); E(g, '#1b2046', 634, 56, 13, 13); }
  for (let k = 0; k < 2; k++) for (let x = -20; x < BW;) { const w = 46 + r() * 62, h = (k ? 130 : 200) + r() * 110, y = 330 - h; R(g, k ? '#1b1526' : '#241c36', x, y, w, h); if (k) R(g, '#2b2036', x, y, w, 3);
    for (let yy = y + 10; yy < 300; yy += k ? 17 : 13) for (let xx = x + 6; xx < x + w - 10; xx += k ? 15 : 11) if (r() < (k ? .42 : .34)) R(g, pick2(r, ['#ffcf87', '#f0a765', '#ffe2ab', '#8fb7c9', '#d98f6d']), xx, yy, k ? 8 : 4, k ? 9 : 6); else R(g, '#120e1c', xx, yy, k ? 8 : 4, k ? 9 : 6);
    if (k && r() < .6) { R(g, '#3a3140', x + w * .3, y - 12, 16, 12); R(g, '#3a3140', x + w * .6, y - 20, 2, 20); } x += w + (k ? 2 : -4); }
  // 一樓店面
  for (let x = 0, i = 0; x < BW; x += 118, i++) { const c = ['#f7b26a', '#8fd6c4', '#e88a8f', '#f3d88a'][i % 4]; R(g, '#17111f', x, 262, 116, 72); const gl = g.createLinearGradient(0, 270, 0, 330); gl.addColorStop(0, c); gl.addColorStop(1, '#6a3d36'); if (i % 3 !== 1) { g.fillStyle = gl; g.fillRect(x + 8, 274, 100, 56); R(g, 'rgba(20,12,24,.55)', x + 42, 274, 3, 56); R(g, 'rgba(20,12,24,.55)', x + 76, 274, 3, 56); R(g, 'rgba(30,16,24,.5)', x + 14, 304, 26, 26); R(g, 'rgba(30,16,24,.4)', x + 84, 296, 18, 34); } else for (let y = 272; y < 330; y += 5) R(g, '#2a2233', x + 8, y, 100, 3);
    R(g, i % 3 !== 1 ? '#3a1c24' : '#221a2a', x + 6, 254, 104, 15); g.fillStyle = i % 3 !== 1 ? '#ffe6b8' : '#5a4c60'; g.font = '700 11px "Noto Sans TC",sans-serif'; g.textAlign = 'center'; g.fillText(['平安藥局', '五金行', '深夜豆漿', '洗衣店'][i % 4], x + 58, 266); }
  [[150, 190, '茶', '#e5584f'], [420, 170, '旅社', '#57c7b6'], [585, 200, '麵', '#f0a23c'], [770, 178, '當舖', '#d86fb0']].forEach(([x, y, t, c]) => { const h = 20 * t.length + 8; R(g, '#140d1a', x - 2, y - 2, 24, h + 4); R(g, c, x, y, 20, h); R(g, 'rgba(255,255,255,.25)', x, y, 20, 2); g.fillStyle = '#fff6e4'; g.font = '700 15px "Noto Sans TC",sans-serif'; g.textAlign = 'center'; [...t].forEach((z, i) => g.fillText(z, x + 10, y + 18 + i * 20)); });
  for (let i = 0; i < 4; i++) Q(g, '#0d0a14', 1, [[0, 120 + i * 9], [450, 170 + i * 12, 900, 110 + i * 11]]);
  // 濕路面：把上半部倒過來壓暗
  const ry = 334; R(g, '#1a1524', 0, ry, BW, BH - ry); g.save(); g.globalAlpha = clear ? .22 : .5; g.translate(0, ry * 2); g.scale(1, -1); g.drawImage(bg, 0, ry - 86, BW, 86, 0, ry - 86, BW, 86); g.restore(); for (let y = ry; y < BH; y += 2) R(g, `rgba(22,16,32,${.12 + .5 * r()})`, 0, y, BW, 1); R(g, '#4a4150', 0, ry - 3, BW, 3);
  Q(g, '#15101c', 4, [[705, 336], [705, 130], [705, 118, 680, 118]]); E(g, '#fff0c4', 680, 121, 9, 4);
  bgS = mkc(BW / 5, BH / 5); const b = bgS.getContext('2d'); b.imageSmoothingQuality = 'high'; b.drawImage(bg, 0, 0, BW / 5, BH / 5);
}
const pick2 = (r, a) => a[r() * a.length | 0];

/* ---- 食材 ---- */
const FOOD = {
  radish(g) { E(g, '#b98748', 0, 3, 12, 7); E(g, '#e9c98a', 0, 0, 12, 7); E(g, '#f6e3b4', 0, -1, 9, 5); Q(g, '#d9b673', 1, [[-5, -1], [5, -1]]); Q(g, '#d9b673', 1, [[0, -4], [0, 2]]); },
  egg(g) { E(g, '#6e3d20', 0, 1, 10, 8); E(g, '#a8683a', 0, 0, 10, 7.5); E(g, '#cf945c', -3, -3, 4, 2.4); },
  tofu(g) { P(g, '#a86a2c', [[-11, -3], [11, -3], [11, 7], [-11, 7]]); P(g, '#e2a955', [[-11, -3], [-7, -8], [13, -8], [11, -2], [-11, -2]]); R(g, '#c98a3c', -8, 1, 4, 2); R(g, '#c98a3c', 3, 3, 4, 1); R(g, '#f4cb7f', -5, -7, 9, 1); },
  tenp(g) { [[-5, 2, .4], [4, 3, -.4], [0, -4, .1]].forEach(([x, y, r]) => { E(g, '#a85a24', x, y + 1.5, 8, 4, r); E(g, '#df9440', x, y, 8, 3.6, r); E(g, '#f4bf70', x - 2, y - 1.4, 3.5, 1, r); }); },
  mixue(g) { P(g, '#1d1218', [[-11, -1], [11, -1], [11, 7], [-11, 7]]); P(g, '#45303a', [[-11, -1], [-7, -7], [13, -7], [11, -1]]); for (let i = 0; i < 9; i++) R(g, '#8a6f74', -8 + (i * 7) % 18, -6 + (i * 5) % 12, 1.4, 1); },
  cab(g) { E(g, '#6f8d4a', 0, 3, 12, 6); E(g, '#a9c777', 0, 0, 12, 6.4); E(g, '#d3e2a4', -2, -2, 8, 3); Q(g, '#7f9f55', 1, [[-9, 1], [0, -5, 9, 0]]); Q(g, '#5b4028', 1.6, [[-3, -6], [-1, 6]]); },
  corn(g) { E(g, '#b57f1c', 0, 2, 12, 6.5); E(g, '#f3c53c', 0, 0, 12, 6); for (let x = -9; x < 10; x += 3) for (let y = -4; y < 5; y += 2.6) if (x * x / 144 + y * y / 36 < .85) R(g, (x + y | 0) % 2 ? '#ffe07a' : '#dfa52a', x, y, 2, 1.7); },
  mush(g) { R(g, '#d8c19a', -3, 0, 6, 8); P(g, '#4f3020', [[-12, 3], [-11, -9, 0, -9], [11, -9, 12, 3]]); P(g, '#7a4e33', [[-10, 1], [-9, -8, 0, -8], [8, -8, 9, 0]]); Q(g, '#e0c49c', 1.6, [[-5, -3], [5, -3]]); Q(g, '#e0c49c', 1.6, [[0, -7], [0, 0]]); },
  pouch(g) { P(g, '#b4752f', [[-10, 7], [-13, -2, -3, -4], [3, -4], [13, -2, 10, 7]]); P(g, '#e5b15f', [[-8, 5], [-10, -1, -3, -3], [3, -3], [8, -1, 6, 5]]); P(g, '#d49a48', [[-5, -9], [5, -9], [2, -3], [-2, -3]]); Q(g, '#5a7a3c', 1.8, [[-4, -4], [4, -4]]); } };
const food = (g, k, x, y, s = 1, r = 0) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); FOOD[k](g); g.restore(); };

/* ---- 客人半身像：先畫在小畫布，描深色邊，再打暖光與冷色輪廓光 ---- */
const FC = mkc(170, 190), F = FC.getContext('2d'), FO = mkc(170, 190), FOg = FO.getContext('2d');
const LOOK = {
  jie: { sk: '#e8b48c', top: '#2f8a84', hair: '#2a1c1c' }, lin: { sk: '#f2c9a8', top: '#33456e', hair: '#35222a' }, man: { sk: '#f4cdaa', top: '#2c3f70', hair: '#241a24' }, xu: { sk: '#e4b894', top: '#6b4a33', hair: '#d9d6d2' },
  guo: { sk: '#cf9468', top: '#7b5a34', hair: '#1f1a1c' }, chen: { sk: '#e6b792', top: '#33353f', hair: '#2b2426' }, di: { sk: '#b97c52', top: '#8a5a78', hair: '#7fa58a' }, aunt: { sk: '#e9b68e', top: '#a8443c', hair: '#4a2a28' } };
const sh = (c, k) => { const n = parseInt(c.slice(1), 16), f = v => cl(Math.round(v * k), 0, 255); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
function person(id, ex, t, talk, eat) {
  const g = F, o = LOOK[id], cx = 85, bob = Math.sin(t * 1.7) * .8, nod = eat ? 5 + Math.sin(t * 3.2) * 3 : 0, hy = 70 + bob + nod + (ex === 'd' || ex === 's' ? 3 : 0), big = id === 'guo' ? 1.14 : id === 'man' ? .92 : 1; g.clearRect(0, 0, 170, 190); g.save(); g.translate(cx, 190); g.scale(big, big); g.translate(-cx, -190);
  const sk = o.sk, sd = sh(sk, .82), hr = o.hair, hl = sh(hr, 1.35), tp = o.top, td = sh(tp, .72), tl = sh(tp, 1.22);
  // 後髮
  if (id === 'lin') P(g, sh(hr, .8), [[58, hy - 8], [54, hy + 38, 66, hy + 36], [104, hy + 36], [116, hy + 38, 112, hy - 8]]);
  if (id === 'man') { P(g, hr, [[108, hy - 22], [134, hy - 22, 130, hy + 20], [124, hy + 28], [118, hy + 4, 106, hy - 6]]); E(g, '#e86a5c', 110, hy - 16, 4, 5); }
  if (id === 'aunt') for (let i = 0; i < 9; i++) E(g, sh(hr, .85), 60 + i * 6.3, hy - 4 + Math.abs(i - 4) * 4, 9, 10);
  // 身體
  P(g, td, [[cx - 9, 100 + bob], [cx + 9, 100 + bob], [cx + 46, 110 + bob, cx + 52, 190], [cx - 52, 190], [cx - 46, 110 + bob, cx - 9, 100 + bob]]); P(g, tp, [[cx - 9, 100 + bob], [cx + 7, 100 + bob], [cx + 36, 110 + bob, cx + 38, 190], [cx - 49, 190], [cx - 44, 111 + bob, cx - 9, 100 + bob]]); Q(g, tl, 2, [[cx - 45, 180], [cx - 42, 118 + bob, cx - 16, 106 + bob]]);
  P(g, sd, [[cx - 9, hy + 12], [cx + 9, hy + 12], [cx + 11, 106 + bob], [cx, 116 + bob, cx - 11, 106 + bob]]);
  const b = bob;
  if (id === 'jie') { P(g, '#f0a13a', [[cx - 18, 103 + b], [cx, 120 + b, cx + 18, 103 + b], [cx + 20, 112 + b], [cx, 131 + b, cx - 20, 112 + b]]); R(g, '#dfe9ea', cx - 46, 150, 92, 5); R(g, '#d9e6c8', cx - 1, 124, 2, 66); for (let i = 0; i < 7; i++) R(g, 'rgba(210,240,250,.7)', cx - 40 + i * 13, 122 + (i * 17 + t * 22) % 60, 1, 4); }
  if (id === 'lin') { P(g, '#b9dbe0', [[cx - 14, 103 + b], [cx, 140], [cx + 14, 103 + b], [cx + 10, 190], [cx - 10, 190]]); P(g, sk, [[cx - 8, 104 + b], [cx, 122 + b], [cx + 8, 104 + b]]); Q(g, '#e7d9c0', 1.5, [[cx - 12, 106 + b], [cx - 8, 150]]); R(g, '#f7f2e8', cx - 17, 150, 18, 23); R(g, '#d77', cx - 17, 150, 18, 5); R(g, '#8a93a8', cx - 13, 158, 8, 9); }
  if (id === 'man') { P(g, '#f2f0ea', [[cx - 13, 102 + b], [cx, 114 + b], [cx + 13, 102 + b], [cx + 16, 111 + b], [cx, 126 + b], [cx - 16, 111 + b]]); R(g, '#f2f0ea', cx - 1, 124, 2, 66); R(g, '#e8e6e0', cx - 48, 138, 12, 4); R(g, '#e8e6e0', cx + 34, 138, 12, 4); P(g, '#c0504a', [[cx - 31, 108 + b], [cx - 23, 105 + b], [cx - 22, 190], [cx - 32, 190]]); P(g, '#a4403c', [[cx + 31, 108 + b], [cx + 23, 105 + b], [cx + 22, 190], [cx + 32, 190]]); }
  if (id === 'xu') { P(g, '#efe6d2', [[cx - 13, 101 + b], [cx, 117 + b], [cx + 13, 101 + b], [cx + 15, 190], [cx - 15, 190]]); P(g, '#fbf5e6', [[cx - 15, 100 + b], [cx, 117 + b], [cx - 9, 124 + b]]); P(g, '#fbf5e6', [[cx + 15, 100 + b], [cx, 117 + b], [cx + 9, 124 + b]]); for (let y = 128; y < 190; y += 13) E(g, '#b59a70', cx, y, 1.5, 1.5); R(g, '#c8322c', cx - 32, 136, 3, 14); R(g, '#8a6748', cx - 37, 146, 16, 14); }
  if (id === 'guo') { P(g, '#d7cfbd', [[cx - 14, 102 + b], [cx, 120 + b], [cx + 14, 102 + b], [cx + 13, 190], [cx - 13, 190]]); P(g, '#f0ead9', [[cx - 17, 101 + b], [cx, 119 + b], [cx - 10, 127 + b]]); P(g, '#f0ead9', [[cx + 17, 101 + b], [cx, 119 + b], [cx + 10, 127 + b]]); R(g, sh('#7b5a34', .6), cx - 38, 148, 20, 20); R(g, sh('#7b5a34', .6), cx + 18, 148, 20, 20); }
  if (id === 'chen') { P(g, '#f1eff0', [[cx - 14, 101 + b], [cx, 146], [cx + 14, 101 + b]]); P(g, '#fff', [[cx - 15, 100 + b], [cx, 114 + b], [cx - 9, 122 + b]]); P(g, '#fff', [[cx + 15, 100 + b], [cx, 114 + b], [cx + 9, 122 + b]]); P(g, '#7a3540', [[cx - 4, 113 + b], [cx + 4, 113 + b], [cx + 6, 140], [cx, 150], [cx - 6, 140]]); P(g, '#454854', [[cx - 18, 100 + b], [cx - 1, 150], [cx - 12, 152], [cx - 28, 122 + b]]); P(g, '#282a33', [[cx + 18, 100 + b], [cx + 1, 150], [cx + 12, 152], [cx + 28, 122 + b]]); }
  if (id === 'aunt') { P(g, '#f2e3c4', [[cx - 20, 124 + b], [cx + 20, 124 + b], [cx + 30, 190], [cx - 30, 190]]); Q(g, '#f2e3c4', 4, [[cx - 20, 126 + b], [cx - 14, 104 + b]]); Q(g, '#f2e3c4', 4, [[cx + 20, 126 + b], [cx + 14, 104 + b]]); g.fillStyle = '#b8432f'; g.font = '700 16px "LXGW WenKai TC",serif'; g.textAlign = 'center'; g.fillText('煮', cx, 150); }
  // 頭
  if (id !== 'di') { E(g, sd, cx - 22, hy + 3, 4, 6); E(g, sd, cx + 22, hy + 3, 4, 6); }
  P(g, sd, [[cx - 21, hy - 8], [cx - 21, hy - 28, cx, hy - 28], [cx + 21, hy - 28, cx + 21, hy - 8], [cx + 21, hy + 12, cx + 12, hy + 20], [cx, hy + 28, cx - 12, hy + 20], [cx - 21, hy + 12, cx - 21, hy - 8]]);
  P(g, sk, [[cx - 21, hy - 8], [cx - 21, hy - 28, cx, hy - 28], [cx + 15, hy - 28, cx + 16, hy - 8], [cx + 16, hy + 10, cx + 8, hy + 19], [cx, hy + 26, cx - 11, hy + 19], [cx - 21, hy + 11, cx - 21, hy - 8]]);
  E(g, 'rgba(236,110,90,.28)', cx - 12, hy + 10, 5, 3); E(g, 'rgba(236,110,90,.24)', cx + 12, hy + 10, 5, 3);
  // 五官
  const blink = (t * .31 + (id.charCodeAt(0) % 7) * .13) % 1 < .035, dn = ex === 'd' || ex === 's' ? 1.6 : 0, eye = '#2a1a1e';
  for (const s of [-1, 1]) { const ex0 = cx + s * 9.5, ey = hy + 1 + dn;
    if (ex === 'h' || eat) Q(g, eye, 1.8, [[ex0 - 4, ey + 1.5], [ex0, ey - 3.5, ex0 + 4, ey + 1.5]]); else if (blink) Q(g, eye, 1.6, [[ex0 - 4, ey + 1], [ex0 + 4, ey + 1]]);
    else { const h = ex === 'w' ? 5.2 : ex === 't' ? 2.6 : dn ? 3.2 : 4; E(g, '#fffaf2', ex0, ey, 4.4, h); E(g, eye, ex0 + .2, ey + dn * .5, 2.7, Math.min(h, 3.9)); R(g, '#fff', ex0 - 1.6, ey - 2, 1.5, 1.6); Q(g, eye, 1.5, [[ex0 - 4.6, ey - h * .55], [ex0, ey - h - 1.2, ex0 + 4.6, ey - h * .55]]); if (ex === 't') Q(g, 'rgba(90,50,70,.5)', 1.2, [[ex0 - 3.5, ey + 5], [ex0, ey + 6.6, ex0 + 3.5, ey + 5]]); }
    const by = hy - 8 + (ex === 'w' ? -3 : 0); Q(g, id === 'xu' ? '#c9c4be' : hr === '#7fa58a' ? '#2a1a1e' : sh(hr, .9), id === 'guo' ? 3 : 2, ex === 's' ? [[ex0 - s * 4.5, by - 1.5], [ex0 + s * 4.5, by + 2]] : ex === 'd' || ex === 't' ? [[ex0 - s * 4.5, by + .4], [ex0 + s * 4.5, by + 1]] : [[ex0 - 4.6, by + 1], [ex0, by - 1.6, ex0 + 4.6, by + 1]]); }
  Q(g, sd, 1.5, [[cx + 1, hy + 3], [cx + 2.6, hy + 8, cx - .5, hy + 8.6]]);
  const mo = talk ? Math.abs(Math.sin(t * 11)) * 3.4 : 0, my = hy + 14.5;
  if (eat) { E(g, '#8a3a34', cx, my, 2.6 + Math.sin(t * 9), 1.8); E(g, sk, cx + 8, my - 3, 5, 4); } else if (mo > 1) { E(g, '#7c2c2e', cx, my, 3.6, mo); E(g, '#e0827a', cx, my + mo * .45, 2.2, mo * .4); } else Q(g, '#8f4038', 1.6, ex === 'h' ? [[cx - 5, my - 1.4], [cx, my + 4, cx + 5, my - 1.4]] : ex === 's' || ex === 'd' ? [[cx - 4, my + 1.2], [cx, my - 1.2, cx + 4, my + 1.2]] : [[cx - 4, my], [cx, my + 1, cx + 4, my]]);
  // 髮型與配件
  const H0 = (pts, c = hr) => P(g, c, pts);
  if (id === 'jie') { H0([[cx - 22, hy - 4], [cx - 24, hy - 14], [cx + 24, hy - 14], [cx + 22, hy - 4], [cx + 15, hy - 11], [cx, hy - 8], [cx - 14, hy - 11]]); P(g, '#c96a1e', [[cx - 28, hy - 12], [cx - 29, hy - 45, cx, hy - 46], [cx + 29, hy - 45, cx + 28, hy - 12]]); P(g, '#f08c2e', [[cx - 28, hy - 12], [cx - 29, hy - 45, cx, hy - 46], [cx + 20, hy - 45, cx + 18, hy - 12]]); R(g, '#fff0d8', cx - 5, hy - 45, 8, 32); Q(g, '#8a4010', 3, [[cx - 29, hy - 12], [cx + 29, hy - 12]]); Q(g, '#2a2024', 2, [[cx - 24, hy - 8], [cx - 22, hy + 16, cx - 7, hy + 25]]); Q(g, '#2a2024', 2, [[cx + 24, hy - 8], [cx + 22, hy + 16, cx + 7, hy + 25]]); P(g, 'rgba(190,230,240,.25)', [[cx - 26, hy - 14], [cx + 26, hy - 14], [cx + 28, hy - 26], [cx - 28, hy - 26]]); }
  if (id === 'lin') { H0([[cx - 23, hy + 22], [cx - 29, hy - 36, cx, hy - 35], [cx + 29, hy - 36, cx + 23, hy + 22], [cx + 17, hy + 18], [cx + 20, hy - 10, cx + 11, hy - 16], [cx - 2, hy - 12, cx - 14, hy - 5], [cx - 19, hy + 4, cx - 17, hy + 18]]); Q(g, hl, 2, [[cx - 18, hy - 22], [cx - 8, hy - 31, cx + 6, hy - 30]]); P(g, '#bfe0e6', [[cx - 13, hy + 17], [cx, hy + 14, cx + 13, hy + 17], [cx + 10, hy + 27], [cx, hy + 31, cx - 10, hy + 27]]); Q(g, '#9cc4cc', 1, [[cx - 10, hy + 22], [cx + 10, hy + 22]]); Q(g, 'rgba(190,90,80,.5)', 1.2, [[cx - 19, hy + 4], [cx - 13, hy + 10]]); Q(g, 'rgba(190,90,80,.5)', 1.2, [[cx + 19, hy + 4], [cx + 13, hy + 10]]); }
  if (id === 'man') { H0([[cx - 22, hy + 8], [cx - 28, hy - 34, cx, hy - 34], [cx + 28, hy - 34, cx + 22, hy + 8], [cx + 18, hy - 8], [cx + 13, hy - 6], [cx + 10, hy - 14], [cx + 3, hy - 6], [cx - 2, hy - 14], [cx - 8, hy - 6], [cx - 12, hy - 13], [cx - 18, hy - 5]]); Q(g, hl, 2, [[cx - 17, hy - 23], [cx - 5, hy - 31, cx + 8, hy - 28]]); }
  if (id === 'xu') { H0([[cx - 23, hy + 2], [cx - 28, hy - 22], [cx - 18, hy - 24], [cx - 19, hy - 8]], '#e8e5e0'); H0([[cx + 23, hy + 2], [cx + 28, hy - 22], [cx + 18, hy - 24], [cx + 19, hy - 8]], '#c9c5c0'); P(g, '#5a4436', [[cx - 26, hy - 17], [cx - 27, hy - 38, cx, hy - 39], [cx + 27, hy - 38, cx + 26, hy - 17]]); P(g, '#785c48', [[cx - 26, hy - 17], [cx - 27, hy - 38, cx, hy - 39], [cx + 14, hy - 38, cx + 14, hy - 17]]); P(g, '#49372c', [[cx - 29, hy - 18], [cx, hy - 24, cx + 29, hy - 18], [cx, hy - 10, cx - 29, hy - 18]]); g.strokeStyle = '#3a2a22'; g.lineWidth = 1.5; for (const s of [-1, 1]) { g.strokeRect(cx + s * 9.5 - 7, hy - 5, 14, 12); R(g, `rgba(255,236,200,${eat ? .62 : .14})`, cx + s * 9.5 - 6, hy - 4, 12, 10); } Q(g, '#3a2a22', 1.5, [[cx - 2.5, hy], [cx + 2.5, hy]]); Q(g, sd, 1, [[cx - 13, hy + 15], [cx - 11, hy + 19]]); Q(g, sd, 1, [[cx + 13, hy + 15], [cx + 11, hy + 19]]); }
  if (id === 'guo') { H0([[cx - 23, hy - 2], [cx - 26, hy - 35, cx, hy - 33], [cx + 26, hy - 35, cx + 23, hy - 2], [cx + 18, hy - 17], [cx - 18, hy - 17]]); for (let i = -4; i < 5; i++) Q(g, hr, 3, [[cx + i * 5, hy - 30], [cx + i * 5.4, hy - 35 + Math.abs(i)]]); Q(g, hr, 3.4, [[cx - 7, hy + 12], [cx, hy + 9.5, cx + 7, hy + 12]]); for (let i = 0; i < 14; i++) R(g, 'rgba(50,30,30,.35)', cx - 14 + i * 2.1, hy + 18 + (i % 3), 1, 1); }
  if (id === 'chen') { H0([[cx - 23, hy], [cx - 27, hy - 35, cx + 2, hy - 34], [cx + 28, hy - 33, cx + 23, hy], [cx + 18, hy - 12], [cx + 8, hy - 20, cx - 10, hy - 18], [cx - 18, hy - 14]]); Q(g, hl, 1.6, [[cx - 11, hy - 19], [cx - 8, hy - 30, cx + 12, hy - 29]]); R(g, '#a39a98', cx - 22, hy - 10, 3, 9); R(g, '#a39a98', cx + 19, hy - 10, 3, 9); }
  if (id === 'di') { const c = '#7fa58a', d = '#587d66', l = '#a9c9ae'; g.fillStyle = d; g.beginPath(); g.moveTo(cx - 25, hy + 6); g.quadraticCurveTo(cx - 32, hy - 38, cx, hy - 38); g.quadraticCurveTo(cx + 32, hy - 38, cx + 25, hy + 6); g.quadraticCurveTo(cx + 34, 120, cx + 30, 136); g.quadraticCurveTo(cx, 152, cx - 32, 134); g.quadraticCurveTo(cx - 32, 112, cx - 25, hy + 6); g.moveTo(cx + 18.5, hy); g.ellipse(cx, hy, 18.5, 23, 0, 0, Math.PI * 2, true); g.fill('evenodd'); g.save(); g.beginPath(); g.rect(0, 0, 170, 190); g.moveTo(cx + 18.5, hy); g.ellipse(cx, hy, 18.5, 23, 0, 0, Math.PI * 2, true); g.clip('evenodd'); g.fillStyle = c; g.beginPath(); g.moveTo(cx - 25, hy + 6); g.quadraticCurveTo(cx - 32, hy - 38, cx - 1, hy - 38); g.quadraticCurveTo(cx + 18, hy - 37, cx + 17, hy - 18); g.quadraticCurveTo(cx, hy - 28, cx - 18, hy - 8); g.quadraticCurveTo(cx - 20, hy + 18, cx + 2, hy + 24); g.quadraticCurveTo(cx + 14, 124, cx - 4, 142); g.quadraticCurveTo(cx - 24, 142, cx - 32, 134); g.quadraticCurveTo(cx - 32, 112, cx - 25, hy + 6); g.fill(); g.restore(); Q(g, l, 1.6, [[cx - 24, hy - 12], [cx - 18, hy - 31, cx - 1, hy - 34]]); Q(g, d, 1.5, [[cx - 24, 126], [cx - 10, 122, cx + 2, 110]]); Q(g, l, 1.4, [[cx - 27, 118], [cx - 14, 114, cx - 5, 104]]); E(g, '#f1cf72', cx + 10, hy + 25, 2.4, 2.4); }
  if (id === 'aunt') { for (let i = 0; i < 8; i++) { const a = Math.PI + i / 7 * Math.PI; E(g, i % 2 ? hr : sh(hr, 1.18), cx + Math.cos(a) * 21, hy - 14 + Math.sin(a) * 18, 8.5, 8); } E(g, sh(hr, 1.3), cx - 8, hy - 29, 5, 3); Q(g, '#f1cf72', 2, [[cx - 23, hy + 9], [cx - 23, hy + 12]]); Q(g, '#f1cf72', 2, [[cx + 23, hy + 9], [cx + 23, hy + 12]]); }
  // 手放在檯面
  const hy2 = 178 - (eat ? 3 : 0); for (const s of [-1, 1]) { P(g, s < 0 ? tp : td, [[cx + s * 48, 152], [cx + s * 36, 146], [cx + s * 13, 172], [cx + s * 16, 186], [cx + s * 50, 190]]); E(g, s < 0 ? sk : sd, cx + s * 13, hy2, 8, 5.5, s * .3); for (let i = 0; i < 3; i++) Q(g, sh(sk, .72), .8, [[cx + s * (7 + i * 3), hy2 - 3], [cx + s * (5 + i * 3), hy2 + 2]]); }
  g.restore();
  g.save(); g.globalCompositeOperation = 'source-atop'; let w = g.createRadialGradient(85, 205, 20, 85, 190, 175); w.addColorStop(0, 'rgba(255,170,90,.34)'); w.addColorStop(.6, 'rgba(255,150,90,.08)'); w.addColorStop(1, 'rgba(30,20,70,.34)'); g.fillStyle = w; g.fillRect(0, 0, 170, 190); g.restore();
  const k = FOg; k.clearRect(0, 0, 170, 190); k.globalCompositeOperation = 'source-over'; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) k.drawImage(FC, dx, dy); k.globalCompositeOperation = 'source-in'; k.fillStyle = '#1a0f1c'; k.fillRect(0, 0, 170, 190); k.globalCompositeOperation = 'source-over'; k.drawImage(FC, 0, 0);
  return FO;
}

/* ================= 場景狀態 ================= */
let N = 0, cust = null, crowd = [], cam = 0, camT = 0, mx = 0, mxs = 0, focus = 0, bowl, fly = [], steam = [], drops = [], cars = [], peds = [], hover = null, pour = 0, served = null, sparkle = 0, cooking = false, level = 0;
const newBowl = () => ({ it: [], br: 0, co: null });
const geo = () => { const pw = nar ? Math.min(210, VW - 14) : 236, y0 = nar ? 248 : 244, h = nar ? 104 : 112; return { pw, y0, h, bx: nar ? 0 : 178, by: nar ? 392 : 330, top: nar ? .86 : .84 }; };
const cell = i => { const g = geo(), c = i % 3, r = i / 3 | 0, v = (r + .5) / 3, w = g.pw * lerp(g.top, 1, v); return [(c - 1) * w / 3, g.y0 + v * g.h + 2, lerp(.92, 1.16, v)]; };
const camTop = () => nar ? lerp(390 - VH, 492 - VH, cam) : lerp(0, 118, cam);
const toW = e => { const t = e.touches ? e.touches[0] : e, r = cv.getBoundingClientRect(); return [(t.clientX - r.left) / r.width * VW - VW / 2, (t.clientY - r.top) / r.height * VH + camTop()]; };
const toS = (x, y) => [(x + VW / 2) / VW * W, (y - camTop()) / VH * H];
function glow(x, y, r, c, a) { const [sx, sy] = toS(x, y), d = dpr(), k = r / VW * W * d; const g = X.createRadialGradient(sx * d, sy * d, 0, sx * d, sy * d, k); g.addColorStop(0, c.replace('A', a)); g.addColorStop(.35, c.replace('A', a * .35)); g.addColorStop(1, c.replace('A', 0)); X.fillStyle = g; X.fillRect(sx * d - k, sy * d - k, k * 2, k * 2); }
function scene(t, dt) {
  const g = G, rain = RAIN[N] ?? .6, top = camTop(), hw = VW / 2; cam += (camT - cam) * Math.min(1, dt * 4); mxs += (mx - mxs) * Math.min(1, dt * 3); focus += ((cust || crowd.length ? 1 : 0) - focus) * Math.min(1, dt * 3);
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0e0a16'; g.fillRect(0, 0, VW, VH); g.setTransform(1, 0, 0, 1, hw, -top);
  // 街景（遠 → 視差大）
  const px = -mxs * 16, py = cam * 34; g.imageSmoothingEnabled = true; g.drawImage(bg, -BW / 2 + px, -BY + 34 + py);
  for (const c of cars) { const y = 182 + py; E(g, 'rgba(10,8,16,.9)', c.x + px, y, 34, 10); R(g, 'rgba(10,8,16,.9)', c.x + px - 17, y - 18, 34, 12); R(g, '#f3c56a', c.x + px - 13, y - 16, 10, 7); E(g, c.v > 0 ? '#fff3c8' : '#e8574a', c.x + px + 32, y - 1, 3, 2.4); E(g, c.v > 0 ? '#e8574a' : '#fff3c8', c.x + px - 32, y - 1, 3, 2.4); }
  for (const p of peds) { const x = p.x + px, y = 196 + py, b = Math.abs(Math.sin(t * 5 + p.s)) * 2; R(g, p.c, x - 6, y - 36 - b, 12, 24); E(g, '#1a1420', x, y - 41 - b, 5, 6); R(g, '#15101a', x - 5 + Math.sin(t * 5 + p.s) * 3, y - 13, 4, 13); R(g, '#15101a', x + 1 - Math.sin(t * 5 + p.s) * 3, y - 13, 4, 13); if (rain) { P(g, p.u, [[x - 19, y - 46 - b], [x, y - 70 - b, x + 19, y - 46 - b]]); Q(g, '#20161f', 1, [[x, y - 58 - b], [x, y - 24 - b]]); } }
  if (focus > .02) { g.globalAlpha = focus * .88; g.drawImage(bgS, -BW / 2 + px, -BY + 34 + py, BW, BH); g.globalAlpha = 1; }
  if (rain) { g.strokeStyle = 'rgba(190,210,235,.34)'; g.lineWidth = 1; g.beginPath(); for (const d of drops) { d.y += d.v * dt; d.x -= d.v * dt * .12; if (d.y > 206) { d.y = -190; d.x = rnd(-hw - 20, hw + 60); } if (d.i < rain) { g.moveTo(d.x, d.y + py); g.lineTo(d.x - 1.4, d.y + d.l + py); } } g.stroke(); for (let i = 0; i < 14 * rain; i++) { const k = (t * 1.6 + i * .37) % 1, x = ((i * 97 + (t * 1.6 + i * .37 | 0) * 61) % VW) - hw; g.strokeStyle = `rgba(200,215,240,${.35 * (1 - k)})`; g.beginPath(); g.ellipse(x, 182 + (i * 13) % 24 + py, k * 7, k * 2, 0, 0, 7); g.stroke(); } }
  // 人群（最後一夜）
  crowd.forEach((c, i) => { c.a = Math.min(1, c.a + dt * 1.2); const im = person(c.id, c.ex, t + i * 1.7, c.talk, false), n = crowd.length, x = nar ? ((i % 4) - 1.5) * 50 + (i > 3 ? 24 : 0) : (i - (n - 1) / 2) * Math.min(74, (VW - 90) / n), s = nar ? .58 : .74, y = nar && i < 4 ? -34 : 0; g.globalAlpha = c.a; g.drawImage(im, x - 85 * s, 212 - 190 * s + y + (1 - c.a) * 14, 170 * s, 190 * s); g.globalAlpha = 1; });
  if (cust) { cust.a = cl(cust.a + (cust.leave ? -dt * 1.5 : dt * 1.5), 0, 1); const k = 1 - Math.pow(1 - cust.a, 3), im = person(cust.id, cust.ex, t, cust.talk, cust.eat), s = cust.two ? .92 : 1.04; g.globalAlpha = k; g.drawImage(im, (cust.two ? -62 : 0) - 85 * s + (1 - k) * 60 - mxs * 4, 214 - 190 * s, 170 * s, 190 * s); if (cust.two) { const j = person(cust.two, cust.ex2 || 'h', t + 2, false, cust.eat); g.drawImage(j, 58 - 85 * .86 - mxs * 4, 214 - 190 * .86, 170 * .86, 190 * .86); } g.globalAlpha = 1; }
  // 檯面（客人側）
  const ct = g.createLinearGradient(0, 204, 0, 238); ct.addColorStop(0, '#c98a50'); ct.addColorStop(.75, '#8f5732'); ct.addColorStop(1, '#5a3222'); g.fillStyle = ct; g.fillRect(-hw, 206, VW, 24); R(g, '#f0b878', -hw, 206, VW, 1.5); for (let i = 0; i < 9; i++) Q(g, 'rgba(70,34,20,.35)', 1, [[-hw, 210 + i * 2.2], [0, 208 + i * 2.6 + Math.sin(i) * 3, hw, 210 + i * 2.2]]);
  R(g, '#4b2a20', -hw, 230, VW, 300); R(g, '#6a3d2a', -hw, 230, VW, 3); for (let x = -hw - (hw % 46); x < hw; x += 46) R(g, 'rgba(20,8,8,.35)', x, 233, 2, 260);
  props(g, t);
  // 端上桌的碗
  if (served) { const k = Math.min(1, (t - served.t) * 2.2); bowlDraw(g, served.b, lerp(geo().bx, served.x || 0, k), lerp(geo().by, 212, k) - Math.sin(k * Math.PI) * 26, lerp(1, .58, k), served.left); }
  pot(g, t, dt);
  // 飛行中的食材
  for (const f of fly) { f.k = Math.min(1, f.k + dt * 2.6); const e = f.k * f.k * (3 - 2 * f.k), x = lerp(f.a[0], f.b[0], e), y = lerp(f.a[1], f.b[1], e) - Math.sin(e * Math.PI) * 46; Q(g, '#d9b98a', 2.4, [[x - 2, y - 4], [x + 44, y - 58]]); Q(g, '#b98f5c', 2.4, [[x + 4, y - 3], [x + 52, y - 55]]); food(g, f.id, x, y, 1.2, e * .5); if (Math.random() < .3) steam.push({ x, y, v: 12, r: 2, a: .4 }); if (f.k >= 1) f.done(); } fly = fly.filter(f => f.k < 1);
  awning(g, t, rain);
  // 煙
  for (const s of steam) { s.y -= s.v * dt; s.x += Math.sin(t * 1.4 + s.y * .05) * dt * 6; s.r += dt * 6; s.a -= dt * .16; } steam = steam.filter(s => s.a > 0);
  // ---- 合成到高解析畫布 ----
  const d = dpr(); X.imageSmoothingEnabled = false; X.globalCompositeOperation = 'source-over'; X.drawImage(L, 0, 0, W * d, H * d);
  X.globalCompositeOperation = 'lighter'; const fl = .92 + Math.sin(t * 7.3) * .02 + Math.sin(t * 2.1) * .03;
  bulbs().forEach(([x, y]) => { glow(x, y, 80, 'rgba(255,178,96,A)', .42 * fl); glow(x, y, 16, 'rgba(255,240,200,A)', .8); });
  glow(0, 290, 210, 'rgba(255,140,60,A)', .2 * fl); [[150, '229,88,79'], [420, '87,199,182'], [585, '240,162,60'], [770, '216,111,176']].forEach(([x, c], i) => glow(x - BW / 2 + 10 + px, 60 + py, 74, `rgba(${c},A)`, .22 + .05 * Math.sin(t * (2 + i)))); glow(680 - BW / 2 + px, -25 + py, 70, 'rgba(255,225,160,A)', .34); for (const c of cars) glow(c.x + px + (c.v > 0 ? 34 : -34), 182 + py, 46, 'rgba(255,238,190,A)', .4);
  X.globalCompositeOperation = 'screen'; for (const s of steam) glow(s.x, s.y, s.r * 2.4, 'rgba(255,238,220,A)', s.a * .5);
  if (sparkle > 0) { sparkle -= dt; X.globalCompositeOperation = 'lighter'; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28 + i, k = 1 - sparkle / 1.8; glow(Math.cos(a) * (30 + k * 80), 120 + Math.sin(a) * (20 + k * 50) - k * 20, 6, 'rgba(255,220,150,A)', sparkle / 1.8); } }
  X.globalCompositeOperation = 'source-over'; if (rain) { X.strokeStyle = 'rgba(215,228,245,.3)'; X.lineWidth = d * 1.2; X.beginPath(); for (let i = 0; i < 26 * rain; i++) { const x = ((i * 137.5) % VW) - hw, k = (t * (1.5 + (i % 5) * .12) + i * .31) % 1, y = -0 + lerp(aw() + 12, 215, k * k); if (Math.abs(x) < 60 && y > 70) continue; const [a, b] = toS(x, y); X.moveTo(a * d, b * d); X.lineTo(a * d, (b + 9) * d); } X.stroke(); }
  const vg = X.createRadialGradient(W * d / 2, H * d * .52, Math.min(W, H) * d * .35, W * d / 2, H * d / 2, Math.max(W, H) * d * .72); vg.addColorStop(0, 'rgba(10,4,18,0)'); vg.addColorStop(1, 'rgba(10,4,18,.62)'); X.fillStyle = vg; X.fillRect(0, 0, W * d, H * d);
}
const aw = () => nar ? 440 - VH : 22, bulbs = () => { const n = nar ? 3 : 5, r = []; for (let i = 0; i < n; i++) r.push([(i - (n - 1) / 2) * (VW - 40) / n, aw() + 22 + Math.abs(i - (n - 1) / 2) * -4]); return r; };
function awning(g, t, rain) {
  const y = aw(), hw = VW / 2; P(g, '#7d2a28', [[-hw, -260], [hw, -260], [hw, y], [-hw, y]]); for (let x = -hw, i = 0; x < hw; x += 30, i++) { if (i % 2) R(g, '#d9c3a0', x, -260, 30, 260 + y); P(g, i % 2 ? '#e9d7b4' : '#a03a34', [[x, y], [x + 30, y], [x + 30, y + 8], [x + 15, y + 16, x, y + 8]]); } const s = g.createLinearGradient(0, y - 90, 0, y + 4); s.addColorStop(0, 'rgba(14,6,16,.94)'); s.addColorStop(1, 'rgba(30,10,16,.3)'); g.fillStyle = s; g.fillRect(-hw, -260, VW, 260 + y + 8);
  const b = bulbs(); Q(g, '#1a1016', 1.4, [[-hw, y + 4], ...b.map(([x, yy]) => [x, yy - 7]), [hw, y + 4]]); b.forEach(([x, yy]) => { R(g, '#2a1a1c', x - 2, yy - 9, 4, 5); E(g, '#ffd58a', x, yy, 4.5, 5.5); E(g, '#fffbe8', x, yy, 2.4, 3.4); });
  // 紅燈籠
  if (!nar) { const x = -hw + 34, yy = y + 40 + Math.sin(t) * .8; R(g, '#1a1016', x - .5, y, 1, 20); E(g, '#8c2620', x, yy, 17, 21); E(g, '#d9483a', x - 1, yy, 14, 20); E(g, '#f47a55', x - 3, yy - 2, 8, 15); for (let i = -2; i < 3; i++) Q(g, 'rgba(110,20,20,.5)', 1, [[x - 15, yy + i * 7], [x, yy + i * 7 + 3, x + 15, yy + i * 7]]); R(g, '#2a1a1c', x - 8, yy - 22, 16, 3); R(g, '#2a1a1c', x - 8, yy + 19, 16, 3); g.fillStyle = '#fff3d8'; g.font = '700 12px "LXGW WenKai TC",serif'; g.textAlign = 'center'; ['關', '東', '煮'].forEach((c, i) => g.fillText(c, x, yy - 7 + i * 12)); }
}
function props(g, t) { // 檯面小物＋客人留下的東西
  const hw = VW / 2, l = nar ? -hw + 12 : -hw + 60; R(g, '#7a1f1c', l, 190, 9, 18); R(g, '#d8483c', l + 2, 184, 5, 7); R(g, '#f2e3c4', l + 1, 196, 7, 6); R(g, '#e9dcc0', l + 14, 194, 8, 14); R(g, '#b9a98c', l + 15, 190, 6, 4); E(g, '#b98a56', l + 33, 201, 6, 8); for (let i = 0; i < 4; i++) Q(g, '#e2bd88', 1.3, [[l + 30 + i * 2, 198], [l + 26 + i * 4, 178]]);
  const k = D.keep, r = hw - (nar ? 16 : 34), at = (i, dy = 0) => [r - i * (nar ? 25 : 30), 206 + dy];
  if (k.includes('star')) { const [x, y] = at(0); g.save(); g.translate(x, y - 6); g.rotate(.3); g.fillStyle = '#f4ecd2'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - 1.57, q0 = i % 2 ? 3 : 7; g.lineTo(Math.cos(a) * q0, Math.sin(a) * q0); } g.fill(); g.restore(); R(g, '#8fb4d0', x - 2, y - 7, 4, 1); }
  if (k.includes('draw')) { const [x, y] = at(1); P(g, '#fbf6ea', [[x - 13, y], [x + 11, y], [x + 8, y - 30], [x - 10, y - 29]]); R(g, '#9fc3d8', x - 8, y - 26, 10, 11); P(g, '#4a4a58', [[x - 1, y - 4], [x + 1, y - 15], [x + 6, y - 15], [x + 7, y - 4]]); E(g, '#e6b792', x + 3, y - 18, 2.6, 3); }
  if (k.includes('cloth')) { const [x, y] = at(2); P(g, '#3f5f7c', [[x - 14, y + 10], [x - 10, y + 2], [x + 10, y + 2], [x + 14, y + 10]]); for (let i = -2; i < 3; i++) E(g, '#e6c27a', x + i * 4.4, y + 6, 1.4, 1.4); }
  if (k.includes('radio')) { R(g, '#f3c53c', -hw + (nar ? 70 : 120), 213, 26, 10); g.fillStyle = '#5a2320'; g.font = '700 8px sans-serif'; g.textAlign = 'center'; g.fillText('103.7', -hw + (nar ? 83 : 133), 221); }
  if (k.includes('tag')) P(g, '#ff8a3c', [[hw - 60, 214], [hw - 34, 214], [hw - 40, 222], [hw - 66, 222]]);
  const mxp = nar ? null : hw - 46; if (mxp) { R(g, '#f7ecd0', mxp - 22, 48, 44, 64); R(g, '#8a5a38', mxp - 24, 45, 48, 4); g.fillStyle = '#4a2a22'; g.font = '8px "LXGW WenKai TC",serif'; g.textAlign = 'center'; ['白蘿蔔', '滷蛋', '甜不辣', '高麗菜捲', '福袋'].forEach((s, i) => g.fillText(s, mxp, 60 + i * 11)); if (k.includes('menu')) { g.strokeStyle = '#d0342c'; g.lineWidth = 1.2; g.strokeRect(mxp + 7, 86, 10, 10); } if (k.includes('tick')) Q(g, '#d0342c', 2, [[mxp - 16, 100], [mxp - 12, 106], [mxp - 3, 94]]); }
}
function bowlDraw(g, b, x, y, s, left = 1) { g.save(); g.translate(x, y); g.scale(s, s); E(g, 'rgba(0,0,0,.4)', 0, 24, 42, 8); P(g, '#b23a30', [[-44, 0], [-40, 28, -18, 28], [18, 28], [40, 28, 44, 0]]); P(g, '#d95b47', [[-44, 0], [-40, 26, -22, 27], [-6, 27], [-26, 22, -30, 0]]); Q(g, '#f7dcae', 2, [[-38, 13], [0, 24, 38, 13]]); E(g, '#7e2420', 0, 0, 44, 17); E(g, '#f2e0c0', 0, 0, 41, 15); const lv = b.br * left; if (lv > .03) { const k = .62 + lv * .34; E(g, '#b5702c', 0, 3 - lv * 2, 41 * k, 15 * k); E(g, '#dc9a48', -3, 2 - lv * 2, 36 * k, 11.5 * k); Q(g, 'rgba(255,240,200,.7)', 1.2, [[-24 * k, -2], [-8, -8 * k, 8 * k, -7 * k]]); }
  const n = Math.ceil(b.it.length * left); b.it.slice(0, n).forEach((k, i) => food(g, k, [-17, 17, 0][i], [1, 2, -6][i], 1.15)); if (b.co === 'cel') for (let i = 0; i < 16; i++) R(g, i % 2 ? '#6fae4c' : '#a6d36c', -24 + (i * 17) % 48, -8 + (i * 5.3) % 14, 3, 1.6); if (b.co === 'pep') for (let i = 0; i < 18; i++) R(g, i % 2 ? '#f6ecd8' : '#8a7868', -24 + (i * 19) % 48, -7 + (i * 5) % 13, 1.4, 1.2); if (b.co === 'sauce') Q(g, '#c8362a', 3, [[-22, -2], [-8, 7, 2, -3], [12, -10, 24, 0]]); g.restore(); }
function pot(g, t) {
  const { pw, y0, h, bx, by, top } = geo(), a = pw * top / 2, b = pw / 2; P(g, 'rgba(0,0,0,.35)', [[-a - 12, y0 - 2], [a + 12, y0 - 2], [b + 18, y0 + h + 18], [-b - 18, y0 + h + 18]]); P(g, '#70717c', [[-b - 8, y0 + h + 4], [b + 8, y0 + h + 4], [b + 2, y0 + h + 22], [-b - 2, y0 + h + 22]]); P(g, '#c9ccd4', [[-a - 8, y0 - 8], [a + 8, y0 - 8], [b + 10, y0 + h + 8], [-b - 10, y0 + h + 8]]); P(g, '#8d909c', [[-a - 3, y0 - 3], [a + 3, y0 - 3], [b + 3, y0 + h + 2], [-b - 3, y0 + h + 2]]);
  const s = g.createLinearGradient(0, y0, 0, y0 + h); s.addColorStop(0, '#8a4d1e'); s.addColorStop(1, '#c98239'); g.fillStyle = s; g.beginPath(); g.moveTo(-a, y0); g.lineTo(a, y0); g.lineTo(b, y0 + h); g.lineTo(-b, y0 + h); g.fill();
  for (let i = 0; i < 22; i++) { const k = (t * .5 + i * .29) % 1, x = (((i * 71) % 100) / 100 - .5) * pw * .9, y = y0 + ((i * 43) % 100) / 100 * h; g.strokeStyle = `rgba(255,214,140,${.5 * (1 - k)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, 1 + k * 6, .6 + k * 2.4, 0, 0, 7); g.stroke(); }
  IDS.forEach((id, i) => { const [x, y, z] = cell(i), hv = hover === i && cooking; for (let j = 0; j < 3; j++) food(g, id, x + [-15, 14, 0][j] * z, y + [-5, -3, 8][j] * z + Math.sin(t * 1.6 + i + j * 2) * 1.1 - (hv && j === 2 ? 4 : 0), z * .92, Math.sin(i * 3 + j) * .25); if (hv) { g.strokeStyle = 'rgba(255,236,180,.9)'; g.lineWidth = 1.4; g.beginPath(); g.ellipse(x, y, 32 * z, 16 * z, 0, 0, 7); g.stroke(); } });
  g.lineCap = 'butt'; for (let i = 1; i < 3; i++) { const u = i / 3; g.strokeStyle = '#d8dbe2'; g.lineWidth = 3; g.beginPath(); g.moveTo(-a + 2 * a * u, y0); g.lineTo(-b + 2 * b * u, y0 + h); g.stroke(); const w = lerp(a, b, u); g.beginPath(); g.moveTo(-w, y0 + h * u); g.lineTo(w, y0 + h * u); g.stroke(); }
  if (Math.random() < .45) steam.push({ x: rnd(-b, b), y: y0 + rnd(0, h), v: rnd(16, 34), r: rnd(3, 8), a: rnd(.2, .5) });
  // 我的碗＋湯勺
  if (cooking) { if (pour) { level = Math.min(1.12, level + pour); bowl.br = Math.min(1, level); } bowlDraw(g, bowl, bx, by, 1); if (held) { const lx = bx + 8, ly = by - 46; Q(g, '#c8ccd4', 3, [[lx + 4, ly], [lx + 34, ly - 54]]); P(g, '#aeb3bd', [[lx - 14, ly - 4], [lx + 14, ly - 4], [lx + 10, ly + 9, lx, ly + 10], [lx - 10, ly + 9, lx - 14, ly - 4]]); P(g, '#dc9a48', [[lx - 13, ly + 1], [lx - 9, ly + 1], [lx - 6, by - 3], [lx - 11, by - 3]]); if (level > 1) for (let i = 0; i < 6; i++) E(g, '#dc9a48', bx + rnd(-46, 46), by + rnd(2, 24), 1.6, 1.6); }
    const gx = bx + (nar ? 62 : 52), gy = by - 18; R(g, '#2a1a1c', gx, gy, 7, 44); R(g, '#5d3a2c', gx + 1, gy + 1, 5, 42); const hh = 42 * bowl.br; R(g, level > 1 ? '#e8574a' : '#f2b45c', gx + 1, gy + 43 - hh, 5, hh); [.45, .8].forEach(v => R(g, '#fff3d8', gx - 2, gy + 43 - 42 * v, 11, 1)); }
}
let held = false;
function loop(ts) {
  if (!on) return; const t = ts / 1000, dt = Math.min(.05, t - T0 || .016); T0 = t; pour = held ? dt * .55 : 0;
  if (Math.random() < dt * .16 && cars.length < 2) { const v = pick([-1, 1]) * rnd(70, 120); cars.push({ x: v > 0 ? -460 : 460, v }); } cars.forEach(c => c.x += c.v * dt); cars = cars.filter(c => Math.abs(c.x) < 480);
  if (Math.random() < dt * .22 && peds.length < 4) { const v = pick([-1, 1]) * rnd(14, 26); peds.push({ x: v > 0 ? -400 : 400, v, s: rnd(0, 6), c: pick(['#2c2438', '#3a2a34', '#28323e']), u: pick(['#7c3440', '#31506b', '#5c5a3a', '#4c3a60']) }); } peds.forEach(p => p.x += p.v * dt); peds = peds.filter(p => Math.abs(p.x) < 420);
  scene(t, dt); api.frames++; raf = requestAnimationFrame(loop);
}

/* ================= 對話與流程 ================= */
const wait = ms => new Promise(r => setTimeout(r, ms)), tone = (f, v, d) => { try { CG().SND && CG().SND.tone(f, v, d); } catch (e) { } };
const alive = g => { if (g !== gen) throw 'stop'; };
let adv = null;
const PITCH = { jie: 300, lin: 420, man: 520, xu: 210, guo: 170, chen: 250, di: 440, aunt: 340 };
async function say(who, s, g) {
  alive(g); const nr = s[0] === '*'; let m = s.match(/^\[(\w)\]/), x = s.replace(/^\[\w\]|^\*/, ''); const c = cust && cust.id === who ? cust : crowd.find(k => k.id === who); if (c && m) c.ex = m[1];
  const box = q('.tx'), t = q('.t'); q('.dl').classList.remove('off'); box.classList.toggle('nar', nr); q('.nm').style.display = nr ? 'none' : ''; if (!nr) q('.nm').innerHTML = `${WHO[who].n}<small>${WHO[who].r}</small>`; q('.tx i').style.visibility = 'hidden'; if (c) c.talk = !nr;
  let skip = false; adv = () => skip = true; for (let i = 1; i <= x.length && !skip; i++) { t.textContent = x.slice(0, i); if (!nr && i % 2) tone(PITCH[who] * rnd(.94, 1.08), .012, .06); await wait('，。？！…'.includes(x[i - 1]) ? 130 : 34); alive(g); } t.textContent = x; if (c) c.talk = false; q('.tx i').style.visibility = '';
  await new Promise(r => adv = r); adv = null; alive(g); tone(660, .012, .05);
}
async function choose(list, g) { alive(g); const b = q('.chs'); q('.dl').classList.remove('off'); b.innerHTML = list.map((l, i) => `<button type="button" data-c="${i}" style="animation-delay:${i * .08}s">${l}</button>`).join(''); const r = await new Promise(r => b.onclick = e => { const k = e.target.closest('[data-c]'); if (k) r(+k.dataset.c); }); b.innerHTML = ''; alive(g); tone(523, .03, .3); return r; }
async function cook(w, hint, g) {
  alive(g); q('.dl').classList.add('off'); bowl = newBowl(); level = 0; cooking = true; camT = 1; q('.ask').textContent = hint; q('.ask').classList.remove('off'); q('.ck').classList.remove('off');
  q('.co').innerHTML = Object.keys(CO).map(k => `<button type="button" data-k="${k}">${CO[k]}</button>`).join(''); q('.co').onclick = e => { const k = e.target.closest('[data-k]'); if (!k) return; bowl.co = k.dataset.k; tone(880, .02, .12); q('.co').querySelectorAll('button').forEach(b => b.classList.toggle('on', b === k)); };
  const go = q('.go'); const chk = setInterval(() => go.disabled = !(bowl.it.length === 3 && bowl.br > .06) || fly.length > 0, 120); go.disabled = true;
  if (!D.tut) { D.tut = 1; q('.ask').innerHTML += '<br><small>點鍋裡的料夾三樣，按住舀湯，選佐料，再端給客人。夾錯了點碗就會放回去。</small>'; }
  await new Promise(r => go.onclick = r); clearInterval(chk); alive(g); held = false; cooking = false; camT = 0; q('.ck').classList.add('off'); q('.ask').classList.add('off'); served = { b: bowl, t: T0, left: 1, x: cust && cust.two ? 0 : 0 }; tone(523, .04, .4); setTimeout(() => tone(784, .04, .5), 120); await wait(650); alive(g); return judge(w, bowl);
}
function judge(w, b) { if (!w) return 2; if (b.it.some(i => (w.no || []).includes(i))) return 0; const hit = b.it.filter(i => w.it.includes(i)).length, need = w.need || (w.one ? 1 : 2), br = b.br >= w.br[0] && b.br <= w.br[1], co = !w.co || w.coSoft || (b.co || 'none') === w.co; return hit >= need && br && co ? 2 : hit >= 1 && (br || co) ? 1 : 0; }
async function eat(g) { if (cust) cust.eat = true; for (let i = 1; i <= 3; i++) { await wait(650); alive(g); if (served) served.left = 1 - i * .3; tone(240 + i * 30, .02, .1); } if (cust) cust.eat = false; }
async function enter(id, g) { cust = { id, ex: 'n', a: 0 }; tone(1319, .03, .5); setTimeout(() => tone(988, .03, .7), 140); await wait(900); alive(g); }
async function leave(g) { q('.dl').classList.add('off'); if (cust) cust.leave = true; await wait(750); alive(g); cust = null; served = null; await wait(500); alive(g); }
async function visit(k, g) {
  const v = V[k], w = v.who; await enter(w, g); for (const s of v.in) await say(w, s, g);
  const c = await choose(v.ch.map(x => x[0]), g), r = v.ch[c]; if (r[2]) D.tr[w] = (D.tr[w] || 0) + 1; await say(w, r[1], g); for (const s of v.ask) await say(w, s, g);
  if (k === 'chen3') { cust.two = 'man'; cust.ex2 = 'd'; }
  const z = await cook(v.w, v.ask.filter(s => s[0] !== '*').map(s => s.replace(/^\[\w\]/, '')).join(''), g); D.tot++; if (z === 2) { D.gr++; D.tr[w] = (D.tr[w] || 0) + 1; }
  await eat(g); if (z === 2) { sparkle = 1.8; cust.ex2 = 'h'; tone(659, .04, .8); setTimeout(() => tone(880, .04, 1), 160); } for (const s of z === 2 ? v.great : z ? v.ok : v.off) await say(w, s, g); for (const s of v.out) await say(w, s, g);
  if (v.keep && !D.keep.includes(v.keep[0])) { D.keep.push(v.keep[0]); await leave(g); await page(`<p>檯面上多了一樣東西</p><h2>${v.keep[1]}</h2>`, [['收好', 1]], g); } else await leave(g);
}
async function page(html, btns, g) { const p = document.createElement('div'); p.className = 'pg'; p.innerHTML = `<div>${html}<div class="bt">${btns.map((b, i) => `<button type="button" data-v="${i}" class="${i ? '' : 'pri'}">${b[0]}</button>`).join('')}</div></div>`; BOX.appendChild(p); const r = await new Promise(r => p.onclick = e => { const b = e.target.closest('[data-v]'); if (b) r(btns[b.dataset.v][1]); }); p.remove(); alive(g); tone(587, .03, .3); return r; }
const title = () => q('.bar b').textContent = D.done && free ? '隨便開張' : NT[N] || '';
let free = false;
function setNight(n) { N = n; title(); makeBg(); rainSnd(); }
function rainSnd() { const S = CG().SND; if (S && S.ac && S.gR) S.gR.gain.setTargetAtTime(on && sndOn ? (RAIN[N] ?? .5) * .3 : S.mode === 1 ? .32 : 0, S.ac.currentTime, .6); }
let sndOn = true;
async function story(g) {
  while (D.n < 8) {
    setNight(D.n); if (!D.v) { await page(`<h2>${NT[D.n]}</h2>${NOTE[D.n] ? `<p class="nt">${NOTE[D.n]}</p>` : '<p>湯還是溫的。有一個很熟的腳步聲，拖著行李箱。</p>'}`, [[D.n === 7 ? '把燈打開' : '開攤', 1]], g); }
    if (D.n === 7) { await finale(g); return; }
    while (D.v < NIGHT[D.n].length) { await visit(NIGHT[D.n][D.v], g); D.v++; save(); }
    const n = D.n; D.n++; D.v = 0; save(); try { CG().glimAdd && CG().glimAdd(2, '小攤'); } catch (e) { }
    const r = await page(`<h2>打烊</h2><p>${['你把椅子倒過來放。地上有三個人的鞋印，雨一下子就沖掉了。', '許老師的傘忘在椅子邊。你把它靠在最乾的角落。', '你把火關掉，鍋子還響了一下子。', '你擦檯面的時候，擦到一小塊橡皮擦屑。', '對面的招牌先熄了。這條街只剩你這一盞。', '起霧了。走回家的路上，你哼了兩句不知道誰的歌。', '明天阿姨就回來了。你把鍋子刷得很亮。'][n]}</p>${D.keep.length ? `<div class="kp">${D.keep.map(k => `<span>${KN[k]}</span>`).join('')}</div>` : ''}`, [['下一晚', 1], ['今天先到這裡', 0]], g); if (!r) return close();
  }
  await freeRun(g);
}
const KN = { menu: '改過錯字的價目表', radio: '103.7 的貼紙', cloth: '阿蒂的杯墊', tag: '反光貼紙', star: '藥單星星', tick: '打了紅勾的收據', draw: '小曼的畫' };
async function finale(g) {
  await enter('aunt', g); for (const s of ['[h]我回來了。……哎唷，鍋子怎麼比我在的時候還亮。', '[n]時差還沒過，睡不著，就過來看看。', '[h]來，我坐客人的位子。這輩子第一次坐這邊。你配一碗給我，不要問我要吃什麼。']) await say('aunt', s, g);
  await cook(null, '不要問我要吃什麼。', g); await eat(g); const b = served.b.it; const C = { radish: '蘿蔔有先放。好，你有聽我的話。', egg: '蛋有滷透。我兒子也愛這個，他一次吃三顆。', cab: '菜捲……這個不是我捲的，比我捲的緊。誰教你的？', mixue: '給老人家吃米血，你很敢喔。', corn: '玉米喔，我要啃很久。也好，我今天沒有要去哪裡。', tofu: '油豆腐會燙嘴。會燙就對了。', tenp: '甜不辣。你把我當小孩。', mush: '香菇有香。湯沒有滾過頭。', pouch: '福袋我綁了十年，第一次有人綁給我吃。' };
  await say('aunt', '[d]' + C[b[0]], g); await say('aunt', '[s]' + (D.gr >= 14 ? '……味道跟我的不一樣。是你的味道了。' : '……嗯。我可以多去幾天，也沒關係的嘛。'), g); served = null; await say('aunt', '*對街有人在揮手。不只一個。', g); await leave(g);
  for (const [id, a, z] of LAST) { crowd.push({ id, ex: 'h', a: 0 }); tone(784 + crowd.length * 60, .03, .5); await wait(600); await say(id, (D.tr[id] || 0) >= 4 ? z : a, g); }
  await say('jie', '*許老師看著小傑少寫一個字的便條紙，拿出了紅筆。阿蒂在教小曼唱歌。阿國的手機開著擴音，有人在裡面笑。', g); crowd.forEach(c => c.ex = 'h'); sparkle = 1.8; await say('jie', '*你抬起頭。雨停了，月亮在招牌上面。', g);
  q('.dl').classList.add('off'); await wait(2600); alive(g); D.done = 1; save(); try { CG().glimAdd && CG().glimAdd(8, '小攤'); } catch (e) { }
  const r = await page(`<h2>八個晚上</h2><p>你端出了 ${D.tot} 碗，其中 ${D.gr} 碗剛剛好。</p><p class="nt">備用鑰匙你留著。<br>哪天睡不著，就自己來開燈。<br>——阿姨</p><div class="kp">${D.keep.map(k => `<span>${KN[k]}</span>`).join('')}</div>`, [['收下鑰匙', 1], ['隨便開張一晚', 2]], g); crowd = []; D.n = 8; save(); if (r === 2) await freeRun(g); else close();
}
async function freeRun(g) {
  free = true; crowd = []; setNight(pick([0, 1, 3, 4, 7])); let ok = 0; const ids = ['jie', 'lin', 'man', 'xu', 'guo', 'chen', 'di'].sort(() => Math.random() - .5), rs = [...RID].sort(() => Math.random() - .5);
  for (let i = 0; i < 5; i++) { const id = ids[i], [s, w] = rs[i], ww = { ...w }; if (id === 'di' && !ww.no) ww.no = ['mixue', 'pouch']; await enter(id, g); await say(id, pick(['[h]你今天有開喔！', '[n]還有位子嗎？', '[h]我就知道燈會亮著。', '[t]晚安。今天好長。']), g); await say(id, (id === 'di' && !(w.no || []).includes('mixue') ? '[n]不可以的那兩個，你記得吧？' : '[n]') + s, g); const z = await cook(ww, s, g); await eat(g); if (z === 2) { ok++; sparkle = 1.8; } await say(id, z === 2 ? pick(['[h]對，就是這個。', '[h]你怎麼每次都知道。', '[h]剛剛好。']) : z ? pick(['[n]好吃。差一點點。', '[n]嗯，有對一半。']) : pick(['[t]呃，你今天是不是也累了。', '[n]不太對，不過是熱的，熱的就好。']), g); await leave(g); }
  const nb = ok > D.best; D.best = Math.max(D.best, ok); save(); const r = await page(`<h2>打烊</h2><p>五位客人，${ok} 碗剛剛好。${nb ? '<br>這是你最好的一晚。' : ''}</p>`, [['再開一晚', 1], ['回家', 0]], g); if (r) return freeRun(g); close();
}
/* ---- 操作 ---- */
const hit = p => { for (let i = 0; i < 9; i++) { const [x, y, z] = cell(i); if (Math.abs(p[0] - x) < 35 * z && Math.abs(p[1] - y) < 18 * z) return i; } return null; };
function tip(i) { const e = q('.tip'); if (i == null || !cooking) return e.classList.remove('on'); const [x, y] = cell(i), s = toS(x, y - 20); e.innerHTML = `<b>${IT[IDS[i]][0]}</b><br>${IT[IDS[i]][1]}`; e.style.left = cl(s[0], 124, W - 124) + 'px'; e.style.top = Math.max(120, s[1]) + 'px'; e.classList.add('on'); }
cv.addEventListener('pointermove', e => { mx = cl(e.clientX / W * 2 - 1, -1, 1); if (!cooking) return; const h = hit(toW(e)); if (h !== hover) { hover = h; tip(h); } cv.style.cursor = h != null ? 'pointer' : ''; });
cv.addEventListener('pointerdown', e => { if (!cooking) { adv && adv(); return; } const p = toW(e), { bx, by } = geo(), i = hit(p); if (i != null) { hover = i; tip(i); take(i); } else if (Math.abs(p[0] - bx) < 46 && Math.abs(p[1] - by - 6) < 26 && bowl.it.length && !fly.length) { bowl.it.pop(); tone(300, .03, .12); } });
function take(i) { if (bowl.it.length + fly.length >= 3) return; const { bx, by } = geo(), [x, y] = cell(i), id = IDS[i], b = bowl; tone(420, .03, .1); fly.push({ id, a: [x, y], b: [bx, by - 4], k: 0, done() { b.it.push(id); tone(620, .03, .12); } }); }
q('.tx').addEventListener('click', () => adv && adv());
{ const l = q('.ld'), st = e => { e.preventDefault(); if (!cooking) return; if (level > 1) level = bowl.br = 0; held = true; }, en = () => held = false; l.addEventListener('pointerdown', st); ['pointerup', 'pointercancel', 'blur'].forEach(k => addEventListener(k, en)); l.addEventListener('contextmenu', e => e.preventDefault()); l.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') st(e); }); l.addEventListener('keyup', en); }
addEventListener('keydown', e => { if (!on) return; e.stopImmediatePropagation(); if (e.key === 'Escape') return close(); if (BOX.querySelector('.pg')) return; const b = q('.chs').children; if (b.length && b[e.key - 1]) return b[e.key - 1].click(); if (cooking && e.key >= 1 && e.key <= 9) return take(e.key - 1); if ((e.key === ' ' || e.key === 'Enter') && adv && !b.length) { e.preventDefault(); adv(); } }, true);
q('.bar').addEventListener('click', e => { const a = e.target.dataset.a; if (a === 'out') close(); if (a === 'snd') { sndOn = !sndOn; e.target.style.opacity = sndOn ? 1 : .5; rainSnd(); } });
addEventListener('resize', () => on && size());
document.addEventListener('visibilitychange', () => { if (on && !document.hidden) { cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); } });

function close() { gen++; on = false; free = false; cancelAnimationFrame(raf); BOX.hidden = true; cooking = held = false; adv = null; cust = served = null; crowd = []; fly = []; steam = []; cam = camT = 0; BOX.querySelectorAll('.pg').forEach(p => p.remove()); ['.dl', '.ck', '.ask'].forEach(s => q(s).classList.add('off')); q('.chs').innerHTML = ''; q('.tip').classList.remove('on'); save(); rainSnd(); card(); }
async function open(reset) {
  if (on) return; D = load(); if (reset) { D = Object.assign(load(), { n: 0, v: 0, tr: {}, keep: [], gr: 0, tot: 0 }); save(); } on = true; BOX.hidden = false; const g = ++gen; drops = Array.from({ length: 150 }, () => ({ x: rnd(-380, 380), y: rnd(-190, 200), v: rnd(330, 480), l: rnd(6, 13), i: Math.random() })); N = Math.min(D.n, 7); size(); raf = requestAnimationFrame(loop); rainSnd();
  try { if (D.n > 7) { const r = await page('<h2>巷尾的小攤</h2><p>鑰匙在口袋裡。燈還沒開。</p>', [['隨便開張', 1], ['從第一夜重來', 2], ['回家', 0]], g); if (!r) return close(); if (r === 2) { close(); return open(true); } await freeRun(g); } else await story(g); } catch (e) { if (e !== 'stop') { console.error(e); close(); } }
}
/* ---- 主畫面入口 ---- */
function card() { let c = document.getElementById('stallCard'); const a = document.getElementById('ids'); if (!a) return; if (!c) { c = document.createElement('button'); c.type = 'button'; c.id = 'stallCard'; a.before(c); c.onclick = () => { CG().SND && CG().SND.unlock(); open(); }; }
  const d = load(); c.innerHTML = `<canvas width="140" height="88"></canvas><div><b>巷尾的小攤</b><span>阿姨去德國看兒子，你幫她顧八個晚上的關東煮。聽客人說話，猜他今晚想吃什麼。</span><span style="color:#ffcb98">${d.n > 7 ? `已完成，隨時可以再開張` : d.n || d.v ? '繼續：' + NT[d.n] : '新的長篇故事'}</span></div>`;
  const k = c.querySelector('canvas').getContext('2d'); k.fillStyle = '#2a1826'; k.fillRect(0, 0, 140, 88); const gr = k.createRadialGradient(70, 20, 4, 70, 40, 80); gr.addColorStop(0, 'rgba(255,180,100,.75)'); gr.addColorStop(1, 'rgba(255,150,80,0)'); k.fillStyle = gr; k.fillRect(0, 0, 140, 88); ['xu', 'man', 'jie'].forEach((p, i) => k.drawImage(person(p, 'h', 1 + i), 6 + i * 42 - 14, 14, 72, 80)); R(k, '#a3663c', 0, 78, 140, 10); R(k, '#f0b878', 0, 78, 140, 1); for (let x = 0; x < 140; x += 20) P(k, x / 20 % 2 ? '#e9d7b4' : '#a03a34', [[x, 0], [x + 20, 0], [x + 20, 7], [x + 10, 13, x, 7]]); }
const api = window.Stall = { open, close, get on() { return on; }, frames: 0, dbg: { V, judge, take: i => take(i), get bowl() { return bowl; }, set(k, v) { if (k === 'br') level = bowl.br = v; if (k === 'co') bowl.co = v; }, get D() { return D; }, get cooking() { return cooking; }, adv: () => adv && adv(), NIGHT, IDS, person, WHO } };
card();
})();
