// ======================================================================
//  EDIT THIS FILE to change your gym's name, contact details and timings.
//  Everything on the website reads from here.
// ======================================================================
export const site = {
  name: 'FitVolt Gym',
  shortName: 'FitVolt',
  tagline: 'Power & Strength. Train hard, recover smart, get stronger every week.',
  description:
    'FitVolt Gym in Kanakpura, Jaipur: a spacious gym with modern equipment, strength training, personal training, Zumba, yoga and group classes. Open every day, 5 AM to 11 PM. Book a free trial on WhatsApp.',

  // WhatsApp and phone. Use the full number with country code and no + or spaces,
  // e.g. India: 91 + 10-digit mobile number.
  whatsapp: '917300408437',
  whatsappDisplay: '+91 73004 08437',
  phone: '+91 73004 08437',           // Gym mobile: shown on the site and used for the Call buttons
  email: '',                          // Add your email to show it on the site, e.g. 'hello@fitvoltgym.in'

  address: {
    line1: 'P.No 366, Vaishali West Rd, near Amaltas Apartment',
    line2: 'Kanakpura, Jaipur, Rajasthan 302034',
    city: 'Jaipur',
    region: 'Rajasthan',
    pin: '302034',
    mapQuery: 'FitVolt Gym, P.No 366, Vaishali West Rd, Kanakpura, Jaipur 302034',
    mapLink: 'https://maps.app.goo.gl/TGMgbzd8Hb72hCoe9',  // "Get directions" button
    // Google Maps embed (from Google Maps → Share → Embed a map → copy only the src="..." value)
    mapEmbed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3557.5802325280156!2d75.69696347588592!3d26.916814076644442!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x396c4da38ce558ed%3A0x7af4103ac7bba23d!2sFitVolt%20Gym!5e0!3m2!1sen!2sin!4v1797666706230!5m2!1sen!2sin',
  },

  hours: [
    { days: 'Monday to Sunday', time: '5:00 AM – 11:00 PM' },
  ],

  social: {
    instagram: 'https://instagram.com/',
    youtube: 'https://youtube.com/',
    facebook: 'https://facebook.com/',
  },
};

// Message for the floating WhatsApp button and other general buttons.
export const generalMessage = `Hi ${site.name}!\nI found you on your website and I'm interested in joining\n\nCould you please share:\n• Membership plans & the launch offer\n• A good time to visit the gym\n\nLooking forward to hearing from you!`;

const digits = s => String(s).replace(/\D/g, '');

// Builds a WhatsApp chat link with a ready-typed message.
export function whatsappLink(message = generalMessage) {
  // api.whatsapp.com directly: the wa.me short link redirects and can garble special characters
  return `https://api.whatsapp.com/send?phone=${digits(site.whatsapp)}&text=${encodeURIComponent(message)}`;
}

export const callLink = () => `tel:${String(site.phone).trim().startsWith('+') ? '+' : ''}${digits(site.phone)}`;

// Message for every "Free trial" button.
export const trialMessage = `Hi ${site.name}!\nI'd like to book my *FREE trial session*\n\nPlease share the available slots. Excited to train with you!`;

// Launch offer shown in the top bar, pricing and free-trial pages. Set active: false to hide it.
export const launchOffer = { active: true, title: 'Launch offer', text: 'First 50 members only', maxSave: '₹4,000' };
