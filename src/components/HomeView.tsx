import React from 'react';
import { CalendarDays, CheckSquare, Feather, FilePlus2, Star, Users } from 'lucide-react';
import { getCustomNoteSurface, Label, Note, NOTE_COLOR_THEMES } from '../types/note';
import { extractPlainText, formatShortDate } from '../utils/storage';

export interface NoteTemplate {
  id: string;
  name: string;
  description: string;
  title: string;
  contentHtml: string;
  icon: React.ReactNode;
}

interface HomeViewProps {
  notes: Note[];
  labels: Label[];
  onOpenNote: (id: string) => void;
  onCreateFromTemplate: (title: string, contentHtml: string) => void;
  onCreateBlank: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  notes,
  labels,
  onOpenNote,
  onCreateFromTemplate,
  onCreateBlank,
}) => {
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Chào buổi sáng' : hour < 18 ? 'Chào buổi chiều' : 'Chào buổi tối';
  const todayLabel = new Date().toLocaleDateString('vi-VN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const activeNotes = notes.filter((n) => !n.isTrashed && !n.isArchived);
  const favoriteNotes = activeNotes.filter((n) => n.isFavorite).slice(0, 48);
  const recentNotes = [...activeNotes]
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, 60);

  const templates: NoteTemplate[] = [
    {
      id: 'blank',
      name: 'Trang viết trống',
      description: 'Bắt đầu ghi chép tự do từ trang trắng.',
      title: '',
      contentHtml: '',
      icon: <FilePlus2 className="w-4 h-4 text-[#7C5CE6]" />,
    },
    {
      id: 'journal',
      name: 'Nhật ký hôm nay',
      description: 'Tổng kết cảm xúc và 3 điều đáng nhớ.',
      title: `Nhật ký ngày ${new Date().toLocaleDateString('vi-VN')}`,
      contentHtml:
        '<h2>Tâm trạng hôm nay</h2><p>Ghi lại một vài dòng suy nghĩ đầu ngày hoặc cuối ngày...</p><h3>3 điều đáng ghi nhận</h3><ul><li>Điều thứ nhất...</li><li>Điều thứ hai...</li><li>Điều thứ ba...</li></ul>',
      icon: <Feather className="w-4 h-4 text-emerald-600" />,
    },
    {
      id: 'todo',
      name: 'Việc cần làm',
      description: 'Danh sách kiểm tra có thể đánh dấu hoàn thành.',
      title: 'Danh sách việc cần làm',
      contentHtml:
        '<h3>Ưu tiên hôm nay</h3><div class="note-todo-item" data-checked="false"><input type="checkbox" class="note-todo-checkbox" /><span class="note-todo-text">Việc quan trọng nhất trong ngày</span></div><div class="note-todo-item" data-checked="false"><input type="checkbox" class="note-todo-checkbox" /><span class="note-todo-text">Kiểm tra tiến độ công việc</span></div><div class="note-todo-item" data-checked="false"><input type="checkbox" class="note-todo-checkbox" /><span class="note-todo-text">Chuẩn bị cho ngày mai</span></div>',
      icon: <CheckSquare className="w-4 h-4 text-amber-600" />,
    },
    {
      id: 'meeting',
      name: 'Ghi chép cuộc họp',
      description: 'Nội dung thảo luận và hành động tiếp theo.',
      title: 'Biên bản trao đổi',
      contentHtml:
        '<h2>Thông tin chung</h2><p>Thành phần tham gia · Thời gian · Chủ đề chính</p><h2>Nội dung thảo luận</h2><ul><li>Điểm thống nhất...</li></ul><h2>Việc cần làm tiếp theo</h2><div class="note-todo-item" data-checked="false"><input type="checkbox" class="note-todo-checkbox" /><span class="note-todo-text">Gửi tóm tắt cho mọi người</span></div>',
      icon: <Users className="w-4 h-4 text-blue-600" />,
    },
  ];

  const labelMap = React.useMemo(() => {
    const map: Record<string, string> = {};
    for (const l of labels) map[l.id] = l.name;
    return map;
  }, [labels]);

  return (
    <main className="flex-1 h-full overflow-y-auto thin-scrollbar bg-[#F9F9FB] dark:bg-[#111216]">
      <div className="max-w-5xl mx-auto px-5 sm:px-8 md:px-12 py-8 md:py-10 space-y-10">
        {/* Greeting Header */}
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200/80 dark:border-slate-800">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-[12.5px] font-medium text-slate-500 dark:text-slate-400">
              <CalendarDays className="w-3.5 h-3.5" />
              <span className="capitalize">{todayLabel}</span>
            </div>
            <h1 className="text-[28px] sm:text-[34px] font-bold tracking-tight text-slate-900 dark:text-white text-balance">
              {greeting}
            </h1>
            <p className="text-[13.5px] text-slate-500 dark:text-slate-400 tabular-nums">
              {activeNotes.length} ghi chú đang hoạt động · {favoriteNotes.length} ưa thích ·{' '}
              {labels.length} nhãn phân loại
            </p>
          </div>

          <button
            type="button"
            onClick={onCreateBlank}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#7C5CE6] hover:bg-[#6A48D8] text-white text-[13.5px] font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <FilePlus2 className="w-4 h-4" />
            <span>Viết ghi chú mới</span>
          </button>
        </header>

        {/* Quick Templates */}
        <section className="space-y-3.5">
          <h2 className="text-[15px] font-bold text-slate-800 dark:text-slate-100">
            Bắt đầu nhanh với mẫu có sẵn
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {templates.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() =>
                  tpl.id === 'blank'
                    ? onCreateBlank()
                    : onCreateFromTemplate(tpl.title, tpl.contentHtml)
                }
                className="text-left p-4 rounded-xl border border-slate-200/90 bg-white hover:border-[#7C5CE6]/60 hover:bg-[#FAF9FE] transition-all duration-150 dark:border-slate-800 dark:bg-[#171920] dark:hover:border-[#7C5CE6]/50 dark:hover:bg-[#1D1F28] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CE6]"
              >
                <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-3">
                  {tpl.icon}
                </div>
                <div className="text-[14px] font-semibold text-slate-900 dark:text-white mb-1">
                  {tpl.name}
                </div>
                <p className="text-[12.5px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  {tpl.description}
                </p>
              </button>
            ))}
          </div>
        </section>

        {/* Favorites */}
        {favoriteNotes.length > 0 && (
          <section className="space-y-3.5">
            <h2 className="text-[15px] font-bold text-slate-800 dark:text-slate-100">
              Ghi chú ưa thích
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {favoriteNotes.map((note) => {
                const theme = NOTE_COLOR_THEMES[note.color] || NOTE_COLOR_THEMES.default;
                const customSurface = getCustomNoteSurface(note.customColor);
                const snippet = extractPlainText(note.contentHtml);
                const hasCover = Boolean(note.coverImage);
                return (
                  <button
                    key={note.id}
                    type="button"
                    onClick={() => onOpenNote(note.id)}
                    style={customSurface.style}
                    className={`flex flex-col text-left rounded-xl border overflow-hidden transition-all duration-150 hover:border-[#7C5CE6]/60 ${
                      customSurface.style ? customSurface.toneClass : theme.cardClass
                    }`}
                  >
                    {hasCover && (
                      <div className="h-28 w-full overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0">
                        <img
                          src={note.coverImage}
                          alt={note.title || 'Ảnh bìa'}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="flex-1 flex flex-col justify-between p-4 w-full">
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-1.5">
                          <h3
                            className={`font-semibold leading-snug ${
                              customSurface.style ? '' : 'text-slate-900 dark:text-white'
                            } ${
                              hasCover
                                ? 'text-[15px] truncate'
                                : 'text-[16.5px] font-bold line-clamp-2'
                            }`}
                          >
                            {note.title.trim() || 'Chưa đặt tiêu đề'}
                          </h3>
                          <Star className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" fill="currentColor" />
                        </div>
                        <p
                          className={`leading-relaxed mb-3 ${
                            customSurface.style
                              ? 'note-meta-muted'
                              : 'text-slate-600 dark:text-slate-400'
                          } ${
                            hasCover
                              ? 'text-[13px] line-clamp-2'
                              : 'text-[13.5px] line-clamp-5'
                          }`}
                        >
                          {snippet || 'Ghi chú trống...'}
                        </p>
                      </div>
                      <div
                        className={`text-[11.5px] tabular-nums pt-1 ${
                          customSurface.style
                            ? 'note-meta-muted'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {formatShortDate(note.updatedAt)}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Recent Notes */}
        <section className="space-y-3.5">
          <h2 className="text-[15px] font-bold text-slate-800 dark:text-slate-100">
            Chỉnh sửa gần đây
          </h2>
          {recentNotes.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center">
              <p className="text-[14px] text-slate-500 dark:text-slate-400">
                Bạn chưa có ghi chú nào. Nhấn &ldquo;Viết ghi chú mới&rdquo; để bắt đầu.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {recentNotes.map((note) => {
                const theme = NOTE_COLOR_THEMES[note.color] || NOTE_COLOR_THEMES.default;
                const customSurface = getCustomNoteSurface(note.customColor);
                const snippet = extractPlainText(note.contentHtml);
                const hasCover = Boolean(note.coverImage);
                const lblNames = note.labelIds
                  .map((id) => labelMap[id])
                  .filter(Boolean)
                  .slice(0, 2);
                return (
                  <button
                    key={note.id}
                    type="button"
                    onClick={() => onOpenNote(note.id)}
                    style={customSurface.style}
                    className={`flex flex-col text-left rounded-xl border overflow-hidden transition-all duration-150 hover:border-[#7C5CE6]/60 ${
                      customSurface.style ? customSurface.toneClass : theme.cardClass
                    }`}
                  >
                    {hasCover && (
                      <div className="h-28 w-full overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0">
                        <img
                          src={note.coverImage}
                          alt={note.title || 'Ảnh bìa'}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="flex-1 flex flex-col justify-between p-4 w-full">
                      <div>
                        <h3
                          className={`leading-snug mb-1.5 ${
                            customSurface.style ? '' : 'text-slate-900 dark:text-white'
                          } ${
                            hasCover
                              ? 'text-[15px] font-semibold truncate'
                              : 'text-[16.5px] font-bold line-clamp-2'
                          }`}
                        >
                          {note.title.trim() || 'Chưa đặt tiêu đề'}
                        </h3>
                        <p
                          className={`leading-relaxed mb-3 ${
                            customSurface.style
                              ? 'note-meta-muted'
                              : 'text-slate-600 dark:text-slate-400'
                          } ${
                            hasCover
                              ? 'text-[13px] line-clamp-2'
                              : 'text-[13.5px] line-clamp-6'
                          }`}
                        >
                          {snippet || 'Ghi chú trống...'}
                        </p>
                      </div>
                      <div
                        className={`flex items-center gap-1.5 text-[11.5px] truncate pt-1 ${
                          customSurface.style
                            ? 'note-meta-muted'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        <span className="tabular-nums shrink-0">
                          {formatShortDate(note.updatedAt)}
                        </span>
                        {lblNames.length > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="truncate">{lblNames.join(' · ')}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
};
