import React, { useState } from 'react';
import QuizSetup from './components/QuizSetup';
import QuizGame from './components/QuizGame';
import QuizResult from './components/QuizResult';
import { generateQuizQuestions } from './services/geminiService';
import { AppState, Question, UserAnswer, QuizData } from './types';
import { Loader2, AlertCircle } from 'lucide-react';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.SETUP);
  const [quizData, setQuizData] = useState<QuizData | null>(null);
  const [userAnswers, setUserAnswers] = useState<UserAnswer[]>([]);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const handleStartQuiz = async (topic: string) => {
    setAppState(AppState.LOADING);
    setErrorMsg('');
    try {
      const questions = await generateQuizQuestions(topic);
      setQuizData({ topic, questions });
      setAppState(AppState.PLAYING);
    } catch (error) {
      console.error(error);
      setErrorMsg('Không thể tạo câu hỏi lúc này. Vui lòng thử lại hoặc chọn chủ đề khác.');
      setAppState(AppState.ERROR);
    }
  };

  const handleCompleteQuiz = (answers: UserAnswer[]) => {
    setUserAnswers(answers);
    setAppState(AppState.RESULT);
  };

  const handleRetry = () => {
    setUserAnswers([]);
    setAppState(AppState.PLAYING);
  };

  const handleHome = () => {
    setQuizData(null);
    setUserAnswers([]);
    setAppState(AppState.SETUP);
  };

  const renderContent = () => {
    switch (appState) {
      case AppState.SETUP:
        return <QuizSetup onStartQuiz={handleStartQuiz} />;
      
      case AppState.LOADING:
        return (
          <div className="flex flex-col items-center justify-center min-h-[80vh] px-4">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-teal-200 border-t-teal-600 rounded-full animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-2 h-2 bg-teal-600 rounded-full"></div>
              </div>
            </div>
            <h2 className="mt-8 text-xl font-bold text-gray-700">Đang khởi tạo đề thi...</h2>
            <p className="text-gray-500 mt-2 text-center max-w-md">
              Hệ thống đang phân tích sách "Chân trời sáng tạo" để tạo ra những câu hỏi phù hợp nhất cho bạn.
            </p>
          </div>
        );

      case AppState.PLAYING:
        if (!quizData) return null;
        return (
          <QuizGame 
            questions={quizData.questions} 
            onComplete={handleCompleteQuiz}
            onExit={handleHome}
          />
        );

      case AppState.RESULT:
        if (!quizData) return null;
        return (
          <QuizResult 
            questions={quizData.questions} 
            userAnswers={userAnswers}
            onRetry={handleRetry}
            onHome={handleHome}
            topic={quizData.topic}
          />
        );

      case AppState.ERROR:
        return (
          <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
            <div className="bg-red-50 p-4 rounded-full mb-4">
                <AlertCircle className="w-12 h-12 text-red-500" />
            </div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">Đã xảy ra lỗi</h2>
            <p className="text-gray-600 mb-6">{errorMsg}</p>
            <button 
              onClick={handleHome}
              className="px-6 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors font-medium"
            >
              Quay lại trang chủ
            </button>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-gray-900 selection:bg-teal-100">
        {/* Simple Header */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
            <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
                <div className="flex items-center gap-2" onClick={handleHome} role="button">
                    <div className="w-8 h-8 bg-gradient-to-br from-teal-400 to-blue-500 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-sm">
                        9
                    </div>
                    <span className="font-bold text-xl text-gray-800 hidden sm:block">
                        KHTN <span className="text-teal-600">Chân Trời Sáng Tạo</span>
                    </span>
                    <span className="font-bold text-xl text-gray-800 sm:hidden">
                        KHTN 9
                    </span>
                </div>
            </div>
        </header>

        <main className="w-full">
            {renderContent()}
        </main>
    </div>
  );
};

export default App;