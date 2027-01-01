# Akıllı masaüstü • Deneysel sürüm

OpenBot ana dalını temel alır. Bu dal resmî dağıtım değildir.

## Linux

OpenBot penceresindeyken Ctrl+Alt+Shift+O tuşlarına bas veya sistem tepsisinden Akıllı masaüstü seçeneğini aç.

### Otomatik model seçimi

Başlangıçta kapalıdır. Bu bilgisayarın barındırdığı Codex ajanlarında otomatik yedekleri etkinleştir ve aynı hesaba uygun modeller ekle. Ayar bu sunucudaki tüm uygun ajanların ana sohbetlerini etkiler. Ajanın kalıcı model seçimi değişmez. Dosya ekleri, toplu iletiler, eğik çizgi komutları, görevler ve kanallar kapsam dışıdır.

- Ekonomik mod adında mini, nano, lite, flash veya spark bulunan bir modeli tercih eder.
- Performans modu diğer modelleri tercih eder.
- Dengeli mod metin uzunluğu ve Türkçe veya İngilizce anahtar kelimelerle seçim yapar.
- Özel mod basit isteklerde ilk uygun yedeği, karmaşık isteklerde ana modeli tercih eder.

Gerçek fiyat ve kalite ölçülmez. Uygun seçenek bulunamazsa mevcut model korunur. Mevcut kota ve yedekleme kuralları ayrıca geçerlidir.

### Sesle açma

Linux paketi hazırlanırken Electron Builder, PocketSphinx 5.1.1'i doğrulanmış paket özetleriyle doğrudan resources/smart-desktop dizinine kurar. Ardından sistem paketlerini kullanmadan anahtar kelime dosyasını ve ses modelini yüklemeyi dener. Bu adım başarısız olursa paketleme durur.

Hedef mimaride Linux, /usr/bin/python3 ve pip ile derle. Hazır Python paketi bulunmazsa C derleyicisi, CMake ve Python geliştirme dosyaları da gerekir. Çalıştıran makinede aynı Python ana ve alt sürümü, arecord ve Glide gerekir. Kaynaktan doğrudan çalıştırırken PocketSphinx 5.1.1 ayrıca /usr/bin/python3 tarafından erişilebilir olmalıdır.

Dinlemeyi açınca en fazla 30 dakika mikrofondan yerel olarak örnek alınır. Ses dosyası yazılmaz. İngilizce “Hey OpenBot” algılanınca dinleme biter ve Glide açılır. Gerçek seslerde kaçırma veya yanlış tetikleme olabilir. Glide'ın kendi izin ve sağlayıcı ayarları geçerlidir. Aynı menüden durdurabilirsin.

## iPhone

Yeni uyandırma eylemi iOS 26 veya üstü için yeni bir yerel derleme gerektirir. Kestirmeler uygulamasında OpenBot → Bilgisayarı uyandır eylemine bilgisayarın özel IPv4 ve Ethernet MAC adreslerini gir. Yerel ağ iznini ver. Bu eylem UDP 9 üzerinden tek hedefe bir paket yollar. Başarı mesajı yalnızca paketin gönderildiğini belirtir. Ağın uyuyan cihazın adresini çözebilmesi gerekir. Bu nedenle uzun uykularda yönlendiricide sabit ARP kaydı gerekebilir. Ağ kartı ve firmware uyandırmayı desteklemeli ve ayar açık olmalıdır. Wi-Fi için ayrıca WoWLAN gerekir.

Alternatif olarak aynı ağdaki açık bir makinede python3 scripts/smart-desktop/wake.py MAC komutu yerel yayın paketi gönderir. MAC yerine hedefin gerçek adresini yaz.

Sesli konuşma için OpenBot kestirme ayarlarından ajanı seç. iPhone Kestirmeler'de mevcut Talk to Agent eylemini seç. İstersen önce uyandırma adımını ve bilgisayarın hazır olması için bekleme adımını ekle. Ayarlar → Erişilebilirlik → Vokal Kestirmeleri'nde ifadeyi bu kestirmeye bağla. Bu seçenek mikrofonu kullanır. Pil tüketimini azaltmak için Siri veya Eylem düğmesini tercih edebilirsin. Otomatik bağlantı kontrolü ve masaüstü açılışı bu sürümde yoktur.

## Yerel doğrulama

- bun scripts/smart-desktop/check.mjs
- python3 -B scripts/smart-desktop/check.py
- bun run typecheck:node
- bun run build

Model seçimi ve paket yapısı çevrim dışı sınandı. Canlı sağlayıcı, iOS derlemesi, gerçek cihaz uyandırma ve pil ölçümü doğrulanmadı.
