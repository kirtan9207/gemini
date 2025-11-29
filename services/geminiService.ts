import { GoogleGenAI, Type, Schema, LiveServerMessage, Modality } from "@google/genai";
import { QuizQuestion, StudentLevel, WeaknessAnalysis, VisionResponse, VoiceResponse, QuizResult, GradingResult, QuizDifficulty, ChatMessage, LearningRecord, ScheduleData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const MODEL_NAME = "gemini-2.5-flash";
const LIVE_MODEL_NAME = "gemini-2.5-flash-native-audio-preview-09-2025";

// Helper to convert Blob to Base64
const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // Remove data url prefix (e.g. "data:image/jpeg;base64,")
      resolve(base64String.split(',')[1]);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

/**
 * Route: /explain
 */
export const explainTopic = async (topic: string, level: StudentLevel): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `You are an expert tutor. Explain the topic "${topic}" for a ${level} level student. 
      Structure your response with:
      1. A simple definition.
      2. A real-world analogy or example.
      3. Key takeaways summary.
      Format with Markdown.`,
    });
    return response.text || "No explanation generated.";
  } catch (error) {
    console.error("Explain Error:", error);
    throw new Error("Failed to explain topic.");
  }
};

/**
 * Route: /quiz
 * Now accepts count and difficulty
 */
export const generateQuiz = async (topic: string, count: number, difficulty: QuizDifficulty): Promise<QuizQuestion[]> => {
  try {
    const schema: Schema = {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.INTEGER },
          question: { type: Type.STRING },
          options: { type: Type.ARRAY, items: { type: Type.STRING } },
          correctAnswer: { type: Type.STRING },
          explanation: { type: Type.STRING },
        },
        required: ["id", "question", "options", "correctAnswer", "explanation"],
      },
    };

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Generate ${count} ${difficulty} level multiple choice questions about "${topic}". 
      Ensure the options array contains 4 distinct choices.
      For the explanation, explain why the correct answer is right and why others might be wrong.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No data returned");
    return JSON.parse(text) as QuizQuestion[];
  } catch (error) {
    console.error("Quiz Error:", error);
    throw new Error("Failed to generate quiz.");
  }
};

/**
 * Helper: Check Answers
 */
export const checkQuizAnswers = (questions: QuizQuestion[], userAnswers: Record<number, string>): QuizResult[] => {
  return questions.map(q => ({
    question: q.question,
    userAnswer: userAnswers[q.id] || "No Answer",
    correctAnswer: q.correctAnswer,
    isCorrect: userAnswers[q.id] === q.correctAnswer,
    explanation: q.explanation
  }));
};

/**
 * Route: /weakness
 */
export const analyzeWeakness = async (allResults: QuizResult[]): Promise<WeaknessAnalysis> => {
  try {
    const schema: Schema = {
      type: Type.OBJECT,
      properties: {
        identifiedWeaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
        studyPlan: { type: Type.ARRAY, items: { type: Type.STRING } },
        recommendedResources: { type: Type.ARRAY, items: { type: Type.STRING } },
        topicBreakdown: { 
          type: Type.ARRAY, 
          description: "Estimate proficiency (0-100) for sub-topics found in the quiz based on answers.",
          items: {
            type: Type.OBJECT,
            properties: {
              subtopic: { type: Type.STRING },
              proficiency: { type: Type.INTEGER }
            }
          }
        }
      },
    };

    const context = allResults.map(w => `Question: ${w.question}\nUser Answer: ${w.userAnswer}\nCorrect Answer: ${w.correctAnswer}\nIs Correct: ${w.isCorrect}`).join("\n---\n");

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Analyze these quiz results.
      1. Identify knowledge gaps (weaknesses).
      2. Create a study plan.
      3. IMPORTANT: Break down the quiz topic into 3-5 sub-topics and estimate the student's proficiency percentage (0-100) in each based on their correct/incorrect answers.
      
      Data:
      ${context}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No analysis returned");
    return JSON.parse(text) as WeaknessAnalysis;
  } catch (error) {
    console.error("Weakness Error:", error);
    throw new Error("Failed to analyze weaknesses.");
  }
};

