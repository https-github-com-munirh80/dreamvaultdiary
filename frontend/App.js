import React, { useState, useEffect, createContext, useContext } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Dimensions,
  Alert,
  ActivityIndicator,
  StatusBar,
  SafeAreaView,
} from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import axios from 'axios';
import {
  Moon,
  BookOpen,
  Calendar,
  BarChart3,
  User,
  Plus,
  Sparkles,
  ArrowLeft,
  Trash2,
  Edit2,
  Save,
  X,
  Cloud,
  Flame,
  Droplets,
  Wind,
  Eye,
  Clock,
  Award,
  Zap,
  ChevronLeft,
  ChevronRight,
  LogOut,
} from 'lucide-react-native';

// API Configuration - Use environment variable or fallback to preview URL
const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://luciddreams-1.preview.emergentagent.com/api';

// Theme Colors
const COLORS = {
  bg: '#0a0a1a',
  bgGradient: '#1a1a2e',
  card: 'rgba(17, 17, 34, 0.8)',
  purple: '#a855f7',
  cyan: '#00ffff',
  text: '#f8fafc',
  textSecondary: '#94a3b8',
  textMuted: '#64748b',
  border: 'rgba(255, 255, 255, 0.1)',
};

// Auth Context
const AuthContext = createContext(null);
const useAuth = () => useContext(AuthContext);

// Dream Themes
const DREAM_THEMES = [
  { name: 'Flying', Icon: Wind, color: '#22d3ee' },
  { name: 'Falling', Icon: Droplets, color: '#60a5fa' },
  { name: 'Water', Icon: Droplets, color: '#93c5fd' },
  { name: 'Fire', Icon: Flame, color: '#fb923c' },
  { name: 'Chase', Icon: Zap, color: '#fbbf24' },
  { name: 'Peaceful', Icon: Cloud, color: '#4ade80' },
  { name: 'Nightmare', Icon: Eye, color: '#f87171' },
  { name: 'Other', Icon: Sparkles, color: '#c084fc' },
];

// Navigation Theme
const DarkTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: COLORS.bg,
    card: COLORS.bg,
    text: COLORS.text,
    border: COLORS.border,
  },
};

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Starry Background Component
const StarryBackground = ({ children }) => (
  <LinearGradient colors={[COLORS.bg, COLORS.bgGradient]} style={styles.container}>
    <View style={styles.stars}>
      {[...Array(50)].map((_, i) => (
        <View
          key={i}
          style={[
            styles.star,
            {
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              opacity: Math.random() * 0.8 + 0.2,
              width: Math.random() * 2 + 1,
              height: Math.random() * 2 + 1,
            },
          ]}
        />
      ))}
    </View>
    {children}
  </LinearGradient>
);

// Glass Card Component
const GlassCard = ({ children, style, onPress }) => {
  const content = (
    <View style={[styles.glassCard, style]}>
      {children}
    </View>
  );
  
  if (onPress) {
    return <TouchableOpacity onPress={onPress} activeOpacity={0.8}>{content}</TouchableOpacity>;
  }
  return content;
};

// Primary Button
const PrimaryButton = ({ title, onPress, disabled, loading, style }) => (
  <TouchableOpacity
    onPress={onPress}
    disabled={disabled || loading}
    style={[styles.primaryButton, disabled && styles.disabledButton, style]}
    activeOpacity={0.8}
  >
    <LinearGradient
      colors={['#a855f7', '#7c3aed']}
      style={styles.buttonGradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      {loading ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <Text style={styles.buttonText}>{title}</Text>
      )}
    </LinearGradient>
  </TouchableOpacity>
);

