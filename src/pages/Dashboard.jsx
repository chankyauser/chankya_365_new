import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Hero from "../components/Hero";

const SERVICES = [
  { key: "complaint", title: "तक्रार / मदतीची विनंती", sub: "आपली समस्या सांगा.", icon: "💬" },
  { key: "meeting", title: "भेटीची विनंती", sub: "भेटीसाठी वेळ मागा.", icon: "📅" },
  { key: "opinion", title: "आपले मत कळवा", sub: "सूचना किंवा अनुभव सांगा.", icon: "⭐" },
  { key: "my-applications", title: "माझे अर्ज", sub: "अर्जाची स्थिती पाहा.", icon: "📄" },
];

export default function Dashboard() {
  const user = useSelector((s) => s.auth.user);

  return (
    <>
      <Header />
      <main className="page narrow">
        <Hero
          className="dashboard-hero"
          text={`नमस्कार ${user?.firstName || ""}, आम्ही तुमच्या मदतीसाठी सदैव तयार आहोत.`}
        >
          आपली अडचण सांगा, <span className="accent">आम्ही मदत करू.</span>
        </Hero>

        <section className="section">
          <h2 className="title">आपल्याला कोणती मदत हवी आहे?</h2>
          <p className="muted center">खालील पर्यायांपैकी एक निवडा.</p>
          <div className="grid-2">
            {SERVICES.map((s) => (
              <Link to={`/services/${s.key}`} className="card service-card" key={s.key}>
                <div className="icon-circle">{s.icon}</div>
                <div className="grow">
                  <h3>{s.title}</h3>
                  <small>{s.sub}</small>
                </div>
                <span className="chevron">›</span>
              </Link>
            ))}
          </div>
          <p className="center accent-text"><b>आपली सेवा, आमचे कर्तव्य.</b></p>
        </section>
      </main>
      <Footer />
    </>
  );
}
