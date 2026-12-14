<script lang="ts" setup>
const props = withDefaults(defineProps<{
  value?: number | null;
  size?: number;
  showValue?: boolean;
}>(), {
  size: 16,
  showValue: false,
});

const rounded = computed(() => Math.round(props.value ?? 0));
</script>

<template>
  <div
    v-if="props.value"
    class="flex items-center gap-0.5"
    :title="`${props.value.toFixed(1)} out of 5`"
  >
    <Icon
      v-for="star in 5"
      :key="star"
      :name="star <= rounded ? 'tabler:star-filled' : 'tabler:star'"
      :size="props.size"
      class="text-warning"
    />
    <span v-if="props.showValue" class="text-xs ml-1">
      {{ props.value.toFixed(1) }}
    </span>
  </div>
</template>
