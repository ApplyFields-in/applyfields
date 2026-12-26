-- Why: the National Scholarship Portal has scholarships open until 31 December 2026 and we listed none of them.
-- Adds the 18 that new students can apply for, straight to the live site. Dates are from the portal's scheme list,
-- everything else from the official guideline linked there (some guidelines are from earlier years; it is what the portal links).
-- Also takes down nsp-post-matric-2026, which is not a real scheme (no such name on the portal, apply link does not exist).
-- RUN BY 31 DECEMBER 2026: after that the file adds nothing.
-- Safe to run more than once: an entry that is already there is left alone.
-- Left out on purpose (8): J&K and Ladakh special scholarship (the portal announces renewals only), National Means-cum-Merit (school
-- check closed 30 Nov; students are picked by a state exam), ISI stipend and 4 ICAR ones (given with the admission),
-- Renewable Energy fellowship (the portal has no guideline for it).

begin;

insert into organizations (slug, name, short_name, level, website) values
  ('ugc', 'University Grants Commission', 'UGC', 'central', 'https://ugc.gov.in'),
  ('aicte', 'All India Council for Technical Education', 'AICTE', 'central', 'https://www.aicte.gov.in'),
  ('mha', 'Ministry of Home Affairs', 'MHA', 'central', 'https://www.mha.gov.in'),
  ('labour-ministry', 'Ministry of Labour and Employment', null, 'central', 'https://labour.gov.in'),
  ('social-justice', 'Department of Social Justice and Empowerment', null, 'central', 'https://socialjustice.gov.in'),
  ('depwd', 'Department of Empowerment of Persons with Disabilities', 'DEPwD', 'central', 'https://depwd.gov.in'),
  ('tribal-affairs', 'Ministry of Tribal Affairs', null, 'central', 'https://tribal.nic.in'),
  ('higher-education', 'Department of Higher Education, Ministry of Education', null, 'central', 'https://www.education.gov.in'),
  ('rpf', 'Railway Protection Force, Ministry of Railways', 'RPF', 'central', 'https://rpf.indianrailways.gov.in')
on conflict (slug) do nothing;

