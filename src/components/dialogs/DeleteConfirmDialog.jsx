import { useState } from 'react';

export default function DeleteConfirmDialog({ show, onHide, activity, onDelete }) {
  const [step, setStep] = useState(1);

  function handleClose() {
    setStep(1);
    onHide();
  }

  if (!show) return null;

  return (
    <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1060 }}>
      <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: 420 }}>
        <div className="modal-content border-0 shadow-lg" style={{ borderRadius: 12 }}>
          <div className="modal-body p-4 text-center">
            {step === 1 ? (
              <>
                <div className="text-danger mb-3" style={{ fontSize: '2rem' }}>
                  <i className="bi bi-exclamation-triangle" />
                </div>
                <h5 className="mb-2">Opravdu smazat aktivitu?</h5>
                <p className="text-muted small mb-4">„{activity?.title}"</p>
                <div className="d-flex gap-2 justify-content-center">
                  <button className="btn btn-outline-secondary btn-sm" onClick={handleClose}>Zrušit</button>
                  <button className="btn btn-danger btn-sm" onClick={() => setStep(2)}>Pokračovat</button>
                </div>
              </>
            ) : (
              <>
                <div className="text-danger mb-3" style={{ fontSize: '2rem' }}>
                  <i className="bi bi-trash" />
                </div>
                <h5 className="mb-2">Tato akce je nevratná</h5>
                <p className="text-muted small mb-4">
                  Aktivita bude trvale smazána. Pro zachování dat použij raději archivaci.
                </p>
                <div className="d-flex gap-2 justify-content-center">
                  <button className="btn btn-outline-secondary btn-sm" onClick={handleClose}>Zrušit</button>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => { onDelete(activity.id); handleClose(); }}
                  >
                    Trvale smazat
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
