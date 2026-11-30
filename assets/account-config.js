/* =========================================================
   حساب أثَر | إعدادات Firebase لتسجيل الدخول وحفظ الأسئلة المستعملة
   الصق هنا إعدادات مشروع الحساب المستقل من:
   Firebase Console ← إعدادات المشروع ← تطبيقاتك ← تطبيق ويب ← Config
   وفعّل في المشروع:
   ١) Authentication ← Sign-in method: Google و Email/Password
   ٢) Authentication ← Settings ← Authorized domains: أضف athargames.github.io
   ٣) Realtime Database، ثم انشر القواعد من account.rules.json
   هذه الإعدادات ليست سرية؛ الحماية بقواعد قاعدة البيانات.
   إذا بقيت null: الأسئلة المستعملة تُحفظ على الجهاز فقط.
   ========================================================= */
window.ATHAR_ACCOUNT_FIREBASE = window.ATHAR_ACCOUNT_FIREBASE || null;
