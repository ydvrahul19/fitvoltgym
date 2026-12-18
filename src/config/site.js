// ======================================================================
//  EDIT THIS FILE to change your gym's name, contact details and timings.
//  Everything on the website reads from here.
// ======================================================================
export const site = {
  name: 'FitVolt Gym',
  shortName: 'FitVolt',
  tagline: 'Train hard. Recover smart. Get stronger every week.',
  description:
    'FitVolt Gym in Kanakpura, Jaipur: a spacious gym with modern equipment, strength training, personal training, Zumba, yoga and group classes. Open 5 AM to 11 PM daily. Book a free trial on WhatsApp.',

  // WhatsApp and phone. Use the full number with country code and no + or spaces,
  // e.g. India: 91 + 10-digit mobile number.
  whatsapp: '918094285616',
  phone: '+91 80942 85616',           // Shown on the site and used for the Call button
  email: '',                          // Add your email to show it on the site, e.g. 'hello@fitvoltgym.in'

  address: {
    line1: 'P.No 366, Vaishali West Rd, near Amaltas Apartment',
    line2: 'Kanakpura, Jaipur, Rajasthan 302034',
    city: 'Jaipur',
    region: 'Rajasthan',
    pin: '302034',
    mapQuery: 'FitVolt Gym, P.No 366, Vaishali West Rd, Kanakpura, Jaipur 302034', // What Google Maps searches for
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

const digits = s => String(s).replace(/\D/g, '');

// Builds a WhatsApp chat link with a ready-typed message.
export function whatsappLink(message = `Hi ${site.name}! I'd like to know more about memberships.`) {
  return `https://wa.me/${digits(site.whatsapp)}?text=${encodeURIComponent(message)}`;
}

export const callLink = () => `tel:${String(site.phone).trim().startsWith('+') ? '+' : ''}${digits(site.phone)}`;

export const trialMessage = `Hi ${site.name}! I'd like to book a FREE trial session. Please share available slots.`;
