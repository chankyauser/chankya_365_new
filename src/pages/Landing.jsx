import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import shrikantShindeLanding from "../assets/images/bannerLanding.jpeg";
import bannerLanding from "../assets/images/banner.jpeg";
import shivsenaLogo from "../assets/images/logo.png";

export default function Landing() {
  const navigate = useNavigate();
  const token = useSelector((state) => state.auth.accessToken);

  const openApply = () => navigate(token ? "/dashboard" : "/login");

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500;600;700;800&display=swap');

        .landing-page {
          --orange: #f36b12;
          --deep: #b84208;
          --ink: #332318;
          --cream: #fff8ef;
          --muted: #786456;
          min-height: 100vh;
          overflow-x: hidden;
          color: var(--ink);
          background: var(--cream);
          font-family: 'Noto Sans Devanagari', sans-serif;
        }

        .landing-page *, .landing-page *::before, .landing-page *::after {
          box-sizing: border-box;
        }

        .landing-splash {
          position: fixed;
          inset: 0;
          z-index: 9999;
          display: grid;
          place-items: center;
          padding: 24px;
          background: linear-gradient(135deg, #fff8ef, #ffecd7 58%, #ff9b45);
          animation: landingSplashExit .65s ease 2s forwards;
          pointer-events: none;
        }

        .landing-splash-content {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 20px;
          text-align: center;
          animation: landingSplashEnter .8s ease-out both;
        }

        .landing-splash-logo {
          width: clamp(120px, 28vw, 180px);
          height: 180px;
          object-fit: contain;
          filter: drop-shadow(0 12px 24px rgba(90, 48, 16, .2));
          animation: landingSplashPulse 1.8s ease-in-out infinite alternate;
        }

        .landing-splash-tagline {
          margin: 0;
          color: var(--deep);
          font-size: clamp(18px, 4vw, 26px);
          font-weight: 800;
        }

        .landing-header {
          width: 100%;
          min-height: 88px;
          padding: 12px max(24px, calc((100vw - 1200px)/2));
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          background: #ff9b45;
          border-bottom: 3px solid #ffc58f;
        }

        .landing-brand {
          display: flex;
          align-items: center;
          gap: 12px;
          color: var(--ink);
          font-size: 25px;
          font-weight: 800;
          text-decoration: none;
        }

        .landing-brand img {
          width: 65px;
          height: 65px;
          border-radius: 50%;
          object-fit: contain;
        }

        .landing-login {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 10px 18px;
          border: 1px solid #fff3e5;
          border-radius: 999px;
          background: var(--cream);
          color: var(--deep);
          font-size: 14px;
          font-weight: 700;
          text-decoration: none;
          white-space: nowrap;
          transition: background .2s ease, transform .2s ease;
          cursor: pointer;
        }

        .landing-login:hover {
          background: #fff;
          transform: translateY(-1px);
        }

        .landing-hero {
          position: relative;
          overflow: hidden;
          width: 100%;
          background: #fff8ef;
        }

     

        .landing-hero::before {
          display: none;
        }

        .landing-content-frame {
          position: relative;
          z-index: 1;
          width: 100%;
          margin: 0 auto;
          padding: 0;
        }

        .landing-hero-inner {
          position: relative;
        }

        .landing-hero-copy {
          position: absolute;
          z-index: 3;
          left: clamp(16px, 8vw, 140px);
          top: 50%;
          width: 40%;
          transform: translateY(-50%);
          padding: 10px 0;
        }

        .landing-hero h1 {
          margin: 0 0 18px;
          font-size: clamp(25px, 3vw, 34px);
          line-height: 1.48;
          font-weight: 800;
        }

        .landing-hero h1 span {
          color: #a83d08;
        }

        .landing-cta {
          display: inline-flex;
          align-items: center;
          gap: 14px;
          min-height: 44px;
          padding: 14px 18px;
          border: 0;
          border-radius: 999px;
          background: rgb(255, 248, 239);
          color: rgb(201, 71, 8);
          font-size: 16px;
          font-weight: 800;
          text-decoration: none;
          box-shadow: rgb(232, 91, 11) 0 8px 0;
          cursor: pointer;
          transition: transform .18s ease, box-shadow .18s ease, background .18s ease;
        }

        .landing-cta:hover {
          background: #fff;
          transform: translateY(-2px);
          box-shadow: rgb(232, 91, 11) 0 10px 0;
        }

        .landing-cta:active {
          transform: translateY(5px);
          box-shadow: rgb(232, 91, 11) 0 3px 0;
        }

        .landing-portrait-link {
          position: relative;
          z-index: 1;
          display: block;
          width: 100%;
          text-decoration: none;
        }

        .landing-portrait-wrap {
          position: relative;
          width: 100%;
          padding: 0;
          background: #fff;
          overflow: hidden;
        }

        .landing-portrait {
          display: block;
          width: 100%;
          height: auto;
          max-height: 520px;
          object-fit: contain;
          object-position: center;
        }

        .landing-mobile-portrait {
          display: none;
        }

        .landing-main {
          width: min(calc(100% - 40px), 690px);
          margin: 0 auto;
          padding: 26px 0 44px;
        }

        .landing-section-head {
          text-align: center;
          margin: 0 0 20px;
        }

        .landing-section-head h2 {
          margin: 0 0 5px;
          color: var(--deep);
          font-size: 23px;
          font-weight: 800;
        }

        .landing-options {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 15px;
          perspective: 1000px;
        }

        .landing-option {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          justify-content: flex-end;
          gap: 9px;
          min-height: 180px;
          padding: 22px 18px 20px;
          overflow: hidden;
          isolation: isolate;
          background: linear-gradient(#fffaf5, #fff);
          border: 1px solid #f4d4bd;
          border-radius: 22px;
          color: inherit;
          text-decoration: none;
          box-shadow: 0 10px 28px rgba(116,54,13,.08);
          opacity: 0;
          transform: translateY(22px);
          animation: stepReveal .75s cubic-bezier(.2,.8,.2,1) forwards;
          transition: transform .35s cubic-bezier(.2,.8,.2,1), box-shadow .35s ease, border-color .35s ease;
          cursor: pointer;
        }

        .landing-option:nth-child(1) { animation-delay: .08s; }
        .landing-option:nth-child(2) { animation-delay: .20s; }
        .landing-option:nth-child(3) { animation-delay: .32s; }

        .landing-option::before {
          content: "";
          position: absolute;
          width: 170px;
          height: 170px;
          right: -78px;
          top: -76px;
          border-radius: 50%;
          background: linear-gradient(135deg, #ff9b45, #f36b12);
          opacity: .13;
          z-index: -1;
          animation: orbitGlow 5s ease-in-out infinite;
        }

        .landing-option::after {
          content: "";
          position: absolute;
          left: 18px;
          right: 18px;
          top: 0;
          height: 3px;
          border-radius: 99px;
          background: linear-gradient(90deg, transparent, #f36b12, #ffb56e, transparent);
          background-size: 220% 100%;
          animation: shimmer 3s linear infinite;
        }

        .landing-option:hover {
          transform: translateY(-9px) rotateX(2deg);
          border-color: #f2a066;
          box-shadow: 0 20px 38px rgba(116,54,13,.15);
        }

        .landing-step-icon {
          width: 58px;
          height: 58px;
          flex: 0 0 58px;
          display: grid;
          place-items: center;
          color: #b84208;
          background: linear-gradient(145deg, #fff0e2, #fff9f2);
          border: 1px solid #f6d7c1;
          border-radius: 18px;
          box-shadow: 0 8px 20px rgba(116,54,13,.08);
          font-size: 16px;
          font-weight: 800;
          transition: transform .4s cubic-bezier(.2,.8,.2,1);
        }

        .landing-option:hover .landing-step-icon {
          transform: translateY(-5px) rotate(-5deg) scale(1.06);
        }

        .landing-copy strong {
          display: block;
          margin-bottom: 5px;
          font-size: 17px;
          line-height: 1.45;
          font-weight: 800;
        }

        .landing-copy small {
          display: block;
          color: var(--muted);
          font-size: 12px;
          line-height: 1.7;
        }

        .landing-bottom-note {
          margin: 22px 0 0;
          text-align: center;
          color: #735b4a;
          font-size: 13px;
          line-height: 1.7;
        }

        .landing-bottom-note strong {
          color: var(--deep);
          font-weight: 800;
        }

        .landing-footer {
          width: 100%;
          padding: 18px 20px;
          text-align: center;
          color: #422817;
          background: linear-gradient(110deg, #ffa656, #ff8a26);
        }

        .landing-footer strong {
          font-size: 17px;
        }

        .landing-footer p {
          margin: 3px 0 0;
          font-size: 12px;
          font-weight: 600;
        }

        .landing-powered {
          margin-top: 8px;
          font-size: 11px;
        }

        @keyframes landingSplashEnter {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes landingSplashPulse {
          from { transform: scale(.96); }
          to { transform: scale(1.04); }
        }
        @keyframes landingSplashExit {
          to { opacity: 0; visibility: hidden; }
        }
        @keyframes stepReveal {
          from { opacity: 0; transform: translateY(22px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes orbitGlow {
          0%, 100% { transform: translate(0,0) scale(1); }
          50% { transform: translate(-15px, 12px) scale(1.12); }
        }
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -20% 0; }
        }

        @media (prefers-reduced-motion: reduce) {
          .landing-splash { animation-duration: .01ms; animation-delay: 0s; }
          .landing-splash-content, .landing-splash-logo { animation: none; }
          .landing-option { animation-duration: .01ms; animation-delay: 0s; }
        }

        @media (max-width: 600px) {
          .landing-header { min-height: 74px; padding: 9px 16px; }
          .landing-brand { gap: 9px; font-size: 20px; }
          .landing-brand img { width: 55px; height: 55px; }
          .landing-login { padding: 8px 12px; font-size: 12px; }
          .landing-content-frame { width: 100%; padding: 0; }
          .landing-hero-inner { min-height: 0; }
          .landing-hero h1 { display: none; }
          .landing-hero-copy { left: 50%; top: auto; bottom: 10px; width: max-content; max-width: calc(100% - 24px); transform: translateX(-50%); }
          .landing-portrait-link { width: 100%; }
          .landing-portrait-wrap { width: 100%; padding: 0; }
          .landing-portrait { display: none; }
          .landing-mobile-portrait {
            display: block;
            width: 100%;
            height: clamp(168px, 49vw, 220px);
            max-height: none;
            border-radius: 13px;
            object-fit: cover;
            object-position: center;
            background: #fff;
          }
          .landing-cta { display: inline-flex; min-height: 38px; padding: 8px 12px; font-size: 11px; box-shadow: 0 5px 0 rgb(232, 91, 11), 0 8px 14px rgba(95, 43, 13, 0.16); }
          .landing-main { width: min(calc(100% - 32px), 440px); padding: 22px 0 34px; }
          .landing-section-head { margin-bottom: 15px; }
          .landing-section-head h2 { font-size: 20px; }
          .landing-options { grid-template-columns: 1fr; gap: 12px; }
          .landing-option { flex-direction: row; align-items: center; justify-content: flex-start; min-height: 100px; gap: 12px; padding: 20px 18px; border-radius: 18px; }
          .landing-step-icon { width: 50px; height: 50px; flex-basis: 50px; border-radius: 15px; }
          .landing-copy strong { font-size: 15px; }
          .landing-copy small { font-size: 11px; }
          .landing-bottom-note { margin-top: 18px; font-size: 11px; }
        }

        @media (max-width: 360px) {
          .landing-option { padding: 14px 10px; gap: 8px; }
          .landing-step-icon { width: 42px; height: 42px; flex-basis: 42px; }
          .landing-copy strong { font-size: 12px; }
          .landing-copy small { font-size: 9px; }
        }
      `}</style>

      <div className="landing-page">
        <div className="landing-splash" aria-hidden="true">
          <div className="landing-splash-content">
            <img className="landing-splash-logo" src={shivsenaLogo} alt="" />
            <p className="landing-splash-tagline">नागरिकांच्या सेवेसाठी सदैव तत्पर</p>
          </div>
        </div>

        <header className="landing-header">
          <a className="landing-brand" href="/">
            <img src={shivsenaLogo} alt="शिवसेना लोगो" />
            <span>शिवसेना</span>
          </a>
          <button className="landing-login" type="button" onClick={() => navigate(token ? "/dashboard" : "/login")}>
            {token ? "डॅशबोर्ड" : "लॉगिन"}
          </button>
        </header>

        <section className="landing-hero">
          <div className="landing-content-frame">
            <div className="landing-hero-inner">
              <div className="landing-hero-copy">
                {/* <h1>आपल्या मदतीसाठी, <span>शिवसेना सदैव आपल्या सोबत!</span></h1>
                <button className="landing-cta" type="button" onClick={openApply}>
                  मदतीसाठी अर्ज करा ➜
                </button> */}
              </div>

              <a
                className="landing-portrait-link"
                href="https://www.instagram.com/drshrikantshinde/?hl=en"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Dr. Shrikant Shinde on Instagram"
              >
                <div className="landing-portrait-wrap">
                  <img className="landing-portrait" src={shrikantShindeLanding} alt="खासदार डॉ. श्रीकांत एकनाथ शिंदे" />
                  <img className="landing-mobile-portrait" src={bannerLanding} alt="शिवसेना नागरिक मदत बॅनर" />
                </div>
              </a>
            </div>
          </div>
        </section>

        <main className="landing-main">
          <div className="landing-section-head">
            <h2>अर्ज कसा करावा?</h2>
          </div>

          <div className="landing-options">
            <button className="landing-option" type="button" onClick={openApply} aria-label="मदतीचा प्रकार निवडा">
              <span className="landing-step-icon">०१</span>
              <span className="landing-copy">
                <strong>मदतीचा प्रकार निवडा</strong>
                <small>तक्रार किंवा मदत विनंती हा पर्याय निवडा</small>
              </span>
            </button>
            <button className="landing-option" type="button" onClick={openApply} aria-label="आपली माहिती भरा">
              <span className="landing-step-icon">०२</span>
              <span className="landing-copy">
                <strong>आपली माहिती भरा</strong>
                <small>आवश्यक माहिती आणि समस्येचा तपशील भरा.</small>
              </span>
            </button>
            <button className="landing-option" type="button" onClick={() => navigate(token ? "/services/my-applications" : "/login")} aria-label="अर्ज सादर करा">
              <span className="landing-step-icon">०३</span>
              <span className="landing-copy">
                <strong>अर्ज सादर करा</strong>
                <small>आपला अर्ज सबमिट करून विनंती नोंदवा.</small>
              </span>
            </button>
          </div>

          <p className="landing-bottom-note">
            <strong>आपली सेवा, आमचे कर्तव्य.</strong><br />
            नागरिकांच्या मदतीसाठी आम्ही सदैव तत्पर आहोत.
          </p>
        </main>

        <footer className="landing-footer">
          <strong>शिवसेना</strong>
          <p>नागरिकांच्या सेवेसाठी सदैव तत्पर</p>
          <p className="landing-powered">Powered by RBchanakya</p>
        </footer>
      </div>
    </>
  );
}
