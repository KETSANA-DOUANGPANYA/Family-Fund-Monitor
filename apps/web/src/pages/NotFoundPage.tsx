import { Link } from "react-router-dom";
import { Home } from "lucide-react";

export function NotFoundPage() {
  return (
    <div className="page">
      <div className="panel notfound" style={{ display: "flex" }}>
        <span className="code">404</span>
        <h1>ບໍ່ພົບໜ້ານີ້</h1>
        <p style={{ color: "var(--muted)" }}>ລິ້ງທີ່ທ່ານເປີດອາດຖືກລຶບ ຫຼືປ່ຽນທີ່ຢູ່ແລ້ວ.</p>
        <Link to="/" className="btn primary">
          <Home size={16} /> ກັບຫນ້າຫຼັກ
        </Link>
      </div>
    </div>
  );
}
