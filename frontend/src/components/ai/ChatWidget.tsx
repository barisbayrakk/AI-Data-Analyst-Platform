import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Loader2, Bot, User, BrainCircuit } from 'lucide-react';
import { useChatStore } from '../../store/useChatStore';
import { useDatasetStore } from '../../store/useDatasetStore';
import { useSettingsStore } from '../../store/useSettingsStore';
import { chatWithData } from '../../services/api';
import ReactMarkdown from 'react-markdown';

export const ChatWidget: React.FC = () => {
  const { isOpen, toggleChat, messages, addMessage, clearMessages } = useChatStore();
  const { activeDataset } = useDatasetStore();
  const { llmModel } = useSettingsStore();
  
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, isOpen]);

  const handleSend = async () => {
    if (!input.trim() || !activeDataset) return;

    const userMsg = input.trim();
    setInput('');
    addMessage({ role: 'user', content: userMsg });

    setIsTyping(true);
    try {
      const res = await chatWithData(
        activeDataset.dataset_id,
        userMsg,
        messages, // Mevcut geçmişi gönderiyoruz
        llmModel
      );

      if (res.success && res.data) {
        addMessage({ role: 'assistant', content: res.data.response });
      } else {
        addMessage({ role: 'assistant', content: "Üzgünüm, şu an cevap veremiyorum. Lütfen Ollama servisinin çalıştığından emin olun." });
      }
    } catch {
      addMessage({ role: 'assistant', content: "Sohbet sırasında bir hata oluştu." });
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* Yüzen Buton */}
      <button
        onClick={toggleChat}
        className={`fixed bottom-6 right-6 p-4 rounded-full shadow-2xl transition-all duration-300 z-50 ${
          isOpen 
            ? 'bg-slate-800 text-slate-500 hover:bg-slate-700 hover:text-slate-200 rotate-90 scale-90 opacity-0 pointer-events-none' 
            : 'bg-[#0f172a] bg-blue-600/15 hover:bg-blue-600/25 text-blue-400 border border-blue-500/30 backdrop-blur-md hover:scale-110 shadow-[0_0_15px_rgba(59,130,246,0.2)] rotate-0 scale-100 opacity-100'
        }`}
      >
        <MessageSquare className="w-6 h-6" />
        
        {/* Bildirim Noktası */}
        {!isOpen && messages.length > 0 && (
          <span className="absolute top-0 right-0 w-3.5 h-3.5 bg-red-500 border-2 border-slate-900 rounded-full"></span>
        )}
      </button>

      {/* Chat Penceresi */}
      <div 
        className={`fixed bottom-6 right-6 w-[400px] max-w-[calc(100vw-2rem)] h-[600px] max-h-[calc(100vh-4rem)] bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-2xl shadow-2xl shadow-blue-900/20 flex flex-col z-50 transition-all duration-300 transform origin-bottom-right ${
          isOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0 pointer-events-none'
        }`}
      >
        {/* Header */}
        <div className="p-4 border-b border-slate-300 dark:border-slate-800 bg-gradient-to-r from-slate-900 to-slate-950 rounded-t-2xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-600/20 flex items-center justify-center border border-blue-500/30">
              <BrainCircuit className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">Veri Asistanı</h3>
              <p className="text-xs text-emerald-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                Çevrimiçi
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={clearMessages}
              className="text-xs text-slate-500 hover:text-slate-700 dark:text-slate-300 px-2 py-1 rounded"
              title="Sohbeti Temizle"
            >
              Temizle
            </button>
            <button 
              onClick={toggleChat}
              className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-slate-800">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-5">
              <div className="w-24 h-24 rounded-full bg-blue-600/10 flex items-center justify-center border border-blue-500/20 shadow-[0_0_40px_rgba(37,99,235,0.15)] relative">
                <div className="absolute inset-0 rounded-full bg-blue-500/5 animate-ping" style={{ animationDuration: '3s' }}></div>
                <BrainCircuit className="w-12 h-12 text-blue-500 relative z-10" />
              </div>
              <p className="text-sm text-slate-400 max-w-[85%] mx-auto leading-relaxed">
                Merhaba! Ben yapay zeka asistanınız. <br/>
                <span className="text-slate-300 font-semibold">"{activeDataset?.filename || 'Veri seti'}"</span> hakkında bana dilediğiniz soruyu sorabilirsiniz.
              </p>
            </div>
          ) : (
            messages.map((msg, idx) => (
              <div 
                key={idx} 
                className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-slate-800 border border-slate-200 dark:border-slate-700 text-blue-400'
                }`}>
                  {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>
                
                <div className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm ${
                  msg.role === 'user' 
                    ? 'bg-indigo-600 text-white rounded-tr-none' 
                    : 'bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-slate-800 dark:text-slate-200 rounded-tl-none prose prose-invert prose-p:leading-relaxed prose-pre:bg-slate-50 dark:prose-pre:bg-slate-950 prose-pre:border prose-pre:border-slate-300 dark:prose-pre:border-slate-800 prose-sm'
                }`}>
                  {msg.role === 'user' ? (
                    msg.content
                  ) : (
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  )}
                </div>
              </div>
            ))
          )}
          
          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-200 dark:border-slate-700 text-blue-400 flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-2xl rounded-tl-none px-4 py-3 flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-3 border-t border-slate-300 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-b-2xl">
          {activeDataset ? (
            <div className="relative flex items-center">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Veri seti hakkında bir şey sorun..."
                className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl py-3 pl-4 pr-12 text-sm text-slate-800 dark:text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 resize-none h-12 scrollbar-none"
                rows={1}
                disabled={isTyping}
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || isTyping}
                className="absolute right-2 p-1.5 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-lg transition-colors"
              >
                {isTyping ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </button>
            </div>
          ) : (
            <div className="text-center text-xs text-slate-500 p-2 border border-dashed border-slate-300 dark:border-slate-800 rounded-lg">
              Sohbet edebilmek için lütfen bir veri seti yükleyin.
            </div>
          )}
        </div>
      </div>
    </>
  );
};
