<script lang="ts" setup>
import { CURRENT_LOCATION_LOG_PAGES, CURRENT_LOCATION_PAGES, LOCATION_PAGES, SIDE_PANEL_PAGES, TIMELINE_PAGES } from "~/lib/constants";

const isSidebarOpen = ref(true);
const route = useRoute();
const sidebarStore = useSidebarStore();
const locationsStore = useLocationStore();
const mapStore = useMapStore();

const { currentLocation, currentLocationStatus } = storeToRefs(locationsStore);

if (LOCATION_PAGES.has(route.name?.toString() || "")) {
  await locationsStore.refreshLocations();
}

if (CURRENT_LOCATION_PAGES.has(route.name?.toString() || "") || CURRENT_LOCATION_LOG_PAGES.has(route.name?.toString() || "")) {
  await locationsStore.refreshCurrentLocation();
}

if (CURRENT_LOCATION_LOG_PAGES.has(route.name?.toString() || "")) {
  await locationsStore.refreshCurrentLocationLog();
}

onMounted(() => {
  isSidebarOpen.value = localStorage.getItem("isSidebarOpen") === "true";
});

effect(() => {
  if (LOCATION_PAGES.has(route.name?.toString() || "") || TIMELINE_PAGES.has(route.name?.toString() || "")) {
    sidebarStore.sidebarTopItems = [{
      id: "link-dashboard",
      label: "Locations",
      href: "/dashboard",
      icon: "tabler:map",
    }, {
      id: "link-location-add",
      label: "Add location",
      href: "/dashboard/add",
      icon: "tabler:circle-plus-filled",
    }, {
      id: "link-timeline",
      label: "Timeline",
      href: "/dashboard/timeline",
      icon: "tabler:timeline",
    }, {
      id: "link-stats",
      label: "Stats",
      href: "/dashboard/stats",
      icon: "tabler:chart-bar",
    }];
  }
  else if (CURRENT_LOCATION_PAGES.has(route.name?.toString() || "")) {
    sidebarStore.sidebarTopItems = [{
      id: "link-dashboard",
      label: "Back to locations",
      href: "/dashboard",
      icon: "tabler:arrow-left",
    }];

    if (currentLocation.value && currentLocationStatus.value !== "pending") {
      sidebarStore.sidebarTopItems.push({
        id: "link-dashboard",
        label: currentLocation.value.name,
        to: {
          name: "dashboard-location-slug",
          params: {
            slug: route.params.slug,
          },
        },
        icon: "tabler:map",
      }, {
        id: "link-location-edit",
        label: "Edit location",
        to: {
          name: "dashboard-location-slug-edit",
          params: {
            slug: route.params.slug,
          },
        },
        icon: "tabler:map-pin-cog",
      }, {
        id: "link-location-add",
        label: "Add trip",
        to: {
          name: "dashboard-location-slug-add",
          params: {
            slug: route.params.slug,
          },
        },
        icon: "tabler:circle-plus-filled",
      });
    }
  }
  else if (CURRENT_LOCATION_LOG_PAGES.has(route.name?.toString() || "")) {
    if (currentLocation.value && currentLocationStatus.value !== "pending") {
      sidebarStore.sidebarTopItems = [{
        id: "link-location",
        label: `Back to "${currentLocation.value.name}"`,
        to: {
          name: "dashboard-location-slug",
          params: {
            slug: route.params.slug,
          },
        },
        icon: "tabler:arrow-left",
      }, {
        id: "link-view-location-log",
        label: "View trip",
        to: {
          name: "dashboard-location-slug-id",
          params: {
            slug: route.params.slug,
            id: route.params.id,
          },
        },
        icon: "tabler:map-pin",
      }, {
        id: "link-edit-location-log",
        label: "Edit trip",
        to: {
          name: "dashboard-location-slug-id-edit",
          params: {
            slug: route.params.slug,
            id: route.params.id,
          },
        },
        icon: "tabler:map-pin-cog",
      }, {
        id: "link-location-log-images",
        label: "Photos",
        to: {
          name: "dashboard-location-slug-id-images",
          params: {
            slug: route.params.slug,
            id: route.params.id,
          },
        },
        icon: "tabler:photo-cog",
      }];
    }
  }
});

