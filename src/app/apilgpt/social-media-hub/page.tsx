'use client';

import type { ChangeEvent, DragEvent, ReactNode } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Copy,
  ImagePlus,
  LayoutDashboard,
  Link as LinkIcon,
  RefreshCw,
  Sparkles,
  Upload,
  Video,
  Youtube,
} from 'lucide-react';

const API = 'https://apilproperties.com/apis/social-media';

type SectionName = 'dashboard' | 'generator' | 'youtube';
type Platform = 'instagram' | 'facebook' | 'x' | 'youtube' | 'linkedin' | 'reddit';

type StatusState = {
  apiOnline: boolean | null;
  youtubeAuthenticated: boolean;
};

type GeneratorContent = {
  platform: Platform;
  caption: string;
  title?: string;
  hashtags: string[];
  tags: string[];
  location: string;
  best_posting_time: string;
  engagement_tips: string[];
  contact_info: string;
};

type GeneratorResponse = {
  content: GeneratorContent;
};

type YoutubeUploadResponse = {
  video: {
    video_id: string;
    video_url: string;
  };
};

type YoutubeFormState = {
  description: string;
  category: string;
  schedule: string;
  privacy: string;
  defaultLanguage: string;
  defaultAudioLanguage: string;
  licenseType: string;
  location: string;
  latitude: string;
  longitude: string;
  embeddable: boolean;
  publicStatsViewable: boolean;
  madeForKids: boolean;
};

const platformLabels: Record<Platform, string> = {
  instagram: 'Instagram',
  facebook: 'Facebook',
  x: 'X',
  youtube: 'YouTube',
  linkedin: 'LinkedIn',
  reddit: 'Reddit',
};

const languageOptions = ['en', 'ar', 'hi', 'ur', 'fr', 'es', 'zh', 'ru'];
const platformCards: Platform[] = ['instagram', 'facebook', 'x', 'youtube', 'linkedin', 'reddit'];

const initialYoutubeForm: YoutubeFormState = {
  description: '',
  category: 'real estate',
  schedule: 'now',
  privacy: 'private',
  defaultLanguage: 'en',
  defaultAudioLanguage: 'en',
  licenseType: 'youtube',
  location: 'Dubai, UAE',
  latitude: '25.2048',
  longitude: '55.2708',
  embeddable: true,
  publicStatsViewable: true,
  madeForKids: false,
};

const inputClassName =
  'w-full rounded-lg border border-[#5a5a67]/50 bg-[#27272f] px-3 py-2.5 text-sm text-white focus:border-red-500/50 focus:outline-none';

