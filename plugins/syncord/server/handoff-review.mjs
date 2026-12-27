import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { constants } from "node:fs";
import { lstat, open, readlink, realpath } from "node:fs/promises";
import { join, isAbsolute } from "node:path";

function canonical(value) {
  if (Array.isArray(value)) return "[" + value.map(canonical).join(",") + "]";
  if (value && typeof value === "object") {
    return "{" + Object.keys(value).sort().map(k => JSON.stringify(k) + ":" + canonical(value[k])).join(",") + "}";
  }
  return JSON.stringify(value);
}

const git = (cwd, ...args) => execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trimEnd();
function blobHash(format, size) {
  return createHash(format).update("blob " + size + "\0");
}

async function compare(root, entry, format) {
  const parts = entry.path.split("/");
  if (isAbsolute(entry.path) || parts.some(p => !p || p === "." || p === ".." || p.toLowerCase() === ".git"))
    return "invalid repository path";
  let path = root;
  try {
    for (const part of parts.slice(0, -1)) {
      path = join(path, part);
      if (!(await lstat(path)).isDirectory()) return "parent is not a directory";
    }
    path = join(path, parts.at(-1));
    const stat = await lstat(path);
    if (entry.deleted) return "expected deletion";
    let oid;
    if (entry.mode === "120000" && stat.isSymbolicLink()) {
      const bytes = await readlink(path, { encoding: "buffer" });
      oid = blobHash(format, bytes.length).update(bytes).digest("hex");
    } else if (entry.mode === "160000" && stat.isDirectory()) {
      if (await realpath(git(path, "rev-parse", "--show-toplevel")) !== path) return "missing submodule";
      oid = git(path, "rev-parse", "HEAD");
      if (git(path, "status", "--porcelain", "--untracked-files=no")) return "modified submodule";
    } else if (stat.isFile() && entry.mode === ((stat.mode & 0o100) ? "100755" : "100644")) {
      const file = await open(path, constants.O_RDONLY | constants.O_NOFOLLOW);
      try {
        const actual = await file.stat();
        if (!actual.isFile() || actual.ino !== stat.ino || actual.dev !== stat.dev) return "file changed during review";
        const hash = blobHash(format, actual.size);
        for await (const chunk of file.createReadStream({ autoClose: false })) hash.update(chunk);
        oid = hash.digest("hex");
      } finally { await file.close(); }
    } else return "file type or executable mode differs";
    return oid === entry.oid ? null : "content differs";
  } catch (error) {
    if (error.code === "ENOENT") return entry.deleted ? null : "missing";
    return "could not verify checkout entry";
  }
}

export async function reviewCheckout(manifest, cwd, assignment) {
  const { digest, ...body } = manifest;
  if (body.version !== 1 || body.assignment !== assignment || !["sha1", "sha256"].includes(body.objectFormat) ||
      !body.entries?.length || !body.checks?.length || body.checks.some(c => c.result !== "passed") ||
      createHash("sha256").update(canonical(body)).digest("hex") !== digest)
    throw Error("Invalid or incomplete verified handoff.");
  const root = await realpath(git(cwd, "rev-parse", "--show-toplevel"));
  const mismatches = [];
  if (git(root, "rev-parse", "HEAD") !== body.commit) mismatches.push({ reason: "checkout revision differs" });
  for (const entry of body.entries) {
    const reason = await compare(root, entry, body.objectFormat);
    if (reason) mismatches.push({ path: entry.path, reason });
  }
  return { ok: !mismatches.length, assignment, commit: body.commit, digest, files: body.entries.length, checks: body.checks, mismatches };
}
