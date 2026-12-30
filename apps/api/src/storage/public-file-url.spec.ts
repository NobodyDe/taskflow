import { publicFileUrl } from './public-file-url';

describe('publicFileUrl', () => {
  const original = { ...process.env };
  afterEach(() => {
    process.env = { ...original };
  });

  it('usa o domínio da CDN', () => {
    process.env.CDN_PUBLIC_URL = 'https://cdn.exemplo.com';
    process.env.DEV_CDN_PUBLIC_URL = 'https://dev.exemplo.com';
    expect(publicFileUrl('avatars/a.webp')).toBe(
      'https://cdn.exemplo.com/avatars/a.webp',
    );
  });

  it('sem CDN, usa o domínio de desenvolvimento', () => {
    process.env.CDN_PUBLIC_URL = '';
    process.env.DEV_CDN_PUBLIC_URL = 'https://dev.exemplo.com';
    expect(publicFileUrl('avatars/a.webp')).toBe(
      'https://dev.exemplo.com/avatars/a.webp',
    );
  });

  it('não duplica a barra do domínio', () => {
    process.env.CDN_PUBLIC_URL = 'https://cdn.exemplo.com/';
    expect(publicFileUrl('avatars/a.webp')).toBe(
      'https://cdn.exemplo.com/avatars/a.webp',
    );
  });

  it('falha quando nenhum domínio foi configurado', () => {
    process.env.CDN_PUBLIC_URL = '';
    process.env.DEV_CDN_PUBLIC_URL = '';
    expect(() => publicFileUrl('avatars/a.webp')).toThrow('CDN_PUBLIC_URL');
  });
});
