/* BOY Akıllı Alıştırma — bağlantı ayarları
   İki alan da boşsa site "yerel mod"da çalışır: veriler yalnızca o tarayıcıda tutulur
   ve test hesapları (şifre 1234) kullanılabilir.
   Supabase bilgilerini girince "bulut mod" açılır: herkes kendi hesabıyla girer,
   öğretmen tüm sınıfın raporunu görür.
   Bilgiler: Supabase paneli > Project Settings > API (veya Data API).
   - supabaseUrl: "Project URL"
   - supabaseAnonKey: "Publishable key" (sb_publishable_...) ya da eski "anon public" anahtarı. Bu anahtar herkese açık olacak şekilde tasarlanmıştır;
     verileri SQL dosyasındaki güvenlik kuralları korur.
   "service_role" / "secret" anahtarını ASLA buraya yazmayın. */
window.BOY_CONFIG = {
  supabaseUrl: "https://trmyeulfdjzmnvwphttz.supabase.co",
  supabaseAnonKey: "sb_publishable_Sj6a49mSPr4SbKzAgxgXPQ_zF40BrmY",
  // Kullanıcı adları bu alan adıyla sahte e-postaya çevrilir; öğrencilerden gerçek e-posta istenmez.
  emailDomain: "boy.example.com"
};
