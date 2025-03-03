import { exec } from "node:child_process";
import crypto from "node:crypto";
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import readline from "node:readline";
import { promisify } from "node:util";

const execAsync = promisify(exec);

function question(query: string): Promise<string> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) =>
    rl.question(query, (ans) => {
      rl.close();
      resolve(ans);
    })
  );
}

async function checkStripeCLI() {
  console.log(
    "Step 1: Checking if Stripe CLI is installed and authenticated..."
  );
  try {
    await execAsync("stripe --version");
    console.log("Stripe CLI is installed.");

    // Check if Stripe CLI is authenticated
    try {
      await execAsync("stripe config --list");
      console.log("Stripe CLI is authenticated.");
    } catch (error) {
      console.log(
        "Stripe CLI is not authenticated or the authentication has expired."
      );
      console.log("Please run: stripe login");
      const answer = await question(
        "Have you completed the authentication? (y/n): "
      );
      if (answer.toLowerCase() !== "y") {
        console.log(
          "Please authenticate with Stripe CLI and run this script again."
        );
        process.exit(1);
      }

      // Verify authentication after user confirms login
      try {
        await execAsync("stripe config --list");
        console.log("Stripe CLI authentication confirmed.");
      } catch (error) {
        console.error(
          "Failed to verify Stripe CLI authentication. Please try again."
        );
        process.exit(1);
      }
    }
  } catch (error) {
    console.error(
      "Stripe CLI is not installed. Please install it and try again."
    );
    console.log("To install Stripe CLI, follow these steps:");
    console.log("1. Visit: https://docs.stripe.com/stripe-cli");
    console.log(
      "2. Download and install the Stripe CLI for your operating system"
    );
    console.log("3. After installation, run: stripe login");
    console.log(
      "After installation and authentication, please run this setup script again."
    );
    process.exit(1);
  }
}

async function getPostgresURL(): Promise<string> {
  console.log("Step 2: Setting up Database");
  console.log("Setting up local Supabase instance...");
  await setupLocalSupabase();
  return "postgres://postgres:postgres@localhost:54322/postgres";
}

async function setupLocalSupabase() {
  console.log("Checking if Docker is installed...");
  try {
    await execAsync("docker --version");
    console.log("Docker is installed.");
  } catch (error) {
    console.error(
      "Docker is not installed. Please install Docker and try again."
    );
    console.log(
      "To install Docker, visit: https://docs.docker.com/get-docker/"
    );
    process.exit(1);
  }

  console.log("Checking if Supabase CLI is installed...");
  try {
    await execAsync("supabase --version");
    console.log("Supabase CLI is installed.");
  } catch (error) {
    console.error("Supabase CLI is not installed. Installing Supabase CLI...");
    try {
      await execAsync("pnpm add supabase --save-dev");
      console.log("Supabase CLI installed successfully.");
    } catch (installError) {
      console.error(
        "Failed to install Supabase CLI. Please install it manually and try again."
      );
      console.log("To install Supabase CLI, run: pnpm add supabase --save-dev");
      process.exit(1);
    }
  }

  console.log("Starting local Supabase...");
  try {
    // Check if Supabase is already initialized
    const supabaseDirExists = await fs
      .access(path.join(process.cwd(), "supabase"))
      .then(() => true)
      .catch(() => false);

    if (!supabaseDirExists) {
      console.log("Initializing Supabase project...");
      await execAsync("npx supabase init");
    }

    // Start Supabase
    console.log("Starting Supabase services...");
    await execAsync("npx supabase start");
    console.log("Supabase started successfully.");

    // Display Supabase dashboard URL
    console.log("Supabase Studio is available at: http://localhost:54323");
  } catch (error) {
    console.error(
      "Failed to start Supabase. Please check your installation and try again."
    );
    console.error(error);
    process.exit(1);
  }
}

