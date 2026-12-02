/* NIS2 short survey: content + scoring, scope and solution logic.
   Source of rules: Vodafone NIS2_Security_Assessment_Guide_v0.4.xlsx (see SCORING.md).
   Copy: approved in APPROVALS.md / SOLUTION-COPY.md (27 Nov 2026). */
(function (root) {
  'use strict';

  /* ---------- Answers (Vodafone answer set, Excel sheet 2) ---------- */
  var ANSWERS = [
    { id: 'yes', label: 'Yes – fully in place', short: 'Yes', points: 3, tone: 'good' },
    { id: 'partly', label: 'Partly – some measures in place', short: 'Partly', points: 2, tone: 'mid' },
    { id: 'no', label: 'No – not in place yet', short: 'No', points: 0, tone: 'bad' },
    { id: 'notsure', label: 'Not sure', short: 'Not sure', points: 1, tone: 'unsure' }
  ];

  /* ---------- Sections (our grouping; mirrors deck slide 8 solution groups) ---------- */
  var SECTIONS = [
    { id: 'gov', name: 'Governance and risk', summary: 'Who owns cyber risk, how you manage suppliers, and whether you test your security.' },
    { id: 'prot', name: 'Protection', summary: 'Systems, training, encryption, access and secure communications.' },
    { id: 'resp', name: 'Response and recovery', summary: 'How you spot and report incidents, and keep critical services running.' }
  ];

  /* ---------- Questions (Excel quick assessment, plain-English wording approved) ---------- */
  var QUESTIONS = [
    { id: 'gov', section: 'gov', area: 'Governance and risk', short: 'Cyber risk ownership', ref: 'Article 20; 21(2)(a)',
      text: 'Do you have defined cybersecurity governance, policies and a process for regularly identifying and managing cyber risks?',
      why: 'NIS2 puts cyber security on the leadership agenda. Management must approve and oversee it, and is accountable for it.' },
    { id: 'sup', section: 'gov', area: 'Supply chain', short: 'Supplier security', ref: 'Article 21(2)(d)',
      text: 'Do you assess and manage cybersecurity risks associated with your key suppliers and service providers?',
      why: 'Under NIS2, your suppliers’ security is part of yours. Knowing your key suppliers, and how secure they are, keeps that risk in hand.' },
    { id: 'eff', section: 'gov', area: 'Control effectiveness', short: 'Testing your security', ref: 'Article 21(2)(f)',
      text: 'Do you regularly assess whether your cybersecurity controls are working effectively and address identified weaknesses?',
      why: 'NIS2 asks you to check your security measures work, and act on what you find.' },
    { id: 'sys', section: 'prot', area: 'Secure systems', short: 'Secure, patched systems', ref: 'Article 21(2)(e)',
      text: 'Do you have processes to securely configure, maintain, patch and manage vulnerabilities across critical systems?',
      why: 'NIS2 asks you to build security in when you buy or develop systems, and to find and fix weaknesses quickly.' },
    { id: 'hyg', section: 'prot', area: 'Cyber hygiene', short: 'Training and everyday habits', ref: 'Article 21(2)(g); 20(2)',
      text: 'Do employees and management receive regular cybersecurity training and follow defined cyber hygiene practices?',
      why: 'NIS2 requires regular cyber security training for staff and management. Skills are scarce: 89% of organisations expect to need more security staff to comply.',
      source: 'ENISA, 2024' },
    { id: 'cry', section: 'prot', area: 'Encryption', short: 'Encryption', ref: 'Article 21(2)(h)',
      text: 'Do you have appropriate policies and controls to protect sensitive information using encryption where required?',
      why: 'Encryption keeps data safe if a device is lost or a system is breached. NIS2 asks for clear rules on when and how you use it.' },
    { id: 'acc', section: 'prot', area: 'Access and assets', short: 'Access and assets', ref: 'Article 21(2)(i)',
      text: 'Do you manage user access, identities and critical assets through defined processes such as MFA, access reviews and asset management?',
      why: 'Good security starts with knowing what you have and who can reach it. NIS2 asks for clear processes for access, identities and critical assets.' },
    { id: 'com', section: 'prot', area: 'Secure communications', short: 'Secure communications', ref: 'Article 21(2)(j)',
      text: 'Do you protect critical communications and network access using appropriate security controls, including secure authentication and communications?',
      why: 'Strong sign-in keeps accounts safe, and secure channels keep sensitive conversations private. NIS2 asks for both where they’re needed.' },
    { id: 'inc', section: 'resp', area: 'Incident handling', short: 'Incident plan', ref: 'Article 21(2)(b); 23',
      text: 'Do you have documented and tested processes to detect, respond to and report significant cybersecurity incidents?',
      why: 'NIS2 gives you 24 hours to send an early warning after a significant incident, and 72 hours for a full notification. A tested plan makes those deadlines easy to meet.' },
    { id: 'bc', section: 'resp', area: 'Business continuity', short: 'Keeping critical services running', ref: 'Article 21(2)(c)',
      text: 'Can you maintain or restore critical services following a major cyber incident or disruption?',
      why: 'Business continuity is one of the hardest parts of NIS2 to get right: 49% of organisations name it as a key difficulty. NIS2 expects tested backups, recovery and crisis plans.',
      source: 'ENISA, 2025' }
  ];

  /* ---------- Stages (Vodafone cut-offs; customer-facing names are our proposal) ---------- */
  var STAGES = {
    not: { id: 'not', name: 'Not ready yet', internal: 'Needs attention', tone: 'bad',
      oneLiner: 'Important parts of what NIS2 asks for aren’t in place yet. The good news is, you now know where to start.',
      paragraph: 'Several of the areas NIS2 covers aren’t in place yet, or you weren’t sure whether they are. Knowing that now puts you back in control. The biggest difference comes from the basics: someone in charge of cyber risk, a plan for incidents, and protection for the devices and data your people use every day. With the right support, you can make real progress quickly.',
      method: 'Important measures aren’t in place, or you’re not sure they are.' },
    partly: { id: 'partly', name: 'Partly ready', internal: 'Developing', tone: 'mid',
      oneLiner: 'You’ve made a good start, but there are gaps NIS2 expects you to close.',
      paragraph: 'You have measures in place in several of the areas NIS2 covers, but others are only partly there. Closing them now, while your foundations are in place, is the quickest way to get ready. Start with anything you answered “No” or “Not sure”, then strengthen what’s partly in place.',
      method: 'Good foundations, with gaps NIS2 expects you to close.' },
    largely: { id: 'largely', name: 'Largely ready', internal: 'Strong', tone: 'good',
      oneLiner: 'You have most of what NIS2 asks for in place. Now it’s about proving it, and keeping it that way.',
      paragraph: 'Your answers show measures in place across most of the areas NIS2 covers. The next step is showing they work. Under NIS2, regulators and your customers can ask for evidence. Regular testing, continuous monitoring and clear reporting to your leadership team will help you stay ready.',
      method: 'Most measures in place. The focus is proving they work.' }
  };
  var STAGE_ORDER = ['not', 'partly', 'largely'];

  function stageFor(pct) {
    if (pct >= 0.8) return STAGES.largely;
    if (pct >= 0.5) return STAGES.partly;
    return STAGES.not;
  }

  function answerById(id) {
    for (var i = 0; i < ANSWERS.length; i++) if (ANSWERS[i].id === id) return ANSWERS[i];
    return null;
  }

  /* Excel sheet 2: overall = points / (answered x 3); per area same rule. */
  function score(answers) {
    var total = 0, answered = 0, bySection = {};
    SECTIONS.forEach(function (s) { bySection[s.id] = { points: 0, max: 0 }; });
    QUESTIONS.forEach(function (q) {
      var a = answerById(answers[q.id]);
      if (!a) return;
      answered++; total += a.points;
      bySection[q.section].points += a.points;
      bySection[q.section].max += 3;
    });
    var pct = answered ? total / (answered * 3) : 0;
    var sections = SECTIONS.map(function (s) {
      var b = bySection[s.id];
      var p = b.max ? b.points / b.max : 0;
      return { id: s.id, name: s.name, pct: p, stage: stageFor(p) };
    });
    return { points: total, answered: answered, pct: pct, stage: stageFor(pct), sections: sections };
  }

  /* ---------- Scope (Excel sheet 1, light version: staff, turnover, sector, supplier) ---------- */
  var EMPLOYEES = [
    { id: '1-9', label: '1–9', crm: '1-9' },
    { id: '10-49', label: '10–49', crm: '10-249' },
    { id: '50-249', label: '50–249', crm: '10-249' },
    { id: '250+', label: '250+', crm: '250+' },
    { id: 'notsure', label: 'Not sure', crm: '' }
  ];
  var TURNOVER = [
    { id: 'le10', label: 'Up to €10m' },
    { id: '10-50', label: '€10m–€50m' },
    { id: 'gt50', label: 'Over €50m' },
    { id: 'notsure', label: 'Not sure' }
  ];
  var SECTORS = [
    { id: 'energy', label: 'Energy', annex: 'I' },
    { id: 'transport', label: 'Transport', annex: 'I' },
    { id: 'banking', label: 'Banking', annex: 'I' },
    { id: 'fmi', label: 'Financial market infrastructure', annex: 'I' },
    { id: 'health', label: 'Health', annex: 'I' },
    { id: 'water', label: 'Drinking water', annex: 'I' },
    { id: 'wastewater', label: 'Waste water', annex: 'I' },
    { id: 'digital-infra', label: 'Digital infrastructure, including telecoms', annex: 'I' },
    { id: 'ict-b2b', label: 'ICT service management (business to business)', annex: 'I' },
    { id: 'public', label: 'Public administration', annex: 'I' },
    { id: 'space', label: 'Space', annex: 'I' },
    { id: 'postal', label: 'Postal and courier services', annex: 'II' },
    { id: 'waste', label: 'Waste management', annex: 'II' },
    { id: 'chemicals', label: 'Chemicals', annex: 'II' },
    { id: 'food', label: 'Food production and distribution', annex: 'II' },
    { id: 'manufacturing', label: 'Manufacturing', annex: 'II' },
    { id: 'digital-providers', label: 'Digital providers (marketplaces, search, social)', annex: 'II' },
    { id: 'research', label: 'Research', annex: 'II' },
    { id: 'other', label: 'Other', annex: 'none' },
    { id: 'notsure', label: 'Not sure', annex: 'notsure' }
  ];
  var SUPPLIER = [
    { id: 'yes', label: 'Yes' }, { id: 'no', label: 'No' }, { id: 'notsure', label: 'Not sure' }
  ];

  function findIn(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }

  /* Size (Excel F7, without balance sheet: see SCORING.md D4).
     Large: 250+ staff. Small/Micro: under 50 staff AND turnover up to €10m. Otherwise Medium. */
  function sizeFor(employees, turnover) {
    if (employees === 'notsure' || turnover === 'notsure') return 'review';
    if (employees === '250+') return 'large';
    if ((employees === '1-9' || employees === '10-49') && turnover === 'le10') return 'small';
    return 'medium';
  }

  var SCOPES = {
    essential: { id: 'essential', line: 'It’s likely to apply to you directly, as an essential entity.', term: 'essential entity' },
    important: { id: 'important', line: 'It’s likely to apply to you directly, as an important entity.', term: 'important entity' },
    supply: { id: 'supply', line: 'It’s unlikely to apply to you directly, but customers it applies to may expect you to meet it.' },
    outside: { id: 'outside', line: 'It’s unlikely to apply to you directly, but the same steps still protect your business.' },
    review: { id: 'review', line: 'We need a little more detail to confirm whether it applies to you.' }
  };
  var ENTITY_TIP = 'NIS2 has two categories. Essential entities face closer supervision; important entities are checked if there’s an incident or concern.';

  /* Excel F9 + F10 + F11, first match wins. */
  function scope(biz) {
    var size = sizeFor(biz.employees, biz.turnover);
    var sector = findIn(SECTORS, biz.sector);
    var annex = sector ? sector.annex : 'notsure';
    var direct;
    if (size === 'review' || annex === 'notsure') direct = 'review';
    else if (annex === 'I' && size === 'large') direct = 'essential';
    else if (annex === 'I' && size === 'medium') direct = 'important';
    else if (annex === 'II' && (size === 'large' || size === 'medium')) direct = 'important';
    else if (annex === 'none' || size === 'small') direct = 'outside';
    else direct = 'review';

    if (direct === 'essential') return SCOPES.essential;
    if (direct === 'important') return SCOPES.important;
    if (direct === 'review') return SCOPES.review;
    if (biz.supplier === 'yes') return SCOPES.supply;
    return SCOPES.outside;
  }

  /* ---------- Solutions (stage-based mapping; copy approved) ---------- */
  var SOLUTIONS = {
    review: { name: 'Cyber Security Review', img: 'assets/handshake.jpg',
      oneLiner: 'Vodafone Business security experts look at how you work today and give you a clear, prioritised plan for NIS2.',
      overview: 'A structured review of your cyber security, run by Vodafone Business security experts. We look at your people, processes and technology, then turn what we find into a plan you can act on.',
      why: 'Several of the basics aren’t in place yet, so buying tools first would be guesswork. A review shows what matters most for your business, in what order, and what it’ll take.',
      benefits: ['An expert view of your risks, gaps and priorities', 'A practical roadmap built around what NIS2 asks for', 'Clear next steps your leadership team can sign off'] },
    endpoint: { name: 'Endpoint Security', sub: 'Microsoft Defender for Business or Trend Micro', img: 'assets/cube-engineer.jpg',
      oneLiner: 'Protects every laptop and desktop from malware, ransomware and phishing, with 24/7 monitoring available.',
      overview: 'Business-grade protection for your laptops and desktops, from Microsoft Defender for Business or Trend Micro, set up and supported by Vodafone Business.',
      why: 'Laptops and desktops hold most of your data and daily work. Protecting them is one of the quickest ways to close a basic gap.',
      benefits: ['Stops malware and ransomware before they spread', 'Finds and fixes weaknesses before they’re exploited', 'One place to see and manage every device'] },
    lookout: { name: 'Lookout Mobile Security', img: 'assets/field-tablet.jpg',
      oneLiner: 'Protects your team’s phones and tablets from phishing, malware and risky Wi-Fi, without invading their privacy.',
      overview: 'Mobile security for iOS and Android from Vodafone Business and Lookout. It checks each device’s security health in real time, so you can react quickly without needing a security expert.',
      why: 'Your people work on their phones every day, and texts and messaging apps are a common way in for phishing.',
      benefits: ['Blocks phishing links in texts, email and apps', 'Spots risky apps, networks and devices in real time', 'Protects company data while respecting personal privacy'] },
    mdr: { name: 'Managed Detection and Response', img: 'assets/laptop-woman.jpg',
      oneLiner: 'Vodafone Business security experts watch for threats around the clock, and act the moment one appears.',
      overview: 'A managed service that watches your systems around the clock. It brings together Google Security Operations and the Vodafone Business security team, so threats are found and dealt with fast, without you building your own security operations centre.',
      why: 'Your protection is in place. But NIS2 also expects you to spot an incident fast and warn the authorities within 24 hours. This gives you that early warning, without hiring a security team.',
      benefits: ['Threats spotted and contained 24/7, by people who do it every day', 'Google’s threat intelligence behind every alert', 'Clear incident records to support your NIS2 reporting'] },
    sag: { name: 'Secure Access Gateway', sub: 'with Zscaler', img: 'assets/factory-robot.jpg',
      oneLiner: 'Your people get safe access to the internet and your apps from anywhere, on any device. We manage and monitor it 24/7.',
      overview: 'A managed service, built on Zscaler’s zero trust platform, that protects people connecting to the internet, your data and your applications from any device and any location.',
      why: 'Your people work from the office, from home and on the move. Every connection is a way in unless it’s checked.',
      benefits: ['Every user and app checked before access is given', 'Safe access to the internet and apps from any device, anywhere', 'Managed and monitored by Vodafone Business, 24/7'] },
    ssc: { name: 'Security Ratings by SecurityScorecard', img: 'assets/cube-engineer.jpg',
      oneLiner: 'See your cyber security rated from A to F, with what to fix first. Check your key suppliers the same way.',
      overview: 'An online platform that rates cyber security risk on an A to F scale, for your business and the companies you work with, and recommends improvements.',
      why: 'NIS2 makes your suppliers’ security part of yours. A rating gives you an outside view of your own risk, and theirs.',
      whyLargely: 'Under NIS2, customers can ask you to prove your security. An independent rating lets you show it, and keep an eye on your suppliers too.',
      benefits: ['An A to F rating of your security, from the outside in', 'Clear, prioritised fixes to raise your score', 'An ongoing view of your key suppliers’ security'] },
    soc: { name: 'Managed Security Operations Centre', img: 'assets/server-tablet.jpg',
      oneLiner: 'A security team that watches your systems 24/7, investigates every alert and helps you respond, so you can show your defences work.',
      overview: 'Vodafone Business’s managed Security Operations Centre collects security events from across your systems and analyses them around the clock. Our analysts investigate, alert you and help you respond.',
      why: 'You have the measures in place. Now NIS2 expects you to show they work, and keep them working. Continuous monitoring and clear reporting give you that evidence.',
      benefits: ['24/7/365 monitoring and incident investigation', 'Security events collected and analysed in one place', 'Regular reports you can share with your leadership team'] },
    backup: { name: 'Cloud Backup and Recovery', img: 'assets/field-tablet.jpg',
      oneLiner: 'Backs up your business data in the cloud, so you can get it back quickly after an attack or outage.',
      overview: 'Secure cloud backup from Vodafone Business for your business data and cloud apps, with fast restore when you need it.',
      why: 'NIS2 expects you to recover quickly from a major incident. Tested backups are what make that possible.',
      benefits: ['Automatic, secure backups of your business data', 'Fast recovery after ransomware, outages or mistakes', 'Helps you test your recovery plans'] }
  };
  var MAPPING = {
    not: { lead: 'review', more: ['endpoint', 'lookout'] },
    partly: { lead: 'mdr', more: ['sag', 'ssc'] },
    largely: { lead: 'soc', more: ['ssc', 'backup'] }
  };

  function solutionsFor(stageId) {
    var m = MAPPING[stageId];
    function get(key) {
      var s = SOLUTIONS[key], out = {};
      for (var k in s) out[k] = s[k];
      out.key = key;
      if (stageId === 'largely' && s.whyLargely) out.why = s.whyLargely;
      return out;
    }
    return { lead: get(m.lead), more: m.more.map(get) };
  }

  /* CRM mapping for the employees field (Business Size in RCA's CRM). */
  function crmBusinessSize(employees) { var e = findIn(EMPLOYEES, employees); return e ? e.crm : ''; }

  var API = {
    ANSWERS: ANSWERS, SECTIONS: SECTIONS, QUESTIONS: QUESTIONS, STAGES: STAGES, STAGE_ORDER: STAGE_ORDER,
    EMPLOYEES: EMPLOYEES, TURNOVER: TURNOVER, SECTORS: SECTORS, SUPPLIER: SUPPLIER, SCOPES: SCOPES, ENTITY_TIP: ENTITY_TIP,
    SOLUTIONS: SOLUTIONS, MAPPING: MAPPING,
    stageFor: stageFor, score: score, sizeFor: sizeFor, scope: scope, solutionsFor: solutionsFor,
    crmBusinessSize: crmBusinessSize, answerById: answerById, findIn: findIn
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.NIS2 = API;
})(this);
