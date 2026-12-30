import { flushPromises, mount } from '@vue/test-utils';
import { RouterHistoryMode } from '@wod-sdk-beta/fe/router';
import { createFakeFetch, problemResponse } from '@wod-sdk-beta/fe/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import AppRoot from '../src/bootstrap/AppRoot.vue';
import { createWebRouter } from '../src/bootstrap/router/Routes';

const wrappers: Array<ReturnType<typeof mount>> = [];

afterEach(() => {
  for (const wrapper of wrappers.splice(0)) wrapper.unmount();
  vi.unstubAllGlobals();
});

const status = { data: { service: 'sample', status: 'ok', version: '0.1.4+abc1234' } };
const greeting = { data: { message: 'Hello, world!', greetedAtUtc: '2026-10-26T00:00:00+00:00' } };

/** Answers the console's two same-origin calls: the service status and the greetings contract. */
function stubService(statusAnswer = Response.json(status)) {
  const { fetch } = createFakeFetch({
    'GET /api/system/status': statusAnswer,
    'GET /api/greetings': Response.json(greeting),
  });
  vi.stubGlobal('fetch', fetch);
}

/** Mounts the app at `path`, routed as in the browser but over memory history. */
async function renderAt(path: string) {
  const router = createWebRouter(RouterHistoryMode.Memory);
  await router.push(path);
  await router.isReady();
  const wrapper = mount(AppRoot, { global: { plugins: [router] } });
  wrappers.push(wrapper);
  await flushPromises();
  return wrapper;
}

describe('console route', () => {
  it('shows the running versions, composes the admin status panel and embeds the greeting widget', async () => {
    stubService();
    const wrapper = await renderAt('/');

    expect(wrapper.get('[aria-label="App version"]').text()).toBe('app test');
    expect(wrapper.get('[aria-label="API version"]').text()).toBe('api 0.1.4+abc1234');
    expect(wrapper.get('[aria-label="API version"]').attributes('role')).toBe('group');
    expect(wrapper.get('[aria-label="Greetings contract status"]').text()).toBe('answering');
    expect(wrapper.find('input[name="name"]').exists()).toBe(true);
  });

  it.each([
    ['fails', () => problemResponse(503, 'Unavailable.')],
    ['does not match the contract', () => Response.json({ data: { service: 'sample' } })],
  ])('shows no API version when the status %s', async (_, statusAnswer) => {
    stubService(statusAnswer());
    const wrapper = await renderAt('/');

    expect(wrapper.find('[aria-label="API version"]').exists()).toBe(false);
    expect(wrapper.get('[aria-label="App version"]').text()).toBe('app test');
  });
});

describe('hosted greeting route', () => {
  const forwarded = (returnUrl: string) => `/greet?name=Ann&return_url=${encodeURIComponent(returnUrl)}`;

  it('starts with the forwarded name and links back to an allowed origin', async () => {
    const wrapper = await renderAt(forwarded(`${window.location.origin}/done`));

    expect((wrapper.get('input[name="name"]').element as HTMLInputElement).value).toBe('Ann');
    expect(wrapper.get('a').attributes('href')).toBe(`${window.location.origin}/done`);
  });

  it('offers no way back to a foreign host', async () => {
    const wrapper = await renderAt(forwarded('https://evil.test/done'));

    expect(wrapper.find('input[name="name"]').exists()).toBe(true);
    expect(wrapper.find('a').exists()).toBe(false);
  });

  it('offers no way back when the forwarding app gave no usable return URL', async () => {
    const wrapper = await renderAt('/greet?return_url=javascript%3Aalert(1)');

    expect(wrapper.find('input[name="name"]').exists()).toBe(true);
    expect(wrapper.find('a').exists()).toBe(false);
  });
});
