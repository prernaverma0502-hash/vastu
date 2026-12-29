"use client";

import { Download } from "lucide-react";
import { toast } from "sonner";
import type { DigitalProduct } from "@/lib/data/services";
import { pageHero } from "@/lib/images";
import { useCartStore } from "@/lib/stores/cart-store";
import { Button } from "@/components/ui/button";

export function DigitalAddButton({ item }: { item: DigitalProduct }) {
  const addItem = useCartStore((s) => s.addItem);

  const handleAdd = () => {
    addItem({
      id: item.id,
      type: "DIGITAL",
      slug: item.slug,
      name: item.name,
      pricePaise: item.pricePaise,
      image: pageHero("digital").src,
    });
    toast.success("Added to bag", {
      description: `${item.name} (Instant Download)`,
    });
  };

  return (
    <Button variant="primary" onClick={handleAdd}>
      <Download className="h-4 w-4" />
      Add Digital Item
    </Button>
  );
}
