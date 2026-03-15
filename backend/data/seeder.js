const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: '../.env' });

const Scholarship = require('../models/Scholarship');

const scholarships = [
  // ===== DOMESTIC SCHOLARSHIPS =====
  {
    name: "HEC Need Based Scholarships",
    provider: "Higher Education Commission (HEC)",
    type: "domestic",
    country: "Pakistan",
    description: "HEC provides need-based scholarships to deserving students enrolled in recognized universities of Pakistan. Covers tuition, hostel and stipend.",
    fundingType: "full",
    amount: "Up to PKR 100,000/year",
    currency: "PKR",
    fields: ["All Fields"],
    level: ["undergraduate", "postgraduate"],
    eligibility: {
      minCGPA: 2.5,
      maxCGPA: 4.0,
      nationality: ["Pakistani"],
      gender: "any",
      otherRequirements: ["Annual family income below PKR 500,000", "Enrolled in HEC recognized university"]
    },
    deadline: new Date("2025-08-31"),
    applicationUrl: "https://www.hec.gov.pk/english/scholarshipsgrants/NBS/Pages/default.aspx",
    applicationProcess: [
      "Register on HEC portal",
      "Fill online application form",
      "Upload required documents",
      "Submit through university focal person",
      "Await merit list"
    ],
    requiredDocuments: ["CNIC copy", "Parent income certificate", "Academic transcripts", "Admission letter", "Bank statement"],
    benefits: ["Full tuition fee", "Monthly stipend PKR 4,000", "Hostel charges covered"],
    tags: ["need-based", "hec", "government", "all-fields"],
    isFeatured: true,
    isActive: true
  },
  {
    name: "HEC Merit Scholarships",
    provider: "Higher Education Commission (HEC)",
    type: "domestic",
    country: "Pakistan",
    description: "Merit-based scholarships for students with excellent academic records in public sector universities.",
    fundingType: "partial",
    amount: "Up to 50% tuition fee",
    currency: "PKR",
    fields: ["All Fields"],
    level: ["undergraduate", "postgraduate"],
    eligibility: {
      minCGPA: 3.5,
      maxCGPA: 4.0,
      nationality: ["Pakistani"],
      gender: "any",
      otherRequirements: ["Enrolled in public sector university", "First semester or top performer"]
    },
    deadline: new Date("2025-09-15"),
    applicationUrl: "https://www.hec.gov.pk/english/scholarshipsgrants/Pages/default.aspx",
    applicationProcess: [
      "Apply through university financial aid office",
      "Submit academic records",
      "University nominates top students to HEC"
    ],
    requiredDocuments: ["Academic transcripts", "CNIC", "University enrollment letter"],
    benefits: ["50% tuition waiver", "Certificate of merit"],
    tags: ["merit-based", "hec", "government"],
    isFeatured: true,
    isActive: true
  },
  {
    name: "Ehsaas Undergraduate Scholarship Program",
    provider: "Government of Pakistan / BISP",
    type: "domestic",
    country: "Pakistan",
    description: "Pakistan's largest scholarship program for students from lower-income families. Targets deserving students from remote areas and underprivileged backgrounds.",
    fundingType: "full",
    amount: "PKR 40,000/semester",
    currency: "PKR",
    fields: ["All Fields"],
    level: ["undergraduate"],
    eligibility: {
      minCGPA: 2.0,
      maxCGPA: 4.0,
      nationality: ["Pakistani"],
      gender: "any",
      otherRequirements: ["BISP beneficiary family or PMT score below threshold", "Enrolled in public sector university"]
    },
    deadline: new Date("2025-07-31"),
    applicationUrl: "https://ehsaas.gov.pk/scholarships",
    applicationProcess: [
      "Check eligibility on Ehsaas portal",
      "Register with NADRA verification",
      "Apply through university",
      "Income/PMT verification",
      "Scholarship disbursement via Ehsaas card"
    ],
    requiredDocuments: ["CNIC/B-Form", "Parent CNIC", "BISP registration or PMT form", "Admission letter", "Family income certificate"],
    benefits: ["Full tuition fee", "PKR 4,000 monthly stipend", "Book allowance"],
    tags: ["need-based", "ehsaas", "government", "low-income"],
    isFeatured: true,
    isActive: true
  },
  {
    name: "Punjab Educational Endowment Fund (PEEF)",
    provider: "Government of Punjab",
    type: "domestic",
    country: "Pakistan",
    description: "PEEF provides scholarships to deserving Punjab-domicile students for higher education in public universities.",
    fundingType: "full",
    amount: "PKR 25,000–60,000/year",
    currency: "PKR",
    fields: ["All Fields"],
    level: ["undergraduate", "postgraduate"],
    eligibility: {
      minCGPA: 2.5,
      nationality: ["Pakistani"],
      gender: "any",
      otherRequirements: ["Punjab domicile required", "Annual family income below PKR 700,000"]
    },
    deadline: new Date("2025-10-31"),
    applicationUrl: "https://www.peef.org.pk",
    applicationProcess: [
      "Online application on PEEF website",
      "Shortlisting by income criteria",
      "Interview (if required)",
      "Scholarship award"
    ],
    requiredDocuments: ["Punjab domicile certificate", "Income certificate", "Matriculation/FSc certificate", "Admission letter", "CNIC"],
    benefits: ["Tuition fee", "Hostel charges", "Monthly stipend"],
    tags: ["punjab", "government", "need-based"],
    isActive: true
  },
  {
    name: "Sindh Talent Hunt Program",
    provider: "Government of Sindh",
    type: "domestic",
    country: "Pakistan",
    description: "Scholarship program for talented students from Sindh province to pursue higher education.",
    fundingType: "full",
    amount: "PKR 30,000–50,000/year",
    currency: "PKR",
    fields: ["All Fields"],
    level: ["undergraduate"],
    eligibility: {
      minCGPA: 2.8,
      nationality: ["Pakistani"],
      gender: "any",
      otherRequirements: ["Sindh domicile required", "Passed Intermediate with at least 60% marks"]
    },
    deadline: new Date("2025-08-15"),
    applicationUrl: "https://www.sildap.gov.pk",
    applicationProcess: [
      "Apply online through Sindh education portal",
      "Merit verification",
      "Document verification",
      "Award ceremony and disbursement"
    ],
    requiredDocuments: ["Sindh domicile", "Matric & Intermediate certificates", "CNIC/B-Form", "Admission letter"],
    benefits: ["Tuition fee", "Monthly stipend", "Book allowance"],
    tags: ["sindh", "government", "talent"],
    isActive: true
  },
  {
    name: "Prime Minister's Fee Reimbursement Scheme",
    provider: "Prime Minister's Office, Pakistan",
    type: "domestic",
    country: "Pakistan",
    description: "Reimbursement of tuition fee for students in private universities who meet merit and need criteria.",
    fundingType: "tuition-only",
    amount: "Up to PKR 120,000/year",
    currency: "PKR",
    fields: ["Engineering", "Medical", "Computer Science", "Business"],
    level: ["undergraduate"],
    eligibility: {
      minCGPA: 2.5,
      nationality: ["Pakistani"],
      gender: "any",
      otherRequirements: ["Enrolled in HEC recognized private university", "Annual family income below PKR 1,200,000"]
    },
    deadline: new Date("2025-09-30"),
    applicationUrl: "https://pmscholarships.gov.pk",
    applicationProcess: [
      "Online registration on PM scholarships portal",
      "Income and CNIC verification",
      "University endorsement",
      "Disbursement through bank transfer"
    ],
    requiredDocuments: ["CNIC", "Income certificate", "University fee receipts", "Academic record"],
    benefits: ["Fee reimbursement up to cap", "Annual renewal based on performance"],
    tags: ["pm-scheme", "government", "private-university"],
    isActive: true
  },
  {
    name: "KPK Higher Education Scholarships",
    provider: "Government of KPK / KPHE",
    type: "domestic",
    country: "Pakistan",
    description: "Scholarship program for students from Khyber Pakhtunkhwa to encourage higher education.",
    fundingType: "partial",
    amount: "PKR 20,000–40,000/year",
    currency: "PKR",
    fields: ["All Fields"],
    level: ["undergraduate", "postgraduate"],
    eligibility: {
      minCGPA: 2.5,
      nationality: ["Pakistani"],
      gender: "any",
      otherRequirements: ["KPK domicile required"]
    },
    deadline: new Date("2025-11-30"),
    applicationUrl: "https://kphe.gov.pk/scholarships",
    applicationProcess: ["Apply through KPHE portal", "Document submission", "Merit list publication"],
    requiredDocuments: ["KPK domicile", "CNIC", "Academic transcripts", "Admission proof"],
    benefits: ["Partial tuition support", "Stipend"],
    tags: ["kpk", "government"],
    isActive: true
  },
  {
    name: "LUMS National Outreach Program (NOP)",
    provider: "Lahore University of Management Sciences",
    type: "domestic",
    country: "Pakistan",
    description: "LUMS NOP provides full scholarships to deserving students from across Pakistan for undergraduate programs. One of the most prestigious scholarships in Pakistan.",
    fundingType: "full",
    amount: "Full scholarship worth PKR 2,500,000",
    currency: "PKR",
    fields: ["Business", "Computer Science", "Law", "Social Sciences", "Economics", "Engineering"],
    level: ["undergraduate"],
    eligibility: {
      minCGPA: 0,
      nationality: ["Pakistani"],
      gender: "any",
      otherRequirements: ["Must appear in SAT/LCAT", "Annual family income below PKR 1,500,000", "Excellent FSc/A-levels results"]
    },
    deadline: new Date("2026-01-15"),
    applicationUrl: "https://admissions.lums.edu.pk/nop",
    applicationProcess: [
      "Online application with essays",
      "SAT or LCAT test",
      "Financial need assessment",
      "Personal interview",
      "Final selection"
    ],
    requiredDocuments: ["Academic certificates", "SAT/LCAT scorecard", "Income documents", "Recommendation letters", "Personal statement"],
    benefits: ["Full tuition fee for 4 years", "Hostel accommodation", "Monthly stipend", "Books and laptop allowance"],
    tags: ["lums", "full-scholarship", "prestigious", "merit-need"],
    isFeatured: true,
    isActive: true
  },
  {
    name: "Aga Khan Foundation Scholarship",
    provider: "Aga Khan Foundation Pakistan",
    type: "domestic",
    country: "Pakistan",
    description: "AKF provides scholarships for postgraduate studies to students who demonstrate academic merit and financial need.",
    fundingType: "full",
    amount: "Full cost coverage",
    currency: "USD",
    fields: ["Development Studies", "Health", "Education", "Environment", "Architecture"],
    level: ["postgraduate"],
    eligibility: {
      minCGPA: 3.0,
      nationality: ["Pakistani"],
      gender: "any",
      otherRequirements: ["2+ years work experience preferred", "Demonstrated community service", "Strong need component"]
    },
    deadline: new Date("2025-12-31"),
    applicationUrl: "https://www.akdn.org/our-agencies/aga-khan-foundation/social-development/scholarships",
    applicationProcess: [
      "Submit online application",
      "Provide references and essays",
      "Interview round",
      "Final decision in March"
    ],
    requiredDocuments: ["Academic transcripts", "Work experience letters", "References", "Personal statement", "Financial documents"],
    benefits: ["Full tuition", "Living allowance", "Travel grant", "Health insurance"],
    tags: ["aga-khan", "postgraduate", "need-merit"],
    isFeatured: true,
    isActive: true
  },

  // ===== INTERNATIONAL SCHOLARSHIPS =====
  {
    name: "Chevening Scholarships",
    provider: "UK Government / FCDO",
    type: "international",
    country: "United Kingdom",
    description: "The UK government's global scholarship programme, funded by the FCDO. Awards are for a master's degree at any UK university.",
    fundingType: "full",
    amount: "Full funding + living allowance",
    currency: "GBP",
    fields: ["All Fields"],
    level: ["postgraduate"],
    eligibility: {
      minCGPA: 3.0,
      nationality: ["Pakistani"],
      gender: "any",
      otherRequirements: ["2+ years work experience", "Citizen of Chevening eligible country", "Return to home country after studies"]
    },
    deadline: new Date("2025-11-04"),
    applicationUrl: "https://www.chevening.org/scholarships/",
    applicationProcess: [
      "Create Chevening account and apply online",
      "Select three UK universities",
      "Write four essays",
      "Provide references",
      "Attend interview",
      "Apply to universities"
    ],
    requiredDocuments: ["Degree certificates", "Work experience references", "Passport", "English language certificate (IELTS 6.5+)", "Unconditional offer from UK university"],
    benefits: ["Full tuition fee", "Monthly living allowance", "Return flights", "Arrival allowance", "Homeward allowance"],
    tags: ["uk", "government", "fully-funded", "master", "prestigious"],
    isFeatured: true,
    isActive: true
  },
  {
    name: "Commonwealth Scholarships",
    provider: "Commonwealth Scholarship Commission (CSC)",
    type: "international",
    country: "United Kingdom",
    description: "Commonwealth Scholarships are for citizens of Commonwealth countries to study in the UK. Focuses on talent from low and middle income countries.",
    fundingType: "full",
    amount: "Full funding",
    currency: "GBP",
    fields: ["STEM", "Agriculture", "Health", "Engineering", "Law", "Social Sciences"],
    level: ["postgraduate", "phd"],
    eligibility: {
      minCGPA: 3.5,
      nationality: ["Pakistani"],
      gender: "any",
      otherRequirements: ["Pakistani citizen (Commonwealth member)", "Demonstrate clear plan to return and contribute to Pakistan"]
    },
    deadline: new Date("2025-12-01"),
    applicationUrl: "https://cscuk.fcdo.gov.uk/apply/",
    applicationProcess: [
      "Apply via HEC Pakistan as nominating body",
      "Complete online CSC application",
      "Develop study plan",
      "Secure conditional offer",
      "Final selection by CSC"
    ],
    requiredDocuments: ["Degree certificates", "Academic transcripts", "References", "Research proposal (for PhD)", "IELTS score"],
    benefits: ["Tuition fee", "Return airfare", "Living allowance", "Research/thesis grant"],
    tags: ["uk", "commonwealth", "fully-funded", "postgraduate"],
    isFeatured: true,
    isActive: true
  },
  {
    name: "DAAD Scholarships (Germany)",
    provider: "Deutscher Akademischer Austauschdienst (DAAD)",
    type: "international",
    country: "Germany",
    description: "DAAD offers various scholarship programs for Pakistani students to study at German universities, many of which teach in English.",
    fundingType: "full",
    amount: "EUR 861–1,200/month + tuition",
    currency: "EUR",
    fields: ["Engineering", "Natural Sciences", "Economics", "Arts", "Social Sciences", "All Fields"],
    level: ["postgraduate", "phd"],
    eligibility: {
      minCGPA: 3.0,
      nationality: ["Pakistani"],
      gender: "any",
      otherRequirements: ["Completed undergraduate degree", "Language proficiency (German B2 or English C1)", "Under 32 years for masters"]
    },
    deadline: new Date("2025-10-15"),
    applicationUrl: "https://www.daad.de/en/study-and-research-in-germany/scholarships/",
    applicationProcess: [
      "Choose DAAD scholarship type",
      "Find German university/supervisor",
      "Create DAAD portal account",
      "Complete application with motivation letter",
      "Submit transcripts and language certificates",
      "Attend selection interview"
    ],
    requiredDocuments: ["CV", "Motivation letter", "Academic transcripts", "Language certificate", "Two reference letters", "Degree certificate"],
    benefits: ["Monthly stipend", "Travel allowance", "Health insurance", "Tuition waiver at public universities"],
    tags: ["germany", "daad", "fully-funded", "europe"],
    isFeatured: true,
    isActive: true
  },
  {
    name: "Fulbright Scholarship Program",
    provider: "US Embassy / USEFP Pakistan",
    type: "international",
    country: "United States",
    description: "The Fulbright Program is the US flagship international exchange program. It offers Pakistani students full funding to pursue master's and PhD degrees in the USA.",
    fundingType: "full",
    amount: "Full funding (approx. USD 50,000+/year)",
    currency: "USD",
    fields: ["All Fields"],
    level: ["postgraduate", "phd"],
    eligibility: {
      minCGPA: 3.0,
      nationality: ["Pakistani"],
      gender: "any",
      otherRequirements: ["Strong leadership and community service record", "TOEFL/IELTS required", "Must return to Pakistan after degree"]
    },
    deadline: new Date("2025-05-15"),
    applicationUrl: "https://www.usefpakistan.org/fulbright-scholarships/",
    applicationProcess: [
      "Online application on USEFP website",
      "GRE test (for some programs)",
      "TOEFL/IELTS submission",
      "Essays and references",
      "Interview by USEFP committee",
      "IIE (New York) final processing"
    ],
    requiredDocuments: ["Degree transcripts", "CV/Resume", "TOEFL/IELTS score", "GRE score", "Three references", "Statement of purpose", "Study objectives"],
    benefits: ["Full tuition fee", "Monthly stipend", "Round-trip airfare", "Health insurance", "Book/computer allowance"],
    tags: ["usa", "fulbright", "fully-funded", "prestigious"],
    isFeatured: true,
    isActive: true
  },
  {
    name: "Australia Awards Scholarship",
    provider: "Australian Government (DFAT)",
    type: "international",
    country: "Australia",
    description: "Australia Awards provide opportunities for Pakistanis to study and research at Australian universities, developing skills to drive change in Pakistan.",
    fundingType: "full",
    amount: "Full funding",
    currency: "AUD",
    fields: ["Agriculture", "Education", "Health", "Infrastructure", "Governance", "Economics"],
    level: ["postgraduate"],
    eligibility: {
      minCGPA: 2.8,
      nationality: ["Pakistani"],
      gender: "any",
      otherRequirements: ["Pakistani citizen", "Not currently in Australia", "English language proficiency", "Work experience preferred"]
    },
    deadline: new Date("2025-04-30"),
    applicationUrl: "https://www.australiaawardspakistan.org/",
    applicationProcess: [
      "Apply on Australia Awards Pakistan website",
      "English language test",
      "Shortlisting based on criteria",
      "Interview",
      "Medical examination",
      "Visa processing"
    ],
    requiredDocuments: ["Academic transcripts", "IELTS score (6.0+)", "Work experience certificates", "Passport", "Statement of purpose"],
    benefits: ["Full tuition fee", "Return airfare", "Establishment allowance", "Monthly living stipend", "Overseas student health cover"],
    tags: ["australia", "government", "fully-funded", "development"],
    isFeatured: true,
    isActive: true
  },
  {
    name: "Turkish Government Scholarship (Türkiye Bursları)",
    provider: "Presidency of Turks Abroad and Related Communities (YTB)",
    type: "international",
    country: "Turkey",
    description: "Turkey offers fully funded scholarships to Pakistani students for undergraduate, postgraduate, and doctoral degrees at Turkish universities.",
    fundingType: "full",
    amount: "USD 300–700/month",
    currency: "USD",
    fields: ["All Fields"],
    level: ["undergraduate", "postgraduate", "phd"],
    eligibility: {
      minCGPA: 2.5,
      nationality: ["Pakistani"],
      gender: "any",
      age: { max: 30 },
      otherRequirements: ["Age under 21 for UG, under 30 for Masters, under 35 for PhD", "Must learn Turkish (1-year language course provided)"]
    },
    deadline: new Date("2026-02-20"),
    applicationUrl: "https://turkiyeburslari.gov.tr/",
    applicationProcess: [
      "Create account on Türkiye Bursları portal",
      "Fill online application form",
      "Upload documents",
      "Select programs and universities",
      "Await shortlisting",
      "Online or in-person interview",
      "Final acceptance and visa"
    ],
    requiredDocuments: ["Academic transcripts", "CGPA certificate", "Language certificate", "Passport", "Photo", "Essay in English or Turkish"],
    benefits: ["Full tuition fee", "Monthly stipend", "Free accommodation", "Health insurance", "Return airfare", "1-year Turkish language course"],
    tags: ["turkey", "fully-funded", "government", "language-course"],
    isFeatured: true,
    isActive: true
  },
  {
    name: "Chinese Government Scholarship (CSC)",
    provider: "China Scholarship Council (CSC)",
    type: "international",
    country: "China",
    description: "The Chinese Government Scholarship offers fully funded opportunities for Pakistani students to study at top Chinese universities.",
    fundingType: "full",
    amount: "CNY 2,500–3,500/month",
    currency: "CNY",
    fields: ["All Fields"],
    level: ["undergraduate", "postgraduate", "phd"],
    eligibility: {
      minCGPA: 2.5,
      nationality: ["Pakistani"],
      gender: "any",
      otherRequirements: ["Good health", "Non-Chinese citizen"]
    },
    deadline: new Date("2026-03-31"),
    applicationUrl: "https://www.campuschina.org/",
    applicationProcess: [
      "Apply online on CSC portal",
      "Choose universities (up to 3)",
      "Submit documents",
      "University screening",
      "CSC confirmation"
    ],
    requiredDocuments: ["Academic transcripts", "Language certificate", "Physical examination form", "Study plan", "Recommendation letters (2)", "Passport copy"],
    benefits: ["Full tuition", "Free accommodation", "Monthly stipend", "Medical insurance", "Return airfare"],
    tags: ["china", "csc", "fully-funded", "government"],
    isFeatured: true,
    isActive: true
  },
  {
    name: "KAIST International Scholarship (South Korea)",
    provider: "Korea Advanced Institute of Science & Technology",
    type: "international",
    country: "South Korea",
    description: "KAIST offers full scholarships to outstanding international students in science, engineering, and technology fields.",
    fundingType: "full",
    amount: "KRW 350,000–500,000/month",
    currency: "KRW",
    fields: ["Engineering", "Computer Science", "Science", "Business"],
    level: ["postgraduate", "phd"],
    eligibility: {
      minCGPA: 3.0,
      nationality: ["Pakistani"],
      gender: "any",
      otherRequirements: ["Strong academic record", "English proficiency (TOEFL 83+ or IELTS 6.5+)"]
    },
    deadline: new Date("2025-09-30"),
    applicationUrl: "https://admission.kaist.ac.kr/",
    applicationProcess: [
      "Online application",
      "Statement of purpose",
      "Research proposal for PhD",
      "References",
      "Interview (if shortlisted)"
    ],
    requiredDocuments: ["Transcripts", "TOEFL/IELTS", "CV", "Research proposal", "Recommendation letters"],
    benefits: ["Full tuition waiver", "Monthly stipend", "Research support"],
    tags: ["south-korea", "kaist", "engineering", "technology"],
    isActive: true
  },
  {
    name: "MEXT Scholarship (Japan)",
    provider: "Japanese Ministry of Education (MEXT)",
    type: "international",
    country: "Japan",
    description: "MEXT scholarships provide Pakistani students with the opportunity to study at Japanese universities. Covers undergraduate and postgraduate levels.",
    fundingType: "full",
    amount: "JPY 117,000–145,000/month",
    currency: "JPY",
    fields: ["Engineering", "Sciences", "Agriculture", "Social Sciences", "Education"],
    level: ["undergraduate", "postgraduate", "phd"],
    eligibility: {
      minCGPA: 3.0,
      nationality: ["Pakistani"],
      gender: "any",
      age: { max: 35 },
      otherRequirements: ["Apply through Japanese Embassy in Islamabad", "Language preparation provided"]
    },
    deadline: new Date("2025-06-01"),
    applicationUrl: "https://www.pk.emb-japan.go.jp/itpr_en/scholarship.html",
    applicationProcess: [
      "Apply at Japanese Embassy Islamabad",
      "Written examination at embassy",
      "Interview",
      "Japanese government final selection",
      "University placement in Japan"
    ],
    requiredDocuments: ["Academic documents", "Birth certificate", "Health certificate", "Study plan", "Passport"],
    benefits: ["Full tuition", "Monthly allowance", "Round-trip airfare", "Japanese language training"],
    tags: ["japan", "mext", "government", "fully-funded"],
    isActive: true
  },
  {
    name: "Erasmus Mundus Joint Masters",
    provider: "European Commission",
    type: "international",
    country: "European Union",
    description: "Erasmus Mundus scholarships provide Pakistani students the opportunity to study a joint master's degree at multiple European universities.",
    fundingType: "full",
    amount: "EUR 1,400/month",
    currency: "EUR",
    fields: ["All Fields"],
    level: ["postgraduate"],
    eligibility: {
      minCGPA: 3.0,
      nationality: ["Pakistani"],
      gender: "any",
      otherRequirements: ["Not resided in EU for 12+ months in last 5 years", "English proficiency required"]
    },
    deadline: new Date("2026-01-15"),
    applicationUrl: "https://www.eacea.ec.europa.eu/scholarships/erasmus-mundus-catalogue_en",
    applicationProcess: [
      "Browse Erasmus Mundus catalogue",
      "Apply directly to chosen program consortium",
      "Provide academic documents",
      "Write motivation letter",
      "Await selection decision"
    ],
    requiredDocuments: ["Bachelor degree", "Academic transcripts", "CV/Europass", "Motivation letter", "References", "English proficiency certificate"],
    benefits: ["Tuition fee waiver", "Monthly living allowance EUR 1,400", "Travel and installation allowance", "Health insurance"],
    tags: ["europe", "eu", "erasmus", "master", "multiple-countries"],
    isFeatured: true,
    isActive: true
  },
  {
    name: "Swiss Government Excellence Scholarships",
    provider: "Swiss Confederation",
    type: "international",
    country: "Switzerland",
    description: "Switzerland offers research and postdoctoral scholarships for foreign scholars and artists wishing to study in Switzerland.",
    fundingType: "full",
    amount: "CHF 1,920–3,500/month",
    currency: "CHF",
    fields: ["Science", "Engineering", "Arts", "Social Sciences", "Medicine"],
    level: ["postgraduate", "phd"],
    eligibility: {
      minCGPA: 3.5,
      nationality: ["Pakistani"],
      gender: "any",
      otherRequirements: ["Must obtain admission from Swiss university/supervisor first", "Excellent research plan"]
    },
    deadline: new Date("2025-12-15"),
    applicationUrl: "https://www.sbfi.admin.ch/sbfi/en/home/education/scholarships-and-grants/swiss-government-excellence-scholarships.html",
    applicationProcess: [
      "Contact Swiss university/supervisor",
      "Get acceptance letter",
      "Apply via Pakistani national application office",
      "Evaluation by Swiss scholarship committee"
    ],
    requiredDocuments: ["Research proposal", "CV", "Supervisor acceptance", "Academic transcripts", "Publications list"],
    benefits: ["Monthly stipend", "Health insurance", "Tuition waiver at most universities", "Return flight"],
    tags: ["switzerland", "research", "phd", "postdoc"],
    isActive: true
  },
  {
    name: "Canada – Vanier Graduate Scholarships (via university)",
    provider: "Government of Canada / NSERC/CIHR/SSHRC",
    type: "international",
    country: "Canada",
    description: "Vanier Scholarships attract top doctoral students from around the world to study in Canada. Applications go through Canadian universities.",
    fundingType: "full",
    amount: "CAD 50,000/year (3 years)",
    currency: "CAD",
    fields: ["Health Sciences", "Natural Sciences", "Engineering", "Social Sciences", "Humanities"],
    level: ["phd"],
    eligibility: {
      minCGPA: 3.5,
      nationality: ["All Nationalities"],
      gender: "any",
      otherRequirements: ["First year of doctoral program", "Nominated by Canadian university", "Exceptional leadership"]
    },
    deadline: new Date("2025-11-01"),
    applicationUrl: "https://vanier.gc.ca/en/home-accueil.html",
    applicationProcess: [
      "Apply to and enroll in Canadian university PhD program",
      "Secure nomination from your university",
      "Complete nomination package",
      "University submits to CIHR/NSERC/SSHRC"
    ],
    requiredDocuments: ["Research proposal", "Academic transcripts", "Leadership record", "3 reference letters"],
    benefits: ["CAD 50,000/year for 3 years", "Prestige and networking", "Research support"],
    tags: ["canada", "phd", "research", "leadership"],
    isActive: true
  },
  {
    name: "NUS Research Scholarship (Singapore)",
    provider: "National University of Singapore",
    type: "international",
    country: "Singapore",
    description: "NUS offers research scholarships for PhD studies to outstanding international students.",
    fundingType: "full",
    amount: "SGD 2,000–2,500/month",
    currency: "SGD",
    fields: ["Engineering", "Science", "Computing", "Business", "Social Sciences"],
    level: ["phd"],
    eligibility: {
      minCGPA: 3.5,
      nationality: ["Pakistani"],
      gender: "any",
      otherRequirements: ["Strong research background", "English proficiency"]
    },
    deadline: new Date("2025-12-31"),
    applicationUrl: "https://nugs.nus.edu.sg/scholarships.html",
    applicationProcess: [
      "Apply online to NUS",
      "Submit research proposal",
      "Academic documents",
      "Interview with supervisor"
    ],
    requiredDocuments: ["Degree certificates", "Transcripts", "Research publications", "TOEFL/IELTS", "Research proposal"],
    benefits: ["Full tuition fee", "Monthly stipend", "Conference funding"],
    tags: ["singapore", "nus", "phd", "research", "asia"],
    isActive: true
  },
  {
    name: "Malaysia International Scholarship (MIS)",
    provider: "Malaysian Government",
    type: "international",
    country: "Malaysia",
    description: "Malaysia International Scholarship provides opportunities for talented Pakistani graduates to pursue postgraduate studies in Malaysia.",
    fundingType: "full",
    amount: "MYR 3,100/month",
    currency: "MYR",
    fields: ["Science", "Technology", "Engineering", "Biotechnology", "Education", "Health"],
    level: ["postgraduate", "phd"],
    eligibility: {
      minCGPA: 3.0,
      nationality: ["Pakistani"],
      gender: "any",
      age: { max: 40 },
      otherRequirements: ["Good English proficiency", "Relevant work experience preferred"]
    },
    deadline: new Date("2025-10-01"),
    applicationUrl: "https://biasiswa.mohe.gov.my/MIS/",
    applicationProcess: [
      "Apply online on MIS portal",
      "Get admission from Malaysian public university",
      "Medical examination",
      "Final approval and visa"
    ],
    requiredDocuments: ["Degree certificate", "Transcripts", "Research proposal", "Passport copy", "Health certificate"],
    benefits: ["Monthly allowance", "Tuition fee", "Book allowance", "Travel grant"],
    tags: ["malaysia", "government", "postgraduate", "asia"],
    isActive: true
  },
  {
    name: "HEC Overseas Scholarship (Phase III)",
    provider: "Higher Education Commission (HEC)",
    type: "international",
    country: "Multiple Countries",
    description: "HEC sends Pakistani scholars to top universities in Europe, USA, Canada, and Asia for PhD and postdoctoral research.",
    fundingType: "full",
    amount: "Varies by country",
    currency: "USD",
    fields: ["Engineering", "Computer Science", "Biosciences", "Physics", "Chemistry", "Business"],
    level: ["phd"],
    eligibility: {
      minCGPA: 3.0,
      nationality: ["Pakistani"],
      gender: "any",
      otherRequirements: ["Must be faculty member of Pakistani university OR promising young researcher", "Must return to Pakistan after PhD"]
    },
    deadline: new Date("2025-08-31"),
    applicationUrl: "https://www.hec.gov.pk/english/scholarshipsgrants/HROSS/Pages/default.aspx",
    applicationProcess: [
      "Apply on HEC portal",
      "University nomination (if faculty)",
      "Research proposal submission",
      "HEC committee evaluation",
      "Final selection and placement"
    ],
    requiredDocuments: ["Academic transcripts", "Research proposal", "No-objection certificate from employer", "IELTS/TOEFL", "Supervisor interest letter from foreign university"],
    benefits: ["Full tuition", "Monthly living allowance", "Return airfare", "Research grant", "Medical insurance"],
    tags: ["hec", "phd", "overseas", "faculty", "fully-funded"],
    isFeatured: true,
    isActive: true
  },
  {
    name: "Italy Government Scholarship (MAECI)",
    provider: "Italian Ministry of Foreign Affairs",
    type: "international",
    country: "Italy",
    description: "Italy offers scholarships to Pakistani students for university courses, research, and Italian language courses.",
    fundingType: "stipend",
    amount: "EUR 900/month",
    currency: "EUR",
    fields: ["Arts", "Architecture", "Design", "Music", "Sciences", "Technology"],
    level: ["postgraduate", "phd"],
    eligibility: {
      minCGPA: 2.8,
      nationality: ["Pakistani"],
      gender: "any",
      age: { max: 35 },
      otherRequirements: ["Apply through Italian embassy in Islamabad"]
    },
    deadline: new Date("2026-03-15"),
    applicationUrl: "https://www.esteri.it/en/opportunities/scholarships/",
    applicationProcess: [
      "Apply at Italian Embassy Islamabad",
      "University application",
      "Language preparation",
      "Scholarship evaluation"
    ],
    requiredDocuments: ["Academic certificates", "CV", "Research plan", "Passport", "Photos"],
    benefits: ["Monthly stipend", "Enrollment fee waiver", "Accommodation help"],
    tags: ["italy", "europe", "arts", "research"],
    isActive: true
  }
];

async function seedDatabase() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/scholarship_finder');
    console.log('Connected to MongoDB');

    await Scholarship.deleteMany({});
    console.log('Cleared existing scholarships');

    const created = await Scholarship.insertMany(scholarships);
    console.log(`✅ Seeded ${created.length} scholarships successfully!`);

    console.log('\n📊 Summary:');
    console.log(`  Domestic: ${scholarships.filter(s => s.type === 'domestic').length}`);
    console.log(`  International: ${scholarships.filter(s => s.type === 'international').length}`);
    console.log(`  Featured: ${scholarships.filter(s => s.isFeatured).length}`);

    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
}

seedDatabase();

// Run this separately to create an admin user:
// node -e "
//   require('dotenv').config();
//   const mongoose = require('mongoose');
//   const User = require('./models/User');
//   mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/scholarship_finder').then(async () => {
//     await User.findOneAndUpdate({ email: 'your@email.com' }, { role: 'admin' });
//     console.log('Admin role set!'); process.exit(0);
//   });
// "
