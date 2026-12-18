import { useState } from 'react';
import { Play } from 'lucide-react';

export const videoThumbnail = (id: string) => `https://i.ytimg.com/vi_webp/${id}/maxresdefault.webp`;
export const cyberVideoId = 'WOAhgxDOSTM';

export function VideoThumbnail({ id, poster, eager = false, alt = '' }: { id: string; poster?: string; eager?: boolean; alt?: string }) {
  return <ThumbnailImage key={id + ':' + (poster ?? '')} id={id} poster={poster} eager={eager} alt={alt} />;
}

function ThumbnailImage({ id, poster, eager, alt }: { id: string; poster?: string; eager: boolean; alt: string }) {
  const sources = [...(poster ? [poster] : []), videoThumbnail(id),
    `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`,
    `https://i.ytimg.com/vi/${id}/sddefault.jpg`,
    `https://i.ytimg.com/vi/${id}/hqdefault.jpg`];
  const [index, setIndex] = useState(0);
  const [nativeWidth, setNativeWidth] = useState<number>();
  const advance = () => { setNativeWidth(undefined); setIndex(i => Math.min(i + 1, sources.length)); };
  return <span className="relative block aspect-video w-full overflow-hidden bg-black">
    {index < sources.length && <img key={sources[index]} src={sources[index]} alt={alt} width={1280} height={720}
      loading={eager ? 'eager' : 'lazy'} decoding="async"
      onError={advance} onLoad={event => {
        const width = event.currentTarget.naturalWidth;
        if (width <= 120) advance(); else setNativeWidth(width);
      }}
      className="absolute left-1/2 top-1/2 block aspect-video h-auto w-full -translate-x-1/2 -translate-y-1/2 object-cover"
      style={{ maxWidth: nativeWidth ?? '100%', visibility: nativeWidth ? 'visible' : 'hidden' }} />}
  </span>;
}

export default function VideoFacade({ id, title, playLabel, poster }: { id: string; title: string; playLabel: string; poster?: string }) {
  const [playing, setPlaying] = useState(false);
  return <div className="relative mx-auto aspect-video w-full max-w-[880px] overflow-hidden rounded-xl bg-black">
    {playing ? <iframe className="absolute inset-0 h-full w-full border-0" src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`} title={title} loading="lazy" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen ref={node => { node?.focus(); }} /> :
      <button type="button" aria-label={playLabel} onClick={() => setPlaying(true)} className="absolute inset-0 h-full w-full cursor-pointer focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-[-4px] focus-visible:outline-white">
        <VideoThumbnail id={id} poster={poster} eager />
        <span className="absolute inset-0 grid place-items-center"><span className="rounded-full bg-black/80 p-5 text-white"><Play size={32} fill="currentColor" aria-hidden="true" /></span></span>
      </button>}
  </div>;
}
