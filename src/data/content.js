// Sample content: replace prices, coach names and timetable with your own.

export const plans = [
  {
    name: 'Monthly',
    price: '₹1,999',
    period: 'per month',
    note: 'Pay month to month',
    features: ['Full gym floor access', 'Locker and shower access', 'Free fitness assessment', 'Group classes: 8 per month'],
  },
  {
    name: 'Quarterly',
    price: '₹4,999',
    period: 'for 3 months',
    note: 'Most popular · save ₹1,000',
    featured: true,
    features: ['Everything in Monthly', 'Unlimited group classes', 'Personalised workout plan', 'Monthly progress check-in', 'Basic nutrition guidance'],
  },
  {
    name: 'Annual',
    price: '₹14,999',
    period: 'for 12 months',
    note: 'Best value · save ₹9,000',
    features: ['Everything in Quarterly', '2 personal training sessions', 'Membership freeze up to 30 days', 'Priority class booking', 'Bring a friend once a month'],
  },
];

export const addOns = [
  { name: 'Personal Training', price: '₹6,999 / month', detail: '12 one-to-one sessions' },
  { name: 'Nutrition Coaching', price: '₹1,999 / month', detail: 'Plan + 2 reviews' },
  { name: 'Day Pass', price: '₹399', detail: 'Full access for one day' },
];

export const trainers = [
  { name: 'Arjun Rao', role: 'Head Coach', focus: 'Strength & powerlifting', initials: 'AR', color: '#ff3d2e' },
  { name: 'Meera Iyer', role: 'Senior Coach', focus: 'Weight loss & conditioning', initials: 'MI', color: '#f4f1ea' },
  { name: 'Kabir Shah', role: 'Coach', focus: 'HIIT & functional training', initials: 'KS', color: '#ffb23e' },
  { name: 'Ananya Das', role: 'Yoga Coach', focus: 'Yoga & mobility', initials: 'AD', color: '#7cc4ff' },
];

export const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

// One weekly timetable: [time, class, coach, which days (0 = Monday)]
export const schedule = [
  ['6:00 AM', 'Strength Foundations', 'Arjun', [0, 2, 4]],
  ['6:00 AM', 'HIIT Blast', 'Kabir', [1, 3, 5]],
  ['7:00 AM', 'Yoga & Mobility', 'Ananya', [0, 1, 2, 3, 4, 5, 6]],
  ['8:00 AM', 'Zumba', 'Meera', [1, 3, 5]],
  ['10:00 AM', 'Weight Loss Circuit', 'Meera', [0, 2, 4]],
  ['5:30 PM', 'Functional Fitness', 'Kabir', [0, 1, 2, 3, 4]],
  ['6:30 PM', 'Strength & Power', 'Arjun', [0, 1, 2, 3, 4, 5]],
  ['7:30 PM', 'Zumba', 'Meera', [0, 2, 4]],
  ['7:30 PM', 'Core & Stretch', 'Ananya', [1, 3]],
  ['9:00 AM', 'Weekend Bootcamp', 'Kabir', [6]],
];

export const facilities = [
  { icon: 'barbell', title: 'Strength floor', text: 'Power racks, platforms, Olympic bars and plates up to heavy loads.' },
  { icon: 'bolt', title: 'Functional zone', text: 'Turf track, sleds, kettlebells, ropes, boxes and rowers.' },
  { icon: 'heart', title: 'Cardio deck', text: 'Treadmills, bikes, cross-trainers and stair climbers.' },
  { icon: 'lotus', title: 'Studio', text: 'A calm, mirrored studio for yoga, Zumba and group classes.' },
  { icon: 'shower', title: 'Clean lockers', text: 'Separate changing rooms, lockers and hot showers.' },
  { icon: 'parking', title: 'Easy parking', text: 'Two-wheeler and car parking right outside.' },
];

export const reasons = [
  { icon: 'coach', title: 'Coaches on the floor', text: 'A coach is always on the floor to correct form and answer questions. No one trains lost.' },
  { icon: 'chart', title: 'Plans that progress', text: 'Every member gets a written plan and regular check-ins, so you can see your progress.' },
  { icon: 'clock', title: 'Open early and late', text: 'Open every day from 5 AM to 11 PM, with classes before and after work.' },
  { icon: 'shield', title: 'Clean and safe', text: 'Equipment is cleaned through the day, with well-kept changing rooms and lockers.' },
];

export const faqs = [
  ['Is the first session really free?', 'Yes. Your first session is free and includes a short assessment and a coached workout. Message us on WhatsApp to pick a time.'],
  ['I have never been to a gym. Is that okay?', 'Absolutely. Most of our members started as beginners. Coaches will teach you every exercise and start you at the right level.'],
  ['Do you have separate timings for women?', 'Our gym is open to everyone through the day, and we run women-led group classes. Ask us on WhatsApp for current batch timings.'],
  ['Can I freeze my membership?', 'Annual members can freeze for up to 30 days. Contact the front desk or WhatsApp us before your break.'],
  ['What should I bring?', 'Comfortable workout clothes, clean indoor shoes, a towel and a water bottle. Lockers are available.'],
  ['Do you offer diet plans?', 'Yes. Basic guidance is included in Quarterly and Annual plans, and full nutrition coaching is available as an add-on.'],
];
