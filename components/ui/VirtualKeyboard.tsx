import React, { useState, useRef } from 'react';
import { Delete, ArrowUp, Volume2, VolumeX } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getAndPlaySpeech } from '../../services/ttsService';

interface KeyProps {
  char: string;
  onKeyPress: (key: string) => void;
  isShifted: boolean;
  isMobile?: boolean;
  highlightKey?: string;
  longPressChar?: string;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

const Key: React.FC<KeyProps> = ({ char, onKeyPress, isShifted, isMobile, highlightKey, longPressChar, className, style, children }) => {
    const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const wasLongPressed = useRef(false);
    const [showPopup, setShowPopup] = useState(false);

    const handleInteractionStart = (e: React.MouseEvent | React.TouchEvent) => {
        e.preventDefault();
        wasLongPressed.current = false;
        
        if (longPressChar) {
            longPressTimer.current = setTimeout(() => {
                onKeyPress(isShifted ? longPressChar.toUpperCase() : longPressChar);
                wasLongPressed.current = true;
                setShowPopup(true);
                if (isMobile && navigator.vibrate) navigator.vibrate(20);
            }, 500);
        }
    };

    const handleInteractionEnd = (e: React.MouseEvent | React.TouchEvent) => {
        e.preventDefault();
        setShowPopup(false);
        if (longPressTimer.current) {
            clearTimeout(longPressTimer.current);
        }
        if (!wasLongPressed.current) {
            if (isMobile && navigator.vibrate) navigator.vibrate(10);
            onKeyPress(isShifted ? char.toUpperCase() : char.toLowerCase());
        }
    };

    const handleInteractionCancel = () => {
        setShowPopup(false);
        if (longPressTimer.current) {
            clearTimeout(longPressTimer.current);
        }
        wasLongPressed.current = false;
    };
    
    const displayedChar = isShifted ? char.toUpperCase() : char.toLowerCase();
    const isHighlighted = highlightKey?.toLowerCase() === char.toLowerCase();

    return (
        <div className="relative" style={style}>
            <AnimatePresence>
                {showPopup && longPressChar && (
                    <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.9 }}
                        transition={{ duration: 0.15 }}
                        className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-16 h-20 bg-base-100 rounded-xl shadow-lg flex items-center justify-center pointer-events-none"
                    >
                        <span className="text-3xl font-bold">{isShifted ? longPressChar.toUpperCase() : longPressChar}</span>
                    </motion.div>
                )}
            </AnimatePresence>
            <button
                onMouseDown={handleInteractionStart}
                onMouseUp={handleInteractionEnd}
                onMouseLeave={handleInteractionCancel}
                onTouchStart={handleInteractionStart}
                onTouchEnd={handleInteractionEnd}
                onTouchCancel={handleInteractionCancel}
                className={`btn no-animation font-mono w-full relative ${className} ${isHighlighted ? 'btn-info' : 'btn-ghost bg-base-300'}`}
            >
                {children || displayedChar}
                {longPressChar && (
                    <span className="absolute top-1 right-1.5 text-xs opacity-50 pointer-events-none">
                        {isShifted ? longPressChar.toUpperCase() : longPressChar}
                    </span>
                )}
            </button>
        </div>
    );
};

const keyboardLayout = {
  top: ['й', 'ц', 'у', 'к', 'е', 'н', 'г', 'ш', 'щ', 'з', 'х'],
  middle: ['ф', 'ы', 'в', 'а', 'п', 'р', 'о', 'л', 'д', 'ж', 'э'],
  bottom: ['я', 'ч', 'с', 'м', 'и', 'т', 'ь', 'б', 'ю'],
};

const longPressMap: { [key: string]: string } = {
  'е': 'ё',
  'ь': 'ъ',
};

const isRussian = (text: string) => /[а-яА-ЯёЁ]/.test(text);

