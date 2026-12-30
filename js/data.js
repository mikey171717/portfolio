/* =====================================================================
   PORTFOLIO CONTENT
   ---------------------------------------------------------------------
   Everything you see on the site comes from this one file.
   Edit the text here, save, and refresh the page. You never need to
   touch index.html, style.css, or main.js to add content.

   - To add a project: copy one object in `projects` and edit it.
   - To add a certificate: copy one object in `certificates` and edit it.
   - Leave a link as "" (empty) if you don't have it yet. The button
     will show as "not available yet" instead of a broken link.
   See README.md for step-by-step instructions.
   ===================================================================== */

window.PORTFOLIO = {
  /* ------------------------------------------------------------------ */
  /* PROFILE                                                             */
  /* ------------------------------------------------------------------ */
  profile: {
    name: "Mike John Ygaña Migore",
    shortName: "Mike John Migore",
    greeting: "Hi, I'm Mike John",
    title: "IT Student | Aspiring Developer",
    intro:
      "I build clean, responsive websites, from the layout people see to the code that makes it work. I'm a 4th-year IT student who learns by building real projects and polishing every detail.",
    photo: "assets/profile.png",
    photoAlt: "Portrait of Mike John Migore in a dark suit, light blue shirt, and blue tie",
    resume: "assets/resume.pdf",
    availability: "Open to OJT placement",
    location: "Arayat, Pampanga",
    // The roles under your name in the hero. Each one stays for roleHold seconds,
    // then it is erased and the next one is typed.
    roles: ["Website Developer", "Front-End Developer", "Mobile App Developer", "BSIT Student"],
    roleHold: 5,
    // Small labels on the portrait card and ID badge
    // The role printed on the hero ID card.
    cardRole: "Website Developer",
    cardStack: ["HTML", "CSS", "JavaScript", "Flutter", "Python"],
    badgeId: "MJM-2027",
    badgeLine: "BSIT, 4th year",
    // Tools that circle your photo in the hero. 6 to 8 fit best.
    orbit: ["Flutter", "Python", "TensorFlow Lite", "OpenCV", "Firestore", "JavaScript", "Figma", "SQL"],

    // Big numbers in the About section. Keep them true.
    stats: [
      { value: "4th yr", label: "BSIT student", note: "Pampanga State University, class of 2027" },
      { value: "6", label: "Semesters on the honor list", note: "4 as President's Lister, 2 as Dean's Lister" },
      { value: "auto:certificates", label: "Certificates", note: "Cisco, Simplilearn, ASEAN Foundation" },
      { value: "99.87%", label: "Model accuracy", note: "Crack detection in our capstone app" }
    ],

    // Stickers around the photo in the hero. Visitors can drag them around.
    // color: "yellow", "pink", "mint", "sky", or "violet".
    // x / y: starting position in % of the sticker board. rotate: degrees.
    stickers: [
      { text: "Python", emoji: "🐍", color: "mint", x: -6, y: 6, rotate: -8 },
      { text: "Flutter", emoji: "📱", color: "sky", x: 70, y: -2, rotate: 7 },
      { text: "President's Lister", emoji: "⭐", color: "yellow", x: -10, y: 74, rotate: 5 },
      { text: "Fast learner", emoji: "⚡", color: "pink", x: 66, y: 60, rotate: -6 },
      { text: "Team player", emoji: "🤝", color: "violet", x: 58, y: 88, rotate: 4 }
    ]
  },

  /* ------------------------------------------------------------------ */
  /* ABOUT                                                               */
  /* ------------------------------------------------------------------ */
  about: {
    tagline: "Turning ideas into clean, working websites",
    points: ["Clean, responsive layouts", "Learning by building", "Careful with details", "English and Filipino"],
    bio: [
      "I'm a 4th-year BS Information Technology student at Pampanga State University, Candaba Campus, graduating in 2027.",
      "For my capstone, I helped build Cracker, an Android app that detects wall cracks with a TensorFlow Lite model and rates their structural risk. I enjoy work like that: learning a new tool quickly, then using it to solve a problem someone actually has.",
      "I'm looking for an OJT placement where I can sharpen my programming and teamwork skills, learn from experienced developers, and contribute to real projects."
    ],
    languages: ["English", "Filipino"],

    // Newest first. "period" is free text.
    education: [
      {
        period: "2023 – 2027",
        title: "BS Information Technology",
        school: "Pampanga State University, Candaba Campus",
        details: [
          "Expected graduation: 2027",
          "Coursework: Web Systems, Database Management, Mobile Application Development, Software Engineering"
        ]
      },
      {
        period: "2021 – 2023",
        title: "Senior High School",
        school: "Adelle Grace Montessori School Incorporated",
        details: ["Graduated with High Honors"]
      },
      {
        period: "2017 – 2021",
        title: "Junior High School",
        school: "Arayat Institute",
        details: ["Graduated with Honors"]
      },
      {
        period: "2011 – 2017",
        title: "Primary Education",
        school: "Mangga Cacutud Elementary School",
        details: []
      }
    ],

    honors: [
      { title: "President's Lister", detail: "4 semesters, Pampanga State University" },
      { title: "Dean's Lister", detail: "2 semesters, Pampanga State University" },
      { title: "With High Honors", detail: "Senior High School, Adelle Grace Montessori School" },
      { title: "With Honors", detail: "Junior High School, Arayat Institute" },
      { title: "Capstone rated “Excellent”", detail: "ISO/IEC 25010 evaluation by IT specialists and civil engineers" }
    ]
  },

  /* ------------------------------------------------------------------ */
  /* SKILLS (no percentage bars, just what you can do)                   */
  /* ------------------------------------------------------------------ */
  skills: [
    {
      group: "Programming",
      note: "Languages I've written coursework and projects in.",
      items: ["Python", "Java", "C#", "C++"]
    },
    {
      group: "Web",
      note: "Front-end basics plus a Python back end.",
      items: ["Web Programming", "HTML", "CSS", "JavaScript", "Flask"]
    },
    {
      group: "Database",
      note: "Relational and cloud document databases.",
      items: ["SQL", "Firestore"]
    },
    {
      group: "Tools",
      note: "Frameworks and apps from my capstone and certificates.",
      items: ["Flutter", "OpenCV", "TensorFlow Lite", "Figma", "Canva", "Microsoft Office"]
    },
    {
      group: "Soft Skills",
      note: "How I work with a team.",
      items: ["Fast Learner", "Communication", "Leadership", "Problem Solving", "Teamwork", "Creativity"]
    }
  ],

  /* ------------------------------------------------------------------ */
  /* SKILL CARDS: a short line and an optional logo for each skill above.  */
  /* Skills without a logo show their initials. Project counts are worked  */
  /* out from each project's "tech" list.                                  */
  /* ------------------------------------------------------------------ */
  skillInfo: {
    "Python": { icon: "assets/icons/python.svg", note: "Image processing and the server side of my capstone." },
    "Java": { icon: "assets/icons/java.svg", note: "Object-oriented programming in coursework." },
    "C#": { icon: "assets/icons/csharp.svg", note: "Desktop apps and OOP exercises in coursework." },
    "C++": { icon: "assets/icons/cpp.svg", note: "Data structures and algorithms in coursework." },
    "Web Programming": { icon: "assets/icons/web.svg", note: "How pages, forms and servers fit together." },
    "HTML": { icon: "assets/icons/html.svg", note: "Semantic, accessible page structure." },
    "CSS": { icon: "assets/icons/css.svg", note: "Responsive layouts, themes and motion." },
    "JavaScript": { icon: "assets/icons/javascript.svg", note: "Interactive pages without a framework." },
    "Flask": { icon: "assets/icons/flask.svg", note: "A small Python API that runs my capstone's analysis." },
    "SQL": { icon: "assets/icons/sql.svg", note: "Designing tables and writing queries." },
    "Firestore": { icon: "assets/icons/firebase.svg", note: "Cloud data and sync for a mobile app." },
    "Flutter": { icon: "assets/icons/flutter.svg", note: "The Android app for my capstone." },
    "OpenCV": { icon: "assets/icons/opencv.svg", note: "Measuring crack width and length from photos." },
    "TensorFlow Lite": { icon: "assets/icons/tensorflow.svg", note: "An image model that runs on the phone." },
    "Figma": { icon: "assets/icons/figma.svg", note: "Wireframes and screen designs." },
    "Canva": { icon: "assets/icons/canva.svg", note: "Presentations, posters and social graphics." },
    "Microsoft Office": { icon: "assets/icons/microsoft-office.svg", note: "Reports, spreadsheets and slide decks." }
  },

  /* ------------------------------------------------------------------ */
  /* WHAT I DO (expandable list under Skills)                            */
  /* ------------------------------------------------------------------ */
  expertise: [
    {
      title: "Mobile apps",
      detail: "Android apps in Flutter, from camera capture to results screens, backed by Firestore.",
      tags: ["Flutter", "Firestore", "Android"]
    },
    {
      title: "Computer vision and AI",
      detail: "Training and shipping image models that run on the phone, and measuring real objects from photos.",
      tags: ["TensorFlow Lite", "MobileNetV2", "OpenCV", "Python"]
    },
    {
      title: "Web development",
      detail: "Responsive front ends in plain HTML, CSS, and JavaScript, with Python and Flask on the back end.",
      tags: ["HTML", "CSS", "JavaScript", "Flask"]
    },
    {
      title: "Data and databases",
      detail: "Designing tables, writing SQL queries, and structuring cloud data for apps.",
      tags: ["SQL", "Firestore"]
    }
  ],

  /* ------------------------------------------------------------------ */
  /* PROJECTS                                                            */
  /* Every project here is shown. Order in this list = order on the page. */
  /* `category` can hold several values; use the names in              */
  /* `projectCategories` so the filter buttons find them.                */
  /* ------------------------------------------------------------------ */
  projectCategories: ["All", "Mobile", "Web", "UI/UX", "AI/ML"],

  projects: [
    {
      id: "beyond-the-crack",
      featured: true,
      short: "Cracker",   // the name used on the skill tiles and the showcase
      title: "Beyond the Crack: Predictive Structural Risk Detection Through Image Processing",
      category: ["Mobile", "AI/ML"],
      summary:
        "Cracker, an Android app that measures a wall crack from one photo and returns its width, length, type, risk level, and recommended actions in about 7 seconds.",
      description:
        "Beyond the Crack is our capstone project, built by a team of five. Its app, Cracker, lets a homeowner or inspector photograph a wall crack next to an ArUco marker. The app detects the crack with an on-device MobileNetV2 model, measures it with OpenCV, and runs the result through a rule-based risk engine. It returns the crack's width, length, type, risk level, and recommended next steps in about seven seconds.",
      role: "Developer",
      team: "Capstone project, team of 5",
      date: "Feb 2026 – Dec 2026",
      tech: ["Flutter", "Python", "Flask", "OpenCV", "TensorFlow Lite", "Firestore"],
      // The wide showcase at the top of Projects. Only a project with "featured" and "showcase" gets one.
      showcase: {
        text: "An Android app that measures a wall crack from one photo, then gives its width, length, type, risk level and recommended next steps.",
        facts: [
          { value: "99.87%", label: "crack detection accuracy" },
          { value: "±0.25 mm", label: "crack width accuracy" },
          { value: "About 7 sec", label: "from photo to result" },
          { value: "3", label: "licensed civil engineers validated the risk engine" }
        ],
        // left, middle, right
        phones: [
          { src: "assets/projects/beyond-the-crack/phone-capture.webp", alt: "Cracker with a photo of a cracked wall and its scale marker, ready to assess" },
          { src: "assets/projects/beyond-the-crack/phone-result.webp", alt: "The same crack traced in red, with a Moderate risk level of 40 out of 100" },
          { src: "assets/projects/beyond-the-crack/phone-details.webp", alt: "Crack analysis showing a vertical crack 0.8 mm wide and 147.42 mm long" }
        ]
      },
      thumbnail: "assets/projects/beyond-the-crack/ui-cover.jpg",
      thumbnailAlt: "Three phones showing the Cracker home screen, a crack outlined in red with a Moderate risk level, and the crack measurements",
      links: {
        demo: "",   // e.g. a demo video or APK link
        github: "https://github.com/mikey171717/Cracker"
      },
      features: [
        "Measures a wall crack from a single photo and reports width, length, type, risk level, and recommended actions in about 7 seconds.",
        "Crack detection with a MobileNetV2 model trained on 40,000 concrete images, running on-device with TensorFlow Lite.",
        "Width measurement with OpenCV, using an ArUco marker in the photo as a real-world scale.",
        "Rule-based risk engine that turns measurements into a risk level and next steps."
      ],
      results: [
        "99.87% crack detection accuracy.",
        "Crack width measured to within 0.25 mm.",
        "Risk engine validated by three licensed civil engineers.",
        "Rated “Excellent” under ISO/IEC 25010 by IT specialists and civil engineers."
      ],
      gallery: [
        { src: "assets/projects/beyond-the-crack/ui-splash.jpg", alt: "Cracker splash screen with the cracked-wall logo and the name Wall Crack Analyzer", caption: "Splash screen" },
        { src: "assets/projects/beyond-the-crack/ui-login.jpg", alt: "Login screen with username and password", caption: "Login" },
        { src: "assets/projects/beyond-the-crack/ui-register.jpg", alt: "Registration form with email, full name, username, password and the password rules", caption: "Registration" },
        { src: "assets/projects/beyond-the-crack/ui-verify.jpg", alt: "Verify your email screen asking for a 6-digit code", caption: "Email verification" },
        { src: "assets/projects/beyond-the-crack/ui-home.jpg", alt: "Home screen with Camera, History and How to Use tiles and an About Us section", caption: "Home" },
        { src: "assets/projects/beyond-the-crack/ui-guide.jpg", alt: "How to Use screen explaining how to place the scale marker and take the photo", caption: "How to use" },
        { src: "assets/projects/beyond-the-crack/ui-capture.jpg", alt: "Image Processing screen with a wall photo, the scale marker, a location field and Capture, Upload and Continue buttons", caption: "Capture a crack" },
        { src: "assets/projects/beyond-the-crack/ui-analyzing.jpg", alt: "Analyzing crack screen shown while the photo is processed", caption: "Analyzing" },
        { src: "assets/projects/beyond-the-crack/ui-result.jpg", alt: "Result with the crack outlined in red on the photo and a Moderate risk level of 40 out of 100", caption: "Risk level" },
        { src: "assets/projects/beyond-the-crack/ui-details.jpg", alt: "Crack analysis card with location, crack type, pattern, width 0.8 mm and length 147.42 mm", caption: "Crack measurements" },
        { src: "assets/projects/beyond-the-crack/ui-actions.jpg", alt: "Possible causes, recommended actions and the structural assessment report", caption: "Causes and actions" },
        { src: "assets/projects/beyond-the-crack/ui-history.jpg", alt: "History screen listing saved assessments with their risk level", caption: "History" },
        { src: "assets/projects/beyond-the-crack/ui-saved.jpg", alt: "Assessment details for a saved inspection, with the annotated photo and risk level", caption: "Saved assessment" },
        { src: "assets/projects/beyond-the-crack/ui-progress.jpg", alt: "Crack progression chart comparing two inspections at the same location", caption: "Crack progression" }
      ]
    },

    /* ---------- PLACEHOLDERS: replace these with your real projects ---------- */
    {
      id: "valentique",
      title: "VALENTIQUE: Online Bag Shop",
      category: ["Web"],
      summary:
        "A six-page online store for a bag brand, built for a group of marketing students. Shoppers browse 16 bags by category, fill a cart, check out with vouchers, and get a printable receipt.",
      description:
        "A group of marketing students asked me to build a website for VALENTIQUE, their bag brand. I built the whole store: home, shop, about, contact, checkout and receipt pages. The cart is saved in the browser, so it follows the shopper from page to page. Checkout checks every field, applies voucher codes, and sends the order by email through Formspree or a secured PHP mailer. The site works by keyboard and screen reader, keeps its images light, and has its own logo, type and frosted-glass look.",
      role: "Solo developer",
      team: "Solo, for a marketing student group",
      date: "May 2026",
      tech: ["HTML", "CSS", "JavaScript", "PHP", "Formspree", "Lucide icons"],
      thumbnail: "assets/projects/valentique/home.jpg",
      thumbnailAlt: "VALENTIQUE home page: a serif 'Premium Bags For Every Occasion' headline on a soft stone background, next to a framed photo of a woman carrying a beige tote",
      links: {
        demo: "demos/valentique/index.html",
        github: ""
      },
      features: [
        "Shop page with 16 bags, category filters, and a details pop-up for each bag.",
        "Cart that stays saved between pages, with quantity controls and a running ₱ total.",
        "Checkout with field-by-field validation, voucher codes and cash on delivery, ending in a printable receipt.",
        "Orders and contact messages sent by email through Formspree or a secured PHP mailer, configured from one settings file."
      ],
      results: [
        "Works on phones and desktops, and by keyboard alone.",
        "Own brand identity: a bag-and-V logo, Cormorant Garamond and Jost type, and a neutral glass design.",
        "Product images cut from 4.6 MB to 1.8 MB with no visible loss in quality.",
        "Order mailer checks every input and recalculates totals on the server."
      ],
      gallery: [
        { src: "assets/projects/valentique/home.jpg", alt: "VALENTIQUE home page on desktop", caption: "Home page" },
        { src: "assets/projects/valentique/shop.jpg", alt: "Shop page with rounded category filters and frosted-glass product cards", caption: "Shop with category filters" },
        { src: "assets/projects/valentique/product.jpg", alt: "Product details pop-up with photo, price and key features", caption: "Product details" },
        { src: "assets/projects/valentique/cart.jpg", alt: "Cart drawer with two bags, quantity controls and total", caption: "Cart drawer" },
        { src: "assets/projects/valentique/checkout.jpg", alt: "Checkout form beside the order summary and voucher field", caption: "Checkout" },
        { src: "assets/projects/valentique/order-placed.jpg", alt: "Order placed pop-up with order number and items", caption: "Order placed" },
        { src: "assets/projects/valentique/receipt.jpg", alt: "Order receipt page with order and customer details", caption: "Receipt" },
        { src: "assets/projects/valentique/about.jpg", alt: "About page with the brand story and photo", caption: "About page" },
        { src: "assets/projects/valentique/contact.jpg", alt: "Contact page with message form and store location", caption: "Contact page" },
        { src: "assets/projects/valentique/mobile.jpg", alt: "VALENTIQUE home page on a phone", caption: "On a phone" }
      ]
    },
    {
      id: "eboto",
      title: "eBoto: Student E-Voting System",
      category: ["Web"],
      summary:
        "An online voting system for a mock national election. Voters register, sign in with a precinct number and MPIN, and cast one ballot; results and an admin dashboard update from the real votes.",
      description:
        "eBoto was my final project: an e-voting site for a mock national election. Voters register, sign in with a precinct number and MPIN, and fill one ballot for President, Vice President and Senators. Each race allows only the right number of picks, every ballot is saved without the voter’s name, and a public rankings page counts the results live. MPINs and the admin password are hashed, and an admin dashboard tracks turnout, voters and the voting period. Every candidate is made up.",
      role: "Developer",
      team: "Final project",
      date: "May 2025",
      tech: ["HTML", "CSS", "JavaScript", "Chart.js", "Web Crypto"],
      thumbnail: "assets/projects/eboto/admin.jpg",
      thumbnailAlt: "eBoto admin dashboard: stat cards for registered voters, ballots cast and the leading candidate, above bar charts of votes for President and Vice President",
      links: {
        demo: "demos/eboto/index.html",
        github: ""
      },
      features: [
        "Voter registration that checks age (18+), precinct number, mobile number and MPIN, and blocks duplicate voters.",
        "Ballot with one President, one Vice President and up to 12 Senators; it stops extra picks and shows a review before submitting.",
        "One ballot per voter, saved without the voter's name, with a receipt code after voting.",
        "Live results with turnout, a countdown to closing, and the 12 winning Senators marked.",
        "Admin dashboard with Chart.js charts, open/close voting with a timer, a searchable voter list, candidate list and activity log."
      ],
      results: [
        "Results are counted from the saved ballots instead of being typed in.",
        "MPINs and the admin password are stored only as SHA-256 hashes.",
        "Works on phones, by keyboard, and with screen readers (labelled forms, live updates, focus-trapped dialogs).",
        "Own logo and made-up candidates and parties, so it reads clearly as a student project."
      ],
      gallery: [
        { src: "assets/projects/eboto/signin.jpg", alt: "eBoto sign-in page with tabs for Sign in, Register and Admin", caption: "Sign in" },
        { src: "assets/projects/eboto/register.jpg", alt: "Voter registration form with birthday, precinct, mobile number and MPIN", caption: "Voter registration" },
        { src: "assets/projects/eboto/home.jpg", alt: "Voter home page with a countdown to closing and turnout bar", caption: "Voter home with countdown" },
        { src: "assets/projects/eboto/ballot.jpg", alt: "Ballot with candidate cards for President and Vice President, and a summary of picks", caption: "Ballot" },
        { src: "assets/projects/eboto/senators.jpg", alt: "Senator picks with a counter showing how many of 12 are chosen", caption: "Picking up to 12 Senators" },
        { src: "assets/projects/eboto/review.jpg", alt: "Review dialog listing the chosen candidates before submitting", caption: "Review before submitting" },
        { src: "assets/projects/eboto/receipt.jpg", alt: "Confirmation that the ballot was recorded, with a receipt code", caption: "Receipt code" },
        { src: "assets/projects/eboto/results.jpg", alt: "Results page with turnout, time left and ranked candidates with vote bars", caption: "Live results" },
        { src: "assets/projects/eboto/admin.jpg", alt: "Admin dashboard with stat cards and vote charts", caption: "Admin dashboard" },
        { src: "assets/projects/eboto/admin-election.jpg", alt: "Election controls to open or close voting, add sample data and reset", caption: "Election controls" },
        { src: "assets/projects/eboto/admin-voters.jpg", alt: "Searchable table of registered voters and whether they voted", caption: "Voter list" },
        { src: "assets/projects/eboto/mobile.jpg", alt: "eBoto ballot on a phone", caption: "On a phone" }
      ]
    },
    {
      id: "healthwell",
      title: "HealthWell: Patient Appointment Portal",
      category: ["Web"],
      summary:
        "A clinic portal where patients book a doctor in five steps, doctors run their daily schedule and write visit notes, and an admin manages doctors and bookings.",
      description:
        "HealthWell was a class project: a clinic portal where patients book a doctor, doctors run their day, and an admin manages the clinic. Patients register and get a patient ID. The booking flow only shows times that are still open, so the same slot can’t be booked twice, and each booking gets a reference number. Doctors see their week, write a diagnosis and prescription for each visit, or mark no-shows. Patients then read those notes in their visit history. The admin approves new doctors, pauses doctors on leave, and sees charts of the clinic’s week. PINs and passwords are hashed, and every doctor and patient is made up.",
      role: "Developer",
      team: "Class project",
      date: "Feb 2026",
      tech: ["HTML", "CSS", "JavaScript", "Chart.js", "Web Crypto"],
      thumbnail: "assets/projects/healthwell/book-time.jpg",
      thumbnailAlt: "HealthWell booking step 3: earlier steps folded into summary lines, a strip of open days for a cardiologist, and time slots with taken times crossed out",
      links: {
        demo: "demos/healthwell/index.html",
        github: ""
      },
      features: [
        "Patient registration with a generated patient ID and a 6-digit PIN that rejects easy guesses like 123456.",
        "A five-step booking wizard (department, doctor, date and time, reason, confirm) that greys out days off and crosses out taken times.",
        "Patient dashboard with the next visit, upcoming bookings that can be cancelled, and visit history with the doctor's notes.",
        "Doctor portal with a day-by-day schedule, \u201cFinish visit\u201d notes (diagnosis, prescription, advice), no-shows and a patient list.",
        "Admin dashboard with Chart.js charts, a searchable appointment list, doctor approvals, a patient list and an activity log."
      ],
      results: [
        "A time slot can't be booked twice: the wizard checks again right before saving.",
        "Every role works end to end: patient, doctor and admin each have their own pages.",
        "PINs, doctor passwords and the admin password are stored only as SHA-256 hashes.",
        "Payment is chosen as cashier, GCash on arrival or HMO, so the demo never asks for card numbers.",
        "Works on phones and by keyboard, with labelled forms and dialogs."
      ],
      gallery: [
        { src: "assets/projects/healthwell/signin.jpg", alt: "HealthWell check-in page: three tiles for Patient, Doctor and Clinic staff above the patient sign-in form", caption: "Check-in page" },
        { src: "assets/projects/healthwell/patient.jpg", alt: "Patient home with a wristband-style ID card beside a timeline of upcoming visits", caption: "Patient home and visit timeline" },
        { src: "assets/projects/healthwell/records.jpg", alt: "Past visits on the timeline, one opened to show the diagnosis, prescription and advice", caption: "Visit notes from the doctor" },
        { src: "assets/projects/healthwell/book-dept.jpg", alt: "Booking step 1: a list of six departments with fees and number of doctors", caption: "Step 1: department" },
        { src: "assets/projects/healthwell/book-time.jpg", alt: "Booking step 3: a strip of open days and time slots, with taken times crossed out", caption: "Step 3: only open times" },
        { src: "assets/projects/healthwell/booked.jpg", alt: "Booking confirmed, with a ticket showing the reference number", caption: "Booked, with a reference number" },
        { src: "assets/projects/healthwell/doctor.jpg", alt: "Doctor's week strip and day planner beside the selected patient's visit chart", caption: "Doctor's week and day planner" },
        { src: "assets/projects/healthwell/doctor-notes.jpg", alt: "Visit chart with diagnosis, prescription and advice written inline", caption: "Writing visit notes" },
        { src: "assets/projects/healthwell/admin.jpg", alt: "Clinic staff view: a line of figures and a board of today's visits in one column per department", caption: "Today's board for clinic staff" },
        { src: "assets/projects/healthwell/admin-appts.jpg", alt: "Admin appointment table with search and filters by status and department", caption: "All appointments" },
        { src: "assets/projects/healthwell/admin-doctors.jpg", alt: "Doctor roster with clinic days, and a new application waiting for approval", caption: "Approving doctors" },
        { src: "assets/projects/healthwell/mobile.jpg", alt: "HealthWell booking wizard on a phone", caption: "On a phone" }
      ]
    },
    {
      id: "lms-mikey",
      title: "BookWorm Library: Library Management System Design",
      category: [
        "UI/UX"
      ],
      summary: "A Figma design for a library management system, with separate screens for librarians (admins) and borrowers (users).",
      description: "BookWorm Library is a desktop app design I made in Figma. A welcome screen lets people enter as an admin or a user. Admins get a dashboard with book and user counts, a borrowed-versus-returned chart, overdue borrowers and branch list, plus pages to manage books, users and borrowed or overdue books. Users get their own dashboard, browse the catalogue, add available books to a cart, and confirm a borrow with a due date. The look is warm brown and cream, like an old library, and every page shares one sidebar, top bar and table style.",
      role: "UI/UX designer",
      date: "Sep 2023",
      tech: [
        "Figma"
      ],
      thumbnail: "assets/projects/lms-mikey/first.jpg",
      thumbnailAlt: "BookWorm Library welcome screen: a cream card with Admin and User buttons beside the BookWorm logo, over a photo of library shelves",
      links: {
        demo: "",
        github: ""
      },
      features: [
        "Welcome screen to enter as an admin or a user, with sign-in and sign-up forms for each.",
        "Admin dashboard with total users, books and active users, a borrowed-versus-returned pie chart, overdue borrowers and branches.",
        "Book and user management tables with search, add, edit, view and delete pop-ups.",
        "Borrowed-books and overdue-borrowers lists with due dates.",
        "User side: a dashboard, a book catalogue with an add-to-cart column, and a borrow confirmation with the due date."
      ],
      results: [
        "31 frames: 14 full pages and 17 pop-ups and forms.",
        "One set of parts (sidebar, top bar, tables, pop-ups) reused across both the admin and the user side.",
        "A warm brown and cream palette chosen to feel like a library."
      ],
      gallery: [
        {
          src: "assets/projects/lms-mikey/first.jpg",
          alt: "Welcome screen with Admin and User buttons beside the BookWorm logo",
          caption: "Welcome screen"
        },
        {
          src: "assets/projects/lms-mikey/admin-dashboard.jpg",
          alt: "Admin dashboard with counts, a pie chart of borrowed and returned books, admins, overdue borrowers and branches",
          caption: "Admin dashboard"
        },
        {
          src: "assets/projects/lms-mikey/books.jpg",
          alt: "Book management table with ID, name, type, language, availability and edit, delete and view actions",
          caption: "Book management"
        },
        {
          src: "assets/projects/lms-mikey/add-book.jpg",
          alt: "Add Book pop-up with name, language, type and quantity fields",
          caption: "Add Book pop-up"
        },
        {
          src: "assets/projects/lms-mikey/overdue.jpg",
          alt: "Borrowed books table with user ID, number of books, due date and time borrowed",
          caption: "Borrowed books"
        },
        {
          src: "assets/projects/lms-mikey/borrowed.jpg",
          alt: "Overdue borrowers tab of the same table",
          caption: "Overdue borrowers"
        },
        {
          src: "assets/projects/lms-mikey/user-dashboard.jpg",
          alt: "User dashboard with shortcuts to borrowed and returned books, the book inventory, a quote and a pie chart",
          caption: "User dashboard"
        },
        {
          src: "assets/projects/lms-mikey/borrow.jpg",
          alt: "Book catalogue for users with availability and an Add to Cart checkbox on each available book",
          caption: "Browsing books"
        },
        {
          src: "assets/projects/lms-mikey/borrow-confirm.jpg",
          alt: "Borrow confirmation listing the chosen books with total books and due date, and Cancel and Confirm buttons",
          caption: "Confirming a borrow"
        }
      ]
    },
    {
      id: "fire-alarm",
      title: "HomeFlare: Fire Alarm System App Design",
      category: [
        "UI/UX",
        "Mobile"
      ],
      summary: "A Figma design for a phone app that watches a home’s smoke, heat and CO sensors, raises alerts, and guides people out when a fire alarm goes off.",
      description: "HomeFlare is a mobile app our group designed in Figma for a smart home fire alarm system. After signing in, people see at a glance whether every sensor is working. They can check each room’s temperature, smoke, CO₂ and battery level, switch detectors on or off, and look back through alerts, tests and maintenance. When an alarm goes off, the whole app turns into Emergency Mode: it shows where the fire was detected, gives a one-tap button to call emergency services, and lists safety steps. The design uses a dark navy base with red and orange so alerts stand out.",
      role: "UI/UX designer",
      team: "Group project",
      date: "Apr 2025",
      tech: [
        "Figma"
      ],
      thumbnail: "assets/projects/fire-alarm/cover.jpg",
      thumbnailAlt: "Three phones showing the HomeFlare sign-in screen, the home screen with All Systems Normal, and the red Emergency Mode screen",
      links: {
        demo: "",
        github: ""
      },
      features: [
        "Home screen with a system status card, shortcuts to the dashboard, devices, history and settings, and a large Emergency Mode button.",
        "Emergency Mode that shows where the alarm went off, a button to call emergency services, and safety steps.",
        "System dashboard with overall health, a Test Alarm and Silence All button, and readings for each room.",
        "Device control with on/off switches, connection, battery and signal for every detector.",
        "Activity history filtered by alerts, tests and maintenance, plus notifications ranked by how serious they are."
      ],
      results: [
        "15 screens covering sign-in, monitoring, emergencies, history and settings.",
        "Red and orange are kept for alerts and actions, so the danger state is clear at a glance.",
        "The same cards, headers and buttons are reused on every screen."
      ],
      gallery: [
        {
          src: "assets/projects/fire-alarm/loading.jpg",
          alt: "HomeFlare loading screen with a flame logo and the line Detect. Alert. Protect.",
          caption: "Loading screen"
        },
        {
          src: "assets/projects/fire-alarm/signin.jpg",
          alt: "Sign-in screen with email, password, forgot password and biometric login",
          caption: "Sign in"
        },
        {
          src: "assets/projects/fire-alarm/signup.jpg",
          alt: "Create account screen with email and password",
          caption: "Sign up"
        },
        {
          src: "assets/projects/fire-alarm/home.jpg",
          alt: "Home screen showing All Systems Normal, four shortcut tiles and an Emergency Mode button",
          caption: "Home"
        },
        {
          src: "assets/projects/fire-alarm/emergency.jpg",
          alt: "Emergency Mode: Evacuate now, the alert location, a Call Emergency Service button and safety instructions",
          caption: "Emergency Mode"
        },
        {
          src: "assets/projects/fire-alarm/dashboard.jpg",
          alt: "System dashboard with overall health at 96 percent, Test Alarm and Silence All buttons and room sensors",
          caption: "System dashboard"
        },
        {
          src: "assets/projects/fire-alarm/devices.jpg",
          alt: "Device control list of smoke, heat and CO detectors with on/off switches, battery and signal",
          caption: "Device control"
        },
        {
          src: "assets/projects/fire-alarm/notifications.jpg",
          alt: "Notifications for smoke, high temperature and CO alerts marked critical or warning",
          caption: "Notifications"
        },
        {
          src: "assets/projects/fire-alarm/history.jpg",
          alt: "Activity history of tests, alerts and battery changes with filters",
          caption: "Activity history"
        },
        {
          src: "assets/projects/fire-alarm/history-alerts.jpg",
          alt: "Activity history filtered to alerts only",
          caption: "Alerts only"
        },
        {
          src: "assets/projects/fire-alarm/settings.jpg",
          alt: "Settings with notification switches, emergency contacts, Run System Test and Factory Reset",
          caption: "Settings"
        }
      ]
    },
    {
      id: "smart-garbage",
      title: "EcoBin: Smart Garbage System App Design",
      category: [
        "UI/UX",
        "Mobile"
      ],
      summary: "A Figma design for a phone app that shows how full each smart bin is, warns before a bin overflows, and reminds the household of pickup days.",
      description: "EcoBin is a mobile app I designed in Figma for a smart garbage system. Each bin reports how full it is, so the home screen shows the main bin’s fill level and how many days until it is full. The dashboard lists every bin by type (recyclable, general waste, compost) with a colour that turns from green to orange to red as it fills. A collection schedule shows the next pickups with a reminder the night before, and notifications warn when a bin is almost full. The home screen also has short tips on composting, recycling and e-waste. The design uses fresh greens on a light background to fit its eco-friendly purpose.",
      role: "UI/UX designer",
      date: "Jun 2025",
      tech: [
        "Figma"
      ],
      thumbnail: "assets/projects/smart-garbage/cover.jpg",
      thumbnailAlt: "Three phones showing the EcoBin dashboard of bin fill levels, the home screen with the kitchen bin at 45 percent, and the collection schedule",
      links: {
        demo: "",
        github: ""
      },
      features: [
        "Home screen with the main bin’s fill level, an estimate of days until full, and eco-friendly tips.",
        "Dashboard of every bin by type, with fill bars that change colour and Good, Warning or Critical labels.",
        "Collection schedule with the next pickup, upcoming collections and a reminder the night before.",
        "Notifications when a bin is almost full or a pickup is tomorrow.",
        "Sign-in, sign-up and biometric login screens, and a bottom tab bar for Home, Dashboard, Schedule and Settings."
      ],
      results: [
        "8 screens covering sign-in, bin monitoring, pickups, alerts and settings.",
        "Green, orange and red are used the same way everywhere, so a full bin is easy to spot.",
        "The same cards, fill bars and tab bar are reused across the app."
      ],
      gallery: [
        {
          src: "assets/projects/smart-garbage/loading.jpg",
          alt: "EcoBin loading screen with a bin and leaf logo and the line Your Smart Waste Companion",
          caption: "Loading screen"
        },
        {
          src: "assets/projects/smart-garbage/signin.jpg",
          alt: "Welcome to EcoBin sign-in screen with email, password and biometric login",
          caption: "Sign in"
        },
        {
          src: "assets/projects/smart-garbage/signup.jpg",
          alt: "Create account screen with email and password",
          caption: "Sign up"
        },
        {
          src: "assets/projects/smart-garbage/home.jpg",
          alt: "Home screen with the kitchen bin at 45 percent full, a Did You Know tip and eco-friendly guides",
          caption: "Home"
        },
        {
          src: "assets/projects/smart-garbage/dashboard.jpg",
          alt: "Dashboard of plastic, kitchen and compost bins at 75, 45 and 95 percent full",
          caption: "Bin dashboard"
        },
        {
          src: "assets/projects/smart-garbage/schedule.jpg",
          alt: "Collection schedule with the next general waste pickup, a reminder and upcoming collections",
          caption: "Collection schedule"
        },
        {
          src: "assets/projects/smart-garbage/notifications.jpg",
          alt: "Notifications: compost bin almost full, kitchen bin needs attention, collection day tomorrow",
          caption: "Notifications"
        }
      ]
    }
  ],

  /* ------------------------------------------------------------------ */
  /* CERTIFICATES                                                        */
  /* Every certificate here is shown, one card each.                     */
  /* They appear in this order, so keep the strongest ones first.        */
  /* `file`:    the certificate itself, an image or a .pdf.              */
  /* `preview`: an image of it. Shown on the card and in the pop-up      */
  /*            viewer. For an image certificate you can leave it out.   */
  /* A PDF also gets an "Open PDF" button that opens it in a new tab.    */
  /* ------------------------------------------------------------------ */
  certificates: [
    { title: "JavaScript Essentials 1", issuer: "Cisco Networking Academy", topic: "Web", date: "Dec 4, 2026", file: "assets/certificates/javascript-essentials-1.pdf", preview: "assets/certificates/javascript-essentials-1.jpg" },
    { title: "JavaScript Essentials 2", issuer: "Cisco Networking Academy", topic: "Web", date: "Dec 4, 2026", file: "assets/certificates/javascript-essentials-2.pdf", preview: "assets/certificates/javascript-essentials-2.jpg" },
    { title: "Python Essentials 1", issuer: "Cisco Networking Academy", topic: "Programming", date: "Dec 3, 2026", file: "assets/certificates/python-essentials-1.pdf", preview: "assets/certificates/python-essentials-1.jpg" },
    { title: "Python Essentials 2", issuer: "Cisco Networking Academy", topic: "Programming", date: "Dec 3, 2026", file: "assets/certificates/python-essentials-2.pdf", preview: "assets/certificates/python-essentials-2.jpg" },
    { title: "HTML Essentials", issuer: "Cisco Networking Academy", topic: "Web", date: "Dec 4, 2026", file: "assets/certificates/html-essentials.pdf", preview: "assets/certificates/html-essentials.jpg" },
    { title: "CSS Essentials", issuer: "Cisco Networking Academy", topic: "Web", date: "Dec 4, 2026", file: "assets/certificates/css-essentials.pdf", preview: "assets/certificates/css-essentials.jpg" },
    { title: "Introduction to Flutter", issuer: "Simplilearn SkillUp", topic: "Mobile", date: "Dec 6, 2026", file: "assets/certificates/introduction-to-flutter.pdf", preview: "assets/certificates/introduction-to-flutter.jpg" },
    {
      title: "AI Ready ASEAN: Certificate of Completion",
      issuer: "ASEAN Foundation",
      issuerNote: "With support from Google.org. 12-hour AI course.",
      topic: "AI",
      date: "May 11, 2026",
      file: "assets/certificates/ai-ready-asean.pdf",
      preview: "assets/certificates/ai-ready-asean.jpg"
    },
    { title: "Introduction to Figma", issuer: "Simplilearn SkillUp", topic: "Design", date: "Dec 7, 2026", file: "assets/certificates/introduction-to-figma.pdf", preview: "assets/certificates/introduction-to-figma.jpg" },
    { title: "Canva for Beginners", issuer: "Simplilearn SkillUp", topic: "Design", date: "Dec 7, 2026", file: "assets/certificates/canva-for-beginners.pdf", preview: "assets/certificates/canva-for-beginners.jpg" }
  ],

  /* ------------------------------------------------------------------ */
  /* CONTACT                                                             */
  /* ------------------------------------------------------------------ */
  contact: {
    email: "mikejohnmigore0@gmail.com",
    // Paste your Formspree endpoint here, e.g. "https://formspree.io/f/abcdwxyz".
    // Leave it empty and the form opens the visitor's email app instead.
    formspreeEndpoint: "",
    socials: [
      { label: "Email", icon: "email", url: "mailto:mikejohnmigore0@gmail.com" },
      { label: "GitHub", icon: "github", url: "https://github.com/mikey171717" },
      { label: "Facebook", icon: "facebook", url: "https://www.facebook.com/mikejohn.ygana" },
      { label: "Instagram", icon: "instagram", url: "https://www.instagram.com/mkjhn.mgr/" }
    ]
  }
};
