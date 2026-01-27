import { useState, useEffect, createContext, useContext, useCallback } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, useNavigate, useLocation, useParams } from "react-router-dom";
import axios from "axios";
import { Moon, BookOpen, Calendar, BarChart3, User, Plus, Sparkles, ArrowLeft, Trash2, Edit2, Save, X, Cloud, Flame, Droplets, Wind, Eye, Clock, Award, Zap, ChevronLeft, ChevronRight, LogOut } from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Auth Context
const AuthContext = createContext(null);

const useAuth = () => useContext(AuthContext);

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("dreamvault_token"));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      fetchUser();
    } else {
      setLoading(false);
    }
  }, [token]);

  const fetchUser = async () => {
    try {
      const res = await axios.get(`${API}/auth/me`);
      setUser(res.data);
    } catch (e) {
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const res = await axios.post(`${API}/auth/login`, { email, password });
    localStorage.setItem("dreamvault_token", res.data.token);
    setToken(res.data.token);
    setUser(res.data.user);
    return res.data;
  };

  const register = async (email, password, name) => {
    const res = await axios.post(`${API}/auth/register`, { email, password, name });
    localStorage.setItem("dreamvault_token", res.data.token);
    setToken(res.data.token);
    setUser(res.data.user);
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem("dreamvault_token");
    setToken(null);
    setUser(null);
    delete axios.defaults.headers.common["Authorization"];
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

// Starry Background Component
const StarryBackground = () => (
  <div className="starry-bg" aria-hidden="true" />
);

// Bottom Navigation
const BottomNav = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const path = location.pathname;

  const navItems = [
    { icon: Moon, label: "Dashboard", path: "/dashboard" },
    { icon: BookOpen, label: "Journal", path: "/journal" },
    { icon: Calendar, label: "Calendar", path: "/calendar" },
    { icon: BarChart3, label: "Patterns", path: "/patterns" },
    { icon: User, label: "Profile", path: "/profile" },
  ];

  return (
    <nav className="bottom-nav" data-testid="bottom-navigation">
      {navItems.map((item) => (
        <button
          key={item.path}
          className={`nav-item ${path === item.path ? "active" : ""}`}
          onClick={() => navigate(item.path)}
          data-testid={`nav-${item.label.toLowerCase()}`}
        >
          <item.icon size={24} />
          <span className="text-xs">{item.label}</span>
        </button>
      ))}
    </nav>
  );
};

// Dream Themes
const DREAM_THEMES = [
  { name: "Flying", icon: Wind, color: "text-cyan-400" },
  { name: "Falling", icon: Droplets, color: "text-blue-400" },
  { name: "Water", icon: Droplets, color: "text-blue-300" },
  { name: "Fire", icon: Flame, color: "text-orange-400" },
  { name: "Chase", icon: Zap, color: "text-yellow-400" },
  { name: "Peaceful", icon: Cloud, color: "text-green-400" },
  { name: "Nightmare", icon: Eye, color: "text-red-400" },
  { name: "Other", icon: Sparkles, color: "text-purple-400" },
];

// Landing Page
const LandingPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { login, register } = useAuth();

  useEffect(() => {
    if (user) navigate("/dashboard");
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await register(email, password, name);
      }
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.detail || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative z-10">
      <StarryBackground />
      
      <div className="text-center mb-8">
        <Moon className="w-16 h-16 mx-auto mb-4 text-dream-purple animate-float" />
        <h1 className="font-heading text-5xl md:text-6xl font-bold gradient-text mb-2" data-testid="app-title">
          Dream Vault
        </h1>
        <p className="text-dream-text-secondary text-lg">
          Unlock the secrets of your subconscious
        </p>
      </div>

      <div className="glass-card w-full max-w-md p-8">
        <div className="flex mb-6">
          <button
            className={`flex-1 py-2 text-center transition-all ${isLogin ? "text-dream-purple border-b-2 border-dream-purple" : "text-dream-text-muted"}`}
            onClick={() => setIsLogin(true)}
            data-testid="login-tab"
          >
            Sign In
          </button>
          <button
            className={`flex-1 py-2 text-center transition-all ${!isLogin ? "text-dream-purple border-b-2 border-dream-purple" : "text-dream-text-muted"}`}
            onClick={() => setIsLogin(false)}
            data-testid="register-tab"
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <input
              type="text"
              placeholder="Your Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="dream-input"
              required={!isLogin}
              data-testid="name-input"
            />
          )}
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="dream-input"
            required
            data-testid="email-input"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="dream-input"
            required
            minLength={6}
            data-testid="password-input"
          />

          {error && (
            <p className="text-red-400 text-sm text-center" data-testid="auth-error">{error}</p>
          )}

          <button
            type="submit"
            className="btn-primary w-full"
            disabled={submitting}
            data-testid="auth-submit-btn"
          >
            {submitting ? "Please wait..." : isLogin ? "Enter the Vault" : "Begin Your Journey"}
          </button>
        </form>
      </div>
    </div>
  );
};

