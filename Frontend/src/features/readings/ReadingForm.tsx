import { useState, type FormEvent } from "react";
import api, { errorMessage } from "@/shared/service/Axios";

export type Reading = { id: number; date: string; slot: number; value: number };
export const slots = [
  "Morning (fasting)",
  "After breakfast",
  "After lunch",
  "After dinner",
];
export function today() {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Kolkata" }).format(
    new Date(),
  );
}

type Props = {
  date: string;
  readings: Reading[];
  editing?: Reading;
  onCancel: () => void;
  onSaved: (date: string) => void;
};
export default function ReadingForm({
  date,
  readings,
  editing,
  onCancel,
  onSaved,
}: Props) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const freeSlot = slots.findIndex(
    (_, index) => !readings.some((r) => r.slot === index + 1),
  );
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const date = String(data.get("date"));
    const value = Number(data.get("value"));
    const slot = Number(data.get("slot"));
    if (!date) return setError("Please select a date.");
    if (date > today()) return setError("Date cannot be in the future.");
    if (!data.get("value")) return setError("Please enter a glucose value.");
    if (!Number.isInteger(value) || value < 40 || value > 600)
      return setError("Enter a whole number between 40 and 600 mg/dl.");
    setBusy(true);
    try {
      if (editing)
        await api.put("/readings/" + editing.id, { date, value, slot });
      else await api.post("/readings", { date, value, slot });
      onSaved(date);
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="panel entry" noValidate onSubmit={handleSubmit}>
      <h2>{editing ? "Edit reading" : "Add reading"}</h2>
      <label>
        Reading date
        <input type="date" name="date" defaultValue={date} max={today()} />
      </label>
      <label>
        Time slot
        <select
          name="slot"
          defaultValue={editing?.slot || Math.max(1, freeSlot + 1)}
        >
          {slots.map((slot, i) => (
            <option value={i + 1} key={slot}>
              {slot}
            </option>
          ))}
        </select>
      </label>
      <label>
        Glucose (mg/dl)
        <input
          name="value"
          type="number"
          min="40"
          max="600"
          placeholder="40 – 600"
          defaultValue={editing?.value}
        />
      </label>
      {error && <p role="alert">{error}</p>}
      <button className="login-button" disabled={busy}>
        {busy ? "Saving…" : editing ? "Save changes" : "Save reading"}
      </button>
      {editing && (
        <button type="button" onClick={onCancel}>
          Cancel
        </button>
      )}
    </form>
  );
}
