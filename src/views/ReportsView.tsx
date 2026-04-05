import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight, X } from 'lucide-react';
import { User, Report } from '../types';
import { UpgradeOverlay } from '../components/UpgradeOverlay';

export const ReportsView = ({ user, reports }: { user: User, reports: Report[] }) => {
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [lockedReport, setLockedReport] = useState<Report | null>(null);

  const handleReportClick = (report: Report) => {
    if (user.role === 'Free') {
      setLockedReport(report);
      return;
    }
    setSelectedReport(report);
  };

  return (
    <div className="space-y-10 relative overflow-hidden min-h-full">
      <header>
        <h2 className="text-3xl font-bold text-text-emphasis">Market Intelligence</h2>
        <p className="text-text-muted">Proprietary analysis and deep-dive reports on emerging tech sectors.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reports.map((report) => (
          <div key={report.id} className="relative">
            <motion.div
              whileHover={{ y: -4 }}
              onClick={() => handleReportClick(report)}
              className="bg-card-bg p-6 rounded-2xl border border-border-divider/30 hover:border-primary-cyan/50 transition-all cursor-pointer group shadow-lg h-full flex flex-col"
            >
              <div className="flex justify-between items-start mb-6">
                <span className="bg-primary-cyan/10 text-primary-cyan text-[10px] font-bold tracking-widest uppercase px-3 py-1 rounded-md">
                  {report.sector}
                </span>
                <span className="text-text-muted text-sm font-medium">{report.date}</span>
              </div>
              <h3 className="text-xl font-bold mb-3 text-text-emphasis group-hover:text-primary-cyan transition-colors">
                {report.company}
              </h3>
              <p className="text-text-muted text-sm mb-6 flex-grow">{report.description}</p>
              <div className="flex items-center justify-between pt-4 border-t border-border-divider/10">
                {user.role === 'Free' ? (
                  <span className="text-xs text-text-muted font-bold uppercase tracking-widest">🔒 Paid only</span>
                ) : (
                  <span className="text-xs text-text-muted font-bold uppercase tracking-widest">Read Analysis</span>
                )}
                <ChevronRight className="w-4 h-4 text-primary-cyan group-hover:translate-x-1 transition-transform" />
              </div>
            </motion.div>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {lockedReport && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLockedReport(null)}
              className="fixed inset-0 bg-page-bg/60 backdrop-blur-sm z-[60]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed inset-0 z-[70] flex items-center justify-center p-6"
              onClick={() => setLockedReport(null)}
            >
              <div onClick={(e) => e.stopPropagation()} className="relative max-w-sm w-full min-h-64">
                <UpgradeOverlay
                  title="Unlock this report"
                  description={lockedReport.company}
                  stat={`${lockedReport.sector} deep-dive — full analysis inside.`}
                  socialProof="47 members read this today"
                  icon="📑"
                />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedReport && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedReport(null)}
              className="fixed inset-0 bg-page-bg/60 backdrop-blur-sm z-[60]"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 h-full w-full md:w-[600px] bg-sidebar-bg z-[70] shadow-2xl flex flex-col"
            >
              <div className="p-6 flex justify-between items-center border-b border-border-divider">
                <button
                  onClick={() => setSelectedReport(null)}
                  className="p-2 hover:bg-page-bg/50 rounded-full transition-colors text-text-muted hover:text-text-emphasis"
                >
                  <X className="w-6 h-6" />
                </button>
                <div className="flex gap-4">
                  <span className="bg-primary-cyan/10 text-primary-cyan text-[10px] font-bold tracking-widest uppercase px-3 py-1 rounded-md">
                    {selectedReport.sector}
                  </span>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-10 custom-scrollbar">
                <div className="max-w-[680px] mx-auto space-y-8">
                  <header className="sticky top-0 bg-sidebar-bg/80 backdrop-blur-md py-4 z-10">
                    <h2 className="text-4xl font-black text-text-emphasis leading-tight">{selectedReport.company}</h2>
                    <div className="flex items-center gap-4 text-text-muted mt-4 font-bold text-xs uppercase tracking-widest">
                      <span>By Verve Intelligence Team</span>
                      <span>•</span>
                      <span>{selectedReport.date}</span>
                    </div>
                  </header>

                  <div className="prose prose-invert max-w-none">
                    {selectedReport.content.split('\n\n').map((para, i) => (
                      <p key={i} className="text-text-muted text-lg leading-relaxed mb-6">
                        {para}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
