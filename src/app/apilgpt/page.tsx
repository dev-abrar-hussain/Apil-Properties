'use client';
// import Conversation from '@/gpt-components/conversation';
import CallButton from '@/gpt-components/assistant-call/callButton';
import { useState, useEffect, useRef, JSX } from 'react';
import Image from 'next/image';
import Sidebar from '@/gpt-components/Sidebar';
import AiAgent from '@/gpt-components/schema/aiAgent';
import { queryProperties } from '@/gpt-utils/fetch';
import { ApiResponse, Property } from '@/gpt-types/apiResponse';
import PropertyCard from '@/gpt-components/PropertyCard';
// import Chatbot from '@/gpt-components/Chatbot';
interface ChatMessage {
  sender: 'user' | 'ai';
  message: string;
  properties?: Property[];
}

export default function Home() {
  const [userQuery, setUserQuery] = useState<string>('');
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState<boolean>(false);

  const chatContainerRef = useRef<HTMLDivElement>(null);
  const bottomDivRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    bottomDivRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  useEffect(() => {
    inputRef.current?.focus();
  }, [userQuery]);

  const handleSubmit = async (): Promise<void> => {
    if (!userQuery.trim()) return;

    setError(null);
    setLoading(true);

    setChatHistory((prev) => [...prev, { sender: 'user', message: userQuery }]);

    try {
      const data: ApiResponse = await queryProperties(userQuery);
      const aiReply = data.reply || 'Sorry, no response from AI.';
      const properties =
        data.display_results && data.display_results.length > 0 ? data.display_results : undefined;

      setChatHistory((prev) => [...prev, { sender: 'ai', message: aiReply, properties }]);
    } catch (err: unknown) {
      setError('We apologize, the requested response is currently unavailable. Please try again later');
      console.error(err);
    } finally {
      setLoading(false);
      setUserQuery('');
    }
  };

  const startRecording = (): void => {
    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsRecording(true);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognition.onerror = (event: Event) => {
      const errorEvent = event as SpeechRecognitionError;
      setError(`Error occurred: ${errorEvent.error}`);
    };

    recognition.onresult = (event: SpeechRecognitionEvent): void => {
      let finalTranscript = '';
      let interimTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          finalTranscript += result[0].transcript;
        } else {
          interimTranscript += result[0].transcript;
        }
      }

      const transcript = finalTranscript || interimTranscript;
      setUserQuery(transcript);
    };

    recognition.start();
    recognitionRef.current = recognition;
  };

  const stopRecording = (): void => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecording(false);
       handleSubmit();
    }
  };

  const InputBar = (): JSX.Element => (
    <div className="relative w-full flex items-center">
      <input
        ref={inputRef}
        type="text"
        placeholder="Type your question here..."
        value={userQuery}
        onChange={(e) => setUserQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !loading) {
            e.preventDefault();
            handleSubmit();
          }
        }}
        disabled={loading}
        className="w-full border border-gray-300 rounded-full py-3 pr-21 md:pr-28 pl-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#BFA94F]"
      />

      <div className="absolute right-3 flex items-center space-x-2">
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="text-gray-400 hover:text-[#BFA94F] disabled:opacity-50 bg-white border hover:bg-black rounded-full py-[6px] px-[6px] md:py-2 md:px-[9px]"
          aria-label="Send message"
        >
          {loading ? (
            <svg
              className="animate-spin w-4 h-4 md:w-5 md:h-5 text-blue-600"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" />
              <path
                fill="currentColor"
                d="M4 12a8 8 0 018-8v8z"
                className="opacity-75"
              />
            </svg>
          ) : (
            <div>
              <Image
                src={'/apilgpt/assets/images/gpt-icon.png'}
                width={16}
                height={14}
                alt="send icon"
                className="md:w-5 md:h-5"
              />
            </div>
          )}
        </button>

        <button
          onClick={isRecording ? stopRecording : startRecording}
          className="bg-[#BFA94F] text-white p-1 md:p-2 rounded-full flex items-center justify-center"
          aria-label="Voice input"
        >
          {isRecording ? (
            <svg
              className="w-5 h-5 md:w-6 md:h-6"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle cx="12" cy="12" r="8" fill="red" />
              <circle cx="12" cy="12" r="3" fill="white" />
            </svg>
          ) : (
            <svg
              className="w-5 h-5 md:w-6 md:h-6"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect x="9" y="2" width="6" height="12" rx="3" fill="currentColor" />
              <path
                d="M5 10C5 13.866 8.13401 17 12 17C15.866 17 19 13.866 19 10H17C17 12.7614 14.7614 15 12 15C9.23858 15 7 12.7614 7 10H5Z"
                fill="currentColor"
              />
              <rect x="11" y="17" width="2" height="5" rx="1" fill="currentColor" />
              <rect x="8" y="20" width="8" height="2" rx="1" fill="currentColor" />
            </svg>
          )}
        </button>
      </div>

      {/* {error && <p className="text-red-600 mt-2">{error}</p>} */}
    </div>
  );

  return (
    <div className="flex h-screen flex-col bg-white">
      <div className="flex flex-1">
        <AiAgent />
        <Sidebar />

        <main className="flex flex-col flex-1 border-l border-[#ECECEC]">
          <div ref={chatContainerRef} className="flex-1 overflow-y-auto px-6 py-4 space-y-6 bg-white">
            <div className="flex justify-center pt-12">
              <Image src="/apilgpt/assets/images/gpt-logo.png" alt="DUB AI Logo" width={164} height={100} />
            </div>

            {chatHistory.length === 0 ? (
              <>
                <p className="text-center text-gray-500 text-xl font-black mt-10">
                  Helping You Navigate Dubai Real Estate Market with the Power of AI
                </p>
                <div className="mt-6 px-6 max-w-xl mx-auto w-full">
                  <InputBar />
                </div>
              </>
            ) : (
              chatHistory.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[88%] px-4 py-2 rounded-lg whitespace-pre-wrap ${msg.sender === 'user'
                        ? 'bg-[#F9F9F9] text-[#282828] rounded-br-none'
                        : 'bg-white text-gray-800 rounded-bl-none border border-[#ECECEC]'
                      }`}
                  >
                    {msg.message}
                  </div>
                  {msg.sender === 'ai' && msg.properties && msg.properties.length > 0 && (
                    <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 w-full max-w-[90%]">
                      {msg.properties.map((property) => (
                        <PropertyCard key={property.id} property={property} />
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
            {loading && (
              <div className="flex flex-col items-start">
                <div className="max-w-[88%] px-4 py-2 rounded-lg bg-white border border-[#ECECEC] text-gray-800 rounded-bl-none">
                  <div className="flex items-center space-x-2">
                    <svg
                      className="animate-spin h-5 w-5 text-[#BFA94F]"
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
                        d="M4 12a8 8 0 018-8v8z"
                      />
                    </svg>
                    <span>Thinking...</span>
                  </div>
                </div>
              </div>
            )}

            <div ref={bottomDivRef} />
          </div>

          {chatHistory.length > 0 && (
            <div className="border-t border-gray-200 px-6 py-4 sticky bottom-0 bg-white">
              <InputBar />
            </div>
          )}

          {error && <p className="text-red-600 text-center mb-2">{error}</p>}
        </main>
      </div>
      {/* <Conversation /> */}
      <CallButton />
      {/* <Chatbot /> */}

    </div>
  );
}
