// CV Photo Upload Functionality - PERMANENT PHOTO MODE
document.addEventListener('DOMContentLoaded', function() {
    const photoContainer = document.querySelector('.photo-container');
    const photoInput = document.getElementById('photo-input');
    const profilePhoto = document.getElementById('profile-photo');
    const photoPlaceholder = document.querySelector('.photo-placeholder');

    // CEK APAKAH SUDAH ADA FOTO PERMANEN
    const savedPhoto = localStorage.getItem('cv-profile-photo');

    if (savedPhoto) {
        // ===========================================
        // MODE PERMANEN - FOTO SUDAH ADA DAN TIDAK BISA DIUBAH
        // ===========================================

        // Tampilkan foto yang sudah tersimpan
        profilePhoto.src = savedPhoto;
        profilePhoto.style.display = 'block';
        photoPlaceholder.style.display = 'none';

        // Styling permanen - border hijau dengan glow
        photoContainer.style.border = '4px solid rgba(16, 185, 129, 0.8)';
        photoContainer.style.boxShadow = '0 0 20px rgba(16, 185, 129, 0.5)';
        photoContainer.style.cursor = 'default';

        // Indikator permanen
        photoPlaceholder.innerHTML = '<i class="fas fa-lock"></i><span>Foto Permanen</span>';
        photoPlaceholder.style.color = 'rgba(255, 255, 255, 0.9)';

        // Hapus input file dari DOM
        if (photoInput) {
            photoInput.remove();
        }

        // BLOKIR SEMUA INTERAKSI - Tidak ada event listener yang ditambahkan
        // Keluar dari fungsi, tidak ada kode upload yang dijalankan
        return;

    } else {
        // ===========================================
        // MODE UPLOAD - BELUM ADA FOTO, BISA UPLOAD SEKALI
        // ===========================================

        // Handle klik untuk upload
        photoContainer.addEventListener('click', function() {
            photoInput.click();
        });

        // Handle file input change
        photoInput.addEventListener('change', function(event) {
            const file = event.target.files[0];

            if (file) {
                // Validasi tipe file
                if (!file.type.startsWith('image/')) {
                    showNotification('Harap pilih file gambar yang valid.', 'error');
                    return;
                }

                // Validasi ukuran file (max 5MB)
                if (file.size > 5 * 1024 * 1024) {
                    showNotification('Ukuran file terlalu besar. Maksimal 5MB.', 'error');
                    return;
                }

                // Baca dan tampilkan gambar
                const reader = new FileReader();
                reader.onload = function(e) {
                    const imageData = e.target.result;

                    // SIMPAN KE LOCALSTORAGE PERMANENT
                    localStorage.setItem('cv-profile-photo', imageData);

                    // Tampilkan gambar
                    profilePhoto.src = imageData;
                    profilePhoto.style.display = 'block';
                    photoPlaceholder.style.display = 'none';

                    showNotification('Foto profil berhasil diupload dan disimpan permanen!', 'success');

                    // RELOAD HALAMAN untuk mengaktifkan mode permanen
                    setTimeout(() => {
                        location.reload();
                    }, 1500);
                };

                reader.onerror = function() {
                    showNotification('Gagal membaca file. Silakan coba lagi.', 'error');
                };

                reader.readAsDataURL(file);
            }
        });

        // Handle drag and drop
        photoContainer.addEventListener('dragover', function(event) {
            event.preventDefault();
            photoContainer.style.borderColor = 'rgba(255, 255, 255, 0.8)';
            photoContainer.style.transform = 'scale(1.05)';
        });

        photoContainer.addEventListener('dragleave', function(event) {
            event.preventDefault();
            photoContainer.style.borderColor = 'rgba(255, 255, 255, 0.3)';
            photoContainer.style.transform = 'scale(1)';
        });

        photoContainer.addEventListener('drop', function(event) {
            event.preventDefault();
            photoContainer.style.borderColor = 'rgba(255, 255, 255, 0.3)';
            photoContainer.style.transform = 'scale(1)';

            const files = event.dataTransfer.files;
            if (files.length > 0) {
                const file = files[0];
                if (file.type.startsWith('image/')) {
                    photoInput.files = files;
                    photoInput.dispatchEvent(new Event('change'));
                } else {
                    showNotification('Harap drop file gambar yang valid.', 'error');
                }
            }
        });

        // Context menu untuk hapus (hanya sebelum permanen)
        photoContainer.addEventListener('contextmenu', function(event) {
            event.preventDefault();

            if (profilePhoto.style.display === 'block') {
                if (confirm('Hapus foto profil?')) {
                    removePhoto();
                }
            }
        });

        // Fungsi hapus foto (hanya untuk mode upload)
        function removePhoto() {
            profilePhoto.style.display = 'none';
            photoPlaceholder.style.display = 'flex';
            localStorage.removeItem('cv-profile-photo');
            photoInput.value = '';
            showNotification('Foto profil dihapus.', 'info');
        }
    }

    // ===========================================
    // NOTIFICATION SYSTEM (untuk kedua mode)
    // ===========================================
    function showNotification(message, type = 'info') {
        // Hapus notifikasi yang ada
        const existingNotification = document.querySelector('.cv-notification');
        if (existingNotification) {
            existingNotification.remove();
        }

        // Buat elemen notifikasi
        const notification = document.createElement('div');
        notification.className = `cv-notification cv-notification-${type}`;
        notification.textContent = message;

        // Styling notifikasi
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '12px 20px',
            borderRadius: '8px',
            color: 'white',
            fontWeight: '500',
            fontSize: '14px',
            zIndex: '1000',
            opacity: '0',
            transform: 'translateY(-20px)',
            transition: 'all 0.3s ease',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)'
        });

        // Warna berdasarkan tipe
        switch (type) {
            case 'success':
                notification.style.backgroundColor = '#10b981';
                break;
            case 'error':
                notification.style.backgroundColor = '#ef4444';
                break;
            case 'warning':
                notification.style.backgroundColor = '#f59e0b';
                break;
            default:
                notification.style.backgroundColor = '#6b7280';
        }

        // Tambahkan ke DOM
        document.body.appendChild(notification);

        // Animasi masuk
        setTimeout(() => {
            notification.style.opacity = '1';
            notification.style.transform = 'translateY(0)';
        }, 10);

        // Hapus otomatis setelah 3 detik
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateY(-20px)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
});
