@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;550;700&family=JetBrains+Mono:wght@400;550;700&display=swap');
@import "tailwindcss";

@theme {
  --font-sans: "Space Grotesk", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, monospace;
}

/* Custom Geometric Balance Theme Styles */
.geo-grid {
  background-image: 
    linear-gradient(to right, rgba(15, 23, 42, 0.05) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(15, 23, 42, 0.05) 1px, transparent 1px);
  background-size: 20px 20px;
}

.geo-card {
  background-color: #ffffff;
  border: 2px solid #0f172a;
  border-radius: 6px;
  box-shadow: 4px 4px 0px 0px #0f172a;
}

.geo-btn-primary {
  background-color: #4f46e5;
  color: #ffffff;
  border: 2px solid #0f172a;
  border-radius: 6px;
  box-shadow: 2px 2px 0px 0px #0f172a;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.12s ease-in-out;
}

.geo-btn-primary:hover:not(:disabled) {
  background-color: #4338ca;
  transform: translate(-1px, -1px);
  box-shadow: 3px 3px 0px 0px #0f172a;
}

.geo-btn-primary:active:not(:disabled) {
  transform: translate(1px, 1px);
  box-shadow: 1px 1px 0px 0px #0f172a;
}

.geo-btn-secondary {
  background-color: #ffffff;
  color: #0f172a;
  border: 2px solid #0f172a;
  border-radius: 6px;
  box-shadow: 2px 2px 0px 0px #0f172a;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.12s ease-in-out;
}

.geo-btn-secondary:hover:not(:disabled) {
  background-color: #f8fafc;
  transform: translate(-1px, -1px);
  box-shadow: 3px 3px 0px 0px #0f172a;
}

.geo-btn-secondary:active:not(:disabled) {
  transform: translate(1px, 1px);
  box-shadow: 1px 1px 0px 0px #0f172a;
}

.geo-input {
  background-color: #ffffff;
  border: 2px solid #0f172a;
  border-radius: 6px;
  color: #0f172a;
  outline: none;
  transition: all 0.1s ease-in-out;
}

.geo-input:focus {
  background-color: #ffffff;
  box-shadow: 0 0 0 2px rgba(79, 70, 229, 0.25);
  border-color: #4f46e5;
}

.geo-badge-indigo {
  background-color: #e0e7ff;
  color: #3730a3;
  border: 2px solid #0f172a;
  font-size: 11px;
  font-weight: 700;
  font-family: var(--font-mono);
  text-transform: uppercase;
  padding: 2px 8px;
  border-radius: 4px;
}

.geo-badge-emerald {
  background-color: #d1fae5;
  color: #065f46;
  border: 2px solid #0f172a;
  font-size: 11px;
  font-weight: 700;
  font-family: var(--font-mono);
  text-transform: uppercase;
  padding: 2px 8px;
  border-radius: 4px;
}

.geo-badge-amber {
  background-color: #fef3c7;
  color: #92400e;
  border: 2px solid #0f172a;
  font-size: 11px;
  font-weight: 700;
  font-family: var(--font-mono);
  text-transform: uppercase;
  padding: 2px 8px;
  border-radius: 4px;
}

.geo-badge-rose {
  background-color: #fee2e2;
  color: #991b1b;
  border: 2px solid #0f172a;
  font-size: 11px;
  font-weight: 700;
  font-family: var(--font-mono);
  text-transform: uppercase;
  padding: 2px 8px;
  border-radius: 4px;
}

.geo-badge-slate {
  background-color: #f1f5f9;
  color: #334155;
  border: 2px solid #0f172a;
  font-size: 11px;
  font-weight: 700;
  font-family: var(--font-mono);
  text-transform: uppercase;
  padding: 2px 8px;
  border-radius: 4px;
}
