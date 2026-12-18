<script setup lang="ts">
import content from '#content'

const { profile } = content
useSeoMeta({ title: profile.name, description: profile.summary.fr })
</script>

<template>
  <main>
    <h1>{{ profile.name }}</h1>
    <p>{{ profile.role.fr }} à {{ profile.location.fr }}</p>
  </main>
</template>
