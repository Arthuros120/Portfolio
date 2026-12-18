<script setup lang="ts">
const { data: profile } = await useContentData('profile')
useSeoMeta({ title: () => profile.value?.name, description: () => profile.value?.summary.fr })
</script>

<template>
  <main v-if="profile">
    <h1>{{ profile.name }}</h1>
    <p>{{ profile.role.fr }} à {{ profile.location.fr }}</p>
  </main>
</template>
