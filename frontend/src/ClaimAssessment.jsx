import { useState } from 'react';

export default function ClaimAssessment() {
  const [claim, setClaim] = useState('');
  const [evidence, setEvidence] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!claim.trim() || !evidence.trim()) return;

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch('/api/claims/assess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ claim, evidence }),
      });

      if (!res.ok) throw new Error('Assessment failed. Please try again.');

      const data = await res.json();
      setResult(data.assessment);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-semibold text-gray-900 mb-1">
        Claims Intelligence Engine
      </h1>
      <p className="text-sm text-gray-500 mb-6">
        Submit a product claim and its supporting clinical evidence for AI-assisted review.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Proposed Claim
          </label>
          <input
            type="text"
            value={claim}
            onChange={(e) => setClaim(e.target.value)}
            placeholder='e.g. "Reduces wrinkles by 20% in 4 weeks"'
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm
                       focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Clinical Study Evidence
          </label>
          <textarea
            value={evidence}
            onChange={(e) => setEvidence(e.target.value)}
            rows={6}
            placeholder="Paste the relevant study results, methodology, and findings here..."
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm
                       focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading || !claim.trim() || !evidence.trim()}
          className="w-full flex items-center justify-center gap-2 rounded-lg
                     bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white
                     hover:bg-indigo-700 disabled:bg-indigo-300
                     disabled:cursor-not-allowed transition-colors"
        >
          {isLoading && (
            <svg
              className="animate-spin h-4 w-4 text-white"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          )}
          {isLoading ? 'Assessing claim...' : 'Assess Claim'}
        </button>
      </form>

      {error && (
        <p className="mt-4 text-sm text-red-600">{error}</p>
      )}

      {isLoading && <SkeletonCard />}

      {result && !isLoading && <ResultCard result={result} />}
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="mt-6 rounded-xl border border-gray-200 p-5 animate-pulse">
      <div className="h-5 w-24 bg-gray-200 rounded mb-4" />
      <div className="h-2 w-full bg-gray-200 rounded mb-2" />
      <div className="h-3 w-full bg-gray-200 rounded mb-4" />
      <div className="h-16 w-full bg-gray-100 rounded" />
    </div>
  );
}

function ResultCard({ result }) {
  const { 
    isJustified, 
    confidenceScore, 
    reasoning, 
    evidenceQuality = 'N/A', 
    riskLevel = 'N/A', 
    missingInformation = [], 
    suggestedRevision 
  } = result;
  
  const percent = Math.round((confidenceScore || 0) * 100);

  const handleCopy = () => {
    if (suggestedRevision) {
      navigator.clipboard.writeText(suggestedRevision);
      alert('Suggested revision copied to clipboard!');
    }
  };

  return (
    <div className="mt-8 rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      {/* Header section with Verdict and Confidence */}
      <div className="p-5 border-b border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-bold ${
              isJustified
                ? 'bg-green-100 text-green-700'
                : 'bg-red-100 text-red-700'
            }`}
          >
            {isJustified ? '✅ Claim Justified' : '❌ Claim Rejected'}
          </span>
          <span className="text-sm font-medium text-gray-700">
            {percent}% Confidence
          </span>
        </div>

        <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              isJustified ? 'bg-green-500' : 'bg-red-500'
            }`}
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      {/* Meta tags section */}
      <div className="bg-gray-50 px-5 py-3 flex gap-4 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Evidence Quality:</span>
          <span className={`text-xs font-bold px-2 py-0.5 rounded border ${
            evidenceQuality === 'STRONG' ? 'bg-emerald-100 border-emerald-200 text-emerald-800' : 'bg-white border-gray-200 text-gray-700'
          }`}>
            {evidenceQuality}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Risk Level:</span>
          <span className={`text-xs font-bold px-2 py-0.5 rounded border ${
            riskLevel === 'CRITICAL' ? 'bg-red-100 border-red-200 text-red-800' : 'bg-white border-gray-200 text-gray-700'
          }`}>
            {riskLevel}
          </span>
        </div>
      </div>

      {/* Reasoning & Gaps section */}
      <div className="p-5 space-y-4">
        <div>
          <h4 className="text-sm font-semibold text-gray-900 mb-1">AI Reasoning</h4>
          <p className="text-sm text-gray-700 leading-relaxed">{reasoning}</p>
        </div>

        {missingInformation.length > 0 && (
          <div className="bg-orange-50 border border-orange-100 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-orange-900 mb-2">Missing Information Found</h4>
            <ul className="list-disc list-inside text-sm text-orange-800 space-y-1">
              {missingInformation.map((info, idx) => (
                <li key={idx}>{info}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Suggested Revision Action Block */}
        {!isJustified && suggestedRevision && (
          <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-4 mt-2">
            <div className="flex justify-between items-start mb-2">
              <h4 className="text-sm font-bold text-indigo-900">Suggested Safe Claim</h4>
              <button 
                onClick={handleCopy}
                className="text-xs font-bold bg-white text-indigo-600 border border-indigo-200 px-3 py-1.5 rounded-md hover:bg-indigo-50 transition-colors shadow-sm"
              >
                📋 Copy
              </button>
            </div>
            <p className="text-sm text-indigo-800 italic">"{suggestedRevision}"</p>
          </div>
        )}
      </div>
    </div>
  );
}