'use client';

import { useGamePrice } from '@/hooks/useGamePrice';
import { formatGamePrice, getSteamAppId } from '@/lib/ggDeals';
import { getMediaTitle } from '@/lib/media';
import { hasGameApi } from '@/lib/igdb';
import type { Media } from '@/lib/types';

export const GameDetails = ({ media, isOnline }: { media: Media; isOnline: boolean }) => {
  const { price, error, isLoading, retry } = useGamePrice({
    enabled: hasGameApi(), isOnline, steamAppId: getSteamAppId(media), title: getMediaTitle(media),
  });
  const times = [
    { label: 'Main', hours: media.playtime_main },
    { label: 'Main + Sides', hours: media.playtime_extra },
    { label: 'Completionist', hours: media.playtime_completionist },
  ].filter(({ hours }) => !!hours);
  const formattedPrice = price ? formatGamePrice(price) : '';

  return (
    <section aria-label="Game information" className="space-y-3 border-t border-white/10 pt-4">
      {!!media.platforms?.length && <p className="text-sm text-brand-silver">{media.platforms.join(' · ')}</p>}
      {times.length > 0 && <div>
        <h3 className="type-label mb-2 text-brand-silver">HLTB</h3>
        <dl className="flex flex-wrap gap-2">
          {times.map(({ label, hours }) => <div key={label} className="rounded-lg border border-brand-cyan/20 bg-brand-cyan/5 px-4 py-3">
            <dt className="type-label text-brand-silver">{label}</dt>
            <dd className="type-readout text-xl text-white">{hours}H</dd>
          </div>)}
        </dl>
      </div>}
      {isLoading && <p role="status" className="text-sm text-brand-silver">Loading Steam price…</p>}
      {price?.lowestCurrent && formattedPrice && <a href={price.url} target="_blank" rel="noopener noreferrer sponsored" className="type-action inline-flex min-h-11 items-center gap-3 rounded-lg border border-brand-cyan/25 bg-brand-cyan/5 px-4 text-brand-cyan">
        {price.lowestCurrent.source === 'keyshop' ? 'Keyshop' : 'Retail'} {formattedPrice} · GG.deals ↗
      </a>}
      {error && <div role="status" className="text-sm text-brand-silver">Steam price unavailable.
        <button type="button" onClick={retry} className="type-action ml-2 min-h-11 rounded-lg px-3 text-brand-cyan hover:bg-brand-cyan/10">Retry</button>
      </div>}
    </section>
  );
};