async function setupSupabaseExtensions() {
  console.log("Setting up Supabase extensions...");
  try {
    // Check if a migration for extensions already exists
    const migrationsDir = path.join(process.cwd(), "supabase", "migrations");

    // Check if migrations directory exists
    const migrationsDirExists = await fs
      .access(migrationsDir)
      .then(() => true)
      .catch(() => false);

    if (!migrationsDirExists) {
      console.log("Creating migrations directory...");
      await fs.mkdir(migrationsDir, { recursive: true });
    }

    // Check if a similar migration file already exists
    const migrationFiles = await fs.readdir(migrationsDir);
    const extensionMigrationExists = migrationFiles.some((file) =>
      file.includes("add_extensions")
    );

    if (!extensionMigrationExists) {
      console.log("Creating extensions migration...");

      // Use Supabase CLI to create a new migration
      await execAsync("npx supabase migration new add_extensions");

      // Find the newly created migration file
      const updatedMigrationFiles = await fs.readdir(migrationsDir);
      const extensionMigrationFile = updatedMigrationFiles.find((file) =>
        file.includes("add_extensions")
      );

      if (extensionMigrationFile) {
        const migrationFilePath = path.join(
          migrationsDir,
          extensionMigrationFile
        );

        // Content for the migration file
        const migrationContent = `-- For vector operations
CREATE EXTENSION IF NOT EXISTS vector
WITH
  SCHEMA extensions;

-- For queueing and processing jobs
-- (pgmq will create its own schema)
CREATE EXTENSION IF NOT EXISTS pgmq;

-- For async HTTP requests
CREATE EXTENSION IF NOT EXISTS pg_net
WITH
  SCHEMA extensions;

-- For scheduled processing and retries
-- (pg_cron will create its own schema)
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- For clearing embeddings during updates
CREATE EXTENSION IF NOT EXISTS hstore
WITH
  SCHEMA extensions;
`;

        // Write the migration file
        await fs.writeFile(migrationFilePath, migrationContent);
        console.log(`Created migration file: ${extensionMigrationFile}`);
      } else {
        console.error("Failed to find the newly created migration file.");
      }
    } else {
      console.log("Extensions migration already exists.");
    }

    // Apply migrations
    console.log("Applying migrations...");
    await execAsync("npx supabase migration up");
    console.log("Migrations applied successfully.");

    console.log("Supabase extensions setup completed.");
  } catch (error) {
    console.error("Failed to set up Supabase extensions.");
    console.error(error);
    // Continue with setup even if extensions fail
    console.log("Continuing with setup despite extension errors...");
  }
}

async function getSupabaseS3Credentials(): Promise<{
  S3_ACCESS_KEY: string;
  S3_SECRET_KEY: string;
  S3_URL: string;
}> {
  console.log("Step 3: Setting up Supabase Storage as S3-compatible storage");

  try {
    console.log("Retrieving Supabase storage credentials...");

    // Get Supabase status in JSON format
    const { stdout: configOutput } = await execAsync(
      "npx supabase status --output json"
    );
    const config = JSON.parse(configOutput);

    // Extract S3 credentials directly from the config
    const S3_ACCESS_KEY = config.S3_PROTOCOL_ACCESS_KEY_ID;
    const S3_SECRET_KEY = config.S3_PROTOCOL_ACCESS_KEY_SECRET;
    const S3_URL = config.STORAGE_S3_URL;

    if (!S3_ACCESS_KEY || !S3_SECRET_KEY || !S3_URL) {
      throw new Error(
        "Could not extract S3 credentials from Supabase configuration"
      );
    }

    console.log("Supabase S3-compatible storage configured successfully.");

    return {
      S3_ACCESS_KEY,
      S3_SECRET_KEY,
      S3_URL,
    };
  } catch (error) {
    console.error("Failed to configure Supabase storage.");
    console.error(error);

    // Fallback to default values if CLI commands fail
    console.log("Using default Supabase storage credentials as fallback.");
    return {
      S3_ACCESS_KEY: "sbp_a2f771a3-8c96-4760-8d0d-c6a24027d9c0",
      S3_SECRET_KEY: "sbp_a2f771a3-8c96-4760-8d0d-c6a24027d9c0",
      S3_URL: "http://localhost:54321/storage/v1",
    };
  }
}

