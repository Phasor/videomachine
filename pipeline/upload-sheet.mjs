// Writes the sheet to copy from when uploading a video to YouTube, next to the rendered file:
//   videos/<name>/renders/<name>-youtube-upload.txt
// Usage: node pipeline/upload-sheet.mjs videos/<name>      (pipeline/make.mjs runs it after every render)
// Reads videos/<name>/publish.json (written by the publish-video skill):
//   { "title": "...", "titleConfirmed": false, "titleAlternatives": ["..."],
//     "thumbnail": "thumbnails/thumbnail-chosen.jpg",
//     "description": "text with {chapters} where the chapter list goes",
//     "chapters": [ { "line": "l1", "title": "..." } ],   // each starts when that script line starts
//     "tags": ["..."], "category": "Education", "madeForKids": false,
//     "alteredContent": "...", "pinnedComment": "...", "notes": ["..."] }
// Chapter times come from the narration's real timings, so they stay right when the script or voice changes.
import fs from "node:fs";
import path from "node:path";
import { timeline } from "./lib/timing.mjs";
import { pathToFileURL } from "node:url";

const dir = path.resolve(process.argv[2] || "");
const name = path.basename(dir);
const file = (f) => path.join(dir, f);
if (!fs.existsSync(file("publish.json"))) {
  console.log(`No publish.json in ${name}: the upload sheet was not written. Prepare the title, description and thumbnail first (publish-video).`);
  process.exit(0);
}
const read = (f) => JSON.parse(fs.readFileSync(file(f), "utf8"));
const pub = read("publish.json"), script = read("script.json"), narration = read("narration.json");
const pauses = (await import(pathToFileURL(file("scenes.mjs")).href)).pauses || {};
const tl = timeline(script, narration, pauses);

const stamp = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
const starts = pub.chapters.map((c, i) => (i === 0 ? 0 : Math.ceil(tl.L(c.line))));
const chapters = pub.chapters.map((c, i) => `${stamp(starts[i])} ${c.title}`).join("\n");
const description = pub.description.replace("{chapters}", chapters);
const tags = pub.tags.join(", ");
const mp4 = file(path.join("renders", `${name}.mp4`));
const thumb = file(pub.thumbnail);

// the limits YouTube enforces, and the things that are easy to get wrong
const problems = [];
if (pub.title.length > 100) problems.push(`Title is ${pub.title.length} characters: YouTube allows 100.`);
if (description.length > 5000) problems.push(`Description is ${description.length} characters: YouTube allows 5,000.`);
if (/[<>]/.test(description)) problems.push("Description contains < or >, which YouTube rejects.");
if (tags.length > 500) problems.push(`Tags total ${tags.length} characters: YouTube allows 500.`);
if (starts.length < 3) problems.push("Fewer than 3 chapters: YouTube will not show chapters.");
starts.forEach((s, i) => { if (i && s - starts[i - 1] < 10) problems.push(`Chapter "${pub.chapters[i - 1].title}" is under 10 seconds: YouTube will not show chapters.`); });
if (!fs.existsSync(mp4)) problems.push("The video file has not been rendered yet.");
if (!fs.existsSync(thumb)) problems.push(`Thumbnail not found: ${pub.thumbnail}`);
else if (fs.statSync(thumb).size > 2 * 1024 * 1024) problems.push("Thumbnail is over 2 MB: YouTube will refuse it.");
if (!pub.titleConfirmed) problems.push("The title has not been confirmed by the owner: choose one of the options below.");

const box = (label, body) => `${"=".repeat(78)}\n${label}\n${"=".repeat(78)}\n${body}\n`;
const out = [
  `YOUTUBE UPLOAD SHEET: ${name}`,
  `Written ${new Date().toISOString().slice(0, 16).replace("T", " ")}. Copy each box into the matching field in YouTube Studio (Create > Upload videos).`,
  "",
  problems.length ? box("FIX BEFORE UPLOADING", problems.map((p) => "- " + p).join("\n")) : "Checks passed: lengths are within YouTube's limits, chapters are valid, files exist.\n",
  box("1. VIDEO FILE", mp4),
  box(`2. TITLE  (${pub.title.length} of 100 characters${pub.titleConfirmed ? "" : "; NOT YET CONFIRMED"})`, pub.title + (pub.titleAlternatives?.length ? "\n\nOther options:\n" + pub.titleAlternatives.map((t) => "- " + t).join("\n") : "")),
  box(`3. DESCRIPTION  (${description.length} of 5,000 characters; copy everything between the lines)`, description),
  box("4. THUMBNAIL  (Upload file)", thumb),
  box("5. AUDIENCE", pub.madeForKids ? "Yes, it's made for kids" : "No, it's not made for kids"),
  box("6. ALTERED CONTENT  (under Show more)", pub.alteredContent || "Answer the question as it is worded on the day."),
  box(`7. TAGS  (under Show more; ${tags.length} of 500 characters)`, tags),
  box("8. CATEGORY  (under Show more)", pub.category || "Education"),
  box("9. VISIBILITY", "Start as Private or Unlisted, look at the listing, then switch to Public."),
  pub.pinnedComment ? box("10. AFTER PUBLISHING: PINNED COMMENT", pub.pinnedComment) : "",
  pub.notes?.length ? box("NOTES", pub.notes.map((n) => "- " + n).join("\n")) : "",
].join("\n");

fs.mkdirSync(file("renders"), { recursive: true });
const dest = file(path.join("renders", `${name}-youtube-upload.txt`));
fs.writeFileSync(dest, out.replace(/\n/g, "\r\n"));
console.log(`Upload sheet: ${dest}${problems.length ? `\n${problems.length} thing(s) to fix before uploading:\n` + problems.map((p) => "  - " + p).join("\n") : ""}`);
