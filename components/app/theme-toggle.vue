<script lang="ts" setup>
const colorMode = useColorMode();

const isDark = computed({
  get() {
    return colorMode.value === "dark";
  },
  set(value) {
    colorMode.preference = value ? "dark" : "light";
  },
});
</script>

<template>
  <label class="btn btn-ghost btn-circle swap swap-rotate" aria-label="Toggle dark mode">
    <input v-model="isDark" type="checkbox">
    <Icon
      class="swap-on"
      name="tabler:sun"
      size="22"
    />
    <Icon
      class="swap-off"
      name="tabler:moon"
      size="22"
    />
  </label>
</template>
