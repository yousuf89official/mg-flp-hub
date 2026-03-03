import type { SQLiteDatabase } from 'expo-sqlite';

export async function seedDatabase(db: SQLiteDatabase): Promise<void> {
  // ── USERS ──────────────────────────────────────────────────────
  const users = [
    // FLP Sales
    { id: 'flp-001', name: 'Bramanto', email: 'bram@marsx.space', role: 'flp', dealerName: 'MG Motor Jakarta Selatan', region: 'Jakarta', points: 2850, rank: 1 },
    { id: 'flp-002', name: 'Eric', email: 'eric@marsx.space', role: 'flp', dealerName: 'MG Motor Jakarta Selatan', region: 'Jakarta', points: 2450, rank: 2 },
    { id: 'flp-003', name: 'Hafis', email: 'hafis@marsx.space', role: 'flp', dealerName: 'MG Motor Bandung', region: 'Jawa Barat', points: 2100, rank: 3 },
    { id: 'flp-004', name: 'Adi', email: 'adi@mgmotor.id', role: 'flp', dealerName: 'MG Motor Surabaya', region: 'Jawa Timur', points: 1750, rank: 4 },
    // Leaderboard fill — extra FLP users
    { id: 'flp-005', name: 'Siti Aminah', email: 'siti@mgmotor.id', role: 'flp', dealerName: 'MG Motor Semarang', region: 'Jawa Tengah', points: 1580, rank: 5 },
    { id: 'flp-006', name: 'Dewi Lestari', email: 'dewi@mgmotor.id', role: 'flp', dealerName: 'MG Motor Medan', region: 'Sumatera Utara', points: 1400, rank: 6 },
    { id: 'flp-007', name: 'Rudi Hartono', email: 'rudi@mgmotor.id', role: 'flp', dealerName: 'MG Motor Bali', region: 'Bali', points: 1250, rank: 7 },
    { id: 'flp-008', name: 'Mega Putri', email: 'mega@mgmotor.id', role: 'flp', dealerName: 'MG Motor Makassar', region: 'Sulawesi Selatan', points: 980, rank: 8 },
    { id: 'flp-009', name: 'Farhan Malik', email: 'farhan@mgmotor.id', role: 'flp', dealerName: 'MG Motor Yogyakarta', region: 'DIY', points: 820, rank: 9 },
    { id: 'flp-010', name: 'Yuni Astuti', email: 'yuni@mgmotor.id', role: 'flp', dealerName: 'MG Motor Palembang', region: 'Sumatera Selatan', points: 650, rank: 10 },
    // HQ & Dealer
    { id: 'hq-001', name: 'Yousuf', email: 'yousuf@marsx.space', role: 'hq', dealerName: 'MG Motor Indonesia HQ', region: 'National', points: 0, rank: 0 },
    { id: 'dealer-001', name: 'Chaper', email: 'chaper@marsx.space', role: 'dealer', dealerName: 'MG Motor Jakarta Selatan', region: 'Jakarta', points: 0, rank: 0 },
    { id: 'dealer-002', name: 'Hary', email: 'hary@mgmotor.id', role: 'dealer', dealerName: 'MG Motor Bandung', region: 'Jawa Barat', points: 0, rank: 0 },
    // Content Creator
    { id: 'creator-001', name: 'Diana Putri', email: 'diana@marsx.space', role: 'creator', dealerName: 'MarsX Creative', region: 'National', points: 0, rank: 0 },
  ];

  for (const u of users) {
    await db.runAsync(
      `INSERT INTO users (id, name, email, role, dealerName, region, points, rank) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [u.id, u.name, u.email, u.role, u.dealerName, u.region, u.points, u.rank]
    );
  }

  // ── CONTENT TEMPLATES ──────────────────────────────────────────
  const templates = [
    { id: 'tpl-001', title: 'Trendjacking Hook — MG ZS', description: 'Use a trending moment to showcase MG ZS features. Hook → FLP Presence → Context → CTA.', pillar: 'connection', funnelStage: 'awareness', format: 'video', campaign: 'MG ZS Launch Wave', thumbnail: '🎬',
      doList: JSON.stringify(['Keep hook under 3 seconds', 'Show FLP face on camera', 'Use trending audio', 'Include CTA with dealer location']),
      dontList: JSON.stringify(['No competitor logos visible', 'Avoid clickbait without context', 'Do not use copyrighted music']) },
    { id: 'tpl-002', title: 'Conversational — Which MG Fits You?', description: 'Natural conversation with customer about choosing the right MG model for their lifestyle.', pillar: 'purpose', funnelStage: 'consideration', format: 'video', campaign: 'Product Education', thumbnail: '💬',
      doList: JSON.stringify(['Ask open-ended questions', 'Compare 2-3 models naturally', 'Highlight unique selling points', 'End with booking CTA']),
      dontList: JSON.stringify(['Avoid reading from script', 'No hard selling tone', 'Do not bash competitors']) },
    { id: 'tpl-003', title: 'Tips & Tricks — EV Charging Guide', description: 'FLP demonstrates how to charge MG EV models. Educational, builds trust.', pillar: 'culture', funnelStage: 'consideration', format: 'video', campaign: 'EV Lifestyle', thumbnail: '⚡',
      doList: JSON.stringify(['Show step-by-step process', 'Include home & public charging', 'Mention charging time & cost', 'Add helpful on-screen text']),
      dontList: JSON.stringify(['Avoid technical jargon', 'No shaky camera', 'Do not skip safety tips']) },
    { id: 'tpl-004', title: 'Customer Testimonial — MG 4', description: 'Real customer shares their experience with MG 4. Authentic, relatable, drives purchase.', pillar: 'culture', funnelStage: 'purchase', format: 'video', campaign: 'Customer Stories', thumbnail: '🌟',
      doList: JSON.stringify(['Get customer consent on camera', 'Keep it natural and conversational', 'Ask about before/after ownership', 'Include the car in frame']),
      dontList: JSON.stringify(['Do not script the customer', 'Avoid over-editing', 'No fake testimonials']) },
    { id: 'tpl-005', title: 'Showroom Day — Behind the Scenes', description: 'Day-in-the-life content from the MG showroom. Human, approachable brand presence.', pillar: 'connection', funnelStage: 'awareness', format: 'carousel', campaign: 'FLP Daily', thumbnail: '📸',
      doList: JSON.stringify(['5-7 photos minimum', 'Show real moments, not posed', 'Include team interactions', 'Use consistent filter/style']),
      dontList: JSON.stringify(['No empty showroom photos', 'Avoid messy backgrounds', 'Do not include competitor materials']) },
    { id: 'tpl-006', title: 'MG VS Competitor — Feature Breakdown', description: 'Simple comparison graphic highlighting MG advantages. Educational consideration content.', pillar: 'purpose', funnelStage: 'consideration', format: 'image', campaign: 'Product Education', thumbnail: '📊',
      doList: JSON.stringify(['Use factual specifications', 'Highlight MG strengths objectively', 'Use clean infographic design', 'Source all data']),
      dontList: JSON.stringify(['No misleading comparisons', 'Avoid mocking competitors', 'Do not use unverified specs']) },
    { id: 'tpl-007', title: 'MG 4 Unboxing Experience', description: 'First delivery experience — capture the excitement of getting a new MG 4.', pillar: 'culture', funnelStage: 'purchase', format: 'video', campaign: 'Delivery Day', thumbnail: '🎁',
      doList: JSON.stringify(['Capture customer reaction', 'Show key handover moment', 'Film walkaround highlights', 'Include congratulations']),
      dontList: JSON.stringify(['No revealing customer personal info', 'Avoid rushed filming', 'Do not skip the emotional moments']) },
    { id: 'tpl-008', title: 'Weekend Test Drive Highlights', description: 'Capture the energy of a weekend test drive event at the dealership.', pillar: 'connection', funnelStage: 'awareness', format: 'video', campaign: 'Test Drive Events', thumbnail: '🏎️',
      doList: JSON.stringify(['Show multiple test drives', 'Capture customer reactions', 'Highlight different models', 'Include event atmosphere']),
      dontList: JSON.stringify(['No reckless driving footage', 'Avoid empty car park shots', 'Do not film without consent']) },
    { id: 'tpl-009', title: 'MG ZS Interior Tour — 60 Second Walkthrough', description: 'Quick walkthrough of MG ZS interior features for social media reels.', pillar: 'purpose', funnelStage: 'consideration', format: 'video', campaign: 'Product Deep Dive', thumbnail: '🪑',
      doList: JSON.stringify(['Start with exterior approach', 'Highlight top 5 features', 'Keep under 60 seconds', 'Use smooth transitions']),
      dontList: JSON.stringify(['No dirty car interiors', 'Avoid shaky handheld', 'Do not cover too many features']) },
    { id: 'tpl-010', title: 'Promo Countdown — Limited Offer', description: 'Urgency-driven post for special promotions with countdown timer graphics.', pillar: 'purpose', funnelStage: 'purchase', format: 'image', campaign: 'Monthly Promos', thumbnail: '⏰',
      doList: JSON.stringify(['Clear promo terms visible', 'Include deadline/expiry', 'Add dealer contact info', 'Use brand-approved graphics']),
      dontList: JSON.stringify(['No false urgency', 'Avoid misleading discounts', 'Do not forget terms and conditions']) },
  ];

  for (const t of templates) {
    await db.runAsync(
      `INSERT INTO content_templates (id, title, description, pillar, funnelStage, format, campaign, thumbnail, doList, dontList) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [t.id, t.title, t.description, t.pillar, t.funnelStage, t.format, t.campaign, t.thumbnail, t.doList, t.dontList]
    );
  }

  // ── TASKS ──────────────────────────────────────────────────────
  const tasks = [
    { id: 'task-001', title: 'Create Trendjacking Video — MG ZS', description: 'Use the trending "slip" format to showcase MG ZS. Follow the 4-scene template: Hook → FLP Presence → Context → CTA.', pillar: 'connection', funnelStage: 'awareness', priority: 'high', status: 'assigned', assignedTo: 'flp-001', points: 100, deadline: '2026-03-07' },
    { id: 'task-002', title: 'Customer Testimonial — MG 4 Owner', description: 'Record a short testimonial with a real MG 4 customer. Keep it natural and warm.', pillar: 'culture', funnelStage: 'purchase', priority: 'medium', status: 'in_progress', assignedTo: 'flp-001', points: 150, deadline: '2026-03-10' },
    { id: 'task-003', title: 'EV Charging Tips Video', description: 'Demonstrate how to charge MG EV at home and at public stations. Use Tips & Tricks template.', pillar: 'culture', funnelStage: 'consideration', priority: 'low', status: 'assigned', assignedTo: 'flp-002', points: 120, deadline: '2026-03-14' },
    { id: 'task-004', title: 'Showroom Behind-the-Scenes Carousel', description: 'Take 5-7 photos showing a typical day at your MG dealership. Show real moments.', pillar: 'connection', funnelStage: 'awareness', priority: 'medium', status: 'submitted', assignedTo: 'flp-001', points: 80, deadline: '2026-03-05' },
    { id: 'task-005', title: 'MG 4 Unboxing Video — Delivery Day', description: 'Capture the excitement of a customer receiving their new MG 4. Film the key handover and reaction.', pillar: 'culture', funnelStage: 'purchase', priority: 'high', status: 'assigned', assignedTo: 'flp-003', points: 130, deadline: '2026-03-12' },
    { id: 'task-006', title: 'Weekend Test Drive Event Reel', description: 'Film short clips during the weekend test drive event. Compile into a 30-second reel.', pillar: 'connection', funnelStage: 'awareness', priority: 'medium', status: 'in_progress', assignedTo: 'flp-002', points: 90, deadline: '2026-03-08' },
    { id: 'task-007', title: 'MG ZS Interior Walkthrough', description: 'Create a 60-second interior tour highlighting top features. Use smooth transitions.', pillar: 'purpose', funnelStage: 'consideration', priority: 'medium', status: 'assigned', assignedTo: 'flp-004', points: 110, deadline: '2026-03-15' },
    { id: 'task-008', title: 'Monthly Promo Graphic — March', description: 'Create a promotional graphic for the March special offer. Include all promo details.', pillar: 'purpose', funnelStage: 'purchase', priority: 'high', status: 'assigned', assignedTo: 'flp-003', points: 70, deadline: '2026-03-06' },
  ];

  for (const t of tasks) {
    await db.runAsync(
      `INSERT INTO tasks (id, title, description, pillar, funnelStage, priority, status, assignedTo, points, deadline) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [t.id, t.title, t.description, t.pillar, t.funnelStage, t.priority, t.status, t.assignedTo, t.points, t.deadline]
    );
  }

  // ── CHECKLIST ITEMS ────────────────────────────────────────────
  const checklists: { taskId: string; items: { label: string; done: boolean }[] }[] = [
    { taskId: 'task-001', items: [
      { label: 'Watch template reference video', done: false },
      { label: 'Film hook scene (0-3s)', done: false },
      { label: 'Film FLP presence at showroom', done: false },
      { label: 'Add promo/context overlay', done: false },
      { label: 'Record CTA ending', done: false },
      { label: 'Edit in CapCut with trending audio', done: false },
      { label: 'Submit for review', done: false },
    ]},
    { taskId: 'task-002', items: [
      { label: 'Identify willing customer', done: true },
      { label: 'Brief customer on talking points', done: true },
      { label: 'Film testimonial (under 60s)', done: false },
      { label: 'Edit and add subtitles', done: false },
      { label: 'Submit for review', done: false },
    ]},
    { taskId: 'task-003', items: [
      { label: 'Review template guidelines', done: false },
      { label: 'Film wrong way (hook)', done: false },
      { label: 'Film correct demonstration', done: false },
      { label: 'Explain benefits', done: false },
      { label: 'Add CTA', done: false },
    ]},
    { taskId: 'task-004', items: [
      { label: 'Take opening shot of showroom', done: true },
      { label: 'Capture team interaction moment', done: true },
      { label: 'Photo with customer (with consent)', done: true },
      { label: 'Behind-counter moment', done: true },
      { label: 'Edit in Canva template', done: true },
      { label: 'Submit for review', done: true },
    ]},
    { taskId: 'task-005', items: [
      { label: 'Coordinate with customer and delivery team', done: false },
      { label: 'Film customer arrival and reaction', done: false },
      { label: 'Capture key handover ceremony', done: false },
      { label: 'Film walkaround with customer', done: false },
      { label: 'Edit with upbeat music', done: false },
    ]},
    { taskId: 'task-006', items: [
      { label: 'Arrive early for setup shots', done: true },
      { label: 'Film multiple test drive departures', done: true },
      { label: 'Capture customer reactions', done: false },
      { label: 'Compile into 30-second reel', done: false },
      { label: 'Add event branding overlay', done: false },
    ]},
    { taskId: 'task-007', items: [
      { label: 'Clean car interior thoroughly', done: false },
      { label: 'Plan feature highlight sequence', done: false },
      { label: 'Film exterior approach shot', done: false },
      { label: 'Film top 5 interior features', done: false },
      { label: 'Add text overlays for each feature', done: false },
      { label: 'Keep total under 60 seconds', done: false },
    ]},
    { taskId: 'task-008', items: [
      { label: 'Get promo details from dealer manager', done: false },
      { label: 'Design in Canva using brand template', done: false },
      { label: 'Include terms & conditions', done: false },
      { label: 'Submit for approval', done: false },
    ]},
  ];

  let checklistIdx = 0;
  for (const cl of checklists) {
    for (let i = 0; i < cl.items.length; i++) {
      checklistIdx++;
      await db.runAsync(
        `INSERT INTO task_checklist_items (id, taskId, label, done, sortOrder) VALUES (?, ?, ?, ?, ?)`,
        [`cl-${String(checklistIdx).padStart(3, '0')}`, cl.taskId, cl.items[i].label, cl.items[i].done ? 1 : 0, i]
      );
    }
  }

  // ── SUBMISSIONS ────────────────────────────────────────────────
  const submissions = [
    { id: 'sub-001', taskId: 'task-004', flpId: 'flp-001', flpName: 'Bramanto', title: 'Showroom Vibes at MG Jakarta Selatan', caption: 'Sehari di MG Motor Jakarta Selatan! Dari pagi sampai sore, kita selalu siap bantu kamu pilih mobil impian 🚗✨', status: 'pending', submittedAt: '2026-03-04T10:30:00Z' },
    { id: 'sub-002', taskId: 'task-002', flpId: 'flp-002', flpName: 'Eric', title: 'MG 4 Customer Love Story', caption: 'Customer kita Pak Hendra udah setahun pakai MG 4 dan beliau bilang ini mobil terbaik! 🌟', status: 'approved', feedback: 'Great authentic feel! Keep it up.', socialUrl: 'https://tiktok.com/@mg_jktselatan/123', views: 12500, engagement: 890, leads: 3, submittedAt: '2026-03-02T14:20:00Z', reviewerId: 'dealer-001', reviewedAt: '2026-03-02T18:00:00Z' },
    { id: 'sub-003', taskId: 'task-001', flpId: 'flp-003', flpName: 'Hafis', title: 'ZS Trendjack — Slip & Slide', caption: 'Jatuh bangun gapapa, yang penting jangan jatuh cinta sama MG ZS 😏🔥', status: 'rejected', feedback: 'Hook is too long (5s). Needs to be under 3s. Also, CTA is missing dealer location.', submittedAt: '2026-03-01T09:15:00Z', reviewerId: 'dealer-001', reviewedAt: '2026-03-01T12:00:00Z' },
    { id: 'sub-004', taskId: 'task-006', flpId: 'flp-002', flpName: 'Eric', title: 'Weekend Warriors at MG Jakarta Selatan', caption: 'Weekend test drive seru banget! Banyak yang penasaran sama MG ZS dan MG 4 🏎️', status: 'pending', submittedAt: '2026-03-03T16:00:00Z' },
    { id: 'sub-005', taskId: 'task-003', flpId: 'flp-004', flpName: 'Adi', title: 'Charging Made Easy — MG EV Guide', caption: 'Ga perlu bingung charge mobil EV! Simak tips gampangnya di video ini ⚡', status: 'approved', feedback: 'Very informative! Great educational content.', socialUrl: 'https://tiktok.com/@mg_surabaya/456', views: 8200, engagement: 560, leads: 2, submittedAt: '2026-02-28T11:00:00Z', reviewerId: 'dealer-002', reviewedAt: '2026-02-28T15:00:00Z' },
    { id: 'sub-006', taskId: 'task-005', flpId: 'flp-001', flpName: 'Bramanto', title: 'MG 4 Delivery Day — Pak Surya Edition', caption: 'Moment bahagia Pak Surya terima MG 4 baru! Selamat ya Pak 🎉', status: 'approved', feedback: 'Perfect emotional content. The customer reaction is genuine.', socialUrl: 'https://instagram.com/p/mg_jktselatan_789', views: 15800, engagement: 1200, leads: 5, submittedAt: '2026-02-25T09:00:00Z', reviewerId: 'dealer-001', reviewedAt: '2026-02-25T14:00:00Z' },
  ];

  for (const s of submissions) {
    await db.runAsync(
      `INSERT INTO submissions (id, taskId, flpId, flpName, title, caption, status, feedback, socialUrl, views, engagement, leads, submittedAt, reviewerId, reviewedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [s.id, s.taskId, s.flpId, s.flpName, s.title, s.caption, s.status, s.feedback ?? null, s.socialUrl ?? null, s.views ?? 0, s.engagement ?? 0, s.leads ?? 0, s.submittedAt, s.reviewerId ?? null, s.reviewedAt ?? null]
    );
  }

  // ── ACHIEVEMENTS ───────────────────────────────────────────────
  const achievements = [
    { id: 'ach-001', userId: 'flp-001', type: 'first_post', title: 'First Post!', description: 'Submitted your first content piece', icon: '🎬', pointsAwarded: 50 },
    { id: 'ach-002', userId: 'flp-001', type: 'on_fire', title: 'On Fire!', description: '3 submissions approved in a row', icon: '🔥', pointsAwarded: 100 },
    { id: 'ach-003', userId: 'flp-002', type: 'first_post', title: 'First Post!', description: 'Submitted your first content piece', icon: '🎬', pointsAwarded: 50 },
    { id: 'ach-004', userId: 'flp-003', type: 'first_post', title: 'First Post!', description: 'Submitted your first content piece', icon: '🎬', pointsAwarded: 50 },
  ];

  for (const a of achievements) {
    await db.runAsync(
      `INSERT INTO achievements (id, userId, type, title, description, icon, pointsAwarded) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [a.id, a.userId, a.type, a.title, a.description, a.icon, a.pointsAwarded]
    );
  }

  // ── NOTIFICATIONS ──────────────────────────────────────────────
  const notifications = [
    { id: 'notif-001', userId: 'flp-001', type: 'task_assigned', title: 'New Task Assigned', body: 'You have a new trendjacking video task for MG ZS. Due Mar 7.', relatedId: 'task-001' },
    { id: 'notif-002', userId: 'flp-001', type: 'submission_approved', title: 'Content Approved!', body: 'Your "MG 4 Delivery Day" content has been approved. +150 points!', relatedId: 'sub-006' },
    { id: 'notif-003', userId: 'flp-001', type: 'achievement', title: 'Achievement Unlocked! 🔥', body: 'You earned "On Fire!" — 3 approvals in a row!', relatedId: 'ach-002' },
    { id: 'notif-004', userId: 'flp-002', type: 'task_assigned', title: 'New Task Assigned', body: 'EV Charging Tips Video — Due Mar 14.', relatedId: 'task-003' },
    { id: 'notif-005', userId: 'flp-003', type: 'submission_rejected', title: 'Revision Needed', body: 'Your ZS Trendjack video needs revision. Check the feedback.', relatedId: 'sub-003' },
    { id: 'notif-006', userId: 'dealer-001', type: 'submission_pending', title: 'New Submission to Review', body: 'Bramanto submitted "Showroom Vibes at MG Jakarta Selatan" for review.', relatedId: 'sub-001' },
    { id: 'notif-007', userId: 'dealer-001', type: 'submission_pending', title: 'New Submission to Review', body: 'Eric submitted "Weekend Warriors" for review.', relatedId: 'sub-004' },
  ];

  for (const n of notifications) {
    await db.runAsync(
      `INSERT INTO notifications (id, userId, type, title, body, relatedId) VALUES (?, ?, ?, ?, ?, ?)`,
      [n.id, n.userId, n.type, n.title, n.body, n.relatedId]
    );
  }

  // ── TRAINING MODULES ───────────────────────────────────────────
  const trainingModules = [
    { id: 'train-001', title: 'Platform Onboarding', description: 'Learn how to use the MG Content Hub app — from logging in to submitting your first content.', category: 'onboarding', content: 'Welcome to MG Content Hub! This module covers:\n\n1. **Navigating the App** — Home, Content Bank, Tasks, Scoreboard, Profile\n2. **Understanding Your Tasks** — How tasks are assigned and what the checklist means\n3. **Creating Content** — Using templates, filming tips, and submitting for review\n4. **Tracking Your Progress** — Points, rank, and achievements\n5. **Getting Help** — Where to find guidelines and support', duration: 15, sortOrder: 1 },
    { id: 'train-002', title: 'Content Creation Best Practices', description: 'Master the art of creating engaging automotive content for social media.', category: 'skills', content: 'Key principles for great FLP content:\n\n1. **The 3-Second Rule** — Hook viewers in the first 3 seconds\n2. **Authenticity Over Production** — Real moments beat polished ads\n3. **The 4-Scene Template** — Hook → Presence → Context → CTA\n4. **Lighting & Audio** — Natural light, clear voice, trending sounds\n5. **Captions Matter** — Write in Bahasa Indonesia, keep it conversational\n6. **CTA is King** — Always end with a clear call-to-action', duration: 20, sortOrder: 2 },
    { id: 'train-003', title: 'MG Motor Brand Guidelines', description: 'Understand MG Motor Indonesia brand voice, visual identity, and compliance requirements.', category: 'brand', content: 'MG Motor Brand Standards:\n\n1. **Brand Voice** — Premium yet approachable, innovative yet reliable\n2. **Visual Identity** — MG octagonal badge, red (#AE030E) primary color\n3. **Product Names** — Always use official names: MG ZS, MG 4, MG HS, MG VS\n4. **Do\'s** — Show genuine customer interactions, highlight EV innovation\n5. **Don\'ts** — Never compare negatively with competitors, no unapproved pricing\n6. **Social Media** — Tag @mgmotorid, use #MGMotorIndonesia', duration: 15, sortOrder: 3 },
    { id: 'train-004', title: 'Social Media Strategy', description: 'Optimize your content for maximum reach and engagement across platforms.', category: 'skills', content: 'Platform strategies:\n\n1. **TikTok** — Trending audio, vertical video, 15-60 seconds\n2. **Instagram Reels** — Similar to TikTok but slightly more polished\n3. **Instagram Stories** — Behind-the-scenes, polls, countdown stickers\n4. **Posting Schedule** — Best times: 11am-1pm and 7pm-9pm WIB\n5. **Hashtag Strategy** — Mix branded + trending + niche hashtags\n6. **Engagement** — Reply to every comment within 2 hours', duration: 20, sortOrder: 4 },
    { id: 'train-005', title: 'Customer Engagement & Lead Generation', description: 'Turn social media interactions into showroom visits and test drive bookings.', category: 'skills', content: 'Converting engagement to leads:\n\n1. **DM Response Template** — Quick, friendly, move to WhatsApp\n2. **Lead Qualification** — Hot (ready to buy), Warm (comparing), Cold (browsing)\n3. **Test Drive Invitation** — Always offer weekend test drive\n4. **Follow-up Cadence** — Day 1, Day 3, Day 7 touchpoints\n5. **WhatsApp Business** — Use catalog, quick replies, labels\n6. **Tracking** — Log every lead in the submission social URL', duration: 25, sortOrder: 5 },
  ];

  for (const m of trainingModules) {
    await db.runAsync(
      `INSERT INTO training_modules (id, title, description, category, content, duration, sortOrder) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [m.id, m.title, m.description, m.category, m.content, m.duration, m.sortOrder]
    );
  }

  // Give Bramanto progress on first two modules
  await db.runAsync(
    `INSERT INTO training_progress (id, userId, moduleId, completed, completedAt) VALUES (?, ?, ?, ?, ?)`,
    ['tp-001', 'flp-001', 'train-001', 1, '2026-02-20T10:00:00Z']
  );
  await db.runAsync(
    `INSERT INTO training_progress (id, userId, moduleId, completed, completedAt) VALUES (?, ?, ?, ?, ?)`,
    ['tp-002', 'flp-001', 'train-002', 1, '2026-02-22T14:00:00Z']
  );
}
