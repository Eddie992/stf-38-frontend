import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Button from './Button';

describe('Button', () => {
    it('passes title and aria-label through to the button', () => {
        render(<Button title="Coming soon" aria-label="Export logs">Export</Button>);
        const btn = screen.getByRole('button', { name: 'Export logs' });
        expect(btn).toHaveAttribute('title', 'Coming soon');
        expect(btn).toHaveAttribute('type', 'button');
    });
});