// Auth Provider
const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadToken();
  }, []);

  const loadToken = async () => {
    try {
      const savedToken = await AsyncStorage.getItem('dreamvault_token');
      if (savedToken) {
        setToken(savedToken);
        axios.defaults.headers.common['Authorization'] = `Bearer ${savedToken}`;
        await fetchUser(savedToken);
      }
    } catch (e) {
      console.error('Load token error:', e);
    } finally {
      setLoading(false);
    }
  };

  const fetchUser = async (t) => {
    try {
      axios.defaults.headers.common['Authorization'] = `Bearer ${t}`;
      const res = await axios.get(`${API_URL}/auth/me`);
      setUser(res.data);
    } catch (e) {
      await logout();
    }
  };

  const login = async (email, password) => {
    const res = await axios.post(`${API_URL}/auth/login`, { email, password });
    await AsyncStorage.setItem('dreamvault_token', res.data.token);
    setToken(res.data.token);
    setUser(res.data.user);
    axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
    return res.data;
  };

  const register = async (email, password, name) => {
    const res = await axios.post(`${API_URL}/auth/register`, { email, password, name });
    await AsyncStorage.setItem('dreamvault_token', res.data.token);
    setToken(res.data.token);
    setUser(res.data.user);
    axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
    return res.data;
  };

  const logout = async () => {
    await AsyncStorage.removeItem('dreamvault_token');
    setToken(null);
    setUser(null);
    delete axios.defaults.headers.common['Authorization'];
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

// Landing/Auth Screen
const LandingScreen = ({ navigation }) => {
  const { login, register, user } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    setError('');
    setSubmitting(true);
    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await register(email, password, name);
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <StarryBackground>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.authContainer}>
          <View style={styles.logoContainer}>
            <Moon size={64} color={COLORS.purple} />
            <Text style={styles.logoTitle}>Dream Vault</Text>
            <Text style={styles.logoSubtitle}>Unlock the secrets of your subconscious</Text>
          </View>

          <GlassCard style={styles.authCard}>
            <View style={styles.tabContainer}>
              <TouchableOpacity
                style={[styles.tab, isLogin && styles.activeTab]}
                onPress={() => setIsLogin(true)}
              >
                <Text style={[styles.tabText, isLogin && styles.activeTabText]}>Sign In</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.tab, !isLogin && styles.activeTab]}
                onPress={() => setIsLogin(false)}
              >
                <Text style={[styles.tabText, !isLogin && styles.activeTabText]}>Sign Up</Text>
              </TouchableOpacity>
            </View>

            {!isLogin && (
              <TextInput
                style={styles.input}
                placeholder="Your Name"
                placeholderTextColor={COLORS.textMuted}
                value={name}
                onChangeText={setName}
              />
            )}
            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor={COLORS.textMuted}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor={COLORS.textMuted}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <PrimaryButton
              title={isLogin ? 'Enter the Vault' : 'Begin Your Journey'}
              onPress={handleSubmit}
              loading={submitting}
            />
          </GlassCard>
        </ScrollView>
      </SafeAreaView>
    </StarryBackground>
  );
};

// Dashboard Screen
const DashboardScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentDreams, setRecentDreams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
    const unsubscribe = navigation.addListener('focus', fetchData);
    return unsubscribe;
  }, [navigation]);

  const fetchData = async () => {
    try {
      const [statsRes, dreamsRes] = await Promise.all([
        axios.get(`${API_URL}/stats`),
        axios.get(`${API_URL}/dreams`),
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
      <StarryBackground>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.purple} />
        </View>
      </StarryBackground>
    );
  }

  return (
    <StarryBackground>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <Text style={styles.headerSubtitle}>Welcome back,</Text>
            <Text style={styles.headerTitle}>{user?.name || 'Dreamer'}</Text>
          </View>

          <View style={styles.statsGrid}>
            <GlassCard style={styles.statCard}>
              <Text style={styles.statValue}>{stats?.total_dreams || 0}</Text>
              <Text style={styles.statLabel}>Total Dreams</Text>
            </GlassCard>
            <GlassCard style={styles.statCard}>
              <Text style={styles.statValue}>{stats?.lucid_dreams || 0}</Text>
              <Text style={styles.statLabel}>Lucid Dreams</Text>
            </GlassCard>
            <GlassCard style={styles.statCard}>
              <Text style={styles.statValue}>{stats?.current_streak || 0}</Text>
              <Text style={styles.statLabel}>Current Streak</Text>
            </GlassCard>
            <GlassCard style={styles.statCard}>
              <Text style={styles.statValue}>{stats?.longest_streak || 0}</Text>
              <Text style={styles.statLabel}>Best Streak</Text>
            </GlassCard>
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Dreams</Text>
          </View>

          {recentDreams.length === 0 ? (
            <GlassCard style={styles.emptyCard}>
              <Sparkles size={48} color={COLORS.purple} style={{ opacity: 0.5 }} />
              <Text style={styles.emptyText}>Your dream journal awaits</Text>
              <PrimaryButton
                title="Record Your First Dream"
                onPress={() => navigation.navigate('NewDream')}
                style={{ marginTop: 16 }}
              />
            </GlassCard>
          ) : (
            recentDreams.map((dream) => (
              <DreamCard
                key={dream.id}
                dream={dream}
                onPress={() => navigation.navigate('DreamDetail', { id: dream.id })}
              />
            ))
          )}
        </ScrollView>

        <TouchableOpacity
          style={styles.fab}
          onPress={() => navigation.navigate('NewDream')}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={[COLORS.cyan, '#22d3ee']}
            style={styles.fabGradient}
          >
            <Plus size={24} color={COLORS.bg} />
          </LinearGradient>
        </TouchableOpacity>
      </SafeAreaView>
    </StarryBackground>
  );
};

