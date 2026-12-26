// ---------------------------------------------------------------------------
// Marquage des sorties de test : ajoute "PROVISOIRE" sur les fichiers d'un
// dossier, sans modifier les valeurs mesurees.
//
// Usage : node scripts/mesures/marquer-provisoire.mjs <dossier>
// ---------------------------------------------------------------------------
import fs from "node:fs";
import path from "node:path";

const DIR = process.argv[2];
const MESSAGE =
  "PROVISOIRE — sortie de test O4/O5, hors docs/mesures/v1/, ne pas utiliser comme résultat V1 officiel.";

if (!DIR) {
  console.error("ERREUR : usage : node scripts/mesures/marquer-provisoire.mjs <dossier>");
  process.exit(2);
}
if (!fs.existsSync(DIR)) {
  console.error(`ERREUR : dossier introuvable : ${DIR}`);
  process.exit(2);
}

function walk(dir) {
  const entries = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) entries.push(...walk(full));
    else if (entry.isFile()) entries.push(full);
  }
  return entries;
}

let modified = 0;
for (const file of walk(DIR)) {
  const ext = path.extname(file).toLowerCase();
  const current = fs.readFileSync(file, "utf8");

  if (ext === ".json") {
    try {
      const parsed = JSON.parse(current);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        parsed.statut_provisoire = MESSAGE;
        fs.writeFileSync(file, `${JSON.stringify(parsed, null, 2)}\n`, "utf8");
        modified += 1;
      }
    } catch {
      // JSON invalide : on ne touche pas au contenu.
    }
    continue;
  }

  if (ext === ".md" || ext === ".txt") {
    if (current.includes("PROVISOIRE")) continue;
    const banner =
      ext === ".md" ? `> **PROVISOIRE** — ${MESSAGE.slice("PROVISOIRE — ".length)}\n\n` : `${MESSAGE}\n\n`;
    fs.writeFileSync(file, `${banner}${current}`, "utf8");
    modified += 1;
  }
}

console.log(`Marquage PROVISOIRE applique : ${modified} fichier(s) dans ${DIR}`);
