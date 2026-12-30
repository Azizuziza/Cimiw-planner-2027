import { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Download,
  Flower2,
  Heart,
  ImagePlus,
  Leaf,
  Maximize2,
  Moon,
  Plus,
  Sparkles,
  Star,
  Sun,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { DREAM_CARD_PALETTES } from '../../data/initialData';
import { downloadDreamboardImage } from '../../lib/exportCanvas';
import { compressImageFile, makeId } from '../../lib/format';
import type { DreamCategory, DreamItem, ThemeId } from '../../types/app';

const CATEGORIES: DreamCategory[] = [
  'Career',
  'Travel',
  'Home',
  'Wellness',
  'Style',
  'Love',
  'Finance',
  'Growth',
];

const SYMBOL_MAP = {
  sun: Sun,
  leaf: Leaf,
  star: Star,
  heart: Heart,
  moon: Moon,
  compass: Compass,
  flower: Flower2,
  spark: Sparkles,
};

interface DreamboardViewProps {
  items: DreamItem[];
  theme: ThemeId;
  nickname: string;
  onChange: (next: DreamItem[]) => void;
}

export function DreamboardView({ items, theme, nickname, onChange }: DreamboardViewProps) {
  const [filter, setFilter] = useState<'All' | DreamCategory>('All');
  const [dragId, setDragId] = useState<string | null>(null);
  const [editing, setEditing] = useState<DreamItem | null>(null);
  const [exporting, setExporting] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [carouselIdx, setCarouselIdx] = useState(0);

  const replaceInputRef = useRef<HTMLInputElement>(null);
  const addInputRef = useRef<HTMLInputElement>(null);
  const [replaceTargetId, setReplaceTargetId] = useState<string | null>(null);

  const sortedItems = useMemo(
    () => [...items].sort((a, b) => a.order - b.order),
    [items],
  );

  const visibleItems = useMemo(
    () => (filter === 'All' ? sortedItems : sortedItems.filter((i) => i.category === filter)),
    [sortedItems, filter],
  );

  const safeCarouselIdx = visibleItems.length > 0 ? carouselIdx % visibleItems.length : 0;

  const handleAddCard = (imageUrl?: string) => {
    const newItem: DreamItem = {
      id: makeId('dream'),
      title: imageUrl ? 'New Dream Photo' : 'New 2027 Intention',
      caption: 'Tap edit to write what this dream means to you.',
      category: filter === 'All' ? 'Growth' : filter,
      imageUrl,
      paletteIndex: items.length % DREAM_CARD_PALETTES.length,
      size: 'md',
      order: items.length,
      accentSymbol: 'star',
    };
    onChange([...items, newItem]);
    setEditing(newItem);
  };

  const handleFileAdd = async (file: File | undefined) => {
    if (!file) return;
    setUploadError(null);
    try {
      const dataUrl = await compressImageFile(file, 900, 0.78);
      handleAddCard(dataUrl);
    } catch {
      setUploadError('Could not read that image. Please try a JPG, PNG, or WebP photo.');
    }
  };

  const handleFileReplace = async (file: File | undefined) => {
    if (!file || !replaceTargetId) return;
    setUploadError(null);
    try {
      const dataUrl = await compressImageFile(file, 900, 0.78);
      onChange(
        items.map((it) => (it.id === replaceTargetId ? { ...it, imageUrl: dataUrl } : it)),
      );
      if (editing && editing.id === replaceTargetId) {
        setEditing({ ...editing, imageUrl: dataUrl });
      }
    } catch {
      setUploadError('Could not replace image. Please try another photo file.');
    } finally {
      setReplaceTargetId(null);
    }
  };

  const handleDelete = (id: string) => {
    const next = items
      .filter((i) => i.id !== id)
      .sort((a, b) => a.order - b.order)
      .map((i, idx) => ({ ...i, order: idx }));
    onChange(next);
    if (editing?.id === id) setEditing(null);
  };

  const handleCycleSize = (id: string) => {
    const nextMap = { sm: 'md', md: 'lg', lg: 'sm' } as const;
    onChange(items.map((i) => (i.id === id ? { ...i, size: nextMap[i.size] } : i)));
  };

  const reorder = (sourceId: string, targetId: string) => {
    if (sourceId === targetId) return;
    const list = [...sortedItems];
    const fromIdx = list.findIndex((i) => i.id === sourceId);
    const toIdx = list.findIndex((i) => i.id === targetId);
    if (fromIdx === -1 || toIdx === -1) return;
    const [moved] = list.splice(fromIdx, 1);
    list.splice(toIdx, 0, moved);
    onChange(list.map((it, idx) => ({ ...it, order: idx })));
  };

  const nudgeOrder = (id: string, dir: -1 | 1) => {
    const idx = sortedItems.findIndex((i) => i.id === id);
    const target = sortedItems[idx + dir];
    if (!target) return;
    reorder(id, target.id);
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      await downloadDreamboardImage(sortedItems, nickname, theme);
    } finally {
      setExporting(false);
    }
  };

  const saveEdit = () => {
    if (!editing) return;
    onChange(items.map((i) => (i.id === editing.id ? editing : i)));
    setEditing(null);
  };

  const renderCardFrame = (item: DreamItem, idx: number) => {
    const pal = DREAM_CARD_PALETTES[item.paletteIndex % DREAM_CARD_PALETTES.length];
    const Sym = SYMBOL_MAP[item.accentSymbol] || Star;
    const colSpan =
      theme === 'elegant'
        ? item.size === 'lg'
          ? 'sm:col-span-2 lg:col-span-2'
          : ''
        : item.size === 'lg'
          ? 'sm:col-span-2'
          : item.size === 'md'
            ? ''
            : '';

    const rotateStyle =
      theme === 'feminine'
        ? `${idx % 3 === 0 ? '-rotate-[0.9deg]' : idx % 3 === 1 ? 'rotate-[0.8deg]' : 'rotate-0'}`
        : theme === 'pastel'
          ? `${idx % 2 === 0 ? '-rotate-[1.2deg]' : 'rotate-[1.2deg]'} pastel-sway`
          : '';

    return (
      <article
        key={item.id}
        draggable
        onDragStart={() => setDragId(item.id)}
        onDragOver={(e) => e.preventDefault()}
        onDrop={() => {
          if (dragId) reorder(dragId, item.id);
          setDragId(null);
        }}
        className={`group relative flex flex-col cursor-grab active:cursor-grabbing transition-transform hover:scale-[1.01] ${colSpan} ${rotateStyle}`}
      >
        {/* Washi tape for Feminine Journal */}
        {theme === 'feminine' && (
          <div className="tape-strip absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 h-5 w-16 -rotate-2 rounded-[2px]" />
        )}

        {/* Polaroid clip & string pin for Soft Pastel */}
        {theme === 'pastel' && (
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 w-3 h-5 rounded-sm bg-[#F4D6C1] border border-[#D8B29A] shadow-xs" />
        )}

        <div
          className={`relative overflow-hidden h-full flex flex-col ${
            theme === 'cute'
              ? 'cute-cloud-frame border-2 bg-white p-2 shadow-sm'
              : theme === 'pastel'
                ? 'rounded-lg bg-white p-2.5 pb-4 shadow-md border border-[#DCEBF7]'
                : theme === 'luxury'
                  ? 'luxury-shimmer-frame p-[2px]'
                  : theme === 'feminine'
                    ? 'rounded bg-[#FFFDF9] p-2 pb-3 shadow-md border border-[#E5CFD1]'
                    : 'border border-[#D5DDD6] bg-white'
          }`}
          style={{
            borderColor: theme === 'cute' ? 'var(--border)' : undefined,
          }}
        >
          <div className={theme === 'luxury' ? 'bg-[#17101C] h-full flex flex-col' : 'h-full flex flex-col'}>
            <div
              className={`relative w-full overflow-hidden ${
                item.size === 'lg' ? 'aspect-[16/10]' : item.size === 'md' ? 'aspect-[4/3]' : 'aspect-square'
              } ${theme === 'cute' ? 'rounded-[26px]' : theme === 'pastel' ? 'rounded-md' : ''}`}
            >
              {item.imageUrl ? (
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div
                  className="h-full w-full p-5 flex flex-col items-center justify-center text-center"
                  style={{ backgroundColor: pal.bg, color: pal.fg }}
                >
                  <Sym className="w-6 h-6 mb-2.5 opacity-80" style={{ color: pal.accent }} />
                  <h3 className="font-heading text-lg font-semibold leading-snug">{item.title}</h3>
                  <p className="mt-1.5 text-xs opacity-80 line-clamp-2 max-w-[200px]">{item.caption}</p>
                </div>
              )}

              {/* Hover / focus action toolbar */}
              <div className="absolute top-2 right-2 z-20 flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setReplaceTargetId(item.id);
                    replaceInputRef.current?.click();
                  }}
                  className="w-8 h-8 rounded-full bg-black/65 text-white flex items-center justify-center cursor-pointer"
                  title="Replace photo"
                  aria-label={`Replace photo for ${item.title}`}
                >
                  <Upload className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleCycleSize(item.id);
                  }}
                  className="w-8 h-8 rounded-full bg-black/65 text-white flex items-center justify-center cursor-pointer"
                  title="Resize card"
                  aria-label={`Resize ${item.title}`}
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(item.id);
                  }}
                  className="w-8 h-8 rounded-full bg-rose-700/85 text-white flex items-center justify-center cursor-pointer"
                  title="Delete card"
                  aria-label={`Delete ${item.title}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Caption strip */}
            <div className="pt-2.5 px-1.5 pb-1 flex items-start justify-between gap-2">
              <button
                type="button"
                onClick={() => setEditing(item)}
                className="text-left min-w-0 flex-1 cursor-pointer"
              >
                <div className="text-xs font-semibold truncate" style={{ color: 'var(--text)' }}>
                  {item.title}
                </div>
                <div className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                  {item.category} · {item.caption}
                </div>
              </button>
              <div className="flex items-center gap-0.5 shrink-0">
                <button
                  type="button"
                  onClick={() => nudgeOrder(item.id, -1)}
                  className="w-6 h-6 rounded flex items-center justify-center opacity-50 hover:opacity-100 cursor-pointer"
                  aria-label="Move earlier"
                >
                  <ArrowLeft className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => nudgeOrder(item.id, 1)}
                  className="w-6 h-6 rounded flex items-center justify-center opacity-50 hover:opacity-100 cursor-pointer"
                  aria-label="Move later"
                >
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="space-y-6">
      {/* Hidden file inputs */}
      <input
        ref={addInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          handleFileAdd(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
      <input
        ref={replaceInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          handleFileReplace(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b" style={{ borderColor: 'var(--border)' }}>
        <div>
          <h1 className="font-display text-4xl sm:text-5xl leading-tight" style={{ color: 'var(--text)' }}>
            2027 Dreamboard
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
            {items.length} cards · Drag or use arrows to reorder · Tap any card to edit, replace, or resize
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => addInputRef.current?.click()}
            className="theme-btn-primary px-4 py-2.5 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer min-h-[42px]"
          >
            <ImagePlus className="w-4 h-4" /> Upload photo
          </button>
          <button
            type="button"
            onClick={() => handleAddCard()}
            className="theme-btn-secondary px-4 py-2.5 text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer min-h-[42px]"
          >
            <Plus className="w-4 h-4" /> Add card
          </button>
          <button
            type="button"
            onClick={handleExport}
            disabled={exporting}
            className="theme-btn-secondary px-4 py-2.5 text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer min-h-[42px] disabled:opacity-60"
          >
            <Download className="w-4 h-4" /> {exporting ? 'Saving...' : 'Download PNG'}
          </button>
        </div>
      </div>

      {uploadError && (
        <p className="text-xs text-rose-600" role="alert">
          {uploadError}
        </p>
      )}

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {(['All', ...CATEGORIES] as const).map((cat) => {
          const active = filter === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setFilter(cat);
                setCarouselIdx(0);
              }}
              className="px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer border transition-colors"
              style={{
                borderRadius: 'var(--radius-btn)',
                borderColor: active ? 'var(--accent)' : 'var(--border)',
                backgroundColor: active ? 'var(--accent)' : 'transparent',
                color: active ? 'var(--accent-contrast)' : 'var(--text)',
              }}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Luxury Theme Special: Museum Carousel Spotlight */}
      {theme === 'luxury' && visibleItems.length > 0 && (
        <section className="py-4 flex flex-col items-center gap-4">
          <div className="luxury-shimmer-frame p-[3px] w-full max-w-xl">
            <div className="bg-[#160F1C] p-3">
              {visibleItems[safeCarouselIdx].imageUrl ? (
                <img
                  src={visibleItems[safeCarouselIdx].imageUrl}
                  alt={visibleItems[safeCarouselIdx].title}
                  className="w-full aspect-[4/3] object-cover"
                />
              ) : (
                <div className="w-full aspect-[4/3] flex flex-col items-center justify-center p-8 text-center bg-[#211728] text-[#F6EFE6]">
                  <h3 className="font-display text-3xl tracking-wider text-[#E4C585]">
                    {visibleItems[safeCarouselIdx].title}
                  </h3>
                  <p className="mt-2 text-sm text-[#C2B1C7] max-w-sm">
                    {visibleItems[safeCarouselIdx].caption}
                  </p>
                </div>
              )}
              <div className="pt-3 flex items-center justify-between text-xs tracking-wider uppercase text-[#D4AF6A]">
                <span>{visibleItems[safeCarouselIdx].category}</span>
                <span className="font-mono-num">
                  {safeCarouselIdx + 1} / {visibleItems.length}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setCarouselIdx((i) => (i - 1 + visibleItems.length) % visibleItems.length)}
              className="theme-btn-secondary w-11 h-11 flex items-center justify-center cursor-pointer"
              aria-label="Previous dream"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setEditing(visibleItems[safeCarouselIdx])}
              className="theme-btn-secondary px-5 py-2.5 text-xs tracking-widest uppercase cursor-pointer min-h-[42px]"
            >
              Edit Frame
            </button>
            <button
              type="button"
              onClick={() => setCarouselIdx((i) => (i + 1) % visibleItems.length)}
              className="theme-btn-secondary w-11 h-11 flex items-center justify-center cursor-pointer"
              aria-label="Next dream"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {/* Hanging string decoration for Soft Pastel */}
      {theme === 'pastel' && (
        <div className="w-full h-[2px] rounded-full opacity-60" style={{ backgroundColor: '#9AC0DE' }} aria-hidden="true" />
      )}

      {/* Dreamboard Grid */}
      <div
        className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 ${
          theme === 'elegant' ? 'gap-6' : 'gap-5'
        } auto-rows-fr`}
      >
        {visibleItems.map((item, idx) => renderCardFrame(item, idx))}
      </div>

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4" onClick={() => setEditing(null)}>
          <div className="theme-card w-full max-w-md p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-xl font-semibold" style={{ color: 'var(--text)' }}>
                Edit Dream Card
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="w-9 h-9 flex items-center justify-center rounded-full cursor-pointer hover:bg-black/5" aria-label="Close">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Title</label>
                <input
                  type="text"
                  maxLength={60}
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="theme-input w-full px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Caption</label>
                <textarea
                  rows={2}
                  maxLength={180}
                  value={editing.caption}
                  onChange={(e) => setEditing({ ...editing, caption: e.target.value })}
                  className="theme-input w-full px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Category</label>
                  <select
                    value={editing.category}
                    onChange={(e) => setEditing({ ...editing, category: e.target.value as DreamCategory })}
                    className="theme-input w-full px-3 py-2.5 text-sm"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Size</label>
                  <select
                    value={editing.size}
                    onChange={(e) => setEditing({ ...editing, size: e.target.value as DreamItem['size'] })}
                    className="theme-input w-full px-3 py-2.5 text-sm"
                  >
                    <option value="sm">Small</option>
                    <option value="md">Medium</option>
                    <option value="lg">Wide</option>
                  </select>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setReplaceTargetId(editing.id);
                    replaceInputRef.current?.click();
                  }}
                  className="theme-btn-secondary px-3.5 py-2 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" /> {editing.imageUrl ? 'Replace photo' : 'Upload photo'}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(editing.id)}
                  className="px-3.5 py-2 text-xs font-medium rounded-lg border border-rose-300 text-rose-600 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditing(null)} className="theme-btn-secondary px-4 py-2 text-sm cursor-pointer">
                Cancel
              </button>
              <button type="button" onClick={saveEdit} className="theme-btn-primary px-5 py-2 text-sm font-semibold cursor-pointer">
                Save changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
