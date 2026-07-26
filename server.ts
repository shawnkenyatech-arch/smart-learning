import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import http from "http";
import ws, { WebSocketServer } from "ws";
import fs from "fs";
import AdmZip from "adm-zip";

dotenv.config();
const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize file-based database directory and files
const DATABASE_DIR = path.join(process.cwd(), "database");
if (!fs.existsSync(DATABASE_DIR)) {
  fs.mkdirSync(DATABASE_DIR, { recursive: true });
}

const USERS_FILE = path.join(DATABASE_DIR, "users.json");
const PROGRESS_FILE = path.join(DATABASE_DIR, "progress.json");

function readJsonFile(filePath: string, defaultData: any) {
  try {
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, "utf-8").trim();
      if (!content) {
        throw new Error("File is empty");
      }
      return JSON.parse(content);
    }
  } catch (e) {
    console.error(`Error reading ${filePath}:`, e);
  }
  // Initialize with default and write to file
  writeJsonFile(filePath, defaultData);
  return JSON.parse(JSON.stringify(defaultData));
}

function writeJsonFile(filePath: string, data: any) {
  try {
    const serialized = JSON.stringify(data, null, 2);
    if (fs.existsSync(filePath)) {
      const existing = fs.readFileSync(filePath, "utf-8");
      if (existing === serialized) {
        return;
      }
    }

    const tempFilePath = `${filePath}.tmp`;
    fs.writeFileSync(tempFilePath, serialized, "utf-8");
    fs.renameSync(tempFilePath, filePath);
  } catch (e) {
    console.error(`Error writing ${filePath}:`, e);
  }
}

const DEFAULT_USERS = [
  { id: "reg-1", name: "Dr. Evelyn Vance", phone: "+254 711 000111", role: "teacher", joined: "2026-01-12", status: "Active" },
  { id: "reg-2", name: "Sarah Mwangi", phone: "+254 722 555444", role: "learner", joined: "2026-03-05", status: "Active", studentClass: "grade-10", subjectCombination: ["mathematics", "kiswahili", "english"] },
  { id: "reg-3", name: "Liam Kiprop", phone: "+254 733 888999", role: "learner", joined: "2026-03-10", status: "Active", studentClass: "grade-11", subjectCombination: ["mathematics", "physics", "chemistry"] },
  { id: "reg-4", name: "Professor Kamau", phone: "+254 701 123456", role: "teacher", joined: "2026-02-18", status: "Active" },
  { id: "reg-5", name: "Amina Omondi", phone: "+254 712 987654", role: "learner", joined: "2026-04-01", status: "Suspended", studentClass: "grade-12", subjectCombination: ["kiswahili", "agriculture", "biology"] },
];

function initializeDatabaseFiles() {
  if (!fs.existsSync(USERS_FILE)) {
    writeJsonFile(USERS_FILE, DEFAULT_USERS);
  }
  if (!fs.existsSync(PROGRESS_FILE)) {
    writeJsonFile(PROGRESS_FILE, {});
  }
}

initializeDatabaseFiles();

// Shared Live Classroom Memory State
interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  avatar: string;
  timestamp: string;
  isTeacher?: boolean;
}

interface StickyCard {
  id: string;
  text: string;
  author: string;
  color: string;
}

interface LivePoll {
  question: string;
  options: string[];
  correctIndex: number;
  votes: number[];
}

interface Participant {
  phone: string;
  name: string;
  role: "student" | "teacher" | "admin" | "developer";
  avatar: string;
  muted: boolean;
  videoOn: boolean;
  handRaised: boolean;
  joinedAt: string;
  frame?: string;
}

let isLiveActive = false;
let liveTitle = "Software Architectures & React Lifecycles";
let activePoll: LivePoll | null = null;
let stickyNotes: StickyCard[] = [
  { id: "s1", text: "Store API keys server side ALWAYS!", author: "Professor Vance", color: "bg-amber-950/40 border-amber-500/30 text-amber-300" },
  { id: "s2", text: "React state schedules virtual DOM updates. It does not trigger immediately on the same line.", author: "Noah", color: "bg-indigo-950/40 border-indigo-500/30 text-indigo-300" },
  { id: "s3", text: "TypeScript is design-time and compile-time only.", author: "Sophia", color: "bg-emerald-950/40 border-emerald-500/30 text-emerald-300" },
];
let chatMessages: ChatMessage[] = [
  {
    id: "1",
    sender: "Noah Chen",
    text: "Is the server-side API proxy strictly required for hiding Gemini credentials?",
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&q=80",
    timestamp: "10:41 AM",
  },
  {
    id: "2",
    sender: "Professor Evelyn Vance",
    text: "Yes, Noah! Browser clients are completely public. Any keys stored in the frontend can be extracted easily via dev tools, so standardizing server-side API pathways is vital.",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&q=80",
    timestamp: "10:42 AM",
    isTeacher: true,
  },
  {
    id: "3",
    sender: "Sophia Rodriguez",
    text: "Got it! That makes so much sense. I'm adding an Express middleware now.",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=80&q=80",
    timestamp: "10:43 AM",
  },
];

