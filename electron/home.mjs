import fs from "node:fs";
import path from "node:path";

/** The folder of the user's files: Documents\IDARA. The app was called ORDO before 1.45: who already has Documents\ORDO keeps it, with everything in it. */
export function homeIn(documents) {
  const before = path.join(documents, "ORDO");
  return fs.existsSync(before) ? before : path.join(documents, "IDARA");
}
