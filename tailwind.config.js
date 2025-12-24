
/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    DEFAULT: '#8B5CF6', // Purple
                    hover: '#7C3AED',
                    light: '#A78BFA',
                },
                secondary: {
                    DEFAULT: '#F59E0B', // Amber/Orange
                    hover: '#D97706',
                },
                accent: {
                    DEFAULT: '#10B981', // Emerald
                    hover: '#059669',
                },
                background: '#F3F4F6', // Gray-100
                surface: '#FFFFFF',
            },
            fontFamily: {
                sans: ['"Fredoka"', '"Nunito"', 'sans-serif'], // Playful fonts
            },
            borderRadius: {
                'xl': '1rem',
                '2xl': '1.5rem',
                '3xl': '2rem',
                '4xl': '2.5rem',
            }
        },
    },
    plugins: [],
}