// Dream Card Component
const DreamCard = ({ dream, onPress }) => {
  const theme = DREAM_THEMES.find((t) => t.name === dream.theme) || DREAM_THEMES[7];
  const ThemeIcon = theme.Icon;

  return (
    <GlassCard style={styles.dreamCard} onPress={onPress}>
      <View style={styles.dreamCardHeader}>
        <Text style={styles.dreamTitle} numberOfLines={1}>{dream.title}</Text>
        <Text style={styles.dreamDate}>
          {new Date(dream.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
        </Text>
      </View>
      <Text style={styles.dreamDescription} numberOfLines={2}>{dream.description}</Text>
      <View style={styles.dreamTags}>
        <View style={[styles.tag, { backgroundColor: `${theme.color}30` }]}>
          <ThemeIcon size={12} color={theme.color} />
          <Text style={[styles.tagText, { color: theme.color }]}>{dream.theme}</Text>
        </View>
        {dream.is_lucid && (
          <View style={[styles.tag, styles.lucidTag]}>
            <Eye size={12} color={COLORS.cyan} />
            <Text style={[styles.tagText, { color: COLORS.cyan }]}>Lucid</Text>
          </View>
        )}
        {dream.ai_insight && (
          <View style={[styles.tag, { backgroundColor: `${COLORS.purple}30` }]}>
            <Sparkles size={12} color={COLORS.purple} />
            <Text style={[styles.tagText, { color: COLORS.purple }]}>Analyzed</Text>
          </View>
        )}
      </View>
    </GlassCard>
  );
};

// Journal Screen
const JournalScreen = ({ navigation }) => {
  const [dreams, setDreams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchDreams();
    const unsubscribe = navigation.addListener('focus', fetchDreams);
    return unsubscribe;
  }, [navigation]);

  const fetchDreams = async () => {
    try {
      const res = await axios.get(`${API_URL}/dreams`);
      setDreams(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const filteredDreams = dreams.filter((d) => {
    if (filter === 'lucid') return d.is_lucid;
    if (filter === 'analyzed') return d.ai_insight;
    return true;
  });

  return (
    <StarryBackground>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Dream Journal</Text>
            <Text style={styles.headerSubtitle}>{dreams.length} dreams recorded</Text>
          </View>

          <View style={styles.filterContainer}>
            {['all', 'lucid', 'analyzed'].map((f) => (
              <TouchableOpacity
                key={f}
                style={[styles.filterButton, filter === f && styles.activeFilter]}
                onPress={() => setFilter(f)}
              >
                <Text style={[styles.filterText, filter === f && styles.activeFilterText]}>
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {loading ? (
            <ActivityIndicator size="large" color={COLORS.purple} style={{ marginTop: 40 }} />
          ) : filteredDreams.length === 0 ? (
            <GlassCard style={styles.emptyCard}>
              <BookOpen size={48} color={COLORS.purple} style={{ opacity: 0.5 }} />
              <Text style={styles.emptyText}>No dreams found</Text>
            </GlassCard>
          ) : (
            filteredDreams.map((dream) => (
              <DreamCard
                key={dream.id}
                dream={dream}
                onPress={() => navigation.navigate('DreamDetail', { id: dream.id })}
              />
            ))
          )}
        </ScrollView>

        <TouchableOpacity
          style={styles.fab}
          onPress={() => navigation.navigate('NewDream')}
          activeOpacity={0.8}
        >
          <LinearGradient colors={[COLORS.cyan, '#22d3ee']} style={styles.fabGradient}>
            <Plus size={24} color={COLORS.bg} />
          </LinearGradient>
        </TouchableOpacity>
      </SafeAreaView>
    </StarryBackground>
  );
};

// New/Edit Dream Screen
const DreamEntryScreen = ({ navigation, route }) => {
  const dreamId = route.params?.id;
  const isNew = !dreamId;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [theme, setTheme] = useState('Other');
  const [isLucid, setIsLucid] = useState(false);
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(!isNew);

  useEffect(() => {
    if (!isNew) {
      fetchDream();
    }
  }, [dreamId]);

  const fetchDream = async () => {
    try {
      const res = await axios.get(`${API_URL}/dreams/${dreamId}`);
      const d = res.data;
      setTitle(d.title);
      setDescription(d.description);
      setDate(d.date);
      setTheme(d.theme);
      setIsLucid(d.is_lucid);
      setTags(d.tags || []);
    } catch (e) {
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!title.trim() || !description.trim()) {
      Alert.alert('Missing Fields', 'Please fill in title and description');
      return;
    }
    setSaving(true);
    try {
      const data = { title, description, date, theme, is_lucid: isLucid, tags };
      if (isNew) {
        await axios.post(`${API_URL}/dreams`, data);
      } else {
        await axios.put(`${API_URL}/dreams/${dreamId}`, data);
      }
      navigation.goBack();
    } catch (e) {
      Alert.alert('Error', 'Failed to save dream');
    } finally {
      setSaving(false);
    }
  };

  const addTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  if (loading) {
    return (
      <StarryBackground>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.purple} />
        </View>
      </StarryBackground>
    );
  }

  return (
    <StarryBackground>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.entryHeader}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <ArrowLeft size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.entryTitle}>{isNew ? 'New Dream' : 'Edit Dream'}</Text>
          <TouchableOpacity
            onPress={handleSave}
            disabled={saving}
            style={styles.saveButton}
          >
            {saving ? (
              <ActivityIndicator size="small" color={COLORS.purple} />
            ) : (
              <Save size={24} color={COLORS.purple} />
            )}
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.formContent}>
          <Text style={styles.label}>Title</Text>
          <TextInput
            style={styles.input}
            placeholder="Give your dream a name..."
            placeholderTextColor={COLORS.textMuted}
            value={title}
            onChangeText={setTitle}
          />

          <Text style={styles.label}>Date</Text>
          <TextInput
            style={styles.input}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={COLORS.textMuted}
            value={date}
            onChangeText={setDate}
          />

          <Text style={styles.label}>Description</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Describe your dream in detail..."
            placeholderTextColor={COLORS.textMuted}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={6}
            textAlignVertical="top"
          />

          <Text style={styles.label}>Theme</Text>
          <View style={styles.themeGrid}>
            {DREAM_THEMES.map((t) => {
              const Icon = t.Icon;
              return (
                <TouchableOpacity
                  key={t.name}
                  style={[
                    styles.themeButton,
                    theme === t.name && styles.selectedTheme,
                  ]}
                  onPress={() => setTheme(t.name)}
                >
                  <Icon size={20} color={t.color} />
                  <Text style={styles.themeText}>{t.name}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.label}>Tags</Text>
          <View style={styles.tagInputContainer}>
            <TextInput
              style={[styles.input, { flex: 1, marginBottom: 0 }]}
              placeholder="Add a tag..."
              placeholderTextColor={COLORS.textMuted}
              value={tagInput}
              onChangeText={setTagInput}
              onSubmitEditing={addTag}
            />
            <TouchableOpacity style={styles.addTagButton} onPress={addTag}>
              <Text style={styles.addTagText}>Add</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.tagsContainer}>
            {tags.map((tag) => (
              <View key={tag} style={styles.tagChip}>
                <Text style={styles.tagChipText}>{tag}</Text>
                <TouchableOpacity onPress={() => setTags(tags.filter((t) => t !== tag))}>
                  <X size={14} color={COLORS.purple} />
                </TouchableOpacity>
              </View>
            ))}
          </View>

          <GlassCard style={styles.lucidToggle}>
            <View style={styles.lucidInfo}>
              <Eye size={24} color={COLORS.cyan} />
              <View style={{ marginLeft: 12 }}>
                <Text style={styles.lucidTitle}>Lucid Dream</Text>
                <Text style={styles.lucidSubtitle}>Were you aware you were dreaming?</Text>
              </View>
            </View>
            <TouchableOpacity
              style={[styles.toggle, isLucid && styles.toggleActive]}
              onPress={() => setIsLucid(!isLucid)}
            >
              <View style={[styles.toggleKnob, isLucid && styles.toggleKnobActive]} />
            </TouchableOpacity>
          </GlassCard>
        </ScrollView>
      </SafeAreaView>
    </StarryBackground>
  );
};

// Dream Detail Screen
const DreamDetailScreen = ({ navigation, route }) => {
  const { id } = route.params;
  const [dream, setDream] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    fetchDream();
  }, [id]);

  const fetchDream = async () => {
    try {
      const res = await axios.get(`${API_URL}/dreams/${id}`);
      setDream(res.data);
    } catch (e) {
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const generateInsight = async () => {
    setGenerating(true);
    try {
      const res = await axios.post(`${API_URL}/dreams/${id}/insight`);
      setDream({ ...dream, ai_insight: res.data.insight });
    } catch (e) {
      Alert.alert('Error', 'Failed to generate insight. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  const deleteDream = () => {
    Alert.alert('Delete Dream', 'Are you sure you want to delete this dream?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await axios.delete(`${API_URL}/dreams/${id}`);
            navigation.goBack();
          } catch (e) {
            Alert.alert('Error', 'Failed to delete dream');
          }
        },
      },
    ]);
  };

  if (loading || !dream) {
    return (
      <StarryBackground>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.purple} />
        </View>
      </StarryBackground>
    );
  }

  const theme = DREAM_THEMES.find((t) => t.name === dream.theme) || DREAM_THEMES[7];
  const ThemeIcon = theme.Icon;

  return (
    <StarryBackground>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.entryHeader}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <ArrowLeft size={24} color={COLORS.text} />
          </TouchableOpacity>
          <View style={{ flex: 1 }} />
          <TouchableOpacity
            onPress={() => navigation.navigate('EditDream', { id: dream.id })}
            style={styles.iconButton}
          >
            <Edit2 size={20} color={COLORS.text} />
          </TouchableOpacity>
          <TouchableOpacity onPress={deleteDream} style={styles.iconButton}>
            <Trash2 size={20} color="#f87171" />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
          <View style={styles.dreamDateContainer}>
            <Clock size={14} color={COLORS.textSecondary} />
            <Text style={styles.dreamDateText}>
              {new Date(dream.date).toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </Text>
          </View>

          <Text style={styles.detailTitle}>{dream.title}</Text>

          <View style={styles.dreamTags}>
            <View style={[styles.tag, { backgroundColor: `${theme.color}30` }]}>
              <ThemeIcon size={14} color={theme.color} />
              <Text style={[styles.tagText, { color: theme.color }]}>{dream.theme}</Text>
            </View>
            {dream.is_lucid && (
              <View style={[styles.tag, styles.lucidTag]}>
                <Eye size={14} color={COLORS.cyan} />
                <Text style={[styles.tagText, { color: COLORS.cyan }]}>Lucid Dream</Text>
              </View>
            )}
            {dream.tags?.map((tag) => (
              <View key={tag} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>

          <GlassCard style={styles.descriptionCard}>
            <Text style={styles.descriptionLabel}>Dream Description</Text>
            <Text style={styles.descriptionText}>{dream.description}</Text>
          </GlassCard>

          <GlassCard style={styles.insightCard}>
            <View style={styles.insightHeader}>
              <Sparkles size={20} color={COLORS.purple} />
              <Text style={styles.insightTitle}>AI Dream Insight</Text>
            </View>

            {dream.ai_insight ? (
              <Text style={styles.insightText}>{dream.ai_insight}</Text>
            ) : (
              <View style={styles.generateContainer}>
                <Text style={styles.generateText}>Unlock the hidden meanings in your dream</Text>
                <PrimaryButton
                  title={generating ? 'Analyzing...' : 'Generate Insight'}
                  onPress={generateInsight}
                  loading={generating}
                  style={{ marginTop: 16 }}
                />
              </View>
            )}
          </GlassCard>
        </ScrollView>
      </SafeAreaView>
    </StarryBackground>
  );
};

// Calendar Screen
const CalendarScreen = ({ navigation }) => {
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
      const res = await axios.get(`${API_URL}/calendar/${year}/${month}`);
      setCalendarData(res.data.days || {});
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const goToPrevMonth = () => setCurrentDate(new Date(year, month - 2, 1));
  const goToNextMonth = () => setCurrentDate(new Date(year, month, 1));

  const getDaysInMonth = (y, m) => new Date(y, m, 0).getDate();
  const getFirstDayOfMonth = (y, m) => new Date(y, m - 1, 1).getDay();

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  const today = new Date();
  const isToday = (day) =>
    today.getFullYear() === year && today.getMonth() + 1 === month && today.getDate() === day;

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const renderDays = () => {
    const days = [];
    for (let i = 0; i < firstDay; i++) {
      days.push(<View key={`empty-${i}`} style={styles.calendarDay} />);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const dreamsOnDay = calendarData[dateStr];
      const hasLucid = dreamsOnDay?.some((d) => d.is_lucid);

      days.push(
        <TouchableOpacity
          key={day}
          style={[
            styles.calendarDay,
            dreamsOnDay && (hasLucid ? styles.lucidDay : styles.hasDreamDay),
            isToday(day) && styles.todayDay,
          ]}
          onPress={() => dreamsOnDay && navigation.navigate('DreamDetail', { id: dreamsOnDay[0].id })}
          disabled={!dreamsOnDay}
        >
          <Text
            style={[
              styles.calendarDayText,
              dreamsOnDay && { color: hasLucid ? COLORS.cyan : COLORS.purple, fontWeight: '600' },
            ]}
          >
            {day}
          </Text>
        </TouchableOpacity>
      );
    }
    return days;
  };

  return (
    <StarryBackground>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
          <Text style={styles.headerTitle}>Dream Calendar</Text>

          <GlassCard style={styles.calendarCard}>
            <View style={styles.calendarHeader}>
              <TouchableOpacity onPress={goToPrevMonth} style={styles.calendarNav}>
                <ChevronLeft size={24} color={COLORS.text} />
              </TouchableOpacity>
              <Text style={styles.calendarMonth}>{monthNames[month - 1]} {year}</Text>
              <TouchableOpacity onPress={goToNextMonth} style={styles.calendarNav}>
                <ChevronRight size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.weekDays}>
              {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
                <Text key={d} style={styles.weekDayText}>{d}</Text>
              ))}
            </View>

            {loading ? (
              <ActivityIndicator size="large" color={COLORS.purple} style={{ marginVertical: 40 }} />
            ) : (
              <View style={styles.calendarGrid}>{renderDays()}</View>
            )}

            <View style={styles.calendarLegend}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: `${COLORS.purple}80` }]} />
                <Text style={styles.legendText}>Dream</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: `${COLORS.cyan}80` }]} />
                <Text style={styles.legendText}>Lucid</Text>
              </View>
            </View>
          </GlassCard>
        </ScrollView>
      </SafeAreaView>
    </StarryBackground>
  );
};

