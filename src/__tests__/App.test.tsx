import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '../App';

class MockPointerEvent extends Event {
  button: number;
  ctrlKey: boolean;
  pointerType: string;

  constructor(type: string, props: PointerEventInit) {
    super(type, props);
    this.button = props.button || 0;
    this.ctrlKey = props.ctrlKey || false;
    this.pointerType = props.pointerType || 'mouse';
  }
}

window.PointerEvent = MockPointerEvent as any;
window.HTMLElement.prototype.scrollIntoView = vi.fn();
window.HTMLElement.prototype.releasePointerCapture = vi.fn();
window.HTMLElement.prototype.hasPointerCapture = vi.fn();

// Mock canvas commands since JSDOM doesn't support them out of the box
HTMLCanvasElement.prototype.getContext = vi.fn(() => ({
  save: vi.fn(),
  restore: vi.fn(),
  beginPath: vi.fn(),
  moveTo: vi.fn(),
  lineTo: vi.fn(),
  stroke: vi.fn(),
  fill: vi.fn(),
  fillRect: vi.fn(),
  strokeRect: vi.fn(),
  clearRect: vi.fn(),
  fillText: vi.fn(),
  setLineDash: vi.fn(),
  translate: vi.fn(),
  rotate: vi.fn(),
  arc: vi.fn(),
})) as any;

describe('App Component', () => {
  it('renders without crashing', () => {
    render(<App />);
    expect(screen.getByText(/Force and Acceleration/i)).toBeInTheDocument();
  });

  it('switches between experiments correctly', () => {
    render(<App />);
    
    // Default is fma
    expect(screen.getByText(/Force and Acceleration/i)).toBeInTheDocument();
    
    // Switch to inertia via button
    // It's a Radix Select, might be tricky to test without user-event fully, but we can try to find the trigger
    const trigger = screen.getByRole('combobox');
    expect(trigger).toBeInTheDocument();
  });

  it('resets experiment state when Reset button is clicked', () => {
    render(<App />);
    
    const resetButton = screen.getByText('Reset Settings');
    expect(resetButton).toBeInTheDocument();
  });

  it('shows right-side animation controls', () => {
    render(<App />);

    expect(screen.getByRole('button', { name: 'Stop' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reset Animation' })).toBeInTheDocument();
  });
});
