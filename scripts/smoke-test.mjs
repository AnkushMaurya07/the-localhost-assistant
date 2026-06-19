#!/usr/bin/env node

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";

const checks = [];

async function check(name, fn) {
  try {
    await fn();
    checks.push({ name, ok: true });
    console.log(`✓ ${name}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    checks.push({ name, ok: false, message });
    console.error(`✗ ${name}: ${message}`);
  }
}

async function main() {
  console.log(`Smoke testing ${BASE_URL}\n`);

  await check("Health endpoint responds", async () => {
    const res = await fetch(`${BASE_URL}/api/health`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (typeof data.ollama !== "boolean") throw new Error("Invalid health payload");
  });

  await check("Models endpoint responds", async () => {
    const res = await fetch(`${BASE_URL}/api/models`);
    const data = await res.json();
    if (!Array.isArray(data.models)) throw new Error("Invalid models payload");
  });

  await check("Documents endpoint responds", async () => {
    const res = await fetch(`${BASE_URL}/api/documents`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data.documents)) throw new Error("Invalid documents payload");
  });

  await check("Chat page loads", async () => {
    const res = await fetch(`${BASE_URL}/chat`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
  });

  await check("Setup page loads", async () => {
    const res = await fetch(`${BASE_URL}/setup`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
  });

  const failed = checks.filter((c) => !c.ok);
  console.log(`\n${checks.length - failed.length}/${checks.length} passed`);

  if (failed.length > 0) {
    process.exit(1);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
