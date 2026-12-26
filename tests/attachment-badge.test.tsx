// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Badge } from '@particle-academy/react-fancy';
import { MessageComposer } from '../src/components/MessageComposer';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const roots: Root[] = [];
afterEach(() => {
    act(() => roots.splice(0).forEach((root) => root.unmount()));
    document.body.innerHTML = '';
    document.documentElement.removeAttribute('class');
});

describe('attachment badge theme', () => {
    for (const mode of ['light', 'dark']) {
        it(`uses the shared neutral Badge in ${mode} mode`, () => {
            document.documentElement.className = mode;
            const host = document.createElement('div');
            document.body.append(host);
            const root = createRoot(host);
            roots.push(root);
            act(() => root.render(<MessageComposer agentName="Guide" onSend={() => { throw new Error('Attachment selection must not send.'); }} />));
            const input = host.querySelector<HTMLInputElement>('input[type="file"]')!;
            Object.defineProperty(input, 'files', { configurable: true, value: [new File(['example'], 'notes.txt', { type: 'text/plain' })] });
            act(() => input.dispatchEvent(new Event('change', { bubbles: true })));
            const badge = host.querySelector('[data-react-fancy-badge]')!;
            expect(badge.textContent).toBe('notes.txt · 1 KB');
            expect([...badge.classList].filter((name) => /(?:^|:)(?:bg|text|border)-blue-\d+/.test(name))).toEqual([]);

            const control = document.createElement('div');
            document.body.append(control);
            const controlRoot = createRoot(control);
            roots.push(controlRoot);
            act(() => controlRoot.render(<Badge variant="soft" size="sm">attachment</Badge>));
            const neutral = control.querySelector('[data-react-fancy-badge]')!;
            expect([...badge.classList].sort()).toEqual([...neutral.classList].sort());
            expect(badge.className).toContain('--fancy-surface-muted');
            expect(badge.className).toContain('dark:text-[color:var(--fancy-text-soft-dark');
        });
    }
});
