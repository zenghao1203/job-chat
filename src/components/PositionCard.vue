<template>
  <div class="position-card" :class="{ collapsed: isCollapsed }">
    <div class="card-header" @click="toggleCollapse">
      <div class="card-main">
        <div class="company-logo">
          <span class="logo-placeholder">{{ position.company.slice(0, 1) }}</span>
        </div>
        <div class="card-info">
          <h3 class="position-title">{{ position.title }}</h3>
          <p class="company-name">{{ position.company }}</p>
          <div class="card-tags">
            <span class="tag tag-city">{{ position.city }} {{ position.district }}</span>
            <span class="tag tag-salary">{{ position.salaryMin }}-{{ position.salaryMax }}k</span>
            <span class="tag tag-exp">{{ position.experience }}</span>
          </div>
        </div>
      </div>
      <div class="collapse-icon">
        <span v-if="isCollapsed">▼</span>
        <span v-else>▲</span>
      </div>
    </div>

    <div class="card-details" v-show="!isCollapsed">
      <div class="skills-section">
        <span class="section-label">技能要求：</span>
        <div class="skills-list">
          <span v-for="skill in position.skills" :key="skill" class="skill-tag">
            {{ skill }}
          </span>
        </div>
      </div>

      <div class="welfare-section">
        <span class="section-label">福利待遇：</span>
        <div class="welfare-list">
          <span v-for="tag in position.tags" :key="tag" class="welfare-tag">
            {{ tag }}
          </span>
        </div>
      </div>

      <div class="description-section">
        <span class="section-label">职位描述：</span>
        <p class="description-text">{{ position.description }}</p>
      </div>

      <div class="card-footer">
        <span class="hr-info">
          <span class="hr-avatar">{{ position.hrName.slice(0, 1) }}</span>
          {{ position.hrName }} · {{ position.postedTime }}
        </span>
        <div class="card-actions">
          <button class="btn btn-collect" @click.stop="handleCollect">
            <span class="icon">{{ isCollected ? '★' : '☆' }}</span>
            收藏
          </button>
          <button class="btn btn-apply" @click.stop="handleApply">投递</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  position: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['collect', 'apply'])

const isCollapsed = ref(true)
const isCollected = ref(false)

const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value
}

const handleCollect = () => {
  isCollected.value = !isCollected.value
  emit('collect', props.position, isCollected.value)
}

const handleApply = () => {
  emit('apply', props.position)
}
</script>

<style lang="scss" scoped>
.position-card {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  transition: box-shadow 0.3s;

  &:hover {
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.12);
  }

  &.collapsed {
    .card-header {
      border-bottom: none;
    }
  }
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  cursor: pointer;
  border-bottom: 1px solid #eee;
}

.card-main {
  display: flex;
  gap: 12px;
  flex: 1;
}

.company-logo {
  width: 48px;
  height: 48px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  .logo-placeholder {
    color: #fff;
    font-size: 18px;
    font-weight: bold;
  }
}

.card-info {
  flex: 1;
  min-width: 0;
}

.position-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0 0 4px;
}

.company-name {
  font-size: 14px;
  color: #666;
  margin: 0 0 8px;
}

.card-tags {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.tag {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 4px;

  &.tag-city {
    background: #e8f4ff;
    color: #1890ff;
  }

  &.tag-salary {
    background: #fff7e6;
    color: #fa8c16;
  }

  &.tag-exp {
    background: #f6ffed;
    color: #52c41a;
  }
}

.collapse-icon {
  color: #999;
  font-size: 10px;
  padding: 0 8px;
}

.card-details {
  padding: 0 16px 16px;
}

.skills-section,
.welfare-section,
.description-section {
  margin-bottom: 12px;
}

.section-label {
  font-size: 13px;
  color: #666;
  display: block;
  margin-bottom: 6px;
}

.skills-list,
.welfare-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.skill-tag {
  background: #f5f5f5;
  color: #666;
  font-size: 12px;
  padding: 4px 10px;
  border-radius: 4px;
}

.welfare-tag {
  background: #f0f5ff;
  color: #1890ff;
  font-size: 12px;
  padding: 4px 10px;
  border-radius: 4px;
}

.description-text {
  font-size: 13px;
  color: #666;
  line-height: 1.6;
  margin: 0;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
  margin-top: 12px;
}

.hr-info {
  font-size: 12px;
  color: #999;
  display: flex;
  align-items: center;
  gap: 6px;

  .hr-avatar {
    width: 24px;
    height: 24px;
    background: #ddd;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 11px;
    color: #666;
  }
}

.card-actions {
  display: flex;
  gap: 8px;
}

.btn {
  border: none;
  border-radius: 6px;
  padding: 8px 16px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;

  &.btn-collect {
    background: #f5f5f5;
    color: #666;

    &:hover {
      background: #e8e8e8;
    }

    .icon {
      margin-right: 4px;
    }
  }

  &.btn-apply {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #fff;

    &:hover {
      opacity: 0.9;
      transform: translateY(-1px);
    }
  }
}
</style>