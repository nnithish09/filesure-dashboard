export const Card = ({ title, children }) => <section className="card">{title && <h2>{title}</h2>}{children}</section>;
export const Stat = ({ label, value, note }) => <div className="card stat"><span>{label}</span><b>{value}</b><small>{note}</small></div>;
export const Badge = ({ children }) => <em className={`badge ${children}`}>{children}</em>;
