export default function Settings() {
  return (
    <section className="management-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">MALI.PK / CONTROL CENTER</p>
          <h1>Platform settings</h1>
          <p>Platform-wide settings are not currently exposed by the backend.</p>
        </div>
      </div>
      <div className="dashboard-panel">
        <h2>Settings are read-only</h2>
        <p>Changes are unavailable until a settings API is configured. No changes are saved by this page.</p>
      </div>
    </section>
  );
}
