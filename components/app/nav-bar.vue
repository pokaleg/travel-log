<template>
  <header class="navbar h-16 min-h-16 px-4 sticky top-0 z-40 bg-base-100/80 backdrop-blur border-b border-base-300">
    <div class="navbar-start">
      <NuxtLink to="/" class="flex items-center gap-2.5 font-semibold text-lg tracking-tight">
        <span class="size-9 rounded-field bg-gradient-to-br from-primary to-secondary text-primary-content grid place-items-center shadow-sm">
          <Icon name="tabler:plane-departure" size="20" />
        </span>
        Travel Log
      </NuxtLink>
    </div>
    <div class="navbar-end gap-1">
      <AppThemeToggle />
      <AuthButton />
    </div>
  </header>
</template>
