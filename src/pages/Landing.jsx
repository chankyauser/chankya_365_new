import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import Header from "../components/Header";
import Footer from "../components/Footer";

const STEPS = [
  { icon: "☑️", title: "मदतीचा प्रकार निवडा", text: "तक्रार किंवा मदत विनंती हा पर्याय निवडा." },
  { icon: "✏️", title: "आपली माहिती भरा", text: "आवश्यक माहिती आणि समस्येचा तपशील भरा." },
  { icon: "📨", title: "अर्ज सादर करा", text: "आपला अर्ज सबमिट करून विनंती नोंदवा." },
];

export default function Landing() {
  const navigate = useNavigate();
  const token = useSelector((s) => s.auth.accessToken);

  // लॉगिन असेल तर dashboard, नसेल तर login
  const handleApply = () => navigate(token ? "/dashboard" : "/login");

  return (
    <>
      <Header />
      <section className="landing-hero">
        <div>
          <h1>
            आपल्या मदतीसाठी,
            <br />
            <span className="accent">शिवसेना सदैव आपल्या सोबत!</span>
          </h1>
          <p>
            आपली समस्या, तक्रार किंवा मदतीची गरज आम्हाला कळवा.
            <br />
            आपल्या विनंतीची नोंद करा.
          </p>
          <button className="btn-white" onClick={handleApply}>मदतीसाठी अर्ज करा →</button>
        </div>
        <div className="mp">
          <img src="/mp.jpg" alt="" onError={(e) => (e.target.style.visibility = "hidden")} />
          <div className="mp-name">खासदार डॉ. श्रीकांत शिंदे</div>
        </div>
      </section>

      <section className="section">
        <h2 className="title">अर्ज कसा करावा?</h2>
        <div className="steps">
          {STEPS.map((s) => (
            <div className="card step-card" key={s.title}>
              <div className="icon-circle">{s.icon}</div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
      </section>
      <Footer />
    </>
  );
}
