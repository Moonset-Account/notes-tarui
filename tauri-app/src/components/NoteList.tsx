import React from 'react';
import { FileText, Plus, Trash2, Star, Calendar, Tag as TagIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/store/appStore';
import { Note, Tag as TagType } from '@/types';

interface NoteItemProps {
  note: Note;
  tags: TagType[];
}

const NoteItem: React.FC<NoteItemProps> = ({ note, tags }) => {
  const { selectedNoteId, selectNote, updateNote, deleteNote } = useAppStore();
  const isSelected = selectedNoteId === note.id;

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) {
      return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    } else if (days === 1) {
      return '昨天';
    } else if (days < 7) {
      return `${days} 天前`;
    } else {
      return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
    }
  };

  const getPreview = () => {
    const lines = note.content.split('\n').filter((l) => l.trim());
    const nonTitleLines = lines.filter((l) => !l.startsWith('#'));
    return nonTitleLines.slice(0, 2).join(' ').substring(0, 100) || '无内容';
  };

  const noteTags = tags.filter((t) => note.tags.includes(t.id));

  return (
    <div
      className={cn(
        'p-3 cursor-pointer border-b transition-colors group',
        isSelected
          ? 'bg-primary/10 border-primary/20'
          : 'hover:bg-accent/50 border-transparent'
      )}
      onClick={() => selectNote(note.id)}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <Star
              className={cn(
                'w-3.5 h-3.5 flex-shrink-0',
                note.isFavorite ? 'text-yellow-500 fill-yellow-500' : 'text-gray-400'
              )}
              onClick={(e) => {
                e.stopPropagation();
                updateNote(note.id, { isFavorite: !note.isFavorite });
              }}
            />
            <h3 className="font-medium text-sm truncate">
              {note.title || '无标题'}
            </h3>
          </div>
          <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
            {getPreview()}
          </p>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Calendar className="w-3 h-3" />
              {formatDate(note.updatedAt)}
            </span>
            {noteTags.length > 0 && (
              <div className="flex items-center gap-1">
                <TagIcon className="w-3 h-3 text-muted-foreground" />
                {noteTags.slice(0, 3).map((tag) => (
                  <span
                    key={tag.id}
                    className="text-xs px-1.5 py-0.5 rounded-full"
                    style={{
                      backgroundColor: tag.color + '20',
                      color: tag.color,
                    }}
                  >
                    {tag.name}
                  </span>
                ))}
                {noteTags.length > 3 && (
                  <span className="text-xs text-muted-foreground">
                    +{noteTags.length - 3}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (confirm(`确定要删除笔记 "${note.title || '无标题'}" 吗？`)) {
              deleteNote(note.id);
            }
          }}
          className="p-1.5 hover:bg-destructive/10 hover:text-destructive rounded transition-colors opacity-0 group-hover:opacity-100"
          title="删除笔记"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export const NoteList: React.FC = () => {
  const { notes, tags, selectedFolderId, selectedTagId, searchQuery, getFilteredNotes, addNote, selectedNoteId } = useAppStore();
  
  const filteredNotes = getFilteredNotes();

  const handleAddNote = () => {
    addNote({
      title: '新笔记',
      content: '',
      folderId: selectedFolderId,
      tags: selectedTagId ? [selectedTagId] : [],
      isFavorite: false,
    });
  };

  const getHeaderTitle = () => {
    if (searchQuery.trim()) {
      return `搜索: "${searchQuery}"`;
    }
    if (selectedTagId) {
      const tag = tags.find((t) => t.id === selectedTagId);
      return tag ? `标签: ${tag.name}` : '笔记';
    }
    if (selectedFolderId) {
      // 这里可以显示文件夹名称，但为了简单先返回通用标题
      return '笔记';
    }
    return '全部笔记';
  };

  return (
    <div className="flex flex-col h-full bg-background">
      <div className="flex items-center justify-between px-3 py-2 border-b">
        <h2 className="font-semibold text-sm truncate">{getHeaderTitle()}</h2>
        <div className="flex items-center gap-1">
          <span className="text-xs text-muted-foreground">
            {filteredNotes.length} 条
          </span>
          <button
            onClick={handleAddNote}
            className="p-1.5 hover:bg-accent rounded transition-colors"
            title="新建笔记"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        {filteredNotes.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
            <FileText className="w-12 h-12 mb-3 opacity-50" />
            <p className="text-sm mb-2">暂无笔记</p>
            <button
              onClick={handleAddNote}
              className="text-sm text-primary hover:underline"
            >
              创建第一条笔记
            </button>
          </div>
        ) : (
          filteredNotes.map((note) => (
            <NoteItem key={note.id} note={note} tags={tags} />
          ))
        )}
      </div>
    </div>
  );
};
