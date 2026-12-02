type Translation = { en:string; hinglish:string };
export type Passage = { text:string; translation:Translation; question:Translation; options:[Translation,Translation,Translation]; answer:number };

const b = (en:string,hinglish:string): Translation => ({en,hinglish});
const p = (text:string,en:string,hi:string,q:string,qhi:string,answers:[string,string,string,string,string,string],answer=0): Passage => ({
  text,translation:b(en,hi),question:b(q,qhi),options:[b(answers[0],answers[1]),b(answers[2],answers[3]),b(answers[4],answers[5])],answer
});

export const units:Record<string,{words:string[]; reading:Passage; listening:Passage}> = {
  "first-steps":{
    words:["私","日本語","学生","先生","本","水","学校","友達","名前","日本","机","部屋","人","犬","猫"],
    reading:p("{私|わたし}はナナです。{学生|がくせい}です。これは{私|わたし}の{本|ほん}です。ミナさんも{学生|がくせい}です。","I’m Nana. I’m a student. This is my book. Mina is a student too.","Main Nana hoon. Main student hoon. Ye meri kitaab hai. Mina bhi student hai.","Whose book is it?","Kitaab kiski hai?",["Nana’s","Nana ki","Mina’s","Mina ki","The teacher’s","Teacher ki"]),
    listening:p("ミナ：こんにちは。{私|わたし}はミナです。\nラヴィ：こんにちは。ラヴィです。{学生|がくせい}ですか。\nミナ：はい、{学生|がくせい}です。","Mina: Hello, I’m Mina. Ravi: Hello, I’m Ravi. Are you a student? Mina: Yes, I am.","Mina: Hello, main Mina hoon. Ravi: Hello, main Ravi hoon. Kya aap student ho? Mina: Haan, main student hoon.","Is Mina a student?","Kya Mina student hai?",["Yes","Haan","No, she’s a teacher","Nahin, woh teacher hai","She doesn’t say","Woh batati nahin"])
  },
  "daily-routines":{
    words:["朝","起きる","毎日","食べる","飲む","行く","駅","電車","歩く","働く","帰る","寝る","読む","書く","時計"],
    reading:p("{私|わたし}は{毎朝|まいあさ}{七時|しちじ}に{起|お}きます。パンを{食|た}べます。{八時|はちじ}に{家|いえ}を{出|で}ます。{駅|えき}まで{歩|ある}きます。","I get up at seven every morning. I eat bread. I leave home at eight and walk to the station.","Main roz subah saat baje uthta hoon. Bread khata hoon. Aath baje ghar se nikalta hoon aur station tak paidal jaata hoon.","When do they leave home?","Woh ghar se kitne baje nikalte hain?",["At seven","Saat baje","At eight","Aath baje","At nine","Nau baje"],1),
    listening:p("アニタ：{何時|なんじ}に{学校|がっこう}へ{行|い}きますか。\nハル：{九時|くじ}に{行|い}きます。バスで{行|い}きます。","Anita: What time do you go to school? Haru: At nine. I go by bus.","Anita: School kitne baje jaate ho? Haru: Nau baje. Bus se jaata hoon.","How does Haru get to school?","Haru school kaise jaata hai?",["By train","Train se","On foot","Paidal","By bus","Bus se"],2)
  },
  "food-shopping":{
    words:["食べ物","お茶","魚","肉","野菜","果物","卵","牛乳","りんご","買う","店","高い","安い","欲しい","美味しい"],
    reading:p("{昼|ひる}、アーシャさんは{小|ちい}さい{店|みせ}に{行|い}きました。さかなとご{飯|はん}を{食|た}べました。お{茶|ちゃ}は{飲|の}みませんでした。","At noon, Asha went to a small shop. She ate fish and rice. She didn’t drink tea.","Dopahar ko Asha ek chhoti dukaan gayi. Usne machhli aur chaawal khaye. Usne chai nahin pi.","What didn’t Asha drink?","Asha ne kya nahin piya?",["Water","Paani","Tea","Chai","Milk","Doodh"],1),
    listening:p("{店員|てんいん}：いらっしゃいませ。\n{客|きゃく}：りんごを{二|ふた}つください。\n{店員|てんいん}：はい、りんご{二|ふた}つですね。","Clerk: Welcome. Customer: Two apples, please. Clerk: Two apples, right.","Shopkeeper: Namaste, aaiye. Customer: Do seb dijiye. Shopkeeper: Haan, do seb.","How many apples does the customer order?","Customer kitne seb maangta hai?",["One","Ek","Three","Teen","Two","Do"],2)
  },
  "people-places":{
    words:["家族","父","母","兄","姉","妹","弟","町","近い","広い","静か","小さい","公園","映画","会う"],
    reading:p("{日曜日|にちようび}、{妹|いもうと}と{駅|えき}で{会|あ}いました。{駅|えき}の{近|ちか}くに{小|ちい}さい{公園|こうえん}があります。{公園|こうえん}は{静|しず}かでした。","On Sunday I met my younger sister at the station. There’s a small park near the station. The park was quiet.","Sunday ko main chhoti behen se station par mila. Station ke paas ek chhota park hai. Park shaant tha.","What was the park like?","Park kaisa tha?",["Quiet","Shaant","Busy","Bheed bhara","Large","Bada"]),
    listening:p("リナ：{土曜日|どようび}に{映画|えいが}を{見|み}ませんか。\nケン：いいですね。{駅|えき}で{会|あ}いましょう。","Rina: Would you like to see a movie on Saturday? Ken: Sounds good. Let’s meet at the station.","Rina: Saturday ko film dekhoge? Ken: Achha idea. Station par milte hain.","Where will they meet?","Woh kahan milenge?",["At the library","Library mein","At the station","Station par","In a park","Park mein"],1)
  },
  "requests":{
    words:["図書館","手","洗う","写真","撮る","待つ","入る","座る","触る","欲しい","今","雨","開ける","閉める","休む"],
    reading:p("{図書館|としょかん}の{中|なか}で{走|はし}ってはいけません。{本|ほん}を{読|よ}んでもいいです。{電話|でんわ}は{外|そと}でしてください。","You mustn’t run inside the library. You may read books. Please make calls outside.","Library ke andar daudna mana hai. Kitaab padh sakte ho. Phone bahar kijiye.","What is allowed inside the library?","Library ke andar kya allowed hai?",["Running","Daudna","Making calls","Phone karna","Reading a book","Kitaab padhna"],2),
    listening:p("ユリ：ここで{写真|しゃしん}を{撮|と}ってもいいですか。\nカイ：すみません。ここでは{写真|しゃしん}を{撮|と}ってはいけません。","Yuri: May I take photos here? Kai: Sorry, you may not take photos here.","Yuri: Kya main yahan photo le sakti hoon? Kai: Maaf kijiye, yahan photo lena mana hai.","Can Yuri take photos there?","Kya Yuri wahan photo le sakti hai?",["No","Nahin","Yes","Haan","Only in the morning","Sirf subah"])
  },
  "put-together":{
    words:["電話","宿題","散歩","前","後","料理","出来る","天気","明日","昨日","一緒","晴れ","雪","海","泳ぐ"],
    reading:p("{土曜日|どようび}は{雨|あめ}ですから、{家|いえ}で{料理|りょうり}をします。{料理|りょうり}の{後|あと}で{本|ほん}を{読|よ}みます。{日曜日|にちようび}は{晴|は}れですから、{友達|ともだち}と{散歩|さんぽ}します。","It’ll rain on Saturday, so I’ll cook at home. After cooking I’ll read. It’ll be sunny on Sunday, so I’ll take a walk with a friend.","Saturday ko baarish hogi, isliye ghar par khana banaunga. Khana banane ke baad padhunga. Sunday ko dhoop hogi, isliye dost ke saath walk karunga.","What will they do after cooking?","Khana banane ke baad woh kya karenge?",["Take a walk","Walk karenge","Read","Padhenge","Call a friend","Dost ko phone karenge"],1),
    listening:p("ナル：{授業|じゅぎょう}の{後|あと}で、お{茶|ちゃ}を{飲|の}みませんか。\nメイ：すみません。{今日|きょう}は{忙|いそが}しいですから、{明日|あした}はどうですか。","Naru: Would you like tea after class? Mei: Sorry, I’m busy today. How about tomorrow?","Naru: Class ke baad chai piyoge? Mei: Maaf karna, aaj busy hoon. Kal kaisa rahega?","Which day does Mei suggest?","Mei kaunsa din suggest karti hai?",["Tomorrow","Kal","Today","Aaj","Next week","Agla hafta"])
  },
  "n4-starter":{
    words:["経験","予定","留学","慣れる","続ける","着物","遠慮","運動"],
    reading:p("{高校|こうこう}の{時|とき}、{京都|きょうと}に{行|い}ったことがあります。{今|いま}は{日本語|にほんご}の{本|ほん}が{少|すこ}し{読|よ}めるようになりました。{来年|らいねん}は{大阪|おおさか}に{行|い}くつもりです。","I’ve been to Kyoto, back in high school. I can now read a little Japanese. Next year I intend to go to Osaka.","High school mein Kyoto ja chuka hoon. Ab thodi Japanese padh paata hoon. Agle saal Osaka jaane ka iraada hai.","What do they plan to do next year?","Agle saal unka kya iraada hai?",["Visit Osaka","Osaka jaana","Go to high school","High school jaana","Visit Kyoto for the first time","Pehli baar Kyoto jaana"]),
    listening:p("ミラ：{納豆|なっとう}を{食|た}べたことがありますか。\nソラ：まだです。でも、{週末|しゅうまつ}に{試|ため}すつもりです。","Mira: Have you ever tried natto? Sora: Not yet, but I plan to try it on the weekend.","Mira: Kya kabhi natto khaya hai? Sora: Abhi nahin. Weekend par try karne ka plan hai.","Has Sora tried natto?","Kya Sora ne natto try kiya hai?",["Yes, many times","Haan, kayi baar","No, she plans to try it","Nahin, try karne ka plan hai","No, she refuses","Nahin, woh mana karti hai"],1)
  },
  "n3-starter":{
    words:["会議","結果","都合","提案","状況","選択","賛成","反対"],
    reading:p("{会議|かいぎ}は{午後|ごご}に{開|ひら}くことになりました。{駅|えき}から{近|ちか}いのに、{入口|いりぐち}が{分|わ}かりにくいです。{初|はじ}めて{来|く}る{人|ひと}にとって、{地図|ちず}が{役|やく}に{立|た}ちます。","The meeting has been set for the afternoon. It’s near the station, yet the entrance is hard to find. A map will help first-time visitors.","Meeting dopahar ke liye tay hui hai. Station ke paas hai, phir bhi entrance dhoondhna mushkil hai. Pehli baar aane walon ko map kaam aayega.","Who will especially benefit from a map?","Map khaas taur par kiske kaam aayega?",["First-time visitors","Pehli baar aane wale","Train operators","Train chalane wale","Everyone who works there","Jo wahan kaam karte hain"]),
    listening:p("ナツ：{会議|かいぎ}は{月曜日|げつようび}の{予定|よてい}でしたね。\nキム：はい。でも、{火曜日|かようび}に{開|ひら}くことになりました。","Natsu: The meeting was planned for Monday, right? Kim: Yes, but it’s been moved to Tuesday.","Natsu: Meeting Monday ke liye planned thi, hai na? Kim: Haan, lekin ab Tuesday ko hogi.","When is the meeting now?","Ab meeting kab hai?",["Monday","Monday","Tuesday","Tuesday","Wednesday","Wednesday"],1)
  },
  "n2-starter":{
    words:["制度","増加","伴う","対策","規模","傾向","見直す","分析"],
    reading:p("{利用者|りようしゃ}の{増加|ぞうか}に{伴|ともな}って、{図書館|としょかん}は{開館時間|かいかんじかん}を{延|の}ばした。ただし、{全|すべ}ての{曜日|ようび}が{対象|たいしょう}になったわけではない。{新|あたら}しい{時間|じかん}は{平日|へいじつ}に{限|かぎ}られる。","With rising visitor numbers, the library extended its hours. However, the change doesn’t cover every day. The new hours apply only on weekdays.","Visitors badhne ke saath library ne timing badha di. Lekin ye sab dinon ke liye nahin hai. Nayi timing sirf weekdays par hai.","When do the longer hours apply?","Lambi timing kab lagu hai?",["Every day","Har din","Weekdays","Weekdays","Weekends","Weekends"],1),
    listening:p("アミ：{値段|ねだん}が{高|たか}いからといって、{長持|ながも}ちするとは{限|かぎ}らないよ。\nレオ：そうだね。{保証|ほしょう}も{調|しら}べよう。","Ami: A high price doesn’t guarantee that it’ll last. Leo: True. Let’s check the warranty too.","Ami: Sirf mehenga hai to zaroori nahin ki zyada chale. Leo: Sahi. Warranty bhi check karte hain.","What does Leo want to check?","Leo kya check karna chahta hai?",["The color","Rang","Opening hours","Khulne ka samay","The warranty","Warranty"],2)
  },
  "n1-starter":{
    words:["実情","即する","成果","拒否","対照","表明","推移","妥当"],
    reading:p("{前回|ぜんかい}の{調査|ちょうさ}にひきかえ、{今回|こんかい}の{報告|ほうこく}は{現場|げんば}の{実情|じつじょう}に{即|そく}している。この{改善|かいぜん}は、{担当者|たんとうしゃ}が{現地|げんち}で{聞|き}き{取|と}りを{重|かさ}ねた{結果|けっか}にほかならない。","Unlike the previous survey, the present report fits conditions on the ground. The improvement is the direct result of repeated local interviews by the team.","Pichhle survey ke ulat nayi report ground ki situation se mel khati hai. Ye improvement team ki baar-baar ki gayi on-site interviews ka hi nateeja hai.","What explains the improvement?","Improvement ki wajah kya batayi gayi hai?",["Repeated local interviews","Baar-baar local interviews","A smaller budget","Kam budget","A shorter report","Chhoti report"]),
    listening:p("マイ：{数字|すうじ}は{前回|ぜんかい}と{大|おお}きく{違|ちが}いますね。\nユウ：ええ。ただ、{現場|げんば}の{事情|じじょう}に{即|そく}して{考|かんが}えると、{今回|こんかい}の{結果|けっか}のほうが{自然|しぜん}です。","Mai: The numbers are quite different from last time. Yu: Yes, but considering local circumstances, these results make more sense.","Mai: Numbers pichhli baar se kaafi alag hain. Yu: Haan, lekin ground ki situation dekhein to is baar ka result zyada natural hai.","Why does Yu favor the new result?","Yu ko naya result zyada sahi kyun lagta hai?",["It is identical to last time’s","Woh pichhli baar jaisa hi hai","It fits local conditions","Woh ground ki situation se mel khata hai","It uses fewer numbers","Usmein kam numbers hain"],1)
  }
};
