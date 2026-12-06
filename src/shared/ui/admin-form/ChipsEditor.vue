<template>
    <div class="chips-editor">
        <ul v-if="items.length" class="chips-editor__list">
            <li v-for="(item, index) in items" :key="`${item}-${index}`" class="chips-editor__item">
                <span class="chips-editor__text">{{ item }}</span>

                <button
                    class="chips-editor__remove"
                    type="button"
                    :aria-label="`Убрать ${item}`"
                    :disabled="disabled"
                    @click="removeItem(index)"
                >
                    <span aria-hidden="true">×</span>
                </button>
            </li>
        </ul>

        <div class="chips-editor__row">
            <input
                :id="inputId"
                v-model="draft"
                class="chips-editor__input"
                type="text"
                :placeholder="placeholder"
                :aria-describedby="describedBy"
                :aria-invalid="invalid ? 'true' : undefined"
                :disabled="disabled"
                @keydown.enter.prevent="addItem"
            />

            <button class="chips-editor__add" type="button" :disabled="disabled" @click="addItem">
                {{ addLabel }}
            </button>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, type Ref } from 'vue'

withDefaults(
    defineProps<{
        inputId: string
        describedBy?: string
        invalid?: boolean
        disabled?: boolean
        placeholder?: string
        addLabel?: string
    }>(),
    {
        describedBy: undefined,
        invalid: false,
        disabled: false,
        placeholder: 'Введите значение',
        addLabel: 'Добавить'
    }
)

const items = defineModel<string[]>({ required: true })

const draft: Ref<string> = ref('')

const addItem = (): void => {
    const value = draft.value.trim()

    if (!value) return
    if (!items.value.includes(value)) items.value = [...items.value, value]

    draft.value = ''
}

const removeItem = (index: number): void => {
    items.value = items.value.filter((_, itemIndex) => itemIndex !== index)
}
</script>

<style scoped>
.chips-editor {
    display: grid;
    gap: 10px;
}

.chips-editor__list {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 0;
    padding-left: 0;
    list-style: none;
}

.chips-editor__item {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 3px 6px 3px 10px;
    background-color: var(--secondary-bg, #2c2c33);
    border: 1px solid var(--border-color, rgba(127, 127, 127, 0.35));
    border-radius: 4px;
    font-size: 14px;
}

.chips-editor__remove {
    width: 20px;
    height: 20px;
    padding: 0;
    background: none;
    border: none;
    color: var(--main-text, #fff);
    font-size: 16px;
    line-height: 1;
    cursor: pointer;

    @media (hover: hover) {
        &:hover {
            color: var(--error-text, #ffb3b3);
        }
    }

    &:disabled {
        cursor: default;
        opacity: 0.5;
    }
}

.chips-editor__row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}

.chips-editor__input {
    flex: 1;
    min-width: 200px;
    padding: 8px 10px;
    background-color: var(--secondary-bg, #2c2c33);
    border: 1px solid transparent;
    border-radius: 5px;
    color: var(--main-text, #fff);
    font: inherit;

    &:focus-visible {
        border-color: var(--accent-text, #7aedf5);
        outline: none;
    }

    &[aria-invalid='true'] {
        border-color: var(--error-text, #ffb3b3);
    }

    &:disabled {
        cursor: default;
        opacity: 0.6;
    }
}

.chips-editor__add {
    padding: 8px 14px;
    background: none;
    border: 1px solid var(--main-text, #fff);
    border-radius: 5px;
    color: var(--main-text, #fff);
    font: inherit;
    font-size: 14px;
    cursor: pointer;

    @media (hover: hover) {
        &:hover {
            border-color: var(--accent-text, #7aedf5);
            color: var(--accent-text, #7aedf5);
        }
    }

    &:disabled {
        cursor: default;
        opacity: 0.5;
    }
}
</style>
