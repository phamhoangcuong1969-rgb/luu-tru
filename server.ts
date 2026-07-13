import express from "express";
import path from "path";
import cors from "cors";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type, Schema } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const questionSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    questionText: { type: Type.STRING, description: "Nội dung câu hỏi trắc nghiệm." },
    options: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Danh sách 4 lựa chọn trả lời.",
    },
    correctAnswerIndex: { type: Type.INTEGER, description: "Chỉ số của đáp án đúng (0-3)." },
    explanation: { type: Type.STRING, description: "Giải thích chi tiết tại sao đáp án đó đúng." },
    difficulty: { type: Type.STRING, enum: ["Dễ", "Trung bình", "Khó"], description: "Mức độ khó của câu hỏi." },
  },
  required: ["questionText", "options", "correctAnswerIndex", "explanation", "difficulty"],
};

const quizSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    questions: {
      type: Type.ARRAY,
      items: questionSchema,
    },
  },
  required: ["questions"],
};

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // API route to generate quiz
  app.post("/api/generate-quiz", async (req, res) => {
    try {
      const { topic } = req.body;
      if (!topic) {
        return res.status(400).json({ error: "Topic is required" });
      }

      const prompt = `
        Bạn là một giáo viên dạy môn Khoa học tự nhiên lớp 9 giàu kinh nghiệm, chuyên soạn đề thi theo bộ sách "Chân trời sáng tạo".
        
        Hãy tạo ra 10 câu hỏi trắc nghiệm cho bài học có chủ đề: "${topic}".
        
        Yêu cầu:
        1. Nội dung phải bám sát chương trình Khoa học tự nhiên lớp 9, bộ sách Chân trời sáng tạo.
        2. Phân bố độ khó: 3 câu Dễ, 4 câu Trung bình, 3 câu Khó.
        3. Sắp xếp câu hỏi từ Dễ đến Khó.
        4. Đáp án nhiễu phải hợp lý, không quá ngây ngô.
        5. Giải thích phải rõ ràng, ngắn gọn và mang tính giáo dục.
        6. Trả về đúng định dạng JSON.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: quizSchema,
          temperature: 0.7, // Creative but accurate
        },
      });

      const text = response.text;
      if (!text) {
        throw new Error("Không nhận được dữ liệu từ Gemini.");
      }

      const data = JSON.parse(text);
      
      // Add IDs to questions
      const questionsWithIds = data.questions.map((q: any, index: number) => ({
        id: `q-${index}-${Date.now()}`,
        questionText: q.questionText,
        options: q.options,
        correctAnswerIndex: q.correctAnswerIndex,
        explanation: q.explanation,
        difficulty: q.difficulty,
      }));

      res.json({ questions: questionsWithIds });
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      res.status(500).json({ error: error.message || "Failed to generate quiz" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
