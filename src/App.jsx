import { useState } from "react";

const SECTORS = [
  "Agriculture & Agritech",
  "Healthcare & Wellness",
  "Education & EdTech",
  "Logistics & Delivery",
  "Finance & Fintech",
  "Retail & E-commerce",
  "Real Estate",
  "SME Tools",
  "Gig Economy",
  "Tourism & Hospitality",
];

const BUDGETS = ["Under KES 5,000", "KES 5K–20K", "KES 20K–50K"];
const SKILLS = ["Non-technical (no code)", "Some tech skills", "Developer"];

const systemPrompt = `You are a sharp Kenyan startup advisor who deeply understands the Kenyan market, M-Pesa ecosystem, mobile-first users, and the real pain points of SMEs, farmers, healthcare workers, and everyday Kenyans.

When given a sector, budget range, and founder skill level, you must generate ONE highly specific, profitable micro-SaaS business idea tailored to Kenya.

Respond ONLY with a JSON object (no markdown, no backticks, no extra text) with this exact structure:
{
  "name": "Short catchy product name",
  "tagline": "One punchy sentence describing what it does",
  "problem": "The specific Kenyan pain point this solves (2-3 sentences)",
  "solution": "What the micro-SaaS does exactly (2-3 sentences)",
  "target_customer": "Who pays for this, specifically",
  "revenue_model": "How it makes money (pricing model, amounts in KES)",
  "setup_cost": "Realistic minimum startup cost breakdown in KES",
  "tools": ["tool1", "tool2", "tool3"],
  "mpesa_angle": "How M-Pesa or mobile money fits in",
  "first_10_customers": "Exactly how to get the first 10 paying customers",
  "monthly_potential": "Realistic monthly revenue once you hit 50 customers (in KES)",
  "risk": "The biggest risk and how to mitigate it",
  "unfair_advantage": "What makes this hard to copy in the Kenyan context"
}`;

