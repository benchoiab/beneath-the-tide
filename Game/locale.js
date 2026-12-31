// All puzzle state is numeric or keyed by ID. Localised copy can be swapped in place.
const TideLang = (() => {
  let english=false;
  const t=(zh,en)=>english?en:zh;
  const S=TideStory,C=TideChapters;
  const bindings=[];
  function bind(object,values) {
    const original=Object.fromEntries(Object.keys(values).map(k=>[k,object[k]]));
    bindings.push(()=>Object.assign(object,english?values:original));
  }
  const entries={
    arrival:['Demolition notice','16 Sep 2026','My name is Ho Ying-man. I restore recordings. Whale Bay Estate comes down at dawn. Mum left a tape here.|The night of the flood, 27 years ago, the alarm supposedly sounded. Seventeen names vanished from the register.|Mum sent me a key. “If you hear your own voice, listen to the silence too.”'],
    lampshade:['The unplugged lamp','Under the shade','Its lead runs through the clock. Three short marks, one long. Mum never let me switch it off.'],
    glass:['Tallies','Inside the window','Three fives and two. After my hand stops, one more stroke appears outside.|Mum used to lift me up to reach this high.'],
    roster:['Roll call','Line 17','Seventeen neighbours on the landing. Next to Granny Chan, “Ying-man to lead.”|Two staples. I used to pin my name tag here.'],
    child:['My voice','Reader','“Three fives and two. All done, Mum.”|Silence. “And the one holding the pencil?”'],
    eighteen:['Eighteen','Steel door','Seventeen neighbours and me. Someone added my stroke on the other side of the glass.'],
    sync:['Time signal','Reader · Radio','The radio chimed at 02:00. Mum wrote down the wall time at the same instant.'],
    stoppedClock:['Stopped clock','Signal office','Just past three. The minute hand reads thirteen. 03:13.'],
    shiftLog:['Shift log','Ho So-lin’s handwriting','The safe takes the true alarm time, four digits, hours first. The wall clock read 01:56 at the radio chime.|Mum drew our old ferry rhyme in the margin. Shore, stairs, lamp.'],
    cabinet:['Note in the safe','Signal office','Fit the crank to the reader. It brings the night of the flood back into focus. Salt keeps the marks water washes away.|Follow the waterline.'],
    firstEcho:['First echo','16 Sep 1999','Water under the door. Someone knocking behind it. The receipt says SENT, then 47 seconds of silence.'],
    revisedNotice:['Reprinted notice','Landing · 2026','03:17. Alarm delivered to every floor. Evacuation complete.|Under torn tape I can make out “lower floors”. Nothing after it.'],
    floodHeights:['Flood marks','Landing · 1999','Peak 5.1 m. Roof 7.0, stairs 4.2, tea stall 1.8, laundry 0.6.|The neighbours scratched three marks below the water with their keys. Someone painted them over.'],
    gateSlip:['Flood receipt','Floodgate','Three flooded places. Seventeen requests for help.|The last reads “Laundry. Mrs Chan. Cannot manage stairs.” A stamp, no follow-up.'],
    speakerMark:['Hidden reel','Speaker · 1999','Mum wrote on the rim, “They told me to throw this tape away. I gave them a blank roll.”'],
    proof:['47 seconds','Records vault','Ho So-lin presses SEND. The main line dies. She switches to backup and the light returns.|An echo inside the cabinet. No bell on the stairs. Her supervisor mutes the mic and tells her to sign.|My voice. “Mum, we’re on the stairs with Granny. We’re waiting for you.”|“Don’t wait. Go up. Count everyone.” I remember reaching seventeen.'],
    ports:['Wiring plate','Records vault · 2026','A main · B backup · C manual. 11 roof · 17 tester · 24 stairs.|The tester sends the signal back to its source. Only a reply proves it reached the stairs.'],
    contactMarks:['Salt tracks','Records vault · 1999','B runs to 17. No current ever reached 24. The stair receipt is blank.'],
    audit:['The audit','Records vault','03:17. The warning went straight back to the sender. They filed the sending slip as proof of delivery, under Mum’s signature.|The disconnected phone rings in my pocket.'],
    envelope:['Residents’ consent','Private drawer','Ying-man, Granny Chan remembers you counting. Everyone signed this.|Publish the wiring, time and my signature. Mute the private calls. Keep the original in an independent archive for those whose voices are on it.|I thought you had to be heard to count. You did your part. My turn now. — Mum']
  };
  for(const [id,[label,meta,lines]] of Object.entries(entries))bind(S.entries[id],{label,meta,lines:lines.split('|')});
  const hints={
    cabinet:'Turn left from the window. Look under the desk lamp.|Compare the radio time on the reader with the slip in the log. Same instant, different clocks.|03:13 plus four minutes. Set the wheels to 0317. Pull the brass handle.',
    collect:'The bolt is loose.|Open the safe. Check the velvet.|Pull the round handle, then take the crank.',
    reader:'The crank has a crescent tip.|Find the reader under the window.|Select the crank, then tap the crescent socket.',
    submerged:'The crank is fitted.|Wind it. Watch the paper feed.|Turn clockwise once or tap the crank four times.',
    count:'Stay in 1999. Count the marks on the glass.|Wipe the mist. Wait. Who counted the seventeen neighbours?|Set the door counter to 18. Pull the handle.',
    walk:'Face the steel door.|Follow the water.|Tap the open door, then go downstairs.',
    gate:'Check the tide board in both years.|Pick only places below 5.1 m, lowest first.|Tap ◉ laundry, ◇ tea stall, ≋ stairs.',
    tape:'Check the speaker on the landing.|The grille is sealed in 2026.|Switch to 1999. Take the tape inside the speaker.',
    splice:'Fit the tape to the splicer in the vault.|Follow the matching marks. The echo came after the switch.|Select the tape and load it. Mic, switch, echo, sign.',
    audit:'Inspect the circuit board in both years.|Follow the salt, then read the 2026 plate. Was there a reply?|Join B to 17. Tap the crossed-out bell.',
    letter:'Find three symbols on the drawer.|Check Mum’s ferry rhyme in the shift log.|In 1999, press shore, stairs, lamp.',
    ending:'Answer the phone.|Who gets to hear the calls?|You can return to this choice after the ending.'
  };
  bind(S,{hints:Object.fromEntries(Object.entries(hints).map(([id,line])=>[id,line.split('|')]))});
  const endings={
    seal:['Keep a Copy','Give it to the residents','They decide when to release it.','Seventeen envelopes at dawn. Granny Chan has written her name twice.|The official record still says “Delivered”. On their copy, the neighbours sign their own names.'],
    release:['A Bell Rings Once','Release the tape','Everyone will hear the private calls.','For the first time in 27 years the file reads “Undelivered”.|The news plays our voices all morning. Granny asks if she can choose who hears hers, just once.'],
    redact:['Above the Waterline','Release the edited copy','Publish the evidence. Keep the calls private.','Twelve seconds of silence. Mum’s signature in full.|Granny collects her recording. “What did you do after seventeen?”|I take her hand. We keep climbing.']
  };
  for(const [id,[title,label,description,lines]] of Object.entries(endings))bind(S.endings[id],{title,label,description,lines:lines.split('|')});
  S.places.forEach((p,i)=>bind(p,{label:['Roof','Stairs','Tea stall','Laundry'][i]}));
  S.rooms[0].walls.forEach((p,i)=>bind(p,{name:['Window','Safe','Door','Desk'][i]}));
  bind(S.items.handle,{label:'Crank',description:'A crescent tip. The word “Reader” is engraved on it.'});
  bind(S.items.tape,{label:'Tape',description:'47 seconds of punched tape.'});
  bind(S.items.mandate,{label:'Letter',description:'Signed by the residents.'});
  S.fragments.forEach((f,i)=>bind(f,{label:['Echo','Sign','Switch','Mic'][i],line:['No bell on the stairs','Sign as delivered','Main to backup','03:17 · Send'][i]}));
  [['Line','Main','Backup','Manual'],['Destination','Roof','Tester','Stairs'],['Stair bell','Rang','Silent']].forEach(([label,...labels],i)=>{
    const r=S.routes[i];
    bind(r,{label,options:r.options.map(([k],j)=>[k,labels[j]])});
  });
  const rooms={stairs:'Flood landing',archive:'Records vault',mail:'Letterboxes',wash:'Laundry',gate:'Flat 305',loop:'Corridor',call:'Payphone',landing:'Stairwell',kitchen:'Kitchen',sew:'Sewing table',bed:'Lower bunk',deep:'Sunken stop',pump:'Pump room',hall:'Shelter',secret:'Lamp room',window:'Window',desk:'Desk',door:'Door',vault:'Safe'};
  for(const [key,name] of Object.entries(rooms))bind(C.rooms[key],{0:name});
  bind(C.legacy,{gauge:'Tide board',gate:'Floodgate',speaker:'Speaker',splicer:'Tape splicer',patch:'Circuit board',drawer:'Private drawer'});
  const chapters=[
    [],['Beneath the Tide'],
    ['The Eighteenth','Block B · Ground floor','Follow the prints','「咁你有冇數埋自己？」','“Did you count yourself?”'],
    ['No Way Down','Third floor · Door 3','Follow the ball','落多一層。又係三樓。','Down another flight. Third floor. Again.'],
    ['Mum’s Room','15 Sep 1999 · Night shift','Take the shift','「媽？」我低頭。呢對手係阿媽嘅。','“Mum?” I look down. These are her hands.'],
    ['Before Low Tide','5.1 m below the surface','Dive','水底成條邨，都仲着住燈。','Every window under the sea is lit.'],
    ['Who’s Counting?','Last shift · Before dawn','Go back','艇上嗰盞燈，等緊我答。','The light on the boat is waiting for my reply.']
  ];
  const sceneNotes=[[],[],
    ['“How many that night, Ying-man?” “Seventeen.” I’m nine again. A much older voice counts on to eighteen. The line runs through the letterboxes in Block B.'],
    ['Tiny tracks turn back at the stairs. One shoe on, one bare foot. I remember leading Granny up. Which hand did I hold?'],
    ['An iron burn on the back of my hand. A girl turns in bed. “Another night shift, Mum?” I’m Ho So-lin. Six hours to go. I must take two things to work.'],
    ['My shift sheet floats off the table. They said the block was empty. Under my feet, every window is lit, every chair faces the same person.'],
    ['I cough up seawater. The burn is gone. An old woman on the last boat shines a torch at me. She’s waiting for my answer.']
  ];
  for(let n=1;n<=6;n++){
    const [name,time,enter,zh,en]=chapters[n];
    C.chapters[n].opening=zh;
    bind(C.chapters[n],{name,time,enter,opening:en});
    if(n>1){
      const entry={label:C.chapters[n].name,meta:C.chapters[n].time,lines:C.chapters[n].intro};
      S.entries['scene'+n]=entry;
      bind(entry,{label:name,meta:time,lines:sceneNotes[n]});
    }
  }
  // Name, brief instruction in each language, discovery in each language, optional hint and solution.
  // The unabridged Cantonese clues stay in the notebook.
  const props={
    notice:['Eviction notice','','','仲有人未交匙。','Some keys never came back.','','','The lit flats still have tenants. Someone stamped VACANT over them.'],
    boxes:['Letterboxes','撳一格，連四邊反轉。跟通告亮燈。','Match the notice. Neighbours flip too.','305 室。鞋帶圖喺信封背。','Flat 305. A lace pattern on the flap.','The numbers count lights in each row and column. Fill the middle row and column.','Reset. Top left, top right, centre, bottom middle.','The form lists only Ho So-lin. Four pale corners where a photograph used to be. Start at the circled hole.'],
    laces:['Red shoe','照信封條線穿鞋帶。','Trace the line on the envelope.','鞋底冇濕。邊個抱過我？','Dry soles. Who carried me?','Start at the top left. Cross the centre on the way back.','1 2 3 6 9 5 7','My name is stitched inside. Three tokens under the insole.'],
    pegs:['Clothesline','紅衫居中，黃褸最右。白襪貼住藍裙右邊。','Red in the middle, yellow last. Socks just right of blue.','每人一票。跟大人食嘅細路免票。','One ticket each. Children eat free.','Which two places still fit the skirt and socks?','Blue skirt, socks, red shirt, scarf, yellow coat.','Five flats. Four, three, two, five and three tickets. My mother’s coat has two left cuffs.'],
    washload:['Rinse cycle','平分八升。揀兩個缸倒水。','Split 8 L equally. Tap from, then to.','聽。係婆婆嘅敲門聲。','Listen. Granny’s knock.','Fill the basin. Tip it into the scoop and keep the two litres left.','A→B, B→C, C→A, B→C, A→B, B→C, C→A.','Heavy, light, light, heavy, light. She had a key but she always knocked.'],
    mat:['Meal tickets','數齊戶數、飯票同免票小童。','Count flats, tickets and children.','相背有三個字，要照鏡讀。','Read the photo in a mirror.','The clothesline gives five numbers. Add the child in the red shoes separately.','5 flats, 17 tickets, 1 child. Set 5 1 7 1.','My photograph was folded into the last ticket. 7 1 4, read in a mirror.'],
    rap:['Door knocker','敲返洗衫機嗰五下。','Repeat the five knocks.','「房號先，跟住撳相背面嗰三個字。」','“Flat first. Then the photo.”','The rinse cycle played the secret knock.','Heavy, light, light, heavy, light.','Granny says she can’t walk fast. I remember her running faster than me.'],
    buzzer:['Intercom','房號 ＋ 密碼','Flat + code','「你個女呢？」聽筒入面有個波。','“Where’s your daughter?” A ball bounces.','The envelope has the flat number. Reverse the digits on the photo.','305 417','“You told me children didn’t count. Now you’ve crossed me out too.” The ball hits right, left, left, right.'],
    ball:['Red ball','跟通話器嘅回聲，將波彈向兩邊。','Bounce it like the intercom echo.','銀仔刻住「倒轉打返屋企」。','The coin says “Call home backwards.”','Listen for which wall the ball hit on the intercom.','Right, left, left, right.','We had no phone. I only knew the number downstairs.'],
    book:['Directory','','','撥三位。搭𨋢落，行路同鐘針相反。','Three digits. Ride down. Walk against the hands.','','','First trip, find a shoe. Second, a person. Third, forget the clock.'],
    ring:['Payphone','一蚊。打返屋企。','One coin. Call home.','「你已經行返轉頭三次。」','“You’ve turned back three times.”','The coin tells you how to dial your flat. No PIN.','Reverse 305. Dial 503.','The chimes strike twelve, nine, three. An arrow on a paper boat points to the lift.'],
    face:['Backwards clock','聽三下鐘聲，校返行路方向。','Turn three chimes into directions.','右腳隻鞋入面，寫住「左」。','The right shoe says “Left”.','The directory says to walk opposite the clock hands.','12, 9, 3 become ↓ → ←.','The shoe behind the hose points towards the lift.'],
    first:['Lift · I','電話簿教我點搭𨋢。','Follow the directory.','又係三樓。喉轆後面有呼吸聲。','Third floor. Breathing behind the hose.','You walk up. Which way do you ride?','Down.','An old hand appears in the lift door. The ball has no reflection.'],
    hose:['Fire hose','扭通兩邊喉管。','Join the two outlets.','樽蓋嘅牙印，同婆婆抖氣一樣。','Teeth marks. Granny’s breathing.','Connect both lower ends through a horizontal centre.','┌ ─ ┐','The marks are close, far, far, close. She used her teeth to open the bottle for me.'],
    breath:['Second voice','牙印越密，抖氣越短。','Close marks mean short breaths.','「留喺度，等我。」','“Stay there. Wait for me.”','Check the marks on the cap behind the hose.','Short, long, long, short.','“Mrs Chan, why go back down with that leg?” “I told the girl to wait. And she will.”'],
    second:['Lift · II','跟婆婆講嘅做。','Do what Granny asked.','紅波嘅影，變咗隻紙船。','The shadow folds into a boat.','She promised to come back for you.','Stay.','I stand still. The walls sink a floor. The sign still says 3.'],
    boat:['Paper boat','由圓圈起，沿摺痕拉線。','Start at the ring. Trace the folds.','相入面，婆婆背住我。每級都停一停。','She carried me. A pause on every step.','Go up the left, down the middle, up the right.','7 4 1 2 5 8 9 6 3','Neither of us has shoes. I hear myself crying and counting.'],
    cross:['Lift · III','由左腳開始，跟婆婆行四級。','Four steps. Left foot first.','「阿雯，望清楚邊一戶有燈。」','“Which flat still has a light on?”','Alternate feet. Pause after every step, even the last.','Left, rest, right, rest. Repeat once.','Sometimes I counted people. Sometimes stairs. At seventeen she asked me to turn round.'],
    date:['Calendar','','','聽朝七點，帶阿雯影學生相。','7 am. School photo with Ying-man.','','','15 September. Leave at 21:17. She asks why I always get two prints. Someone tore hers off the register again.'],
    rice:['Packed lunch','平分十勺米。','Share ten scoops equally.','飯盒底壓住補衫單。','A stitching pattern under the tin.','Fill the tin. Remove two cups to leave one scoop.','A→B, B→C, C→A, B→C, C→A, B→C, A→B, B→C, C→A.','Half the fish in her bowl. Both chopsticks on the right. The receipt says “Mend two left sleeves.”'],
    steam:['Rice cooker','跟舊印撳返掣。','Match the heat marks.','已發、收到。兩格，同一個簽名。','Sent. Received. One signature.','One bar is warm. Three are hot. A dash means off.','Warm, cook, off, cook, warm.','The supervisor told me to put carbon paper between the two forms.'],
    sleeve:['Hidden pocket','跟補衫單縫好暗袋。','Sew the pattern on the receipt.','婆婆靠摸，認得第三粒鈕。','Granny knew the third button by touch.','Start top right. Down twice, diagonally across the centre.','3 6 9 5 7 4 1','From the wrist up, white, blue, red, yellow, black.'],
    mirror:['Cuff in the mirror','手腕喺右。由左至右拆鈕。','Wrist on the right. Unpick from the left.','鏡入面嘅我，仲喺度簽名。','My reflection keeps signing.','Reverse the order of the buttons on the cuff.','Black, yellow, red, blue, white.','The last button flakes away. A tiny key marked “Man”.'],
    machine:['Sewing machine','上線數鈕，下線少一。針距加埋兩條線。','Top = buttons. Bottom = top − 1. Stitch = sum.','穿孔底紙，放左袋。','Punched copy. Left pocket.','Count the buttons on Granny’s sleeve.','5 4 9','Three words show through my signature. Disconnect, test, clear. All under one work order.'],
    bag:['Schoolbag','執好返學要帶嘅三樣嘢。','Pack three things for school.','「媽，熄咗燈，呢幾粒都會光。」','“Mum, these glow in the dark.”','She needs shoes, lunch and what the calendar mentions.','Photo, lunch, shoes.','She erased the whale, leaving nine white stars. Only the corners and centre glow.'],
    stars:['Glow stars','照書包幅畫點星。撳一粒連四邊反轉。','Match the drawing. Neighbours flip too.','「媽，帶埋我把聲去。」','“Take my voice with you, Mum.”','Keep the corners and centre lit.','Reset, then tap each star once.','She hides the toy whale under her pillow. “Keep your key with my voice.”'],
    pillow:['Two pockets','帶走證據，同埋佢把聲。','Take the proof and her voice.','「陳太，幫我睇住阿雯。」','“Mrs Chan, look after her tonight.”','The punched copy goes on the left.','Left, copy. Right, recording.','I unzip the whale, take the recording and sew my key inside. “I’ll never forget her.” The clock jumps six hours.'],
    chart:['Sunken bus stop','由最高嗰站開始排。','Order the stops as the tide falls.','黑漆下面，仲有一站。','One more stop under the paint.','Use the heights on the tide board. Start above the water.','Roof, stairs, tea stall, laundry.','“Work boat. Block B only. Disconnect, test, clear.” Three holes in the corner.'],
    ringbuoy:['Lifebuoy','沿繩解開九個結。','Trace all nine knots.','「千祈唔好插落 17！」','“Never plug into 17!”','Down the left, up the middle, down the right.','1 4 7 8 5 2 3 6 9','A short threaded pipe inside the buoy. It fits the pump.'],
    valves:['Water pressure','每支針會帶動右邊嗰支。','Each dial turns the next one too.','警鐘線拆咗去駁水泵，一直冇駁返。','They never reconnected the alarm.','Two numbers total nine and differ by five. In is higher. Out is the difference.','Reset. Left +2, right +5.','June 1999. Alarm cable borrowed for a temporary pump. Due back in two weeks. Still missing in September.'],
    pipe:['Broken pipe','扭通喉管，放水入禮堂。','Route water to the hall.','粉筆盒底，剩低半張座位表。','Half a seating plan under the chalk box.','Water enters from above and leaves below.','└ ─ ─ ┐','The water took half the plan. Five people. Granny could read it upside down. It looked the same either way.'],
    chairs:['Folding chairs','五個人。座位圖轉半圈都一樣。','Five seats. Same pattern upside down.','風暴前十五日，名冊已經寫住「空置」。','Marked vacant before the storm.','Pair each chair with its opposite. Which chair has no partner?','1 4 5 6 9','1 September. All flats reclaimed. Nobody living here. They had moved us out on paper.'],
    board:['Work order','印返底紙上三道工序。','Stamp the three jobs on the copy.','試掣信號送返原機。站牌後有道門。','The test looped back. A door behind the stop.','Remember the sewing machine and the bus stop.','Disconnect, test, clear.','Every backup line ran to the same tester. Seven other blocks were filed as vacant too. Behind the sign, try Mum’s ferry rhyme.'],
    hatch:['Hidden door','阿媽教我，過海點數？','Mum’s ferry rhyme.','水面企咗起身。','The sea stands upright.','Check the corner of the shift log.','Shore, stairs, lamp.','A tiny light beyond the water. I slip off my shoes. Someone is asleep in there.'],
    whale:['The whale','','','佢個肚有條拉鏈。','A zip along its belly.','','','Mum’s key is still there. The lamp blinks with the bubbles. Two short, one long, three short.'],
    wick:['Lamp wick','跟住氣泡回閃。','Flash back the bubbles.','「我把聲，等我自己揀畀邊個聽。」','“Let me choose who hears my voice.”','Watch the bubbles by the whale.','Short, short, long, short, short, short.','The last twelve seconds are a private call. Consent forms and a strip of blank tape lie in the tin.'],
    mike:['Microphone','核對風暴當晚嘅檔案。','Check the night’s records.','「你數到十七，已經瞓着咗。」','“By seventeen you were asleep.”','Check the chairs, board and gauges. What did the paperwork say?','Vacant, loopback, cut.','“I came back for you. I took the pencil from your hand.” There is still time to check behind the bus stop.'],
    harbour:['Harbour light','跟住艇上盞燈回閃。','Signal back to the boat.','「唔好攞筆。攞盞燈。」','“Leave the pencil. Take the lamp.”','Watch the flashes. A dot is short.','Short, long, short, short, long, long.','The red wire from the lamp runs behind the wall clock.'],
    pendulum:['Hidden timer','真正發報時間 ＋ 失去嘅秒數。','True alarm time + missing seconds.','第二個簽名，喺阿媽自己張紙上。','Mum signed again on her own copy.','The wall clock was four minutes slow. How long is the tape?','3 1 7 4 7','The film reads “Received. Manual. Stairs.”'],
    receipt:['Carbon record','核對名冊、人數、揸筆嗰個。','Check the file, count and roll call.','阿媽將我張相，釘喺證人嗰頁。','Mum stapled my photo to the witness page.','The chairs show the official status. Count the child too.','Vacant, 18, child.','“If you see this light use the manual line, connect the stairs and wait for a reply.”'],
    line:['Fuse box','照底紙駁線。等對方答。','Wire the stairs. Wait for a reply.','拉住條棉線，燈罩底露出刮痕。','Cotton thread. Scratches under the lamp.','C is manual, 24 goes to the stairs. A sending slip proves very little.','C manual, 24 stairs, reply.','Two copper wires and a thread from Mum’s coat. Three short marks, one long.'],
    lamp:['Desk lamp','照刮痕撳燈掣。','Tap out the scratches.','「我攬住你，惟有用個頭撳掣。」','“Both hands full. I used my forehead.”','Look at the marks you found by the fuse box.','Short, short, short, long.','“It’s Granny. You were snoring with the pencil in your hand. I used my key to scratch one more stroke. Then I hit the switch.”|She never lied about that bruise.'],
    hand:['Second track','三把聲。邊個做過咩？','Match each voice to an action.','「何映雯，收到。」','“Ying-man. I hear you.”','Remember the little girl, Granny at the lamp and Mum at the sewing machine.','Ying-man, Granny, So-lin.','The silence ends with a gentle thump. Mum laughs through tears. Granny’s teeth marks are still on my pencil.']
  };
  const takes={boxes:'Seam ripper',laces:'Tokens',ball:'Dented coin',steam:'Carbon paper',mirror:'Tiny key',machine:'Punched copy',stars:'Recording',ringbuoy:'Pipe',pipe:'Chalk',wick:'Blank tape',pendulum:'Film'};
  const choices={
    pegs:['Red shirt','White socks','Yellow coat','Blue skirt','Green scarf'],rap:['Light','Heavy'],ball:['Left','Right'],
    first:['Stay','Up','Down'],second:['Stay','Up','Down'],breath:['Short','Long'],cross:['Left','Right','Rest'],
    steam:['Cook','Warm','Off'],mirror:['Red','Yellow','Blue','Black','White'],bag:['Photo','Carbon','Lunch','ID','Shoes'],
    pillow:[['Left pocket','Lunch','Copy','Wallet'],['Right pocket','Key','ID','Recording']],
    chart:['Tea stall','Roof','Laundry','Stairs'],chairs:Array.from('123456789'),board:['Clear','Connect','Disconnect','Test'],
    hatch:['Lamp','Sea','Shore','Gate','Stairs'],wick:['Short','Long'],harbour:['Short','Long'],lamp:['Short','Long'],
    mike:[['File','Occupied','Vacant','Repairs'],['Test','All floors','No signal','Loopback'],['Cable','2 weeks','Cut','Restored']],
    receipt:[['Official file','Vacant','17 flats','18 flats'],['Present','16','17','18'],['Roll call','Tenant','Child','Staff']],
    line:[['Line','A Main','B Backup','C Manual'],['Port','11 Roof','17 Test','24 Stairs'],['Proof','Sent slip','Reply']],
    hand:[['Counted to 17','Granny','Ying-man','So-lin'],['Last stroke','So-lin','Ying-man','Granny'],['Saved the copy','Granny','So-lin','Ying-man']]
  };
  const labels={washload:['Tub','Basin','Scoop'],rice:['Bin','Tin','Cup'],mat:['Flats','×10','×1','Free'],face:['I','II','III'],machine:['Top','Bottom','Stitch'],valves:['In','Return','Out'],pendulum:['H','M ×10','M','S ×10','S']};
  for(const [id,[name,zh,en,short,result,clue,solution,extra]] of Object.entries(props)){
    const p=C.puzzles[id];
    const lines=[result,...extra.split('|')];
    const meta='Chapter '+p.chapter+' · '+chapters[p.chapter][0];
    Object.assign(p,{brief:zh,result:short});
    bind(p,{name,brief:en,result,clue,solution,lines,choices:choices[id],labels:labels[id],take:takes[id]});
    bind(S.entries[id],{label:name,meta,lines});
  }
  const copy={
    '潮痕以下':'Beneath the Tide','鯨灣邨':'Whale Bay','全六章':'Six chapters','繼續調查':'Continue','推門入去':'Enter','重新開始':'Restart','報訊室入口':'Enter the signal office',
    '關閉聲音':'Mute','開啟聲音':'Sound on','點樣玩':'How to play','報訊室':'Signal office','燈':'Lamp','岸':'Shore','梯':'Stairs','探索':'Explore','手記':'Notes','打開手記同提示':'Notebook and hints','退後':'Back','撥返今夜':'Return to 2026','撥去沉夜':'Switch to 1999','今夜':'2026','沉夜':'1999','對讀房間':'Time switch',
    '掛鐘':'Clock','窗玻璃':'Glass','封存櫃':'Safe','對讀機':'Reader','鐵門':'Door','沉梯間':'Flood landing','交更簿':'Shift log',
    '鯨灣邨　報訊室':'Whale Bay · Signals','沉梯間　留守名冊':'Roll call','15　周伯　　天台屋':'15　Mr Chow · Roof','16　周太　　天台屋':'16　Mrs Chow · Roof','17　陳婆婆　洗衣房':'17　Granny Chan · Laundry',
    '共十七名街坊，等候通知。':'17 waiting for the bell.','畀映雯帶隊。':'Ying-man will lead.','佢話今晚要自己點名。':'She wants to count us herself.',
    '夜更　交更簿':'Night shift','警報一響，鐘就停。':'The alarm stopped the clock.','封存櫃　發報原時':'Safe · True alarm time','校鐘記錄':'Clock correction','揭開校鐘紙':'Lift the correction slip','校 鐘 記 錄':'Clock correction','慢 4 分鐘':'4 minutes slow','岸　梯　燈':'Shore · Stairs · Lamp',
    '何素蓮':'Ho So-lin','睇交更簿':'Shift log','翻去名冊':'Roll call','停 錄 原 時':'Alarm time','四格空位':'Four digits','刪除一位':'Delete','開鎖':'Unlock','開':'OK','關':'Off','沉梯間　點名':'Roll call','個位加一':'Units plus','個位減一':'Units minus','十位加一':'Tens plus','十位減一':'Tens minus','在場總人數':'Total present','壓 低 門 柄':'Pull handle','對讀機　回帶柄':'Reader crank',
    '行近封存櫃':'Inspect safe','拉開櫃門':'Pull safe door','攞起回帶柄':'Take crank','摸吓凹痕':'Touch the velvet','行入沉梯間':'Enter the landing','鐵門把手':'Door handle','試吓門柄':'Try door handle','行近鐵門':'Inspect door',
    '03 : 17　已發':'03 : 17 SENT','樓 梯　⋯':'STAIRS …','行近玻璃':'Inspect glass','行近對讀機':'Inspect reader','再睇刻痕':'Look at marks','抹開玻璃上嘅水氣':'Wipe glass','睇吓紙帶':'Inspect tape','聽喇叭':'Listen','轉動回帶柄':'Turn crank','半月形銅槽':'Crescent socket',
    '鯨灣邨　交更記錄':'Shift log','行近交更簿':'Inspect log','行近掛鐘':'Inspect clock','摸暖水壺':'Touch flask','望向枱燈':'Inspect lamp','貼近掛鐘聽':'Listen to clock','第一章　／　潮痕以下':'Chapter 1 · Beneath the Tide','「媽，今次我數埋自己喇。」':'“I counted myself this time, Mum.”','繼續落樓':'Go downstairs',
    '玻璃起晒霧。':'Mist on the glass.','把鎖喺另一晚先郁。':'Try the other night.','道門反鎖咗。門罅有風吹入嚟。':'Locked. A draught underneath.','軸心都係半月形。':'Same crescent shape.','個銅柄應該啱用。':'The crank might fit.','最後嗰一劃，刻喺玻璃出面。':'The last stroke is outside.','……我已經停咗手。':'…I’d stopped moving.',
    '門栓鬆咗。':'Unlocked.','仲有空格。':'Missing digits.','門栓卡住咗。':'Still locked.','四位數字齊喇。':'Four digits set.','咬合咗。順時針轉，或者逐格撳。':'Turn clockwise or tap.','先揀右下角嘅銅柄。':'Select the crank first.','軸心有個半月形嘅凹槽。':'A crescent socket.',
    '「阿雯，數齊人先好開門。」':'“Count everyone before you open it.”','「喂？媽，聽唔聽到？」':'“Mum? Can you hear me?”','「樓梯冇鐘聲呀。」':'“No bell on the stairs.”','「三個五，仲有兩個……」':'“Three fives and two…”','背後，鐵門響咗幾下。':'A knock on the door.','一九九九年。水又湧返入嚟。':'1999. Water pours in.','二〇二六年。地下得返一條水痕。':'2026. Just a stain.','鎖死咗。門柄冰凍。':'Locked. Ice cold.',
    '「阿雯，攞住支筆嗰個呢？」':'“And the one holding the pencil?”','人數對唔上。窗邊傳嚟一下刮玻璃聲。':'A scratch on the window.','「十八。媽，齊人喇。」':'“Eighteen. That’s everyone, Mum.”','阿媽個「蓮」字，永遠少一點。':'Mum always missed one stroke.','攞到回帶柄。柄身刻住「對讀」。':'Crank · Reader',
    '一九九九年九月十六號。':'16 Sep 1999.','凌晨三點十七分，已發出。':'03:17. Sent.','中間唔見咗四十七秒。':'47 seconds missing.','已發出。但係樓梯嗰欄……點解係空白？':'Sent. Why is the stair slip blank?','「攞住支筆嗰個呢？」':'“Who held the pencil?”','喇叭入面有電流聲。':'Static.','秒針郁緊……但係行唔出嗰一秒。':'The same second, over and over.','停咗。連一下滴答聲都冇。':'No ticking.','壺蓋燙手。阿媽啱啱裝過水。':'Hot. Mum just filled it.','上次飲過呢壺涼茶，係廿七年前。':'I last tasted this tea 27 years ago.','枱燈明明冇插蘇。電線點解駁去牆鐘？':'Why is the lamp wired to the clock?','絨布畀個銅柄壓到褪晒色。':'A pale mark in the velvet.',
    '鯨灣邨　·　行過嘅路':'Whale Bay','章節同地點':'Chapters & places','可以返去搵線索。已解開嘅機關會保持原樣。':'Solved puzzles stay open.','遊戲結局':'Ending','返回交檔前':'Choose again','返回封面':'Title screen','鯨灣邨 · 凌晨過後':'Whale Bay · Dawn',
    '清除':'Clear','拉閘':'Pull','接合紙帶':'Splice','打開抽屜':'Open','提交查核':'Test','輸入次序':'Sequence','睇吓物件欄有冇啱用嘅嘢。':'Select the tape first.','手上呢件物件唔啱個接口。':'That won’t fit.',
    '沉梯間 · 今夜':'Landing · 2026','沉梯間 · 沉夜':'Landing · 1999','潮位板':'Tide board','最高水位':'High tide','沉梯間 · 閘門已開':'Landing · Open','分流閘':'Floodgate','入覆寫室':'Enter vault','沉梯間 · 水位回條':'Landing · Flood slip','喇叭箱':'Speaker','攞起原始紙帶':'Take tape',
    '覆寫室 · 原稿已復原':'Vault · Restored','四十七秒':'47 seconds','覆寫室 · 穿孔讀取器':'Vault · Reader','紙帶機':'Tape splicer','裝入原始紙帶':'Load tape','覆寫室 · 四段紀錄':'Vault · Four strips','紙帶次序':'Tape order','覆寫室 · 已查核':'Vault · Tested','回路板':'Circuit board','接電話':'Answer','覆寫室 · 沉夜':'Vault · 1999','覆寫室 · 今夜':'Vault · 2026','覆寫室 · 住戶授權':'Vault · Consent','私人抽屜':'Private drawer',
    '已收集線索':'Collected clues','你仲未記低線索。':'No clues yet.','調查手記':'Notebook','暗門提示':'Hidden door','私人抽屜提示':'Private drawer','分層提示':'Hints','顯示解法':'Show answer','睇下一層提示':'Next hint',
    '查核回條 · 等候交檔':'Final record','點樣留下四十七秒？':'Who keeps the tape?','返回水底站牌':'Return to the bus stop','最後一次核對':'Final check','返回':'Back','確認交檔':'Confirm','隨身物件':'Inventory','住戶授權書':'Consent letter','素蓮嘅手記':'So-lin’s notebook','映雯嘅手記':'Ying-man’s notebook','繼續探索':'Resume','逐層提示':'Hints','顯示觸點':'Show hotspots','未能儲存進度，離開前請留意。':'Couldn’t save progress.','進度已自動儲存':'Saved automatically','暫停調查':'Paused','物件標記':'Markers','重新調查':'Restart','清除今次進度？':'Start over?','已發現嘅結局會保留。房間、線索同隨身物件會回到初始狀態。':'This clears your current run. Discovered endings stay.','取消':'Cancel','關閉近鏡':'Close',
    '沉梯間嘅通路出現咗。':'A way downstairs.','揀足三個位置先拉閘。':'Pick three.','回條彈返出嚟。水位或者先後次序對唔上。':'Check heights and order.','分流閘開咗。覆寫室有路行。':'Vault open.','仲有紙帶未接上。':'Missing strips.','讀頭卡住。試吓跟返講嘢嗰陣嘅先後。':'Check the joins.','接好四十七秒原稿。已加到手記。':'47 seconds restored.','三行都要填。':'Fill all rows.','回路同回條未吻合。對照兩個時間層嘅記錄。':'Check both years.','查核完成。樓梯冇收到警報。':'No alarm on the stairs.','仲有扣未扭。':'Set all three.','個扣彈返原位。諗吓過海嗰陣點數。':'Remember the ferry rhyme.','搵到住戶授權書。':'Consent letter found.',
    '阿媽，聽朝就拆喇。我返嚟攞卷帶。':'Mum, I came for your tape.','填滿咗。撳返已揀嘅一項可以移走。':'Tap a choice to remove it.','退後先可以睇到場景觸點。':'Step back to see the hotspots.','紙帶讀到四段斷開嘅紀錄。':'Four broken strips.','攞到原始紙帶。':'Tape collected.',
    '填滿咗。試吓退一格。':'Full. Undo a step.','呢個孔穿過喇。':'Already threaded.','呢個冇嘢。':'Empty.','已經滿咗。':'Full.'
  };
  // Match complete display strings only. IDs, paths and save data are never translated.
  const word=s=>english&&Object.hasOwn(copy,s)?copy[s]:s;
  function markup(html){
    if(!english)return html;
    return html.replace(/(aria-label=")([^"]+)(")|(^|>)([^<>]+)(?=<|$)/gu,
      (_,attr,value,quote,start,content)=>attr?attr+word(value)+quote:start+content.replace(/^(\s*)(.+?)(\s*)$/su,(_,a,b,c)=>a+word(b)+c));
  }
  function set(lang){
    english=lang==='en';
    C.setEnglish(english);
    bindings.forEach(apply=>apply());
    document.documentElement.lang=t('yue-Hant-HK','en');
    document.title=t('潮痕以下 · Beneath the Tide','Beneath the Tide');
  }
  const toggle=()=>`<button type="button" class="language" data-action="language" lang="${t('en','yue-Hant-HK')}">${t('English','廣東話')}</button>`;
  return {t,word,markup,set,toggle,get en(){return english}};
})();