export default function SocialMediaHubPage() {
  const [activeSection, setActiveSection] = useState<SectionName>('dashboard');
  const [status, setStatus] = useState<StatusState>({
    apiOnline: null,
    youtubeAuthenticated: false,
  });
  const [selectedPlatform, setSelectedPlatform] = useState<Platform | null>(null);
  const [genDescription, setGenDescription] = useState('');
  const [genFiles, setGenFiles] = useState<File[]>([]);
  const [generatorLoading, setGeneratorLoading] = useState(false);
  const [generatorError, setGeneratorError] = useState<string | null>(null);
  const [generatorContent, setGeneratorContent] = useState<GeneratorContent | null>(null);
  const [youtubeForm, setYoutubeForm] = useState<YoutubeFormState>(initialYoutubeForm);
  const [youtubeFile, setYoutubeFile] = useState<File | null>(null);
  const [youtubeLoading, setYoutubeLoading] = useState(false);
  const [youtubeResult, setYoutubeResult] = useState<YoutubeUploadResponse | null>(null);
  const [youtubeError, setYoutubeError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const genInputRef = useRef<HTMLInputElement>(null);
  const ytInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    void checkStatus();
  }, []);

  useEffect(() => {
    if (activeSection === 'youtube') {
      void checkStatus();
    }
  }, [activeSection]);

  const genButtonText = useMemo(() => {
    if (generatorLoading) return 'Generating...';
    if (!selectedPlatform) return 'Select a Platform';
    return `Generate for ${platformLabels[selectedPlatform]}`;
  }, [generatorLoading, selectedPlatform]);

  const checkStatus = async () => {
    try {
      const response = await fetch(`${API}/`);
      const data = (await response.json()) as { youtube_authenticated?: boolean };

      setStatus({
        apiOnline: true,
        youtubeAuthenticated: Boolean(data.youtube_authenticated),
      });
    } catch {
      setStatus({
        apiOnline: false,
        youtubeAuthenticated: false,
      });
    }
  };

  const updateGeneratorFiles = (files: FileList | null) => {
    setGenFiles(files ? Array.from(files) : []);
  };

  const updateYoutubeFile = (files: FileList | null) => {
    setYoutubeFile(files?.[0] ?? null);
  };

  const handleGenDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    updateGeneratorFiles(event.dataTransfer.files);
  };

  const handleYoutubeDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    updateYoutubeFile(event.dataTransfer.files);
  };

  const handleGeneratorInput = (event: ChangeEvent<HTMLInputElement>) => {
    updateGeneratorFiles(event.target.files);
  };

  const handleYoutubeInput = (event: ChangeEvent<HTMLInputElement>) => {
    updateYoutubeFile(event.target.files);
  };

  const handleCopy = async (key: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((current) => (current === key ? null : current));
    }, 1500);
  };

  const generateContent = async () => {
    if (!selectedPlatform) return;

    const description = genDescription.trim();
    if (!description) {
      setGeneratorError('Please enter a description');
      return;
    }

    if (!genFiles.length) {
      setGeneratorError('Please select at least one image or video (required)');
      return;
    }

    setGeneratorLoading(true);
    setGeneratorError(null);
    setGeneratorContent(null);

    const formData = new FormData();
    formData.append('platform', selectedPlatform);
    formData.append('description', description);
    genFiles.forEach((file) => formData.append('media', file));

    try {
      const response = await fetch(`${API}/content/generate`, {
        method: 'POST',
        body: formData,
      });
      const data = (await response.json()) as GeneratorResponse & { detail?: string };

      if (!response.ok) {
        throw new Error(data.detail || 'Failed');
      }

      setGeneratorContent(data.content);
    } catch (error) {
      setGeneratorError(error instanceof Error ? error.message : 'Failed');
    } finally {
      setGeneratorLoading(false);
    }
  };

  const uploadYoutube = async () => {
    const description = youtubeForm.description.trim();

    if (!youtubeFile) {
      setYoutubeError('Please select a video');
      setYoutubeResult(null);
      return;
    }

    if (!description) {
      setYoutubeError('Please enter a description');
      setYoutubeResult(null);
      return;
    }

    setYoutubeLoading(true);
    setYoutubeError(null);
    setYoutubeResult(null);

    const formData = new FormData();
    formData.append('video', youtubeFile);
    formData.append('description', description);
    formData.append('category', youtubeForm.category);
    formData.append('schedule', youtubeForm.schedule);
    formData.append('privacy', youtubeForm.privacy);
    formData.append('default_language', youtubeForm.defaultLanguage);
    formData.append('default_audio_language', youtubeForm.defaultAudioLanguage);
    formData.append('license_type', youtubeForm.licenseType);
    formData.append('embeddable', String(youtubeForm.embeddable));
    formData.append('public_stats_viewable', String(youtubeForm.publicStatsViewable));
    formData.append('made_for_kids', String(youtubeForm.madeForKids));

    if (youtubeForm.location.trim()) {
      formData.append('location_description', youtubeForm.location.trim());
    }
    if (youtubeForm.latitude) {
      formData.append('latitude', youtubeForm.latitude);
    }
    if (youtubeForm.longitude) {
      formData.append('longitude', youtubeForm.longitude);
    }

    try {
      const response = await fetch(`${API}/upload`, {
        method: 'POST',
        body: formData,
      });
      const data = (await response.json()) as YoutubeUploadResponse & { detail?: string };

      if (!response.ok) {
        throw new Error(data.detail || 'Upload failed');
      }

      setYoutubeResult(data);
    } catch (error) {
      setYoutubeError(error instanceof Error ? error.message : 'Upload failed');
    } finally {
      setYoutubeLoading(false);
    }
  };

  const connectYouTube = () => {
    window.open(`${API}/auth/login`, '_blank', 'width=500,height=600,scrollbars=yes');
  };

  return (
    <div className="min-h-screen bg-[#111115] text-gray-200">
      <style jsx global>{`
        * {
          scrollbar-width: thin;
          scrollbar-color: #4a4a54 transparent;
        }
        ::-webkit-scrollbar {
          width: 6px;
        }
        ::-webkit-scrollbar-track {
          background: transparent;
        }
        ::-webkit-scrollbar-thumb {
          background: #4a4a54;
          border-radius: 3px;
        }
        @keyframes fadeInHub {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes pulseGold {
          0%,
          100% {
            box-shadow: 0 0 0 0 rgba(230, 184, 0, 0.3);
          }
          50% {
            box-shadow: 0 0 0 8px rgba(230, 184, 0, 0);
          }
        }
      `}</style>

      <header className="fixed left-0 right-0 top-0 z-50 border-b border-[#4a4a54]/50 bg-[#1a1a20]/95 backdrop-blur-md">
        <div className="flex items-center justify-between px-6 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-[#e6b800] to-[#806600]">
              <span className="text-sm font-bold text-[#111115]">AP</span>
            </div>
            <div>
              <h1 className="text-lg font-bold leading-tight text-white">Apil Properties</h1>
              <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#e6b800]">
                Social Media Hub
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-full border border-[#4a4a54] bg-[#27272f] px-3 py-1.5">
              <div
                className="h-2 w-2 rounded-full bg-emerald-500"
                style={{ animation: 'pulseGold 2s infinite' }}
              />
              <span className="text-xs text-gray-400">API Live</span>
            </div>
          </div>
        </div>
      </header>

      <div className="pt-[57px] md:flex">
        <aside className="hidden md:fixed md:bottom-0 md:left-0 md:top-[57px] md:flex md:w-56 md:flex-col md:border-r md:border-[#4a4a54]/50 md:bg-[#1a1a20]/80">
          <nav className="flex-1 py-4">
            <div className="mb-3 px-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gray-500">Main</p>
            </div>

            <SidebarItem
              active={activeSection === 'dashboard'}
              icon={<LayoutDashboard className="h-4 w-4" />}
              label="Dashboard"
              onClick={() => setActiveSection('dashboard')}
            />
            <SidebarItem
              active={activeSection === 'generator'}
              icon={<Sparkles className="h-4 w-4" />}
              label="Content Generator"
              onClick={() => setActiveSection('generator')}
            />

            <div className="mb-3 mt-6 px-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gray-500">Publish</p>
            </div>

            <SidebarItem
              active={activeSection === 'youtube'}
              icon={<Youtube className="h-4 w-4 text-red-500" />}
              label="YouTube Upload"
              onClick={() => setActiveSection('youtube')}
            />
          </nav>

          <div className="border-t border-[#4a4a54]/50 p-4 text-[10px] leading-relaxed text-gray-500">
            <p>Dubai, UAE</p>
            <p>+971585112282</p>
            <p>inquiry@apilproperties.com</p>
          </div>
        </aside>

        <div className="border-b border-[#4a4a54]/50 bg-[#1a1a20]/80 px-3 py-3 md:hidden">
          <div className="grid grid-cols-3 gap-2">
            <SidebarItem
              active={activeSection === 'dashboard'}
              icon={<LayoutDashboard className="h-4 w-4" />}
              label="Dashboard"
              onClick={() => setActiveSection('dashboard')}
              compact
            />
            <SidebarItem
              active={activeSection === 'generator'}
              icon={<Sparkles className="h-4 w-4" />}
              label="Generator"
              onClick={() => setActiveSection('generator')}
              compact
            />
            <SidebarItem
              active={activeSection === 'youtube'}
              icon={<Youtube className="h-4 w-4 text-red-500" />}
              label="YouTube"
              onClick={() => setActiveSection('youtube')}
              compact
            />
          </div>
        </div>

        <main className="min-h-[calc(100vh-57px)] flex-1 p-4 md:ml-56 md:p-6">
          {activeSection === 'dashboard' && (
            <section style={{ animation: 'fadeInHub 0.3s ease-in' }}>
              <h2 className="mb-1 text-2xl font-bold text-white">Dashboard</h2>
              <p className="mb-6 text-sm text-gray-400">Overview of your social media automation</p>

              <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
                <StatusCard
                  title="API Status"
                  icon={<Activity className="h-4 w-4 text-emerald-500" />}
                  value={
                    status.apiOnline === null ? 'Checking...' : status.apiOnline ? 'Online' : 'Offline'
                  }
                  valueClassName={
                    status.apiOnline === null
                      ? 'text-lg font-bold text-gray-400'
                      : status.apiOnline
                        ? 'text-lg font-bold text-emerald-400'
                        : 'text-lg font-bold text-red-400'
                  }
                />

                <div className="rounded-xl border border-[#4a4a54]/50 bg-[#1a1a20] p-5">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-medium uppercase tracking-wider text-gray-400">YouTube</span>
                    <Youtube className="h-4 w-4 text-red-500" />
                  </div>
                  <p
                    className={
                      status.apiOnline === null
                        ? 'text-lg font-bold text-gray-400'
                        : status.youtubeAuthenticated
                          ? 'text-lg font-bold text-emerald-400'
                          : 'text-lg font-bold text-amber-400'
                    }
                  >
                    {status.apiOnline === null
                      ? 'Checking...'
                      : status.youtubeAuthenticated
                        ? 'Connected'
                        : 'Not Connected'}
                  </p>
                  {!status.youtubeAuthenticated && (
                    <button
                      className="mt-1 inline-block text-xs text-[#e6b800] hover:underline"
                      onClick={connectYouTube}
                    >
                      Connect YouTube -&gt;
                    </button>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-[#4a4a54]/50 bg-[#1a1a20] p-6">
                <h3 className="mb-4 text-base font-semibold text-white">Quick Actions</h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <QuickActionButton
                    title="Generate Content"
                    subtitle="AI-powered captions"
                    icon={
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-[#e6b800]/20 to-[#806600]/20">
                        <Sparkles className="h-5 w-5 text-[#e6b800]" />
                      </div>
                    }
                    onClick={() => setActiveSection('generator')}
                  />
                  <QuickActionButton
                    title="Upload to YouTube"
                    subtitle="Video with SEO"
                    icon={
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-500/10">
                        <Upload className="h-5 w-5 text-red-500" />
                      </div>
                    }
                    onClick={() => setActiveSection('youtube')}
                  />
                </div>
              </div>
            </section>
          )}

          {activeSection === 'generator' && (
            <section style={{ animation: 'fadeInHub 0.3s ease-in' }}>
              <h2 className="mb-1 text-2xl font-bold text-white">Content Generator</h2>
              <p className="mb-6 text-sm text-gray-400">
                Generate SEO-optimized content for any social media platform
              </p>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="space-y-5">
                  <div className="rounded-xl border border-[#4a4a54]/50 bg-[#1a1a20] p-5">
                    <label className="mb-3 block text-xs font-semibold uppercase tracking-wider text-gray-400">
                      Select Platform
                    </label>
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                      {platformCards.map((platform) => (
                        <button
                          key={platform}
                          className={`flex flex-col items-center gap-1.5 rounded-lg border p-3 transition-all ${
                            selectedPlatform === platform
                              ? 'border-[#e6b800] bg-[#e6b800]/10'
                              : 'border-[#5a5a67]/50 bg-[#27272f] hover:bg-[#4a4a54]'
                          }`}
                          onClick={() => setSelectedPlatform(platform)}
                          type="button"
                        >
                          <PlatformLogo platform={platform} />
                          <span className="text-[10px] text-gray-400">{platformLabels[platform]}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#4a4a54]/50 bg-[#1a1a20] p-5">
                    <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-400">
                      Description
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Describe what you're posting... e.g., 'Luxury 3BHK apartment in Dubai Marina with sea view'"
                      value={genDescription}
                      onChange={(event) => setGenDescription(event.target.value)}
                      className="w-full resize-none rounded-lg border border-[#5a5a67]/50 bg-[#27272f] px-4 py-3 text-sm text-white placeholder:text-gray-500 focus:border-[#e6b800]/50 focus:outline-none"
                    />
                  </div>

                  <div className="rounded-xl border border-[#4a4a54]/50 bg-[#1a1a20] p-5">
                    <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-400">
                      Media <span className="text-[#e6b800]">*Required</span>
                    </label>
                    <div
                      className="cursor-pointer rounded-lg border-2 border-dashed border-[#5a5a67]/50 p-6 text-center transition-all hover:border-[#e6b800]/30"
                      onClick={() => genInputRef.current?.click()}
                      onDragOver={(event) => event.preventDefault()}
                      onDrop={handleGenDrop}
                    >
                      <ImagePlus className="mx-auto mb-2 h-8 w-8 text-gray-500" />
                      <p className="text-sm text-gray-400">Drop images or videos here</p>
                      <p className="mt-1 text-xs text-gray-500">JPG, PNG, GIF, WEBP, MP4, MOV - multiple files allowed</p>
                      {genFiles.length > 0 && (
                        <div className="mt-2 space-y-1">
                          {genFiles.map((file) => (
                            <p key={`${file.name}-${file.size}`} className="text-xs text-[#e6b800]">
                              {file.type.startsWith('video') ? '[video]' : '[image]'} {file.name}
                            </p>
                          ))}
                        </div>
                      )}
                    </div>
                    <input
                      ref={genInputRef}
                      type="file"
                      className="hidden"
                      accept="image/*,video/*"
                      multiple
                      onChange={handleGeneratorInput}
                    />
                  </div>

                  <button
                    type="button"
                    disabled={!selectedPlatform || generatorLoading}
                    onClick={generateContent}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#b38f00] to-[#806600] py-3.5 font-semibold text-[#111115] transition-all hover:from-[#e6b800] hover:to-[#b38f00] disabled:from-[#4a4a54] disabled:to-[#4a4a54] disabled:text-gray-500"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>{genButtonText}</span>
                  </button>
                </div>

                <div className="space-y-4">
                  {generatorError ? (
                    <MessageCard title="Error" body={generatorError} />
                  ) : generatorContent ? (
                    <div className="space-y-4" style={{ animation: 'fadeInHub 0.3s ease-in' }}>
                      <ResultCard
                        title="Caption"
                        onCopy={() => handleCopy('caption', generatorContent.caption)}
                        copied={copiedKey === 'caption'}
                      >
                        <div className="whitespace-pre-wrap border-l-[3px] border-[#e6b800] pl-4 text-sm leading-relaxed text-gray-200">
                          {generatorContent.caption}
                        </div>
                      </ResultCard>

                      {generatorContent.title && (
                        <ResultCard
                          title="Title"
                          onCopy={() => handleCopy('title', generatorContent.title || '')}
                          copied={copiedKey === 'title'}
                        >
                          <p className="text-sm font-medium text-white">{generatorContent.title}</p>
                        </ResultCard>
                      )}

                      <ResultCard
                        title="Hashtags"
                        onCopy={() => handleCopy('hashtags', generatorContent.hashtags.join(' '))}
                        copied={copiedKey === 'hashtags'}
                      >
                        <div className="flex flex-wrap gap-1.5">
                          {generatorContent.hashtags.map((hashtag) => (
                            <span
                              key={hashtag}
                              className="rounded-md bg-[#e6b800]/10 px-2 py-1 text-xs text-[#e6b800]"
                            >
                              {hashtag}
                            </span>
                          ))}
                        </div>
                      </ResultCard>

                      <ResultCard
                        title="SEO Keywords"
                        onCopy={() => handleCopy('tags', generatorContent.tags.join(', '))}
                        copied={copiedKey === 'tags'}
                      >
                        <div className="flex flex-wrap gap-1.5">
                          {generatorContent.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-md border border-[#5a5a67]/50 bg-[#27272f] px-2 py-1 text-xs text-gray-300"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </ResultCard>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <InfoCard label="Location" value={generatorContent.location} />
                        <InfoCard label="Best Time" value={generatorContent.best_posting_time} />
                      </div>

                      <div className="rounded-xl border border-[#4a4a54]/50 bg-[#1a1a20] p-5">
                        <span className="mb-3 block text-xs font-semibold uppercase tracking-wider text-gray-400">
                          Engagement Tips
                        </span>
                        <ul className="space-y-2">
                          {generatorContent.engagement_tips.map((tip) => (
                            <li key={tip} className="flex items-start gap-2 text-sm text-gray-300">
                              <span className="mt-0.5 text-[#e6b800]">*</span>
                              <span>{tip}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <ResultCard
                        title="Contact Info (included in caption)"
                        tone="gold"
                        onCopy={() => handleCopy('contact', generatorContent.contact_info)}
                        copied={copiedKey === 'contact'}
                      >
                        <pre className="whitespace-pre-wrap text-sm text-[#e6b800]/80">
                          {generatorContent.contact_info}
                        </pre>
                      </ResultCard>
                    </div>
                  ) : (
                    <div className="flex min-h-[400px] flex-col items-center justify-center rounded-xl border border-[#4a4a54]/50 bg-[#1a1a20] p-8 text-center">
                      <Sparkles className="mb-3 h-12 w-12 text-[#4a4a54]" />
                      <p className="text-sm text-gray-500">Select a platform and describe your post</p>
                      <p className="mt-1 text-xs text-gray-600">AI-generated content will appear here</p>
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}

          {activeSection === 'youtube' && (
            <section style={{ animation: 'fadeInHub 0.3s ease-in' }}>
              <h2 className="mb-1 text-2xl font-bold text-white">YouTube Upload</h2>
              <p className="mb-6 text-sm text-gray-400">Upload videos with AI-generated SEO metadata</p>

              <div className="mb-5 rounded-xl border border-[#4a4a54]/50 bg-[#1a1a20] p-5">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                        status.youtubeAuthenticated ? 'bg-emerald-500/10' : 'bg-amber-500/10'
                      }`}
                    >
                      <Youtube
                        className={`h-5 w-5 ${
                          status.youtubeAuthenticated ? 'text-emerald-400' : 'text-amber-400'
                        }`}
                      />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">YouTube Account</p>
                      <p className="text-xs text-gray-400">
                        {status.apiOnline === null
                          ? 'Checking connection...'
                          : status.youtubeAuthenticated
                            ? 'Connected to YouTube'
                            : 'Not connected to YouTube'}
                      </p>
                    </div>
                  </div>

                  <div>
                    {status.youtubeAuthenticated ? (
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-emerald-400">Ready to upload</span>
                        <button
                          type="button"
                          onClick={() => void checkStatus()}
                          className="rounded p-1.5 transition-all hover:bg-[#27272f]"
                          title="Refresh connection"
                        >
                          <RefreshCw className="h-3 w-3 text-emerald-400" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={connectYouTube}
                          className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-red-700"
                        >
                          <LinkIcon className="h-4 w-4" /> Connect YouTube
                        </button>
                        <button
                          type="button"
                          onClick={() => void checkStatus()}
                          className="rounded p-1.5 transition-all hover:bg-[#27272f]"
                          title="Refresh connection"
                        >
                          <RefreshCw className="h-3 w-3 text-amber-400" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="max-w-2xl space-y-5">
                <div className="rounded-xl border border-[#4a4a54]/50 bg-[#1a1a20] p-5">
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-400">
                    Video File
                  </label>
                  <div
                    className="cursor-pointer rounded-lg border-2 border-dashed border-[#5a5a67]/50 p-6 text-center transition-all hover:border-red-500/30"
                    onClick={() => ytInputRef.current?.click()}
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={handleYoutubeDrop}
                  >
                    <Video className="mx-auto mb-2 h-8 w-8 text-gray-500" />
                    <p className="text-sm text-gray-400">Drop video file here</p>
                    <p className="mt-1 text-xs text-gray-500">MP4, MOV, AVI, MKV, WEBM</p>
                    {youtubeFile && <p className="mt-2 text-xs text-red-400">[video] {youtubeFile.name}</p>}
                  </div>
                  <input
                    ref={ytInputRef}
                    type="file"
                    className="hidden"
                    accept="video/*"
                    onChange={handleYoutubeInput}
                  />
                </div>

                <div className="rounded-xl border border-[#4a4a54]/50 bg-[#1a1a20] p-5">
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-400">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Short description of your video..."
                    value={youtubeForm.description}
                    onChange={(event) =>
                      setYoutubeForm((current) => ({ ...current, description: event.target.value }))
                    }
                    className="w-full resize-none rounded-lg border border-[#5a5a67]/50 bg-[#27272f] px-4 py-3 text-sm text-white placeholder:text-gray-500 focus:border-red-500/50 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <FieldCard label="Category">
                    <input
                      value={youtubeForm.category}
                      onChange={(event) =>
                        setYoutubeForm((current) => ({ ...current, category: event.target.value }))
                      }
                      placeholder="e.g., real estate"
                      className={inputClassName}
                    />
                  </FieldCard>
                  <FieldCard label="Schedule">
                    <select
                      value={youtubeForm.schedule}
                      onChange={(event) =>
                        setYoutubeForm((current) => ({ ...current, schedule: event.target.value }))
                      }
                      className={inputClassName}
                    >
                      <option value="now">Now</option>
                      <option value="auto">Auto (Best Time)</option>
                    </select>
                  </FieldCard>
                  <FieldCard label="Privacy">
                    <select
                      value={youtubeForm.privacy}
                      onChange={(event) =>
                        setYoutubeForm((current) => ({ ...current, privacy: event.target.value }))
                      }
                      className={inputClassName}
                    >
                      <option value="public">Public</option>
                      <option value="private">Private</option>
                      <option value="unlisted">Unlisted</option>
                    </select>
                  </FieldCard>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <FieldCard label="Title Language">
                    <select
                      value={youtubeForm.defaultLanguage}
                      onChange={(event) =>
                        setYoutubeForm((current) => ({
                          ...current,
                          defaultLanguage: event.target.value,
                        }))
                      }
                      className={inputClassName}
                    >
                      {languageOptions.map((language) => (
                        <option key={language} value={language}>
                          {language.toUpperCase()}
                        </option>
                      ))}
                    </select>
                  </FieldCard>
                  <FieldCard label="Audio Language">
                    <select
                      value={youtubeForm.defaultAudioLanguage}
                      onChange={(event) =>
                        setYoutubeForm((current) => ({
                          ...current,
                          defaultAudioLanguage: event.target.value,
                        }))
                      }
                      className={inputClassName}
                    >
                      {languageOptions.map((language) => (
                        <option key={language} value={language}>
                          {language.toUpperCase()}
                        </option>
                      ))}
                    </select>
                  </FieldCard>
                  <FieldCard label="License">
                    <select
                      value={youtubeForm.licenseType}
                      onChange={(event) =>
                        setYoutubeForm((current) => ({ ...current, licenseType: event.target.value }))
                      }
                      className={inputClassName}
                    >
                      <option value="youtube">Standard YouTube</option>
                      <option value="creativeCommon">Creative Commons</option>
                    </select>
                  </FieldCard>
                </div>

                <div className="rounded-xl border border-[#4a4a54]/50 bg-[#1a1a20] p-5">
                  <label className="mb-3 block text-xs font-semibold uppercase tracking-wider text-gray-400">
                    Recording Location
                  </label>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    <input
                      value={youtubeForm.location}
                      onChange={(event) =>
                        setYoutubeForm((current) => ({ ...current, location: event.target.value }))
                      }
                      placeholder="e.g., Dubai Marina"
                      className={inputClassName}
                    />
                    <input
                      type="number"
                      step="any"
                      value={youtubeForm.latitude}
                      onChange={(event) =>
                        setYoutubeForm((current) => ({ ...current, latitude: event.target.value }))
                      }
                      placeholder="Latitude"
                      className={inputClassName}
                    />
                    <input
                      type="number"
                      step="any"
                      value={youtubeForm.longitude}
                      onChange={(event) =>
                        setYoutubeForm((current) => ({ ...current, longitude: event.target.value }))
                      }
                      placeholder="Longitude"
                      className={inputClassName}
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-[#4a4a54]/50 bg-[#1a1a20] p-5">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <CheckboxRow
                      checked={youtubeForm.embeddable}
                      label="Allow Embedding"
                      onChange={(checked) =>
                        setYoutubeForm((current) => ({ ...current, embeddable: checked }))
                      }
                    />
                    <CheckboxRow
                      checked={youtubeForm.publicStatsViewable}
                      label="Public Stats"
                      onChange={(checked) =>
                        setYoutubeForm((current) => ({ ...current, publicStatsViewable: checked }))
                      }
                    />
                    <CheckboxRow
                      checked={youtubeForm.madeForKids}
                      label="Made for Kids"
                      onChange={(checked) =>
                        setYoutubeForm((current) => ({ ...current, madeForKids: checked }))
                      }
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={uploadYoutube}
                  disabled={youtubeLoading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-red-700 py-3.5 font-semibold text-white transition-all hover:from-red-500 hover:to-red-600 disabled:opacity-60"
                >
                  <Upload className="h-4 w-4" />
                  <span>{youtubeLoading ? 'Uploading...' : 'Upload to YouTube'}</span>
                </button>

                {youtubeError && <MessageCard title="Error" body={youtubeError} />}

                {youtubeResult && (
                  <div
                    className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-5"
                    style={{ animation: 'fadeInHub 0.3s ease-in' }}
                  >
                    <p className="mb-2 font-semibold text-emerald-400">YouTube Upload Successful!</p>
                    <p className="text-sm text-gray-300">
                      Video ID: <span className="font-mono text-white">{youtubeResult.video.video_id}</span>
                    </p>
                    <a
                      href={youtubeResult.video.video_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm text-red-400 hover:underline"
                    >
                      Watch on YouTube -&gt;
                    </a>
                  </div>
                )}
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}

function SidebarItem({
  active,
  icon,
  label,
  onClick,
  compact = false,
}: {
  active: boolean;
  icon: ReactNode;
  label: string;
  onClick: () => void;
  compact?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center ${compact ? 'justify-center px-3 py-3 text-center' : 'gap-3 px-5 py-2.5 text-left'} text-sm transition-all ${
        active
          ? compact
            ? 'rounded-lg border border-[#e6b800] bg-[#e6b800]/10 text-[#e6b800]'
            : 'border-r-[3px] border-[#e6b800] bg-[#e6b800]/10 text-[#e6b800]'
          : 'text-gray-400 hover:bg-[#27272f]/50'
      }`}
    >
      <span className={compact ? 'flex flex-col items-center gap-1' : 'contents'}>
        {icon}
        <span>{label}</span>
      </span>
    </button>
  );
}

function StatusCard({
  title,
  icon,
  value,
  valueClassName,
}: {
  title: string;
  icon: ReactNode;
  value: string;
  valueClassName: string;
}) {
  return (
    <div className="rounded-xl border border-[#4a4a54]/50 bg-[#1a1a20] p-5">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wider text-gray-400">{title}</span>
        {icon}
      </div>
      <p className={valueClassName}>{value}</p>
    </div>
  );
}

function QuickActionButton({
  title,
  subtitle,
  icon,
  onClick,
}: {
  title: string;
  subtitle: string;
  icon: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-3 rounded-lg border border-[#5a5a67]/50 bg-[#27272f] p-4 text-left transition-all hover:bg-[#4a4a54]"
    >
      {icon}
      <div>
        <p className="text-sm font-medium text-white">{title}</p>
        <p className="text-xs text-gray-500">{subtitle}</p>
      </div>
    </button>
  );
}

function ResultCard({
  title,
  children,
  onCopy,
  copied,
  tone = 'default',
}: {
  title: string;
  children: ReactNode;
  onCopy: () => void;
  copied: boolean;
  tone?: 'default' | 'gold';
}) {
  return (
    <div
      className={`rounded-xl border p-5 ${
        tone === 'gold'
          ? 'border-[#e6b800]/20 bg-[#e6b800]/5'
          : 'border-[#4a4a54]/50 bg-[#1a1a20]'
      }`}
    >
      <div className="mb-3 flex items-center justify-between">
        <span
          className={`text-xs font-semibold uppercase tracking-wider ${
            tone === 'gold' ? 'text-[#e6b800]' : 'text-gray-400'
          }`}
        >
          {title}
        </span>
        <button
          type="button"
          onClick={onCopy}
          className="flex items-center gap-1 text-xs text-[#e6b800] transition-all hover:text-[#ffd11a]"
        >
          {copied ? (
            <span className="text-emerald-400">Copied!</span>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              Copy
            </>
          )}
        </button>
      </div>
      {children}
    </div>
  );
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-[#4a4a54]/50 bg-[#1a1a20] p-5">
      <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">{label}</span>
      <p className="mt-2 text-sm text-white">{value}</p>
    </div>
  );
}

function MessageCard({ title, body }: { title: string; body: string }) {
  return (
    <div
      className="rounded-xl border border-red-500/20 bg-red-500/5 p-5 text-red-300"
      style={{ animation: 'fadeInHub 0.3s ease-in' }}
    >
      <p className="mb-1 font-semibold text-red-400">{title}</p>
      <p className="text-sm">{body}</p>
    </div>
  );
}

function FieldCard({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-[#4a4a54]/50 bg-[#1a1a20] p-5">
      <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-400">{label}</label>
      {children}
    </div>
  );
}

function CheckboxRow({
  checked,
  label,
  onChange,
}: {
  checked: boolean;
  label: string;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="h-4 w-4 rounded border-[#5a5a67] bg-[#27272f] text-red-500 focus:ring-red-500/30"
      />
      <span className="text-sm text-gray-300">{label}</span>
    </label>
  );
}

function PlatformLogo({ platform }: { platform: Platform }) {
  switch (platform) {
    case 'instagram':
      return (
        <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="ig-gradient" x1="0" y1="24" x2="24" y2="0">
              <stop stopColor="#ffd600" />
              <stop offset=".5" stopColor="#ff0069" />
              <stop offset="1" stopColor="#d300c5" />
            </linearGradient>
          </defs>
          <rect x="2" y="2" width="20" height="20" rx="5" stroke="url(#ig-gradient)" strokeWidth="2" />
          <circle cx="12" cy="12" r="5" stroke="url(#ig-gradient)" strokeWidth="2" />
          <circle cx="17.5" cy="6.5" r="1.5" fill="url(#ig-gradient)" />
        </svg>
      );
    case 'facebook':
      return (
        <svg className="h-6 w-6" viewBox="0 0 24 24" fill="#1877F2" aria-hidden="true">
          <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
        </svg>
      );
    case 'x':
      return (
        <svg className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case 'youtube':
      return (
        <svg className="h-6 w-6" viewBox="0 0 24 24" fill="#FF0000" aria-hidden="true">
          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      );
    case 'linkedin':
      return (
        <svg className="h-6 w-6" viewBox="0 0 24 24" fill="#0A66C2" aria-hidden="true">
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
        </svg>
      );
    case 'reddit':
      return (
        <svg className="h-6 w-6" viewBox="0 0 24 24" fill="#FF4500" aria-hidden="true">
          <path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249zm-5.466 3.84a1.2 1.2 0 0 0-.596.1 1.2 1.2 0 0 0-.477.372 1.2 1.2 0 0 0-.157.566c0 .19.053.38.157.566.12.18.29.317.477.372.19.053.39.053.596 0a1.2 1.2 0 0 0 .477-.372c.104-.186.157-.376.157-.566a1.2 1.2 0 0 0-.157-.566 1.2 1.2 0 0 0-.477-.372 1.2 1.2 0 0 0-.596-.1zm5.432 0a1.2 1.2 0 0 0-.596.1 1.2 1.2 0 0 0-.477.372 1.2 1.2 0 0 0-.157.566c0 .19.053.38.157.566.12.18.29.317.477.372.19.053.39.053.596 0a1.2 1.2 0 0 0 .477-.372c.104-.186.157-.376.157-.566a1.2 1.2 0 0 0-.157-.566 1.2 1.2 0 0 0-.477-.372 1.2 1.2 0 0 0-.596-.1z" />
        </svg>
      );
    default:
      return null;
  }
}
