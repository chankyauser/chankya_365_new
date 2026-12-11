import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Hero from "../components/Hero";
import { SERVICES } from "../utils/constants";

export default function Dashboard() {
  const user = useSelector((s) => s.auth.user);

  return (
    <>
      <Header />
      <main className="page narrow">
        <Hero text={`नमस्कार ${user?.firstName || ""}, आपली अडचण आम्हाला सांगा. मदत करण्यासाठी आम्ही सदैव आपल्या सोबत आहोत.`}>
          आपल्या लाडक्या नागरिकांच्या समस्या सोडवण्यासाठी <span className="accent">आम्ही येथे आहोत.</span>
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
