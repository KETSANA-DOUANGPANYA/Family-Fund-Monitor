import { AlertTriangle, Inbox } from "lucide-react";
import type { ReactNode } from "react";

export function EmptyState({ title, description, icon }: { title: string; description?: string; icon?: ReactNode }) {
  return (
    <div className="state-block">
      {icon ?? <Inbox size={32} />}
      <strong>{title}</strong>
      {description ? <p>{description}</p> : null}
    </div>
  );
}

export function ErrorState({ title = "ໂຫລດຂໍ້ມູນບໍ່ສຳເລັດ", description, onRetry }: { title?: string; description?: string; onRetry?: () => void }) {
  return (
    <div className="state-block error">
      <AlertTriangle size={32} />
      <strong>{title}</strong>
      {description ? <p>{description}</p> : null}
      {onRetry ? (
        <button className="btn sm" onClick={onRetry}>
          ລອງໃໝ່
        </button>
      ) : null}
    </div>
  );
}
