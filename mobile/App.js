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
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('مفتش جودة');
  const [period, setPeriod] = useState('شهري');
  const [entries, setEntries] = useState([{ product:'', code:'', checked:'', accepted:'', defect:'', defectClass:'هالك نهائي', treatment:'' }]);
  const [drafts, setDrafts] = useState({});
  const [selected, setSelected] = useState(null);
  const [searchDept, setSearchDept] = useState('');
  const [searchDate, setSearchDate] = useState('');
  async function switchDepartment(nextDept) {
    const saved = { ...drafts, [department || 'قسم بدون اسم']: entries };
    setDrafts(saved);
    await AsyncStorage.setItem('smartqc-drafts', JSON.stringify(saved));
    setDepartment(nextDept);
    setEntries(saved[nextDept] || [{ product:'', code:'', checked:'', accepted:'', defect:'', defectClass:'هالك نهائي', treatment:'' }]);
  }
  const updateEntry = (i, key, value) => setEntries(entries.map((e, j) => j === i ? { ...e, [key]: value } : e));
  const [records, setRecords] = useState([]);
  const [ncrs, setNcrs] = useState([]);
  const [industry, setIndustry] = useState('بورسلين وسيراميك');
  const [product, setProduct] = useState('');
  const [department, setDepartment] = useState('');
  const [productCode, setProductCode] = useState('');
  const [shift, setShift] = useState('صباحية');
  const [checked, setChecked] = useState('');
  const [accepted, setAccepted] = useState('');
  const [defect, setDefect] = useState('');
  const [defectClass, setDefectClass] = useState('هالك نهائي');
  const [treatment, setTreatment] = useState('');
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


  async function handleAuth() {
    const users = JSON.parse((await AsyncStorage.getItem('smartqc-users')) || '[]');
    if (authMode === 'register') {
      if (!name.trim() || !email.includes('@') || password.length < 6) {
        Alert.alert('راجع البيانات', 'اكتب الاسم وإيميل صحيح وكلمة سر 6 حروف على الأقل.');
        return;
      }
      if (users.some(u => u.email === email.trim().toLowerCase())) {
        Alert.alert('الإيميل مسجل قبل كده', 'سجل دخول بدل إنشاء حساب جديد.');
        return;
      }
      const newUser = { name: name.trim(), email: email.trim().toLowerCase(), password, role };
      await AsyncStorage.setItem('smartqc-users', JSON.stringify([...users, newUser]));
      setUser(newUser);
    } else {
      const found = users.find(u => u.email === email.trim().toLowerCase() && u.password === password);
      if (!found) { Alert.alert('بيانات غير صحيحة', 'راجع الإيميل وكلمة السر، أو اعمل حساب جديد.'); return; }
      setUser(found);
    }
  }

  async function saveInspection() {
    const valid = entries.filter(e => e.product.trim() && !isNaN(parseInt(e.checked,10)) && !isNaN(parseInt(e.accepted,10)));
    if (!valid.length) { Alert.alert('راجع البيانات', 'اكتب منتج واحد على الأقل بكميات صحيحة.'); return; }
    const items = valid.map(e => ({ id: Date.now() + Math.random(), inspector: user?.name || '',
      date: new Date().toISOString().slice(0,10), department, shift, product: e.product, productCode: e.code,
      checked: parseInt(e.checked,10), accepted: parseInt(e.accepted,10), defect: e.defect,
      defectClass: e.defectClass, treatment: e.treatment, checks: [] }));
    const next = [...items, ...records];
    setRecords(next);
    await AsyncStorage.setItem('smartqc-records', JSON.stringify(next));
    Alert.alert('تم الحفظ', 'تم تسجيل ' + items.length + ' منتج بنجاح.');
    setEntries([{ product:'', code:'', checked:'', accepted:'', defect:'', defectClass:'هالك نهائي', treatment:'' }]);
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
      {!user ? (
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.h1}>{authMode === 'login' ? 'تسجيل الدخول' : 'حساب جديد'}</Text>
        <Text style={styles.muted}>كل مفتش له إيميل وكلمة سر لوحده، والبيانات مشتركة بين الكل.</Text>
        {authMode === 'register' && (<><Label text="الاسم" /><TextInput style={styles.input} value={name} onChangeText={setName} placeholder="اسم المفتش" /></>)}
        <Label text="الإيميل" />
        <TextInput style={styles.input} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholder="name@email.com" />
        <Label text="كلمة السر" />
        <TextInput style={styles.input} value={password} onChangeText={setPassword} secureTextEntry placeholder="••••••••" />
        {authMode === 'register' && (<><Label text="الصلاحية" />
        <Picker selectedValue={role} onValueChange={setRole}>
          {['مفتش جودة','مشرف جودة','مدير جودة'].map(r => <Picker.Item key={r} label={r} value={r} />)}
        </Picker></>)}
        <Pressable style={styles.primaryBtn} onPress={handleAuth}><Text style={styles.btnText}>{authMode === 'login' ? 'دخول' : 'إنشاء الحساب'}</Text></Pressable>
        <Pressable style={styles.check} onPress={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}>
          <Text>{authMode === 'login' ? 'معندكش حساب؟ اعمل حساب جديد' : 'عندك حساب؟ سجل دخول'}</Text>
        </Pressable>
      </ScrollView>
      ) : (<>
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
          <Text style={styles.h1}>تسجيل فحص جديد</Text>
          <Text style={styles.muted}>تاريخ النموذج: {new Date().toISOString().slice(0,10)} (يتسجل تلقائيًا)</Text>
          <Label text="نماذج الأقسام المفتوحة" />
          <View style={styles.periodRow}>
            {Object.keys(drafts).concat(department && !drafts[department] ? [department] : []).map(d => (
              <Pressable key={d} style={[styles.periodBtn, department === d && styles.periodActive]} onPress={() => switchDepartment(d)}>
                <Text style={[styles.navText, department === d && { color: '#fff', fontWeight: 'bold' }]}>{d}</Text>
              </Pressable>
            ))}
          </View>
          <Pressable style={styles.check} onPress={() => switchDepartment('')}>
            <Text style={styles.bold}>+ فتح نموذج فحص لقسم جديد</Text>
          </Pressable>
          <Label text="القسم" />
          <TextInput style={styles.input} value={department} onChangeText={setDepartment} placeholder="اكتب اسم القسم" />
          <Label text="الوردية" />
          <Picker selectedValue={shift} onValueChange={setShift}>
            {['صباحية','مسائية','ليلية'].map(x => <Picker.Item key={x} label={x} value={x} />)}
          </Picker>
          {entries.map((e, i) => (
          <View key={i} style={styles.defectCard}>
            <Text style={styles.bold}>منتج {i + 1}</Text>
            <Label text="اسم المنتج" />
            <TextInput style={styles.input} value={e.product} onChangeText={v => updateEntry(i,'product',v)} placeholder="اسم المنتج" />
            <Label text="كود المنتج" />
            <TextInput style={styles.input} value={e.code} onChangeText={v => updateEntry(i,'code',v)} placeholder="كود المنتج إن وجد" />
            <Label text="الكمية المفحوصة" />
            <TextInput style={styles.input} value={e.checked} onChangeText={v => updateEntry(i,'checked',v)} keyboardType="numeric" />
            <Label text="الكمية المقبولة" />
            <TextInput style={styles.input} value={e.accepted} onChangeText={v => updateEntry(i,'accepted',v)} keyboardType="numeric" />
            <View style={styles.grid}>
              <Card label="الكمية المرفوضة" value={Math.max((parseInt(e.checked,10)||0)-(parseInt(e.accepted,10)||0),0)} color="#dc2626" />
              <Card label="نسبة المطابقة" value={((parseInt(e.checked,10)||0) ? (((parseInt(e.accepted,10)||0)/(parseInt(e.checked,10)||1))*100).toFixed(1) : '0') + '%'} color="#059669" />
            </View>
            <Label text="نوع العيب" />
            <TextInput style={styles.input} value={e.defect} onChangeText={v => updateEntry(i,'defect',v)} placeholder="اكتب نوع العيب" />
            <Label text="تصنيف العيب" />
            <Picker selectedValue={e.defectClass} onValueChange={v => updateEntry(i,'defectClass',v)}>
              {['هالك نهائي','قابل للمعالجة'].map(x => <Picker.Item key={x} label={x} value={x} />)}
            </Picker>
            {e.defectClass === 'قابل للمعالجة' && (<>
              <Label text="طريقة المعالجة المقترحة" />
              <TextInput style={styles.input} value={e.treatment} onChangeText={v => updateEntry(i,'treatment',v)} placeholder="اكتب طريقة المعالجة المقترحة" />
            </>)}
            <Label text="عدد القطع المتأثرة" />
            <TextInput style={styles.input} value={String(Math.max((parseInt(e.checked,10)||0)-(parseInt(e.accepted,10)||0),0))} editable={false} />
            {entries.length > 1 && <Pressable style={styles.check} onPress={() => setEntries(entries.filter((_, j) => j !== i))}><Text>حذف المنتج ده</Text></Pressable>}
          </View>
          ))}
          <Pressable style={styles.check} onPress={() => setEntries([...entries, { product:'', code:'', checked:'', accepted:'', defect:'', defectClass:'هالك نهائي', treatment:'' }])}>
            <Text style={styles.bold}>+ إضافة منتج آخر (عدد مفتوح)</Text>
          </Pressable>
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
          <Label text="ابحث بالقسم" />
          <TextInput style={styles.input} value={searchDept} onChangeText={setSearchDept} placeholder="اكتب اسم القسم" />
          <Label text="أو ابحث بالتاريخ" />
          <TextInput style={styles.input} value={searchDate} onChangeText={setSearchDate} placeholder="2026-12-13" />
          {!searchDept && !searchDate && <Text style={styles.muted}>اختار قسم أو تاريخ الأول عشان تظهر الفحوصات.</Text>}
          {records.length === 0 && <Text style={styles.muted}>لا توجد فحوصات حتى الآن</Text>}
          {(searchDept || searchDate) && [...new Set(records.filter(r => (!searchDept || (r.department||'').includes(searchDept)) && (!searchDate || r.date.includes(searchDate))).map(r => r.date))].map(d => (
            <View key={d}>
              <Text style={styles.h2}>{d === new Date().toISOString().slice(0,10) ? 'النهاردة - ' + d : d}</Text>
              {records.filter(r => r.date === d && (!searchDept || (r.department||'').includes(searchDept)) && (!searchDate || r.date.includes(searchDate))).map(r => (
                <Pressable key={r.id} style={styles.record} onPress={() => setSelected(selected?.id === r.id ? null : r)}>
                  <Text style={styles.bold}>{r.product}</Text>
                  {selected?.id === r.id && (<>
                    <Text style={styles.muted}>التاريخ: {r.date} | الوردية: {r.shift} | المفتش: {r.inspector}</Text>
                    <Text>كود المنتج: {r.productCode || '-'}</Text>
                    <Text>مفحوص {r.checked}، مقبول {r.accepted}، مرفوض {r.checked - r.accepted}</Text>
                    <Text>نوع العيب: {r.defect || 'لا يوجد'}</Text>
                    <Text>تصنيف العيب: {r.defectClass || '-'}</Text>
                    {!!r.treatment && <Text>طريقة المعالجة المقترحة: {r.treatment}</Text>}
                  </>)}
                </Pressable>
              ))}
            </View>
          ))}
        </>)}
        {tab === 'analysis' && (<>
          <Text style={styles.h1}>تحليل البيانات</Text>
          <View style={styles.periodRow}>
            {['أسبوعي','شهري','سنوي'].map(x => (
              <Pressable key={x} style={[styles.periodBtn, period === x && styles.periodActive]} onPress={() => setPeriod(x)}>
                <Text style={[styles.navText, period === x && { color: '#fff', fontWeight: 'bold' }]}>{x}</Text>
              </Pressable>
            ))}
          </View>
          <View style={styles.grid}>
            <Card label="إجمالي المفحوص" value={totals.c} />
            <Card label="نسبة المطابقة" value={totals.rate + '%'} color="#059669" />
            <Card label="المرفوض" value={totals.rejected} color="#dc2626" />
            <Card label="بلاغات NCR" value={ncrs.length} color="#d97706" />
          </View>
          <Text style={styles.h2}>تحليل كل عيب لوحده ({period})</Text>
          <Text style={styles.muted}>{period === 'أسبوعي' ? 'السبت - الأحد - الاثنين - الثلاثاء - الأربعاء - الخميس - الجمعة' : period === 'شهري' ? 'الأسبوع الأول - الثاني - الثالث - الرابع' : 'يناير - فبراير - مارس - أبريل - مايو - يونيو - يوليو - أغسطس - سبتمبر - أكتوبر - نوفمبر - ديسمبر'}</Text>
          {Object.entries(records.reduce((acc, r) => {
            if (r.defect && r.defect !== 'لا يوجد عيب') acc[r.defect] = (acc[r.defect] || 0) + (r.checked - r.accepted);
            return acc;
          }, {})).map(([defectName, count]) => (
            <View key={defectName} style={styles.defectCard}>
              <Text style={styles.bold}>عيب {defectName}</Text>
              <View style={styles.chartRow}>
                {[0.9, 0.7, 0.8, 0.5, 0.35].map((h, i) => (
                  <View key={i} style={[styles.bar, { height: 18 + h * Math.min(count, 80) }]} />
                ))}
              </View>
              <Text style={styles.muted}>إجمالي القطع المتأثرة: {count}</Text>
            </View>
          ))}
          {records.length === 0 && <Text style={styles.muted}>سجل فحوصات الأول وهتظهر رسوم كل عيب هنا تلقائيًا.</Text>}
        </>)}
      </ScrollView>
      <Pressable style={styles.logout} onPress={() => setUser(null)}><Text>تسجيل خروج ({user.name} - {user.role})</Text></Pressable>
      </>)}
      {user && <View style={styles.nav}>
        {TABS.map(([key, label]) => (
          <Pressable key={key} style={[styles.navBtn, tab === key && styles.navActive]} onPress={() => setTab(key)}>
            <Text style={[styles.navText, tab === key && styles.navTextActive]}>{label}</Text>
          </Pressable>
        ))}
      </View>}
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
  logout: { position: 'absolute', bottom: 96, alignSelf: 'center', backgroundColor: '#fff', borderRadius: 999, paddingHorizontal: 18, paddingVertical: 10 },
  periodRow: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 999, padding: 5, marginTop: 12 },
  periodBtn: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 999 },
  periodActive: { backgroundColor: '#0d9488' },
  defectCard: { backgroundColor: '#fff', borderRadius: 22, padding: 18, marginTop: 12 },
  chartRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 10, height: 110, marginVertical: 12 },
  bar: { flex: 1, backgroundColor: '#0d9488', borderTopLeftRadius: 8, borderTopRightRadius: 8 },
  nav: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', flexDirection: 'row', padding: 8, paddingBottom: 22 },
  navBtn: { flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: 16 },
  navActive: { backgroundColor: '#f0fdfa' },
  navText: { color: '#64748b' },
  navTextActive: { color: '#0d9488', fontWeight: 'bold' },
});
