<script lang="ts" setup>
defineProps<{
  title: string;
  subtitle?: string | null;
}>();
</script>

<template>
  <div class="mb-4">
    <h2 class="page-title">
      {{ title }}
    </h2>
    <p v-if="subtitle" class="page-subtitle mt-1">
      {{ subtitle }}
    </p>
  </div>
</template>