// Patterns Screen
const PatternsScreen = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await axios.get(`${API_URL}/stats`);
      setStats(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const achievements = [
    { name: 'First Dream', Icon: BookOpen, unlocked: stats?.total_dreams >= 1 },
    { name: 'Week Streak', Icon: Zap, unlocked: stats?.longest_streak >= 7 },
    { name: 'Lucid Explorer', Icon: Eye, unlocked: stats?.lucid_dreams >= 1 },
    { name: 'Dream Master', Icon: Award, unlocked: stats?.total_dreams >= 50 },
    { name: 'Month Streak', Icon: Clock, unlocked: stats?.longest_streak >= 30 },
    { name: '10 Lucids', Icon: Sparkles, unlocked: stats?.lucid_dreams >= 10 },
  ];

  if (loading) {
    return (
      <StarryBackground>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.purple} />
        </View>
      </StarryBackground>
    );
  }

  const sortedThemes = stats?.themes_count
    ? Object.entries(stats.themes_count).sort((a, b) => b[1] - a[1])
    : [];

  return (
    <StarryBackground>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Dream Patterns</Text>
            <Text style={styles.headerSubtitle}>Discover your dream insights</Text>
          </View>

          <Text style={styles.sectionTitle}>Achievements</Text>
          <View style={styles.achievementsGrid}>
            {achievements.map((a) => {
              const Icon = a.Icon;
              return (
                <GlassCard
                  key={a.name}
                  style={[styles.achievementCard, !a.unlocked && { opacity: 0.4 }]}
                >
                  <Icon size={28} color={a.unlocked ? COLORS.cyan : COLORS.textMuted} />
                  <Text style={styles.achievementText}>{a.name}</Text>
                </GlassCard>
              );
            })}
          </View>

          {sortedThemes.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>Dream Themes</Text>
              <GlassCard style={styles.themesCard}>
                {sortedThemes.map(([themeName, count]) => {
                  const theme = DREAM_THEMES.find((t) => t.name === themeName);
                  const Icon = theme?.Icon || Sparkles;
                  const maxCount = sortedThemes[0][1];
                  const percentage = (count / maxCount) * 100;

                  return (
                    <View key={themeName} style={styles.themeRow}>
                      <Icon size={18} color={theme?.color || COLORS.purple} />
                      <Text style={styles.themeRowName}>{themeName}</Text>
                      <View style={styles.themeBar}>
                        <LinearGradient
                          colors={[COLORS.purple, COLORS.cyan]}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 0 }}
                          style={[styles.themeBarFill, { width: `${percentage}%` }]}
                        />
                      </View>
                      <Text style={styles.themeRowCount}>{count}</Text>
                    </View>
                  );
                })}
              </GlassCard>
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </StarryBackground>
  );
};

