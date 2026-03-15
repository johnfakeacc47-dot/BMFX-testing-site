import React, { useEffect, useRef, useState } from 'react';
import videojs from 'video.js';
import 'video.js/dist/video-js.css';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../hooks/useAuth';
import Player from 'video.js/dist/types/player';

interface LessonPlayerProps {
  lessonId: string;
  videoUrl: string;
  title: string;
  initialProgress?: number;
}

export function LessonPlayer({ lessonId, videoUrl, title, initialProgress = 0 }: LessonPlayerProps) {
  const { user } = useAuth();
  const videoRef = useRef<HTMLVideoElement>(null);
  const playerRef = useRef<Player | null>(null);
  const [isTheaterMode, setIsTheaterMode] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  useEffect(() => {
    if (!videoRef.current) return;

    const player = videojs(videoRef.current, {
      controls: true,
      fluid: true,
      sources: [{
        src: videoUrl,
        type: videoUrl.includes('.m3u8') ? 'application/x-mpegURL' : 'video/mp4'
      }]
    });

    playerRef.current = player;

    player.ready(() => {
      if (initialProgress > 0) {
        player.currentTime(initialProgress);
      }
    });

    return () => {
      if (playerRef.current) {
        playerRef.current.dispose();
        playerRef.current = null;
      }
    };
  }, [videoUrl, initialProgress]);

  // Heartbeat and completion check effect
  useEffect(() => {
    if (!user || !lessonId) return;

    const interval = setInterval(async () => {
      const player = playerRef.current;
      if (!player) return;

      const currentTime = player.currentTime() || 0;
      const duration = player.duration() || 0;

      if (currentTime === 0) return;

      // Heartbeat
      try {
        await supabase.from('user_progress').upsert(
          {
            user_id: user.id,
            lesson_id: lessonId,
            last_watched_timestamp: Math.floor(currentTime),
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id,lesson_id' }
        );
      } catch (error) {
        console.error('Failed to sync progress:', error);
      }

      // Completion check
      if (duration > 0 && !isCompleted) {
        const percentComplete = currentTime / duration;
        if (percentComplete >= 0.95) {
          setIsCompleted(true);
          try {
            await supabase.from('user_progress').upsert(
              {
                user_id: user.id,
                lesson_id: lessonId,
                is_completed: true,
                updated_at: new Date().toISOString(),
              },
              { onConflict: 'user_id,lesson_id' }
            );
          } catch (error) {
            console.error('Failed to mark as completed:', error);
          }
        }
      }
    }, 15000); // 15 seconds

    return () => clearInterval(interval);
  }, [user, lessonId, isCompleted]);

  return (
    <div className={`flex flex-col w-full ${isTheaterMode ? 'max-w-none' : 'max-w-5xl mx-auto'}`}>
      <div className="flex justify-between items-center mb-4 px-4 sm:px-0">
        <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">{title}</h2>
        <button
          onClick={() => setIsTheaterMode(!isTheaterMode)}
          className="text-sm px-3 py-1.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 rounded-md transition-colors"
        >
          {isTheaterMode ? 'Exit Theater' : 'Theater Mode'}
        </button>
      </div>
      
      <div className={`w-full bg-black ${isTheaterMode ? 'h-[70vh]' : 'aspect-video rounded-xl overflow-hidden shadow-2xl'}`}>
        <div data-vjs-player className="w-full h-full">
          <video ref={videoRef} className="video-js vjs-big-play-centered vjs-theme-city" />
        </div>
      </div>
    </div>
  );
}
