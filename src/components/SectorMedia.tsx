import type { SectorId } from '@/lib/data';

const MEDIA: Record<SectorId, { src: string; position: string }> = {
  edutins: { src: '/media/sectors/edutins.webp', position: '50% 50%' },
  resins: { src: '/media/sectors/resins.webp', position: '50% 45%' },
  systins: { src: '/media/sectors/systins.webp', position: '50% 45%' },
  innovins: { src: '/media/sectors/innovins.webp', position: '50% 40%' },
};

/** Keep the supplied asset for this domain; no repeated decoding or slideshow blur. */
export default function SectorMedia({ sectorId }: { sectorId: SectorId }) {
  const media = MEDIA[sectorId];
  return (
    <figure className="sector-frame sector-frame--static" aria-hidden="true" data-sector-media={sectorId}>
      <div className="sector-frame__inner">
        <img className="sector-frame__el" src={media.src} alt="" style={{ objectPosition: media.position }} decoding="async" loading="eager" fetchPriority="high" draggable={false} />
      </div>
    </figure>
  );
}
