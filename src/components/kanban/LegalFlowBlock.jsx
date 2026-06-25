export default function LegalFlowBlock() {
  return (
    <div
      className="d-flex flex-column align-items-center justify-content-center text-muted rounded p-3"
      style={{
        minWidth: 200,
        width: 220,
        flexShrink: 0,
        border: '2px dashed #dee2e6',
        opacity: 0.55,
        userSelect: 'none',
        minHeight: 200,
      }}
    >
      <i className="bi bi-lock fs-2 mb-2"></i>
      <div className="fw-semibold text-center mb-1" style={{ fontSize: 13 }}>LegalFlow / EPP 2.0</div>
      <div className="text-center" style={{ fontSize: 11 }}>Není součástí této dodávky</div>
      <div className="text-center mt-2" style={{ fontSize: 11 }}>
        Aktivace smluv, správa EPP, sledování realizace.
      </div>
    </div>
  );
}