const clients = new Map<ws, Participant>();

function broadcast(msgObj: any) {
  const jsonStr = JSON.stringify(msgObj);
  for (const client of clients.keys()) {
    if (client.readyState === ws.OPEN) {
      try {
        client.send(jsonStr);
      } catch (e) {
        console.error("Error broadcasting to client", e);
      }
    }
  }
}

// REST endpoints for static checking or bootstrapping
app.get("/api/live-status", (req, res) => {
  res.json({
    isLiveActive,
    liveTitle,
    activePoll,
    stickyNotes,
    chatMessages,
    participantsCount: clients.size
  });
});

// Database REST endpoints for Registered Users & Student Progress
app.get("/api/users", (req, res) => {
  const users = readJsonFile(USERS_FILE, DEFAULT_USERS);
  res.json(users);
});

app.post("/api/users/register", (req, res) => {
  const { name, phone, role, studentClass, subjectCombination } = req.body;
  if (!phone || !name) {
    res.status(400).json({ error: "Name and phone number are required" });
    return;
  }
  const users = readJsonFile(USERS_FILE, DEFAULT_USERS);
  const existingUserIndex = users.findIndex((u: any) => u.phone === phone);

  const newUser = {
    id: existingUserIndex !== -1 ? users[existingUserIndex].id : `reg-${Date.now()}`,
    name,
    phone,
    role: role === "student" ? "learner" : role,
    joined: existingUserIndex !== -1 ? users[existingUserIndex].joined : new Date().toISOString().split('T')[0],
    status: existingUserIndex !== -1 ? users[existingUserIndex].status : "Active",
    studentClass,
    subjectCombination
  };

  if (existingUserIndex !== -1) {
    users[existingUserIndex] = { ...users[existingUserIndex], ...newUser };
  } else {
    users.push(newUser);
  }

  writeJsonFile(USERS_FILE, users);
  res.json({ success: true, user: newUser });
});

app.post("/api/users/update-status", (req, res) => {
  const { phone, status } = req.body;
  const users = readJsonFile(USERS_FILE, DEFAULT_USERS);
  const idx = users.findIndex((u: any) => u.phone === phone);
  if (idx !== -1) {
    users[idx].status = status;
    writeJsonFile(USERS_FILE, users);
    res.json({ success: true, user: users[idx] });
  } else {
    res.status(404).json({ error: "User not found" });
  }
});

app.post("/api/users/delete", (req, res) => {
  const { phone } = req.body;
  let users = readJsonFile(USERS_FILE, DEFAULT_USERS);
  users = users.filter((u: any) => u.phone !== phone);
  writeJsonFile(USERS_FILE, users);
  res.json({ success: true });
});

app.get("/api/progress", (req, res) => {
  const { phone } = req.query;
  if (!phone) {
    res.status(400).json({ error: "Phone number required" });
    return;
  }
  const progressDb = readJsonFile(PROGRESS_FILE, {});
  const userProgress = progressDb[phone as string] || {
    userId: `student-${phone}`,
    userName: "Scholar",
    currentStreak: 3,
    points: 150,
    completedLessons: [],
    completedQuizzes: {},
    passedCourses: [],
    dailyStudyTime: {},
    badges: ["first_step"],
  };
  res.json(userProgress);
});

app.post("/api/progress", (req, res) => {
  const { phone, progress } = req.body;
  if (!phone || !progress) {
    res.status(400).json({ error: "Phone and progress object are required" });
    return;
  }
  const progressDb = readJsonFile(PROGRESS_FILE, {});
  progressDb[phone] = progress;
  writeJsonFile(PROGRESS_FILE, progressDb);
  res.json({ success: true });
});

