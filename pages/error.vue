<script lang="ts" setup>
const route = useRoute();
const error = route.query.error || "An unknown error occurred.";
</script>

<template>
  <div class="flex-1 grid place-items-center p-6">
    <div class="panel p-8 max-w-md w-full text-center flex flex-col items-center gap-4">
      <span class="size-14 rounded-box bg-error/10 text-error grid place-items-center">
        <Icon name="tabler:alert-circle" size="30" />
      </span>
      <div>
        <h1 class="text-xl font-semibold">
          Something went wrong
        </h1>
        <p class="muted mt-1">
          {{ error }}
        </p>
      </div>
      <NuxtLink to="/" class="btn btn-primary">
        <Icon name="tabler:arrow-left" size="20" />
        Back home
      </NuxtLink>
    </div>
  </div>
</template>
