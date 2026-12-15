<script lang="ts" setup>
import type { FetchError } from "ofetch";

const route = useRoute();
const locationStore = useLocationStore();
const {
  currentLocation: location,
  currentLocationError: error,
  currentLocationStatus: status,
} = storeToRefs(locationStore);

const isOpen = ref(false);
const deleteError = ref("");
const isDeleting = ref(false);

const loading = computed(() => status.value === "pending" || isDeleting.value);
const averageRating = computed(() => {
  const ratings = location.value?.locationLogs
    .map(log => log.rating)
    .filter((rating): rating is number => rating !== null) ?? [];
  return ratings.length ? ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length : null;
});
const errorMessage = computed(() => error.value?.statusMessage || deleteError.value);

onMounted(() => {
  locationStore.refreshCurrentLocation();
});

function openDialog() {
  isOpen.value = true;
  (document.activeElement as HTMLAnchorElement).blur();
}

async function confirmDelete() {
  try {
    isOpen.value = false;
    deleteError.value = "";
    isDeleting.value = true;
    await $fetch(`/api/locations/${route.params.slug}`, {
      method: "DELETE",
    });
    navigateTo("/dashboard");
  }
  catch (e) {
    const error = e as FetchError;
    deleteError.value = getFetchErrorMessage(error);
  }
  isDeleting.value = false;
}

onBeforeRouteUpdate((to) => {
  if (to.name === "dashboard-location-slug") {
    locationStore.refreshCurrentLocation();
  }
});
</script>

<template>
  <div class="page-content-top">
    <div v-if="loading" class="flex flex-col gap-3">
      <div class="skeleton h-7 w-64" />
      <div class="skeleton h-4 w-96" />
    </div>
    <div v-if="errorMessage && !loading" class="alert alert-error">
      <Icon name="tabler:alert-circle" size="20" />
      <span>{{ errorMessage }}</span>
    </div>
    <div v-if="route.name === 'dashboard-location-slug' && location && !loading">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div class="min-w-0">
          <div class="flex items-center gap-2 mb-1">
            <span
              v-if="location.status === 'wishlist'"
              class="badge badge-info badge-sm gap-1"
            >
              <Icon name="tabler:heart-filled" size="12" />
              Wishlist
            </span>
            <span v-else class="badge badge-ghost badge-sm gap-1">
              <Icon name="tabler:map-pin-filled" size="12" />
              Visited
            </span>
            <AppRatingDisplay :value="averageRating" show-value />
          </div>
          <h2 class="page-title">
            {{ location.name }}
          </h2>
          <p v-if="location.description" class="page-subtitle mt-1 max-w-2xl">
            {{ location.description }}
          </p>
        </div>
        <div class="flex items-center gap-2">
          <NuxtLink
            class="btn btn-primary btn-sm"
            :to="{
              name: 'dashboard-location-slug-add',
              params: { slug: route.params.slug },
            }"
          >
            <Icon name="tabler:plus" size="18" />
            Add trip
          </NuxtLink>
          <div class="dropdown dropdown-end">
            <div
              tabindex="0"
              role="button"
              class="btn btn-ghost btn-sm btn-square"
              aria-label="More actions"
            >
              <Icon name="tabler:dots" size="20" />
            </div>
            <ul tabindex="0" class="dropdown-content menu panel z-10 w-48 p-2 mt-1 shadow-lg">
              <li>
                <NuxtLink
                  :to="{
                    name: 'dashboard-location-slug-edit',
                    params: { slug: route.params.slug },
                  }"
                >
                  <Icon name="tabler:pencil" size="18" />
                  Edit location
                </NuxtLink>
              </li>
              <li>
                <a class="text-error" @click="openDialog">
                  <Icon name="tabler:trash" size="18" />
                  Delete location
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <div v-if="!location.locationLogs.length" class="mt-5 rounded-box border border-dashed border-base-300 p-6 text-center">
        <Icon
          name="tabler:route"
          size="32"
          class="muted"
        />
        <p class="font-medium mt-1">
          No trips logged yet
        </p>
        <p class="text-sm muted">
          Log a visit to record dates, ratings and photos.
        </p>
      </div>
    </div>
    <div
      v-if="route.name === 'dashboard-location-slug' && !loading && location?.locationLogs.length"
      class="location-list"
    >
      <LocationCard
        v-for="log in location.locationLogs"
        :key="log.id"
        :map-point="createMapPointFromLocationLog(log)"
      >
        <template #top>
          <span class="flex items-center gap-1">
            <Icon name="tabler:calendar-month" size="14" />
            <template v-if="log.startedAt !== log.endedAt">
              {{ formatDate(log.startedAt) }} → {{ formatDate(log.endedAt) }}
            </template>
            <template v-else>
              {{ formatDate(log.startedAt) }}
            </template>
            · {{ formatTripDays(log.startedAt, log.endedAt) }}
          </span>
        </template>
      </LocationCard>
    </div>
    <div v-if="route.name !== 'dashboard-location-slug'">
      <NuxtPage />
    </div>
    <AppDialog
      title="Delete this location?"
      description="Deleting this location will also delete all of its trips and photos. This cannot be undone."
      confirm-label="Delete location"
      confirm-class="btn-error"
      :is-open="isOpen"
      @on-closed="isOpen = false"
      @on-confirmed="confirmDelete"
    />
  </div>
</template>
