import React, { useState } from 'react';
import { Sprout } from 'lucide-react';

interface AgriPhotoProps {
  src: string;
  alt: string;
  aspectClassName?: string;
  className?: string;
  imgClassName?: string;
  badge?: string;
  caption?: string;
  priority?: boolean;
}

export const AgriPhoto: React.FC<AgriPhotoProps> = ({
  src,
  alt,
  aspectClassName = 'aspect-[4/3]',
  className = '',
  imgClassName = 'object-cover',
  badge,
  caption,
  priority = false,
}) => {
  const [failed, setFailed] = useState(false);

  return (
    <figure
      className={`relative overflow-hidden rounded-xl bg-emerald-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 ${aspectClassName} ${className}`}
    >
      {!failed && src ? (
        <img
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={`w-full h-full ${imgClassName} transition-transform duration-300`}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-gradient-to-br from-emerald-50 to-amber-50 dark:from-emerald-950/60 dark:to-slate-900 text-center">
          <Sprout className="w-8 h-8 text-[#15803D] dark:text-emerald-400 mb-1.5" />
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 line-clamp-2">{alt}</span>
        </div>
      )}

      {badge && (
        <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-slate-900/80 text-white backdrop-blur-xs shadow-xs">
          {badge}
        </span>
      )}

      {caption && (
        <figcaption className="absolute inset-x-0 bottom-0 px-3 py-2 bg-gradient-to-t from-slate-950/85 via-slate-950/50 to-transparent text-[11px] font-medium text-white">
          {caption}
        </figcaption>
      )}
    </figure>
  );
};
