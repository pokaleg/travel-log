<script lang="ts" setup>
import { FetchError } from "ofetch";

import type { SelectLocationLogImage } from "~/lib/db/schema";

const route = useRoute();
const locationStore = useLocationStore();
const {
  currentLocation: location,
  currentLocationLog: locationLog,
} = storeToRefs(locationStore);

const { $csrfFetch } = useNuxtApp();

const image = ref<File | null>(null);
const previewUrl = ref<string | null>(null);
const loading = ref(false);
const errorMessage = ref("");
const imageInput = useTemplateRef("imageInput");
const isOpen = ref(false);
const isDeleting = ref(false);
const deletingImage = ref<SelectLocationLogImage | null>(null);

const coverUpdatingId = ref<number | null>(null);

async function toggleCover(image: SelectLocationLogImage) {
  const isCover = location.value?.coverImageId === image.id;
  try {
    coverUpdatingId.value = image.id;
    errorMessage.value = "";
    await $csrfFetch(`/api/locations/${route.params.slug}/cover`, {
      method: "PUT",
      body: {
        imageId: isCover ? null : image.id,
      },
    });
    await locationStore.refreshCurrentLocation();
  }
  catch (e) {
    errorMessage.value = getFetchErrorMessage(e as FetchError);
  }
  coverUpdatingId.value = null;
}

function onDialogClose() {
  deletingImage.value = null;
  isOpen.value = false;
}

function deleteImage(image: SelectLocationLogImage) {
  deletingImage.value = image;
  isOpen.value = true;
}

async function confirmDelete() {
  if (!deletingImage.value) {
    return;
  }
  isOpen.value = false;
  try {
    isDeleting.value = true;
    errorMessage.value = "";
    await $fetch(`/api/locations/${route.params.slug}/${route.params.id}/image/${deletingImage.value.id}`, {
      method: "DELETE",
    });
    await Promise.all([
      locationStore.refreshCurrentLocationLog(),
      // Deleting the cover photo clears the location's cover, so reload it too.
      locationStore.refreshCurrentLocation(),
    ]);
  }
  catch (e) {
    const error = e as FetchError;
    errorMessage.value = getFetchErrorMessage(error);
  }
  isDeleting.value = false;
  deletingImage.value = null;
}

function selectImage(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0];
  if (file) {
    image.value = file;
    previewUrl.value = URL.createObjectURL(file);
  }
}

async function getChecksum(blob: Blob) {
  const arrayBuffer = await blob.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest("SHA-256", arrayBuffer);
  return btoa(String.fromCharCode(...new Uint8Array(hashBuffer)));
}

async function uploadImage() {
  if (!image.value || !previewUrl.value)
    return;

  loading.value = true;
  errorMessage.value = "";
  const previewImage = new Image();
  previewImage.addEventListener("load", async () => {
    const width = Math.min(1000, previewImage.width);
    const resized = await createImageBitmap(previewImage, {
      resizeWidth: width,
    });
    const canvas = new OffscreenCanvas(width, resized.height);
    canvas.getContext("bitmaprenderer")?.transferFromImageBitmap(resized);
    const blob = await canvas.convertToBlob({
      type: "image/jpeg",
      quality: 0.9,
    });

    const checksum = await getChecksum(blob);

    try {
      const { fields, key, url } = await $csrfFetch(`/api/locations/${route.params.slug}/${route.params.id}/sign-image`, {
        method: "POST",
        body: {
          contentLength: blob.size,
          checksum,
        },
      });

      const formData = new FormData();
      Object.entries(fields).forEach(([key, value]) => {
        formData.append(key, value as string);
      });
      formData.append("file", blob);

      await $fetch(url, {
        method: "POST",
        body: formData,
        headers: {
          "x-amz-checksum-algorithm": "SHA256",
        },
      });

      await $csrfFetch(`/api/locations/${route.params.slug}/${route.params.id}/image`, {
        method: "POST",
        body: {
          key,
        },
      });

      await locationStore.refreshCurrentLocationLog();
      image.value = null;
      previewUrl.value = null;
      if (imageInput.value) {
        imageInput.value.value = "";
      }
    }
    catch (e) {
      if (e instanceof FetchError) {
        errorMessage.value = (e as FetchError).statusMessage || "Unknown Error";
      }
      else if (e instanceof Error) {
        errorMessage.value = (e as Error).message;
      }
      else {
        errorMessage.value = "Unknown Error";
      }
    }
    loading.value = false;
  });
  previewImage.src = previewUrl.value;
}
</script>