-- total = scholarships given to new students each year (left empty when the guideline gives no such number).
create temp table sch on commit drop as
select * from jsonb_to_recordset($json$[
{"slug":"nsp-2026-csss","org":"higher-education","opens":"2026-06-02","total":82000,"pdf":"CSSS_GUIDLINES_07022024_updated.pdf",
 "title":"PM-USP Central Sector Scholarship for College and University Students (CSSS) 2026-27",
 "summary":"For students who scored well in Class 12 and are now in a regular degree course, with family income up to ₹4.5 lakh a year. Pays ₹12,000 a year for the first three years of the degree and ₹20,000 a year for post-graduation. Half of the scholarships are for girls.",
 "amount":"₹12,000 a year (degree), ₹20,000 a year (PG)","pick":"Chosen by Class 12 marks, board by board",
 "docs":["Class 12 marksheet","Income certificate"],
 "level":"12th","income":450000,
 "cond":["Marks above the 80th percentile of passed students in your stream and board in Class 12","Studying a regular degree course (not distance or diploma) at a recognised college","Not getting any other merit scholarship, state scholarship or fee waiver"],
 "txt":"Students who are above 80th percentile of successful candidates in the relevant stream from the respective Board of Examination in Class XII. Gross parental/family income upto ₹ 4.5 lakh per annum."},
{"slug":"nsp-2026-pragati-degree","org":"aicte","opens":"2026-06-01","total":5000,"pdf":"AICTE/AICTE_2010_G.pdf",
 "title":"AICTE Pragati Scholarship for Girls (Technical Degree) 2026-27",
 "summary":"For girls in the first year of a technical degree at an AICTE-approved college, or in the second year through lateral entry. Family income up to ₹8 lakh a year. Pays ₹50,000 a year for up to 4 years.",
 "amount":"₹50,000 a year, up to 4 years","pick":"Chosen by Class 12 marks, state by state",
 "docs":["Income certificate from the State or UT government","Marksheet of the qualifying exam"],
 "level":"12th","gender":"female","income":800000,
 "cond":["Admitted this year to the first year (or second year by lateral entry) of a degree at an AICTE-approved college","At most two girls from one family","Not more than two years between passing the qualifying exam and joining the course","No other scholarship, stipend or salary during the course"],
 "txt":"The girl candidate should be admitted to First year of Degree level course OR Second year of Degree level course through lateral entry in any of the AICTE approved Institution. Family income from all sources should not be more than Rs. 8 lakh per annum."},
{"slug":"nsp-2026-pragati-diploma","org":"aicte","opens":"2026-06-01","total":5000,"pdf":"AICTE/AICTE_2011_G.pdf",
 "title":"AICTE Pragati Scholarship for Girls (Technical Diploma) 2026-27",
 "summary":"For girls in the first year of a technical diploma at an AICTE-approved college, or in the second year through lateral entry. Family income up to ₹8 lakh a year. Pays ₹50,000 a year for up to 3 years.",
 "amount":"₹50,000 a year, up to 3 years","pick":"Chosen by marks in the qualifying exam, state by state",
 "docs":["Income certificate from the State or UT government","Marksheet of the qualifying exam"],
 "level":"10th","gender":"female","income":800000,
 "cond":["Admitted this year to the first year (or second year by lateral entry) of a diploma at an AICTE-approved college","At most two girls from one family","Not more than two years between passing the qualifying exam and joining the course","No other scholarship, stipend or salary during the course"],
 "txt":"The girl candidate should be admitted to First year of Diploma level course OR Second year of Diploma level course through lateral entry in any of the AICTE approved Institution. Family income from all sources should not be more than Rs. 8 lakh per annum."},
{"slug":"nsp-2026-saksham-degree","org":"aicte","opens":"2026-06-01","pdf":"AICTE/AICTE_2012_G.pdf",
 "title":"AICTE Saksham Scholarship for Students with Disabilities (Technical Degree) 2026-27",
 "summary":"For students with 40% or more disability in the first year of a technical degree at an AICTE-approved college, or in the second year through lateral entry. Family income up to ₹8 lakh a year. Every eligible student gets it: ₹50,000 a year for up to 4 years.",
 "amount":"₹50,000 a year, up to 4 years","pick":"Every eligible student gets the scholarship",
 "docs":["Disability certificate","Income certificate from the State or UT government"],
 "level":"12th","cats":["PWBD"],"income":800000,
 "cond":["Disability of 40% or more","Admitted this year to the first year (or second year by lateral entry) of a degree at an AICTE-approved college","Not more than two years between passing the qualifying exam and joining the course","No other scholarship, stipend or salary during the course"],
 "txt":"Specially-abled student, having disability of not less than 40%. Family income from all sources should not be more than Rs. 8 lakh per annum."},
{"slug":"nsp-2026-saksham-diploma","org":"aicte","opens":"2026-06-01","pdf":"AICTE/AICTE_2013_G.pdf",
 "title":"AICTE Saksham Scholarship for Students with Disabilities (Technical Diploma) 2026-27",
 "summary":"For students with 40% or more disability in the first year of a technical diploma at an AICTE-approved college, or in the second year through lateral entry. Family income up to ₹8 lakh a year. Every eligible student gets it: ₹50,000 a year for up to 3 years.",
 "amount":"₹50,000 a year, up to 3 years","pick":"Every eligible student gets the scholarship",
 "docs":["Disability certificate","Income certificate from the State or UT government"],
 "level":"10th","cats":["PWBD"],"income":800000,
 "cond":["Disability of 40% or more","Admitted this year to the first year (or second year by lateral entry) of a diploma at an AICTE-approved college","Not more than two years between passing the qualifying exam and joining the course","No other scholarship, stipend or salary during the course"],
 "txt":"Specially-abled student, having disability of not less than 40%. Family income from all sources should not be more than Rs. 8 lakh per annum."},
{"slug":"nsp-2026-swanath-degree","org":"aicte","opens":"2026-06-01","total":1000,"pdf":"AICTE/AICTE_3039_G.pdf",
 "title":"AICTE Swanath Scholarship (Technical Degree) 2026-27",
 "summary":"For orphans, students who lost a parent to Covid-19, children of armed forces or central paramilitary personnel killed in action, and students whose parent has a life-threatening illness or died or was severely disabled in an accident. For any year of a technical degree at an AICTE-approved college. Family income up to ₹8 lakh a year. Pays ₹50,000 a year.",
 "amount":"₹50,000 a year, up to 4 years","pick":"Chosen by Class 12 marks",
 "docs":["Death certificate or other proof for your category","Bonafide certificate from the college","Class 10 and Class 12 marksheets","Income certificate, except for orphans","Category certificate (SC, ST or OBC), if it applies"],
 "level":"12th","income":800000,
 "cond":["Orphan, or a parent died of Covid-19, or child of armed forces or central paramilitary personnel killed in action, or a parent has a life-threatening illness or died or became over 80% disabled in an accident","Studying a regular degree at an AICTE-approved college","Not getting any other central, state or AICTE scholarship"],
 "txt":"Orphan OR either or both parents died due to Covid 19 OR wards of Armed Forces and Central Paramilitary Forces martyred in action OR parent suffering from critical life threatening disease / died or severely disabled (above 80%) in accident. Family income from all sources should not be more than Rs. 8 lakh per annum."},
{"slug":"nsp-2026-swanath-diploma","org":"aicte","opens":"2026-06-01","total":1000,"pdf":"AICTE/AICTE_3038_G.pdf",
 "title":"AICTE Swanath Scholarship (Technical Diploma) 2026-27",
 "summary":"For orphans, students who lost a parent to Covid-19, children of armed forces or central paramilitary personnel killed in action, and students whose parent has a life-threatening illness or died or was severely disabled in an accident. For any year of a technical diploma at an AICTE-approved college. Family income up to ₹8 lakh a year. Pays ₹50,000 a year.",
 "amount":"₹50,000 a year, up to 3 years","pick":"Chosen by Class 10 marks",
 "docs":["Death certificate or other proof for your category","Bonafide certificate from the college","Class 10 marksheet","Income certificate, except for orphans","Category certificate (SC, ST or OBC), if it applies"],
 "level":"10th","income":800000,
 "cond":["Orphan, or a parent died of Covid-19, or child of armed forces or central paramilitary personnel killed in action, or a parent has a life-threatening illness or died or became over 80% disabled in an accident","Studying a regular diploma at an AICTE-approved college","Not getting any other central, state or AICTE scholarship"],
 "txt":"Orphan OR either or both parents died due to Covid 19 OR wards of Armed Forces and Central Paramilitary Forces martyred in action OR parent suffering from critical life threatening disease / died or severely disabled (above 80%) in accident. Family income from all sources should not be more than Rs. 8 lakh per annum."},
{"slug":"nsp-2026-ugc-pg","org":"ugc","opens":"2026-09-16","total":10000,"pdf":"Guidelines_NATIONAL_SCHOLARSHIP_FOR_POSTGRADUATE_STUDIES_UGC_2324.pdf",
 "title":"UGC National Scholarship for Post Graduate Studies 2026-27",
 "summary":"For students in the first year of their first post-graduate degree at a recognised institution. You must have been under 30 when you joined. Pays ₹15,000 a month for 10 months a year, for two years. 30% of the scholarships are for women, and single girl children are chosen first.",
 "amount":"₹15,000 a month for 10 months a year, 2 years","pick":"Chosen by degree marks across India; single girl children first",
 "docs":["Degree marksheet, given to your college for checking"],
 "level":"graduate",
 "cond":["In the first year of a regular, full-time PG degree","Under 30 years of age on the day you joined the PG course","No PG degree already","College recognised by UGC with NAAC accreditation, or a government-funded or national institution","You can keep only one scholarship at a time"],
 "txt":"Only the students, who are already admitted in the first year of PG degree programme are eligible to apply. Only students who are below the age of 30 years of age as on the date of admission in the first semester/year of a PG programme are eligible."},
{"slug":"nsp-2026-ishan-uday","org":"ugc","opens":"2026-09-16","total":10000,"pdf":"Guidelines_ISHAN UDAY_2324.pdf",
 "title":"UGC Ishan Uday Scholarship for the North Eastern Region 2026-27",
 "summary":"For students of the North Eastern states in the first year of their first degree. You must have passed Class 12 from a school in the region, and your parents' income must be below ₹4.5 lakh a year. Pays ₹8,000 a month for 10 months a year.",
 "amount":"₹8,000 a month for 10 months a year","pick":"Chosen by Class 12 marks, state by state",
 "docs":["Domicile certificate of a North Eastern state","Income certificate"],
 "states":["AR","AS","MN","ML","MZ","NL","SK","TR"],"level":"12th","income":449999,
 "cond":["Passed Class 12 from a school in the North Eastern Region","In the first year of a regular, full-time first degree (not distance)","Not admitted through management quota","College recognised by UGC with NAAC accreditation, or a government-funded or national institution"],
 "txt":"The income of the parents of the student should be below Rs. 04.50 lakh per annum. Student should have a valid Domicile Certificate of any State of NER."},
{"slug":"nsp-2026-yasasvi-schools","org":"social-justice","opens":"2026-10-22","pdf":"3061_G.pdf",
 "title":"PM YASASVI Top Class Education in Schools for OBC, EBC and DNT Students 2026-27",
 "summary":"For OBC, EBC and DNT students of Classes 9 to 12 in schools on the government's Top Class School list, with family income below ₹2.5 lakh a year. Pays school and hostel fees up to ₹75,000 a year in Classes 9 and 10, and up to ₹1,25,000 a year in Classes 11 and 12. The portal says students of Rajasthan, Kerala and Karnataka must wait for now.",
 "amount":"Up to ₹75,000 a year (Class 9-10), ₹1,25,000 a year (Class 11-12)","pick":"Chosen by last year's marks, state by state, with 30% for girls",
 "docs":["Marks of the previous class","Category certificate","Income certificate"],
 "income":249999,
 "cond":["Belong to the OBC, EBC or DNT category","Studying in Class 9 to 12 in a school on the Top Class School list","Students of Rajasthan, Kerala and Karnataka cannot apply yet"],
 "txt":"All the OBC, EBC and DNT students studying in the Top Class Schools with household annual income of less than Rs. 2.5 lakhs would be eligible for the scheme."},
{"slug":"nsp-2026-free-coaching","org":"social-justice","opens":"2026-08-03","total":3500,"pdf":"guid_3108.pdf",
 "title":"Free Coaching for SC and OBC Students and PM CARES Children 2026-27",
 "summary":"Free coaching at central universities for exams such as UPSC, SSC, railways, banks, JEE, NEET, CAT and CLAT. For SC and OBC students with family income up to ₹8 lakh a year. Children with a PM CARES certificate can apply whatever their category or income. The government pays the course fee and ₹4,000 a month for up to 12 months.",
 "amount":"Course fee and ₹4,000 a month, up to 12 months","pick":"Chosen by each central university from the students who apply",
 "docs":["Category certificate or PM CARES certificate","Income certificate","Class 10 or Class 12 marksheet"],
 "level":"10th",
 "cond":["SC or OBC with family income up to ₹8 lakh a year, or a PM CARES Children beneficiary","At least 50% in Class 10 (for exams after Class 12) or in Class 12 (for exams after a degree)","Not used this kind of free coaching more than twice"],
 "txt":"Students belonging to SCs and OBCs, having total family income of Rs. 8.00 lakh or less per annum from all sources will be eligible. All beneficiaries of the PM CARES Children Scheme are eligible, with no income or caste-related restrictions."},
{"slug":"nsp-2026-st-top-class","org":"tribal-affairs","opens":"2026-06-01","pdf":"tribalfellowshipguideline.pdf",
 "title":"National Scholarship for Higher Education of ST Students (Top Class) 2026-27",
 "summary":"For ST students who got admission in a degree or PG course at an institute on the Ministry of Tribal Affairs list. Family income up to ₹6 lakh a year. Pays the full tuition fee (up to ₹2.5 lakh a year in private institutes), ₹3,000 a month, ₹5,000 a year for books and ₹45,000 once for a computer. There is no limit on the number of students.",
 "amount":"Tuition fee, ₹3,000 a month, books and a computer","pick":"Every eligible student checked by the institute and the ministry gets it",
 "docs":["ST certificate","Income certificate","Proof of admission"],
 "level":"12th","cats":["ST"],"income":600000,
 "cond":["Admitted on merit (not management quota) to an institute and course on the ministry's list","No other central or state scholarship for the same study","The income limit does not apply to an orphan supported by a guardian"],
 "txt":"ST students who have secured admission in the notified Institutions and courses approved by the Ministry will be eligible. The total family income from all sources should not exceed Rs.6.0 lakh per annum."},
{"slug":"nsp-2026-disability-post-matric","org":"depwd","opens":"2026-07-25","pdf":"DEPDGuidelines_1.pdf",
 "title":"Post-Matric Scholarship for Students with Disabilities 2026-27",
 "summary":"For students with 40% or more disability in Class 11 and above, up to a master's degree. Family income up to ₹2.5 lakh a year. Pays fees up to ₹1.4 lakh a year, ₹650 to ₹1,200 a month, and yearly disability and book allowances. Give consent on the UDID portal first, or the form will not go through.",
 "amount":"Fees up to ₹1.4 lakh a year and ₹650 to ₹1,200 a month","pick":"Chosen by merit within a fixed number for each state",
 "docs":["Disability certificate and UDID","Income certificate","Marksheet of the last exam"],
 "level":"10th","cats":["PWBD"],"income":250000,
 "cond":["Disability of 40% or more","Studying after Class 10 in a recognised institution (Class 11 up to master's degree)","Not a second course at the same level in a different subject"],
 "txt":"Open to students with benchmark disability i.e. 40% or more. Post-Matric: XI, XII, Post-matriculation Diploma/Certificates, Bachelor's Degree or Diploma in India, Master's Degree/Diploma. Parental income ceiling Rs. 2.5 lakh per annum."},
{"slug":"nsp-2026-disability-top-class","org":"depwd","opens":"2026-06-01","pdf":"DEPDGuidelines_1.pdf",
 "title":"Top Class Education Scholarship for Students with Disabilities 2026-27",
 "summary":"For students with 40% or more disability in a degree, PG degree or diploma at a top institute on the government list. Family income up to ₹8 lakh a year. Pays fees up to ₹1.9 lakh a year, ₹1,500 to ₹3,000 a month, ₹2,000 a month special allowance, and help to buy a laptop and aids. Give consent on the UDID portal first, or the form will not go through.",
 "amount":"Fees up to ₹1.9 lakh a year and ₹1,500 to ₹3,000 a month","pick":"Chosen by merit; the number each year is limited",
 "docs":["Disability certificate and UDID","Income certificate","Marksheet of the last exam"],
 "level":"12th","cats":["PWBD"],"income":800000,
 "cond":["Disability of 40% or more","Studying full time in a degree, PG degree or diploma at an institute on the department's list","Not received this scholarship before"],
 "txt":"Admissible only for pursuing Graduate and Post graduate Degree/Diploma courses in Institutes of Excellence in Education as notified by the Department. Parental income ceiling Rs. 8 lakh per annum."},
{"slug":"nsp-2026-labour-post-matric","org":"labour-ministry","opens":"2026-06-01","pdf":"Labour_Ministry_Guidelines_of_scholarhsips schemes.pdf",
 "title":"Scholarship for Children of Beedi, Cine and Mine Workers (Post-Matric) 2026-27",
 "summary":"For children of beedi, cine, iron ore, manganese ore, chrome ore, limestone, dolomite and mica workers who study in Class 11 and above. Family income up to ₹2.52 lakh a year. Pays ₹3,000 a year in Classes 11 and 12, ₹6,000 for ITI, polytechnic and degree courses, and ₹25,000 for professional courses.",
 "amount":"₹3,000 to ₹25,000 a year","pick":"Paid to eligible students, as the budget allows",
 "docs":["Identity card of the worker (beedi, cine or mine)","Income certificate from the district or tehsil office"],
 "level":"10th","income":252000,
 "cond":["A parent has worked for at least six months as a beedi, cine, iron ore, manganese ore, chrome ore, limestone, dolomite or mica worker","Passed the last exam in the first attempt","Regular admission in a recognised government or government-aided institution (not correspondence)"],
 "txt":"Either of the parents must be a Beedi, Cine, IOMC, LSDM, or Mica worker with at least six months of service. The family income ceiling shall be Rs. 21,000 per month or Rs. 2,52,000 per annum."},
{"slug":"nsp-2026-pmss-capf","org":"mha","opens":"2026-06-01","total":2000,"pdf":"warb/PMSS_Guidelines_1197_3001-2023-24.pdf",
 "title":"Prime Minister's Scholarship for Children of CAPF and Assam Rifles Personnel 2026-27",
 "summary":"For children and widows of Central Armed Police Forces and Assam Rifles personnel who are doing a first professional degree such as B.Tech, MBBS, BBA, B.Pharma, MBA or MCA. You need 60% in Class 12, diploma or degree, whichever was needed to join. Pays ₹3,000 a month to girls and ₹2,500 a month to boys.",
 "amount":"₹36,000 a year (girls), ₹30,000 a year (boys)","pick":"Chosen by category of the family, then marks; half for girls",
 "docs":["Service certificate, or pension papers or discharge certificate","Marksheet of Class 12, diploma or degree","Bonafide certificate from the college","Death, disability or gallantry certificate, if it applies"],
 "level":"12th","pct":60,
 "cond":["Child or widow of CAPF or Assam Rifles personnel (families of serving and retired personnel: below officer rank only)","Doing a first professional degree course, not by distance learning","At most two children from one family"],
 "txt":"Wards/widows of CAPFs & AR personnel pursuing first professional degree programme. Having minimum 60% marks in Minimum Entry Qualification (MEQ) i.e. 10+2/Diploma/Graduation or equivalent in case of new applicant."},
{"slug":"nsp-2026-pmss-police","org":"mha","opens":"2026-06-01","total":500,"pdf":"warb/PMSS_Guidelines_1197_3001-2023-24.pdf",
 "title":"Prime Minister's Scholarship for Children of State Police Killed in Terror or Naxal Attacks 2026-27",
 "summary":"For children of State and UT police personnel who were killed in terror or Naxal attacks, doing a first professional degree such as B.Tech, MBBS, BBA, B.Pharma, MBA or MCA. You need 60% in Class 12, diploma or degree, whichever was needed to join. Pays ₹3,000 a month to girls and ₹2,500 a month to boys.",
 "amount":"₹36,000 a year (girls), ₹30,000 a year (boys)","pick":"Chosen by marks; half for girls",
 "docs":["State government certificate that the parent was killed in terror or Naxal violence","Marksheet of Class 12, diploma or degree","Bonafide certificate from the college"],
 "level":"12th","pct":60,
 "cond":["Dependent child of State or UT police personnel killed in a terror or Naxal attack","Doing a first professional degree course, not by distance learning","At most two children from one family"],
 "txt":"Dependent wards of States/UTs Police Personnel who are martyred during Terror/Naxal attacks. Having minimum 60% marks in Minimum Entry Qualification (MEQ) i.e. 10+2/Diploma/Graduation or equivalent in case of new applicant."},
{"slug":"nsp-2026-pmss-rpf","org":"rpf","opens":"2026-06-01","total":150,"pdf":"MORB_GL.pdf",
 "title":"Prime Minister's Scholarship for Children of RPF and RPSF Personnel 2026-27",
 "summary":"For children and widows of serving and former Railway Protection Force and RPSF personnel below gazetted rank, who joined a professional degree course this year. You need 60% in Class 12, diploma or degree, whichever was needed to join. Pays ₹3,000 a month to girls and ₹2,500 a month to boys.",
 "amount":"₹3,000 a month (girls), ₹2,500 a month (boys)","pick":"Chosen by category of the family, then marks; half for girls",
 "docs":["Service certificate, or pension papers or discharge certificate","Marksheet of Class 12, diploma or degree"],
 "level":"12th","pct":60,
 "cond":["Child or widow of serving or former RPF or RPSF personnel below gazetted rank","Joined a regular professional degree course this year (no distance learning; master's only MBA or MCA)","At most two children from one family"],
 "txt":"Dependent wards of Ex/Serving RPF/RPSF personnel and widows (below the Rank of Gazetted officer). Students should have secured 60% and above in Minimum Entry Qualification (MEQ) i.e. 12th Std., Diploma/Graduation."}
]$json$::jsonb) as x(slug text, org text, opens date, total int, pdf text, title text, summary text, amount text, pick text, docs jsonb,
  states jsonb, level text, gender text, cats jsonb, income int, pct numeric, cond jsonb, txt text);

