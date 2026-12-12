// BOY Akıllı Alıştırma — başlangıç veri seti (3 konu, 6 kazanım, 15 onaylı + 1 bekleyen soru)
window.BOY_SEED = {
            topics: [
                {
                    id: "topic_1",
                    active: true,
                    title: "1. Programlama Öğretiminde Soyutlama ve Algoritmik Düşünme",
                    objectives: [
                        { id: "obj_1_1", active: true, code: "BOY.1.1", title: "Soyut programlama kavramlarını (değişken, döngü, fonksiyon) analoji ve bilgisayarsız etkinliklerle somutlaştırır." },
                        { id: "obj_1_2", active: true, code: "BOY.1.2", title: "Algoritmik problem çözme sürecinde ayrıştırma (decomposition) ve örüntü tanıma stratejilerini uygular." }
                    ]
                },
                {
                    id: "topic_2",
                    active: true,
                    title: "2. Bilişim Etiği ve Dijital Güvenlik",
                    objectives: [
                        { id: "obj_2_1", active: true, code: "BOY.2.1", title: "Siber zorbalık, dijital ayak izi ve kişisel veri gizliliği senaryolarında güvenli davranış biçimlerini ayırt eder." },
                        { id: "obj_2_2", active: true, code: "BOY.2.2", title: "Dijital içerik üretiminde telif hakları, Creative Commons lisansları ve yapay zekâ etik ilkelerini uygular." }
                    ]
                },
                {
                    id: "topic_3",
                    active: true,
                    title: "3. Öğretim Tasarımı ve Oyunlaştırma",
                    objectives: [
                        { id: "obj_3_1", active: true, code: "BOY.3.1", title: "Biçimlendirici geri bildirim ve uyarlanabilir alıştırma kurallarını öğrencinin öğrenme ihtiyacına göre yapılandırır." },
                        { id: "obj_3_2", active: true, code: "BOY.3.2", title: "Oyunlaştırma bileşenlerini farklı oyuncu eğilimlerine (Hexad) uygun ve aşırı rekabeti önleyecek biçimde tasarlar." }
                    ]
                }
            ],
            questions: [
                // --- KONU 1: Programlama Öğretiminde Soyutlama ve Algoritmik Düşünme (5 Onaylı) ---
                {
                    id: "q_1", topicId: "topic_1", objectiveId: "obj_1_1", status: "approved", source: "Uzman havuzu",
                    stem: "Bir bilişim öğretmeni, 6. sınıf öğrencilerine 'fonksiyon (alt program)' kavramını anlatırken günlük hayattan 'çay demleme makinesi' benzetmesini kullanıyor: 'Su ve çay yaprağı parametre olarak verilir, makine içindeki adımları çalıştırır ve sonuç olarak demlenmiş çay döndürür.' Öğretmenin bu yaklaşımı hangi pedagojik ilkeye dayanmaktadır?",
                    options: [
                        "Soyut programlama yapılarını bilinen somut bir analoji ile zihinde modellemek",
                        "Öğrencilere doğrudan sözdizimi (syntax) kurallarını ezberletmek",
                        "Hata ayıklama hızını ölçmek için zaman baskısı oluşturmak",
                        "Nesne yönelimli kalıtım hiyerarşisini görselleştirmek"
                    ],
                    correctIndex: 0,
                    explanation: "Fonksiyonların girdi-işlem-çıktı mantığını günlük yaşamdaki bir makineye benzetmek 'analoji' kullanımıdır ve soyut kavramların bilişsel yükünü azaltır.",
                    hint: "Bilinmeyen soyut bir kavramı, öğrencinin günlük hayattan bildiği somut bir sürece benzetme tekniğini düşünün."
                },
                {
                    id: "q_2", topicId: "topic_1", objectiveId: "obj_1_1", status: "approved", source: "Uzman havuzu",
                    stem: "Bilgisayar laboratuvarında elektrik kesintisi yaşandığı bir derste öğretmen, sıralama algoritmalarını (Bubble Sort) öğretmek için boyları farklı 6 öğrenciyi tahtaya çıkarır ve yalnızca yan yana duran iki öğrencinin boylarını kıyaslayarak yer değiştirmelerini ister. Bu etkinlik hangi yaklaşımın örneğidir?",
                    options: [
                        "Bilgisayarsız Bilgisayar Bilimi (CS Unplugged)",
                        "Programlı Öğretim Makinesi",
                        "Uzaktan Senkron Laboratuvar",
                        "Ters Yüz Edilmiş Değerlendirme"
                    ],
                    correctIndex: 0,
                    explanation: "Bilgisayar donanımı kullanmadan fiziksel hareketler ve grup oyunlarıyla algoritmik mantığı öğretmeye CS Unplugged (Bilgisayarsız Bilgisayar Bilimi) denir.",
                    hint: "Ekran veya bilgisayar kullanmadan fiziksel canlandırma ile algoritma öğretmeyi amaçlayan yaklaşımı seçin."
                },
                {
                    id: "q_3", topicId: "topic_1", objectiveId: "obj_1_2", status: "approved", source: "Uzman havuzu",
                    stem: "Öğrencilerden 'Akıllı Okul Kütüphanesi Otomasyonu' geliştirmeleri istendiğinde, bir öğrenci problemi tek parça halinde kodlamak yerine 'Üye Kaydı', 'Kitap Ödünç Verme' ve 'Gecikme Hesaplama' olarak üç küçük alt probleme bölüyor. Bu öğrenci algoritmik düşünmenin hangi bileşenini kullanmıştır?",
                    options: [
                        "Ayrıştırma (Decomposition)",
                        "Veri Şifreleme (Encryption)",
                        "Doğrusal Arama (Linear Search)",
                        "Derleme (Compilation)"
                    ],
                    correctIndex: 0,
                    explanation: "Karmaşık bir problemi yönetilebilir ve çözülebilir daha küçük alt parçalara bölme becerisi algoritmik düşünmede 'Ayrıştırma (Decomposition)' olarak adlandırılır.",
                    hint: "Büyük ve karmaşık bir sistemi küçük, yönetilebilir modüllere ayırma adımının adını hatırlayın."
                },
                {
                    id: "q_4", topicId: "topic_1", objectiveId: "obj_1_2", status: "approved", source: "Uzman havuzu",
                    stem: "Bir öğrenci ekranında 10 farklı geometrik şekil çizerken her seferinde 'ileri git, 90 derece dön' komutlarını 4 kez alt alta yazmak yerine tekrar eden yapıyı fark ederek '4 defa tekrarla' döngü bloğunu kullanıyor. Öğrencinin tekrar eden adımları fark etmesi hangi algoritmik beceridir?",
                    options: [
                        "Örüntü Tanıma (Pattern Recognition)",
                        "Sözdizimi Hata Ayıklama",
                        "Donanım Soyutlama",
                        "İkili Arama Ağacı Kurma"
                    ],
                    correctIndex: 0,
                    explanation: "Problemin içindeki benzerlikleri ve tekrar eden dizileri yakalayarak döngü veya fonksiyon yapısına dönüştürmek 'Örüntü Tanıma' becerisidir.",
                    hint: "Tekrarlayan adımları fark edip genelleştirme yapmayı sağlayan algoritmik düşünme basamağını düşünün."
                },
                {
                    id: "q_5", topicId: "topic_1", objectiveId: "obj_1_1", status: "approved", source: "Uzman havuzu",
                    stem: "Bir harita uygulaması tasarlanırken binaların içindeki mobilyaların ve ağaç yapraklarının gizlenip yalnızca yolların ve kavşakların çizilmesi, programlama öğretimindeki hangi temel kavramın günlük yaşam karşılığıdır?",
                    options: [
                        "Soyutlama (Abstraction) — Gereksiz ayrıntıları gizleyip öze odaklanma",
                        "Sonsuz Döngü (Infinite Loop) — İşlemi durmaksızın tekrarlama",
                        "Tür Dönüşümü (Type Casting) — Metni sayıya çevirme",
                        "Sıralı Erişim — Verileri baştan sona okuma"
                    ],
                    correctIndex: 0,
                    explanation: "Amaca hizmet etmeyen karmaşık ayrıntıları gizleyerek yalnızca temel işlevi ve yapıyı görünür kılmak 'Soyutlama (Abstraction)' ilkesidir.",
                    hint: "Karmaşıklığı yönetmek için gereksiz detayları filtreleyip temel modele odaklanma ilkesi hangisidir?"
                },

                // --- KONU 2: Bilişim Etiği ve Dijital Güvenlik (5 Onaylı) ---
                {
                    id: "q_6", topicId: "topic_2", objectiveId: "obj_2_1", status: "approved", source: "Uzman havuzu",
                    stem: "Bir ortaokul öğrencisi, okul kulübü hesabına giriş yapmak isterken kendisine 'Hesabınız askıya alındı, şifrenizi doğrulamak için hemen bu bağlantıya tıklayın' şeklinde aciliyet içeren bir e-posta alıyor. Bağlantı adresi okulun resmi alan adından farklı görünüyor. Bu durum hangi siber güvenlik tehdidine örnektir?",
                    options: [
                        "Oltalama (Phishing) Saldırısı",
                        "Fidye Yazılımı (Ransomware) Şifrelemesi",
                        "Donanım Arızası",
                        "Açık Kaynak Lisans İhlali"
                    ],
                    correctIndex: 0,
                    explanation: "Güvenilir bir kurum gibi görünerek sahte bağlantılar ve aciliyet duygusuyla kullanıcıların parola/kimlik bilgilerini çalmayı hedefleyen saldırı türü Oltalama (Phishing)'dır.",
                    hint: "Sahte e-posta ve taklit web sayfası üzerinden parola ele geçirme girişiminin adını hatırlayın."
                },
                {
                    id: "q_7", topicId: "topic_2", objectiveId: "obj_2_1", status: "approved", source: "Uzman havuzu",
                    stem: "Sosyal medyada herkese açık profilde okul formasının armasını, ev sokağının tabelasını ve doğum tarihini paylaşan bir öğrenciye öğretmeni hangi kavram üzerinden rehberlik etmelidir?",
                    options: [
                        "Aktif dijital ayak izi ve kişisel verilerin mahremiyeti riskleri",
                        "İşlemci önbellek (cache) temizliği",
                        "Bulut depolama sıkıştırma algoritmaları",
                        "Telif hakkı devir sözleşmeleri"
                    ],
                    correctIndex: 0,
                    explanation: "Kullanıcının kendi isteğiyle paylaştığı konum, okul ve kimlik bilgileri 'aktif dijital ayak izi' oluşturur ve fiziksel/dijital güvenlik açıklarına yol açar.",
                    hint: "İnternette bilerek paylaştığımız bilgilerin kalıcı iz bırakması ve gizlilik riski oluşturması hangi kavramla açıklanır?"
                },
                {
                    id: "q_8", topicId: "topic_2", objectiveId: "obj_2_2", status: "approved", source: "Uzman havuzu",
                    stem: "Bir öğrenci hazırladığı eğitsel sunumda internetten bulduğu bir fotoğrafı kullanmak istiyor. Fotoğrafın altında 'CC BY-NC' lisansı yer alıyor. Öğrencinin bu görseli etik ve yasal biçimde kullanabilmesi için hangi iki koşula uyması gerekir?",
                    options: [
                        "Eser sahibine atıf yapmak (BY) ve ticari amaçla kullanmamak (NC)",
                        "Eser sahibinden izin almadan satmak ve adını gizlemek",
                        "Görseli değiştirip kendi eseri gibi tescil ettirmek",
                        "Yalnızca basılı kitaplarda kullanıp dijital ortamda paylaşmamak"
                    ],
                    correctIndex: 0,
                    explanation: "Creative Commons lisanslarında 'BY' (Attribution) eser sahibine kaynak göstermeyi, 'NC' (Non-Commercial) ise ticari kazanç amacıyla kullanmamayı şart koşar.",
                    hint: "CC kısaltmalarından 'BY' (kaynak gösterme) ve 'NC' (ticari olmama) ifadelerinin karşılığını düşünün."
                },
                {
                    id: "q_9", topicId: "topic_2", objectiveId: "obj_2_2", status: "approved", source: "Uzman havuzu",
                    stem: "Bir lise öğrencisi, proje ödevindeki tüm araştırma metnini üretken yapay zekâ aracına yazdırıp hiçbir doğrulama yapmadan ve yapay zekâ kullanımını belirtmeden kendi emeği gibi teslim etmiştir. Bu davranış bilişim etiği açısından en doğru nasıl sınıflandırılır?",
                    options: [
                        "Akademik dürüstlük ihlali ve kaynak/araç şeffaflığının göz ardı edilmesi",
                        "Yaratıcı ortaklık (Creative Commons) paylaşımı",
                        "Siber zorbalık bildirimi",
                        "Veri tabanı normalizasyonu"
                    ],
                    correctIndex: 0,
                    explanation: "Üretken YZ çıktılarının kontrol edilmeden ve şeffaf biçimde beyan edilmeden kişinin kendi özgün çalışması gibi sunulması akademik dürüstlük ilkesine aykırıdır.",
                    hint: "Başka bir kaynak veya araçtan üretilen içeriği kendi çalışması gibi sunmanın akademik etikteki karşılığı nedir?"
                },
                {
                    id: "q_10", topicId: "topic_2", objectiveId: "obj_2_1", status: "approved", source: "Uzman havuzu",
                    stem: "Sınıf içi mesajlaşma grubunda bir öğrencinin izni olmadan çekilmiş komik bir fotoğrafı paylaşılıp alaycı yorumlar yapılmaktadır. Bilişim öğretmeni bu olayda öncelikle hangi müdahale yaklaşımını benimsemelidir?",
                    options: [
                        "Siber zorbalığın dijital ortamdaki kalıcı etkisini açıklayıp içeriğin kaldırılmasını sağlamak ve empati/dijital vatandaşlık çalışması yapmak",
                        "Olayı görmezden gelip yalnızca ders kitabındaki donanım ünitesine devam etmek",
                        "Fotoğrafı okul panosuna asarak herkesin görmesini sağlamak",
                        "Tüm öğrencilerin bilgisayar kullanımını dönem sonuna kadar yasaklamak"
                    ],
                    correctIndex: 0,
                    explanation: "Siber zorbalıkta öncelik mağdurun korunması, zararlı içeriğin hızla kaldırılması ve öğrencilere dijital empati ile sorumluluk bilincinin kazandırılmasıdır.",
                    hint: "Siber zorbalık vakalarında hem koruyucu hem de eğitici müdahalenin birlikte nasıl yapılacağını düşünün."
                },

                // --- KONU 3: Öğretim Tasarımı ve Oyunlaştırma (5 Onaylı) ---
                {
                    id: "q_11", topicId: "topic_3", objectiveId: "obj_3_1", status: "approved", source: "Uzman havuzu",
                    stem: "Bir uyarlanabilir alıştırma yazılımında öğrenci 'Kazanım A'ya ait bir soruyu yanlış yanıtladığında sistemin hemen aynı soruyu tekrar ekrana getirmesi neden pedagojik olarak hatalıdır?",
                    options: [
                        "Öğrenci kavramı öğrenmek yerine doğru şıkkın metnini veya yerini ezberleyerek yanıltıcı başarı gösterebilir",
                        "Aynı soruyu tekrar göstermek ekran çözünürlüğünü bozar",
                        "Öğrenciler aynı soruyu ikinci kez görünce puan kazanamaz",
                        "Veritabanındaki toplam soru sayısını azaltır"
                    ],
                    correctIndex: 0,
                    explanation: "Aynı sorunun tekrarı yalnızca kısa süreli hatırlamayı ölçer. Gerçek öğrenme için aynı kazanıma ait farklı bir senaryo sorusu yönlendirilmelidir.",
                    hint: "'Sorunun cevabını hatırlamak' ile 'kazanımı kavramak' arasındaki farka odaklanın."
                },
                {
                    id: "q_12", topicId: "topic_3", objectiveId: "obj_3_1", status: "approved", source: "Uzman havuzu",
                    stem: "Çoktan seçmeli bir alıştırma sisteminde tek bir doğru yanıtın 'konuya tam hâkimiyet' olarak kabul edilmemesinin ve art arda 2 farklı soruda başarı aranmasının temel nedeni nedir?",
                    options: [
                        "Tahmin (şans) faktörünü azaltmak ve kazanımın farklı bağlamlarda transfer edildiğini doğrulamak",
                        "Öğrencilerin sistemde geçirdiği süreyi yapay olarak uzatmak",
                        "Öğretmenin rapor ekranını daha kalabalık göstermek",
                        "Rozet kazanımını imkânsız hale getirmek"
                    ],
                    correctIndex: 0,
                    explanation: "4 seçenekli sorularda %25 şans başarısı vardır. Farklı senaryolarda ardışık doğru yanıt aramak, kavramın gerçekten öğrenildiğini güvence altına alır.",
                    hint: "Şans eseri doğru işaretleme ihtimalini elemek için ne yapılması gerektiğini düşünün."
                },
                {
                    id: "q_13", topicId: "topic_3", objectiveId: "obj_3_2", status: "approved", source: "Uzman havuzu",
                    stem: "Sadece en yüksek puanlı ilk 3 öğrenciyi gösteren genel bir liderlik tablosu kullanıldığında, alt sıralardaki öğrencilerin motivasyonunu kaybedip sistemi terk ettiği görülmüştür. Bu riski önlemek için en uygun tasarım değişikliği hangisidir?",
                    options: [
                        "Genel sıralama yerine bireysel ustalık çubukları ve hata sonrası toparlanma ödülleri sunmak",
                        "Son sıradaki öğrencilerin isimlerini kırmızı renkle vurgulamak",
                        "Yanlış yanıt veren öğrencilerin mevcut puanlarını silmek",
                        "Sadece en hızlı tıklayan öğrenciye ekstra rozet vermek"
                    ],
                    correctIndex: 0,
                    explanation: "Aşırı rekabet düşük öz-yeterliğe sahip öğrencileri dışlar. Bireysel gelişim odaklı ustalık göstergeleri tüm öğrencilerin kendi hızında ilerlemesini destekler.",
                    hint: "Rekabet kaynaklı dışlanmayı önlemek için kıyaslamayı kişinin kendi gelişimiyle nasıl kurgularsınız?"
                },
                {
                    id: "q_14", topicId: "topic_3", objectiveId: "obj_3_2", status: "approved", source: "Uzman havuzu",
                    stem: "Marczewski'nin Hexad oyuncu eğilimleri modeline göre; kavramsal ipuçlarını incelemeyi, farklı senaryoları merakla araştırmayı ve kendi öğrenme yolunu seçmeyi seven bir öğrencide hangi eğilim baskındır?",
                    options: [
                        "Kaşif / Özgür Ruh (Free Spirit / Explorer)",
                        "Bozucu (Disruptor)",
                        "Sadece Ödül Odaklı Oyuncu (Player)",
                        "Sosyalizer (Socialiser)"
                    ],
                    correctIndex: 0,
                    explanation: "Hexad modelinde otonomi, merak ve sistemin derinliklerini keşfetme isteği Özgür Ruh / Kaşif eğilimiyle açıklanır.",
                    hint: "Özerklik ve merak duygusuyla ipuçlarını ve yeni yolları keşfetmeyi seven eğilimi seçin."
                },
                {
                    id: "q_15", topicId: "topic_3", objectiveId: "obj_3_1", status: "approved", source: "Uzman havuzu",
                    stem: "Öğrencinin yanlış yanıtı üzerine ekranda yalnızca 'Yanlış!' yazmak yerine; 'Döngü sayacını 1 yerine 0'dan başlattığınızda adım sayısı bir fazla çalışır; başlangıç değerini tekrar inceleyin' mesajının gösterilmesi hangi değerlendirme yaklaşımıdır?",
                    options: [
                        "Açıklayıcı ve yönlendirici biçimlendirici geri bildirim",
                        "Yargılayıcı özetleyici notlandırma",
                        "Rastgele ceza puanı uygulaması",
                        "Akran sıralama ölçütü"
                    ],
                    correctIndex: 0,
                    explanation: "Hatanın mantıksal kaynağını işaret ederek öğrencinin kendi doğrusunu bulmasına rehberlik eden bu mesaj biçimlendirici geri bildirimdir.",
                    hint: "Cevabı doğrudan söylemeden hatanın nedenini açıklayan geri bildirim türünü bulun."
                },

                // --- ONAY BEKLEYEN ÖRNEK YZ SORUSU (1 Adet) ---
                {
                    id: "q_16", topicId: "topic_1", objectiveId: "obj_1_1", status: "pending", source: "YZ taslağı",
                    stem: "[YZ Taslağı] Bir öğretmen, değişken (variable) kavramını anlatırken öğrencilere üzeri etiketli karton kutular dağıtır ve 'Her kutunun içinde aynı anda yalnızca tek bir sayı kartı durabilir; yeni bir kart koyduğunuzda eskisi çıkar' der. Bu etkinlik hangi öğretim stratejisini yansıtmaktadır?",
                    options: [
                        "Soyut bellek hücresi kavramını somut bir analoji ve fiziksel materyalle modellemek",
                        "Öğrencilere ikili sayı sisteminde toplama işlemi ezberletmek",
                        "Derleyici optimizasyon kurallarını test etmek",
                        "Sadece düz anlatım yöntemiyle tanım yazdırmak"
                    ],
                    correctIndex: 0,
                    explanation: "Değişkenlerin bellek tutma davranışını etiketli kutu analojisiyle somutlaştırmak soyut kavram öğretiminde etkili bir pedagojik stratejidir.",
                    hint: "Soyut bellek yapısını fiziksel bir kutu benzetmesiyle anlatma yöntemini düşünün."
                }
            ],
            users: [
                { username: "ogretmen", password: "1234", fullName: "Dr. Elif Arslan", role: "teacher" },
                { username: "ogrenci1", password: "1234", fullName: "Ayşe Yılmaz", role: "student" },
                { username: "ogrenci2", password: "1234", fullName: "Mehmet Kaya", role: "student" },
                { username: "ogrenci3", password: "1234", fullName: "Zeynep Demir", role: "student" }
            ],
            studentRecords: {}
        };
