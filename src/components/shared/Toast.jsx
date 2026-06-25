export default function ToastContainer({ toasts }) {
  return (
    <div
      className="toast-container position-fixed bottom-0 end-0 p-3"
      style={{ zIndex: 9999 }}
    >
      {toasts.map(t => (
        <div
          key={t.id}
          className={`toast show align-items-center text-bg-${t.type} border-0 mb-2`}
          role="alert"
        >
          <div className="d-flex">
            <div className="toast-body">{t.message}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
