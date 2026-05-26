<template>
    <div class="person-card" :class="{ selected: isSelected }" @click="emit('select', data.id)">
        <div class="person-name">{{ data.name || 'Sin nombre' }}</div>

        <div v-if="data.birthDate || data.birthPlace" class="person-row">
            <CradleIcon class="icon" />
            <span>{{ formatDate(data.birthDate) }} {{ data.birthPlace }}</span>
        </div>

        <div v-if="data.deathDate || data.deathPlace" class="person-row">
            <CrossIcon class="icon" />
            <span>{{ formatDate(data.deathDate) }} {{ data.deathPlace }}</span>
        </div>
    </div>
</template>

<script setup>
import { computed } from 'vue';
import { toSpanish } from "../utils/date";
import CrossIcon from '@/assets/images/icons/cross.svg';
import CradleIcon from '@/assets/images/icons/cradle.svg';



const props = defineProps({
    data: { type: Object, required: true },
    selectedId: { type: String, default: null }
});

const emit = defineEmits(['select']);

const isSelected = computed(() => props.data.id === props.selectedId);

const formatDate = (dateStr) => {
    return toSpanish(dateStr) || '';
};
</script>

<style scoped>
.person-card {
    box-sizing: border-box;
    width: 100%;
    height: 100%;
    margin: 0;
    padding: 4px 6px;
    background: #fff;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.08);
    cursor: pointer;
    transition: all 0.2s;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    font-family: system-ui, -apple-system, sans-serif;
    overflow: hidden;
}

.person-card:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    border-color: #cbd5e1;
}

.person-card.selected {
    border-color: #ef4444;
    box-shadow: 0 0 0 2px rgba(239, 68, 68, 0.2);
}

.person-name {
    font-weight: 600;
    font-size: 13px;
    text-align: center;
    line-height: 1.2;
    word-wrap: break-word;
    overflow-wrap: break-word;
    word-break: break-word;
    max-width: 100%;
}

.person-row {
    font-size: 11px;
    color: #373737;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    margin-top: 2px;
    line-height: 1.2;
    text-align: center;
    word-wrap: break-word;
    overflow-wrap: break-word;
    word-break: break-word;
}

.icon {
    width: 12px;
    height: 12px;
    flex-shrink: 0;
}
</style>