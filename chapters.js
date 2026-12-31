// Each clue lives with its physical location. No network or timer is required to solve a puzzle.
const TideChapters = (() => {
  const chapters = [null,
    {name:'潮痕以下', rooms:['office','stairs','archive']},
    {name:'第十八人', rooms:['mail','wash','gate'], exit:'buzzer', time:'鯨灣邨　乙座地下', enter:'跟住濕腳印',
     intro:['「映雯，你記唔記得嗰晚數到幾多個人？」','「十七個。」電話嗰頭係九歲嘅我。','「咁你有冇數埋自己？」','十五……十六……十七……十八。','我拎起聽筒。數到十八嗰把聲老過我。電話線另一頭，穿過咗乙座地下嘅信箱。']},
    {name:'沒有出口的三樓', rooms:['loop','call','landing'], exit:'cross', time:'三樓　第三道門', enter:'行向紅波',
     intro:['鐵閘開咗。門後又係三樓。','地下有一行細腳印，左腳着鞋，右腳冇着。每到樓梯口，腳印就調頭。','我一直記得係我帶婆婆上樓。點解我記唔起，邊隻手拖住佢？']},
    {name:'母親的房間', rooms:['kitchen','sew','bed'], exit:'pillow', time:'一九九九年　九月十五夜', enter:'接替夜更',
     intro:['我伸手開燈，手背多咗一撻熨斗印。','「媽，你又要出更呀？」床上面個女仔擰轉面。','今次我係何素蓮。離出事仲有六個鐘。記得帶兩樣嘢返工，唔好再漏低。']},
    {name:'退潮之前', rooms:['deep','pump','hall'], exit:'mike', time:'海平面下　五米一', enter:'沉落水底',
     intro:['一滴水落喺交更紙。第二滴，成張紙已經浮起。','水退咗之後，報紙話乙座係空樓。可我腳底下，有成條邨嘅燈。','每盞燈前面，都擺咗張凳。全部面向同一個人。']},
    {name:'誰在數數', rooms:['window','desk','door','vault'], exit:'hand', time:'清拆前　最後一更', enter:'返去報訊室',
     intro:['我咳咗一啖海水。手背上面撻熨斗印冇咗。','窗外仲有一隻艇未開。艇上個老人家用電筒照過嚟。','佢唔係等警報。佢等緊我答佢。']},
  ];
  let english=false;
  const number=n=>english?'Chapter '+n:'第'+'〇一二三四五六'[n]+'章';
  const puzzles={};
  const seq=(choices,goal,extra={})=>({type:'seq',choices:choices.split(' '),goal,...extra});
  const wheels=(labels,values,goal,extra={})=>({type:'wheel',labels:labels.split(' '),values:values.split(' '),goal,...extra});
  const panel=(choices,goal,extra={})=>({type:'panel',choices:choices.split(' '),goal,...extra});
  const thread=(goal,extra={})=>({type:'thread',goal,...extra});
  const dial=goal=>({type:'dial',goal});
  const pour=(cups,goal,labels)=>({type:'pour',cups,goal,labels:labels.split(' ')});
  const lights=(goal,extra={})=>({type:'lights',goal,...extra});
  const rows=(choices,goal)=>({type:'rows',choices:choices.map(line=>line.split(' ')),goal});
  const pipes=(shapes,goal,extra={})=>({type:'pipes',shapes,goal,...extra});
  function add(id,art,name,need,mechanism,inscription,clue,solution,lines,extra={}) {
    const chapter=art==='secret'?5:chapters.findIndex(c=>c?.rooms.includes(art));
    const p={id,chapter,art,name,need:need?need.split(' '):[],...mechanism,inscription,clue,solution,lines:lines.split('|'),...extra};
    puzzles[id]=p;
    TideStory.entries[id]={label:name,meta:number(chapter)+'　·　'+chapters[chapter].name,lines:p.lines};
  }
  // II. A fourth family member does not have to be another tenant.
  add('notice','mail','遷出通告','',{type:'read'},'','','',
    '乙座三樓　／　未交匙單位|每層同每個直行，仲有人嘅單位數都係 1、3、1。|管理處用紅筆寫住「已清空」。兩個字下面，仲有啲鉛筆膠碎。');
  add('boxes','mail','信箱入面嘅九盞燈','',lights('010111010'),'撳一個箱扣，連上下左右嘅燈都會反轉。對返通告入面未交匙嘅單位。','邊上數字係每行每列嘅燈數。中間嗰行同嗰列要全亮。','復位後撳左上、右上、正中、下中。',
    '三〇五室。信封封口黐住一把細細嘅拆線刀。|分戶紙上寫住「何素蓮，一人」。背面原本仲黐住一張相，四角白過中間。|一條鞋帶畫喺封口，起點係左上。向右行兩格，向下兩格，打斜返中心，再向左落。',{take:'拆線刀',verb:'拉開'});
  add('laces','mail','落單嘅紅鞋','boxes',thread('0125846',{cloth:'shoe'}),'穿返七個鞋孔。最舊嗰截線頭喺左上。','信封背面條線有兩個直角，再斜穿中心。','由左上開始，順序撳 1、2、3、6、9、5、7。','鞋舌入面縫住「何映雯」。鞋底夾住三粒洗衫代幣。|鞋底係乾嘅。鞋面有水。邊個抱過我？',{take:'洗衫代幣',verb:'索實鞋帶'});
  add('pegs','wash','晾衫繩','boxes',seq('紅衫 白襪 黃褸 藍裙 綠巾','31042',{cloth:'rack'}),'解開衫腳啲結，照原本次序掛返。紅衫正中，白襪貼住藍裙右邊，黃褸最右，綠巾唔挨藍裙。','中間畀紅衫佔咗，剩低邊兩個相連嘅位畀藍裙同白襪？','藍裙、白襪、紅衫、綠巾、黃褸。','紅衫入面收埋一張過底紙。|三樓五戶，各有四、三、二、五、三個人。每人派一張飯票。小童跟大人食，唔派飛。|阿媽件黃褸件衫腳，點解有兩個左袖口？',{use:'boxes',verb:'拉直條繩'});
  add('washload','wash','過水缸','laces',pour([8,5,3],'440','大缸 面盆 水殼'),'一共八升水，冇刻度。每次要倒到一邊滿或者另一邊空。分兩份一樣多，水殼留空。','先裝滿面盆，再倒滿水殼。倒返水殼入大缸，保住面盆入面嘅兩升。','大→盆，盆→殼，殼→大，盆→殼，大→盆，盆→殼，殼→大。','洗衫機甩水甩咗三次。滾筒敲出「重、輕輕、重、輕」。|婆婆教我認門，話聽到呢幾下就開得。我仲笑佢有鎖匙都要敲門。',{use:'laces',verb:'過水'});
  add('mat','gate','門氈底嘅飯票','pegs',wheels('戶數 票・十 票・個 免票','0 1 2 3 4 5 6 7 8 9','5171'),'逐戶點算。飯票分十位同個位。每個名有一張，跟大人食嗰個另外計。','晾衫繩嘅過底紙有五組人數。再對一對紅鞋個名。','五戶、十七張飯票、一個免票小童。校到 5、1、7、1。','第十七張飯票攤開，入面有半個兒童車票套，貼住我張相。|相背有三個鉛字，左邊 7，中間 1，右邊 4。相紙印住「由鏡入面讀」。',{verb:'夾返飯票'});
  add('rap','gate','門環','washload',seq('輕 重','10010',{beats:true}),'門外冇鎖孔。門環有兩邊，聲音一輕一重。','過水缸最後幾下係你同婆婆先知嘅暗號。','重、輕、輕、重、輕。','「喂，阿雯？我對腳行唔到咁快。你拎住部電話，撳返自己個房號，跟住先撳相背面嗰三個字。」|佢話自己行唔到。點解我記得佢跑得快過我？',{verb:'等人應門'});
  add('buzzer','gate','閘邊通話器','mat rap',dial('305417'),'頭三位係房號，尾三位係住戶密碼。','門環入面把聲講咗次序。先睇信箱，再反轉相背面嗰三個數。','撥 305 417。','「何太？你張分戶紙得你一個，咁你個女呢？」|「小朋友唔算一戶，你叫我剔走佢。我照剔。依家你連我都剔埋。」|聽筒入面有幾下彈波聲。右邊一下，左邊兩下，再右邊一下。',{verb:'駁通'});

  // III. Each pass through the lift changes the same landing.
  add('ball','loop','走廊嘅紅波','',seq('左 右','1001',{beats:true}),'撳牆身俾個波反彈。照閘邊聽到嘅方向。','上一章通話器收線前，個波撞過四次牆。','右、左、左、右。','波碌到升降機門口，停喺一個凹晒嘅銀仔上面。上面刻住「反方向打返屋企」。|七歲嗰年冇屋企電話。我識背嘅，得嗰部閘邊機。',{take:'凹銀仔',verb:'放手'});
  add('book','call','電話簿','',{type:'read'},'','','','樓層內線只用三位房號，唔使密碼。|頁邊有人寫低一首數白欖。搭𨋢落，上樓行；鐘指上，腳向下；鐘指左，靠右行。|轉角有兩行細字。第一轉搵鞋，第二轉搵人，第三轉，唔好再望鐘。');
  add('ring','call','紅色公用電話','ball',dial('503'),'投一蚊。接線生問我記唔記得返屋企條路。','淨係撥房號。跟凹銀仔嗰句做。','三〇五反轉，撥 503。','「阿雯，唔好跟我行。我喺電話入面見到你行返轉頭三次。」|聽筒有三下鐘聲。十二點、九點、三點。紙船入面，箭嘴指住升降機。',{use:'ball',verb:'接線'});
  add('face','landing','倒行嘅鐘','ring',wheels('頭聲 二聲 三聲','↑ → ↓ ←','213',{compass:true}),'三個影同一支針。將鐘聲譯成我對腳應該行嘅方向。','電話簿教你遇到鐘點行。每一次都同支針掉轉。','十二、九、三點，反方向係下、右、左。','我喺消防喉轆後面搵到右腳隻鞋。|我伸手拎，鞋入面有張寫住「左」嘅紙。鞋尖向住升降機。',{verb:'鬆開鐘擺'});
  add('first','loop','升降機・第一次','face',seq('留喺度 上 落','2'),'得一個掣會帶我離開。頁邊首數白欖講過。','上樓行樓梯，搭𨋢呢？','撳「落」。','三樓。又係三樓。|今次，我喺𨋢門倒影見到一隻有皺紋嘅手。個波冇影。消防喉轆後面傳嚟呼吸聲。',{verb:'閂門',pass:1});
  add('hose','landing','喉轆背面','first',pipes('LIL','112',{ends:['底','底']}),'撳喉管逐節轉。由左下面入，一路通到右下面。','中間要打橫。兩邊彎位開口都要向下，亦要向內。','左邊接右同下，中間橫，右邊接左同下。','喉管入面跌咗粒跌打酒樽蓋。細個我扭唔開，婆婆會咬住佢扭。|樽蓋有四組牙印。密、疏、疏、密。我記得電話接通嗰陣，佢喘氣嘅快慢。',{verb:'開水掣'});
  add('breath','call','聽筒嘅第二把聲','hose',seq('短 長','0110',{beats:true}),'牙印越密，抖氣之間隔得越短。覆返佢嘅呼吸。','睇喉轆跌出嚟個樽蓋。','短、長、長、短。','一個女人講：「陳太，你隻腳咁樣，點解仲要落去？」|「我同個細路講好咗。留喺度，等我。佢真係會等㗎。」|升降機一開，請照佢叫細路做嘅做。',{verb:'回覆'});
  add('second','loop','升降機・第二次','breath',seq('留喺度 上 落','0'),'婆婆叫我做咩？','電話入面，佢應承咗返嚟。','揀「留喺度」。','我冇行入去。四面牆一齊沉低咗一層。牌仲係寫住三樓。|紅波條影，變咗一隻紙船。',{pass:2,verb:'等'});
  add('boat','landing','紙船嘅摺痕','second',thread('630147852'),'摺返嗰晚條路。由左下直上兩格，右一，直落兩格，右一，再直上兩格。','摺痕係一個側卧嘅「山」字。逐個孔撳，唔好跳格。','7、4、1、2、5、8、9、6、3。','攤開張紙。原來係一張相，角落有個細路俯伏喺老人家背脊。|相入面，佢兩隻腳都冇着鞋。我聽到自己一路喊，一路數。背住我嗰個人，每級都停低一停。',{verb:'攤平'});
  add('cross','loop','升降機・第三次','boat',seq('左腳 右腳 停一停','02120212',{beats:true}),'唔好再望鐘。學背住我嗰個人，由左腳開始上四級。','左右腳輪流，每行一級停一停，最後一步都係。','左、停、右、停、左、停、右、停。','我數嘅有時係人，有時係級數。講到十七嗰陣，婆婆要我擰轉頭。|佢叫我望清楚，邊一戶仲有燈。',{verb:'行出三樓'});

  // IV. The player is now the person who signed the record.
  add('date','kitchen','牆上通勝','',{type:'read'},'','','','九月十五　星期三　夜更|二十一點十七分出門。聽朝七點帶阿雯去影學生相。|佢問點解我次次都影兩張。唔通話佢知，分戶紙上面張相，今日又畀人搣咗落嚟？');
  add('rice','kitchen','留飯','',pour([10,7,3],'550','米缸 飯盒 量杯'),'十勺米。屋企同報訊室各留一半。每次倒到滿或者倒晒，量杯要吉。','先用飯盒量七勺，再用量杯舀走兩次，剩返一勺做記號。','缸→盒，盒→杯，杯→缸，盒→杯，杯→缸，盒→杯，缸→盒，盒→杯，杯→缸。','我夾咗半條魚落佢碗。兩隻筷子都放喺右手邊。|櫃桶底張收據寫住「補兩隻左袖，代改。暗袋縫口由右上落到底，經中心穿左下，再直上頂。」',{verb:'閂飯盒'});
  add('steam','kitchen','飯煲掣','rice',seq('煮飯 保溫 斷電','10201',{beats:true}),'熄燈前，照飯煲掣嘅舊印回撥。左至右五個印記係「暖、熱、冷、熱、暖」。','暖係保溫，最凍嗰格冇電。','保溫、煮飯、斷電、煮飯、保溫。','飯煲彈起。下面壓住半張藍色複寫紙。|出更要簽兩份，一張「已發」，一張「收到」。主任話一張紙夠喇，墊一墊，兩個格一齊有字。',{take:'複寫紙',verb:'掀蓋'});
  add('sleeve','sew','黃褸暗袋','rice',thread('2584630',{cloth:'coat'}),'照留飯時搵到嘅收據補返暗袋。每一針都要落孔。','由右上落兩針，穿中心，再去左下。','3、6、9、5、7、4、1。','褸袖駁咗兩次。畀婆婆嗰件，我喺袖口度縫咗五粒鈕。|由手腕向上係白、藍、紅、黃、黑。佢隻眼唔好，摸到第三粒就知要捲幾高。',{verb:'收針'});
  add('mirror','sew','鏡中嘅袖口','sleeve',seq('紅 黃 藍 黑 白','31024',{cloth:'buttons'}),'手腕喺鏡右。照鏡面由左至右，拆返五粒鈕。','將暗袋記低嘅次序倒轉。','黑、黃、紅、藍、白。','鏡入面個女人冇跟我郁。佢隻手不停咁寫「何素蓮」。|最後一粒鈕甩咗漆，露出一條細鎖匙。上面有「雯」字。',{take:'鈕扣鎖匙',verb:'拆線'});
  add('machine','sew','衣車壓腳','steam sleeve',wheels('上線 下線 針距','0 1 2 3 4 5 6 7 8 9','549'),'塞張複寫紙入去。上線用鈕扣總數，下線少一，針距要兩者之和。','數吓袖口有幾多粒鈕。','上線 5，下線 4，針距 9。','我用衣車錐穿複寫紙。簽名下面，多咗三個透光嘅字。|「拆、試、收」。將來拆線、試掣、收樓，都係同一個工程編號。|我摺埋張底紙，放落左邊褲袋。',{use:'steam',take:'穿孔底紙',verb:'踩衣車'});
  add('bag','bed','紅書包','mirror',panel('學生相 複寫紙 飯盒 工作證 小紅鞋','10101'),'唔好擺我返工用嘅嘢入去。阿雯只帶行路要着嘅、午飯用嘅，同聽朝學校要交嘅。','通勝上面寫住聽朝要做咩。','揀學生相、飯盒、小紅鞋。','佢自己執好咗。最低嗰格仲有張圖，成條鯨魚俾人擦走咗，得返九粒白星。|佢話：「媽，四個角同正中間嗰粒，熄燈都會發光。」',{use:'mirror',verb:'拉埋拉鏈'});
  add('stars','bed','床頭夜光星','bag',lights('101010101',{night:true}),'每次撳一粒，連上下左右都一齊變。熄燈之後，阿雯想見到邊幾粒？','想留低四角同中心。試吓先令中心發光。','由全黑開始，九粒星各撳一次。','阿雯將絨鯨塞入枕頭。個肚有條拉鏈。|「如果我瞓咗，媽，你唔使嘈醒我。將鎖匙同我把聲放埋一齊。」',{take:'絨鯨錄音',verb:'熄燈'});
  add('pillow','bed','枕頭底嘅兩個袋','machine stars',rows(['左袋 飯盒 穿孔底紙 錢包','右袋 鎖匙 工作證 絨鯨錄音'],'12'),'一邊留低證據，一邊留低佢把聲。我要帶邊兩樣嘢出門？','翻查衣車壓腳同夜光星。底紙放左邊。','左袋穿孔底紙，右袋絨鯨錄音。','我拎走錄音芯，將自己把鎖匙縫返入鯨魚個肚。|「陳太，今晚幫我睇一睇阿雯。」|「放心，我一世都唔會漏咗佢。」我掛線嗰刻，掛鐘跳快咗六個鐘。',{verb:'出門'});

  // V. Water remembers what was not printed.
  add('chart','deep','水底站牌','',seq('茶檔 屋頂 洗衣房 樓梯','1302'),'退潮時，最高嗰站先露面。排出四站浮返出水嘅先後，包括原本未浸到嗰站。','第一章潮位板。屋頂七米，樓梯四米二，茶檔一米八，洗衣房零米六。','屋頂、樓梯、茶檔、洗衣房。','四個站名下面，仲有一站用黑漆油咗。|「工程艇只停乙座。拆線、試掣、收樓。憑複寫紙驗收。」路線圖右下角穿咗三個窿。',{verb:'刮開油漆'});
  add('ringbuoy','deep','救生圈嘅結','chart',thread('036741258'),'解九個繩結。左上起步，沿左邊落到底，向右一格，直上頂，再沿右邊落到底。','跟繩路逐個撳，包括轉角隔籬嘅孔。','1、4、7、8、5、2、3、6、9。','圈入面係一支短鐵通。兩頭有牙，可以駁返泵房條淡水喉。|有人喺膠圈上面用原子筆寫：「十七，唔好插落去！」',{take:'短鐵通',verb:'鬆結'});
  add('valves','pump','水壓錶','',wheels('入水 回水 餘壓','0 1 2 3 4 5 6 7 8 9','725',{gauge:true,link:true}),'入水同回水加埋係九。入水比回水多五。餘壓等於兩者嘅差。每個手輪都帶動右邊一支針。','兩數加埋係九，差五，入水較大。第三支針係兩數之差。','復位後，入水加兩次，餘壓加五次。','水聲細咗。喉管上面露出箭嘴，入水口向上，出水口向下。|一九九九年六月，警鐘電纜拆咗去做臨時水泵。工程期限兩星期。九月仲未駁返。',{verb:'鎖緊'});
  add('pipe','pump','斷開嘅喉管','valves ringbuoy',pipes('LIIL','0112',{ends:['頂','底']}),'左上角入，右下角出。逐節扭通，水先會流去禮堂。','睇壓力錶旁邊嘅箭嘴，兩截直管要橫放。','左邊接上同右，兩節橫，最右接左同下。','一隻青色嘅粉筆盒浮上嚟。|盒底寫住「臨時庇護站座位」。下半截浸爛咗。盒邊寫住「五人」。婆婆話，張圖掉轉咗睇都一樣。',{use:'ringbuoy',take:'青色粉筆',verb:'放水'});
  add('chairs','hall','九張摺凳','pipe',panel('一 二 三 四 五 六 七 八 九','100111001',{grid:true}),'共五個人。粉筆盒上張圖轉半圈都一樣。','左上對右下。每張凳都有對面嗰張。五係單數，邊張凳要有人坐？','撳 1、4、5、6、9。','最尾張凳背後刻有字。|「9月1日清場。已收回所有單位，無人居住。」|張紙上蓋嘅日期，早過風暴十五日。原來要搬走嘅人，喺張紙上面一早搬走咗。',{verb:'翻凳'});
  add('board','hall','黑板上嘅工程表','chairs',seq('收樓 接通 拆線 試掣','230'),'印出複寫紙透光嗰三道工序，先後要啱。有一道工序從來冇簽過。','第四章衣車留低三個字。','拆線、試掣、收樓。','紙底浮出一張工程圖。所有座數，後備掣都駁返同一部校驗器。主管攞「試掣成功」當成「住戶收到」。|乙座住戶名冊，連同其他七座一齊訂入《空置樓宇》一本。警告根本冇預我哋聽。|站牌後面有道細門。要填到岸之後嗰條路，跟阿媽教嘅口訣。',{use:'pipe',verb:'掃粉筆'});
  add('hatch','deep','站牌背後嘅細門','board',seq('燈 海 岸 閘 梯','240'),'一個細路過海。三幅畫，三步路。','第一章交更簿頁角，阿媽教嘅數法。','岸、梯、燈。','水面突然打直，似一幅玻璃。另一邊有盞好細嘅燈。|我除低對鞋。房入面好似有人瞓緊覺。',{optional:true,verb:'推開暗門'});
  add('whale','secret','舷窗外嘅鯨','hatch',{type:'read'},'','','','我以為佢係鯨。游到埋嚟先見到，肚下面有條拉鏈。|阿媽把鎖匙仲插喺度。佢一路游，我一路數。每經過一道氣泡，盞燈就明滅一次。|兩短，一長，三短。燈座下面有張紙。',{optional:true});
  add('wick','secret','燈芯','whale',seq('短 長','001000',{beats:true}),'用燈回覆窗外面嗰隻鯨。','留意舷窗前面嘅氣泡。','短、短、長、短、短、短。','餅乾罐啪一聲打開。四十七秒原來有兩條聲軌。|「最尾十二秒係通話。我哋想留低自己嘅聲，但係想自己揀畀邊個聽。」|罐底放住一張授權書副本，同一段剪接用嘅白帶。',{optional:true,take:'十二秒白帶',verb:'擰光燈芯'});
  add('mike','hall','台上嘅咪','board',rows(['樓宇檔案 有住戶 空置 待修','試掣信號 到達各層 冇發出 回到原機','工程期間 兩星期 未復線 已復線'],'121'),'核對風暴當晚嘅檔案分類、後備試掣去向，同埋警鐘電纜狀態。','睇摺凳、黑板同水壓錶記錄。有住戶同份檔案點寫係兩回事。','空置、回到原機、未復線。','咪入面傳嚟一把蒼老嘅聲。「我嗰晚返去搵你，喺你隻手攞咗支筆。」|「記唔記得，你數到十七，已經瞓着咗。」|台下有道門通返岸上。離開之前，仲可以返去站牌後面睇吓。',{verb:'推起咪掣'});

  // VI. A wall lamp, in plain view from the start, has been receiving the missing reply.
  add('harbour','window','海面嘅光','',seq('短 長','010011',{beats:true}),'照艇仔嘅光回覆。短光畫點，長光畫橫。一閃一閃，跟住做。','窗框上面嘅鹽漬係「• — • • — —」。','短、長、短、短、長、長。','窗玻璃上面多咗一句：「唔好拎支筆，拎盞燈。」|我一直當係普通枱燈嗰盞，原來接住一條紅線，另一頭鑽入掛鐘後面。',{signal:'• — • • — —',verb:'回閃'});
  add('pendulum','desk','鐘背嘅小錶','harbour',wheels('時 分十 分個 秒十 秒個','0 1 2 3 4 5 6 7 8 9','31747'),'起點用第一章真正發報嘅時刻，秒數校去失去嗰段嘅盡頭。','掛鐘慢四分鐘。原帶長度就係要加嘅秒數。','校到 3 時 17 分 47 秒。','小錶底部甩咗塊膠片。上面刻有一行反字：「收到　／　人手　／　樓梯」。|阿媽簽過兩次。第二次，係喺佢自己整嘅紙上面。',{take:'小錶膠片',verb:'停錶'});
  add('receipt','vault','封存櫃夾層','pendulum',rows(['收樓名冊 空置 十七戶 十八戶','實際在場 十六人 十七人 十八人','負責點名 住戶 免票小童 值班員'],'021'),'將膠片疊喺三張紙上。依次核對檔案分類、樓梯上嘅人數、最初揸筆嘅人。','摺凳背面、紅鞋同飯票。記住點名嗰個都喺度。','空置、十八人、免票小童。','紙邊一條釘書釘啱啱好穿過我張學生相。|阿媽從來冇將我個名補落總冊。佢將我夾喺證人嗰一頁。|「若見此燈，按人手線，駁樓梯，等對方答。」',{use:'pendulum',verb:'透光'});
  add('line','door','門邊嘅保險掣','receipt',rows(['出線 A主線 B後備 C人手','端口 11天台 17校驗 24樓梯','證明 出線紙 對方回覆'],'221'),'今次要聽到對面。照夾層入面嘅做法接線。','第一章回路銘牌，C 係人手，24 先直達樓梯。試掣回條只證明發出過。','C 人手、24 樓梯、對方回覆。','掣後面有三條線。兩條係銅，第三條係黃褸抽出嚟嘅棉線。|一拉，枱燈就着。燈罩底有三短一長嘅刮痕。',{verb:'推掣'});
  add('lamp','desk','枱燈底座','line',seq('短 長','0001',{beats:true}),'撳燈掣，跟門邊嗰幾道刮痕。','保險掣拉出嚟條棉線，令你見到燈罩上嘅花痕。','短、短、短、長。','「阿雯呀，係我。」|「佢話個咪壞咗，叫我哋見到燈就撳返一下。我攬住你，騰唔到手。你瞓到打鼻鼾，仲揸實支筆。」|「我用條鎖匙刮咗一劃，畀佢見到你喺度。然後，我用頭撞咗一下個掣。」|原來額頭嗰撻瘀，婆婆冇呃我。真係撞親。',{verb:'等人覆'});
  add('hand','window','對讀機・第二聲道','lamp',rows(['數到十七 陳婆婆 映雯 何素蓮','補上尾劃 何素蓮 映雯 陳婆婆','留低底紙 陳婆婆 何素蓮 映雯'],'121'),'三個人，三件事。將聲軌按當晚嘅人分開。','對讀機有細路聲。枱燈傳返嚟把聲仲記得點樣落筆。穿孔紙係出更前做。','映雯、陳婆婆、何素蓮。','四十七秒最尾，唔再係一片空白。|一聲好輕嘅撞擊。跟住阿媽喺錄音入面笑咗一下，喊住笑。|「何映雯，收到。」|我攤開手。筆桿上面，仲有婆婆留低嘅牙印。',{verb:'分開聲軌'});

  // Percentages are centred on the painted prop. Narrow views use dedicated framings.
  const rooms={
    stairs:['沉梯間',['gauge',16,33,25,52],['gate',47,55,29,36],['speaker',84,54,18,34]],
    archive:['覆寫室',['splicer',22,51,40,53],['patch',57,45,25,62],['drawer',82,79,27,38]],
    mail:['乙座信箱',['notice',50,25,39,25],['boxes',50,54,42,33],['laces',50,88,19,17]],
    wash:['晾衫台',['pegs',50,24,58,27],['washload',49,63,40,48]],
    gate:['三〇五室',['rap',50,21,27,31],['buzzer',77,26,16,31],['mat',50,90,43,17]],
    loop:['三樓走廊',['first',50,49,19,30],['ball',50,81,15,19]],
    call:['電話角',['ring',51,39,30,53],['book',51,79,46,23]],
    landing:['迴旋梯',['face',50,22,25,24],['hose',51,53,29,34],['boat',50,77,19,13]],
    kitchen:['飯廳',['date',51,31,17,29],['steam',56,55,17,19],['rice',47,76,48,22]],
    sew:['衣車旁',['mirror',55,22,29,39],['machine',55,63,35,40],['sleeve',86,76,25,33]],
    bed:['下格床',['stars',49,31,41,19],['bag',42,57,21,25],['pillow',61,55,17,24]],
    deep:['淹沒嘅巴士站',['chart',50,61,35,28],['ringbuoy',50,89,29,18],['hatch',50,40,39,13]],
    pump:['泵房',['valves',50,25,52,28],['pipe',50,63,54,34]],
    hall:['庇護站',['board',50,39,42,22],['mike',50,59,28,16],['chairs',50,82,84,29]],
    secret:['燈房',['whale',50,25,44,39],['wick',50,68,23,39]],
    window:['報訊室・窗口',['harbour',50,25,53,32],['hand',50,60,35,34]],
    desk:['報訊室・枱面',['pendulum',50,23,24,32],['lamp',30,42,19,37]],
    door:['報訊室・門口',['line',82,32,20,24]],
    vault:['報訊室・櫃門',['receipt',50,48,32,58]],
  };
  const legacy={gauge:'潮位板',gate:'分流閘',speaker:'喇叭箱',splicer:'紙帶機',patch:'回路板',drawer:'私人抽屜'};
  const title=id=>puzzles[id]?.name||legacy[id];
  function fresh(){
    return {chapter:1,furthest:1,art:'',focus:'',step:-1,done:{},work:{},seen:{},frame:0};
  }
  function restore(s) {
    const v=s.voyage={...fresh(),...s.voyage};
    if(!chapters[v.chapter] || (v.chapter>1&&!rooms[v.art])) Object.assign(v,fresh());
    if(v.focus&&!rooms[v.chapter===1?s.room:v.art]?.slice(1).some(([id])=>point(v,id)===v.focus))v.focus='';
    if(v.focus&&!v.work[v.focus])v.focus='';
    if(s.ending&&!v.done.hand) {s.ending=null;s.room='archive';s.started=true;}
    return v;
  }
  function jump(s,n,intro=false) {
    const v=s.voyage;
    if(!chapters[n]||n>v.furthest)return false;
    v.chapter=n;v.art=chapters[n].rooms[0];v.frame=0;v.focus='';v.step=intro&&n!==1?0:-1;
    s.ending=null;
    if(n===1){s.room='office';s.office.detail='';}
    return true;
  }
  function next(s) {
    const v=s.voyage,c=v.chapter;
    if(!(c===1?s.audited:v.done[chapters[c].exit])||c>=6)return false;
    v.furthest=Math.max(v.furthest,c+1);
    return jump(s,c+1,true);
  }
  function point(v,id) {
    if(id==='ring'&&v.done.first)return 'breath';
    if(id==='first')return v.done.second?'cross':v.done.first?'second':'first';
    if(id==='hatch'&&!v.done.board)return '';
    return id;
  }
  const blocked=(v,p)=>p.need.find(key=>!v.done[key]);
  const target=(v,opt=false)=>Object.values(puzzles).find(p=>p.chapter===v.chapter && !!p.optional===opt&&!v.done[p.id]&&p.type!=='read'&&!blocked(v,p));
  function job(s,extra=false) {
    const v=s.voyage;
    const en=english;
    if(v.chapter===1) {
      const o=TideProgress.objective(s);
      if(s.audited&&en)return {key:'phone',text:'The phone is ringing.',hints:['Records vault.','Try the circuit board.','Answer the phone.']};
      if(s.audited)return {key:'phone',text:'查核完成。電話響喇。',hints:['去覆寫室。','撳回路板。','撳「接電話」去第二章。']};
      const jobs={cabinet:'Find the alarm time.',collect:'Look inside the safe.',reader:'Fit the crank.',submerged:'Rewind the reader.',count:'Count everyone.',walk:'Go through the door.',gate:'Open the floodgate.',tape:'Find Mum’s tape.',splice:'Repair the tape.',audit:'Trace the alarm.'};
      return {...o,text:en?jobs[o.key]:o.text,hints:TideStory.hints[o.key]};
    }
    if(extra&&v.done.hatch&&!v.done.whale)return en?{key:'whale',text:'Lamp room',hints:['Try the hidden door.','Look through the porthole.','Tap the whale.']}:{key:'whale',text:'去燈房。',hints:['再試吓站牌背面。','入面有道舷窗。','入去燈房，撳舷窗外面條鯨。']};
    const current=puzzles[v.focus];
    const p=!extra&&current&&!v.done[current.id]&&!blocked(v,current)&&current.type!=='read'?current:target(v,extra);
    if(!p) {
      const exit=puzzles[chapters[v.chapter].exit];
      if(en){const text=v.chapter===6?'File the evidence.':'Go to the next chapter.';return {key:exit.id+'-exit',text,hints:['All clues found.',rooms[exit.art][0]+' · '+exit.name,text]};}
      const place=v.chapter===6?'按「交出檔案」。':'跟住下一章嘅入口行。';
      return {key:exit.id+'-exit',text:place,hints:['呢章嘅線索齊喇。','返去'+rooms[exit.art][0]+'嘅'+exit.name+'。',place]};
    }
    const h=en?rooms[p.art][0]+' · '+p.name:'去'+rooms[p.art][0]+'，睇吓「'+p.name+'」。';
    return {key:p.id,text:h,hints:[h,p.clue,p.solution]};
  }
  function make(p) {
    let a=[];
    if(['wheel','panel','lights','pipes'].includes(p.type))a=Array(p.goal.length).fill(0);
    if(p.id==='boxes')a=[1,0,1,1,1,1,1,1,1];
    if(p.type==='rows')a=Array(p.goal.length).fill(-1);
    if(p.type==='pour')a=[p.cups[0],0,0];
    return {a,source:-1,fitted:!p.use};
  }
  function move(p,w,k,row=0) {
    const a=w.a,n=a.length;
    switch(p.type) {
      case 'seq': case 'dial':case 'thread':
        if(n>=p.goal.length)return '填滿咗。試吓退一格。';
        if(p.type==='thread'&&a.includes(k))return '呢個孔穿過喇。';
        a.push(k);break;
      case 'panel':a[k]^=1;break;
      case 'lights':
        for(let i=0;i<n;i++)if(Math.abs(i%3-k%3)+Math.abs(Math.floor(i/3)-Math.floor(k/3))<=1)a[i]^=1;
        break;
      case 'wheel':{
        const d=p.values.length;
        a[k]=(a[k]+row+d)%d;
        if(p.link)a[(k+1)%n]=(a[(k+1)%n]+row+d)%d;
        break;
      }
      case 'pipes':a[k]=(a[k]+1)%(p.shapes[k]==='I'?2:4);break;
      case 'rows':a[row]=k;break;
      case 'pour':{
        const i=w.source;
        if(i<0){if(!a[k])return '呢個冇嘢。';w.source=k;break;}
        w.source=-1;
        if(i===k)break;
        const amount=Math.min(a[i],p.cups[k]-a[k]);
        if(!amount)return '已經滿咗。';
        a[i]-=amount;a[k]+=amount;break;
      }
    }
    return '';
  }
  function solve(s,id){
    const v=s.voyage,p=puzzles[id],w=v.work[id];
    if(!p||p.chapter!==v.chapter||v.done[id]||blocked(v,p)||v.art!==p.art)return false;
    if(p.type!=='read'&&(!w?.fitted||w.a.join('')!==p.goal))return false;
    v.done[id]=true;
    if(id==='wick'){s.mandate=true;TideProgress.remember(s,'envelope');}
    TideProgress.remember(s,id);
    return true;
  }
  return {setEnglish:value=>{english=value;},chapters,number,puzzles,rooms,legacy,title,fresh,restore,jump,next,point,blocked,target,job,make,move,solve};
})();
