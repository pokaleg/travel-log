<script lang="ts" setup>
import type { RouteLocationRaw } from "vue-router";

const props = defineProps<{
  label: string;
  icon: string;
  href?: string;
  to?: RouteLocationRaw;
  showLabel: boolean;
  iconColor?: "text-accent" | "text-primary" | "text-secondary";
}>();

const route = useRoute();
const router = useRouter();

const isActive = computed(() => {
  const target = props.href || props.to;
  if (!target) {
    return false;
  }
  try {
    return router.resolve(target).path === route.path;
  }
  catch {
    return false;
  }
});
</script>

<template>
  <div
    class="tooltip-right"
    :data-tip="showLabel ? undefined : props.label"
    :class="{ tooltip: !showLabel }"
  >
    <NuxtLink
      :to="props.href || props.to"
      class="flex items-center gap-3 rounded-field px-3 py-2 text-sm transition-colors flex-nowrap"
      :class="{
        'bg-primary/10 text-primary font-medium': isActive,
        'hover:bg-base-200': !isActive,
        'justify-center px-0': !showLabel,
      }"
    >
      <Icon
        :name="props.icon"
        size="20"
        class="shrink-0"
        :class="isActive ? undefined : iconColor"
      />
      <Transition name="grow">
        <span v-if="showLabel" class="truncate">{{ props.label }}</span>
      </Transition>
    </NuxtLink>
  </div>
</template>

<style scoped>
.grow-enter-active {
  animation: grow 0.2s;
}
.grow-leave-active {
  animation: grow 0.2s reverse;
}
@keyframes grow {
  0% {
    transform: scale(0);
  }
  100% {
    transform: scale(1);
  }
}
</style>
