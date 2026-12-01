import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import "../styles/detailundangan.css";
import { addRSVP, listenRSVP } from "../services/rsvpService";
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

// Animasi teks saat pertama kali masuk viewport
const textReveal = (delay = 0) => ({
  initial: {
    opacity: 0,
    y: 25,
  },
  whileInView: {
    opacity: 1,
    y: 0,
  },
  transition: {
    duration: 0.8,
    delay,
    ease: [0.22, 1, 0.36, 1],
  },
  viewport: {
    once: true,
    amount: "some",
  },
});

export default function DetailUndangan() {
  const audioRef = useRef(null);
  const [showGift, setShowGift] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [hideBtn, setHideBtn] = useState(false);
  const [nama, setNama] = useState("");
  const [ucapan, setUcapan] = useState("");
  const [status, setStatus] = useState("");
  const [wishes, setWishes] = useState([]);

  // --- 1. KUNCI POSISI AWAL DI HERO (PALING ATAS) ---
  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });

    const rafId = requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    });

    return () => cancelAnimationFrame(rafId);
  }, []);

  // --- 2. AUDIO AUTOPLAY ---
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current
        .play()
        .then(() => {
          setIsPlaying(true);
        })
        .catch(() => {
          setIsPlaying(false);
        });
    }
  }, []);

  const toggleMusic = () => {
    if (!audioRef.current) return;

    if (audioRef.current.paused) {
      audioRef.current
        .play()
        .then(() => {
          setIsPlaying(true);
        })
        .catch(() => {
          setIsPlaying(false);
        });
    } else {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  };

  // --- 3. RSVP & WISHES HANDLER ---
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!nama.trim() || !ucapan.trim() || !status) {
      alert("Nama, ucapan, dan konfirmasi kehadiran wajib diisi.");
      return;
    }

    try {
      await addRSVP({
        nama: nama.trim(),
        ucapan: ucapan.trim(),
        status,
      });

      setNama("");
      setUcapan("");
      setStatus("");
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    const unsubscribe = listenRSVP((data) => {
      setWishes(data);
    });

    return () => unsubscribe();
  }, []);

  const handleShowGift = () => {
    setShowGift(true);
    setHideBtn(true);
  };

  // --- 4. COUNTDOWN TIMER ---
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    const targetDate = new Date("2027-01-09T08:00:00+07:00").getTime();

    const updateCountdown = () => {
      const now = new Date().getTime();
      const difference = targetDate - now;

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor(
            (difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60),
          ),
          minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((difference % (1000 * 60)) / 1000),
        });
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, []);

  const copyText = (text) => {
    navigator.clipboard.writeText(text);
    alert("Berhasil disalin ke clipboard!");
  };

  // --- 5. TAB VISIBILITY CHANGE ---
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!audioRef || !audioRef.current) return;

      if (document.hidden) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current
          .play()
          .then(() => {
            setIsPlaying(true);
          })
          .catch(() => {
            setIsPlaying(false);
          });
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  return (
    <div className="detail-undangan-wrapper">
      <audio ref={audioRef} src="/images/music.mp3" loop />
      <button onClick={toggleMusic} className="music-btn">
        {isPlaying ? <FaPause /> : <FaMusic />}
      </button>

      {/* Hero Section */}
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
              <motion.p className="hero-subtitle" {...textReveal(0.05)}>
                THE WEDDING OF
              </motion.p>
              <motion.h1 className="hero-bride" {...textReveal(0.12)}>
                Risma
              </motion.h1>
              <motion.span className="hero-ampersand" {...textReveal(0.18)}>
                &amp;
              </motion.span>
              <motion.h1 className="hero-groom" {...textReveal(0.24)}>
                Ikhsan
              </motion.h1>
            </div>

            <div className="hero-date-box">
              <motion.span className="hero-date-day" {...textReveal(0.1)}>
                09
              </motion.span>
              <motion.span className="hero-date-month" {...textReveal(0.16)}>
                Januari
              </motion.span>
              <motion.span className="hero-date-year" {...textReveal(0.22)}>
                2027
              </motion.span>
            </div>

            <motion.div className="hero-initials" {...textReveal(0.28)}>
              <span>RI</span>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Ayat Section */}
      <section className="quran-container">
        <div className="quran-wrapper">
          <img
            src="/images/bgquran.webp"
            alt="Quran Background"
            className="quran-image"
            decoding="async"
          />
          <div className="quran-content">
            <motion.div className="quran-initials" {...textReveal(0)}>
              RI
            </motion.div>
            <motion.p className="quran-text" {...textReveal(0.08)}>
              &quot;Dan di antara tanda-tanda (kebesaran)-Nyalah ialah Dia
              menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar
              kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan
              di antaramu rasa kasih dan sayang.&quot;
            </motion.p>
            <motion.p className="quran-source" {...textReveal(0.14)}>
              Q.S Ar-Rum : 21
            </motion.p>
          </div>
        </div>
      </section>

      {/* Bride Groom Section */}
      <section className="bg-section-container">
        <div className="bg-header-box">
          <motion.h2 className="bg-main-title" {...textReveal(0)}>
            Bride &amp; Groom
          </motion.h2>
          <motion.p className="bg-opening-text" {...textReveal(0.08)}>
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
              <motion.h3 className="bg-person-name" {...textReveal(0)}>
                Risma Indriyani, S. Pd.
              </motion.h3>
              <p className="bg-person-parent" {...textReveal(0.08)}>
                Anak Kedua dari
                <br />
                Bapak Rosadi &amp; Ibu Maimunah (Alm)
              </p>
              <a
                href="https://www.instagram.com/rismaindriiyanii/"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-ig-button"
                {...textReveal(0.14)}
              >
                <FaInstagram className="icon" />
                @rismaindriiyanii
              </a>
            </div>

            <motion.div className="bg-ampersand" {...textReveal(0.1)}>
              &amp;
            </motion.div>

            <div className="bg-person-block groom-block">
              <motion.h3 className="bg-person-name" {...textReveal(0.12)}>
                Muhamad Ichsan, S.P.
              </motion.h3>
              <p className="bg-person-parent" {...textReveal(0.18)}>
                Anak Kedua dari
                <br />
                Bapak. H. Ahmad Mufti, S.Pd. &amp; Ibu Hj. Aminah, S.Pd
              </p>
              <a
                href="https://www.instagram.com/isan_alfatih/"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-ig-button"
                {...textReveal(0.24)}
              >
                <FaInstagram className="icon" />
                @isan_alfatih
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Save The Date */}
      <section className="std-container">
        <motion.h2 className="std-main-title" {...textReveal(0)}>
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
            <div className="std-timer-row" {...textReveal(0.08)}>
              <div className="std-time-box">
                <span className="std-number">{timeLeft.days}</span>
                <span className="std-label">DAYS</span>
              </div>
              <span className="std-colon">:</span>
              <div className="std-time-box">
                <span className="std-number">{timeLeft.hours}</span>
                <span className="std-label">HOURS</span>
              </div>
              <span className="std-colon">:</span>
              <div className="std-time-box">
                <span className="std-number">{timeLeft.minutes}</span>
                <span className="std-label">MINS</span>
              </div>
              <span className="std-colon">:</span>
              <div className="std-time-box">
                <span className="std-number">{timeLeft.seconds}</span>
                <span className="std-label">SECS</span>
              </div>
            </div>
          </div>
        </div>

        {/* Event Section */}
        <div className="std-event-card">
          <div className="std-card-inner-border">
            <div className="std-event-section">
              <motion.h3 className="std-event-title" {...textReveal(0)}>
                AKAD NIKAH
              </motion.h3>
              <p className="std-event-day" {...textReveal(0.06)}>
                Sabtu, 09 Januari 2027
              </p>
              <p className="std-event-time" {...textReveal(0.12)}>
                <FaClock className="std-time-icon" />
                <span>Pukul: 08.00 WIB</span>
              </p>
            </div>

            <div className="std-divider-line"></div>

            <div className="std-event-section">
              <motion.h3 className="std-event-title" {...textReveal(0.08)}>
                RESEPSI
              </motion.h3>
              <p className="std-event-day" {...textReveal(0.14)}>
                Sabtu, 09 Januari 2027
              </p>
              <p className="std-event-time" {...textReveal(0.2)}>
                <FaClock className="std-time-icon" />
                <span>Pukul:10.00 WIB - Selesai</span>
              </p>
            </div>

            <div className="std-divider-line"></div>

            <div className="std-location-box">
              <motion.p className="std-loc-title" {...textReveal(0.1)}>
                Lokasi Acara
              </motion.p>
              <p className="std-loc-name" {...textReveal(0.16)}>
                Gg Laskar, RT. 015 RW. 006, Kel. Bojong Pondok Terong, Kec.
                Cipayung, Depok
              </p>
              <p className="std-loc-address" {...textReveal(0.22)}>
                Rumah gerbang Hijau dibawah Sutet Laskar
              </p>
            </div>

            <a
              href="https://maps.app.goo.gl/HUKxYanEoke8ooU39"
              target="_blank"
              rel="noopener noreferrer"
              className="std-maps-btn"
              {...textReveal(0.26)}
            >
              <FaMapMarkerAlt />
              Buka Google Maps
            </a>
          </div>
        </div>
      </section>

      {/* Wedding gift */}
      <section className="wg-container">
        <div className="wg-hero-wrapper">
          <img
            src="/images/weddinggift.webp"
            alt="Wedding Gift Curtain"
            className="wg-hero-image"
            decoding="async"
          />
          <div className="wg-hero-content">
            <motion.h2 className="wg-main-title" {...textReveal(0)}>
              Wedding Gift
            </motion.h2>
            <p className="wg-description" {...textReveal(0.08)}>
              Doa restu Anda merupakan karunia yang sangat berarti bagi kami.
              Namun jika memberi adalah ungkapan tanda kasih, Anda dapat memberi
              kado secara cashless.
            </p>
            {!hideBtn && (
              <motion.button
                className="wg-toggle-btn"
                onClick={handleShowGift}
                {...textReveal(0.16)}
              >
                <FaMoneyCheckAlt className="icon" /> Klik Disini
              </motion.button>
            )}
          </div>
        </div>

        {showGift && (
          <div className="wg-cards-container">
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
                    Gg Laskar, Kel. Bojong Pondok Terong, Kec. Cipayung, Depok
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
                    "Gg Laskar, Kel. Bojong Pondok Terong, Kec. Cipayung, Depok",
                  )
                }
              >
                <FaCopy className="icon" /> Salin Alamat
              </button>
            </div>
          </div>
        )}
      </section>

      {/* RSVP Section */}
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
            <motion.h2 className="rsvp-title" {...textReveal(0)}>
              Wishes
            </motion.h2>
            <motion.p className="rsvp-subtitle" {...textReveal(0.08)}>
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
              rows="4"
              className="rsvp-textarea-msg"
            ></textarea>
          </div>
          <p className="rsvp-label-status" {...textReveal(0.06)}>
            Konfirmasi Kehadiran
          </p>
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
          <button type="submit" className="rsvp-submit-btn">
            Kirim Ucapan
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

      {/* Closing section */}
      <section className="closing-container">
        <div className="closing-bg-wrapper">
          <img
            src="/images/closingbg1.webp"
            alt="Closing Background"
            className="closing-bg-image"
            decoding="async"
          />
          <div className="closing-content">
            <motion.h2 className="closing-title" {...textReveal(0)}>
              Terima Kasih
            </motion.h2>
            <p className="closing-desc" {...textReveal(0.08)}>
              Merupakan suatu kebahagiaan dan kehormatan bagi kami apabila
              Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu kepada
              kami.
            </p>
            <p className="closing-salam" {...textReveal(0.14)}>
              Wassalamu’alaikum warahmatullahi wabarakatuh
            </p>
            <div className="closing-family">
              <motion.p className="closing-label" {...textReveal(0.2)}>
                Kami yang berbahagia
              </motion.p>
              <motion.h3 className="closing-names" {...textReveal(0.26)}>
                Risma &amp; Ichsan
              </motion.h3>
            </div>
          </div>
        </div>
      </section>

      {/* Footer Section */}
      <section className="footer-section">
        <p className="footer-made" {...textReveal(0)}>
          Specially made by
        </p>
        <h2 className="footer-brand" {...textReveal(0.08)}>
          Dessy.<span>FYD</span>
        </h2>
        <p className="footer-contact" {...textReveal(0.14)}>
          Specially crafted to bring your dream invitation into reality.
        </p>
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
    </div>
  );
}
