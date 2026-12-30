import { describe, expect, it } from 'vitest';
import { readHostedGreetingRequest } from '../src/application/greetings/ReadHostedGreetingRequest';

const own = window.location.origin;

describe('hosted greeting request', () => {
  it('reads the name and a return URL on the page origin', () => {
    expect(readHostedGreetingRequest({ name: 'Ann', return_url: `${own}/done` })).toEqual({
      name: 'Ann',
      returnUrl: `${own}/done`,
    });
  });

  it('keeps a return URL on an origin the domain lists', () => {
    const request = readHostedGreetingRequest({ return_url: 'https://app.test/done' }, ['https://app.test']);

    expect(request.returnUrl).toBe('https://app.test/done');
  });

  it('drops a foreign host by default', () => {
    expect(readHostedGreetingRequest({ return_url: 'https://evil.test/done' }).returnUrl).toBeNull();
  });

  it.each(['https://app.test.evil.test/done', 'http://app.test/done', 'https://app.test:8443/done'])(
    'drops %s when only https://app.test is listed',
    (returnUrl) => {
      expect(readHostedGreetingRequest({ return_url: returnUrl }, ['https://app.test']).returnUrl).toBeNull();
    },
  );

  it('takes the first value of a repeated parameter', () => {
    expect(readHostedGreetingRequest({ name: [null, 'Ann', 'Bob'] })).toEqual({ name: 'Ann', returnUrl: null });
  });

  it.each(['javascript:alert(1)', 'not a url', '/relative', 'https://app.test@evil.test/done'])(
    'drops the return URL %s',
    (returnUrl) => {
      const request = readHostedGreetingRequest({ return_url: returnUrl }, [own, 'https://evil.test']);

      expect(request).toEqual({ name: '', returnUrl: null });
    },
  );
});
