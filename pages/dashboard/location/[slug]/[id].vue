<script lang="ts" setup>
import type { FetchError } from "ofetch";

const route = useRoute();
const { $csrfFetch } = useNuxtApp();
const locationStore = useLocationStore();
const {
  currentLocationLog: locationLog,
  currentLocationLogError: error,
  currentLocationLogStatus: status,
} = storeToRefs(locationStore);

const isOpen = ref(false);
const deleteError = ref("");
const isDeleting = ref(false);
const isTogglingFavorite = ref(false);
const favoriteError = ref("");

const loading = computed(() => isDeleting.value || status.value === "pending");
const errorMessage = computed(() => deleteError.value || favoriteError.value || error.value?.statusMessage);

async function confirmDelete() {
  try {
    isOpen.value = false;
    deleteError.value = "";
    isDeleting.value = true;
    await $fetch(`/api/locations/${route.params.slug}/${route.params.id}`, {
      method: "DELETE",
    });
    navigateTo({
      name: "dashboard-location-slug",
      params: {
        slug: route.params.slug,
      },
    });
  }
  catch (e) {
    const error = e as FetchError;
    deleteError.value = getFetchErrorMessage(error);
  }
  isDeleting.value = false;
}

async function toggleFavorite() {
  if (!locationLog.value || isTogglingFavorite.value) {
    return;
  }
  const isFavorite = !locationLog.value.isFavorite;
  try {
    isTogglingFavorite.value = true;
    favoriteError.value = "";
    await $csrfFetch(`/api/locations/${route.params.slug}/${route.params.id}/favorite`, {
      method: "PUT",
      body: { isFavorite },
    });
    locationLog.value.isFavorite = isFavorite;
  }
  catch (e) {
    favoriteError.value = getFetchErrorMessage(e as FetchError);
  }
  isTogglingFavorite.value = false;
}

function openDialog() {
  isOpen.value = true;
  (document.activeElement as HTMLAnchorElement).blur();
}

onMounted(() => {
  locationStore.refreshCurrentLocationLog();
});

onBeforeRouteUpdate((to) => {
  if (to.name === "dashboard-location-slug-id") {
    locationStore.refreshCurrentLocationLog();
  }
});
</script>

<template>
  <div>
    <div v-if="loading" class="flex flex-col gap-3">
      <div class="skeleton h-4 w-40" />
      <div class="skeleton h-7 w-64" />
    </div>
    <div v-if="errorMessage && !loading" class="alert alert-error">
      <Icon name="tabler:alert-circle" size="20" />
      <span>{{ errorMessage }}</span>
    </div>
    <div v-if="route.name === 'dashboard-location-slug-id' && locationLog && !loading">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div class="min-w-0">
          <p class="text-sm muted flex items-center gap-1.5">
            <Icon name="tabler:calendar-month" size="16" />
            <template v-if="locationLog.startedAt !== locationLog.endedAt">
              {{ formatDate(locationLog.startedAt) }} → {{ formatDate(locationLog.endedAt) }}
            </template>
            <template v-else>
              {{ formatDate(locationLog.startedAt) }}
            </template>
          </p>
          <h2 class="page-title mt-1">
            {{ locationLog.name }}
          </h2>
          <AppRatingDisplay
            class="mt-1"
            :value="locationLog.rating"
            :size="18"
          />
          <p v-if="locationLog.description" class="page-subtitle mt-2 max-w-2xl">
            {{ locationLog.description }}
          </p>
        </div>
        <div class="flex items-center gap-2">
          <button
            type="button"
            class="btn btn-ghost btn-sm btn-square"
            :class="{ 'text-error': locationLog.isFavorite }"
            :disabled="isTogglingFavorite"
            :aria-pressed="locationLog.isFavorite"
            :aria-label="locationLog.isFavorite ? 'Remove from favorites' : 'Add to favorites'"
            :title="locationLog.isFavorite ? 'Remove from favorites' : 'Add to favorites'"
            @click="toggleFavorite"
          >
            <Icon :name="locationLog.isFavorite ? 'tabler:heart-filled' : 'tabler:heart'" size="20" />
          </button>
          <NuxtLink
            :to="{ name: 'dashboard-location-slug-id-images', params: { slug: route.params.slug, id: route.params.id } }"
            class="btn btn-sm"
            :class="locationLog.images.length ? 'btn-ghost' : 'btn-primary'"
          >
            <Icon name="tabler:photo-plus" size="18" />
            {{ locationLog.images.length ? "Manage photos" : "Add photos" }}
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
                    name: 'dashboard-location-slug-id-edit',
                    params: {
                      slug: route.params.slug,
                      id: route.params.id,
                    },
                  }"
                >
                  <Icon name="tabler:pencil" size="18" />
                  Edit trip
                </NuxtLink>
              </li>
              <li>
                <a class="text-error" @click="openDialog">
                  <Icon name="tabler:trash" size="18" />
                  Delete trip
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <ImageList class="mt-4" :images="locationLog.images" />
    </div>
    <div v-else>
      <NuxtPage />
    </div>
    <AppDialog
      title="Delete this trip?"
      description="Deleting this trip will also delete its photos. This cannot be undone."
      confirm-label="Delete trip"
      confirm-class="btn-error"
      :is-open="isOpen"
      @on-closed="isOpen = false"
      @on-confirmed="confirmDelete"
    />
  </div>
</template>
