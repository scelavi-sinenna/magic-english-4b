
import { GoogleGenAI, Modality, Type } from "@google/genai";
import { StorySegment } from "../types";

const API_KEY = process.env.API_KEY || "";
const IMAGE_CACHE_KEY = "MAGIC_ENGLISH_IMAGE_CACHE_V1";

// Simple local cache helper
const getLocalCache = (): Record<string, string> => {
  const data = localStorage.getItem(IMAGE_CACHE_KEY);
  return data ? JSON.parse(data) : {};
};

const saveToLocalCache = (key: string, base64: string) => {
  const cache = getLocalCache();
  cache[key] = base64;
  try {
    localStorage.setItem(IMAGE_CACHE_KEY, JSON.stringify(cache));
  } catch (e) {
    console.warn("Storage full, could not cache image locally.");
  }
};

export const getCachedImage = (key: string): string | null => {
  return getLocalCache()[key] || null;
};

export const isWordCached = (word: string): boolean => {
  return !!getLocalCache()[word];
};

function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

export const speakWord = async (text: string) => {
  if (!API_KEY) return;
  try {
    const ai = new GoogleGenAI({ apiKey: API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Say clearly: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const decoded = decode(base64Audio);
      const audioBuffer = await decodeAudioData(decoded, audioContext, 24000, 1);
      const source = audioContext.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContext.destination);
      source.start();
    }
  } catch (error) {
    console.error("Speech synthesis failed", error);
  }
};

export const generateCartoonImage = async (prompt: string): Promise<string | null> => {
  // Check local "package" first
  const cached = getCachedImage(prompt);
  if (cached) return cached;

  if (!API_KEY) return null;
  try {
    const ai = new GoogleGenAI({ apiKey: API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            text: `A cute, vibrant, 3D Pixar-style cartoon illustration of ${prompt} for children. Simple composition, white background, high quality.`,
          },
        ],
      },
    });
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        const base64Data = `data:image/png;base64,${part.inlineData.data}`;
        // "Place it in the code package" (Persistent Cache)
        saveToLocalCache(prompt, base64Data);
        return base64Data;
      }
    }
    return null;
  } catch (error) {
    console.error("Image generation failed", error);
    return null;
  }
};

export const generateAdventureStory = async (unitTitle: string, words: string[]): Promise<StorySegment[]> => {
  if (!API_KEY) return [];
  try {
    const ai = new GoogleGenAI({ apiKey: API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Create a fun, interactive adventure story for a 4th grade student studying "${unitTitle}". 
      Use these words as challenges: ${words.join(", ")}. 
      The story should be told in 5 chapters. Each chapter must leave a blank for the target word.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              plot: { type: Type.STRING, description: "The story segment text with a blank represented by '____'." },
              challengeWord: { type: Type.STRING, description: "The correct English word to fill the blank." },
              chineseClue: { type: Type.STRING, description: "The Chinese meaning of the challenge word." },
            },
            required: ["plot", "challengeWord", "chineseClue"]
          }
        }
      }
    });

    const result = JSON.parse(response.text);
    return result as StorySegment[];
  } catch (error) {
    console.error("Failed to generate adventure:", error);
    return [];
  }
};
