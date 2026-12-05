import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api.js";
import Dialog from "../ui/Dialog.jsx";
import Input from "../ui/Input.jsx";
import Button from "../ui/Button.jsx";

export default function ManualAnalysisModal({ isOpen, onClose }) {
  const [filename, setFilename] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!filename.trim() || !content.trim()) {
      setError("Please provide both a filename and code content.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const { data } = await api.post("/analysis/manual", {
        filename: filename.trim(),
        content,
      });
      onClose();
      navigate(`/scan/${data.analysis.id}`);
    } catch (err) {
      setError(err?.response?.data?.message || "Analysis failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title="Manual Code Analysis"
      description="Paste a source file to run static analysis and AI review."
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            variant="primary"
            loading={loading}
            disabled={!filename.trim() || !content.trim()}
            onClick={handleSubmit}
          >
            {loading ? "Analyzing..." : "Run Analysis"}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="px-3 py-2 text-xs rounded-[var(--radius-sm)] border border-[var(--danger-border)] bg-[var(--danger-bg)] text-[var(--danger)]">
            {error}
          </div>
        )}

        <Input
          label="Filename"
          value={filename}
          onChange={(e) => {
            setFilename(e.target.value);
            if (error) setError("");
          }}
          placeholder="e.g. authController.js"
        />

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-[var(--text-secondary)]">
            Code Content
          </label>
          <textarea
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              if (error) setError("");
            }}
            placeholder="Paste your code here..."
            rows={10}
            className="w-full bg-[var(--surface-2)] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] border border-[var(--border-default)] hover:border-[var(--border-strong)] focus:border-[var(--border-focus)] rounded-[var(--radius-sm)] p-3 font-mono text-xs outline-none resize-y transition-colors"
          />
        </div>
      </form>
    </Dialog>
  );
}