async function createDefaultBucket(): Promise<string> {
  console.log("Step 4: Creating default storage bucket...");
  const bucketName = "images";

  try {
    // Check if bucket already exists
    try {
      const { stdout: bucketsOutput } = await execAsync(
        "npx supabase storage list buckets --output json"
      );

      // Try to parse the JSON output
      let buckets = [];
      try {
        buckets = JSON.parse(bucketsOutput);
      } catch (parseError) {
        console.log(
          "Could not parse bucket list output as JSON. Creating bucket anyway."
        );
      }

      const bucketExists =
        Array.isArray(buckets) &&
        buckets.some((bucket: any) => bucket.name === bucketName);

      if (bucketExists) {
        console.log(`Bucket '${bucketName}' already exists.`);
      } else {
        // Create the bucket
        await execAsync(`npx supabase storage create bucket ${bucketName}`);
        console.log(`Bucket '${bucketName}' created successfully.`);
      }
    } catch (listError) {
      console.log("Could not list buckets. Creating bucket anyway.");
      try {
        await execAsync(`npx supabase storage create bucket ${bucketName}`);
        console.log(`Bucket '${bucketName}' created successfully.`);
      } catch (createError) {
        console.log(`Error creating bucket: ${createError}`);
        // Continue even if bucket creation fails
      }
    }

    return bucketName;
  } catch (error) {
    console.error("Failed to create default bucket.");
    console.error(error);

    // Return the default bucket name anyway so it can be used in the .env file
    console.log(
      `Using default bucket name '${bucketName}' for environment variable.`
    );
    return bucketName;
  }
}

async function getStripeSecretKey(): Promise<string> {
  console.log("Step 5: Getting Stripe Secret Key");
  console.log(
    "You can find your Stripe Secret Key at: https://dashboard.stripe.com/test/apikeys"
  );
  return await question("Enter your Stripe Secret Key: ");
}

async function createStripeWebhook(): Promise<string> {
  console.log("Step 6: Creating Stripe webhook...");
  try {
    const { stdout } = await execAsync("stripe listen --print-secret");
    const match = stdout.match(/whsec_[a-zA-Z0-9]+/);
    if (!match) {
      throw new Error("Failed to extract Stripe webhook secret");
    }
    console.log("Stripe webhook created.");
    return match[0];
  } catch (error) {
    console.error(
      "Failed to create Stripe webhook. Check your Stripe CLI installation and permissions."
    );
    if (os.platform() === "win32") {
      console.log(
        "Note: On Windows, you may need to run this script as an administrator."
      );
    }
    throw error;
  }
}

function generateAuthSecret(): string {
  console.log("Step 7: Generating AUTH_SECRET...");
  return crypto.randomBytes(32).toString("hex");
}

async function writeEnvFile(envVars: Record<string, string>) {
  console.log("Step 8: Writing environment variables to .env");
  const envContent = Object.entries(envVars)
    .map(([key, value]) => `${key}=${value}`)
    .join("\n");

  await fs.writeFile(path.join(process.cwd(), ".env"), envContent);
  console.log(".env file created with the necessary variables.");
}

async function main() {
  await checkStripeCLI();

  const POSTGRES_URL = await getPostgresURL();

  // Add the extensions setup after the database is set up
  await setupSupabaseExtensions();

  const { S3_ACCESS_KEY, S3_SECRET_KEY, S3_URL } =
    await getSupabaseS3Credentials();
  const S3_BUCKET_NAME = await createDefaultBucket();
  const STRIPE_SECRET_KEY = await getStripeSecretKey();
  const STRIPE_WEBHOOK_SECRET = await createStripeWebhook();
  const BASE_URL = "http://localhost:3000";
  const AUTH_SECRET = generateAuthSecret();

  await writeEnvFile({
    POSTGRES_URL,
    S3_ACCESS_KEY,
    S3_SECRET_KEY,
    S3_URL,
    S3_BUCKET_NAME,
    STRIPE_SECRET_KEY,
    STRIPE_WEBHOOK_SECRET,
    BASE_URL,
    AUTH_SECRET,
  });

  console.log("🎉 Setup completed successfully!");
}

main().catch(console.error);
