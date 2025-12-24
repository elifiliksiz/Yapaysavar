import React, { useState, useEffect } from 'react';
import { Play, Clock, Award, RotateCcw } from 'lucide-react';
import type { Question } from '../../services/analysisService';
import { cn } from '../../lib/utils';
import confetti from 'canvas-confetti';

interface QuizSectionProps {
    questions: Question[];
    onComplete?: (score: number, total: number, timeSeconds: number, wrongAnswers: number) => void;
}

// Turkish-aware case-insensitive comparison
const normalizeTurkish = (str: string): string => {
    return str
        .toLowerCase()
        .replace(/i̇/g, 'i') // Turkish İ lowercase form
        .replace(/ı/g, 'i')
        .replace(/İ/g, 'i')
        .replace(/I/g, 'i')
        .replace(/ğ/g, 'g')
        .replace(/Ğ/g, 'g')
        .replace(/ü/g, 'u')
        .replace(/Ü/g, 'u')
        .replace(/ş/g, 's')
        .replace(/Ş/g, 's')
        .replace(/ö/g, 'o')
        .replace(/Ö/g, 'o')
        .replace(/ç/g, 'c')
        .replace(/Ç/g, 'c')
        .trim();
};

const compareAnswers = (userAnswer: string, correctAnswer: string): boolean => {
    return normalizeTurkish(userAnswer) === normalizeTurkish(correctAnswer);
};

