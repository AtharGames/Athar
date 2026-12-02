/* =========================================================
   حَبْكَة | إعدادات Firebase الخاصة باللعبة
   مشروع مستقل (مثل athar-habka) حتى يكون للعبة حدّ اتصالاتها الخاص.
   ما دام databaseURL فارغًا تشتغل اللعبة بالوضع المحلي:
   «جرّب ضد الآليين» على نفس الجهاز، والغرف بين تبويبات نفس المتصفح فقط.
   بعد إنشاء المشروع: الصقوا إعداداته هنا، والصقوا habka/database.rules.json في
   Firebase Console ← Realtime Database ← Rules ← Publish.
   هذه الإعدادات ليست سرية؛ الحماية بقواعد قاعدة البيانات.
   ========================================================= */
window.HABKA_FIREBASE = window.HABKA_FIREBASE || {
  apiKey: "",
  authDomain: "",
  databaseURL: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: ""
};
