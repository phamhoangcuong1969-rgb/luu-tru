import React, { useState, useEffect } from 'react';
import { Question, UserAnswer, Difficulty } from '../types';
import { CheckCircle2, XCircle, ArrowRight, HelpCircle } from 'lucide-react';

interface QuizGameProps {
  questions: Question[];
  onComplete: (answers: UserAnswer[]) => void;
  onExit: () => void;
}

const QuizGame: React.FC<QuizGameProps> = ({ questions, onComplete, onExit }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [userAnswers, setUserAnswers] = useState<UserAnswer[]>([]);
  const [startTime, setStartTime] = useState(Date.now());

  const currentQuestion = questions[currentIndex];

  useEffect(() => {
    // Reset state for new question
    setStartTime(Date.now());
  }, [currentIndex]);

  // Hàm phát âm thanh sử dụng Web Audio API
  const playSound = (type: 'correct' | 'wrong') => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === 'correct') {
        // Âm thanh "Ding" vui tươi (Sine wave, cao dần)
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, ctx.currentTime); // Note C5
        osc.frequency.exponentialRampToValueAtTime(1046.5, ctx.currentTime + 0.1); // Lên C6
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.6);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.6);
      } else {
        // Âm thanh "Buzz" trầm (Sawtooth, thấp dần)
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(100, ctx.currentTime + 0.3);
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.3);
      }
    } catch (e) {
      console.error("Audio play failed", e);
    }
  };

  const handleOptionSelect = (index: number) => {
    if (isAnswered) return;

    setSelectedOption(index);
    setIsAnswered(true);

    const isCorrect = index === currentQuestion.correctAnswerIndex;
    
    // Phát âm thanh
    if (isCorrect) {
        playSound('correct');
    } else {
        playSound('wrong');
    }

    const timeSpent = (Date.now() - startTime) / 1000;

    const newAnswer: UserAnswer = {
      questionId: currentQuestion.id,
      selectedIndex: index,
      isCorrect,
      timeSpentSeconds: timeSpent
    };

    setUserAnswers(prev => [...prev, newAnswer]);
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      onComplete(userAnswers);
    }
  };

  const getDifficultyColor = (diff: Difficulty) => {
    switch(diff) {
      case Difficulty.EASY: return 'bg-green-100 text-green-700 border-green-200';
      case Difficulty.MEDIUM: return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case Difficulty.HARD: return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      {/* Header / Progress */}
      <div className="flex items-center justify-between mb-8 bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
        <button 
            onClick={onExit}
            className="text-gray-500 hover:text-red-500 text-lg font-medium transition-colors px-2"
        >
            Thoát
        </button>
        <div className="flex items-center gap-4 flex-1 justify-center px-4">
            <div className="w-full max-w-md bg-gray-200 rounded-full h-4">
                <div 
                    className="bg-teal-600 h-4 rounded-full transition-all duration-300 ease-out" 
                    style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
                ></div>
            </div>
            <span className="text-lg font-bold text-gray-600 whitespace-nowrap min-w-[3rem]">
                {currentIndex + 1} / {questions.length}
            </span>
        </div>
        <div className={`px-4 py-2 rounded-full text-sm font-bold border ${getDifficultyColor(currentQuestion.difficulty)}`}>
            {currentQuestion.difficulty}
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden mb-8">
        <div className="p-8 md:p-10">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 leading-snug mb-10">
                {currentQuestion.questionText}
            </h2>

            <div className="space-y-4">
                {currentQuestion.options.map((option, idx) => {
                    let buttonClass = "w-full text-left p-5 md:p-6 rounded-2xl border-2 transition-all duration-200 flex items-center justify-between group ";
                    
                    if (isAnswered) {
                        if (idx === currentQuestion.correctAnswerIndex) {
                            buttonClass += "bg-green-50 border-green-500 text-green-800 shadow-md transform scale-[1.01]";
                        } else if (idx === selectedOption) {
                            buttonClass += "bg-red-50 border-red-500 text-red-800";
                        } else {
                            buttonClass += "bg-gray-50 border-gray-200 text-gray-400 opacity-60";
                        }
                    } else {
                        buttonClass += "bg-white border-gray-200 hover:border-teal-400 hover:bg-teal-50 text-gray-800 hover:shadow-md";
                    }

                    return (
                        <button
                            key={idx}
                            onClick={() => handleOptionSelect(idx)}
                            disabled={isAnswered}
                            className={buttonClass}
                        >
                            <span className="flex items-center gap-5">
                                <span className={`w-12 h-12 flex-shrink-0 flex items-center justify-center rounded-full text-xl font-bold border-2 ${
                                    isAnswered && idx === currentQuestion.correctAnswerIndex ? 'bg-green-500 text-white border-green-500' : 
                                    isAnswered && idx === selectedOption ? 'bg-red-500 text-white border-red-500' :
                                    'bg-gray-50 text-gray-500 border-gray-300 group-hover:border-teal-400 group-hover:text-teal-600'
                                }`}>
                                    {String.fromCharCode(65 + idx)}
                                </span>
                                <span className="text-xl md:text-2xl font-medium leading-normal">{option}</span>
                            </span>
                            
                            {isAnswered && idx === currentQuestion.correctAnswerIndex && (
                                <CheckCircle2 className="w-8 h-8 text-green-500 flex-shrink-0 ml-2" />
                            )}
                            {isAnswered && idx === selectedOption && idx !== currentQuestion.correctAnswerIndex && (
                                <XCircle className="w-8 h-8 text-red-500 flex-shrink-0 ml-2" />
                            )}
                        </button>
                    );
                })}
            </div>
        </div>

        {/* Explanation Footer */}
        {isAnswered && (
            <div className="bg-blue-50 p-8 border-t border-blue-100 animate-fade-in">
                <div className="flex gap-4">
                    <HelpCircle className="w-8 h-8 text-blue-600 flex-shrink-0 mt-1" />
                    <div>
                        <h4 className="text-xl font-bold text-blue-800 mb-2">Giải thích</h4>
                        <p className="text-blue-800 leading-relaxed text-lg md:text-xl">
                            {currentQuestion.explanation}
                        </p>
                    </div>
                </div>
                <div className="mt-8 flex justify-end">
                    <button
                        onClick={handleNext}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-2xl font-bold text-xl flex items-center gap-3 shadow-lg shadow-blue-500/20 transition-all hover:scale-105 active:scale-100"
                    >
                        {currentIndex === questions.length - 1 ? "Xem kết quả" : "Câu tiếp theo"}
                        <ArrowRight className="w-6 h-6" />
                    </button>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};

export default QuizGame;