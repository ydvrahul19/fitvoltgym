// Builds the member bill PDF (A4) in FitVolt colours. Used by the portal and the share link.
import path from 'node:path';
import { Document, Page, View, Text, Image, Font, StyleSheet, renderToBuffer } from '@react-pdf/renderer';
import { billing } from '@/config/billing';
import { totals } from './bills';

const F = f => path.join(process.cwd(), 'src', 'fonts', f);
Font.register({
  family: 'Poppins',
  fonts: [
    { src: F('Poppins_400Regular.ttf'), fontWeight: 400 },
    { src: F('Poppins_500Medium.ttf'), fontWeight: 500 },
    { src: F('Poppins_600SemiBold.ttf'), fontWeight: 600 },
    { src: F('Poppins_700Bold.ttf'), fontWeight: 700 },
  ],
});
Font.register({ family: 'Anton', src: F('Anton_400Regular.ttf') });
Font.registerHyphenationCallback(w => [w]);

const ORANGE = '#ff7a1a', DARK = '#14161a', GREY = '#6b7078', LINE = '#e6e7ea', SOFT = '#fff4ec';

export const inr = n => '₹ ' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const amt = n => Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const dmy = d => (d ? d.split('-').reverse().join('-') : '—');
const MONTHS = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];
const DAYS = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
const ord = n => n + ((n % 100 >= 11 && n % 100 <= 13) ? 'TH' : ({ 1: 'ST', 2: 'ND', 3: 'RD' }[n % 10] || 'TH'));
function longDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return [DAYS[wd], `${ord(d)} ${MONTHS[m - 1]}, ${y}`];
}

const s = StyleSheet.create({
  page: { fontFamily: 'Poppins', fontSize: 9, color: DARK, paddingBottom: 58 },
  bar: { height: 6, backgroundColor: ORANGE },
  body: { paddingHorizontal: 40, paddingTop: 26 },
  row: { flexDirection: 'row' },
  between: { flexDirection: 'row', justifyContent: 'space-between' },
  logo: { width: 58, height: 58, marginRight: 12 },
  brand: { fontFamily: 'Anton', fontSize: 20, letterSpacing: 0.6, color: DARK },
  small: { fontSize: 8.5, color: GREY, lineHeight: 1.45 },
  title: { fontFamily: 'Anton', fontSize: 36, color: ORANGE, letterSpacing: 3, textAlign: 'right' },
  meta: { fontSize: 9, textAlign: 'right', marginTop: 2 },
  b: { fontWeight: 600 },
  label: { fontSize: 7.5, letterSpacing: 1.4, color: GREY, fontWeight: 600, marginBottom: 5 },
  name: { fontSize: 13, fontWeight: 700, color: ORANGE, marginBottom: 3 },
  chip: { marginTop: 6, alignSelf: 'flex-start', backgroundColor: DARK, color: '#fff', fontSize: 8.5, fontWeight: 600, paddingVertical: 3, paddingHorizontal: 8, borderRadius: 3 },
  due: { fontSize: 22, fontWeight: 700, textAlign: 'right' },
  th: { flexDirection: 'row', backgroundColor: DARK, color: '#fff', fontSize: 7.5, fontWeight: 600, letterSpacing: 0.8, paddingVertical: 7, paddingHorizontal: 8, borderRadius: 3 },
  tr: { flexDirection: 'row', paddingVertical: 9, paddingHorizontal: 8, borderBottomWidth: 1, borderBottomColor: LINE, fontSize: 9 },
  c1: { width: 26 }, c2: { flex: 1, paddingRight: 8 }, c3: { width: 72, textAlign: 'center' }, c4: { width: 72, textAlign: 'center' }, c5: { width: 80, textAlign: 'right' },
  box: { backgroundColor: SOFT, borderRadius: 4, padding: 12, width: 220 },
  kv: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5, borderBottomWidth: 1, borderBottomColor: LINE },
  grand: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, marginTop: 4, borderTopWidth: 2, borderTopColor: ORANGE },
  stamp: { marginTop: 12, alignSelf: 'flex-start', borderWidth: 1.5, borderRadius: 4, paddingVertical: 3, paddingHorizontal: 10, fontSize: 10, fontWeight: 700, letterSpacing: 1.5 },
  sign: { marginTop: 28, alignSelf: 'flex-end', width: 200, alignItems: 'center' },
  signName: { fontFamily: 'Anton', fontSize: 13, letterSpacing: 0.8, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: GREY, width: '100%', textAlign: 'center' },
  terms: { marginTop: 22, fontSize: 8, color: GREY, lineHeight: 1.5 },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 40, backgroundColor: DARK, color: '#fff', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', fontSize: 8.5 },
  dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: ORANGE, marginHorizontal: 10 },
});

