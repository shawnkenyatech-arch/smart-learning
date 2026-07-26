import { Course } from "../types";

export interface KenyanCourse extends Course {
  gradeId: string;   // e.g. "grade-10", "form-3", "form-4"
  subjectId: string; // e.g. "mathematics", "kiswahili", "physics", "english", "chemistry", "agriculture", etc.
}

// Grade and subject options for the Kenyan curriculum selector
// These should be fetched from the Django backend in production
export const GRADE_OPTIONS = [
  { id: "grade-10", label: "Grade 10 (Senior School)" },
  { id: "form-3", label: "Form 3 (Secondary School)" },
  { id: "form-4", label: "Form 4 (Candidate Class)" },
  { id: "grade-7", label: "Grade 7 (Junior School)" },
  { id: "grade-8", label: "Grade 8 (Junior School)" },
  { id: "grade-9", label: "Grade 9 (Junior School)" },
  { id: "form-1", label: "Form 1 (Secondary School)" },
  { id: "form-2", label: "Form 2 (Secondary School)" },
];

export const SUBJECT_OPTIONS = [
  { id: "mathematics", label: "Mathematics", icon: "Calculator" },
  { id: "kiswahili", label: "Kiswahili (Lugha na Fasihi)", icon: "Languages" },
  { id: "physics", label: "Physics", icon: "Zap" },
  { id: "english", label: "English Language & Lit.", icon: "BookOpen" },
  { id: "chemistry", label: "Chemistry", icon: "FlaskConical" },
  { id: "agriculture", label: "Agriculture", icon: "Sprout" },
  { id: "biology", label: "Biology", icon: "Dna" },
  { id: "history", label: "History & Government", icon: "Library" },
  { id: "geography", label: "Geography", icon: "Globe" },
  { id: "cre", label: "Christian Religious Ed. (CRE)", icon: "Heart" },
  { id: "ire", label: "Islamic Religious Ed. (IRE)", icon: "Moon" },
  { id: "computer_studies", label: "Computer Studies", icon: "Laptop" },
  { id: "business_studies", label: "Business Studies", icon: "TrendingUp" },
  { id: "home_science", label: "Home Science", icon: "ChefHat" },
  { id: "music", label: "Music", icon: "Music" },
  { id: "art_design", label: "Art & Design", icon: "Palette" },
];

