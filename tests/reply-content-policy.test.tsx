// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { ChatTranscript } from '../src/components/ChatTranscript';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
Element.prototype.scrollIntoView ??= () => {};

const roots: Root[] = [];
afterEach(() => {
    act(() => roots.splice(0).forEach((root) => root.unmount()));
    document.body.innerHTML = '';
});

function reply(content: string): HTMLElement {
    const host = document.createElement('div');
    document.body.append(host);
    const root = createRoot(host);
    roots.push(root);
    act(() => root.render(<ChatTranscript history={[{ role: 'assistant', content }]} agentName="Guide" />));
    return host;
}

describe('the assistant reply uses the chat content policy', () => {
    it('shows an image as a link and loads nothing', () => {
        const host = reply('Look: ![chart](https://images.example.com/a.png?q=1)');
        expect(host.querySelector('img')).toBeNull();
        expect(host.querySelector('a[href^="https://images.example.com/a.png"]')).not.toBeNull();
    });

    it('drops media and inline styles', () => {
        const host = reply('<p style="position:fixed">Hi</p>\n\n<video src="https://media.example.com/a.mp4"></video>');
        expect(host.querySelector('video, audio, source')).toBeNull();
        expect([...host.querySelectorAll('[style]')].some((el) => el.getAttribute('style')?.includes('fixed'))).toBe(false);
        expect(host.textContent).toContain('Hi');
    });

    it('keeps ordinary markdown', () => {
        const host = reply('**Bold** and `code`\n\n- one\n- two\n\n| a | b |\n|---|---|\n| 1 | 2 |');
        expect(host.querySelector('strong')?.textContent).toBe('Bold');
        expect(host.querySelectorAll('li')).toHaveLength(2);
        expect(host.querySelector('table')).not.toBeNull();
    });
});
