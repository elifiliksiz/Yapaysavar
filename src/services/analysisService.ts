// Analysis Service - N8N Webhook Integration

export interface Question {
    id: number;
    text: string;
    options: string[];
    correctAnswer: number;
    type: 'multiple-choice' | 'true-false' | 'fill-blank';
}

export interface AnalysisResult {
    aiPercentage: number;
    humanPercentage: number;
    verdict: string;
    explanation: string;
    fakeSources: string[];
    readingTime: string;
    learningPoints: string[];
    questions: Question[];
}

interface N8NResponse {
    ai_detection: {
        percentage: number;
        verdict: string;
        explanation: string;
    };
    questions: Array<{
        id: number;
        type: string;
        question: string;
        options?: string[];
        correct_answer: string;
    }>;
    metadata: {
        sources_count: number;
        sources: string[];
        time_spent_minutes: number;
        debug?: {
            items_count: number;
            raw_questions: string;
        };
    };
}

const N8N_WEBHOOK_URL = '/api/n8n/webhook/analyze-homework';
const API_KEY = import.meta.env.VITE_N8N_API_KEY;

export const analyzeText = async (
    text: string,
    sources: string[] = [],
    timeSpentMinutes: number = 0
): Promise<AnalysisResult> => {
    try {
        const response = await fetch(N8N_WEBHOOK_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': API_KEY
            },
            body: JSON.stringify({
                text,
                sources,
                time_spent_minutes: timeSpentMinutes
            })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data: N8NResponse = await response.json();

        // Transform N8N response to frontend format
        const questions: Question[] = (data.questions || []).map((q, index) => {
            const type = q.type === 'true_false' ? 'true-false'
                : q.type === 'fill_blank' ? 'fill-blank'
                    : 'multiple-choice';

            const options = q.options || (type === 'true-false' ? ['Doğru', 'Yanlış'] : []);
            const correctAnswer = options.findIndex(opt => opt === q.correct_answer);

            return {
                id: q.id || index + 1,
                text: q.question,
                options,
                correctAnswer: correctAnswer >= 0 ? correctAnswer : 0,
                type
            };
        });

        const aiPercentage = data.ai_detection?.percentage || 0;

        return {
            aiPercentage,
            humanPercentage: 100 - aiPercentage,
            verdict: data.ai_detection?.verdict || 'Bilinmiyor',
            explanation: data.ai_detection?.explanation || '',
            fakeSources: data.metadata?.sources || [],
            readingTime: `${Math.ceil(text.split(' ').length / 200)} dakika`,
            learningPoints: generateLearningPoints(aiPercentage, data.ai_detection?.explanation),
            questions
        };
    } catch (error) {
        console.error('Analysis API error:', error);
        throw error;
    }
};

function generateLearningPoints(aiPercentage: number, explanation: string = ''): string[] {
    const points: string[] = [];

    if (aiPercentage < 30) {
        points.push('✨ Metin büyük ölçüde özgün görünüyor.');
        points.push('📝 Kendi cümle yapınız hakim.');
    } else if (aiPercentage < 60) {
        points.push('⚠️ Bazı bölümler AI destekli olabilir.');
        points.push('💡 Kendi yorumlarınızı eklemeyi deneyin.');
    } else {
        points.push('🤖 Metin yüksek oranda AI üretimi olabilir.');
        points.push('📚 Konuyu kendi kelimelerinizle ifade etmeyi deneyin.');
    }

    if (explanation) {
        points.push(`📋 ${explanation.substring(0, 100)}${explanation.length > 100 ? '...' : ''}`);
    }

    return points;
}
