// // gallery.js dosyası - localStorage desteği eklendi.

// // Özel Modal/Alert Kutusu nesnesi (HTML'den kopyalandı)
// const alertModal = {
//     modal: document.getElementById('custom-alert-modal'),
//     title: document.getElementById('alert-title'),
//     message: document.getElementById('alert-message'),
//     show: (titleText, messageText) => {
//         alertModal.title.textContent = titleText;
//         alertModal.message.textContent = messageText;
//         alertModal.modal.classList.remove('hidden');
//         alertModal.modal.classList.add('flex');
//     },
//     hide: () => {
//         alertModal.modal.classList.add('hidden');
//         alertModal.modal.classList.remove('flex');
//     }
// };

// const STORAGE_KEY = 'arkadasim_galeri_resimleri';

// // 1. Verileri yerel depolamadan yükle veya boş bir diziyle başla
// function loadGalleryFromStorage() {
//     const data = localStorage.getItem(STORAGE_KEY);
//     try {
//         // Eğer depoda veri varsa, JSON'dan çöz (parse)
//         return data ? JSON.parse(data) : [];
//     } catch (e) {
//         // Veri bozuksa, konsola hatayı bas ve boş dizi döndür
//         console.error("Yerel depolama verisi bozuk. Sıfırlanıyor.", e);
//         return [];
//     }
// }

// // 2. Mevcut veriyi yerel depolamaya kaydet
// function saveGalleryToStorage(images) {
//     // Veriyi JSON formatına dönüştür (stringify) ve kaydet
//     localStorage.setItem(STORAGE_KEY, JSON.stringify(images));
// }

// // Resimlerin saklanacağı dizi (başlangıçta depodan yüklenir)
// let galleryImages = loadGalleryFromStorage();


// // Galeri içeriğini HTML'e çizen ana fonksiyon
// function renderGallery() {
//     const galleryContainer = document.getElementById('gallery-container');
//     const galleryStatus = document.getElementById('gallery-status');
//     galleryContainer.innerHTML = ''; // Eski içeriği temizle

//     if (galleryImages.length === 0) {
//         galleryStatus.textContent = 'Henüz resim yok. İlk resmi sen ekle!';
//         return;
//     }
    
//     galleryStatus.textContent = `Mevcut Resimler Listeleniyor (${galleryImages.length} adet):`;

//     galleryImages.forEach(data => {
//         const item = document.createElement('div');
//         item.className = 'bg-white p-4 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1';
//         item.innerHTML = `
//             <img src="${data.url}"
//                 onerror="this.onerror=null;this.src='https://placehold.co/400x300/a78bfa/ffffff?text=Yüklenemedi';"
//                 alt="${data.description || 'Galeri Resmi'}"
//                 class="w-full h-40 object-cover rounded-lg mb-3 border-2 border-emerald-300">
//             <p class="font-semibold text-lg text-gray-800 truncate">${data.description || 'Açıklama Yok'}</p>
//         `;
//         galleryContainer.appendChild(item);
//     });
// }


// // Yeni Resim Ekleme İşlemi (HTML butonu bu fonksiyonu çağıracak)
// window.addImageToGallery = function() {
//     const imageUrl = document.getElementById('image-url').value.trim();
//     const description = document.getElementById('image-description').value.trim();

//     if (!imageUrl || !description) {
//         alertModal.show('Uyarı', 'Görsel URL ve Açıklama alanları boş bırakılamaz, gardaşım!');
//         return;
//     }

//     // Yeni resmi diziye ekle
//     galleryImages.push({ url: imageUrl, description: description });
    
//     // YEREL DEPOLAMAYA KAYDET (Kalıcılığı Sağlayan Adım)
//     saveGalleryToStorage(galleryImages); 

//     // Alanları temizle
//     document.getElementById('image-url').value = '';
//     document.getElementById('image-description').value = '';
    
//     // Galeriyi yeniden çiz
//     renderGallery();

//     alertModal.show('Başarılı!', 'Resim başarıyla galeriye eklendi ve kaydedildi.');
// };

// // Sayfa yüklendiğinde galeriyi bir kez çiz
// document.addEventListener('DOMContentLoaded', renderGallery);

// // Bu renderGallery fonksiyonunu dışarı açıyoruz ki, Sekme Yönetimi'nde de kullanılabilsin
// window.renderGallery = renderGallery;