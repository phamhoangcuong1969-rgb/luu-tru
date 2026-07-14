var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_cors = __toESM(require("cors"), 1);
var import_vite = require("vite");
var import_genai = require("@google/genai");
var ai = new import_genai.GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
var questionSchema = {
  type: import_genai.Type.OBJECT,
  properties: {
    questionText: { type: import_genai.Type.STRING, description: "N\u1ED9i dung c\xE2u h\u1ECFi tr\u1EAFc nghi\u1EC7m." },
    options: {
      type: import_genai.Type.ARRAY,
      items: { type: import_genai.Type.STRING },
      description: "Danh s\xE1ch 4 l\u1EF1a ch\u1ECDn tr\u1EA3 l\u1EDDi."
    },
    correctAnswerIndex: { type: import_genai.Type.INTEGER, description: "Ch\u1EC9 s\u1ED1 c\u1EE7a \u0111\xE1p \xE1n \u0111\xFAng (0-3)." },
    explanation: { type: import_genai.Type.STRING, description: "Gi\u1EA3i th\xEDch chi ti\u1EBFt t\u1EA1i sao \u0111\xE1p \xE1n \u0111\xF3 \u0111\xFAng." },
    difficulty: { type: import_genai.Type.STRING, enum: ["D\u1EC5", "Trung b\xECnh", "Kh\xF3"], description: "M\u1EE9c \u0111\u1ED9 kh\xF3 c\u1EE7a c\xE2u h\u1ECFi." }
  },
  required: ["questionText", "options", "correctAnswerIndex", "explanation", "difficulty"]
};
var quizSchema = {
  type: import_genai.Type.OBJECT,
  properties: {
    questions: {
      type: import_genai.Type.ARRAY,
      items: questionSchema
    }
  },
  required: ["questions"]
};
async function startServer() {
  const app = (0, import_express.default)();
  const PORT = 3e3;
  app.use((0, import_cors.default)());
  app.use(import_express.default.json());
  app.post("/api/generate-quiz", async (req, res) => {
    try {
      const { topic } = req.body;
      if (!topic) {
        return res.status(400).json({ error: "Topic is required" });
      }
      const prompt = `
        B\u1EA1n l\xE0 m\u1ED9t gi\xE1o vi\xEAn d\u1EA1y m\xF4n Khoa h\u1ECDc t\u1EF1 nhi\xEAn l\u1EDBp 9 gi\xE0u kinh nghi\u1EC7m, chuy\xEAn so\u1EA1n \u0111\u1EC1 thi theo b\u1ED9 s\xE1ch "Ch\xE2n tr\u1EDDi s\xE1ng t\u1EA1o".
        
        H\xE3y t\u1EA1o ra 10 c\xE2u h\u1ECFi tr\u1EAFc nghi\u1EC7m cho b\xE0i h\u1ECDc c\xF3 ch\u1EE7 \u0111\u1EC1: "${topic}".
        
        Y\xEAu c\u1EA7u:
        1. N\u1ED9i dung ph\u1EA3i b\xE1m s\xE1t ch\u01B0\u01A1ng tr\xECnh Khoa h\u1ECDc t\u1EF1 nhi\xEAn l\u1EDBp 9, b\u1ED9 s\xE1ch Ch\xE2n tr\u1EDDi s\xE1ng t\u1EA1o.
        2. Ph\xE2n b\u1ED1 \u0111\u1ED9 kh\xF3: 3 c\xE2u D\u1EC5, 4 c\xE2u Trung b\xECnh, 3 c\xE2u Kh\xF3.
        3. S\u1EAFp x\u1EBFp c\xE2u h\u1ECFi t\u1EEB D\u1EC5 \u0111\u1EBFn Kh\xF3.
        4. \u0110\xE1p \xE1n nhi\u1EC5u ph\u1EA3i h\u1EE3p l\xFD, kh\xF4ng qu\xE1 ng\xE2y ng\xF4.
        5. Gi\u1EA3i th\xEDch ph\u1EA3i r\xF5 r\xE0ng, ng\u1EAFn g\u1ECDn v\xE0 mang t\xEDnh gi\xE1o d\u1EE5c.
        6. Tr\u1EA3 v\u1EC1 \u0111\xFAng \u0111\u1ECBnh d\u1EA1ng JSON.
      `;
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: quizSchema,
          temperature: 0.7
          // Creative but accurate
        }
      });
      const text = response.text;
      if (!text) {
        throw new Error("Kh\xF4ng nh\u1EADn \u0111\u01B0\u1EE3c d\u1EEF li\u1EC7u t\u1EEB Gemini.");
      }
      const data = JSON.parse(text);
      const questionsWithIds = data.questions.map((q, index) => ({
        id: `q-${index}-${Date.now()}`,
        questionText: q.questionText,
        options: q.options,
        correctAnswerIndex: q.correctAnswerIndex,
        explanation: q.explanation,
        difficulty: q.difficulty
      }));
      res.json({ questions: questionsWithIds });
    } catch (error) {
      console.error("Gemini API Error:", error);
      res.status(500).json({ error: error.message || "Failed to generate quiz" });
    }
  });
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}
startServer();
//# sourceMappingURL=server.cjs.map
