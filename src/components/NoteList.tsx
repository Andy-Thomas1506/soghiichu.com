import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  FileText,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { getCustomNoteSurface, Label, Note, NOTE_COLOR_THEMES, SortOption } from '../types/note';
import { extractPlainText, formatShortDate } from '../utils/storage';

interface NoteListProps {
  title: string;
  notes: Note[];
  labels: Label[];
  selectedNoteId: string | null;
  onSelectNote: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  onCollapseList: () => void;
  onCreateNote: () => void;
  isTrashView: boolean;
  onEmptyTrash: () => void;
}

const SORT_LABELS: Record<SortOption, string> = {
  updated_desc: 'Gần đây nhất',
  updated_asc: 'Cũ nhất',
  title_asc: 'Tiêu đề (A–Z)',
  created_desc: 'Tạo gần đây',
};

export const NoteList: React.FC<NoteListProps> = ({
  title,
  notes,
  labels,
  selectedNoteId,
  onSelectNote,
  onToggleFavorite,
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  onCollapseList,
  onCreateNote,
  isTrashView,
  onEmptyTrash,
}) => {
  const [sortOpen, setSortOpen] = useState(false);
  const [confirmEmptyTrash, setConfirmEmptyTrash] = useState(false);
  const [brokenThumbs, setBrokenThumbs] = useState<Record<string, boolean>>({});

  const labelMap = React.useMemo(() => {
    const map: Record<string, Label> = {};
    for (const l of labels) map[l.id] = l;
    return map;
  }, [labels]);

  return (
    <section
      aria-label="Danh sách ghi chú"
      className="flex flex-col w-full md:w-[330px] lg:w-[375px] xl:w-[395px] shrink-0 h-full border-r border-slate-200/90 bg-white dark:border-slate-800 dark:bg-[#171920]"
    >
      {/* Header */}
      <div className="px-4 pt-4 pb-3 space-y-3 border-b border-slate-100 dark:border-slate-800/80">
        <div className="flex items-center justify-between gap-2">
          <h2
            onCopy={(e) => e.preventDefault()}
            className="text-[20px] font-bold tracking-tight text-slate-900 dark:text-white truncate select-none cursor-default"
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={onCollapseList}
            className="hidden md:inline-flex items-center justify-center w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300 transition-colors shrink-0"
            title="Thu gọn danh sách ghi chú"
            aria-label="Thu gọn danh sách ghi chú"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Tìm ghi chú..."
            className="w-full pl-9 pr-8 py-2.5 rounded-xl bg-[#F4F3F1] text-[14px] text-slate-900 placeholder:text-slate-400 border border-transparent focus:border-[#7C5CE6]/60 focus:bg-white focus:outline-none transition-colors dark:bg-[#21242D] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-[#1B1D24]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              aria-label="Xóa tìm kiếm"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Count + Sort Row */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-[12.5px] text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
            {notes.length} ghi chú
          </span>

          <div className="flex items-center gap-1.5">
            {isTrashView && notes.length > 0 && (
              <>
                {confirmEmptyTrash ? (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        onEmptyTrash();
                        setConfirmEmptyTrash(false);
                      }}
                      className="px-2 py-1 rounded-md text-[11.5px] font-semibold bg-rose-600 text-white hover:bg-rose-700 whitespace-nowrap shrink-0"
                    >
                      Xóa hết
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmEmptyTrash(false)}
                      className="px-1.5 py-1 rounded-md text-[11.5px] text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 whitespace-nowrap shrink-0"
                    >
                      Hủy
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmEmptyTrash(true)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[12px] font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40 whitespace-nowrap shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Dọn sạch</span>
                  </button>
                )}
              </>
            )}

            <div className="relative">
              <button
                type="button"
                onClick={() => setSortOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[12.5px] font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                <span>{SORT_LABELS[sortBy]}</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-60" />
              </button>

              {sortOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setSortOpen(false)}
                    aria-hidden="true"
                  />
                  <div className="absolute right-0 mt-1.5 z-20 w-40 rounded-xl border border-slate-200 bg-white p-1 shadow-lg dark:border-slate-700 dark:bg-[#1E2028]">
                    {(Object.keys(SORT_LABELS) as SortOption[]).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          onSortChange(opt);
                          setSortOpen(false);
                        }}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[12.5px] transition-colors ${
                          sortBy === opt
                            ? 'bg-[#EAE4FA] text-[#5B3FD4] font-semibold dark:bg-[#2B2444] dark:text-[#C8B9FA]'
                            : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                        }`}
                      >
                        {SORT_LABELS[opt]}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Note Cards List */}
      <div className="flex-1 overflow-y-auto thin-scrollbar p-3.5 space-y-3">
        {notes.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center py-14 px-4">
            <div className="w-11 h-11 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 mb-3">
              {isTrashView && !searchQuery ? (
                <Trash2 className="w-5 h-5" />
              ) : (
                <FileText className="w-5 h-5" />
              )}
            </div>
            <p className="text-[14px] font-semibold text-slate-800 dark:text-slate-200 mb-1">
              {searchQuery
                ? 'Không tìm thấy ghi chú phù hợp'
                : isTrashView
                  ? 'Thùng rác đang trống'
                  : 'Chưa có ghi chú nào'}
            </p>
            <p className="text-[12.5px] text-slate-500 dark:text-slate-400 mb-4 max-w-[220px]">
              {searchQuery
                ? 'Thử tìm với từ khóa khác hoặc xóa bộ lọc tìm kiếm.'
                : isTrashView
                  ? 'Các ghi chú bạn xóa sẽ xuất hiện tại đây trước khi xóa vĩnh viễn.'
                  : 'Hãy bắt đầu ghi lại ý tưởng, công việc hoặc nhật ký hôm nay.'}
            </p>
            {searchQuery ? (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[12.5px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Xóa tìm kiếm
              </button>
            ) : (
              !isTrashView && (
                <button
                  type="button"
                  onClick={onCreateNote}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#7C5CE6] hover:bg-[#6A48D8] text-white text-[12.5px] font-semibold transition-colors whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tạo ghi chú mới</span>
                </button>
              )
            )}
          </div>
        ) : (
          notes.map((note) => {
            const isSelected = note.id === selectedNoteId;
            const theme = NOTE_COLOR_THEMES[note.color] || NOTE_COLOR_THEMES.default;
            const customSurface = getCustomNoteSurface(note.customColor);
            const snippet = extractPlainText(note.contentHtml);
            const noteLabels = note.labelIds
              .map((id) => labelMap[id]?.name)
              .filter(Boolean)
              .slice(0, 2);

            return (
              <div
                key={note.id}
                role="button"
                tabIndex={0}
                onClick={() => onSelectNote(note.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectNote(note.id);
                  }
                }}
                style={customSurface.style}
                className={`group relative flex flex-col justify-between rounded-xl border p-4 min-h-[148px] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CE6] ${
                  customSurface.style ? customSurface.toneClass : theme.cardClass
                } ${
                  isSelected
                    ? 'ring-2 ring-[#7C5CE6]/70 border-[#7C5CE6]/50 dark:ring-[#9E84F7]/70'
                    : 'hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-start gap-3.5 w-full">
                  {/* Optional Cover Thumbnail */}
                  {note.coverImage && !brokenThumbs[note.id] && (
                    <div className="w-[84px] h-[84px] rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0">
                      <img
                        src={note.coverImage}
                        alt={note.title || 'Ảnh bìa ghi chú'}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setBrokenThumbs((prev) => ({ ...prev, [note.id]: true }))
                        }
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <h3
                        className={`text-[16px] font-semibold leading-snug truncate ${
                          customSurface.style ? '' : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {note.title.trim() || 'Chưa đặt tiêu đề'}
                      </h3>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavorite(note.id);
                        }}
                        className={`p-0.5 rounded transition-opacity shrink-0 ${
                          note.isFavorite
                            ? 'text-amber-500 opacity-100'
                            : 'text-slate-400 opacity-0 group-hover:opacity-100 hover:text-amber-500'
                        }`}
                        title={note.isFavorite ? 'Bỏ ưa thích' : 'Đánh dấu ưa thích'}
                        aria-label={note.isFavorite ? 'Bỏ ưa thích' : 'Đánh dấu ưa thích'}
                      >
                        <Star
                          className="w-4 h-4"
                          fill={note.isFavorite ? 'currentColor' : 'none'}
                        />
                      </button>
                    </div>

                    <p
                      className={`text-[13.5px] line-clamp-2 leading-relaxed ${
                        !snippet ? 'italic' : ''
                      } ${
                        customSurface.style
                          ? 'note-meta-muted'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {snippet || 'Ghi chú trống — nhấp để viết nội dung...'}
                    </p>
                  </div>
                </div>

                {/* Zero-pill inline metadata */}
                <div
                  className={`mt-auto pt-3 flex items-center gap-1.5 text-[12px] leading-[18px] truncate ${
                    customSurface.style
                      ? 'note-meta-muted'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <span className="tabular-nums shrink-0">
                    {formatShortDate(note.updatedAt)}
                  </span>
                  {noteLabels.length > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{noteLabels.join(' · ')}</span>
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
};
