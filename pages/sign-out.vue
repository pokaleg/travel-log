<script lang="ts" setup>
const authStore = useAuthStore();

onMounted(async () => {
  await authStore.signOut();
});
</script>

<template>
  <div class="flex-1 grid place-items-center p-6">
    <div class="flex flex-col items-center gap-3 muted">
      <span class="loading loading-spinner loading-lg" />
      <p>Signing you out…</p>
    </div>
  </div>
</template>
