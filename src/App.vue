<template>
  <div class="app">
    <PropertyBar />
    <div class="app__main">
      <Toolbar />
      <Canvas />
      <LayerPanel />
    </div>
  </div>
</template>

<script setup lang="ts">
import PropertyBar from '@/components/PropertyBar.vue'
import Toolbar from '@/components/Toolbar.vue'
import Canvas from '@/components/Canvas.vue'
import LayerPanel from '@/components/LayerPanel.vue'
</script>

<style lang="scss">
@use '@/styles/global.scss';
@use '@/styles/variables' as *;

.app {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.app__main {
  flex: 1;
  display: flex;
  overflow: hidden;
}
</style>
