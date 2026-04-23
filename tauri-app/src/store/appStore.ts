import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Note, Folder, Tag } from '@/types';

interface AppState {
  notes: Note[];
  folders: Folder[];
  tags: Tag[];
  selectedFolderId: string | null;
  selectedTagId: string | null;
  selectedNoteId: string | null;
  searchQuery: string;
  isSearchOpen: boolean;
  _hasInitialized: boolean;

  addNote: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateNote: (id: string, updates: Partial<Note>) => void;
  deleteNote: (id: string) => void;
  selectNote: (id: string | null) => void;

  addFolder: (folder: Omit<Folder, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateFolder: (id: string, updates: Partial<Folder>) => void;
  deleteFolder: (id: string) => void;
  selectFolder: (id: string | null) => void;

  addTag: (tag: Omit<Tag, 'id' | 'createdAt'>) => void;
  updateTag: (id: string, updates: Partial<Tag>) => void;
  deleteTag: (id: string) => void;
  selectTag: (id: string | null) => void;

  setSearchQuery: (query: string) => void;
  setSearchOpen: (isOpen: boolean) => void;

  getFilteredNotes: () => Note[];
}

const generateId = () => Math.random().toString(36).substring(2, 9);
const now = () => Date.now();

const BASE_TIME = Date.now();
const ONE_DAY = 86400000;
const ONE_HOUR = 3600000;

const INITIAL_FOLDERS: Folder[] = [
  { id: 'f1', name: '工作', parentId: null, createdAt: BASE_TIME - ONE_DAY * 3, updatedAt: BASE_TIME - ONE_DAY * 3 },
  { id: 'f2', name: '个人', parentId: null, createdAt: BASE_TIME - ONE_DAY * 2, updatedAt: BASE_TIME - ONE_DAY * 2 },
  { id: 'f3', name: '项目', parentId: 'f1', createdAt: BASE_TIME - ONE_DAY, updatedAt: BASE_TIME - ONE_DAY },
];

const INITIAL_TAGS: Tag[] = [
  { id: 't1', name: '重要', color: '#ef4444', createdAt: BASE_TIME - ONE_DAY * 3 },
  { id: 't2', name: '待办', color: '#f59e0b', createdAt: BASE_TIME - ONE_DAY * 2 },
  { id: 't3', name: '学习', color: '#3b82f6', createdAt: BASE_TIME - ONE_DAY },
];

const INITIAL_NOTES: Note[] = [
  {
    id: 'n1',
    title: '欢迎使用 Markdown 笔记',
    content: `# 欢迎使用 Markdown 笔记

这是一个功能强大的 Markdown 编辑器，支持以下特性：

## 功能特点

- **实时预览** - 编辑时实时查看渲染效果
- **自动保存** - 输入后自动保存到数据库
- **标签系统** - 使用标签组织你的笔记
- **全文搜索** - 快速找到需要的内容

## 代码示例

\`\`\`typescript
const greeting = "Hello, World!";
console.log(greeting);
\`\`\`

## 任务列表

- [x] 完成项目初始化
- [x] 实现基础布局
- [ ] 添加更多功能

---

开始享受写作吧！`,
    folderId: 'f1',
    tags: ['t1', 't3'],
    createdAt: BASE_TIME - ONE_DAY,
    updatedAt: BASE_TIME - ONE_HOUR,
    isFavorite: true,
  },
  {
    id: 'n2',
    title: '项目计划 2024',
    content: `# 2024 年项目计划

## Q1 目标

- [ ] 完成核心功能开发
- [ ] 用户测试
- [ ] 性能优化

## 技术栈

1. React 18
2. TypeScript
3. Tauri
4. SQLite

## 预算

| 项目 | 预算 | 实际 |
|------|------|------|
| 开发 | $50k | $45k |
| 测试 | $10k | $8k |
| 部署 | $5k | $5k |

> 注意：按时交付是首要目标`,
    folderId: 'f3',
    tags: ['t2'],
    createdAt: BASE_TIME - ONE_DAY * 2,
    updatedAt: BASE_TIME - ONE_HOUR * 2,
    isFavorite: false,
  },
  {
    id: 'n3',
    title: '读书笔记',
    content: `# 《代码整洁之道》读书笔记

## 第一章：整洁代码

### 什么是整洁代码？

> 整洁代码是那种让其他人也能**容易理解**和**修改**的代码。

### 关键要点

1. **代码应该简单直接**
2. **减少重复代码**
3. **表达力强的命名**
4. **最小化抽象**

## 第二章：有意义的命名

\`\`\`
// 不好的命名
let d; // 消逝的时间，以日计

// 好的命名
let daysSinceCreation;
\`\`\`

---

*继续阅读中...*`,
    folderId: 'f2',
    tags: ['t3'],
    createdAt: BASE_TIME - ONE_DAY * 3,
    updatedAt: BASE_TIME - ONE_DAY,
    isFavorite: true,
  },
];

const getInitialState = () => ({
  notes: INITIAL_NOTES,
  folders: INITIAL_FOLDERS,
  tags: INITIAL_TAGS,
  selectedFolderId: null,
  selectedTagId: null,
  selectedNoteId: null,
  searchQuery: '',
  isSearchOpen: false,
  _hasInitialized: true,
});

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...getInitialState(),