// Profile Screen
const ProfileScreen = ({ navigation }) => {
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await axios.get(`${API_URL}/profile`);
      setProfile(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: logout },
    ]);
  };

  const toggleStreakFreeze = async () => {
    try {
      const res = await axios.put(`${API_URL}/profile`, {
        streak_freeze: !profile.streak_freeze,
      });
      setProfile(res.data);
    } catch (e) {
      Alert.alert('Error', 'Failed to update setting');
    }
  };

  if (loading) {
    return (
      <StarryBackground>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.purple} />
        </View>
      </StarryBackground>
    );
  }

  return (
    <StarryBackground>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
          <Text style={styles.headerTitle}>Profile</Text>

          <GlassCard style={styles.profileCard}>
            <LinearGradient
              colors={[COLORS.purple, COLORS.cyan]}
              style={styles.avatar}
            >
              <Text style={styles.avatarText}>{user?.name?.charAt(0) || 'D'}</Text>
            </LinearGradient>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{user?.name || 'Dreamer'}</Text>
              <Text style={styles.profileEmail}>{user?.email}</Text>
            </View>
          </GlassCard>

          <Text style={styles.sectionTitle}>Settings</Text>

          <GlassCard style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Clock size={20} color={COLORS.purple} />
              <View style={{ marginLeft: 12 }}>
                <Text style={styles.settingTitle}>Reminder Time</Text>
                <Text style={styles.settingSubtitle}>{profile?.notification_time || '08:00'}</Text>
              </View>
            </View>
          </GlassCard>

          <GlassCard style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Zap size={20} color={COLORS.cyan} />
              <View style={{ marginLeft: 12 }}>
                <Text style={styles.settingTitle}>Streak Freeze</Text>
                <Text style={styles.settingSubtitle}>Protect your streak</Text>
              </View>
            </View>
            <TouchableOpacity
              style={[styles.toggle, profile?.streak_freeze && styles.toggleActive]}
              onPress={toggleStreakFreeze}
            >
              <View style={[styles.toggleKnob, profile?.streak_freeze && styles.toggleKnobActive]} />
            </TouchableOpacity>
          </GlassCard>

          <TouchableOpacity onPress={handleLogout}>
            <GlassCard style={styles.logoutButton}>
              <LogOut size={20} color="#f87171" />
              <Text style={styles.logoutText}>Sign Out</Text>
            </GlassCard>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </StarryBackground>
  );
};

