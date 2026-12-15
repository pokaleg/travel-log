<script lang="ts" setup>
import type { MapPoint } from "~/lib/types";

const props = defineProps<{
  mapPoint: MapPoint;
  // Only passed for location cards; trip cards leave it out.
  tripCount?: number;
}>();

const mapStore = useMapStore();
const config = useRuntimeConfig();

const coverUrl = computed(() => props.mapPoint.coverImageKey
  ? `${config.public.s3BucketUrl}/${props.mapPoint.coverImageKey}`
  : null);
const isSelected = computed(() => isPointSelected(props.mapPoint, mapStore.selectedPoint));
const isWishlist = computed(() => props.mapPoint.status === "wishlist");
const tripCountLabel = computed(() => {
  if (props.tripCount === undefined) {
    return null;
  }
  if (props.tripCount === 0) {
    return "No trips yet";
  }
  return `${props.tripCount} ${props.tripCount === 1 ? "trip" : "trips"}`;
});
</script>

<template>
  <NuxtLink
    class="group relative flex flex-col h-44 w-72 shrink-0 overflow-hidden rounded-box border bg-base-100 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
    :to="mapPoint.to"
    :class="isSelected ? 'border-accent ring-2 ring-accent/40 shadow-lg' : 'border-base-300 shadow-sm'"
    @mouseenter="mapStore.selectedPoint = mapPoint"
    @mouseleave="mapStore.selectedPoint = null"
  >
    <template v-if="coverUrl">
      <img
        :src="coverUrl"
        :alt="mapPoint.name"
        class="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105"
      >
      <div class="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/5" />
    </template>
    <div
      class="relative flex flex-1 flex-col gap-1.5 p-4"
      :class="coverUrl ? 'text-white justify-end' : ''"
    >
      <div class="flex items-center gap-2.5">
        <span
          v-if="!coverUrl"
          class="size-9 shrink-0 rounded-field grid place-items-center"
          :class="isWishlist ? 'bg-info/15 text-info' : 'bg-secondary/15 text-secondary'"
        >
          <Icon :name="isWishlist ? 'tabler:map-pin-heart' : 'tabler:map-pin-filled'" size="20" />
        </span>
        <div v-if="!coverUrl" class="flex-1 min-w-0 text-xs muted">
          <slot name="top" />
        </div>
        <span
          v-if="isWishlist"
          class="badge badge-info badge-sm shrink-0 gap-1"
          :class="{ 'absolute top-3 right-3': coverUrl }"
        >
          <Icon name="tabler:heart-filled" size="12" />
          Wishlist
        </span>
      </div>
      <div v-if="coverUrl" class="text-xs text-white/80">
        <slot name="top" />
      </div>
      <h3 class="text-lg font-semibold leading-snug line-clamp-2">
        {{ mapPoint.name }}
      </h3>
      <p
        v-if="mapPoint.description"
        class="text-sm line-clamp-2"
        :class="coverUrl ? 'text-white/80' : 'muted'"
      >
        {{ mapPoint.description }}
      </p>
      <div
        class="mt-auto flex items-center justify-between gap-2"
        :class="{ 'mt-1': coverUrl }"
      >
        <AppRatingDisplay
          :value="mapPoint.rating ?? mapPoint.averageRating"
          :show-value="!mapPoint.rating"
        />
        <span
          v-if="tripCountLabel"
          class="text-xs flex items-center gap-1 shrink-0"
          :class="coverUrl ? 'text-white/80' : 'muted'"
        >
          <Icon name="tabler:route" size="14" />
          {{ tripCountLabel }}
        </span>
      </div>
    </div>
  </NuxtLink>
</template>
