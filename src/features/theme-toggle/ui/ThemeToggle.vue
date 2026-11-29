<template>
    <button
        class="theme-toggle"
        type="button"
        :aria-label="themeLabel"
        :aria-pressed="isMounted ? isLightTheme : undefined"
        @click="toggleTheme"
    >
        <span class="theme-toggle__icon" aria-hidden="true">
            <span class="theme-toggle__moon" aria-hidden="true"></span>
            <span class="theme-toggle__sun" aria-hidden="true"></span>
        </span>
        <!-- Ray N is rotated by N * 30deg; numbering starts at 3 as in the original nth-child layout -->
        <small
            v-for="ray in 6"
            :key="ray"
            class="theme-toggle__ray"
            aria-hidden="true"
            :style="{ '--ray': ray + 2 }"
        ></small>
    </button>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useI18n } from '#imports'
import { useTheme } from '../model/useTheme'

const { t } = useI18n()
const { isLightTheme, toggleTheme } = useTheme()

/**
 * Тема определяется на клиенте по классу на `<html>`; на сервере её нет.
 * До монтирования не выводим состояние в разметку, иначе SSR и клиент
 * расходятся и Vue сообщает о hydration mismatch.
 */
const isMounted = ref<boolean>(false)

const themeLabel = computed<string>(() =>
    isMounted.value && isLightTheme.value ? t('theme.toDark') : t('theme.toLight')
)

onMounted(() => {
    isMounted.value = true
})
</script>

<style scoped>
.theme-toggle {
    --toggle-icon-rotate: 0deg;
    --toggle-moon-transform: scale(0) translate(25%, -25%);
    --toggle-ray-offset: 0deg;
    --toggle-ray-hover: 0deg;
    --toggle-ray-height: 121%;

    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 37px;
    height: 37px;
    padding: 0;
    background: none;
    border: none;
    cursor: pointer;

    @media (hover: hover) {
        &:hover {
            --toggle-icon-rotate: -20deg;
            --toggle-ray-hover: -20deg;
        }
    }
}

/* Солнце и луна вращаются вместе: полумесяц поворачивается как единая фигура */
.theme-toggle__icon {
    position: relative;
    display: flex;
    transform: rotate(var(--toggle-icon-rotate));
    transition: transform 0.4s;
}

.theme-toggle__sun {
    width: 34px;
    height: 34px;
    background: var(--toggle-color-secondary, #eec413);
    border: 4px solid var(--main-bg, #222222);
    border-radius: 50%;
}

.theme-toggle__ray {
    position: absolute;
    z-index: -1;
    display: block;
    width: 2px;
    height: var(--toggle-ray-height);
    background: var(--toggle-color-secondary, #eec413);
    transform: rotate(calc(var(--ray, 0) * 30deg + var(--toggle-ray-offset) + var(--toggle-ray-hover)));
    transition:
        transform 0.4s,
        height 0.3s ease-in-out;
}

.theme-toggle__moon {
    position: absolute;
    top: 0;
    right: 0;
    z-index: 9;
    width: 27px;
    height: 27px;
    background: var(--main-bg, #222222);
    border-radius: 50%;
    transform: var(--toggle-moon-transform);
    transform-origin: right;
    transition: transform 0.4s;
}

/* Light theme: .light-theme ставится на <html> */
.light-theme .theme-toggle {
    --toggle-moon-transform: scale(1) translate(11%, -11%);
    --toggle-ray-offset: -45deg;
    --toggle-ray-height: 0;

    background-color: var(--main-bg, #222222);
}

</style>
