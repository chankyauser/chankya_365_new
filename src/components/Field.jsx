// label + input साठी छोटा wrapper
export default function Field({ label, required, hint, children }) {
  return (
    <div className="field">
      <label>
        {label} {required && <span className="req">*</span>}
      </label>
      {children}
      {hint && <small>{hint}</small>}
    </div>
  );
}
