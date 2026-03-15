import React, { useState, useEffect } from 'react';
import { Layout } from '../components/Layout';
import { CheckCircle, Lock, PlayCircle, ChevronRight, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../hooks/useAuth';
import { COURSES, LESSONS_DATA } from '../constants';

export function Courses() {
  const { profile } = useAuth();
  const [completedLessons, setCompletedLessons] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (profile) {
      fetchProgress();
    }
  }, [profile]);

  const fetchProgress = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('user_progress')
        .select('course_id, lesson_id')
        .eq('user_id', profile!.id)
        .eq('is_completed', true);

      if (error) throw error;

      const completedSet = new Set(data.map(p => `${p.course_id}-${p.lesson_id}`));
      setCompletedLessons(completedSet);
    } catch (error) {
      console.error('Error fetching progress:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Curriculum</h1>
          <p className="text-zinc-600 dark:text-zinc-400">Master the markets with our step-by-step training modules.</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="animate-spin text-[#9CD5FF] dark:text-emerald-500" size={40} />
          </div>
        ) : (
          <div className="space-y-12">
            {COURSES.map((course) => {
              const lessons = Object.entries(LESSONS_DATA[course.id] || {}).sort((a, b) => parseInt(a[0]) - parseInt(b[0]));
              const completedInCourse = lessons.filter(([id]) => completedLessons.has(`${course.id}-${id}`)).length;
              const progressPercentage = Math.round((completedInCourse / lessons.length) * 100);

              return (
                <div key={course.id} className="space-y-6">
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="px-2 py-0.5 bg-[#9CD5FF]/10 dark:bg-emerald-500/10 text-[#7AB8E5] dark:text-emerald-500 text-xs font-bold rounded uppercase tracking-wider">
                          {course.level}
                        </span>
                        <span className="text-zinc-400 text-xs">•</span>
                        <span className="text-zinc-500 text-xs font-medium">{course.duration}</span>
                      </div>
                      <h2 className="text-2xl font-bold">{course.title}</h2>
                      <p className="text-zinc-600 dark:text-zinc-400 mt-1">{course.description}</p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <div className="text-sm font-bold text-zinc-900 dark:text-white">
                        {progressPercentage}% Complete
                      </div>
                      <div className="w-48 h-2 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-[#9CD5FF] dark:bg-emerald-500 transition-all duration-500" 
                          style={{ width: `${progressPercentage}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3">
                    {lessons.map(([id, lesson]) => {
                      const isCompleted = completedLessons.has(`${course.id}-${id}`);
                      const lessonIndex = parseInt(id);
                      // Simple logic: first lesson is always unlocked, others unlocked if previous is completed
                      const isUnlocked = lessonIndex === 1 || completedLessons.has(`${course.id}-${lessonIndex - 1}`);

                      return (
                        <Link 
                          key={id}
                          to={isUnlocked ? `/courses/${course.id}/lessons/${id}` : '#'}
                          className={`group flex items-center justify-between p-4 rounded-xl border transition-all ${
                            isUnlocked 
                              ? 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-[#9CD5FF] dark:hover:border-emerald-500 hover:shadow-md' 
                              : 'bg-zinc-50 dark:bg-zinc-950 border-zinc-100 dark:border-zinc-900 opacity-60 cursor-not-allowed'
                          }`}
                          onClick={(e) => !isUnlocked && e.preventDefault()}
                        >
                          <div className="flex items-center gap-4">
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${
                              isCompleted 
                                ? 'bg-[#9CD5FF]/20 dark:bg-emerald-500/20 text-[#7AB8E5] dark:text-emerald-500' 
                                : isUnlocked 
                                  ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 group-hover:bg-[#9CD5FF]/10 dark:group-hover:bg-emerald-500/10 group-hover:text-[#7AB8E5] dark:group-hover:text-emerald-500' 
                                  : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-400'
                            }`}>
                              {isCompleted ? <CheckCircle size={20} /> : isUnlocked ? <PlayCircle size={20} /> : <Lock size={20} />}
                            </div>
                            <div>
                              <h3 className="font-bold text-sm md:text-base">{lesson.title}</h3>
                              <p className="text-xs text-zinc-500">Lesson {id}</p>
                            </div>
                          </div>
                          {isUnlocked && (
                            <ChevronRight size={18} className="text-zinc-300 group-hover:text-[#7AB8E5] dark:group-hover:text-emerald-500 transition-colors" />
                          )}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}
