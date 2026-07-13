import React, { useState } from 'react';
import { BookOpen, Sparkles, Search } from 'lucide-react';

interface QuizSetupProps {
  onStartQuiz: (topic: string) => void;
}

const QuizSetup: React.FC<QuizSetupProps> = ({ onStartQuiz }) => {
  const [topic, setTopic] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (topic.trim()) {
      onStartQuiz(topic);
    }
  };

  const suggestions = [
    "Bài 1: Nhận biết một số dụng cụ, hóa chất",
    "Bài 2: Cơ năng",
    "Bài 3: Công và công suất",
    "Bài 4: Khúc xạ ánh sáng",
    "Bài 5: Tán sắc ánh sáng qua lăng kính",
    "Bài 34: Từ gene đến tính trạng"
  ];

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 animate-fade-in">
      <div className="bg-white p-8 md:p-12 rounded-3xl shadow-xl w-full max-w-3xl border border-teal-100">
        <div className="flex items-center justify-center mb-8">
          <div className="bg-teal-100 p-4 rounded-full">
            <BookOpen className="w-12 h-12 text-teal-600" />
          </div>
        </div>
        
        <h1 className="text-4xl md:text-5xl font-bold text-center text-gray-800 mb-4">
          Ôn tập KHTN 9
        </h1>
        <p className="text-center text-gray-500 mb-10 text-xl">
          Nhập tên bài học trong sách <span className="font-semibold text-teal-600">Chân trời sáng tạo</span> để tạo đề trắc nghiệm AI.
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="relative">
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Ví dụ: Bài 4 Khúc xạ ánh sáng..."
              className="w-full pl-14 pr-4 py-6 rounded-2xl border border-gray-200 focus:border-teal-500 focus:ring-4 focus:ring-teal-100 outline-none transition-all text-2xl font-medium shadow-sm"
              autoFocus
            />
            <Search className="absolute left-5 top-1/2 transform -translate-y-1/2 text-gray-400 w-8 h-8" />
          </div>

          <button
            type="submit"
            disabled={!topic.trim()}
            className="w-full bg-teal-600 hover:bg-teal-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-bold py-5 rounded-2xl transition-all flex items-center justify-center gap-3 text-2xl shadow-xl hover:shadow-teal-500/30 transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <Sparkles className="w-7 h-7" />
            Tạo Đề Trắc Nghiệm
          </button>
        </form>

        <div className="mt-10">
          <p className="text-base text-gray-400 font-bold mb-4 uppercase tracking-wider text-center">Gợi ý chủ đề</p>
          <div className="flex flex-wrap gap-3 justify-center">
            {suggestions.map((s, idx) => (
              <button
                key={idx}
                onClick={() => setTopic(s)}
                className="px-4 py-2 bg-gray-50 hover:bg-teal-50 text-gray-600 hover:text-teal-700 text-base md:text-lg rounded-xl border border-gray-200 hover:border-teal-200 transition-colors"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuizSetup;