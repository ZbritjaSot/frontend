"use client";

import type { BundleCatalog } from "@/features/offers/bizApi";
import { OffersBackHeading } from "@/features/offers/EditOfferScreen";
import { OfferForm } from "@/features/offers/OfferForm";
import { useMe } from "@/hooks/useAuth";

export function BizNewOfferScreen({
  catalog = "flyers",
}: {
  catalog?: BundleCatalog;
}) {
  const { data: user } = useMe();

  if (!user) {
    return null;
  }

  return (
    <>
      <OffersBackHeading
        catalog={catalog}
        title={catalog === "flyers" ? "Fletushkë e re" : "Oferta të reja"}
      />
      <OfferForm mode="create" catalog={catalog} />
    </>
  );
}
