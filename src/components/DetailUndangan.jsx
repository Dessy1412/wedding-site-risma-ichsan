import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { motion } from "framer-motion";
import "../styles/detailundangan.css";
import { addRSVP, listenRSVP } from "../services/rsvpService";
import { DETAIL_IMAGES, loadFonts, preloadImages } from "../utils/preload";
import {
  FaMusic,
  FaPause,
  FaInstagram,
  FaClock,
  FaMapMarkerAlt,
  FaGift,
  FaCopy,
  FaMoneyCheckAlt,
  FaWhatsapp,
} from "react-icons/fa";

/* ------------------------------------------------------------------
   Animasi: muncul saat masuk layar, hilang saat keluar layar,
   jadi bisa diputar ulang baik scroll ke bawah maupun ke atas.
------------------------------------------------------------------- */
const EASE = [0.22, 1, 0.36, 1];
const VIEWPORT = { once: false, amount: 0.3, margin: "0px 0px -6% 0px" };

const reveal = (delay = 0) => ({
  initial: { opacity: 0, y: 22 },
  whileInView: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease: EASE },
  viewport: VIEWPORT,
});

const TARGET_DATE = new Date("2027-01-09T08:00:00+07:00").getTime();
const pad = (n) => String(n).padStart(2, "0");

