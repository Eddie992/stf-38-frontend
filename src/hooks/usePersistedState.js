import { useState, useEffect, useRef } from 'react';

/**
 * A custom hook that persists state to sessionStorage
 * Works exactly like useState but automatically saves/restores from storage
 * 
 * @param {string} key - Unique key for storage (should be unique per component/state)
 * @param {any} initialValue - Initial value if nothing in storage
 * @returns {[any, Function]} - [state, setState] tuple like useState
 */
export const usePersistedState = (key, initialValue) => {
    // Track if this is the first render
    const isFirstRender = useRef(true);

    // Initialize state from sessionStorage or use initialValue
    const [state, setState] = useState(() => {
        try {
            const item = sessionStorage.getItem(key);
            return item ? JSON.parse(item) : initialValue;
        } catch (error) {
            console.warn(`Error loading persisted state for key "${key}":`, error);
            return initialValue;
        }
    });

    // Save to sessionStorage whenever state changes (but not on first render)
    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        try {
            sessionStorage.setItem(key, JSON.stringify(state));
        } catch (error) {
            console.warn(`Error saving persisted state for key "${key}":`, error);
        }
    }, [key, state]);

    return [state, setState];
};

export default usePersistedState;
