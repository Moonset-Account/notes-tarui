import React, { useState } from 'react';
import { ChevronRight, ChevronDown, Folder, FolderOpen, Plus, Trash2, Edit3 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/store/appStore';
import { Folder as FolderType } from '@/types';

interface FolderTreeNodeProps {
  folder: FolderType;
  level: number;
  allFolders: FolderType[];
  onToggle: (id: string) => void;
  expandedFolders: Set<string>;
}

const FolderTreeNode: React.FC<FolderTreeNodeProps> = ({
  folder,
  level,
  allFolders,
  onToggle,
  expandedFolders,
}) => {
  const { selectedFolderId, selectFolder, updateFolder, deleteFolder, addFolder } = useAppStore();
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(folder.name);
  const [showContextMenu, setShowContextMenu] = useState(false);

  const childFolders = allFolders.filter((f) => f.parentId === folder.id);
  const hasChildren = childFolders.length > 0;
  const isExpanded = expandedFolders.has(folder.id);
  const isSelected = selectedFolderId === folder.id;

  const handleSelect = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isEditing) {
      selectFolder(folder.id);
    }
  };

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggle(folder.id);
  };

  const handleDoubleClick = () => {
    setIsEditing(true);
    setEditName(folder.name);
  };

  const handleEditSubmit = () => {
    if (editName.trim() && editName !== folder.name) {
      updateFolder(folder.id, { name: editName.trim() });
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleEditSubmit();
    } else if (e.key === 'Escape') {
      setIsEditing(false);
      setEditName(folder.name);
    }
  };

  const handleAddSubfolder = () => {
    addFolder({ name: '新文件夹', parentId: folder.id });
    setShowContextMenu(false);
  };

  const handleDelete = () => {
    if (confirm(`确定要删除文件夹 "${folder.name}" 及其所有子文件夹吗？`)) {
      deleteFolder(folder.id);
    }
    setShowContextMenu(false);
  };

  return (
    <div>
      <div
        className={cn(
          'flex items-center gap-1 px-2 py-1.5 cursor-pointer rounded transition-colors group',
          isSelected
            ? 'bg-primary/10 text-primary'
            : 'hover:bg-accent hover:text-accent-foreground'
        )}
        style={{ paddingLeft: `${level * 16 + 8}px` }}
        onClick={handleSelect}
        onDoubleClick={handleDoubleClick}
        onContextMenu={(e) => {
          e.preventDefault();
          setShowContextMenu(true);
        }}
      >
        <button
          onClick={handleToggle}
          className={cn(
            'p-0.5 rounded hover:bg-accent transition-colors',
            !hasChildren && 'opacity-0 pointer-events-none'
          )}
        >
          {isExpanded ? (
            <ChevronDown className="w-4 h-4" />
          ) : (
            <ChevronRight className="w-4 h-4" />
          )}
        </button>
        {isExpanded ? (
          <FolderOpen className="w-4 h-4 text-yellow-500" />
        ) : (
          <Folder className="w-4 h-4 text-yellow-500" />
        )}
        {isEditing ? (
          <input
            type="text"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            onBlur={handleEditSubmit}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-transparent border border-primary rounded px-1 py-0.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            autoFocus
            onClick={(e) => e.stopPropagation()}
          />
        ) : (
          <span className="flex-1 text-sm truncate">{folder.name}</span>
        )}
        {!isEditing && (
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleAddSubfolder();
              }}
              className="p-1 hover:bg-accent rounded transition-colors"
              title="添加子文件夹"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsEditing(true);
                setEditName(folder.name);
              }}
              className="p-1 hover:bg-accent rounded transition-colors"
              title="重命名"
            >
              <Edit3 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleDelete();
              }}
              className="p-1 hover:bg-destructive/10 hover:text-destructive rounded transition-colors"
              title="删除"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
      {isExpanded && hasChildren && (
        <div>
          {childFolders.map((child) => (
            <FolderTreeNode
              key={child.id}
              folder={child}
              level={level + 1}
              allFolders={allFolders}
              onToggle={onToggle}
              expandedFolders={expandedFolders}
            />
          ))}
        </div>
      )}
      {showContextMenu && (
        <div
          className="fixed inset-0 z-50"
          onClick={() => setShowContextMenu(false)}
        >
          <div className="absolute mt-1 w-48 bg-background border rounded-md shadow-lg py-1 z-50">
            <button
              onClick={handleAddSubfolder}
              className="w-full px-4 py-2 text-left text-sm hover:bg-accent flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              添加子文件夹
            </button>
            <button
              onClick={() => {
                setIsEditing(true);
                setShowContextMenu(false);
              }}
              className="w-full px-4 py-2 text-left text-sm hover:bg-accent flex items-center gap-2"
            >
              <Edit3 className="w-4 h-4" />
              重命名
            </button>
            <button
              onClick={handleDelete}
              className="w-full px-4 py-2 text-left text-sm hover:bg-destructive/10 hover:text-destructive flex items-center gap-2 text-destructive"
            >
              <Trash2 className="w-4 h-4" />
              删除
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export const FolderTree: React.FC = () => {
  const { folders, selectedFolderId, selectFolder, addFolder } = useAppStore();
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());

  const rootFolders = folders.filter((f) => f.parentId === null);

  const handleToggle = (id: string) => {
    setExpandedFolders((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleAddRootFolder = () => {
    addFolder({ name: '新文件夹', parentId: null });
  };

  return (
    <div className="flex flex-col h-full bg-background">
      <div className="flex items-center justify-between px-3 py-2 border-b">
        <h2 className="font-semibold text-sm">文件夹</h2>
        <button
          onClick={handleAddRootFolder}
          className="p-1.5 hover:bg-accent rounded transition-colors"
          title="新建文件夹"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto py-1">
        <div
          className={cn(
            'flex items-center gap-2 px-3 py-1.5 cursor-pointer rounded transition-colors mx-1',
            selectedFolderId === null
              ? 'bg-primary/10 text-primary'
              : 'hover:bg-accent hover:text-accent-foreground'
          )}
          onClick={() => selectFolder(null)}
        >
          <Folder className="w-4 h-4 text-gray-500" />
          <span className="text-sm">全部笔记</span>
        </div>
        {rootFolders.map((folder) => (
          <FolderTreeNode
            key={folder.id}
            folder={folder}
            level={0}
            allFolders={folders}
            onToggle={handleToggle}
            expandedFolders={expandedFolders}
          />
        ))}
      </div>
    </div>
  );
};
