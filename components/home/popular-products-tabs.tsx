"use client";

import Link from "next/link";
import type { ProductSummary } from "@/lib/types/catalog";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProductCard } from "@/components/product/product-card";
import { Button } from "@/components/ui/button";

interface PopularProductsTabsProps {
  products: ProductSummary[];
}

const TAB_GROUPS: Array<{ value: ProductSummary["tabGroup"]; label: string }> = [
  { value: "vastu", label: "Vastu" },
  { value: "crystals", label: "Crystals" },
  { value: "spiritual", label: "Spiritual" },
  { value: "new", label: "New" },
];

export function PopularProductsTabs({ products }: PopularProductsTabsProps) {
  return (
    <section className="border-t border-brand-border bg-brand-ivory/25 py-14 sm:py-16">
      <Container>
        <Tabs defaultValue="vastu" className="w-full">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading eyebrow="Customer Favourites" title="Popular Products" />
            <TabsList className="w-full justify-start overflow-x-auto sm:w-auto">
              {TAB_GROUPS.map((tab) => (
                <TabsTrigger key={tab.value} value={tab.value}>
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          {TAB_GROUPS.map((tab) => {
            const groupItems = products.filter((p) => p.tabGroup === tab.value).slice(0, 4);
            return (
              <TabsContent key={tab.value} value={tab.value} className="mt-8">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {groupItems.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              </TabsContent>
            );
          })}
        </Tabs>

        <div className="mt-8 text-center">
          <Button asChild variant="secondary">
            <Link href="/shop">Browse Full Catalogue →</Link>
          </Button>
        </div>
      </Container>
    </section>
  );
}
