// A service to handle Text-to-Speech using the browser's built-in capabilities.

let russianVoice: SpeechSynthesisVoice | null = null;
let voicePromise: Promise<SpeechSynthesisVoice | null> | null = null;

/**
 * Loads and caches the Russian voice from the browser's available voices.
 * Handles the asynchronous nature of `speechSynthesis.getVoices()`.
 */
const loadRussianVoice = (): Promise<SpeechSynthesisVoice | null> => {
    if (voicePromise) return voicePromise;

    voicePromise = new Promise((resolve) => {
        const getAndSetVoice = () => {
            const voices = window.speechSynthesis.getVoices();
            if (voices.length > 0) {
                // Find the best available Russian voice
                const foundVoice = voices.find(voice => voice.lang === 'ru-RU') || voices.find(voice => voice.lang.startsWith('ru'));
                if (foundVoice) {
                    russianVoice = foundVoice;
                    resolve(russianVoice);
                } else {
                    console.warn("Russian TTS voice not found.");
                    resolve(null);
                }
                return true; // Voices have been processed
            }
            return false; // Voices not ready yet
        };

        // If voices are already loaded, just use them
        if (getAndSetVoice()) {
            return;
        }

        // Otherwise, wait for the voices to be loaded
        window.speechSynthesis.onvoiceschanged = getAndSetVoice;
    });

    return voicePromise;
};

// Start loading the voice as soon as the module is loaded
loadRussianVoice();

/**
 * Generates and plays speech using the browser's SpeechSynthesis API.
 * @param text The text to be spoken in Russian.
 * @returns A promise that resolves when the speech has finished playing, or rejects on error.
 */
export const getAndPlaySpeech = async (text: string): Promise<void> => {
    return new Promise(async (resolve, reject) => {
        if (!('speechSynthesis' in window)) {
            console.error("Browser TTS not supported.");
            return reject(new Error("Browser TTS not supported."));
        }

        // Ensure the voice loading process has been attempted
        await loadRussianVoice();

        // Stop any currently speaking utterance to prevent overlap
        window.speechSynthesis.cancel();

        // Short delay to prevent race conditions in some browsers where `onerror` is fired
        // if `speak` is called too soon after `cancel`.
        await new Promise(res => setTimeout(res, 50));

        if (!text || text.trim() === '') {
            return resolve(); // Don't try to speak empty text.
        }

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'ru-RU';

        // Use the specific Russian voice if found
        if (russianVoice) {
            utterance.voice = russianVoice;
        }

        utterance.onend = () => {
            resolve();
        };

        utterance.onerror = (event) => {
            console.error("SpeechSynthesisUtterance.onerror", event);
            reject(event);
        };

        window.speechSynthesis.speak(utterance);
    });
};