<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue';
import { RouterLink, RouterView, useRoute } from 'vue-router';
import { useAccount } from './account';

const account = useAccount();
const route = useRoute();
const menuOpen = ref(false);
const seenPath = ref<string | null>(null);

const nav = [
  { path: '/', label: 'Início', exact: true },
  { path: '/extrato', label: 'Extrato', exact: false },
  { path: '/pagamentos', label: 'Pagamentos', exact: false },
  { path: '/pix', label: 'Pix', exact: false },
] as const;

const titles: Record<string, string> = {
  '/': 'Início | FakeBank',
  '/extrato': 'Extrato | FakeBank',
  '/pagamentos': 'Pagamentos | FakeBank',
  '/pix': 'Pix | FakeBank',
};

function onKey(event: KeyboardEvent) {
  if (event.key === 'Escape') menuOpen.value = false;
}

onMounted(() => document.addEventListener('keydown', onKey));
onUnmounted(() => document.removeEventListener('keydown', onKey));

watch(
  () => route.path,
  (path) => {
    menuOpen.value = false;
    document.title = titles[path] ?? 'FakeBank';
    window.scrollTo(0, 0);
    if (seenPath.value === null || seenPath.value === path) {
      seenPath.value = path;
      return;
    }
    seenPath.value = path;
    document.getElementById('titulo-pagina')?.focus();
  },
  { immediate: true, flush: 'post' },
);
</script>

<template>
  <a class="skip-link" href="#conteudo">Ir para o conteúdo</a>

  <div class="app-frame">
    <header class="bank-header">
      <div class="container-xl header-bar">
        <RouterLink class="brand" to="/" aria-label="FakeBank, início" @click="menuOpen = false">
          <span class="brand-mark" aria-hidden="true">FB</span>
          <span class="brand-name">FakeBank</span>
        </RouterLink>

        <div class="header-tools">
          <p class="user-chip mb-0">
            <span class="visually-hidden">Titular da conta de demonstração: </span>
            <span class="d-none d-md-inline">{{ account.holder.firstName }} {{ account.holder.lastName }}</span>
            <span class="d-md-none">{{ account.holder.firstName }}</span>
          </p>
          <span class="demo-badge d-none d-sm-inline">Demonstração</span>
          <button
            type="button"
            class="menu-toggle d-lg-none"
            :aria-expanded="menuOpen"
            aria-controls="menu-principal"
            @click="menuOpen = !menuOpen"
          >
            {{ menuOpen ? 'Fechar' : 'Menu' }}
          </button>
        </div>

        <nav id="menu-principal" class="main-nav" :class="{ 'is-open': menuOpen }" aria-label="Principal">
          <ul class="nav">
            <RouterLink
              v-for="item in nav"
              :key="item.path"
              :to="item.path"
              custom
              v-slot="{ href, navigate, isActive, isExactActive }"
            >
              <li class="nav-item">
                <a
                  :href="href"
                  class="nav-link"
                  :class="{ active: item.exact ? isExactActive : isActive }"
                  :aria-current="(item.exact ? isExactActive : isActive) ? 'page' : undefined"
                  @click="
                    menuOpen = false;
                    navigate($event);
                  "
                >
                  {{ item.label }}
                </a>
              </li>
            </RouterLink>
          </ul>
        </nav>
      </div>
    </header>

    <main id="conteudo" tabindex="-1">
      <div class="container-xl page-wrap">
        <RouterView />
      </div>
    </main>

    <footer class="app-footer">
      <div class="container-xl">
        FakeBank é uma demonstração de interface. Valores, chaves e boletos são fictícios e não saem
        deste navegador.
      </div>
    </footer>
  </div>
</template>