/**
 * Route: /vision-solve
 */
export const solveFromImage = async (imageFile: File): Promise<VisionResponse> => {
  try {
    const base64Data = await blobToBase64(imageFile);

    const schema: Schema = {
      type: Type.OBJECT,
      properties: {
        extractedText: { type: Type.STRING },
        solution: { type: Type.STRING },
        explanation: { type: Type.STRING },
      },
    };

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [
          { inlineData: { mimeType: imageFile.type, data: base64Data } },
          { text: "Extract the text from this image (problem or question), then solve it and explain the solution step-by-step." }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
      }
    });

    const text = response.text;
    if (!text) throw new Error("No solution returned");
    return JSON.parse(text) as VisionResponse;
  } catch (error) {
    console.error("Vision Error:", error);
    throw new Error("Failed to process image.");
  }
};

/**
 * Route: /voice-query (Legacy - Single Turn)
 */
export const processVoiceQuery = async (audioBlob: Blob): Promise<VoiceResponse> => {
  try {
    const base64Data = await blobToBase64(audioBlob);

    const schema: Schema = {
      type: Type.OBJECT,
      properties: {
        transcription: { type: Type.STRING, description: "What the user said verbatim" },
        answer: { type: Type.STRING, description: "The answer to the user's question" },
      },
    };

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [
          { inlineData: { mimeType: "audio/mp3", data: base64Data } },
          { text: "Listen to this audio question. Transcribe it precisely, then provide a helpful, tutor-like answer." }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
      }
    });

    const text = response.text;
    if (!text) throw new Error("No voice response returned");
    return JSON.parse(text) as VoiceResponse;
  } catch (error) {
    console.error("Voice Error:", error);
    throw new Error("Failed to process voice query.");
  }
};

/**
 * Route: /grading
 */
export const gradeWrittenWork = async (
  answerImage: File,
  questionText?: string,
  questionImage?: File
): Promise<GradingResult> => {
  try {
    const parts: any[] = [];
    const answerBase64 = await blobToBase64(answerImage);
    parts.push({ 
      inlineData: { mimeType: answerImage.type, data: answerBase64 } 
    });

    if (questionImage) {
      const questionBase64 = await blobToBase64(questionImage);
      parts.push({ 
        inlineData: { mimeType: questionImage.type, data: questionBase64 } 
      });
    }

    let prompt = `You are a strict but fair academic grader. 
    Image 1 is the Student's Handwritten Answer.
    ${questionImage ? "Image 2 is the Question." : ""}
    ${questionText ? `The Question Text is: "${questionText}"` : ""}
    
    Task:
    1. Analyze the student's work in Image 1.
    2. Check it against the question.
    3. Grade it on a scale of 0-100.
    4. Provide constructive feedback and list specific corrections if needed.
    `;
    
    parts.push({ text: prompt });

    const schema: Schema = {
      type: Type.OBJECT,
      properties: {
        score: { type: Type.INTEGER },
        letterGrade: { type: Type.STRING },
        feedback: { type: Type.STRING },
        corrections: { type: Type.ARRAY, items: { type: Type.STRING } },
        tips: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: ["score", "letterGrade", "feedback", "corrections", "tips"]
    };

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
      }
    });

    const text = response.text;
    if (!text) throw new Error("No grading response returned");
    return JSON.parse(text) as GradingResult;

  } catch (error) {
    console.error("Grading Error:", error);
    throw new Error("Failed to grade written work.");
  }
};

/**
 * Floating Chatbot Service
 */
