import { flushPromises, mount } from '@vue/test-utils';
import { createFakeFetch, problemResponse, type FakeAnswer } from '@wod-sdk-beta/fe/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { GreetingWidget, createGreetingsClient, type GreetingWidgetProps } from '../src/kit';

const serviceUrl = 'https://sample.example.test';
const greeting = { message: 'Hello, Ann!', greetedAtUtc: '2026-10-26T00:00:00+00:00' };
const wrappers: Array<ReturnType<typeof mount>> = [];

afterEach(() => {
  for (const wrapper of wrappers.splice(0)) wrapper.unmount();
});

function render(props: GreetingWidgetProps = {}) {
  const wrapper = mount(GreetingWidget, { props });
  wrappers.push(wrapper);
  return wrapper;
}

function clientAnswering(...answers: Array<FakeAnswer>) {
  const { fetch, requests } = createFakeFetch(answers);
  return { requests, client: createGreetingsClient({ baseUrl: `${serviceUrl}/`, fetch }) };
}

async function submit(wrapper: ReturnType<typeof render>) {
  await wrapper.get('form').trigger('submit');
  await flushPromises();
}

describe('greeting widget', () => {
  it('labels the name field and limits it to the longest name the contract accepts', () => {
    const wrapper = render();

    const input = wrapper.get('input[name="name"]');
    expect(wrapper.get('label').text()).toBe('Name');
    expect(wrapper.get('label').attributes('for')).toBe(input.attributes('id'));
    expect(input.attributes('maxlength')).toBe('80');
  });

  it('greets through the contract endpoint and reports the greeting', async () => {
    const { requests, client } = clientAnswering(Response.json({ data: greeting }));
    const wrapper = render({ client, initialName: 'Ann' });

    await submit(wrapper);

    expect(wrapper.get('[role="status"]').text()).toBe('Hello, Ann!');
    expect(requests[0]?.url.href).toBe(`${serviceUrl}/api/greetings?name=Ann`);
    expect(wrapper.emitted('greeted')).toEqual([[greeting]]);
  });

  it('puts a rejected name into the field, which marks, describes and announces it', async () => {
    const { client } = clientAnswering(problemResponse(400, 'The name must be at most 80 characters.'));
    const wrapper = render({ client, initialName: 'Ann' });

    await submit(wrapper);

    const input = wrapper.get('input[name="name"]');
    const described = wrapper.get(`[id="${input.attributes('aria-describedby')}"]`);
    expect(input.attributes('aria-invalid')).toBe('true');
    expect(described.text()).toBe('That name is not accepted.');
    expect(described.get('[role="alert"]').text()).toBe('That name is not accepted.');
    expect(wrapper.findAll('[role="alert"]')).toHaveLength(1);
    expect(wrapper.emitted('greeted')).toBeUndefined();
  });

  it('drops the refusal once the name changes', async () => {
    const { client } = clientAnswering(problemResponse(400, 'The name must be at most 80 characters.'));
    const wrapper = render({ client, initialName: 'Ann' });

    await submit(wrapper);
    await wrapper.get('input[name="name"]').setValue('Anna');

    expect(wrapper.find('[role="alert"]').exists()).toBe(false);
    expect(wrapper.get('input[name="name"]').attributes('aria-invalid')).toBeUndefined();
  });

  it('keeps the refusal while the same name is retried, and announces the second one again', async () => {
    let answer: (response: Response) => void = () => {};
    const { client } = clientAnswering(problemResponse(400, 'Too long.'), () => {
      return new Promise<Response>((resolve) => (answer = resolve));
    });
    const wrapper = render({ client, initialName: 'Ann' });

    await submit(wrapper);
    const first = wrapper.get('[role="alert"]').element;
    await submit(wrapper);

    expect(wrapper.get('[role="alert"]').element).toBe(first);
    answer(problemResponse(400, 'Too long.'));
    await flushPromises();
    expect(wrapper.get('[role="alert"]').text()).toBe('That name is not accepted.');
    expect(wrapper.get('[role="alert"]').element).not.toBe(first);
  });

  it('shows any other failure in an alert, apart from the field', async () => {
    const { client } = clientAnswering(problemResponse(503, 'Down.'));
    const wrapper = render({ client });

    await submit(wrapper);

    expect(wrapper.get('[role="alert"]').text()).toBe('Down.');
    expect(wrapper.get('input[name="name"]').attributes('aria-invalid')).toBeUndefined();
  });

  it('replaces the last greeting with the failure of the next one', async () => {
    const { client } = clientAnswering(Response.json({ data: greeting }), problemResponse(503, 'Down.'));
    const wrapper = render({ client });

    await submit(wrapper);
    await submit(wrapper);

    expect(wrapper.find('[role="alert"]').exists()).toBe(true);
    expect(wrapper.find('[role="status"]').exists()).toBe(false);
    expect(wrapper.emitted('greeted')).toHaveLength(1);
  });

  it('keeps the alert while a retry is pending, never the previous greeting', async () => {
    const { client } = clientAnswering(
      Response.json({ data: greeting }),
      problemResponse(503, 'Down.'),
      () => new Promise<Response>(() => {}),
    );
    const wrapper = render({ client, initialName: 'Ann' });

    await submit(wrapper);
    await submit(wrapper);
    await wrapper.get('input[name="name"]').setValue('Bob');
    await submit(wrapper);

    expect(wrapper.get('[role="alert"]').text()).toBe('Down.');
    expect(wrapper.find('[role="status"]').exists()).toBe(false);
    expect(wrapper.get('button').attributes('aria-busy')).toBe('true');
  });

  it('greets through the client it is given now', async () => {
    const first = clientAnswering(Response.json({ data: greeting }));
    const second = clientAnswering(Response.json({ data: greeting }));
    const wrapper = render({ client: first.client });

    await wrapper.setProps({ client: second.client });
    await submit(wrapper);

    expect(first.requests).toHaveLength(0);
    expect(second.requests).toHaveLength(1);
  });

  it('keeps the latest greeting when an older one is still on the way', async () => {
    const { requests, client } = clientAnswering(
      () => new Promise<Response>(() => {}),
      Response.json({ data: greeting }),
    );
    const wrapper = render({ client });

    await submit(wrapper);
    await submit(wrapper);

    expect(requests[0]?.signal?.aborted).toBe(true);
    expect(wrapper.get('[role="status"]').text()).toBe('Hello, Ann!');
    expect(wrapper.emitted('greeted')).toEqual([[greeting]]);
  });

  it('rejects a malformed greeting instead of showing it', async () => {
    const { client } = clientAnswering(Response.json({ data: { message: 42 } }));
    const wrapper = render({ client });

    await submit(wrapper);

    expect(wrapper.find('[role="status"]').exists()).toBe(false);
    expect(wrapper.find('[role="alert"]').exists()).toBe(true);
  });
});
