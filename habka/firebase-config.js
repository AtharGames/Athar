/* =========================================================
   حَبْكَة | إعدادات Firebase الخاصة باللعبة
   مشروع مستقل (athar-habka) حتى يكون للعبة حدّ اتصالاتها الخاص.
   عند تعديل habka/database.rules.json الصقوه في
   Firebase Console ← Realtime Database ← Rules ← Publish.
   لو أُفرغ databaseURL ترجع اللعبة للوضع المحلي (تبويبات نفس المتصفح).
   هذه الإعدادات ليست سرية؛ الحماية بقواعد قاعدة البيانات.
   ========================================================= */
window.HABKA_FIREBASE = window.HABKA_FIREBASE || {
  apiKey: "AIzaSyB86DrGNfty9D_B-Gt3dvvwywvrjgcRljM",
  authDomain: "athar-habka.firebaseapp.com",
  databaseURL: "https://athar-habka-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "athar-habka",
  storageBucket: "athar-habka.firebasestorage.app",
  messagingSenderId: "840363050197",
  appId: "1:840363050197:web:8a68b79b7b385b3df24e5c"
};
