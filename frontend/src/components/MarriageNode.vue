<template>
    <div class="marriage-card">
        <!-- Cabecera con Icono -->
        <div class="marriage-header">
            <RingsIcon class="icon" />
            <span class="marriage-title"></span>
        </div>

        <!-- Datos -->
        <div v-if="data.date" class="marriage-row">
            <CalendarIcon class="icon" />
            <span>{{ formatDate(data.date) }}</span>
        </div>

        <div v-if="data.place" class="marriage-row">
            <PlaceIcon class="icon" />
            <span>{{ data.place }}</span>
        </div>
    </div>
</template>

<script setup>
import { toSpanish } from "../utils/date";
import RingsIcon from '@/assets/images/icons/rings.svg';
import CalendarIcon from '@/assets/images/icons/calendar.svg';
import PlaceIcon from '@/assets/images/icons/place.svg';

const props = defineProps({
    data: { type: Object, required: true }
});

const formatDate = (dateStr) => {
    return toSpanish(dateStr) || '';
};
</script>

<style scoped>
.marriage-card {
    box-sizing: border-box;
    width: 100%;
    height: 100%;
    margin: 0;
    padding: 4px 6px;
    background: #fffdf5;
    border: 1px solid #e8e0d0;
    border-radius: 6px;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05);
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    font-family: system-ui, -apple-system, sans-serif;
    transition: all 0.2s;
    overflow: hidden;
}

.marriage-card:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    border-color: #d4af37;
}

.marriage-header {
    display: flex;
    align-items: center;
    gap: 6px;
    color: #b08d45;
    font-weight: 600;
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    line-height: 1.2;
    text-align: center;
    word-wrap: break-word;
    overflow-wrap: break-word;
    word-break: break-word;
}

.icon {
    width: 15px;
    height: 15px;
    flex-shrink: 0;
}

.marriage-row {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    font-size: 11px;
    color: #373737;
    line-height: 1.2;
    text-align: center;
    word-wrap: break-word;
    overflow-wrap: break-word;
    word-break: break-word;
}

.label {
    font-size: 10px;
    opacity: 0.7;
}
</style>