export const chatWithAi = async (history: ChatMessage[], newMessage: string): Promise<string> => {
  try {
    let prompt = "You are AI Tutor, a helpful AI study assistant. Keep answers concise and helpful.\n\n";
    history.slice(-6).forEach(msg => {
      prompt += `${msg.role === 'user' ? 'Student' : 'AI Tutor'}: ${msg.text}\n`;
    });
    prompt += `Student: ${newMessage}\nAI Tutor:`;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });
    return response.text || "I'm not sure how to answer that.";
  } catch (error) {
    console.error("Chat Error", error);
    return "Sorry, I'm having trouble connecting right now.";
  }
};

/**
 * Generate Progress Report
 */
export const generateProgressReport = async (stats: any): Promise<string> => {
  try {
    const prompt = `Analyze this student's recent learning history and provide a concise, 3-sentence progress report.
    Highlight their strongest subject, point out a trend (improving/declining), and end with a short motivational quote.
    
    Data:
    Avg Score: ${stats.avgScore}%
    Streak: ${stats.streak} days
    Top Subject: ${stats.topicPerformance[0]?.topic || 'None'}
    Recent History: ${JSON.stringify(stats.recentHistory)}
    `;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });
    return response.text || "Keep up the good work! You are making steady progress.";
  } catch (error) {
    return "Great job staying consistent! Continue practicing to see even better results.";
  }
};

/**
 * Generate Mind Map Code (Mermaid.js)
 */
export const generateMindMap = async (topic: string): Promise<string> => {
  try {
    const prompt = `Create a hierarchical mind map for the topic: "${topic}" using Mermaid.js syntax.
    Use "mindmap" diagram type.
    Keep node names short (max 3-4 words).
    Expand to at least 3 levels of depth.
    Return ONLY the raw mermaid code, no markdown block syntax.`;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });
    let text = response.text?.trim() || "";
    // Clean up if the model includes code blocks
    text = text.replace(/```mermaid/g, '').replace(/```/g, '');
    return text;
  } catch (error) {
    console.error("MindMap Error", error);
    throw new Error("Failed to generate mind map");
  }
};

/**
 * Generate Study Schedule
 */
export const generateSchedule = async (subjects: string[], hours: number): Promise<ScheduleData> => {
  try {
     const schema: Schema = {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        totalHours: { type: Type.INTEGER },
        blocks: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              time: { type: Type.STRING },
              activity: { type: Type.STRING },
              subject: { type: Type.STRING },
              type: { type: Type.STRING, enum: ['study', 'break', 'review'] }
            }
          }
        },
        tips: { type: Type.ARRAY, items: { type: Type.STRING } }
      }
    };

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Create a study schedule for ${hours} hours covering these subjects: ${subjects.join(', ')}.
      Break it down into efficient chunks (Pomodoro style).
      Include breaks.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No schedule returned");
    return JSON.parse(text) as ScheduleData;
  } catch (error) {
    console.error("Schedule Error", error);
    throw new Error("Failed to generate schedule");
  }
};

/**
 * --- LIVE API IMPLEMENTATION ---
 */
export class LiveSession {
  private inputAudioContext: AudioContext | null = null;
  private outputAudioContext: AudioContext | null = null;
  private inputSource: MediaStreamAudioSourceNode | null = null;
  private processor: ScriptProcessorNode | null = null;
  private outputNode: GainNode | null = null;
  private nextStartTime = 0;
  private session: any = null;
  private cleanup: (() => void) | null = null;

