<script lang="ts" setup>
import type { InsertLocation } from "~/lib/db/schema";

const route = useRoute();
const locationStore = useLocationStore();
const { $csrfFetch } = useNuxtApp();

async function onSubmit(values: InsertLocation) {
  await $csrfFetch(`/api/locations/${route.params.slug}`, {
    method: "put",
    body: values,
  });
}

function onSubmitComplete() {
  navigateTo({
    name: "dashboard-location-slug",
    params: {
      slug: route.params.slug,
    },
  });
}
</script>

<template>
  <div>
    <FormHeader title="Edit location" :subtitle="locationStore.currentLocation?.name" />
    <LocationForm
      v-if="locationStore.currentLocationStatus !== 'pending' && locationStore.currentLocation"
      :on-submit
      :on-submit-complete
      :initial-values="locationStore.currentLocation"
      :zoom="11"
      submit-label="Save changes"
      submit-icon="tabler:map-pin-up"
    />
  </div>
</template>