function Bill({ b }) {
  const t = totals(b);
  const [weekday, long] = longDate(b.invoiceDate);
  const full = t.due === 0;
  return (
    <Document title={`${b.invoiceNo} - ${b.name}`} author={billing.company} subject="Membership bill">
      <Page size="A4" style={s.page}>
        <View style={s.bar} />
        <View style={s.body}>
          <View style={s.between}>
            <View style={[s.row, { width: 300 }]}>
              <Image src={F('logo.png')} style={s.logo} />
              <View style={{ flex: 1 }}>
                <Text style={s.brand}>{billing.company.toUpperCase()}</Text>
                {billing.address.map(l => <Text key={l} style={s.small}>{l}</Text>)}
                <Text style={s.small}>{[billing.phone, billing.email].filter(Boolean).join('  ·  ')}</Text>
                {billing.gstin ? <Text style={s.small}>GSTIN: {billing.gstin}</Text> : null}
              </View>
            </View>
            <View>
              <Text style={s.title}>INVOICE</Text>
              <Text style={s.meta}><Text style={s.b}>Invoice #: </Text>{b.invoiceNo}</Text>
              <Text style={s.meta}><Text style={s.b}>Invoice Date: </Text>{dmy(b.invoiceDate)}</Text>
            </View>
          </View>

          <View style={[s.between, { marginTop: 28 }]}>
            <View style={{ width: 280 }}>
              <Text style={s.label}>INVOICE TO:</Text>
              <Text style={s.name}>{b.name}</Text>
              {b.phone ? <Text style={s.small}>P. {b.phone}</Text> : null}
              {b.address ? <Text style={s.small}>A. {b.address}</Text> : null}
              <Text style={s.chip}>MEMBER ID: {b.memberId}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={[s.label, { textAlign: 'right' }]}>BALANCE DUE</Text>
              <Text style={[s.due, { color: full ? DARK : '#c62828' }]}>{inr(t.due)}</Text>
              <Text style={[s.meta, s.b, { marginTop: 8 }]}>{weekday}</Text>
              <Text style={s.meta}>{long}</Text>
            </View>
          </View>

          <View style={{ marginTop: 26 }}>
            <View style={s.th}>
              <Text style={s.c1}>SL.</Text><Text style={s.c2}>DESCRIPTION</Text>
              <Text style={s.c3}>START DATE</Text><Text style={s.c4}>EXPIRY DATE</Text><Text style={s.c5}>AMOUNT</Text>
            </View>
            {b.items.map((it, i) => (
              <View key={i} style={s.tr} wrap={false}>
                <Text style={[s.c1, { color: ORANGE, fontWeight: 600 }]}>{i + 1}</Text>
                <Text style={[s.c2, s.b]}>{it.desc}</Text>
                <Text style={s.c3}>{it.start ? dmy(it.start) : '—'}</Text>
                <Text style={s.c4}>{it.expiry ? dmy(it.expiry) : '—'}</Text>
                <Text style={[s.c5, s.b]}>{amt(it.amount)}</Text>
              </View>
            ))}
          </View>

          <View style={[s.between, { marginTop: 18 }]} wrap={false}>
            <View style={{ width: 230 }}>
              <Text style={s.label}>PAYMENT / METHOD</Text>
              <Text>Paid Amount ({b.method} Payment): <Text style={s.b}>{amt(b.paid)}</Text></Text>
              <Text style={{ marginTop: 3 }}>Date: <Text style={s.b}>{dmy(b.paidDate)}</Text></Text>
              <Text style={[s.stamp, { color: '#2e7d32', borderColor: '#2e7d32' }]}>PAID IN FULL</Text>
              {b.notes ? <Text style={[s.small, { marginTop: 10 }]}><Text style={s.b}>Note: </Text>{b.notes}</Text> : null}
            </View>
            <View style={s.box}>
              <View style={s.kv}><Text>Total:</Text><Text style={s.b}>{amt(t.total)}</Text></View>
              {b.discount ? <View style={s.kv}><Text>Discount:</Text><Text style={s.b}>-{amt(b.discount)}</Text></View> : null}
              <View style={s.kv}><Text>Sub Total:</Text><Text style={s.b}>{amt(t.subTotal)}</Text></View>
              <View style={s.kv}><Text>Paid Amount ({b.method} Payment):</Text><Text style={s.b}>-{amt(b.paid)}</Text></View>
              <View style={s.grand}>
                <Text style={{ fontWeight: 700, color: ORANGE }}>Due Amount</Text>
                <Text style={{ fontWeight: 700, color: ORANGE }}>{inr(t.due)}</Text>
              </View>
            </View>
          </View>

          <View style={s.sign} wrap={false}>
            <Text style={s.signName}>{billing.company.toUpperCase()}</Text>
            <Text style={[s.label, { marginTop: 4, marginBottom: 0 }]}>AUTHORISED SIGNATORY</Text>
          </View>

          <View style={s.terms} wrap={false}>
            <Text style={[s.label, { color: DARK }]}>TERMS & CONDITIONS</Text>
            {billing.terms.map(l => <Text key={l}>• {l}</Text>)}
          </View>
        </View>

        <View style={s.footer} fixed>
          <Text>{billing.phone}</Text>
          {billing.email ? <><View style={s.dot} /><Text>{billing.email}</Text></> : null}
          <View style={s.dot} /><Text>{billing.website}</Text>
          <View style={s.dot} /><Text>{billing.address[1]}</Text>
        </View>
      </Page>
    </Document>
  );
}

export const billPdf = b => renderToBuffer(<Bill b={b} />);
export const billFileName = b => `${b.invoiceNo}_${b.name}`.replace(/[^\w-]+/g, '_').replace(/_+/g, '_') + '.pdf';