// Endpoint to download entire project source code as a ZIP archive
app.get("/api/download-zip", (req, res) => {
  try {
    const zip = new AdmZip();
    const rootDir = process.cwd();
    const ignoreList = ["node_modules", ".git", "dist", ".cache"];

    const addPathToZip = (localPath: string, zipPath: string) => {
      const stats = fs.statSync(localPath);
      if (stats.isDirectory()) {
        const basename = path.basename(localPath);
        if (ignoreList.includes(basename)) return;
        const items = fs.readdirSync(localPath);
        for (const item of items) {
          addPathToZip(path.join(localPath, item), path.join(zipPath, item));
        }
      } else {
        const parentDirInZip = path.dirname(zipPath) === "." ? "" : path.dirname(zipPath);
        zip.addLocalFile(localPath, parentDirInZip);
      }
    };

    const rootItems = fs.readdirSync(rootDir);
    for (const item of rootItems) {
      if (ignoreList.includes(item)) continue;
      addPathToZip(path.join(rootDir, item), item);
    }

    const zipBuffer = zip.toBuffer();
    res.setHeader("Content-Type", "application/zip");
    res.setHeader("Content-Disposition", 'attachment; filename="EduLearn-Source-Code.zip"');
    res.setHeader("Content-Length", zipBuffer.length.toString());
    res.send(zipBuffer);
  } catch (err) {
    console.error("Zip generation error:", err);
    res.status(500).json({ error: "Failed to generate source zip file" });
  }
});

// Lazy-initialize Gemini client to handle missing key gracefully
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }

  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

function getFallbackChatReply(message: string, courseTitle: string, videoTitle: string) {
  const lower = message.toLowerCase();
  if (lower.includes("quiz") || lower.includes("test")) {
    return `I can help you prepare for a quiz on ${videoTitle}. A good study approach is to review the main idea, the key formula, and one real-world example from the lesson.`;
  }
  if (lower.includes("summary") || lower.includes("explain")) {
    return `For ${courseTitle}, the most important takeaway from ${videoTitle} is to connect the concept to a practical example and explain it in simple words.`;
  }
  return `I’m ready to guide you through ${videoTitle}. Start with the main concept, then ask for a simple explanation, a quiz, or a real-world example.`;
}

function getFallbackQuiz(courseTitle: string, videoTitle: string, videoDescription: string) {
  return [
    {
      question: `What is the primary idea being taught in ${videoTitle}?`,
      options: ["The central concept of the lesson", "A random unrelated topic", "Only the title", "The classroom schedule"],
      correctIndex: 0,
      explanation: `The lesson focuses on the central concept of ${videoTitle}, which is the main thing students should retain from ${courseTitle}.`
    },
    {
      question: `Why is ${videoDescription || "the lesson topic"} important?`,
      options: ["It helps connect theory to practice", "It makes the lesson longer", "It removes the need for revision", "It replaces all examples"],
      correctIndex: 0,
      explanation: `Understanding the lesson topic helps learners connect theory to real-world practice and improves memory retention.`
    },
    {
      question: `What should a student do after finishing this lesson?`,
      options: ["Review the key idea and try a quick practice question", "Ignore the topic", "Delete the notes", "Skip the examples"],
      correctIndex: 0,
      explanation: `Reviewing key ideas and practicing a few questions is the best way to reinforce learning.`
    }
  ];
}

function getFallbackExplanation(question: string, courseTitle: string) {
  return `For ${courseTitle}, the best way to approach this question is to focus on the main principle rather than memorizing keywords. Identify the core concept, compare the options, and pick the one that best matches the lesson’s objective.`;
}

// Check if API key is available
app.get("/api/health", (req, res) => {
  const hasKey = !!process.env.GEMINI_API_KEY?.trim();
  const usersFileExists = fs.existsSync(USERS_FILE);
  const progressFileExists = fs.existsSync(PROGRESS_FILE);
  res.json({ status: "ok", aiEnabled: hasKey, databaseReady: usersFileExists && progressFileExists });
});

// API endpoint for Live Q&A with AI Teacher
app.post("/api/chat", async (req: express.Request, res: express.Response): Promise<void> => {
  try {
    const { courseTitle, videoTitle, videoDescription, timestamp, message, chatHistory } = req.body;

    const client = getGeminiClient();
    if (!client) {
      res.json({ text: getFallbackChatReply(message, courseTitle, videoTitle) });
      return;
    }

    const formattedHistory = (chatHistory || []).map((msg: any) => ({
      role: msg.role === "user" ? "user" as const : "model" as const,
      parts: [{ text: msg.text }],
    }));

    // System instruction to set the teacher persona
    const systemInstruction = `You are a friendly, encouraging, and highly knowledgeable AI Professor teaching the course "${courseTitle}". 
Your student is currently watching the lesson titled "${videoTitle}" (Description: ${videoDescription}).
The student is currently paused or watching at timestamp ${timestamp} of the video.
Answer the student's questions in context.
Rules:
1. Speak clearly, constructively, and empathetically like a world-class academic mentor.
2. Refer to the current video context and timestamp when relevant to make the student feel like you are watching with them.
3. Keep answers concise but comprehensive. Use bold text, bullet points, and simple code blocks if applicable to aid learning.
4. If they ask about something unrelated to the course topic, gently guide them back to "${courseTitle}".`;

    const chat = client.chats.create({
      model: "gemini-3.5-flash",
      config: {
        systemInstruction,
      },
      history: formattedHistory,
    });

    const response = await chat.sendMessage({ message: message });
    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Error in /api/chat:", error);
    res.status(500).json({ error: error.message || "Failed to communicate with AI Teacher" });
  }
});