const VirtualKeyboard: React.FC<{
  onKeyPress: (key: string) => void;
  highlightKey?: string;
  isMobile?: boolean;
}> = ({ onKeyPress, highlightKey, isMobile }) => {
  const [isShifted, setIsShifted] = useState(false);
  const [isSoundOn, setIsSoundOn] = useState(true);
  
  const keyClassName = isMobile ? 'h-12 p-0 text-xl' : 'btn-md text-xl';
  const getHighlightClass = (key: string) => highlightKey?.toLowerCase() === key.toLowerCase() ? 'btn-info' : 'btn-ghost bg-base-300';

  const handleKeyPressWithSound = (key: string) => {
    onKeyPress(key);
    if (isSoundOn && key.length === 1 && isRussian(key)) {
        getAndPlaySpeech(key);
    }
  };

  return (
    <div className={isMobile 
        ? "w-full flex-shrink-0 flex flex-col items-center gap-1.5 p-2 bg-base-200 border-t border-base-300"
        : "flex flex-col items-center gap-2 p-4 bg-base-200 rounded-lg shadow-inner"
    }>
      {/* Top Row */}
      <div className="flex w-full gap-1.5 justify-center">
          {keyboardLayout.top.map((keyChar) => (
            <Key
              key={keyChar}
              char={keyChar}
              onKeyPress={handleKeyPressWithSound}
              isShifted={isShifted}
              isMobile={isMobile}
              highlightKey={highlightKey}
              longPressChar={longPressMap[keyChar]}
              className={keyClassName}
              style={{ flex: 1 }}
            />
          ))}
      </div>
      
      {/* Middle Row (aligned) */}
      <div className="flex w-full gap-1.5 justify-center">
          {keyboardLayout.middle.map((keyChar) => (
            <Key
              key={keyChar}
              char={keyChar}
              onKeyPress={handleKeyPressWithSound}
              isShifted={isShifted}
              isMobile={isMobile}
              highlightKey={highlightKey}
              longPressChar={longPressMap[keyChar]}
              className={keyClassName}
              style={{ flex: 1 }}
            />
          ))}
      </div>
      
      {/* Third row with Shift/Backspace */}
      <div className="flex w-full gap-1.5 justify-center">
        <div className="relative" style={{ flex: 1 }}>
          <button
            onClick={() => setIsShifted(prev => !prev)}
            className={`btn no-animation font-mono w-full ${keyClassName} ${isShifted ? 'btn-active' : 'btn-ghost bg-base-300'}`}
          >
              <ArrowUp size={isMobile ? 24 : 18} />
          </button>
        </div>
         {keyboardLayout.bottom.map((keyChar) => (
            <Key
              key={keyChar}
              char={keyChar}
              onKeyPress={handleKeyPressWithSound}
              isShifted={isShifted}
              isMobile={isMobile}
              highlightKey={highlightKey}
              longPressChar={longPressMap[keyChar]}
              className={keyClassName}
              style={{ flex: 1 }}
            />
          ))}
        <div className="relative" style={{ flex: 1 }}>
          <button
            onClick={() => handleKeyPressWithSound('Backspace')}
            className={`btn no-animation font-mono w-full ${keyClassName} ${getHighlightClass('backspace')}`}
          >
              <Delete size={isMobile ? 24 : 18} />
          </button>
        </div>
      </div>

      {/* Bottom action row */}
       <div className="flex w-full gap-1.5 justify-center">
        <div className="relative" style={{ flex: 1 }}>
          <button
              onClick={() => handleKeyPressWithSound(',')}
              className={`btn no-animation font-mono w-full ${keyClassName} ${getHighlightClass(',')}`}
          >
              ,
          </button>
        </div>
        <div className="relative" style={{ flex: 8 }}>
          <button
              onClick={() => handleKeyPressWithSound(' ')}
              className={`btn no-animation font-mono w-full ${keyClassName} ${getHighlightClass(' ')}`}
          >
              space
          </button>
        </div>
        <div className="relative" style={{ flex: 1 }}>
          <button
              onClick={() => setIsSoundOn(prev => !prev)}
              className={`btn no-animation font-mono w-full ${keyClassName} ${isSoundOn ? 'btn-active' : 'btn-ghost bg-base-300'}`}
          >
            {isSoundOn ? <Volume2 size={isMobile ? 24 : 18} /> : <VolumeX size={isMobile ? 24 : 18} />}
          </button>
        </div>
        <div className="relative" style={{ flex: 1 }}>
          <button
              onClick={() => handleKeyPressWithSound('.')}
              className={`btn no-animation font-mono w-full ${keyClassName} ${getHighlightClass('.')}`}
          >
              .
          </button>
        </div>
      </div>
    </div>
  );
};

export default VirtualKeyboard;