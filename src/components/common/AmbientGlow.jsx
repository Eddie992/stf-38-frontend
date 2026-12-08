import React from 'react';
import { BLOBS } from '../../utils/glowMotion';
import './AmbientGlow.css';

/**
 * Decorative light blobs for a panel animated by useAmbientGlow.
 * Render it as the first child of the panel; the panel needs `position: relative`.
 */
const AmbientGlow = () => (
    <div className="ambient-glow" aria-hidden="true">
        {BLOBS.map((b, i) => (
            <span
                key={i}
                data-glow-blob
                className="ambient-glow-blob"
                style={{
                    width: b.size,
                    height: b.size,
                    background: `radial-gradient(circle, ${b.color} 0%, transparent 70%)`,
                }}
            />
        ))}
    </div>
);

export default AmbientGlow;
