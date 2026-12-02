/* ============================================================
   DATA
   ============================================================ */
const SITE = { wa:"918381465090" };   // your WhatsApp: +91 83814 65090

const MEDS = [
  {id:"nux-vomica", n:"Nux Vomica", b:"SBL", c:"Dilutions", mrp:105, p:72, disc:31, r:4.6, em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">", ind:["Acidity & heartburn","Indigestion after rich food","Irritability & overwork","Headache with nausea"], sym:["acidity","gas","constipation","hangover"], pot:["6C","30C","200C","1M"], pk:["10g","25g"]},
  {id:"arsenicum", n:"Arsenicum Album", b:"Schwabe", c:"Dilutions", mrp:120, p:85, disc:29, r:4.7, em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">", ind:["Food poisoning","Anxiety & restlessness","Burning pain relieved by heat","Skin allergies"], sym:["acidity","anxiety","diarrhea","itching"], pot:["6C","30C","200C"], pk:["10g","25g"]},
  {id:"pulsatilla", n:"Pulsatilla", b:"SBL", c:"Dilutions", mrp:95, p:68, disc:28, r:4.5, em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">", ind:["Irregular periods","Hormonal imbalance","Weepiness & mood swings","Thick yellow discharges"], sym:["periods","mood","sinus","colds"], pot:["6C","30C","200C"], pk:["10g","25g"]},
  {id:"sulphur", n:"Sulphur", b:"SBL", c:"Dilutions", mrp:95, p:70, disc:26, r:4.4, em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">", ind:["Chronic skin problems","Itching worse at night","Acne & pimples","Burning in feet"], sym:["itching","acne","pimples","eczema"], pot:["6C","30C","200C","1M"], pk:["10g","25g"]},
  {id:"lycopodium", n:"Lycopodium", b:"Schwabe", c:"Dilutions", mrp:120, p:88, disc:27, r:4.6, em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">", ind:["Bloating & gas after 4 PM","Liver & digestion support","Hair fall with dandruff","Urinary complaints"], sym:["gas","bloating","hair","dandruff","acidity"], pot:["6C","30C","200C","1M"], pk:["10g","25g"]},
  {id:"nat-mur", n:"Natrum Muriaticum", b:"SBL", c:"Dilutions", mrp:95, p:65, disc:32, r:4.5, em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">", ind:["Hair fall after stress","Oily skin & dandruff","Migraine from sunlight","Watery cold with sneezing"], sym:["hair","migraine","headache","dandruff","allergy"], pot:["6C","30C","200C"], pk:["10g","25g"]},
  {id:"sepia", n:"Sepia", b:"SBL", c:"Dilutions", mrp:110, p:79, disc:28, r:4.6, em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">", ind:["Irregular / painful periods","Hormonal pigmentation","Fatigue & indifference","Post-childbirth hair fall"], sym:["periods","pcos","hair","fatigue","hotflush"], pot:["6C","30C","200C","1M"], pk:["10g","25g"]},
  {id:"silicea", n:"Silicea", b:"Schwabe", c:"Dilutions", mrp:105, p:73, disc:30, r:4.4, em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">", ind:["Hair fall & brittle nails","Boils & pus formation","Delayed healing","Weak immunity"], sym:["hair","boils","acne","immunity"], pot:["6C","30C","200C"], pk:["10g","25g"]},
  {id:"rhus-tox", n:"Rhus Tox", b:"SBL", c:"Dilutions", mrp:105, p:74, disc:30, r:4.6, em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">", ind:["Stiff joints better after movement","Muscle strain & sprains","Restlessness at night","Backache"], sym:["joint","back","sprain"], pot:["6C","30C","200C"], pk:["10g","25g"]},
  {id:"bryonia", n:"Bryonia Alba", b:"SBL", c:"Dilutions", mrp:95, p:66, disc:31, r:4.3, em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">", ind:["Joint pain worse on movement","Dry cough","Constipation with dryness","Irritability"], sym:["joint","cough","constipation","headache"], pot:["6C","30C","200C"], pk:["10g","25g"]},
  {id:"echinacea", n:"Echinacea Q", b:"Schwabe", c:"Mother Tinctures", mrp:140, p:98, disc:30, r:4.6, em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">", ind:["Immunity booster","Recurrent infections","Cold & flu prevention","Sore throat"], sym:["immunity","cold","fever","throat"], pot:["Q"], pk:["30ml","100ml"]},
  {id:"alfalfa", n:"Alfalfa Q", b:"Schwabe", c:"Mother Tinctures", mrp:140, p:99, disc:29, r:4.5, em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">", ind:["Appetite stimulant","Weight gain & debility","Digestive weakness","Nervous exhaustion"], sym:["appetite","fatigue","weakness"], pot:["Q"], pk:["30ml","100ml"]},
  {id:"passiflora", n:"Passiflora Q", b:"SBL", c:"Mother Tinctures", mrp:125, p:88, disc:30, r:4.5, em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">", ind:["Natural sleep aid","Restless insomnia","Anxiety & nervousness","Night terrors"], sym:["sleep","insomnia","anxiety","restless"], pot:["Q"], pk:["30ml","100ml"]},
  {id:"avena", n:"Avena Sativa Q", b:"SBL", c:"Mother Tinctures", mrp:125, p:89, disc:29, r:4.4, em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">", ind:["Nervous exhaustion","Brain fog & overwork","Addiction withdrawal support","Trembling"], sym:["fatigue","stress","insomnia","anxiety"], pot:["Q"], pk:["30ml","100ml"]},
  {id:"kali-phos", n:"Kali Phos 6X", b:"Schwabe", c:"Biochemic", mrp:95, p:65, disc:32, r:4.6, em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">", ind:["Nerve tonic","Stress, anxiety & burnout","Memory weakness in students","Sleeplessness from worry"], sym:["anxiety","stress","insomnia","memory"], pot:["6X","12X","30X"], pk:["25g","40g"]},
  {id:"mag-phos", n:"Mag Phos 6X", b:"Schwabe", c:"Biochemic", mrp:95, p:66, disc:31, r:4.4, em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">", ind:["Muscle cramps & spasms","Period pain (colicky)","Neuralgic shooting pain","Relieved by warmth"], sym:["cramps","periods","joint"], pot:["6X","12X","30X"], pk:["25g","40g"]},
  {id:"five-phos", n:"Five Phos Combo", b:"Schwabe", c:"Biochemic", mrp:120, p:84, disc:30, r:4.5, em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">", ind:["Nerve & brain tonic","Mental exhaustion","Memory & concentration","Students' companion"], sym:["anxiety","stress","memory","fatigue"], pot:["6X"], pk:["25g","40g"]},
  {id:"immunity-syrup", n:"Immuno-Shield Syrup", b:"Dr. Reckeweg", c:"Syrups & Tonics", mrp:240, p:168, disc:30, r:4.7, em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">", ind:["Immunity booster","Seasonal cold prevention","Post-illness strength","Kids' favourite taste"], sym:["immunity","cold","fever","fatigue"], pot:["—"], pk:["200ml","450ml"]},
  {id:"arnica", n:"Arnica Ointment", b:"SBL", c:"Ointments & Creams", mrp:95, p:66, disc:31, r:4.6, em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">", ind:["Bruises & sprains","Muscle soreness","Swelling after injury","Painful joints"], sym:["joint","back","sprain"], pot:["—"], pk:["25g","50g"]},
  {id:"acne-gel", n:"ClearSkin Acne Gel", b:"B. Jain", c:"Ointments & Creams", mrp:120, p:84, disc:30, r:4.4, em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">", ind:["Pimples & acne marks","Oily skin & blackheads","Redness & irritation","Gentle for teens"], sym:["acne","pimples"], pot:["—"], pk:["30g","50g"]},
  {id:"hair-kit", n:"Hair Care Kit", b:"SBL", c:"Combo Kits", mrp:450, p:329, disc:27, r:4.6, em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">", ind:["2-month hair fall course","Dandruff & itchy scalp","Hair nourishment","Better hair texture"], sym:["hair","dandruff"], pot:["30C"], pk:["1 Kit"]},
  {id:"immunity-kit", n:"Immunity Booster Kit", b:"Schwabe", c:"Combo Kits", mrp:480, p:359, disc:25, r:4.7, em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">", ind:["3-month protection course","Cold & flu defence","Post-illness recovery","Whole family"], sym:["immunity","cold","fever"], pot:["30C"], pk:["1 Kit"]},
  {id:"cervical-kit", n:"Cervical Pain Pack", b:"SBL", c:"Combo Kits", mrp:420, p:299, disc:29, r:4.4, em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">", ind:["Neck & shoulder stiffness","Desk-work strain","Spasm relief","Includes pain gel"], sym:["joint","back","sprain"], pot:["30C"], pk:["1 Kit"]},
  {id:"pcod-tabs", n:"PCOS Balance Tabs", b:"B. Jain", c:"Tablets & Globules", mrp:220, p:154, disc:30, r:4.5, em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">", ind:["PCOS / PCOD support","Irregular cycles","Hormonal acne","Mood balance"], sym:["periods","pcos","acne","mood"], pot:["—"], pk:["60 tabs"]}
];
const M = {}; MEDS.forEach(m=>M[m.id]=m);

