-- RozgaarX: har skill ke 2 extra questions (total 3 per skill)
-- Dobara chalane par duplicate nahi banenge (prompt_en se check hota hai).
insert into public.assessment_questions
  (role, skill, skill_hi, skill_en, prompt_hi, prompt_en, options, correct)
select v.role, v.skill, s.skill_hi, s.skill_en,
       v.prompt_hi, v.prompt_en, v.options::jsonb, v.correct
from (values
  -- ELECTRICAL / earthing
  ('electrical','earthing',
   'वॉशिंग मशीन की बॉडी छूने पर हल्का करंट लगता है। सबसे संभावित वजह क्या है?',
   'A washing machine body gives a mild shock when touched. What is the most likely cause?',
   '[["मशीन बहुत साफ़ है","The machine is too clean"],["अर्थिंग नहीं है या खराब है","Earthing is missing or faulty"],["पानी ठंडा है","The water is cold"]]', 1),
  ('electrical','earthing',
   'क्या 3-पिन प्लग का अर्थ पिन हटाकर उसे 2-पिन सॉकेट में लगा सकते हैं?',
   'Can you remove the earth pin of a 3-pin plug to fit it in a 2-pin socket?',
   '[["हाँ, चलेगा","Yes, that is fine"],["सिर्फ़ पुराने सामान में","Only for old appliances"],["नहीं, अर्थ पिन कभी न हटाएँ","No, never remove the earth pin"]]', 2),
  -- ELECTRICAL / mcb
  ('electrical','mcb',
   'MCB बार-बार ट्रिप हो रहा है। क्या करना चाहिए?',
   'An MCB keeps tripping again and again. What should you do?',
   '[["स्विच को टेप से ऑन में बाँध दें","Tape the switch in the ON position"],["वजह (ओवरलोड या फ़ॉल्ट) ढूँढकर ठीक करें","Find and fix the cause (overload or fault)"],["मोटा तार लगा दें","Put in a thicker wire"]]', 1),
  ('electrical','mcb',
   'MCB की रेटिंग तार की मोटाई के हिसाब से क्यों रखी जाती है?',
   'Why must the MCB rating suit the wire size?',
   '[["ताकि तार ज़्यादा गर्म होने से पहले MCB कट जाए","So the MCB trips before the wire overheats"],["ताकि बल्ब ज़्यादा जले","So bulbs glow brighter"],["ताकि बिजली का बिल कम आए","So the bill is lower"]]', 0),
  -- ELECTRICAL / safety
  ('electrical','safety',
   'बंद किए हुए तार को छूने से पहले क्या करें?',
   'Before touching a wire you have switched off, what should you do?',
   '[["मान लें कि बंद है","Assume it is dead"],["टेस्टर से जाँचें कि करंट नहीं है","Check with a tester that it is dead"],["तार पर पानी डालें","Wet the wire"]]', 1),
  ('electrical','safety',
   'कोई व्यक्ति चालू तार से चिपककर करंट खा रहा है। सबसे पहले क्या करें?',
   'A person is stuck to a live wire and being shocked. What do you do first?',
   '[["नंगे हाथ से खींचें","Pull them away with bare hands"],["उन पर पानी डालें","Pour water on them"],["पहले मेन सप्लाई बंद करें","Switch off the main supply first"]]', 2),

  -- EV / basics
  ('ev','basics',
   'EV में रीजनरेटिव ब्रेकिंग क्या करती है?',
   'What does regenerative braking do in an EV?',
   '[["गाड़ी धीमी करते समय बैटरी को थोड़ा चार्ज करती है","Charges the battery a little while slowing down"],["हॉर्न तेज़ करती है","Makes the horn louder"],["टायर ठंडे करती है","Cools the tyres"]]', 0),
  ('ev','basics',
   'बैटरी से मोटर तक कितनी बिजली जाए, ये कौन सा हिस्सा तय करता है?',
   'Which part controls how much power goes from the battery to the motor?',
   '[["साइलेंसर","Silencer"],["रेडिएटर","Radiator"],["कंट्रोलर","Controller"]]', 2),
  -- EV / battery
  ('ev','battery',
   'खराब या गलत चार्जर से EV बैटरी चार्ज करने में क्या ख़तरा है?',
   'What is the risk of charging an EV battery with a damaged or wrong charger?',
   '[["बैटरी गर्म होकर आग पकड़ सकती है","The battery can overheat and catch fire"],["गाड़ी की आवाज़ बढ़ती है","The vehicle gets louder"],["कुछ नहीं होता","Nothing happens"]]', 0),
  ('ev','battery',
   'बाढ़ या भारी बारिश में बैटरी पैक भीग गया है। क्या करें?',
   'A battery pack got soaked in flood water or heavy rain. What do you do?',
   '[["सुखाने के लिए तुरंत चार्ज करें","Charge it at once to dry it"],["खोलकर पोंछ दें","Open it and wipe it"],["चार्ज न करें, जानकार को बताएँ","Do not charge it; tell a trained person"]]', 2),
  -- EV / safety
  ('ev','safety',
   'EV के हाई-वोल्टेज हिस्सों पर काम से पहले क्या ज़रूरी है?',
   'What must be done before work on high-voltage parts of an EV?',
   '[["गाड़ी चालू करके जाँचें","Switch the vehicle on and test"],["निर्माता की प्रक्रिया से प्रशिक्षित व्यक्ति हाई वोल्टेज बंद करे","A trained person isolates high voltage following the manufacturer procedure"],["गीले दस्ताने पहनें","Wear wet gloves"]]', 1),
  ('ev','safety',
   'गाड़ी शांत है। क्या मान सकते हैं कि वह बंद है?',
   'The vehicle is silent. Can you assume it is switched off?',
   '[["हाँ, आवाज़ नहीं है तो बंद है","Yes, no noise means it is off"],["हाँ, अगर लाइट बंद हैं","Yes, if the lights are off"],["नहीं, EV शांत होकर भी चालू हो सकती है","No, an EV can be live even when silent"]]', 2),

  -- SOLAR / safety
  ('solar','safety',
   'छत पर पैनल लगाते समय कौन सी सुरक्षा ज़रूरी है?',
   'Which safety item is needed when installing panels on a roof?',
   '[["चप्पल","Flip-flops"],["सेफ्टी बेल्ट और फिसलन-रोधी जूते","Safety harness and non-slip shoes"],["छाता","An umbrella"]]', 1),
  ('solar','safety',
   'रूफ़टॉप सोलर का आख़िरी ग्रिड कनेक्शन कौन करे?',
   'Who should make the final grid connection of a rooftop solar system?',
   '[["कोई भी मददगार","Any helper"],["घर मालिक का बच्चा","A child of the house owner"],["लाइसेंसधारी या अधिकृत इलेक्ट्रीशियन","A licensed or authorised electrician"]]', 2),
  -- SOLAR / placement
  ('solar','placement',
   'पैनल लगाने की जगह चुनते समय कौन सी चीज़ दिक्कत है?',
   'What is a problem when choosing a place for panels?',
   '[["पास के पेड़ या टंकी की छाया","Shade from a nearby tree or water tank"],["खुली धूप","Open sunlight"],["साफ़ छत","A clean roof"]]', 0),
  ('solar','placement',
   'भारत में सालभर अच्छे उत्पादन के लिए पैनल का झुकाव लगभग कितना रखते हैं?',
   'For good yearly output in India, panel tilt is usually kept close to what?',
   '[["सीधा 90 डिग्री","Straight up at 90 degrees"],["उस जगह के अक्षांश (latitude) के आसपास","About the latitude of the place"],["नीचे की ओर मुँह करके","Facing downwards"]]', 1),
  -- SOLAR / maintenance
  ('solar','maintenance',
   'पैनल साफ़ करने का सही समय कौन सा है?',
   'When is the best time to clean panels?',
   '[["सुबह या शाम, जब पैनल ठंडे हों","Early morning or evening when panels are cool"],["दोपहर में, गरम पैनल पर ठंडा पानी","Noon, with cold water on hot panels"],["कभी साफ़ न करें","Never clean them"]]', 0),
  ('solar','maintenance',
   'पैनल साफ़ करने के लिए क्या इस्तेमाल करें?',
   'What should you use to clean panels?',
   '[["तार का सख़्त ब्रश","A hard wire brush"],["तेज़ एसिड","Strong acid"],["नरम कपड़ा या ब्रश और साफ़ पानी","A soft cloth or brush with plain water"]]', 2),

  -- WASTE / hazard
  ('waste','hazard',
   'पुरानी ट्यूबलाइट या CFL का क्या करें?',
   'What do you do with old tube lights or CFL bulbs?',
   '[["तोड़कर आम कूड़े में डालें","Break them and put in the normal bin"],["अलग से ख़तरनाक या ई-कचरे में जमा करें","Collect separately as hazardous or e-waste"],["जला दें","Burn them"]]', 1),
  ('waste','hazard',
   'एक बोतल पर ज़हरीला (toxic) लिखा है। क्या करें?',
   'A bottle is marked toxic. What do you do?',
   '[["खोलकर सूँघें","Open it and smell it"],["नाली में डाल दें","Pour it down the drain"],["दस्ताने पहनकर अलग रखें और सुपरवाइज़र को बताएँ","Use gloves, keep it separate and tell the supervisor"]]', 2),
  -- WASTE / safety
  ('waste','safety',
   'कचरा छाँटते समय क्या पहनना चाहिए?',
   'What should you wear while sorting waste?',
   '[["दस्ताने और बंद जूते","Gloves and closed shoes"],["चप्पल","Sandals"],["कुछ नहीं","Nothing"]]', 0),
  ('waste','safety',
   'कचरे में इस्तेमाल की हुई सुई मिली। क्या करें?',
   'You find a used needle in the waste. What do you do?',
   '[["हाथ से उठाएँ","Pick it up by hand"],["हाथ से न छुएँ; सुपरवाइज़र को बताएँ और चिमटे से सख़्त डिब्बे में रखें","Do not touch by hand; tell the supervisor and place it in a hard container with tongs"],["दबाकर कचरे में डालें","Press it down into the bin"]]', 1),
  -- WASTE / segregation
  ('waste','segregation',
   'इनमें से सूखा कचरा कौन सा है?',
   'Which of these is dry waste?',
   '[["केले का छिलका","Banana peel"],["बचा हुआ चावल","Leftover rice"],["गत्ता या कागज़","Paper or cardboard"]]', 2),
  ('waste','segregation',
   'गीला और सूखा कचरा अलग क्यों रखते हैं?',
   'Why keep wet and dry waste separate?',
   '[["डिब्बे भारी करने के लिए","To make the bins heavy"],["गीले से खाद बन सके और सूखा रीसाइकिल हो सके","So wet waste can become compost and dry waste can be recycled"],["कोई कारण नहीं","No reason"]]', 1)
) as v(role, skill, prompt_hi, prompt_en, options, correct)
join (
  select distinct on (role, skill) role, skill, skill_hi, skill_en
  from public.assessment_questions
  order by role, skill, id
) s on s.role = v.role and s.skill = v.skill
where not exists (
  select 1 from public.assessment_questions q
  where q.role = v.role and q.skill = v.skill and q.prompt_en = v.prompt_en
);