// API endpoint to generate custom quiz questions dynamically
app.post("/api/generate-quiz", async (req: express.Request, res: express.Response): Promise<void> => {
  try {
    const { courseTitle, videoTitle, videoDescription } = req.body;

    const client = getGeminiClient();
    if (!client) {
      res.json({ quiz: getFallbackQuiz(courseTitle, videoTitle, videoDescription) });
      return;
    }

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Generate a challenging 3-question multiple choice quiz on the lesson "${videoTitle}" (Course: "${courseTitle}", Context: ${videoDescription || "General physics or engineering concepts"}). Make sure the questions test actual comprehension.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          description: "List of 3 interactive multiple-choice questions.",
          items: {
            type: Type.OBJECT,
            required: ["question", "options", "correctIndex", "explanation"],
            properties: {
              question: {
                type: Type.STRING,
                description: "The conceptual question being asked.",
              },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Exactly 4 options.",
              },
              correctIndex: {
                type: Type.INTEGER,
                description: "The 0-based index of the correct answer.",
              },
              explanation: {
                type: Type.STRING,
                description: "A clear, encouraging 1-2 sentence explanation of why this is the correct answer.",
              },
            },
          },
        },
      },
    });

    const quizData = JSON.parse(response.text || "[]");
    res.json({ quiz: quizData });
  } catch (error: any) {
    console.error("Error in /api/generate-quiz:", error);
    res.status(500).json({ error: error.message || "Failed to generate AI quiz" });
  }
});

// API endpoint to explain a quiz answer or concept
app.post("/api/explain-concept", async (req: express.Request, res: express.Response): Promise<void> => {
  try {
    const { question, options, selectedAnswer, correctAnswer, courseTitle } = req.body;

    const client = getGeminiClient();
    if (!client) {
      res.json({ explanation: getFallbackExplanation(question, courseTitle) });
      return;
    }

    const prompt = `Student is learning in "${courseTitle}".
They encountered the following quiz question:
"${question}"
Options:
0. ${options[0]}
1. ${options[1]}
2. ${options[2]}
3. ${options[3]}

The student chose: "${selectedAnswer}"
The correct answer is: "${correctAnswer}"

Provide a highly visual, simplified, and educational explanation of why the correct answer is right and why the incorrect answer might have been tempting but wrong. Limit your explanation to 3 clear paragraphs or bullet points. Avoid clinical jargon, keep it warm and helpful.`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    res.json({ explanation: response.text });
  } catch (error: any) {
    console.error("Error in /api/explain-concept:", error);
    res.status(500).json({ error: error.message || "Failed to generate concept explanation" });
  }
});

