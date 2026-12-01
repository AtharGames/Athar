/* =========================================================
   حساب أثَر | إعدادات Firebase لتسجيل الدخول وحفظ الأسئلة المستعملة
   مشروع الحساب المستقل: athar-bank (Realtime Database في europe-west1). الإعدادات من:
   Firebase Console ← إعدادات المشروع ← تطبيقاتك ← تطبيق ويب ← Config
   وفعّل في المشروع:
   ١) Authentication ← Sign-in method: Google و Email/Password
   ٢) Authentication ← Settings ← Authorized domains: أضف athargames.github.io
   ٣) Realtime Database، ثم انشر القواعد من account.rules.json
   هذه الإعدادات ليست سرية؛ الحماية بقواعد قاعدة البيانات.
   إذا بقيت null: الأسئلة المستعملة تُحفظ على الجهاز فقط.
   ========================================================= */
window.ATHAR_ACCOUNT_FIREBASE = window.ATHAR_ACCOUNT_FIREBASE || {
  apiKey: 'AIzaSyAfKR2D9ApKty9f5ulVDD9viKFgXtNqgXY',
  authDomain: 'athar-bank.firebaseapp.com',
  databaseURL: 'https://athar-bank-default-rtdb.europe-west1.firebasedatabase.app',
  projectId: 'athar-bank',
  storageBucket: 'athar-bank.firebasestorage.app',
  messagingSenderId: '204261795337',
  appId: '1:204261795337:web:0fbd6b5248f74e4861bad8'
};
