import { useEffect } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import styled from 'styled-components';

const Toolbar = styled.div`
  display: flex; flex-wrap: wrap; gap: 8px; padding: 8px; border-bottom: 1px solid #e6eaf0; background: #f8fafc;
  button { border: 1px solid #e6eaf0; background: #fff; padding: 6px 10px; border-radius: 8px; cursor: pointer; }
  button.active { background: #eef2ff; border-color: #c7d2fe; }
`;

const EditorWrap = styled.div`
  .ProseMirror { min-height: 220px; padding: 12px; outline: none; }
  .ProseMirror:focus { box-shadow: 0 0 0 3px rgba(37,99,235,.15); }
`;

export default function RichTextEditor({ value, onChange }) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      Link.configure({ openOnClick: true })
    ],
    content: value || '',
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      onChange?.(html);
    },
  });

  useEffect(() => {
    if (editor && typeof value === 'string' && value !== editor.getHTML()) {
      editor.commands.setContent(value, false);
    }
  }, [value, editor]);

  if (!editor) return <div style={{ padding: 12 }}>Loading editor...</div>;

  const toggle = (cmd) => () => editor.chain().focus()[cmd]().run();

  return (
    <div>
      <Toolbar>
        <button className={editor.isActive('bold') ? 'active' : ''} onClick={toggle('toggleBold')}>Bold</button>
        <button className={editor.isActive('italic') ? 'active' : ''} onClick={toggle('toggleItalic')}>Italic</button>
        <button className={editor.isActive('strike') ? 'active' : ''} onClick={toggle('toggleStrike')}>Strike</button>
        <button onClick={toggle('toggleBulletList')}>• List</button>
        <button onClick={toggle('toggleOrderedList')}>1. List</button>
        <button onClick={() => editor.chain().focus().setHeading({ level: 1 }).run()}>H1</button>
        <button onClick={() => editor.chain().focus().setHeading({ level: 2 }).run()}>H2</button>
        <button onClick={() => editor.chain().focus().setHeading({ level: 3 }).run()}>H3</button>
        <button onClick={() => {
          const url = window.prompt('Enter URL');
          if (!url) return;
          editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
        }}>Link</button>
        <button onClick={() => editor.chain().focus().unsetLink().run()}>Unlink</button>
        <button onClick={() => editor.chain().focus().toggleCodeBlock().run()}>Code</button>
        <button onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}>Clear</button>
      </Toolbar>
      <EditorWrap>
        <EditorContent editor={editor} />
      </EditorWrap>
    </div>
  );
}
