// Label + input + inline error message, used by every form.
export default function Field({ label, id, error, hint, className = "", children }) {
  return (
    <div className={className}>
      <label className="label" htmlFor={id}>{label}</label>
      {children}
      {error ? (
        <p className="mt-1 text-sm text-red-700" role="alert">{error}</p>
      ) : (
        hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>
      )}
    </div>
  );
}

export const inputClass = (error) => `input ${error ? "!border-red-500" : ""}`;
