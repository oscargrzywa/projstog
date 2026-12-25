import type { ServiceGroup } from "@/components/Picker";
import type { ServiceCategory } from "@/lib/cms/types";

/** Usługi z `content/services.ts` w obszarach, do wyboru w zapytaniu. */
export function serviceGroups(categories: ServiceCategory[]): ServiceGroup[] {
  return categories.map((category) => ({
    service: category.slug,
    title: category.title,
    short: category.short,
    items: category.services.map((service) => ({ id: service.slug, label: service.title })),
  }));
}