// Dashboard Page
const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [recentDreams, setRecentDreams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, dreamsRes] = await Promise.all([
        axios.get(`${API}/stats`),
        axios.get(`${API}/dreams`)
      ]);
      setStats(statsRes.data);
      setRecentDreams(dreamsRes.data.slice(0, 3));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Moon className="w-12 h-12 text-dream-purple animate-pulse" />
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 safe-bottom relative z-10">
      <StarryBackground />
      
      <header className="mb-8">
        <p className="text-dream-text-secondary mb-1">Welcome back,</p>
        <h1 className="font-heading text-3xl font-bold text-dream-text" data-testid="dashboard-greeting">
          {user?.name || "Dreamer"}
        </h1>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="stat-card" data-testid="stat-total-dreams">
          <div className="stat-value">{stats?.total_dreams || 0}</div>
          <div className="stat-label">Total Dreams</div>
        </div>
        <div className="stat-card" data-testid="stat-lucid-dreams">
          <div className="stat-value">{stats?.lucid_dreams || 0}</div>
          <div className="stat-label">Lucid Dreams</div>
        </div>
        <div className="stat-card" data-testid="stat-current-streak">
          <div className="stat-value">{stats?.current_streak || 0}</div>
          <div className="stat-label">Current Streak</div>
        </div>
        <div className="stat-card" data-testid="stat-longest-streak">
          <div className="stat-value">{stats?.longest_streak || 0}</div>
          <div className="stat-label">Best Streak</div>
        </div>
      </div>

      {/* Recent Dreams */}
      <section>
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-heading text-xl font-semibold">Recent Dreams</h2>
          <button
            onClick={() => navigate("/journal")}
            className="text-dream-purple text-sm"
            data-testid="view-all-dreams-btn"
          >
            View All
          </button>
        </div>

        {recentDreams.length === 0 ? (
          <div className="glass-card p-8 text-center">
            <Sparkles className="w-12 h-12 mx-auto mb-4 text-dream-purple opacity-50" />
            <p className="text-dream-text-secondary mb-4">Your dream journal awaits</p>
            <button
              onClick={() => navigate("/journal/new")}
              className="btn-primary"
              data-testid="first-dream-btn"
            >
              Record Your First Dream
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {recentDreams.map((dream) => (
              <DreamCard key={dream.id} dream={dream} onClick={() => navigate(`/journal/${dream.id}`)} />
            ))}
          </div>
        )}
      </section>

      <button
        className="fab"
        onClick={() => navigate("/journal/new")}
        data-testid="add-dream-fab"
      >
        <Plus size={24} />
      </button>

      <BottomNav />
    </div>
  );
};

