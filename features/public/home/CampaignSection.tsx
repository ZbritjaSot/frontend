import { CAMPAIGN_HOME_GRID_COLUMNS } from "@/features/public/campaignGrid";
import { CampaignGrid } from "@/features/public/CampaignPoster";
import { Frame, SeeAll, SectionHeading } from "@/features/public/Frame";
import type { PublicFolder } from "@/types";

export function CampaignSection({
  folders,
  title = "Fletushkat",
}: {
  folders: PublicFolder[];
  title?: string;
}) {
  if (folders.length === 0) {
    return null;
  }

  return (
    <Frame className="pt-10 pb-12 sm:pt-12 sm:pb-16">
      <SectionHeading title={title} action={<SeeAll href="/fletushka">Shiko të gjitha</SeeAll>} />
      <CampaignGrid folders={folders} columns={CAMPAIGN_HOME_GRID_COLUMNS} phoneLimit={14} eagerCount={2} />
    </Frame>
  );
}
