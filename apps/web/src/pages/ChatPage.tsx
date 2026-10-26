import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send, Users, User, Shield, Search } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { io, Socket } from 'socket.io-client';

export const ChatPage: React.FC = () => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<any[]>([]);
  const [activeConv, setActiveConv] = useState<any | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [inputText, setInputText] = useState<string>('');
  const [socket, setSocket] = useState<Socket | null>(null);
  const [loadingMessages, setLoadingMessages] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initialize Socket.io connection
    const s = io('/', { path: '/socket.io' });
    setSocket(s);

    return () => {
      s.disconnect();
    };
  }, []);

  const fetchConversations = async () => {
    try {
      const res = await api.get('/communication/conversations');
      setConversations(res || []);
      if (res.length > 0 && !activeConv) {
        setActiveConv(res[0]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, [user?.id]);

  const fetchMessages = async (convId: string) => {
    setLoadingMessages(true);
    try {
      const res = await api.get(`/communication/conversations/${convId}/messages`);
      setMessages(res || []);
      if (socket) {
        socket.emit('join_conversation', convId);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingMessages(false);
    }
  };

  useEffect(() => {
    if (activeConv) {
      fetchMessages(activeConv.id);
    }
  }, [activeConv?.id]);

  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (msg: any) => {
      if (activeConv && msg.conversation_id === activeConv.id) {
        setMessages((prev) => [...prev, msg]);
      }
    };

    socket.on('new_message', handleNewMessage);

    return () => {
      socket.off('new_message', handleNewMessage);
    };
  }, [socket, activeConv?.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeConv) return;
    const content = inputText.trim();
    setInputText('');

    try {
      const sent = await api.post(`/communication/conversations/${activeConv.id}/messages`, {
        content,
      });
      // Append optimistically if socket didn't echo immediately
      setMessages((prev) => (prev.some((m) => m.id === sent.id) ? prev : [...prev, sent]));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto h-[calc(100vh-8rem)] flex gap-4 pb-2">
      {/* Channels / Conversations List (1/3 width) */}
      <div className="w-80 card-warm flex flex-col h-full overflow-hidden shrink-0">
        <div className="p-4 border-b border-[#EFE7DA] bg-[#FAF6F0]">
          <h2 className="font-bold text-stone-900 text-sm flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-brand-600" />
            <span>Communication Channels</span>
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-[#F3EBE0]">
          {conversations.map((c) => (
            <div
              key={c.id}
              onClick={() => setActiveConv(c)}
              className={`p-4 cursor-pointer transition-colors ${
                activeConv?.id === c.id ? 'bg-brand-50/70 border-l-4 border-brand-500' : 'hover:bg-[#FAF6F0]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-stone-900 text-xs truncate">{c.title || 'Conversation'}</span>
                {c.is_group && (
                  <span className="text-[9px] font-semibold bg-stone-100 text-stone-600 px-1.5 py-0.5 rounded">
                    Group
                  </span>
                )}
              </div>
              <div className="text-[11px] text-stone-500 mt-1 line-clamp-1">
                {c.last_message?.content || 'No messages yet...'}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Active Chat Conversation Area (2/3 width) */}
      <div className="flex-1 card-warm flex flex-col h-full overflow-hidden">
        {activeConv ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-[#EFE7DA] bg-[#FAF6F0] flex items-center justify-between">
              <div>
                <h3 className="font-bold text-stone-900 text-sm">{activeConv.title}</h3>
                <div className="text-[10px] text-stone-400">Socket.IO real-time delivery • Secure academic channel</div>
              </div>
            </div>

            {/* Messages Scroll Area */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#FAF7F2]/30">
              {loadingMessages ? (
                <div className="text-center py-12 text-xs text-stone-400">Loading messages...</div>
              ) : messages.length === 0 ? (
                <div className="text-center py-12 text-xs text-stone-400">
                  No messages in this channel yet. Say hello!
                </div>
              ) : (
                messages.map((m) => {
                  const isMe = m.sender_id === user?.id;
                  return (
                    <div
                      key={m.id}
                      className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                    >
                      <div className="flex items-center gap-1.5 mb-1 px-1">
                        <span className="text-[10px] font-semibold text-stone-500">
                          {isMe ? 'You' : m.sender_name}
                        </span>
                        <span className="text-[9px] bg-stone-100 text-stone-500 px-1 rounded uppercase font-bold">
                          {m.sender_role}
                        </span>
                      </div>
                      <div
                        className={`max-w-md p-3 rounded-2xl text-xs leading-relaxed shadow-xs ${
                          isMe
                            ? 'bg-brand-500 text-white rounded-tr-xs'
                            : 'bg-white border border-[#EFE7DA] text-stone-900 rounded-tl-xs'
                        }`}
                      >
                        {m.content}
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input Bar */}
            <form onSubmit={handleSendMessage} className="p-3 border-t border-[#EFE7DA] bg-white flex items-center gap-2">
              <input
                type="text"
                placeholder="Type your message..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="flex-1 bg-[#FAF7F2] border border-[#EBE1D2] rounded-xl px-4 py-2.5 text-xs text-stone-900 focus:outline-none focus:border-brand-500"
              />
              <button
                type="submit"
                disabled={!inputText.trim()}
                className="px-4 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 disabled:opacity-40 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors shadow-xs"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send</span>
              </button>
            </form>
          </>
        ) : (
          <div className="flex items-center justify-center h-full text-stone-400 text-xs">
            Select a conversation on the left to begin messaging.
          </div>
        )}
      </div>
    </div>
  );
};