const CATS = [
  {id:"dilutions",n:"Dilutions",em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">",d:"Single remedies · 6C to 1M",cnt:"1,400+",f:"Dilutions"},
  {id:"tinctures",n:"Mother Tinctures",em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">",d:"Fresh plant extracts (Q)",cnt:"450+",f:"Mother Tinctures"},
  {id:"biochemic",n:"Biochemic",em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">",d:"Tissue salts & combos",cnt:"350+",f:"Biochemic"},
  {id:"syrups",n:"Syrups & Tonics",em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">",d:"Tonics, cough & immunity",cnt:"300+",f:"Syrups & Tonics"},
  {id:"ointments",n:"Ointments & Creams",em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">",d:"Skin & pain care",cnt:"250+",f:"Ointments & Creams"},
  {id:"tablets",n:"Tablets & Globules",em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">",d:"Pills & sugar globules",cnt:"200+",f:"Tablets & Globules"},
  {id:"kits",n:"Combo Kits",em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">",d:"Ready care packs",cnt:"100+",f:"Combo Kits"},
  {id:"presc",n:"Prescription Upload",em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">",d:"Upload & we deliver",cnt:"NEW"}
];

const DISEASES = [
  {em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">", n:"Acidity & Gas", r:[M["nux-vomica"],M["lycopodium"],M["arsenicum"]]},
  {em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">", n:"Hair Fall", r:[M.silicea,M["nat-mur"],M.lycopodium]},
  {em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">", n:"Joint & Back Pain", r:[M["rhus-tox"],M.bryonia,M.arnica]},
  {em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">", n:"Cold, Cough & Flu", r:[M.echinacea,M.bryonia,M.arsenicum]},
  {em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">", n:"Anxiety & Stress", r:[M["kali-phos"],M.avena,M["five-phos"]]},
  {em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">", n:"Insomnia", r:[M.passiflora,M["kali-phos"],M.avena]},
  {em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">", n:"Acne & Pimples", r:[M.sulphur,M["acne-gel"],M["nat-mur"]]},
  {em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">", n:"PCOD & Periods", r:[M.pulsatilla,M.sepia,M["pcod-tabs"]]}
];