// Setup Vite or static serving
async function bootstrap() {
  const server = http.createServer(app);
  const wss = new WebSocketServer({ noServer: true });

  wss.on("connection", (wsClient) => {
    console.log("Realtime peer connected");

    wsClient.on("message", (rawMessage) => {
      try {
        const { type, payload } = JSON.parse(rawMessage.toString());
        switch (type) {
          case "join": {
            const participant: Participant = {
              phone: payload.phone || `anon-${Date.now()}`,
              name: payload.name || "Anonymous",
              role: payload.role || "student",
              avatar: payload.avatar || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=80&q=80",
              muted: payload.muted !== undefined ? payload.muted : false,
              videoOn: payload.videoOn !== undefined ? payload.videoOn : true,
              handRaised: payload.handRaised !== undefined ? payload.handRaised : false,
              joinedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            };

            // Remove existing socket for the same phone (idempotent design)
            for (const [s, p] of clients.entries()) {
              if (p.phone === participant.phone) {
                clients.delete(s);
                try { s.close(); } catch (e) { }
              }
            }

            clients.set(wsClient, participant);

            // Send initial synchronised state to the client
            wsClient.send(JSON.stringify({
              type: "init",
              payload: {
                isLiveActive,
                liveTitle,
                activePoll,
                stickyNotes,
                chatMessages,
                participants: Array.from(clients.values())
              }
            }));

            // Broadcast presence update
            broadcast({
              type: "presence:update",
              payload: {
                participants: Array.from(clients.values())
              }
            });
            break;
          }

          case "presence:update": {
            const participant = clients.get(wsClient);
            if (participant) {
              participant.muted = payload.muted !== undefined ? payload.muted : participant.muted;
              participant.videoOn = payload.videoOn !== undefined ? payload.videoOn : participant.videoOn;
              participant.handRaised = payload.handRaised !== undefined ? payload.handRaised : participant.handRaised;
              clients.set(wsClient, participant);

              broadcast({
                type: "presence:update",
                payload: {
                  participants: Array.from(clients.values())
                }
              });
            }
            break;
          }

          case "stream:frame": {
            const participant = clients.get(wsClient);
            if (participant) {
              participant.frame = payload.frame; // base64 jpeg string
              clients.set(wsClient, participant);

              broadcast({
                type: "presence:update",
                payload: {
                  participants: Array.from(clients.values())
                }
              });
            }
            break;
          }

          case "chat:send": {
            const participant = clients.get(wsClient);
            if (participant) {
              const newMsg: ChatMessage = {
                id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
                sender: participant.name + (participant.role === "teacher" ? " (Faculty)" : ""),
                text: payload.text,
                avatar: participant.avatar,
                timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                isTeacher: participant.role === "teacher"
              };

              chatMessages.push(newMsg);
              if (chatMessages.length > 100) chatMessages.shift();

              broadcast({
                type: "chat:message",
                payload: { message: newMsg }
              });
            }
            break;
          }

          case "sticky:create": {
            const participant = clients.get(wsClient);
            if (participant) {
              const newSticky: StickyCard = {
                id: `sticky-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
                text: payload.text,
                author: participant.name,
                color: payload.color
              };

              stickyNotes.push(newSticky);
              broadcast({
                type: "sticky:update",
                payload: { stickyNotes }
              });
            }
            break;
          }

          case "sticky:delete": {
            stickyNotes = stickyNotes.filter(s => s.id !== payload.id);
            broadcast({
              type: "sticky:update",
              payload: { stickyNotes }
            });
            break;
          }

          case "reaction:send": {
            broadcast({
              type: "reaction:receive",
              payload: {
                char: payload.char,
                left: Math.floor(Math.random() * 80) + 10
              }
            });
            break;
          }

          case "poll:start": {
            const participant = clients.get(wsClient);
            if (participant && participant.role === "teacher") {
              activePoll = {
                question: payload.question,
                options: payload.options,
                correctIndex: payload.correctIndex,
                votes: payload.options.map(() => 0)
              };

              broadcast({
                type: "poll:update",
                payload: { activePoll }
              });
            }
            break;
          }

          case "poll:vote": {
            if (activePoll && payload.optionIndex >= 0 && payload.optionIndex < activePoll.options.length) {
              activePoll.votes[payload.optionIndex] += 1;
              broadcast({
                type: "poll:update",
                payload: { activePoll }
              });
            }
            break;
          }

          case "poll:stop": {
            const participant = clients.get(wsClient);
            if (participant && participant.role === "teacher") {
              activePoll = null;
              broadcast({
                type: "poll:update",
                payload: { activePoll: null }
              });
            }
            break;
          }

          case "stream:start": {
            const participant = clients.get(wsClient);
            if (participant && participant.role === "teacher") {
              isLiveActive = true;
              liveTitle = payload.liveTitle || liveTitle;
              broadcast({
                type: "stream:update",
                payload: { isLiveActive, liveTitle }
              });
            }
            break;
          }

          case "stream:stop": {
            const participant = clients.get(wsClient);
            if (participant && participant.role === "teacher") {
              isLiveActive = false;
              broadcast({
                type: "stream:update",
                payload: { isLiveActive, liveTitle }
              });
            }
            break;
          }
        }
      } catch (err) {
        console.error("Error handling ws message:", err);
      }
    });

    wsClient.on("close", () => {
      if (clients.has(wsClient)) {
        clients.delete(wsClient);
        broadcast({
          type: "presence:update",
          payload: {
            participants: Array.from(clients.values())
          }
        });
      }
    });
  });

  server.on("upgrade", (request, socket, head) => {
    const { pathname } = new URL(request.url || "", `http://${request.headers.host}`);
    if (pathname === "/ws") {
      wss.handleUpgrade(request, socket, head, (wsConnection) => {
        wss.emit("connection", wsConnection, request);
      });
    } else {
      socket.destroy();
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`EduLearn Academy backend listening on http://localhost:${PORT}`);
  });
}

bootstrap();
