import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import axios from 'axios';
import { API_BASE } from '../config';

const QuranDataContext = createContext();

export const useQuranData = () => useContext(QuranDataContext);

const CACHE_KEY_SURAHS = 'tadabbur_cache_surahs_v2';
const CACHE_KEY_GRAPH = 'tadabbur_cache_graph';
const CACHE_EXPIRY = 1000 * 60 * 60 * 24; // 24 hours

const EMPTY_GRAPH = { nodes: [], links: [] };

const readCache = (key) => {
  try {
    const cached = JSON.parse(localStorage.getItem(key));
    return cached && Date.now() - cached.timestamp < CACHE_EXPIRY ? cached : null;
  } catch (e) {
    console.error("Cache parsing error", e);
    return null;
  }
};

const writeCache = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify({ ...value, timestamp: Date.now() }));
  } catch (e) {
    console.error("Cache write error", e); // e.g. storage full or blocked
  }
};

export const QuranDataProvider = ({ children }) => {
  const [surahs, setSurahs] = useState({});
  const [surahsList, setSurahsList] = useState([]);
  const [graphData, setGraphData] = useState(EMPTY_GRAPH);
  const [graphLoading, setGraphLoading] = useState(true);
  const [graphError, setGraphError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('theme');
    if (saved) return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  const lang = 'ar';

  const fetchSurahs = useCallback(async (force = false) => {
    const cached = force ? null : readCache(CACHE_KEY_SURAHS);
    if (cached?.list?.length) {
      setSurahs(cached.dict);
      setSurahsList(cached.list);
      setError(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const { data } = await axios.get(`${API_BASE}/surahs`);
      const list = data || [];
      const dict = Object.fromEntries(list.map(s => [s.id, s]));
      setSurahs(dict);
      setSurahsList(list);
      if (list.length) writeCache(CACHE_KEY_SURAHS, { dict, list });
    } catch (err) {
      console.error("Data fetch error:", err);
      setError(err.message || "Failed to load Quran data");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchGraph = useCallback(async (force = false) => {
    const cached = force ? null : readCache(CACHE_KEY_GRAPH);
    if (cached?.data?.nodes?.length) {
      setGraphData(cached.data);
      setGraphError(null);
      setGraphLoading(false);
      return;
    }

    setGraphLoading(true);
    setGraphError(null);
    try {
      const { data } = await axios.get(`${API_BASE}/graph`);
      // The API can answer 200 with no nodes; never cache that as a valid graph
      if (!data?.nodes?.length) throw new Error(data?.error || "Empty graph received");
      setGraphData(data);
      writeCache(CACHE_KEY_GRAPH, { data });
    } catch (err) {
      console.error("Failed to fetch graph data:", err);
      setGraphData(EMPTY_GRAPH);
      setGraphError(err.message || "Failed to load graph data");
    } finally {
      setGraphLoading(false);
    }
  }, []);

  useEffect(() => {
    if (theme === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.removeItem('tadabbur_cache_surahs'); // held the wrong surah names
    // Surahs first, so the index renders without waiting for the heavier graph
    fetchSurahs().then(() => fetchGraph());
  }, [fetchSurahs, fetchGraph]);

  const toggleTheme = useCallback(() => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  }, []);

  const value = useMemo(() => ({
    surahs,
    surahsList,
    graphData,
    graphLoading,
    graphError,
    loading,
    error,
    theme,
    toggleTheme,
    lang,
    isRtl: true,
    refreshData: () => fetchSurahs(true),
    refreshGraph: () => fetchGraph(true)
  }), [surahs, surahsList, graphData, graphLoading, graphError, loading, error, theme, toggleTheme, fetchSurahs, fetchGraph]);

  return (
    <QuranDataContext.Provider value={value}>
      {children}
    </QuranDataContext.Provider>
  );
};
