delete from public.vacancies where is_sample;
delete from public.employers where is_sample;

insert into public.employers (id, name, district, contact, review_status, is_sample) values
 ('a0000000-0000-0000-0000-000000000001', 'Sample: SunBright Solar Services', 'Jaipur',  'sample-contact-1', 'approved', true),
 ('a0000000-0000-0000-0000-000000000002', 'Sample: Marwar Electricals',       'Jodhpur', 'sample-contact-2', 'approved', true),
 ('a0000000-0000-0000-0000-000000000003', 'Sample: GreenCycle Waste Co.',     'Udaipur', 'sample-contact-3', 'approved', true),
 ('a0000000-0000-0000-0000-000000000004', 'Sample: Unreviewed Recruiters',    'Kota',    'sample-contact-4', 'pending',  true);

insert into public.vacancies
 (employer_id, role, title_en, title_hi, district, district_hi, pay_range, availability, licence_required, status, expires_on, is_sample) values
 ('a0000000-0000-0000-0000-000000000001', 'solar', 'Solar Installation Helper', 'सोलर इंस्टॉलेशन हेल्पर', 'Jaipur', 'जयपुर', 'Sample: ₹12,000–15,000/month', 'full', null, 'approved', '2027-06-30', true),
 ('a0000000-0000-0000-0000-000000000001', 'ev',    'EV Service Assistant',      'ईवी सर्विस असिस्टेंट',    'Jaipur', 'जयपुर', 'Sample: ₹13,000–16,000/month', 'full', null, 'approved', '2027-06-30', true),
 ('a0000000-0000-0000-0000-000000000002', 'solar', 'Solar Maintenance Helper (part-time)', 'सोलर मेंटेनेंस हेल्पर (पार्ट-टाइम)', 'Jodhpur', 'जोधपुर', 'Sample: ₹8,000–10,000/month', 'part', null, 'approved', '2027-06-30', true),
 ('a0000000-0000-0000-0000-000000000002', 'electrical', 'Electrician Helper', 'इलेक्ट्रिशियन हेल्पर', 'Jodhpur', 'जोधपुर', 'Sample: ₹11,000–14,000/month', 'full', null, 'approved', '2027-06-30', true),
 ('a0000000-0000-0000-0000-000000000002', 'electrical', 'Wireman (licence required)', 'वायरमैन (लाइसेंस ज़रूरी)', 'Jaipur', 'जयपुर', 'Sample: ₹16,000–20,000/month', 'full', 'Wireman licence', 'approved', '2027-06-30', true),
 ('a0000000-0000-0000-0000-000000000003', 'waste', 'Waste Segregation Operator', 'वेस्ट सेग्रीगेशन ऑपरेटर', 'Udaipur', 'उदयपुर', 'Sample: ₹9,000–12,000/month', 'full', null, 'approved', '2027-06-30', true),
 ('a0000000-0000-0000-0000-000000000001', 'solar', 'Solar Technician Trainee (pending review)', 'सोलर टेक्नीशियन ट्रेनी (समीक्षा बाकी)', 'Jaipur', 'जयपुर', 'Sample: ₹10,000/month', 'full', null, 'pending', '2027-06-30', true),
 ('a0000000-0000-0000-0000-000000000004', 'solar', 'Solar Helper (employer not reviewed)', 'सोलर हेल्पर (एम्प्लॉयर की जाँच बाकी)', 'Kota', 'कोटा', 'Sample: ₹20,000/month', 'full', null, 'approved', '2027-06-30', true);