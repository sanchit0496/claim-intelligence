import { useState } from 'react';

/**
 * Main page component for submitting a product claim + clinical evidence
 * and viewing the AI-generated justification verdict.
 *
 * Handles the full request lifecycle: idle -> loading (spinner + skeleton)
 * -> result card, or an inline error message on failure.
 */
export default function ClaimAssessment() {
  const [claim, setClaim] = useState('');
  const [evidence, setEvidence] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  /**
   * Submits the claim + evidence to the backend and stores the result
   * (or error) in state. Prevented from firing with empty fields.
   *
   * @param {React.FormEvent} e - form submit event
   */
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
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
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

/**
 * Placeholder card shown while the assessment request is in flight.
 * Purely presentational — no props, no state.
 */
function SkeletonCard() {
  return (
    <div className="mt-6 rounded-xl border border-gray-200 p-5 animate-pulse">
      <div className="h-5 w-24 bg-gray-200 rounded mb-4" />
      <div className="h-2 w-full bg-gray-200 rounded mb-2" />
      <div className="h-3 w-full bg-gray-200 rounded mb-1" />
      <div className="h-3 w-3/4 bg-gray-200 rounded" />
    </div>
  );
}

/**
 * Renders the final verdict: justified/not-justified badge, a confidence
 * progress bar, and the model's plain-text reasoning.
 *
 * @param {{ result: { isJustified: boolean, confidenceScore: number, reasoning: string } }} props
 */
function ResultCard({ result }) {
  const { isJustified, confidenceScore, reasoning } = result;
  const percent = Math.round(confidenceScore * 100);

  return (
    <div className="mt-6 rounded-xl border border-gray-200 p-5">
      <div className="flex items-center justify-between mb-4">
        <span
          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
            isJustified
              ? 'bg-green-100 text-green-700'
              : 'bg-red-100 text-red-700'
          }`}
        >
          {isJustified ? 'Justified' : 'Not Justified'}
        </span>
        <span className="text-sm font-medium text-gray-700">
          {percent}% confidence
        </span>
      </div>

      <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden mb-4">
        <div
          className={`h-full rounded-full transition-all ${
            isJustified ? 'bg-green-500' : 'bg-red-500'
          }`}
          style={{ width: `${percent}%` }}
        />
      </div>

      <p className="text-sm text-gray-600 leading-relaxed">{reasoning}</p>
    </div>
  );
}
