// ======================================================================
//  Ready-typed WhatsApp messages. Edit the wording here.
//  *text* shows as bold in WhatsApp. \n starts a new line.
//  Avoid emojis: WhatsApp's links can turn them into "?" symbols.
// ======================================================================
import { site, generalMessage, trialMessage } from './site';

const hi = `Hi ${site.name}!`;

export const messages = {
  // The general message (floating button) and the free-trial message are in src/config/site.js
  // (generalMessage and trialMessage), because the site config uses them directly.
  general: generalMessage,
  trial: trialMessage,

  buddyTrial: `${hi}
We'd like to book a *FREE trial for 2 people* (Buddy Program).

Please share the available slots. We're ready to start together!`,

  join: `${hi}
I'm ready to join FitVolt!

Please share the membership plans and the *launch offer for the first 50 members*. I'd like to lock in my spot.`,

  plan: p => `${hi}
I want to grab the *${p.name} launch offer*
Launch price: *${p.price}* (regular ${p.regular})

Is a spot still available in the first 50 members? I'm ready to join!`,

  planRegular: p => `${hi}
I'd like to join with the *${p.name}* membership (${p.regular})
Please tell me the next steps to get started.`,

  service: name => `${hi}
I'm interested in *${name}*

Could you share how it works and the price? I'd also love to try a free session first.`,

  serviceTrial: name => `${hi}
I'd like to book a *FREE trial* for *${name}*
Please share the available slots.`,

  personalTraining: `${hi}
I'm interested in *personal training* with a coach

Could you share how it works, the pricing, and when I can start?`,

  ptDiet: `${hi}
I'm interested in *personal training* and a *diet plan*

Could you share the details and pricing? I want to get serious about my goal.`,

  hiit: `${hi}
I'd like to try a *HIIT / functional* session for free
When can I come in this week (Mon – Sat)?`,

  reserve: name => `${hi}
I'd like to reserve a slot for *${name}*

What time works today or tomorrow? (Mon – Sat)`,

  planSession: `${hi}
I'd like to plan a workout session
What time works best this week (Mon – Sat)? I'll be there!`,

  visit: `${hi}
I'm planning to visit FitVolt
What's a good time to come in, see the gym and meet a coach?`,

  bmi: (bmi, band) => `${hi}
I checked my BMI on your website: *${bmi}* (${band})

I'd like a coach to help me with a plan for my goal. Can I book a free trial?`,

  blog: title => `${hi}
I just read "${title}" on your website
I have a question for a coach: `,
};
