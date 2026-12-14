<script lang="ts" setup>
const authStore = useAuthStore();

const supportPhone = {
  label: "+1 (857) 269-1112",
  href: "tel:+18572691112",
};

const features = [
  { icon: "tabler:map-pins", title: "Pin every place", text: "Search any city or landmark and drop it on your personal map." },
  { icon: "tabler:route", title: "Log each trip", text: "Record dates, notes and a star rating for every visit." },
  { icon: "tabler:photo", title: "Keep the photos", text: "Upload pictures, browse them in a gallery and pick a cover shot." },
  { icon: "tabler:map-pin-heart", title: "Plan a wishlist", text: "Save the places you dream of visiting next, right on the map." },
  { icon: "tabler:timeline", title: "Relive the timeline", text: "Scroll through every adventure in order, year by year." },
  { icon: "tabler:chart-bar", title: "See your stats", text: "Places visited, days on the road, favorite spots and more." },
];
</script>

<template>
  <!-- Sized to the viewport below the navbar, so the page fits without scrolling on desktop. -->
  <div class="relative overflow-hidden flex-1 flex flex-col justify-center gap-8 py-8 lg:h-[calc(100dvh-4rem)]">
    <div class="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 size-[48rem] rounded-full bg-gradient-to-br from-primary/25 via-secondary/15 to-transparent blur-3xl" />
    <section class="relative container mx-auto px-6 text-center max-w-3xl">
      <h1 class="text-5xl sm:text-6xl font-bold tracking-tight leading-[1.05]">
        Every trip,
        <span class="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">beautifully mapped.</span>
      </h1>
      <p class="mt-5 text-lg muted max-w-xl mx-auto">
        Travel Log turns the places you've been into a living map, with notes, ratings and photos for every adventure.
      </p>
      <div class="mt-7 flex flex-wrap justify-center gap-3">
        <AuthButton v-if="!authStore.user" size="lg" />
        <NuxtLink
          v-else
          to="/dashboard"
          class="btn btn-primary btn-lg"
        >
          Open my map
          <Icon name="tabler:arrow-right" size="22" />
        </NuxtLink>
      </div>
      <a
        :href="supportPhone.href"
        class="group mt-4 inline-flex items-center gap-2.5 rounded-full border border-base-300 bg-base-100/70 backdrop-blur px-4 py-2 text-sm transition-colors hover:border-primary/50"
      >
        <span class="size-7 rounded-full bg-success/15 text-success grid place-items-center">
          <Icon name="tabler:phone-call" size="16" />
        </span>
        <span class="muted">Need assistance? Call</span>
        <span class="font-semibold group-hover:text-primary">{{ supportPhone.label }}</span>
      </a>
    </section>
    <section class="relative container mx-auto px-6">
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 max-w-5xl mx-auto">
        <div
          v-for="feature in features"
          :key="feature.title"
          class="panel p-4 flex items-start gap-3 text-left transition-all hover:-translate-y-0.5 hover:shadow-lg"
        >
          <span class="size-10 shrink-0 rounded-field bg-primary/10 text-primary grid place-items-center">
            <Icon :name="feature.icon" size="20" />
          </span>
          <div>
            <h3 class="font-semibold">
              {{ feature.title }}
            </h3>
            <p class="text-sm muted mt-0.5">
              {{ feature.text }}
            </p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
