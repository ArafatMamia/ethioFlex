import { useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { usePageTitle } from "../lib/usePageTitle";
import { CheckIcon, ExternalIcon, PlayIcon, PlusIcon, SparkIcon } from "../components/Icons";

const STORAGE_KEY = "ethioflex:film-submissions";

interface Submission {
  id: string;
  createdAt: string;
  status: "pending" | "verified" | "listed";
  filmTitle: string;
  amharicTitle: string;
  year: string;
  runtime: string;
  genre: string;
  language: string;
  sourceUrl: string;
  publisher: string;
  synopsis: string;
  contactName: string;
  contactEmail: string;
  notes: string;
}

const GENRES = [
  "Drama",
  "Comedy",
  "Action",
  "Romance",
  "Thriller",
  "Documentary",
  "Music",
  "Historical",
  "Other",
];

const LANGUAGES = [
  "Amharic",
  "Amharic with English subtitles",
  "Amharic with other subtitles",
  "Other Ethiopian language",
];

const ATTESTATIONS = [
  {
    key: "complete" as const,
    label: "This is a complete film, episode or documentary — not a trailer or highlight clip.",
  },
  {
    key: "free" as const,
    label: "It is free to watch from the publisher, with no rental or subscription wall.",
  },
  {
    key: "rights" as const,
    label: "I am the filmmaker, production company, distributor or rights holder.",
  },
  {
    key: "publicSource" as const,
    label: "The source link is public and plays the full film.",
  },
];

type AttestationKey = (typeof ATTESTATIONS)[number]["key"];

const emptyForm = {
  filmTitle: "",
  amharicTitle: "",
  year: "",
  runtime: "",
  genre: GENRES[0],
  language: LANGUAGES[0],
  sourceUrl: "",
  publisher: "",
  synopsis: "",
  contactName: "",
  contactEmail: "",
  notes: "",
};

function loadSubmissions(): Submission[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => ({
      ...item,
      status: item?.status ?? "pending",
    })) as Submission[];
  } catch {
    return [];
  }
}

function saveSubmissions(list: Submission[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    /* ignore quota errors */
  }
}

function newId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function statusLabel(status: Submission["status"]) {
  switch (status) {
    case "listed":
      return "Listed in catalog";
    case "verified":
      return "Verified";
    default:
      return "Pending verification";
  }
}

function mailtoLink(s: Submission) {
  const subject = encodeURIComponent(`Film submission: ${s.filmTitle}`);
  const body = encodeURIComponent(submissionText(s));
  return `mailto:arafmamia001@gmail.com?subject=${subject}&body=${body}`;
}

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return iso;
  }
}

function submissionText(s: Submission) {
  const lines = [
    "EthioFlex film submission",
    "========================",
    `Title: ${s.filmTitle}`,
    s.amharicTitle ? `Amharic title: ${s.amharicTitle}` : null,
    s.year ? `Year: ${s.year}` : null,
    s.runtime ? `Runtime: ${s.runtime}` : null,
    s.genre ? `Genre: ${s.genre}` : null,
    s.language ? `Language: ${s.language}` : null,
    `Source URL: ${s.sourceUrl}`,
    s.publisher ? `Publisher / channel: ${s.publisher}` : null,
    s.synopsis ? `Synopsis: ${s.synopsis}` : null,
    s.notes ? `Notes: ${s.notes}` : null,
    "",
    `Submitted by: ${s.contactName} <${s.contactEmail}>`,
    `Submitted on: ${s.createdAt}`,
  ];
  return lines.filter(Boolean).join("\n");
}

