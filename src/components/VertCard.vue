<template>
  <div class="vert-card" :class="{ 'vert-card--clickable': clickable }">
    <slot />
  </div>
</template>

<script setup>
defineProps({
  clickable: {
    type: Boolean,
    default: false
  }
})
</script>

<style lang="scss" scoped>
.vert-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 24px 16px;
  gap: 24px;
  background: #7949FF;
  border-radius: 12px;
  width: 360px;

  &--clickable {
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(121, 73, 255, 0.3);
    }
  }
}
</style>
