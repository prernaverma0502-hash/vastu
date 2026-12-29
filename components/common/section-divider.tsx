import { Sparkles } from "lucide-react";
import { Container } from "@/components/common/container";

export function SectionDivider() {
  return (
    <Container>
      <div className="flex items-center justify-center gap-3 py-1" aria-hidden="true">
        <span className="h-px flex-1 bg-brand-gold/35" />
        <Sparkles className="h-3.5 w-3.5 text-brand-gold" />
        <span className="h-px flex-1 bg-brand-gold/35" />
      </div>
    </Container>
  );
}
