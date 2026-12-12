# BOY Akıllı Alıştırma

Bilgisayar Eğitiminde Öğretim Yöntemleri (BOY) dersi için yapay zekâ destekli, öğretmen onaylı ve uyarlanabilir oyunlaştırılmış alıştırma sistemi.

## Dosyalar

| Dosya | Ne işe yarar |
|---|---|
| `index.html` | Tanıtım sayfası (Lenis yumuşak kaydırma + GSAP animasyonları, canlı demo soru, ekip) |
| `app.html` | Uygulama: giriş, öğrenci ada haritası, öğretmen paneli |
| `js/data.js` | Başlangıç verisi: 3 konu, 6 kazanım, 15 onaylı + 1 bekleyen soru, test hesapları |
| `js/engine.js` | Uyarlanabilir yönlendirme, ustalık, XP, rozet ve günlük hedef kuralları |
| `js/app.js` | Uygulama arayüzü |
| `js/config.js` | Supabase bağlantı ayarları (boşsa yerel mod) |
| `js/cloud.js` | Bulut modu: giriş, kayıt, veritabanına okuma/yazma |
| `supabase/schema.sql` | Veritabanı tabloları ve güvenlik kuralları |
| `js/landing.js` | Tanıtım sayfası animasyonları, demo ve **ekip listesi** |
| `js/fx.js` | Avatarlar, ikonlar, ses efektleri, konfeti |
| `css/` | Stiller (`base.css` renk ve yazı tipi belirteçleri) |

## Ekip bilgilerini düzenleme

`js/landing.js` dosyasının başındaki `TEAM` listesini doldurun:

```js
{ name: "Ad Soyad", role: "Öğretim tasarımı", avatar: "kaptan", placeholder: false },
```

Avatar seçenekleri: `kaptan`, `pusula`, `dalga`, `mercan`, `rota`, `fener`, `yelken`, `lagun`. Ekibe özel avatarlar: `yavuz`, `asli`, `ensar`, `claude` (`js/fx.js` içinde `TEAM_AVATARS`).

## İki çalışma modu

- **Yerel mod** (`js/config.js` boş): Veriler yalnızca o tarayıcıda tutulur. Test hesapları kullanılabilir; şifrelerin hepsi `1234`: `ogretmen`, `ogrenci1`, `ogrenci2`, `ogrenci3`.
- **Bulut modu** (`js/config.js` dolu): Herkes kendi hesabıyla girer, ilerleme her cihazdan görülür, öğretmen tüm sınıfın raporunu görür. Test hesapları ve "Verileri sıfırla" düğmesi bu modda yoktur.

## Bulut modunu kurma (Supabase, ücretsiz)

1. [supabase.com](https://supabase.com) adresinde hesap açın ve **New project** ile bir proje oluşturun (bölge olarak Avrupa seçebilirsiniz).
2. **SQL Editor → New query**: `supabase/schema.sql` dosyasının tamamını yapıştırıp **Run**'a basın.
3. **Authentication → Sign In / Providers → Email**: **Confirm email** seçeneğini kapatıp kaydedin. Öğrenciler gerçek e-posta girmediği için bu gerekli.
4. **Project Settings → API**: *Project URL* ve *anon public* anahtarını `js/config.js` içindeki `supabaseUrl` ve `supabaseAnonKey` alanlarına yazın. `service_role` (gizli) anahtarı asla bu dosyaya yazmayın.
5. Öğrencilerden önce, sitede **Yeni öğrenci hesabı** ile öğretmen için bir hesap açın (ör. `ogretmen`). Bu ilk kayıt, `config.js` içindeki `emailDomain` değerinin Supabase tarafından kabul edildiğini de gösterir. Kayıt e-posta hatası verirse alan adını değiştirin; hesaplar açıldıktan sonra bu değeri değiştirmek mevcut girişleri bozar. Ardından SQL Editor'da şunu çalıştırın:
   ```sql
   update public.profiles set role = 'teacher' where username = 'ogretmen';
   ```
6. Öğretmen hesabıyla bir kez giriş yapın: başlangıç konuları ve soruları veritabanına yüklenir.

Notlar:
- Ücretsiz Supabase projeleri bir hafta kullanılmazsa duraklatılır. Sunumdan önce panelden projeyi açıp gerekiyorsa **Restore** edin.
- Bütün sınıf aynı okul ağından aynı anda kayıt olursa Supabase'in kayıt sınırına takılabilir. Gerekirse **Authentication → Rate Limits** bölümünden sınırı yükseltin.
- Öğrenci kendi kaydını (XP vb.) teknik olarak değiştirebilir; başkasının kaydını göremez ve değiştiremez. Soruları yalnızca öğretmen ekleyip onaylayabilir.

## Yayınlama

Derleme adımı yoktur; klasörü olduğu gibi yüklemek yeterlidir.

**Netlify (en hızlısı):** app.netlify.com/drop adresine bu klasörü sürükleyip bırakın.

**GitHub Pages:** Klasörü herkese açık bir GitHub deposuna yükleyin, ardından *Settings → Pages → Source: Deploy from a branch → Branch: main / (root)* seçin. Birkaç dakika sonra site `https://KULLANICIADI.github.io/DEPOADI/` adresinde açılır.

Yerelde denemek için klasörde şu komutu çalıştırıp `http://localhost:8123` adresini açın:

```bash
python3 -m http.server 8123
```

## Notlar

- Yerel modda veriler tarayıcının `localStorage` alanında tutulur; bulut modunda Supabase'de.
- Gemini API anahtarı yalnızca açık sekmenin belleğinde tutulur, hiçbir yere kaydedilmez.
- "Hareketi azalt" ayarı açık olan kullanıcılarda yumuşak kaydırma ve animasyonlar kapanır. Ses efektleri üst menüden kapatılabilir.
