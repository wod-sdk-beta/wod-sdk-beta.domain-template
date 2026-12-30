<script lang="ts">
import type { HostedGreetingRequest } from '../../../domain/greetings/HostedGreetingRequest';

/** Defines props for the hosted greeting page. */
export interface HostedGreetingPageProps {
  /** What the forwarding app asked for, decoded from the route. */
  readonly request: HostedGreetingRequest;
}
</script>

<script setup lang="ts">
import { LinkItem } from '@wod-sdk-beta/fe/presentation/nav';
import { GreetingWidget } from '@wod-sdk-beta/fe-sample/kit';

/** Renders the hosted greeting page an app forwards to, and the way back to that app. */
defineOptions({ name: 'HostedGreetingPage' });

defineProps<HostedGreetingPageProps>();
</script>

<template>
  <main class="mx-auto min-h-screen max-w-xl px-6 py-16 font-sans text-foreground">
    <h1 class="text-3xl font-semibold">Greetings</h1>
    <section class="mt-8" aria-label="Greeting">
      <GreetingWidget :initial-name="request.name" />
    </section>
    <LinkItem v-if="request.returnUrl" :href="request.returnUrl" class="mt-6">Back to the app</LinkItem>
  </main>
</template>
