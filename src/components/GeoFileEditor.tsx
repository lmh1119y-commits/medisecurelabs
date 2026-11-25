'use client';

import React, { useState, useEffect } from 'react';

type GeoFileType = 'llms.txt' | 'llms-full.txt' | 'robots.txt';

export default function GeoFileEditor() {
  const [activeFile, setActiveFile] = useState<GeoFileType>('llms.txt');
  const [content, setContent] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [previewMode, setPreviewMode] = useState<boolean>(false);

  const fetchFile = async (fileName: GeoFileType) => {
    setLoading(true);
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/geo/files?file=${fileName}`);
      const data = await res.json();
      if (res.ok) {
        setContent(data.content);
      } else {
        setStatusMsg({ type: 'error', text: data.error || '파일 로드 실패' });
      }
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFile(activeFile);
  }, [activeFile]);

  const handleSave = async () => {
    setSaving(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/geo/files', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ file: activeFile, content }),
      });
      const data = await res.json();
      if (res.ok) {
        setStatusMsg({ type: 'success', text: data.message });
      } else {
        setStatusMsg({ type: 'error', text: data.error });
      }
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-[#070D1F] border border-slate-800 rounded-xl p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div className="flex items-center space-x-2">
          {(['llms.txt', 'llms-full.txt', 'robots.txt'] as GeoFileType[]).map((fileName) => (
            <button
              key={fileName}
              onClick={() => setActiveFile(fileName)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
                activeFile === fileName
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                  : 'bg-slate-800/80 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              /{fileName}
            </button>
          ))}
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setPreviewMode(!previewMode)}
            className="px-3 py-1.5 rounded-lg text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
          >
            {previewMode ? '에디터 편집 모드' : '마크다운 미리보기'}
          </button>
          <button
            onClick={handleSave}
            disabled={saving || loading}
            className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors disabled:opacity-50"
          >
            {saving ? '저장 및 검증 중...' : '실시간 저장'}
          </button>
        </div>
      </div>

      {statusMsg && (
        <div
          className={`p-3 rounded-lg text-xs font-medium ${
            statusMsg.type === 'success'
              ? 'bg-emerald-950/40 text-emerald-300 border border-emerald-600/40'
              : 'bg-red-950/40 text-red-300 border border-red-600/40'
          }`}
        >
          {statusMsg.text}
        </div>
      )}

      {loading ? (
        <div className="py-12 text-center text-xs text-slate-400">파일을 불러오는 중...</div>
      ) : previewMode ? (
        <div className="bg-[#0A122A] border border-slate-800 rounded-lg p-4 font-mono text-xs text-slate-300 whitespace-pre-wrap max-h-[380px] overflow-y-auto">
          {content}
        </div>
      ) : (
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={14}
          className="w-full bg-[#0A122A] border border-slate-700/80 rounded-lg p-4 font-mono text-xs text-slate-200 focus:outline-none focus:border-blue-500 leading-relaxed"
          placeholder="파일 내용을 입력하십시오..."
        />
      )}

      <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
        <span>대상: public/{activeFile}</span>
        <span className="text-emerald-400">보안 가드레일 정적 스캐너 자동 연동됨</span>
      </div>
    </div>
  );
}
