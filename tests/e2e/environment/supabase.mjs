import { execSync } from "node:child_process";

const projectId = "memos-jpg-e2e";

const supabase = (command) =>
  execSync(`npx --yes supabase@3.7.0 ${command}`, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "inherit"],
  });

export function requireDocker() {
  try {
    execSync("docker info", { stdio: "ignore" });
  } catch {
    throw new Error(
      "Docker is not running. Open Docker Desktop and try again.",
    );
  }
}

export function stopSupabase() {
  supabase(`stop --no-backup --project-id ${projectId}`);
}

export function startSupabase() {
  stopSupabase();
  supabase("start");

  const status = JSON.parse(supabase("status -o json"));

  return {
    url: status.API_URL,
    publishableKey: status.PUBLISHABLE_KEY,
    secretKey: status.SECRET_KEY,
  };
}
