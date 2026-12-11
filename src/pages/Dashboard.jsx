import { Link } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import BannerImg from "../assets/images/banner.jpeg";

const SERVICES = [
  { key: "complaint", title: "तक्रार / मदतीची विनंती", sub: "आपली समस्या सांगा.", icon: "message" },
  { key: "meeting", title: "भेटीची विनंती", sub: "भेटीसाठी वेळ मागा.", icon: "calendar" },
  { key: "opinion", title: "आपले मत कळवा", sub: "सूचना किंवा अनुभव सांगा.", icon: "star" },
  { key: "my-applications", title: "मी केलेले अर्ज", sub: "अर्जाची स्थिती पाहा.", icon: "document" },
];

export default function Dashboard() {
  return (
    <>
      <Header />
      <main className="page narrow">
        <section
          className="hero-card dashboard-hero"
          aria-label="शिवसेना नागरिक सेवा"
          style={{ backgroundImage: `url(${BannerImg})` }}
        />

        <section className="section">
          <h2 className="title">आपल्याला कोणती मदत हवी आहे?</h2>
          <p className="muted center">खालील पर्यायांपैकी एक निवडा.</p>
          <div className="grid-2">
            {SERVICES.map((s) => (
              <Link to={`/services/${s.key}`} className="card service-card" key={s.key}>
                <div className="icon-circle"><ServiceIcon name={s.icon} /></div>
                <div className="grow">
                  <h3>{s.title}</h3>
                  <small>{s.sub}</small>
                </div>
                <span className="chevron">›</span>
              </Link>
            ))}
          </div>
          <p className="center accent-text mb-0"><b>आपली सेवा, आमचे कर्तव्य.</b></p>
          <p className="center">नागरिकांच्या मदतीसाठी आम्ही सदैव तत्पर आहोत.</p>
        </section>
      </main>
      <Footer />
    </>
  );
}

function ServiceIcon({ name }) {
  const common = {
    width: 24,
    height: 24,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  if (name === "message") return <svg {...common}><path d="M20 11.5a7.5 7.5 0 0 1-8 7.5 8.7 8.7 0 0 1-3.5-.7L4 20l1.3-3.6A7.1 7.1 0 0 1 4 12c0-4.1 3.6-7.5 8-7.5s8 3.1 8 7z" /><path d="M8 12h8M8 9h5" /></svg>;
  if (name === "calendar") return <svg {...common}><rect x="3.5" y="5" width="17" height="16" rx="2.5" /><path d="M7.5 3v4M16.5 3v4M4 9.5h16M8 13h2M14 13h2M8 17h2" /></svg>;
  if (name === "star") return <svg {...common}><path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3z" /></svg>;
  return <svg {...common}><path d="M6 3.5h8l4 4V20a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 20z" /><path d="M14 3.5V8h4M9 12h6M9 16h6" /></svg>;
}