<template>
  <div>
    <div class="mb-4">
      <h2 class="page-title">
        Photos
      </h2>
      <p class="page-subtitle">
        {{ locationLog?.name || "Loading..." }} · pick a cover photo to show on the location card
      </p>
    </div>
    <div class="flex flex-wrap items-start gap-4">
      <div class="flex gap-3 flex-col w-72 shrink-0">
        <label
          class="relative h-40 w-full rounded-box border-2 border-dashed flex justify-center items-center overflow-hidden cursor-pointer transition-colors"
          :class="previewUrl ? 'border-transparent' : 'border-base-300 hover:border-primary/60 hover:bg-primary/5'"
        >
          <input
            ref="imageInput"
            type="file"
            accept="image/*"
            class="sr-only"
            :disabled="loading"
            @change="selectImage"
          >
          <div v-if="!previewUrl" class="text-center muted">
            <Icon name="tabler:photo-plus" size="32" />
            <p class="text-sm mt-1">
              Click to choose a photo
            </p>
          </div>
          <img
            v-else
            :src="previewUrl"
            class="size-full object-cover"
            alt="upload preview"
          >
          <div v-if="loading || errorMessage" class="absolute inset-0 flex justify-center items-center bg-black/60 text-white p-3 text-center">
            <div v-if="loading" class="loading loading-lg" />
            <div v-else-if="errorMessage" class="text-sm">
              <Icon name="tabler:alert-circle" size="20" />
              <p>{{ errorMessage }}</p>
            </div>
          </div>
        </label>
        <button
          class="btn btn-primary"
          :disabled="!image || loading"
          @click="uploadImage"
        >
          <Icon name="tabler:upload" size="20" />
          Upload photo
        </button>
      </div>
      <ImageList class="flex-1 min-w-0" :images="locationLog?.images || []">
        <template #card-bottom="{ image: item }">
          <div class="flex gap-1">
            <button
              :disabled="coverUpdatingId === item.id"
              class="btn btn-xs flex-1"
              :class="location?.coverImageId === item.id ? 'btn-success' : 'btn-ghost border-base-300'"
              :title="location?.coverImageId === item.id ? 'Click to remove as cover photo' : 'Use as the cover photo for this location'"
              @click="toggleCover(item)"
            >
              <div v-if="coverUpdatingId === item.id" class="loading loading-xs" />
              <Icon
                v-else
                name="tabler:photo-star"
                size="16"
              />
              {{ location?.coverImageId === item.id ? "Cover photo" : "Set as cover" }}
            </button>
            <button
              :disabled="deletingImage === item && isDeleting"
              class="btn btn-ghost btn-xs text-error"
              aria-label="Delete photo"
              @click="deleteImage(item)"
            >
              <div v-if="deletingImage === item && isDeleting" class="loading loading-xs" />
              <Icon
                v-else
                name="tabler:trash"
                size="16"
              />
            </button>
          </div>
        </template>
      </ImageList>
    </div>
    <AppDialog
      title="Delete this photo?"
      description="Deleting this photo cannot be undone."
      confirm-label="Delete photo"
      confirm-class="btn-error"
      :is-open="isOpen"
      @on-closed="onDialogClose"
      @on-confirmed="confirmDelete"
    />
  </div>
</template>
