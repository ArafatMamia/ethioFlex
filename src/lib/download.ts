/**
 * Downloading is only ever offered for a copy whose publisher supplies its own
 * download link (`capabilities.download`). This helper turns that link into a
 * real file save: it grabs the file and writes it to disk with the film's name,
 * so a click downloads instead of navigating.
 *
 * When the source refuses to hand the file to the browser (CORS, or the link is
 * a download page rather than a file), the browser is pointed at it in a new tab
 * so the player in this tab is never lost.
 */

const UNSAFE = /[\\/:*?"<>|\u0000-\u001f]/g;

/** `<Film name>.mp4` — keeps a real file extension when the source URL has one. */
export function downloadFileName(name: string, pathname = ""): string {
  const base = name.replace(UNSAFE, "").replace(/\s+/g, " ").trim() || "ethioflex-film";
  const match = /\.([a-z0-9]{2,5})$/i.exec(pathname);
  const ext = match && !/^(html?|php|aspx?)$/i.test(match[1]) ? `.${match[1].toLowerCase()}` : ".mp4";
  return `${base}${ext}`;
}

export type DownloadResult = "saved" | "opened";

export async function saveFromSource(url: string, name: string): Promise<DownloadResult> {
  const absolute = new URL(url, window.location.href);
  const filename = downloadFileName(name, absolute.pathname);

  try {
    const response = await fetch(absolute.href, { credentials: "omit", referrerPolicy: "no-referrer" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const type = response.headers.get("content-type") ?? "";
    // A text/html body is the publisher's download page, not the film itself.
    if (/^(text\/|application\/(json|xml|xhtml\+xml|javascript))/i.test(type)) {
      throw new Error("Not a file");
    }
    const blob = await response.blob();
    if (blob.size === 0) throw new Error("Empty file");

    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 30_000);
    return "saved";
  } catch {
    const link = document.createElement("a");
    link.href = absolute.href;
    link.download = filename;
    link.target = "_blank";
    link.rel = "noreferrer";
    document.body.appendChild(link);
    link.click();
    link.remove();
    return "opened";
  }
}
