import type { Block } from "@/components/Blocks";
import type { ServiceCategory } from "@/lib/cms/types";

/** Usługi z `content/services.ts` jako klocki. Do klienta idą tylko nazwy. */
export function serviceBlocks(categories: ServiceCategory[]): Block[] {
  return categories.flatMap((category) =>
    category.services.map((service) => ({ id: service.slug, label: service.title, service: category.slug }))
  );
}
