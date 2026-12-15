<script lang="ts" setup>
import type { MglEvent } from "@indoorequal/vue-maplibre-gl";
import type { LngLat } from "maplibre-gl";

import type { MapPoint } from "~/lib/types";

import { CENTER_USA } from "~/lib/constants";

const colorMode = useColorMode();
const mapStore = useMapStore();
const config = useRuntimeConfig();

function markerColor(point: MapPoint) {
  if (isPointSelected(point, mapStore.selectedPoint)) {
    return "text-accent";
  }
  return point.status === "wishlist" ? "text-info" : "text-secondary";
}

const style = computed(() =>
  colorMode.value === "dark"
    ? "/styles/dark.json"
    : "https://tiles.openfreemap.org/styles/liberty");
const zoom = 3;

// MapLibre moves each marker's element into the map canvas. If Vue reorders the
// keyed markers (e.g. when the location list is re-sorted), it moves those
// elements back out and the pins render in the wrong place. Rendering markers in
// a fixed order means sorting the list never reorders them on the map.
const markerPoints = computed(() => [...mapStore.mapPoints].sort((a, b) => a.id - b.id));

function updateAddedPoint(location: LngLat) {
  if (mapStore.addedPoint) {
    mapStore.addedPoint.lat = location.lat;
    mapStore.addedPoint.long = location.lng;
  }
};

function onDoubleClick(mglEvent: MglEvent<"dblclick">) {
  if (mapStore.addedPoint) {
    mapStore.addedPoint.lat = mglEvent.event.lngLat.lat;
    mapStore.addedPoint.long = mglEvent.event.lngLat.lng;
  }
}

onMounted(() => {
  mapStore.init();
});
</script>

<template>
  <MglMap
    :map-style="style"
    :center="CENTER_USA"
    :zoom="zoom"
    @map:dblclick="onDoubleClick"
  >
    <MglNavigationControl />
    <MglMarker
      v-if="mapStore.addedPoint"
      draggable
      class-name="z-50"
      :coordinates="[mapStore.addedPoint.long, mapStore.addedPoint.lat]"
      @update:coordinates="updateAddedPoint"
    >
      <template #marker>
        <div
          class="tooltip tooltip-top tooltip-open hover:cursor-pointer"
          data-tip="Drag to your desired location"
        >
          <Icon
            name="tabler:map-pin-filled"
            size="35"
            class="text-primary dark:text-warning"
          />
        </div>
      </template>
    </MglMarker>
    <MglMarker
      v-for="point in markerPoints"
      :key="point.id"
      :coordinates="[point.long, point.lat]"
    >
      <template #marker>
        <div
          class="tooltip tooltip-top hover:cursor-pointer"
          :data-tip="point.name"
          :class="{
            'tooltip-open': isPointSelected(point, mapStore.selectedPoint),
          }"
          @mouseenter="mapStore.selectedPoint = point"
          @mouseleave="mapStore.selectedPoint = null"
        >
          <Icon
            :name="point.status === 'wishlist' ? 'tabler:map-pin-heart' : 'tabler:map-pin-filled'"
            size="30"
            :class="markerColor(point)"
          />
        </div>
      </template>
      <MglPopup>
        <img
          v-if="point.coverImageKey"
          :src="`${config.public.s3BucketUrl}/${point.coverImageKey}`"
          :alt="point.name"
          class="w-full h-28 object-cover rounded-field mb-2"
        >
        <h3 class="text-base font-semibold leading-snug pr-4">
          {{ point.name }}
        </h3>
        <span v-if="point.status === 'wishlist'" class="badge badge-info badge-sm my-1">
          Wishlist
        </span>
        <AppRatingDisplay
          :value="point.rating ?? point.averageRating"
          :show-value="!point.rating"
          class="my-1"
        />
        <p v-if="point.description" class="text-sm opacity-70">
          {{ point.description }}
        </p>
        <div class="flex justify-end mt-3">
          <NuxtLink
            v-if="point.to"
            :to="point.to"
            class="btn btn-xs btn-primary"
          >
            {{ point.toLabel }}
          </NuxtLink>
        </div>
      </MglPopup>
    </MglMarker>
  </MglMap>
</template>
