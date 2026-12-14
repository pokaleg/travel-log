<script lang="ts" setup>
import type { InsertLocationLog } from "~/lib/db/schema";

import { CENTER_USA } from "~/lib/constants";

const route = useRoute();
const { currentLocation } = useLocationStore();

const { $csrfFetch } = useNuxtApp();

async function onSubmit(values: InsertLocationLog) {
  await $csrfFetch(`/api/locations/${route.params.slug}/add`, {
    method: "post",
    body: values,
  });
}

function submitComplete() {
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
    <FormHeader
      title="Add a trip"
      :subtitle="currentLocation ? `Log a visit to ${currentLocation.name}` : 'Log a visit to this location'"
    />
    <LocationLogForm
      submit-label="Add trip"
      submit-icon="tabler:map-pin-plus"
      :on-submit="onSubmit"
      :on-submit-complete="submitComplete"
      :initial-values="{
        name: '',
        description: '',
        startedAt: Date.now() - (24 * 60 * 60 * 1000),
        endedAt: Date.now(),
        long: currentLocation?.long || (CENTER_USA as [number, number])[0],
        lat: currentLocation?.lat || (CENTER_USA as [number, number])[1],
        rating: null,
      }"
    />
  </div>
</template>
