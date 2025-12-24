
import * as pdfjsLib from 'pdfjs-dist';
import mammoth from 'mammoth';

// Configure worker locally (using CDN for simplicity in this demo, or direct import if configured)
// In a real Vite app, you usually import the worker file or use a CDN.
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

export const parseFile = async (file: File): Promise<string> => {
    return new Promise(async (resolve, reject) => {
        try {
            if (file.type === 'application/pdf') {
                const arrayBuffer = await file.arrayBuffer();
                const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
                let fullText = '';

                for (let i = 1; i <= pdf.numPages; i++) {
                    const page = await pdf.getPage(i);
                    const textContent = await page.getTextContent();
                    const pageText = textContent.items.map((item: any) => item.str).join(' ');
                    fullText += pageText + ' ';
                }
                resolve(fullText);
            } else if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
                const arrayBuffer = await file.arrayBuffer();
                const result = await mammoth.extractRawText({ arrayBuffer });
                resolve(result.value);
            } else {
                reject(new Error("Desteklenmeyen dosya formatı. Lütfen PDF veya Word (.docx) yükleyin."));
            }
        } catch (error) {
            console.error("File parsing error:", error);
            reject(new Error("Dosya okunurken bir hata oluştu."));
        }
    });
};
