import { useState, useEffect } from 'react';

// --- Sleek SVG Icons ---
const CheckIcon = () => (
  <svg className="w-3.5 h-3.5 mr-1.5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
  </svg>
);

const CrossIcon = () => (
  <svg className="w-3.5 h-3.5 mr-1.5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const CopyIcon = () => (
  <svg className="w-3.5 h-3.5 mr-1.5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
  </svg>
);

export default function AdminDashboard() {
  const [claims, setClaims] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch('/api/claims')
      .then((res) => res.json())
      .then((data) => {
        setClaims(data);
        setIsLoading(false);
      });
  }, []);

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    alert('Suggested revision copied to clipboard!'); 
  };

  if (isLoading) return <div className="text-center mt-12 text-sm text-gray-500 font-medium">Loading dashboard...</div>;

  return (
    <div className="max-w-[1400px] mx-auto p-6 mt-6">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">Regulatory Review Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">AI-assisted validation of clinical claims and marketing copy.</p>
      </div>
      
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden pb-8">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600">
            
            {/* Pro Header: Now with 5 columns */}
            <thead className="bg-gray-50/80 text-gray-500 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3.5 font-semibold text-[11px] uppercase tracking-wider w-[25%]">Claim & Source</th>
                <th className="px-6 py-3.5 font-semibold text-[11px] uppercase tracking-wider w-[15%]">Verdict & Risk</th>
                <th className="px-6 py-3.5 font-semibold text-[11px] uppercase tracking-wider w-[10%]">Confidence</th>
                <th className="px-6 py-3.5 font-semibold text-[11px] uppercase tracking-wider w-[25%]">Analysis & Gaps</th>
                <th className="px-6 py-3.5 font-semibold text-[11px] uppercase tracking-wider w-[25%]">AI Suggestion</th>
              </tr>
            </thead>
            
            <tbody className="divide-y divide-gray-100">
              {claims.map((claim) => {
                const assessment = claim.assessment || {};
                const isJustified = assessment.isJustified;
                const quality = assessment.evidenceQuality || 'N/A';
                const risk = assessment.riskLevel || 'N/A';
                const missingInfo = assessment.missingInformation || [];
                const suggestion = assessment.suggestedRevision;
                const score = Math.round((assessment.confidenceScore || 0) * 100);
                
                return (
                  <tr key={claim.id} className="hover:bg-gray-50/50 align-top transition-colors duration-150">
                    
                    {/* Column 1: Claim & Evidence */}
                    <td className="px-6 py-6 pr-4">
                      <p className="font-medium text-gray-900 mb-3 text-[14px] leading-snug">{claim.claimText}</p>
                      <div className="border-l-2 border-gray-200 pl-3">
                        <p className="text-[13px] text-gray-500 leading-relaxed line-clamp-4" title={claim.evidence}>
                          {claim.evidence}
                        </p>
                      </div>
                    </td>
                    
                    {/* Column 2: Verdict, Quality, & Risk Badges */}
                    <td className="px-6 py-6 whitespace-nowrap">
                      <div className="flex flex-col gap-2.5 items-start">
                        <span className={`inline-flex items-center rounded-md px-2.5 py-1 text-[12px] font-medium border ${
                          isJustified ? 'bg-emerald-50/50 text-emerald-700 border-emerald-200' : 'bg-red-50/50 text-red-700 border-red-200'
                        }`}>
                          {isJustified ? <CheckIcon /> : <CrossIcon />}
                          {isJustified ? 'Justified' : 'Rejected'}
                        </span>
                        
                        <span className={`inline-flex items-center rounded-md px-2.5 py-1 text-[12px] font-medium border ${
                          quality === 'STRONG' ? 'bg-emerald-50/30 border-emerald-200 text-emerald-700' : 
                          quality === 'MODERATE' ? 'bg-yellow-50/30 border-yellow-200 text-yellow-700' :
                          'bg-gray-50 border-gray-200 text-gray-600'
                        }`}>
                          Evidence: {quality}
                        </span>
                        
                        <span className={`inline-flex items-center rounded-md px-2.5 py-1 text-[12px] font-medium border ${
                          risk === 'CRITICAL' ? 'bg-red-50/30 border-red-200 text-red-700' : 
                          risk === 'MEDIUM' ? 'bg-orange-50/30 border-orange-200 text-orange-700' :
                          'bg-gray-50 border-gray-200 text-gray-600'
                        }`}>
                          Risk: {risk}
                        </span>
                      </div>
                    </td>

                    {/* Column 3: Dedicated Confidence Score */}
                    <td className="px-6 py-6 whitespace-nowrap">
                      <div className="flex flex-col gap-2 pt-1">
                        <span className="text-[16px] font-semibold text-gray-800">{score}%</span>
                        <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${isJustified ? 'bg-emerald-500' : 'bg-red-500'}`} 
                            style={{ width: `${score}%` }} 
                          />
                        </div>
                      </div>
                    </td>

                    {/* Column 4: Reasoning & Missing Data */}
                    <td className="px-6 py-6 pr-6">
                      <p className="text-[13px] text-gray-600 mb-3 leading-relaxed">{assessment.reasoning}</p>
                      
                      {missingInfo.length > 0 && (
                        <div className="mt-4">
                          <p className="text-[11px] font-semibold text-gray-900 uppercase tracking-wide mb-1.5">Identified Gaps</p>
                          <ul className="list-disc list-inside text-[13px] text-gray-500 space-y-1">
                            {missingInfo.map((info, idx) => (
                              <li key={idx}>{info}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </td>

                    {/* Column 5: AI Suggestion Box */}
                    <td className="px-6 py-6">
                      {suggestion ? (
                        <div className="bg-[#F8F9FE] border border-[#E6E9FC] rounded-lg p-4">
                          <p className="text-[13.5px] text-[#2D3256] italic mb-4 leading-relaxed">
                            "{suggestion}"
                          </p>
                          <button 
                            onClick={() => handleCopy(suggestion)}
                            className="inline-flex items-center rounded-md px-2.5 py-1.5 text-[12px] font-medium text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50/50 transition-colors"
                          >
                            <CopyIcon />
                            Copy Suggestion
                          </button>
                        </div>
                      ) : (
                        <span className="text-[13px] text-gray-400 font-medium">No revision needed</span>
                      )}
                    </td>
                    
                  </tr>
                );
              })}
              
              {/* Note: Updated colSpan to 5 here to match the new layout */}
              {claims.length === 0 && !isLoading && (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-gray-500 text-sm">
                    No claims have been processed yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}