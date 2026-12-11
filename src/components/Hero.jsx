// MP चा फोटो + नाव (login / register / dashboard वर वापरला आहे)
export default function Hero({ badge = "नागरिक सहाय्यता केंद्र", children, text, className = "" }) {
  return (
    <section className={`hero-card ${className}`}>
      <div className="hero-text">
        <span className="badge">{badge}</span>
        <h1>{children}</h1>
        {text && <p>{text}</p>}
      </div>
      <div className="mp">
        <img src="/mp.jpg" alt="" onError={(e) => (e.target.style.visibility = "hidden")} />
        <div className="mp-name">खासदार डॉ. श्रीकांत शिंदे</div>
      </div>
    </section>
  );
}