// Dream Card Component
const DreamCard = ({ dream, onClick }) => {
  const theme = DREAM_THEMES.find((t) => t.name === dream.theme) || DREAM_THEMES[7];
  const ThemeIcon = theme.icon;

  return (
    <div
      className="glass-card p-4 cursor-pointer"
      onClick={onClick}
      data-testid={`dream-card-${dream.id}`}
    >
      <div className="flex justify-between items-start mb-2">
        <h3 className="font-heading text-lg font-semibold text-dream-text line-clamp-1">
          {dream.title}
        </h3>
        <span className="text-dream-text-muted text-xs">
          {new Date(dream.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
        </span>
      </div>
      <p className="text-dream-text-secondary text-sm line-clamp-2 mb-3">
        {dream.description}
      </p>
      <div className="flex items-center gap-2 flex-wrap">
        <span className={`theme-tag ${theme.color}`}>
          <ThemeIcon size={12} />
          {dream.theme}
        </span>
        {dream.is_lucid && (
          <span className="theme-tag lucid-badge">
            <Eye size={12} />
            Lucid
          </span>
        )}
        {dream.ai_insight && (
          <span className="theme-tag" style={{ background: "rgba(168, 85, 247, 0.3)" }}>
            <Sparkles size={12} />
            Analyzed
          </span>
        )}
      </div>
    </div>
  );
};

// Journal Page
const JournalPage = () => {
  const navigate = useNavigate();
  const [dreams, setDreams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchDreams();
  }, []);

  const fetchDreams = async () => {
    try {
      const res = await axios.get(`${API}/dreams`);
      setDreams(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const filteredDreams = dreams.filter((d) => {
    if (filter === "lucid") return d.is_lucid;
    if (filter === "analyzed") return d.ai_insight;
    return true;
  });

  return (
    <div className="min-h-screen p-6 safe-bottom relative z-10">
      <StarryBackground />
      
      <header className="mb-6">
        <h1 className="font-heading text-3xl font-bold text-dream-text" data-testid="journal-title">
          Dream Journal
        </h1>
        <p className="text-dream-text-secondary">{dreams.length} dreams recorded</p>
      </header>

      {/* Filters */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {[
          { key: "all", label: "All" },
          { key: "lucid", label: "Lucid" },
          { key: "analyzed", label: "Analyzed" },
        ].map((f) => (
          <button
            key={f.key}
            className={`px-4 py-2 rounded-full text-sm whitespace-nowrap transition-all ${
              filter === f.key
                ? "bg-dream-purple text-white"
                : "bg-white/5 text-dream-text-secondary hover:bg-white/10"
            }`}
            onClick={() => setFilter(f.key)}
            data-testid={`filter-${f.key}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Moon className="w-8 h-8 text-dream-purple animate-pulse" />
        </div>
      ) : filteredDreams.length === 0 ? (
        <div className="glass-card p-8 text-center">
          <BookOpen className="w-12 h-12 mx-auto mb-4 text-dream-purple opacity-50" />
          <p className="text-dream-text-secondary">No dreams found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredDreams.map((dream) => (
            <DreamCard key={dream.id} dream={dream} onClick={() => navigate(`/journal/${dream.id}`)} />
          ))}
        </div>
      )}

      <button
        className="fab"
        onClick={() => navigate("/journal/new")}
        data-testid="add-dream-fab"
      >
        <Plus size={24} />
      </button>

      <BottomNav />
    </div>
  );
};

// Dream Entry/Edit Page
const DreamEntryPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();
  const isNew = !id || id === "new" || location.pathname === "/journal/new";

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [theme, setTheme] = useState("Other");
  const [isLucid, setIsLucid] = useState(false);
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isNew && id) {
      setLoading(true);
      fetchDream();
    }
  }, [id, isNew]);

  const fetchDream = async () => {
    try {
      const res = await axios.get(`${API}/dreams/${id}`);
      const d = res.data;
      setTitle(d.title);
      setDescription(d.description);
      setDate(d.date);
      setTheme(d.theme);
      setIsLucid(d.is_lucid);
      setTags(d.tags || []);
    } catch (e) {
      navigate("/journal");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!title.trim() || !description.trim()) return;
    setSaving(true);
    try {
      const data = { title, description, date, theme, is_lucid: isLucid, tags };
      if (isNew) {
        await axios.post(`${API}/dreams`, data);
      } else {
        await axios.put(`${API}/dreams/${id}`, data);
      }
      navigate("/journal");
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const addTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput("");
    }
  };

  const removeTag = (tag) => {
    setTags(tags.filter((t) => t !== tag));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Moon className="w-12 h-12 text-dream-purple animate-pulse" />
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 pb-8 relative z-10">
      <StarryBackground />
      
      <header className="flex items-center justify-between mb-6">
        <button
          onClick={() => navigate(-1)}
          className="p-2 hover:bg-white/5 rounded-lg transition-colors"
          data-testid="back-btn"
        >
          <ArrowLeft size={24} />
        </button>
        <h1 className="font-heading text-xl font-semibold">
          {isNew ? "New Dream" : "Edit Dream"}
        </h1>
        <button
          onClick={handleSave}
          disabled={saving || !title.trim() || !description.trim()}
          className="p-2 text-dream-purple disabled:opacity-50"
          data-testid="save-dream-btn"
        >
          <Save size={24} />
        </button>
      </header>

      <div className="space-y-6">
        <div>
          <label className="text-dream-text-secondary text-sm mb-2 block">Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Give your dream a name..."
            className="dream-input"
            data-testid="dream-title-input"
          />
        </div>

        <div>
          <label className="text-dream-text-secondary text-sm mb-2 block">Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="dream-input"
            data-testid="dream-date-input"
          />
        </div>

        <div>
          <label className="text-dream-text-secondary text-sm mb-2 block">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe your dream in detail..."
            className="dream-input min-h-[200px] resize-none"
            data-testid="dream-description-input"
          />
        </div>

        <div>
          <label className="text-dream-text-secondary text-sm mb-2 block">Theme</label>
          <div className="grid grid-cols-4 gap-2">
            {DREAM_THEMES.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.name}
                  onClick={() => setTheme(t.name)}
                  className={`p-3 rounded-xl flex flex-col items-center gap-1 transition-all ${
                    theme === t.name
                      ? "bg-dream-purple/30 border border-dream-purple"
                      : "bg-white/5 border border-transparent hover:bg-white/10"
                  }`}
                  data-testid={`theme-${t.name.toLowerCase()}`}
                >
                  <Icon size={20} className={t.color} />
                  <span className="text-xs">{t.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="text-dream-text-secondary text-sm mb-2 block">Tags</label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && addTag()}
              placeholder="Add a tag..."
              className="dream-input flex-1"
              data-testid="tag-input"
            />
            <button onClick={addTag} className="btn-secondary px-4" data-testid="add-tag-btn">
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <span key={tag} className="theme-tag flex items-center gap-1">
                {tag}
                <button onClick={() => removeTag(tag)} className="hover:text-red-400">
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl">
          <div className="flex items-center gap-3">
            <Eye className="text-dream-cyan" size={24} />
            <div>
              <p className="font-medium">Lucid Dream</p>
              <p className="text-dream-text-secondary text-sm">Were you aware you were dreaming?</p>
            </div>
          </div>
          <button
            onClick={() => setIsLucid(!isLucid)}
            className={`w-14 h-8 rounded-full transition-all ${
              isLucid ? "bg-dream-cyan" : "bg-white/10"
            }`}
            data-testid="lucid-toggle"
          >
            <div
              className={`w-6 h-6 rounded-full bg-white transform transition-transform ${
                isLucid ? "translate-x-7" : "translate-x-1"
              }`}
            />
          </button>
        </div>
      </div>
    </div>
  );
};

// Dream Detail Page
const DreamDetailPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [dream, setDream] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (id && id !== "new") {
      fetchDream();
    }
  }, [id]);

  const fetchDream = async () => {
    try {
      const res = await axios.get(`${API}/dreams/${id}`);
      setDream(res.data);
    } catch (e) {
      navigate("/journal");
    } finally {
      setLoading(false);
    }
  };

  const generateInsight = async () => {
    setGenerating(true);
    try {
      const res = await axios.post(`${API}/dreams/${id}/insight`);
      setDream({ ...dream, ai_insight: res.data.insight });
    } catch (e) {
      console.error(e);
      alert("Failed to generate insight. Please try again.");
    } finally {
      setGenerating(false);
    }
  };

  const deleteDream = async () => {
    if (!window.confirm("Are you sure you want to delete this dream?")) return;
    setDeleting(true);
    try {
      await axios.delete(`${API}/dreams/${id}`);
      navigate("/journal");
    } catch (e) {
      console.error(e);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Moon className="w-12 h-12 text-dream-purple animate-pulse" />
      </div>
    );
  }

  if (!dream) return null;

  const theme = DREAM_THEMES.find((t) => t.name === dream.theme) || DREAM_THEMES[7];
  const ThemeIcon = theme.icon;

  return (
    <div className="min-h-screen p-6 pb-8 relative z-10">
      <StarryBackground />
      
      <header className="flex items-center justify-between mb-6">
        <button
          onClick={() => navigate(-1)}
          className="p-2 hover:bg-white/5 rounded-lg transition-colors"
          data-testid="back-btn"
        >
          <ArrowLeft size={24} />
        </button>
        <div className="flex gap-2">
          <button
            onClick={() => navigate(`/journal/${id}/edit`)}
            className="p-2 hover:bg-white/5 rounded-lg transition-colors"
            data-testid="edit-dream-btn"
          >
            <Edit2 size={20} />
          </button>
          <button
            onClick={deleteDream}
            disabled={deleting}
            className="p-2 hover:bg-white/5 rounded-lg transition-colors text-red-400"
            data-testid="delete-dream-btn"
          >
            <Trash2 size={20} />
          </button>
        </div>
      </header>

      <div className="space-y-6">
        <div>
          <div className="flex items-center gap-2 text-dream-text-secondary text-sm mb-2">
            <Clock size={14} />
            {new Date(dream.date).toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </div>
          <h1 className="font-heading text-3xl font-bold text-dream-text" data-testid="dream-detail-title">
            {dream.title}
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          <span className={`theme-tag ${theme.color}`}>
            <ThemeIcon size={14} />
            {dream.theme}
          </span>
          {dream.is_lucid && (
            <span className="theme-tag lucid-badge">
              <Eye size={14} />
              Lucid Dream
            </span>
          )}
          {dream.tags?.map((tag) => (
            <span key={tag} className="theme-tag">{tag}</span>
          ))}
        </div>

        <div className="glass-card p-6">
          <h2 className="font-heading text-lg font-semibold mb-3 text-dream-text-secondary">
            Dream Description
          </h2>
          <p className="text-dream-text leading-relaxed whitespace-pre-wrap" data-testid="dream-description">
            {dream.description}
          </p>
        </div>

        {/* AI Insight Section */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="text-dream-purple" size={20} />
            <h2 className="font-heading text-lg font-semibold">AI Dream Insight</h2>
          </div>

          {dream.ai_insight ? (
            <p className="text-dream-text leading-relaxed" data-testid="ai-insight">
              {dream.ai_insight}
            </p>
          ) : (
            <div className="text-center py-4">
              <p className="text-dream-text-secondary mb-4">
                Unlock the hidden meanings in your dream
              </p>
              <button
                onClick={generateInsight}
                disabled={generating}
                className="btn-primary inline-flex items-center gap-2"
                data-testid="generate-insight-btn"
              >
                <Sparkles size={18} />
                {generating ? "Analyzing..." : "Generate Insight"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Calendar Page
const CalendarPage = () => {
  const navigate = useNavigate();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [calendarData, setCalendarData] = useState({});
  const [loading, setLoading] = useState(true);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth() + 1;

  useEffect(() => {
    fetchCalendar();
  }, [year, month]);

  const fetchCalendar = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/calendar/${year}/${month}`);
      setCalendarData(res.data.days || {});
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const goToPrevMonth = () => {
    setCurrentDate(new Date(year, month - 2, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(year, month, 1));
  };

  const getDaysInMonth = (y, m) => new Date(y, m, 0).getDate();
  const getFirstDayOfMonth = (y, m) => new Date(y, m - 1, 1).getDay();

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  const today = new Date();
  const isToday = (day) =>
    today.getFullYear() === year &&
    today.getMonth() + 1 === month &&
    today.getDate() === day;

  const days = [];
  for (let i = 0; i < firstDay; i++) {
    days.push(<div key={`empty-${i}`} className="w-10 h-10" />);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const dreamsOnDay = calendarData[dateStr];
    const hasLucid = dreamsOnDay?.some((d) => d.is_lucid);

    days.push(
      <button
        key={day}
        onClick={() => dreamsOnDay && navigate(`/journal/${dreamsOnDay[0].id}`)}
        className={`calendar-day ${dreamsOnDay ? (hasLucid ? "has-lucid" : "has-dream") : ""} ${
          isToday(day) ? "today" : ""
        }`}
        data-testid={`calendar-day-${day}`}
      >
        {day}
      </button>
    );
  }

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  return (
    <div className="min-h-screen p-6 safe-bottom relative z-10">
      <StarryBackground />
      
      <header className="mb-6">
        <h1 className="font-heading text-3xl font-bold text-dream-text" data-testid="calendar-title">
          Dream Calendar
        </h1>
      </header>

      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={goToPrevMonth}
            className="p-2 hover:bg-white/10 rounded-lg"
            data-testid="prev-month-btn"
          >
            <ChevronLeft size={24} />
          </button>
          <h2 className="font-heading text-xl font-semibold" data-testid="calendar-month-year">
            {monthNames[month - 1]} {year}
          </h2>
          <button
            onClick={goToNextMonth}
            className="p-2 hover:bg-white/10 rounded-lg"
            data-testid="next-month-btn"
          >
            <ChevronRight size={24} />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 mb-4">
          {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
            <div key={d} className="text-center text-dream-text-muted text-sm py-2">
              {d}
            </div>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <Moon className="w-8 h-8 text-dream-purple animate-pulse" />
          </div>
        ) : (
          <div className="grid grid-cols-7 gap-1">{days}</div>
        )}

        <div className="flex justify-center gap-6 mt-6 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-dream-purple/50" />
            <span className="text-dream-text-secondary">Dream</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-dream-cyan/50" />
            <span className="text-dream-text-secondary">Lucid</span>
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
};

// Patterns Page
const PatternsPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await axios.get(`${API}/stats`);
      setStats(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const achievements = [
    { name: "First Dream", icon: BookOpen, unlocked: stats?.total_dreams >= 1 },
    { name: "Week Streak", icon: Zap, unlocked: stats?.longest_streak >= 7 },
    { name: "Lucid Explorer", icon: Eye, unlocked: stats?.lucid_dreams >= 1 },
    { name: "Dream Master", icon: Award, unlocked: stats?.total_dreams >= 50 },
    { name: "Month Streak", icon: Clock, unlocked: stats?.longest_streak >= 30 },
    { name: "10 Lucids", icon: Sparkles, unlocked: stats?.lucid_dreams >= 10 },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Moon className="w-12 h-12 text-dream-purple animate-pulse" />
      </div>
    );
  }

  const sortedThemes = stats?.themes_count
    ? Object.entries(stats.themes_count).sort((a, b) => b[1] - a[1])
    : [];
  const sortedTags = stats?.tags_count
    ? Object.entries(stats.tags_count).sort((a, b) => b[1] - a[1]).slice(0, 10)
    : [];

  return (
    <div className="min-h-screen p-6 safe-bottom relative z-10">
      <StarryBackground />
      
      <header className="mb-6">
        <h1 className="font-heading text-3xl font-bold text-dream-text" data-testid="patterns-title">
          Dream Patterns
        </h1>
        <p className="text-dream-text-secondary">Discover your dream insights</p>
      </header>

      {/* Achievements */}
      <section className="mb-8">
        <h2 className="font-heading text-xl font-semibold mb-4">Achievements</h2>
        <div className="grid grid-cols-3 gap-3">
          {achievements.map((a) => {
            const Icon = a.icon;
            return (
              <div
                key={a.name}
                className={`glass-card p-4 text-center ${
                  a.unlocked ? "" : "opacity-40"
                }`}
                data-testid={`achievement-${a.name.toLowerCase().replace(" ", "-")}`}
              >
                <Icon
                  size={28}
                  className={`mx-auto mb-2 ${
                    a.unlocked ? "text-dream-cyan" : "text-dream-text-muted"
                  }`}
                />
                <p className="text-xs">{a.name}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Theme Distribution */}
      {sortedThemes.length > 0 && (
        <section className="mb-8">
          <h2 className="font-heading text-xl font-semibold mb-4">Dream Themes</h2>
          <div className="glass-card p-4 space-y-3">
            {sortedThemes.map(([themeName, count]) => {
              const theme = DREAM_THEMES.find((t) => t.name === themeName);
              const Icon = theme?.icon || Sparkles;
              const maxCount = sortedThemes[0][1];
              const percentage = (count / maxCount) * 100;
              
              return (
                <div key={themeName} className="flex items-center gap-3">
                  <Icon size={18} className={theme?.color || "text-purple-400"} />
                  <span className="text-sm w-20">{themeName}</span>
                  <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-dream-purple to-dream-cyan"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="text-sm text-dream-text-secondary w-8 text-right">{count}</span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Tag Cloud */}
      {sortedTags.length > 0 && (
        <section className="mb-8">
          <h2 className="font-heading text-xl font-semibold mb-4">Common Symbols</h2>
          <div className="glass-card p-4">
            <div className="flex flex-wrap gap-2">
              {sortedTags.map(([tag, count]) => (
                <span
                  key={tag}
                  className="theme-tag"
                  style={{
                    fontSize: `${Math.min(1 + count * 0.1, 1.5)}rem`,
                    opacity: Math.max(0.5, count / sortedTags[0][1]),
                  }}
                >
                  {tag} ({count})
                </span>
              ))}
            </div>
          </div>
        </section>
      )}

      {!sortedThemes.length && !sortedTags.length && (
        <div className="glass-card p-8 text-center">
          <BarChart3 className="w-12 h-12 mx-auto mb-4 text-dream-purple opacity-50" />
          <p className="text-dream-text-secondary">
            Record more dreams to see patterns emerge
          </p>
        </div>
      )}

      <BottomNav />
    </div>
  );
};

// Profile Page
const ProfilePage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await axios.get(`${API}/profile`);
      setProfile(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const toggleStreakFreeze = async () => {
    try {
      const res = await axios.put(`${API}/profile`, {
        streak_freeze: !profile.streak_freeze,
      });
      setProfile(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Moon className="w-12 h-12 text-dream-purple animate-pulse" />
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 safe-bottom relative z-10">
      <StarryBackground />
      
      <header className="mb-8">
        <h1 className="font-heading text-3xl font-bold text-dream-text" data-testid="profile-title">
          Profile
        </h1>
      </header>

      <div className="glass-card p-6 mb-6">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-dream-purple to-dream-cyan flex items-center justify-center">
            <span className="text-2xl font-bold">{user?.name?.charAt(0) || "D"}</span>
          </div>
          <div>
            <h2 className="font-heading text-xl font-semibold" data-testid="profile-name">
              {user?.name || "Dreamer"}
            </h2>
            <p className="text-dream-text-secondary text-sm" data-testid="profile-email">{user?.email}</p>
          </div>
        </div>
        <p className="text-dream-text-muted text-sm">
          Member since {new Date(user?.created_at).toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
          })}
        </p>
      </div>

      <div className="space-y-4">
        <h3 className="font-heading text-lg font-semibold">Settings</h3>

        <div className="glass-card p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Clock className="text-dream-purple" size={20} />
            <div>
              <p className="font-medium">Reminder Time</p>
              <p className="text-dream-text-secondary text-sm">
                {profile?.notification_time || "08:00"}
              </p>
            </div>
          </div>
        </div>

        <div className="glass-card p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Zap className="text-dream-cyan" size={20} />
            <div>
              <p className="font-medium">Streak Freeze</p>
              <p className="text-dream-text-secondary text-sm">Protect your streak</p>
            </div>
          </div>
          <button
            onClick={toggleStreakFreeze}
            className={`w-14 h-8 rounded-full transition-all ${
              profile?.streak_freeze ? "bg-dream-cyan" : "bg-white/10"
            }`}
            data-testid="streak-freeze-toggle"
          >
            <div
              className={`w-6 h-6 rounded-full bg-white transform transition-transform ${
                profile?.streak_freeze ? "translate-x-7" : "translate-x-1"
              }`}
            />
          </button>
        </div>

        <button
          onClick={handleLogout}
          className="glass-card p-4 w-full flex items-center gap-3 text-red-400 hover:bg-red-500/10"
          data-testid="logout-btn"
        >
          <LogOut size={20} />
          <span>Sign Out</span>
        </button>
      </div>

      <BottomNav />
    </div>
  );
};

// Protected Route
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate("/");
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dream-bg">
        <Moon className="w-12 h-12 text-dream-purple animate-pulse" />
      </div>
    );
  }

  return user ? children : null;
};

// Main App
function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="App min-h-screen">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/journal"
              element={
                <ProtectedRoute>
                  <JournalPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/journal/new"
              element={
                <ProtectedRoute>
                  <DreamEntryPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/journal/:id"
              element={
                <ProtectedRoute>
                  <DreamDetailPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/journal/:id/edit"
              element={
                <ProtectedRoute>
                  <DreamEntryPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/calendar"
              element={
                <ProtectedRoute>
                  <CalendarPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/patterns"
              element={
                <ProtectedRoute>
                  <PatternsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
