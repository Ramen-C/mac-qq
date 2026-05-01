<script setup lang="ts">
import { computed, onMounted } from 'vue'
import QQChatPane from './components/QQChatPane.vue'
import QQConversationList from './components/QQConversationList.vue'
import QQGroupInfoPane from './components/QQGroupInfoPane.vue'
import QQSidebar from './components/QQSidebar.vue'
import { useQq9ShellStore } from '@/store/modules/qq9Shell'

const shellStore = useQq9ShellStore()

onMounted(() => {
  shellStore.bootstrap()
})

const seed = computed(() => shellStore.seed)
</script>

<template>
  <div class="qq9-shell-page">
    <div class="qq9-shell-shell">
      <div
        v-if="!seed"
        class="qq9-shell-state"
      >
        正在加载 QQ9 界面...
      </div>

      <div
        v-else
        class="qq9-shell-window"
      >
        <q-q-sidebar
          :brand="seed.brand"
          :current-user="seed.currentUser"
          :primary-items="seed.primarySidebarItems"
          :secondary-items="seed.secondarySidebarItems"
        />
        <q-q-conversation-list
          :search-placeholder="seed.searchPlaceholder"
          :add-action-icon="seed.addActionIcon"
          :conversations="shellStore.filteredConversations"
          :active-conversation-id="shellStore.activeConversationId"
          :query="shellStore.conversationQuery"
          @select="shellStore.selectConversation"
          @update-query="shellStore.setConversationQuery"
        />
        <q-q-chat-pane
          :conversation="shellStore.currentConversation"
          :current-user-name="seed.currentUser.name"
          :current-user-avatar="seed.currentUser.avatar"
          :draft="shellStore.currentDraft"
          :panel-open="shellStore.isInfoPanelOpen"
          @toggle-info-panel="shellStore.toggleInfoPanel"
          @update-draft="shellStore.setDraft"
          @send="shellStore.sendDraft"
        />
        <q-q-group-info-pane
          v-if="shellStore.currentConversation && shellStore.isInfoPanelOpen"
          :notice="shellStore.currentConversation.notice"
          :members="shellStore.filteredMembers"
          :member-count="shellStore.currentConversation.memberCount"
          :search-open="shellStore.isMemberSearchOpen"
          :search-query="shellStore.memberQuery"
          @toggle-search="shellStore.toggleMemberSearch"
          @update-search-query="shellStore.setMemberQuery"
        />
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.qq9-shell-page {
  min-height: 100vh;
  padding: 24px 30px 24px;
  background:
    radial-gradient(circle at top left, rgba(255, 255, 255, 0.72) 0, rgba(255, 255, 255, 0) 34%),
    linear-gradient(180deg, #dfe5f2 0%, var(--qq9-bg) 100%);
}

.qq9-shell-shell {
  width: 100%;
  height: calc(100vh - 48px);
}

.qq9-shell-window {
  height: 100%;
  background: var(--qq9-window);
  border-radius: var(--qq9-window-radius);
  overflow: hidden;
  display: flex;
  box-shadow: var(--qq9-shadow);
}

.qq9-shell-state {
  height: 100%;
  border-radius: var(--qq9-window-radius);
  background: rgba(255, 255, 255, 0.72);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #667085;
  font-size: 16px;
  letter-spacing: 0.02em;
}
</style>
