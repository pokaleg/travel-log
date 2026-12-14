<script lang="ts" setup>
import type { InsertLocation } from "~/lib/db/schema";

const { $csrfFetch } = useNuxtApp();

async function onSubmit(values: InsertLocation) {
  await $csrfFetch("/api/locations", {
    method: "post",
    body: values,
  });
}

function onSubmitComplete() {
  navigateTo("/dashboard");
}
</script>

<template>
  <div class="page-content-top">
    <FormHeader
      title="Add a location"
      subtitle="A city, country or point of interest you've visited or want to visit. You can log individual trips after adding it."
    />
    <LocationForm
      :on-submit
      :on-submit-complete
      submit-label="Add location"
      submit-icon="tabler:circle-plus-filled"
    />
  </div>
</template>
