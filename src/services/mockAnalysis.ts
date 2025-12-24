
export interface Question {
    id: number;
    text: string;
    options: string[];
    correctAnswer: number; // index of the correct option
    type: 'multiple-choice' | 'true-false';
}

export interface AnalysisResult {
    aiPercentage: number;
    humanPercentage: number;
    fakeSources: string[];
    readingTime: string;
    learningPoints: string[];
    questions: Question[];
}

const QUESTION_POOL: Question[] = [
    { id: 1, text: "Metnin ana fikri aşağıdakilerden hangisidir?", options: ["Teknolojinin gelişimi", "Doğanın korunması", "Uzay yolculuğu", "Tarihsel olaylar"], correctAnswer: 0, type: 'multiple-choice' },
    { id: 2, text: "Yazar bu metinde en çok neye vurgu yapmıştır?", options: ["Ekonomik sorunlara", "Eğitimin önemine", "Sağlıklı beslenmeye", "Spor yapmaya"], correctAnswer: 1, type: 'multiple-choice' },
    { id: 3, text: "Bu metin bilgilendirici bir metindir.", options: ["Doğru", "Yanlış"], correctAnswer: 0, type: 'true-false' },
    { id: 4, text: "Metinde geçen olay nerede geçmektedir?", options: ["İstanbul", "Ankara", "İzmir", "Bilinmiyor"], correctAnswer: 3, type: 'multiple-choice' },
    { id: 5, text: "Yazarın üslubu nasıldı?", options: ["Ciddi", "Espriili", "Eleştirel", "Hüzünlü"], correctAnswer: 0, type: 'multiple-choice' },
    { id: 6, text: "Sonuç bölümünde ne önerilmektedir?", options: ["Daha çok çalışmak", "Kitap okumak", "Spor yapmak", "Müzik dinlemek"], correctAnswer: 1, type: 'multiple-choice' },
    { id: 7, text: "Metin kurgusal bir metindir.", options: ["Doğru", "Yanlış"], correctAnswer: 1, type: 'true-false' }
];

export const analyzeText = async (text: string): Promise<AnalysisResult> => {
    return new Promise((resolve) => {
        setTimeout(() => {
            const aiScore = Math.floor(Math.random() * 40) + 10;
            const isHigh = Math.random() > 0.7;
            const finalAiScore = isHigh ? Math.floor(Math.random() * 30) + 60 : aiScore;

            // Pick 5 random questions
            const shuffled = [...QUESTION_POOL].sort(() => 0.5 - Math.random());
            const mockQuestions = shuffled.slice(0, 5);

            resolve({
                aiPercentage: finalAiScore,
                humanPercentage: 100 - finalAiScore,
                fakeSources: [
                    "Wikipedia - Artificial Intelligence",
                    "Bilim Çocuk Dergisi",
                    "Khan Academy Türkçe"
                ],
                readingTime: `${Math.ceil(text.split(' ').length / 200)} dakika`,
                learningPoints: [
                    "Konu bütünlüğü harika korunmuş.",
                    "Kelime dağarcığı yaş grubuna uygun.",
                    "Giriş cümlesi çok etkileyici!"
                ],
                questions: mockQuestions
            });
        }, 2000);
    });
};
