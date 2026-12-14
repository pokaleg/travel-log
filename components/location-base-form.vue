<script lang="ts" setup generic="T extends LatLongItem">
import type { FetchError } from "ofetch";
import type { ZodSchema } from "zod";

import { toTypedSchema } from "@vee-validate/zod";

import type { LatLongItem, NominatimResult } from "~/lib/types";

import { CENTER_USA } from "~/lib/constants";

const props = defineProps<{
  initialValues: T;
  schema: ZodSchema;
  onSubmit: (location: T) => Promise<any>;
  onSubmitComplete: () => void;
  submitLabel: string;
  submitIcon: string;
  zoom: number;
}>();

const router = useRouter();
const mapStore = useMapStore();
const loading = ref(false);
const submitted = ref(false);
const submitError = ref("");

const { handleSubmit, errors, meta, setErrors, setFieldValue, controlledValues } = useForm({
  validationSchema: toTypedSchema(props.schema),
  initialValues: props.initialValues,
});

const onSubmit = handleSubmit(async (values: T) => {
  try {
    submitError.value = "";
    loading.value = true;
    await props.onSubmit(values);
    submitted.value = true;
    props.onSubmitComplete();
  }
  catch (e) {
    const error = e as FetchError;
    if (error.data?.data) {
      setErrors(error.data?.data);
    }
    submitError.value = getFetchErrorMessage(error);
  }
  loading.value = false;
});

function formatNumber(value?: number) {
  if (!value)
    return 0;
  return value.toFixed(5);
}

function searchResultSelected(result: NominatimResult) {
  if (!controlledValues.value.name) {
    setFieldValue("name", result.display_name);
  }
  mapStore.addedPoint = {
    id: 1,
    name: "Added Point",
    description: "",
    long: Number(result.lon),
    lat: Number(result.lat),
    centerMap: true,
    zoom: 11,
  };
}

effect(() => {
  if (mapStore.addedPoint) {
    setFieldValue("long", mapStore.addedPoint.long);
    setFieldValue("lat", mapStore.addedPoint.lat);
  }
});

onMounted(() => {
  mapStore.addedPoint = {
    id: 1,
    name: "Added Point",
    description: "",
    long: props.initialValues?.long || (CENTER_USA as [number, number])[0],
    lat: props.initialValues?.lat || (CENTER_USA as [number, number])[1],
    zoom: props.zoom,
  };
});

onBeforeRouteLeave(() => {
  if (!submitted.value && meta.value.dirty) {
    // eslint-disable-next-line no-alert
    const confirm = window.confirm("Are you sure you want to leave? All unsaved changes will be lost.");
    if (!confirm) {
      return false;
    }
  }
  mapStore.addedPoint = null;
  return true;
});
</script>

<template>
  <div
    v-if="submitError"
    role="alert"
    class="alert alert-error mb-3"
  >
    <Icon name="tabler:alert-circle" size="20" />
    <span>{{ submitError }}</span>
  </div>
  <form class="flex flex-col gap-1" @submit.prevent="onSubmit">
    <slot :errors :loading />
    <div class="rounded-box bg-base-200 p-3 mt-3 text-sm">
      <p class="flex items-center justify-between gap-2 font-medium">
        <span class="flex items-center gap-1.5">
          <Icon
            name="tabler:map-pin-filled"
            size="16"
            class="text-primary dark:text-warning"
          />
          Coordinates
        </span>
        <span class="font-mono text-xs muted">{{ formatNumber(controlledValues.lat) }}, {{ formatNumber(controlledValues.long) }}</span>
      </p>
      <p class="muted text-xs mt-1">
        Drag the marker, double-click the map, or search for a place below.
      </p>
    </div>
    <div class="flex justify-end gap-2 mt-3">
      <button
        :disabled="loading"
        type="button"
        class="btn btn-ghost"
        @click="router.back()"
      >
        Cancel
      </button>
      <button
        :disabled="loading"
        type="submit"
        class="btn btn-primary"
      >
        <span v-if="loading" class="loading loading-spinner loading-sm" />
        <Icon
          v-else
          :name="props.submitIcon"
          size="20"
        />
        {{ props.submitLabel }}
      </button>
    </div>
  </form>
  <div class="divider text-xs muted">
    or search for a place
  </div>
  <AppPlaceSearch @result-selected="searchResultSelected" />
</template>
