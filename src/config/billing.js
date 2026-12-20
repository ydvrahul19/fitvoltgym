// ======================================================================
//  EDIT THIS FILE to change what is printed on member bills.
// ======================================================================
import { site } from './site';

export const billing = {
  company: 'FitVolt Gym',                 // Name at the top of the bill and above the signature
  invoicePrefix: 'FV-',                   // Bill numbers look like FV-1001, FV-1002 ...
  firstNumber: 1001,                      // Number of the very first bill
  phone: site.phone,
  email: site.email,
  website: 'www.fitvoltgym.com',
  address: [site.address.line1, site.address.line2],
  gstin: '',                              // Add your GSTIN here to print it on bills (optional)
  methods: ['Cash', 'Card'],
  terms: [
    'No refund · No extension · No transfer.',
    'Membership is personal and valid only from the start date to the expiry date shown on this bill.',
    'Please carry clean indoor shoes and follow the gym rules and the coaches\u2019 instructions.',
    'This is a computer-generated bill and does not need a physical signature.',
  ],
};

// Plans offered in the "Plan" dropdown. Price = launch price, regular = normal price.
// When a plan is picked, the bill shows the regular price with the launch discount,
// just like the sample bill. Change these numbers any time.
export const billPlans = [
  { id: '1m', label: '1 Month Membership', months: 1, regular: 3500, price: 2500 },
  { id: '3m', label: '3 Months Membership', months: 3, regular: 7500, price: 6000 },
  { id: '6m', label: '6 Months Membership', months: 6, regular: 12000, price: 10000 },
  { id: '12m', label: '12 Months Membership', months: 12, regular: 17000, price: 13000 },
];
