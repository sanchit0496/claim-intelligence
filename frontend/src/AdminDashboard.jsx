import { useState, useEffect } from 'react';

export default function AdminDashboard() {
  const [claims, setClaims] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('/api/claims')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch claims');
        return res.json();
      })
      .then((data) => {
        setClaims(data);
        setIsLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setIsLoading(false);
      });
  }, []);

  if (isLoading) return <div className="text-center mt-10">Loading dashboard...</div>;
  if (error) return <div className="text-center mt-10 text-red-600">{error}</div>;

  return (
    <div className="max-w-7xl mx-auto p-6 bg-white rounded-xl shadow-sm border border-gray-200 mt-8">
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Claims Overview</h1>
      
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-gray-600">
          <thead className="bg-gray-50 text-gray-700 font-medium border-b border-gray-200">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3 w-1/5">Claim</th>
              <th className="px-4 py-3 w-1/4">Evidence Provided</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Confidence</th>
              <th className="px-4 py-3 w-1/4">AI Reasoning</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {claims.map((claim) => {
              const isJustified = claim.assessment?.isJustified;
              const score = Math.round((claim.assessment?.confidenceScore || 0) * 100);
              const reasoning = claim.assessment?.reasoning || 'No reasoning provided.';
              
              return (
                <tr key={claim.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-4 whitespace-nowrap">
                    {new Date(claim.createdAt).toLocaleDateString()}
                  </td>
                  
                  <td className="px-4 py-4 max-w-xs">
                    <p className="font-medium text-gray-900 line-clamp-2 cursor-pointer" title={claim.claimText}>
                      {claim.claimText}
                    </p>
                  </td>

                  {/* New Evidence Column */}
                  <td className="px-4 py-4 max-w-sm">
                    <p className="text-xs text-gray-500 line-clamp-2 cursor-pointer border-l-2 border-indigo-200 pl-2" title={claim.evidence}>
                      {claim.evidence}
                    </p>
                  </td>
                  
                  <td className="px-4 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      isJustified ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {isJustified ? 'Justified' : 'Not Justified'}
                    </span>
                  </td>
                  
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${isJustified ? 'bg-green-500' : 'bg-red-500'}`} 
                          style={{ width: `${score}%` }} 
                        />
                      </div>
                      <span className="text-xs font-medium text-gray-700">{score}%</span>
                    </div>
                  </td>

                  <td className="px-4 py-4 max-w-sm">
                    <p className="text-xs text-gray-600 line-clamp-2 cursor-pointer" title={reasoning}>
                      {reasoning}
                    </p>
                  </td>
                </tr>
              );
            })}
            
            {claims.length === 0 && (
              <tr>
                <td colSpan="6" className="px-4 py-8 text-center text-gray-500">
                  No claims found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}