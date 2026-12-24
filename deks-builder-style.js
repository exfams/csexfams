(function () {
  var URL_DATA = "https://work-kostum-builder-default-rtdb.asia-southeast1.firebasedatabase.app/konfirmasi_merchant.json";
  var CACHE = "tkm";
  var DEFAULT = {
    catatan: "Upload bukti transfer klik disini.\nEstimasi Saldo Masuk 5 - 25 Menit.",
    deskripsi: "Estimasi saldo masuk Konfirmasi <b>QRIS MerchantPay 5 - 25 Menit, bisa lebih lama lagi tergantung Transaksi Padat.</b>\n\nJika ingin cepat saldo masuk gunakan\n<b>QRIS OTOMATIS</b> Opsi pertama."
  };
  var data = {};

  function pasang(id, kunci) {
    var el = document.getElementById(id);
    if (!el) return;
    var teks = data[kunci] && data[kunci].trim() ? data[kunci] : DEFAULT[kunci];
    if (el.getAttribute("data-v") !== teks) {
      el.setAttribute("data-v", teks);
      el.innerHTML = teks.replace(/\n/g, "<br>");
    }
  }

  function tampil() {
    pasang("noteMerchant", "catatan");
    pasang("deskMerchant", "deskripsi");
  }

  // Tampilkan data terakhir (anti kedip)
  try {
    var lama = JSON.parse(localStorage.getItem(CACHE));
    if (lama) { data = lama; tampil(); }
  } catch (e) {}

  // Kalau Firebase lambat, default tetap muncul
  var tunggu = setTimeout(tampil, 1500);

  function terima(e) {
    clearTimeout(tunggu);
    var pesan = JSON.parse(e.data);
    var kunci = pesan.path.slice(1);
    if (kunci) data[kunci] = pesan.data;
    else if (e.type === "patch") Object.assign(data, pesan.data);
    else data = pesan.data || {};
    tampil();
    try { localStorage.setItem(CACHE, JSON.stringify(data)); } catch (err) {}
  }

  if (!window.EventSource) return tampil();

  var stream = new EventSource(URL_DATA);
  stream.addEventListener("put", terima);
  stream.addEventListener("patch", terima);
  stream.onerror = tampil;
})();