  async connect(
    onTranscript: (text: string, isUser: boolean, isFinal: boolean) => void,
    onStatusChange: (status: 'connected' | 'disconnected' | 'error') => void
  ) {
    try {
      this.inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      this.outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      
      // Resume audio contexts immediately to prevent browser blocking
      await this.inputAudioContext.resume();
      await this.outputAudioContext.resume();

      this.outputNode = this.outputAudioContext.createGain();
      this.outputNode.connect(this.outputAudioContext.destination);

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      const sessionPromise = ai.live.connect({
        model: LIVE_MODEL_NAME,
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          // Optimizing prompt for speed and conciseness
          systemInstruction: 'You are AI Tutor. Answer immediately, concisely, and helpfully. Do not use filler phrases like "Let me think" or "That is a good question". Keep responses conversational but brief.',
        },
        callbacks: {
          onopen: () => {
            onStatusChange('connected');
            // Setup Audio Input
            if (this.inputAudioContext) {
              this.inputSource = this.inputAudioContext.createMediaStreamSource(stream);
              this.processor = this.inputAudioContext.createScriptProcessor(4096, 1, 1);
              
              this.processor.onaudioprocess = (e) => {
                const inputData = e.inputBuffer.getChannelData(0);
                const pcmBlob = this.createPcmBlob(inputData);
                sessionPromise.then(session => session.sendRealtimeInput({ media: pcmBlob }));
              };

              this.inputSource.connect(this.processor);
              this.processor.connect(this.inputAudioContext.destination);
            }
          },
          onmessage: async (msg: LiveServerMessage) => {
            // Handle Transcripts
            if (msg.serverContent?.outputTranscription) {
              onTranscript(msg.serverContent.outputTranscription.text, false, !!msg.serverContent.turnComplete);
            } else if (msg.serverContent?.inputTranscription) {
              onTranscript(msg.serverContent.inputTranscription.text, true, !!msg.serverContent.turnComplete);
            }

            // Handle Audio Output
            const base64Audio = msg.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (base64Audio && this.outputAudioContext && this.outputNode) {
              const audioBuffer = await this.decodeAudioData(base64Audio, this.outputAudioContext);
              
              // Low latency scheduling: If next start time is in the past, reset to current time
              // This prevents "catch up" delays if processing falls behind
              const currentTime = this.outputAudioContext.currentTime;
              if (this.nextStartTime < currentTime) {
                this.nextStartTime = currentTime;
              }
              
              const source = this.outputAudioContext.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(this.outputNode);
              source.start(this.nextStartTime);
              this.nextStartTime += audioBuffer.duration;
            }
          },
          onclose: () => {
             onStatusChange('disconnected');
          },
          onerror: (e) => {
             console.error("Live API Error", e);
             onStatusChange('error');
          }
        }
      });

      this.session = await sessionPromise;

      this.cleanup = () => {
        stream.getTracks().forEach(t => t.stop());
        if (this.inputSource) this.inputSource.disconnect();
        if (this.processor) this.processor.disconnect();
        if (this.inputAudioContext) this.inputAudioContext.close();
        if (this.outputAudioContext) this.outputAudioContext.close();
      };

    } catch (err) {
      console.error(err);
      onStatusChange('error');
      throw err;
    }
  }

  disconnect() {
    if (this.cleanup) this.cleanup();
    this.cleanup = null;
    this.session = null;
    this.inputAudioContext = null;
    this.outputAudioContext = null;
    this.nextStartTime = 0;
  }

  private createPcmBlob(data: Float32Array): { data: string, mimeType: string } {
    const l = data.length;
    const int16 = new Int16Array(l);
    for (let i = 0; i < l; i++) {
      int16[i] = data[i] * 32768;
    }
    // Encode to base64 manually
    let binary = '';
    const bytes = new Uint8Array(int16.buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return {
      data: btoa(binary),
      mimeType: 'audio/pcm;rate=16000',
    };
  }

  private async decodeAudioData(base64: string, ctx: AudioContext): Promise<AudioBuffer> {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    
    const dataInt16 = new Int16Array(bytes.buffer);
    const buffer = ctx.createBuffer(1, dataInt16.length, 24000);
    const channelData = buffer.getChannelData(0);
    for (let i = 0; i < dataInt16.length; i++) {
      channelData[i] = dataInt16[i] / 32768.0;
    }
    return buffer;
  }
}