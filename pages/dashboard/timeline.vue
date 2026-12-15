<script lang="ts" setup>
import type { MapPoint } from "~/lib/types";

const MAX_THUMBNAILS = 3;

const route = useRoute();
const config = useRuntimeConfig();
const mapStore = useMapStore();
const sidebarStore = useSidebarStore();

const { data: logs, status, error } = useFetch("/api/timeline", {
  lazy: true,
});

type TimelineFilter = "all" | "favorites";

const filter = ref<TimelineFilter>("all");
const filterTabs: { value: TimelineFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "favorites", label: "Favorites" },
];

const favoriteCount = computed(() => (logs.value ?? []).filter(log => log.isFavorite).length);

function countFor(value: TimelineFilter) {
  return value === "favorites" ? favoriteCount.value : logs.value?.length ?? 0;
}

const entries = computed(() => (logs.value ?? [])
  .filter(log => filter.value === "all" || log.isFavorite)
  .map(log => ({
    log,
    point: createMapPointFromLocationLog(log, log.location.slug) as MapPoint,
  })));

const years = computed(() => {
  const groups = new Map<number, typeof entries.value>();
  for (const entry of entries.value) {
    const year = new Date(entry.log.startedAt).getUTCFullYear();
    groups.set(year, [...(groups.get(year) ?? []), entry]);
  }
  return [...groups.entries()].map(([year, items]) => ({ year, items }));
});

watchEffect(() => {
  if (route.name === "dashboard-timeline" && status.value === "success") {
    sidebarStore.sidebarItems = [];
    mapStore.mapPoints = entries.value.map(entry => entry.point);
  }
});
</script>

<template>
  <div class="page-content-top pt-0">
    <div class="sticky top-0 z-20 bg-base-100 pt-5 pb-3">
      <div class="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 class="page-title">
            Timeline
          </h2>
          <p class="page-subtitle">
            {{ entries.length ? `${entries.length} ${filter === "favorites" ? "favorite " : ""}${entries.length === 1 ? "trip" : "trips"}, newest first` : "Every trip, in order" }}
          </p>
        </div>
        <div
          v-if="logs?.length"
          role="tablist"
          class="tabs tabs-box tabs-sm bg-base-200"
        >
          <button
            v-for="tab in filterTabs"
            :key="tab.value"
            role="tab"
            class="tab gap-1.5"
            :class="{ 'tab-active': filter === tab.value }"
            :aria-selected="filter === tab.value"
            @click="filter = tab.value"
          >
            <Icon
              v-if="tab.value === 'favorites'"
              name="tabler:heart-filled"
              size="14"
              class="text-error"
            />
            {{ tab.label }}
            <span class="text-xs opacity-60">{{ countFor(tab.value) }}</span>
          </button>
        </div>
      </div>
    </div>
    <div v-if="status === 'pending'" class="flex flex-col gap-3">
      <div
        v-for="n in 3"
        :key="n"
        class="skeleton h-28 rounded-box"
      />
    </div>
    <div v-else-if="error" class="alert alert-error">
      {{ error.statusMessage || "Unable to load your timeline." }}
    </div>
    <div v-else-if="logs?.length && !entries.length" class="text-center py-6">
      <Icon
        name="tabler:heart"
        size="36"
        class="muted"
      />
      <p class="muted mt-2">
        No favorite trips yet. Open a trip and tap the heart to add it here.
      </p>
    </div>
    <div v-else-if="!entries.length" class="flex flex-col gap-2">
      <p class="text-sm italic">
        No trips logged yet. Add a log to a location and it will show up here.
      </p>
      <NuxtLink to="/dashboard" class="btn btn-primary w-48">
        Go to Locations
        <Icon name="tabler:map" size="24" />
      </NuxtLink>
    </div>
    <div v-else class="flex flex-col gap-6">
      <section v-for="group in years" :key="group.year">
        <h3 class="text-sm font-semibold uppercase tracking-wider muted mb-2">
          {{ group.year }}
        </h3>
        <ol class="border-l-2 border-base-300 ml-1.5 flex flex-col gap-3">
          <li
            v-for="{ log, point } in group.items"
            :key="log.id"
            class="relative pl-5"
          >
            <span
              class="absolute -left-[7px] top-5 size-3 rounded-full ring-4 ring-base-100"
              :class="isPointSelected(point, mapStore.selectedPoint) ? 'bg-accent' : 'bg-secondary'"
            />
            <NuxtLink
              :to="point.to"
              class="block rounded-box border p-4 transition-all hover:shadow-md"
              :class="isPointSelected(point, mapStore.selectedPoint) ? 'border-accent ring-2 ring-accent/30' : 'border-base-300'"
              @mouseenter="mapStore.selectedPoint = point"
              @mouseleave="mapStore.selectedPoint = null"
            >
              <div class="flex flex-col gap-1">
                <p class="text-xs muted">
                  <span v-if="log.startedAt !== log.endedAt">
                    {{ formatDate(log.startedAt) }} → {{ formatDate(log.endedAt) }}
                  </span>
                  <span v-else>
                    {{ formatDate(log.startedAt) }}
                  </span>
                </p>
                <h4 class="font-semibold flex items-center gap-1.5">
                  {{ log.name }}
                  <Icon
                    v-if="log.isFavorite"
                    name="tabler:heart-filled"
                    size="16"
                    class="text-error shrink-0"
                    aria-label="Favorite"
                  />
                </h4>
                <p class="text-sm muted flex items-center gap-1">
                  <Icon
                    :name="log.location.status === 'wishlist' ? 'tabler:map-pin-heart' : 'tabler:map-pin-filled'"
                    size="16"
                  />
                  {{ log.location.name }}
                </p>
                <AppRatingDisplay :value="log.rating" />
                <div v-if="log.images.length" class="flex gap-1 mt-1">
                  <img
                    v-for="image in log.images.slice(0, MAX_THUMBNAILS)"
                    :key="image.id"
                    :src="`${config.public.s3BucketUrl}/${image.key}`"
                    :alt="log.name"
                    class="size-16 object-cover rounded-field"
                  >
                  <div
                    v-if="log.images.length > MAX_THUMBNAILS"
                    class="size-16 rounded-field bg-base-200 flex items-center justify-center text-sm muted"
                  >
                    +{{ log.images.length - MAX_THUMBNAILS }}
                  </div>
                </div>
              </div>
            </NuxtLink>
          </li>
        </ol>
      </section>
    </div>
  </div>
</template>