// Tab Navigator
const TabNavigator = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      headerShown: false,
      tabBarStyle: styles.tabBar,
      tabBarActiveTintColor: COLORS.purple,
      tabBarInactiveTintColor: COLORS.textMuted,
      tabBarIcon: ({ color, size }) => {
        const icons = {
          Dashboard: Moon,
          Journal: BookOpen,
          Calendar: Calendar,
          Patterns: BarChart3,
          Profile: User,
        };
        const Icon = icons[route.name];
        return <Icon size={size} color={color} />;
      },
    })}
  >
    <Tab.Screen name="Dashboard" component={DashboardScreen} />
    <Tab.Screen name="Journal" component={JournalScreen} />
    <Tab.Screen name="Calendar" component={CalendarScreen} />
    <Tab.Screen name="Patterns" component={PatternsScreen} />
    <Tab.Screen name="Profile" component={ProfileScreen} />
  </Tab.Navigator>
);

// Main App Navigator
const AppNavigator = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <StarryBackground>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.purple} />
        </View>
      </StarryBackground>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!user ? (
        <Stack.Screen name="Landing" component={LandingScreen} />
      ) : (
        <>
          <Stack.Screen name="Main" component={TabNavigator} />
          <Stack.Screen name="NewDream" component={DreamEntryScreen} />
          <Stack.Screen name="EditDream" component={DreamEntryScreen} />
          <Stack.Screen name="DreamDetail" component={DreamDetailScreen} />
        </>
      )}
    </Stack.Navigator>
  );
};

