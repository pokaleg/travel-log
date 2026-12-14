<script lang="ts" setup>
import type { RouteLocationRaw } from "vue-router";

const { data: stats, status, error, refresh } = useFetch("/api/stats", {
  lazy: true,
});

onMounted(() => {
  refresh();
});

const numberFormat = new Intl.NumberFormat(undefined, { notation: "compact" });

const highlights = computed(() => {
  if (!stats.value) {
    return [];
  }
  const items: { label: string; icon: string; title: string; detail: string; rating?: number; to: RouteLocationRaw }[] = [];
  const { firstTrip, latestTrip, topRatedLocation, mostVisitedLocation } = stats.value;
  if (firstTrip) {
    items.push({
      label: "First trip",
      icon: "tabler:flag",
      title: firstTrip.name,
      detail: `${firstTrip.locationName} · ${formatDate(firstTrip.startedAt)}`,
      to: { name: "dashboard-location-slug-id", params: { slug: firstTrip.locationSlug, id: firstTrip.id } },
    });
  }
  if (latestTrip && latestTrip.id !== firstTrip?.id) {
    items.push({
      label: "Most recent trip",
      icon: "tabler:calendar-event",
      title: latestTrip.name,
      detail: `${latestTrip.locationName} · ${formatDate(latestTrip.startedAt)}`,
      to: { name: "dashboard-location-slug-id", params: { slug: latestTrip.locationSlug, id: latestTrip.id } },
    });
  }
  if (topRatedLocation) {
    items.push({
      label: "Top rated place",
      icon: "tabler:trophy",
      title: topRatedLocation.name,
      detail: "",
      rating: topRatedLocation.value,
      to: { name: "dashboard-location-slug", params: { slug: topRatedLocation.slug } },
    });
  }
  if (mostVisitedLocation) {
    items.push({
      label: "Most visited place",
      icon: "tabler:heart",
      title: mostVisitedLocation.name,
      detail: `${mostVisitedLocation.value} ${mostVisitedLocation.value === 1 ? "trip" : "trips"}`,
      to: { name: "dashboard-location-slug", params: { slug: mostVisitedLocation.slug } },
    });
  }
  return items;
});
</script>

<template>
  <div class="page-content-top">
    <div class="mb-4">
      <h2 class="page-title">
        Travel stats
      </h2>
      <p class="page-subtitle">
        A look back at everywhere you've been
      </p>
    </div>
    <div v-if="status === 'pending' && !stats" class="grid grid-cols-2 xl:grid-cols-4 gap-3">
      <div
        v-for="n in 4"
        :key="n"
        class="skeleton h-28 rounded-box"
      />
    </div>
    <div v-else-if="error" class="alert alert-error">
      {{ error.statusMessage || "Unable to load your stats." }}
    </div>
    <div v-else-if="stats" class="flex flex-col gap-3">
      <div class="grid grid-cols-2 xl:grid-cols-4 gap-3">
        <StatTile
          label="Places visited"
          icon="tabler:map-pins"
          :value="numberFormat.format(stats.visitedCount)"
          :detail="`${stats.wishlistCount} on your wishlist`"
        />
        <StatTile
          label="Trips logged"
          icon="tabler:route"
          :value="numberFormat.format(stats.tripCount)"
          :detail="`${stats.daysTraveled} ${stats.daysTraveled === 1 ? 'day' : 'days'} traveling`"
        />
        <StatTile
          label="Photos"
          icon="tabler:photo"
          :value="numberFormat.format(stats.photoCount)"
          detail="across all trips"
        />
        <StatTile
          label="Average rating"
          icon="tabler:star"
          :value="stats.averageRating ? stats.averageRating.toFixed(1) : '–'"
          :detail="stats.averageRating ? 'out of 5' : 'rate a trip to see this'"
        />
      </div>

      <div v-if="highlights.length" class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        <NuxtLink
          v-for="item in highlights"
          :key="item.label"
          :to="item.to"
          class="group rounded-box border border-base-300 p-4 flex flex-col gap-1 transition-colors hover:border-primary/50 hover:bg-primary/5"
        >
          <p class="text-xs font-medium uppercase tracking-wider muted flex items-center gap-1.5">
            <Icon :name="item.icon" size="14" />
            {{ item.label }}
          </p>
          <p class="font-semibold truncate">
            {{ item.title }}
          </p>
          <AppRatingDisplay
            v-if="item.rating"
            :value="item.rating"
            show-value
          />
          <p v-else class="text-sm muted truncate">
            {{ item.detail }}
          </p>
        </NuxtLink>
      </div>
      <p v-if="!stats.tripCount" class="text-sm muted">
        Add trips to your locations to see highlights here.
      </p>
    </div>
  </div>
</template>
