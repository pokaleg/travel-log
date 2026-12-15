<script lang="ts" setup>
import type { LocationFilter } from "~/lib/constants";

import { LOCATION_SORTS } from "~/lib/constants";

const locationsStore = useLocationStore();
const { locations, visibleLocations, statusFilter, sortBy, locationsStatus: status } = storeToRefs(locationsStore);

const filterTabs: { value: LocationFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "visited", label: "Visited" },
  { value: "wishlist", label: "Wishlist" },
];

function countFor(filter: LocationFilter) {
  if (filter === "all") {
    return locations.value?.length ?? 0;
  }
  return locations.value?.filter(location => location.status === filter).length ?? 0;
}

onMounted(() => {
  locationsStore.refreshLocations();
});
</script>

<template>
  <div class="page-content-top">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="page-title">
          Locations
        </h2>
        <p class="page-subtitle">
          {{ locations?.length ? `${locations.length} ${locations.length === 1 ? "place" : "places"} on your map` : "Your places will appear here" }}
        </p>
      </div>
      <div v-if="locations?.length" class="flex flex-wrap items-center gap-2">
        <div role="tablist" class="tabs tabs-box tabs-sm bg-base-200">
          <button
            v-for="tab in filterTabs"
            :key="tab.value"
            role="tab"
            class="tab gap-1.5"
            :class="{ 'tab-active': statusFilter === tab.value }"
            @click="statusFilter = tab.value"
          >
            {{ tab.label }}
            <span class="text-xs opacity-60">{{ countFor(tab.value) }}</span>
          </button>
        </div>
        <label class="select select-sm w-44">
          <Icon
            name="tabler:sort-descending"
            size="16"
            class="muted"
          />
          <select v-model="sortBy" aria-label="Sort locations">
            <option
              v-for="(label, value) in LOCATION_SORTS"
              :key="value"
              :value="value"
            >
              {{ label }}
            </option>
          </select>
        </label>
        <NuxtLink to="/dashboard/add" class="btn btn-primary btn-sm">
          <Icon name="tabler:plus" size="18" />
          Add location
        </NuxtLink>
      </div>
    </div>
    <div v-if="status === 'pending'" class="location-list">
      <div
        v-for="n in 3"
        :key="n"
        class="skeleton h-44 w-72 shrink-0 rounded-box"
      />
    </div>
    <div v-else-if="visibleLocations.length > 0" class="location-list">
      <LocationCard
        v-for="location in visibleLocations"
        :key="location.id"
        :map-point="createMapPointFromLocation(location)"
        :trip-count="location.tripCount"
      />
    </div>
    <div v-else-if="locations?.length" class="mt-6 text-center py-6">
      <Icon
        name="tabler:map-pin-heart"
        size="36"
        class="muted"
      />
      <p class="muted mt-2">
        No {{ statusFilter === "wishlist" ? "wishlist" : "visited" }} locations yet.
      </p>
    </div>
    <div v-else class="flex flex-col items-center text-center gap-3 py-8">
      <span class="size-14 rounded-box bg-primary/10 text-primary grid place-items-center">
        <Icon name="tabler:world-pin" size="30" />
      </span>
      <div>
        <p class="font-medium">
          Start your travel map
        </p>
        <p class="muted text-sm">
          Add a place you've been, or one you dream of visiting.
        </p>
      </div>
      <NuxtLink to="/dashboard/add" class="btn btn-primary">
        <Icon name="tabler:plus" size="20" />
        Add your first location
      </NuxtLink>
    </div>
  </div>
</template>
