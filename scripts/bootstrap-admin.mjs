#!/usr/bin/env node
/**
 * Bootstrap script to create the initial PLPC Admin account in Supabase Cloud.
 * Usage:
 *   node scripts/bootstrap-admin.mjs --email admin@plpc.edu.in --name "PLPC Director"
 * Prompts securely for password without storing any hardcoded secrets in code.
 */
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { createClient } from '@supabase/supabase-js';

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf8');
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

function ask(question) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

async function main() {
  loadEnvLocal();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey || url.includes('your-project-ref')) {
    console.error('Error: Configure NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local first.');
    process.exit(1);
  }

  const email = process.argv.includes('--email')
    ? process.argv[process.argv.indexOf('--email') + 1]
    : await ask('Admin Email: ');
  const fullName = process.argv.includes('--name')
    ? process.argv[process.argv.indexOf('--name') + 1]
    : await ask('Admin Full Name: ');
  const password = await ask('Admin Password (min 10 chars): ');

  if (!email || !fullName || password.length < 10) {
    console.error('Error: Valid email, name, and password (min 10 chars) are required.');
    process.exit(1);
  }

  const supabase = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: userRes, error: authErr } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { role: 'admin', full_name: fullName },
  });

  if (authErr || !userRes.user) {
    console.error('Failed to create Supabase Auth user:', authErr?.message);
    process.exit(1);
  }

  const { error: profileErr } = await supabase.from('profiles').upsert({
    id: userRes.user.id,
    role: 'admin',
    full_name: fullName,
    email,
    is_active: true,
    must_change_password: false,
  });

  if (profileErr) {
    console.error('Auth user created, but profiles insert failed:', profileErr.message);
    process.exit(1);
  }

  console.log('\nPLPC Admin account created successfully!');
  console.log(`Email: ${email}`);
  console.log('Login at: http://localhost:3000/login/admin\n');
}

main();
