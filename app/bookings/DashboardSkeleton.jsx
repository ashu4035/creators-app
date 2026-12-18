import { SettingsHeading } from "./Availability";
function Bar({ width = "100%", height = 12 }) {
  return <i aria-hidden="true" style={{ width, height }} />;
}
function Card({ height }) {
  return (
    <section className="panel stack" style={{ minHeight: height }}>
      <Bar width="42%" height={16} />
      <Bar width="90%" />
      <Bar width="65%" />
    </section>
  );
}
function Settings({ pricing }) {
  return (
    <div className="availability stack">
      <Bar width={80} height={17} />
      <header className="between">
        <SettingsHeading />
        <div className="row tools">
          <Bar width={168} height={40} />
          <Bar width={145} height={40} />
        </div>
      </header>
      <div className="row settingsTabs">
        <Bar width={132} height={36} />
        <Bar width={105} height={36} />
      </div>
      {pricing ? (
        <section className="panel stack">
          {[0, 1].map((id) => (
            <div key={id} className="between">
              <Bar width="35%" />
              <Bar width="28%" height={40} />
            </div>
          ))}
        </section>
      ) : (
        <div className="split">
          <section className="panel weekly">
            <Bar width={125} height={21} />
            <p>
              <Bar width="94%" height={36} />
            </p>
            {Array.from({ length: 7 }, (_, id) => (
              <div key={id} className="day">
                <Bar width={110} height={20} />
                <div className="row slots">
                  <Bar width={148} height={32} />
                  <Bar width={30} height={30} />
                </div>
                <Bar width={30} />
              </div>
            ))}
            <Bar height={60} />
          </section>
          <div className="stack settings">
            <Card height={153} />
            <Card height={246} />
            <Card height={212} />
          </div>
        </div>
      )}
    </div>
  );
}
export default function DashboardSkeleton({ page }) {
  return (
    <section
      className="dashboardLoading"
      aria-label="Loading dashboard"
      aria-busy="true"
    >
      {page === "availability" || page === "pricing" ? (
        <Settings pricing={page === "pricing"} />
      ) : page === "calls" ? (
        <div className="calls">
          <header className="between">
            <Bar width="42%" height={56} />
            <Bar width="25%" height={42} />
          </header>
          <div className="stats">
            {[0, 1, 2, 3].map((id) => (
              <Card key={id} height={134} />
            ))}
          </div>
          <div className="split">
            <div className="stack">
              <Bar width="40%" />
              <Card height={180} />
              <Card height={180} />
            </div>
            <div className="stack">
              <Card height={192} />
              <Bar height={64} />
            </div>
          </div>
        </div>
      ) : (
        <div className="stack">
          <Bar width={190} height={32} />
          <Card height={320} />
          <Card height={240} />
        </div>
      )}
    </section>
  );
}
