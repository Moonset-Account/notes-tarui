import React, { useState, useEffect, useRef } from 'react';
import { Search, X, FileText, Folder as FolderIcon, Tag as TagIcon, Command } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/store/appStore';
import { Note, Folder, Tag } from '@/types';

interface SearchResultItem {
  type: 'note' | 'folder' | 'tag';
  item: Note | Folder | Tag;
  title: string;
  subtitle?: string;
}

export const SearchModal: React.FC = () => {
  const {
    isSearchOpen,
    setSearchOpen,
    searchQuery,
    setSearchQuery,
    notes,
    folders,
    tags,
    selectNote,
    selectFolder,
    selectTag,
  } = useAppStore();

  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  // 重置选中索引
  useEffect(() => {
    setSelectedIndex(0);
  }, [searchQuery]);

  // 聚焦输入框
  useEffect(() => {
    if (isSearchOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isSearchOpen]);

  // 键盘快捷键
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd+K 或 Ctrl+K 打开/关闭搜索
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(!isSearchOpen);
      }

      // ESC 关闭搜索
      if (e.key === 'Escape' && isSearchOpen) {
        setSearchOpen(false);
        setSearchQuery('');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchOpen, setSearchOpen, setSearchQuery]);

  // 搜索结果
  const getSearchResults = (): SearchResultItem[] => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return [];

    const results: SearchResultItem[] = [];

    // 搜索笔记
    notes.forEach((note) => {
      if (
        note.title.toLowerCase().includes(query) ||
        note.content.toLowerCase().includes(query)
      ) {
        results.push({
          type: 'note',
          item: note,
          title: note.title || '无标题',
          subtitle: note.content.substring(0, 60).replace(/\n/g, ' '),
        });
      }
    });

    // 搜索文件夹
    folders.forEach((folder) => {
      if (folder.name.toLowerCase().includes(query)) {
        results.push({
          type: 'folder',
          item: folder,
          title: folder.name,
        });
      }
    });

    // 搜索标签
    tags.forEach((tag) => {
      if (tag.name.toLowerCase().includes(query)) {
        results.push({
          type: 'tag',
          item: tag,
          title: tag.name,
        });
      }
    });

    return results;
  };

  const results = getSearchResults();

  // 处理选择
  const handleSelect = (result: SearchResultItem) => {
    if (result.type === 'note') {
      selectNote((result.item as Note).id);
    } else if (result.type === 'folder') {
      selectFolder((result.item as Folder).id);
    } else if (result.type === 'tag') {
      selectTag((result.item as Tag).id);
    }
    setSearchOpen(false);
    setSearchQuery('');
  };

  // 键盘导航
  const handleKeyNavigation = (e: React.KeyboardEvent) => {
    if (results.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % results.length);
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + results.length) % results.length);
        break;
      case 'Enter':
        e.preventDefault();
        if (results[selectedIndex]) {
          handleSelect(results[selectedIndex]);
        }
        break;
    }
  };

  // 滚动选中项到可见区域
  useEffect(() => {
    const selectedElement = resultsRef.current?.children[selectedIndex] as HTMLElement;
    if (selectedElement) {
      selectedElement.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedIndex]);

  if (!isSearchOpen) return null;

  const getIcon = (type: string) => {
    switch (type) {
      case 'note':
        return <FileText className="w-4 h-4 text-blue-500" />;
      case 'folder':
        return <FolderIcon className="w-4 h-4 text-yellow-500" />;
      case 'tag':
        return <TagIcon className="w-4 h-4 text-green-500" />;
      default:
        return <Search className="w-4 h-4" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-24">
      {/* 背景遮罩 */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm"
        onClick={() => {
          setSearchOpen(false);
          setSearchQuery('');
        }}
      />

      {/* 搜索面板 */}
      <div className="relative w-full max-w-xl mx-4 bg-background rounded-lg shadow-2xl border overflow-hidden">
        {/* 搜索输入 */}
        <div className="flex items-center gap-3 px-4 py-3 border-b">
          <Search className="w-5 h-5 text-muted-foreground" />
          <input
            ref={inputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleKeyNavigation}
            placeholder="搜索笔记、文件夹、标签..."
            className="flex-1 bg-transparent border-none outline-none text-lg placeholder:text-muted-foreground/50"
            autoFocus
          />
          <button
            onClick={() => {
              setSearchOpen(false);
              setSearchQuery('');
            }}
            className="p-1 hover:bg-accent rounded transition-colors"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        {/* 搜索结果 */}
        <div
          ref={resultsRef}
          className={cn(
            'max-h-96 overflow-y-auto',
            results.length === 0 && 'py-8'
          )}
        >
          {results.length === 0 ? (
            <div className="text-center text-muted-foreground">
              {searchQuery.trim() ? (
                <>
                  <Search className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p className="text-sm">未找到相关结果</p>
                </>
              ) : (
                <>
                  <Command className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p className="text-sm">输入关键词开始搜索</p>
                  <p className="text-xs mt-1 text-muted-foreground/70">
                    使用 ↑↓ 导航，Enter 选择
                  </p>
                </>
              )}
            </div>
          ) : (
            results.map((result, index) => (
              <button
                key={`${result.type}-${(result.item as any).id}`}
                onClick={() => handleSelect(result)}
                className={cn(
                  'w-full flex items-start gap-3 px-4 py-3 text-left transition-colors',
                  index === selectedIndex
                    ? 'bg-accent'
                    : 'hover:bg-accent/50'
                )}
              >
                <div className="mt-0.5">{getIcon(result.type)}</div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{result.title}</p>
                  {result.subtitle && (
                    <p className="text-xs text-muted-foreground truncate mt-0.5">
                      {result.subtitle}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground/70 mt-1">
                    {result.type === 'note' && '笔记'}
                    {result.type === 'folder' && '文件夹'}
                    {result.type === 'tag' && '标签'}
                  </p>
                </div>
              </button>
            ))
          )}
        </div>

        {/* 底部提示 */}
        <div className="flex items-center justify-between px-4 py-2 border-t bg-muted/30 text-xs text-muted-foreground">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-background border rounded text-xs">↑↓</kbd>
              导航
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-background border rounded text-xs">Enter</kbd>
              选择
            </span>
          </div>
          <div className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 bg-background border rounded text-xs">Esc</kbd>
            关闭
          </div>
        </div>
      </div>
    </div>
  );
};
