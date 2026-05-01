<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import type {
  QQAvatar,
  QQConversationDetail,
  QQIconSpec,
  QQMessageItem,
} from '@/types/qq9Shell'
import QQAvatarView from './QQAvatar.vue'
import QQIcon from './QQIcon.vue'

const props = defineProps<{
  conversation: QQConversationDetail | null
  currentUserName: string
  currentUserAvatar: QQAvatar
  draft: string
  panelOpen: boolean
}>()

const emit = defineEmits<{
  toggleInfoPanel: []
  updateDraft: [value: string]
  send: []
}>()

const timelineRef = ref<HTMLElement | null>(null)

const isMessageItem = (
  item: QQConversationDetail['timeline'][number]
): item is QQMessageItem => item.type === 'message'

const onHeaderActionClick = (action: QQIconSpec) => {
  if (action.name === 'more') {
    emit('toggleInfoPanel')
  }
}

const onInput = (event: Event) => {
  const target = event.target as HTMLTextAreaElement
  emit('updateDraft', target.value)
}

const onKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault()
    emit('send')
  }
}

const scrollToBottom = () => {
  if (!timelineRef.value) {
    return
  }

  timelineRef.value.scrollTop = timelineRef.value.scrollHeight
}

watch(
  () => props.conversation?.id,
  () => {
    nextTick(scrollToBottom)
  },
  { immediate: true }
)

watch(
  () => props.conversation?.timeline.length,
  () => {
    nextTick(scrollToBottom)
  }
)
</script>

<template>
  <section
    class="qq9-chat-pane"
    :class="{ 'is-panel-open': panelOpen }"
  >
    <template v-if="conversation">
      <header class="qq9-chat-pane__header">
        <h1 class="qq9-chat-pane__title">
          {{ conversation.title }} ({{ conversation.memberCount }})
        </h1>
        <div class="qq9-chat-pane__actions">
          <button
            v-for="(action, index) in conversation.headerActions"
            :key="`${action.name}-${index}`"
            class="qq9-chat-pane__action"
            type="button"
            :class="{ 'is-active': action.name === 'more' && panelOpen }"
            @click="onHeaderActionClick(action)"
          >
            <q-q-icon
              :name="action.name"
              :size="action.size || 22"
              color="#20242d"
            />
            <q-q-icon
              v-if="action.chevron"
              name="chevron-down"
              :size="14"
              color="#20242d"
            />
          </button>
        </div>
      </header>

      <div class="qq9-chat-pane__body">
        <div
          ref="timelineRef"
          class="qq9-chat-pane__timeline qq9-scrollbar"
        >
          <template
            v-for="item in conversation.timeline"
            :key="item.id"
          >
            <div
              v-if="!isMessageItem(item)"
              class="qq9-chat-pane__time"
            >
              {{ item.label }}
            </div>

            <article
              v-else
              class="qq9-message"
              :class="{ 'is-outgoing': item.direction === 'outgoing' }"
            >
              <template v-if="item.direction === 'incoming'">
                <q-q-avatar-view
                  :avatar="item.avatar"
                  :size="40"
                  :rounded="20"
                />

                <div class="qq9-message__body">
                  <div class="qq9-message__meta">
                    <span class="qq9-message__sender">{{ item.senderName }}</span>
                    <span
                      v-if="item.senderLevel"
                      class="qq9-message__level"
                    >
                      {{ item.senderLevel }}
                    </span>
                  </div>

                  <div class="qq9-message__bubble">
                    <div
                      v-if="item.quote"
                      class="qq9-quote"
                    >
                      <p class="qq9-quote__speaker">{{ item.quote.speaker }}</p>
                      <p
                        v-for="(line, index) in item.quote.lines"
                        :key="`${item.id}-quote-${index}`"
                        class="qq9-quote__line"
                      >
                        {{ line }}
                      </p>
                    </div>

                    <p
                      v-for="(line, index) in item.lines"
                      :key="`${item.id}-line-${index}`"
                      class="qq9-message__line"
                    >
                      {{ line }}
                    </p>
                  </div>
                </div>
              </template>

              <template v-else>
                <div class="qq9-message__body qq9-message__body--outgoing">
                  <div class="qq9-message__meta qq9-message__meta--outgoing">
                    <span class="qq9-message__sender">{{ currentUserName }}</span>
                  </div>

                  <div class="qq9-message__bubble qq9-message__bubble--outgoing">
                    <p
                      v-for="(line, index) in item.lines"
                      :key="`${item.id}-line-${index}`"
                      class="qq9-message__line"
                    >
                      {{ line }}
                    </p>
                  </div>
                </div>

                <q-q-avatar-view
                  :avatar="currentUserAvatar"
                  :size="40"
                  :rounded="20"
                />
              </template>
            </article>
          </template>
        </div>

        <div class="qq9-chat-pane__composer">
          <div class="qq9-chat-pane__composer-tools">
            <button
              v-for="(action, index) in conversation.composerActions"
              :key="`${action.name}-${index}`"
              class="qq9-chat-pane__composer-button"
              type="button"
            >
              <q-q-icon
                :name="action.name"
                :size="action.size || 22"
                color="#1d2230"
              />
              <q-q-icon
                v-if="action.chevron"
                name="chevron-down"
                :size="14"
                color="#1d2230"
              />
            </button>
          </div>

          <textarea
            class="qq9-chat-pane__composer-input"
            :value="draft"
            rows="1"
            @input="onInput"
            @keydown="onKeydown"
          ></textarea>
        </div>
      </div>
    </template>

    <div
      v-else
      class="qq9-chat-pane__empty"
    >
      未找到聊天
    </div>
  </section>
