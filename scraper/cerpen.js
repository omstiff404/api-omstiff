const CERPEN = [
  {
    title: "Payung Merah",
    cerita:
      "Di halte basah oleh hujan, Rani menemukan payung merah tanpa pemilik. Ia menunggu, tapi tidak ada yang datang. Tahun berikutnya di halte yang sama, seorang pemuda membawa payung biru dan tersenyum. \"Tahun lalu aku meninggalkan payung merah,\" katanya. \"Agar seseorang punya alasan untuk menunggu.\"",
  },
  {
    title: "Kopi Pagi",
    cerita:
      "Setiap pagi kakek membuat dua cangkir kopi. Satu untuknya, satu untuk kursi kosong di seberang. Cucunya bertanya kenapa. \"Agar aku tidak lupa rasa berbagi,\" jawab kakek, \"meski yang diajak bicara hanya kenangan.\"",
  },
  {
    title: "Surat yang Tidak Terkirim",
    cerita:
      "Di laci meja, ada tumpukan surat yang tidak pernah dikirim. Semua ditujukan pada nama yang sama. Di surat terakhir tertulis: \"Aku belajar melepaskan dengan menulis, bukan mengirim.\"",
  },
  {
    title: "Jam Dinding",
    cerita:
      "Jam dinding di rumah itu berhenti pukul 03.17. Tidak ada yang memperbaiki. \"Itu jam terakhir ibu tersenyum,\" kata ayah. Sejak itu, rumah itu punya waktu sendiri.",
  },
];

export async function randomCerpen() {
  return CERPEN[Math.floor(Math.random() * CERPEN.length)];
}
export default randomCerpen;
