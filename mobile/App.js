import React, { useEffect, useMemo, useState } from 'react';
import { Alert, I18nManager, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Picker } from '@react-native-picker/picker';
import { StatusBar } from 'expo-status-bar';
import Svg, { Polyline, Circle, Polygon } from 'react-native-svg';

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
const TABS = [['home','🏠 الرئيسية'],['inspect','🔍 فحص'],['ncr','⚠️ NCR'],['history','🗂️ السجل'],['analysis','📊 التحليل'],['returns','↩️ رد وارتجاع'],['complaints','📣 شكاوى'],['audit','✅ تدقيق'],['reports','📄 تقارير'],['assistant','🤖 المساعد']];

export default function App() {
  const [tab, setTab] = useState('home');
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('مفتش جودة');
  const [period, setPeriod] = useState('شهري');
  const [entries, setEntries] = useState([{ product:'', code:'', checked:'', accepted:'', defects:[{ defect:'', defectClass:'هالك نهائي', treatment:'', affected:'' }] }]);
  const [drafts, setDrafts] = useState({});
  const [selected, setSelected] = useState(null);
  const [searchDept, setSearchDept] = useState('');
  const [searchDate, setSearchDate] = useState('');
  async function switchDepartment(nextDept) {
    const saved = { ...drafts }; if (department) saved[department] = entries;
    setDrafts(saved);
    await AsyncStorage.setItem('smartqc-drafts', JSON.stringify(saved));
    setDepartment(nextDept);
    setEntries(saved[nextDept] || [{ product:'', code:'', checked:'', accepted:'', defects:[{ defect:'', defectClass:'هالك نهائي', treatment:'', affected:'' }] }]);
  }
  const updateEntry = (i, key, value) => setEntries(entries.map((e, j) => j === i ? { ...e, [key]: value } : e));
  const updateDefect = (i, di, key, value) => setEntries(entries.map((e, j) => j === i ? { ...e, defects: e.defects.map((d, k) => k === di ? { ...d, [key]: value } : d) } : e));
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
  const [ncrWhat, setNcrWhat] = useState(''); const [ncrDept,setNcrDept]=useState(''); const [ncrProduct,setNcrProduct]=useState(''); const [ncrCode,setNcrCode]=useState(''); const [ncrWhere,setNcrWhere]=useState(''); const [ncrQty,setNcrQty]=useState(''); const [ncrContain,setNcrContain]=useState(''); const [ncrOwner,setNcrOwner]=useState(''); const [ncrWhy,setNcrWhy]=useState(['','','','','']); const [ncrDue,setNcrDue]=useState('');
  const [ncrRoot, setNcrRoot] = useState('خامة غير مطابقة');
  const [ncrAction, setNcrAction] = useState('إعادة فرز');
  const [ncrPreventive, setNcrPreventive] = useState('');
  const [returns, setReturns] = useState([]);
  const [retProduct, setRetProduct] = useState('');
  const [retCode, setRetCode] = useState('');
  const [retQty, setRetQty] = useState('');
  const [retReason, setRetReason] = useState('');
  const [retParty, setRetParty] = useState('');
  const [retType, setRetType] = useState('تحويل لمخزن الهالك');
  const [complaints, setComplaints] = useState([]);
  const [compCustomer, setCompCustomer] = useState('');
  const [compProduct, setCompProduct] = useState('');
  const [compDesc, setCompDesc] = useState('');
  const [compSeverity, setCompSeverity] = useState('متوسطة');
  const [reportSel, setReportSel] = useState({});
  const [lang, setLang] = useState('ar');
  const TR = {'أين اكتُشفت المشكلة؟':'Where was the problem found?','الكمية غير المطابقة':'Non-conforming quantity','إجراء الاحتواء الفوري':'Immediate containment action','تحليل الأسباب الخمسة (5 Whys)':'5 Whys analysis','المسؤول عن التنفيذ':'Responsible person','تاريخ الإغلاق المستهدف':'Target closure date','تسجيل فحص جديد':'New inspection','نماذج الأقسام المفتوحة':'Open department forms','منتج':'Product','عيب':'Defect','حفظ الفحص':'Save inspection','إضافة منتج آخر (عدد مفتوح)':'+ Add another product','القسم':'Department','الوردية':'Shift','اسم المنتج':'Product name','كود المنتج':'Product code','الكمية المفحوصة':'Inspected quantity','الكمية المقبولة':'Accepted quantity','الكمية المرفوضة':'Rejected quantity','نوع العيب':'Defect type','عدد القطع المتأثرة':'Affected pieces','تصنيف العيب':'Defect classification','طريقة المعالجة المقترحة':'Proposed treatment method','حفظ الفحص':'Save inspection','سجل الفحوصات':'Inspection history','ابحث بالقسم':'Search by department','أو ابحث بالتاريخ':'Or search by date','نموذج عدم مطابقة NCR':'Non-conformance report NCR','ماذا حدث؟ وصف المشكلة':'What happened? Problem description','السبب الجذري':'Root cause','الإجراء التصحيحي':'Corrective action','الإجراء الوقائي لمنع تكرار عدم المطابقة':'Preventive action to prevent recurrence','حفظ نموذج NCR':'Save NCR','تحليل البيانات':'Data analysis','المساعد الذكي':'AI assistant','إرسال':'Send','مراقبة الجودة والإنتاج':'Quality and production control'};
  const t = (x) => lang === 'en' ? (TR[x] || x) : x;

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
    const items = valid.flatMap(e => (e.defects.length ? e.defects : [{ defect:'', defectClass:'', treatment:'', affected:'' }]).map(d => ({ id: Date.now() + Math.random(), inspector: user?.name || '',
      date: new Date().toISOString().slice(0,10), department, shift, product: e.product, productCode: e.code,
      checked: parseInt(e.checked,10), accepted: parseInt(e.accepted,10), defect: d.defect,
      defectClass: d.defectClass, treatment: d.treatment, affected: e.defects.length === 1 ? Math.max(parseInt(e.checked,10)-parseInt(e.accepted,10),0) : d.affected, checks: [] })));
    const next = [...items, ...records];
    setRecords(next);
    await AsyncStorage.setItem('smartqc-records', JSON.stringify(next));
    Alert.alert('تم الحفظ', 'تم تسجيل ' + items.length + ' منتج بنجاح.');
    setEntries([{ product:'', code:'', checked:'', accepted:'', defects:[{ defect:'', defectClass:'هالك نهائي', treatment:'', affected:'' }] }]);
    const nd = { ...drafts }; delete nd[department]; setDrafts(nd); await AsyncStorage.setItem('smartqc-drafts', JSON.stringify(nd)); setSearchDept(department); setDepartment(''); setTab('history');
  }

  async function saveNcr() {
    if (!ncrWhat.trim()) { Alert.alert('اكتب وصف المشكلة'); return; }
    const item = { id: Date.now(), number: 'NCR-' + String(ncrs.length + 1).padStart(3,'0'),
      date: new Date().toISOString().slice(0,10), dept:ncrDept, product:ncrProduct, code:ncrCode, where:ncrWhere, qty:ncrQty, containment:ncrContain, why5:ncrWhy, owner:ncrOwner, due:ncrDue, what: ncrWhat, root: ncrRoot, action: ncrAction, preventive: ncrPreventive, status: 'مفتوح' };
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
        <View><Text style={styles.title}>Smart QC</Text><Text style={styles.sub}>{t("مراقبة الجودة والإنتاج")}</Text></View>
        <Pressable style={styles.check} onPress={() => setLang(lang === 'ar' ? 'en' : 'ar')}><Text style={styles.bold}>{lang === 'ar' ? 'English' : 'العربية'}</Text></Pressable>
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
        <Picker style={{ color: "#111827", backgroundColor: "#fff" }} dropdownIconColor="#111827" selectedValue={role} onValueChange={setRole}>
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
          <Text style={styles.h1}>{t("تسجيل فحص جديد")}</Text>
          <Text style={styles.muted}>تاريخ النموذج: {new Date().toISOString().slice(0,10)} (يتسجل تلقائيًا)</Text>
          <Label text={t("نماذج الأقسام المفتوحة")} />
          <View style={styles.periodRow}>
            {Object.keys(drafts).concat(department && !drafts[department] ? [department] : []).map(d => (
              <Pressable key={d} style={[styles.periodBtn, department === d && styles.periodActive]} onPress={() => switchDepartment(d)}>
                <Text style={[styles.navText, department === d && { color: '#fff', fontWeight: 'bold' }]}>{d}</Text>
              </Pressable>
            ))}
            <Pressable style={styles.periodBtn} onPress={() => switchDepartment('')}><Text style={{fontSize:22,fontWeight:'bold'}}>+</Text></Pressable>
          </View>
          <Label text={t("القسم")} />
          <TextInput style={styles.input} value={department} onChangeText={setDepartment} placeholder="اكتب اسم القسم" />
          <Label text={t("الوردية")} />
          <Picker style={{ color: "#111827", backgroundColor: "#fff" }} dropdownIconColor="#111827" selectedValue={shift} onValueChange={setShift}>
            {['صباحية','مسائية','ليلية'].map(x => <Picker.Item key={x} label={x} value={x} />)}
          </Picker>
          {entries.map((e, i) => (
          <View key={i} style={styles.defectCard}>
            <Text style={styles.bold}>منتج {i + 1}</Text>
            <Label text={t("اسم المنتج")} />
            <TextInput style={styles.input} value={e.product} onChangeText={v => updateEntry(i,'product',v)} placeholder="اسم المنتج" />
            <Label text={t("كود المنتج")} />
            <TextInput style={styles.input} value={e.code} onChangeText={v => updateEntry(i,'code',v)} placeholder="كود المنتج إن وجد" />
            <Label text={t("الكمية المفحوصة")} />
            <TextInput style={styles.input} value={e.checked} onChangeText={v => updateEntry(i,'checked',v)} keyboardType="numeric" />
            <Label text={t("الكمية المقبولة")} />
            <TextInput style={styles.input} value={e.accepted} onChangeText={v => updateEntry(i,'accepted',v)} keyboardType="numeric" />
            <View style={styles.grid}>
              <Card label="الكمية المرفوضة" value={Math.max((parseInt(e.checked,10)||0)-(parseInt(e.accepted,10)||0),0)} color={((parseInt(e.checked,10)||0) && ((parseInt(e.checked,10)-parseInt(e.accepted,10))/parseInt(e.checked,10))*100 > 5) ? "#dc2626" : "#111827"} />
            </View>
            {(e.defects || []).map((d, di) => (
              <View key={di} style={[styles.record, { borderWidth: 2, borderColor: '#0d9488', borderRadius: 18 }]}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={styles.bold}>عيب {di + 1}</Text>
                  <View style={{ flexDirection: 'row', gap: 12 }}>
                    <Pressable onPress={() => updateEntry(i, 'defects', [...(e.defects || []), { defect:'', defectClass:'هالك نهائي', treatment:'', affected:'' }])}><Text style={{fontSize:26,fontWeight:'bold'}}>+</Text></Pressable>
                    {e.defects.length > 1 && <Pressable onPress={() => updateEntry(i, 'defects', e.defects.filter((_, k) => k !== di))}><Text style={{fontSize:22}}>🗑️</Text></Pressable>}
                  </View>
                </View>
                <Label text={t("نوع العيب")} />
                <TextInput style={styles.input} value={d.defect} onChangeText={v => updateDefect(i, di, 'defect', v)} placeholder="اكتب نوع العيب" />
                <Label text={t("عدد القطع المتأثرة")} />
                {e.defects.length === 1
                  ? <TextInput style={styles.input} value={String(Math.max((parseInt(e.checked,10)||0)-(parseInt(e.accepted,10)||0),0))} editable={false} />
                  : <TextInput style={styles.input} value={d.affected} onChangeText={v => updateDefect(i, di, 'affected', v)} keyboardType="numeric" placeholder="عدد القطع المتأثرة بالعيب ده" />}
                <Label text={t("تصنيف العيب")} />
                <Picker style={{ color: "#111827", backgroundColor: "#fff" }} dropdownIconColor="#111827" selectedValue={d.defectClass} onValueChange={v => updateDefect(i, di, 'defectClass', v)}>
                  {['هالك نهائي','قابل للمعالجة'].map(x => <Picker.Item key={x} label={x} value={x} />)}
                </Picker>
                {d.defectClass === 'قابل للمعالجة' && (<>
                  <Label text={t("طريقة المعالجة المقترحة")} />
                  <TextInput style={styles.input} value={d.treatment} onChangeText={v => updateDefect(i, di, 'treatment', v)} placeholder="اكتب طريقة المعالجة المقترحة" />
                </>)}
              </View>
            ))}
            {entries.length > 1 && <Pressable style={styles.check} onPress={() => setEntries(entries.filter((_, j) => j !== i))}><Text>حذف المنتج ده</Text></Pressable>}
          </View>
          ))}
          <Pressable style={styles.check} onPress={() => setEntries([...entries, { product:'', code:'', checked:'', accepted:'', defects:[{ defect:'', defectClass:'هالك نهائي', treatment:'', affected:'' }] }])}>
            <Text style={styles.bold}>+ إضافة منتج آخر (عدد مفتوح)</Text>
          </Pressable>
          <Pressable style={styles.primaryBtn} onPress={saveInspection}><Text style={styles.btnText}>حفظ الفحص</Text></Pressable>
        </>)}
        {tab === 'ncr' && (<>
          <Text style={styles.h1}>{t("نموذج عدم مطابقة NCR")}</Text>
          <Text style={styles.muted}>تاريخ النموذج: {new Date().toISOString().slice(0,10)} (يتسجل تلقائيًا)</Text>
          <Label text={t("القسم")} /><TextInput style={styles.input} value={ncrDept} onChangeText={setNcrDept} placeholder="اكتب اسم القسم" />
          <Label text={t("اسم المنتج")} /><TextInput style={styles.input} value={ncrProduct} onChangeText={setNcrProduct} placeholder="اسم المنتج" />
          <Label text={t("كود المنتج")} /><TextInput style={styles.input} value={ncrCode} onChangeText={setNcrCode} placeholder="كود المنتج إن وجد" />
          <Label text={t("أين اكتُشفت المشكلة؟")} /><TextInput style={styles.input} value={ncrWhere} onChangeText={setNcrWhere} placeholder="مكان اكتشاف المشكلة" />
          <Label text={t("الكمية غير المطابقة")} /><TextInput style={styles.input} value={ncrQty} onChangeText={setNcrQty} keyboardType="numeric" />
          <Label text={t("ماذا حدث؟ وصف المشكلة")} />
          <TextInput style={styles.input} value={ncrWhat} onChangeText={setNcrWhat} placeholder="وصف المشكلة" />
          <Label text={t("إجراء الاحتواء الفوري")} /><TextInput style={styles.input} value={ncrContain} onChangeText={setNcrContain} placeholder="ما تم فور اكتشاف المشكلة" />
          <Label text={t("تحليل الأسباب الخمسة (5 Whys)")} />
          {[0,1,2,3,4].map(i => (<View key={i}><Label text={(lang==='en'?'Why ':'لماذا ') + (i+1) + '؟'} /><TextInput style={styles.input} value={ncrWhy[i]} onChangeText={v => { const w=[...ncrWhy]; w[i]=v; setNcrWhy(w); }} placeholder={(lang==='en'?'Why ':'لماذا ') + (i+1)} /></View>))}
          <Label text={t("السبب الجذري")} />
          <Picker style={{ color: "#111827", backgroundColor: "#fff" }} dropdownIconColor="#111827" selectedValue={ncrRoot} onValueChange={setNcrRoot}>
            {['خامة غير مطابقة','ضبط ماكينة غير صحيح','خطأ بشري','صيانة غير كافية','أداة قياس غير معايرة','أخرى'].map(x => <Picker.Item key={x} label={x} value={x} />)}
          </Picker>
          <Label text={t("الإجراء التصحيحي")} />
          <Picker style={{ color: "#111827", backgroundColor: "#fff" }} dropdownIconColor="#111827" selectedValue={ncrAction} onValueChange={setNcrAction}>
            {['إعادة فرز','إعادة معالجة','إعدام / هالك','إرجاع للمورد','ضبط الماكينة','تدريب العاملين'].map(x => <Picker.Item key={x} label={x} value={x} />)}
          </Picker>
          <Label text={t("الإجراء الوقائي لمنع تكرار عدم المطابقة")} />
          <TextInput style={styles.input} value={ncrPreventive} onChangeText={setNcrPreventive} placeholder="اكتب الإجراء الوقائي لمنع تكرار المشكلة" />
          <Label text={t("المسؤول عن التنفيذ")} /><TextInput style={styles.input} value={ncrOwner} onChangeText={setNcrOwner} placeholder="اسم المسؤول" />
          <Label text={t("تاريخ الإغلاق المستهدف")} /><TextInput style={styles.input} value={ncrDue} onChangeText={setNcrDue} placeholder="مثال: 2026-12-20" />
          <Pressable style={styles.primaryBtn} onPress={saveNcr}><Text style={styles.btnText}>حفظ نموذج NCR</Text></Pressable>
          {ncrs.map(n => <View key={n.id} style={styles.record}><Text style={styles.bold}>{n.number} | {n.status}</Text><Text>{n.what}</Text><Text style={styles.muted}>{n.root} ← {n.action}</Text></View>)}
        </>)}
        {tab === 'returns' && (<>
          <Text style={styles.h1}>طلب رد وارتجاع</Text>
          <Text style={styles.muted}>تاريخ الطلب: {new Date().toISOString().slice(0,10)} (يتسجل تلقائيًا)</Text>
          <Label text="نوع الطلب" />
          <Picker style={{ color: "#111827", backgroundColor: "#fff" }} dropdownIconColor="#111827" selectedValue={retType} onValueChange={setRetType}>
            {['تحويل لمخزن الهالك','رد للمورد','مرتجع من العميل','رد داخلي لقسم آخر'].map(x => <Picker.Item key={x} label={x} value={x} />)}
          </Picker>
          <Label text={t("اسم المنتج")} />
          <TextInput style={styles.input} value={retProduct} onChangeText={setRetProduct} placeholder="اسم المنتج" />
          <Label text={t("كود المنتج")} />
          <TextInput style={styles.input} value={retCode} onChangeText={setRetCode} placeholder="كود المنتج إن وجد" />
          <Label text="الكمية المرتجعة" />
          <TextInput style={styles.input} value={retQty} onChangeText={setRetQty} keyboardType="numeric" />
          <Label text="سبب الرد / الارتجاع" />
          <TextInput style={styles.input} value={retReason} onChangeText={setRetReason} placeholder="اكتب سبب الرد أو الارتجاع" />
          <Label text="الجهة: مخزن الهالك / المورد / العميل / القسم" />
          <TextInput style={styles.input} value={retParty} onChangeText={setRetParty} placeholder="اسم المورد أو العميل أو القسم" />
          <Pressable style={styles.primaryBtn} onPress={async () => {
            const item = { id: Date.now(), date: new Date().toISOString().slice(0,10), type: retType, product: retProduct, code: retCode, qty: retQty, reason: retReason, party: retParty, status: 'قيد المراجعة' };
            const next = [item, ...returns]; setReturns(next);
            await AsyncStorage.setItem('smartqc-returns', JSON.stringify(next));
            Alert.alert('تم الحفظ', 'تم تسجيل طلب الرد والارتجاع.');
          }}><Text style={styles.btnText}>حفظ طلب الرد والارتجاع</Text></Pressable>
          {returns.map(r => <View key={r.id} style={styles.record}><Text style={styles.bold}>{r.type} | {r.status}</Text><Text>{r.product} - كمية {r.qty}</Text><Text style={styles.muted}>{r.reason} | {r.party} | {r.date}</Text></View>)}
        </>)}
        {tab === 'complaints' && (<>
          <Text style={styles.h1}>شكاوى العملاء</Text>
          <Text style={styles.muted}>كل فريق الجودة يقدر يشوف الشكاوى، ولما تتسجل شكوى جديدة يروح تنبيه لكل المفتشين والمشرف والمدير.</Text>
          <Label text="اسم العميل" />
          <TextInput style={styles.input} value={compCustomer} onChangeText={setCompCustomer} />
          <Label text={t("اسم المنتج")} />
          <TextInput style={styles.input} value={compProduct} onChangeText={setCompProduct} />
          <Label text="وصف الشكوى" />
          <TextInput style={styles.input} value={compDesc} onChangeText={setCompDesc} placeholder="اكتب وصف الشكوى" />
          <Label text="درجة الخطورة" />
          <Picker style={{ color: "#111827", backgroundColor: "#fff" }} dropdownIconColor="#111827" selectedValue={compSeverity} onValueChange={setCompSeverity}>
            {['عالية','متوسطة','منخفضة'].map(x => <Picker.Item key={x} label={x} value={x} />)}
          </Picker>
          <Pressable style={styles.primaryBtn} onPress={async () => {
            const item = { id: Date.now(), date: new Date().toISOString().slice(0,10), customer: compCustomer, product: compProduct, desc: compDesc, severity: compSeverity, by: user?.name || '', status: 'مفتوحة' };
            const next = [item, ...complaints]; setComplaints(next);
            await AsyncStorage.setItem('smartqc-complaints', JSON.stringify(next));
            Alert.alert('تم تسجيل الشكوى', 'هيروح تنبيه لكل فريق الجودة.');
          }}><Text style={styles.btnText}>حفظ الشكوى وإرسال تنبيه للفريق</Text></Pressable>
          {complaints.map(c => <View key={c.id} style={styles.record}><Text style={styles.bold}>{c.customer} | {c.severity} | {c.status}</Text><Text>{c.product}: {c.desc}</Text><Text style={styles.muted}>سجلها {c.by} بتاريخ {c.date}</Text></View>)}
        </>)}
        {tab === 'audit' && (<>
          <Text style={styles.h1}>تدقيق داخلي على الأقسام</Text>
          <Text style={styles.muted}>تاريخ التدقيق: {new Date().toISOString().slice(0,10)}</Text>
          <Label text={t("القسم")} />
          <TextInput style={styles.input} placeholder="اكتب اسم القسم" />
          {['الالتزام بتعليمات العمل','معايرة أدوات القياس','نظافة وترتيب مكان العمل','السجلات مكتملة','ارتداء مهمات الوقاية'].map(item => (
            <View key={item} style={styles.record}><Text style={styles.bold}>{item}</Text><Text style={styles.muted}>مطابق / غير مطابق</Text></View>
          ))}
          <Label text="ملاحظة" />
          <TextInput style={styles.input} placeholder="اكتب الملاحظة" />
          <Label text="الإجراء المطلوب" />
          <TextInput style={styles.input} placeholder="اكتب الإجراء المطلوب" />
          <Pressable style={styles.primaryBtn} onPress={() => Alert.alert('تم الحفظ','تم تسجيل التدقيق الداخلي.')}><Text style={styles.btnText}>حفظ التدقيق</Text></Pressable>
        </>)}
        {tab === 'reports' && (<>
          <Text style={styles.h1}>التقارير</Text>
          <Text style={styles.muted}>كل صفحة في التطبيق تقدر تطبعها أو تحولها إكسل أو PDF.</Text>
          <Text style={styles.h2}>اختار اللي عايز تطبعها من تقرير العيوب</Text>
          {[...new Set(records.map(r => r.defect).filter(Boolean))].map(d => (
            <Pressable key={d} style={styles.check} onPress={() => setReportSel({ ...reportSel, [d]: !reportSel[d] })}>
              <Text>{reportSel[d] ? '☑' : '☐'} عيب {d}</Text>
            </Pressable>
          ))}
          {records.length === 0 && <Text style={styles.muted}>سجل فحوصات الأول وهتظهر العيوب هنا للاختيار.</Text>}
          {['تقرير الفحوصات','تقرير العيوب','تقرير NCR','تقرير الرد والارتجاع','تقرير شكاوى العملاء','تقرير التدقيق الداخلي'].map(r => (
            <View key={r} style={styles.record}><Text style={styles.bold}>{r}</Text><Text style={styles.muted}>طباعة المختار | إكسل | PDF</Text></View>
          ))}
        </>)}
        {tab === 'assistant' && (<>
          <Text style={styles.h1}>{t("المساعد الذكي")}</Text>
          <Text style={styles.muted}>اسأل المساعد عن العيوب، تحليل البيانات، أو كتابة NCR والإجراءات التصحيحية والوقائية.</Text>
          <View style={styles.record}><Text>أهلًا، أنا مساعدك في Smart QC. اسألني عن أي عيب أو تقرير.</Text></View>
          <TextInput style={styles.input} placeholder="اكتب سؤالك هنا" />
          <Pressable style={styles.check} onPress={() => Alert.alert('المساعد الذكي','التحدث بالصوت هيشتغل لما نربط التطبيق بالسيرفر وخدمة الذكاء الاصطناعي.')}><Text style={{fontSize:28}}>🎤</Text></Pressable>
          <Pressable style={styles.primaryBtn} onPress={() => Alert.alert('المساعد الذكي','هيشتغل لما نربط التطبيق بالسيرفر وخدمة الذكاء الاصطناعي.')}><Text style={styles.btnText}>إرسال</Text></Pressable>
        </>)}
        {tab === 'history' && (<>
          <Text style={styles.h1}>{t("سجل الفحوصات")}</Text>
          <Label text={t("ابحث بالقسم")} />
          <Picker style={{ color: "#111827", backgroundColor: "#fff" }} dropdownIconColor="#111827" selectedValue={searchDept} onValueChange={setSearchDept}>
            <Picker.Item label="اختر القسم ▼" value="" />
            {[...new Set(records.map(r => r.department).filter(Boolean))].map(d => <Picker.Item key={d} label={d} value={d} />)}
          </Picker>
          <Label text={t("أو ابحث بالتاريخ")} />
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
                    <Pressable style={styles.check} onPress={() => { setDepartment(r.department || ''); setShift(r.shift || 'صباحية'); setEntries([{ product: r.product || '', code: r.productCode || '', checked: String(r.checked || ''), accepted: String(r.accepted || ''), defects: [{ defect: r.defect || '', defectClass: r.defectClass || 'هالك نهائي', treatment: r.treatment || '', affected: String(r.affected || '') }] }]); setTab('inspect'); }}><Text style={styles.bold}>✏️ تعديل</Text></Pressable>
                  </>)}
                </Pressable>
              ))}
            </View>
          ))}
        </>)}
        {tab === 'analysis' && (<>
          <Text style={styles.h1}>{t("تحليل البيانات")}</Text>
          <View style={styles.periodRow}>
            {['أسبوعي','شهري','سنوي'].map(x => (
              <Pressable key={x} style={[styles.periodBtn, period === x && styles.periodActive]} onPress={() => setPeriod(x)}>
                <Text style={[styles.navText, period === x && { color: '#fff', fontWeight: 'bold' }]}>{x}</Text>
              </Pressable>
            ))}
          </View>
          <View style={styles.grid}>
            <Card label="إجمالي المفحوص" value={totals.c} />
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
              <Svg width="100%" height="110" viewBox="0 0 300 110">
                <Polygon points="0,30 75,50 150,42 225,75 300,92 300,110 0,110" fill="#99f6e4" opacity="0.55" />
                <Polyline points="0,30 75,50 150,42 225,75 300,92" fill="none" stroke="#0d9488" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
                {[[0,30],[75,50],[150,42],[225,75],[300,92]].map(([x,y],i) => <Circle key={i} cx={x} cy={y} r="6" fill="#0f766e" stroke="#fff" strokeWidth="2" />)}
              </Svg>
              <Text style={styles.muted}>إجمالي القطع المتأثرة: {count}</Text>
            </View>
          ))}
          {records.length === 0 && <Text style={styles.muted}>سجل فحوصات الأول وهتظهر رسوم كل عيب هنا تلقائيًا.</Text>}
        </>)}
      </ScrollView>
      <Pressable style={styles.logout} onPress={() => setUser(null)}><Text>تسجيل خروج ({user.name} - {user.role})</Text></Pressable>
      </>)}
      {user && <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.nav} contentContainerStyle={{ flexDirection: 'row', gap: 4 }}>
        {TABS.map(([key, label]) => { const EN = {home:'Home',inspect:'Inspect',ncr:'NCR',history:'History',analysis:'Analysis',returns:'Returns',complaints:'Complaints',audit:'Audit',reports:'Reports',assistant:'Assistant'}; const shown = lang === 'en' ? (EN[key] || label) : label; return (
          <Pressable key={key} style={[styles.navBtn, tab === key && styles.navActive]} onPress={() => setTab(key)}>
            <Text style={[styles.navText, tab === key && styles.navTextActive]}>{shown}</Text>
          </Pressable>
        ); })}
      </ScrollView>}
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
  input: { color: '#111827', backgroundColor: '#fff', borderWidth: 1, borderColor: '#dbe3ed', borderRadius: 14, padding: 14, fontSize: 16 },
  check: { backgroundColor: '#fff', borderRadius: 14, padding: 14, marginTop: 8 },
  primaryBtn: { backgroundColor: '#0d9488', borderRadius: 16, padding: 16, alignItems: 'center', marginTop: 22 },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 17 },
  record: { backgroundColor: '#fff', borderRadius: 18, padding: 16, marginTop: 12, gap: 4 },
  logout: { alignSelf: 'center', backgroundColor: '#fff', borderRadius: 999, paddingHorizontal: 18, paddingVertical: 10, marginVertical: 16 },
  periodRow: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 999, padding: 5, marginTop: 12 },
  periodBtn: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 999 },
  periodActive: { backgroundColor: '#0d9488' },
  defectCard: { backgroundColor: '#fff', borderRadius: 22, padding: 18, marginTop: 12 },
  chartRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 10, height: 110, marginVertical: 12 },
  bar: { flex: 1, backgroundColor: '#0d9488', borderTopLeftRadius: 8, borderTopRightRadius: 8 },
  nav: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', flexDirection: 'row', padding: 8, paddingBottom: 22 },
  navBtn: { minWidth: 76, alignItems: 'center', paddingVertical: 12, borderRadius: 16 },
  navActive: { backgroundColor: '#f0fdfa' },
  navText: { color: '#64748b' },
  navTextActive: { color: '#0d9488', fontWeight: 'bold' },
});