</template>

<style scoped lang="scss">
.qq9-chat-pane {
  min-width: 0;
  flex: 1;
  background: var(--qq9-chat-bg);
  display: flex;
  flex-direction: column;
}

.qq9-chat-pane.is-panel-open {
  border-right: 1px solid var(--qq9-border);
}

.qq9-chat-pane__header {
  min-height: 70px;
  padding: 0 14px 0 28px;
  background: #f5f7fd;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid var(--qq9-border);
}

.qq9-chat-pane__title {
  margin: 0;
  min-width: 0;
  flex: 1;
  color: #141922;
  font-size: 18px;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.qq9-chat-pane__actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: 10px;
}

.qq9-chat-pane__action {
  border: none;
  background: transparent;
  padding: 5px;
  border-radius: 10px;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  cursor: pointer;
  transition:
    background-color 120ms ease,
    transform 120ms ease;

  &:hover {
    background: rgba(47, 134, 239, 0.08);
  }

  &:active {
    transform: translateY(1px);
  }

  &.is-active {
    background: rgba(47, 134, 239, 0.14);
  }
}

.qq9-chat-pane__body {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.qq9-chat-pane__timeline {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 26px 22px 0 30px;
}

.qq9-chat-pane__time {
  text-align: center;
  color: #adb3c4;
  font-size: 13px;
  line-height: 1;
  margin: 0 0 24px;
}

.qq9-message {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 22px;
}

.qq9-message.is-outgoing {
  justify-content: flex-end;
}

.qq9-message__body {
  max-width: 500px;
}

.qq9-message__body--outgoing {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.qq9-message__meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 7px;
}

.qq9-message__meta--outgoing {
  justify-content: flex-end;
}

.qq9-message__sender {
  color: #9aa2b4;
  font-size: 14px;
  line-height: 1;
}

.qq9-message__level {
  height: 22px;
  padding: 0 9px;
  border-radius: 999px;
  background: #dfe3eb;
  color: #8f96a5;
  font-size: 12px;
  font-weight: 600;
  line-height: 22px;
}

.qq9-message__bubble {
  display: inline-flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px 18px;
  border-radius: 16px;
  background: var(--qq9-chat-bubble);
  box-shadow: 0 4px 16px rgba(52, 70, 104, 0.06);
}

.qq9-message__bubble--outgoing {
  background: #ffffff;
}

.qq9-message__line {
  margin: 0;
  color: #1d2330;
  font-size: 16px;
  line-height: 1.58;
  white-space: pre-wrap;
  word-break: break-word;
}

.qq9-quote {
  border-left: 3px solid #d6dbe5;
  padding-left: 12px;
}

.qq9-quote__speaker,
.qq9-quote__line {
  margin: 0;
  color: #535c6d;
  font-size: 15px;
  line-height: 1.5;
}

.qq9-chat-pane__composer {
  height: 152px;
  flex-shrink: 0;
  border-top: 1px solid var(--qq9-border);
  background: #fff;
  padding: 14px 20px 16px 28px;
  display: flex;
  flex-direction: column;
}

.qq9-chat-pane__composer-tools {
  display: flex;
  align-items: center;
  gap: 16px;
}

.qq9-chat-pane__composer-button {
  border: none;
  background: transparent;
  padding: 0;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  transition: opacity 120ms ease;

  &:hover {
    opacity: 0.72;
  }
}

.qq9-chat-pane__composer-input {
  width: 100%;
  min-height: 0;
  flex: 1;
  margin-top: 14px;
  border: none;
  resize: none;
  overflow-y: auto;
  background: transparent;
  color: #1c2230;
  font-size: 16px;
  line-height: 1.65;
  outline: none;
}

.qq9-chat-pane__empty {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #93a0b5;
  font-size: 16px;
}
</style>
