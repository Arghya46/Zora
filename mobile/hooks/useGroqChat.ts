import { useState } from 'react';
import { useUserStore, ChatMessage } from '../store/userStore';

export function useGroqChat() {
  const { chatMessages, addChatMessage, birthDetails, chartData, dashaData } = useUserStore();
  const [loading, setLoading] = useState(false);

  const sendMessage = async (content: string) => {
    if (!content.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content,
      timestamp: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
    };

    addChatMessage(userMsg);
    setLoading(true);

    try {
      const baseUrl = '';

      const response = await fetch(`${baseUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...chatMessages, userMsg],
          birthDetails,
          chartData,
          dashaData,
        }),
      });

      if (!response.ok) {
        throw new Error('Could not establish contact with Guru Jyotish.');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder('utf-8');

      const assistantMsgId = `assistant-${Date.now()}`;
      let incoming = '';

      const placeholderMsg: ChatMessage = {
        id: assistantMsgId,
        role: 'assistant',
        content: '',
        timestamp: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
      };

      addChatMessage(placeholderMsg);

      if (reader) {
        let buffer = '';
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            const clean = line.trim();
            if (!clean || !clean.startsWith('data: ')) continue;
            const rawData = clean.slice(6);
            if (rawData === '[DONE]') continue;
            try {
              const parsed = JSON.parse(rawData);
              if (parsed.text) {
                incoming += parsed.text;
                useUserStore.setState((state) => {
                  const items = state.chatMessages.map(m =>
                    m.id === assistantMsgId ? { ...m, content: incoming } : m
                  );
                  return { chatMessages: items };
                });
              }
            } catch (e) {
              // chunk incomplete
            }
          }
        }
      }
    } catch (err: any) {
      console.error(err);
      const errResponse: ChatMessage = {
        id: `assist-err-${Date.now()}`,
        role: 'assistant',
        content: `I feel a slight disturbance in the alignment. Let us wait briefly and retry.`,
        timestamp: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
      };
      addChatMessage(errResponse);
    } finally {
      setLoading(false);
    }
  };

  return {
    sendMessage,
    loading,
    chatMessages,
  };
}
