<script lang="ts" setup>
const props = withDefaults(defineProps<{
  size?: "md" | "lg";
}>(), {
  size: "md",
});

const authStore = useAuthStore();
</script>

<template>
  <div v-if="!authStore.loading && authStore.user" class="dropdown dropdown-end">
    <div
      tabindex="0"
      role="button"
      class="btn btn-ghost gap-2 px-2"
    >
      <div class="avatar">
        <div class="w-8 rounded-full ring-2 ring-base-300">
          <img
            v-if="authStore.user.image"
            :src="authStore.user.image"
            :alt="authStore.user.name"
          >
          <span v-else class="size-full grid place-items-center bg-primary text-primary-content text-sm">
            {{ authStore.user.name.charAt(0) }}
          </span>
        </div>
      </div>
      <span class="hidden sm:inline font-medium">{{ authStore.user.name }}</span>
      <Icon
        name="tabler:chevron-down"
        size="16"
        class="muted"
      />
    </div>
    <ul tabindex="0" class="dropdown-content menu panel z-50 w-56 p-2 mt-2 shadow-lg">
      <li class="menu-title">
        {{ authStore.user.email }}
      </li>
      <li>
        <NuxtLink to="/dashboard">
          <Icon name="tabler:map-2" size="20" />
          Dashboard
        </NuxtLink>
      </li>
      <li>
        <NuxtLink to="/sign-out">
          <Icon name="tabler:logout" size="20" />
          Sign out
        </NuxtLink>
      </li>
    </ul>
  </div>
  <button
    v-else
    :disabled="authStore.loading"
    class="btn btn-primary"
    :class="{ 'btn-lg': props.size === 'lg' }"
    @click="authStore.signIn"
  >
    <span v-if="authStore.loading" class="loading loading-spinner loading-sm" />
    <Icon
      v-else
      name="tabler:brand-github"
      :size="props.size === 'lg' ? 24 : 20"
    />
    Sign in with GitHub
  </button>
</template>
