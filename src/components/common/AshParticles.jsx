import React from 'react';
import './AshParticles.css';

/**
 * Decorative canvas of drifting ash specks, animated by useAshParticles.
 * Render it as the first child of the panel; the panel needs `position: relative`.
 */
const AshParticles = () => <canvas className="ash-particles" data-ash aria-hidden="true" />;

export default AshParticles;
