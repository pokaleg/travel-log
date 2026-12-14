<script lang="ts" setup>
import type { SelectLocationLogImage } from "~/lib/db/schema";

const props = defineProps<{
  images: SelectLocationLogImage[];
}>();

const config = useRuntimeConfig();
const isGalleryVisible = ref(false);
const galleryIndex = ref(0);
const galleryImages = computed(() => props.images.map(image => `${config.public.s3BucketUrl}/${image.key}`));

function showImage(index: number) {
  galleryIndex.value = index;
  isGalleryVisible.value = true;
}

function closeGallery() {
  isGalleryVisible.value = false;
}
</script>

<template>
  <div class="flex gap-3 overflow-x-auto pb-2">
    <div
      v-for="(image, index) in images"
      :key="image.id"
      class="shrink-0 w-60 flex flex-col gap-2"
    >
      <button
        type="button"
        class="group h-40 w-full overflow-hidden rounded-box border border-base-300 bg-base-200 cursor-zoom-in"
        @click="showImage(index)"
      >
        <img
          class="size-full object-cover transition-transform duration-500 group-hover:scale-105"
          :src="`${config.public.s3BucketUrl}/${image.key}`"
          alt="Trip photo"
        >
      </button>
      <slot :image name="card-bottom" />
    </div>
    <VueEasyLightbox
      :visible="isGalleryVisible"
      :imgs="galleryImages"
      :index="galleryIndex"
      :loop="true"
      @hide="closeGallery"
    >
      <template #toolbar>
        <span />
      </template>
    </VueEasyLightbox>
  </div>
</template>
