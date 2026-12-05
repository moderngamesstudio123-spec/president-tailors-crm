"use client";

import { useState, useRef, useEffect } from "react";
import { Mic, Square, Send, Trash2, MessageSquare, Volume2 } from "lucide-react";

export interface NoteItem {
  id: string;
  text: string | null;
  audioUrl: string | null;
  audioDuration: number | null;
  garmentTag: string | null;
  createdAt: string;
}

interface NotesPanelProps {
  memberId: string;
  notes: NoteItem[];
  onRefresh: () => void;
}

export default function NotesPanel({ memberId, notes, onRefresh }: NotesPanelProps) {
  const [text, setText] = useState("");
  const [garmentTag, setGarmentTag] = useState("GENERAL");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  async function startRecording() {
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        if (timerRef.current) clearInterval(timerRef.current);
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        await uploadVoiceNote(blob, seconds);
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setSeconds(0);
      setRecording(true);
      timerRef.current = setInterval(() => {
        setSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setError("Microphone access nahi mila. Browser permission allow karein.");
    }
  }

  function stopRecording() {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      setRecording(false);
      mediaRecorderRef.current.stop();
    }
  }

  async function uploadVoiceNote(blob: Blob, duration: number) {
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("memberId", memberId);
      formData.append("audio", blob, "voice-note.webm");
      formData.append("audioDuration", String(duration));
      formData.append("garmentTag", garmentTag);
      if (text.trim()) {
        formData.append("text", text.trim());
      }

      const res = await fetch("/api/notes", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) {
        const d = await res.json();
        setError(d.error ?? "Voice note save nahi ho paya");
        return;
      }
      setText("");
      setSeconds(0);
      onRefresh();
    } catch {
      setError("Network error while saving voice note");
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveTextNote(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    setError("");
    setSaving(true);
    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          memberId,
          text: text.trim(),
          garmentTag,
        }),
      });
      if (!res.ok) {
        const d = await res.json();
        setError(d.error ?? "Failed to save note");
        return;
      }
      setText("");
      onRefresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteNote(noteId: string) {
    const res = await fetch(`/api/notes/${noteId}`, { method: "DELETE" });
    if (res.ok) onRefresh();
  }

  function formatDuration(sec: number) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-indigo-600" />
          Tailor Notes (Voice & Text)
        </h3>
        <select
          value={garmentTag}
          onChange={(e) => setGarmentTag(e.target.value)}
          className="text-xs font-semibold bg-slate-100 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700"
        >
          <option value="GENERAL">General</option>
          <option value="SHIRT">Shirt</option>
          <option value="PANT">Pant</option>
          <option value="KURTA">Kurta</option>
          <option value="COAT">Coat</option>
        </select>
      </div>

      {/* Input & Voice Recorder */}
      <form onSubmit={handleSaveTextNote} className="space-y-3">
        <textarea
          rows={2}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Special instruction likhein (e.g. Collar stiff rakhna, white button lagana)..."
          className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          {!recording ? (
            <button
              type="button"
              onClick={startRecording}
              disabled={saving}
              className="inline-flex items-center gap-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-sm font-semibold px-3.5 py-2 rounded-xl transition cursor-pointer"
            >
              <Mic className="w-4 h-4" />
              Record Voice Note
            </button>
          ) : (
            <button
              type="button"
              onClick={stopRecording}
              className="inline-flex items-center gap-2 bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold px-3.5 py-2 rounded-xl animate-pulse cursor-pointer"
            >
              <Square className="w-4 h-4 fill-current" />
              Stop & Save ({formatDuration(seconds)})
            </button>
          )}

          <button
            type="submit"
            disabled={saving || !text.trim() || recording}
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-semibold px-4 py-2 rounded-xl transition cursor-pointer"
          >
            <Send className="w-4 h-4" />
            Save Text Note
          </button>
        </div>

        {error && <p className="text-xs text-rose-600 font-medium">{error}</p>}
      </form>

      {/* Notes List */}
      <div className="space-y-2.5 pt-2 border-t border-slate-100">
        {notes.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-3">
            Abhi koi voice ya text note nahi hai.
          </p>
        ) : (
          notes.map((note) => (
            <div
              key={note.id}
              className="bg-slate-50 rounded-xl border border-slate-200 p-3 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {note.garmentTag && (
                    <span className="text-[11px] font-bold uppercase bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded">
                      {note.garmentTag}
                    </span>
                  )}
                  <span className="text-xs text-slate-400">
                    {new Date(note.createdAt).toLocaleString("en-IN", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
                <button
                  onClick={() => handleDeleteNote(note.id)}
                  className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                  aria-label="Delete note"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {note.text && (
                <p className="text-sm text-slate-800 whitespace-pre-wrap">{note.text}</p>
              )}

              {note.audioUrl && (
                <div className="flex items-center gap-2 bg-white p-2 rounded-lg border border-slate-200">
                  <Volume2 className="w-4 h-4 text-rose-600 shrink-0" />
                  <audio controls src={note.audioUrl} className="w-full h-8" />
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
