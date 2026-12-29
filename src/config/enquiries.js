// ======================================================================
//  EDIT THIS FILE to change the dropdown options in the enquiry sheet.
//  Each option has a colour: [text colour, background colour].
// ======================================================================

export const enquiryIdPrefix = 'FV-';      // Enquiry IDs look like FV-001, FV-002 ...

export const options = {
  gender: [
    ['Male', '#3949ab', '#e3e7fb'],
    ['Female', '#c2185b', '#fde4ef'],
    ['Other', '#555', '#eee'],
  ],
  leadSource: [
    ['Walk-in', '#3949ab', '#e3e7fb'],
    ['Instagram', '#c2185b', '#fde4ef'],
    ['Referral', '#fff', '#5c6bc0'],
    ['Google', '#555', '#eceff1'],
    ['Website', '#14161a', '#ffffff'],
    ['Phone Call', '#c2185b', '#fde4ef'],
    ['WhatsApp', '#1b5e20', '#dcf5e3'],
    ['Facebook', '#3949ab', '#e3e7fb'],
    ['Other', '#555', '#eee'],
  ],
  goal: [
    ['Muscle Gain', '#fff', '#5c6bc0'],
    ['Weight Loss', '#3949ab', '#e3e7fb'],
    ['Strength & Conditioning', '#fff', '#b07ab0'],
    ['General Fitness', '#555', '#eceff1'],
    ['Personal Training', '#c2185b', '#fde4ef'],
  ],
  plan: [
    ['Monthly', '#14161a', '#f1f3f8'],
    ['Quarterly', '#14161a', '#e8ebf6'],
    ['Half-Yearly', '#fff', '#5c6bc0'],
    ['Annual', '#14161a', '#ffffff'],
    ['PT Package', '#c2185b', '#fde4ef'],
  ],
  batch: [
    ['Morning (6 AM - 10 AM)', '#3949ab', '#e3e7fb'],
    ['Afternoon (12 PM - 4 PM)', '#3949ab', '#e3e7fb'],
    ['Evening (5 PM - 9 PM)', '#fff', '#5c6bc0'],
    ['Flexible', '#14161a', '#f1f3f8'],
  ],
  trial: [
    ['No', '#555', '#eceff1'],
    ['Yes', '#14161a', '#ffd666'],
    ['Completed', '#fff', '#2fb36b'],
  ],
  status: [
    ['New', '#3949ab', '#eef0fb'],
    ['Contacted', '#14161a', '#e8ebf6'],
    ['Follow-up', '#14161a', '#ffd666'],
    ['Trial Scheduled', '#fff', '#5c6bc0'],
    ['Converted', '#fff', '#2fb36b'],
    ['Not Interested', '#fff', '#e25858'],
  ],
};

// Staff names offered in "Assigned Staff" (you can also type a new name).
export const staffNames = ['Rohan', 'Sneha', 'Arjun'];

export const CLOSED = ['Converted', 'Not Interested'];

export const alertStyle = {
  Overdue: ['#fff', '#e25858'],
  'Due Today': ['#14161a', '#ffd666'],
  Upcoming: ['#fff', '#2fb36b'],
  Closed: ['#777', '#eceff1'],
  '': ['#777', '#fff'],
};

// Follow-up alert, worked out from the status and the next follow-up date.
export function followUpAlert(e, today) {
  if (CLOSED.includes(e.status)) return 'Closed';
  if (!e.nextFollowUp) return '';
  if (e.nextFollowUp < today) return 'Overdue';
  if (e.nextFollowUp === today) return 'Due Today';
  return 'Upcoming';
}

// Columns, in sheet order. key, label, type, required, width (px)
export const columns = [
  { key: 'enquiryId', label: 'Enquiry ID', type: 'id', req: true, w: 90 },
  { key: 'date', label: 'Enquiry Date', type: 'date', req: true, w: 120 },
  { key: 'name', label: 'Full Name', type: 'text', req: true, w: 160 },
  { key: 'phone', label: 'Phone Number', type: 'phone', req: true, w: 130 },
  { key: 'email', label: 'Email', type: 'email', w: 200 },
  { key: 'gender', label: 'Gender', type: 'select', w: 100 },
  { key: 'age', label: 'Age', type: 'number', w: 64 },
  { key: 'leadSource', label: 'Lead Source', type: 'select', req: true, w: 120 },
  { key: 'goal', label: 'Fitness Goal', type: 'select', req: true, w: 180 },
  { key: 'plan', label: 'Interested Plan', type: 'select', req: true, w: 130 },
  { key: 'batch', label: 'Preferred Batch', type: 'select', w: 190 },
  { key: 'staff', label: 'Assigned Staff', type: 'staff', w: 120 },
  { key: 'trial', label: 'Trial Booked', type: 'select', w: 110 },
  { key: 'nextFollowUp', label: 'Next Follow-up', type: 'date', w: 130 },
  { key: 'status', label: 'Enquiry Status', type: 'select', req: true, w: 150 },
  { key: 'alert', label: 'Follow-up Alert', type: 'alert', w: 110 },
  { key: 'notes', label: 'Notes', type: 'text', w: 240 },
];
