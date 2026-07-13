import React from 'react';
import { Question, UserAnswer, Difficulty } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { RefreshCw, Home, Award, CheckCircle2, XCircle } from 'lucide-react';

interface QuizResultProps {
  questions: Question[];
  userAnswers: UserAnswer[];
  onRetry: () => void;
  onHome: () => void;
  topic: string;
}

const QuizResult: React.FC<QuizResultProps> = ({ questions, userAnswers, onRetry, onHome, topic }) => {
  const correctCount = userAnswers.filter(a => a.isCorrect).length;
  const score = Math.round((correctCount / questions.length) * 10);
  
  const data = [
    { name: 'Đúng', value: correctCount, color: '#10b981' },
    { name: 'Sai', value: questions.length - correctCount, color: '#ef4444' },
  ];

  const getEncouragement = (score: number) => {
    if (score === 10) return "Xuất sắc! Bạn là thiên tài!";
    if (score >= 8) return "Rất tốt! Kiến thức vững vàng.";
    if (score >= 5) return "Khá tốt, hãy cố gắng thêm chút nữa.";
    return "Hãy ôn tập lại kiến thức nhé!";
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 pb-20">
      <div className="text-center mb-10 animate-fade-in-up">
        <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-3">{topic}</h2>
        <p className="text-xl text-gray-500">Kết quả bài làm của bạn</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {/* Score Card */}
        <div className="bg-white p-6 rounded-3xl shadow-lg border border-teal-100 flex flex-col items-center justify-center col-span-1 md:col-span-1">
          <div className="relative w-48 h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-5xl font-bold text-gray-800">{score}</span>
              <span className="text-sm text-gray-500 uppercase font-bold mt-1">Điểm</span>
            </div>
          </div>
          <p className="mt-6 font-bold text-xl text-teal-700 text-center px-2">{getEncouragement(score)}</p>
        </div>

        {/* Stats Card */}
        <div className="bg-white p-8 rounded-3xl shadow-lg border border-teal-100 col-span-1 md:col-span-2 flex flex-col justify-center">
             <div className="grid grid-cols-2 gap-6 mb-8">
                <div className="bg-green-50 p-6 rounded-2xl border border-green-100 flex flex-col items-center">
                    <div className="flex items-center gap-2 mb-2">
                        <CheckCircle2 className="w-6 h-6 text-green-600" />
                        <span className="text-green-800 font-bold text-lg">Số câu đúng</span>
                    </div>
                    <span className="text-4xl font-bold text-green-700">{correctCount}/{questions.length}</span>
                </div>
                <div className="bg-red-50 p-6 rounded-2xl border border-red-100 flex flex-col items-center">
                    <div className="flex items-center gap-2 mb-2">
                        <XCircle className="w-6 h-6 text-red-600" />
                        <span className="text-red-800 font-bold text-lg">Số câu sai</span>
                    </div>
                    <span className="text-4xl font-bold text-red-700">{questions.length - correctCount}/{questions.length}</span>
                </div>
             </div>
             <div className="flex gap-4">
                <button 
                    onClick={onRetry}
                    className="flex-1 bg-teal-600 hover:bg-teal-700 text-white py-4 px-6 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all shadow-md hover:-translate-y-0.5"
                >
                    <RefreshCw className="w-6 h-6" />
                    Làm lại
                </button>
                <button 
                    onClick={onHome}
                    className="flex-1 bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 py-4 px-6 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all shadow-sm hover:-translate-y-0.5"
                >
                    <Home className="w-6 h-6" />
                    Trang chủ
                </button>
             </div>
        </div>
      </div>

      <div className="space-y-6">
        <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
            <Award className="w-8 h-8 text-yellow-500" />
            Chi tiết đáp án
        </h3>
        {questions.map((q, idx) => {
            const userAnswer = userAnswers.find(u => u.questionId === q.id);
            const isCorrect = userAnswer?.isCorrect;
            
            return (
                <div key={q.id} className={`bg-white rounded-2xl p-8 border-l-8 shadow-sm ${isCorrect ? 'border-l-green-500' : 'border-l-red-500'}`}>
                    <div className="flex justify-between items-start gap-4 mb-4">
                        <div className="flex gap-3">
                            <span className="bg-gray-100 text-gray-600 font-bold px-3 py-1.5 rounded-lg text-base h-fit">Câu {idx + 1}</span>
                            <span className={`px-3 py-1.5 rounded-lg text-sm font-bold h-fit border ${
                                q.difficulty === Difficulty.EASY ? 'bg-green-100 text-green-700 border-green-200' :
                                q.difficulty === Difficulty.MEDIUM ? 'bg-yellow-100 text-yellow-700 border-yellow-200' :
                                'bg-red-100 text-red-700 border-red-200'
                            }`}>
                                {q.difficulty}
                            </span>
                        </div>
                    </div>
                    <h4 className="text-xl md:text-2xl font-bold text-gray-800 mb-6 leading-relaxed">{q.questionText}</h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                        {q.options.map((opt, optIdx) => {
                            const isSelected = userAnswer?.selectedIndex === optIdx;
                            const isTargetCorrect = q.correctAnswerIndex === optIdx;
                            
                            let style = "p-4 rounded-xl border text-lg ";
                            if (isTargetCorrect) style += "bg-green-50 border-green-500 text-green-800 font-bold";
                            else if (isSelected && !isCorrect) style += "bg-red-50 border-red-500 text-red-800 font-medium";
                            else style += "bg-gray-50 border-gray-100 text-gray-500";
                            
                            return (
                                <div key={optIdx} className={style}>
                                    <span className="font-bold mr-3">{String.fromCharCode(65 + optIdx)}.</span> {opt}
                                    {isTargetCorrect && <CheckCircle2 className="inline w-5 h-5 ml-2 mb-1 text-green-600" />}
                                    {isSelected && !isCorrect && <XCircle className="inline w-5 h-5 ml-2 mb-1 text-red-600" />}
                                </div>
                            );
                        })}
                    </div>
                    
                    <div className="bg-blue-50 p-5 rounded-xl text-lg text-blue-800">
                        <span className="font-bold">Giải thích: </span>{q.explanation}
                    </div>
                </div>
            );
        })}
      </div>
    </div>
  );
};

export default QuizResult;