import React, { useEffect, useMemo, useState } from 'react';
import { Alert, I18nManager, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Picker } from '@react-native-picker/picker';
import { StatusBar } from 'expo-status-bar';

I18nManager.allowRTL(true);

const INDUSTRIES = {
  'صناعات غذائية': ['تاريخ الإنتاج والانتهاء','الوزن الصافي','سلامة العبوة','الطعم والرائحة','النظافة'],
  'سكر': ['درجة اللون','نسبة الرطوبة','حجم الحبيبات','خلوه من الشوائب','الوزن الصافي'],
  'بورسلين وسيراميك': ['المقاس والتربيع','استواء السطح','اللون والتزجيج','الحواف','خلوه من الشروخ'],
  'تشكيل معادن': ['مراجعة الرسمة','الخامة والسمك','زاوية الثني','مواضع الثقوب','إزالة الرايش'],
  'بلاستيك': ['المقاس والسمك','اللون','خلوه من الفقاعات','قوة اللحام','الوزن'],
  'أدوية': ['رقم التشغيلة','تاريخ الانتهاء','سلامة العبوة','بيانات الملصق','العدد'],
  'نسيج وملابس': ['المقاس','اللون','جودة الخياطة','خلوه من البقع','سلامة القماش'],
};
const DEFECTS = ['لا يوجد عيب','كسر','شرخ','اختلاف لون','عيب مقاس','عيب سطح','تلوث','وزن غير مطابق','عبوة تالفة','عيوب أخرى'];
const TABS = [['home','الرئيسية'],['inspect','فحص'],['ncr','NCR'],['history','السجل'],['analysis','التحليل']];

export default function App() {
  const [tab, setTab] = useState('home');
  const [records, setRecords] = useState([]);
  const [ncrs, setNcrs] = useState([]);
  const [industry, setIndustry] = useState('بورسلين وسيراميك');
  const [product, setProduct] = useState('');
  const [checked, setChecked] = useState('');
  const [accepted, setAccepted] = useState('');
  const [defect, setDefect] = useState(DEFECTS[0]);
  const [checks, setChecks] = useState({});
  const [ncrWhat, setNcrWhat] = useState('');
  const [ncrRoot, setNcrRoot] = useState('خامة غير مطابقة');
  const [ncrAction, setNcrAction] = useState('إعادة فرز');

  useEffect(() => { (async () => {
    try {
      const r = await AsyncStorage.getItem('smartqc-records');
      const n = await AsyncStorage.getItem('smartqc-ncr');
      if (r) setRecords(JSON.parse(r));
      if (n) setNcrs(JSON.parse(n));
    } catch (e) {}
  })(); }, []);

  const totals = useMemo(() => {
    const c = records.reduce((a, r) => a + r.checked, 0);
    const a = records.reduce((s, r) => s + r.accepted, 0);
    return { c, a, rejected: c - a, rate: c ? ((a / c) * 100).toFixed(1) : '0' };
  }, [records]);

  async function saveInspection() {
    const c = parseInt(checked, 10), a = parseInt(accepted, 10);
    if (!product.trim() || isNaN(c) || isNaN(a) || a > c) {
      Alert.alert('راجع البيانات', 'اكتب اسم المنتج وكميات صحيحة، والمقبول لا يزيد عن المفحوص.');
      return;
    }
    const item = { id: Date.now(), date: new Date().toISOString().slice(0,10), industry, product, checked: c, accepted: a, defect,
      checks: Object.keys(checks).filter(k => checks[k]) };
    const next = [item, ...records];
    setRecords(next);
    await AsyncStorage.setItem('smartqc-records', JSON.stringify(next));
    Alert.alert('تم الحفظ', 'تم تسجيل الفحص بنجاح.');
    setTab('home');
  }

  async function saveNcr() {
    if (!ncrWhat.trim()) { Alert.alert('اكتب وصف المشكلة'); return; }
    const item = { id: Date.now(), number: 'NCR-' + String(ncrs.length + 1).padStart(3,'0'),
      date: new Date().toISOString().slice(0,10), what: ncrWhat, root: ncrRoot, action: ncrAction, status: 'مفتوح' };
    const next = [item, ...ncrs];
    setNcrs(next);
    await AsyncStorage.setItem('smartqc-ncr', JSON.stringify(next));
    Alert.alert('تم الحفظ', 'تم تسجيل ' + item.number);
    setNcrWhat('');
  }

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <View style={styles.logo}><Text style={styles.logoText}>QC</Text></View>
        <View><Text style={styles.title}>Smart QC</Text><Text style={styles.sub}>مراقبة الجودة والإنتاج</Text></View>
      </View>
      <ScrollView contentContainerStyle={styles.body}>
        {tab === 'home' && (<>
          <Text style={styles.h1}>لوحة التحكم الرئيسية</Text>
          <Text style={styles.muted}>ملخص الأداء والجودة عبر الورديات الثلاث</Text>
          <View style={styles.grid}>
            <Card label="إجمالي المفحوص" value={totals.c} />
            <Card label="نسبة المطابقة" value={totals.rate + '%'} color="#059669" />
            <Card label="المرفوض" value={totals.rejected} color="#dc2626" />
            <Card label="بلاغات NCR مفتوحة" value={ncrs.filter(n => n.status !== 'مغلق').length} color="#d97706" />
          </View>
          <Text style={styles.h2}>الوصول السريع للعمليات</Text>
          <View style={styles.grid}>
            <Quick label="تسجيل فحص جديد" primary onPress={() => setTab('inspect')} />
            <Quick label="بلاغ NCR" onPress={() => setTab('ncr')} />
          </View>
        </>)}
        {tab === 'inspect' && (<>
          <Text style={styles.h1}>فحص جودة عام</Text>
          <Label text="مجال الشركة" />
          <Picker selectedValue={industry} onValueChange={v => { setIndustry(v); setChecks({}); }}>
            {Object.keys(INDUSTRIES).map(i => <Picker.Item key={i} label={i} value={i} />)}
          </Picker>
          <Label text="اسم المنتج / الكود" />
          <TextInput style={styles.input} value={product} onChangeText={setProduct} placeholder="اسم المنتج" />
          <Label text="الكمية المفحوصة" />
          <TextInput style={styles.input} value={checked} onChangeText={setChecked} keyboardType="numeric" />
          <Label text="الكمية المقبولة" />
          <TextInput style={styles.input} value={accepted} onChangeText={setAccepted} keyboardType="numeric" />
          <Label text="قائمة فحص المجال" />
          {INDUSTRIES[industry].map(c => (
            <Pressable key={c} style={styles.check} onPress={() => setChecks({ ...checks, [c]: !checks[c] })}>
              <Text>{checks[c] ? '☑' : '☐'}  {c}</Text>
            </Pressable>
          ))}
          <Label text="نوع العيب" />
          <Picker selectedValue={defect} onValueChange={setDefect}>
            {DEFECTS.map(d => <Picker.Item key={d} label={d} value={d} />)}
          </Picker>
          <Pressable style={styles.primaryBtn} onPress={saveInspection}><Text style={styles.btnText}>حفظ الفحص</Text></Pressable>
        </>)}
        {tab === 'ncr' && (<>
          <Text style={styles.h1}>نموذج عدم مطابقة NCR</Text>
          <Label text="ماذا حدث؟ وصف المشكلة" />
          <TextInput style={styles.input} value={ncrWhat} onChangeText={setNcrWhat} placeholder="وصف المشكلة" />
          <Label text="السبب الجذري" />
          <Picker selectedValue={ncrRoot} onValueChange={setNcrRoot}>
            {['خامة غير مطابقة','ضبط ماكينة غير صحيح','خطأ بشري','صيانة غير كافية','أداة قياس غير معايرة','أخرى'].map(x => <Picker.Item key={x} label={x} value={x} />)}
          </Picker>
          <Label text="الإجراء التصحيحي" />
          <Picker selectedValue={ncrAction} onValueChange={setNcrAction}>
            {['إعادة فرز','إعادة معالجة','إعدام / هالك','إرجاع للمورد','ضبط الماكينة','تدريب العاملين'].map(x => <Picker.Item key={x} label={x} value={x} />)}
          </Picker>
          <Pressable style={styles.primaryBtn} onPress={saveNcr}><Text style={styles.btnText}>حفظ نموذج NCR</Text></Pressable>
          {ncrs.map(n => <View key={n.id} style={styles.record}><Text style={styles.bold}>{n.number} | {n.status}</Text><Text>{n.what}</Text><Text style={styles.muted}>{n.root} ← {n.action}</Text></View>)}
        </>)}
        {tab === 'history' && (<>
          <Text style={styles.h1}>سجل الفحوصات</Text>
          {records.length === 0 && <Text style={styles.muted}>لا توجد فحوصات حتى الآن</Text>}
          {records.map(r => <View key={r.id} style={styles.record}><Text style={styles.bold}>{r.product} | {r.industry}</Text><Text>{r.date} — مفحوص {r.checked}، مقبول {r.accepted}، مرفوض {r.checked - r.accepted}</Text><Text style={styles.muted}>العيب: {r.defect}</Text></View>)}
        </>)}
        {tab === 'analysis' && (<>
          <Text style={styles.h1}>تحليل البيانات</Text>
          <View style={styles.grid}>
            <Card label="إجمالي المفحوص" value={totals.c} />
            <Card label="نسبة المطابقة" value={totals.rate + '%'} color="#059669" />
            <Card label="عدد الفحوصات" value={records.length} />
            <Card label="عدد NCR" value={ncrs.length} color="#d97706" />
          </View>
        </>)}
      </ScrollView>
      <View style={styles.nav}>
        {TABS.map(([key, label]) => (
          <Pressable key={key} style={[styles.navBtn, tab === key && styles.navActive]} onPress={() => setTab(key)}>
            <Text style={[styles.navText, tab === key && styles.navTextActive]}>{label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function Card({ label, value, color }) {
  return <View style={styles.card}><Text style={styles.muted}>{label}</Text><Text style={[styles.number, color && { color }]}>{value}</Text></View>;
}
function Quick({ label, primary, onPress }) {
  return <Pressable style={[styles.quick, primary && styles.quickPrimary]} onPress={onPress}><Text style={[styles.bold, primary && { color: '#fff' }]}>{label}</Text></Pressable>;
}
function Label({ text }) { return <Text style={styles.label}>{text}</Text>; }

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#eef2f7' },
  header: { backgroundColor: '#0f766e', paddingTop: 52, paddingBottom: 18, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  logo: { backgroundColor: '#0d9488', borderRadius: 14, padding: 12 },
  logoText: { color: '#fff', fontWeight: 'bold', fontSize: 20 },
  title: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
  sub: { color: '#cbd5e1' },
  body: { padding: 18, paddingBottom: 110 },
  h1: { fontSize: 30, fontWeight: 'bold', marginBottom: 6 },
  h2: { fontSize: 22, fontWeight: 'bold', marginVertical: 16 },
  muted: { color: '#64748b' },
  bold: { fontWeight: 'bold', fontSize: 17 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 16 },
  card: { backgroundColor: '#fff', borderRadius: 22, padding: 18, width: '47%' },
  number: { fontSize: 32, fontWeight: 'bold', marginTop: 10 },
  quick: { backgroundColor: '#fff', borderRadius: 22, padding: 22, width: '47%', minHeight: 96, justifyContent: 'center' },
  quickPrimary: { backgroundColor: '#0d9488' },
  label: { fontWeight: 'bold', marginTop: 16, marginBottom: 6 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#dbe3ed', borderRadius: 14, padding: 14, fontSize: 16 },
  check: { backgroundColor: '#fff', borderRadius: 14, padding: 14, marginTop: 8 },
  primaryBtn: { backgroundColor: '#0d9488', borderRadius: 16, padding: 16, alignItems: 'center', marginTop: 22 },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 17 },
  record: { backgroundColor: '#fff', borderRadius: 18, padding: 16, marginTop: 12, gap: 4 },
  nav: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', flexDirection: 'row', padding: 8, paddingBottom: 22 },
  navBtn: { flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: 16 },
  navActive: { backgroundColor: '#f0fdfa' },
  navText: { color: '#64748b' },
  navTextActive: { color: '#0d9488', fontWeight: 'bold' },
});
