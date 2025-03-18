import { stripe } from '../payments/stripe';
import { db } from './drizzle';
import { users, teams, teamMembers } from './schema';
import { hashPassword } from '@/lib/auth/session';

async function createStripeProducts() {
  console.log('Creating Stripe products and prices...');

  const freePlan = await stripe.products.create({
    name: 'Free',
    description: 'Free plan with 100GB storage and 10k image uploads per month',
  });

  // Free plan has no price as it's free

  const plusPlan = await stripe.products.create({
    name: 'Plus',
    description: 'Plus plan with 2TB storage and 200k image uploads per month',
  });

  await stripe.prices.create({
    product: plusPlan.id,
    unit_amount: 2000, // $20 in cents
    currency: 'usd',
    recurring: {
      interval: 'month',
      trial_period_days: 7,
    },
  });

  const enterprisePlan = await stripe.products.create({
    name: 'Enterprise',
    description: 'Enterprise plan with unlimited storage and custom features',
  });

  // Enterprise plan has no fixed price, requires contacting sales

  console.log('Stripe products and prices created successfully.');
}

async function seed() {
  const email = 'test@test.com';
  const password = 'admin123';
  const passwordHash = await hashPassword(password);

  const [user] = await db
    .insert(users)
    .values([
      {
        email: email,
        passwordHash: passwordHash,
        role: "owner",
      },
    ])
    .returning();

  console.log('Initial user created.');

  const [team] = await db
    .insert(teams)
    .values({
      name: 'Test Team',
    })
    .returning();

  await db.insert(teamMembers).values({
    teamId: team.id,
    userId: user.id,
    role: 'owner',
  });

  await createStripeProducts();
}

seed()
  .catch((error) => {
    console.error('Seed process failed:', error);
    process.exit(1);
  })
  .finally(() => {
    console.log('Seed process finished. Exiting...');
    process.exit(0);
  });