// Demo Kenyan syllabus courses for development
// TODO: In production, fetch these courses from the Django backend API
// using the coursesAPI.list() with curriculum and grade filters
export const KENYAN_SYLLABUS_COURSES: KenyanCourse[] = [
  // MATHEMATICS
  {
    id: "math-g10",
    gradeId: "grade-10",
    subjectId: "mathematics",
    title: "Mathematics: Linear Inequalities & Matrices",
    category: "Mathematics",
    difficulty: "Intermediate",
    instructor: "Mrs. Amina Omondi",
    thumbnail: "from-blue-600 to-indigo-900",
    description: "Kenyan CBC Senior School Grade 10 Mathematics syllabus covering linear inequalities on the Cartesian plane, simultaneous inequalities region shading, and introduction to matrix transformations.",
    totalDuration: "6 mins",
    lessons: [
      {
        id: "math-g10-l1",
        title: "1. Cartesian Inequalities and Region Shading",
        description: "Analyze how to graph inequalities, construct boundary lines (dashed vs solid), and identify the region satisfying multiple linear inequalities.",
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
        duration: 15,
        timestampQuizzes: [
          {
            id: "math-g10-l1-q1",
            timestamp: 5,
            question: "When plotting an inequality like y > 2x + 1, should the boundary line be solid or dashed?",
            options: [
              "Solid line because the boundary values are included",
              "Dashed line because the boundary values are strictly excluded",
              "Dashed line only when x is a negative integer",
              "No boundary line is drawn in standard CBC curriculum"
            ],
            correctIndex: 1,
            explanation: "Since the inequality is strictly greater than (>) and not greater-than-or-equal-to (>=), the boundary is excluded and represented by a dashed line."
          }
        ]
      },
      {
        id: "math-g10-l2",
        title: "2. Introduction to Matrices & Row Operations",
        description: "Explore the definition of a matrix, elements of order m x n, and how to execute basic row additions and identity transformations.",
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
        duration: 15,
        timestampQuizzes: [
          {
            id: "math-g10-l2-q1",
            timestamp: 6,
            question: "What is the order of a matrix with 3 rows and 2 columns?",
            options: [
              "Order 2 x 3",
              "Order 3 x 2",
              "Order 5 (the sum of rows and columns)",
              "Order 6 (the matrix determinant)"
            ],
            correctIndex: 1,
            explanation: "A matrix with m rows and n columns has order m x n, so 3 rows and 2 columns is a 3 x 2 matrix."
          }
        ]
      }
    ]
  },
  {
    id: "math-f3",
    gradeId: "form-3",
    subjectId: "mathematics",
    title: "Mathematics: Quadratic Expressions & Equations II",
    category: "Mathematics",
    difficulty: "Intermediate",
    instructor: "Mr. Joseph Kamau",
    thumbnail: "from-indigo-600 to-cyan-900",
    description: "KCSE 8-4-4 Form 3 Mathematics. Covers solving quadratic equations by completing the square method, deriving the quadratic formula, and graphing quadratic parabolas.",
    totalDuration: "6 mins",
    lessons: [
      {
        id: "math-f3-l1",
        title: "1. Completing the Square Method",
        description: "Learn the systemic step of manipulating ax^2 + bx + c = 0 by adding (b/2a)^2 to both sides of the equation to construct perfect square binomials.",
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
        duration: 15,
        timestampQuizzes: [
          {
            id: "math-f3-l1-q1",
            timestamp: 5,
            question: "To make x^2 + 8x a perfect square, what constant value must you add?",
            options: [
              "4 (which is half of 8)",
              "16 (which is the square of half of 8)",
              "64 (the square of 8)",
              "8 (the coefficient itself)"
            ],
            correctIndex: 1,
            explanation: "To complete the square for x^2 + bx, we add (b/2)^2. Here b=8, so (8/2)^2 = 4^2 = 16."
          }
        ]
      }
    ]
  },
  {
    id: "math-f4",
    gradeId: "form-4",
    subjectId: "mathematics",
    title: "Mathematics: Calculus Integration & Area Approximation",
    category: "Mathematics",
    difficulty: "Advanced",
    instructor: "Prof. Peter Wanyama",
    thumbnail: "from-blue-800 to-slate-900",
    description: "KCSE Form 4 Candidate Mathematics. Introduction to integration as anti-differentiation, calculating exact areas under curves, and mid-ordinate/trapezoidal rule approximations.",
    totalDuration: "8 mins",
    lessons: [
      {
        id: "math-f4-l1",
        title: "1. Integration as the Reverse of Differentiation",
        description: "Analyze the power rule of integration, constant of integration 'C', and evaluating definite integrals between specific intervals.",
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
        duration: 15,
        timestampQuizzes: [
          {
            id: "math-f4-l1-q1",
            timestamp: 6,
            question: "What is the indefinite integral of f(x) = 3x^2 with respect to x?",
            options: [
              "6x + C",
              "x^3 + C",
              "3x^3 + C",
              "x^2 + C"
            ],
            correctIndex: 1,
            explanation: "Using the power rule, integrate x^n as x^(n+1)/(n+1). For 3x^2: 3 * (x^3 / 3) + C = x^3 + C."
          }
        ]
      }
    ]
  },

  // KISWAHILI
  {
    id: "kisw-g10",
    gradeId: "grade-10",
    subjectId: "kiswahili",
    title: "Kiswahili: Uandishi wa Insha na Isimujamii",
    category: "Kiswahili",
    difficulty: "Intermediate",
    instructor: "Mwalimu Grace Mutua",
    thumbnail: "from-amber-600 to-orange-900",
    description: "Mtaala mpya wa CBC Grade 10 Kiswahili. Uchambuzi wa mbinu za uandishi wa insha za kitaalamu (barua rasmi, risala), na dhana ya isimujamii katika mazingira ya Kenya.",
    totalDuration: "6 mins",
    lessons: [
      {
        id: "kisw-g10-l1",
        title: "1. Uandishi wa Barua Rasmi",
        description: "Jifunze muundo sahihi wa barua rasmi ikijumuisha anwani mbili, mtajo, kichwa cha barua na saini.",
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4",
        duration: 15,
        timestampQuizzes: [
          {
            id: "kisw-g10-l1-q1",
            timestamp: 5,
            question: "Katika barua rasmi, anwani ya mwandishi huwekwa wapi kulingana na muundo wa kisasa?",
            options: [
              "Chini kushoto mwa barua",
              "Juu upande wa kulia au katikati kulingana na muundo",
              "Katika aya ya kwanza ya mwili",
              "Mwishoni baada ya saini"
            ],
            correctIndex: 1,
            explanation: "Anwani ya mwandishi huwekwa juu upande wa kulia (muundo wa kando) au juu kushoto kutegemea mfumo rasmi uliochaguliwa."
          }
        ]
      }
    ]
  },
  {
    id: "kisw-f3",
    gradeId: "form-3",
    subjectId: "kiswahili",
    title: "Kiswahili: Fasihi Simulizi na Ushairi wa Kiswahili",
    category: "Kiswahili",
    difficulty: "Intermediate",
    instructor: "Mwalimu Patrick Wafula",
    thumbnail: "from-red-600 to-rose-950",
    description: "Fasihi Simulizi na Ushairi katika mtihani wa KCSE Form 3. Tanzu za fasihi simulizi kama vile Hurafa, Mighani, Soga, na muundo wa ushairi wa arudhi.",
    totalDuration: "8 mins",
    lessons: [
      {
        id: "kisw-f3-l1",
        title: "1. Tanzu na Vigezo vya Fasihi Simulizi",
        description: "Uchambuzi wa kina wa tanzu za hadithi (Manoano, Hurafa na ngano za mazimwi) na umuhimu wake katika kuhifadhi maadili ya jamii ya Kenya.",
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4",
        duration: 15,
        timestampQuizzes: [
          {
            id: "kisw-f3-l1-q1",
            timestamp: 6,
            question: "Hurafa ni aina gani ya hadithi simulizi?",
            options: [
              "Hadithi inayohusisha wahusika ambao ni majitu au mazimwi",
              "Hadithi inayohusisha wahusika wanyama wanaosema na tabia kama wanadamu",
              "Hadithi za kihistoria kuhusu mashujaa wa kale wa kabila fulani",
              "Hadithi fupi za kuchekesha zenye mafunzo madogo ya kijamii"
            ],
            correctIndex: 1,
            explanation: "Hurafa (fables) ni hadithi simulizi ambazo wahusika wake wakuu ni wanyama wanaopewa sifa za kibinadamu ili kutoa maadili."
          }
        ]
      }
    ]
  },
  {
    id: "kisw-f4",
    gradeId: "form-4",
    subjectId: "kiswahili",
    title: "Kiswahili: Sarufi, Matumizi ya Lugha na Ngeli",
    category: "Kiswahili",
    difficulty: "Advanced",
    instructor: "Mwalimu Agnes Ndolo",
    thumbnail: "from-rose-600 to-red-950",
    description: "Maandalizi kamili ya KCSE Karatasi ya Pili (Sarufi). Uchambuzi wa ngeli zote za Kiswahili (A-WA, LI-YA, KI-VI, U-I, U-YA) na upatanisho wa kisarufi katika sentensi changamano.",
    totalDuration: "10 mins",
    lessons: [
      {
        id: "kisw-f4-l1",
        title: "1. Ngeli za Nomino na Upatanisho wa Kisarufi",
        description: "Elewa jinsi ya kubadilisha sentensi katika ngeli mbalimbali na jinsi viambishi vya upatanisho vinavyoathiri viarifu na vivumishi.",
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
        duration: 15,
        timestampQuizzes: [
          {
            id: "kisw-f4-l1-q1",
            timestamp: 5,
            question: "Nomino 'Unyasi' na 'Ufunguo' ziko katika ngeli gani katika umoja na wingi?",
            options: [
              "Ngeli ya A-WA / I-ZI",
              "Ngeli ya U-ZI (umoja U, wingi ZI - kama Nyasi, Funguo)",
              "Ngeli ya KI-VI / LI-YA",
              "Ngeli ya YA-YA / I-I"
            ],
            correctIndex: 1,
            explanation: "Unyasi katika wingi ni Nyasi, na Ufunguo ni Funguo. Hizi zinaingia katika ngeli ya U-ZI (Unyasi ume kauka -> Nyasi zimekauka)."
          }
        ]
      }
    ]
  },

  // PHYSICS
  {
    id: "phys-g10",
    gradeId: "grade-10",
    subjectId: "physics",
    title: "Physics: Introduction to Electrostatics & Electric Fields",
    category: "Physics",
    difficulty: "Beginner",
    instructor: "Dr. Nicholas Rotich",
    thumbnail: "from-teal-600 to-emerald-950",
    description: "CBC Grade 10 Senior School Physics. Covers static electric charges, charging by friction, induction, contact, gold-leaf electroscope mechanics, and Coulomb's law.",
    totalDuration: "6 mins",
    lessons: [
      {
        id: "phys-g10-l1",
        title: "1. Gold-Leaf Electroscope Operating Mechanics",
        description: "Examine how electroscopes detect static charges, measure charge quantity, and distinguish positive vs negative charge types.",
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
        duration: 15,
        timestampQuizzes: [
          {
            id: "phys-g10-l1-q1",
            timestamp: 5,
            question: "What happens to the gold leaf of a positively charged electroscope when a positively charged rod is brought near the cap?",
            options: [
              "The gold leaf collapses completely due to neutralization",
              "The divergence of the gold leaf increases due to repelled positive charges",
              "The gold leaf turns into a magnetic pole instantly",
              "No observable divergence change occurs"
            ],
            correctIndex: 1,
            explanation: "Bringing a positive rod near the cap repels positive charges down to the leaf and plate, increasing divergence."
          }
        ]
      }
    ]
  },
  {
    id: "phys-f3",
    gradeId: "form-3",
    subjectId: "physics",
    title: "Physics: Linear Motion & Newton's Laws",
    category: "Physics",
    difficulty: "Intermediate",
    instructor: "Mr. David Njoroge",
    thumbnail: "from-amber-700 to-indigo-950",
    description: "KCSE 8-4-4 Form 3 Physics syllabus. Analytical study of linear motion equations, velocity-time graphs, ticker-timer analysis, and Newton's three laws of motion.",
    totalDuration: "6 mins",
    lessons: [
      {
        id: "phys-f3-l1",
        title: "1. Equations of Uniformly Accelerated Motion",
        description: "Solve problems using v = u + at, s = ut + 0.5at^2, and v^2 = u^2 + 2as. Grasp derivations from velocity-time slopes.",
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
        duration: 15,
        timestampQuizzes: [
          {
            id: "phys-f3-l1-q1",
            timestamp: 5,
            question: "A car starts from rest (u=0) and accelerates uniformly at 2 m/s^2. What is its velocity after 5 seconds?",
            options: [
              "2.5 m/s",
              "10 m/s",
              "25 m/s",
              "5 m/s"
            ],
            correctIndex: 1,
            explanation: "Using v = u + at, where u = 0, a = 2 m/s^2, and t = 5s: v = 0 + (2 * 5) = 10 m/s."
          }
        ]
      }
    ]
  },
  {
    id: "phys-f4",
    gradeId: "form-4",
    subjectId: "physics",
    title: "Physics: Photoelectric Effect & Modern Physics",
    category: "Physics",
    difficulty: "Advanced",
    instructor: "Dr. Evans Kiprop",
    thumbnail: "from-sky-900 to-slate-900",
    description: "KCSE Form 4 physics. Intensive exploration of modern physics: Einstein's photoelectric equation, threshold frequency, work function, and X-ray tube configurations.",
    totalDuration: "8 mins",
    lessons: [
      {
        id: "phys-f4-l1",
        title: "1. Photoelectric Emission and Work Function",
        description: "Study how high frequency light liberates electrons from metal surfaces. Learn why wave theory fails and particle theory succeeds.",
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
        duration: 15,
        timestampQuizzes: [
          {
            id: "phys-f4-l1-q1",
            timestamp: 6,
            question: "What does the 'Work Function' (Φ) of a metal represent in modern physics?",
            options: [
              "The kinetic energy of the fastest ejected photoelectrons",
              "The minimum energy required to liberate an electron from a metal surface",
              "The thermal conductivity coefficient of alkali metals",
              "The potential difference applied across a cathode-ray oscilloscope"
            ],
            correctIndex: 1,
            explanation: "The work function is the minimum quantum energy required to overcome electrostatic attraction and free an electron from the metal lattice."
          }
        ]
      }
    ]
  },

  // ENGLISH
  {
    id: "engl-f3",
    gradeId: "form-3",
    subjectId: "english",
    title: "English: Setbook Study - 'The Samaritan'",
    category: "English",
    difficulty: "Intermediate",
    instructor: "Ms. Brenda Wambua",
    thumbnail: "from-violet-700 to-pink-950",
    description: "Deep literary exploration of 'The Samaritan' by John Lara. Analysis of main characters (Teacher Alvita, Nicole), key themes of corruption, technological oversight, and stylistic devices.",
    totalDuration: "6 mins",
    lessons: [
      {
        id: "engl-f3-l1",
        title: "1. Nicole's Role as a Catalyst for Integrity",
        description: "Examine Nicole's steadfast dedication to truth and how the development of the 'Samaritan' mobile application exposes local municipal misconduct.",
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4",
        duration: 15,
        timestampQuizzes: [
          {
            id: "engl-f3-l1-q1",
            timestamp: 5,
            question: "In John Lara's 'The Samaritan', what is the mobile app designed to do?",
            options: [
              "Deliver humanitarian medical aid to remote Kenyan villages",
              "Serve as a whistleblowing tool for citizens to report corruption and request accountability",
              "Advertise local commercial agricultural products online",
              "Allow high school students to practice KCSE tests"
            ],
            correctIndex: 1,
            explanation: "The Samaritan App is designed by high school students to provide a public square platform where citizens can report administrative misconduct and municipal malpractices."
          }
        ]
      }
    ]
  },

  // CHEMISTRY
  {
    id: "chem-f3",
    gradeId: "form-3",
    subjectId: "chemistry",
    title: "Chemistry: Gas Laws & Mole Concept",
    category: "Chemistry",
    difficulty: "Intermediate",
    instructor: "Dr. Caleb Omwamba",
    thumbnail: "from-purple-600 to-pink-900",
    description: "KCSE Form 3 Chemistry syllabus. Focuses on Boyle's, Charles', Gay-Lussac's, and the Combined Gas Law, paired with Avogadro's hypothesis and the definition of a Mole.",
    totalDuration: "6 mins",
    lessons: [
      {
        id: "chem-f3-l1",
        title: "1. Boyle's & Charles' Gas Law Calculations",
        description: "Derive and calculate variations using P1V1 = P2V2 (Boyle's) and V1/T1 = V2/T2 (Charles' - where temperature must be in Kelvin).",
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
        duration: 15,
        timestampQuizzes: [
          {
            id: "chem-f3-l1-q1",
            timestamp: 5,
            question: "Why must temperatures always be converted to the Kelvin scale when applying Charles's law?",
            options: [
              "Because Celsius scale has too many decimal divisions",
              "Because absolute zero (0 Kelvin) represents zero kinetic energy, making volume proportional to absolute temperature",
              "Because the Kelvin scale is lighter to compute mentally",
              "Because KCSE regulations forbid the use of Celsius markers"
            ],
            correctIndex: 1,
            explanation: "Gas volumes vary linearly with absolute thermodynamic temperature. Only the Kelvin scale starts from absolute zero, ensuring true direct proportionality."
          }
        ]
      }
    ]
  },

  // AGRICULTURE
  {
    id: "agri-f3",
    gradeId: "form-3",
    subjectId: "agriculture",
    title: "Agriculture: Livestock Diseases & Management",
    category: "Agriculture",
    difficulty: "Intermediate",
    instructor: "Mr. Silas Rono",
    thumbnail: "from-emerald-700 to-lime-950",
    description: "KCSE Form 3 Agriculture syllabus. Covers tick-borne diseases (East Coast Fever, Anaplasmosis) and bacterial scourges like Anthrax and Blackquarter, plus vector control schedules.",
    totalDuration: "6 mins",
    lessons: [
      {
        id: "agri-f3-l1",
        title: "1. East Coast Fever (ECF) Vectors and Symptoms",
        description: "Deconstruct the lifecycle of the Brown Ear Tick (Rhipicephalus appendiculatus), the protozoan pathogen (Theileria parva), and clinical signs like swollen lymph nodes.",
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4",
        duration: 15,
        timestampQuizzes: [
          {
            id: "agri-f3-l1-q1",
            timestamp: 6,
            question: "Which tick is the primary vector for transmitting East Coast Fever (ECF) in East African cattle?",
            options: [
              "The Blue Tick (Boophilus decoloratus)",
              "The Brown Ear Tick (Rhipicephalus appendiculatus)",
              "The Red-legged Tick (Rhipicephalus evertsi)",
              "The Bont-legged Tick (Hyalomma albiparmatum)"
            ],
            correctIndex: 1,
            explanation: "The Brown Ear Tick (Rhipicephalus appendiculatus) is the primary biological vector of Theileria parva, the parasite causing East Coast Fever."
          }
        ]
      }
    ]
  },
];

