// Coach names are sample content: replace with your own.

// Launch-offer prices (from the FitVolt launch poster). "regular" is shown crossed out.
export const plans = [
  { name: '1 Month', regular: '₹3,500', price: '₹2,500', perMonth: null, save: '₹1,000' },
  { name: '3 Months', regular: '₹7,500', price: '₹6,000', perMonth: '₹2,000/mo', save: '₹1,500' },
  { name: '6 Months', regular: '₹12,000', price: '₹10,000', perMonth: '~₹1,667/mo', save: '₹2,000' },
  { name: '12 Months', regular: '₹17,000', price: '₹13,000', perMonth: '~₹1,083/mo', save: '₹4,000', best: true },
];

// Benefits every member gets (shown as big tiles on Pricing, Home and Free Trial).
export const benefits = [
  { icon: 'barbell', title: 'Viva Fitness equipment', text: 'Original imported Premium Series machines and free weights.' },
  { icon: 'steam', title: 'Steam bath', text: 'Unwind and loosen tight muscles after training.' },
  { icon: 'snow', title: 'Ice bath', text: 'Cold-plunge recovery so you bounce back faster.' },
  { icon: 'sparkle', title: 'Hygienic & spotless', text: 'Clean, sanitised equipment and changing rooms.' },
  { icon: 'buddy', title: 'Buddy Program', text: 'Train with a partner and stay consistent together.' },
  { icon: 'mountain', title: 'Trekking & box cricket', text: 'Community events and fun beyond the gym floor.' },
  { icon: 'coach', title: 'Coach guidance', text: 'Help with form, workouts and your goal, every visit.' },
  { icon: 'clock', title: '5 AM – 11 PM', text: 'Open Monday to Saturday. Train when it suits you.' },
];

export const trainers = [
  { name: 'Arjun Rao', role: 'Head Coach', focus: 'Strength & powerlifting', initials: 'AR', color: '#ff7a1a' },
  { name: 'Meera Iyer', role: 'Senior Coach', focus: 'Weight loss & conditioning', initials: 'MI', color: '#f4f1ea' },
  { name: 'Kabir Shah', role: 'Coach', focus: 'HIIT & functional training', initials: 'KS', color: '#ffb23e' },
  { name: 'Ananya Das', role: 'Yoga Coach', focus: 'Yoga & mobility', initials: 'AD', color: '#7cc4ff' },
];

export const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const OPEN_DAYS = [0, 1, 2, 3, 4, 5]; // Monday–Saturday (Sunday off)

// Activities run Monday to Saturday. There is no fixed timetable: timing is arranged as members come in.
export const activities = [
  { icon: 'barbell', name: 'Strength Training', text: 'Barbells, dumbbells and Viva machines with a coach on hand.' },
  { icon: 'coach', name: 'Personal Training', text: 'One-to-one sessions at a time you fix with your coach.' },
  { icon: 'bolt', name: 'HIIT & Functional', text: 'Fast circuits with ropes, kettlebells and bodyweight drills.' },
  { icon: 'flame', name: 'Weight Loss Circuit', text: 'Fat-burning workouts mixing strength and cardio.' },
  { icon: 'lotus', name: 'Yoga & Mobility', text: 'Flexibility, posture and breathing work.' },
  { icon: 'music', name: 'Zumba', text: 'Music-driven dance cardio, beginner friendly.' },
  { icon: 'group', name: 'Core & Stretch', text: 'Abs, back and stretching to finish strong.' },
  { icon: 'snow', name: 'Steam & Ice Bath', text: 'Recovery before or after your workout.' },
];

export const facilities = [
  { icon: 'barbell', title: 'Viva Fitness equipment', text: 'Original imported Viva Fitness Premium Series machines, racks and free weights.' },
  { icon: 'steam', title: 'Steam bath', text: 'Relax tired muscles and unwind after a hard session.' },
  { icon: 'snow', title: 'Ice bath', text: 'Cold-plunge recovery to help you bounce back for the next workout.' },
  { icon: 'sparkle', title: 'Hygienic & spotless', text: 'Equipment, floors and changing rooms kept clean and sanitised.' },
  { icon: 'buddy', title: 'Buddy Program', text: 'Train with a partner, keep each other consistent and push harder together.' },
  { icon: 'mountain', title: 'Trekking & box cricket', text: 'Trekking trips, box cricket and more: fitness and fun beyond the gym floor.' },
];

export const reasons = [
  { icon: 'barbell', title: 'Premium imported equipment', text: 'Original Viva Fitness Premium Series machines that feel smooth, safe and solid.' },
  { icon: 'snow', title: 'Steam & ice bath', text: 'Proper recovery built in, so you train harder and feel better.' },
  { icon: 'coach', title: 'Coaches on the floor', text: 'Help with form, plans and motivation whenever you train.' },
  { icon: 'clock', title: 'Open 5 AM – 11 PM', text: 'Monday to Saturday, with sessions arranged around your time.' },
];

export const faqs = [
  ['Is the first session really free?', 'Yes. Your first session is free and includes a short assessment and a coached workout. Message us on WhatsApp to pick a time.'],
  ['I have never been to a gym. Is that okay?', 'Absolutely. Most of our members started as beginners. Coaches will teach you every exercise and start you at the right level.'],
  ['Is the gym good for women?', 'Absolutely. FitVolt is clean, safe and welcoming for everyone, with Zumba and yoga classes. Ask us on WhatsApp for batch timings.'],
  ['Is the launch offer still available?', 'The launch prices are for the first 50 members only. Message us on WhatsApp to check if spots are left.'],
  ['Can I use the steam bath and ice bath?', 'Yes, recovery is part of the FitVolt experience. Ask our team for timings when you visit.'],
  ['What should I bring?', 'Comfortable workout clothes, clean indoor shoes, a towel and a water bottle. Lockers are available.'],
  ['Do you offer diet plans?', 'Yes. Ask a coach about diet guidance and workout plans that fit your goal.'],
  ['What is the Buddy Program?', 'Join and train with a friend or partner. Ask us on WhatsApp for current Buddy Program details.'],
];
