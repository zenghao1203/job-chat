<template>
  <div class="skeleton-card">
    <div class="skeleton-header">
      <div class="skeleton-logo skeleton-pulse"></div>
      <div class="skeleton-info">
        <div class="skeleton-title skeleton-pulse"></div>
        <div class="skeleton-company skeleton-pulse"></div>
        <div class="skeleton-tags">
          <div class="skeleton-tag skeleton-pulse"></div>
          <div class="skeleton-tag skeleton-pulse"></div>
          <div class="skeleton-tag skeleton-pulse"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  count: {
    type: Number,
    default: 2
  }
})
</script>

<style lang="scss" scoped>
.skeleton-card {
  background: #fff;
  border-radius: 12px;
  padding: 16px;
  border: 1px dashed #e8e8e8;
}

.skeleton-header {
  display: flex;
  gap: 12px;
}

.skeleton-logo {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  flex-shrink: 0;
}

.skeleton-info {
  flex: 1;
}

.skeleton-title {
  height: 18px;
  width: 60%;
  border-radius: 4px;
  margin-bottom: 8px;
}

.skeleton-company {
  height: 14px;
  width: 40%;
  border-radius: 4px;
  margin-bottom: 10px;
}

.skeleton-tags {
  display: flex;
  gap: 8px;
}

.skeleton-tag {
  height: 22px;
  width: 60px;
  border-radius: 4px;
}

.skeleton-pulse {
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: skeleton-shimmer 1.5s infinite;
}

@keyframes skeleton-shimmer {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}
</style>