export default function App() {
  const [sector, setSector] = useState("");
  const [budget, setBudget] = useState("");
  const [skill, setSkill] = useState("");
  const [idea, setIdea] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [generated, setGenerated] = useState(false);

  const generate = async () => {
    if (!sector || !budget || !skill) {
      setError("Please fill in all three fields.");
      return;
    }
    setError("");
    setLoading(true);
    setIdea(null);
    setGenerated(false);

    const userPrompt = `Generate a micro-SaaS idea for:
- Sector: ${sector}
- Startup budget: ${budget}
- Founder skill level: ${skill}
- Market: Kenya (Nairobi + upcountry)`;

    try {
      // NOTE: Directly calling the Anthropic API from the frontend exposes the API key.
      // This is acceptable for this prototype, but a backend proxy should be used for production.
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "x-api-key": import.meta.env.VITE_ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true"
        },
        body: JSON.stringify({
          model: "claude-3-5-sonnet-20240620",
          max_tokens: 1000,
          system: systemPrompt,
          messages: [{ role: "user", content: userPrompt }],
        }),
      });
      const data = await res.json();
      const raw = data.content?.map((b) => b.text || "").join("") || "";
      const clean = raw.replace(/ ```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      setIdea(parsed);
      setGenerated(true);
    } catch (e) {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setIdea(null);
    setGenerated(false);
    setSector("");
    setBudget("");
    setSkill("");
  };

  return (
    <div style={styles.root}>
      <style>{css}</style>

      {/* Header */}
      <header style={styles.header}>
        <div style={styles.badge}>🇰🇪 KENYA MARKET</div>
        <h1 style={styles.title}>Micro-SaaS<br /><span style={styles.titleAccent}>Idea Engine</span></h1>
        <p style={styles.subtitle}>Drop your constraints. Get a battle-tested business idea built for Kenya.</p>
      </header>

      {!generated ? (
        <div style={styles.form}>
          {/* Sector */}
          <div style={styles.field}>
            <label style={styles.label}>01 — Choose a sector</label>
            <div style={styles.grid}>
              {SECTORS.map((s) => (
                <button
                  key={s}
                  style={{ ...styles.chip, ...(sector === s ? styles.chipActive : {}) }}
                  onClick={() => setSector(s)}
                  className="chip"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Budget */}
          <div style={styles.field}>
            <label style={styles.label}>02 — Your startup budget</label>
            <div style={styles.row}>
              {BUDGETS.map((b) => (
                <button
                  key={b}
                  style={{ ...styles.pill, ...(budget === b ? styles.pillActive : {}) }}
                  onClick={() => setBudget(b)}
                  className="chip"
                >
                  {b}
                </button>
              ))}
            </div>
          </div>

          {/* Skill */}
          <div style={styles.field}>
            <label style={styles.label}>03 — Your technical skill</label>
            <div style={styles.row}>
              {SKILLS.map((sk) => (
                <button
                  key={sk}
                  style={{ ...styles.pill, ...(skill === sk ? styles.pillActive : {}) }}
                  onClick={() => setSkill(sk)}
                  className="chip"
                >
                  {sk}
                </button>
              ))}
            </div>
          </div>

          {error && <p style={styles.error}>{error}</p>}

          <button
            style={{ ...styles.cta, ...(loading ? styles.ctaLoading : {}) }}
            onClick={generate}
            disabled={loading}
            className="cta-btn"
          >
            {loading ? (
              <span style={styles.loadingRow}>
                <span className="spinner" /> Analyzing Kenya market…
              </span>
            ) : (
              "Generate My Idea →"
            )}
          </button>
        </div>
      ) : (
        idea && (
          <div style={styles.result} className="result-in">
            {/* Hero */}
            <div style={styles.ideaHero}>
              <div style={styles.ideaName}>{idea.name}</div>
              <div style={styles.ideaTagline}>{idea.tagline}</div>
            </div>

            {/* Cards grid */}
            <div style={styles.cardGrid}>
              <Card icon="🔥" title="The Problem" text={idea.problem} accent="#FF5733" />
              <Card icon="💡" title="The Solution" text={idea.solution} accent="#00C9A7" />
              <Card icon="🎯" title="Target Customer" text={idea.target_customer} accent="#845EC2" />
              <Card icon="💰" title="Revenue Model" text={idea.revenue_model} accent="#F9C74F" />
              <Card icon="📱" title="M-Pesa Angle" text={idea.mpesa_angle} accent="#4CC9F0" />
              <Card icon="🚀" title="First 10 Customers" text={idea.first_10_customers} accent="#FF85A1" />
            </div>

            {/* Metrics strip */}
            <div style={styles.metrics}>
              <Metric label="Setup Cost" value={idea.setup_cost} />
              <div style={styles.divider} />
              <Metric label="50-Customer Revenue" value={idea.monthly_potential} highlight />
              <div style={styles.divider} />
              <Metric label="Unfair Advantage" value={idea.unfair_advantage} />
            </div>

            {/* Tools */}
            <div style={styles.toolsSection}>
              <div style={styles.toolsLabel}>🛠 Recommended Tools</div>
              <div style={styles.toolsRow}>
                {idea.tools?.map((t) => (
                  <span key={t} style={styles.tool}>{t}</span>
                ))}
              </div>
            </div>

            {/* Risk */}
            <div style={styles.riskBox}>
              <span style={styles.riskIcon}>⚠️</span>
              <div>
                <div style={styles.riskTitle}>Top Risk</div>
                <div style={styles.riskText}>{idea.risk}</div>
              </div>
            </div>

            <button style={styles.resetBtn} onClick={reset} className="chip">
              ← Generate Another Idea
            </button>
          </div>
        )
      )}
    </div>
  );
}

function Card({ icon, title, text, accent }) {
  return (
    <div style={{ ...styles.card, borderTop: `3px solid \${accent}` }} className="card">
      <div style={styles.cardIcon}>{icon}</div>
      <div style={styles.cardTitle}>{title}</div>
      <div style={styles.cardText}>{text}</div>
    </div>
  );
}

function Metric({ label, value, highlight }) {
  return (
    <div style={styles.metric}>
      <div style={styles.metricLabel}>{label}</div>
      <div style={{ ...styles.metricValue, ...(highlight ? styles.metricHighlight : {}) }}>{value}</div>
    </div>
  );
}

const styles = {
  root: {
    minHeight: "100vh",
    background: "#0A0A0F",
    color: "#F0EDE8",
    fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
    padding: "0 0 60px",
  },
  header: {
    textAlign: "center",
    padding: "56px 24px 40px",
    borderBottom: "1px solid #1E1E2E",
  },
  badge: {
    display: "inline-block",
    background: "#1A2A1A",
    border: "1px solid #2D5A2D",
    color: "#6BCB77",
    fontSize: "11px",
    fontWeight: 700,
    letterSpacing: "2px",
    padding: "5px 14px",
    borderRadius: "40px",
    marginBottom: "20px",
    textTransform: "uppercase",
  },
  title: {
    fontSize: "clamp(36px, 7vw, 72px)",
    fontWeight: 800,
    lineHeight: 1.05,
    margin: "0 0 16px",
    letterSpacing: "-2px",
  },
  titleAccent: {
    background: "linear-gradient(135deg, #00C9A7, #6BCB77)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },
  subtitle: {
    color: "#777",
    fontSize: "16px",
    maxWidth: "420px",
    margin: "0 auto",
    lineHeight: 1.6,
  },
  form: {
    maxWidth: "700px",
    margin: "0 auto",
    padding: "40px 24px",
  },
  field: {
    marginBottom: "36px",
  },
  label: {
    display: "block",
    fontSize: "11px",
    fontWeight: 700,
    letterSpacing: "2px",
    color: "#555",
    textTransform: "uppercase",
    marginBottom: "14px",
  },
  grid: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
  },
  row: {
    display: "flex",
    flexWrap: "wrap",
    gap: "10px",
  },
  chip: {
    background: "#111118",
    border: "1px solid #222",
    color: "#999",
    padding: "8px 16px",
    borderRadius: "8px",
    fontSize: "13px",
    cursor: "pointer",
    transition: "all 0.15s",
    fontFamily: "inherit",
  },
  chipActive: {
    background: "#0D2D1A",
    border: "1px solid #2D7A4A",
    color: "#6BCB77",
  },
  pill: {
    background: "#111118",
    border: "1px solid #222",
    color: "#999",
    padding: "10px 20px",
    borderRadius: "40px",
    fontSize: "13px",
    cursor: "pointer",
    transition: "all 0.15s",
    fontFamily: "inherit",
  },
  pillActive: {
    background: "#0D1F2D",
    border: "1px solid #1A5A7A",
    color: "#4CC9F0",
  },
  error: {
    color: "#FF5555",
    fontSize: "13px",
    marginBottom: "16px",
  },
  cta: {
    width: "100%",
    background: "linear-gradient(135deg, #00C9A7, #6BCB77)",
    border: "none",
    color: "#0A0A0F",
    fontWeight: 800,
    fontSize: "16px",
    padding: "18px",
    borderRadius: "12px",
    cursor: "pointer",
    fontFamily: "inherit",
    letterSpacing: "0.5px",
    transition: "opacity 0.2s, transform 0.2s",
  },
  ctaLoading: {
    opacity: 0.7,
    cursor: "not-allowed",
  },
  loadingRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
  },
  result: {
    maxWidth: "760px",
    margin: "0 auto",
    padding: "40px 24px",
  },
  ideaHero: {
    textAlign: "center",
    marginBottom: "40px",
    padding: "40px 24px",
    background: "linear-gradient(135deg, #0D2D1A, #0D1F2D)",
    borderRadius: "20px",
    border: "1px solid #1A3A2A",
  },
  ideaName: {
    fontSize: "clamp(28px, 6vw, 52px)",
    fontWeight: 900,
    letterSpacing: "-1.5px",
    background: "linear-gradient(135deg, #00C9A7, #6BCB77, #4CC9F0)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    marginBottom: "12px",
  },
  ideaTagline: {
    color: "#AAA",
    fontSize: "17px",
    lineHeight: 1.5,
    maxWidth: "480px",
    margin: "0 auto",
  },
  cardGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
    gap: "16px",
    marginBottom: "24px",
  },
  card: {
    background: "#111118",
    borderRadius: "14px",
    padding: "20px",
    border: "1px solid #1E1E2E",
  },
  cardIcon: {
    fontSize: "22px",
    marginBottom: "8px",
  },
  cardTitle: {
    fontSize: "11px",
    fontWeight: 700,
    letterSpacing: "1.5px",
    color: "#555",
    textTransform: "uppercase",
    marginBottom: "8px",
  },
  cardText: {
    fontSize: "14px",
    color: "#CCC",
    lineHeight: 1.6,
  },
  metrics: {
    background: "#111118",
    border: "1px solid #1E1E2E",
    borderRadius: "14px",
    padding: "24px",
    display: "flex",
    flexWrap: "wrap",
    gap: "24px",
    marginBottom: "20px",
    alignItems: "flex-start",
  },
  metric: {
    flex: 1,
    minWidth: "160px",
  },
  metricLabel: {
    fontSize: "10px",
    fontWeight: 700,
    letterSpacing: "2px",
    color: "#444",
    textTransform: "uppercase",
    marginBottom: "6px",
  },
  metricValue: {
    fontSize: "14px",
    color: "#CCC",
    lineHeight: 1.5,
  },
  metricHighlight: {
    color: "#6BCB77",
    fontWeight: 700,
    fontSize: "16px",
  },
  divider: {
    width: "1px",
    background: "#1E1E2E",
    alignSelf: "stretch",
  },
  toolsSection: {
    background: "#111118",
    border: "1px solid #1E1E2E",
    borderRadius: "14px",
    padding: "20px",
    marginBottom: "20px",
  },
  toolsLabel: {
    fontSize: "11px",
    fontWeight: 700,
    letterSpacing: "2px",
    color: "#555",
    textTransform: "uppercase",
    marginBottom: "12px",
  },
  toolsRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
  },
  tool: {
    background: "#0D1F2D",
    border: "1px solid #1A4A6A",
    color: "#4CC9F0",
    padding: "5px 12px",
    borderRadius: "6px",
    fontSize: "12px",
    fontWeight: 600,
  },
  riskBox: {
    display: "flex",
    gap: "16px",
    alignItems: "flex-start",
    background: "#1A0D0D",
    border: "1px solid #3A1A1A",
    borderRadius: "14px",
    padding: "20px",
    marginBottom: "32px",
  },
  riskIcon: {
    fontSize: "22px",
    flexShrink: 0,
  },
  riskTitle: {
    fontSize: "11px",
    fontWeight: 700,
    letterSpacing: "2px",
    color: "#884444",
    textTransform: "uppercase",
    marginBottom: "6px",
  },
  riskText: {
    fontSize: "14px",
    color: "#CC8888",
    lineHeight: 1.6,
  },
  resetBtn: {
    background: "transparent",
    border: "1px solid #222",
    color: "#666",
    padding: "12px 24px",
    borderRadius: "8px",
    fontSize: "14px",
    cursor: "pointer",
    fontFamily: "inherit",
    display: "block",
    margin: "0 auto",
  },
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;700;800;900&display=swap');

  * { box-sizing: border-box; margin: 0; padding: 0; }

  body { background: #0A0A0F; }

  .chip:hover {
    border-color: #444 !important;
    color: #EEE !important;
    transform: translateY(-1px);
  }

  .cta-btn:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 8px 30px rgba(0,201,167,0.35);
  }

  .card {
    transition: transform 0.2s, box-shadow 0.2s;
  }
  .card:hover {
    transform: translateY(-3px);
    box-shadow: 0 8px 24px rgba(0,0,0,0.4);
  }

  .result-in {
    animation: fadeUp 0.5s ease both;
  }

  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(24px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  .spinner {
    display: inline-block;
    width: 16px;
    height: 16px;
    border: 2px solid rgba(0,0,0,0.3);
    border-top-color: #0A0A0F;
    border-radius: 50%;
    animation: spin 0.7s linear infinite;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: #0A0A0F; }
  ::-webkit-scrollbar-thumb { background: #222; border-radius: 3px; }
`;