export const QuizSection: React.FC<QuizSectionProps> = ({ questions, onComplete }) => {
    const [started, setStarted] = useState(false);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [showResults, setShowResults] = useState(false);
    const [timer, setTimer] = useState(0);
    const [textAnswer, setTextAnswer] = useState(''); // For fill-blank questions

    useEffect(() => {
        let interval: any;
        if (started && !showResults) {
            interval = setInterval(() => {
                setTimer((prev) => prev + 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [started, showResults]);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    const handleStart = () => {
        setStarted(true);
        setTimer(0);
        setCurrentQuestionIndex(0);
        setScore(0);
        setShowResults(false);
        setTextAnswer('');
    };

    const handleAnswer = (answerIndex: number | string) => {
        const currentQ = questions[currentQuestionIndex];
        let isCorrect = false;

        if (currentQ.type === 'fill-blank') {
            const correctOption = currentQ.options[currentQ.correctAnswer] || '';
            isCorrect = compareAnswers(answerIndex as string, correctOption);
        } else {
            isCorrect = (answerIndex as number) === currentQ.correctAnswer;
        }

        const currentScore = score + (isCorrect ? 1 : 0);
        setScore(currentScore);

        // Immediate transition to next question
        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(prev => prev + 1);
            setTextAnswer('');
        } else {
            finishQuiz(currentScore);
        }
    };

    const finishQuiz = (finalScore: number) => {
        setShowResults(true);
        // Confetti only at the end
        if (finalScore > questions.length / 2) {
            confetti({
                particleCount: 150,
                spread: 100,
                origin: { y: 0.6 }
            });
        }

        // Trigger completion callback
        if (onComplete) {
            onComplete(finalScore, questions.length, timer, questions.length - finalScore);
        }
    };

    if (!started) {
        return (
            <div className="card-premium p-8 bg-purple-50 border-b-8 border-purple-400 text-center">
                <div className="bg-white w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <Play className="w-10 h-10 text-purple-600 ml-1" />
                </div>
                <h3 className="text-2xl font-black text-purple-900 mb-2">Kendini Test Etme Zamanı!</h3>
                <p className="text-purple-700 font-medium mb-6">
                    Metni ne kadar iyi anladın? {questions.length} soruluk mini testi çöz, puanını gör!
                </p>
                <div className="bg-white/50 p-4 rounded-xl mb-6 text-sm text-purple-800 font-bold">
                    💡 İPUCU: Test sonuçların Yapay Zeka skorunu etkileyecektir! Dikkatli çöz.
                </div>
                <button
                    onClick={handleStart}
                    className="btn-primary bg-purple-600 hover:bg-purple-700 shadow-purple-200 text-lg px-8 py-3 w-full sm:w-auto"
                >
                    Testi Başlat 🚀
                </button>
            </div>
        );
    }

    if (showResults) {
        return (
            <div className="card-premium p-8 bg-white border-b-8 border-green-400 text-center animate-in zoom-in-50 duration-500">
                <div className="bg-green-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Award className="w-12 h-12 text-green-600" />
                </div>
                <h2 className="text-3xl font-black text-gray-800 mb-2">Test Tamamlandı! 🎉</h2>

                <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto my-8">
                    <div className="bg-green-50 p-4 rounded-2xl border-2 border-green-100">
                        <p className="text-green-600 font-bold text-sm">Doğru</p>
                        <p className="text-3xl font-black text-green-600">{score}</p>
                    </div>
                    <div className="bg-red-50 p-4 rounded-2xl border-2 border-red-100">
                        <p className="text-red-600 font-bold text-sm">Yanlış</p>
                        <p className="text-3xl font-black text-red-600">{questions.length - score}</p>
                    </div>
                    <div className="bg-blue-50 p-4 rounded-2xl border-2 border-blue-100">
                        <p className="text-blue-600 font-bold text-sm">Süre</p>
                        <p className="text-3xl font-black text-blue-600">{formatTime(timer)}</p>
                    </div>
                </div>

                <div className="flex gap-4 justify-center">
                    <button
                        onClick={handleStart}
                        className="btn-secondary flex items-center gap-2"
                    >
                        <RotateCcw className="w-5 h-5" />
                        Tekrar Çöz
                    </button>
                </div>
            </div>
        );
    }

    const currentQ = questions[currentQuestionIndex];
    const isFillBlank = currentQ.type === 'fill-blank';

    return (
        <div className="card-premium p-6 bg-white border-2 border-primary/10">
            {/* Header: Timer & Progress */}
            <div className="flex items-center justify-between mb-8">
                <span className="font-black text-gray-400 text-sm tracking-wider">
                    SORU {currentQuestionIndex + 1} / {questions.length}
                </span>
                <div className="flex items-center gap-2 bg-orange-100 text-orange-700 px-3 py-1 rounded-full font-bold font-mono">
                    <Clock className="w-4 h-4" />
                    {formatTime(timer)}
                </div>
            </div>

            {/* Question Type Badge */}
            <div className="mb-4">
                <span className={cn(
                    "px-3 py-1 rounded-full text-xs font-bold",
                    currentQ.type === 'multiple-choice' && "bg-blue-100 text-blue-700",
                    currentQ.type === 'true-false' && "bg-green-100 text-green-700",
                    currentQ.type === 'fill-blank' && "bg-purple-100 text-purple-700"
                )}>
                    {currentQ.type === 'multiple-choice' && '📝 Çoktan Seçmeli'}
                    {currentQ.type === 'true-false' && '✅ Doğru/Yanlış'}
                    {currentQ.type === 'fill-blank' && '✏️ Boşluk Doldurma'}
                </span>
            </div>

            {/* Question */}
            <h3 className="text-2xl font-bold text-gray-800 mb-8 leading-snug">
                {currentQ.text}
            </h3>

            {/* Fill-blank Input */}
            {isFillBlank ? (
                <div className="space-y-4">
                    <input
                        type="text"
                        value={textAnswer}
                        onChange={(e) => setTextAnswer(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && textAnswer.trim()) {
                                handleAnswer(textAnswer);
                            }
                        }}
                        placeholder="Cevabını yaz..."
                        className="w-full p-4 rounded-xl border-2 border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/10 font-bold text-lg transition-all outline-none"
                    />
                    <div className="mt-8 flex justify-end">
                        <button
                            onClick={() => handleAnswer(textAnswer)}
                            disabled={!textAnswer.trim()}
                            className={cn(
                                "btn-primary px-8 py-3 text-lg transition-all",
                                !textAnswer.trim() ? "opacity-50 pointer-events-none" : "opacity-100"
                            )}
                        >
                            Cevapla & İlerle
                        </button>
                    </div>
                </div>
            ) : (
                /* Multiple Choice / True-False Options */
                <div className="space-y-3">
                    {currentQ.options.map((option, idx) => (
                        <button
                            key={idx}
                            onClick={() => handleAnswer(idx)}
                            className="w-full text-left p-4 rounded-xl border-2 font-bold text-lg transition-all transform bg-white border-gray-200 text-gray-600 hover:border-primary/50 hover:bg-gray-50 active:scale-[0.98]"
                        >
                            <div className="flex items-center justify-between">
                                <span>{option}</span>
                            </div>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};
