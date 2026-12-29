import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { SectionHeading } from "@/components/common/section-heading";
import { EmptyState } from "@/components/common/empty-state";
import { Button } from "@/components/ui/button";

export function AccountSubscriptionsClient() {
  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Recurring Plans"
        title="My Subscriptions"
        subtitle="Manage your Positive Living monthly deliveries."
      />
      <EmptyState
        icon={<RefreshCw className="h-5 w-5" />}
        title="No active subscriptions"
        description="Explore our 6 Positive Living plans from Mini to Luxury for curated monthly rituals."
        action={
          <Button asChild variant="primary">
            <Link href="/subscriptions">Explore Plans</Link>
          </Button>
        }
      />
    </div>
  );
}
