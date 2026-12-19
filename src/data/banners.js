// Home page banner slides (auto-scrolls). To use your own gym photos, put them in /public/images
// (e.g. banner-1.jpg) and set image: '/images/banner-1.jpg'.
// Current photos are free stock photos from Pexels (pexels.com/license: free for commercial use).
const px = (id, w) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;
const photo = id => ({ src: px(id, 1920), srcSet: [960, 1440, 1920, 2560].map(w => `${px(id, w)} ${w}w`).join(', ') });

export const banners = [
  {
    ...photo(6628962),
    alt: 'Barbell and kettlebell on a gym floor',
    kicker: 'Strength training',
    lines: ['Built stronger.', 'Every week.'],
    text: 'Coached lifting, real programs and a crew that pushes you, from your very first session.',
    cta: { label: 'Book a free trial', message: 'trial' },
    link: { href: '/services/strength-training', label: 'Strength programs' },
  },
  {
    ...photo(3888405),
    alt: 'Man training on a gym machine',
    kicker: 'Personal training',
    lines: ['Your coach.', 'Your plan.'],
    text: 'One-to-one sessions built around your body, your goal and your schedule.',
    cta: { label: 'Ask about PT', message: "I'd like to know more about personal training." },
    link: { href: '/services/personal-training', label: 'How it works' },
  },
  {
    ...photo(9545914),
    alt: 'Functional training zone with rowers, ski machines and ropes',
    kicker: 'HIIT & functional',
    lines: ['Sweat more.', 'Stress less.'],
    text: 'Rowers, ropes, kettlebells and sleds in fast, fun, coach-led circuits.',
    cta: { label: 'Try a class free', message: "I'd like to try a HIIT / functional class." },
    link: { href: '/schedule', label: 'See activities' },
  },
  {
    ...photo(32695898),
    alt: 'Two women resting between sets in a gym',
    kicker: 'Everyone belongs',
    lines: ['Strong is', 'for everyone.'],
    text: 'Friendly coaches, Zumba and yoga classes, and a welcoming floor for every age and level.',
    cta: { label: 'Join FitVolt', message: "I'd like to join. Please share membership details." },
    link: { href: '/pricing', label: 'See plans' },
  },
  {
    ...photo(40006615),
    alt: 'Woman running on a treadmill in a bright gym',
    kicker: 'Open Mon – Sat, 5 AM – 11 PM',
    lines: ['Train on', 'your time.'],
    text: 'Early morning or late night, Monday to Saturday in Kanakpura, Jaipur. Sessions are arranged around you.',
    cta: { label: 'WhatsApp us', message: "I'd like to visit the gym. What's the best time to come?" },
    link: { href: '/contact', label: 'Get directions' },
  },
];