const SYMS = [
  {g:"Digestion", chips:[{t:"Burning acidity",k:["acidity"]},{t:"Gas & bloating",k:["gas","bloating"]},{t:"Constipation",k:["constipation"]},{t:"Poor appetite",k:["appetite"]}]},
  {g:"Skin & Hair", chips:[{t:"Hair fall",k:["hair"]},{t:"Dandruff",k:["dandruff"]},{t:"Acne / pimples",k:["acne","pimples"]},{t:"Itching / eczema",k:["itching","eczema"]}]},
  {g:"Body & Joints", chips:[{t:"Joint pain",k:["joint"]},{t:"Back pain",k:["back"]},{t:"Muscle cramps",k:["cramps"]},{t:"Sprain / injury",k:["sprain"]}]},
  {g:"Mind & Sleep", chips:[{t:"Anxiety",k:["anxiety"]},{t:"Stress / burnout",k:["stress"]},{t:"Insomnia",k:["insomnia"]},{t:"Poor memory",k:["memory"]}]},
  {g:"Cold & Immunity", chips:[{t:"Colds & sneezing",k:["cold"]},{t:"Cough",k:["cough"]},{t:"Fever",k:["fever"]},{t:"Weak immunity",k:["immunity"]}]},
  {g:"Women's Health", chips:[{t:"Irregular periods",k:["periods"]},{t:"PCOS / PCOD",k:["pcos"]},{t:"Mood swings",k:["mood"]},{t:"Hot flushes",k:["hotflush"]}]},
  {g:"Head & Throat", chips:[{t:"Headache / migraine",k:["headache","migraine"]},{t:"Sore throat",k:["throat"]},{t:"Sinus",k:["sinus"]}]},
  {g:"General", chips:[{t:"Weakness / fatigue",k:["fatigue","weakness"]},{t:"Low immunity after illness",k:["immunity","fatigue"]}]}
];

