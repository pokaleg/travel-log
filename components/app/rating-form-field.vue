<script lang="ts" setup>
const props = defineProps<{
  label: string;
  name: string;
  error?: string;
  disabled?: boolean;
}>();

const { value, handleChange } = useField<number | null | undefined>(() => props.name);
</script>

<template>
  <fieldset class="fieldset">
    <legend class="fieldset-legend">
      {{ props.label }}
    </legend>
    <div class="flex items-center gap-3">
      <div class="rating">
        <input
          v-for="star in 5"
          :key="star"
          type="radio"
          :name="`${props.name}-rating`"
          class="mask mask-star-2 bg-warning"
          :aria-label="`${star} star`"
          :checked="value === star"
          :disabled="disabled"
          @change="handleChange(star)"
        >
      </div>
      <button
        v-if="value"
        type="button"
        class="btn btn-ghost btn-xs"
        :disabled="disabled"
        @click="handleChange(null)"
      >
        Clear
      </button>
      <span v-else class="text-xs text-gray-400">Not rated</span>
    </div>
    <p v-if="props.error" class="fieldset-label text-error">
      {{ props.error }}
    </p>
  </fieldset>
</template>
