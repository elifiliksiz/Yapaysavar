
import React, { useState } from 'react';
import { UploadCloud, CheckCircle, FileText, Search, TrendingUp, TrendingDown, Clock, BookOpen, Loader2, Brain } from 'lucide-react';
import { analyzeText, type AnalysisResult } from '../../services/analysisService';
import { cn } from '../../lib/utils';
import { parseFile } from '../../services/fileParser';
import { QuizSection } from '../../components/dashboard/QuizSection';

export const Scanner: React.FC = () => {
    const [text, setText] = useState('');
    const [sources, setSources] = useState<string[]>(['']);
    const [timeSpentMinutes, setTimeSpentMinutes] = useState<number>(0);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [result, setResult] = useState<AnalysisResult | null>(null);
    const [scoreUpdateMessage, setScoreUpdateMessage] = useState<string | null>(null);
    const [quizCompleted, setQuizCompleted] = useState(false);
    const [quizStarted, setQuizStarted] = useState(false);

    const handleAnalyze = async () => {
        if (!text.trim()) return;
        setIsAnalyzing(true);
        setResult(null);
        setScoreUpdateMessage(null);
        setQuizCompleted(false);
        setQuizStarted(false);

        try {
            // Filter out empty sources
            const validSources = sources.filter(s => s.trim());
            const data = await analyzeText(text, validSources, timeSpentMinutes);
            setResult(data);
            setQuizStarted(true); // Auto start quiz mode view
        } catch (error) {
            console.error(error);
            alert('Analiz sırasında bir hata oluştu. Lütfen tekrar deneyin.');
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        try {
            const parsedText = await parseFile(file);
            setText(parsedText);
        } catch (err) {
            console.error(err);
            alert("Dosya okunamadı! Lütfen geçerli bir PDF veya Word dosyası yükleyin.");
        }
    };

    const handleAddSource = () => {
        if (sources.length < 5) {
            setSources([...sources, '']);
        }
    };

    const handleSourceChange = (index: number, value: string) => {
        const newSources = [...sources];
        newSources[index] = value;
        setSources(newSources);
    };

    const handleRemoveSource = (index: number) => {
        if (sources.length > 1) {
            setSources(sources.filter((_, i) => i !== index));
        }
    };

    const handleQuizComplete = (score: number, total: number, timeSeconds: number, _wrongAnswers: number) => {
        if (!result) return;

        const accuracy = score / total;
        let aiScoreChange = 0;
        let message = "";

        // Logic: 
        // 1. High accuracy (>80%) -> Low AI probability (Human understands context)
        // 2. Low accuracy (<40%) -> High AI probability (Human doesn't know content)
        // 3. Very fast specific time (< 10s total or < 2s per question) -> High AI probability
        // 4. Modest speed (reading time match) -> Low AI probability

        const avgTimePerQuestion = timeSeconds / total;

        if (avgTimePerQuestion < 3) {
            aiScoreChange = 20;
            message = "⚠️ Testi şüpheli derecede hızlı çözdün! AI Skoru arttı.";
        } else if (accuracy >= 0.8) {
            aiScoreChange = -20;
            message = "🌟 Konuya hakimiyetin harika! AI şüphesi azaldı.";
        } else if (accuracy <= 0.4) {
            aiScoreChange = 15;
            message = "⚠️ Konu hakimiyeti düşük görünüyor. AI şüphesi arttı.";
        } else {
            message = "✅ Test tamamlandı. Skor güncellendi.";
        }

        // Apply change but keep within 0-100
        const newScore = Math.min(100, Math.max(0, result.aiPercentage + aiScoreChange));

        setResult(prev => prev ? { ...prev, aiPercentage: newScore } : null);
        setScoreUpdateMessage(message);
        setQuizCompleted(true);
        setQuizStarted(false); // Show inputs again if needed, or keep hidden? Requirements said hide during quiz.
    };

    // If quiz started, hide inputs
    if (quizStarted && result && !quizCompleted) {
        return (
            <div className="max-w-4xl mx-auto space-y-8 pb-20">
                <div className="text-center space-y-2">
                    <h1 className="text-4xl font-black text-primary">Ödev Testi 📝</h1>
                    <p className="text-lg text-gray-500 font-medium">Sonuçları görmek için testi tamamla!</p>
                </div>
                <QuizSection questions={result.questions} onComplete={handleQuizComplete} />
            </div>
        )
    }

    return (
        <div className="max-w-4xl mx-auto space-y-8 pb-20">
            {/* Header */}
            <div className="text-center space-y-2">
                <h1 className="text-4xl font-black text-primary">Ödev Tarayıcı 🕵️‍♂️</h1>
                <p className="text-lg text-gray-500 font-medium">Metnini yapıştır veya dosyanı yükle, hemen inceleyelim!</p>
            </div>

            {/* Input Area - Only show if not analyzing and quiz not active */}
            {!isAnalyzing && !quizCompleted && (
                <div className="card-premium p-6 bg-white transform transition-all hover:scale-[1.01]">
                    <textarea
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder="Metnini buraya yapıştır..."
                        className="w-full h-64 p-4 rounded-xl bg-gray-50 border-2 border-dashed border-gray-300 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none resize-none font-medium text-lg leading-relaxed"
                    />

                    {/* Sources Input */}
                    <div className="mt-6 space-y-3">
                        <label className="flex items-center gap-2 text-gray-700 font-bold">
                            <BookOpen className="w-5 h-5" />
                            Kullandığın Kaynaklar
                        </label>
                        {sources.map((source, index) => (
                            <div key={index} className="flex gap-2">
                                <input
                                    type="text"
                                    value={source}
                                    onChange={(e) => handleSourceChange(index, e.target.value)}
                                    placeholder={`Kaynak ${index + 1} (örn: Wikipedia, Ders Kitabı...)`}
                                    className="flex-1 px-4 py-2 rounded-lg border-2 border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/10 outline-none font-medium"
                                />
                                {sources.length > 1 && (
                                    <button
                                        onClick={() => handleRemoveSource(index)}
                                        className="px-3 py-2 text-red-500 hover:bg-red-50 rounded-lg font-bold"
                                    >
                                        ✕
                                    </button>
                                )}
                            </div>
                        ))}
                        {sources.length < 5 && (
                            <button
                                onClick={handleAddSource}
                                className="text-primary font-bold hover:underline"
                            >
                                + Kaynak Ekle
                            </button>
                        )}
                    </div>

                    {/* Time Spent Input */}
                    <div className="mt-6">
                        <label className="flex items-center gap-2 text-gray-700 font-bold mb-2">
                            <Clock className="w-5 h-5" />
                            Ödeve Harcanan Süre (dakika)
                        </label>
                        <input
                            type="number"
                            min="0"
                            max="600"
                            value={timeSpentMinutes || ''}
                            onChange={(e) => setTimeSpentMinutes(parseInt(e.target.value) || 0)}
                            placeholder="Örn: 45"
                            className="w-32 px-4 py-2 rounded-lg border-2 border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/10 outline-none font-medium"
                        />
                    </div>

                    <div className="flex items-center justify-between mt-6">
                        <div className="flex items-center gap-2">
                            <label className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-100 text-gray-600 font-bold hover:bg-gray-200 transition-colors cursor-pointer select-none">
                                <UploadCloud className="w-5 h-5" />
                                <span className="hidden sm:inline">Dosya Yükle (PDF/Word)</span>
                                <input type="file" className="hidden" accept=".pdf,.docx" onChange={handleFileUpload} />
                            </label>
                        </div>

                        <div className="text-gray-400 font-bold text-sm">
                            {text.split(/\s+/).filter(Boolean).length} Kelime
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end">
                        <button
                            onClick={handleAnalyze}
                            disabled={isAnalyzing || !text.trim()}
                            className={cn(
                                "btn-primary text-xl px-10 py-3 w-full sm:w-auto flex items-center justify-center gap-3",
                                isAnalyzing && "opacity-70 cursor-wait"
                            )}
                        >
                            <Search className="w-6 h-6" />
                            Analiz Et
                        </button>
                    </div>
                </div>
            )}

            {/* Loading State - Detailed Loader */}
            {isAnalyzing && (
                <div className="card-premium p-8 bg-gradient-to-br from-purple-50 to-blue-50 border-2 border-purple-200">
                    <div className="flex flex-col items-center justify-center space-y-6">
                        <div className="relative">
                            <div className="w-24 h-24 border-4 border-purple-200 rounded-full"></div>
                            <div className="absolute top-0 left-0 w-24 h-24 border-4 border-purple-600 rounded-full border-t-transparent animate-spin"></div>
                            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                                <Brain className="w-10 h-10 text-purple-600 animate-pulse" />
                            </div>
                        </div>
                        <div className="text-center space-y-2">
                            <h3 className="text-2xl font-black text-purple-800">Metin Analiz Ediliyor...</h3>
                            <p className="text-purple-600 font-medium">Yapay zeka metni inceliyor ve sorular hazırlıyor</p>
                            <div className="flex items-center justify-center gap-2 text-sm text-purple-500">
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Bu işlem 10-30 saniye sürebilir
                            </div>
                        </div>
                        <div className="w-full max-w-sm bg-purple-100 rounded-full h-2 overflow-hidden">
                            <div className="bg-purple-600 h-2 rounded-full animate-pulse" style={{ width: '60%' }}></div>
                        </div>
                    </div>
                </div>
            )}

            {/* Results Section */}
            {result && !isAnalyzing && quizCompleted && (
                <div className="animate-in fade-in slide-in-from-bottom-8 duration-700 space-y-6">

                    <div className="flex gap-4 justify-center mb-8">
                        <button
                            onClick={() => {
                                setQuizCompleted(false);
                                setQuizStarted(false);
                                setResult(null);
                                setText('');
                            }}
                            className="bg-gray-100 text-gray-600 px-6 py-2 rounded-full font-bold hover:bg-gray-200 transition-colors"
                        >
                            ← Yeni Analiz Yap
                        </button>
                    </div>

                    {/* Score Update Notification */}
                    {scoreUpdateMessage && (
                        <div className="card-premium p-4 bg-gray-800 text-white flex items-center gap-4 animate-in slide-in-from-top-4 shadow-2xl border-l-8 border-yellow-400">
                            {scoreUpdateMessage.includes("arttı") ? <TrendingUp className="w-6 h-6 text-red-400" /> : <TrendingDown className="w-6 h-6 text-green-400" />}
                            <span className="font-bold text-lg">{scoreUpdateMessage}</span>
                        </div>
                    )}

                    {/* Score Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* AI Score */}
                        <div className={cn(
                            "card-premium p-6 text-center border-b-8 transition-colors duration-1000",
                            result.aiPercentage > 50 ? "border-red-400 bg-red-50" : "border-green-400 bg-green-50"
                        )}>
                            <h3 className="text-xl font-bold text-gray-700 mb-2">Yapay Zeka Skoru</h3>
                            <div className="text-6xl font-black mb-2 transition-all duration-1000" style={{ color: result.aiPercentage > 50 ? '#EF4444' : '#10B981' }}>
                                %{result.aiPercentage}
                            </div>
                            <p className="font-bold text-gray-500">
                                {result.aiPercentage > 50 ? "Hmm, biraz robota benziyor! 🤖" : "Harika! Tamamen senin eserin! ✍️"}
                            </p>
                            {result.explanation && (
                                <p className="mt-3 text-sm text-gray-600 bg-white/60 p-3 rounded-lg">
                                    {result.explanation}
                                </p>
                            )}
                        </div>

                        {/* Learning Points */}
                        <div className="card-premium p-6 bg-blue-50 border-b-8 border-blue-400">
                            <h3 className="text-xl font-bold text-blue-800 mb-4 flex items-center gap-2 justify-center">
                                <CheckCircle className="w-6 h-6" />
                                Değerlendirme
                            </h3>
                            <ul className="text-left space-y-3">
                                {result.learningPoints.map((point, i) => (
                                    <li key={i} className="flex items-start gap-2 font-medium text-blue-900 bg-white/60 p-2 rounded-lg">
                                        <span className="text-blue-500 mt-1">•</span>
                                        {point}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    {/* Sources Section */}
                    {result.fakeSources.length > 0 && (
                        <div className="card-premium p-6 bg-yellow-50 border-b-8 border-yellow-400">
                            <h3 className="text-xl font-bold text-yellow-800 mb-4 flex items-center gap-2">
                                <FileText className="w-6 h-6" />
                                Belirtilen Kaynaklar
                            </h3>
                            <ul className="space-y-2">
                                {result.fakeSources.map((source, i) => (
                                    <li key={i} className="font-bold text-yellow-900 bg-white/60 p-2 rounded-lg">
                                        📚 {source}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            )}

            {/* If no questions, show result immediately */}
            {result && !isAnalyzing && result.questions.length === 0 && (
                <div className="space-y-6">
                    <div className="bg-orange-50 border-l-4 border-orange-400 p-4 rounded-r-xl">
                        <p className="text-orange-800 font-bold">
                            ⚠️ Sorular oluşturulamadı. AI skoru doğrudan gösteriliyor.
                        </p>
                    </div>

                    {/* Show AI Score directly */}
                    <div className={cn(
                        "card-premium p-6 text-center border-b-8 transition-colors duration-1000",
                        result.aiPercentage > 50 ? "border-red-400 bg-red-50" : "border-green-400 bg-green-50"
                    )}>
                        <h3 className="text-xl font-bold text-gray-700 mb-2">Yapay Zeka Skoru</h3>
                        <div className="text-6xl font-black mb-2" style={{ color: result.aiPercentage > 50 ? '#EF4444' : '#10B981' }}>
                            %{result.aiPercentage}
                        </div>
                        <p className="font-bold text-gray-500">
                            {result.aiPercentage > 50 ? "Hmm, biraz robota benziyor! 🤖" : "Harika! Tamamen senin eserin! ✍️"}
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};
