import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export default function Button({ to, children, variant = "dark", className = "", type }) {
  const classes = `button button-${variant} ${className}`.trim();
  const content = <>{children}<ArrowRight size={15} /></>;

  if (to) return <Link className={classes} to={to}>{content}</Link>;
  return <button className={classes} type={type || "button"}>{content}</button>;
}
