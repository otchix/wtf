// A service to play UI feedback sounds using the Web Audio API.

let audioContext: AudioContext | null = null;

const getAudioContext = (): AudioContext | null => {
    if (audioContext && audioContext.state !== 'closed') {
        return audioContext;
    }
    try {
        audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        return audioContext;
    } catch (e) {
        console.error("Web Audio API is not supported in this browser.");
        return null;
    }
};

interface SoundNote {
    freq: number;
    start: number;
    duration: number;
}

interface SoundConfig {
    name: string;
    type: OscillatorType;
    notes: SoundNote[];
    gain: number;
}

export const correctSoundConfigs: SoundConfig[] = [
    { name: 'Ting', type: 'sine', notes: [{ freq: 1046.50, start: 0, duration: 0.2 }], gain: 0.2 },
    { name: 'Ascend', type: 'sine', notes: [{ freq: 523.25, start: 0, duration: 0.1 }, { freq: 659.25, start: 0.1, duration: 0.15 }], gain: 0.2 },
    { name: 'Harmony', type: 'triangle', notes: [{ freq: 523.25, start: 0, duration: 0.2 }, { freq: 783.99, start: 0, duration: 0.2 }], gain: 0.15 },
    { name: 'Short', type: 'sine', notes: [{ freq: 880.00, start: 0, duration: 0.1 }], gain: 0.2 },
    { name: 'Upbeat', type: 'triangle', notes: [{ freq: 659.25, start: 0, duration: 0.08 }, { freq: 880.00, start: 0.1, duration: 0.12 }], gain: 0.2 },
    { name: 'Chime', type: 'sine', notes: [{ freq: 987.77, start: 0, duration: 0.1 }, { freq: 1318.51, start: 0.1, duration: 0.2 }], gain: 0.15 },
    { name: 'Pop', type: 'triangle', notes: [{ freq: 440, start: 0, duration: 0.05 }], gain: 0.3 },
    { name: 'Bell', type: 'sine', notes: [{ freq: 1567.98, start: 0, duration: 0.3 }], gain: 0.15 },
    { name: 'Echo', type: 'square', notes: [{ freq: 783.99, start: 0, duration: 0.08 }, { freq: 783.99, start: 0.15, duration: 0.1 }], gain: 0.1 },
    { name: 'Success', type: 'sine', notes: [{ freq: 523.25, start: 0, duration: 0.1 }, { freq: 659.25, start: 0.1, duration: 0.1 }, { freq: 783.99, start: 0.2, duration: 0.15 }], gain: 0.18 },
];

export const incorrectSoundConfigs: SoundConfig[] = [
    { name: 'Buzz', type: 'sawtooth', notes: [{ freq: 110, start: 0, duration: 0.2 }], gain: 0.15 },
    { name: 'Drop', type: 'square', notes: [{ freq: 220, start: 0, duration: 0.1 }, { freq: 164, start: 0.1, duration: 0.15 }], gain: 0.1 },
    { name: 'Wrong', type: 'sawtooth', notes: [{ freq: 200, start: 0, duration: 0.25 }], gain: 0.15 },
    { name: 'Clank', type: 'square', notes: [{ freq: 130.81, start: 0, duration: 0.2 }, { freq: 138.59, start: 0, duration: 0.2 }], gain: 0.1 },
    { name: 'Thud', type: 'sawtooth', notes: [{ freq: 80, start: 0, duration: 0.15 }], gain: 0.2 },
    { name: 'Wobble', type: 'sawtooth', notes: [{ freq: 100, start: 0, duration: 0.3 }, { freq: 95, start: 0, duration: 0.3 }], gain: 0.1 },
    { name: 'Error', type: 'square', notes: [{ freq: 440, start: 0, duration: 0.05 }, { freq: 220, start: 0.07, duration: 0.15 }], gain: 0.1 },
    { name: 'Grumble', type: 'sawtooth', notes: [{ freq: 70, start: 0, duration: 0.3 }], gain: 0.2 },
    { name: 'Block', type: 'square', notes: [{ freq: 150, start: 0, duration: 0.15 }], gain: 0.15 },
    { name: 'Static', type: 'sawtooth', notes: [{ freq: 300, start: 0, duration: 0.05 }, { freq: 250, start: 0.05, duration: 0.05 }, { freq: 350, start: 0.1, duration: 0.05 }], gain: 0.05 },
];


const playSoundFromConfig = (config: SoundConfig) => {
    const ctx = getAudioContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
        ctx.resume();
    }

    config.notes.forEach(note => {
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);

        oscillator.type = config.type;
        oscillator.frequency.setValueAtTime(note.freq, ctx.currentTime + note.start);
        
        gainNode.gain.setValueAtTime(0, ctx.currentTime);
        gainNode.gain.linearRampToValueAtTime(config.gain, ctx.currentTime + note.start + 0.01);
        gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + note.start + note.duration);

        oscillator.start(ctx.currentTime + note.start);
        oscillator.stop(ctx.currentTime + note.start + note.duration);
    });
};

export const playSoundByIndex = (type: 'correct' | 'incorrect', index: number) => {
    const configs = type === 'correct' ? correctSoundConfigs : incorrectSoundConfigs;
    const config = configs[index];
    if (config) {
        playSoundFromConfig(config);
    }
};


const playSound = (type: 'correct' | 'incorrect') => {
    try {
        const key = type === 'correct' ? 'correctSoundIndex' : 'incorrectSoundIndex';
        const storedIndex = localStorage.getItem(key);
        const index = storedIndex ? parseInt(storedIndex, 10) : 0;
        
        const configs = type === 'correct' ? correctSoundConfigs : incorrectSoundConfigs;
        const config = configs[index];
        
        if (config) {
            playSoundFromConfig(config);
        } else { // Fallback to default
            playSoundFromConfig(configs[0]);
        }

    } catch (error) {
        console.error("Could not play sound", error);
    }
};

export const playCorrectSound = () => {
    playSound('correct');
};

export const playIncorrectSound = () => {
    playSound('incorrect');
};