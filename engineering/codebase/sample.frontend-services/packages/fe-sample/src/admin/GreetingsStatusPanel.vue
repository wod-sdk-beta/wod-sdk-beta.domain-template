<script lang="ts">
import type { GreetingsClient } from '../kit/CreateGreetingsClient';

/** Defines props for the greetings status panel. */
export interface GreetingsStatusPanelProps {
  /** The contract endpoint to probe; the consumer's own origin when omitted. */
  readonly client?: GreetingsClient;
}
</script>

<script setup lang="ts">
import { useAbortableResource } from '@wod-sdk-beta/fe/foundation/async';
import { Button, ButtonVariant } from '@wod-sdk-beta/fe/presentation/actions';
import { Card, InertPill, InertPillVariant } from '@wod-sdk-beta/fe/presentation/display';
import { FailureAlert } from '@wod-sdk-beta/fe/presentation/feedback';
import { computed } from 'vue';
import { createGreetingsClient } from '../kit/CreateGreetingsClient';

/** Renders whether the greetings contract answers, on the consumer's backend or on the running service. */
defineOptions({ name: 'GreetingsStatusPanel' });

const props = withDefaults(defineProps<GreetingsStatusPanelProps>(), { client: undefined });

const client = computed(() => props.client ?? createGreetingsClient());
/* A blank-name greeting is the one call every form answers. */
const {
  value: greeting,
  failure,
  isPending,
  reload,
} = useAbortableResource(client, (target, signal) => target.greet('', signal));

/** The status pill's label and look. */
const state = computed(() => {
  if (isPending.value) return { label: 'checking', variant: InertPillVariant.Neutral };
  if (failure.value) return { label: 'not answering', variant: InertPillVariant.Danger };
  return { label: 'answering', variant: InertPillVariant.Success };
});

/** The time of the last answer, in the reader's locale. */
const answeredAt = computed(() => greeting.value && new Date(greeting.value.greetedAtUtc).toLocaleString());
</script>

<template>
  <Card class="p-6">
    <div class="flex flex-wrap items-center gap-3">
      <p class="font-medium">Greetings contract</p>
      <span role="status" aria-label="Greetings contract status">
        <InertPill :variant="state.variant">{{ state.label }}</InertPill>
      </span>
    </div>
    <FailureAlert v-if="failure" class="mt-3" :failure="failure" />
    <p v-else-if="greeting" class="mt-3 text-sm text-muted-foreground">
      Last answer <time :datetime="greeting.greetedAtUtc">{{ answeredAt }}</time>
    </p>
    <Button class="mt-4" :variant="ButtonVariant.Outline" :is-loading="isPending" @click="reload">Check again</Button>
  </Card>
</template>
