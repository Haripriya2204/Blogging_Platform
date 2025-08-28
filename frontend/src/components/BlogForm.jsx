import { useEffect, useState } from 'react';
import { blogService } from '../services/blogService';
import AppShell from './AppShell';
import { Button, Card, Field, Input, Label } from '../styles/ui';
import RichTextEditor from './RichTextEditor';

export default function BlogForm({ initialBlog, onSuccess }) {
  const [title, setTitle] = useState(initialBlog?.title || '');
  const [content, setContent] = useState(initialBlog?.content || '');
  const [category, setCategory] = useState(initialBlog?.category || '');
  const [tags, setTags] = useState(initialBlog?.tags || []);
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(initialBlog?.imageUrl || null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!imageFile) return;
    const url = URL.createObjectURL(imageFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  const handleTagKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const value = e.currentTarget.value.trim();
      if (value && !tags.includes(value)) setTags([...tags, value]);
      e.currentTarget.value = '';
    }
  };
  const removeTag = (tag) => setTags(tags.filter((t) => t !== tag));

  const onSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    try {
      if (initialBlog?._id) {
        const res = await blogService.updateBlog(initialBlog._id, { title, content, category, tags, imageFile });
        onSuccess?.(res.data?.blog || res);
      } else {
        const res = await blogService.createBlog({ title, content, category, tags, imageFile });
        onSuccess?.(res.data?.blog || res);
        setTitle(''); setContent(''); setCategory(''); setTags([]); setImageFile(null); setPreviewUrl(null);
      }
    } catch (err) { setError(err?.response?.data?.message || 'Failed to save blog'); }
    finally { setIsSubmitting(false); }
  };

  return (
    <AppShell>
      <form onSubmit={onSubmit} style={{ display: 'grid', gap: 14 }}>
        <Card>
          <Field>
            <Label>Title</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Enter blog title" required />
          </Field>
          <Field>
            <Label>Content</Label>
            <div style={{ background: '#fff', border: '1px solid #e6eaf0', borderRadius: 12, overflow: 'hidden' }}>
              <RichTextEditor value={content} onChange={setContent} />
            </div>
          </Field>
          <div style={{ display: 'grid', gap: 12, gridTemplateColumns: '1fr 1fr' }}>
            <Field>
              <Label>Category</Label>
              <Input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="e.g. Technology" />
            </Field>
            <Field>
              <Label>Tags</Label>
              <Input onKeyDown={handleTagKeyDown} placeholder="Press Enter to add tag" />
              {tags.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {tags.map((tag) => (
                    <span key={tag} style={{ padding: '6px 10px', background: '#eef2ff', color: '#3730a3', borderRadius: 999 }}>
                      {tag}
                      <button type="button" onClick={() => removeTag(tag)} style={{ marginLeft: 6, color: '#475569', border: 0, background: 'transparent', cursor: 'pointer' }}>×</button>
                    </span>
                  ))}
                </div>
              )}
            </Field>
          </div>
          <Field>
            <Label>Cover Image</Label>
            <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
            {previewUrl && (<img src={previewUrl} alt="Preview" style={{ marginTop: 10, height: 160, objectFit: 'cover', borderRadius: 12 }} />)}
          </Field>
          {error && (<div style={{ background: '#fee2e2', color: '#991b1b', padding: 10, borderRadius: 8, fontSize: 14 }}>{error}</div>)}
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Saving...' : initialBlog?._id ? 'Update Blog' : 'Publish Blog'}</Button>
          </div>
        </Card>
      </form>
    </AppShell>
  );
}
