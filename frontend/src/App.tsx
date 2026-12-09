import { useState, type FormEvent } from "react";
import { getReport, uploadPhoto, type DemoReport, type ReportLanguage } from "./lib/api";

export default function App() {
  const [photo, setPhoto] = useState<File | null>(null);
  const [language, setLanguage] = useState<ReportLanguage>("en");
  const [report, setReport] = useState<DemoReport | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!photo || busy) return;

    setError("");
    setReport(null);

    if (photo.size > 2 * 1024 * 1024) {
      setError("Choose a photo of 2 MB or less.");
      return;
    }

    setBusy(true);
    try {
      const upload = await uploadPhoto(photo);
      const result = await getReport(upload.id, language);
      setReport(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main>
      <h1>Mavuno</h1>
      <h2>Scan a maize crop</h2>
      <p><strong>DEMO DATA</strong> · Upload a photo to get a sample report.</p>

      <form onSubmit={handleSubmit}>
        <fieldset disabled={busy} style={{ display: "grid", gap: "12px" }}>
          <legend>Crop photo</legend>

          <label htmlFor="photo">Choose a JPEG photo, up to 2 MB</label>
          <input
            id="photo"
            type="file"
            accept="image/jpeg"
            required
            onChange={(event) => {
              setPhoto(event.target.files?.[0] ?? null);
              setReport(null);
              setError("");
            }}
          />

          <label htmlFor="language">Report language</label>
          <select
            id="language"
            value={language}
            onChange={(event) => {
              setLanguage(event.target.value === "sw" ? "sw" : "en");
              setReport(null);
            }}
          >
            <option value="en">English</option>
            <option value="sw">Kiswahili</option>
          </select>

          <button type="submit" disabled={!photo || busy}>
            {busy ? "Preparing report…" : "Upload and view report"}
          </button>
        </fieldset>
      </form>

      {error && <p role="alert">{error}</p>}

      <div aria-live="polite">
        {report && (
          <section>
            <h2>Demo report</h2>
            <p lang={report.language}>{report.summary}</p>
          </section>
        )}
      </div>
    </main>
  );
}