// Dynamically generate fallback content for combinations of Subject and Grade that don't have static items above.
// This ensures that clicking any Grade and any Subject yields highly realistic, tailored lessons with active interactive quizzes!
export function getKenyanCourseFor(gradeId: string, subjectId: string): Course {
  // Find static match
  const match = KENYAN_SYLLABUS_COURSES.find(
    (c) => c.gradeId === gradeId && c.subjectId === subjectId
  );
  if (match) return match;

  // Otherwise, construct a beautiful, dynamic, custom course on the fly representing this grade and subject!
  const gradeLabel = GRADE_OPTIONS.find((g) => g.id === gradeId)?.label || "Secondary";
  const subjectLabel = SUBJECT_OPTIONS.find((s) => s.id === subjectId)?.label || "General Subject";

  const dynamicTitle = `${subjectLabel}: Comprehensive Masterclass (${gradeLabel})`;
  const instructorMap: { [key: string]: string } = {
    mathematics: "Prof. Peter Wanyama",
    kiswahili: "Mwalimu Grace Mutua",
    physics: "Dr. Nicholas Rotich",
    english: "Ms. Brenda Wambua",
    chemistry: "Dr. Caleb Omwamba",
    agriculture: "Mr. Silas Rono",
    biology: "Dr. Mercy Kiprop",
    history: "Hon. Arthur Mwangi",
    geography: "Mwalimu Catherine Atieno",
    cre: "Pastor Josephat Ndegwa",
    ire: "Sheikh Ali Abubakar",
    computer_studies: "Instructor Kevin Odhiambo",
    business_studies: "Mrs. Susan Gathecha",
    home_science: "Mwalimu Jane Njeri",
    music: "Mwalimu David Masinde",
    art_design: "Artist Eliud Kipchoge",
  };
  const instructor = instructorMap[subjectId] || "Senior Faculty Instructor";

  const thumbnailMap: { [key: string]: string } = {
    mathematics: "from-blue-600 to-indigo-950",
    kiswahili: "from-amber-600 to-red-950",
    physics: "from-sky-700 to-indigo-900",
    english: "from-violet-800 to-fuchsia-950",
    chemistry: "from-purple-800 to-rose-950",
    agriculture: "from-emerald-700 to-lime-950",
    biology: "from-teal-800 to-emerald-950",
    history: "from-stone-700 to-amber-950",
    geography: "from-blue-800 to-cyan-950",
    cre: "from-rose-800 to-red-950",
    ire: "from-emerald-800 to-emerald-950",
    computer_studies: "from-indigo-800 to-slate-950",
    business_studies: "from-cyan-800 to-blue-950",
    home_science: "from-pink-800 to-rose-950",
    music: "from-purple-800 to-indigo-950",
    art_design: "from-orange-700 to-amber-950",
  };
  const thumbnail = thumbnailMap[subjectId] || "from-slate-700 to-slate-900";

  // Dynamic syllabus details based on subject
  let syllabusDesc = `Expert study module for Kenyan learners of ${subjectLabel} matching the national curriculum guidelines for ${gradeLabel}.`;
  let lesson1Title = `1. Core Concepts in ${subjectLabel}`;
  let lesson1Desc = `Understand the primary principles, terminologies, and exam scoring patterns of ${subjectLabel} in national tests.`;
  let q1Question = `Which of the following is a fundamental element in the study of ${subjectLabel}?`;
  let q1Options = [
    `Unrelated temporary variables`,
    `The core syllabus-approved curriculum definitions`,
    `Simulated outdated methodologies`,
    `Disorganized unverified sources`
  ];
  let q1Explanation = `Standardized national curriculum emphasizes adhering strictly to the primary, approved core concepts.`;

  if (subjectId === "biology") {
    syllabusDesc = `Syllabus covering essential components of Biology for ${gradeLabel}, including cellular processes, nutrition, respiration, and genetics in relation to Kenyan ecological zones.`;
    lesson1Title = `1. Foundations of Cellular Specialization`;
    lesson1Desc = `Analyze how eukaryotic and prokaryotic cells specialize to form complex biological tissues in living organisms.`;
    q1Question = `What is the primary function of the mitochondrion in an animal cell?`;
    q1Options = [
      "To produce starch granules for food storage",
      "To generate ATP energy through aerobic respiration",
      "To synthesize protein chains inside the ribosome",
      "To transport water against gravity through cohesive forces"
    ];
    q1Explanation = "Mitochondria are the powerhouses of cells, responsible for generating ATP through cellular respiration.";
  } else if (subjectId === "history") {
    syllabusDesc = `Chronological examination of History & Government of Kenya, covering constitutional developments, civic duties, and international alliances.`;
    lesson1Title = `1. Constitutional Amendments and Governance`;
    lesson1Desc = `Deconstruct the evolution of Kenya's constitution from the independence draft to the current 2010 constitutional framework.`;
    q1Question = `In Kenya, which body is constitutionally mandated to enact laws at the national level?`;
    q1Options = [
      "The Judicial Service Commission",
      "The Parliament (National Assembly and Senate)",
      "The Council of County Governors",
      "The National Police Service Board"
    ];
    q1Explanation = "The Parliament of Kenya, comprising the National Assembly and the Senate, is the legislative branch responsible for lawmaking.";
  } else if (subjectId === "geography") {
    syllabusDesc = `Comprehensive exploration of Physical and Human Geography matching KCSE expectations. Focus on map-reading skills, agricultural economics, and volcanic landforms.`;
    lesson1Title = `1. Volcanicity and Crustal Features`;
    lesson1Desc = `Examine intrusive and extrusive volcanic features such as sills, dykes, calderas, and lava plateaus found in East Africa.`;
    q1Question = `Which of the following is a classic example of an extrusive volcanic feature in Kenya?`;
    q1Options = [
      "A subterranean dolerite sill",
      "The Menengai Caldera near Nakuru",
      "A vertical granite dyke exposed by weathering",
      "An underground batholith formation"
    ];
    q1Explanation = "Menengai Caldera is a prominent example of an extrusive volcanic landform formed by the collapse of a volcano's summit.";
  } else if (subjectId === "computer_studies") {
    syllabusDesc = `Practical and theoretical curriculum for Computer Studies covering DBMS systems, basic programming logic, networks, and ICT ethics.`;
    lesson1Title = `1. Database Relational Tables and Keys`;
    lesson1Desc = `Understand database design: primary keys, foreign keys, table relationships, and standard entity validation rules.`;
    q1Question = `What is the primary purpose of a 'Primary Key' in a database table?`;
    q1Options = [
      "To encrypt passwords stored in database rows",
      "To uniquely identify each record in a table and prevent duplicate data",
      "To link a table to an external internet website",
      "To compute calculations in custom SQL views"
    ];
    q1Explanation = "A primary key enforces entity integrity by uniquely identifying each row in the database table.";
  } else if (subjectId === "business_studies") {
    syllabusDesc = `KCSE Business Studies: covers topics like Inflation, demand and supply curves, ledger postings, ledger trials, and banking systems.`;
    lesson1Title = `1. Understanding Market Equilibrium`;
    lesson1Desc = `Plot demand and supply curves to discover the equilibrium price and quantity, and analyze factors that shift curves.`;
    q1Question = `What is the effect of an increase in production costs on the market supply curve?`;
    q1Options = [
      "The supply curve shifts outwards to the right",
      "The supply curve shifts inwards to the left",
      "The supply curve becomes perfectly horizontal",
      "No change in supply occurs"
    ];
    q1Explanation = "Increased costs make production less profitable, causing producers to supply less, shifting the curve to the left.";
  }

  return {
    id: `dyn-${gradeId}-${subjectId}`,
    title: dynamicTitle,
    category: subjectLabel,
    difficulty: gradeId.startsWith("form-4") ? "Advanced" : "Intermediate",
    instructor,
    thumbnail,
    description: syllabusDesc,
    totalDuration: "12 mins",
    lessons: [
      {
        id: `dyn-l1-${gradeId}-${subjectId}`,
        title: lesson1Title,
        description: lesson1Desc,
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
        duration: 15,
        timestampQuizzes: [
          {
            id: `dyn-q1-${gradeId}-${subjectId}`,
            timestamp: 5,
            question: q1Question,
            options: q1Options,
            correctIndex: 1,
            explanation: q1Explanation
          }
        ]
      }
    ]
  };
}
