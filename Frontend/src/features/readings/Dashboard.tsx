import { useState, useEffect } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import api, { getToken, errorMessage, logout } from "@/shared/service/Axios";
import ReadingForm from "./ReadingForm";
import { slots, today, type Reading } from "./reading";
import "./Dashboard.css";

type Report = {
  start: string;
  end: string;
  highest: number | null;
  lowest: number | null;
  average: number | null;
  count: number;
};
type Reports = {
  daily: Report;
  toDate: Report;
  previous: Report;
  readings: Reading[];
};
function formatDate(date: string) {
  return new Date(date + "T00:00:00Z").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function ReportCard({ title, report }: { title: string; report: Report }) {
  return (
    <section className="panel report">
      <h2>{title}</h2>
      <p>
        {formatDate(report.start)}
        {report.start !== report.end && " – " + formatDate(report.end)}
      </p>
      {report.count ? (
        <>
          <div className="avg">
            <strong>{report.average?.toFixed(1)}</strong> mg/dl average
          </div>
          <dl>
            {Object.entries({
              Lowest: report.lowest,
              Highest: report.highest,
              Readings: report.count,
            }).map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </>
      ) : (
        <p className="empty">No readings for this period yet.</p>
      )}
    </section>
  );
}

export default function Dashboard() {
  const [date, setDate] = useState(today);
  const [data, setData] = useState<Reports>();
  const [editing, setEditing] = useState<Reading>();
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const navigate = useNavigate();
  const name = sessionStorage.sweetyName || localStorage.sweetyName;
  const token = getToken();
  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    api
      .get<Reports>("/reports", { params: { date }, signal: controller.signal })
      .then((res) => {
        if (!controller.signal.aborted) setData(res.data);
      })
      .catch((err) => {
        if (!controller.signal.aborted) setError(errorMessage(err));
      });
    return () => controller.abort();
  }, [date, revision, token]);
  function refresh(nextDate: string) {
    setError("");
    setEditing(undefined);
    setData(undefined);
    setDate(nextDate);
    setRevision((prev) => prev + 1);
  }
  async function remove(reading: Reading) {
    if (!window.confirm("Delete the " + slots[reading.slot - 1] + " reading?"))
      return;
    try {
      await api.delete("/readings/" + reading.id);
      refresh(date);
    } catch (err) {
      setError(errorMessage(err));
    }
  }
  if (!token) return <Navigate to="/auth/login" replace />;
  return (
    <main className="tracker">
      <nav>
        <span className="brand">Sweety</span>
        <span>{name}</span>
        <button
          onClick={() => {
            logout();
            navigate("/auth/login", { replace: true });
          }}
        >
          Log out
        </button>
      </nav>
      <header>
        <div>
          <h1>Glucose overview</h1>
          <p>Blood glucose readings in mg/dl</p>
        </div>
        <label>
          Report date{" "}
          <input
            type="date"
            value={date}
            max={today()}
            onChange={(e) => {
              if (e.target.value && e.target.value <= today())
                refresh(e.target.value);
            }}
          />
        </label>
      </header>
      {error && (
        <p role="alert">
          {error} <button onClick={() => refresh(date)}>Retry</button>
        </p>
      )}
      {!data && !error && <p>Loading readings…</p>}
      {data && (
        <>
          <div className="reports">
            <ReportCard title="Daily" report={data.daily} />
            <ReportCard title="Month to date" report={data.toDate} />
            <ReportCard title="Previous month" report={data.previous} />
          </div>
          <div className="journal">
            <section className="panel log">
              <h2>
                Daily readings <small>{data.readings.length} of 4</small>
              </h2>
              <p>{formatDate(date)}</p>
              {!data.readings.length && (
                <p className="empty">
                  No readings yet. Add your first reading for this date.
                </p>
              )}
              {slots.map((slot, i) => {
                const reading = data.readings.find((r) => r.slot === i + 1);
                return (
                  <div className="row" key={slot}>
                    <span>{slot}</span>
                    {reading ? (
                      <>
                        <b>
                          {reading.value} <small>mg/dl</small>
                        </b>
                        <button onClick={() => setEditing(reading)}>
                          Edit
                        </button>
                        <button
                          className="remove"
                          onClick={() => remove(reading)}
                        >
                          Delete
                        </button>
                      </>
                    ) : (
                      <span>—</span>
                    )}
                  </div>
                );
              })}
            </section>
            <ReadingForm
              key={editing?.id || "new"}
              date={date}
              readings={data.readings}
              editing={editing}
              onCancel={() => setEditing(undefined)}
              onSaved={refresh}
            />
          </div>
        </>
      )}
    </main>
  );
}