const sidebarItemsLabel = computed(() => {
  const name = route.name?.toString() || "";
  if (LOCATION_PAGES.has(name)) {
    return "Your places";
  }
  if (CURRENT_LOCATION_PAGES.has(name)) {
    return "Trips";
  }
  return "";
});

const isSidePanelPage = computed(() => SIDE_PANEL_PAGES.has(route.name?.toString() || ""));

function toggleSidebar() {
  isSidebarOpen.value = !isSidebarOpen.value;
  localStorage.setItem("isSidebarOpen", isSidebarOpen.value.toString());
}
</script>

<template>
  <div class="flex gap-3 p-3 h-[calc(100dvh-4rem)]">
    <aside
      class="panel shrink-0 flex flex-col overflow-hidden transition-all duration-300"
      :class="isSidebarOpen ? 'w-64' : 'w-16'"
    >
      <div class="flex items-center p-2" :class="isSidebarOpen ? 'justify-end' : 'justify-center'">
        <button
          class="btn btn-ghost btn-sm btn-square"
          :title="isSidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'"
          @click="toggleSidebar"
        >
          <Icon :name="isSidebarOpen ? 'tabler:layout-sidebar-left-collapse' : 'tabler:layout-sidebar-left-expand'" size="22" />
        </button>
      </div>
      <nav class="flex flex-col gap-0.5 px-2">
        <SidebarButton
          v-for="item in sidebarStore.sidebarTopItems"
          :key="item.id"
          :show-label="isSidebarOpen"
          :label="item.label"
          :icon="item.icon"
          :href="item.href"
          :to="item.to"
        />
      </nav>
      <div v-if="route.path.startsWith('/dashboard/location') && currentLocationStatus === 'pending'" class="flex items-center justify-center py-2">
        <div class="loading loading-sm" />
      </div>
      <div class="flex-1 overflow-y-auto overflow-x-hidden px-2 mt-3">
        <template v-if="sidebarStore.loading || sidebarStore.sidebarItems.length">
          <p
            v-if="isSidebarOpen && sidebarItemsLabel"
            class="px-3 pb-1 text-xs font-semibold uppercase tracking-wider muted"
          >
            {{ sidebarItemsLabel }}
          </p>
          <div v-else class="border-t border-base-300 mx-2 mb-2" />
        </template>
        <div v-if="sidebarStore.loading" class="flex flex-col gap-2 px-3">
          <div class="skeleton h-4 w-full" />
          <div class="skeleton h-4 w-3/4" />
        </div>
        <div v-if="!sidebarStore.loading && sidebarStore.sidebarItems.length" class="flex flex-col gap-0.5">
          <SidebarButton
            v-for="item in sidebarStore.sidebarItems"
            :key="item.id"
            :show-label="isSidebarOpen"
            :label="item.label"
            :icon="item.icon"
            :to="item.to"
            :icon-color="isPointSelected(item.mapPoint, mapStore.selectedPoint) ? 'text-accent' : 'text-secondary'"
            @mouseenter="mapStore.selectedPoint = item.mapPoint ?? null"
            @mouseleave="mapStore.selectedPoint = null"
          />
        </div>
      </div>
      <div class="border-t border-base-300 p-2">
        <SidebarButton
          :show-label="isSidebarOpen"
          label="Sign out"
          icon="tabler:logout"
          href="/sign-out"
        />
      </div>
    </aside>
    <div
      class="flex-1 min-w-0 flex gap-3"
      :class="{ 'flex-col': !isSidePanelPage }"
    >
      <NuxtPage
        class="panel overflow-y-auto"
        :class="isSidePanelPage ? 'w-[26rem] shrink-0' : 'shrink-0 max-h-[55%]'"
      />
      <div class="panel flex-1 min-h-64 overflow-hidden">
        <AppMap class="size-full" />
      </div>
    </div>
  </div>
</template>