create temp table job (id uuid) on commit drop;

with added as (
  insert into opportunities (slug, type, category, title, organization_id, summary, state_codes, vacancies_total, fee_text, payment_modes,
    selection_process, required_documents, benefits_text, notification_pdf_url, official_page_url, apply_url, official_website,
    application_start, application_end, status, source_key, source_url, confidence, published_at, last_verified_at, field_status)
  select s.slug, 'scholarship', 'central', s.title, g.id, s.summary,
    coalesce((select array_agg(e) from jsonb_array_elements_text(s.states) e), '{ALL}'), s.total, 'No application fee', '{}',
    array['Register once on the National Scholarship Portal (One Time Registration)',
          'Fill in the application on the portal by 31 December 2026',
          'Your college or school checks it by 15 January 2027',
          'The state or ministry checks it by 31 January 2027', s.pick],
    (select jsonb_agg(jsonb_build_object('name', d, 'mandatory', d not like '%if it applies%') order by n) from jsonb_array_elements_text(s.docs) with ordinality t(d, n))
      || '[{"name":"Aadhaar number and a bank account linked to it","mandatory":true}]',
    s.amount, 'https://scholarships.gov.in/public/schemeGuidelines/' || replace(s.pdf, ' ', '%20'),
    'https://scholarships.gov.in/All-Scholarships', 'https://scholarships.gov.in/ApplicationForm/', 'https://scholarships.gov.in',
    s.opens, '2026-12-31', 'published', 'manual', 'https://scholarships.gov.in/All-Scholarships', 1.0, now(), now(),
    '{"dates":"available","fees":"available","summary":"available","apply_url":"available","eligibility":"available","required_documents":"available","selection_process":"available"}'::jsonb
      || jsonb_build_object('vacancies_total', case when s.total is null then 'not_in_source' else 'available' end)
  from sch s join organizations g on g.slug = s.org
  where (now() at time zone 'Asia/Kolkata')::date <= '2026-12-31'
  on conflict (slug) do nothing
  returning id
)
insert into job select id from added;

