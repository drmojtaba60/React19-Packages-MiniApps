import { useState } from "react";
import { Modal } from "./ui";

export function StorageError({ retry }: { retry: () => void }) {
  return (
    <div role="alert" className="data-error">
      <span>خواندن داده‌های مرورگر ممکن نیست.</span>
      <button className="btn secondary" onClick={retry}>
        تلاش دوباره
      </button>
    </div>
  );
}

export function ConfirmDelete({
  title,
  label,
  onClose,
  onConfirm,
}: {
  title: string;
  label: string;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  async function confirm() {
    setBusy(true);
    setFailed(false);
    try {
      await onConfirm();
      onClose();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal
      title={title}
      onClose={() => {
        if (!busy) onClose();
      }}
    >
      <p className="form-description">«{label}» برای همیشه حذف می‌شود.</p>
      {failed && (
        <p role="alert" className="form-error">
          حذف ناموفق بود. دوباره تلاش کنید.
        </p>
      )}
      <div className="form-actions">
        <button className="btn secondary" disabled={busy} onClick={onClose}>
          انصراف
        </button>
        <button className="btn danger" disabled={busy} onClick={confirm}>
          {title}
        </button>
      </div>
    </Modal>
  );
}
