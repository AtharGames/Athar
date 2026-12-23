/* =========================================================
   لَمّة | إعدادات مشروع Firebase الخاص بالألعاب الأربع (مشروع واحد مستقل)
   اسم المشروع athar-lamma، ومعرّفه الثابت sira-tracker (المعرّف لا يتغير في Firebase).
   عند تعديل lamma/database.rules.json الصقوه في
   Firebase Console ← Realtime Database ← Rules ← Publish.
   لو أُفرغ databaseURL ترجع الغرف للوضع المحلي (تبويبات نفس المتصفح).
   هذه القيم ليست سرية؛ الحماية في القواعد.
   ========================================================= */
window.LAMMA_FIREBASE = window.LAMMA_FIREBASE || {
  apiKey: "AIzaSyAmihb7D7hYdOl4uqPXoZYbXqoV1KGGDPA",
  authDomain: "sira-tracker.firebaseapp.com",
  databaseURL: "https://sira-tracker-default-rtdb.firebaseio.com",
  projectId: "sira-tracker",
  storageBucket: "sira-tracker.firebasestorage.app",
  messagingSenderId: "177128239561",
  appId: "1:177128239561:web:a80b86fb0affcee8937818"
};
