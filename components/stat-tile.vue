<script lang="ts" setup>
const props = defineProps<{
  label: string;
  value: string | number;
  detail?: string;
  icon: string;
}>();
</script>

<template>
  <div class="rounded-box border border-base-300 bg-base-100 p-4 flex flex-col gap-1">
    <div class="flex items-center gap-2 text-sm muted">
      <span class="size-7 rounded-field bg-base-200 grid place-items-center">
        <Icon :name="props.icon" size="16" />
      </span>
      {{ props.label }}
    </div>
    <p class="text-3xl font-semibold tracking-tight mt-1">
      {{ props.value }}
    </p>
    <p v-if="props.detail" class="text-xs muted">
      {{ props.detail }}
    </p>
  </div>
</template>
