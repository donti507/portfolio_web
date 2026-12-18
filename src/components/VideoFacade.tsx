import { useState } from 'react';
import { Play } from 'lucide-react';

export const videoThumbnail = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
export const cyberVideoId = 'WOAhgxDOSTM';

export default function VideoFacade({ id, title, playLabel }: { id: string; title: string; playLabel: string }) {
  const [playing, setPlaying] = useState(false);
  return <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black">
      {playing ? <iframe className="absolute inset-0 h-full w-full border-0" src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`} title={title} loading="lazy" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen ref={node => { node?.focus(); }} /> :
        <button type="button" aria-label={playLabel} onClick={() => setPlaying(true)} className="absolute inset-0 h-full w-full cursor-pointer focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-[-4px] focus-visible:outline-white">
          <img src={videoThumbnail(id)} alt="" loading="lazy" className="h-full w-full object-cover" />
          <span className="absolute inset-0 grid place-items-center"><span className="rounded-full bg-black/80 p-5 text-white"><Play size={32} fill="currentColor" aria-hidden="true" /></span></span>
        </button>}
    </div>;
}
