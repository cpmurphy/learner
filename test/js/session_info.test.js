// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { fetchSessionInfo, loginUrl, needsOwnerLogin, ownerControls, renderAccountControl } from '../../public/scripts/session_info.js';

describe('ownerControls', () => {
    it('shows the library and logout to a logged-in owner', () => {
        expect(ownerControls({ owner: true, login_enabled: true }))
            .toEqual({ showLibrary: true, saveToLibrary: true, account: 'logout' });
    });

    it('hides the library from visitors, who see the login link when login is enabled', () => {
        expect(ownerControls({ owner: false, login_enabled: true }))
            .toEqual({ showLibrary: false, saveToLibrary: false, account: 'login' });
    });

    it('shows the library without account controls in open (development) mode', () => {
        expect(ownerControls({ owner: true, login_enabled: false }))
            .toEqual({ showLibrary: true, saveToLibrary: true, account: null });
    });

    it('hides the library when there is no owner', () => {
        expect(ownerControls({ owner: false, login_enabled: false }))
            .toEqual({ showLibrary: false, saveToLibrary: false, account: null });
    });
});

describe('needsOwnerLogin', () => {
    it('sends a visitor who is not the owner to log in when login is enabled', () => {
        expect(needsOwnerLogin({ owner: false, login_enabled: true })).toBe(true);
    });

    it('lets the owner through', () => {
        expect(needsOwnerLogin({ owner: true, login_enabled: true })).toBe(false);
        expect(needsOwnerLogin({ owner: true, login_enabled: false })).toBe(false);
    });

    it('does not send anyone to log in when there is no password to log in with', () => {
        expect(needsOwnerLogin({ owner: false, login_enabled: false })).toBe(false);
    });
});

describe('loginUrl', () => {
    it('encodes the page to return to', () => {
        expect(loginUrl('/game?id=abc&x=1')).toBe('/login.html?return_to=%2Fgame%3Fid%3Dabc%26x%3D1');
    });
});

describe('fetchSessionInfo', () => {
    afterEach(() => vi.unstubAllGlobals());

    it('returns the server answer', async () => {
        vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ owner: true, login_enabled: true, analysis: true }) }));
        expect(await fetchSessionInfo()).toEqual({ owner: true, login_enabled: true, analysis: true });
    });

    it('treats errors and odd values as an anonymous visitor', async () => {
        vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
        expect(await fetchSessionInfo()).toEqual({ owner: false, login_enabled: false, analysis: false });

        vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ owner: 'yes' }) }));
        expect(await fetchSessionInfo()).toEqual({ owner: false, login_enabled: false, analysis: false });
    });
});

describe('renderAccountControl', () => {
    it('renders a login link or a logout form', () => {
        const container = document.createElement('div');
        renderAccountControl(container, 'login');
        expect(container.querySelector('a').getAttribute('href')).toBe('/login.html');

        renderAccountControl(container, 'logout');
        const form = container.querySelector('form');
        expect(form.getAttribute('method')).toBe('post');
        expect(form.getAttribute('action')).toBe('/logout');
        expect(container.querySelector('a')).toBeNull();

        renderAccountControl(container, null);
        expect(container.children.length).toBe(0);
    });
});
