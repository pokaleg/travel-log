<script lang="ts" setup>
import type { FetchError } from "ofetch";

import type { NominatimResult } from "~/lib/types";

import { SearchSchema } from "~/lib/zod-schemas";

const emit = defineEmits<{
  resultSelected: [result: NominatimResult];
}>();

const searchResults = ref<NominatimResult[]>([]);
const form = useTemplateRef("form");
const loading = ref(false);
const hasSearched = ref(false);
const errorMessage = ref("");

async function onSubmit(query: Record<string, string>) {
  try {
    loading.value = true;
    hasSearched.value = true;
    errorMessage.value = "";
    searchResults.value = [];
    const results = await $fetch("/api/search", {
      query,
    });
    searchResults.value = results;
  }
  catch (e) {
    const error = e as FetchError;
    errorMessage.value = getFetchErrorMessage(error);
  }
  loading.value = false;
}

function setLocation(result: NominatimResult) {
  emit("resultSelected", result);
  searchResults.value = [];
  errorMessage.value = "";
  hasSearched.value = false;
  if (form.value) {
    form.value.resetForm();
  }
}
</script>

<template>
  <div class="flex flex-col gap-2">
    <Form
      ref="form"
      v-slot="{ errors }"
      class="flex flex-col gap-1"
      :validation-schema="toTypedSchema(SearchSchema)"
      :initial-values="{ q: '' }"
      @submit="onSubmit"
    >
      <div class="join w-full">
        <label class="input join-item flex-1" :class="{ 'input-error': errors.q }">
          <Icon
            name="tabler:search"
            size="18"
            class="muted"
          />
          <Field
            type="text"
            name="q"
            placeholder="Search for a city, landmark..."
            :disabled="loading"
          />
        </label>
        <button :disabled="loading" class="btn btn-neutral join-item">
          Search
        </button>
      </div>
      <p v-if="errors.q" class="text-xs text-error">
        {{ errors.q }}
      </p>
    </Form>
    <div
      v-if="!loading && errorMessage"
      role="alert"
      class="alert alert-error"
    >
      {{ errorMessage }}
    </div>
    <div
      v-if="!loading && hasSearched && !searchResults.length && !errorMessage"
      class="text-sm muted text-center py-2"
    >
      No results found.
    </div>
    <div v-if="loading" class="flex justify-center py-2">
      <div class="loading" />
    </div>
    <ul v-if="searchResults.length" class="flex flex-col gap-1 overflow-auto max-h-64">
      <li v-for="result in searchResults" :key="result.place_id">
        <button
          type="button"
          class="w-full text-left flex items-start gap-2 rounded-field p-2 hover:bg-base-200 transition-colors"
          @click="setLocation(result)"
        >
          <Icon
            name="tabler:map-pin"
            size="18"
            class="shrink-0 mt-0.5 text-primary"
          />
          <span class="text-sm">{{ result.display_name }}</span>
        </button>
      </li>
    </ul>
    <p class="text-xs muted text-right">
      Search by <a
        target="_blank"
        rel="noopener nofollow"
        class="link"
        href="https://nominatim.openstreetmap.org/ui/search.html"
      >Nominatim</a>
    </p>
  </div>
</template>
