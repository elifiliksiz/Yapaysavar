# Ödev Analiz ve Takip Sistemi

Bu proje, öğrencilerin ödevlerini analiz etmek ve takip etmek için geliştirilmiş modern bir web uygulamasıdır.

## 🛠️ Teknolojiler

- **Frontend Framework:** React + Vite
- **Dil:** TypeScript
- **Stil:** Tailwind CSS
- **Veritabanı & Backend:** Firebase
- **Diğer Kütüphaneler:**
  - `framer-motion`: Animasyonlar için
  - `lucide-react`: İkon seti
  - `canvas-confetti`: Görsel efektler
  - `mammoth`: Word belgesi işleme
  - `pdfjs-dist`: PDF işleme

## 🚀 Kurulum

Projeyi yerel ortamınızda çalıştırmak için aşağıdaki adımları izleyin:

1. **Repoyu klonlayın:**
   ```bash
   git clone <repo-url>
   cd odev_takip
   ```

2. **Bağımlılıkları yükleyin:**
   ```bash
   npm install
   ```

3. **Geliştirme sunucusunu başlatın:**
   ```bash
   npm run dev
   ```

4. Tarayıcınızda `http://localhost:5173` (veya terminalde belirtilen port) adresine gidin.

## 📁 Proje Yapısı

- `/src` - Kaynak kodları
  - `/components` - Yeniden kullanılabilir bileşenler
  - `/services` - API ve dış servis bağlantıları
- `/public` - Statik dosyalar

## 🐳 Docker ile Deploy

### Yerel Test

Docker imajını build etmek ve test etmek için:

```bash
# Docker imajını build et
docker build -t odev-takip .

# Container'ı çalıştır
docker run -d -p 8080:80 --name odev-takip odev-takip

# Tarayıcıda http://localhost:8080 adresine git
```

### Coolify ile Deploy

1. Coolify dashboard'unda yeni bir kaynak oluşturun
2. Git repository'nizi bağlayın
3. Build Pack olarak **Dockerfile** seçin
4. Port ayarlarında **80** portunu belirtin
5. Deploy butonuna tıklayın

Coolify otomatik olarak:
- Dockerfile'ı kullanarak build yapacak
- Nginx sunucusu ile uygulamayı serve edecek
- SSL sertifikası ekleyecek
- Otomatik health check yapacak

## 📜 Lisans

Bu proje özel kullanım içindir.
# Yapaysavar
