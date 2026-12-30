import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";

const PATTERNS = [
  { name: "Postgres URI with real credentials", regex: /postgres(?:ql)?:\/\/(?!USER:PASSWORD@HOST)[^:\s'"]+:[^@\s'"]+@[^\s'"]+/i },
  { name: "GitHub token", regex: /ghp_[A-Za-z0-9]{30,}/ },
  { name: "Vercel token", regex: /vercel_[A-Za-z0-9_-]{24,}/ },
  { name: "Private key block", regex: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
  { name: "AWS access key", regex: /AKIA[0-9A-Z]{16}/ },
  { name: "OpenAI / API sk- key", regex: /\bsk-[A-Za-z0-9_-]{24,}\b/ },
];

const files = execSync("git ls-files", { encoding: "utf8" })
  .split(/\r?\n/)
  .filter((f) => f && f !== "scripts/secret-scan.mjs" && !f.endsWith("package-lock.json"));

let findings = 0;
for (const file of files) {
  let content = "";
  try {
    content = readFileSync(file, "utf8");
  } catch {
    continue;
  }
  for (const rule of PATTERNS) {
    if (rule.regex.test(content)) {
      console.error(`SECRET SCAN HIT: ${rule.name} in ${file}`);
      findings++;
    }
  }
}

if (findings > 0) {
  console.error(`Secret scan failed with ${findings} finding(s).`);
  process.exit(1);
}
console.log(`Secret scan passed (${files.length} tracked files checked, 0 leaks).`);