/* Countdown dipisah supaya re-render tiap detik TIDAK menyentuh seluruh halaman */
function Countdown() {
  const [t, setT] = useState({ d: 0, h: 0, m: 0, s: 0 });

  useEffect(() => {
    const tick = () => {
      const diff = Math.max(TARGET_DATE - Date.now(), 0);
      setT({
        d: Math.floor(diff / 86400000),
        h: Math.floor((diff % 86400000) / 3600000),
        m: Math.floor((diff % 3600000) / 60000),
        s: Math.floor((diff % 60000) / 1000),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const items = [
    [t.d, "DAYS"],
    [pad(t.h), "HOURS"],
    [pad(t.m), "MINS"],
    [pad(t.s), "SECS"],
  ];

  return (
    <motion.div className="std-timer-row" {...reveal(0.08)}>
      {items.map(([value, label], i) => (
        <div key={label} style={{ display: "contents" }}>
          {i > 0 && <span className="std-colon">:</span>}
          <div className="std-time-box">
            <span className="std-number">{value}</span>
            <span className="std-label">{label}</span>
          </div>
        </div>
      ))}
    </motion.div>
  );
}

export default function DetailUndangan({ audioRef: sharedAudioRef }) {
  const localAudioRef = useRef(null);
  const audioRef = sharedAudioRef || localAudioRef;
  const wasPlayingRef = useRef(false);

  const [ready, setReady] = useState(false);
  const [showGift, setShowGift] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [nama, setNama] = useState("");
  const [ucapan, setUcapan] = useState("");
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);
  const [wishes, setWishes] = useState([]);

  /* 1. Kunci posisi di paling atas SEBELUM browser menggambar */
  useLayoutEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, []);

  /* 2. Tunggu font + semua gambar siap, baru render konten.
        Ini yang mencegah semua section "numpuk" lalu loncat ke Bride. */
  useEffect(() => {
    let alive = true;
    Promise.all([loadFonts(), preloadImages(DETAIL_IMAGES)]).then(() => {
      if (alive) setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  /* Setelah konten muncul, pastikan tetap di Hero */
  useLayoutEffect(() => {
    if (ready) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [ready]);

  /* 3. Musik */
  const playAudio = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false));
  }, []);

  useEffect(() => {
    playAudio();
  }, [playAudio]);

  const toggleMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      playAudio();
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  // Pause saat tab disembunyikan, lanjut hanya jika sebelumnya memang sedang main
  useEffect(() => {
    const onVisibility = () => {
      const audio = audioRef.current;
      if (!audio) return;
      if (document.hidden) {
        wasPlayingRef.current = !audio.paused;
        audio.pause();
        setIsPlaying(false);
      } else if (wasPlayingRef.current) {
        playAudio();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [playAudio]);

  /* 4. RSVP */
  useEffect(() => {
    const unsubscribe = listenRSVP((data) => setWishes(data));
    return () => unsubscribe();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (sending) return;

    if (!nama.trim() || !ucapan.trim() || !status) {
      alert("Nama, ucapan, dan konfirmasi kehadiran wajib diisi.");
      return;
    }

    setSending(true);
    try {
      await addRSVP({ nama: nama.trim(), ucapan: ucapan.trim(), status });
      setNama("");
      setUcapan("");
      setStatus("");
    } catch (error) {
      console.error(error);
      alert("Gagal mengirim ucapan. Silakan coba lagi.");
    } finally {
      setSending(false);
    }
  };

  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const el = document.createElement("textarea");
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
    }
    alert("Berhasil disalin ke clipboard!");
  };

  return (
    <div className="detail-undangan-wrapper">
      {/* Audio selalu dirender agar autoplay bisa langsung jalan */}
      {!sharedAudioRef && (
        <audio ref={localAudioRef} src="/images/music.mp3" loop />
      )}

      {!ready ? (
        <div className="detail-loader" aria-live="polite">
          <span className="detail-loader-spinner" />
          <p>Membuka undangan...</p>
        </div>
      ) : (
        <>
          <button
            onClick={toggleMusic}
            className="music-btn"
            aria-label="Musik"
          >
            {isPlaying ? <FaPause /> : <FaMusic />}
          </button>

          {/* Hero */}
          <section className="hero-container">
            <div className="hero-wrapper">
              <img
                src="/images/bghero.webp"
                alt="Hero Background Undangan"
                className="hero-image"
                decoding="async"
              />
              <div className="hero-content">
                <div className="hero-names-box">
                  <motion.p className="hero-subtitle" {...reveal(0.05)}>
                    THE WEDDING OF
                  </motion.p>
                  <motion.h1 className="hero-bride" {...reveal(0.12)}>
                    Risma
                  </motion.h1>
                  <motion.span className="hero-ampersand" {...reveal(0.18)}>
                    &amp;
                  </motion.span>
                  <motion.h1 className="hero-groom" {...reveal(0.24)}>
                    Ichsan
                  </motion.h1>
                </div>

                <div className="hero-date-box">
                  <motion.span className="hero-date-day" {...reveal(0.1)}>
                    09
                  </motion.span>
                  <motion.span className="hero-date-month" {...reveal(0.16)}>
                    Januari
                  </motion.span>
                  <motion.span className="hero-date-year" {...reveal(0.22)}>
                    2027
                  </motion.span>
                </div>

                <motion.div className="hero-initials" {...reveal(0.28)}>
                  <span>RI</span>
                </motion.div>
              </div>
            </div>
          </section>

          {/* Ayat */}
          <section className="quran-container">
            <div className="quran-wrapper">
              <img
                src="/images/bgquran.webp"
                alt="Quran Background"
                className="quran-image"
                decoding="async"
              />
              <div className="quran-content">
                <motion.div className="quran-initials" {...reveal(0)}>
                  RI
                </motion.div>
                <motion.p className="quran-text" {...reveal(0.08)}>
                  &quot;Dan di antara tanda-tanda (kebesaran)-Nyalah ialah Dia
                  menciptakan pasangan-pasangan untukmu dari jenismu sendiri,
                  agar kamu cenderung dan merasa tenteram kepadanya, dan Dia
                  menjadikan di antaramu rasa kasih dan sayang.&quot;
                </motion.p>
                <motion.p className="quran-source" {...reveal(0.14)}>
                  Q.S Ar-Rum : 21
                </motion.p>
              </div>
            </div>
          </section>

          {/* Bride & Groom */}
          <section className="bg-section-container">
            <div className="bg-header-box">
              <motion.h2 className="bg-main-title" {...reveal(0)}>
                Bride &amp; Groom
              </motion.h2>
              <motion.p className="bg-opening-text" {...reveal(0.08)}>
                Assalamu’alaikum Warahmatullahi Wabarakatuh
                <br />
                Maha Suci Allah yang telah menciptakan makhluk-Nya
                berpasang-pasangan. Ya Allah semoga ridho-Mu tercurah mengiringi
                pernikahan kami.
              </motion.p>
            </div>

            <div className="bg-card-wrapper">
              <img
                src="/images/bgbride.webp"
                alt="Bride and Groom Background"
                className="bg-card-image"
                decoding="async"
              />
              <div className="bg-card-content">
                <div className="bg-person-block bride-block">
                  <motion.h3 className="bg-person-name" {...reveal(0)}>
                    Risma Indriyani, S. Pd.
                  </motion.h3>
                  <motion.p className="bg-person-parent" {...reveal(0.08)}>
                    Anak Kedua dari
                    <br />
                    Bapak Rosadi &amp; Ibu Maimunah (Alm)
                  </motion.p>
                  <motion.a
                    href="https://www.instagram.com/rismaindriiyanii/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-ig-button"
                    {...reveal(0.14)}
                  >
                    <FaInstagram className="icon" />
                    @rismaindriiyanii
                  </motion.a>
                </div>

                <motion.div className="bg-ampersand" {...reveal(0.1)}>
                  &amp;
                </motion.div>

                <div className="bg-person-block groom-block">
                  <motion.h3 className="bg-person-name" {...reveal(0.12)}>
                    Muhamad Ichsan, S.P.
                  </motion.h3>
                  <motion.p className="bg-person-parent" {...reveal(0.18)}>
                    Anak Kedua dari
                    <br />
                    Bapak. H. Ahmad Mufti, S.Pd. &amp; Ibu Hj. Aminah, S.Pd
                  </motion.p>
                  <motion.a
                    href="https://www.instagram.com/isan_alfatih/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-ig-button"
                    {...reveal(0.24)}
                  >
                    <FaInstagram className="icon" />
                    @isan_alfatih
                  </motion.a>
                </div>
              </div>
            </div>
          </section>

          {/* Save The Date */}
          <section className="std-container">
            <motion.h2 className="std-main-title" {...reveal(0)}>
              Save The Date
            </motion.h2>

            <div className="std-countdown-wrapper">
              <img
                src="/images/countdown.webp"
                alt="Countdown Frame"
                className="std-countdown-image"
                decoding="async"
              />
              <div className="std-countdown-content">
                <Countdown />
              </div>
            </div>

            <div className="std-event-card">
              <div className="std-card-inner-border">
                <div className="std-event-section">
                  <motion.h3 className="std-event-title" {...reveal(0)}>
                    AKAD NIKAH
                  </motion.h3>
                  <motion.p className="std-event-day" {...reveal(0.06)}>
                    Sabtu, 09 Januari 2027
                  </motion.p>
                  <motion.p className="std-event-time" {...reveal(0.12)}>
                    <FaClock className="std-time-icon" />
                    <span>Pukul: 08.00 WIB</span>
                  </motion.p>
                </div>

                <div className="std-divider-line"></div>

                <div className="std-event-section">
                  <motion.h3 className="std-event-title" {...reveal(0.08)}>
                    RESEPSI
                  </motion.h3>
                  <motion.p className="std-event-day" {...reveal(0.14)}>
                    Sabtu, 09 Januari 2027
                  </motion.p>
                  <motion.p className="std-event-time" {...reveal(0.2)}>
                    <FaClock className="std-time-icon" />
                    <span>Pukul: 10.00 WIB - Selesai</span>
                  </motion.p>
                </div>

                <div className="std-divider-line"></div>

                <div className="std-location-box">
                  <motion.p className="std-loc-title" {...reveal(0.1)}>
                    Lokasi Acara
                  </motion.p>
                  <motion.p className="std-loc-name" {...reveal(0.16)}>
                    Gg Laskar, RT. 015 RW. 006, Kel. Bojong Pondok Terong, Kec.
                    Cipayung, Depok
                  </motion.p>
                  <motion.p className="std-loc-address" {...reveal(0.22)}>
                    Rumah gerbang Hijau dibawah Sutet Laskar
                  </motion.p>
                </div>

                {/* Dibungkus agar animasi transform tidak bentrok dengan hover CSS */}
                <motion.div className="motion-wrap-center" {...reveal(0.26)}>
                  <a
                    href="https://maps.app.goo.gl/HUKxYanEoke8ooU39"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="std-maps-btn"
                  >
                    <FaMapMarkerAlt />
                    Buka Google Maps
                  </a>
                </motion.div>
              </div>
            </div>
          </section>

          {/* Wedding Gift */}
          <section className="wg-container">
            <div className="wg-hero-wrapper">
              <img
                src="/images/weddinggift.webp"
                alt="Wedding Gift Curtain"
                className="wg-hero-image"
                decoding="async"
              />
              <div className="wg-hero-content">
                <motion.h2 className="wg-main-title" {...reveal(0)}>
                  Wedding Gift
                </motion.h2>
                <motion.p className="wg-description" {...reveal(0.08)}>
                  Doa restu Anda merupakan karunia yang sangat berarti bagi
                  kami. Namun jika memberi adalah ungkapan tanda kasih, Anda
                  dapat memberi kado secara cashless.
                </motion.p>
                {!showGift && (
                  <motion.div className="motion-wrap-center" {...reveal(0.16)}>
                    <button
                      className="wg-toggle-btn"
                      onClick={() => setShowGift(true)}
                    >
                      <FaMoneyCheckAlt className="icon" /> Klik Disini
                    </button>
                  </motion.div>
                )}
              </div>
            </div>

            {showGift && (
              <motion.div
                className="wg-cards-container"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: EASE }}
              >
                <div className="wg-card">
                  <div className="wg-card-header">
                    <div className="wg-card-left">
                      <p className="wg-bank-name">Mandiri</p>
                      <p className="wg-acc-number">1570007467773</p>
                      <p className="wg-acc-name">a.n. Muhamad Ichsan</p>
                    </div>
                    <div className="wg-card-right">
                      <img
                        src="/images/mandirilogo.png"
                        alt="bank"
                        className="wg-bank-logo"
                        decoding="async"
                      />
                    </div>
                  </div>
                  <button
                    className="wg-copy-btn"
                    onClick={() => copyText("1570007467773")}
                  >
                    <FaCopy className="icon" /> Salin Rekening
                  </button>
                </div>

                <div className="wg-card">
                  <div className="wg-card-header">
                    <div className="wg-card-left">
                      <p className="wg-bank-name">BRI</p>
                      <p className="wg-acc-number">480401038758532</p>
                      <p className="wg-acc-name">a.n. Risma Indriyani</p>
                    </div>
                    <div className="wg-card-right">
                      <img
                        src="/images/brilogo.png"
                        alt="bank"
                        className="wg-bank-logo"
                        decoding="async"
                      />
                    </div>
                  </div>
                  <button
                    className="wg-copy-btn"
                    onClick={() => copyText("480401038758532")}
                  >
                    <FaCopy className="icon" /> Salin Rekening
                  </button>
                </div>

                <div className="wg-card wg-address-card">
                  <div className="wg-card-header">
                    <div className="wg-card-left">
                      <p className="wg-bank-name">Kirim Kado</p>
                      <p className="wg-acc-name">a.n. Muhamad Ichsan</p>
                      <p className="wg-phone">+6285813903109</p>
                      <p className="wg-address">
                        Gg Laskar, RT. 015 RW. 006, Kel. Bojong Pondok Terong,
                        Kec. Cipayung, Depok (Depan warung Mama Abid)
                      </p>
                    </div>
                    <div className="wg-card-right">
                      <FaGift className="wg-gift-icon" />
                    </div>
                  </div>
                  <button
                    className="wg-copy-btn"
                    onClick={() =>
                      copyText(
                        "Gg Laskar, RT. 015 RW. 006, Kel. Bojong Pondok Terong, Kec. Cipayung, Depok (Depan warung Mama Abid)",
                      )
                    }
                  >
                    <FaCopy className="icon" /> Salin Alamat
                  </button>
                </div>
              </motion.div>
            )}
          </section>

          {/* RSVP */}
          <section className="rsvp-container">
            <div className="rsvp-top-row">
              <div className="rsvp-image-wrapper">
                <img
                  src="/images/rsvp.webp"
                  alt="RSVP Envelope"
                  className="rsvp-envelope-img"
                  decoding="async"
                />
              </div>
              <div className="rsvp-header-text">
                <motion.h2 className="rsvp-title" {...reveal(0)}>
                  Wishes
                </motion.h2>
                <motion.p className="rsvp-subtitle" {...reveal(0.08)}>
                  Berikan doa dan ucapan terbaik untuk kami.
                </motion.p>
              </div>
            </div>

            <form className="rsvp-form" onSubmit={handleSubmit}>
              <div className="rsvp-input-group">
                <input
                  type="text"
                  placeholder="Masukkan nama Anda"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  required
                  className="rsvp-input-name"
                />
              </div>
              <div className="rsvp-input-group">
                <textarea
                  placeholder="Bagikan ucapan terbaik Anda..."
                  value={ucapan}
                  onChange={(e) => setUcapan(e.target.value)}
                  required
                  rows={4}
                  className="rsvp-textarea-msg"
                ></textarea>
              </div>
              <motion.p className="rsvp-label-status" {...reveal(0.06)}>
                Konfirmasi Kehadiran
              </motion.p>
              <div className="rsvp-status-buttons">
                <button
                  type="button"
                  className={`rsvp-status-btn ${status === "Hadir" ? "active-hadir" : ""}`}
                  onClick={() => setStatus("Hadir")}
                >
                  Hadir
                </button>
                <button
                  type="button"
                  className={`rsvp-status-btn ${status === "Tidak Hadir" ? "active-tidakhadir" : ""}`}
                  onClick={() => setStatus("Tidak Hadir")}
                >
                  Tidak Hadir
                </button>
              </div>
              <button
                type="submit"
                className="rsvp-submit-btn"
                disabled={sending}
              >
                {sending ? "Mengirim..." : "Kirim Ucapan"}
              </button>
            </form>

            <div className="rsvp-wishes-scroll-container">
              <div className="rsvp-wishes-list">
                {wishes.length === 0 ? (
                  <p className="rsvp-empty-text">
                    Belum ada ucapan. Jadilah yang pertama!
                  </p>
                ) : (
                  wishes.map((wish, index) => (
                    <div key={wish.id || index} className="rsvp-wish-card">
                      <div className="rsvp-wish-header">
                        <h4 className="rsvp-wish-name">{wish.nama}</h4>
                        <span
                          className={`rsvp-badge ${
                            wish.status === "Hadir"
                              ? "badge-hadir"
                              : "badge-tidakhadir"
                          }`}
                        >
                          {wish.status}
                        </span>
                      </div>
                      <p className="rsvp-wish-msg">{wish.ucapan}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>

          {/* Closing */}
          <section className="closing-container">
            <div className="closing-bg-wrapper">
              <img
                src="/images/closingbg1.webp"
                alt="Closing Background"
                className="closing-bg-image"
                decoding="async"
              />
              <div className="closing-content">
                <motion.h2 className="closing-title" {...reveal(0)}>
                  Terima Kasih
                </motion.h2>
                <motion.p className="closing-desc" {...reveal(0.08)}>
                  Merupakan suatu kebahagiaan dan kehormatan bagi kami apabila
                  Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu
                  kepada kami.
                </motion.p>
                <motion.p className="closing-salam" {...reveal(0.14)}>
                  Wassalamu’alaikum warahmatullahi wabarakatuh
                </motion.p>
                <div className="closing-family">
                  <motion.p className="closing-label" {...reveal(0.2)}>
                    Kami yang berbahagia
                  </motion.p>
                  <motion.h3 className="closing-names" {...reveal(0.26)}>
                    Risma &amp; Ichsan
                  </motion.h3>
                </div>
              </div>
            </div>
          </section>

          {/* Footer */}
          <section className="footer-section">
            <motion.p className="footer-made" {...reveal(0)}>
              Specially made by
            </motion.p>
            <motion.h2 className="footer-brand" {...reveal(0.08)}>
              Dessy.<span>FYD</span>
            </motion.h2>
            <motion.p className="footer-contact" {...reveal(0.14)}>
              Specially crafted to bring your dream invitation into reality.
            </motion.p>
            <div className="footer-socials">
              <a
                href="https://www.instagram.com/dessyfitriyanid/"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-icon"
              >
                <FaInstagram />
              </a>
              <a
                href="https://wa.me/6285921656715"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-icon"
              >
                <FaWhatsapp />
              </a>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
