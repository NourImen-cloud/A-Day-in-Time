"use client";

import { useRef, useState } from "react";
import { Disc3, ExternalLink, Pause, Play } from "lucide-react";
import type { MusicInfo } from "@/types/capsule";

interface MusicSectionProps {
  music: MusicInfo;
  birthYear: number;
}

export function MusicSection({ music, birthYear }: MusicSectionProps) {
  const [playingTitle, setPlayingTitle] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const togglePreview = (title: string, previewUrl: string | null) => {
    if (!previewUrl) return;
    if (playingTitle === title) {
      audioRef.current?.pause();
      setPlayingTitle(null);
      return;
    }
    if (audioRef.current) {
      audioRef.current.pause();
    }
    const audio = new Audio(previewUrl);
    audio.onended = () => setPlayingTitle(null);
    void audio.play();
    audioRef.current = audio;
    setPlayingTitle(title);
  };

  return (
    <section id="soundtrack" className="almanac-frame p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--rule)] pb-2.5">
        <div className="flex items-center gap-2 font-engraved text-base sm:text-lg font-semibold tracking-[0.12em] text-[var(--ink)]">
          <span className="text-[var(--brass)]">✦</span>
          <span>E. The Soundtrack of {birthYear}</span>
        </div>
        <span className="font-mono-meta text-[11px] text-[var(--ink-muted)]">
          {music.chart_name} · {music.chart_country} ({music.chart_period_label})
        </span>
      </div>

      {!music.available || music.tracks.length === 0 ? (
        <div className="p-4 bg-[var(--parchment)] border border-dashed border-[var(--rule)] text-sm text-[var(--ink-muted)]">
          {music.unavailable_reason ||
            "Verified chart rankings could not be retrieved for this year."}
        </div>
      ) : (
        /* 6-Column Specimen Strip (Reference Image 1: Piezas Destacadas) */
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {music.tracks.map((track) => {
            const isPlaying = playingTitle === track.title;
            return (
              <article
                key={`${track.chart_position}-${track.title}`}
                className="flex flex-col justify-between gap-2.5"
              >
                <div className="space-y-2">
                  <div className="relative aspect-square w-full overflow-hidden border border-[var(--ink)] bg-[var(--obsidian)] flex items-center justify-center">
                    {track.artwork_url ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={track.artwork_url}
                        alt={`${track.title} album cover`}
                        loading="lazy"
                        className="w-full h-full object-cover sepia-archival"
                      />
                    ) : (
                      <Disc3 className="w-8 h-8 text-[var(--brass)]" />
                    )}

                    <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 bg-[var(--obsidian)]/90 text-[var(--brass)] font-mono-meta text-[10px] border border-[var(--brass-muted)]">
                      #{track.chart_position}
                    </span>

                    {track.preview_url && (
                      <button
                        type="button"
                        onClick={() => togglePreview(track.title, track.preview_url)}
                        aria-label={isPlaying ? `Pause ${track.title}` : `Play preview of ${track.title}`}
                        className="absolute bottom-1.5 right-1.5 w-7 h-7 rounded-full bg-[var(--crimson)] hover:bg-[var(--crimson-hover)] text-[var(--parchment-light)] flex items-center justify-center shadow-md cursor-pointer"
                      >
                        {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
                      </button>
                    )}
                  </div>

                  <div>
                    <h4 className="font-engraved text-xs font-semibold text-[var(--ink)] leading-tight line-clamp-2">
                      {track.title}
                    </h4>
                    <p className="text-xs italic text-[var(--ink-muted)] truncate mt-0.5">
                      {track.artist}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1 border-t border-[var(--rule)] text-[10px] font-mono-meta">
                  {track.spotify_url && (
                    <a
                      href={track.spotify_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--crimson)] hover:underline"
                    >
                      Spotify
                    </a>
                  )}
                  {track.youtube_music_url && (
                    <>
                      <span className="text-[var(--ink-muted)]">·</span>
                      <a
                        href={track.youtube_music_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[var(--crimson)] hover:underline"
                      >
                        YT Music
                      </a>
                    </>
                  )}
                  {track.apple_music_url && (
                    <>
                      <span className="text-[var(--ink-muted)]">·</span>
                      <a
                        href={track.apple_music_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[var(--crimson)] hover:underline"
                      >
                        Apple
                      </a>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="pt-2 border-t border-[var(--rule)] flex items-center justify-between text-[11px] font-mono-meta text-[var(--ink-muted)]">
        <span>{music.source.name}</span>
        <a
          href={music.source.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[var(--crimson)] hover:underline"
        >
          Chart Archive <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </section>
  );
}
