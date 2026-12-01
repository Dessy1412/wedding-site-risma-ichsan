import "../styles/cover.css";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  DETAIL_IMAGES,
  loadFonts,
  preloadImage,
  preloadImages,
} from "../utils/preload";

export default function Cover({ audioRef }) {
  const [guestName, setGuestName] = useState("Tamu Undangan");
  const [isReady, setIsReady] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const openedRef = useRef(false);
  const navigate = useNavigate();

  // Ambil nama tamu dari ?to=
  useEffect(() => {
    const name = new URLSearchParams(window.location.search).get("to");
    if (name) {
      try {
        setGuestName(decodeURIComponent(name));
      } catch {
        setGuestName(name);
      }
    }
  }, []);

  // Tunggu font + gambar cover siap, baru tampilkan (tidak ada font berubah)
  // Setelah itu, preload gambar halaman detail di background.
  useEffect(() => {
    let alive = true;

    Promise.all([loadFonts(), preloadImage("/images/cover.webp")]).then(() => {
      if (!alive) return;
      requestAnimationFrame(() => alive && setIsReady(true));

      const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 200));
      idle(() => preloadImages(DETAIL_IMAGES));
    });

    return () => {
      alive = false;
    };
  }, []);

  const handleOpen = () => {
    if (openedRef.current) return; // cegah double tap
    openedRef.current = true;
    setIsOpening(true);

    if (audioRef?.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch((err) => {
        console.log("Gagal memutar audio:", err);
      });
    }

    setTimeout(() => {
      navigate(`/detailundangan?to=${encodeURIComponent(guestName)}`);
    }, 350);
  };

  return (
    <section
      className={`cover-container ${isReady ? "is-ready" : "is-loading"} ${
        isOpening ? "fade-out" : ""
      }`}
    >
      <div className="cover-header">
        <p className="cover-subtitle">THE WEDDING OF</p>
        <h1 className="cover-names">Risma &amp; Ikhsan</h1>
      </div>

      <div className="cover-envelope-wrapper" onClick={handleOpen}>
        <img
          src="/images/cover.webp"
          alt="Cover Amplop Undangan"
          className="cover-image"
          loading="eager"
          decoding="async"
        />
        <p className="cover-instruction">
          <span>Ketuk amplop untuk membuka undangan...</span>
        </p>
      </div>

      <div className="cover-guest-section">
        <p className="cover-guest-salutation">
          Kepada Yth.
          <br />
          Bapak/Ibu/Saudara/i
        </p>
        <h3 className="cover-guest-name">{guestName}</h3>
        <p className="cover-note">
          *Mohon maaf jika ada kesalahan dalam penulisan nama &amp; gelar*
        </p>
      </div>
    </section>
  );
}