insert into opportunity_eligibility (opportunity_id, qualification_level, min_percentage, gender, domicile_states, categories_allowed, income_max, other_conditions, official_text)
select o.id, s.level, s.pct, coalesce(s.gender, 'any')::gender_rule,
  coalesce((select array_agg(e) from jsonb_array_elements_text(s.states) e), '{}'),
  coalesce((select array_agg(e) from jsonb_array_elements_text(s.cats) e), '{}'),
  s.income, (select array_agg(e order by n) from jsonb_array_elements_text(s.cond) with ordinality t(e, n)), s.txt
from job j join opportunities o on o.id = j.id join sch s on s.slug = o.slug;

insert into opportunity_dates (opportunity_id, kind, date, note)
select o.id, v.kind::date_kind, coalesce(v.d, o.application_start), v.note
from job j join opportunities o on o.id = j.id cross join (values
  ('application_start', null::date, null), ('application_end', '2026-12-31', null),
  ('other', '2027-01-15', 'Last date for your college or school to check the application')) v (kind, d, note);

insert into opportunity_versions (opportunity_id, version_no, status, snapshot, change_note, reviewed_at)
select o.id, 1, 'approved',
  to_jsonb(o) || jsonb_build_object('opportunity_posts', '[]'::jsonb,
    'opportunity_eligibility', (select jsonb_agg(to_jsonb(e)) from opportunity_eligibility e where e.opportunity_id = o.id),
    'opportunity_dates', (select jsonb_agg(to_jsonb(d) order by d.date) from opportunity_dates d where d.opportunity_id = o.id)),
  'Published', now()
from job j join opportunities o on o.id = j.id;

insert into audit_logs (action, target_type, target_id, details)
select 'opportunity.publish', 'opportunity', id, '{"source":"sql 2026-12-26 nsp scholarships","from":"new"}' from job;

-- The made-up entry goes only when real ones are live: an empty list would show sample scholarships on the website.
with gone as (
  update opportunities set status = 'archived', closed_at = null
  where slug = 'nsp-post-matric-2026' and status = 'published'
    and exists (select 1 from opportunities where slug like 'nsp-2026-%' and status = 'published')
  returning id
)
insert into audit_logs (action, target_type, target_id, details)
select 'opportunity.archive', 'opportunity', id,
  '{"source":"sql 2026-12-26 nsp scholarships","from":"published","reason":"Not a real scheme on the scholarship portal"}' from gone;

commit;

-- Check: expect publish = 18 and archive = 1.
select action, count(*) from audit_logs where details->>'source' = 'sql 2026-12-26 nsp scholarships' group by action order by action;

-- Undo:
--   update opportunities o set status = case a.action when 'opportunity.archive' then 'published' else 'archived' end::content_status
--   from audit_logs a where a.target_id = o.id and a.details->>'source' = 'sql 2026-12-26 nsp scholarships';
