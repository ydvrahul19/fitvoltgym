// Programs / services. Each one gets its own page at /services/<slug>.
export const services = [
  {
    slug: 'strength-training',
    icon: 'barbell',
    name: 'Strength Training',
    short: 'Build real strength with barbells, dumbbells and smart progressive programming.',
    intro:
      'Our strength floor is equipped with original imported Viva Fitness Premium Series machines and free weights, built around the basics that work: squats, deadlifts, presses and rows. Coaches teach you the technique, then plan your weights week by week so you keep getting stronger without guesswork.',
    benefits: ['Coached technique on every main lift', 'A written plan that progresses every week', 'Free weights, racks and platforms', 'Monthly strength check-ins'],
    who: 'Beginners who want to learn to lift safely, and regular lifters who have stopped making progress.',
    duration: '60 min sessions',
  },
  {
    slug: 'personal-training',
    icon: 'coach',
    name: 'Personal Training',
    short: 'One-to-one coaching built around your body, your goals and your schedule.',
    intro:
      'Work with a dedicated coach who designs every session for you. We start with an assessment of movement, strength and lifestyle, then build a plan that fits your week and adjust it as you progress.',
    benefits: ['Full fitness assessment on day one', 'Sessions planned only for you', 'Nutrition and habit guidance', 'Progress tracking every 4 weeks'],
    who: 'Anyone who wants faster results, more accountability, or help working around a past injury (with your doctor’s go-ahead).',
    duration: '45 or 60 min sessions',
  },
  {
    slug: 'weight-loss',
    icon: 'flame',
    name: 'Weight Loss Program',
    short: 'A structured 12-week plan combining training, steps and simple eating habits.',
    intro:
      'Lasting fat loss comes from consistency, not crash diets. This program blends strength work, conditioning and daily habits you can keep, with weekly check-ins so you never feel lost.',
    benefits: ['Three coached sessions every week', 'Simple, Indian-friendly meal guidance', 'Weekly weigh-ins and measurements', 'Small group for motivation'],
    who: 'People who want to lose fat steadily and keep it off.',
    duration: '12 weeks',
  },
  {
    slug: 'hiit-functional',
    icon: 'bolt',
    name: 'HIIT & Functional',
    short: 'High-energy circuits that build stamina, speed and full-body conditioning.',
    intro:
      'Fast, varied and tough. Kettlebells, sleds, battle ropes, rowers and bodyweight drills come together in short intervals that push your fitness up quickly. Every move can be scaled to your level.',
    benefits: ['New workout every class', 'Scaled options for every level', 'Burns a lot of energy in less time', 'Great team atmosphere'],
    who: 'Busy people who want an efficient, intense workout.',
    duration: '45 min classes',
  },
  {
    slug: 'recovery-wellness',
    icon: 'snow',
    name: 'Recovery & Wellness',
    short: 'Steam bath and ice bath to relax, recover and come back stronger.',
    intro:
      'Training breaks you down; recovery builds you back up. FitVolt has a steam bath to relax tight muscles and an ice bath for cold-plunge recovery, so you feel fresher for your next session.',
    benefits: ['Steam bath for relaxation', 'Ice bath for cold-plunge recovery', 'Clean, hygienic facilities', 'Great after heavy or long sessions'],
    who: 'Every member, especially if you train hard or often. If you have a heart condition or blood-pressure issues, check with your doctor before using the steam or ice bath.',
    duration: 'Before or after training',
  },
  {
    slug: 'yoga-mobility',
    icon: 'lotus',
    name: 'Yoga & Mobility',
    short: 'Improve flexibility, posture and recovery with guided yoga and mobility work.',
    intro:
      'Strong bodies also need to move well. Our yoga and mobility classes open up tight hips, shoulders and backs, improve breathing and help you recover between harder training days.',
    benefits: ['Better flexibility and posture', 'Breathing and relaxation practice', 'Helps recovery from heavy training', 'Suitable for complete beginners'],
    who: 'Everyone, especially desk workers and lifters.',
    duration: '60 min classes',
  },
  {
    slug: 'zumba-cardio',
    icon: 'music',
    name: 'Zumba & Dance Cardio',
    short: 'Fun, music-driven cardio classes that feel more like a party than a workout.',
    intro:
      'Dance your way to better fitness. Easy-to-follow routines, great music and a friendly group make it easy to show up and sweat, even on days you don’t feel like training.',
    benefits: ['No dance experience needed', 'Great for heart health and stamina', 'Very social and fun', 'Timing arranged to suit you'],
    who: 'Anyone who wants cardio that never feels boring.',
    duration: '45 min classes',
  },
  {
    slug: 'nutrition-coaching',
    icon: 'leaf',
    name: 'Nutrition Coaching',
    short: 'Practical eating plans that fit Indian meals, your routine and your goal.',
    intro:
      'Training works best with the right fuel. We help you understand portions, protein and daily habits, using the food you already eat at home, with regular reviews to keep you on track.',
    benefits: ['Plan built around home-cooked food', 'Vegetarian and non-vegetarian options', 'Fortnightly reviews', 'No extreme diets'],
    who: 'Anyone who wants their food to support their training.',
    duration: 'Monthly plan',
  },
  {
    slug: 'group-classes',
    icon: 'group',
    name: 'Group Classes',
    short: 'Coached group sessions Monday to Saturday, from strength circuits to core and stretch.',
    intro:
      'Train with a crew. There’s no rigid timetable: sessions are arranged as members come in, Monday to Saturday, so you can train at the time that suits you and still get expert guidance and a great atmosphere.',
    benefits: ['Sessions Monday to Saturday, 5 AM – 11 PM', 'Coach-led and beginner friendly', 'Timing arranged as members come in', 'Train with a motivated community'],
    who: 'People who love training with others.',
    duration: '45–60 min classes',
  },
];

export const getService = slug => services.find(s => s.slug === slug);