const WHY = [
  {em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">", t:"100% Genuine Medicines", d:"Direct from Schwabe, SBL, Reckeweg, B. Jain & Allen — every pack batch-verified."},
  {em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">", t:"Same-Day Delivery in Town", d:"Order before 4 PM in Varanasi and get it the same evening. Free above ₹499."},
  {em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">", t:"Cash on Delivery First", d:"60–70% of India orders on COD. We built COD-first, UPI second — no card needed."},
  {em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">", t:"WhatsApp is the Store", d:"Order, track, confirm and consult — everything happens on WhatsApp. No apps to install."},
  {em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">", t:"Doctors Behind Every Order", d:"Your prescription is checked by our homeopaths before dispatch. Free first consultation."},
  {em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">", t:"Trusted & Secure", d:"SSL everywhere, OTP logins, encrypted payments and daily backups. Your data stays yours."}
];

const PRICES = [
  {n:"Starter", p:"₹49,999", d:"One-time · launch in 3 weeks", tag:"", f:["3,000+ medicines pre-loaded","Mobile-first storefront + search","Potency & pack-size selectors","Cart + COD + UPI","5 disease pages (SEO)","Hosting + SSL (year 1)"], x:["Customer accounts","WhatsApp broadcast"]},
  {n:"Growth", p:"₹89,999", d:"One-time · recommended for clinics", tag:"Most Popular", hot:true, f:["Everything in Starter, plus:","50 SEO disease pages","OTP login + wishlist + reviews","Coupons & festive banners","Blog CMS + WhatsApp broadcast","Abandoned-cart recovery","Hindi language toggle","3 months free support"], x:["Doctor consultation module","PWA app"]},
  {n:"Premium", p:"₹1,49,999", d:"One-time · full HealthMug-style platform", tag:"", f:["Everything in Growth, plus:","Installable PWA + push notifications","Doctor consultation module","Shiprocket courier integration","Low-stock alerts + bulk CSV","Staff roles (admin/manager)","Wholesale / B2B pricing","1 year support included"], x:[]}
];

const SLOTS = ["Morning · 10 AM – 2 PM", "Evening · 4 PM – 8 PM", "Any time"];

const COUPONS = {
  FIRST25: {code:"FIRST25", type:"pct",  val:25, max:150, min:199, label:"25% off first order (max ₹150)"},
  SAVE50:  {code:"SAVE50",  type:"flat", val:50, max:50,  min:499, label:"₹50 off above ₹499"},
  CARE10:  {code:"CARE10",  type:"pct",  val:10, max:200, min:799, label:"10% off orders above ₹799"}
};

const REVIEWS = [
  {q:"Ordered <em>Nux Vomica 30C</em> at 3 PM, got it by 7 PM. The doctor even called to check my acidity — never seen a pharmacy do that.", n:"Priya S.", c:"Varanasi", em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">", r:5},
  {q:"My mother's <em>knee pain</em> improved after 3 weeks on their suggested course. The symptom checker recommended exactly what the doctor later prescribed.", n:"Mohit G.", c:"Allahabad", em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">", r:5},
  {q:"Finally a homeopathy store that feels like <em>1mg</em> but local. Hindi support, COD, WhatsApp tracking — my whole family orders from here now.", n:"Sneha T.", c:"Gorakhpur", em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">", r:5},
  {q:"The <em>free consultation</em> converted me. Dr. Sharma took 20 minutes to understand my son's allergy history and the result has been amazing.", n:"Rahul M.", c:"Lucknow", em:"<img src=\"images/medicine-bottle.jpg\" alt=\"\" class=\"med-img\">", r:5}
];
