"use client";

import { useEffect, useState } from "react";
import { Save, Loader2, Plus, Trash2, Newspaper, Globe } from "lucide-react";
import toast from "react-hot-toast";
import { ContentData } from "@/types";

export default function NewsPage() {
  const [content, setContent] = useState<ContentData>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/content")
      .then((res) => res.json())
      .then((data: ContentData) => {
        setContent(data);
        setLoading(false);
      })
      .catch(() => {
        toast.error("Failed to load content");
        setLoading(false);
      });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(content),
      });

      if (res.ok) {
        toast.success("News saved successfully!");
      } else {
        toast.error("Failed to save");
      }
    } catch {
      toast.error("Error saving");
    } finally {
      setSaving(false);
    }
  };

  const addNews = () => {
    const news = content.news || [];
    setContent({
      ...content,
      news: [
        ...news,
        { title: "", date: new Date().toISOString().split("T")[0], content: "" },
      ],
    });
  };

  const toggleShowNews = (showNews: boolean) => {
    setContent((prev) => ({ ...prev, showNews }));
  };

  const updateNews = (index: number, field: string, value: string) => {
    const news = [...(content.news || [])];
    news[index] = { ...news[index], [field]: value };
    setContent({ ...content, news });
  };

  const removeNews = (index: number) => {
    const news = [...(content.news || [])];
    news.splice(index, 1);
    setContent({ ...content, news });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  const news = content.news || [];

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-darktext">News & Updates</h1>
          <p className="text-gray-500 mt-1">
            Manage announcements and news items
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={addNews}
            className="flex items-center gap-2 bg-secondary text-primary font-semibold px-5 py-3 rounded-xl hover:bg-secondary/90 transition-colors"
          >
            <Plus className="w-5 h-5" />
            Add News
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 bg-primary text-white font-semibold px-6 py-3 rounded-xl hover:bg-primary/90 transition-colors disabled:opacity-60"
          >
            {saving ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                Save Changes
              </>
            )}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm p-6 mb-8 flex items-center justify-between">
        <div className="flex items-start gap-3">
          <Globe className="w-5 h-5 text-primary mt-0.5" />
          <div>
            <p className="text-sm font-medium text-gray-700">
              Show News Section on Website
            </p>
            <p className="text-xs text-gray-500 mt-0.5">
              When on, a &quot;Latest News&quot; preview appears on the homepage and a
              full News page is available. When off, both are hidden from visitors.
            </p>
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={content.showNews !== false}
          onClick={() => toggleShowNews(content.showNews === false)}
          className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
            content.showNews !== false ? "bg-primary" : "bg-gray-300"
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              content.showNews !== false ? "translate-x-6" : "translate-x-1"
            }`}
          />
        </button>
      </div>

      {news.length === 0 && (
        <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
          <Newspaper className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No news items yet. Click Add News to create one.</p>
        </div>
      )}

      <div className="space-y-5">
        {news.map((item, idx) => (
          <div key={idx} className="bg-white rounded-2xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-secondary bg-secondary/10 px-3 py-1 rounded-full">
                News #{idx + 1}
              </span>
              <button
                onClick={() => removeNews(idx)}
                className="p-2 hover:bg-red-50 rounded-lg transition-colors text-red-500"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Title
                </label>
                <input
                  type="text"
                  value={item.title}
                  onChange={(e) => updateNews(idx, "title", e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                  placeholder="News title"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date
                </label>
                <input
                  type="date"
                  value={item.date}
                  onChange={(e) => updateNews(idx, "date", e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Content
              </label>
              <textarea
                rows={3}
                value={item.content}
                onChange={(e) => updateNews(idx, "content", e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all resize-none"
                placeholder="News content..."
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
        }