export function SubmitFilm() {
  usePageTitle("Submit a film");
  const [form, setForm] = useState(emptyForm);
  const [attestations, setAttestations] = useState<Record<AttestationKey, boolean>>({
    complete: false,
    free: false,
    rights: false,
    publicSource: false,
  });
  const [errors, setErrors] = useState<Partial<Record<keyof typeof emptyForm, string>>>({});
  const [submissions, setSubmissions] = useState<Submission[]>(() => loadSubmissions());
  const [justSubmitted, setJustSubmitted] = useState<Submission | null>(null);
  const [copied, setCopied] = useState(false);
  const [attestationError, setAttestationError] = useState(false);

  const sortedSubmissions = useMemo(
    () => [...submissions].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [submissions]
  );

  const setField = (key: keyof typeof emptyForm, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const validate = () => {
    const next: Partial<Record<keyof typeof emptyForm, string>> = {};
    if (!form.filmTitle.trim()) next.filmTitle = "Film title is required.";
    if (!form.sourceUrl.trim()) {
      next.sourceUrl = "A public link to the film is required.";
    } else {
      try {
        const u = new URL(form.sourceUrl.trim());
        if (!/^https?:$/.test(u.protocol)) throw new Error("bad protocol");
      } catch {
        next.sourceUrl = "Enter a valid http(s) URL.";
      }
    }
    if (!form.contactName.trim()) next.contactName = "Your name is required.";
    if (!form.contactEmail.trim()) {
      next.contactEmail = "A contact email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contactEmail.trim())) {
      next.contactEmail = "Enter a valid email address.";
    }
    if (form.year.trim() && !/^\d{4}$/.test(form.year.trim())) {
      next.year = "Use a 4-digit year.";
    }
    if (form.runtime.trim() && !/^\d+\s*(h|hr|hrs|hour|hours|min|m|minutes?)?(\s*\d+\s*(min|m|minutes?)?)?$/i.test(form.runtime.trim())) {
      next.runtime = "Use a duration like “1h 36m” or “96 min”.";
    }
    setErrors(next);
    const allAttested = ATTESTATIONS.every((a) => attestations[a.key]);
    setAttestationError(!allAttested);
    return Object.keys(next).length === 0 && allAttested;
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!validate()) return;
    const submission: Submission = {
      id: newId(),
      createdAt: new Date().toISOString(),
      // Submissions are never auto-listed: EthioFlex verifies the source link before listing.
      status: "pending",
      filmTitle: form.filmTitle.trim(),
      amharicTitle: form.amharicTitle.trim(),
      year: form.year.trim(),
      runtime: form.runtime.trim(),
      genre: form.genre,
      language: form.language,
      sourceUrl: form.sourceUrl.trim(),
      publisher: form.publisher.trim(),
      synopsis: form.synopsis.trim(),
      contactName: form.contactName.trim(),
      contactEmail: form.contactEmail.trim(),
      notes: form.notes.trim(),
    };
    const next = [submission, ...submissions];
    setSubmissions(next);
    saveSubmissions(next);
    setJustSubmitted(submission);
    setForm(emptyForm);
    setAttestations({ complete: false, free: false, rights: false, publicSource: false });
    setAttestationError(false);
    setCopied(false);
  };

  const handleCopy = async (submission: Submission) => {
    const text = submissionText(submission);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable */
    }
  };

  const handleReset = () => {
    setJustSubmitted(null);
    setCopied(false);
  };

  const handleApprove = (id: string) => {
    const next = submissions.map((s) =>
      s.id === id ? { ...s, status: "listed" as Submission["status"] } : s
    );
    setSubmissions(next);
    saveSubmissions(next);
  };

  const handleRemove = (id: string) => {
    const next = submissions.filter((s) => s.id !== id);
    setSubmissions(next);
    saveSubmissions(next);
  };

  return (
    <div className="sf-page">
      <div className="sf-glow" aria-hidden="true" />
      <div className="sf-wrap">
        <section className="sf-hero">
          <span className="sf-eyebrow">
            <span className="sf-dot" aria-hidden="true" />
            For filmmakers &amp; rights holders
            <span className="sf-eyebrow-alt" lang="am">ፊልም ይላኩ</span>
          </span>

          <h1>
            Submit a film to EthioFlex.
            <br />
            <span>Free, source-linked, yours to keep.</span>
          </h1>

          <p className="sf-lede">
            EthioFlex is a discovery catalog. If you publish a complete Amharic film free on your own
            channel or website, list it here with your title, language and source link — no rights
            transfer, no re-upload, no paywall added. Fill in the details below and we will use them to
            find and verify the film on your public page.
          </p>

          <ul className="sf-bullets">
            <li>
              <CheckIcon size={16} />
              The film stays on your channel — EthioFlex does not host or mirror video files.
            </li>
            <li>
              <CheckIcon size={16} />
              Every field except the marked ones is optional; the more you give, the faster we verify.
            </li>
            <li>
              <CheckIcon size={16} />
              Your submission is saved on this device so you can copy it again later.
            </li>
          </ul>
        </section>

        {justSubmitted ? (
          <section className="sf-success" aria-live="polite">
            <div className="sf-success-icon">
              <CheckIcon size={26} />
            </div>
            <div className="sf-success-body">
              <h2>Submission received</h2>
              <p>
                <strong>{justSubmitted.filmTitle}</strong> has been saved with status{" "}
                <strong>{statusLabel(justSubmitted.status)}</strong>. It will be reviewed against your public
                source page before it can be listed. Use “Send to EthioFlex” or “Copy submission details” to
                share it with the team.
              </p>
              <div className="sf-success-actions">
                <button
                  type="button"
                  className="sf-btn sf-btn-primary"
                  onClick={() => handleCopy(justSubmitted)}
                >
                  {copied ? "Copied to clipboard" : "Copy submission details"}
                </button>
                <a className="sf-btn sf-btn-ghost" href={mailtoLink(justSubmitted)}>
                  Send to EthioFlex
                </a>
                <button type="button" className="sf-btn sf-btn-ghost" onClick={handleReset}>
                  Submit another film
                </button>
                <Link to="/creators" className="sf-btn sf-btn-ghost">
                  How listing works
                </Link>
              </div>
              <p className="sf-success-note">
                Nothing is uploaded: the video stays on your channel. If your film is already free and
                public, it can also be found automatically from your publisher page.
              </p>
            </div>
          </section>
        ) : null}

        <section className="sf-form-section">
          <div className="sf-form-head">
            <span className="sf-kicker">Submission form</span>
            <h2>Tell us about the film.</h2>
            <p>
              Required fields are marked. Submissions are stored locally on this device; use “Copy
              submission details” after sending to share them.
            </p>
          </div>

          <form className="sf-form" onSubmit={handleSubmit} noValidate>
            <div className="sf-grid">
              <label className="sf-field">
                <span className="sf-label">
                  Film title <em>*</em>
                </span>
                <input
                  type="text"
                  value={form.filmTitle}
                  onChange={(e) => setField("filmTitle", e.target.value)}
                  placeholder="e.g. Bombu Fikresh"
                  required
                />
                {errors.filmTitle ? <span className="sf-error">{errors.filmTitle}</span> : null}
              </label>

              <label className="sf-field">
                <span className="sf-label">Title in Amharic</span>
                <input
                  type="text"
                  value={form.amharicTitle}
                  onChange={(e) => setField("amharicTitle", e.target.value)}
                  placeholder="አማርኛ ርዕስ"
                  lang="am"
                />
              </label>

              <label className="sf-field">
                <span className="sf-label">Year released</span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={form.year}
                  onChange={(e) => setField("year", e.target.value)}
                  placeholder="2024"
                />
                {errors.year ? <span className="sf-error">{errors.year}</span> : null}
              </label>

              <label className="sf-field">
                <span className="sf-label">Runtime</span>
                <input
                  type="text"
                  value={form.runtime}
                  onChange={(e) => setField("runtime", e.target.value)}
                  placeholder="e.g. 1h 36m"
                />
              </label>

              <label className="sf-field">
                <span className="sf-label">Genre</span>
                <select value={form.genre} onChange={(e) => setField("genre", e.target.value)}>
                  {GENRES.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </label>

              <label className="sf-field">
                <span className="sf-label">Language</span>
                <select value={form.language} onChange={(e) => setField("language", e.target.value)}>
                  {LANGUAGES.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </label>

              <label className="sf-field sf-field-wide">
                <span className="sf-label">
                  Public source URL <em>*</em>
                </span>
                <input
                  type="url"
                  value={form.sourceUrl}
                  onChange={(e) => setField("sourceUrl", e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=... or your own site"
                  required
                />
                <span className="sf-hint">
                  The page where the film is free to watch. Must be public and playable.
                </span>
                {errors.sourceUrl ? <span className="sf-error">{errors.sourceUrl}</span> : null}
              </label>

              <label className="sf-field sf-field-wide">
                <span className="sf-label">Publisher / channel</span>
                <input
                  type="text"
                  value={form.publisher}
                  onChange={(e) => setField("publisher", e.target.value)}
                  placeholder="Filmmaker, production company or channel name"
                />
              </label>

              <label className="sf-field sf-field-wide">
                <span className="sf-label">Synopsis</span>
                <textarea
                  rows={4}
                  value={form.synopsis}
                  onChange={(e) => setField("synopsis", e.target.value)}
                  placeholder="A short description of the film, as you want it to read in the catalog."
                />
              </label>

              <label className="sf-field">
                <span className="sf-label">
                  Your name <em>*</em>
                </span>
                <input
                  type="text"
                  value={form.contactName}
                  onChange={(e) => setField("contactName", e.target.value)}
                  placeholder="Full name"
                  required
                />
                {errors.contactName ? <span className="sf-error">{errors.contactName}</span> : null}
              </label>

              <label className="sf-field">
                <span className="sf-label">
                  Contact email <em>*</em>
                </span>
                <input
                  type="email"
                  value={form.contactEmail}
                  onChange={(e) => setField("contactEmail", e.target.value)}
                  placeholder="you@example.com"
                  required
                />
                {errors.contactEmail ? <span className="sf-error">{errors.contactEmail}</span> : null}
              </label>

              <label className="sf-field sf-field-wide">
                <span className="sf-label">Notes</span>
                <textarea
                  rows={3}
                  value={form.notes}
                  onChange={(e) => setField("notes", e.target.value)}
                  placeholder="Anything else we should know — embedding permission, region notes, etc."
                />
              </label>
            </div>

            <fieldset className="sf-attestations">
              <legend className="sf-attestations-title">
                Eligibility — confirm all four <em>*</em>
              </legend>
              <p className="sf-attestations-hint">
                These are the same rules EthioFlex checks before a film is listed. Every box must be ticked.
              </p>
              {ATTESTATIONS.map((a) => (
                <label key={a.key} className="sf-attest">
                  <input
                    type="checkbox"
                    checked={attestations[a.key]}
                    onChange={(e) =>
                      setAttestations((prev) => ({ ...prev, [a.key]: e.target.checked }))
                    }
                  />
                  <span>{a.label}</span>
                </label>
              ))}
              {attestationError ? (
                <span className="sf-error">Please confirm all four eligibility requirements.</span>
              ) : null}
            </fieldset>

            <div className="sf-form-actions">
              <button type="submit" className="sf-btn sf-btn-primary">
                <PlusIcon size={16} />
                Submit film
              </button>
              <button
                type="button"
                className="sf-btn sf-btn-ghost"
                onClick={() => {
                  setForm(emptyForm);
                  setErrors({});
                }}
              >
                Clear
              </button>
            </div>
          </form>
        </section>

        {sortedSubmissions.length > 0 ? (
          <section className="sf-list-section">
            <div className="sf-form-head">
              <span className="sf-kicker">Your submissions</span>
              <h2>Saved on this device.</h2>
              <p>
                Stored locally on this device, newest first. A submission is “Pending” until you verify the
                source link and click “Approve &amp; list”; only then does it appear in the catalog. Use
                “Send” or “Copy” to share the details with the team.
              </p>
            </div>

            <ul className="sf-submission-list">
              {sortedSubmissions.map((s) => (
                <li key={s.id} className="sf-submission">
                  <div className="sf-submission-main">
                    <strong>{s.filmTitle}</strong>
                    {s.amharicTitle ? (
                      <span className="sf-submission-amharic" lang="am">
                        {s.amharicTitle}
                      </span>
                    ) : null}
                    <span className="sf-submission-meta">
                      {s.year ? `${s.year} · ` : ""}
                      {s.genre} · {s.language}
                    </span>
                    <a
                      className="sf-submission-link"
                      href={s.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <ExternalIcon size={14} />
                      Source page
                    </a>
                    {s.status === "listed" ? (
                      <Link className="sf-submission-link" to={`/title/submitted-${s.id}`}>
                        <PlayIcon size={14} />
                        View in catalog
                      </Link>
                    ) : null}
                  </div>
                  <div className="sf-submission-side">
                    <span className={`sf-status sf-status-${s.status}`}>{statusLabel(s.status)}</span>
                    <span className="sf-submission-date">{formatDate(s.createdAt)}</span>
                    <a
                      className="sf-btn sf-btn-quiet"
                      href={mailtoLink(s)}
                    >
                      Send
                    </a>
                    <button
                      type="button"
                      className="sf-btn sf-btn-quiet"
                      onClick={() => handleCopy(s)}
                    >
                      Copy
                    </button>
                    {s.status !== "listed" ? (
                      <button
                        type="button"
                        className="sf-btn sf-btn-quiet"
                        onClick={() => handleApprove(s.id)}
                        title="Approve after you have verified the source link (owner action)"
                      >
                        Approve &amp; list
                      </button>
                    ) : null}
                    <button
                      type="button"
                      className="sf-btn sf-btn-quiet"
                      onClick={() => handleRemove(s.id)}
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section className="sf-note-section">
          <div className="sf-note-card">
            <SparkIcon size={20} />
            <div>
              <h3>How a listing actually happens</h3>
              <p>
                EthioFlex does not upload or host video. A film is listed when it is already free and
                public on an official publisher channel, and its details are recorded from that page.
                Submitting here helps us find it faster; publishing it free on your own channel is what
                makes it eligible. See the{" "}
                <Link to="/creators#how">filmmaker guide</Link> for the full rules.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
