insert into public.job_roles values
('solar','green','Solar Installation Assistant','सोलर इंस्टॉलेशन असिस्टेंट',
 'Helps install, connect and maintain rooftop solar panels under supervision.',
 'निगरानी में रूफ़टॉप सोलर पैनल लगाने, जोड़ने और रखरखाव में मदद करता है।', true),
('ev','green','EV Service Assistant','EV सर्विस असिस्टेंट',
 'Supports inspection and servicing of electric two- and three-wheelers.',
 'इलेक्ट्रिक दोपहिया और तिपहिया वाहनों की जांच और सर्विस में मदद करता है।', true),
('electrical','blue','Electrician Helper','इलेक्ट्रीशियन हेल्पर',
 'Assists with wiring, MCB and earthing work under a licensed electrician.',
 'लाइसेंसधारी इलेक्ट्रीशियन के साथ वायरिंग, MCB और अर्थिंग के काम में मदद करता है।', true),
('waste','green','Waste Segregation Operator','वेस्ट सेग्रीगेशन ऑपरेटर',
 'Sorts and handles waste for recycling, including hazardous items safely.',
 'रीसाइक्लिंग के लिए कचरा अलग करता है और ख़तरनाक कचरा सुरक्षित तरीके से संभालता है।', false);

insert into public.role_skill_requirements
  (role, skill, skill_en, skill_hi, mandatory, weight) values
('solar','safety','Electrical safety','इलेक्ट्रिकल सेफ्टी',true,3),
('solar','placement','Panel placement','पैनल प्लेसमेंट',false,2),
('solar','maintenance','Maintenance','रखरखाव',false,1),
('solar','wiring_basics','Inverter and wiring basics','इन्वर्टर और वायरिंग की बुनियाद',false,2),
('solar','tool_handling','Tool handling','औज़ार चलाना',false,1),

('ev','safety','High voltage safety','हाई वोल्टेज सेफ्टी',true,3),
('ev','basics','EV basics','EV की बुनियाद',false,2),
('ev','battery','Battery checks','बैटरी जांच',false,2),
('ev','diagnostics','Basic troubleshooting','बेसिक ट्रबलशूटिंग',false,1),

('electrical','safety','Electrical safety','इलेक्ट्रिकल सेफ्टी',true,3),
('electrical','earthing','Earthing','अर्थिंग',false,2),
('electrical','mcb','MCB knowledge','MCB की जानकारी',false,2),
('electrical','wiring_basics','Wiring basics','वायरिंग की बुनियाद',false,2),

('waste','safety','Work safety','काम की सुरक्षा',true,2),
('waste','segregation','Segregation','कचरा अलग करना',false,2),
('waste','hazard','Hazardous waste','ख़तरनाक कचरा',false,2),
('waste','recycling','Recycling process','रीसाइक्लिंग प्रक्रिया',false,1);