
import React, { useState, useEffect } from 'react';
import { GeminiService } from './services/geminiService';
import { AnalysisResponse } from './types';
import MetricCard from './components/MetricCard';
import TFIDFChart from './components/TFIDFChart';

const App: React.FC = () => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);
  const [gemini, setGemini] = useState<GeminiService | null>(null);

  useEffect(() => {
    setGemini(new GeminiService());
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() || !gemini) return;

    setLoading(true);
    setError(null);
    try {
      const result = await gemini.searchAndAnalyze(query);
      setAnalysis(result);
    } catch (err: any) {
      console.error(err);
      setError("Failed to fetch search metrics. Please check your API configuration or network.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pb-20 selection:bg-blue-500/30">
      {/* Header */}
      <nav className="sticky top-0 z-50 glass border-b border-slate-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg shadow-lg shadow-blue-500/20">
            <i className="fa-solid fa-microscope text-white"></i>
          </div>
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
            SiteMetrics AI
          </h1>
        </div>
        <div className="hidden md:flex gap-6 text-sm text-slate-400 font-medium">
          <span className="hover:text-blue-400 cursor-pointer transition-colors">Documentation</span>
          <span className="hover:text-blue-400 cursor-pointer transition-colors">API Keys</span>
          <span className="hover:text-blue-400 cursor-pointer transition-colors">Benchmarks</span>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="max-w-5xl mx-auto mt-16 px-6 text-center">
        <h2 className="text-4xl md:text-5xl font-extrabold mb-6 tracking-tight">
          Analyze Google Results <span className="text-blue-500 text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-indigo-500">at Scale</span>
        </h2>
        <p className="text-slate-400 text-lg mb-8 max-w-2xl mx-auto leading-relaxed">
          Deep crawl into Google Search data. Get real-time metrics for Authority, Precision, Recall, and TF-IDF proxies using Gemini 3's advanced reasoning.
        </p>

        <form onSubmit={handleSearch} className="relative max-w-2xl mx-auto group">
          <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl blur opacity-20 group-focus-within:opacity-40 transition duration-500"></div>
          <div className="relative flex items-center">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for any topic or competitor..."
              className="w-full bg-slate-900 border border-slate-700 rounded-xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-slate-100 placeholder-slate-500 transition-all"
            />
            <i className="fa-solid fa-magnifying-glass absolute left-4 text-slate-500"></i>
            <button
              type="submit"
              disabled={loading}
              className="absolute right-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-800 disabled:text-slate-500 text-white font-semibold rounded-lg transition-all"
            >
              {loading ? <i className="fa-solid fa-circle-notch animate-spin"></i> : "Analyze"}
            </button>
          </div>
        </form>
      </header>

      {/* Error Message */}
      {error && (
        <div className="max-w-4xl mx-auto mt-8 px-6">
          <div className="bg-red-500/10 border border-red-500/30 text-red-500 p-4 rounded-xl flex items-center gap-3">
            <i className="fa-solid fa-triangle-exclamation"></i>
            <p className="text-sm font-medium">{error}</p>
          </div>
        </div>
      )}

      {/* Analysis Results */}
      {analysis && (
        <main className="max-w-7xl mx-auto mt-12 px-6 space-y-8">
          {/* Summary Section */}
          <section className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5">
              <i className="fa-solid fa-quote-right text-6xl"></i>
            </div>
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-slate-100">
              <i className="fa-solid fa-chart-line text-blue-500"></i>
              Performance Summary
            </h3>
            <p className="text-slate-300 leading-relaxed italic text-lg">
              "{analysis.summary}"
            </p>
          </section>

          {/* Result Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {analysis.results.map((result, idx) => {
              const ageValue = Number(result.metrics.domainAgeYears) || 0;
              // Normalize age for the bar: 0-25 years maps to 0-100%
              const normalizedAge = Math.min(1, ageValue / 25);

              return (
                <section key={idx} className="h-full">
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 h-full flex flex-col hover:border-blue-500/40 transition-all group shadow-xl">
                    <div className="flex justify-between items-start mb-4 gap-3">
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-lg text-slate-100 truncate group-hover:text-blue-400 transition-colors">
                          {result.title}
                        </h4>
                        <a 
                          href={result.url} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="text-xs text-blue-500 truncate block hover:underline mt-1"
                        >
                          {result.url}
                        </a>
                      </div>
                      <span className="shrink-0 bg-slate-800 text-slate-400 text-[10px] uppercase font-bold px-2 py-1 rounded border border-slate-700">
                        Rank #{idx + 1}
                      </span>
                    </div>

                    <p className="text-slate-400 text-sm mb-6 line-clamp-3 leading-relaxed">
                      {result.snippet}
                    </p>

                    <div className="grid grid-cols-2 gap-4 mb-6">
                      <MetricCard label="Relevance" value={result.metrics.relevanceScore} color="bg-blue-500" />
                      <MetricCard label="Authority" value={Number(result.metrics.authoritativeness) || 0} color="bg-orange-500" />
                      <MetricCard label="Precision" value={result.metrics.precision} color="bg-purple-500" />
                      <MetricCard label="Recall" value={result.metrics.recall} color="bg-pink-500" />
                      <div className="col-span-2">
                        <MetricCard 
                          label="Domain Age" 
                          value={normalizedAge} 
                          displayValue={`${ageValue}Y`} 
                        />
                      </div>
                    </div>

                    <div className="mt-auto pt-6 border-t border-slate-800">
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Semantic Profile</span>
                      </div>
                      <TFIDFChart data={result.metrics.tfidf} />
                    </div>
                  </div>
                </section>
              );
            })}
          </div>
        </main>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="max-w-7xl mx-auto mt-12 px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 animate-pulse">
              <div className="h-5 w-3/4 bg-slate-800 rounded mb-4"></div>
              <div className="h-3 w-1/2 bg-slate-800 rounded mb-8"></div>
              <div className="h-24 bg-slate-800 rounded mb-8"></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="h-2 bg-slate-800 rounded"></div>
                <div className="h-2 bg-slate-800 rounded"></div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!analysis && !loading && !error && (
        <div className="max-w-4xl mx-auto mt-24 text-center px-6">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-slate-900 border border-slate-800 rounded-3xl mb-6 shadow-xl shadow-slate-900/50">
            <i className="fa-solid fa-magnifying-glass-chart text-3xl text-slate-600"></i>
          </div>
          <h3 className="text-xl font-bold mb-2 text-slate-100">Ready for Deep Crawl</h3>
          <p className="text-slate-500 max-w-sm mx-auto">
            Analyze any topic or niche to see real-time performance metrics and content importance scores.
          </p>
        </div>
      )}
      
      {/* Footer */}
      <footer className="fixed bottom-0 left-0 right-0 glass border-t border-slate-800 p-3 text-center text-[10px] text-slate-500 font-medium tracking-wide">
        POWERED BY GEMINI 3 FLASH • GOOGLE SEARCH GROUNDING • REAL-TIME ANALYSIS
      </footer>
    </div>
  );
};

export default App;
