<script lang="ts">
import type { GreetingsClient } from './CreateGreetingsClient';

/** Defines props for the greeting widget. */
export interface GreetingWidgetProps {
  /** The contract endpoint to call; the consumer's own origin when omitted. */
  readonly client?: GreetingsClient;

  /** The name the field starts with. */
  readonly initialName?: string;
}
</script>

<script setup lang="ts">
import { useAbortableRequest } from '@wod-sdk-beta/fe/foundation/async';
import { ButtonType } from '@wod-sdk-beta/fe/foundation/dom';
import { HttpStatus } from '@wod-sdk-beta/fe/foundation/http';
import { Button } from '@wod-sdk-beta/fe/presentation/actions';
import { Card } from '@wod-sdk-beta/fe/presentation/display';
import { FailureAlert } from '@wod-sdk-beta/fe/presentation/feedback';
import { Field, TextInput } from '@wod-sdk-beta/fe/presentation/forms';
import { computed, shallowRef } from 'vue';
import { GreetingConstants, type GreetingModel } from '../contracts';
import { createGreetingsClient } from './CreateGreetingsClient';

/** Renders a form that greets a name through the Sample contract, on the consumer's backend or the service. */
defineOptions({ name: 'GreetingWidget' });

const props = withDefaults(defineProps<GreetingWidgetProps>(), { client: undefined, initialName: '' });

const emit = defineEmits<{
  /** Fires with each greeting served. */
  greeted: [greeting: GreetingModel];
}>();

const client = computed(() => props.client ?? createGreetingsClient());
const name = shallowRef(props.initialName);
/** The last name the contract refused; `key` numbers the refusals, so the same words are read out again. */
const refusal = shallowRef<{ readonly name: string; readonly key: number } | null>(null);

const {
  value: greeting,
  failure,
  isPending,
  run,
} = useAbortableRequest(async (signal, submitted: string) => {
  const result = await client.value.greet(submitted, signal);
  if (!signal.aborted && !result.ok && result.failure.status === HttpStatus.BadRequest) {
    refusal.value = { name: submitted, key: (refusal.value?.key ?? 0) + 1 };
  }
  return result;
});

/** The name field's error, while the field still holds the refused name. */
const nameError = computed(() =>
  failure.value?.status === HttpStatus.BadRequest && refusal.value?.name === name.value
    ? 'That name is not accepted.'
    : undefined,
);

/** A failure the name field does not explain. */
const alertFailure = computed(() => (failure.value?.status === HttpStatus.BadRequest ? null : failure.value));

/** Greets the typed name and reports the greeting served. */
async function greet() {
  const served = await run(name.value);
  if (served) emit('greeted', served);
}
</script>

<template>
  <Card class="p-6">
    <form class="flex flex-wrap items-start gap-3" @submit.prevent="greet">
      <Field label="Name" class="min-w-48 flex-1">
        <TextInput v-model="name" name="name" autocomplete="off" :maxlength="GreetingConstants.maxNameLength" />
        <template v-if="nameError" #error>
          <span :key="refusal?.key" role="alert">{{ nameError }}</span>
        </template>
      </Field>
      <!-- The top margin is the label's height, so the button stays level with the input when an error shows. -->
      <Button class="mt-6.5" :type="ButtonType.Submit" :is-loading="isPending">Greet</Button>
    </form>
    <FailureAlert v-if="alertFailure" class="mt-4" :failure="alertFailure" />
    <p v-else-if="greeting && !failure" class="mt-4 text-xl" role="status">{{ greeting.message }}</p>
  </Card>
</template>
