import { Check, Mail } from "lucide-react";
import { getStripePrices, getStripeProducts } from "@/lib/payments/stripe";
import { SubmitButton } from "./submit-button";
import { checkoutAction } from "./actions";
import { getTeamById } from "@/lib/db/queries/teams";
import { Button } from "@/components/ui/button";
// Prices are fresh for one hour max
export const revalidate = 3600;

export default async function PricingPage({
  params,
}: {
  params: Promise<{ teamId: string }>;
}) {
  const { teamId } = await params;
  const team = await getTeamById(Number(teamId));
  const [prices, products] = await Promise.all([
    getStripePrices(),
    getStripeProducts(),
  ]);

  const freePlan = products.find((product) => product.name === "Free");
  const plusPlan = products.find((product) => product.name === "Plus");

  const plusPrice = prices.find((price) => price.productId === plusPlan?.id);

  return (
    <main className="p-4 flex-1">
      <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
        <PricingCard
          name="Free"
          price={0}
          interval="month"
          features={[
            "100GB Storage",
            "10k Image Uploads per Month",
            "Basic Support",
          ]}
          teamId={teamId}
          isCurrentPlan={team.planName === "Free"}
        />
        <PricingCard
          name="Plus"
          price={2000}
          interval="month"
          features={[
            "Everything in Free plan",
            "2TB Storage",
            "200k Image Uploads per Month",
            "Early Access to New Features",
            "Priority Support",
          ]}
          priceId={plusPrice?.id}
          teamId={teamId}
          trialDays={7}
          isCurrentPlan={team.planName === "Plus"}
        />
        <PricingCard
          name="Enterprise"
          price={null}
          interval="month"
          features={[
            "Everything in Plus plan",
            "Unlimited Storage",
            "Unlimited Image Uploads",
            "24/7 Premium Support",
            "Custom Features",
            "Dedicated Account Manager",
          ]}
          contactEmail="mshrrks@gmail.com"
          teamId={teamId}
          isCurrentPlan={team.planName === "Enterprise"}
        />
      </div>
    </main>
  );
}

function PricingCard({
  name,
  price,
  interval,
  features,
  priceId,
  teamId,
  contactEmail,
  trialDays,
  isCurrentPlan,
}: {
  name: string;
  price: number | null;
  interval: string;
  features: string[];
  priceId?: string;
  teamId: string;
  contactEmail?: string;
  trialDays?: number;
  isCurrentPlan?: boolean;
}) {
  return (
    <div className="pt-6">
      <h2 className="text-2xl font-medium text-gray-900 mb-2">{name}</h2>
      {trialDays && (
        <p className="text-sm text-gray-600 mb-4">
          with {trialDays} day free trial
        </p>
      )}
      <p className="text-4xl font-medium text-gray-900 mb-6">
        {price === null ? (
          "Contact Sales"
        ) : (
          <>
            ${price / 100}{" "}
            <span className="text-xl font-normal text-gray-600">
              per user / {interval}
            </span>
          </>
        )}
      </p>
      <ul className="space-y-4 mb-8">
        {features.map((feature, index) => (
          <li key={index} className="flex items-start">
            <Check className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" />
            <span className="text-gray-700">{feature}</span>
          </li>
        ))}
      </ul>
      {isCurrentPlan ? (
        <Button className="w-full" variant="secondary">
          You are currently on this plan.
        </Button>
      ) : (
        contactEmail ? (
          <a href={`mailto:${contactEmail}`}>
            <Button className="w-full">
              Contact Sales Team
              <Mail className="h-4 w-4 ml-2" />
            </Button>
          </a>
        ) : (
          <form action={checkoutAction}>
            <input type="hidden" name="priceId" value={priceId} />
            <input type="hidden" name="teamId" value={teamId} />
            <SubmitButton />
          </form>
        )
      )}
    </div>
  );
}
