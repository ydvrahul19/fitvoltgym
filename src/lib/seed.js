// Two sample gym posts, added to the blog once. Edit or delete them from /admin.
const uri = s => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);

const cover1 = uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630"><rect width="1200" height="630" fill="#111214"/><path d="M0 630L520 0h280L280 630z" fill="#ff7a1a"/><g transform="translate(600 330)"><rect x="-430" y="-14" width="860" height="28" rx="6" fill="#d9d6cf"/><rect x="-360" y="-120" width="56" height="240" rx="10" fill="#f4f1ea"/><rect x="-300" y="-95" width="40" height="190" rx="8" fill="#f4f1ea"/><rect x="304" y="-120" width="56" height="240" rx="10" fill="#f4f1ea"/><rect x="260" y="-95" width="40" height="190" rx="8" fill="#f4f1ea"/><rect x="-440" y="-24" width="40" height="48" rx="6" fill="#8b8880"/><rect x="400" y="-24" width="40" height="48" rx="6" fill="#8b8880"/></g><text x="80" y="560" font-family="Impact,Arial Black,sans-serif" font-size="88" fill="#f4f1ea">FIRST 30 DAYS</text></svg>`);

const cover2 = uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630"><rect width="1200" height="630" fill="#f4f1ea"/><circle cx="880" cy="320" r="230" fill="#111214"/><circle cx="880" cy="320" r="190" fill="#f4f1ea"/><path d="M760 300q120-140 240 0q-20 120-120 130q-100-10-120-130z" fill="#ff7a1a"/><circle cx="830" cy="250" r="40" fill="#ffb23e"/><path d="M900 230q50-40 90 10q-30 40-90-10z" fill="#4c9a52"/><rect x="590" y="140" width="22" height="360" rx="11" fill="#111214"/><rect x="1150" y="140" width="22" height="360" rx="11" fill="#111214"/><text x="70" y="250" font-family="Impact,Arial Black,sans-serif" font-size="96" fill="#111214">FUEL</text><text x="70" y="350" font-family="Impact,Arial Black,sans-serif" font-size="96" fill="#ff7a1a">YOUR</text><text x="70" y="450" font-family="Impact,Arial Black,sans-serif" font-size="96" fill="#111214">TRAINING</text></svg>`);

export const SAMPLES = [
  {
    id: 'gym-beginner-mistakes',
    title: '5 mistakes beginners make in their first month at the gym',
    excerpt: 'Starting is the hardest part. Avoid these common mistakes and your first month will set you up for a strong year.',
    category: 'Training',
    author: 'FitVolt Coaches',
    cover: cover1,
    status: 'published',
    date: '2026-12-15',
    updated: 1765800000000,
    content: `<p>Walking into a gym for the first time can feel overwhelming. The good news: most early problems come from a handful of habits that are easy to fix. Here are the five we see most often, and what to do instead.</p>
<h2>1. Doing too much, too soon</h2><p>Training hard every day in week one usually ends in heavy soreness and skipped sessions in week two. Start with <strong>three full-body sessions a week</strong> and add more once your body adapts.</p>
<h2>2. Skipping the warm-up</h2><p>Five to ten minutes of light cardio and mobility prepares your joints and makes your first working sets feel much better.</p>
<h2>3. Copying random workouts</h2><p>Jumping between videos means you never repeat anything long enough to improve. Follow one simple plan for at least six weeks.</p>
<blockquote>Consistency beats intensity. The best plan is the one you actually follow.</blockquote>
<h2>4. Ego lifting</h2><p>Lifting more than you can control is the fastest way to get hurt. Learn the movement with lighter weights, then add load slowly.</p>
<h2>5. Ignoring sleep and food</h2><ul><li>Aim for 7–8 hours of sleep.</li><li>Include a protein source in every meal.</li><li>Drink enough water through the day.</li></ul>
<h3>Your first-month checklist</h3><ol><li>Book a free assessment with a coach.</li><li>Train three times a week.</li><li>Write down your weights.</li><li>Review progress after four weeks.</li></ol>
<p style="text-align:center"><em>Want a coach to build your first plan? Message us on WhatsApp for a free trial.</em></p>`,
  },
  {
    id: 'gym-pre-post-workout-food',
    title: 'What to eat before and after a workout',
    excerpt: 'Simple, home-style food ideas to give you energy for training and help you recover afterwards.',
    category: 'Nutrition',
    author: 'FitVolt Coaches',
    cover: cover2,
    status: 'published',
    date: '2026-12-10',
    updated: 1765400000000,
    content: `<p>You don’t need fancy supplements to train well. A little planning around your workout makes a big difference to how you feel and how you recover.</p>
<h2>Before training (1–2 hours before)</h2><p>Choose something with easy-to-digest carbohydrates and a little protein:</p><ul><li>Banana with a handful of peanuts</li><li>Poha or upma with a glass of buttermilk</li><li>Two idlis with sambar</li><li>Toast with peanut butter</li></ul>
<h3>Training early in the morning?</h3><p>A banana or a few dates 20–30 minutes before is usually enough. Have a proper breakfast afterwards.</p>
<h2>After training (within 1–2 hours)</h2><p>Focus on <strong>protein</strong> to help your muscles recover, plus carbohydrates to refill energy:</p><ul><li>Paneer or egg bhurji with roti</li><li>Dal, rice and curd</li><li>Chicken or soya curry with rice</li><li>Sprouts chaat with a glass of milk</li></ul>
<blockquote>Eat real food, eat enough protein, and stay consistent. That covers most of it.</blockquote>
<h2>Don’t forget water</h2><p>Sip water through your session, more on hot days. If you have a medical condition, check with your doctor before changing your diet.</p>
<p style="text-align:center"><em>Ask about our Nutrition Coaching for a plan built around your meals.</em></p>`,
  },
];

// The previous blog's untouched sample posts, removed once on upgrade.
export const OLD_SAMPLES = [
  { id: 'sample-format', updated: 1765500000000 },
  { id: 'sample-coorg', updated: 1765499999999 },
];
