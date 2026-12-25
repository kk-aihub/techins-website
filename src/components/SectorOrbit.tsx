import TechinsMark from '@/components/TechinsMark';

/** A stable, responsive focus-area map; no continuous orbital animation. */
export default function SectorOrbit({ sectorId, code, title, terms }: { sectorId: string; code: string; title: string; terms: string[] }) {
  return (
    <div className="sector-focus-map" role="group" aria-label={`${code}: ${title} focus areas`}>
      <div className="sector-focus-map__core">
        <TechinsMark alt="TECHINS" />
        <img className="sector-focus-map__emblem" src={`/images/sectors/orbit-${sectorId}-mark.webp`} alt="" width="48" height="48" decoding="async" />
        <strong>{code}</strong>
      </div>
      <ul className="sector-focus-map__terms">
        {terms.map((term) => <li key={term}>{term}</li>)}
      </ul>
      <a className="sector-focus-map__link" href="#domains">Explore domains <span aria-hidden="true">↓</span></a>
    </div>
  );
}
