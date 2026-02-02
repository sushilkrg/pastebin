"use client";

import { useState } from "react";
import styles from "./PasteForm.module.css";

export default function PasteForm() {
  const [content, setContent] = useState("");
  const [ttlSeconds, setTtlSeconds] = useState("");
  const [maxViews, setMaxViews] = useState("");
  const [pasteUrl, setPasteUrl] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setPasteUrl("");
    setLoading(true);

    try {
      const body = { content };

      if (ttlSeconds) {
        body.ttl_seconds = parseInt(ttlSeconds, 10);
      }

      if (maxViews) {
        body.max_views = parseInt(maxViews, 10);
      }

      const response = await fetch("/api/pastes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to create paste");
        setLoading(false);
        return;
      }

      setPasteUrl(data.url);
      setContent("");
      setTtlSeconds("");
      setMaxViews("");
    } catch (err) {
      setError("Failed to create paste. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(pasteUrl);
    alert("URL copied to clipboard!");
  };

  return (
    <div className={styles.formWrapper}>
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.formGroup}>
          <label htmlFor="content">Paste Content *</label>
          <textarea
            id="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Enter your text here..."
            rows="12"
            required
            className={styles.textarea}
          />
        </div>

        <div className={styles.optionsRow}>
          <div className={styles.formGroup}>
            <label htmlFor="ttlSeconds">Expiry (seconds)</label>
            <input
              type="number"
              id="ttlSeconds"
              value={ttlSeconds}
              onChange={(e) => setTtlSeconds(e.target.value)}
              placeholder="Optional"
              min="1"
              className={styles.input}
            />
            <small className={styles.hint}>Leave empty for no expiry</small>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="maxViews">Max Views</label>
            <input
              type="number"
              id="maxViews"
              value={maxViews}
              onChange={(e) => setMaxViews(e.target.value)}
              placeholder="Optional"
              min="1"
              className={styles.input}
            />
            <small className={styles.hint}>Leave empty for unlimited</small>
          </div>
        </div>

        <button type="submit" disabled={loading} className={styles.button}>
          {loading ? "Creating..." : "Create Paste"}
        </button>
      </form>

      {error && (
        <div className={styles.errorBox}>
          <p>{error}</p>
        </div>
      )}

      {pasteUrl && (
        <div className={styles.successBox}>
          <h3>✓ Paste Created Successfully!</h3>
          <div className={styles.urlBox}>
            <input
              type="text"
              value={pasteUrl}
              readOnly
              className={styles.urlInput}
            />
            <button onClick={copyToClipboard} className={styles.copyButton}>
              Copy
            </button>
          </div>
          <a
            href={pasteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.viewLink}
          >
            View Paste →
          </a>
        </div>
      )}
    </div>
  );
}
