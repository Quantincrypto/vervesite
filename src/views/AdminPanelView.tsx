import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CommentaryPost, Member, LiveCall } from '../types';
import { cn } from '../lib/cn';

export const AdminPanelView = ({
  commentary,
  setCommentary,
  members,
  setMembers,
  nextCall,
  setNextCall
}: {
  commentary: CommentaryPost[],
  setCommentary: React.Dispatch<React.SetStateAction<CommentaryPost[]>>,
  members: Member[],
  setMembers: React.Dispatch<React.SetStateAction<Member[]>>,
  nextCall: LiveCall,
  setNextCall: React.Dispatch<React.SetStateAction<LiveCall>> | ((updated: LiveCall) => void)
}) => {
  const [activeTab, setActiveTab] = useState('Tracker');
  const [paidCount, setPaidCount] = useState(52);
  const [successMsg, setSuccessMsg] = useState('');

  // Form states
  const [postTitle, setPostTitle] = useState('');
  const [postBody, setPostBody] = useState('');

  const mrr = paidCount * 30;
  const nextMilestone = paidCount < 33 ? 33 : paidCount < 50 ? 50 : 70;
  const membersAway = nextMilestone - paidCount;

  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 2000);
  };

  const handlePublishPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!postTitle || !postBody) return;

    const newPost: CommentaryPost = {
      id: Date.now().toString(),
      title: postTitle,
      content: postBody,
      author: "Admin",
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    };

    setCommentary([newPost, ...commentary]);
    setPostTitle('');
    setPostBody('');
    showSuccess('Published ✓');
  };

  const toggleMemberTier = (id: string) => {
    setMembers(members.map((m: Member) =>
      m.id === id ? { ...m, role: m.role === 'Free' ? 'Paid' : 'Free' } : m
    ));
  };

  return (
    <div className="space-y-10">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-text-emphasis">Admin Panel</h2>
          <p className="text-text-muted">Manage community growth and content.</p>
        </div>
        <AnimatePresence>
          {successMsg && (
            <motion.span
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className="bg-green-500/20 text-green-500 px-4 py-2 rounded-lg font-bold text-sm"
            >
              {successMsg}
            </motion.span>
          )}
        </AnimatePresence>
      </header>

      <div className="flex gap-4 border-b border-border-divider/30 pb-px">
        {['Tracker', 'Members', 'Content', 'Calls', 'Algorithms'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "px-6 py-3 text-sm font-bold uppercase tracking-widest transition-all relative",
              activeTab === tab ? "text-primary-cyan" : "text-text-muted hover:text-text-emphasis"
            )}
          >
            {tab}
            {activeTab === tab && (
              <motion.div layoutId="adminTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-cyan" />
            )}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'Tracker' && (
          <motion.div
            key="tracker"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-8"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-card-bg p-8 rounded-2xl border border-border-divider/30 space-y-6">
                <h3 className="text-xl font-bold text-text-emphasis">Conversion Tracker</h3>
                <div className="space-y-2">
                  <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Current Paid Members</label>
                  <input
                    type="number"
                    value={paidCount}
                    onChange={(e) => setPaidCount(Number(e.target.value))}
                    className="w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan outline-none"
                  />
                </div>
                <div className="space-y-4">
                  <div className="flex justify-between text-sm font-bold">
                    <span className="text-text-muted">Progress to {nextMilestone} Members</span>
                    <span className="text-primary-cyan">{Math.round((paidCount / 70) * 100)}%</span>
                  </div>
                  <div className="h-3 bg-page-bg rounded-full overflow-hidden flex">
                    <div className="bg-primary-cyan h-full transition-all duration-500" style={{ width: `${(paidCount / 70) * 100}%` }} />
                  </div>
                  <div className="flex justify-between text-[10px] font-bold text-text-muted uppercase tracking-widest">
                    <span>0</span>
                    <span>33 (Tier 1)</span>
                    <span>50 (Midway)</span>
                    <span>70 (Target)</span>
                  </div>
                </div>
              </div>

              <div className="bg-card-bg p-8 rounded-2xl border border-border-divider/30 flex flex-col justify-center items-center text-center space-y-4">
                <p className="text-text-muted font-bold uppercase tracking-widest text-xs">Monthly Recurring Revenue</p>
                <h3 className="text-5xl font-black text-text-emphasis italic tracking-tighter">£{mrr.toLocaleString()}</h3>
                <p className="text-primary-cyan font-bold">
                  {membersAway > 0 ? `${membersAway} members away from £${(nextMilestone * 30).toLocaleString()} MRR` : 'Target achieved!'}
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'Members' && (
          <motion.div
            key="members"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-card-bg rounded-2xl border border-border-divider/30 overflow-hidden"
          >
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="text-[10px] font-bold tracking-widest uppercase text-text-muted border-b border-border-divider/30">
                  <th className="px-8 py-6">Member</th>
                  <th className="px-6 py-6">Tier</th>
                  <th className="px-6 py-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-divider/10">
                {members.map((member: Member) => (
                  <tr key={member.id} className="hover:bg-page-bg/50 transition-colors">
                    <td className="px-8 py-5">
                      <div>
                        <p className="text-sm font-bold text-text-emphasis">{member.name}</p>
                        <p className="text-xs text-text-muted">{member.email}</p>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <span className={cn(
                        "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter transition-all duration-300",
                        member.role === 'Paid' ? "bg-primary-cyan/20 text-primary-cyan" : "bg-sidebar-bg text-text-muted"
                      )}>
                        {member.role}
                      </span>
                    </td>
                    <td className="px-6 py-5 text-right">
                      <button
                        onClick={() => toggleMemberTier(member.id)}
                        className="text-xs font-bold text-primary-cyan hover:text-accent-hover transition-colors"
                      >
                        Toggle Tier
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        )}

        {activeTab === 'Content' && (
          <motion.div
            key="content"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-12 max-w-2xl"
          >
            {/* Post Commentary */}
            <form onSubmit={handlePublishPost} className="bg-card-bg p-8 rounded-2xl border border-border-divider/30 space-y-6">
              <h3 className="text-xl font-bold text-text-emphasis">Post Commentary</h3>
              <div className="space-y-2">
                <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Title</label>
                <input
                  type="text"
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  className="w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan outline-none"
                  placeholder="The Fed's Pivot..."
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Body Text</label>
                <textarea
                  value={postBody}
                  onChange={(e) => setPostBody(e.target.value)}
                  className="w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan outline-none min-h-[150px]"
                  placeholder="Market volatility is expected to..."
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full py-4 bg-primary-cyan hover:bg-accent-hover text-page-bg font-bold rounded-xl transition-all shadow-lg shadow-primary-cyan/20"
              >
                Publish Update
              </button>
            </form>

            {/* Add Report */}
            <div className="bg-card-bg p-8 rounded-2xl border border-border-divider/30 space-y-6">
              <h3 className="text-xl font-bold text-text-emphasis">Add Intelligence Report</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Company</label>
                  <input type="text" className="w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan outline-none" placeholder="NVIDIA" />
                </div>
                <div className="space-y-2">
                  <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Sector</label>
                  <input type="text" className="w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan outline-none" placeholder="AI Infrastructure" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Short Description</label>
                <input type="text" className="w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan outline-none" placeholder="Deep dive into the Blackwell architecture..." />
              </div>
              <button
                onClick={() => showSuccess('Report Added ✓')}
                className="w-full py-4 border border-primary-cyan text-primary-cyan hover:bg-primary-cyan/10 font-bold rounded-xl transition-all"
              >
                Add Report
              </button>
            </div>

            {/* Add Education Post */}
            <div className="bg-card-bg p-8 rounded-2xl border border-border-divider/30 space-y-6">
              <h3 className="text-xl font-bold text-text-emphasis">Add Education Lesson</h3>
              <div className="space-y-2">
                <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Lesson Title</label>
                <input type="text" className="w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan outline-none" placeholder="Understanding DCF Models" />
              </div>
              <div className="space-y-2">
                <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Category Tag</label>
                <input type="text" className="w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan outline-none" placeholder="Valuation" />
              </div>
              <button
                onClick={() => showSuccess('Lesson Added ✓')}
                className="w-full py-4 border border-primary-cyan text-primary-cyan hover:bg-primary-cyan/10 font-bold rounded-xl transition-all"
              >
                Add Lesson
              </button>
            </div>
          </motion.div>
        )}

        {activeTab === 'Calls' && (
          <motion.div
            key="calls"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="max-w-2xl"
          >
            <div className="bg-card-bg p-8 rounded-2xl border border-border-divider/30 space-y-6">
              <h3 className="text-xl font-bold text-text-emphasis">Schedule Next Call</h3>
              <div className="space-y-2">
                <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Call Title</label>
                <input
                  type="text"
                  value={nextCall.title}
                  onChange={(e) => setNextCall({ ...nextCall, title: e.target.value })}
                  className="w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Date</label>
                  <input
                    type="datetime-local"
                    className="w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Zoom Link</label>
                  <input
                    type="text"
                    value={nextCall.zoomLink}
                    onChange={(e) => setNextCall({ ...nextCall, zoomLink: e.target.value })}
                    className="w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan outline-none"
                  />
                </div>
              </div>
              <button
                onClick={() => showSuccess('Saved ✓')}
                className="w-full py-4 bg-primary-cyan hover:bg-accent-hover text-page-bg font-bold rounded-xl transition-all shadow-lg shadow-primary-cyan/20"
              >
                Save Schedule
              </button>
            </div>
          </motion.div>
        )}
        {activeTab === 'Algorithms' && (
          <motion.div
            key="algorithms"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="max-w-2xl"
          >
            <div className="bg-card-bg p-8 rounded-2xl border border-border-divider/30 space-y-6">
              <h3 className="text-xl font-bold text-text-emphasis">Publish Algorithm Signal</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Name</label>
                  <input type="text" className="w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan outline-none" placeholder="Momentum Screener v2" />
                </div>
                <div className="space-y-2">
                  <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Universe</label>
                  <input type="text" className="w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan outline-none" placeholder="Large-cap tech" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Description</label>
                <input type="text" className="w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan outline-none" placeholder="Identifies breakouts using volume-weighted momentum..." />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Signal Status</label>
                  <select className="w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan outline-none">
                    <option>BUY</option>
                    <option>SELL</option>
                    <option>WATCH</option>
                    <option>HOLD</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Ticker</label>
                  <input type="text" className="w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan outline-none" placeholder="NVDA" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Entry</label>
                  <input type="text" className="w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan outline-none" placeholder="$840–$860" />
                </div>
                <div className="space-y-2">
                  <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Target</label>
                  <input type="text" className="w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan outline-none" placeholder="$940" />
                </div>
                <div className="space-y-2">
                  <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Stop</label>
                  <input type="text" className="w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan outline-none" placeholder="$810" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Note</label>
                <textarea className="w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan outline-none min-h-[80px]" placeholder="Analyst note for this signal..." />
              </div>
              <button
                onClick={() => showSuccess('Algorithm Published ✓')}
                className="w-full py-4 bg-primary-cyan hover:bg-accent-hover text-page-bg font-bold rounded-xl transition-all shadow-lg shadow-primary-cyan/20"
              >
                Publish Algorithm Signal
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
