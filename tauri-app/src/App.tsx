import { useEffect } from 'react';
import { Header } from '@/components/Header';
import { FolderTree } from '@/components/FolderTree';
import { NoteList } from '@/components/NoteList';
import { MarkdownEditor } from '@/components/MarkdownEditor';
import { SearchModal } from '@/components/SearchModal';
import { ResizablePanel } from '@/components/ResizablePanel';
import { useThemeStore } from '@/store/themeStore';
import { useAppStore } from '@/store/appStore';
import { usePanelStore } from '@/store/panelStore';
import './App.css';

function App() {
  const { theme } = useThemeStore();
  const { notes, selectedNoteId } = useAppStore();
  const { sizes, setSizes } = usePanelStore();

  // 初始化主题
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  // 获取当前选中的笔记
  const selectedNote = notes.find((n) => n.id === selectedNoteId) || null;

  return (
    <div className="h-screen w-screen flex flex-col bg-background text-foreground">
      {/* 顶部导航栏 */}
      <Header />

      {/* 主内容区域 - 三栏布局 */}
      <div className="flex-1 flex overflow-hidden">
        {/* 第一栏：文件夹树 */}
        <ResizablePanel
          defaultSize={sizes.folder}
          minSize={200}
          maxSize={400}
          onResize={(size) => setSizes({ folder: size })}
          className="border-r"
        >
          <FolderTree />
        </ResizablePanel>

        {/* 第二栏：笔记列表 */}
        <ResizablePanel
          defaultSize={sizes.list}
          minSize={250}
          maxSize={500}
          onResize={(size) => setSizes({ list: size })}
          className="border-r"
        >
          <NoteList />
        </ResizablePanel>

        {/* 第三栏：编辑器 */}
        <div className="flex-1 overflow-hidden">
          <MarkdownEditor note={selectedNote} />
        </div>
      </div>

      {/* 搜索模态框 */}
      <SearchModal />
    </div>
  );
}

export default App;
