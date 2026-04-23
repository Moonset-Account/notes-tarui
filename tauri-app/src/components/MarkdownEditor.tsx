import React, { useState, useEffect, useCallback, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { debounce } from 'lodash-es';
import {
  Edit3,
  Eye,
  Save,
  Star,
  Tag,
  Download,
  FileText,
  Clock,
  Check,
  X,
  Plus,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/store/appStore';
import { Note, Tag as TagType } from '@/types';

interface MarkdownEditorProps {
  note: Note | null;
}

interface EditState {
  noteId: string;
  originalContent: string;
  originalTitle: string;
}

export const MarkdownEditor: React.FC<MarkdownEditorProps> = ({ note }) => {
  const { updateNote, tags, addTag, selectTag } = useAppStore();
  const [content, setContent] = useState('');
  const [title, setTitle] = useState('');
  const [isPreview, setIsPreview] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [showTagSelector, setShowTagSelector] = useState(false);
  const [newTagName, setNewTagName] = useState('');
  const contentRef = useRef<HTMLTextAreaElement>(null);

  // 当前编辑状态（用于判断是否有未保存的更改）
  const currentEditStateRef = useRef<EditState | null>(null);
  
  // 最新的本地内容和标题（始终保持最新）
  const localContentRef = useRef('');
  const localTitleRef = useRef('');
  
  // 防抖保存函数
  const debouncedSaveRef = useRef<ReturnType<typeof debounce> | null>(null);
  
  // 上一次的笔记 ID（用于检测切换）
  const prevNoteIdRef = useRef<string | null>(null);

  // 同步本地状态到 ref（始终保持最新）
  useEffect(() => {
    localContentRef.current = content;
  }, [content]);

  useEffect(() => {
    localTitleRef.current = title;
  }, [title]);

  // 立即保存当前编辑的笔记
  const saveCurrentNote = useCallback(() => {
    const editState = currentEditStateRef.current;
    if (!editState) return;

    // 检查是否有未保存的更改
    const hasUnsavedChanges = 
      localContentRef.current !== editState.originalContent ||
      localTitleRef.current !== editState.originalTitle;

    if (!hasUnsavedChanges) return;

    // 取消防抖保存
    if (debouncedSaveRef.current) {
      debouncedSaveRef.current.cancel();
      debouncedSaveRef.current = null;
    }

    // 立即保存
    setIsSaving(true);
    updateNote(editState.noteId, {
      content: localContentRef.current,
      title: localTitleRef.current || '无标题',
    });

    // 更新编辑状态，防止重复保存
    currentEditStateRef.current = {
      ...editState,
      originalContent: localContentRef.current,
      originalTitle: localTitleRef.current,
    };

    setTimeout(() => {
      setIsSaving(false);
      setLastSaved(new Date());
    }, 300);
  }, [updateNote]);

  // 为指定笔记创建防抖保存函数
  const createDebouncedSave = useCallback((noteId: string) => {
    return debounce((newContent: string, newTitle: string) => {
      setIsSaving(true);
      updateNote(noteId, {
        content: newContent,
        title: newTitle || '无标题',
      });

      // 更新编辑状态
      if (currentEditStateRef.current) {
        currentEditStateRef.current = {
          ...currentEditStateRef.current,
          originalContent: newContent,
          originalTitle: newTitle,
        };
      }

      setTimeout(() => {
        setIsSaving(false);
        setLastSaved(new Date());
      }, 300);
    }, 1000);
  }, [updateNote]);

  // 核心逻辑：处理笔记切换
  // 使用 useRef 跟踪上一次的 note，避免依赖问题
  useEffect(() => {
    const currentNoteId = note?.id || null;
    const prevNoteId = prevNoteIdRef.current;

    // 检测是否切换了笔记
    if (prevNoteId !== currentNoteId) {
      // 如果有上一个笔记，先保存
      if (prevNoteId !== null && currentEditStateRef.current) {
        saveCurrentNote();
      }

      // 取消防抖保存
      if (debouncedSaveRef.current) {
        debouncedSaveRef.current.cancel();
        debouncedSaveRef.current = null;
      }

      // 更新上一次的笔记 ID
      prevNoteIdRef.current = currentNoteId;

      // 加载新笔记
      if (note) {
        // 为新笔记创建新的防抖保存函数
        debouncedSaveRef.current = createDebouncedSave(note.id);

        // 更新本地状态
        setContent(note.content);
        setTitle(note.title);
        setLastSaved(null);

        // 创建新的编辑状态
        currentEditStateRef.current = {
          noteId: note.id,
          originalContent: note.content,
          originalTitle: note.title,
        };

        // 同步更新 ref（避免竞态条件）
        localContentRef.current = note.content;
        localTitleRef.current = note.title;
      } else {
        // 没有选中的笔记
        setContent('');
        setTitle('');
        setLastSaved(null);
        currentEditStateRef.current = null;
        localContentRef.current = '';
        localTitleRef.current = '';
      }
    }
  }, [note?.id, note, saveCurrentNote, createDebouncedSave]);

  // 监听内容变化，触发防抖保存
  useEffect(() => {
    // 只有当有编辑状态和防抖保存函数时才触发
    if (!currentEditStateRef.current || !debouncedSaveRef.current) return;

    // 检查是否有未保存的更改
    const hasUnsavedChanges = 
      content !== currentEditStateRef.current.originalContent ||
      title !== currentEditStateRef.current.originalTitle;

    if (hasUnsavedChanges) {
      debouncedSaveRef.current(content, title);
    }
  }, [content, title]);

  // 组件卸载时保存
  useEffect(() => {
    return () => {
      saveCurrentNote();
      if (debouncedSaveRef.current) {
        debouncedSaveRef.current.cancel();
      }
    };
  }, [saveCurrentNote]);

  // 导出为 Markdown 文件
  const handleExport = () => {
    if (!note) return;
    
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title || 'untitled'}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // 切换收藏状态
  const handleToggleFavorite = () => {
    if (!note) return;
    updateNote(note.id, { isFavorite: !note.isFavorite });
  };

  // 添加标签
  const handleAddTag = (tagId: string) => {
    if (!note || note.tags.includes(tagId)) return;
    updateNote(note.id, { tags: [...note.tags, tagId] });
  };

  // 移除标签
  const handleRemoveTag = (tagId: string) => {
    if (!note) return;
    updateNote(note.id, { tags: note.tags.filter((t) => t !== tagId) });
  };

  // 创建新标签
  const handleCreateTag = () => {
    if (!newTagName.trim()) return;
    addTag({
      name: newTagName.trim(),
      color: `hsl(${Math.random() * 360}, 70%, 50%)`,
    });
    setNewTagName('');
    setShowTagSelector(false);
  };

  // 获取可用的标签（未选中的）
  const availableTags = tags.filter((t) => !note?.tags.includes(t.id));
  const selectedTags = tags.filter((t) => note?.tags.includes(t.id));

  if (!note) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-muted-foreground bg-background">
        <FileText className="w-16 h-16 mb-4 opacity-30" />
        <p className="text-lg font-medium">选择或创建一条笔记</p>
        <p className="text-sm mt-2">从左侧列表选择笔记开始编辑</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-background">
      {/* 工具栏 */}
      <div className="flex items-center justify-between px-4 py-2 border-b">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsPreview(!isPreview)}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm transition-colors',
              isPreview
                ? 'bg-primary text-primary-foreground'
                : 'hover:bg-accent text-muted-foreground'
            )}
          >
            {isPreview ? <Edit3 className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            {isPreview ? '编辑' : '预览'}
          </button>
        </div>
        
        <div className="flex items-center gap-2">
          {/* 保存状态 */}
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            {isSaving ? (
              <>
                <Save className="w-3.5 h-3.5 animate-pulse" />
                保存中...
              </>
            ) : lastSaved ? (
              <>
                <Check className="w-3.5 h-3.5 text-green-500" />
                <Clock className="w-3.5 h-3.5" />
                {lastSaved.toLocaleTimeString('zh-CN', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </>
            ) : null}
          </div>

          {/* 收藏按钮 */}
          <button
            onClick={handleToggleFavorite}
            className={cn(
              'p-1.5 rounded-md transition-colors',
              note.isFavorite
                ? 'text-yellow-500 hover:bg-yellow-500/10'
                : 'text-muted-foreground hover:bg-accent'
            )}
            title={note.isFavorite ? '取消收藏' : '添加收藏'}
          >
            <Star
              className={cn('w-4 h-4', note.isFavorite && 'fill-current')}
            />
          </button>

          {/* 标签按钮 */}
          <div className="relative">
            <button
              onClick={() => setShowTagSelector(!showTagSelector)}
              className="p-1.5 rounded-md text-muted-foreground hover:bg-accent transition-colors"
              title="管理标签"
            >
              <Tag className="w-4 h-4" />
            </button>
            
            {/* 标签选择器下拉 */}
            {showTagSelector && (
              <div className="absolute right-0 top-full mt-1 w-64 bg-background border rounded-md shadow-lg z-50">
                <div className="p-3 border-b">
                  <p className="text-sm font-medium mb-2">已添加的标签</p>
                  {selectedTags.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {selectedTags.map((tag) => (
                        <span
                          key={tag.id}
                          className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full"
                          style={{
                            backgroundColor: tag.color + '20',
                            color: tag.color,
                          }}
                        >
                          {tag.name}
                          <button
                            onClick={() => handleRemoveTag(tag.id)}
                            className="hover:opacity-70"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">暂无标签</p>
                  )}
                </div>
                
                <div className="p-3">
                  <p className="text-sm font-medium mb-2">可用标签</p>
                  {availableTags.length > 0 ? (
                    <div className="space-y-1 max-h-40 overflow-y-auto">
                      {availableTags.map((tag) => (
                        <button
                          key={tag.id}
                          onClick={() => {
                            handleAddTag(tag.id);
                            setShowTagSelector(false);
                          }}
                          className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-sm hover:bg-accent text-left"
                        >
                          <span
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: tag.color }}
                          />
                          {tag.name}
                          <Plus className="w-3.5 h-3.5 ml-auto text-muted-foreground" />
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground mb-2">
                      所有标签都已添加
                    </p>
                  )}
                  
                  {/* 创建新标签 */}
                  <div className="mt-3 pt-3 border-t">
                    <p className="text-sm font-medium mb-2">创建新标签</p>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newTagName}
                        onChange={(e) => setNewTagName(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleCreateTag()}
                        placeholder="标签名称"
                        className="flex-1 px-2 py-1.5 text-sm border rounded-md bg-transparent focus:outline-none focus:ring-1 focus:ring-primary"
                      />
                      <button
                        onClick={handleCreateTag}
                        disabled={!newTagName.trim()}
                        className="px-3 py-1.5 text-sm bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        创建
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 导出按钮 */}
          <button
            onClick={handleExport}
            className="p-1.5 rounded-md text-muted-foreground hover:bg-accent transition-colors"
            title="导出为 Markdown"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 标签显示区 */}
      {selectedTags.length > 0 && (
        <div className="flex items-center gap-2 px-4 py-2 border-b bg-muted/30">
          <Tag className="w-3.5 h-3.5 text-muted-foreground" />
          <div className="flex items-center gap-1.5 flex-wrap">
            {selectedTags.map((tag) => (
              <span
                key={tag.id}
                className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full cursor-pointer hover:opacity-80"
                style={{
                  backgroundColor: tag.color + '20',
                  color: tag.color,
                }}
                onClick={() => selectTag(tag.id)}
              >
                {tag.name}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* 标题输入 */}
      <div className="px-6 pt-4 pb-2">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="无标题"
          className="w-full text-2xl font-bold bg-transparent border-none outline-none placeholder:text-muted-foreground/50"
        />
      </div>

      {/* 编辑/预览区域 */}
      <div className="flex-1 overflow-hidden">
        {isPreview ? (
          /* 预览模式 */
          <div className="h-full overflow-y-auto px-6 py-4">
            <div className="prose dark:prose-invert max-w-none prose-headings:font-bold prose-h1:text-3xl prose-h2:text-2xl prose-h3:text-xl prose-code:bg-muted prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-pre:bg-muted prose-pre:p-4 prose-pre:rounded-lg prose-blockquote:border-l-4 prose-blockquote:border-primary prose-blockquote:pl-4 prose-blockquote:italic prose-a:text-primary">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeHighlight]}
                components={{
                  code({ node, className, children, ...props }) {
                    const match = /language-(\w+)/.exec(className || '');
                    const isInline = !match;
                    return !isInline ? (
                      <pre className={className}>
                        <code className={className} {...props}>
                          {children}
                        </code>
                      </pre>
                    ) : (
                      <code className={className} {...props}>
                        {children}
                      </code>
                    );
                  },
                }}
              >
                {content}
              </ReactMarkdown>
            </div>
          </div>
        ) : (
          /* 编辑模式 */
          <textarea
            ref={contentRef}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="开始输入内容..."
            className="w-full h-full px-6 py-4 resize-none bg-transparent border-none outline-none font-mono text-sm leading-relaxed placeholder:text-muted-foreground/50"
            spellCheck={false}
          />
        )}
      </div>

      {/* 点击外部关闭标签选择器 */}
      {showTagSelector && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowTagSelector(false)}
        />
      )}
    </div>
  );
};
