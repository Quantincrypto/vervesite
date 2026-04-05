import React, { useState } from 'react';
import { MessageSquare, Bitcoin, Cpu, Crown, Send, Lock } from 'lucide-react';
import { User, ForumChannel, ChatMessage } from '../types';
import { cn } from '../lib/cn';
import { UpgradeOverlay } from '../components/UpgradeOverlay';

export const ChatView = ({ user, channels, messages, onSendMessage }: {
  user: User,
  channels: ForumChannel[],
  messages: ChatMessage[],
  onSendMessage: (channelId: string, content: string) => void
}) => {
  const [activeChannelId, setActiveChannelId] = useState(channels[0].id);
  const [messageText, setMessageText] = useState('');

  const activeChannel = channels.find(c => c.id === activeChannelId)!;
  const channelMessages = messages.filter(m => m.channelId === activeChannelId);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim()) return;
    onSendMessage(activeChannelId, messageText);
    setMessageText('');
  };

  const isLocked = activeChannel.isPrivate && user.role === 'Free';

  return (
    <div className="h-[calc(100vh-12rem)] flex flex-col md:flex-row gap-6">
      {/* Channels Sidebar */}
      <div className="w-full md:w-64 flex flex-col gap-4">
        <h3 className="text-xl font-bold text-text-emphasis px-2">Forums</h3>
        <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
          {channels.map((channel) => {
            const Icon = channel.icon === 'MessageSquare' ? MessageSquare :
                         channel.icon === 'Bitcoin' ? Bitcoin :
                         channel.icon === 'Cpu' ? Cpu : Crown;
            const isActive = activeChannelId === channel.id;
            const isChannelLocked = channel.isPrivate && user.role === 'Free';

            return (
              <button
                key={channel.id}
                onClick={() => setActiveChannelId(channel.id)}
                className={cn(
                  "w-full flex items-center gap-3 p-3 rounded-xl transition-all group text-left",
                  isActive ? "bg-card-bg text-primary-cyan" : "text-text-muted hover:bg-card-bg/50 hover:text-text-emphasis"
                )}
              >
                <div className={cn(
                  "p-2 rounded-lg",
                  isActive ? "bg-primary-cyan/10" : "bg-sidebar-bg group-hover:bg-primary-cyan/10"
                )}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold truncate">{channel.name}</p>
                  {isChannelLocked && (
                    <span className="text-[10px] font-bold uppercase tracking-widest text-primary-cyan flex items-center gap-1">
                      <Lock className="w-2 h-2" /> Locked
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 bg-card-bg rounded-2xl border border-border-divider/30 flex flex-col overflow-hidden relative">
        {isLocked ? (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-page-bg/40 backdrop-blur-md">
            <UpgradeOverlay
              title="Join the Inner Circle"
              description="High-level strategy and private alpha"
              stat="Our highest-conviction discussions happen here."
              socialProof="847 paid members in this channel"
              icon="👑"
            />
          </div>
        ) : null}

        <div className="p-4 border-b border-border-divider/30 flex justify-between items-center bg-sidebar-bg/30">
          <div>
            <h4 className="font-bold text-text-emphasis">#{activeChannel.name}</h4>
            <p className="text-xs text-text-muted">{activeChannel.description}</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
          {channelMessages.map((msg) => (
            <div key={msg.id} className={cn("flex flex-col", msg.isMe ? "items-end" : "items-start")}>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-bold text-text-emphasis">{msg.author}</span>
                <span className={cn(
                  "text-[10px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded",
                  msg.role === 'Admin' ? "bg-primary-cyan/20 text-primary-cyan" : "bg-sidebar-bg text-text-muted"
                )}>
                  {msg.role}
                </span>
                <span className="text-[10px] text-text-muted">{msg.timestamp}</span>
              </div>
              <div className={cn(
                "max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed",
                msg.isMe ? "bg-primary-cyan text-page-bg rounded-tr-none" : "bg-sidebar-bg text-text-primary rounded-tl-none"
              )}>
                {msg.content}
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleSend} className="p-4 border-t border-border-divider/30 bg-sidebar-bg/30 flex gap-3">
          <input
            type="text"
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            placeholder={`Message #${activeChannel.name}`}
            className="flex-1 bg-page-bg border-none rounded-xl px-4 py-3 text-sm text-text-primary focus:ring-2 focus:ring-primary-cyan outline-none"
            disabled={isLocked}
          />
          <button
            type="submit"
            disabled={isLocked || !messageText.trim()}
            className="p-3 bg-primary-cyan hover:bg-accent-hover text-page-bg rounded-xl transition-all disabled:opacity-50"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
};