      addNote: (note) => {
        const newNote: Note = {
          ...note,
          id: generateId(),
          createdAt: now(),
          updatedAt: now(),
        };
        set((state) => ({
          notes: [newNote, ...state.notes],
          selectedNoteId: newNote.id,
        }));
      },

      updateNote: (id, updates) => {
        set((state) => ({
          notes: state.notes.map((note) =>
            note.id === id ? { ...note, ...updates, updatedAt: now() } : note
          ),
        }));
      },

      deleteNote: (id) => {
        set((state) => {
          const newNotes = state.notes.filter((note) => note.id !== id);
          return {
            notes: newNotes,
            selectedNoteId: state.selectedNoteId === id ? null : state.selectedNoteId,
          };
        });
      },

      selectNote: (id) => set({ selectedNoteId: id }),

      addFolder: (folder) => {
        const newFolder: Folder = {
          ...folder,
          id: generateId(),
          createdAt: now(),
          updatedAt: now(),
        };
        set((state) => ({
          folders: [...state.folders, newFolder],
        }));
      },

      updateFolder: (id, updates) => {
        set((state) => ({
          folders: state.folders.map((folder) =>
            folder.id === id ? { ...folder, ...updates, updatedAt: now() } : folder
          ),
        }));
      },

      deleteFolder: (id) => {
        set((state) => {
          const deleteIds = new Set<string>();
          const collectIds = (parentId: string) => {
            deleteIds.add(parentId);
            state.folders
              .filter((f) => f.parentId === parentId)
              .forEach((f) => collectIds(f.id));
          };
          collectIds(id);

          const newFolders = state.folders.filter((f) => !deleteIds.has(f.id));
          const newNotes = state.notes.map((n) =>
            deleteIds.has(n.folderId || '') ? { ...n, folderId: null } : n
          );

          return {
            folders: newFolders,
            notes: newNotes,
            selectedFolderId: deleteIds.has(state.selectedFolderId || '')
              ? null
              : state.selectedFolderId,
          };
        });
      },

      selectFolder: (id) => set({ selectedFolderId: id, selectedTagId: null }),

      addTag: (tag) => {
        const newTag: Tag = {
          ...tag,
          id: generateId(),
          createdAt: now(),
        };
        set((state) => ({
          tags: [...state.tags, newTag],
        }));
      },

      updateTag: (id, updates) => {
        set((state) => ({
          tags: state.tags.map((tag) =>
            tag.id === id ? { ...tag, ...updates } : tag
          ),
        }));
      },

      deleteTag: (id) => {
        set((state) => ({
          tags: state.tags.filter((t) => t.id !== id),
          notes: state.notes.map((n) => ({
            ...n,
            tags: n.tags.filter((t) => t !== id),
          })),
          selectedTagId: state.selectedTagId === id ? null : state.selectedTagId,
        }));
      },

      selectTag: (id) => set({ selectedTagId: id, selectedFolderId: null }),

      setSearchQuery: (query) => set({ searchQuery: query }),
      setSearchOpen: (isOpen) => set({ isSearchOpen: isOpen }),

      getFilteredNotes: () => {
        const { notes, selectedFolderId, selectedTagId, searchQuery } = get();
        let filtered = [...notes];

        if (selectedFolderId) {
          const getChildFolderIds = (parentId: string): string[] => {
            const children = get()
              .folders.filter((f) => f.parentId === parentId)
              .map((f) => f.id);
            return [parentId, ...children.flatMap(getChildFolderIds)];
          };
          const folderIds = getChildFolderIds(selectedFolderId);
          filtered = filtered.filter((n) => folderIds.includes(n.folderId || ''));
        }

        if (selectedTagId) {
          filtered = filtered.filter((n) => n.tags.includes(selectedTagId));
        }

        if (searchQuery.trim()) {
          const query = searchQuery.toLowerCase();
          filtered = filtered.filter(
            (n) =>
              n.title.toLowerCase().includes(query) ||
              n.content.toLowerCase().includes(query)
          );
        }

        return filtered.sort((a, b) => b.updatedAt - a.updatedAt);
      },
    }),
    {
      name: 'app-storage',
      partialize: (state) => ({
        notes: state.notes,
        folders: state.folders,
        tags: state.tags,
        selectedFolderId: state.selectedFolderId,
        selectedTagId: state.selectedTagId,
        selectedNoteId: state.selectedNoteId,
        _hasInitialized: state._hasInitialized,
      }),
      merge: (persistedState, currentState) => {
        if (persistedState && persistedState._hasInitialized) {
          return { ...currentState, ...persistedState };
        }
        return { ...currentState, ...getInitialState() };
      },
    }
  )
);
