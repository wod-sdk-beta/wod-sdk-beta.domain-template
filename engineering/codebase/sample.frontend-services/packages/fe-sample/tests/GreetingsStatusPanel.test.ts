import { flushPromises, mount } from '@vue/test-utils';
import { createFakeFetch, problemResponse, type FakeAnswer } from '@wod-sdk-beta/fe/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { GreetingsStatusPanel } from '../src/admin';
import { createGreetingsClient } from '../src/kit';

const serviceUrl = 'https://sample.example.test';
const greeting = { message: 'Hello, world!', greetedAtUtc: '2026-10-26T00:00:00+00:00' };
const answering = Response.json({ data: greeting });
const unavailable = problemResponse(503, 'Unavailable.');
const wrappers: Array<ReturnType<typeof mount>> = [];

afterEach(() => {
  for (const wrapper of wrappers.splice(0)) wrapper.unmount();
});

async function render(...answers: Array<FakeAnswer>) {
  const { fetch, requests } = createFakeFetch(answers);
  const wrapper = mount(GreetingsStatusPanel, {
    props: { client: createGreetingsClient({ baseUrl: serviceUrl, fetch }) },
  });
  wrappers.push(wrapper);
  await flushPromises();
  return { requests, wrapper };
}

const status = (wrapper: ReturnType<typeof mount>) => wrapper.get('[aria-label="Greetings contract status"]').text();

async function checkAgain(wrapper: ReturnType<typeof mount>) {
  await wrapper.get('button').trigger('click');
  await flushPromises();
}

describe('greetings status panel', () => {
  it('probes the contract through the client on mount and reports it answering', async () => {
    const { requests, wrapper } = await render(answering);

    expect(status(wrapper)).toBe('answering');
    expect(wrapper.get('time').attributes('datetime')).toBe(greeting.greetedAtUtc);
    expect(requests[0]?.url.pathname).toBe('/api/greetings');
  });

  it('reports checking until the contract answers', async () => {
    const { wrapper } = await render(() => new Promise<Response>(() => {}));

    expect(status(wrapper)).toBe('checking');
    expect(wrapper.find('[role="alert"]').exists()).toBe(false);
    expect(wrapper.find('time').exists()).toBe(false);
  });

  it('reports a failing contract as not answering, with the failure', async () => {
    const { wrapper } = await render(unavailable);

    expect(status(wrapper)).toBe('not answering');
    expect(wrapper.find('[role="alert"]').exists()).toBe(true);
    expect(wrapper.find('time').exists()).toBe(false);
  });

  it('probes again on request', async () => {
    const { requests, wrapper } = await render(unavailable, answering);

    await checkAgain(wrapper);

    expect(requests).toHaveLength(2);
    expect(status(wrapper)).toBe('answering');
    expect(wrapper.find('[role="alert"]').exists()).toBe(false);
  });

  it('shows the failure of a later probe in place of the last answer', async () => {
    const { wrapper } = await render(answering, unavailable);

    await checkAgain(wrapper);

    expect(status(wrapper)).toBe('not answering');
    expect(wrapper.find('[role="alert"]').exists()).toBe(true);
    expect(wrapper.find('time').exists()).toBe(false);
  });

  it('keeps the alert while a re-check runs, without the older answer', async () => {
    const { wrapper } = await render(answering, unavailable, () => new Promise<Response>(() => {}));

    await checkAgain(wrapper);
    await checkAgain(wrapper);

    expect(status(wrapper)).toBe('checking');
    expect(wrapper.get('[role="alert"]').text()).toBe('Unavailable.');
    expect(wrapper.find('time').exists()).toBe(false);
  });

  it('probes the client it is given now', async () => {
    const { requests, wrapper } = await render(answering);
    const other = createFakeFetch([Response.json({ data: greeting })]);

    await wrapper.setProps({ client: createGreetingsClient({ baseUrl: serviceUrl, fetch: other.fetch }) });
    await flushPromises();

    expect(requests).toHaveLength(1);
    expect(other.requests).toHaveLength(1);
    expect(status(wrapper)).toBe('answering');
  });
});
