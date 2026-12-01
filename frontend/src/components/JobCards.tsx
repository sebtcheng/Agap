import React from 'react';
import { FileText, Briefcase, Star, MapPin, Users, Check, RotateCcw, Clock, XCircle, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

function isReapplicableApplicationStatus(job: any): boolean {
  const raw = job?.applicationDbStatus ?? job?.rawStatus ?? (job?.status !== 'Active' ? job?.status : '');
  const norm = String(raw || '').trim().toLowerCase();
  return norm === 'excluded' || norm === 'disqualified';
}

function getReapplicationStatus(job: any): '' | 'PENDING' | 'ACCEPTED' | 'REJECTED' {
  const norm = String(job?.reapplicationStatus ?? job?.reapplication_status ?? '').trim().toUpperCase();
  if (norm === 'PENDING' || norm === 'ACCEPTED' || norm === 'REJECTED') return norm;
  return '';
}

const JobCard = ({ job, tab, appliedJobIds = [], savedJobIds = [], toggleSaveJob, handleApply, handleReapply, reapplyingAppId = null, isPublic = false, onCardClick, onApplyClick }: any) => {
  const navigate = useNavigate();
  const isApplied = appliedJobIds.includes(job.id || job.positionId);
  const isSaved = savedJobIds.includes(job.id || job.positionId);
  const isInvited = Boolean(job.is_invited || job.isInvited || job.has_allowed_email_access);
  const title = job.title || job.position || 'Unknown Position';
  const isReapplicable = isReapplicableApplicationStatus(job);
  const reappStatus = getReapplicationStatus(job);
  const isSubmittingReapply = Boolean(reapplyingAppId && reapplyingAppId === job.id);

  const containerClass = isInvited
    ? 'relative overflow-hidden rounded-[26px] border-[1.5px] border-[#FDE68A] bg-[#FFFDF9] p-6 sm:p-7 flex flex-col shadow-[0_4px_25px_rgba(245,158,11,0.12)] transition-all'
    : `relative rounded-[20px] border-[1.5px] ${
        isApplied || tab === 'my-applications'
          ? 'border-[#2563eb] shadow-[0_8px_25px_rgba(37,99,235,0.15)] hover:shadow-[0_12px_35px_rgba(37,99,235,0.25)]'
          : 'border-[#fbbf24] shadow-[0_8px_25px_rgba(251,191,36,0.15)] hover:shadow-[0_12px_35px_rgba(251,191,36,0.25)]'
      } bg-white p-6 flex flex-col transition-shadow`;

  return (
    <div className={containerClass}>
      {/* Top-Right Diagonal Ribbon for Invited */}
      {isInvited && (
        <div className="absolute top-0 right-0 w-[76px] h-[76px] pointer-events-none z-10 overflow-hidden">
          <svg viewBox="0 0 76 76" className="w-full h-full">
            <polygon points="10,0 76,0 76,66" fill="#003875" />
            <polygon points="50,0 76,0 76,26" fill="#F59E0B" />
          </svg>
        </div>
      )}

      <div className="flex justify-between items-start mb-4 relative z-1">
        <div className="flex flex-col gap-1 w-full">
          {/* Invited Badge */}
          {isInvited && (
            <div className="mb-2.5">
              <span className="inline-flex items-center px-3.5 py-1.5 rounded-full text-[12.5px] font-extrabold bg-[#003875] text-white tracking-wider uppercase shadow-xs">
                INVITED
              </span>
            </div>
          )}

          {/* Title */}
          <h3 className="text-[19px] md:text-[21px] font-bold text-[#1a56db] leading-snug line-clamp-2">
            {title}
          </h3>

          {/* Place of Assignment Tag */}
          <div className="mt-2.5 mb-2">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#eef4ff] text-[#1d4ed8] text-[11px] font-bold tracking-wide border border-[#dbeafe]">
              <MapPin className="w-3.5 h-3.5 mr-1 text-[#2563eb]" />
              {job.region || job.location ? `${job.region || job.location} - ` : ''}{job.school || job.division || job.office || 'N/A'}
            </span>
          </div>

          <div className="w-full h-px bg-gray-100 my-3" />

          {/* SG & Vacancies */}
          <div className="flex gap-4">
            <div className="flex flex-1 items-center gap-3.5 px-4 py-3 bg-[#eff6ff] rounded-2xl border border-[#dbeafe]/60">
              <div className="w-8 h-8 rounded-full border-[2px] border-[#2563eb] flex items-center justify-center text-[#2563eb] font-extrabold text-[15px] shrink-0 leading-none select-none">
                ₱
              </div>
              <div className="flex flex-col items-start justify-center">
                <span className="text-[10px] font-bold text-[#2563eb] uppercase tracking-wider leading-none mb-1">SALARY GRADE</span>
                <span className="text-[20px] font-extrabold text-gray-900 leading-none tracking-tight">{job.sg || 'N/A'}</span>
              </div>
            </div>

            <div className="flex flex-1 items-center gap-3.5 px-4 py-3 bg-[#f0fdf4] rounded-2xl border border-[#dcfce7]/60">
              <Users className="w-7 h-7 text-emerald-600 shrink-0" />
              <div className="flex flex-col items-start justify-center">
                <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider leading-none mb-1">VACANCIES</span>
                <span className="text-[20px] font-extrabold text-gray-900 leading-none tracking-tight">{job.vacancyCount || 0}</span>
              </div>
            </div>
          </div>

          {/* Qualification Standards */}
          {(job.qsEducation || job.qsExperience || job.qsTraining || job.qsEligibility) && (
            <div className="flex flex-col gap-1.5 mt-4 text-[12.5px] leading-relaxed">
              <span className="text-[13px] font-bold text-gray-900 tracking-wide mb-1">Qualification Standards:</span>
              {job.qsEducation && <div><strong className="text-gray-900 font-bold">Education:</strong> <span className="text-gray-600 ml-1">{job.qsEducation}</span></div>}
              <div><strong className="text-gray-900 font-bold">Minimum Years of Experience:</strong> <span className="text-gray-600 ml-1">{(job.qsExperienceMin === 0 || job.qsExperienceMin === '0' || job.qsExperience === 0 || job.qsExperience === '0') ? 'None Required' : (job.qsExperienceMin ?? job.qsExperience ?? '—')}</span></div>
              <div><strong className="text-gray-900 font-bold">Minimum Hours of Training:</strong> <span className="text-gray-600 ml-1">{(job.qsTrainingMin === 0 || job.qsTrainingMin === '0' || job.qsTraining === 0 || job.qsTraining === '0') ? 'None Required' : (job.qsTrainingMin ?? job.qsTraining ?? '—')}</span></div>
              {job.qsEligibility && <div><strong className="text-gray-900 font-bold">Eligibility:</strong> <span className="text-gray-600 ml-1">{job.qsEligibility}</span></div>}
            </div>
          )}
        </div>
      </div>

      {/* Status Footer */}
      {tab === 'my-applications' && (
        <div className="flex flex-col gap-2 pt-4 border-t border-gray-100 mb-4 relative z-1">
          <div className="flex flex-col gap-1.5 w-full mt-1">
            <div className="flex items-stretch gap-1.5 w-full">
              <div className="flex-1 min-w-0 px-2 py-1.5 text-[10px] font-bold rounded-lg bg-blue-50 text-blue-700 border border-blue-200 tracking-wide uppercase shadow-sm flex flex-col items-center justify-center text-center p-2">
                <span className="text-[9px] text-blue-500 mb-0.5">Application Status</span>
                {job.stage || job.realStatus || 'PENDING'}
              </div>
              <div className="flex-1 min-w-0 px-2 py-1.5 text-[10px] font-bold rounded-lg bg-purple-50 text-purple-700 border border-purple-200 tracking-wide uppercase shadow-sm flex flex-col items-center justify-center text-center p-2">
                <span className="text-[9px] text-purple-500 mb-0.5">Assessment Status</span>
                {job.assessmentStatus || 'N/A'}
              </div>
            </div>
            {isReapplicable && (
              <div className="mt-2 flex flex-col items-center justify-center gap-2 w-full">
                {reappStatus === 'PENDING' ? (
                  <span className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-[12px] font-bold bg-amber-50 text-amber-800 border border-amber-200 uppercase tracking-wide shadow-xs">
                    <Clock className="w-3.5 h-3.5" /> Reapplication Pending
                  </span>
                ) : (
                  <>
                    {reappStatus === 'REJECTED' && (
                      <span className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-[12px] font-bold bg-red-50 text-red-700 border border-red-200 uppercase tracking-wide shadow-xs">
                        <XCircle className="w-3.5 h-3.5" /> Reapplication Rejected
                      </span>
                    )}
                    <button
                      type="button"
                      disabled={isSubmittingReapply}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleReapply?.(job);
                      }}
                      className="w-full bg-[#002855] hover:bg-[#001c3d] disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold py-2.5 px-4 rounded-xl text-[12.5px] tracking-wide transition-colors flex justify-center items-center gap-2 shadow-sm"
                    >
                      {isSubmittingReapply ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" /> Submitting Reapplication...
                        </>
                      ) : (
                        <>
                          <RotateCcw className="w-4 h-4" /> Submit Reapplication
                        </>
                      )}
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Buttons */}
      {tab !== 'my-applications' && (
        <div className={`flex items-center gap-3 mt-auto pt-6 relative z-1`}>
          {isApplied ? (
            <button disabled className="flex-1 bg-gray-200 text-gray-500 font-bold py-3.5 px-4 rounded-xl text-[13px] tracking-wide cursor-not-allowed flex justify-center items-center gap-2">
              <div className="bg-white rounded-full p-0.5"><Check className="w-3.5 h-3.5 text-gray-400" strokeWidth={4} /></div> APPLIED
            </button>
          ) : (
            <button onClick={(e) => { e.stopPropagation(); isPublic && onApplyClick ? onApplyClick(job) : handleApply(job); }} className="flex-1 bg-[#002855] hover:bg-[#001c3d] text-white font-bold py-3.5 px-4 rounded-xl text-[13px] tracking-wide transition-colors flex justify-center items-center gap-2 shadow-sm">
              <FileText className="w-4 h-4" /> APPLY NOW
            </button>
          )}
          <button onClick={(e) => { e.stopPropagation(); toggleSaveJob(job.id || job.positionId); }} className={`flex-1 border font-bold py-3.5 px-4 rounded-xl text-[13px] tracking-wide transition-colors flex justify-center items-center gap-2 shadow-sm ${isSaved ? 'bg-blue-50 border-blue-500 text-blue-600' : 'bg-white border-gray-200 hover:bg-gray-50 text-gray-700'}`}>
            <Star className={`w-4 h-4 ${isSaved ? 'fill-blue-500' : ''}`} /> {isSaved ? 'SAVED' : 'SAVE'}
          </button>
        </div>
      )}
    </div>
  );
};

const JobTableList = ({ jobs, tab, appliedJobIds = [], savedJobIds = [], toggleSaveJob, handleApply, handleReapply, reapplyingAppId = null, isPublic = false, onCardClick, onApplyClick }: any) => {
  const navigate = useNavigate();
  const borderColor = tab === 'my-applications' ? 'border-[#2563eb]' : 'border-[#fbbf24]';
  const shadowClass = tab === 'my-applications' 
    ? 'shadow-[0_8px_25px_rgba(37,99,235,0.15)]' 
    : 'shadow-[0_8px_25px_rgba(251,191,36,0.15)]';

  return (
    <div className={`w-full mt-6 bg-white rounded-[24px] border-[1.5px] ${borderColor} ${shadowClass} overflow-hidden`}>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="px-6 py-4 text-[12px] font-bold text-gray-500 uppercase tracking-wider">Position Title</th>
              <th className="px-6 py-4 text-[12px] font-bold text-gray-500 uppercase tracking-wider">Region</th>
              <th className="px-6 py-4 text-[12px] font-bold text-gray-500 uppercase tracking-wider">Division</th>
              <th className="px-6 py-4 text-[12px] font-bold text-gray-500 uppercase tracking-wider">Salary Grade</th>
              {tab === 'my-applications' ? (
                <>
                  <th className="px-6 py-4 text-[12px] font-bold text-gray-500 uppercase tracking-wider">Application Status</th>
                  <th className="px-6 py-4 text-[12px] font-bold text-gray-500 uppercase tracking-wider">Assessment Status</th>
                </>
              ) : (
                <th className="px-6 py-4 text-[12px] font-bold text-gray-500 uppercase tracking-wider">Vacancies</th>
              )}
              <th className="px-6 py-4 text-[12px] font-bold text-gray-500 uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {jobs.map((job: any) => {
              const isApplied = appliedJobIds.includes(job.id || job.positionId);
              const isSaved = savedJobIds.includes(job.id || job.positionId);
              const isInvited = Boolean(job.is_invited || job.isInvited || job.has_allowed_email_access);
              const title = job.title || job.position || 'Unknown Position';
              const isReapplicable = isReapplicableApplicationStatus(job);
              const reappStatus = getReapplicationStatus(job);
              const isSubmittingReapply = Boolean(reapplyingAppId && reapplyingAppId === job.id);

              const rowClass = isInvited
                ? 'bg-[#fffdf9] hover:bg-amber-50/50 transition-colors group border-l-[5px] border-l-[#f59e0b]'
                : (isApplied || tab === 'my-applications')
                  ? 'hover:bg-blue-50/50 transition-colors group bg-blue-50/20'
                  : 'hover:bg-blue-50/50 transition-colors group';

              return (
                <tr 
                  key={job.id || job.positionId} 
                  className={rowClass}
                >
                  {/* Position Title Column */}
                  <td className="px-6 py-5 align-middle">
                    <div className="flex flex-col gap-1.5 items-start">
                      {isInvited && (
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-extrabold bg-[#003875] text-white uppercase tracking-wider shadow-2xs">
                          INVITED
                        </span>
                      )}
                      <span className="text-[15px] font-bold text-[#1a56db] group-hover:text-blue-700 transition-colors">{title}</span>
                    </div>
                  </td>

                  {/* Region Column */}
                  <td className="px-6 py-5 align-middle text-[13px] font-semibold text-gray-800">
                    {job.location || 'N/A'}
                  </td>

                  {/* Division Column */}
                  <td className="px-6 py-5 align-middle text-[13px] font-semibold text-gray-800">
                    {job.division || job.office || 'N/A'}
                  </td>

                  {/* Salary Grade Column */}
                  <td className="px-6 py-5 align-middle">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#f0f4f8] text-[12px] font-bold text-gray-600 tracking-wider">
                      SG-{job.sg || 'N/A'}
                    </span>
                  </td>

                  {/* Vacancies OR Status Column */}
                  {tab === 'my-applications' ? (
                    <>
                      <td className="px-6 py-5 align-middle">
                        <span className="inline-block px-2 py-1 text-[11px] font-bold rounded bg-blue-50 text-blue-700 border border-blue-200 tracking-wide uppercase shadow-sm whitespace-nowrap text-center">
                          {job.stage || job.realStatus || 'PENDING'}
                        </span>
                      </td>
                      <td className="px-6 py-5 align-middle">
                        <span className="inline-block px-2 py-1 text-[11px] font-bold rounded bg-purple-50 text-purple-700 border border-purple-200 tracking-wide uppercase shadow-sm whitespace-nowrap text-center">
                          {job.assessmentStatus || 'N/A'}
                        </span>
                      </td>
                    </>
                  ) : (
                    <td className="px-6 py-5 align-middle">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#f0fdf4] text-[12px] font-bold text-emerald-600 tracking-wider">
                        {job.vacancyCount || 0}
                      </span>
                    </td>
                  )}

                  {/* Actions Column */}
                  <td className="px-6 py-5 align-top">
                    <div className="flex flex-col gap-2 min-w-[140px]">
                      {tab === 'my-applications' && isReapplicable ? (
                        reappStatus === 'PENDING' ? (
                          <span className="w-full inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-lg text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200 uppercase tracking-wide whitespace-nowrap">
                            <Clock className="w-3 h-3" /> Reapplication Pending
                          </span>
                        ) : (
                          <>
                            {reappStatus === 'REJECTED' && (
                              <span className="w-full inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-lg text-[11px] font-bold bg-red-50 text-red-700 border border-red-200 uppercase tracking-wide whitespace-nowrap">
                                <XCircle className="w-3 h-3" /> Reapplication Rejected
                              </span>
                            )}
                            <button
                              type="button"
                              disabled={isSubmittingReapply}
                              onClick={() => handleReapply?.(job)}
                              className="w-full bg-[#002855] hover:bg-[#001c3d] disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold py-2 px-2.5 rounded-lg text-[11px] tracking-wide transition-colors flex justify-center items-center gap-1.5 shadow-sm whitespace-nowrap"
                            >
                              {isSubmittingReapply ? (
                                <>
                                  <Loader2 className="w-3 h-3 animate-spin" /> Submitting...
                                </>
                              ) : (
                                <>
                                  <RotateCcw className="w-3 h-3" /> Submit Reapplication
                                </>
                              )}
                            </button>
                          </>
                        )
                      ) : (isApplied || tab === 'my-applications') ? (
                        <button disabled className="w-full bg-gray-100 text-gray-500 font-bold py-2 rounded-lg text-[11px] tracking-wide cursor-not-allowed flex justify-center items-center gap-1.5 border border-gray-200">
                          <Check className="w-3 h-3" strokeWidth={4} /> APPLIED
                        </button>
                      ) : (
                        <button onClick={() => isPublic && onApplyClick ? onApplyClick(job) : handleApply(job)} className="w-full bg-[#002855] hover:bg-[#001c3d] text-white font-bold py-2 rounded-lg text-[11px] tracking-wide transition-colors flex justify-center items-center gap-1.5 shadow-sm">
                          <FileText className="w-3 h-3" /> APPLY NOW
                        </button>
                      )}
                      <button onClick={() => toggleSaveJob(job.id || job.positionId)} className={`w-full border font-bold py-2 rounded-lg text-[11px] tracking-wide transition-colors flex justify-center items-center gap-1.5 shadow-sm ${isSaved ? 'bg-blue-50 border-blue-500 text-blue-600' : 'bg-white border-gray-200 hover:bg-gray-50 text-gray-700'}`}>
                        <Star className={`w-3 h-3 ${isSaved ? 'fill-blue-500' : ''}`} /> {isSaved ? 'SAVED' : 'SAVE'}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export { JobCard, JobTableList };