// Main App
export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer theme={DarkTheme}>
        <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />
        <AppNavigator />
      </NavigationContainer>
    </AuthProvider>
  );
}

// Styles
const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  stars: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  star: {
    position: 'absolute',
    backgroundColor: '#fff',
    borderRadius: 50,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100,
  },
  
  // Glass Card
  glassCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 12,
  },
  
  // Primary Button
  primaryButton: {
    borderRadius: 50,
    overflow: 'hidden',
  },
  buttonGradient: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  disabledButton: {
    opacity: 0.5,
  },
  
  // Auth Screen
  authContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoTitle: {
    fontSize: 42,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 16,
  },
  logoSubtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginTop: 8,
  },
  authCard: {
    padding: 24,
  },
  tabContainer: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: COLORS.purple,
  },
  tabText: {
    fontSize: 16,
    color: COLORS.textMuted,
  },
  activeTabText: {
    color: COLORS.purple,
    fontWeight: '600',
  },
  input: {
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: COLORS.text,
    marginBottom: 12,
  },
  textArea: {
    minHeight: 150,
    textAlignVertical: 'top',
  },
  errorText: {
    color: '#f87171',
    textAlign: 'center',
    marginBottom: 12,
  },
  
  // Header
  header: {
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.text,
  },
  headerSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  
  // Stats
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
    marginBottom: 24,
  },
  statCard: {
    width: (width - 52) / 2,
    marginHorizontal: 6,
    alignItems: 'center',
    paddingVertical: 20,
  },
  statValue: {
    fontSize: 36,
    fontWeight: '700',
    color: COLORS.purple,
  },
  statLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  
  // Section
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 12,
  },
  
  // Empty State
  emptyCard: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginTop: 16,
  },
  
  // Dream Card
  dreamCard: {
    marginBottom: 12,
  },
  dreamCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  dreamTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
  },
  dreamDate: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  dreamDescription: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
    marginBottom: 12,
  },
  dreamTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${COLORS.purple}30`,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 50,
    gap: 4,
  },
  lucidTag: {
    backgroundColor: `${COLORS.cyan}30`,
  },
  tagText: {
    fontSize: 12,
    color: COLORS.purple,
    fontWeight: '500',
  },
  
  // FAB
  fab: {
    position: 'absolute',
    bottom: 100,
    right: 20,
    borderRadius: 50,
    elevation: 5,
    shadowColor: COLORS.cyan,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  fabGradient: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  // Filter
  filterContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  activeFilter: {
    backgroundColor: COLORS.purple,
  },
  filterText: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  activeFilterText: {
    color: '#fff',
    fontWeight: '600',
  },
  
  // Entry Header
  entryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    padding: 8,
  },
  entryTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    textAlign: 'center',
  },
  saveButton: {
    padding: 8,
  },
  iconButton: {
    padding: 8,
    marginLeft: 8,
  },
  formContent: {
    padding: 20,
  },
  label: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  
  // Theme Grid
  themeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
    marginBottom: 20,
  },
  themeButton: {
    width: (width - 56) / 4,
    margin: 4,
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  selectedTheme: {
    backgroundColor: `${COLORS.purple}30`,
    borderColor: COLORS.purple,
  },
  themeText: {
    fontSize: 11,
    color: COLORS.text,
    marginTop: 4,
  },
  
  // Tags
  tagInputContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  addTagButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 16,
    borderRadius: 12,
    justifyContent: 'center',
  },
  addTagText: {
    color: COLORS.text,
    fontWeight: '500',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  tagChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${COLORS.purple}30`,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 50,
    gap: 8,
  },
  tagChipText: {
    color: COLORS.purple,
    fontSize: 14,
  },
  
  // Lucid Toggle
  lucidToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  lucidInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  lucidTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  lucidSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  toggle: {
    width: 52,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  toggleActive: {
    backgroundColor: COLORS.cyan,
  },
  toggleKnob: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#fff',
  },
  toggleKnobActive: {
    alignSelf: 'flex-end',
  },
  
  // Dream Detail
  dreamDateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  dreamDateText: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  detailTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 16,
  },
  descriptionCard: {
    marginTop: 16,
  },
  descriptionLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  descriptionText: {
    fontSize: 16,
    color: COLORS.text,
    lineHeight: 24,
  },
  insightCard: {
    marginTop: 8,
  },
  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  insightTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
  },
  insightText: {
    fontSize: 15,
    color: COLORS.text,
    lineHeight: 24,
  },
  generateContainer: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  generateText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  
  // Calendar
  calendarCard: {
    padding: 20,
  },
  calendarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  calendarNav: {
    padding: 8,
  },
  calendarMonth: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.text,
  },
  weekDays: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  weekDayText: {
    width: (width - 80) / 7,
    textAlign: 'center',
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  calendarDay: {
    width: (width - 80) / 7,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
  },
  calendarDayText: {
    fontSize: 14,
    color: COLORS.text,
  },
  hasDreamDay: {
    backgroundColor: `${COLORS.purple}40`,
  },
  lucidDay: {
    backgroundColor: `${COLORS.cyan}40`,
  },
  todayDay: {
    borderWidth: 2,
    borderColor: COLORS.purple,
  },
  calendarLegend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 24,
    marginTop: 20,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  legendText: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  
  // Achievements
  achievementsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
    marginBottom: 24,
  },
  achievementCard: {
    width: (width - 64) / 3,
    margin: 6,
    alignItems: 'center',
    paddingVertical: 16,
  },
  achievementText: {
    fontSize: 11,
    color: COLORS.text,
    marginTop: 8,
    textAlign: 'center',
  },
  
  // Theme Distribution
  themesCard: {
    padding: 16,
  },
  themeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  themeRowName: {
    width: 70,
    fontSize: 14,
    color: COLORS.text,
    marginLeft: 8,
  },
  themeBar: {
    flex: 1,
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  themeBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  themeRowCount: {
    width: 30,
    textAlign: 'right',
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  
  // Profile
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    marginBottom: 24,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
  },
  profileInfo: {
    marginLeft: 16,
  },
  profileName: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.text,
  },
  profileEmail: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    marginBottom: 8,
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.text,
  },
  settingSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    marginTop: 16,
  },
  logoutText: {
    fontSize: 16,
    color: '#f87171',
  },
  
  // Tab Bar
  tabBar: {
    backgroundColor: COLORS.bg,
    borderTopColor: COLORS.border,
    borderTopWidth: 1,
    height: 80,
    paddingBottom: 20,
    paddingTop: 10,
  },
});
