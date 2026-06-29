import React, { Suspense, lazy } from 'react';
import { useIsMobile } from '../hooks/useMediaQuery';
import EditorSkeleton from './EditorSkeleton';

const Editor = lazy(() => import('@monaco-editor/react'));

export default function CodeEditor({ code, onChange, language = 'javascript' }) {
    const isMobile = useIsMobile();

    const commonOptions = {
        fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
        fontWeight: '500',
        minimap: { enabled: false },
        padding: { top: 20, bottom: 20 },
        scrollBeyondLastLine: false,
        wordWrap: 'on',
        lineNumbers: 'on',
        renderLineHighlight: 'all',
        cursorBlinking: 'smooth',
        smoothScrolling: true,
        bracketPairColorization: { enabled: true },
        automaticLayout: true,
        lineHeight: 1.6,
        letterSpacing: 0.5,
    };

    const mobileOptions = {
        ...commonOptions,
        fontSize: 16,
        folding: false,
        glyphMargin: false,
        lineDecorationsWidth: 5,
        lineNumbersMinChars: 3,
        scrollbar: {
            verticalScrollbarSize: 10,
            horizontalScrollbarSize: 10,
        },
    };

    const desktopOptions = {
        ...commonOptions,
        fontSize: 15,
        glyphMargin: true,
        folding: true,
    };

    // Callback when editor is mounted to set custom themes/styles
    const handleEditorDidMount = (editor, monaco) => {
        // Define a custom theme that matches the Nebula theme
        monaco.editor.defineTheme('sentience-dark', {
            base: 'vs-dark',
            inherit: true,
            rules: [
                { token: 'comment', foreground: '6272a4', fontStyle: 'italic' },
                { token: 'keyword', foreground: 'bd93f9' },
                { token: 'string', foreground: '50fa7b' },
                { token: 'type', foreground: '8be9fd' },
                { token: 'function', foreground: 'ff79c6' },
            ],
            colors: {
                'editor.background': '#050510',
                'editor.foreground': '#f8fafc',
                'editorLineNumber.foreground': '#475569',
                'editorLineNumber.activeForeground': '#8b5cf6',
                'editor.lineHighlightBackground': '#1e1e3f33',
                'editor.selectionBackground': '#8b5cf644',
                'editorIndentGuide.background': '#1e1e3f',
            }
        });
        monaco.editor.setTheme('sentience-dark');
    };

    return (
        <div className="h-full w-full bg-[#050510] relative">
            <Suspense fallback={<EditorSkeleton />}>
                <Editor
                    height="100%"
                    language={language}
                    value={code}
                    onChange={(value) => onChange(value || '')}
                    onMount={handleEditorDidMount}
                    theme="vs-dark" // Fallback; set specifically in onMount
                    options={isMobile ? mobileOptions : desktopOptions}
                />
            </Suspense>
        </div>
    );
}
